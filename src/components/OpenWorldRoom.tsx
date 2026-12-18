import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  BookOpen,
  Compass,
  Eye,
  FastForward,
  FlaskConical,
  Hammer,
  HeartHandshake,
  HelpCircle,
  Landmark,
  Maximize,
  Minimize,
  Pause,
  Pencil,
  Play,
  RotateCcw,
  ShieldAlert,
  Swords,
  Trees,
  UserPlus,
  Users,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { LorePanel } from './LorePanel';
import { PhysicsLogPanel } from './PhysicsLogPanel';
import { TechTreePanel } from './TechTreePanel';
import {
  LogEntry,
  LogLevel,
  OPEN_WORLD_ROOM_IDS,
  OpenWorldRoomId,
  ROOM_METADATA,
  RoomId,
  SKY_PRESETS,
  SkyPresetId,
} from '../types/lab';
import {
  CharacterAction,
  CharacterGender,
  CharacterMeshParts,
  CharacterPersonality,
  DON_CATALOG,
  DonMeshParts,
  HostileGuardianParts,
  MineralMineParts,
  NaturalTreeParts,
  buildCharacterMesh,
  buildDonLuminousMesh,
  buildHostileGuardianMesh,
  buildInstitutionalBankMesh,
  buildMineralMineMesh,
  buildNaturalTreeMesh,
  buildPlaceableObject,
  createCelestialGlowTexture,
  createCharacterNameplateTexture,
  createNodePersonality,
  createSkyDomeTexture,
  createWorldTagTexture,
  detectSoftwareWebGL,
  pickCharacterKnowledgeAndTastes,
  pickDefaultCharacterName,
} from '../utils/stadium3d';
import {
  assignBankId,
  assignCardNumber,
  evaluateFreeDialogue,
} from '../utils/diplomacyLore';
import {
  BankId,
  INITIAL_NODE_FOOD,
  INITIAL_NODE_WOOD,
  InstitutionalBankKind,
  MAIN_STRUCTURE_SPECS,
  MainStructureKind,
  NodeProfessionKey,
  PROFESSION_CATALOG,
  TECH_TREE_CATALOG,
  TechAdvanceId,
  computeTechBonuses,
  getBankSpec,
  getCardTierInfo,
  getInstitutionalBankSpec,
  getProfessionSpec,
  isInstitutionalBankKind,
} from '../utils/techTree';

interface OpenWorldRoomProps {
  worldId: OpenWorldRoomId;
  logs: LogEntry[];
  defaultProfession: NodeProfessionKey;
  openTechSignal: number;
  onSelectRoom: (roomId: RoomId) => void;
  onAppendLog: (
    worldId: OpenWorldRoomId,
    msg: string,
    level?: LogLevel
  ) => void;
}

type WorldDrawerTab =
  | 'mapa'
  | 'estructuras'
  | 'nodos'
  | 'tecnologia'
  | 'lore'
  | 'bitacora';

interface WorldResources {
  food: number;
  wood: number;
  minerals: number;
  weapons: number;
  knowledge: number;
}

interface WorldTreeNode {
  id: string;
  kind: 'maderero' | 'frutal';
  x: number;
  z: number;
  discovered: boolean;
  felled: boolean;
  regrowTimer: number;
  yieldLeft: number;
}

interface WorldMineNode {
  id: string;
  x: number;
  z: number;
  discovered: boolean;
  remainingCharges: number;
  cooldown: number;
}

interface WorldDonNode {
  id: string;
  blueprintId: string;
  x: number;
  z: number;
  discovered: boolean;
}

interface WorldGuardianNode {
  id: string;
  name: string;
  x: number;
  z: number;
  hp: number;
  maxHp: number;
  discovered: boolean;
}

interface BuiltStructureItem {
  id: string;
  kind: MainStructureKind;
  x: number;
  z: number;
  rotDeg: number;
  builtBy: string;
}

interface WorldBankLandmark {
  id: string;
  kind: InstitutionalBankKind;
  x: number;
  z: number;
  rotDeg: number;
}

interface WorldCharacterNode {
  id: string;
  gender: CharacterGender;
  name: string;
  profession: NodeProfessionKey;
  bankId: BankId;
  cardNumber: number;
  personality: CharacterPersonality;
  x: number;
  z: number;
  yaw: number;
  targetX: number;
  targetZ: number;
  action: CharacterAction;
  thought: string;
  targetId: string | null;
  partnerId: string | null;
  pendingStructure: MainStructureKind | null;
  actionTimer: number;
  walkPhase: number;
  seed: number;
  harvestedCount: number;
  forgedCount: number;
  defeatedCount: number;
  builtCount: number;
  donesCount: number;
  practicalSkills: string[];
  tastes: string[];
  learnedKnowledge: string[];
  unlockedFromIds: string[];
  alliedIds: string[];
  enemyIds: string[];
  diplomacyNotes: string[];
}

const MIN_ZOOM = 0.45;
const MAX_ZOOM = 12.0;
const BASE_FOV = 70;
const WORLD_HALF_EXTENT = 1150;
const BASE_DISCOVERY_RADIUS = 42;

function groundHeightAt(x: number, z: number, worldId: OpenWorldRoomId): number {
  const amp = worldId === 'mundo-cordillera' ? 4.2 : 1.9;
  const h1 = Math.sin(x * 0.0085) * Math.cos(z * 0.0085) * amp;
  const h2 = Math.sin(x * 0.021 + 1.1) * Math.sin(z * 0.017) * (amp * 0.42);
  // Keep central starting meadow gentle and flat
  const distCenter = Math.hypot(x, z);
  const centerBlend = THREE.MathUtils.smoothstep(distCenter, 18, 85);
  return (h1 + h2) * centerBlend;
}

function seededRand(seed: number): number {
  const v = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return v - Math.floor(v);
}

function createInitialTrees(worldId: OpenWorldRoomId): WorldTreeNode[] {
  const list: WorldTreeNode[] = [];
  const baseSeed = worldId === 'mundo-cordillera' ? 300 : 100;
  const total = 44;
  for (let i = 0; i < total; i++) {
    const r1 = seededRand(baseSeed + i * 3 + 1);
    const r2 = seededRand(baseSeed + i * 3 + 2);
    const r3 = seededRand(baseSeed + i * 3 + 3);
    const ang = r1 * Math.PI * 2;
    const dist = i < 10 ? 22 + r2 * 45 : 65 + r2 * 420;
    const kind: 'maderero' | 'frutal' =
      worldId === 'mundo-cordillera'
        ? r3 > 0.36
          ? 'maderero'
          : 'frutal'
        : r3 > 0.48
          ? 'frutal'
          : 'maderero';
    list.push({
      id: `tree-${worldId}-${i}`,
      kind,
      x: Number((Math.cos(ang) * dist).toFixed(1)),
      z: Number((Math.sin(ang) * dist).toFixed(1)),
      discovered: i < 4,
      felled: false,
      regrowTimer: 0,
      yieldLeft: 1,
    });
  }
  return list;
}

function createInitialMines(worldId: OpenWorldRoomId): WorldMineNode[] {
  const list: WorldMineNode[] = [];
  const baseSeed = worldId === 'mundo-cordillera' ? 900 : 600;
  const total = worldId === 'mundo-cordillera' ? 20 : 14;
  for (let i = 0; i < total; i++) {
    const r1 = seededRand(baseSeed + i * 5 + 1);
    const r2 = seededRand(baseSeed + i * 5 + 2);
    const ang = r1 * Math.PI * 2;
    const dist = i < 3 ? 32 + r2 * 48 : 80 + r2 * 460;
    list.push({
      id: `mine-${worldId}-${i}`,
      x: Number((Math.cos(ang) * dist).toFixed(1)),
      z: Number((Math.sin(ang) * dist).toFixed(1)),
      discovered: i < 1,
      remainingCharges: 8,
      cooldown: 0,
    });
  }
  return list;
}

function createInitialDones(worldId: OpenWorldRoomId): WorldDonNode[] {
  const list: WorldDonNode[] = [];
  const baseSeed = worldId === 'mundo-cordillera' ? 1400 : 1100;
  const total = 18;
  for (let i = 0; i < total; i++) {
    const r1 = seededRand(baseSeed + i * 7 + 1);
    const r2 = seededRand(baseSeed + i * 7 + 2);
    const ang = r1 * Math.PI * 2;
    const dist = i < 4 ? 20 + r2 * 38 : 60 + r2 * 340;
    const bp = DON_CATALOG[i % DON_CATALOG.length];
    list.push({
      id: `wdon-${worldId}-${i}`,
      blueprintId: bp.id,
      x: Number((Math.cos(ang) * dist).toFixed(1)),
      z: Number((Math.sin(ang) * dist).toFixed(1)),
      discovered: i < 3,
    });
  }
  return list;
}

function createInitialGuardians(worldId: OpenWorldRoomId): WorldGuardianNode[] {
  const list: WorldGuardianNode[] = [];
  const baseSeed = worldId === 'mundo-cordillera' ? 2100 : 1700;
  const total = 8;
  for (let i = 0; i < total; i++) {
    const r1 = seededRand(baseSeed + i * 9 + 1);
    const r2 = seededRand(baseSeed + i * 9 + 2);
    const ang = r1 * Math.PI * 2;
    const dist = 55 + r2 * 240;
    list.push({
      id: `guard-${worldId}-${i}`,
      name: `Centinela ${i + 1}`,
      x: Number((Math.cos(ang) * dist).toFixed(1)),
      z: Number((Math.sin(ang) * dist).toFixed(1)),
      hp: 100,
      maxHp: 100,
      discovered: i < 2,
    });
  }
  return list;
}

function createInitialBankLandmarks(
  worldId: OpenWorldRoomId
): WorldBankLandmark[] {
  const shift = worldId === 'mundo-cordillera' ? 18 : 0;
  const defs: { kind: InstitutionalBankKind; x: number; z: number; rotDeg: number }[] = [
    // 3 Bancos Centrales (Munddi, Paz, Fe)
    { kind: 'banco-central-munddi', x: -72 + shift, z: -56, rotDeg: 25 },
    { kind: 'banco-central-paz', x: 78 + shift, z: -48, rotDeg: -22 },
    { kind: 'banco-central-fe', x: 4 - shift, z: 96, rotDeg: 180 },
    // 3 Estructuras de Bancos
    { kind: 'estructura-boveda-munddi', x: -158, z: 42, rotDeg: 65 },
    { kind: 'estructura-custodia-paz', x: 162, z: 54, rotDeg: -60 },
    { kind: 'estructura-credito-fe', x: -14, z: -168, rotDeg: 0 },
    // 6 Sucursales (2 Munddi, 2 Paz, 2 Fe)
    { kind: 'sucursal-munddi', x: -38, z: -18, rotDeg: 15 },
    { kind: 'sucursal-munddi', x: -210, z: -145, rotDeg: 40 },
    { kind: 'sucursal-paz', x: 42, z: -14, rotDeg: -18 },
    { kind: 'sucursal-paz', x: 215, z: -140, rotDeg: -45 },
    { kind: 'sucursal-fe', x: 12, z: -44, rotDeg: 5 },
    { kind: 'sucursal-fe', x: -165, z: 195, rotDeg: 135 },
  ];
  return defs.map((d, idx) => ({
    id: `wbank-${worldId}-${idx}`,
    ...d,
  }));
}

function createStarterWorldNodes(worldId: OpenWorldRoomId): {
  nodes: WorldCharacterNode[];
  starterResources: WorldResources;
} {
  const starterDefs: {
    gender: CharacterGender;
    profession: NodeProfessionKey;
    x: number;
    z: number;
  }[] = [
    { gender: 'masculino', profession: 'recolector-dones', x: -8, z: 4 },
    { gender: 'femenino', profession: 'lenador', x: 7, z: 5 },
    { gender: 'masculino', profession: 'herrero', x: -3, z: -8 },
    { gender: 'femenino', profession: 'guerrero', x: 8, z: -6 },
  ];

  const nodes: WorldCharacterNode[] = starterDefs.map((def, idx) => {
    const seed = 0.17 + idx * 0.21;
    const profSpec = getProfessionSpec(def.profession);
    const personality = createNodePersonality(def.gender, undefined, seed);
    const kt = pickCharacterKnowledgeAndTastes(personality.key, seed);
    const cardNumber = assignCardNumber(seed, def.profession);
    const bankId = assignBankId(seed, def.profession);
    return {
      id: `wnode-${worldId}-${idx}`,
      gender: def.gender,
      name: pickDefaultCharacterName(def.gender, idx),
      profession: def.profession,
      bankId,
      cardNumber,
      personality: {
        ...personality,
        accentHex: profSpec.accentHex,
        accentCss: profSpec.accentCss,
      },
      x: def.x,
      z: def.z,
      yaw: idx * 1.4,
      targetX: def.x + 16,
      targetZ: def.z - 14,
      action: 'explorando',
      thought: `${profSpec.shortLabel} · Carta #${cardNumber}`,
      targetId: null,
      partnerId: null,
      pendingStructure: null,
      actionTimer: 1.5 + idx * 0.4,
      walkPhase: idx * 0.7,
      seed,
      harvestedCount: 0,
      forgedCount: 0,
      defeatedCount: 0,
      builtCount: 0,
      donesCount: 0,
      practicalSkills: kt.practicalSkills,
      tastes: kt.tastes,
      learnedKnowledge: [],
      unlockedFromIds: [],
      alliedIds: [],
      enemyIds: [],
      diplomacyNotes: [],
    };
  });

  // Each newly created node starts with 50 alimento + 100 madera
  return {
    nodes,
    starterResources: {
      food: starterDefs.length * INITIAL_NODE_FOOD,
      wood: starterDefs.length * INITIAL_NODE_WOOD,
      minerals: 24,
      weapons: 1,
      knowledge: 1,
    },
  };
}

function disposeTreeGroup(root: THREE.Object3D) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    if (mesh.material) {
      if (Array.isArray(mesh.material)) {
        mesh.material.forEach((m) => m.dispose());
      } else {
        mesh.material.dispose();
      }
    }
  });
}

export function OpenWorldRoom({
  worldId,
  logs,
  defaultProfession,
  openTechSignal,
  onSelectRoom,
  onAppendLog,
}: OpenWorldRoomProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);

  const [isObserverOnly, setIsObserverOnly] = useState<boolean>(true);
  const [isSimRunning, setIsSimRunning] = useState<boolean>(true);
  const [simSpeed, setSimSpeed] = useState<1 | 2 | 4>(1);
  const [skyPreset, setSkyPreset] = useState<SkyPresetId>(
    worldId === 'mundo-cordillera' ? 'atardecer' : 'dia-despejado'
  );
  const [zoom, setZoom] = useState<number>(1.0);
  const [eyeHeight, setEyeHeight] = useState<number>(11.0);
  const [walkSpeed, setWalkSpeed] = useState<number>(28.0);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showHud, setShowHud] = useState<boolean>(true);
  const [showControlsHelp, setShowControlsHelp] = useState<boolean>(false);
  const [drawerTab, setDrawerTab] = useState<WorldDrawerTab | null>(null);
  const [selectedProfession, setSelectedProfession] =
    useState<NodeProfessionKey>(defaultProfession);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [followNodeId, setFollowNodeId] = useState<string | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [playerHud, setPlayerHud] = useState({ x: 0, z: 32, headingDeg: 0 });
  const [dragVisual, setDragVisual] = useState<'none' | 'look' | 'pan'>('none');

  useEffect(() => {
    setSelectedProfession(defaultProfession);
  }, [defaultProfession]);

  useEffect(() => {
    if (openTechSignal > 0) {
      setDrawerTab('tecnologia');
    }
  }, [openTechSignal]);

  // Per-world persistent simulation state
  const [resourcesByWorld, setResourcesByWorld] = useState<
    Record<OpenWorldRoomId, WorldResources>
  >(() => ({
    'mundo-pradera': createStarterWorldNodes('mundo-pradera').starterResources,
    'mundo-cordillera':
      createStarterWorldNodes('mundo-cordillera').starterResources,
  }));

  const [nodesByWorld, setNodesByWorld] = useState<
    Record<OpenWorldRoomId, WorldCharacterNode[]>
  >(() => ({
    'mundo-pradera': createStarterWorldNodes('mundo-pradera').nodes,
    'mundo-cordillera': createStarterWorldNodes('mundo-cordillera').nodes,
  }));

  const [treesByWorld, setTreesByWorld] = useState<
    Record<OpenWorldRoomId, WorldTreeNode[]>
  >(() => ({
    'mundo-pradera': createInitialTrees('mundo-pradera'),
    'mundo-cordillera': createInitialTrees('mundo-cordillera'),
  }));

  const [minesByWorld, setMinesByWorld] = useState<
    Record<OpenWorldRoomId, WorldMineNode[]>
  >(() => ({
    'mundo-pradera': createInitialMines('mundo-pradera'),
    'mundo-cordillera': createInitialMines('mundo-cordillera'),
  }));

  const [donesByWorld, setDonesByWorld] = useState<
    Record<OpenWorldRoomId, WorldDonNode[]>
  >(() => ({
    'mundo-pradera': createInitialDones('mundo-pradera'),
    'mundo-cordillera': createInitialDones('mundo-cordillera'),
  }));

  const [guardiansByWorld, setGuardiansByWorld] = useState<
    Record<OpenWorldRoomId, WorldGuardianNode[]>
  >(() => ({
    'mundo-pradera': createInitialGuardians('mundo-pradera'),
    'mundo-cordillera': createInitialGuardians('mundo-cordillera'),
  }));

  const [structuresByWorld, setStructuresByWorld] = useState<
    Record<OpenWorldRoomId, BuiltStructureItem[]>
  >({
    'mundo-pradera': [],
    'mundo-cordillera': [],
  });

  const [bankLandmarksByWorld] = useState<
    Record<OpenWorldRoomId, WorldBankLandmark[]>
  >(() => ({
    'mundo-pradera': createInitialBankLandmarks('mundo-pradera'),
    'mundo-cordillera': createInitialBankLandmarks('mundo-cordillera'),
  }));

  const [unlockedTechByWorld, setUnlockedTechByWorld] = useState<
    Record<OpenWorldRoomId, TechAdvanceId[]>
  >({
    'mundo-pradera': [],
    'mundo-cordillera': [],
  });

  const [inventoryByWorld, setInventoryByWorld] = useState<
    Record<OpenWorldRoomId, string[]>
  >({
    'mundo-pradera': [],
    'mundo-cordillera': [],
  });

  const [weaponLevelByWorld, setWeaponLevelByWorld] = useState<
    Record<OpenWorldRoomId, number>
  >({
    'mundo-pradera': 0,
    'mundo-cordillera': 0,
  });

  // Refs for real-time 60fps Three.js loop
  const worldIdRef = useRef<OpenWorldRoomId>(worldId);
  const resourcesRef = useRef(resourcesByWorld);
  const nodesRef = useRef(nodesByWorld);
  const treesRef = useRef(treesByWorld);
  const minesRef = useRef(minesByWorld);
  const donesRef = useRef(donesByWorld);
  const guardiansRef = useRef(guardiansByWorld);
  const structuresRef = useRef(structuresByWorld);
  const unlockedTechRef = useRef(unlockedTechByWorld);
  const weaponLevelRef = useRef(weaponLevelByWorld);
  const isSimRunningRef = useRef(isSimRunning);
  const simSpeedRef = useRef(simSpeed);
  const followNodeIdRef = useRef<string | null>(followNodeId);
  const zoomRef = useRef(zoom);

  useEffect(() => {
    worldIdRef.current = worldId;
    setSelectedNodeId(nodesRef.current[worldId][0]?.id ?? null);
    setFollowNodeId(null);
  }, [worldId]);

  useEffect(() => {
    isSimRunningRef.current = isSimRunning;
  }, [isSimRunning]);
  useEffect(() => {
    simSpeedRef.current = simSpeed;
  }, [simSpeed]);
  useEffect(() => {
    followNodeIdRef.current = followNodeId;
  }, [followNodeId]);
  useEffect(() => {
    zoomRef.current = zoom;
  }, [zoom]);

  const fpStateRef = useRef({
    posX: 0,
    posZ: 32,
    eyeHeight: 11.0,
    walkSpeed: 28.0,
    lookSensitivity: 0.0046,
    targetYaw: 0,
    targetPitch: -0.22,
    yaw: 0,
    pitch: -0.22,
    smoothZoom: 1.0,
    keys: new Set<string>(),
    flyTarget: null as { x: number; z: number } | null,
  });

  useEffect(() => {
    fpStateRef.current.eyeHeight = eyeHeight;
  }, [eyeHeight]);
  useEffect(() => {
    fpStateRef.current.walkSpeed = walkSpeed;
  }, [walkSpeed]);

  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchRef = useRef<{ dist: number; cx: number; cy: number; zoom: number } | null>(null);
  const dragRef = useRef<{
    mode: 'look' | 'pan';
    lastX: number;
    lastY: number;
  } | null>(null);

  const sceneHooksRef = useRef<{
    applySky: (sky: SkyPresetId) => void;
    rebuildTerrain: (wId: OpenWorldRoomId) => void;
    syncStructures: (wId: OpenWorldRoomId, items: BuiltStructureItem[]) => void;
    raycastGround: (clientX: number, clientY: number) => { x: number; z: number } | null;
    resize: () => void;
  } | null>(null);

  const logEventRef = useRef(onAppendLog);
  useEffect(() => {
    logEventRef.current = onAppendLog;
  }, [onAppendLog]);

  const syncAllUiFromRefs = (wId: OpenWorldRoomId) => {
    setResourcesByWorld({ ...resourcesRef.current });
    setNodesByWorld((prev) => ({
      ...prev,
      [wId]: nodesRef.current[wId].map((n) => ({
        ...n,
        personality: { ...n.personality },
        practicalSkills: [...n.practicalSkills],
        tastes: [...n.tastes],
        learnedKnowledge: [...n.learnedKnowledge],
        unlockedFromIds: [...n.unlockedFromIds],
        alliedIds: [...n.alliedIds],
        enemyIds: [...n.enemyIds],
        diplomacyNotes: [...n.diplomacyNotes],
      })),
    }));
    setTreesByWorld((prev) => ({ ...prev, [wId]: [...treesRef.current[wId]] }));
    setMinesByWorld((prev) => ({ ...prev, [wId]: [...minesRef.current[wId]] }));
    setDonesByWorld((prev) => ({ ...prev, [wId]: [...donesRef.current[wId]] }));
    setGuardiansByWorld((prev) => ({
      ...prev,
      [wId]: [...guardiansRef.current[wId]],
    }));
  };

  // Spawn new node with selected profession + 50 Alimento + 100 Madera + Carta (1-50) + Banco
  const handleSpawnWorldNode = (
    gender: CharacterGender,
    prof: NodeProfessionKey = selectedProfession
  ) => {
    const wId = worldIdRef.current;
    const list = nodesRef.current[wId];
    const seed = Math.random() + list.length * 0.19;
    const profSpec = getProfessionSpec(prof);
    const basePers = createNodePersonality(gender, undefined, seed);
    const kt = pickCharacterKnowledgeAndTastes(basePers.key, seed);
    const cardNumber = assignCardNumber(seed, prof);
    const bankId = assignBankId(seed, prof);
    const bankSpec = getBankSpec(bankId);
    const fp = fpStateRef.current;
    const ang = seed * Math.PI * 2;
    const sx = THREE.MathUtils.clamp(
      Number((fp.posX + Math.cos(ang) * 10).toFixed(1)),
      -WORLD_HALF_EXTENT + 20,
      WORLD_HALF_EXTENT - 20
    );
    const sz = THREE.MathUtils.clamp(
      Number((fp.posZ + Math.sin(ang) * 10).toFixed(1)),
      -WORLD_HALF_EXTENT + 20,
      WORLD_HALF_EXTENT - 20
    );

    const newNode: WorldCharacterNode = {
      id: `wnode-${wId}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      gender,
      name: pickDefaultCharacterName(
        gender,
        list.filter((n) => n.gender === gender).length
      ),
      profession: prof,
      bankId,
      cardNumber,
      personality: {
        ...basePers,
        accentHex: profSpec.accentHex,
        accentCss: profSpec.accentCss,
      },
      x: sx,
      z: sz,
      yaw: ang,
      targetX: sx + Math.cos(ang + 0.5) * 24,
      targetZ: sz + Math.sin(ang + 0.5) * 24,
      action: 'explorando',
      thought: `${profSpec.shortLabel} · Carta #${cardNumber}`,
      targetId: null,
      partnerId: null,
      pendingStructure: null,
      actionTimer: 1.0,
      walkPhase: 0,
      seed,
      harvestedCount: 0,
      forgedCount: 0,
      defeatedCount: 0,
      builtCount: 0,
      donesCount: 0,
      practicalSkills: kt.practicalSkills,
      tastes: kt.tastes,
      learnedKnowledge: [],
      unlockedFromIds: [],
      alliedIds: [],
      enemyIds: [],
      diplomacyNotes: [],
    };

    nodesRef.current[wId] = [...list, newNode];
    const res = resourcesRef.current[wId];
    resourcesRef.current[wId] = {
      ...res,
      food: res.food + INITIAL_NODE_FOOD,
      wood: res.wood + INITIAL_NODE_WOOD,
    };
    setSelectedNodeId(newNode.id);
    syncAllUiFromRefs(wId);
    onAppendLog(
      wId,
      `Nuevo nodo ${gender === 'masculino' ? '♂' : '♀'} "${newNode.name}" (${profSpec.label} · Carta #${cardNumber} · ${bankSpec.name}) con +${INITIAL_NODE_FOOD} Alimento y +${INITIAL_NODE_WOOD} Madera.`,
      'ok'
    );
  };

  // Build 1 of the 3 creatable main structures (Mercado, Equipo y Mejoras de Armas, Recolección Pura)
  // Bancos, Estructuras de Bancos y Sucursales NO pueden ser creados por nodos ni jugadores.
  const handleBuildMainStructure = (kind: MainStructureKind) => {
    if (isInstitutionalBankKind(kind)) return;
    const wId = worldIdRef.current;
    const spec = MAIN_STRUCTURE_SPECS.find((s) => s.kind === kind)!;
    const bonuses = computeTechBonuses(
      unlockedTechRef.current[wId],
      weaponLevelRef.current[wId]
    );
    const foodCost = Math.round(spec.baseFoodCost * bonuses.structureCostMul);
    const woodCost = Math.round(spec.baseWoodCost * bonuses.structureCostMul);
    const res = resourcesRef.current[wId];

    if (res.food < foodCost || res.wood < woodCost) {
      onAppendLog(
        wId,
        `Faltan recursos para ${spec.label}: requiere ${foodCost} Alimento y ${woodCost} Madera.`,
        'warn'
      );
      return;
    }

    resourcesRef.current[wId] = {
      ...res,
      food: res.food - foodCost,
      wood: res.wood - woodCost,
    };

    const fp = fpStateRef.current;
    const bx = THREE.MathUtils.clamp(
      Number((fp.posX - Math.sin(fp.yaw) * 14).toFixed(1)),
      -WORLD_HALF_EXTENT + 25,
      WORLD_HALF_EXTENT - 25
    );
    const bz = THREE.MathUtils.clamp(
      Number((fp.posZ - Math.cos(fp.yaw) * 14).toFixed(1)),
      -WORLD_HALF_EXTENT + 25,
      WORLD_HALF_EXTENT - 25
    );
    const builder =
      nodesRef.current[wId].find((n) => n.profession === 'constructor') ??
      nodesRef.current[wId][0];

    const item: BuiltStructureItem = {
      id: `struct-${kind}-${Date.now()}`,
      kind,
      x: bx,
      z: bz,
      rotDeg: Math.round(((fp.yaw * 180) / Math.PI) % 360),
      builtBy: builder?.name ?? 'Constructor',
    };

    structuresRef.current[wId] = [...structuresRef.current[wId], item];
    setStructuresByWorld({ ...structuresRef.current });
    setResourcesByWorld({ ...resourcesRef.current });
    sceneHooksRef.current?.syncStructures(wId, structuresRef.current[wId]);

    if (kind === 'recoleccion-pura') {
      let newlyFound = 0;
      treesRef.current[wId].forEach((t) => {
        if (!t.discovered && Math.hypot(t.x - bx, t.z - bz) < 120) {
          t.discovered = true;
          newlyFound += 1;
        }
      });
      minesRef.current[wId].forEach((m) => {
        if (!m.discovered && Math.hypot(m.x - bx, m.z - bz) < 120) {
          m.discovered = true;
          newlyFound += 1;
        }
      });
      syncAllUiFromRefs(wId);
      onAppendLog(
        wId,
        `🌾 ${spec.label} erigida (−${foodCost} Alim, −${woodCost} Mad). Reveló ${newlyFound} recursos y potencia la cosecha +35%.`,
        'ok'
      );
    } else if (kind === 'equipo-mejoras-armas') {
      onAppendLog(
        wId,
        `⚔ ${spec.label} construida en (${bx}m, ${bz}m): ahora puedes forjar y mejorar el nivel de armas de tus Guerreros.`,
        'ok'
      );
    } else {
      onAppendLog(
        wId,
        `🏪 ${spec.label} construido en (${bx}m, ${bz}m) (−${foodCost} Alimento, −${woodCost} Madera).`,
        'ok'
      );
    }
  };

  // Blacksmith (Herrero) manual/priority forge weapons action
  const handleForgeWeaponNow = () => {
    const wId = worldIdRef.current;
    const smith = nodesRef.current[wId].find((n) => n.profession === 'herrero');
    if (!smith) {
      onAppendLog(
        wId,
        'Necesitas al menos un nodo Herrero para forjar armas con minerales.',
        'warn'
      );
      return;
    }
    const bonuses = computeTechBonuses(
      unlockedTechRef.current[wId],
      weaponLevelRef.current[wId]
    );
    const minCost = Math.max(4, Math.round(12 * bonuses.forgingCostMul));
    const woodCost = 6;
    const res = resourcesRef.current[wId];
    if (res.minerals < minCost || res.wood < woodCost) {
      onAppendLog(
        wId,
        `Faltan materiales para forjar arma: requiere ${minCost} Minerales y ${woodCost} Madera.`,
        'warn'
      );
      return;
    }
    resourcesRef.current[wId] = {
      ...res,
      minerals: res.minerals - minCost,
      wood: res.wood - woodCost,
      weapons: res.weapons + 1,
    };
    smith.forgedCount += 1;
    smith.thought = 'Forjó un arma con minerales';
    syncAllUiFromRefs(wId);
    onAppendLog(
      wId,
      `⚒ ${smith.name} (Herrero) forjó +1 Arma usando ${minCost} Minerales y ${woodCost} Madera.`,
      'ok'
    );
  };

  // Upgrade weapon tier at Equipo y Mejoras de Armas
  const handleUpgradeWeapons = () => {
    const wId = worldIdRef.current;
    const currentLv = weaponLevelRef.current[wId];
    if (currentLv >= 5) {
      onAppendLog(wId, 'Las armas ya alcanzaron el nivel máximo (Nv. 5).', 'info');
      return;
    }
    const hasArmory = structuresRef.current[wId].some(
      (s) => s.kind === 'equipo-mejoras-armas'
    );
    if (!hasArmory) {
      onAppendLog(
        wId,
        'Construye primero la estructura "Equipo y Mejoras de Armas" para mejorar el armamento.',
        'warn'
      );
      return;
    }
    const minCost = 14 + currentLv * 6;
    const woodCost = 10 + currentLv * 4;
    const res = resourcesRef.current[wId];
    if (res.minerals < minCost || res.wood < woodCost) {
      onAppendLog(
        wId,
        `Requiere ${minCost} Minerales y ${woodCost} Madera para mejorar armas a Nv. ${currentLv + 1}.`,
        'warn'
      );
      return;
    }
    resourcesRef.current[wId] = {
      ...res,
      minerals: res.minerals - minCost,
      wood: res.wood - woodCost,
    };
    const nextLv = currentLv + 1;
    weaponLevelRef.current[wId] = nextLv;
    setWeaponLevelByWorld({ ...weaponLevelRef.current });
    setResourcesByWorld({ ...resourcesRef.current });
    onAppendLog(
      wId,
      `⚔ Equipo y Mejoras de Armas ascendió al Nivel ${nextLv} (+${nextLv * 25}% poder en Guerreros).`,
      'ok'
    );
  };

  // Strictly enforce: ONLY Guerreros can fight with weapons!
  const handleOrderFightThreat = () => {
    const wId = worldIdRef.current;
    const sel = nodesRef.current[wId].find((n) => n.id === selectedNodeId);
    if (sel && sel.profession !== 'guerrero') {
      onAppendLog(
        wId,
        `${sel.name} (${getProfessionSpec(sel.profession).label}) NO puede luchar con armas. Solo los Guerreros tienen esa facultad.`,
        'warn'
      );
      return;
    }
    const warrior =
      sel ?? nodesRef.current[wId].find((n) => n.profession === 'guerrero');
    if (!warrior) {
      onAppendLog(
        wId,
        'No hay ningún nodo Guerrero en el mapa. Crea uno para luchar con armas.',
        'warn'
      );
      return;
    }
    if (resourcesRef.current[wId].weapons <= 0) {
      onAppendLog(
        wId,
        'No hay armas forjadas disponibles. Pide a un Herrero que cree armas con minerales.',
        'warn'
      );
      return;
    }
    const threats = guardiansRef.current[wId];
    if (threats.length === 0) {
      onAppendLog(wId, 'No quedan amenazas activas en esta región.', 'info');
      return;
    }
    const nearest = threats.reduce((b, c) =>
      Math.hypot(c.x - warrior.x, c.z - warrior.z) <
      Math.hypot(b.x - warrior.x, b.z - warrior.z)
        ? c
        : b
    );
    nearest.discovered = true;
    warrior.action = 'caminando';
    warrior.targetId = nearest.id;
    warrior.targetX = nearest.x;
    warrior.targetZ = nearest.z;
    warrior.actionTimer = 9.0;
    warrior.thought = `Combatiendo contra ${nearest.name}`;
    syncAllUiFromRefs(wId);
    onAppendLog(
      wId,
      `⚔ ${warrior.name} (Guerrero) avanza con arma hacia ${nearest.name}.`,
      'ok'
    );
  };

  const handleUnlockTech = (techId: TechAdvanceId) => {
    const wId = worldIdRef.current;
    const unlocked = unlockedTechRef.current[wId];
    if (unlocked.includes(techId)) return;
    import('../utils/techTree').then(({ TECH_TREE_CATALOG }) => {
      const spec = TECH_TREE_CATALOG.find((t) => t.id === techId);
      if (!spec) return;
      const res = resourcesRef.current[wId];
      if (res.knowledge < spec.costKnowledge) {
        onAppendLog(
          wId,
          `Conocimientos insuficientes para "${spec.title}".`,
          'warn'
        );
        return;
      }
      resourcesRef.current[wId] = {
        ...res,
        knowledge: res.knowledge - spec.costKnowledge,
      };
      unlockedTechRef.current[wId] = [...unlocked, techId];
      setUnlockedTechByWorld({ ...unlockedTechRef.current });
      setResourcesByWorld({ ...resourcesRef.current });
      onAppendLog(
        wId,
        `🔬 Avance científico desbloqueado: "${spec.title}" (${spec.effectSummary}).`,
        'ok'
      );
    });
  };

  const handleTriggerConversation = (sourceId?: string) => {
    const wId = worldIdRef.current;
    const list = nodesRef.current[wId];
    if (list.length < 2) return;
    const a =
      (sourceId ? list.find((n) => n.id === sourceId) : undefined) ??
      (selectedNodeId ? list.find((n) => n.id === selectedNodeId) : undefined) ??
      list[0];
    const others = list.filter((n) => n.id !== a.id);
    const b = others.reduce((best, cand) =>
      Math.hypot(cand.x - a.x, cand.z - a.z) <
      Math.hypot(best.x - a.x, best.z - a.z)
        ? cand
        : best
    );
    a.action = 'conversando';
    b.action = 'conversando';
    a.partnerId = b.id;
    b.partnerId = a.id;
    a.actionTimer = 6.5;
    b.actionTimer = 6.5;
    a.thought = `Dialogando libremente con ${b.name}...`;
    b.thought = `Evaluando a ${a.name} (Carta #${a.cardNumber})...`;
    syncAllUiFromRefs(wId);
  };

  // Three.js Scene Mounting & Autonomous Open-World Simulation
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError('WebGL no disponible en este navegador.');
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2)
    );
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const scene = new THREE.Scene();
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(
      new RoomEnvironment(),
      0.04
    ).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 500;
    renderer.setSize(width, height, false);

    const camera = new THREE.PerspectiveCamera(
      BASE_FOV,
      width / height,
      0.2,
      5800
    );
    camera.rotation.order = 'YXZ';

    // Sky Dome HD + Celestial Bodies (Zero Perimeter Walls!)
    const skyGeo = new THREE.SphereGeometry(2800, 64, 40);
    const skyMat = new THREE.MeshBasicMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
    });
    const skyDome = new THREE.Mesh(skyGeo, skyMat);
    scene.add(skyDome);

    const sunGlowTex = createCelestialGlowTexture(
      'rgba(255, 251, 235, 0.95)',
      'rgba(253, 224, 71, 0.42)',
      'rgba(251, 146, 60, 0.08)'
    );
    const sunMesh = new THREE.Mesh(
      new THREE.SphereGeometry(62, 24, 24),
      new THREE.MeshBasicMaterial({ color: 0xfffbeb, fog: false })
    );
    const sunHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: sunGlowTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      })
    );
    sunHalo.scale.set(440, 440, 1);
    sunMesh.add(sunHalo);
    scene.add(sunMesh);

    const moonGlowTex = createCelestialGlowTexture(
      'rgba(241, 245, 249, 0.85)',
      'rgba(186, 230, 253, 0.3)',
      'rgba(99, 102, 241, 0.05)'
    );
    const moonMesh = new THREE.Mesh(
      new THREE.SphereGeometry(44, 24, 24),
      new THREE.MeshBasicMaterial({ color: 0xf1f5f9, fog: false })
    );
    moonMesh.position.set(-1050, 880, -1200);
    scene.add(moonMesh);

    // Wide Barrier-Free Rolling Terrain Mesh (3200m x 3200m)
    const terrainGeo = new THREE.PlaneGeometry(3200, 3200, 96, 96);
    terrainGeo.rotateX(-Math.PI / 2);
    const terrainMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.9,
      metalness: 0.03,
    });
    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    terrainMesh.receiveShadow = true;
    scene.add(terrainMesh);

    const rebuildTerrain = (wId: OpenWorldRoomId) => {
      const posAttr = terrainGeo.attributes.position as THREE.BufferAttribute;
      const colors = new Float32Array(posAttr.count * 3);
      const colLow = new THREE.Color(
        wId === 'mundo-cordillera' ? 0x2d4a35 : 0x1e5631
      );
      const colMid = new THREE.Color(
        wId === 'mundo-cordillera' ? 0x4b5c43 : 0x2e6f40
      );
      const colHigh = new THREE.Color(
        wId === 'mundo-cordillera' ? 0x64748b : 0x4d7c3f
      );
      const cTmp = new THREE.Color();

      for (let i = 0; i < posAttr.count; i++) {
        const vx = posAttr.getX(i);
        const vz = posAttr.getZ(i);
        const vy = groundHeightAt(vx, vz, wId);
        posAttr.setY(i, vy);
        const t = THREE.MathUtils.clamp((vy + 3.5) / 8.0, 0, 1);
        if (t < 0.5) {
          cTmp.copy(colLow).lerp(colMid, t * 2);
        } else {
          cTmp.copy(colMid).lerp(colHigh, (t - 0.5) * 2);
        }
        colors[i * 3] = cTmp.r;
        colors[i * 3 + 1] = cTmp.g;
        colors[i * 3 + 2] = cTmp.b;
      }
      terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      posAttr.needsUpdate = true;
      terrainGeo.computeVertexNormals();
    };

    const hemiLight = new THREE.HemisphereLight(0xbae6fd, 0x1e293b, 0.9);
    scene.add(hemiLight);
    const dirLightOffset = new THREE.Vector3(85, 115, 65);
    const dirLight = new THREE.DirectionalLight(0xfffbeb, 1.9);
    dirLight.castShadow = !isSoftwareGl;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    dirLight.shadow.camera.near = 2;
    dirLight.shadow.camera.far = 380;
    const shD = 110;
    dirLight.shadow.camera.left = -shD;
    dirLight.shadow.camera.right = shD;
    dirLight.shadow.camera.top = shD;
    dirLight.shadow.camera.bottom = -shD;
    scene.add(dirLight);
    scene.add(dirLight.target);

    let currentSkyTex: THREE.CanvasTexture | null = null;
    const applySky = (skyId: SkyPresetId) => {
      if (currentSkyTex) currentSkyTex.dispose();
      currentSkyTex = createSkyDomeTexture(skyId, maxAnisotropy);
      skyMat.map = currentSkyTex;
      skyMat.needsUpdate = true;

      sunMesh.visible = skyId === 'dia-despejado' || skyId === 'atardecer';
      moonMesh.visible = skyId === 'noche-estrellada';

      if (skyId === 'dia-despejado') {
        scene.fog = new THREE.FogExp2(0x93c5fd, 0.00055);
        hemiLight.intensity = 1.0;
        dirLight.color.setHex(0xfffbeb);
        dirLight.intensity = 2.0;
        sunMesh.position.set(920, 960, -1180);
      } else if (skyId === 'atardecer') {
        scene.fog = new THREE.FogExp2(0x9a3412, 0.00062);
        hemiLight.intensity = 0.82;
        dirLight.color.setHex(0xfb923c);
        dirLight.intensity = 1.8;
        sunMesh.position.set(-1250, 260, -820);
      } else if (skyId === 'noche-estrellada') {
        scene.fog = new THREE.FogExp2(0x090f24, 0.00072);
        hemiLight.intensity = 0.52;
        dirLight.color.setHex(0x93c5fd);
        dirLight.intensity = 0.72;
      } else {
        scene.fog = new THREE.FogExp2(0x2e1065, 0.00062);
        hemiLight.intensity = 0.78;
        dirLight.color.setHex(0xd8b4fe);
        dirLight.intensity = 1.05;
      }
    };

    // Scene Entity Groups & Maps
    const treesGroup = new THREE.Group();
    const minesGroup = new THREE.Group();
    const donesGroup = new THREE.Group();
    const guardiansGroup = new THREE.Group();
    const structuresGroup = new THREE.Group();
    const bankLandmarksGroup = new THREE.Group();
    const charsGroup = new THREE.Group();
    const linksGroup = new THREE.Group();
    scene.add(
      treesGroup,
      minesGroup,
      donesGroup,
      guardiansGroup,
      structuresGroup,
      bankLandmarksGroup,
      charsGroup,
      linksGroup
    );

    const treeVisuals = new Map<
      string,
      { parts: NaturalTreeParts; tagKey: string; tex: THREE.CanvasTexture | null }
    >();
    const mineVisuals = new Map<
      string,
      { parts: MineralMineParts; tagKey: string; tex: THREE.CanvasTexture | null }
    >();
    const donVisuals = new Map<
      string,
      { parts: DonMeshParts; discovered: boolean }
    >();
    const guardianVisuals = new Map<
      string,
      { parts: HostileGuardianParts; tagKey: string; tex: THREE.CanvasTexture | null }
    >();
    const charVisuals = new Map<
      string,
      { parts: CharacterMeshParts; labelKey: string; tex: THREE.CanvasTexture | null }
    >();

    const syncStructures = (wId: OpenWorldRoomId, items: BuiltStructureItem[]) => {
      while (structuresGroup.children.length > 0) {
        const c = structuresGroup.children[0];
        structuresGroup.remove(c);
        disposeTreeGroup(c);
      }
      for (const st of items) {
        const mesh = buildPlaceableObject(st.kind);
        const gy = groundHeightAt(st.x, st.z, wId);
        mesh.position.set(st.x, gy, st.z);
        mesh.rotation.y = (st.rotDeg * Math.PI) / 180;
        const spec = MAIN_STRUCTURE_SPECS.find((s) => s.kind === st.kind);
        const tagTex = createWorldTagTexture(
          spec?.label ?? st.kind,
          `Por ${st.builtBy}`,
          spec?.accentCss ?? '#38bdf8'
        );
        const spr = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: tagTex,
            transparent: true,
            depthWrite: false,
          })
        );
        spr.position.set(0, 6.2, 0);
        spr.scale.set(3.4, 0.9, 1);
        mesh.add(spr);
        structuresGroup.add(mesh);
      }
    };

    const syncBankLandmarks = (wId: OpenWorldRoomId) => {
      while (bankLandmarksGroup.children.length > 0) {
        const c = bankLandmarksGroup.children[0];
        bankLandmarksGroup.remove(c);
        disposeTreeGroup(c);
      }
      const list = bankLandmarksByWorld[wId] ?? [];
      for (const lm of list) {
        const spec = getInstitutionalBankSpec(lm.kind);
        const mesh = buildInstitutionalBankMesh(lm.kind);
        const gy = groundHeightAt(lm.x, lm.z, wId);
        mesh.position.set(lm.x, gy, lm.z);
        mesh.rotation.y = (lm.rotDeg * Math.PI) / 180;

        const beacon = new THREE.Mesh(
          new THREE.CylinderGeometry(0.18, 0.35, 34, 8, 1, true),
          new THREE.MeshBasicMaterial({
            color: spec.accentHex,
            transparent: true,
            opacity: 0.14,
            side: THREE.DoubleSide,
            depthWrite: false,
          })
        );
        beacon.position.set(0, 17, 0);
        mesh.add(beacon);

        const tagTex = createWorldTagTexture(
          spec.label,
          `${spec.tierLabel} · No construible`,
          spec.accentCss
        );
        const spr = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: tagTex,
            transparent: true,
            depthWrite: false,
          })
        );
        spr.position.set(0, spec.tier === 'banco' ? 11.4 : spec.tier === 'estructura-banco' ? 8.4 : 6.4, 0);
        spr.scale.set(4.8, 1.2, 1);
        mesh.add(spr);

        bankLandmarksGroup.add(mesh);
      }
    };

    const raycaster = new THREE.Raycaster();
    const ndcVec = new THREE.Vector2();
    const raycastGround = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      ndcVec.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      ndcVec.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(ndcVec, camera);
      const hits = raycaster.intersectObject(terrainMesh, false);
      if (hits.length > 0) {
        return {
          x: THREE.MathUtils.clamp(hits[0].point.x, -WORLD_HALF_EXTENT, WORLD_HALF_EXTENT),
          z: THREE.MathUtils.clamp(hits[0].point.z, -WORLD_HALF_EXTENT, WORLD_HALF_EXTENT),
        };
      }
      return null;
    };

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 1;
      const h = container.clientHeight || 1;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };

    sceneHooksRef.current = {
      applySky,
      rebuildTerrain,
      syncStructures,
      raycastGround,
      resize: handleResize,
    };

    rebuildTerrain(worldIdRef.current);
    applySky(skyPreset);
    syncStructures(worldIdRef.current, structuresRef.current[worldIdRef.current]);
    syncBankLandmarks(worldIdRef.current);

    const resizeObserver = new ResizeObserver(() => handleResize());
    resizeObserver.observe(container);

    let frameId = 0;
    let lastTime = performance.now();
    let lastHudSync = 0;
    let lastUiSync = 0;
    let lastWorldRendered = worldIdRef.current;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      gl.flush();
      const poll = () => {
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.08);
      lastTime = now;
      const activeW = worldIdRef.current;

      if (activeW !== lastWorldRendered) {
        lastWorldRendered = activeW;
        // Clear cached visuals when switching world
        treeVisuals.forEach((v) => {
          treesGroup.remove(v.parts.root);
          disposeTreeGroup(v.parts.root);
          if (v.tex) v.tex.dispose();
        });
        treeVisuals.clear();
        mineVisuals.forEach((v) => {
          minesGroup.remove(v.parts.root);
          disposeTreeGroup(v.parts.root);
          if (v.tex) v.tex.dispose();
        });
        mineVisuals.clear();
        donVisuals.forEach((v) => {
          donesGroup.remove(v.parts.root);
          disposeTreeGroup(v.parts.root);
          v.parts.labelTex.dispose();
        });
        donVisuals.clear();
        guardianVisuals.forEach((v) => {
          guardiansGroup.remove(v.parts.root);
          disposeTreeGroup(v.parts.root);
          if (v.tex) v.tex.dispose();
        });
        guardianVisuals.clear();
        charVisuals.forEach((v) => {
          charsGroup.remove(v.parts.root);
          disposeTreeGroup(v.parts.root);
          if (v.tex) v.tex.dispose();
        });
        charVisuals.clear();
        rebuildTerrain(activeW);
        syncStructures(activeW, structuresRef.current[activeW]);
        syncBankLandmarks(activeW);
      }

      const fp = fpStateRef.current;
      const simDt = isSimRunningRef.current ? dt * simSpeedRef.current : 0;
      const bonuses = computeTechBonuses(
        unlockedTechRef.current[activeW],
        weaponLevelRef.current[activeW]
      );
      const builtStructs = structuresRef.current[activeW];
      const hasArmeria = builtStructs.some(
        (s) => s.kind === 'equipo-mejoras-armas'
      );
      const hasMercado = builtStructs.some((s) => s.kind === 'mercado');
      const hasRecoleccionPura = builtStructs.some(
        (s) => s.kind === 'recoleccion-pura'
      );
      const recoleccionMul = hasRecoleccionPura ? 1.35 : 1.0;

      // Camera Update (No perimeter walls!)
      fp.yaw = THREE.MathUtils.damp(fp.yaw, fp.targetYaw, 26, dt);
      fp.pitch = THREE.MathUtils.damp(fp.pitch, fp.targetPitch, 26, dt);
      camera.rotation.y = fp.yaw;
      camera.rotation.x = fp.pitch;

      fp.smoothZoom = THREE.MathUtils.damp(fp.smoothZoom, zoomRef.current, 16, dt);
      const targetFov = THREE.MathUtils.clamp(BASE_FOV / fp.smoothZoom, 6.5, 105);
      if (Math.abs(camera.fov - targetFov) > 0.03) {
        camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 16, dt);
        camera.updateProjectionMatrix();
      }

      let moveFwd = 0;
      let moveStrafe = 0;
      if (fp.keys.has('KeyW') || fp.keys.has('ArrowUp')) moveFwd += 1;
      if (fp.keys.has('KeyS') || fp.keys.has('ArrowDown')) moveFwd -= 1;
      if (fp.keys.has('KeyD') || fp.keys.has('ArrowRight')) moveStrafe += 1;
      if (fp.keys.has('KeyA') || fp.keys.has('ArrowLeft')) moveStrafe -= 1;

      const elevDelta =
        (fp.keys.has('KeyE') || fp.keys.has('Space') ? 1 : 0) -
        (fp.keys.has('KeyQ') || fp.keys.has('KeyC') ? 1 : 0);
      if (elevDelta !== 0) {
        fp.eyeHeight = THREE.MathUtils.clamp(
          fp.eyeHeight + elevDelta * Math.max(12, fp.eyeHeight * 0.85) * dt,
          1.75,
          140
        );
      }

      const forward = new THREE.Vector3(-Math.sin(fp.yaw), 0, -Math.cos(fp.yaw));
      const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0));
      const turbo = fp.keys.has('ShiftLeft') || fp.keys.has('ShiftRight') ? 2.2 : 1;

      if (moveFwd !== 0 || moveStrafe !== 0) {
        fp.flyTarget = null;
        if (followNodeIdRef.current) setFollowNodeId(null);
        const len = Math.hypot(moveFwd, moveStrafe);
        if (len > 0.03) {
          const step = fp.walkSpeed * turbo * Math.min(1, len) * dt;
          fp.posX = THREE.MathUtils.clamp(
            fp.posX + ((forward.x * moveFwd + right.x * moveStrafe) / len) * step,
            -WORLD_HALF_EXTENT,
            WORLD_HALF_EXTENT
          );
          fp.posZ = THREE.MathUtils.clamp(
            fp.posZ + ((forward.z * moveFwd + right.z * moveStrafe) / len) * step,
            -WORLD_HALF_EXTENT,
            WORLD_HALF_EXTENT
          );
        }
      } else if (followNodeIdRef.current) {
        const fNode = nodesRef.current[activeW].find(
          (n) => n.id === followNodeIdRef.current
        );
        if (fNode) {
          fp.flyTarget = null;
          const fDist = Math.max(8, fp.eyeHeight * 0.9);
          fp.posX = THREE.MathUtils.damp(
            fp.posX,
            fNode.x + Math.sin(fp.yaw) * fDist,
            7,
            dt
          );
          fp.posZ = THREE.MathUtils.damp(
            fp.posZ,
            fNode.z + Math.cos(fp.yaw) * fDist,
            7,
            dt
          );
        }
      } else if (fp.flyTarget) {
        const dx = fp.flyTarget.x - fp.posX;
        const dz = fp.flyTarget.z - fp.posZ;
        if (Math.hypot(dx, dz) < 1.2) {
          fp.flyTarget = null;
        } else {
          fp.posX = THREE.MathUtils.damp(fp.posX, fp.flyTarget.x, 7.5, dt);
          fp.posZ = THREE.MathUtils.damp(fp.posZ, fp.flyTarget.z, 7.5, dt);
        }
      }

      const groundY = groundHeightAt(fp.posX, fp.posZ, activeW);
      camera.position.set(
        fp.posX,
        THREE.MathUtils.damp(camera.position.y, groundY + fp.eyeHeight, 10, dt),
        fp.posZ
      );

      // Resource Discovery Check (Observer + Exploring Nodes + Recolección Pura)
      let uiDirty = false;
      const discoveryRadius = BASE_DISCOVERY_RADIUS * bonuses.discoveryRadiusMul;
      const wTrees = treesRef.current[activeW];
      const wMines = minesRef.current[activeW];
      const wDones = donesRef.current[activeW];
      const wGuards = guardiansRef.current[activeW];
      const wNodes = nodesRef.current[activeW];

      const checkDiscovered = (rx: number, rz: number) => {
        if (Math.hypot(rx - fp.posX, rz - fp.posZ) < discoveryRadius * 1.1) {
          return true;
        }
        for (let ni = 0; ni < wNodes.length; ni++) {
          if (Math.hypot(rx - wNodes[ni].x, rz - wNodes[ni].z) < discoveryRadius) {
            return true;
          }
        }
        return false;
      };

      for (let i = 0; i < wTrees.length; i++) {
        const t = wTrees[i];
        if (!t.discovered && checkDiscovered(t.x, t.z)) {
          t.discovered = true;
          uiDirty = true;
          logEventRef.current(
            activeW,
            `🌲 Descubierto ${t.kind === 'maderero' ? 'Árbol Maderero' : 'Árbol Frutal'} en (${t.x}m, ${t.z}m).`,
            'info'
          );
        }
        if (t.felled && simDt > 0) {
          t.regrowTimer -= simDt * bonuses.regrowthSpeedMul;
          if (t.regrowTimer <= 0) {
            t.felled = false;
            t.yieldLeft = 1;
            uiDirty = true;
          }
        }
      }

      for (let i = 0; i < wMines.length; i++) {
        const m = wMines[i];
        if (!m.discovered && checkDiscovered(m.x, m.z)) {
          m.discovered = true;
          uiDirty = true;
          logEventRef.current(
            activeW,
            `⛏ Descubierta Mina de Minerales en (${m.x}m, ${m.z}m).`,
            'ok'
          );
        }
        if (m.cooldown > 0 && simDt > 0) {
          m.cooldown = Math.max(0, m.cooldown - simDt);
        }
      }

      for (let i = 0; i < wDones.length; i++) {
        const d = wDones[i];
        if (!d.discovered && checkDiscovered(d.x, d.z)) {
          d.discovered = true;
          uiDirty = true;
        }
      }

      for (let i = 0; i < wGuards.length; i++) {
        const g = wGuards[i];
        if (!g.discovered && checkDiscovered(g.x, g.z)) {
          g.discovered = true;
          uiDirty = true;
        }
      }

      // Passive Market & Scholar yields
      if (simDt > 0 && (hasMercado || wNodes.some((n) => n.profession === 'erudito'))) {
        if (hasMercado && Math.random() < simDt * 0.16 * bonuses.marketBonusMul) {
          resourcesRef.current[activeW].food += Math.round(4 * bonuses.marketBonusMul);
          resourcesRef.current[activeW].wood += Math.round(3 * bonuses.marketBonusMul);
          uiDirty = true;
        }
      }

      // Update Tree Visuals
      for (let i = 0; i < wTrees.length; i++) {
        const t = wTrees[i];
        let v = treeVisuals.get(t.id);
        if (!v) {
          const parts = buildNaturalTreeMesh(t.kind);
          parts.root.position.set(t.x, groundHeightAt(t.x, t.z, activeW), t.z);
          treesGroup.add(parts.root);
          v = { parts, tagKey: '', tex: null };
          treeVisuals.set(t.id, v);
        }
        v.parts.canopyGroup.visible = t.discovered && !t.felled;
        v.parts.stumpGroup.visible = t.discovered;
        v.parts.mistMarker.visible = !t.discovered;
        const nextKey = !t.discovered
          ? 'hidden'
          : t.felled
            ? `felled-${t.kind}`
            : `ready-${t.kind}`;
        if (v.tagKey !== nextKey) {
          v.tagKey = nextKey;
          if (v.tex) v.tex.dispose();
          v.tex = !t.discovered
            ? createWorldTagTexture('? Recurso Oculto', 'Acércate para descubrir', '#94a3b8')
            : t.felled
              ? createWorldTagTexture(
                  t.kind === 'maderero' ? 'Tocón Maderero' : 'Tocón Frutal',
                  'Regenerando...',
                  '#fbbf24'
                )
              : createWorldTagTexture(
                  t.kind === 'maderero' ? 'Árbol Maderero' : 'Árbol Frutal',
                  t.kind === 'maderero' ? 'Da Madera al cortarse' : 'Da Fruta / Alimento',
                  t.kind === 'maderero' ? '#4ade80' : '#fb923c'
                );
          const sprMat = v.parts.labelSprite.material as THREE.SpriteMaterial;
          sprMat.map = v.tex;
          sprMat.needsUpdate = true;
        }
      }

      // Update Mine Visuals
      for (let i = 0; i < wMines.length; i++) {
        const m = wMines[i];
        let v = mineVisuals.get(m.id);
        if (!v) {
          const parts = buildMineralMineMesh();
          parts.root.position.set(m.x, groundHeightAt(m.x, m.z, activeW), m.z);
          minesGroup.add(parts.root);
          v = { parts, tagKey: '', tex: null };
          mineVisuals.set(m.id, v);
        }
        v.parts.oreGroup.visible = m.discovered && m.remainingCharges > 0;
        v.parts.mistMarker.visible = !m.discovered;
        const key = m.discovered ? `mine-${m.remainingCharges}` : 'hidden';
        if (v.tagKey !== key) {
          v.tagKey = key;
          if (v.tex) v.tex.dispose();
          v.tex = m.discovered
            ? createWorldTagTexture(
                'Mina de Minerales',
                `Vetas restantes: ${m.remainingCharges}`,
                '#38bdf8'
              )
            : createWorldTagTexture(
                '? Veta Oculta',
                'Explora para descubrir mina',
                '#94a3b8'
              );
          const sprMat = v.parts.labelSprite.material as THREE.SpriteMaterial;
          sprMat.map = v.tex;
          sprMat.needsUpdate = true;
        }
      }

      // Update Dones Visuals
      const activeDonIds = new Set(wDones.map((d) => d.id));
      donVisuals.forEach((v, id) => {
        if (!activeDonIds.has(id)) {
          donesGroup.remove(v.parts.root);
          disposeTreeGroup(v.parts.root);
          v.parts.labelTex.dispose();
          donVisuals.delete(id);
        }
      });
      for (let i = 0; i < wDones.length; i++) {
        const d = wDones[i];
        let v = donVisuals.get(d.id);
        if (!v) {
          const bp = DON_CATALOG.find((c) => c.id === d.blueprintId) ?? DON_CATALOG[0];
          const parts = buildDonLuminousMesh(bp);
          parts.root.position.set(d.x, groundHeightAt(d.x, d.z, activeW), d.z);
          donesGroup.add(parts.root);
          v = { parts, discovered: d.discovered };
          donVisuals.set(d.id, v);
        }
        v.parts.root.visible = d.discovered;
        v.parts.crystal.position.y = 1.25 + Math.sin(now * 0.0028 + i) * 0.2;
        v.parts.crystal.rotation.y = now * 0.0014 + i;
      }

      // Update Hostile Guardians Visuals
      const activeGuardIds = new Set(wGuards.map((g) => g.id));
      guardianVisuals.forEach((v, id) => {
        if (!activeGuardIds.has(id)) {
          guardiansGroup.remove(v.parts.root);
          disposeTreeGroup(v.parts.root);
          if (v.tex) v.tex.dispose();
          guardianVisuals.delete(id);
        }
      });
      for (let i = 0; i < wGuards.length; i++) {
        const g = wGuards[i];
        let v = guardianVisuals.get(g.id);
        if (!v) {
          const parts = buildHostileGuardianMesh();
          parts.root.position.set(g.x, groundHeightAt(g.x, g.z, activeW), g.z);
          guardiansGroup.add(parts.root);
          v = { parts, tagKey: '', tex: null };
          guardianVisuals.set(g.id, v);
        }
        v.parts.root.visible = g.discovered;
        v.parts.coreMesh.rotation.y = now * 0.002 + i;
        v.parts.ringMesh.rotation.x = now * 0.0015;
        const gKey = `${g.name}-${g.hp}`;
        if (v.tagKey !== gKey) {
          v.tagKey = gKey;
          if (v.tex) v.tex.dispose();
          v.tex = createWorldTagTexture(
            `⚔ ${g.name}`,
            `HP ${g.hp}/${g.maxHp} · Solo Guerreros`,
            '#fb7185'
          );
          const sprMat = v.parts.labelSprite.material as THREE.SpriteMaterial;
          sprMat.map = v.tex;
          sprMat.needsUpdate = true;
        }
      }

      // Clear temporary dialogue lines
      while (linksGroup.children.length > 0) {
        const c = linksGroup.children[0];
        linksGroup.remove(c);
        disposeTreeGroup(c);
      }

      // Autonomous Profession-Specific Node AI Loop
      for (let i = 0; i < wNodes.length; i++) {
        const node = wNodes[i];
        const profSpec = getProfessionSpec(node.profession);
        let v = charVisuals.get(node.id);
        if (!v) {
          const parts = buildCharacterMesh(node.gender, profSpec.accentHex);
          charsGroup.add(parts.root);
          v = { parts, labelKey: '', tex: null };
          charVisuals.set(node.id, v);
        }

        let isMoving = false;
        if (simDt > 0) {
          node.actionTimer -= simDt;
          const dx = node.targetX - node.x;
          const dz = node.targetZ - node.z;
          const dist = Math.hypot(dx, dz);

          if (dist > 1.2) {
            isMoving = true;
            const speed = 6.2 * node.personality.walkSpeedMul;
            const step = Math.min(dist, speed * simDt);
            node.x += (dx / dist) * step;
            node.z += (dz / dist) * step;
            node.yaw = Math.atan2(dx, dz);
          }

          // 1. RECOLECTOR DE DONES: ONLY searches & collects luminous Dones!
          if (node.profession === 'recolector-dones') {
            const hitDon = wDones.find(
              (d) => Math.hypot(d.x - node.x, d.z - node.z) < 2.8
            );
            if (hitDon) {
              const bp =
                DON_CATALOG.find((c) => c.id === hitDon.blueprintId) ??
                DON_CATALOG[0];
              donesRef.current[activeW] = donesRef.current[activeW].filter(
                (d) => d.id !== hitDon.id
              );
              setInventoryByWorld((prev) => ({
                ...prev,
                [activeW]: [...prev[activeW], bp.name],
              }));
              node.donesCount += 1;
              if (bp.category === 'conocimiento') {
                resourcesRef.current[activeW].knowledge += 1;
              }
              node.thought = `✦ Recolectó Don: ${bp.name}`;
              node.actionTimer = 0.4;
              uiDirty = true;
              logEventRef.current(
                activeW,
                `✦ ${node.name} (Recolector de Dones) recolectó "${bp.name}"${bp.category === 'conocimiento' ? ' (+1 Conocimiento)' : ''}.`,
                'ok'
              );
            } else if (!isMoving || node.actionTimer <= 0) {
              const discDones = donesRef.current[activeW].filter((d) => d.discovered);
              if (discDones.length > 0) {
                const nearest = discDones.reduce((b, c) =>
                  Math.hypot(c.x - node.x, c.z - node.z) <
                  Math.hypot(b.x - node.x, b.z - node.z)
                    ? c
                    : b
                );
                node.targetX = nearest.x;
                node.targetZ = nearest.z;
                node.action = 'recolectando';
                node.actionTimer = 7.0;
                node.thought = 'Buscando don luminoso...';
              } else {
                const rAng = Math.random() * Math.PI * 2;
                const rD = 35 + Math.random() * 85;
                node.targetX = THREE.MathUtils.clamp(
                  node.x + Math.cos(rAng) * rD,
                  -WORLD_HALF_EXTENT + 40,
                  WORLD_HALF_EXTENT - 40
                );
                node.targetZ = THREE.MathUtils.clamp(
                  node.z + Math.sin(rAng) * rD,
                  -WORLD_HALF_EXTENT + 40,
                  WORLD_HALF_EXTENT - 40
                );
                node.action = 'explorando';
                node.actionTimer = 5.5;
                node.thought = 'Rastreando dones ocultos...';
              }
            }
          }

          // 2. GUERRERO: ONLY role capable of fighting with weapons!
          else if (node.profession === 'guerrero') {
            const targetThreat = wGuards.find(
              (g) => Math.hypot(g.x - node.x, g.z - node.z) < 3.4
            );
            if (targetThreat && resourcesRef.current[activeW].weapons > 0) {
              const dmg = Math.round(40 * bonuses.combatPowerMul);
              targetThreat.hp = Math.max(0, targetThreat.hp - dmg);
              node.thought = `⚔ Combate (${targetThreat.hp} HP)`;
              if (targetThreat.hp <= 0) {
                guardiansRef.current[activeW] = guardiansRef.current[activeW].filter(
                  (g) => g.id !== targetThreat.id
                );
                resourcesRef.current[activeW].minerals += 18;
                resourcesRef.current[activeW].knowledge += 1;
                node.defeatedCount += 1;
                node.thought = `⚔ Venció a ${targetThreat.name}!`;
                logEventRef.current(
                  activeW,
                  `⚔ ${node.name} (Guerrero) venció a ${targetThreat.name} con arma (+18 Minerales, +1 Conocimiento).`,
                  'ok'
                );
              }
              node.actionTimer = 1.6;
              uiDirty = true;
            } else if (!isMoving || node.actionTimer <= 0) {
              const discGuards = guardiansRef.current[activeW].filter(
                (g) => g.discovered
              );
              if (
                discGuards.length > 0 &&
                resourcesRef.current[activeW].weapons > 0
              ) {
                const nearest = discGuards.reduce((b, c) =>
                  Math.hypot(c.x - node.x, c.z - node.z) <
                  Math.hypot(b.x - node.x, b.z - node.z)
                    ? c
                    : b
                );
                node.targetX = nearest.x;
                node.targetZ = nearest.z;
                node.thought = `Patrullando hacia ${nearest.name}`;
                node.actionTimer = 6.5;
              } else {
                const rAng = Math.random() * Math.PI * 2;
                node.targetX = THREE.MathUtils.clamp(
                  node.x * 0.5 + Math.cos(rAng) * 45,
                  -WORLD_HALF_EXTENT + 40,
                  WORLD_HALF_EXTENT - 40
                );
                node.targetZ = THREE.MathUtils.clamp(
                  node.z * 0.5 + Math.sin(rAng) * 45,
                  -WORLD_HALF_EXTENT + 40,
                  WORLD_HALF_EXTENT - 40
                );
                node.thought =
                  resourcesRef.current[activeW].weapons > 0
                    ? 'Patrullando terreno abierto'
                    : 'Esperando arma del Herrero';
                node.actionTimer = 5.0;
              }
            }
          }

          // 3. HERRERO: Creates weapons from collected minerals & wood
          else if (node.profession === 'herrero') {
            if (node.actionTimer <= 0) {
              const minCost = Math.max(4, Math.round(12 * bonuses.forgingCostMul));
              const res = resourcesRef.current[activeW];
              if (res.minerals >= minCost && res.wood >= 6) {
                res.minerals -= minCost;
                res.wood -= 6;
                res.weapons += 1;
                node.forgedCount += 1;
                node.thought = `⚒ Forjó Arma (#${node.forgedCount})`;
                logEventRef.current(
                  activeW,
                  `⚒ ${node.name} (Herrero) forjó +1 Arma (-${minCost} Minerales, -6 Madera).`,
                  'ok'
                );
                uiDirty = true;
              } else {
                const rAng = Math.random() * Math.PI * 2;
                node.targetX = Math.cos(rAng) * 18;
                node.targetZ = Math.sin(rAng) * 18;
                node.thought = `Requiere ${minCost} Minerales para forjar`;
              }
              node.actionTimer = hasArmeria ? 5.2 : 8.5;
            }
          }

          // 4. LEÑADOR: Cuts timber trees (wood) or fruit trees (food)
          else if (node.profession === 'lenador') {
            const hitTree = wTrees.find(
              (t) =>
                t.discovered &&
                !t.felled &&
                Math.hypot(t.x - node.x, t.z - node.z) < 3.0
            );
            if (hitTree) {
              hitTree.felled = true;
              hitTree.regrowTimer = 24;
              const amt = Math.round(
                (hitTree.kind === 'maderero' ? 18 : 16) *
                  bonuses.gatherEfficiencyMul *
                  bonuses.forestBonusMul *
                  recoleccionMul
              );
              if (hitTree.kind === 'maderero') {
                resourcesRef.current[activeW].wood += amt;
                node.thought = `Cortó madera (+${amt})`;
              } else {
                resourcesRef.current[activeW].food += amt;
                node.thought = `Cosechó fruta (+${amt})`;
              }
              node.harvestedCount += 1;
              node.actionTimer = 0.6;
              uiDirty = true;
            } else if (!isMoving || node.actionTimer <= 0) {
              const readyTrees = wTrees.filter((t) => t.discovered && !t.felled);
              if (readyTrees.length > 0) {
                const nearest = readyTrees.reduce((b, c) =>
                  Math.hypot(c.x - node.x, c.z - node.z) <
                  Math.hypot(b.x - node.x, b.z - node.z)
                    ? c
                    : b
                );
                node.targetX = nearest.x;
                node.targetZ = nearest.z;
                node.thought =
                  nearest.kind === 'maderero'
                    ? 'Yendo a cortar árbol maderero'
                    : 'Yendo a cortar árbol frutal';
                node.actionTimer = 7.0;
              } else {
                const rAng = Math.random() * Math.PI * 2;
                node.targetX = node.x + Math.cos(rAng) * 45;
                node.targetZ = node.z + Math.sin(rAng) * 45;
                node.thought = 'Buscando árboles ocultos...';
                node.actionTimer = 5.5;
              }
            }
          }

          // 5. MINERO: Extracts minerals from discovered mines
          else if (node.profession === 'minero') {
            const hitMine = wMines.find(
              (m) =>
                m.discovered &&
                m.remainingCharges > 0 &&
                m.cooldown <= 0 &&
                Math.hypot(m.x - node.x, m.z - node.z) < 4.2
            );
            if (hitMine) {
              hitMine.remainingCharges -= 1;
              hitMine.cooldown = 6.5;
              const amt = Math.round(
                14 * bonuses.gatherEfficiencyMul * recoleccionMul
              );
              resourcesRef.current[activeW].minerals += amt;
              node.harvestedCount += 1;
              node.thought = `Extrajo +${amt} Minerales`;
              node.actionTimer = 1.2;
              uiDirty = true;
            } else if (!isMoving || node.actionTimer <= 0) {
              const openMines = wMines.filter(
                (m) => m.discovered && m.remainingCharges > 0
              );
              if (openMines.length > 0) {
                const nearest = openMines.reduce((b, c) =>
                  Math.hypot(c.x - node.x, c.z - node.z) <
                  Math.hypot(b.x - node.x, b.z - node.z)
                    ? c
                    : b
                );
                node.targetX = nearest.x;
                node.targetZ = nearest.z;
                node.thought = 'Extrayendo en mina de minerales';
                node.actionTimer = 7.5;
              } else {
                const rAng = Math.random() * Math.PI * 2;
                node.targetX = node.x + Math.cos(rAng) * 55;
                node.targetZ = node.z + Math.sin(rAng) * 55;
                node.thought = 'Buscando minas ocultas...';
                node.actionTimer = 6.0;
              }
            }
          }

          // 6. CONSTRUCTOR / COMERCIANTE / ERUDITO: explore, share knowledge & support structures
          else if (node.actionTimer <= 0) {
            if (node.profession === 'erudito') {
              resourcesRef.current[activeW].knowledge += 1;
              node.thought = 'Investiga (+1 Conocimiento)';
              node.actionTimer = 12.0;
              uiDirty = true;
            } else if (node.profession === 'comerciante') {
              resourcesRef.current[activeW].food += Math.round(
                6 * bonuses.marketBonusMul
              );
              resourcesRef.current[activeW].wood += Math.round(
                6 * bonuses.marketBonusMul
              );
              node.thought = 'Comercio activo (+Alim/Mad)';
              node.actionTimer = 8.5;
              uiDirty = true;
            } else {
              node.actionTimer = 5.5;
              node.thought = 'Inspeccionando obras';
            }
            const rAng = Math.random() * Math.PI * 2;
            node.targetX = THREE.MathUtils.clamp(
              node.x * 0.5 + Math.cos(rAng) * 38,
              -WORLD_HALF_EXTENT + 40,
              WORLD_HALF_EXTENT - 40
            );
            node.targetZ = THREE.MathUtils.clamp(
              node.z * 0.5 + Math.sin(rAng) * 38,
              -WORLD_HALF_EXTENT + 40,
              WORLD_HALF_EXTENT - 40
            );
          }

          // Free node-to-node dialogue: distinguish Aliado vs Potencial Enemigo
          if (simDt > 0 && node.action !== 'conversando') {
            const nearbyStranger = wNodes.find(
              (other) =>
                other.id !== node.id &&
                !node.unlockedFromIds.includes(other.id) &&
                Math.hypot(other.x - node.x, other.z - node.z) < 4.2
            );
            if (nearbyStranger) {
              node.action = 'conversando';
              node.partnerId = nearbyStranger.id;
              node.actionTimer = 4.5;
              if (nearbyStranger.action !== 'conversando') {
                nearbyStranger.action = 'conversando';
                nearbyStranger.partnerId = node.id;
                nearbyStranger.actionTimer = 4.5;
              }
            }
          }

          if (node.action === 'conversando' && node.partnerId) {
            const partner = wNodes.find((p) => p.id === node.partnerId);
            if (partner && Math.hypot(partner.x - node.x, partner.z - node.z) < 5.0) {
              const firstMeeting = !node.unlockedFromIds.includes(partner.id);
              const isAlly = node.alliedIds.includes(partner.id);
              const isEnemy = node.enemyIds.includes(partner.id);
              const lineColor = isAlly
                ? 0x34d399
                : isEnemy
                  ? 0xf43f5e
                  : 0xfbbf24;
              const pts = [
                new THREE.Vector3(node.x, groundHeightAt(node.x, node.z, activeW) + 1.2, node.z),
                new THREE.Vector3(partner.x, groundHeightAt(partner.x, partner.z, activeW) + 1.2, partner.z),
              ];
              linksGroup.add(
                new THREE.Line(
                  new THREE.BufferGeometry().setFromPoints(pts),
                  new THREE.LineBasicMaterial({ color: lineColor })
                )
              );

              if (firstMeeting) {
                const outcome = evaluateFreeDialogue(
                  { ...node, personalityKey: node.personality.key },
                  { ...partner, personalityKey: partner.personality.key },
                  bonuses.diplomacyAffinityBonus
                );
                node.unlockedFromIds.push(partner.id);
                if (!partner.unlockedFromIds.includes(node.id)) {
                  partner.unlockedFromIds.push(node.id);
                }
                node.learnedKnowledge.push(partner.practicalSkills[0]);
                if (!partner.learnedKnowledge.includes(node.practicalSkills[0])) {
                  partner.learnedKnowledge.push(node.practicalSkills[0]);
                }

                if (outcome.verdict === 'aliado') {
                  if (!node.alliedIds.includes(partner.id)) {
                    node.alliedIds.push(partner.id);
                  }
                  if (!partner.alliedIds.includes(node.id)) {
                    partner.alliedIds.push(node.id);
                  }
                  node.thought = `🤝 Aliado: ${partner.name} (#${partner.cardNumber})`;
                  partner.thought = `🤝 Aliado: ${node.name} (#${node.cardNumber})`;
                } else {
                  if (!node.enemyIds.includes(partner.id)) {
                    node.enemyIds.push(partner.id);
                  }
                  if (!partner.enemyIds.includes(node.id)) {
                    partner.enemyIds.push(node.id);
                  }
                  node.thought = `⚠ Enemigo pot.: ${partner.name}`;
                  partner.thought = `⚠ Enemigo pot.: ${node.name}`;
                }

                const note = `${outcome.verdict === 'aliado' ? 'Aliado' : 'Potencial Enemigo'} · ${partner.name} (#${partner.cardNumber}): ${outcome.reason}`;
                node.diplomacyNotes = [note, ...node.diplomacyNotes].slice(0, 4);
                const partnerNote = `${outcome.verdict === 'aliado' ? 'Aliado' : 'Potencial Enemigo'} · ${node.name} (#${node.cardNumber}): ${outcome.reason}`;
                partner.diplomacyNotes = [partnerNote, ...partner.diplomacyNotes].slice(0, 4);

                resourcesRef.current[activeW].knowledge += 1;
                uiDirty = true;

                logEventRef.current(
                  activeW,
                  `💬 ${outcome.lineA} → ${outcome.verdict === 'aliado' ? 'ALIADO' : 'POTENCIAL ENEMIGO'} (${outcome.reason}) [+1 Conocimiento]`,
                  outcome.verdict === 'aliado' ? 'ok' : 'warn'
                );
              }
            } else if (partner) {
              node.targetX = partner.x;
              node.targetZ = partner.z;
            }
          }
        }

        // Render articulated rig on terrain height
        const ny = groundHeightAt(node.x, node.z, activeW);
        v.parts.root.position.set(node.x, ny, node.z);
        v.parts.root.rotation.y = THREE.MathUtils.damp(
          v.parts.root.rotation.y,
          node.yaw,
          10,
          dt
        );
        if (isMoving && simDt > 0) {
          node.walkPhase += simDt * 7.5;
          const sw = Math.sin(node.walkPhase) * 0.55;
          v.parts.leftLegPivot.rotation.x = sw;
          v.parts.rightLegPivot.rotation.x = -sw;
          v.parts.leftArmPivot.rotation.x = -sw * 0.75;
          v.parts.rightArmPivot.rotation.x = sw * 0.75;
        }

        const labelKey = `${node.name}|${profSpec.shortLabel}|${node.thought}`;
        if (v.labelKey !== labelKey) {
          v.labelKey = labelKey;
          if (v.tex) v.tex.dispose();
          v.tex = createCharacterNameplateTexture({
            name: node.name,
            gender: node.gender,
            personalityLabel: node.personality.label,
            professionLabel: profSpec.shortLabel,
            accentCss: profSpec.accentCss,
            thought: node.thought,
            isInteracting: node.action === 'conversando',
            unlockedCount: node.learnedKnowledge.length,
          });
          const sprMat = v.parts.nameSprite.material as THREE.SpriteMaterial;
          sprMat.map = v.tex;
          sprMat.needsUpdate = true;
        }
      }

      if (uiDirty || now - lastUiSync > 700) {
        lastUiSync = now;
        syncAllUiFromRefs(activeW);
      }

      // Shadow frustum tracks observer camera
      const sx = Math.round(fp.posX / 12) * 12;
      const sz = Math.round(fp.posZ / 12) * 12;
      dirLight.target.position.set(sx, groundY, sz);
      dirLight.position.set(
        sx + dirLightOffset.x,
        groundY + dirLightOffset.y,
        sz + dirLightOffset.z
      );

      renderer.render(scene, camera);

      if (now - lastHudSync > 120) {
        lastHudSync = now;
        const deg = (((-fp.yaw * 180) / Math.PI) % 360 + 360) % 360;
        setPlayerHud({ x: fp.posX, z: fp.posZ, headingDeg: Math.round(deg) });
      }

      if (isSoftwareGl) {
        afterDraw(() => tick(performance.now()));
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      if (currentSkyTex) currentSkyTex.dispose();
      sunGlowTex.dispose();
      moonGlowTex.dispose();
      envTex.dispose();
      treeVisuals.forEach((v) => v.tex?.dispose());
      mineVisuals.forEach((v) => v.tex?.dispose());
      donVisuals.forEach((v) => v.parts.labelTex.dispose());
      guardianVisuals.forEach((v) => v.tex?.dispose());
      charVisuals.forEach((v) => v.tex?.dispose());
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry.dispose();
          if (Array.isArray(m.material)) m.material.forEach((mm) => mm.dispose());
          else m.material.dispose();
        }
      });
      renderer.dispose();
      sceneHooksRef.current = null;
    };
  }, []);

  useEffect(() => {
    sceneHooksRef.current?.applySky(skyPreset);
  }, [skyPreset]);

  useEffect(() => {
    sceneHooksRef.current?.resize();
  }, [isFullscreen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        ['INPUT', 'SELECT', 'TEXTAREA'].includes(
          (e.target as HTMLElement)?.tagName
        )
      ) {
        return;
      }
      fpStateRef.current.keys.add(e.code);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      fpStateRef.current.keys.delete(e.code);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.12 : 0.89;
      setZoom((z) =>
        Math.round(Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, z * factor)) * 100) /
        100
      );
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  const handleToggleFullscreen = async () => {
    const el = viewportRef.current;
    if (!el) return;
    if (!isFullscreen) {
      setIsFullscreen(true);
      try {
        if (el.requestFullscreen) await el.requestFullscreen();
      } catch {
        // Fallback CSS fullscreen active
      }
    } else {
      setIsFullscreen(false);
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
      } catch {
        // Ignore
      }
    }
  };

  const clampZoom = (z: number) =>
    Math.round(Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, z)) * 100) / 100;

  const panWorldByDelta = (dx: number, dy: number) => {
    const fp = fpStateRef.current;
    fp.flyTarget = null;
    if (followNodeIdRef.current) setFollowNodeId(null);
    const scale =
      Math.max(0.08, fp.eyeHeight * 0.012) /
      Math.max(0.45, fp.smoothZoom);
    const sinY = Math.sin(fp.yaw);
    const cosY = Math.cos(fp.yaw);
    const rightStep = -dx * scale;
    const fwdStep = dy * scale;
    fp.posX = THREE.MathUtils.clamp(
      fp.posX + cosY * rightStep + -sinY * fwdStep,
      -WORLD_HALF_EXTENT,
      WORLD_HALF_EXTENT
    );
    fp.posZ = THREE.MathUtils.clamp(
      fp.posZ + -sinY * rightStep + -cosY * fwdStep,
      -WORLD_HALF_EXTENT,
      WORLD_HALF_EXTENT
    );
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointersRef.current.size === 1) {
      const mode: 'look' | 'pan' =
        e.button === 2 || e.button === 1 || (e.button === 0 && e.shiftKey)
          ? 'pan'
          : 'look';
      dragRef.current = { mode, lastX: e.clientX, lastY: e.clientY };
      setDragVisual(mode);
    } else if (pointersRef.current.size === 2) {
      const pts = Array.from(pointersRef.current.values());
      pinchRef.current = {
        dist: Math.max(10, Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y)),
        cx: (pts[0].x + pts[1].x) * 0.5,
        cy: (pts[0].y + pts[1].y) * 0.5,
        zoom: zoomRef.current,
      };
      dragRef.current = null;
      setDragVisual('pan');
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointersRef.current.has(e.pointerId)) {
      pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }
    if (pointersRef.current.size === 2 && pinchRef.current) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const cx = (pts[0].x + pts[1].x) * 0.5;
      const cy = (pts[0].y + pts[1].y) * 0.5;
      panWorldByDelta(cx - pinchRef.current.cx, cy - pinchRef.current.cy);
      setZoom(clampZoom(pinchRef.current.zoom * (dist / pinchRef.current.dist)));
      pinchRef.current.cx = cx;
      pinchRef.current.cy = cy;
    } else if (pointersRef.current.size === 1 && dragRef.current) {
      const d = dragRef.current;
      const dx = e.clientX - d.lastX;
      const dy = e.clientY - d.lastY;
      d.lastX = e.clientX;
      d.lastY = e.clientY;
      if (d.mode === 'pan') {
        panWorldByDelta(dx, dy);
      } else {
        const sens =
          fpStateRef.current.lookSensitivity /
          Math.pow(Math.max(0.45, fpStateRef.current.smoothZoom), 0.85);
        fpStateRef.current.targetYaw -= dx * sens;
        fpStateRef.current.targetPitch = THREE.MathUtils.clamp(
          fpStateRef.current.targetPitch - dy * sens,
          -1.25,
          1.25
        );
      }
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) pinchRef.current = null;
    if (pointersRef.current.size === 0) {
      dragRef.current = null;
      setDragVisual('none');
    }
  };

  const handleDoubleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const hit = sceneHooksRef.current?.raycastGround(e.clientX, e.clientY);
    if (hit) {
      setFollowNodeId(null);
      const fp = fpStateRef.current;
      fp.flyTarget = {
        x: hit.x - Math.sin(fp.yaw) * 14,
        z: hit.z - Math.cos(fp.yaw) * 14,
      };
    }
  };

  const meta = ROOM_METADATA[worldId];
  const res = resourcesByWorld[worldId];
  const activeNodes = nodesByWorld[worldId];
  const activeTrees = treesByWorld[worldId];
  const activeMines = minesByWorld[worldId];
  const activeDones = donesByWorld[worldId];
  const activeGuards = guardiansByWorld[worldId];
  const activeStructures = structuresByWorld[worldId];
  const unlockedTech = unlockedTechByWorld[worldId];
  const weaponLevel = weaponLevelByWorld[worldId];
  const bonuses = computeTechBonuses(unlockedTech, weaponLevel);

  const discTrees = activeTrees.filter((t) => t.discovered).length;
  const discMines = activeMines.filter((m) => m.discovered).length;
  const discDones = activeDones.filter((d) => d.discovered).length;

  const toggleDrawer = (tab: WorldDrawerTab) => {
    setDrawerTab((cur) => (cur === tab ? null : tab));
  };

  return (
    <div
      ref={viewportRef}
      className="relative h-full w-full overflow-hidden bg-[#030712]"
    >
      {/* Full-Viewport 3D WebGL Canvas */}
      <div
        ref={mountRef}
        onContextMenu={(e) => e.preventDefault()}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onDoubleClick={handleDoubleClick}
        className={`h-full w-full touch-none select-none ${
          dragVisual === 'pan'
            ? 'cursor-move'
            : dragVisual === 'look'
              ? 'cursor-grabbing'
              : 'cursor-grab'
        }`}
      />

      {webglError && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#040814]/95 p-6 text-center font-mono text-xs text-amber-300">
          {webglError}
        </div>
      )}

      {/* Slim Top HUD: Controls + Compact Resource Counters */}
      {showHud && (
        <div className="pointer-events-none absolute top-3 left-3 right-3 z-20 flex flex-wrap items-start justify-between gap-2 font-mono text-[11px]">
          <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 rounded-lg border border-slate-700/85 bg-[#050b18]/92 px-2 py-1 shadow-lg">
            <span className="flex items-center gap-1 font-bold text-emerald-300 px-1">
              <Compass className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{meta.shortTitle}</span>
            </span>

            <button
              type="button"
              onClick={() => setIsObserverOnly((v) => !v)}
              className={`flex items-center gap-1 rounded border px-2 py-1 font-semibold cursor-pointer ${
                isObserverOnly
                  ? 'border-cyan-400 bg-cyan-950/75 text-cyan-200'
                  : 'border-amber-400 bg-amber-950/75 text-amber-200'
              }`}
            >
              {isObserverOnly ? (
                <Eye className="h-3 w-3" />
              ) : (
                <Pencil className="h-3 w-3" />
              )}
              <span>{isObserverOnly ? 'Observador' : 'Editor'}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsSimRunning((r) => !r)}
              className={`flex items-center gap-1 rounded border px-2 py-1 font-semibold cursor-pointer ${
                isSimRunning
                  ? 'border-emerald-400/75 bg-emerald-950/70 text-emerald-200'
                  : 'border-slate-700 bg-[#0b152a] text-slate-300'
              }`}
            >
              {isSimRunning ? (
                <Pause className="h-3 w-3" />
              ) : (
                <Play className="h-3 w-3" />
              )}
              <span className="hidden md:inline">
                {isSimRunning ? 'Simulando' : 'Pausada'}
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                setSimSpeed((s) => (s === 1 ? 2 : s === 2 ? 4 : 1))
              }
              className="flex items-center gap-1 rounded border border-slate-700 bg-[#0b152a] px-2 py-1 font-semibold text-amber-300 tabular-nums cursor-pointer"
            >
              <FastForward className="h-3 w-3" />
              <span>{simSpeed}×</span>
            </button>

            <div className="hidden items-center gap-2 border-l border-slate-700/80 pl-2 text-[10px] tabular-nums lg:flex">
              <span className="text-orange-300">Alim: <strong>{res.food}</strong></span>
              <span className="text-emerald-300">Mad: <strong>{res.wood}</strong></span>
              <span className="text-cyan-300">Min: <strong>{res.minerals}</strong></span>
              <span className="text-rose-300">Armas: <strong>{res.weapons}</strong></span>
              <span className="text-violet-300">Conoc: <strong>{res.knowledge}</strong></span>
            </div>
          </div>

          {/* Top-Right Quick World Switch, Zoom, Controls & Fullscreen */}
          <div className="pointer-events-auto flex flex-wrap items-center gap-1.5">
            <div className="hidden items-center gap-1 rounded-lg border border-slate-700/85 bg-[#050b18]/92 p-1 sm:flex">
              {OPEN_WORLD_ROOM_IDS.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectRoom(id)}
                  className={`rounded px-2 py-0.5 text-[10px] font-semibold cursor-pointer ${
                    id === worldId
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {ROOM_METADATA[id].shortTitle}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-0.5 rounded-lg border border-slate-700/85 bg-[#050b18]/92 p-0.5">
              <span className="px-1.5 text-[10px] text-cyan-300 tabular-nums">
                {zoom.toFixed(1)}×
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => clampZoom(z * 1.35))}
                aria-label="Acercar zoom"
                className="rounded p-1 text-slate-200 hover:bg-slate-800 hover:text-cyan-300 cursor-pointer"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => clampZoom(z * 0.74))}
                aria-label="Alejar zoom"
                className="rounded p-1 text-slate-200 hover:bg-slate-800 hover:text-cyan-300 cursor-pointer"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setFollowNodeId(null);
                  fpStateRef.current.posX = 0;
                  fpStateRef.current.posZ = 32;
                  fpStateRef.current.targetYaw = 0;
                  fpStateRef.current.targetPitch = -0.22;
                  fpStateRef.current.flyTarget = null;
                  setZoom(1.0);
                }}
                title="Centrar vista en origen"
                className="rounded p-1 text-slate-200 hover:bg-slate-800 hover:text-cyan-300 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowControlsHelp((v) => !v)}
              className={`flex items-center gap-1 rounded-lg border px-2 py-1.5 cursor-pointer ${
                showControlsHelp
                  ? 'border-cyan-400 bg-cyan-950/85 text-cyan-100'
                  : 'border-slate-700 bg-[#050b18]/92 text-slate-200 hover:border-cyan-400'
              }`}
            >
              <HelpCircle className="h-3.5 w-3.5 text-cyan-400" />
              <span className="hidden lg:inline">Controles</span>
            </button>

            <button
              type="button"
              onClick={() => setShowHud(false)}
              title="Ocultar menús en pantalla"
              className="flex items-center gap-1 rounded-lg border border-slate-700 bg-[#050b18]/92 px-2 py-1.5 text-slate-200 hover:border-cyan-400 cursor-pointer"
            >
              <Eye className="h-3.5 w-3.5 text-cyan-400" />
            </button>

            <button
              type="button"
              onClick={handleToggleFullscreen}
              title={isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'}
              className="flex items-center gap-1 rounded-lg border border-cyan-500/60 bg-cyan-950/85 px-2 py-1.5 font-semibold text-cyan-200 hover:bg-cyan-900 cursor-pointer"
            >
              {isFullscreen ? (
                <Minimize className="h-3.5 w-3.5" />
              ) : (
                <Maximize className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>
      )}

      {!showHud && (
        <button
          type="button"
          onClick={() => setShowHud(true)}
          className="absolute top-3 right-3 z-20 flex items-center gap-1 rounded-lg border border-cyan-500/60 bg-[#050b18]/92 px-2.5 py-1.5 font-mono text-xs text-cyan-200 shadow-lg cursor-pointer"
        >
          <Eye className="h-3.5 w-3.5" />
          <span>Mostrar HUD</span>
        </button>
      )}

      {/* Quick Direct-Screen Controls Popover */}
      {showHud && showControlsHelp && (
        <div className="absolute top-14 right-3 z-30 w-72 rounded-xl border border-cyan-500/50 bg-[#060c1a] p-3 font-mono text-[11px] text-slate-200 shadow-2xl">
          <div className="mb-1.5 flex items-center justify-between font-bold text-cyan-300">
            <span>Control Directo de Pantalla</span>
            <button
              type="button"
              onClick={() => setShowControlsHelp(false)}
              className="text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <ul className="space-y-1 text-[10px] text-slate-300">
            <li>• <strong className="text-white">Clic izq. + arrastrar:</strong> Rotar vista 360°</li>
            <li>• <strong className="text-white">Clic der. / Shift+arrastrar:</strong> Deslizar por el terreno</li>
            <li>• <strong className="text-white">Doble clic en el terreno:</strong> Ir suavemente allí</li>
            <li>• <strong className="text-white">Rueda / 2 dedos:</strong> Zoom óptico y paneo táctil</li>
            <li>• <strong className="text-white">WASD / E / Q + Shift:</strong> Vuelo rápido 3D</li>
          </ul>
        </div>
      )}

      {/* Ordered Left-Edge Unobtrusive Menu Dock + Toggleable Floating Drawer */}
      {showHud && (
        <div className="pointer-events-none absolute top-14 left-3 z-20 flex flex-col items-start gap-2 font-mono">
          <div className="pointer-events-auto flex flex-wrap items-center gap-1 rounded-xl border border-slate-700/85 bg-[#060c18]/92 p-1 shadow-xl">
            <button
              type="button"
              onClick={() => toggleDrawer('mapa')}
              className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                drawerTab === 'mapa'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
              }`}
            >
              <Trees className="h-3.5 w-3.5" />
              <span>Recursos</span>
            </button>
            <button
              type="button"
              onClick={() => toggleDrawer('estructuras')}
              className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                drawerTab === 'estructuras'
                  ? 'bg-amber-600 text-white'
                  : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
              }`}
            >
              <Hammer className="h-3.5 w-3.5" />
              <span>Estructuras ({activeStructures.length})</span>
            </button>
            <button
              type="button"
              onClick={() => toggleDrawer('nodos')}
              className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                drawerTab === 'nodos'
                  ? 'bg-cyan-600 text-white'
                  : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              <span>Nodos ({activeNodes.length})</span>
            </button>
            <button
              type="button"
              onClick={() => toggleDrawer('tecnologia')}
              className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                drawerTab === 'tecnologia'
                  ? 'bg-violet-600 text-white'
                  : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
              }`}
            >
              <FlaskConical className="h-3.5 w-3.5" />
              <span>Bancos ({unlockedTech.length}/{TECH_TREE_CATALOG.length})</span>
            </button>
            <button
              type="button"
              onClick={() => toggleDrawer('lore')}
              className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                drawerTab === 'lore'
                  ? 'bg-amber-700 text-white'
                  : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Lore</span>
            </button>
            <button
              type="button"
              onClick={() => toggleDrawer('bitacora')}
              className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                drawerTab === 'bitacora'
                  ? 'bg-slate-700 text-white'
                  : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
              }`}
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              <span>Bitácora</span>
            </button>
          </div>

          {drawerTab && (
            <div className="pointer-events-auto sci-scroll max-h-[calc(100dvh-11.5rem)] w-[500px] max-w-[calc(100vw-1.5rem)] overflow-y-auto rounded-xl border border-emerald-500/45 bg-[#050b18]/96 p-3.5 shadow-2xl">
              <div className="mb-2.5 flex items-center justify-between border-b border-slate-800 pb-2 text-xs font-bold text-emerald-200">
                <span>
                  {drawerTab === 'mapa' && `Recursos, Cielo y Cámara · ${meta.shortTitle}`}
                  {drawerTab === 'estructuras' && 'Mercado · Equipo y Mejoras de Armas · Bancos'}
                  {drawerTab === 'nodos' && `Oficios y Diálogo (${activeNodes.length} nodos)`}
                  {drawerTab === 'tecnologia' && 'Tecnologías de los Bancos'}
                  {drawerTab === 'lore' && 'Historia · Proyecto Piara'}
                  {drawerTab === 'bitacora' && `Registro de Eventos · ${meta.shortTitle}`}
                </span>
                <button
                  type="button"
                  onClick={() => setDrawerTab(null)}
                  className="flex items-center gap-1 rounded border border-slate-700 bg-slate-900 px-2 py-0.5 text-[10px] text-slate-300 hover:text-white cursor-pointer"
                >
                  <X className="h-3 w-3" />
                  <span>Cerrar</span>
                </button>
              </div>

              {drawerTab === 'mapa' && (
                <div className="flex flex-col gap-3 text-xs">
                  <div className="flex flex-col gap-2 rounded-md border border-slate-800 bg-[#081022] p-3">
                    <div className="font-bold text-emerald-300">
                      Exploración y Recursos Descubribles ({meta.dimensions})
                    </div>
                    <p className="text-[11px] text-slate-300">
                      Árboles madereros, frutales, minas de minerales y dones ocultos hasta acercarse (radio {Math.round(BASE_DISCOVERY_RADIUS * bonuses.discoveryRadiusMul)} m).
                    </p>
                    <div className="grid grid-cols-2 gap-2 text-[11px] tabular-nums">
                      <div className="rounded border border-slate-800 bg-[#040814] p-2">
                        Árboles:{' '}
                        <strong className="text-emerald-300">
                          {discTrees}/{activeTrees.length}
                        </strong>
                      </div>
                      <div className="rounded border border-slate-800 bg-[#040814] p-2">
                        Minas:{' '}
                        <strong className="text-cyan-300">
                          {discMines}/{activeMines.length}
                        </strong>
                      </div>
                      <div className="rounded border border-slate-800 bg-[#040814] p-2">
                        Dones:{' '}
                        <strong className="text-amber-300">
                          {discDones}/{activeDones.length}
                        </strong>
                      </div>
                      <div className="rounded border border-slate-800 bg-[#040814] p-2">
                        Centinelas:{' '}
                        <strong className="text-rose-300">{activeGuards.length}</strong>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 rounded-md border border-slate-800 bg-[#081022] p-3">
                    <div className="font-bold text-cyan-300">
                      Cielo, Altura y Velocidad
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {SKY_PRESETS.slice(0, 4).map((sky) => (
                        <button
                          key={sky.id}
                          type="button"
                          onClick={() => setSkyPreset(sky.id)}
                          className={`rounded border px-2 py-1 text-[11px] cursor-pointer ${
                            skyPreset === sky.id
                              ? 'border-cyan-400 bg-cyan-950/65 text-white'
                              : 'border-slate-700 bg-[#050b18] text-slate-300'
                          }`}
                        >
                          {sky.label}
                        </button>
                      ))}
                    </div>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {[1.75, 11.0, 35.0, 90.0].map((h) => (
                        <button
                          key={h}
                          type="button"
                          onClick={() => setEyeHeight(h)}
                          className={`rounded border px-2 py-1 text-[11px] tabular-nums cursor-pointer ${
                            eyeHeight === h
                              ? 'border-amber-400 bg-amber-950/65 text-white'
                              : 'border-slate-700 bg-[#050b18] text-slate-300'
                          }`}
                        >
                          Altura {h} m
                        </button>
                      ))}
                      {[18, 28, 65].map((spd) => (
                        <button
                          key={spd}
                          type="button"
                          onClick={() => setWalkSpeed(spd)}
                          className={`rounded border px-2 py-1 text-[11px] tabular-nums cursor-pointer ${
                            walkSpeed === spd
                              ? 'border-emerald-400 bg-emerald-950/65 text-white'
                              : 'border-slate-700 bg-[#050b18] text-slate-300'
                          }`}
                        >
                          {spd} m/s
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {drawerTab === 'estructuras' && (
                <div className="flex flex-col gap-3 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-slate-300">
                    <span>
                      Estructuras construibles (<strong className="text-orange-300">50 Alim</strong> + <strong className="text-emerald-300">100 Mad</strong>):
                    </span>
                    <span className="text-[11px] text-cyan-300 tabular-nums">
                      {res.food} Alim · {res.wood} Mad · {res.minerals} Min
                    </span>
                  </div>
                  <div className="flex flex-col gap-2">
                    {MAIN_STRUCTURE_SPECS.map((spec) => {
                      const foodCost = Math.round(
                        spec.baseFoodCost * bonuses.structureCostMul
                      );
                      const woodCost = Math.round(
                        spec.baseWoodCost * bonuses.structureCostMul
                      );
                      const canBuild = res.food >= foodCost && res.wood >= woodCost;
                      const countBuilt = activeStructures.filter(
                        (s) => s.kind === spec.kind
                      ).length;
                      return (
                        <div
                          key={spec.kind}
                          className="flex flex-col gap-2 rounded-md border border-slate-800 bg-[#081022] p-3"
                        >
                          <div className="flex items-center justify-between text-xs font-bold">
                            <span style={{ color: spec.accentCss }}>
                              {spec.label}
                            </span>
                            <span className="text-[10px] text-slate-400 tabular-nums">
                              Construidas: {countBuilt}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-300">
                            {spec.effectSummary}
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleBuildMainStructure(spec.kind)}
                              disabled={!canBuild}
                              className={`rounded border px-3 py-1 text-[11px] font-bold cursor-pointer ${
                                canBuild
                                  ? 'border-cyan-400 bg-cyan-950/70 text-white hover:bg-cyan-900'
                                  : 'border-slate-700 bg-[#050b18] text-slate-500 cursor-not-allowed'
                              }`}
                            >
                              Construir ({foodCost} Alim · {woodCost} Mad)
                            </button>
                            {spec.kind === 'equipo-mejoras-armas' && (
                              <button
                                type="button"
                                onClick={handleUpgradeWeapons}
                                className="flex items-center gap-1 rounded border border-rose-400/70 bg-rose-950/55 px-2.5 py-1 text-[11px] font-semibold text-rose-200 hover:bg-rose-900/70 cursor-pointer"
                              >
                                <Swords className="h-3 w-3" />
                                <span>
                                  Mejorar Armas (Nv.{weaponLevel} → {Math.min(5, weaponLevel + 1)})
                                </span>
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Red Bancaria del Mundo (No construible por nodos ni jugadores) */}
                  <div className="flex flex-col gap-2 rounded-md border border-amber-500/40 bg-[#081022] p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 font-bold text-amber-300">
                        <Landmark className="h-3.5 w-3.5" />
                        <span>Bancos, Estructuras y Sucursales (Munddi · Paz · Fe)</span>
                      </span>
                      <span className="rounded border border-rose-400/50 bg-rose-950/50 px-1.5 py-0.5 text-[9px] font-bold text-rose-200">
                        NO CONSTRUIBLE
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400">
                      Sedes soberanas, bóvedas, custodias, torres y sucursales ya establecidas en el mundo; los nodos y jugadores no pueden crearlas.
                    </p>
                    <div className="sci-scroll grid max-h-[180px] grid-cols-1 gap-1.5 overflow-y-auto sm:grid-cols-2">
                      {(bankLandmarksByWorld[worldId] ?? []).map((lm) => {
                        const bSpec = getInstitutionalBankSpec(lm.kind);
                        return (
                          <div
                            key={lm.id}
                            className="flex items-center justify-between gap-2 rounded border border-slate-800 bg-[#050b18] px-2 py-1.5"
                          >
                            <div className="min-w-0">
                              <div
                                className="truncate text-[11px] font-bold"
                                style={{ color: bSpec.accentCss }}
                              >
                                {bSpec.label}
                              </div>
                              <div className="truncate text-[9px] text-slate-400">
                                {bSpec.tierLabel} · ({lm.x}m, {lm.z}m)
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                fpStateRef.current.flyTarget = {
                                  x: lm.x,
                                  z: lm.z + 18,
                                };
                              }}
                              className="shrink-0 rounded border border-cyan-500/55 bg-cyan-950/60 px-2 py-0.5 text-[10px] font-semibold text-cyan-200 hover:bg-cyan-900 cursor-pointer"
                            >
                              Ver 3D
                            </button>
                          </div>
                        );
                      })}
                    </div>
                    <button
                      type="button"
                      onClick={() => setDrawerTab('tecnologia')}
                      className="flex items-center justify-center gap-1 rounded border border-amber-400/70 bg-amber-950/55 px-2.5 py-1.5 text-[11px] font-semibold text-amber-200 hover:bg-amber-900/70 cursor-pointer"
                    >
                      <Landmark className="h-3 w-3" />
                      <span>Ver Tecnologías de los Bancos</span>
                    </button>
                  </div>
                </div>
              )}

              {drawerTab === 'nodos' && (
                <div className="flex flex-col gap-3 text-xs">
                  <div className="flex flex-col gap-2 rounded-md border border-slate-800 bg-[#081022] p-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-cyan-300">
                        Crear Nodo (+50 Alim / +100 Mad):
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleSpawnWorldNode('masculino')}
                          className="flex items-center gap-1 rounded border border-sky-400/70 bg-sky-950/60 px-2 py-1 text-[11px] font-semibold text-sky-200 hover:bg-sky-900 cursor-pointer"
                        >
                          <UserPlus className="h-3 w-3" />
                          <span>+ ♂</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSpawnWorldNode('femenino')}
                          className="flex items-center gap-1 rounded border border-pink-400/70 bg-pink-950/60 px-2 py-1 text-[11px] font-semibold text-pink-200 hover:bg-pink-900 cursor-pointer"
                        >
                          <UserPlus className="h-3 w-3" />
                          <span>+ ♀</span>
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-1.5">
                      {PROFESSION_CATALOG.map((p) => {
                        const act = selectedProfession === p.key;
                        return (
                          <button
                            key={p.key}
                            type="button"
                            onClick={() => setSelectedProfession(p.key)}
                            className={`rounded border px-2 py-1 text-left text-[10px] cursor-pointer ${
                              act
                                ? 'font-bold text-white'
                                : 'border-slate-800 bg-[#050b18] text-slate-300 hover:border-slate-600'
                            }`}
                            style={
                              act
                                ? {
                                    borderColor: p.accentCss,
                                    backgroundColor: `${p.accentCss}25`,
                                  }
                                : undefined
                            }
                          >
                            <div className="truncate">{p.label}</div>
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-800 pt-2">
                      <button
                        type="button"
                        onClick={handleForgeWeaponNow}
                        className="flex items-center gap-1 rounded border border-orange-400/70 bg-orange-950/60 px-2 py-1 text-[10px] font-semibold text-orange-200 hover:bg-orange-900 cursor-pointer"
                      >
                        <Hammer className="h-3 w-3" />
                        <span>Forjar (Herrero)</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleOrderFightThreat}
                        className="flex items-center gap-1 rounded border border-rose-400/70 bg-rose-950/60 px-2 py-1 text-[10px] font-semibold text-rose-200 hover:bg-rose-900 cursor-pointer"
                      >
                        <Swords className="h-3 w-3" />
                        <span>Luchar (Guerrero)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleTriggerConversation()}
                        disabled={activeNodes.length < 2}
                        className="flex items-center gap-1 rounded border border-amber-400/70 bg-amber-950/60 px-2 py-1 text-[10px] font-semibold text-amber-200 disabled:opacity-40 cursor-pointer"
                      >
                        <HeartHandshake className="h-3 w-3" />
                        <span>Dialogar Libremente</span>
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    {activeNodes.map((n) => {
                      const pSpec = getProfessionSpec(n.profession);
                      const bSpec = getBankSpec(n.bankId);
                      const cTier = getCardTierInfo(n.cardNumber);
                      const isSel = selectedNodeId === n.id;
                      const allyNames = n.alliedIds
                        .map((id) => activeNodes.find((o) => o.id === id)?.name)
                        .filter(Boolean);
                      const enemyNames = n.enemyIds
                        .map((id) => activeNodes.find((o) => o.id === id)?.name)
                        .filter(Boolean);
                      return (
                        <div
                          key={n.id}
                          onClick={() => setSelectedNodeId(n.id)}
                          className={`flex flex-col gap-1.5 rounded border p-2.5 text-xs cursor-pointer ${
                            isSel
                              ? 'border-amber-400/80 bg-[#0b1630]'
                              : 'border-slate-800 bg-[#040814]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-white">
                              {n.gender === 'masculino' ? '♂' : '♀'} {n.name}
                            </span>
                            <span
                              className="rounded border px-1.5 py-0.5 text-[10px] font-bold"
                              style={{
                                borderColor: pSpec.accentCss,
                                color: pSpec.accentCss,
                              }}
                            >
                              {pSpec.label}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                            <span
                              className="font-semibold"
                              style={{ color: bSpec.accentCss }}
                            >
                              {bSpec.name}
                            </span>
                            <span className="text-slate-600">·</span>
                            <span
                              className="tabular-nums"
                              style={{ color: cTier.accentCss }}
                            >
                              Carta #{n.cardNumber} ({cTier.tierName})
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-400">
                            {pSpec.roleRule}
                          </div>
                          <div className="flex flex-wrap gap-1.5 text-[10px]">
                            <span className="text-emerald-300">
                              Aliados:{' '}
                              {allyNames.length > 0 ? allyNames.join(', ') : 'Ninguno aún'}
                            </span>
                            <span className="text-slate-600">·</span>
                            <span className="text-rose-300">
                              Enemigos pot.:{' '}
                              {enemyNames.length > 0 ? enemyNames.join(', ') : 'Ninguno'}
                            </span>
                          </div>
                          {n.diplomacyNotes.length > 0 && (
                            <div className="rounded border border-slate-800 bg-[#060d1f] px-2 py-1 text-[10px] text-slate-300">
                              {n.diplomacyNotes[0]}
                            </div>
                          )}
                          <div className="flex items-center justify-between text-[11px] text-cyan-200">
                            <span className="truncate">{n.thought}</span>
                            <div className="flex shrink-0 items-center gap-1">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleTriggerConversation(n.id);
                                }}
                                disabled={activeNodes.length < 2}
                                className="rounded border border-amber-500/50 bg-amber-950/50 px-2 py-0.5 text-[10px] text-amber-200 disabled:opacity-40 cursor-pointer"
                              >
                                Dialogar
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setFollowNodeId((cur) =>
                                    cur === n.id ? null : n.id
                                  );
                                }}
                                className="rounded border border-cyan-500/50 bg-cyan-950/50 px-2 py-0.5 text-[10px] text-cyan-200 cursor-pointer"
                              >
                                {followNodeId === n.id ? 'Soltar' : 'Seguir'}
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {drawerTab === 'tecnologia' && (
                <TechTreePanel
                  knowledgePoints={res.knowledge}
                  unlockedTech={unlockedTech}
                  onUnlockTech={handleUnlockTech}
                  weaponUpgradeLevel={weaponLevel}
                  compact
                />
              )}

              {drawerTab === 'lore' && <LorePanel compact />}

              {drawerTab === 'bitacora' && (
                <div className="flex flex-col gap-3">
                  <div className="flex flex-col gap-1 rounded-lg border border-dashed border-emerald-500/35 bg-[#040814] p-2.5 text-[11px] text-slate-300">
                    <div className="font-bold text-emerald-300">Reglas Activas de Oficios</div>
                    <div>• Recolector de Dones: solo busca dones luminosos.</div>
                    <div>• Guerrero: único capaz de equipar armas y combatir.</div>
                    <div>• Herrero: forja armas con minerales recolectados.</div>
                    <div>• Nuevo nodo: +50 Alimento y +100 Madera.</div>
                  </div>
                  <PhysicsLogPanel
                    logs={logs}
                    title={`Registro · ${meta.shortTitle}`}
                  />
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Bottom-Right Subtle Position & Heading Chip */}
      {showHud && (
        <div className="pointer-events-none absolute right-3 bottom-3 z-10 rounded-lg border border-slate-700/80 bg-[#050b18]/90 px-2.5 py-1.5 font-mono text-[10px] text-slate-300 tabular-nums shadow-lg">
          X: <strong className="text-cyan-300">{playerHud.x.toFixed(0)}m</strong> · Z:{' '}
          <strong className="text-cyan-300">{playerHud.z.toFixed(0)}m</strong> ·{' '}
          <strong className="text-emerald-300">{playerHud.headingDeg}°</strong>
        </div>
      )}
    </div>
  );
}

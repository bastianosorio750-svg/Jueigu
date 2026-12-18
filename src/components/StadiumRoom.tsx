import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  Backpack,
  BookOpen,
  Building2,
  Camera,
  Check,
  CornerDownRight,
  Crosshair,
  Eye,
  FastForward,
  FlaskConical,
  Gauge,
  Gem,
  Grid3x3,
  Hammer,
  HeartHandshake,
  HelpCircle,
  Landmark,
  Layers,
  Link2,
  MapPin,
  Maximize,
  MessageSquare,
  Minimize,
  Pause,
  Pencil,
  Play,
  RotateCcw,
  Ruler,
  Sliders,
  Sparkles,
  Swords,
  Trash2,
  Undo2,
  UserPlus,
  Users,
  Wrench,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  COLISEUM_PRESETS,
  ColiseumPresetId,
  FLOOR_PRESETS,
  FloorPresetId,
  LogEntry,
  LogLevel,
  ROOM_METADATA,
  RoomId,
  SKY_PRESETS,
  SkyPresetId,
  STADIUM_ROOM_IDS,
  StadiumRoomId,
} from '../types/lab';
import {
  BuiltColiseum,
  CharacterAction,
  CharacterGender,
  CharacterMeshParts,
  CharacterPersonality,
  CharacterPersonalityKey,
  ColiseumMaterials,
  DON_CATALOG,
  DonBlueprint,
  DonMeshParts,
  PERSONALITY_CATALOG,
  ROOF_DEPTH,
  ROOF_WIDTH,
  ToolObjectKind,
  WALL_MODULE_LENGTH,
  WALL_TOTAL_HEIGHT,
  buildCharacterMesh,
  buildDonLuminousMesh,
  buildFuturisticColiseum,
  buildGoalFrame,
  buildInstitutionalBankMesh,
  buildModernStadium,
  buildOpenAmphitheater,
  buildPlaceableObject,
  buildPlacementMarker,
  buildRomanColiseum,
  createCelestialGlowTexture,
  createCharacterNameplateTexture,
  createFieldMarkingsTexture,
  createNodePersonality,
  createSeamlessGroundTexture,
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
import { PhysicsLogPanel } from './PhysicsLogPanel';
import { TechTreePanel } from './TechTreePanel';

interface StadiumRoomProps {
  stadiumId: StadiumRoomId;
  logs: LogEntry[];
  defaultProfession?: NodeProfessionKey;
  openTechSignal?: number;
  onSelectRoom: (roomId: RoomId) => void;
  onAppendLog: (
    stadiumId: StadiumRoomId,
    msg: string,
    level?: LogLevel
  ) => void;
}

interface StadiumConfigState {
  coliseum: ColiseumPresetId;
  sky: SkyPresetId;
  floor: FloorPresetId;
  zoom: number;
}

type UnifiedMenuTab =
  | 'simulacion'
  | 'nodos'
  | 'tecnologia'
  | 'construccion'
  | 'terreno'
  | 'observador'
  | 'estadios';
type RoofPlacementMode = 'pilares' | 'sobre-muros';

interface StadiumResourcesState {
  food: number;
  wood: number;
  minerals: number;
  weapons: number;
  knowledge: number;
}

interface PlacedObjectItem {
  id: string;
  kind: ToolObjectKind;
  x: number;
  y: number;
  z: number;
  rotDeg: number;
  roofPillars: boolean;
}

interface MapDonPoint {
  id: string;
  blueprintId: string;
  x: number;
  z: number;
}

interface InventoryDonItem {
  blueprintId: string;
  count: number;
  lastCollectedBy: string;
}

interface CharacterNodeData {
  id: string;
  gender: CharacterGender;
  name: string;
  profession: NodeProfessionKey;
  bankId: BankId;
  cardNumber: number;
  personality: CharacterPersonality;
  canBuild: boolean;
  x: number;
  z: number;
  yaw: number;
  targetX: number;
  targetZ: number;
  action: CharacterAction;
  thought: string;
  pendingBuildKind: 'muro' | 'puerta' | 'techo' | null;
  targetDonId: string | null;
  partnerId: string | null;
  actionTimer: number;
  walkPhase: number;
  builtCount: number;
  interactionsCount: number;
  donesCollectedCount: number;
  practicalSkills: string[];
  tastes: string[];
  unlockedFromIds: string[];
  learnedKnowledge: string[];
  alliedIds: string[];
  enemyIds: string[];
  diplomacyNotes: string[];
  seed: number;
}

const MIN_ZOOM = 0.45;
const MAX_ZOOM = 12.0;
const ZOOM_PRESETS = [0.5, 1.0, 3.0, 6.0, 10.0];
const BASE_FOV = 70;
const ARENA_MAX_X = 440;
const ARENA_MAX_Z = 290;

const EYE_HEIGHT_OPTIONS = [
  { label: '1.75 m · Rasante', value: 1.75 },
  { label: '12.0 m · Grada', value: 12.0 },
  { label: '38.0 m · Panorámica', value: 38.0 },
  { label: '90.0 m · Orbital', value: 90.0 },
];

const WALK_SPEED_OPTIONS = [
  { label: '14 m/s · Paseo', value: 14.0 },
  { label: '35 m/s · Rápido', value: 35.0 },
  { label: '85 m/s · Turbo', value: 85.0 },
];

const CAMERA_SPEED_OPTIONS = [
  { label: '1.0× Normal', value: 0.0068 },
  { label: '1.7× Rápida', value: 0.0115 },
  { label: '2.5× Ágil', value: 0.017 },
];

const TOOL_OBJECT_OPTIONS: { kind: ToolObjectKind; label: string; short: string }[] = [
  { kind: 'muro', label: 'Muros', short: 'Muro' },
  { kind: 'puerta', label: 'Puertas', short: 'Puerta' },
  { kind: 'techo', label: 'Techos', short: 'Techo' },
  { kind: 'escudo', label: 'Escudos', short: 'Escudo' },
  { kind: 'arma', label: 'Armas', short: 'Arma' },
];

const URBAN_OBJECT_OPTIONS: { kind: ToolObjectKind; label: string; short: string }[] = [
  { kind: 'pasaje', label: 'Pasajes', short: 'Pasaje' },
  { kind: 'carretera', label: 'Carreteras', short: 'Carretera' },
  { kind: 'comercio', label: 'Comercio', short: 'Comercio' },
  { kind: 'mercado', label: 'Mercado', short: 'Mercado' },
  { kind: 'equipo-mejoras-armas', label: 'Equipo y Mejoras de Armas', short: 'Eq. Armas' },
  { kind: 'recoleccion-pura', label: 'Recolección Pura', short: 'Rec. Pura' },
];

const STADIUM_BANK_LANDMARKS: {
  id: string;
  kind: InstitutionalBankKind;
  x: number;
  z: number;
  rotDeg: number;
}[] = [
  // 3 Bancos Centrales
  { id: 'sb-1', kind: 'banco-central-munddi', x: -135, z: -95, rotDeg: 35 },
  { id: 'sb-2', kind: 'banco-central-paz', x: 135, z: -95, rotDeg: -35 },
  { id: 'sb-3', kind: 'banco-central-fe', x: 0, z: -165, rotDeg: 0 },
  // 3 Estructuras de Bancos
  { id: 'sb-4', kind: 'estructura-boveda-munddi', x: -195, z: 45, rotDeg: 75 },
  { id: 'sb-5', kind: 'estructura-custodia-paz', x: 195, z: 45, rotDeg: -75 },
  { id: 'sb-6', kind: 'estructura-credito-fe', x: 0, z: 165, rotDeg: 180 },
  // 3 Sucursales (Munddi, Paz, Fe)
  { id: 'sb-7', kind: 'sucursal-munddi', x: -75, z: -48, rotDeg: 25 },
  { id: 'sb-8', kind: 'sucursal-paz', x: 75, z: -48, rotDeg: -25 },
  { id: 'sb-9', kind: 'sucursal-fe', x: 0, z: -86, rotDeg: 0 },
];

const ALL_OBJECT_OPTIONS = [...TOOL_OBJECT_OPTIONS, ...URBAN_OBJECT_OPTIONS];

// Reusable module-scope math vectors & raycaster (zero GC allocations per frame)
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);
const _raycaster = new THREE.Raycaster();
const _ndc = new THREE.Vector2();
const _groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const _hitVec = new THREE.Vector3();

function getDonBlueprint(id: string): DonBlueprint {
  return DON_CATALOG.find((d) => d.id === id) ?? DON_CATALOG[0];
}

function generateInitialDones(stadiumId: StadiumRoomId, count = 12): MapDonPoint[] {
  const seedBase = STADIUM_ROOM_IDS.indexOf(stadiumId) * 19 + 7;
  const list: MapDonPoint[] = [];
  for (let i = 0; i < count; i++) {
    const bp = DON_CATALOG[(i + seedBase) % DON_CATALOG.length];
    const ang = ((i + 0.5) / count) * Math.PI * 2 + seedBase * 0.27;
    const rad = 11 + ((i * 17) % 36);
    const x = Number((Math.cos(ang) * rad * 1.25).toFixed(2));
    const z = Number((Math.sin(ang) * rad * 0.92).toFixed(2));
    list.push({
      id: `don-${stadiumId}-${i}-${seedBase}`,
      blueprintId: bp.id,
      x,
      z,
    });
  }
  return list;
}

function createSeededStarterNodes(stadiumId: StadiumRoomId): CharacterNodeData[] {
  const stIdx = STADIUM_ROOM_IDS.indexOf(stadiumId);
  const seedA = 0.21 + stIdx * 0.13;
  const seedB = 0.67 + stIdx * 0.17;
  const pA = createNodePersonality('masculino', 'arquitecto', seedA);
  const pB = createNodePersonality('femenino', 'sociable', seedB);
  const ktA = pickCharacterKnowledgeAndTastes('arquitecto', seedA);
  const ktB = pickCharacterKnowledgeAndTastes('sociable', seedB);
  const cardA = assignCardNumber(seedA, 'recolector-dones');
  const cardB = assignCardNumber(seedB, 'constructor');

  return [
    {
      id: `node-masculino-init-${stadiumId}`,
      gender: 'masculino',
      name: pickDefaultCharacterName('masculino', stIdx),
      profession: 'recolector-dones',
      bankId: assignBankId(seedA, 'recolector-dones'),
      cardNumber: cardA,
      personality: pA,
      canBuild: false,
      x: -7.5,
      z: 2.5,
      yaw: 1.1,
      targetX: 12,
      targetZ: -8,
      action: 'recolectando',
      thought: `Recolector · Carta #${cardA}`,
      pendingBuildKind: null,
      targetDonId: null,
      partnerId: null,
      actionTimer: 2.5,
      walkPhase: 0,
      builtCount: 0,
      interactionsCount: 0,
      donesCollectedCount: 0,
      practicalSkills: ktA.practicalSkills,
      tastes: ktA.tastes,
      unlockedFromIds: [],
      learnedKnowledge: [],
      alliedIds: [],
      enemyIds: [],
      diplomacyNotes: [],
      seed: seedA,
    },
    {
      id: `node-femenino-init-${stadiumId}`,
      gender: 'femenino',
      name: pickDefaultCharacterName('femenino', stIdx),
      profession: 'constructor',
      bankId: assignBankId(seedB, 'constructor'),
      cardNumber: cardB,
      personality: pB,
      canBuild: true,
      x: 7.5,
      z: 3.5,
      yaw: -1.1,
      targetX: -10,
      targetZ: -6,
      action: 'explorando',
      thought: `Constructora · Carta #${cardB}`,
      pendingBuildKind: null,
      targetDonId: null,
      partnerId: null,
      actionTimer: 3.2,
      walkPhase: 1.4,
      builtCount: 0,
      interactionsCount: 0,
      donesCollectedCount: 0,
      practicalSkills: ktB.practicalSkills,
      tastes: ktB.tastes,
      unlockedFromIds: [],
      learnedKnowledge: [],
      alliedIds: [],
      enemyIds: [],
      diplomacyNotes: [],
      seed: seedB,
    },
  ];
}

function disposeObjectTree(root: THREE.Object3D) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      if (Array.isArray(mesh.material)) {
        mesh.material.forEach((m) => m.dispose());
      } else {
        mesh.material.dispose();
      }
    }
  });
}

// Shared collision solver: Muros block 100%, Puertas allow crossing through the center passage
function resolveWallDoorCollision(
  px: number,
  pz: number,
  items: PlacedObjectItem[],
  radius = 0.42
): { x: number; z: number } {
  let outX = px;
  let outZ = pz;
  const resolveBox = (
    cx: number,
    cz: number,
    c: number,
    s: number,
    offsetLx: number,
    halfW: number,
    halfD: number
  ) => {
    const dx = outX - cx;
    const dz = outZ - cz;
    const lx = dx * c - dz * s - offsetLx;
    const lz = dx * s + dz * c;
    const limitX = halfW + radius;
    const limitZ = halfD + radius;
    if (Math.abs(lx) < limitX && Math.abs(lz) < limitZ) {
      const overlapX = limitX - Math.abs(lx);
      const overlapZ = limitZ - Math.abs(lz);
      let pushLx = 0;
      let pushLz = 0;
      if (overlapX < overlapZ) {
        pushLx = lx >= 0 ? overlapX : -overlapX;
      } else {
        pushLz = lz >= 0 ? overlapZ : -overlapZ;
      }
      outX += pushLx * c + pushLz * s;
      outZ += -pushLx * s + pushLz * c;
    }
  };

  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (item.kind !== 'muro' && item.kind !== 'puerta') continue;
      const yaw = (item.rotDeg * Math.PI) / 180;
      const c = Math.cos(yaw);
      const s = Math.sin(yaw);
      if (item.kind === 'muro') {
        resolveBox(item.x, item.z, c, s, 0, 2.5, 0.34);
      } else {
        resolveBox(item.x, item.z, c, s, -1.56, 0.28, 0.36);
        resolveBox(item.x, item.z, c, s, 1.56, 0.28, 0.36);
      }
    }
  }

  return { x: outX, z: outZ };
}

export function StadiumRoom({
  stadiumId,
  logs,
  defaultProfession = 'recolector-dones',
  openTechSignal = 0,
  onSelectRoom,
  onAppendLog,
}: StadiumRoomProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);

  const [configs, setConfigs] = useState<
    Record<StadiumRoomId, StadiumConfigState>
  >({
    'estadio-1': {
      coliseum: 'estadio-moderno',
      sky: 'dia-despejado',
      floor: 'cesped-estadio',
      zoom: 1.0,
    },
    'estadio-2': {
      coliseum: 'coliseo-romano',
      sky: 'atardecer',
      floor: 'arena-compacta',
      zoom: 1.0,
    },
    'estadio-3': {
      coliseum: 'coliseo-futurista',
      sky: 'noche-estrellada',
      floor: 'hormigon-pulido',
      zoom: 1.0,
    },
    'estadio-4': {
      coliseum: 'anfiteatro-abierto',
      sky: 'onirico-sueno',
      floor: 'pista-tartan',
      zoom: 1.0,
    },
    'estadio-5': {
      coliseum: 'coliseo-futurista',
      sky: 'camara-oscura',
      floor: 'cuadricula-tecnica',
      zoom: 1.0,
    },
  });

  // Observer-first role & live simulation controls
  const [isObserverOnly, setIsObserverOnly] = useState<boolean>(true);
  const [isSimRunning, setIsSimRunning] = useState<boolean>(true);
  const [simSpeed, setSimSpeed] = useState<1 | 2 | 4>(1);
  const [followNodeId, setFollowNodeId] = useState<string | null>(null);

  const [isFsMenuOpen, setIsFsMenuOpen] = useState<boolean>(false);
  const [drawerTab, setDrawerTab] = useState<UnifiedMenuTab>('simulacion');
  const [isEditMenuOpen, setIsEditMenuOpen] = useState<boolean>(false);
  const [showControlsHelp, setShowControlsHelp] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [webglError, setWebglError] = useState<string | null>(null);

  // Per-stadium placed 3D structures
  const [placedByStadium, setPlacedByStadium] = useState<
    Record<StadiumRoomId, PlacedObjectItem[]>
  >({
    'estadio-1': [],
    'estadio-2': [],
    'estadio-3': [],
    'estadio-4': [],
    'estadio-5': [],
  });
  const [editingItemId, setEditingItemId] = useState<string | null>(null);

  // Per-stadium luminous Dones on the map & collected Inventory with unique skills
  const [donesByStadium, setDonesByStadium] = useState<
    Record<StadiumRoomId, MapDonPoint[]>
  >(() => ({
    'estadio-1': generateInitialDones('estadio-1'),
    'estadio-2': generateInitialDones('estadio-2'),
    'estadio-3': generateInitialDones('estadio-3'),
    'estadio-4': generateInitialDones('estadio-4'),
    'estadio-5': generateInitialDones('estadio-5'),
  }));

  const [inventoryByStadium, setInventoryByStadium] = useState<
    Record<StadiumRoomId, InventoryDonItem[]>
  >({
    'estadio-1': [],
    'estadio-2': [],
    'estadio-3': [],
    'estadio-4': [],
    'estadio-5': [],
  });

  // Precision Construction & Tool States
  const [selectedObject, setSelectedObject] = useState<ToolObjectKind>('muro');
  const [targetPos, setTargetPos] = useState<{
    x: number;
    y: number;
    z: number;
    rotDeg: number;
  }>({ x: 0, y: 0, z: 12, rotDeg: 0 });
  const [snapToGrid, setSnapToGrid] = useState<boolean>(true);
  const [autoJoin, setAutoJoin] = useState<boolean>(true);
  const [roofPlacementMode, setRoofPlacementMode] =
    useState<RoofPlacementMode>('pilares');
  const [snapStatus, setSnapStatus] = useState<string | null>(null);
  const [placeOnTap, setPlaceOnTap] = useState<boolean>(false);

  const [eyeHeight, setEyeHeight] = useState<number>(12.0);
  const [walkSpeed, setWalkSpeed] = useState<number>(14.0);
  const [cameraSpeed, setCameraSpeed] = useState<number>(0.0115);
  const [showMetricGrid, setShowMetricGrid] = useState<boolean>(false);
  const [rulerPoints, setRulerPoints] = useState<{
    a: { x: number; z: number } | null;
    b: { x: number; z: number } | null;
  }>({ a: null, b: null });

  const [playerHud, setPlayerHud] = useState({
    x: 0,
    z: 26.0,
    headingDeg: 0,
  });

  // Per-stadium autonomous Male/Female Character Nodes with independent personalities & learning
  const [nodesByStadium, setNodesByStadium] = useState<
    Record<StadiumRoomId, CharacterNodeData[]>
  >(() => ({
    'estadio-1': createSeededStarterNodes('estadio-1'),
    'estadio-2': createSeededStarterNodes('estadio-2'),
    'estadio-3': createSeededStarterNodes('estadio-3'),
    'estadio-4': createSeededStarterNodes('estadio-4'),
    'estadio-5': createSeededStarterNodes('estadio-5'),
  }));
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [selectedProfession, setSelectedProfession] =
    useState<NodeProfessionKey>(defaultProfession);

  useEffect(() => {
    setSelectedProfession(defaultProfession);
  }, [defaultProfession]);

  useEffect(() => {
    if (openTechSignal > 0) {
      setIsEditMenuOpen(true);
      setDrawerTab('tecnologia');
      setIsFsMenuOpen(true);
    }
  }, [openTechSignal]);

  // Per-stadium Economy (50 Alimento + 100 Madera per node), Knowledge & Tech Tree
  const createInitialResources = (): StadiumResourcesState => ({
    food: INITIAL_NODE_FOOD * 2,
    wood: INITIAL_NODE_WOOD * 2,
    minerals: 24,
    weapons: 1,
    knowledge: 1,
  });

  const [resourcesByStadium, setResourcesByStadium] = useState<
    Record<StadiumRoomId, StadiumResourcesState>
  >(() => ({
    'estadio-1': createInitialResources(),
    'estadio-2': createInitialResources(),
    'estadio-3': createInitialResources(),
    'estadio-4': createInitialResources(),
    'estadio-5': createInitialResources(),
  }));

  const [unlockedTechByStadium, setUnlockedTechByStadium] = useState<
    Record<StadiumRoomId, TechAdvanceId[]>
  >({
    'estadio-1': [],
    'estadio-2': [],
    'estadio-3': [],
    'estadio-4': [],
    'estadio-5': [],
  });

  const [weaponLevelByStadium, setWeaponLevelByStadium] = useState<
    Record<StadiumRoomId, number>
  >({
    'estadio-1': 0,
    'estadio-2': 0,
    'estadio-3': 0,
    'estadio-4': 0,
    'estadio-5': 0,
  });

  const activeItems = placedByStadium[stadiumId];
  const placedCount = activeItems.length;
  const activeNodes = nodesByStadium[stadiumId];
  const activeDones = donesByStadium[stadiumId];
  const activeInventory = inventoryByStadium[stadiumId];
  const activeConfig = configs[stadiumId];
  const activeResources = resourcesByStadium[stadiumId];
  const activeUnlockedTech = unlockedTechByStadium[stadiumId];
  const activeWeaponLevel = weaponLevelByStadium[stadiumId];
  const activeTechBonuses = computeTechBonuses(activeUnlockedTech, activeWeaponLevel);

  const configRef = useRef<StadiumConfigState>(activeConfig);
  const itemsRef = useRef<PlacedObjectItem[]>(activeItems);
  const nodesRef = useRef<Record<StadiumRoomId, CharacterNodeData[]>>(nodesByStadium);
  const donesRef = useRef<Record<StadiumRoomId, MapDonPoint[]>>(donesByStadium);
  const inventoryRef = useRef<Record<StadiumRoomId, InventoryDonItem[]>>(inventoryByStadium);
  const resourcesRef = useRef<Record<StadiumRoomId, StadiumResourcesState>>(resourcesByStadium);
  const unlockedTechRef = useRef<Record<StadiumRoomId, TechAdvanceId[]>>(unlockedTechByStadium);
  const weaponLevelRef = useRef<Record<StadiumRoomId, number>>(weaponLevelByStadium);
  const stadiumIdRef = useRef<StadiumRoomId>(stadiumId);
  const isSimRunningRef = useRef<boolean>(isSimRunning);
  const simSpeedRef = useRef<number>(simSpeed);
  const followNodeIdRef = useRef<string | null>(followNodeId);

  const onNodeBuildCallbackRef = useRef<
    (
      stId: StadiumRoomId,
      nodeId: string,
      nodeName: string,
      personalityLabel: string,
      kind: ToolObjectKind,
      bx: number,
      bz: number,
      usedDonName?: string
    ) => void
  >(() => {});
  const onNodeInteractCallbackRef = useRef<
    (stId: StadiumRoomId, aName: string, bName: string, lineA: string) => void
  >(() => {});
  const onDonCollectedCallbackRef = useRef<
    (stId: StadiumRoomId, don: MapDonPoint, collectorName: string) => void
  >(() => {});

  useEffect(() => {
    configRef.current = activeConfig;
  }, [activeConfig]);

  useEffect(() => {
    itemsRef.current = activeItems;
  }, [activeItems]);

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
    resourcesRef.current = resourcesByStadium;
  }, [resourcesByStadium]);

  useEffect(() => {
    unlockedTechRef.current = unlockedTechByStadium;
  }, [unlockedTechByStadium]);

  useEffect(() => {
    stadiumIdRef.current = stadiumId;
    setEditingItemId(null);
    setSelectedNodeId(null);
    setFollowNodeId(null);
    setSnapStatus(null);
  }, [stadiumId]);

  const updateCurrentConfig = (
    updater: (prev: StadiumConfigState) => StadiumConfigState
  ) => {
    setConfigs((prev) => ({
      ...prev,
      [stadiumId]: updater(prev[stadiumId]),
    }));
  };

  // Mutable observer camera & movement state shared with Three.js loop
  const fpStateRef = useRef({
    posX: 0,
    posZ: 26.0,
    eyeHeight: 12.0,
    walkSpeed: 14.0,
    lookSensitivity: 0.0115,
    targetYaw: 0,
    targetPitch: -0.28,
    yaw: 0,
    pitch: -0.28,
    smoothZoom: 1.0,
    fov: BASE_FOV,
    keys: new Set<string>(),
    flyTarget: null as { x: number; z: number } | null,
  });

  useEffect(() => {
    fpStateRef.current.eyeHeight = eyeHeight;
  }, [eyeHeight]);

  useEffect(() => {
    fpStateRef.current.walkSpeed = walkSpeed;
  }, [walkSpeed]);

  useEffect(() => {
    fpStateRef.current.lookSensitivity = cameraSpeed;
  }, [cameraSpeed]);

  // Pointer look / pan / pinch zoom / tap-to-target tracking
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchRef = useRef<{
    dist: number;
    zoom: number;
    cx: number;
    cy: number;
  } | null>(null);
  const tapStartRef = useRef<{ x: number; y: number; button: number } | null>(
    null
  );
  const dragModeRef = useRef<'none' | 'look' | 'pan'>('none');
  const lastDragPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isLooking, setIsLooking] = useState(false);

  // Scene dynamic handles updated when coliseum/sky/floor/tools change
  const sceneHooksRef = useRef<{
    applySky: (sky: SkyPresetId) => void;
    applyFloor: (floor: FloorPresetId) => void;
    applyColiseum: (coliseum: ColiseumPresetId) => void;
    setGridVisible: (visible: boolean) => void;
    syncPlacedObjects: (
      items: PlacedObjectItem[],
      selectedId: string | null
    ) => void;
    updatePreview: (opts: {
      visible: boolean;
      kind: ToolObjectKind;
      x: number;
      y: number;
      z: number;
      rotDeg: number;
      roofPillars: boolean;
      isSnapped: boolean;
    }) => void;
    raycastGround: (
      clientX: number,
      clientY: number
    ) => { x: number; z: number } | null;
    updateRuler: (
      a: { x: number; z: number } | null,
      b: { x: number; z: number } | null
    ) => void;
    capturePng: () => string | null;
    resize: () => void;
  } | null>(null);

  const clampZoom = (z: number) =>
    Math.round(Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, z)) * 100) / 100;

  const handleZoomStep = (factor: number) => {
    updateCurrentConfig((prev) => ({
      ...prev,
      zoom: clampZoom(prev.zoom * factor),
    }));
  };

  const handleSetZoomExact = (zoomVal: number) => {
    updateCurrentConfig((prev) => ({
      ...prev,
      zoom: clampZoom(zoomVal),
    }));
  };

  const handleResetView = () => {
    setFollowNodeId(null);
    fpStateRef.current.flyTarget = null;
    fpStateRef.current.posX = 0;
    fpStateRef.current.posZ = 26.0;
    fpStateRef.current.targetYaw = 0;
    fpStateRef.current.targetPitch = -0.28;
    setEyeHeight(12.0);
    updateCurrentConfig((prev) => ({ ...prev, zoom: 1.0 }));
    onAppendLog(
      stadiumId,
      'Vista de observador centrada (Zoom 1.00×, altura 12.0 m).',
      'info'
    );
  };

  const handleSelectColiseum = (coliseumId: ColiseumPresetId) => {
    updateCurrentConfig((prev) => ({ ...prev, coliseum: coliseumId }));
    const label =
      COLISEUM_PRESETS.find((c) => c.id === coliseumId)?.label ?? coliseumId;
    onAppendLog(stadiumId, `Arquitectura cambiada a "${label}".`, 'ok');
  };

  const handleSelectSky = (skyId: SkyPresetId) => {
    updateCurrentConfig((prev) => ({ ...prev, sky: skyId }));
    const label = SKY_PRESETS.find((s) => s.id === skyId)?.label ?? skyId;
    onAppendLog(stadiumId, `Cielo 3D cambiado a "${label}".`, 'ok');
  };

  const handleSelectFloor = (floorId: FloorPresetId) => {
    updateCurrentConfig((prev) => ({ ...prev, floor: floorId }));
    const label = FLOOR_PRESETS.find((f) => f.id === floorId)?.label ?? floorId;
    onAppendLog(
      stadiumId,
      `Capa de suelo adherida a todo el terreno: "${label}".`,
      'ok'
    );
  };

  const snapCoord = (val: number, enabled: boolean) => {
    const step = enabled ? 0.5 : 0.1;
    return Math.round(val / step) * step;
  };

  const normalizeDeg = (deg: number) => ((Math.round(deg) % 360) + 360) % 360;

  const isSlotOccupied = (
    x: number,
    z: number,
    kind: ToolObjectKind,
    excludeId: string | null
  ) =>
    activeItems.some(
      (it) =>
        it.id !== excludeId &&
        it.kind === kind &&
        Math.hypot(it.x - x, it.z - z) < 1.2
    );

  // Computes next aligned wall center attached flush to wall w (+1 or -1 end)
  const getWallChainCandidate = (
    w: PlacedObjectItem,
    dir: 1 | -1
  ): { x: number; z: number; rotDeg: number } => {
    const yaw = (w.rotDeg * Math.PI) / 180;
    const ux = Math.cos(yaw) * dir;
    const uz = -Math.sin(yaw) * dir;
    return {
      x: Number((w.x + ux * WALL_MODULE_LENGTH).toFixed(2)),
      z: Number((w.z + uz * WALL_MODULE_LENGTH).toFixed(2)),
      rotDeg: normalizeDeg(w.rotDeg),
    };
  };

  // Computes a flush 90° L-corner wall attached to wall w's end
  const getWallCornerCandidate = (
    w: PlacedObjectItem,
    dir: 1 | -1,
    turnDeg: 90 | -90
  ): { x: number; z: number; rotDeg: number } => {
    const yaw = (w.rotDeg * Math.PI) / 180;
    const ux = Math.cos(yaw) * dir;
    const uz = -Math.sin(yaw) * dir;
    const nextDeg = normalizeDeg(w.rotDeg + turnDeg);
    const nyaw = (nextDeg * Math.PI) / 180;
    const vx = Math.cos(nyaw);
    const vz = -Math.sin(nyaw);
    return {
      x: Number((w.x + ux * 2.22 + vx * 2.22).toFixed(2)),
      z: Number((w.z + uz * 2.22 + vz * 2.22).toFixed(2)),
      rotDeg: nextDeg,
    };
  };

  // Finds nearest flush join point for walls, doors, or roofs when tapping on the 3D stadium
  const resolvePrecisionSite = (
    kind: ToolObjectKind,
    rawX: number,
    rawZ: number,
    fallbackRotDeg: number,
    fallbackY: number,
    excludeId: string | null = editingItemId
  ): {
    x: number;
    y: number;
    z: number;
    rotDeg: number;
    snapped: string | null;
  } => {
    if (autoJoin) {
      if (kind === 'muro') {
        let bestDist = 3.2;
        let bestCandidate: { x: number; z: number; rotDeg: number } | null =
          null;
        for (const item of activeItems) {
          if (item.kind !== 'muro' || item.id === excludeId) continue;
          for (const dir of [1, -1] as const) {
            const cand = getWallChainCandidate(item, dir);
            if (
              Math.abs(cand.x) > ARENA_MAX_X ||
              Math.abs(cand.z) > ARENA_MAX_Z ||
              isSlotOccupied(cand.x, cand.z, 'muro', excludeId)
            ) {
              continue;
            }
            const d = Math.hypot(rawX - cand.x, rawZ - cand.z);
            if (d < bestDist) {
              bestDist = d;
              bestCandidate = cand;
            }
          }
        }
        if (bestCandidate) {
          return {
            x: bestCandidate.x,
            y: 0,
            z: bestCandidate.z,
            rotDeg: bestCandidate.rotDeg,
            snapped: 'Unido al muro anterior',
          };
        }
      } else if (kind === 'puerta') {
        let bestDist = 3.0;
        let bestCandidate: { x: number; z: number; rotDeg: number } | null =
          null;
        for (const item of activeItems) {
          if (item.kind !== 'muro' || item.id === excludeId) continue;
          const yaw = (item.rotDeg * Math.PI) / 180;
          const ux = Math.cos(yaw);
          const uz = -Math.sin(yaw);
          for (const dir of [1, -1] as const) {
            const cx = Number((item.x + ux * dir * 4.4).toFixed(2));
            const cz = Number((item.z + uz * dir * 4.4).toFixed(2));
            if (Math.abs(cx) > ARENA_MAX_X || Math.abs(cz) > ARENA_MAX_Z) continue;
            const d = Math.hypot(rawX - cx, rawZ - cz);
            if (d < bestDist) {
              bestDist = d;
              bestCandidate = {
                x: cx,
                z: cz,
                rotDeg: normalizeDeg(item.rotDeg),
              };
            }
          }
        }
        if (bestCandidate) {
          return {
            x: bestCandidate.x,
            y: 0,
            z: bestCandidate.z,
            rotDeg: bestCandidate.rotDeg,
            snapped: 'Acoplado al muro',
          };
        }
      } else if (kind === 'techo') {
        // Snap side-by-side to existing roofs first
        let bestDist = 3.3;
        let bestRoof: {
          x: number;
          y: number;
          z: number;
          rotDeg: number;
        } | null = null;
        for (const item of activeItems) {
          if (item.kind !== 'techo' || item.id === excludeId) continue;
          const yaw = (item.rotDeg * Math.PI) / 180;
          const ux = Math.cos(yaw);
          const uz = -Math.sin(yaw);
          const vx = Math.sin(yaw);
          const vz = Math.cos(yaw);
          const offsets: [number, number][] = [
            [ROOF_WIDTH, 0],
            [-ROOF_WIDTH, 0],
            [0, ROOF_DEPTH],
            [0, -ROOF_DEPTH],
          ];
          for (const [ox, oz] of offsets) {
            const cx = Number((item.x + ux * ox + vx * oz).toFixed(2));
            const cz = Number((item.z + uz * ox + vz * oz).toFixed(2));
            if (
              Math.abs(cx) > ARENA_MAX_X ||
              Math.abs(cz) > ARENA_MAX_Z ||
              isSlotOccupied(cx, cz, 'techo', excludeId)
            ) {
              continue;
            }
            const d = Math.hypot(rawX - cx, rawZ - cz);
            if (d < bestDist) {
              bestDist = d;
              bestRoof = {
                x: cx,
                y: item.y,
                z: cz,
                rotDeg: normalizeDeg(item.rotDeg),
              };
            }
          }
        }
        if (bestRoof) {
          return {
            ...bestRoof,
            snapped: 'Unido al techo anterior',
          };
        }

        // If elevated over walls, snap centered over nearest wall
        if (roofPlacementMode === 'sobre-muros') {
          let wallDist = 3.2;
          let targetWall: PlacedObjectItem | null = null;
          for (const item of activeItems) {
            if (item.kind !== 'muro' || item.id === excludeId) continue;
            const d = Math.hypot(rawX - item.x, rawZ - item.z);
            if (d < wallDist) {
              wallDist = d;
              targetWall = item;
            }
          }
          if (targetWall) {
            return {
              x: targetWall.x,
              y: WALL_TOTAL_HEIGHT,
              z: targetWall.z,
              rotDeg: normalizeDeg(targetWall.rotDeg),
              snapped: 'Centrado sobre muro',
            };
          }
        }
      }
    }

    const x = THREE.MathUtils.clamp(
      snapCoord(rawX, snapToGrid),
      -ARENA_MAX_X,
      ARENA_MAX_X
    );
    const z = THREE.MathUtils.clamp(
      snapCoord(rawZ, snapToGrid),
      -ARENA_MAX_Z,
      ARENA_MAX_Z
    );
    return {
      x,
      y: kind === 'techo' ? fallbackY : 0,
      z,
      rotDeg: fallbackRotDeg,
      snapped: null,
    };
  };

  const handleSelectObjectKind = (kind: ToolObjectKind) => {
    setSelectedObject(kind);
    setEditingItemId(null);
    setSnapStatus(null);
    if (kind === 'techo') {
      setTargetPos((p) => ({
        ...p,
        y: roofPlacementMode === 'sobre-muros' ? WALL_TOTAL_HEIGHT : 0,
      }));
    } else {
      setTargetPos((p) => ({ ...p, y: 0 }));
    }
  };

  const handleToggleRoofMode = (mode: RoofPlacementMode) => {
    setRoofPlacementMode(mode);
    const nextY = mode === 'sobre-muros' ? WALL_TOTAL_HEIGHT : 0;
    setTargetPos((p) => ({ ...p, y: nextY }));
    if (editingItemId) {
      setPlacedByStadium((prev) => ({
        ...prev,
        [stadiumId]: prev[stadiumId].map((it) =>
          it.id === editingItemId && it.kind === 'techo'
            ? { ...it, y: nextY, roofPillars: mode === 'pilares' }
            : it
        ),
      }));
    }
  };

  // Snap next wall straight or at 90° corner from the last placed wall
  const handleSnapToLastWall = (mode: 'straight' | 'corner-left' | 'corner-right' | 'opposite') => {
    const walls = activeItems.filter((it) => it.kind === 'muro');
    const lastWall = walls[walls.length - 1];
    if (!lastWall) return;

    let cand: { x: number; z: number; rotDeg: number };
    let msg: string;
    if (mode === 'straight') {
      cand = getWallChainCandidate(lastWall, 1);
      if (isSlotOccupied(cand.x, cand.z, 'muro', null)) {
        cand = getWallChainCandidate(lastWall, -1);
      }
      msg = 'Unido recto al muro anterior';
    } else if (mode === 'opposite') {
      cand = getWallChainCandidate(lastWall, -1);
      msg = 'Extremo opuesto del muro';
    } else {
      const turn = mode === 'corner-left' ? 90 : -90;
      cand = getWallCornerCandidate(lastWall, 1, turn);
      msg = `Esquina ${turn > 0 ? '+90°' : '−90°'} unida al muro`;
    }

    const x = THREE.MathUtils.clamp(cand.x, -ARENA_MAX_X, ARENA_MAX_X);
    const z = THREE.MathUtils.clamp(cand.z, -ARENA_MAX_Z, ARENA_MAX_Z);
    setSelectedObject('muro');
    setEditingItemId(null);
    setTargetPos({ x, y: 0, z, rotDeg: cand.rotDeg });
    setSnapStatus(msg);
  };

  // Center or join roof over last wall or last roof
  const handleSnapRoof = (target: 'last-wall' | 'last-roof') => {
    setSelectedObject('techo');
    setEditingItemId(null);
    if (target === 'last-wall') {
      const walls = activeItems.filter((it) => it.kind === 'muro');
      const lastWall = walls[walls.length - 1];
      if (!lastWall) return;
      setRoofPlacementMode('sobre-muros');
      setTargetPos({
        x: lastWall.x,
        y: WALL_TOTAL_HEIGHT,
        z: lastWall.z,
        rotDeg: lastWall.rotDeg,
      });
      setSnapStatus('Techo centrado sobre el muro');
    } else {
      const roofs = activeItems.filter((it) => it.kind === 'techo');
      const lastRoof = roofs[roofs.length - 1];
      if (!lastRoof) return;
      const yaw = (lastRoof.rotDeg * Math.PI) / 180;
      const nx = THREE.MathUtils.clamp(
        Number((lastRoof.x + Math.cos(yaw) * ROOF_WIDTH).toFixed(2)),
        -ARENA_MAX_X,
        ARENA_MAX_X
      );
      const nz = THREE.MathUtils.clamp(
        Number((lastRoof.z - Math.sin(yaw) * ROOF_WIDTH).toFixed(2)),
        -ARENA_MAX_Z,
        ARENA_MAX_Z
      );
      setTargetPos({
        x: nx,
        y: lastRoof.y,
        z: nz,
        rotDeg: lastRoof.rotDeg,
      });
      setSnapStatus('Unido al techo anterior');
    }
  };

  // Update coordinates of currently selected placed item (when editing an existing piece)
  const updateTargetOrEditingItem = (
    updater: (prev: { x: number; y: number; z: number; rotDeg: number }) => {
      x: number;
      y: number;
      z: number;
      rotDeg: number;
    }
  ) => {
    setSnapStatus(null);
    const next = updater(targetPos);
    setTargetPos(next);
    if (editingItemId) {
      setPlacedByStadium((sPrev) => ({
        ...sPrev,
        [stadiumId]: sPrev[stadiumId].map((it) =>
          it.id === editingItemId
            ? { ...it, x: next.x, y: next.y, z: next.z, rotDeg: next.rotDeg }
            : it
        ),
      }));
    }
  };

  // Place selected object at exact target coordinates (and auto-chain next wall if enabled)
  const handlePlaceAtExactSpot = (
    kind: ToolObjectKind,
    x: number,
    y: number,
    z: number,
    rotDeg: number
  ) => {
    const clampedX = THREE.MathUtils.clamp(
      Number(x.toFixed(2)),
      -ARENA_MAX_X,
      ARENA_MAX_X
    );
    const clampedZ = THREE.MathUtils.clamp(
      Number(z.toFixed(2)),
      -ARENA_MAX_Z,
      ARENA_MAX_Z
    );
    const clampedY = kind === 'techo' ? THREE.MathUtils.clamp(Number(y.toFixed(2)), 0, 12) : 0;
    const cleanDeg = normalizeDeg(rotDeg);
    const roofPillars = kind === 'techo' ? roofPlacementMode === 'pilares' && clampedY < 0.2 : true;

    const newItem: PlacedObjectItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      kind,
      x: clampedX,
      y: clampedY,
      z: clampedZ,
      rotDeg: cleanDeg,
      roofPillars,
    };

    setPlacedByStadium((prev) => ({
      ...prev,
      [stadiumId]: [...prev[stadiumId], newItem],
    }));
    setEditingItemId(null);

    const label =
      ALL_OBJECT_OPTIONS.find((o) => o.kind === kind)?.label ?? kind;
    onAppendLog(
      stadiumId,
      `Edición precisa: "${label}" ubicado en (${clampedX.toFixed(1)} m, ${clampedZ.toFixed(1)} m${clampedY > 0 ? `, h=${clampedY.toFixed(1)} m` : ''}, ${cleanDeg}°).`,
      'ok'
    );

    // Auto-advance target preview so consecutive walls join seamlessly
    if (autoJoin && kind === 'muro') {
      const nextCand = getWallChainCandidate(newItem, 1);
      if (
        Math.abs(nextCand.x) <= ARENA_MAX_X &&
        Math.abs(nextCand.z) <= ARENA_MAX_Z
      ) {
        setTargetPos({
          x: nextCand.x,
          y: 0,
          z: nextCand.z,
          rotDeg: nextCand.rotDeg,
        });
        setSnapStatus('Siguiente muro unido al anterior');
      }
    } else if (autoJoin && kind === 'techo') {
      const yaw = (cleanDeg * Math.PI) / 180;
      const nx = Number((clampedX + Math.cos(yaw) * ROOF_WIDTH).toFixed(2));
      const nz = Number((clampedZ - Math.sin(yaw) * ROOF_WIDTH).toFixed(2));
      if (Math.abs(nx) <= ARENA_MAX_X && Math.abs(nz) <= ARENA_MAX_Z) {
        setTargetPos({ x: nx, y: clampedY, z: nz, rotDeg: cleanDeg });
        setSnapStatus('Siguiente techo unido al anterior');
      }
    }
  };

  const handleSelectItemForEdit = (item: PlacedObjectItem) => {
    setEditingItemId(item.id);
    setSelectedObject(item.kind);
    if (item.kind === 'techo') {
      setRoofPlacementMode(item.roofPillars ? 'pilares' : 'sobre-muros');
    }
    setTargetPos({
      x: item.x,
      y: item.y,
      z: item.z,
      rotDeg: item.rotDeg,
    });
    setSnapStatus('Editando pieza existente');
  };

  const handleDeleteEditingItem = () => {
    if (!editingItemId) return;
    setPlacedByStadium((prev) => ({
      ...prev,
      [stadiumId]: prev[stadiumId].filter((it) => it.id !== editingItemId),
    }));
    setEditingItemId(null);
    setSnapStatus(null);
    onAppendLog(stadiumId, 'Pieza seleccionada eliminada del estadio.', 'info');
  };

  const handleGrabForwardSpot = () => {
    const fp = fpStateRef.current;
    const dist = 5.0;
    const rawX = fp.posX - Math.sin(fp.yaw) * dist;
    const rawZ = fp.posZ - Math.cos(fp.yaw) * dist;
    const deg = normalizeDeg((fp.yaw * 180) / Math.PI);
    const resolved = resolvePrecisionSite(
      selectedObject,
      rawX,
      rawZ,
      deg,
      targetPos.y
    );
    setTargetPos({
      x: resolved.x,
      y: resolved.y,
      z: resolved.z,
      rotDeg: resolved.rotDeg,
    });
    setSnapStatus(resolved.snapped);
    onAppendLog(
      stadiumId,
      `Sitio frente a cámara fijado en (${resolved.x.toFixed(1)} m, ${resolved.z.toFixed(1)} m).`,
      'info'
    );
  };

  // Quick spawn ahead (used inside Fullscreen Floating Toolbar)
  const handleSpawnAhead = (kind: ToolObjectKind) => {
    const fp = fpStateRef.current;
    const dist = kind === 'carretera' || kind === 'techo' ? 6.0 : 4.5;
    const x = THREE.MathUtils.clamp(
      Number((fp.posX - Math.sin(fp.yaw) * dist).toFixed(2)),
      -ARENA_MAX_X,
      ARENA_MAX_X
    );
    const z = THREE.MathUtils.clamp(
      Number((fp.posZ - Math.cos(fp.yaw) * dist).toFixed(2)),
      -ARENA_MAX_Z,
      ARENA_MAX_Z
    );
    const deg = normalizeDeg((fp.yaw * 180) / Math.PI);
    const newItem: PlacedObjectItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      kind,
      x,
      y: 0,
      z,
      rotDeg: deg,
      roofPillars: true,
    };
    setPlacedByStadium((prev) => ({
      ...prev,
      [stadiumId]: [...prev[stadiumId], newItem],
    }));
    const label =
      ALL_OBJECT_OPTIONS.find((o) => o.kind === kind)?.label ?? kind;
    onAppendLog(
      stadiumId,
      `Elemento 3D "${label}" colocado en (${x.toFixed(1)} m, ${z.toFixed(1)} m).`,
      'ok'
    );
  };

  const handleUndoObject = () => {
    if (activeItems.length === 0) return;
    const last = activeItems[activeItems.length - 1];
    setPlacedByStadium((prev) => ({
      ...prev,
      [stadiumId]: prev[stadiumId].slice(0, -1),
    }));
    if (editingItemId === last.id) {
      setEditingItemId(null);
    }
    onAppendLog(stadiumId, 'Último objeto 3D retirado.', 'info');
  };

  const handleClearObjects = () => {
    setPlacedByStadium((prev) => ({
      ...prev,
      [stadiumId]: [],
    }));
    setEditingItemId(null);
    setSnapStatus(null);
    setRulerPoints({ a: null, b: null });
    onAppendLog(
      stadiumId,
      'Todos los objetos 3D y mediciones fueron limpiados.',
      'info'
    );
  };

  // =========================================================================
  // CHARACTER NODES, LEARNING DISCOVERY, LUMINOUS DONES & INVENTORY
  // =========================================================================
  const syncNodesStateFromSim = (stId: StadiumRoomId = stadiumIdRef.current) => {
    setNodesByStadium((prev) => ({
      ...prev,
      [stId]: nodesRef.current[stId].map((n) => ({
        ...n,
        personality: {
          ...n.personality,
          preferredKindWeights: { ...n.personality.preferredKindWeights },
        },
        practicalSkills: [...n.practicalSkills],
        tastes: [...n.tastes],
        unlockedFromIds: [...n.unlockedFromIds],
        learnedKnowledge: [...n.learnedKnowledge],
        alliedIds: [...n.alliedIds],
        enemyIds: [...n.enemyIds],
        diplomacyNotes: [...n.diplomacyNotes],
      })),
    }));
  };

  useEffect(() => {
    onNodeBuildCallbackRef.current = (
      stId,
      nodeId,
      nodeName,
      personalityLabel,
      kind,
      bx,
      bz,
      usedDonName
    ) => {
      setPlacedByStadium((prev) => {
        const list = prev[stId];
        let x = THREE.MathUtils.clamp(Number(bx.toFixed(2)), -ARENA_MAX_X, ARENA_MAX_X);
        let z = THREE.MathUtils.clamp(Number(bz.toFixed(2)), -ARENA_MAX_Z, ARENA_MAX_Z);
        let y = 0;
        let rotDeg = 0;
        let roofPillars = true;

        if (kind === 'muro') {
          const walls = list.filter((it) => it.kind === 'muro');
          const nearbyWall = walls.find((w) => Math.hypot(w.x - x, w.z - z) < 12);
          if (nearbyWall) {
            const c1 = getWallChainCandidate(nearbyWall, 1);
            const occupied = list.some(
              (it) => it.kind === 'muro' && Math.hypot(it.x - c1.x, it.z - c1.z) < 1.8
            );
            if (!occupied) {
              x = THREE.MathUtils.clamp(c1.x, -ARENA_MAX_X, ARENA_MAX_X);
              z = THREE.MathUtils.clamp(c1.z, -ARENA_MAX_Z, ARENA_MAX_Z);
              rotDeg = c1.rotDeg;
            } else {
              const turn = Math.random() > 0.5 ? 90 : -90;
              const corner = getWallCornerCandidate(nearbyWall, 1, turn);
              if (
                !list.some(
                  (it) =>
                    it.kind === 'muro' &&
                    Math.hypot(it.x - corner.x, it.z - corner.z) < 1.8
                )
              ) {
                x = THREE.MathUtils.clamp(corner.x, -ARENA_MAX_X, ARENA_MAX_X);
                z = THREE.MathUtils.clamp(corner.z, -ARENA_MAX_Z, ARENA_MAX_Z);
                rotDeg = corner.rotDeg;
              }
            }
          } else {
            rotDeg = [0, 90, 180, 270][Math.floor(Math.random() * 4)];
          }
        } else if (kind === 'puerta') {
          const walls = list.filter((it) => it.kind === 'muro');
          const nearWall = walls.find((w) => Math.hypot(w.x - x, w.z - z) < 14);
          if (nearWall) {
            const yaw = (nearWall.rotDeg * Math.PI) / 180;
            const dx = nearWall.x + Math.cos(yaw) * 4.4;
            const dz = nearWall.z - Math.sin(yaw) * 4.4;
            if (
              !list.some((it) => Math.hypot(it.x - dx, it.z - dz) < 2.0)
            ) {
              x = THREE.MathUtils.clamp(Number(dx.toFixed(2)), -ARENA_MAX_X, ARENA_MAX_X);
              z = THREE.MathUtils.clamp(Number(dz.toFixed(2)), -ARENA_MAX_Z, ARENA_MAX_Z);
              rotDeg = nearWall.rotDeg;
            }
          } else {
            rotDeg = [0, 90][Math.floor(Math.random() * 2)];
          }
        } else if (kind === 'techo') {
          const walls = list.filter((it) => it.kind === 'muro');
          const nearWall = walls.find(
            (w) =>
              Math.hypot(w.x - x, w.z - z) < 10 &&
              !list.some((it) => it.kind === 'techo' && Math.hypot(it.x - w.x, it.z - w.z) < 2.5)
          );
          if (nearWall) {
            x = nearWall.x;
            z = nearWall.z;
            y = WALL_TOTAL_HEIGHT;
            rotDeg = nearWall.rotDeg;
            roofPillars = false;
          } else {
            rotDeg = [0, 90][Math.floor(Math.random() * 2)];
            roofPillars = true;
          }
        } else {
          rotDeg = [0, 90, 180, 270][Math.floor(Math.random() * 4)];
        }

        const builtItem: PlacedObjectItem = {
          id: `nodebuild-${nodeId.slice(-4)}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          kind,
          x,
          y,
          z,
          rotDeg,
          roofPillars,
        };
        return {
          ...prev,
          [stId]: [...list, builtItem],
        };
      });

      const kindLabel =
        ALL_OBJECT_OPTIONS.find((o) => o.kind === kind)?.short ?? kind;
      onAppendLog(
        stId,
        usedDonName
          ? `${nodeName} (${personalityLabel}) usó el don "${usedDonName}" para construir ${kindLabel} en (${bx.toFixed(1)} m, ${bz.toFixed(1)} m).`
          : `${nodeName} (${personalityLabel}) construyó ${kindLabel} en (${bx.toFixed(1)} m, ${bz.toFixed(1)} m).`,
        'ok'
      );
    };

    onNodeInteractCallbackRef.current = (stId, aName, bName, lineA) => {
      onAppendLog(stId, `${aName} ↔ ${bName}: ${lineA}`, 'info');
    };

    onDonCollectedCallbackRef.current = (stId, don, collectorName) => {
      const bp = getDonBlueprint(don.blueprintId);
      // Remove luminous point from map immediately
      const remaining = donesRef.current[stId].filter((d) => d.id !== don.id);
      donesRef.current = { ...donesRef.current, [stId]: remaining };
      setDonesByStadium((prev) => ({
        ...prev,
        [stId]: prev[stId].filter((d) => d.id !== don.id),
      }));

      // Add Don with unique skill to inventory
      const currentInv = inventoryRef.current[stId];
      const existing = currentInv.find((it) => it.blueprintId === bp.id);
      const nextInv = existing
        ? currentInv.map((it) =>
            it.blueprintId === bp.id
              ? { ...it, count: it.count + 1, lastCollectedBy: collectorName }
              : it
          )
        : [
            ...currentInv,
            {
              blueprintId: bp.id,
              count: 1,
              lastCollectedBy: collectorName,
            },
          ];
      inventoryRef.current = { ...inventoryRef.current, [stId]: nextInv };
      setInventoryByStadium((prev) => ({
        ...prev,
        [stId]: nextInv,
      }));

      const bonuses = computeTechBonuses(unlockedTechRef.current[stId]);
      const curRes = resourcesRef.current[stId];
      const nextRes: StadiumResourcesState = {
        ...curRes,
        knowledge:
          curRes.knowledge + (bp.category === 'conocimiento' ? 1 : 0),
        minerals:
          curRes.minerals +
          (bp.category === 'material'
            ? Math.round(6 * bonuses.gatherEfficiencyMul)
            : 2),
        wood:
          curRes.wood +
          (bp.category === 'estructura'
            ? Math.round(12 * bonuses.gatherEfficiencyMul)
            : 4),
        food:
          curRes.food +
          Math.round(5 * bonuses.gatherEfficiencyMul),
      };
      resourcesRef.current = { ...resourcesRef.current, [stId]: nextRes };
      setResourcesByStadium((prev) => ({
        ...prev,
        [stId]: nextRes,
      }));

      onAppendLog(
        stId,
        `✦ ${collectorName} recolectó el don "${bp.name}" (${bp.categoryLabel}) → Inventario (+ habilidad única${bp.category === 'conocimiento' ? ', +1 Conocimiento' : ''}).`,
        'ok'
      );
    };
  }, [onAppendLog]);

  const handleSeedMoreDones = (count = 5) => {
    const fresh: MapDonPoint[] = [];
    const fp = fpStateRef.current;
    for (let i = 0; i < count; i++) {
      const bp =
        DON_CATALOG[Math.floor(Math.random() * DON_CATALOG.length)];
      const ang = Math.random() * Math.PI * 2;
      const dist = 8 + Math.random() * 32;
      const x = THREE.MathUtils.clamp(
        Number((fp.posX * 0.4 + Math.cos(ang) * dist).toFixed(2)),
        -ARENA_MAX_X + 12,
        ARENA_MAX_X - 12
      );
      const z = THREE.MathUtils.clamp(
        Number((fp.posZ * 0.4 + Math.sin(ang) * dist).toFixed(2)),
        -ARENA_MAX_Z + 12,
        ARENA_MAX_Z - 12
      );
      fresh.push({
        id: `don-${stadiumId}-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 5)}`,
        blueprintId: bp.id,
        x,
        z,
      });
    }
    const nextList = [...donesRef.current[stadiumId], ...fresh];
    donesRef.current = { ...donesRef.current, [stadiumId]: nextList };
    setDonesByStadium((prev) => ({
      ...prev,
      [stadiumId]: nextList,
    }));
    onAppendLog(
      stadiumId,
      `${count} puntos luminosos de dones desplegados en el mapa.`,
      'ok'
    );
  };

  // Basic Tool 1: Collect Don (dispatches nearest node or collects closest luminous point)
  const handleBasicToolCollectDon = (directCollect = false) => {
    const mapDones = donesRef.current[stadiumId];
    if (mapDones.length === 0) {
      handleSeedMoreDones(5);
      return;
    }

    const fp = fpStateRef.current;
    const nearestDon = mapDones.reduce((best, cand) =>
      Math.hypot(cand.x - fp.posX, cand.z - fp.posZ) <
      Math.hypot(best.x - fp.posX, best.z - fp.posZ)
        ? cand
        : best
    );

    const nodes = nodesRef.current[stadiumId];
    if (directCollect || nodes.length === 0) {
      onDonCollectedCallbackRef.current(
        stadiumId,
        nearestDon,
        'Herramienta de Recolección'
      );
      return;
    }

    const chosenNode =
      (selectedNodeId ? nodes.find((n) => n.id === selectedNodeId) : undefined) ??
      nodes.reduce((best, cand) =>
        Math.hypot(cand.x - nearestDon.x, cand.z - nearestDon.z) <
        Math.hypot(best.x - nearestDon.x, best.z - nearestDon.z)
          ? cand
          : best
      );

    const bp = getDonBlueprint(nearestDon.blueprintId);
    nodesRef.current[stadiumId] = nodes.map((n) =>
      n.id === chosenNode.id
        ? {
            ...n,
            action: 'recolectando',
            targetDonId: nearestDon.id,
            partnerId: null,
            pendingBuildKind: null,
            targetX: nearestDon.x,
            targetZ: nearestDon.z,
            actionTimer: 8.0,
            thought: `Recolectando ${bp.name}...`,
          }
        : n
    );
    syncNodesStateFromSim(stadiumId);
    onAppendLog(
      stadiumId,
      `${chosenNode.name} va a recolectar el don luminoso "${bp.name}".`,
      'info'
    );
  };

  // Basic Tool 2: Construct using a collected Don from Inventory and its unique skill
  const handleBuildWithInventoryDon = (blueprintId: string) => {
    const inv = inventoryRef.current[stadiumId];
    const item = inv.find((it) => it.blueprintId === blueprintId && it.count > 0);
    if (!item) {
      onAppendLog(
        stadiumId,
        'Primero recolecta este don luminoso del mapa para construir con él.',
        'warn'
      );
      return;
    }

    const bp = getDonBlueprint(blueprintId);
    const nextInv = inv
      .map((it) =>
        it.blueprintId === blueprintId ? { ...it, count: it.count - 1 } : it
      )
      .filter((it) => it.count > 0);
    inventoryRef.current = { ...inventoryRef.current, [stadiumId]: nextInv };
    setInventoryByStadium((prev) => ({
      ...prev,
      [stadiumId]: nextInv,
    }));

    const nodes = nodesRef.current[stadiumId];
    const activeNode =
      (selectedNodeId ? nodes.find((n) => n.id === selectedNodeId) : undefined) ??
      nodes[0];

    if (activeNode) {
      const bx = THREE.MathUtils.clamp(
        activeNode.x + Math.sin(activeNode.yaw) * 3.8,
        -ARENA_MAX_X + 6,
        ARENA_MAX_X - 6
      );
      const bz = THREE.MathUtils.clamp(
        activeNode.z + Math.cos(activeNode.yaw) * 3.8,
        -ARENA_MAX_Z + 6,
        ARENA_MAX_Z - 6
      );
      onNodeBuildCallbackRef.current(
        stadiumId,
        activeNode.id,
        activeNode.name,
        activeNode.personality.label,
        bp.buildKind,
        bx,
        bz,
        bp.name
      );
      nodesRef.current[stadiumId] = nodes.map((n) =>
        n.id === activeNode.id
          ? {
              ...n,
              builtCount: n.builtCount + 1,
              thought: `Construyó con ${bp.name}`,
            }
          : n
      );
      syncNodesStateFromSim(stadiumId);
    } else {
      const fp = fpStateRef.current;
      const bx = THREE.MathUtils.clamp(
        fp.posX - Math.sin(fp.yaw) * 10,
        -ARENA_MAX_X + 6,
        ARENA_MAX_X - 6
      );
      const bz = THREE.MathUtils.clamp(
        fp.posZ - Math.cos(fp.yaw) * 10,
        -ARENA_MAX_Z + 6,
        ARENA_MAX_Z - 6
      );
      handlePlaceAtExactSpot(bp.buildKind, bx, 0, bz, 0);
    }
  };

  const handleSpawnCharacterNode = (
    gender: CharacterGender,
    customPos?: { x: number; z: number },
    profession: NodeProfessionKey = selectedProfession
  ) => {
    const currentList = nodesRef.current[stadiumId];
    const seed = Math.random() + currentList.length * 0.137;
    const defaultName = pickDefaultCharacterName(
      gender,
      currentList.filter((n) => n.gender === gender).length
    );
    const profSpec = getProfessionSpec(profession);
    const basePers = createNodePersonality(gender, undefined, seed);
    const personality: CharacterPersonality = {
      ...basePers,
      accentHex: profSpec.accentHex,
      accentCss: profSpec.accentCss,
    };
    const kt = pickCharacterKnowledgeAndTastes(personality.key, seed);

    const fp = fpStateRef.current;
    const spawnDist = 11.0;
    const sideShift = (currentList.length % 2 === 0 ? 1 : -1) * (2.2 + (currentList.length % 3));
    const sx =
      customPos?.x ??
      THREE.MathUtils.clamp(
        Number(
          (
            fp.posX -
            Math.sin(fp.yaw) * spawnDist +
            Math.cos(fp.yaw) * sideShift
          ).toFixed(2)
        ),
        -ARENA_MAX_X + 6,
        ARENA_MAX_X - 6
      );
    const sz =
      customPos?.z ??
      THREE.MathUtils.clamp(
        Number(
          (
            fp.posZ -
            Math.cos(fp.yaw) * spawnDist -
            Math.sin(fp.yaw) * sideShift
          ).toFixed(2)
        ),
        -ARENA_MAX_Z + 6,
        ARENA_MAX_Z - 6
      );

    const ang = seed * Math.PI * 2;
    const tx = THREE.MathUtils.clamp(sx + Math.cos(ang) * 18, -ARENA_MAX_X + 8, ARENA_MAX_X - 8);
    const tz = THREE.MathUtils.clamp(sz + Math.sin(ang) * 18, -ARENA_MAX_Z + 8, ARENA_MAX_Z - 8);
    const canBuildRole =
      profession !== 'recolector-dones' && profession !== 'guerrero';

    const cardNumber = assignCardNumber(seed, profession);
    const bankId = assignBankId(seed, profession);
    const bankSpec = getBankSpec(bankId);

    const newNode: CharacterNodeData = {
      id: `node-${gender}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      gender,
      name: defaultName,
      profession,
      bankId,
      cardNumber,
      personality,
      canBuild: canBuildRole,
      x: sx,
      z: sz,
      yaw: Math.atan2(tx - sx, tz - sz),
      targetX: tx,
      targetZ: tz,
      action: profession === 'recolector-dones' ? 'recolectando' : 'caminando',
      thought: `${profSpec.shortLabel} · Carta #${cardNumber}`,
      pendingBuildKind: null,
      targetDonId: null,
      partnerId: null,
      actionTimer: 2.5,
      walkPhase: 0,
      builtCount: 0,
      interactionsCount: 0,
      donesCollectedCount: 0,
      practicalSkills: kt.practicalSkills,
      tastes: kt.tastes,
      unlockedFromIds: [],
      learnedKnowledge: [],
      alliedIds: [],
      enemyIds: [],
      diplomacyNotes: [],
      seed,
    };

    nodesRef.current = {
      ...nodesRef.current,
      [stadiumId]: [...nodesRef.current[stadiumId], newNode],
    };

    const curRes = resourcesRef.current[stadiumId];
    const nextRes: StadiumResourcesState = {
      ...curRes,
      food: curRes.food + INITIAL_NODE_FOOD,
      wood: curRes.wood + INITIAL_NODE_WOOD,
    };
    resourcesRef.current = { ...resourcesRef.current, [stadiumId]: nextRes };
    setResourcesByStadium((prev) => ({
      ...prev,
      [stadiumId]: nextRes,
    }));

    setSelectedNodeId(newNode.id);
    syncNodesStateFromSim(stadiumId);

    onAppendLog(
      stadiumId,
      `Nodo ${gender === 'masculino' ? 'Masculino ♂' : 'Femenino ♀'} "${newNode.name}" (${profSpec.label} · Carta #${cardNumber} · ${bankSpec.name}) creado con +${INITIAL_NODE_FOOD} Alimento y +${INITIAL_NODE_WOOD} Madera.`,
      'ok'
    );
  };

  const handleUnlockTech = (techId: TechAdvanceId) => {
    const spec = TECH_TREE_CATALOG.find((t) => t.id === techId);
    if (!spec) return;
    const unlocked = unlockedTechRef.current[stadiumId];
    if (unlocked.includes(techId)) return;
    if (!spec.requires.every((req) => unlocked.includes(req))) {
      onAppendLog(
        stadiumId,
        `Requiere desbloquear avances previos antes de "${spec.title}".`,
        'warn'
      );
      return;
    }
    const res = resourcesRef.current[stadiumId];
    if (res.knowledge < spec.costKnowledge) {
      onAppendLog(
        stadiumId,
        `Faltan conocimientos (${res.knowledge}/${spec.costKnowledge}) para "${spec.title}".`,
        'warn'
      );
      return;
    }
    const nextRes = {
      ...res,
      knowledge: res.knowledge - spec.costKnowledge,
    };
    const nextUnlocked = [...unlocked, techId];
    resourcesRef.current = { ...resourcesRef.current, [stadiumId]: nextRes };
    unlockedTechRef.current = { ...unlockedTechRef.current, [stadiumId]: nextUnlocked };
    setResourcesByStadium((prev) => ({ ...prev, [stadiumId]: nextRes }));
    setUnlockedTechByStadium((prev) => ({ ...prev, [stadiumId]: nextUnlocked }));
    onAppendLog(
      stadiumId,
      `✦ Avance científico "${spec.title}" desbloqueado: ${spec.effectSummary}`,
      'ok'
    );
  };

  const handleBuildMainStructure = (kind: MainStructureKind) => {
    if (isInstitutionalBankKind(kind)) return;
    const spec = MAIN_STRUCTURE_SPECS.find((s) => s.kind === kind);
    if (!spec) return;
    const bonuses = computeTechBonuses(unlockedTechRef.current[stadiumId]);
    const foodCost = Math.round(spec.baseFoodCost * bonuses.structureCostMul);
    const woodCost = Math.round(spec.baseWoodCost * bonuses.structureCostMul);
    const res = resourcesRef.current[stadiumId];

    if (res.food < foodCost || res.wood < woodCost) {
      onAppendLog(
        stadiumId,
        `Faltan recursos para ${spec.label}: necesita ${foodCost} Alimento y ${woodCost} Madera.`,
        'warn'
      );
      return;
    }

    const nextRes = {
      ...res,
      food: res.food - foodCost,
      wood: res.wood - woodCost,
    };
    resourcesRef.current = { ...resourcesRef.current, [stadiumId]: nextRes };
    setResourcesByStadium((prev) => ({ ...prev, [stadiumId]: nextRes }));

    const fp = fpStateRef.current;
    const bx = THREE.MathUtils.clamp(
      Number((fp.posX - Math.sin(fp.yaw) * 12).toFixed(2)),
      -ARENA_MAX_X + 10,
      ARENA_MAX_X - 10
    );
    const bz = THREE.MathUtils.clamp(
      Number((fp.posZ - Math.cos(fp.yaw) * 12).toFixed(2)),
      -ARENA_MAX_Z + 10,
      ARENA_MAX_Z - 10
    );
    const rotDeg = normalizeDeg((fp.yaw * 180) / Math.PI);
    handlePlaceAtExactSpot(kind, bx, 0, bz, rotDeg);
    onAppendLog(
      stadiumId,
      `Estructura principal "${spec.label}" erigida (−${foodCost} Alimento, −${woodCost} Madera).`,
      'ok'
    );
  };

  const handleForgeWeapon = () => {
    const nodes = nodesRef.current[stadiumId];
    const blacksmith = nodes.find((n) => n.profession === 'herrero');
    if (!blacksmith) {
      onAppendLog(
        stadiumId,
        'Solo un nodo con oficio Herrero puede crear armas con minerales.',
        'warn'
      );
      return;
    }
    const bonuses = computeTechBonuses(
      unlockedTechRef.current[stadiumId],
      weaponLevelRef.current[stadiumId]
    );
    const minCost = Math.max(2, Math.round(6 * bonuses.forgingCostMul));
    const woodCost = 4;
    const res = resourcesRef.current[stadiumId];
    if (res.minerals < minCost || res.wood < woodCost) {
      onAppendLog(
        stadiumId,
        `El herrero "${blacksmith.name}" necesita ${minCost} minerales y ${woodCost} madera.`,
        'warn'
      );
      return;
    }
    const nextRes = {
      ...res,
      minerals: res.minerals - minCost,
      wood: res.wood - woodCost,
      weapons: res.weapons + 1,
    };
    resourcesRef.current = { ...resourcesRef.current, [stadiumId]: nextRes };
    setResourcesByStadium((prev) => ({ ...prev, [stadiumId]: nextRes }));
    nodesRef.current[stadiumId] = nodes.map((n) =>
      n.id === blacksmith.id
        ? { ...n, thought: `Forjó +1 arma (−${minCost} min)` }
        : n
    );
    syncNodesStateFromSim(stadiumId);
    onAppendLog(
      stadiumId,
      `Herrero "${blacksmith.name}" forjó +1 Arma usando ${minCost} minerales.`,
      'ok'
    );
  };

  const handleUpgradeWeapons = () => {
    const curLv = weaponLevelRef.current[stadiumId];
    if (curLv >= 5) {
      onAppendLog(stadiumId, 'Las armas ya están en nivel máximo (Nv. 5).', 'info');
      return;
    }
    const minCost = 10 + curLv * 5;
    const woodCost = 8 + curLv * 4;
    const res = resourcesRef.current[stadiumId];
    if (res.minerals < minCost || res.wood < woodCost) {
      onAppendLog(
        stadiumId,
        `Equipo y Mejoras de Armas requiere ${minCost} minerales y ${woodCost} madera para Nv. ${curLv + 1}.`,
        'warn'
      );
      return;
    }
    const nextRes = {
      ...res,
      minerals: res.minerals - minCost,
      wood: res.wood - woodCost,
    };
    const nextLv = curLv + 1;
    resourcesRef.current = { ...resourcesRef.current, [stadiumId]: nextRes };
    weaponLevelRef.current = { ...weaponLevelRef.current, [stadiumId]: nextLv };
    setResourcesByStadium((prev) => ({ ...prev, [stadiumId]: nextRes }));
    setWeaponLevelByStadium((prev) => ({ ...prev, [stadiumId]: nextLv }));
    onAppendLog(
      stadiumId,
      `⚔ Equipo y Mejoras de Armas mejorado a Nv. ${nextLv} (+${nextLv * 25}% combate).`,
      'ok'
    );
  };

  const handleWarriorEquipOrder = () => {
    const nodes = nodesRef.current[stadiumId];
    const selected = selectedNodeId
      ? nodes.find((n) => n.id === selectedNodeId)
      : undefined;
    if (selected && selected.profession !== 'guerrero') {
      onAppendLog(
        stadiumId,
        `"${selected.name}" es ${getProfessionSpec(selected.profession).label}: solo los Guerreros pueden luchar con armas.`,
        'warn'
      );
      return;
    }
    const warrior =
      (selected?.profession === 'guerrero' ? selected : undefined) ??
      nodes.find((n) => n.profession === 'guerrero');
    if (!warrior) {
      onAppendLog(
        stadiumId,
        'Crea un nodo Guerrero para combatir con armas.',
        'warn'
      );
      return;
    }
    const res = resourcesRef.current[stadiumId];
    if (res.weapons <= 0) {
      onAppendLog(
        stadiumId,
        'No hay armas forjadas. Usa un Herrero para forjar armas primero.',
        'warn'
      );
      return;
    }
    nodesRef.current[stadiumId] = nodes.map((n) =>
      n.id === warrior.id
        ? {
            ...n,
            thought: 'Guerrero en guardia armada',
            action: 'explorando',
            actionTimer: 4.5,
          }
        : n
    );
    syncNodesStateFromSim(stadiumId);
    onAppendLog(
      stadiumId,
      `Guerrero "${warrior.name}" equipado con arma lista para combate (Poder ×${computeTechBonuses(unlockedTechRef.current[stadiumId], weaponLevelRef.current[stadiumId]).combatPowerMul.toFixed(2)}).`,
      'ok'
    );
  };

  const handleRenameNode = (nodeId: string, newName: string) => {
    const clean = newName.slice(0, 22);
    nodesRef.current[stadiumId] = nodesRef.current[stadiumId].map((n) =>
      n.id === nodeId ? { ...n, name: clean } : n
    );
    syncNodesStateFromSim(stadiumId);
  };

  const handleChangeNodeProfession = (
    nodeId: string,
    profession: NodeProfessionKey
  ) => {
    const profSpec = getProfessionSpec(profession);
    nodesRef.current[stadiumId] = nodesRef.current[stadiumId].map((n) => {
      if (n.id !== nodeId) return n;
      return {
        ...n,
        profession,
        canBuild:
          profession !== 'recolector-dones' && profession !== 'guerrero',
        personality: {
          ...n.personality,
          accentHex: profSpec.accentHex,
          accentCss: profSpec.accentCss,
        },
        thought: `Nuevo oficio: ${profSpec.shortLabel}`,
      };
    });
    syncNodesStateFromSim(stadiumId);
    onAppendLog(stadiumId, `Oficio actualizado a ${profSpec.label}.`, 'info');
  };

  const handleChangeNodePersonality = (
    nodeId: string,
    key: CharacterPersonalityKey
  ) => {
    nodesRef.current[stadiumId] = nodesRef.current[stadiumId].map((n) => {
      if (n.id !== nodeId) return n;
      const profSpec = getProfessionSpec(n.profession);
      const nextP = createNodePersonality(n.gender, key, n.seed);
      return {
        ...n,
        personality: {
          ...nextP,
          accentHex: profSpec.accentHex,
          accentCss: profSpec.accentCss,
        },
        thought: `Nueva actitud: ${nextP.label}`,
      };
    });
    syncNodesStateFromSim(stadiumId);
  };

  const handleToggleNodeCanBuild = (nodeId: string) => {
    nodesRef.current[stadiumId] = nodesRef.current[stadiumId].map((n) =>
      n.id === nodeId ? { ...n, canBuild: !n.canBuild } : n
    );
    syncNodesStateFromSim(stadiumId);
  };

  const handleCommandNodeBuild = (
    nodeId: string,
    kind: 'muro' | 'puerta' | 'techo'
  ) => {
    nodesRef.current[stadiumId] = nodesRef.current[stadiumId].map((n) => {
      if (n.id !== nodeId) return n;
      const ang = n.yaw + (Math.random() - 0.5) * 0.8;
      const dist = 7.5;
      const tx = THREE.MathUtils.clamp(
        n.x + Math.sin(ang) * dist,
        -ARENA_MAX_X + 8,
        ARENA_MAX_X - 8
      );
      const tz = THREE.MathUtils.clamp(
        n.z + Math.cos(ang) * dist,
        -ARENA_MAX_Z + 8,
        ARENA_MAX_Z - 8
      );
      const label = kind === 'muro' ? 'muro' : kind === 'puerta' ? 'puerta' : 'techo';
      return {
        ...n,
        action: 'construyendo',
        pendingBuildKind: kind,
        targetDonId: null,
        partnerId: null,
        targetX: tx,
        targetZ: tz,
        actionTimer: 2.2,
        thought: `Yendo a construir ${label}...`,
      };
    });
    syncNodesStateFromSim(stadiumId);
  };

  const handleTriggerNodesInteraction = (sourceNodeId?: string) => {
    const list = nodesRef.current[stadiumId];
    if (list.length < 2) {
      onAppendLog(
        stadiumId,
        'Crea al menos 2 nodos (ej. Masculino y Femenino) para hacerlos interactuar.',
        'warn'
      );
      return;
    }

    const primary =
      (sourceNodeId ? list.find((n) => n.id === sourceNodeId) : undefined) ??
      (selectedNodeId ? list.find((n) => n.id === selectedNodeId) : undefined) ??
      list[0];

    const opposite = list.filter(
      (n) => n.id !== primary.id && n.gender !== primary.gender
    );
    const pool =
      opposite.length > 0
        ? opposite
        : list.filter((n) => n.id !== primary.id);
    const partner = pool.reduce((best, cand) =>
      Math.hypot(cand.x - primary.x, cand.z - primary.z) <
      Math.hypot(best.x - primary.x, best.z - primary.z)
        ? cand
        : best
    );

    const midX = THREE.MathUtils.clamp((primary.x + partner.x) * 0.5, -ARENA_MAX_X + 10, ARENA_MAX_X - 10);
    const midZ = THREE.MathUtils.clamp((primary.z + partner.z) * 0.5, -ARENA_MAX_Z + 10, ARENA_MAX_Z - 10);

    nodesRef.current[stadiumId] = list.map((n) => {
      if (n.id === primary.id) {
        return {
          ...n,
          action: 'conversando',
          partnerId: partner.id,
          pendingBuildKind: null,
          targetDonId: null,
          targetX: midX - 1.15,
          targetZ: midZ,
          actionTimer: 6.5,
          thought: `Acercándose a ${partner.name}...`,
        };
      }
      if (n.id === partner.id) {
        return {
          ...n,
          action: 'conversando',
          partnerId: primary.id,
          pendingBuildKind: null,
          targetDonId: null,
          targetX: midX + 1.15,
          targetZ: midZ,
          actionTimer: 6.5,
          thought: `Saludando a ${primary.name}...`,
        };
      }
      return n;
    });

    syncNodesStateFromSim(stadiumId);
    onAppendLog(
      stadiumId,
      `Encuentro iniciado: ${primary.name} y ${partner.name} compartirán conocimientos y gustos.`,
      'ok'
    );
  };

  const handleFocusCameraOnNode = (nodeId: string, follow = false) => {
    const node = nodesRef.current[stadiumId].find((n) => n.id === nodeId);
    if (!node) return;
    setSelectedNodeId(node.id);
    if (follow) {
      setFollowNodeId((cur) => (cur === node.id ? null : node.id));
      onAppendLog(
        stadiumId,
        followNodeId === node.id
          ? 'Observador en vista libre.'
          : `Observando de cerca a "${node.name}".`,
        'info'
      );
    } else {
      setFollowNodeId(null);
      fpStateRef.current.posX = THREE.MathUtils.clamp(node.x, -ARENA_MAX_X, ARENA_MAX_X);
      fpStateRef.current.posZ = THREE.MathUtils.clamp(node.z + 9.0, -ARENA_MAX_Z, ARENA_MAX_Z);
      fpStateRef.current.targetYaw = 0;
      fpStateRef.current.targetPitch = -0.24;
      setEyeHeight(5.0);
      onAppendLog(stadiumId, `Cámara enfocada en el nodo "${node.name}".`, 'info');
    }
  };

  const handleDeleteCharacterNode = (nodeId: string) => {
    const target = nodesRef.current[stadiumId].find((n) => n.id === nodeId);
    nodesRef.current[stadiumId] = nodesRef.current[stadiumId].filter(
      (n) => n.id !== nodeId
    );
    if (selectedNodeId === nodeId) {
      setSelectedNodeId(nodesRef.current[stadiumId][0]?.id ?? null);
    }
    if (followNodeId === nodeId) {
      setFollowNodeId(null);
    }
    syncNodesStateFromSim(stadiumId);
    if (target) {
      onAppendLog(stadiumId, `Nodo "${target.name}" retirado del estadio.`, 'info');
    }
  };

  const handleMarkRulerPoint = () => {
    const fp = fpStateRef.current;
    const pt = {
      x: Math.round(fp.posX * 100) / 100,
      z: Math.round(fp.posZ * 100) / 100,
    };

    if (!rulerPoints.a || (rulerPoints.a && rulerPoints.b)) {
      const next = { a: pt, b: null };
      setRulerPoints(next);
      onAppendLog(
        stadiumId,
        `Regla Láser · Punto A fijado en (${pt.x.toFixed(1)} m, ${pt.z.toFixed(1)} m).`,
        'info'
      );
    } else {
      const next = { a: rulerPoints.a, b: pt };
      setRulerPoints(next);
      const dist = Math.hypot(
        pt.x - rulerPoints.a.x,
        pt.z - rulerPoints.a.z
      );
      onAppendLog(
        stadiumId,
        `Regla Láser · Distancia medida A→B: ${dist.toFixed(2)} m.`,
        'ok'
      );
    }
  };

  const handleCapturePng = () => {
    const dataUrl = sceneHooksRef.current?.capturePng();
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `${stadiumId}-${activeConfig.coliseum}.png`;
    link.click();
    onAppendLog(
      stadiumId,
      'Captura PNG en 1.ª persona descargada.',
      'ok'
    );
  };

  // Initialize Three.js 3D First-Person Stadium once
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
    renderer.toneMappingExposure = 1.08;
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
      0.1,
      5200
    );
    camera.rotation.order = 'YXZ';
    camera.position.set(0, EYE_HEIGHT_OPTIONS[0].value, 20.0);

    // -----------------------------------------------------------------------
    // SKY DOME HD (2048x1024 360° Sphere) + Celestial Halos, Stars & Clouds
    // -----------------------------------------------------------------------
    const skyGeo = new THREE.SphereGeometry(2400, 64, 40);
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
      new THREE.SphereGeometry(58, 28, 28),
      new THREE.MeshBasicMaterial({ color: 0xfffbeb, fog: false })
    );
    const sunHaloSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: sunGlowTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      })
    );
    sunHaloSprite.scale.set(420, 420, 1);
    sunMesh.add(sunHaloSprite);
    scene.add(sunMesh);

    const moonGlowTex = createCelestialGlowTexture(
      'rgba(241, 245, 249, 0.85)',
      'rgba(186, 230, 253, 0.3)',
      'rgba(99, 102, 241, 0.05)'
    );
    const moonMesh = new THREE.Mesh(
      new THREE.SphereGeometry(42, 24, 24),
      new THREE.MeshBasicMaterial({ color: 0xf1f5f9, fog: false })
    );
    moonMesh.position.set(-950, 820, -1100);
    const moonHaloSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: moonGlowTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      })
    );
    moonHaloSprite.scale.set(240, 240, 1);
    moonMesh.add(moonHaloSprite);
    scene.add(moonMesh);

    const starCount = 1800;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const theta = (((Math.sin(i * 12.9898) * 43758.5453) % 1) + 1) % 1;
      const phi = (((Math.sin(i * 78.233) * 24634.6345) % 1) + 1) % 1;
      const az = theta * Math.PI * 2;
      const el = 0.05 + phi * (Math.PI * 0.45);
      const r = 2150;
      starPos[i * 3] = r * Math.cos(el) * Math.cos(az);
      starPos[i * 3 + 1] = r * Math.sin(el);
      starPos[i * 3 + 2] = r * Math.cos(el) * Math.sin(az);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xf8fafc,
      size: 6.5,
      fog: false,
    });
    const starPoints = new THREE.Points(starGeo, starMat);
    scene.add(starPoints);

    const moteCount = 900;
    const motePos = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePos[i * 3] = (Math.random() - 0.5) * 1400;
      motePos[i * 3 + 1] = 4 + Math.random() * 90;
      motePos[i * 3 + 2] = (Math.random() - 0.5) * 1100;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    const moteMat = new THREE.PointsMaterial({
      color: 0xc084fc,
      size: 2.8,
      transparent: true,
      opacity: 0.78,
    });
    const motePoints = new THREE.Points(moteGeo, moteMat);
    scene.add(motePoints);

    // Volumetric Daytime Clouds drifting high over 900x600m stadium
    const cloudCount = 36;
    const cloudGeo = new THREE.SphereGeometry(1, 14, 10);
    const cloudMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.96,
      metalness: 0,
      transparent: true,
      opacity: 0.82,
      fog: false,
    });
    const cloudInst = new THREE.InstancedMesh(cloudGeo, cloudMat, cloudCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < cloudCount; i++) {
      const ang = (i / cloudCount) * Math.PI * 2;
      const dist = 760 + (i % 4) * 190;
      dummy.position.set(
        Math.cos(ang) * dist,
        290 + (i % 5) * 32,
        Math.sin(ang) * dist
      );
      dummy.scale.set(95 + (i % 3) * 38, 20 + (i % 3) * 6, 55 + (i % 2) * 20);
      dummy.updateMatrix();
      cloudInst.setMatrixAt(i, dummy.matrix);
    }
    cloudInst.computeBoundingSphere();
    scene.add(cloudInst);

    // -----------------------------------------------------------------------
    // FULL SEAMLESS GROUND PLANE (4000m x 4000m) + 900x600m ADHERED MARKINGS (100x)
    // -----------------------------------------------------------------------
    const groundGeo = new THREE.PlaneGeometry(4000, 4000);
    const groundMat = new THREE.MeshStandardMaterial({
      roughness: 0.86,
      metalness: 0.04,
    });
    const groundMesh = new THREE.Mesh(groundGeo, groundMat);
    groundMesh.rotation.x = -Math.PI / 2;
    groundMesh.position.y = 0;
    groundMesh.receiveShadow = true;
    scene.add(groundMesh);

    const markingsGeo = new THREE.PlaneGeometry(900, 600);
    const markingsMat = new THREE.MeshStandardMaterial({
      transparent: true,
      roughness: 0.75,
      metalness: 0.02,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const markingsMesh = new THREE.Mesh(markingsGeo, markingsMat);
    markingsMesh.rotation.x = -Math.PI / 2;
    markingsMesh.position.y = 0.015;
    markingsMesh.receiveShadow = true;
    scene.add(markingsMesh);

    // 3D Metric Grid overlay helper across 900x900m (10m squares)
    const metricGrid = new THREE.GridHelper(900, 90, 0x22d3ee, 0x0e7490);
    metricGrid.position.y = 0.04;
    metricGrid.visible = false;
    scene.add(metricGrid);

    // -----------------------------------------------------------------------
    // 4 COMPLETE 3D COLISEUM ARCHITECTURES (100x Area: 900x600m Arena)
    // -----------------------------------------------------------------------
    const coliseumMaterials: ColiseumMaterials = {
      concreteMat: new THREE.MeshStandardMaterial({
        color: 0x334155,
        roughness: 0.85,
        metalness: 0.08,
      }),
      darkConcreteMat: new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        roughness: 0.9,
        metalness: 0.1,
      }),
      seatMat: new THREE.MeshStandardMaterial({
        color: 0x0284c7,
        roughness: 0.55,
        metalness: 0.15,
      }),
      metalMat: new THREE.MeshStandardMaterial({
        color: 0x94a3b8,
        roughness: 0.35,
        metalness: 0.82,
      }),
      floodBulbMat: new THREE.MeshStandardMaterial({
        color: 0xfef9c3,
        emissive: new THREE.Color(0xfef08a),
        emissiveIntensity: 0.2,
        roughness: 0.2,
      }),
      travertineMat: new THREE.MeshStandardMaterial({
        color: 0xd6c3a5,
        roughness: 0.82,
        metalness: 0.05,
      }),
      terracottaMat: new THREE.MeshStandardMaterial({
        color: 0xb49674,
        roughness: 0.85,
        metalness: 0.04,
      }),
      titaniumMat: new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        roughness: 0.34,
        metalness: 0.78,
      }),
      neonCyanMat: new THREE.MeshStandardMaterial({
        color: 0x22d3ee,
        emissive: new THREE.Color(0x06b6d4),
        emissiveIntensity: 1.4,
        roughness: 0.2,
      }),
    };

    const coliseumMap: Record<ColiseumPresetId, BuiltColiseum> = {
      'estadio-moderno': buildModernStadium(coliseumMaterials),
      'coliseo-romano': buildRomanColiseum(coliseumMaterials),
      'coliseo-futurista': buildFuturisticColiseum(coliseumMaterials),
      'anfiteatro-abierto': buildOpenAmphitheater(coliseumMaterials),
    };

    (Object.keys(coliseumMap) as ColiseumPresetId[]).forEach((key) => {
      coliseumMap[key].group.scale.set(10, 5.5, 10);
      coliseumMap[key].spotLights.forEach((s) => {
        s.distance = 1750;
      });
      coliseumMap[key].group.visible = false;
      scene.add(coliseumMap[key].group);
    });

    // Colossal 3D Goals positioned at +-412m in 900x600m stadium
    const goalPostMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.3,
      metalness: 0.35,
    });
    const goalNetMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      transparent: true,
      opacity: 0.25,
      side: THREE.DoubleSide,
      wireframe: true,
    });

    const goalsGroup = new THREE.Group();
    const westGoal = buildGoalFrame(goalPostMat, goalNetMat);
    westGoal.position.set(-412, 0, 0);
    westGoal.rotation.y = Math.PI / 2;
    westGoal.scale.set(4.5, 4.5, 4.5);
    goalsGroup.add(westGoal);

    const eastGoal = buildGoalFrame(goalPostMat, goalNetMat);
    eastGoal.position.set(412, 0, 0);
    eastGoal.rotation.y = -Math.PI / 2;
    eastGoal.scale.set(4.5, 4.5, 4.5);
    goalsGroup.add(eastGoal);
    scene.add(goalsGroup);

    // Indoor Roof Truss for Cámara Oscura (spans 1220 x 920 m hall at y=120m)
    const roofGroup = new THREE.Group();
    const beamMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.45,
      metalness: 0.75,
    });
    const stripMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: new THREE.Color(0x06b6d4),
      emissiveIntensity: 1.4,
    });
    for (let x = -450; x <= 450; x += 150) {
      const arch = new THREE.Mesh(
        new THREE.BoxGeometry(5.5, 5.5, 800),
        beamMat
      );
      arch.position.set(x, 120.0, 0);
      roofGroup.add(arch);

      const led = new THREE.Mesh(
        new THREE.BoxGeometry(2.0, 1.2, 740),
        stripMat
      );
      led.position.set(x, 116.5, 0);
      roofGroup.add(led);
    }
    const ceilingShell = new THREE.Mesh(
      new THREE.PlaneGeometry(1220, 920),
      new THREE.MeshStandardMaterial({
        color: 0x050b18,
        roughness: 0.9,
        side: THREE.DoubleSide,
      })
    );
    ceilingShell.rotation.x = Math.PI / 2;
    ceilingShell.position.y = 124.0;
    roofGroup.add(ceilingShell);
    scene.add(roofGroup);

    // Interactive User-Placed 3D Objects Group, Live 3D Ghost Preview & Laser Ruler
    const userObjectsGroup = new THREE.Group();
    scene.add(userObjectsGroup);

    // Permanent Institutional Banking Landmarks (NO construibles por nodos ni jugadores)
    const bankDistrictGroup = new THREE.Group();
    for (const lm of STADIUM_BANK_LANDMARKS) {
      const bSpec = getInstitutionalBankSpec(lm.kind);
      const bMesh = buildInstitutionalBankMesh(lm.kind);
      bMesh.position.set(lm.x, 0, lm.z);
      bMesh.rotation.y = (lm.rotDeg * Math.PI) / 180;
      const tagTex = createWorldTagTexture(
        bSpec.label,
        `${bSpec.tierLabel} · No construible`,
        bSpec.accentCss
      );
      const spr = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: tagTex,
          transparent: true,
          depthWrite: false,
        })
      );
      spr.position.set(
        0,
        bSpec.tier === 'banco' ? 11.4 : bSpec.tier === 'estructura-banco' ? 8.6 : 6.4,
        0
      );
      spr.scale.set(4.8, 1.2, 1);
      bMesh.add(spr);
      bankDistrictGroup.add(bMesh);
    }
    scene.add(bankDistrictGroup);

    const previewGroup = new THREE.Group();
    previewGroup.visible = false;
    scene.add(previewGroup);

    const placementMarker = buildPlacementMarker();
    placementMarker.visible = false;
    scene.add(placementMarker);

    const rulerGroup = new THREE.Group();
    scene.add(rulerGroup);

    // Autonomous 3D Character Nodes Group, Interaction Links & Luminous Dones
    const characterNodesGroup = new THREE.Group();
    scene.add(characterNodesGroup);

    const interactionLinksGroup = new THREE.Group();
    scene.add(interactionLinksGroup);

    const donesGroup = new THREE.Group();
    scene.add(donesGroup);

    const donMeshMap = new Map<
      string,
      { parts: DonMeshParts; blueprintId: string }
    >();

    const characterRigMap = new Map<
      string,
      {
        parts: CharacterMeshParts;
        labelKey: string;
        nameTex: THREE.CanvasTexture | null;
        accentHex: number;
      }
    >();

    // -----------------------------------------------------------------------
    // LIGHTING RIG (Dynamic player-centered shadow frustum across 900x600m)
    // -----------------------------------------------------------------------
    const hemiLight = new THREE.HemisphereLight(0xbae6fd, 0x1e293b, 0.85);
    scene.add(hemiLight);

    const dirLightOffset = new THREE.Vector3(65, 95, 45);
    const dirLight = new THREE.DirectionalLight(0xfffbeb, 1.8);
    dirLight.position.copy(dirLightOffset);
    dirLight.castShadow = !isSoftwareGl;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    dirLight.shadow.camera.near = 2;
    dirLight.shadow.camera.far = 320;
    const d = 85;
    dirLight.shadow.camera.left = -d;
    dirLight.shadow.camera.right = d;
    dirLight.shadow.camera.top = d;
    dirLight.shadow.camera.bottom = -d;
    dirLight.shadow.bias = -0.0005;
    dirLight.shadow.normalBias = 0.02;
    scene.add(dirLight);
    scene.add(dirLight.target);

    let currentSkyTex: THREE.CanvasTexture | null = null;
    let currentGroundTex: THREE.CanvasTexture | null = null;
    let currentMarkingsTex: THREE.CanvasTexture | null = null;
    let currentSpotIntensity = 0;

    const syncColiseumLights = () => {
      (Object.keys(coliseumMap) as ColiseumPresetId[]).forEach((key) => {
        const isVis = coliseumMap[key].group.visible;
        coliseumMap[key].spotLights.forEach((s) => {
          s.intensity = isVis ? currentSpotIntensity : 0;
        });
      });
    };

    const applyColiseum = (coliseumId: ColiseumPresetId) => {
      (Object.keys(coliseumMap) as ColiseumPresetId[]).forEach((key) => {
        coliseumMap[key].group.visible = key === coliseumId;
      });
      syncColiseumLights();
    };

    const applySky = (skyId: SkyPresetId) => {
      if (currentSkyTex) currentSkyTex.dispose();
      currentSkyTex = createSkyDomeTexture(skyId, maxAnisotropy);
      skyMat.map = currentSkyTex;
      skyMat.needsUpdate = true;

      sunMesh.visible = skyId === 'dia-despejado' || skyId === 'atardecer';
      cloudInst.visible = skyId === 'dia-despejado';
      moonMesh.visible = skyId === 'noche-estrellada';
      starPoints.visible =
        skyId === 'noche-estrellada' || skyId === 'onirico-sueno';
      motePoints.visible = skyId === 'onirico-sueno';
      roofGroup.visible = skyId === 'camara-oscura';

      if (skyId === 'dia-despejado') {
        scene.fog = new THREE.FogExp2(0x93c5fd, 0.00038);
        hemiLight.color.setHex(0xe0f2fe);
        hemiLight.groundColor.setHex(0x166534);
        hemiLight.intensity = 1.0;
        dirLight.color.setHex(0xfffbeb);
        dirLight.intensity = 2.0;
        dirLightOffset.set(70, 105, 48);
        sunMesh.position.set(820, 880, -1080);
        coliseumMaterials.floodBulbMat.emissiveIntensity = 0.1;
        currentSpotIntensity = 0;
      } else if (skyId === 'atardecer') {
        scene.fog = new THREE.FogExp2(0x9a3412, 0.00048);
        hemiLight.color.setHex(0xfdba74);
        hemiLight.groundColor.setHex(0x431407);
        hemiLight.intensity = 0.78;
        dirLight.color.setHex(0xfb923c);
        dirLight.intensity = 1.85;
        dirLightOffset.set(-90, 42, -55);
        sunMesh.position.set(-1250, 210, -760);
        coliseumMaterials.floodBulbMat.emissiveIntensity = 1.2;
        currentSpotIntensity = 36;
      } else if (skyId === 'noche-estrellada') {
        scene.fog = new THREE.FogExp2(0x090f24, 0.00052);
        hemiLight.color.setHex(0x334155);
        hemiLight.groundColor.setHex(0x020617);
        hemiLight.intensity = 0.48;
        dirLight.color.setHex(0x93c5fd);
        dirLight.intensity = 0.58;
        dirLightOffset.set(-60, 88, -70);
        coliseumMaterials.floodBulbMat.emissiveIntensity = 2.8;
        currentSpotIntensity = 120;
      } else if (skyId === 'onirico-sueno') {
        scene.fog = new THREE.FogExp2(0x2e1065, 0.00048);
        hemiLight.color.setHex(0x5eead4);
        hemiLight.groundColor.setHex(0x3b0764);
        hemiLight.intensity = 0.72;
        dirLight.color.setHex(0xd8b4fe);
        dirLight.intensity = 0.95;
        dirLightOffset.set(55, 78, -58);
        coliseumMaterials.floodBulbMat.emissiveIntensity = 2.0;
        currentSpotIntensity = 75;
      } else {
        scene.fog = new THREE.FogExp2(0x040814, 0.00056);
        hemiLight.color.setHex(0x38bdf8);
        hemiLight.groundColor.setHex(0x091326);
        hemiLight.intensity = 0.65;
        dirLight.color.setHex(0xe0f2fe);
        dirLight.intensity = 1.1;
        dirLightOffset.set(0, 95, 0);
        coliseumMaterials.floodBulbMat.emissiveIntensity = 2.2;
        currentSpotIntensity = 85;
      }

      syncColiseumLights();
    };

    const applyFloor = (floorId: FloorPresetId) => {
      if (currentGroundTex) currentGroundTex.dispose();
      if (currentMarkingsTex) currentMarkingsTex.dispose();

      currentGroundTex = createSeamlessGroundTexture(floorId, maxAnisotropy);
      groundMat.map = currentGroundTex;
      groundMat.roughness =
        floorId === 'hormigon-pulido'
          ? 0.48
          : floorId === 'cuadricula-tecnica'
            ? 0.55
            : 0.88;
      groundMat.metalness = floorId === 'cuadricula-tecnica' ? 0.18 : 0.03;
      groundMat.needsUpdate = true;

      currentMarkingsTex = createFieldMarkingsTexture(floorId, maxAnisotropy);
      markingsMat.map = currentMarkingsTex;
      markingsMat.needsUpdate = true;

      goalsGroup.visible = floorId === 'cesped-estadio';
    };

    const syncPlacedObjects = (
      items: PlacedObjectItem[],
      selectedId: string | null
    ) => {
      while (userObjectsGroup.children.length > 0) {
        const child = userObjectsGroup.children[0];
        userObjectsGroup.remove(child);
        disposeObjectTree(child);
      }

      for (const item of items) {
        const obj = buildPlaceableObject(item.kind, {
          roofPillars: item.roofPillars,
        });
        obj.position.set(item.x, item.y, item.z);
        obj.rotation.y = (item.rotDeg * Math.PI) / 180;
        obj.userData.itemId = item.id;

        if (item.id === selectedId) {
          const highlightRing = new THREE.Mesh(
            new THREE.RingGeometry(1.5, 1.75, 28),
            new THREE.MeshBasicMaterial({
              color: 0xf59e0b,
              side: THREE.DoubleSide,
            })
          );
          highlightRing.rotation.x = -Math.PI / 2;
          highlightRing.position.y = -item.y + 0.05;
          obj.add(highlightRing);
        }

        userObjectsGroup.add(obj);
      }
    };

    const updateRuler = (
      a: { x: number; z: number } | null,
      b: { x: number; z: number } | null
    ) => {
      while (rulerGroup.children.length > 0) {
        const child = rulerGroup.children[0];
        rulerGroup.remove(child);
        disposeObjectTree(child);
      }
      const addPin = (px: number, pz: number, colorHex: number) => {
        const pin = new THREE.Mesh(
          new THREE.CylinderGeometry(0.18, 0.18, 1.4, 12),
          new THREE.MeshStandardMaterial({
            color: colorHex,
            emissive: new THREE.Color(colorHex),
            emissiveIntensity: 0.8,
          })
        );
        pin.position.set(px, 0.7, pz);
        rulerGroup.add(pin);
      };
      if (a) addPin(a.x, a.z, 0x22d3ee);
      if (b) addPin(b.x, b.z, 0xf59e0b);
      if (a && b) {
        const pts = [
          new THREE.Vector3(a.x, 0.75, a.z),
          new THREE.Vector3(b.x, 0.75, b.z),
        ];
        const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
        const lineMat = new THREE.LineBasicMaterial({ color: 0x38bdf8 });
        const line = new THREE.Line(lineGeo, lineMat);
        rulerGroup.add(line);
      }
    };

    let lastPreviewKey = '';
    const updatePreview = (opts: {
      visible: boolean;
      kind: ToolObjectKind;
      x: number;
      y: number;
      z: number;
      rotDeg: number;
      roofPillars: boolean;
      isSnapped: boolean;
    }) => {
      if (!opts.visible) {
        previewGroup.visible = false;
        placementMarker.visible = false;
        return;
      }

      const key = `${opts.kind}-${opts.roofPillars ? 1 : 0}-${opts.isSnapped ? 1 : 0}`;
      if (key !== lastPreviewKey) {
        lastPreviewKey = key;
        while (previewGroup.children.length > 0) {
          const child = previewGroup.children[0];
          previewGroup.remove(child);
          disposeObjectTree(child);
        }
        const ghost = buildPlaceableObject(opts.kind, {
          roofPillars: opts.roofPillars,
          isPreview: true,
          isSnapped: opts.isSnapped,
        });
        previewGroup.add(ghost);
      }

      previewGroup.position.set(opts.x, opts.y, opts.z);
      previewGroup.rotation.y = (opts.rotDeg * Math.PI) / 180;
      previewGroup.visible = true;

      placementMarker.position.set(opts.x, 0, opts.z);
      placementMarker.rotation.y = (opts.rotDeg * Math.PI) / 180;
      placementMarker.visible = true;
    };

    const raycastGround = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      _ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      _raycaster.setFromCamera(_ndc, camera);
      const hit = _raycaster.ray.intersectPlane(_groundPlane, _hitVec);
      if (!hit) return null;
      if (Math.abs(hit.x) > ARENA_MAX_X + 5 || Math.abs(hit.z) > ARENA_MAX_Z + 5)
        return null;
      return { x: hit.x, z: hit.z };
    };

    const capturePng = () => {
      renderer.render(scene, camera);
      try {
        return renderer.domElement.toDataURL('image/png');
      } catch {
        return null;
      }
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
      applyFloor,
      applyColiseum,
      setGridVisible: (v: boolean) => {
        metricGrid.visible = v;
      },
      syncPlacedObjects,
      updatePreview,
      raycastGround,
      updateRuler,
      capturePng,
      resize: handleResize,
    };

    // Initial scene state
    applyColiseum(configRef.current.coliseum);
    applySky(configRef.current.sky);
    applyFloor(configRef.current.floor);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const resizeObserver = new ResizeObserver(() => handleResize());
    resizeObserver.observe(container);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError('Contexto WebGL pausado. Restaurando vista 3D...');
    };
    const onContextRestored = () => {
      setWebglError(null);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener(
      'webglcontextrestored',
      onContextRestored
    );

    let frameId = 0;
    let lastTime = performance.now();
    let lastHudSync = 0;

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

    let lastNodeUiSync = 0;

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.08);
      lastTime = now;

      const fp = fpStateRef.current;
      const cfg = configRef.current;
      const simDt = isSimRunningRef.current ? dt * simSpeedRef.current : 0;

      // High-responsiveness camera damping so 360° look turns quickly and smoothly
      fp.yaw = THREE.MathUtils.damp(fp.yaw, fp.targetYaw, 26, dt);
      fp.pitch = THREE.MathUtils.damp(fp.pitch, fp.targetPitch, 26, dt);
      camera.rotation.y = fp.yaw;
      camera.rotation.x = fp.pitch;

      // Enhanced smooth zoom (0.45x wide angle to 12.0x telephoto)
      fp.smoothZoom = THREE.MathUtils.damp(fp.smoothZoom, cfg.zoom, 16, dt);
      const targetFov = THREE.MathUtils.clamp(
        BASE_FOV / fp.smoothZoom,
        6.5,
        105
      );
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

      const turboMul =
        fp.keys.has('ShiftLeft') || fp.keys.has('ShiftRight') ? 2.4 : 1.0;

      if (fp.keys.has('KeyE') || fp.keys.has('Space')) {
        fp.eyeHeight = THREE.MathUtils.clamp(
          fp.eyeHeight + 18 * turboMul * dt,
          1.75,
          140
        );
      }
      if (fp.keys.has('KeyQ') || fp.keys.has('KeyC')) {
        fp.eyeHeight = THREE.MathUtils.clamp(
          fp.eyeHeight - 18 * turboMul * dt,
          1.75,
          140
        );
      }

      if (moveFwd !== 0 || moveStrafe !== 0) {
        fp.flyTarget = null;
        const rawLen = Math.hypot(moveFwd, moveStrafe);
        if (rawLen > 0.03) {
          _forward.set(-Math.sin(fp.yaw), 0, -Math.cos(fp.yaw)).normalize();
          _right.crossVectors(_forward, _up).normalize();
          const mag = Math.min(1, rawLen);
          const nx = moveStrafe / rawLen;
          const nz = moveFwd / rawLen;
          const step = fp.walkSpeed * turboMul * mag * dt;
          fp.posX += (_forward.x * nz + _right.x * nx) * step;
          fp.posZ += (_forward.z * nz + _right.z * nx) * step;

          // Wall vs Door 1st-Person Collision (Walls block, Doors open center passes)
          if (fp.eyeHeight < 4.5 && itemsRef.current.length > 0) {
            const collided = resolveWallDoorCollision(
              fp.posX,
              fp.posZ,
              itemsRef.current,
              0.42
            );
            fp.posX = collided.x;
            fp.posZ = collided.z;
          }

          // 100x expanded walking bounds adapted to active Coliseum geometry
          if (cfg.coliseum === 'estadio-moderno') {
            fp.posX = THREE.MathUtils.clamp(
              fp.posX,
              -ARENA_MAX_X,
              ARENA_MAX_X
            );
            fp.posZ = THREE.MathUtils.clamp(
              fp.posZ,
              -ARENA_MAX_Z,
              ARENA_MAX_Z
            );
          } else if (cfg.coliseum === 'coliseo-romano') {
            const rx = 470.0;
            const rz = 330.0;
            const norm = Math.hypot(fp.posX / rx, fp.posZ / rz);
            if (norm > 1) {
              fp.posX /= norm;
              fp.posZ /= norm;
            }
          } else {
            const maxR = cfg.coliseum === 'coliseo-futurista' ? 440.0 : 430.0;
            const r = Math.hypot(fp.posX, fp.posZ);
            if (r > maxR) {
              fp.posX = (fp.posX / r) * maxR;
              fp.posZ = (fp.posZ / r) * maxR;
            }
          }
        }
      } else if (followNodeIdRef.current) {
        fp.flyTarget = null;
        const activeFollow = nodesRef.current[stadiumIdRef.current].find(
          (n) => n.id === followNodeIdRef.current
        );
        if (activeFollow) {
          const followDist = Math.max(7.0, fp.eyeHeight * 0.9);
          const desiredX = THREE.MathUtils.clamp(
            activeFollow.x + Math.sin(fp.yaw) * followDist,
            -ARENA_MAX_X,
            ARENA_MAX_X
          );
          const desiredZ = THREE.MathUtils.clamp(
            activeFollow.z + Math.cos(fp.yaw) * followDist,
            -ARENA_MAX_Z,
            ARENA_MAX_Z
          );
          fp.posX = THREE.MathUtils.damp(fp.posX, desiredX, 7, dt);
          fp.posZ = THREE.MathUtils.damp(fp.posZ, desiredZ, 7, dt);
        }
      } else if (fp.flyTarget) {
        const prevX = fp.posX;
        const prevZ = fp.posZ;
        fp.posX = THREE.MathUtils.damp(fp.posX, fp.flyTarget.x, 5.5, dt);
        fp.posZ = THREE.MathUtils.damp(fp.posZ, fp.flyTarget.z, 5.5, dt);
        if (fp.eyeHeight < 4.5 && itemsRef.current.length > 0) {
          const collided = resolveWallDoorCollision(
            fp.posX,
            fp.posZ,
            itemsRef.current,
            0.42
          );
          if (
            Math.hypot(collided.x - fp.posX, collided.z - fp.posZ) > 0.08
          ) {
            fp.posX = prevX;
            fp.posZ = prevZ;
            fp.flyTarget = null;
          }
        }
        if (
          fp.flyTarget &&
          Math.hypot(fp.posX - fp.flyTarget.x, fp.posZ - fp.flyTarget.z) < 0.7
        ) {
          fp.flyTarget = null;
        }
      }

      const smoothY = THREE.MathUtils.damp(
        camera.position.y,
        fp.eyeHeight,
        10,
        dt
      );
      camera.position.set(fp.posX, smoothY, fp.posZ);

      // -------------------------------------------------------------------
      // LUMINOUS DONES ON THE MAP (CRYSTALS, LIGHT BEAMS, REMOVAL ON PICKUP)
      // -------------------------------------------------------------------
      const activeStId = stadiumIdRef.current;
      const simDones = donesRef.current[activeStId];
      const activeDonIdSet = new Set(simDones.map((dn) => dn.id));

      donMeshMap.forEach((entry, donId) => {
        if (!activeDonIdSet.has(donId)) {
          donesGroup.remove(entry.parts.root);
          disposeObjectTree(entry.parts.root);
          entry.parts.labelTex.dispose();
          donMeshMap.delete(donId);
        }
      });

      for (let i = 0; i < simDones.length; i++) {
        const dn = simDones[i];
        let entry = donMeshMap.get(dn.id);
        if (!entry) {
          const bp = getDonBlueprint(dn.blueprintId);
          const parts = buildDonLuminousMesh(bp);
          parts.root.position.set(dn.x, 0, dn.z);
          donesGroup.add(parts.root);
          entry = { parts, blueprintId: dn.blueprintId };
          donMeshMap.set(dn.id, entry);
        }
        entry.parts.crystal.position.y =
          1.25 + Math.sin(now * 0.0028 + i * 0.9) * 0.22;
        entry.parts.crystal.rotation.y = now * 0.0014 + i;
        entry.parts.haloRing.rotation.z = now * 0.0018;
        entry.parts.haloRing.rotation.y = now * 0.0009;
      }

      // -------------------------------------------------------------------
      // AUTONOMOUS CHARACTER NODES AI, PROFESSIONS, TECH BONUSES & DON COLLECTION
      // -------------------------------------------------------------------
      const simNodes = nodesRef.current[activeStId];
      const activeIdSet = new Set(simNodes.map((n) => n.id));
      const techBonuses = computeTechBonuses(
        unlockedTechRef.current[activeStId],
        weaponLevelRef.current[activeStId]
      );

      characterRigMap.forEach((entry, id) => {
        const nodeMatch = simNodes.find((n) => n.id === id);
        if (
          !activeIdSet.has(id) ||
          (nodeMatch && nodeMatch.personality.accentHex !== entry.accentHex)
        ) {
          characterNodesGroup.remove(entry.parts.root);
          disposeObjectTree(entry.parts.root);
          if (entry.nameTex) entry.nameTex.dispose();
          characterRigMap.delete(id);
        }
      });

      while (interactionLinksGroup.children.length > 0) {
        const c = interactionLinksGroup.children[0];
        interactionLinksGroup.remove(c);
        disposeObjectTree(c);
      }

      let nodeSnapshotDirty = false;
      let resourcesDirty = false;
      const dialogPairsDone = new Set<string>();

      for (let i = 0; i < simNodes.length; i++) {
        const node = simNodes[i];
        let entry = characterRigMap.get(node.id);
        if (!entry) {
          const parts = buildCharacterMesh(
            node.gender,
            node.personality.accentHex
          );
          characterNodesGroup.add(parts.root);
          entry = {
            parts,
            labelKey: '',
            nameTex: null,
            accentHex: node.personality.accentHex,
          };
          characterRigMap.set(node.id, entry);
        }

        let isMoving = false;

        if (simDt > 0) {
          node.actionTimer -= simDt * techBonuses.buildSpeedMul;

          const dx = node.targetX - node.x;
          const dz = node.targetZ - node.z;
          const distToTarget = Math.hypot(dx, dz);

          if (node.action === 'conversando' && node.partnerId) {
            const partner = simNodes.find((p) => p.id === node.partnerId);
            if (!partner) {
              node.action = 'caminando';
              node.partnerId = null;
              node.actionTimer = 0;
            } else {
              const distBetween = Math.hypot(
                partner.x - node.x,
                partner.z - node.z
              );
              if (distBetween > 2.6) {
                isMoving = true;
                const meetX = (node.x + partner.x) * 0.5;
                const meetZ = (node.z + partner.z) * 0.5;
                const mdx = meetX - node.x;
                const mdz = meetZ - node.z;
                const mLen = Math.hypot(mdx, mdz) || 1;
                const speed = 3.8 * node.personality.walkSpeedMul;
                node.x += (mdx / mLen) * speed * simDt;
                node.z += (mdz / mLen) * speed * simDt;
                node.yaw = Math.atan2(mdx, mdz);
                node.thought = `Acercándose a ${partner.name}...`;
              } else {
                node.yaw = Math.atan2(partner.x - node.x, partner.z - node.z);
                const pairKey = [node.id, partner.id].sort().join('::');
                if (!dialogPairsDone.has(pairKey)) {
                  dialogPairsDone.add(pairKey);
                  const isAlly = node.alliedIds.includes(partner.id);
                  const isEnemy = node.enemyIds.includes(partner.id);
                  const pts = [
                    new THREE.Vector3(node.x, 0.08, node.z),
                    new THREE.Vector3(partner.x, 0.08, partner.z),
                  ];
                  const beam = new THREE.Line(
                    new THREE.BufferGeometry().setFromPoints(pts),
                    new THREE.LineBasicMaterial({
                      color: isAlly ? 0x34d399 : isEnemy ? 0xf43f5e : 0xfbbf24,
                    })
                  );
                  interactionLinksGroup.add(beam);
                }

                // Free dialogue: unlock learning + classify Aliado vs Potencial Enemigo
                if (
                  node.thought.startsWith('Acercándose') ||
                  node.thought.startsWith('Saludando') ||
                  node.thought.startsWith('Explorando') ||
                  node.thought.startsWith('Buscando') ||
                  node.thought.startsWith('Recolectando') ||
                  node.thought.startsWith('Yendo a dialogar')
                ) {
                  const firstDiscovery = !node.unlockedFromIds.includes(
                    partner.id
                  );
                  const skillFromPartner =
                    partner.practicalSkills[
                      node.interactionsCount % partner.practicalSkills.length
                    ];
                  const tasteFromPartner =
                    partner.tastes[
                      node.interactionsCount % partner.tastes.length
                    ];
                  const outcome = evaluateFreeDialogue(
                    { ...node, personalityKey: node.personality.key },
                    { ...partner, personalityKey: partner.personality.key },
                    techBonuses.diplomacyAffinityBonus
                  );

                  if (firstDiscovery) {
                    node.unlockedFromIds.push(partner.id);
                    if (!partner.unlockedFromIds.includes(node.id)) {
                      partner.unlockedFromIds.push(node.id);
                    }
                    resourcesRef.current[activeStId] = {
                      ...resourcesRef.current[activeStId],
                      knowledge: resourcesRef.current[activeStId].knowledge + 1,
                    };
                    resourcesDirty = true;

                    if (outcome.verdict === 'aliado') {
                      if (!node.alliedIds.includes(partner.id)) {
                        node.alliedIds.push(partner.id);
                      }
                      if (!partner.alliedIds.includes(node.id)) {
                        partner.alliedIds.push(node.id);
                      }
                    } else {
                      if (!node.enemyIds.includes(partner.id)) {
                        node.enemyIds.push(partner.id);
                      }
                      if (!partner.enemyIds.includes(node.id)) {
                        partner.enemyIds.push(node.id);
                      }
                    }
                    const noteA = `${outcome.verdict === 'aliado' ? 'Aliado' : 'Potencial Enemigo'} · ${partner.name} (#${partner.cardNumber}): ${outcome.reason}`;
                    const noteB = `${outcome.verdict === 'aliado' ? 'Aliado' : 'Potencial Enemigo'} · ${node.name} (#${node.cardNumber}): ${outcome.reason}`;
                    node.diplomacyNotes = [noteA, ...node.diplomacyNotes].slice(0, 4);
                    partner.diplomacyNotes = [noteB, ...partner.diplomacyNotes].slice(0, 4);
                  }
                  const learningSkill = `Práctica (${partner.name}): ${skillFromPartner}`;
                  const learningTaste = `Gusto (${partner.name}): ${tasteFromPartner}`;
                  if (!node.learnedKnowledge.includes(learningSkill)) {
                    node.learnedKnowledge.push(learningSkill);
                  }
                  if (!node.learnedKnowledge.includes(learningTaste)) {
                    node.learnedKnowledge.push(learningTaste);
                  }
                  node.personality.walkSpeedMul = Number(
                    Math.min(1.6, node.personality.walkSpeedMul + 0.03).toFixed(2)
                  );

                  node.thought =
                    outcome.verdict === 'aliado'
                      ? `🤝 Aliado: ${partner.name} (#${partner.cardNumber})`
                      : `⚠ Enemigo pot.: ${partner.name} (#${partner.cardNumber})`;
                  node.interactionsCount += 1;
                  nodeSnapshotDirty = true;

                  if (node.id < partner.id) {
                    onNodeInteractCallbackRef.current(
                      activeStId,
                      node.name,
                      partner.name,
                      `${outcome.lineA} → ${outcome.verdict === 'aliado' ? 'ALIADO' : 'POTENCIAL ENEMIGO'} (${outcome.reason})${firstDiscovery ? ' [+1 Conocimiento]' : ''}`
                    );
                  }
                }
              }
            }
          } else if (distToTarget > 0.75) {
            isMoving = true;
            const speed =
              (node.action === 'explorando' || node.action === 'recolectando'
                ? 4.6
                : 3.6) * node.personality.walkSpeedMul;
            const moveStep = Math.min(distToTarget, speed * simDt);
            node.x += (dx / distToTarget) * moveStep;
            node.z += (dz / distToTarget) * moveStep;
            node.yaw = Math.atan2(dx, dz);
          }

          // Enforce wall vs door collision on autonomous characters
          if (itemsRef.current.length > 0) {
            const resolved = resolveWallDoorCollision(
              node.x,
              node.z,
              itemsRef.current,
              0.4
            );
            node.x = resolved.x;
            node.z = resolved.z;
          }
          node.x = THREE.MathUtils.clamp(
            node.x,
            -ARENA_MAX_X + 4,
            ARENA_MAX_X - 4
          );
          node.z = THREE.MathUtils.clamp(
            node.z,
            -ARENA_MAX_Z + 4,
            ARENA_MAX_Z - 4
          );

          // Luminous Don collision pickup
          const currentDones = donesRef.current[activeStId];
          const pickupRange = 2.35 * techBonuses.discoveryRadiusMul;
          const pickedDon = currentDones.find(
            (dn) => Math.hypot(dn.x - node.x, dn.z - node.z) < pickupRange
          );
          if (pickedDon) {
            const bp = getDonBlueprint(pickedDon.blueprintId);
            onDonCollectedCallbackRef.current(activeStId, pickedDon, node.name);
            node.donesCollectedCount += 1;
            node.thought = `✦ Recolectó Don: ${bp.name}`;
            if (node.targetDonId === pickedDon.id) {
              node.targetDonId = null;
              node.action = 'caminando';
              node.actionTimer = 1.0;
            }
            nodeSnapshotDirty = true;
          }

          // Execute autonomous construction (non-collectors & non-warriors)
          if (
            node.action === 'construyendo' &&
            !isMoving &&
            node.pendingBuildKind &&
            node.actionTimer <= 0.4
          ) {
            const activeInv = inventoryRef.current[activeStId];
            let chosenKind: ToolObjectKind = node.pendingBuildKind;
            let usedDonName: string | undefined;

            if (activeInv.length > 0 && Math.random() < 0.65) {
              const invPick = activeInv[0];
              const bp = getDonBlueprint(invPick.blueprintId);
              chosenKind = bp.buildKind;
              usedDonName = bp.name;
              const nextInv = activeInv
                .map((it) =>
                  it.blueprintId === bp.id
                    ? { ...it, count: it.count - 1 }
                    : it
                )
                .filter((it) => it.count > 0);
              inventoryRef.current = {
                ...inventoryRef.current,
                [activeStId]: nextInv,
              };
              setInventoryByStadium((prev) => ({
                ...prev,
                [activeStId]: nextInv,
              }));
            }

            node.pendingBuildKind = null;
            node.builtCount += 1;
            const aheadX = node.x + Math.sin(node.yaw) * 3.4;
            const aheadZ = node.z + Math.cos(node.yaw) * 3.4;
            onNodeBuildCallbackRef.current(
              activeStId,
              node.id,
              node.name,
              getProfessionSpec(node.profession).shortLabel,
              chosenKind,
              aheadX,
              aheadZ,
              usedDonName
            );
            node.thought = usedDonName
              ? `Construyó con ${usedDonName}`
              : `Construyó ${chosenKind} (#${node.builtCount})`;
            node.action = 'caminando';
            node.actionTimer = 1.4;
            nodeSnapshotDirty = true;
          } else if (node.actionTimer <= 0) {
            // Next autonomous decision strictly shaped by node profession
            node.partnerId = null;
            node.targetDonId = null;
            const availDones = donesRef.current[activeStId];
            const res = resourcesRef.current[activeStId];
            const canSocialize = simNodes.length >= 2;

            if (node.profession === 'recolector-dones') {
              // Rule: Recolector de Dones ONLY seeks Dones on the map
              if (availDones.length > 0) {
                const nearest = availDones.reduce((best, cand) =>
                  Math.hypot(cand.x - node.x, cand.z - node.z) <
                  Math.hypot(best.x - node.x, best.z - node.z)
                    ? cand
                    : best
                );
                const bp = getDonBlueprint(nearest.blueprintId);
                node.action = 'recolectando';
                node.targetDonId = nearest.id;
                node.targetX = nearest.x;
                node.targetZ = nearest.z;
                node.actionTimer = 7.5;
                node.thought = `Buscando don luminoso: ${bp.name}`;
              } else {
                const rAng = Math.random() * Math.PI * 2;
                const rDist = 14 + Math.random() * 28;
                node.targetX = THREE.MathUtils.clamp(
                  node.x + Math.cos(rAng) * rDist,
                  -ARENA_MAX_X + 12,
                  ARENA_MAX_X - 12
                );
                node.targetZ = THREE.MathUtils.clamp(
                  node.z + Math.sin(rAng) * rDist,
                  -ARENA_MAX_Z + 12,
                  ARENA_MAX_Z - 12
                );
                node.action = 'recolectando';
                node.actionTimer = 4.0;
                node.thought = 'Rastreando nuevos dones...';
              }
            } else {
              // Profession-specific background contribution
              if (node.profession === 'herrero') {
                const minCost = Math.max(2, Math.round(6 * techBonuses.forgingCostMul));
                if (res.minerals >= minCost && res.wood >= 4) {
                  resourcesRef.current[activeStId] = {
                    ...res,
                    minerals: res.minerals - minCost,
                    wood: res.wood - 4,
                    weapons: res.weapons + 1,
                  };
                  resourcesDirty = true;
                  node.thought = `Forjó +1 Arma (−${minCost} min)`;
                }
              } else if (node.profession === 'erudito') {
                if (Math.random() < 0.45) {
                  resourcesRef.current[activeStId] = {
                    ...res,
                    knowledge: res.knowledge + 1,
                  };
                  resourcesDirty = true;
                  node.thought = 'Investigó +1 Conocimiento';
                }
              } else if (
                node.profession === 'comerciante' &&
                itemsRef.current.some((it) => it.kind === 'mercado')
              ) {
                resourcesRef.current[activeStId] = {
                  ...res,
                  food: res.food + Math.round(8 * techBonuses.marketBonusMul),
                  wood: res.wood + Math.round(10 * techBonuses.marketBonusMul),
                };
                resourcesDirty = true;
                node.thought = 'Intercambio activo en Mercado';
              } else if (node.profession === 'minero') {
                resourcesRef.current[activeStId] = {
                  ...res,
                  minerals:
                    res.minerals +
                    Math.round(5 * techBonuses.gatherEfficiencyMul),
                };
                resourcesDirty = true;
              } else if (node.profession === 'lenador') {
                resourcesRef.current[activeStId] = {
                  ...res,
                  wood:
                    res.wood +
                    Math.round(8 * techBonuses.gatherEfficiencyMul * techBonuses.forestBonusMul),
                  food:
                    res.food +
                    Math.round(5 * techBonuses.gatherEfficiencyMul * techBonuses.forestBonusMul),
                };
                resourcesDirty = true;
              }

              const wCollect = availDones.length > 0 ? 0.25 : 0;
              const wBuild =
                node.canBuild && node.profession !== 'guerrero'
                  ? node.personality.buildBias
                  : 0;
              const wSocial = canSocialize ? node.personality.socialBias : 0;
              const wExplore =
                node.personality.exploreBias + (node.canBuild ? 0 : 0.3);
              const total = wCollect + wBuild + wSocial + wExplore;
              const roll = Math.random() * total;

              if (roll < wCollect && availDones.length > 0) {
                const nearest = availDones.reduce((best, cand) =>
                  Math.hypot(cand.x - node.x, cand.z - node.z) <
                  Math.hypot(best.x - node.x, best.z - node.z)
                    ? cand
                    : best
                );
                const bp = getDonBlueprint(nearest.blueprintId);
                node.action = 'recolectando';
                node.targetDonId = nearest.id;
                node.targetX = nearest.x;
                node.targetZ = nearest.z;
                node.actionTimer = 7.0;
                node.thought = `Yendo al don: ${bp.name}`;
              } else if (roll < wCollect + wBuild && node.canBuild) {
                const pw = node.personality.preferredKindWeights;
                const kRoll = Math.random() * (pw.muro + pw.puerta + pw.techo);
                const buildKind: 'muro' | 'puerta' | 'techo' =
                  kRoll < pw.muro
                    ? 'muro'
                    : kRoll < pw.muro + pw.puerta
                      ? 'puerta'
                      : 'techo';
                const rAng = Math.random() * Math.PI * 2;
                const rDist = 8 + Math.random() * 22;
                node.targetX = THREE.MathUtils.clamp(
                  node.x + Math.cos(rAng) * rDist,
                  -ARENA_MAX_X + 12,
                  ARENA_MAX_X - 12
                );
                node.targetZ = THREE.MathUtils.clamp(
                  node.z + Math.sin(rAng) * rDist,
                  -ARENA_MAX_Z + 12,
                  ARENA_MAX_Z - 12
                );
                node.action = 'construyendo';
                node.pendingBuildKind = buildKind;
                node.actionTimer = 4.6;
                node.thought =
                  inventoryRef.current[activeStId].length > 0
                    ? `Construyendo con dones...`
                    : `Construyendo ${buildKind}...`;
              } else if (roll < wCollect + wBuild + wSocial && canSocialize) {
                const others = simNodes.filter((o) => o.id !== node.id);
                const opp = others.filter((o) => o.gender !== node.gender);
                const pickPool = opp.length > 0 ? opp : others;
                const targetPartner =
                  pickPool[Math.floor(Math.random() * pickPool.length)];
                node.action = 'conversando';
                node.partnerId = targetPartner.id;
                node.actionTimer = 6.0;
                node.thought = `Yendo a dialogar con ${targetPartner.name}`;
                if (targetPartner.action !== 'conversando') {
                  targetPartner.action = 'conversando';
                  targetPartner.partnerId = node.id;
                  targetPartner.actionTimer = 6.0;
                  targetPartner.thought = `Saludando a ${node.name}`;
                }
              } else {
                const rAng = Math.random() * Math.PI * 2;
                const rDist = 14 + Math.random() * 38;
                node.targetX = THREE.MathUtils.clamp(
                  node.x * 0.4 + Math.cos(rAng) * rDist,
                  -ARENA_MAX_X + 12,
                  ARENA_MAX_X - 12
                );
                node.targetZ = THREE.MathUtils.clamp(
                  node.z * 0.4 + Math.sin(rAng) * rDist,
                  -ARENA_MAX_Z + 12,
                  ARENA_MAX_Z - 12
                );
                node.action = 'explorando';
                node.actionTimer = 4.8 + Math.random() * 2.5;
                node.thought =
                  node.profession === 'guerrero' && res.weapons > 0
                    ? `Patrulla armada (Poder ×${techBonuses.combatPowerMul.toFixed(1)})`
                    : `Explorando (${Math.round(node.targetX)}m, ${Math.round(node.targetZ)}m)`;
              }
            }
            nodeSnapshotDirty = true;
          }
        }

        // Apply 3D transform & articulated procedural gait / gesture animation
        const { parts } = entry;
        parts.root.position.set(node.x, 0, node.z);
        parts.root.rotation.y = THREE.MathUtils.damp(
          parts.root.rotation.y,
          node.yaw,
          10,
          dt
        );

        if (isMoving && simDt > 0) {
          node.walkPhase += simDt * 7.5 * node.personality.walkSpeedMul;
          const swing = Math.sin(node.walkPhase) * 0.56;
          parts.leftLegPivot.rotation.x = swing;
          parts.rightLegPivot.rotation.x = -swing;
          parts.leftArmPivot.rotation.x = -swing * 0.78;
          parts.rightArmPivot.rotation.x = swing * 0.78;
          parts.bodyPivot.position.y = Math.abs(Math.sin(node.walkPhase)) * 0.042;
          parts.headGroup.rotation.y = Math.sin(node.walkPhase * 0.5) * 0.08;
        } else if (node.action === 'construyendo' && simDt > 0) {
          node.walkPhase += simDt * 9.0;
          parts.leftLegPivot.rotation.x = THREE.MathUtils.damp(parts.leftLegPivot.rotation.x, 0, 12, dt);
          parts.rightLegPivot.rotation.x = THREE.MathUtils.damp(parts.rightLegPivot.rotation.x, 0, 12, dt);
          parts.rightArmPivot.rotation.x = -0.9 + Math.sin(node.walkPhase) * 0.45;
          parts.leftArmPivot.rotation.x = -0.55;
          parts.bodyPivot.position.y = 0;
        } else if (node.action === 'conversando' && simDt > 0) {
          node.walkPhase += simDt * 5.2;
          parts.leftLegPivot.rotation.x = THREE.MathUtils.damp(parts.leftLegPivot.rotation.x, 0, 12, dt);
          parts.rightLegPivot.rotation.x = THREE.MathUtils.damp(parts.rightLegPivot.rotation.x, 0, 12, dt);
          parts.rightArmPivot.rotation.x = -0.42 + Math.sin(node.walkPhase) * 0.22;
          parts.leftArmPivot.rotation.x = -0.2 + Math.cos(node.walkPhase * 0.8) * 0.14;
          parts.headGroup.rotation.y = Math.sin(node.walkPhase * 0.6) * 0.15;
          parts.bodyPivot.position.y = 0;
        } else {
          parts.leftLegPivot.rotation.x = THREE.MathUtils.damp(parts.leftLegPivot.rotation.x, 0, 10, dt);
          parts.rightLegPivot.rotation.x = THREE.MathUtils.damp(parts.rightLegPivot.rotation.x, 0, 10, dt);
          parts.leftArmPivot.rotation.x = THREE.MathUtils.damp(parts.leftArmPivot.rotation.x, 0, 10, dt);
          parts.rightArmPivot.rotation.x = THREE.MathUtils.damp(parts.rightArmPivot.rotation.x, 0, 10, dt);
          parts.bodyPivot.position.y = 0;
        }

        // Update overhead nameplate texture only when text/profession/learning changes
        const isInteracting = node.action === 'conversando';
        const profShort = getProfessionSpec(node.profession).shortLabel;
        const nextLabelKey = `${node.name}|${profShort}|${node.personality.label}|${node.thought}|${isInteracting ? 1 : 0}|${node.learnedKnowledge.length}`;
        if (entry.labelKey !== nextLabelKey) {
          entry.labelKey = nextLabelKey;
          if (entry.nameTex) entry.nameTex.dispose();
          entry.nameTex = createCharacterNameplateTexture({
            name: node.name,
            gender: node.gender,
            professionLabel: profShort,
            personalityLabel: node.personality.label,
            accentCss: node.personality.accentCss,
            thought: node.thought,
            isInteracting,
            unlockedCount: node.learnedKnowledge.length,
          });
          const sprMat = parts.nameSprite.material as THREE.SpriteMaterial;
          sprMat.map = entry.nameTex;
          sprMat.needsUpdate = true;
        }

        const auraMat = parts.auraRing.material as THREE.MeshBasicMaterial;
        auraMat.color.setHex(
          isInteracting ? 0xfbbf24 : node.personality.accentHex
        );
      }

      if (resourcesDirty) {
        setResourcesByStadium({ ...resourcesRef.current });
      }

      if (simNodes.length > 0 && (nodeSnapshotDirty || now - lastNodeUiSync > 420)) {
        lastNodeUiSync = now;
        setNodesByStadium((prev) => ({
          ...prev,
          [activeStId]: simNodes.map((n) => ({
            ...n,
            personality: {
              ...n.personality,
              preferredKindWeights: { ...n.personality.preferredKindWeights },
            },
            practicalSkills: [...n.practicalSkills],
            tastes: [...n.tastes],
            unlockedFromIds: [...n.unlockedFromIds],
            learnedKnowledge: [...n.learnedKnowledge],
            alliedIds: [...n.alliedIds],
            enemyIds: [...n.enemyIds],
            diplomacyNotes: [...n.diplomacyNotes],
          })),
        }));
      }

      // Keep crisp 2048x2048 directional shadow frustum anchored near the user across 900x600m
      const shadowAnchorX = Math.round(fp.posX / 10) * 10;
      const shadowAnchorZ = Math.round(fp.posZ / 10) * 10;
      dirLight.target.position.set(shadowAnchorX, 0, shadowAnchorZ);
      dirLight.position.set(
        shadowAnchorX + dirLightOffset.x,
        dirLightOffset.y,
        shadowAnchorZ + dirLightOffset.z
      );

      if (cloudInst.visible) {
        cloudInst.rotation.y = now * 0.000018;
      }
      if (motePoints.visible) {
        motePoints.rotation.y = now * 0.00004;
      }

      renderer.render(scene, camera);

      if (now - lastHudSync > 120) {
        lastHudSync = now;
        const deg = (((-fp.yaw * 180) / Math.PI) % 360 + 360) % 360;
        setPlayerHud({
          x: fp.posX,
          z: fp.posZ,
          headingDeg: Math.round(deg),
        });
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
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener(
        'webglcontextrestored',
        onContextRestored
      );

      if (currentSkyTex) currentSkyTex.dispose();
      if (currentGroundTex) currentGroundTex.dispose();
      if (currentMarkingsTex) currentMarkingsTex.dispose();
      sunGlowTex.dispose();
      moonGlowTex.dispose();
      characterRigMap.forEach((entry) => {
        if (entry.nameTex) entry.nameTex.dispose();
      });
      donMeshMap.forEach((entry) => {
        entry.parts.labelTex.dispose();
      });
      envTex.dispose();

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry.dispose();
          if (Array.isArray(m.material)) {
            m.material.forEach((mat) => mat.dispose());
          } else {
            m.material.dispose();
          }
        }
      });
      starGeo.dispose();
      starMat.dispose();
      moteGeo.dispose();
      moteMat.dispose();
      renderer.dispose();
      sceneHooksRef.current = null;
    };
  }, []);

  // Sync coliseum, sky, floor & metric grid into live Three.js scene
  useEffect(() => {
    sceneHooksRef.current?.applyColiseum(activeConfig.coliseum);
  }, [activeConfig.coliseum]);

  useEffect(() => {
    sceneHooksRef.current?.applySky(activeConfig.sky);
  }, [activeConfig.sky]);

  useEffect(() => {
    sceneHooksRef.current?.applyFloor(activeConfig.floor);
  }, [activeConfig.floor]);

  useEffect(() => {
    sceneHooksRef.current?.setGridVisible(showMetricGrid);
  }, [showMetricGrid]);

  useEffect(() => {
    sceneHooksRef.current?.syncPlacedObjects(activeItems, editingItemId);
  }, [activeItems, editingItemId, stadiumId]);

  useEffect(() => {
    const showPreview =
      !isFullscreen && isEditMenuOpen && drawerTab === 'construccion';
    const roofPillars =
      selectedObject === 'techo'
        ? roofPlacementMode === 'pilares' && targetPos.y < 0.2
        : true;
    sceneHooksRef.current?.updatePreview({
      visible: showPreview,
      kind: selectedObject,
      x: targetPos.x,
      y: selectedObject === 'techo' ? targetPos.y : 0,
      z: targetPos.z,
      rotDeg: targetPos.rotDeg,
      roofPillars,
      isSnapped: Boolean(snapStatus),
    });
  }, [
    targetPos,
    selectedObject,
    roofPlacementMode,
    snapStatus,
    drawerTab,
    isEditMenuOpen,
    isFullscreen,
  ]);

  useEffect(() => {
    sceneHooksRef.current?.updateRuler(rulerPoints.a, rulerPoints.b);
  }, [rulerPoints]);

  useEffect(() => {
    sceneHooksRef.current?.resize();
  }, [isFullscreen]);

  // Sync native fullscreen changes & Escape key exit
  useEffect(() => {
    const onFullscreenChange = () => {
      const nativeActive = document.fullscreenElement === viewportRef.current;
      if (!nativeActive) {
        setIsFullscreen(false);
      }
      setTimeout(() => sceneHooksRef.current?.resize(), 50);
    };
    const onEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullscreen && !document.fullscreenElement) {
        setIsFullscreen(false);
      }
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    window.addEventListener('keydown', onEscape);
    return () => {
      document.removeEventListener('fullscreenchange', onFullscreenChange);
      window.removeEventListener('keydown', onEscape);
    };
  }, [isFullscreen]);

  const handleToggleFullscreen = async () => {
    const el = viewportRef.current;
    if (!el) return;

    if (!isFullscreen) {
      setIsFsMenuOpen(false);
      setIsFullscreen(true);
      onAppendLog(stadiumId, 'Modo pantalla completa activado.', 'info');
      try {
        if (el.requestFullscreen) {
          await el.requestFullscreen();
        }
      } catch {
        // Fallback CSS fixed-inset fullscreen stays active
      }
    } else {
      setIsFullscreen(false);
      onAppendLog(stadiumId, 'Salida de pantalla completa.', 'info');
      try {
        if (document.fullscreenElement) {
          await document.exitFullscreen();
        }
      } catch {
        // Ignore if exited already
      }
    }
  };

  // Keyboard WASD / Arrow movement listeners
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

  // Wheel zoom listener on viewport
  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.12 : 0.89;
      setConfigs((prev) => ({
        ...prev,
        [stadiumId]: {
          ...prev[stadiumId],
          zoom: clampZoom(prev[stadiumId].zoom * factor),
        },
      }));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [stadiumId]);

  const panStadiumByDelta = (dx: number, dy: number) => {
    const fp = fpStateRef.current;
    fp.flyTarget = null;
    if (followNodeId) setFollowNodeId(null);
    const scale =
      (Math.max(5, fp.eyeHeight) * 0.0115) / Math.max(0.5, fp.smoothZoom);
    const sinY = Math.sin(fp.yaw);
    const cosY = Math.cos(fp.yaw);
    const rightStep = -dx * scale;
    const fwdStep = dy * scale;
    const nextX = THREE.MathUtils.clamp(
      fp.posX + cosY * rightStep + -sinY * fwdStep,
      -ARENA_MAX_X,
      ARENA_MAX_X
    );
    const nextZ = THREE.MathUtils.clamp(
      fp.posZ + -sinY * rightStep + -cosY * fwdStep,
      -ARENA_MAX_Z,
      ARENA_MAX_Z
    );
    if (fp.eyeHeight < 4.5 && itemsRef.current.length > 0) {
      const resolved = resolveWallDoorCollision(
        nextX,
        nextZ,
        itemsRef.current,
        0.42
      );
      fp.posX = resolved.x;
      fp.posZ = resolved.z;
    } else {
      fp.posX = nextX;
      fp.posZ = nextZ;
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 1) {
      tapStartRef.current = { x: e.clientX, y: e.clientY, button: e.button };
      lastDragPosRef.current = { x: e.clientX, y: e.clientY };
      dragModeRef.current =
        e.button === 2 || e.button === 1 || (e.button === 0 && e.shiftKey)
          ? 'pan'
          : 'look';
      pinchRef.current = null;
      setIsLooking(true);
    } else if (pointersRef.current.size === 2) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      pinchRef.current = {
        dist: Math.max(10, dist),
        zoom: configRef.current.zoom,
        cx: (pts[0].x + pts[1].x) * 0.5,
        cy: (pts[0].y + pts[1].y) * 0.5,
      };
      tapStartRef.current = null;
      dragModeRef.current = 'none';
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointersRef.current.has(e.pointerId)) {
      pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    if (pointersRef.current.size === 2 && pinchRef.current) {
      const pts = Array.from(pointersRef.current.values());
      const cx = (pts[0].x + pts[1].x) * 0.5;
      const cy = (pts[0].y + pts[1].y) * 0.5;
      const dist = Math.max(
        10,
        Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y)
      );
      panStadiumByDelta(cx - pinchRef.current.cx, cy - pinchRef.current.cy);
      const nextZoom = clampZoom(
        pinchRef.current.zoom * (dist / pinchRef.current.dist)
      );
      updateCurrentConfig((prev) => ({ ...prev, zoom: nextZoom }));
      pinchRef.current.cx = cx;
      pinchRef.current.cy = cy;
    } else if (
      pointersRef.current.size === 1 &&
      dragModeRef.current === 'look'
    ) {
      const dx = e.clientX - lastDragPosRef.current.x;
      const dy = e.clientY - lastDragPosRef.current.y;
      lastDragPosRef.current = { x: e.clientX, y: e.clientY };
      const sensitivity =
        fpStateRef.current.lookSensitivity /
        Math.pow(Math.max(0.45, fpStateRef.current.smoothZoom), 0.85);
      fpStateRef.current.targetYaw += dx * sensitivity;
      fpStateRef.current.targetPitch = THREE.MathUtils.clamp(
        fpStateRef.current.targetPitch + dy * sensitivity,
        -1.28,
        1.28
      );
    } else if (
      pointersRef.current.size === 1 &&
      dragModeRef.current === 'pan'
    ) {
      const dx = e.clientX - lastDragPosRef.current.x;
      const dy = e.clientY - lastDragPosRef.current.y;
      lastDragPosRef.current = { x: e.clientX, y: e.clientY };
      panStadiumByDelta(dx, dy);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) pinchRef.current = null;

    if (pointersRef.current.size === 0) {
      if (
        tapStartRef.current &&
        tapStartRef.current.button === 0 &&
        !isObserverOnly &&
        !isFullscreen &&
        isEditMenuOpen &&
        drawerTab === 'construccion'
      ) {
        const moved = Math.hypot(
          e.clientX - tapStartRef.current.x,
          e.clientY - tapStartRef.current.y
        );
        if (moved < 7) {
          const hit = sceneHooksRef.current?.raycastGround(
            e.clientX,
            e.clientY
          );
          if (hit) {
            const resolved = resolvePrecisionSite(
              selectedObject,
              hit.x,
              hit.z,
              targetPos.rotDeg,
              targetPos.y
            );
            updateTargetOrEditingItem(() => ({
              x: resolved.x,
              y: resolved.y,
              z: resolved.z,
              rotDeg: resolved.rotDeg,
            }));
            setSnapStatus(resolved.snapped);
            if (placeOnTap && !editingItemId) {
              handlePlaceAtExactSpot(
                selectedObject,
                resolved.x,
                resolved.y,
                resolved.z,
                resolved.rotDeg
              );
            } else {
              onAppendLog(
                stadiumId,
                resolved.snapped
                  ? `${resolved.snapped}: (${resolved.x.toFixed(1)} m, ${resolved.z.toFixed(1)} m).`
                  : `Sitio seleccionado en (${resolved.x.toFixed(1)} m, ${resolved.z.toFixed(1)} m).`,
                'info'
              );
            }
          }
        }
      }
      tapStartRef.current = null;
      dragModeRef.current = 'none';
      setIsLooking(false);
    } else if (pointersRef.current.size === 1) {
      const [rem] = Array.from(pointersRef.current.values());
      tapStartRef.current = null;
      lastDragPosRef.current = { x: rem.x, y: rem.y };
      dragModeRef.current = 'look';
    }
  };

  const handleDoubleClickTerrain = (e: React.MouseEvent<HTMLDivElement>) => {
    if (
      !isObserverOnly &&
      !isFullscreen &&
      isEditMenuOpen &&
      drawerTab === 'construccion'
    ) {
      return;
    }
    const hit = sceneHooksRef.current?.raycastGround(e.clientX, e.clientY);
    if (hit) {
      setFollowNodeId(null);
      const fp = fpStateRef.current;
      fp.flyTarget = {
        x: THREE.MathUtils.clamp(
          hit.x - Math.sin(fp.yaw) * 10,
          -ARENA_MAX_X,
          ARENA_MAX_X
        ),
        z: THREE.MathUtils.clamp(
          hit.z - Math.cos(fp.yaw) * 10,
          -ARENA_MAX_Z,
          ARENA_MAX_Z
        ),
      };
    }
  };

  const meta = ROOM_METADATA[stadiumId];
  const currentColiseum = COLISEUM_PRESETS.find(
    (c) => c.id === activeConfig.coliseum
  )!;
  const currentSky = SKY_PRESETS.find((s) => s.id === activeConfig.sky)!;
  const currentFloor = FLOOR_PRESETS.find((f) => f.id === activeConfig.floor)!;

  const measuredDist =
    rulerPoints.a && rulerPoints.b
      ? Math.hypot(
          rulerPoints.b.x - rulerPoints.a.x,
          rulerPoints.b.z - rulerPoints.a.z
        )
      : null;

  const isPanelOpen = isFullscreen ? isFsMenuOpen : isEditMenuOpen;

  const togglePanelOpen = () => {
    if (isFullscreen) {
      setIsFsMenuOpen((o) => !o);
    } else {
      setIsEditMenuOpen((o) => !o);
    }
  };

  const closePanel = () => {
    if (isFullscreen) setIsFsMenuOpen(false);
    else setIsEditMenuOpen(false);
  };

  return (
    <div
      ref={viewportRef}
      className={
        isFullscreen
          ? 'fixed inset-0 z-50 h-[100dvh] w-full overflow-hidden bg-[#030712]'
          : 'relative h-full w-full overflow-hidden bg-[#030712]'
      }
    >
      {/* Full-Viewport 3D WebGL Canvas */}
      <div
        ref={mountRef}
        onContextMenu={(e) => e.preventDefault()}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onDoubleClick={handleDoubleClickTerrain}
        className={`h-full w-full touch-none select-none ${
          isLooking ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      />

      {webglError && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#040814]/95 p-6 text-center font-mono text-xs text-amber-300">
          {webglError}
        </div>
      )}

      {/* ====================================================================
          BARRA SUPERIOR ORDENADA (NO OBSTRUYE EL ESTADIO 3D)
         ==================================================================== */}
      <div className="pointer-events-none absolute top-3 left-3 right-3 z-20 flex flex-wrap items-start justify-between gap-2">
        {/* Left Cluster: Identidad, Rol, Simulación, Editar (solo fuera de pantalla completa) / Menú */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 rounded-lg border border-slate-700/80 bg-[#040814]/92 p-1 shadow-lg">
          <span className="hidden items-center gap-1.5 px-2 font-mono text-[11px] font-semibold text-amber-400 sm:flex">
            <span>Estadio {meta.num}</span>
            <span className="text-slate-600">·</span>
            <span className="text-slate-300">{currentColiseum.label}</span>
          </span>

          <button
            type="button"
            onClick={() => {
              const next = !isObserverOnly;
              setIsObserverOnly(next);
              onAppendLog(
                stadiumId,
                next
                  ? 'Rol cambiado a Solo Observador.'
                  : 'Rol cambiado a Editor manual.',
                'info'
              );
            }}
            className={`flex items-center gap-1 rounded-md border px-2 py-1 font-mono text-[11px] font-semibold transition-colors cursor-pointer ${
              isObserverOnly
                ? 'border-cyan-400/75 bg-cyan-950/75 text-cyan-200'
                : 'border-amber-400/75 bg-amber-950/75 text-amber-200'
            }`}
          >
            {isObserverOnly ? (
              <>
                <Eye className="h-3.5 w-3.5 shrink-0" />
                <span>Observador</span>
              </>
            ) : (
              <>
                <Pencil className="h-3.5 w-3.5 shrink-0" />
                <span>Editor</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setIsSimRunning((r) => !r)}
            className={`flex items-center gap-1 rounded-md border px-2 py-1 font-mono text-[11px] font-semibold transition-colors cursor-pointer ${
              isSimRunning
                ? 'border-emerald-400/75 bg-emerald-950/70 text-emerald-200'
                : 'border-slate-700 bg-[#0b152a] text-slate-300'
            }`}
          >
            {isSimRunning ? (
              <>
                <Pause className="h-3.5 w-3.5 shrink-0" />
                <span>Simulando</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 shrink-0" />
                <span>Pausada</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() =>
              setSimSpeed((s) => (s === 1 ? 2 : s === 2 ? 4 : 1))
            }
            title="Velocidad de simulación"
            className="flex items-center gap-1 rounded-md border border-slate-700 bg-[#0b152a] px-2 py-1 font-mono text-[11px] font-semibold text-amber-300 tabular-nums hover:border-amber-400 cursor-pointer"
          >
            <FastForward className="h-3 w-3 shrink-0" />
            <span>{simSpeed}×</span>
          </button>

          {/* El botón "Editar" desaparece al entrar a pantalla completa y da paso a "Menú" */}
          {!isFullscreen ? (
            <button
              type="button"
              onClick={togglePanelOpen}
              aria-expanded={isPanelOpen}
              className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors cursor-pointer ${
                isPanelOpen
                  ? 'border-violet-400 bg-violet-950/80 text-violet-100'
                  : 'border-cyan-500/55 bg-[#0b152a] text-cyan-200 hover:border-cyan-400'
              }`}
            >
              <Wrench className="h-3.5 w-3.5 shrink-0" />
              <span>Editar</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={togglePanelOpen}
              aria-expanded={isPanelOpen}
              className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors cursor-pointer ${
                isPanelOpen
                  ? 'border-cyan-400 bg-cyan-950/90 text-white'
                  : 'border-cyan-500/60 bg-[#0b152a] text-cyan-200 hover:border-cyan-400'
              }`}
            >
              <Sliders className="h-3.5 w-3.5 shrink-0" />
              <span>Menú</span>
            </button>
          )}

          {followNodeId && (
            <button
              type="button"
              onClick={() => setFollowNodeId(null)}
              className="flex items-center gap-1 rounded-md border border-pink-400/70 bg-pink-950/75 px-2 py-1 font-mono text-[11px] font-semibold text-pink-200 cursor-pointer"
            >
              <Eye className="h-3 w-3 shrink-0" />
              <span>
                Siguiendo:{' '}
                {activeNodes.find((n) => n.id === followNodeId)?.name ?? 'Nodo'}{' '}
                ×
              </span>
            </button>
          )}
        </div>

        {/* Right Cluster: Recursos compactos, Zoom, Ayuda directa de pantalla & Pantalla Completa */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 rounded-lg border border-slate-700/80 bg-[#040814]/92 p-1 font-mono text-[11px] shadow-lg">
          <div className="hidden items-center gap-2 border-r border-slate-800 px-2 text-[10px] tabular-nums xl:flex">
            <span className="text-emerald-300" title="Alimento">
              Alim <strong>{activeResources.food}</strong>
            </span>
            <span className="text-amber-300" title="Madera">
              Mad <strong>{activeResources.wood}</strong>
            </span>
            <span className="text-slate-300" title="Minerales">
              Min <strong>{activeResources.minerals}</strong>
            </span>
            <span className="text-violet-300" title="Conocimiento">
              Conoc <strong>{activeResources.knowledge}</strong>
            </span>
          </div>

          <span className="px-1.5 text-cyan-300 tabular-nums">
            {activeConfig.zoom.toFixed(2)}×
          </span>
          <button
            type="button"
            onClick={() => handleZoomStep(1.35)}
            aria-label="Acercar zoom"
            title="Acercar (Rueda arriba)"
            className="grid h-7 w-7 place-items-center rounded border border-slate-700 bg-[#0b152a] text-slate-200 hover:border-cyan-400 cursor-pointer"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => handleZoomStep(0.74)}
            aria-label="Alejar zoom"
            title="Alejar (Rueda abajo)"
            className="grid h-7 w-7 place-items-center rounded border border-slate-700 bg-[#0b152a] text-slate-200 hover:border-cyan-400 cursor-pointer"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleResetView}
            title="Centrar vista"
            aria-label="Centrar vista"
            className="grid h-7 w-7 place-items-center rounded border border-slate-700 bg-[#0b152a] text-slate-200 hover:border-cyan-400 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setShowControlsHelp((v) => !v)}
            className={`flex h-7 items-center gap-1 rounded border px-2 font-semibold transition-colors cursor-pointer ${
              showControlsHelp
                ? 'border-cyan-400 bg-cyan-950/80 text-white'
                : 'border-slate-700 bg-[#0b152a] text-slate-200 hover:border-cyan-400'
            }`}
          >
            <HelpCircle className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Controles</span>
          </button>

          <button
            type="button"
            onClick={handleToggleFullscreen}
            aria-label={
              isFullscreen
                ? 'Salir de pantalla completa'
                : 'Pantalla completa del estadio'
            }
            className={`flex h-7 items-center gap-1 rounded border px-2 font-semibold transition-colors cursor-pointer ${
              isFullscreen
                ? 'border-rose-400/75 bg-rose-950/85 text-rose-200 hover:bg-rose-900'
                : 'border-cyan-500/60 bg-cyan-950/50 text-cyan-200 hover:border-cyan-400'
            }`}
          >
            {isFullscreen ? (
              <>
                <Minimize className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Salir</span>
              </>
            ) : (
              <>
                <Maximize className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Expandir</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Help Popover: Direct Screen Controls (No Virtual Analog Sticks) */}
      {showControlsHelp && (
        <div className="pointer-events-auto absolute top-16 right-3 z-30 w-80 rounded-lg border border-cyan-500/45 bg-[#040814]/96 p-3 font-mono text-[11px] text-slate-200 shadow-2xl">
          <div className="mb-2 flex items-center justify-between border-b border-slate-800 pb-1.5">
            <span className="font-bold text-cyan-300">
              Control Directo en Pantalla
            </span>
            <button
              type="button"
              onClick={() => setShowControlsHelp(false)}
              className="rounded border border-slate-700 px-1.5 py-0.5 text-[10px] text-slate-300 hover:border-cyan-400 cursor-pointer"
            >
              ×
            </button>
          </div>
          <ul className="space-y-1.5 text-[10px] text-slate-300">
            <li>
              <strong className="text-white">Arrastre izq. / 1 dedo:</strong>{' '}
              Mirar 360° suavizado
            </li>
            <li>
              <strong className="text-white">
                Clic derecho / Mayús+arrastrar / 2 dedos:
              </strong>{' '}
              Desplazar vista sobre el estadio
            </li>
            <li>
              <strong className="text-white">Doble clic en suelo:</strong>{' '}
              Deslizarse hacia ese punto del estadio
            </li>
            <li>
              <strong className="text-white">Rueda / Pellizco:</strong> Zoom
              óptico directo (0.45× – 12×)
            </li>
            <li>
              <strong className="text-white">
                W A S D / Flechas · E / Espacio / Q · Mayús:
              </strong>{' '}
              Moverse, subir/bajar altura y turbo 2.4×
            </li>
          </ul>
        </div>
      )}

      {/* ====================================================================
          PANEL FLOTANTE ÚNICO ORDENADO (SOLO ABIERTO BAJO DEMANDA)
         ==================================================================== */}
      {isPanelOpen && (
        <aside
          aria-label="Panel ordenado de simulación, nodos, dones y edición"
          className="pointer-events-auto absolute top-16 left-3 bottom-12 z-20 flex w-[calc(100vw-1.5rem)] max-w-[560px] flex-col overflow-hidden rounded-xl border border-cyan-500/40 bg-[#040814]/95 shadow-2xl"
        >
          {/* Ordered Drawer Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-slate-800 bg-[#060e20] px-2.5 py-2 font-mono text-[11px]">
            <div className="flex flex-wrap items-center gap-1">
              <button
                type="button"
                onClick={() => setDrawerTab('simulacion')}
                className={`flex items-center gap-1 rounded px-2 py-1 font-semibold transition-colors cursor-pointer ${
                  drawerTab === 'simulacion'
                    ? 'bg-amber-950/80 text-amber-200 ring-1 ring-amber-400/70'
                    : 'text-slate-300 hover:bg-slate-800/70'
                }`}
              >
                <Gem className="h-3 w-3" />
                <span>Dones ({activeDones.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setDrawerTab('nodos')}
                className={`flex items-center gap-1 rounded px-2 py-1 font-semibold transition-colors cursor-pointer ${
                  drawerTab === 'nodos'
                    ? 'bg-pink-950/80 text-pink-200 ring-1 ring-pink-400/70'
                    : 'text-slate-300 hover:bg-slate-800/70'
                }`}
              >
                <Users className="h-3 w-3" />
                <span>Nodos ({activeNodes.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setDrawerTab('tecnologia')}
                className={`flex items-center gap-1 rounded px-2 py-1 font-semibold transition-colors cursor-pointer ${
                  drawerTab === 'tecnologia'
                    ? 'bg-violet-950/80 text-violet-200 ring-1 ring-violet-400/70'
                    : 'text-slate-300 hover:bg-slate-800/70'
                }`}
              >
                <FlaskConical className="h-3 w-3" />
                <span>
                  Bancos ({activeUnlockedTech.length}/{TECH_TREE_CATALOG.length})
                </span>
              </button>
              <button
                type="button"
                onClick={() => setDrawerTab('construccion')}
                className={`flex items-center gap-1 rounded px-2 py-1 font-semibold transition-colors cursor-pointer ${
                  drawerTab === 'construccion'
                    ? 'bg-cyan-950/80 text-cyan-200 ring-1 ring-cyan-400/70'
                    : 'text-slate-300 hover:bg-slate-800/70'
                }`}
              >
                <Hammer className="h-3 w-3" />
                <span>Obras ({placedCount})</span>
              </button>
              <button
                type="button"
                onClick={() => setDrawerTab('terreno')}
                className={`flex items-center gap-1 rounded px-2 py-1 font-semibold transition-colors cursor-pointer ${
                  drawerTab === 'terreno'
                    ? 'bg-emerald-950/80 text-emerald-200 ring-1 ring-emerald-400/70'
                    : 'text-slate-300 hover:bg-slate-800/70'
                }`}
              >
                <Layers className="h-3 w-3" />
                <span>Terreno</span>
              </button>
              <button
                type="button"
                onClick={() => setDrawerTab('observador')}
                className={`flex items-center gap-1 rounded px-2 py-1 font-semibold transition-colors cursor-pointer ${
                  drawerTab === 'observador'
                    ? 'bg-indigo-950/80 text-indigo-200 ring-1 ring-indigo-400/70'
                    : 'text-slate-300 hover:bg-slate-800/70'
                }`}
              >
                <Gauge className="h-3 w-3" />
                <span>Cámara</span>
              </button>
              <button
                type="button"
                onClick={() => setDrawerTab('estadios')}
                className={`flex items-center gap-1 rounded px-2 py-1 font-semibold transition-colors cursor-pointer ${
                  drawerTab === 'estadios'
                    ? 'bg-slate-800 text-amber-200 ring-1 ring-amber-400/60'
                    : 'text-slate-300 hover:bg-slate-800/70'
                }`}
              >
                <BookOpen className="h-3 w-3" />
                <span>Salas / Log</span>
              </button>
            </div>
            <button
              type="button"
              onClick={closePanel}
              aria-label="Cerrar panel"
              className="grid h-6 w-6 place-items-center rounded border border-slate-700 bg-[#0b152a] text-slate-300 hover:border-cyan-400 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Drawer Content */}
          <div className="sci-scroll flex-1 overflow-y-auto p-3 font-mono">
            {/* TAB: SIMULACIÓN, ESTRUCTURAS PRINCIPALES, OFICIOS E INVENTARIO DE DONES */}
            {drawerTab === 'simulacion' && (
              <div className="flex flex-col gap-3">
                <div className="flex flex-col gap-2 rounded-md border border-slate-800 bg-[#081022] p-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="flex items-center gap-1.5 font-semibold text-amber-300">
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Economía y Herramientas Básicas</span>
                    </span>
                    <span className="text-[11px] text-slate-400 tabular-nums">
                      Dones en mapa: <strong className="text-amber-300">{activeDones.length}</strong>
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 rounded border border-slate-800 bg-[#050b18] px-2.5 py-1.5 text-[11px] tabular-nums">
                    <span className="text-emerald-300">
                      Alim: <strong>{activeResources.food}</strong>
                    </span>
                    <span className="text-amber-300">
                      Mad: <strong>{activeResources.wood}</strong>
                    </span>
                    <span className="text-slate-300">
                      Min: <strong>{activeResources.minerals}</strong>
                    </span>
                    <span className="text-rose-300">
                      Armas: <strong>{activeResources.weapons}</strong>
                    </span>
                    <span className="text-violet-300">
                      Conoc: <strong>{activeResources.knowledge}</strong>
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {MAIN_STRUCTURE_SPECS.map((st) => {
                      const fCost = Math.round(
                        st.baseFoodCost * activeTechBonuses.structureCostMul
                      );
                      const wCost = Math.round(
                        st.baseWoodCost * activeTechBonuses.structureCostMul
                      );
                      return (
                        <button
                          key={st.kind}
                          type="button"
                          onClick={() => handleBuildMainStructure(st.kind)}
                          title={st.effectSummary}
                          className="rounded border border-slate-700 bg-[#0b152a] px-2 py-1 text-[11px] font-semibold text-slate-100 hover:border-cyan-400 cursor-pointer"
                        >
                          <span style={{ color: st.accentCss }}>
                            + {st.label}
                          </span>{' '}
                          <span className="text-[10px] text-slate-400 tabular-nums">
                            ({fCost}a/{wCost}m)
                          </span>
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      onClick={handleForgeWeapon}
                      className="flex items-center gap-1 rounded border border-orange-400/70 bg-orange-950/45 px-2 py-1 text-[11px] font-semibold text-orange-200 hover:bg-orange-900/60 cursor-pointer"
                    >
                      <Hammer className="h-3 w-3" />
                      <span>Forjar Arma</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleUpgradeWeapons}
                      className="flex items-center gap-1 rounded border border-rose-400/70 bg-rose-950/45 px-2 py-1 text-[11px] font-semibold text-rose-200 hover:bg-rose-900/60 cursor-pointer"
                    >
                      <Swords className="h-3 w-3" />
                      <span>Mejorar (Nv.{activeWeaponLevel})</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleWarriorEquipOrder}
                      className="flex items-center gap-1 rounded border border-rose-400/70 bg-rose-950/45 px-2 py-1 text-[11px] font-semibold text-rose-200 hover:bg-rose-900/60 cursor-pointer"
                    >
                      <Swords className="h-3 w-3" />
                      <span>Equipar Guerrero</span>
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1.5 border-t border-slate-800/80 pt-2">
                    <button
                      type="button"
                      onClick={() => handleBasicToolCollectDon(false)}
                      className="flex items-center gap-1 rounded border border-amber-400/70 bg-amber-950/60 px-2 py-1 text-[11px] font-semibold text-amber-200 hover:bg-amber-900/75 cursor-pointer"
                    >
                      <Gem className="h-3 w-3" />
                      <span>Enviar nodo a Don</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleBasicToolCollectDon(true)}
                      className="flex items-center gap-1 rounded border border-cyan-400/70 bg-cyan-950/60 px-2 py-1 text-[11px] font-semibold text-cyan-200 hover:bg-cyan-900/75 cursor-pointer"
                    >
                      <Backpack className="h-3 w-3" />
                      <span>Recolectar Don</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSeedMoreDones(5)}
                      className="rounded border border-emerald-400/70 bg-emerald-950/55 px-2 py-1 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-900/70 cursor-pointer"
                    >
                      +5 Dones
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTriggerNodesInteraction()}
                      disabled={activeNodes.length < 2}
                      className="flex items-center gap-1 rounded border border-pink-400/70 bg-pink-950/55 px-2 py-1 text-[11px] font-semibold text-pink-200 disabled:opacity-40 cursor-pointer"
                    >
                      <HeartHandshake className="h-3 w-3" />
                      <span>Diálogo</span>
                    </button>
                  </div>
                </div>

                {/* Inventario de Dones */}
                <div className="flex flex-col gap-2 rounded-md border border-slate-800 bg-[#081022] p-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 font-semibold text-cyan-300">
                      <Backpack className="h-3.5 w-3.5" />
                      <span>
                        Inventario de Dones (
                        {activeInventory.reduce((acc, it) => acc + it.count, 0)})
                      </span>
                    </span>
                    <span className="text-[10px] text-slate-400">
                      Habilidad única + Construir
                    </span>
                  </div>

                  {activeInventory.length === 0 ? (
                    <div className="rounded border border-dashed border-slate-700 bg-[#050b18] p-3 text-center text-[11px] text-slate-400">
                      Los nodos recolectan puntos luminosos automáticamente o pulsa &ldquo;Recolectar Don&rdquo;.
                    </div>
                  ) : (
                    <div className="flex flex-col gap-1.5">
                      {activeInventory.map((item) => {
                        const bp = getDonBlueprint(item.blueprintId);
                        const buildLabel =
                          ALL_OBJECT_OPTIONS.find((o) => o.kind === bp.buildKind)
                            ?.short ?? bp.buildKind;
                        return (
                          <div
                            key={item.blueprintId}
                            className="flex items-center justify-between gap-2 rounded border border-slate-700/80 bg-[#050b18] p-2"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold text-white">
                                <span
                                  className="h-2 w-2 rounded-full"
                                  style={{ backgroundColor: bp.colorCss }}
                                />
                                <span>{bp.name}</span>
                                <span className="text-amber-300 tabular-nums">
                                  ×{item.count}
                                </span>
                              </div>
                              <div className="truncate text-[10px] text-cyan-200">
                                {bp.uniqueSkill}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                handleBuildWithInventoryDon(item.blueprintId)
                              }
                              className="shrink-0 rounded border border-cyan-400 bg-cyan-950/75 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-cyan-900 cursor-pointer"
                            >
                              Construir ({buildLabel})
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Dones activos en el mapa */}
                {activeDones.length > 0 && (
                  <div className="flex flex-wrap gap-1 rounded-md border border-slate-800 bg-[#081022] p-2">
                    {activeDones.slice(0, 10).map((d) => {
                      const bp = getDonBlueprint(d.blueprintId);
                      return (
                        <span
                          key={d.id}
                          className="inline-flex items-center gap-1 rounded border border-slate-700/80 bg-[#050b18] px-1.5 py-0.5 text-[10px] text-slate-200"
                        >
                          <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{ backgroundColor: bp.colorCss }}
                          />
                          <span>{bp.name}</span>
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TAB: NODOS, OFICIOS, BANCOS, PERSONALIDAD & APRENDIZAJE */}
            {drawerTab === 'nodos' && (
              <div className="flex flex-col gap-2.5">
                <div className="flex flex-col gap-2 rounded border border-violet-500/35 bg-[#081022] p-2.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleSpawnCharacterNode('masculino')}
                      className="flex items-center gap-1 rounded border border-sky-400/70 bg-sky-950/60 px-2 py-1 text-[11px] font-semibold text-sky-200 hover:bg-sky-900/75 cursor-pointer"
                    >
                      <UserPlus className="h-3 w-3" />
                      <span>+ Masculino ♂ (+50/+100)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSpawnCharacterNode('femenino')}
                      className="flex items-center gap-1 rounded border border-pink-400/70 bg-pink-950/60 px-2 py-1 text-[11px] font-semibold text-pink-200 hover:bg-pink-900/75 cursor-pointer"
                    >
                      <UserPlus className="h-3 w-3" />
                      <span>+ Femenino ♀ (+50/+100)</span>
                    </button>
                    {activeNodes.length >= 2 && (
                      <button
                        type="button"
                        onClick={() => handleTriggerNodesInteraction()}
                        className="flex items-center gap-1 rounded border border-amber-400/70 bg-amber-950/60 px-2 py-1 text-[11px] font-semibold text-amber-200 hover:bg-amber-900/75 cursor-pointer"
                      >
                        <HeartHandshake className="h-3 w-3" />
                        <span>Conversar</span>
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1 border-t border-slate-800/80 pt-2 text-[10px]">
                    <span className="mr-1 font-semibold text-amber-300">
                      Oficio:
                    </span>
                    {PROFESSION_CATALOG.map((p) => {
                      const active = selectedProfession === p.key;
                      return (
                        <button
                          key={p.key}
                          type="button"
                          onClick={() => setSelectedProfession(p.key)}
                          title={p.roleRule}
                          className={`rounded border px-1.5 py-0.5 cursor-pointer ${
                            active
                              ? 'font-bold text-white'
                              : 'border-slate-700/80 bg-[#050b18] text-slate-300'
                          }`}
                          style={
                            active
                              ? {
                                  borderColor: p.accentCss,
                                  backgroundColor: `${p.accentCss}24`,
                                }
                              : undefined
                          }
                        >
                          {p.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  {activeNodes.map((node) => {
                    const isSel = selectedNodeId === node.id;
                    const isFollowed = followNodeId === node.id;
                    return (
                      <div
                        key={node.id}
                        onClick={() => setSelectedNodeId(node.id)}
                        className={`flex flex-col gap-2 rounded-md border p-2.5 transition-colors ${
                          isSel
                            ? 'border-amber-400/75 bg-[#0b1630]'
                            : 'border-slate-800 bg-[#081022]'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <div className="flex items-center gap-1.5">
                            <span
                              className="inline-flex h-6 w-6 items-center justify-center rounded border text-xs font-bold"
                              style={{
                                borderColor: node.personality.accentCss,
                                color: node.personality.accentCss,
                              }}
                            >
                              {node.gender === 'masculino' ? '♂' : '♀'}
                            </span>
                            <input
                              type="text"
                              value={node.name}
                              onChange={(e) =>
                                handleRenameNode(node.id, e.target.value)
                              }
                              placeholder="Cambiar nombre"
                              aria-label={`Cambiar nombre de ${node.name}`}
                              className="w-32 rounded border border-slate-700 bg-[#040814] px-2 py-0.5 text-xs font-bold text-white focus:border-cyan-400 focus:outline-none"
                            />
                          </div>

                          <div className="flex items-center gap-1 text-[10px]">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleFocusCameraOnNode(node.id, true);
                              }}
                              className={`rounded border px-2 py-0.5 cursor-pointer ${
                                isFollowed
                                  ? 'border-pink-400 bg-pink-950/70 text-pink-200'
                                  : 'border-cyan-500/50 bg-cyan-950/50 text-cyan-200'
                              }`}
                            >
                              {isFollowed ? 'Soltar' : 'Seguir'}
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleFocusCameraOnNode(node.id, false);
                              }}
                              className="rounded border border-slate-700 bg-[#0b152a] px-2 py-0.5 text-slate-200 cursor-pointer"
                            >
                              Ver
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteCharacterNode(node.id);
                              }}
                              aria-label={`Eliminar nodo ${node.name}`}
                              className="rounded border border-rose-500/40 bg-rose-950/40 px-1.5 py-0.5 text-rose-300 cursor-pointer"
                            >
                              ×
                            </button>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-1 text-[10px]">
                          <select
                            value={node.profession}
                            onChange={(e) =>
                              handleChangeNodeProfession(
                                node.id,
                                e.target.value as NodeProfessionKey
                              )
                            }
                            aria-label={`Cambiar oficio de ${node.name}`}
                            className="rounded border border-slate-700 bg-[#040814] px-1.5 py-0.5 text-[10px] text-slate-200"
                          >
                            {PROFESSION_CATALOG.map((p) => (
                              <option key={p.key} value={p.key}>
                                {p.label}
                              </option>
                            ))}
                          </select>
                          <span
                            className="font-semibold"
                            style={{ color: getBankSpec(node.bankId).accentCss }}
                          >
                            {getBankSpec(node.bankId).name} · #{node.cardNumber}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-1 text-[10px]">
                          {PERSONALITY_CATALOG.map((p) => {
                            const activeP = node.personality.key === p.key;
                            const label =
                              node.gender === 'masculino'
                                ? p.maleLabel
                                : p.femaleLabel;
                            return (
                              <button
                                key={p.key}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleChangeNodePersonality(node.id, p.key);
                                }}
                                className={`rounded border px-1.5 py-0.5 cursor-pointer ${
                                  activeP
                                    ? 'font-semibold text-white'
                                    : 'border-slate-700/80 bg-[#0b152a] text-slate-400'
                                }`}
                                style={
                                  activeP
                                    ? {
                                        borderColor: p.accentCss,
                                        backgroundColor: `${p.accentCss}24`,
                                      }
                                    : undefined
                                }
                              >
                                {label}
                              </button>
                            );
                          })}
                        </div>

                        <div className="text-[10px] text-slate-200">
                          {node.thought}
                        </div>

                        <div className="rounded border border-slate-800 bg-[#040814] p-1.5 text-[10px] text-slate-300">
                          <div>
                            <strong className="text-cyan-300">Saberes:</strong>{' '}
                            {node.practicalSkills.join(' · ')}
                          </div>
                          <div>
                            <strong className="text-pink-300">Gustos:</strong>{' '}
                            {node.tastes.join(' · ')}
                          </div>
                          <div className="text-emerald-200">
                            <strong>Aprendido ({node.learnedKnowledge.length}):</strong>{' '}
                            {node.learnedKnowledge.length > 0
                              ? node.learnedKnowledge.slice(-3).join(' | ')
                              : 'Pendiente de diálogo.'}
                          </div>
                          <div className="mt-0.5 flex flex-wrap gap-2">
                            <span className="text-emerald-300">
                              Aliados: {node.alliedIds.length}
                            </span>
                            <span className="text-rose-300">
                              Enemigos pot.: {node.enemyIds.length}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1 text-[10px]">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleNodeCanBuild(node.id);
                            }}
                            className={`rounded border px-2 py-0.5 cursor-pointer ${
                              node.canBuild
                                ? 'border-emerald-400/70 bg-emerald-950/50 text-emerald-200'
                                : 'border-slate-700 bg-[#0b152a] text-slate-400'
                            }`}
                          >
                            {node.canBuild ? 'Autoconst: ON' : 'Solo explorar'}
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCommandNodeBuild(node.id, 'muro');
                            }}
                            className="rounded border border-cyan-500/45 bg-cyan-950/45 px-2 py-0.5 text-cyan-200 cursor-pointer"
                          >
                            + Muro
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCommandNodeBuild(node.id, 'puerta');
                            }}
                            className="rounded border border-cyan-500/45 bg-cyan-950/45 px-2 py-0.5 text-cyan-200 cursor-pointer"
                          >
                            + Puerta
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCommandNodeBuild(node.id, 'techo');
                            }}
                            className="rounded border border-cyan-500/45 bg-cyan-950/45 px-2 py-0.5 text-cyan-200 cursor-pointer"
                          >
                            + Techo
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleTriggerNodesInteraction(node.id);
                            }}
                            disabled={activeNodes.length < 2}
                            className="ml-auto rounded border border-amber-400/60 bg-amber-950/45 px-2 py-0.5 text-amber-200 disabled:opacity-40 cursor-pointer"
                          >
                            Interactuar
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB: ÁRBOL DE TECNOLOGÍA DE BANCOS */}
            {drawerTab === 'tecnologia' && (
              <div className="flex flex-col gap-3">
                <div className="rounded-md border border-amber-500/40 bg-[#081022] p-2.5">
                  <div className="mb-1 flex items-center justify-between gap-2 text-[11px]">
                    <span className="flex items-center gap-1.5 font-bold text-amber-300">
                      <Landmark className="h-3.5 w-3.5" />
                      <span>Bancos, Estructuras y Sucursales (Munddi · Paz · Fe)</span>
                    </span>
                    <span className="rounded border border-rose-400/50 bg-rose-950/50 px-1.5 py-0.5 text-[9px] font-bold text-rose-200">
                      NO CONSTRUIBLE
                    </span>
                  </div>
                  <p className="mb-2 text-[10px] text-slate-400">
                    Instalaciones bancarias permanentes del estadio; ni los nodos ni los jugadores pueden crearlas.
                  </p>
                  <div className="sci-scroll grid max-h-[140px] grid-cols-1 gap-1.5 overflow-y-auto sm:grid-cols-2">
                    {STADIUM_BANK_LANDMARKS.map((lm) => {
                      const bSpec = getInstitutionalBankSpec(lm.kind);
                      return (
                        <div
                          key={lm.id}
                          className="flex items-center justify-between gap-2 rounded border border-slate-800 bg-[#050b18] px-2 py-1"
                        >
                          <div className="min-w-0">
                            <div
                              className="truncate text-[10px] font-bold"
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
                                z: lm.z + 20,
                              };
                            }}
                            className="shrink-0 rounded border border-cyan-500/55 bg-cyan-950/60 px-2 py-0.5 text-[10px] font-bold text-cyan-200 hover:bg-cyan-900 cursor-pointer"
                          >
                            Ver 3D
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
                <TechTreePanel
                  knowledgePoints={activeResources.knowledge}
                  unlockedTech={activeUnlockedTech}
                  onUnlockTech={handleUnlockTech}
                  weaponUpgradeLevel={activeWeaponLevel}
                  compact
                />
              </div>
            )}

            {/* TAB: EDICIÓN MANUAL PRECISA */}
            {drawerTab === 'construccion' && (
              <div className="flex flex-col gap-3">
                {isObserverOnly && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-cyan-500/50 bg-cyan-950/35 p-2.5 text-[11px] text-cyan-100">
                    <span>
                      Estás en rol <strong>Observador</strong>. Activa Editor para colocar piezas manualmente.
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsObserverOnly(false)}
                      className="rounded border border-amber-400 bg-amber-950/70 px-2.5 py-1 font-semibold text-amber-200 cursor-pointer"
                    >
                      Activar Editor
                    </button>
                  </div>
                )}

                <div className="flex flex-col gap-2 rounded-md border border-slate-800 bg-[#081022] p-2.5">
                  <span className="text-xs font-semibold text-cyan-300">
                    1. Pieza y Unión Precisa
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {ALL_OBJECT_OPTIONS.map((item) => {
                      const selected = selectedObject === item.kind;
                      return (
                        <button
                          key={item.kind}
                          type="button"
                          onClick={() => handleSelectObjectKind(item.kind)}
                          className={`rounded border px-2 py-1 text-[11px] font-semibold cursor-pointer ${
                            selected
                              ? 'border-cyan-400 bg-cyan-950/70 text-white'
                              : 'border-slate-700 bg-[#0c1833] text-slate-300'
                          }`}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                  </div>

                  {!isObserverOnly && (
                    <div className="flex flex-wrap gap-1 border-t border-slate-800 pt-2">
                      {ALL_OBJECT_OPTIONS.map((item) => (
                        <button
                          key={`ahead-${item.kind}`}
                          type="button"
                          onClick={() => handleSpawnAhead(item.kind)}
                          className="rounded border border-slate-700 bg-[#0b152a] px-2 py-0.5 text-[10px] text-cyan-200 hover:border-cyan-400 cursor-pointer"
                        >
                          + {item.short} aquí
                        </button>
                      ))}
                    </div>
                  )}

                  {selectedObject === 'muro' &&
                    activeItems.some((it) => it.kind === 'muro') && (
                      <div className="flex flex-wrap gap-1 border-t border-slate-800 pt-2">
                        <button
                          type="button"
                          onClick={() => handleSnapToLastWall('straight')}
                          className="flex items-center gap-1 rounded border border-emerald-500/50 bg-emerald-950/45 px-2 py-1 text-[10px] text-emerald-200 cursor-pointer"
                        >
                          <Link2 className="h-3 w-3" />
                          <span>Juntar +5m</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSnapToLastWall('corner-left')}
                          className="flex items-center gap-1 rounded border border-slate-700 bg-[#0b152a] px-2 py-1 text-[10px] text-slate-200 cursor-pointer"
                        >
                          <CornerDownRight className="h-3 w-3" />
                          <span>+90°</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSnapToLastWall('corner-right')}
                          className="flex items-center gap-1 rounded border border-slate-700 bg-[#0b152a] px-2 py-1 text-[10px] text-slate-200 cursor-pointer"
                        >
                          <CornerDownRight className="h-3 w-3" />
                          <span>−90°</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSnapToLastWall('opposite')}
                          className="rounded border border-slate-700 bg-[#0b152a] px-2 py-1 text-[10px] text-slate-300 cursor-pointer"
                        >
                          Otro extremo
                        </button>
                      </div>
                    )}

                  {selectedObject === 'techo' && (
                    <div className="flex flex-wrap gap-1 border-t border-slate-800 pt-2 text-[10px]">
                      <button
                        type="button"
                        onClick={() => handleToggleRoofMode('pilares')}
                        className={`rounded border px-2 py-0.5 cursor-pointer ${
                          roofPlacementMode === 'pilares'
                            ? 'border-sky-400 bg-sky-950/65 text-white'
                            : 'border-slate-700 bg-[#0b152a] text-slate-300'
                        }`}
                      >
                        Con pilares (0 m)
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleRoofMode('sobre-muros')}
                        className={`rounded border px-2 py-0.5 cursor-pointer ${
                          roofPlacementMode === 'sobre-muros'
                            ? 'border-amber-400 bg-amber-950/65 text-white'
                            : 'border-slate-700 bg-[#0b152a] text-slate-300'
                        }`}
                      >
                        Sobre muros (3.3 m)
                      </button>
                      {activeItems.some((it) => it.kind === 'muro') && (
                        <button
                          type="button"
                          onClick={() => handleSnapRoof('last-wall')}
                          className="rounded border border-amber-500/50 bg-amber-950/40 px-2 py-0.5 text-amber-200 cursor-pointer"
                        >
                          Centrar muro
                        </button>
                      )}
                      {activeItems.some((it) => it.kind === 'techo') && (
                        <button
                          type="button"
                          onClick={() => handleSnapRoof('last-roof')}
                          className="rounded border border-emerald-500/50 bg-emerald-950/45 px-2 py-0.5 text-emerald-200 cursor-pointer"
                        >
                          Juntar techo
                        </button>
                      )}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-1.5 border-t border-slate-800 pt-2">
                    <span className="text-[10px] text-emerald-300">
                      {snapStatus ? `✓ ${snapStatus}` : 'Edición precisa 3D'}
                    </span>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={handleUndoObject}
                        disabled={placedCount === 0}
                        className="flex items-center gap-1 rounded border border-slate-700 bg-[#0b152a] px-2 py-1 text-[10px] text-slate-300 disabled:opacity-40 cursor-pointer"
                      >
                        <Undo2 className="h-3 w-3" />
                        <span>Deshacer</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleClearObjects}
                        disabled={placedCount === 0 && !rulerPoints.a}
                        className="flex items-center gap-1 rounded border border-rose-500/40 bg-rose-950/35 px-2 py-1 text-[10px] text-rose-200 disabled:opacity-40 cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" />
                        <span>Limpiar</span>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2 rounded-md border border-slate-800 bg-[#081022] p-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="text-xs font-semibold text-amber-300">
                      2. Coordenadas Exactas
                    </span>
                    <div className="flex flex-wrap gap-1 text-[10px]">
                      <button
                        type="button"
                        onClick={() => setAutoJoin((a) => !a)}
                        className={`rounded border px-1.5 py-0.5 cursor-pointer ${
                          autoJoin
                            ? 'border-emerald-400 bg-emerald-950/60 text-emerald-200'
                            : 'border-slate-700 bg-[#0b152a] text-slate-400'
                        }`}
                      >
                        Imán
                      </button>
                      <button
                        type="button"
                        onClick={() => setSnapToGrid((s) => !s)}
                        className={`rounded border px-1.5 py-0.5 cursor-pointer ${
                          snapToGrid
                            ? 'border-cyan-400 bg-cyan-950/60 text-cyan-200'
                            : 'border-slate-700 bg-[#0b152a] text-slate-400'
                        }`}
                      >
                        0.5 m
                      </button>
                      <button
                        type="button"
                        onClick={() => setPlaceOnTap((p) => !p)}
                        className={`rounded border px-1.5 py-0.5 cursor-pointer ${
                          placeOnTap
                            ? 'border-amber-400 bg-amber-950/60 text-amber-200'
                            : 'border-slate-700 bg-[#0b152a] text-slate-300'
                        }`}
                      >
                        {placeOnTap ? 'Toque: Colocar' : 'Toque: Elegir'}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[10px]">
                    <label className="flex flex-col gap-1 text-slate-300">
                      <span className="flex justify-between tabular-nums">
                        <span>X</span>
                        <strong className="text-cyan-300">
                          {targetPos.x.toFixed(1)} m
                        </strong>
                      </span>
                      <input
                        type="range"
                        className="sci-range"
                        min={-ARENA_MAX_X}
                        max={ARENA_MAX_X}
                        step={snapToGrid ? 0.5 : 0.1}
                        value={targetPos.x}
                        onChange={(e) =>
                          updateTargetOrEditingItem((p) => ({
                            ...p,
                            x: Number(e.target.value),
                          }))
                        }
                      />
                    </label>
                    <label className="flex flex-col gap-1 text-slate-300">
                      <span className="flex justify-between tabular-nums">
                        <span>Z</span>
                        <strong className="text-cyan-300">
                          {targetPos.z.toFixed(1)} m
                        </strong>
                      </span>
                      <input
                        type="range"
                        className="sci-range"
                        min={-ARENA_MAX_Z}
                        max={ARENA_MAX_Z}
                        step={snapToGrid ? 0.5 : 0.1}
                        value={targetPos.z}
                        onChange={(e) =>
                          updateTargetOrEditingItem((p) => ({
                            ...p,
                            z: Number(e.target.value),
                          }))
                        }
                      />
                    </label>
                    <label className="flex flex-col gap-1 text-slate-300">
                      <span className="flex justify-between tabular-nums">
                        <span>Rotación</span>
                        <strong className="text-amber-300">
                          {Math.round(targetPos.rotDeg)}°
                        </strong>
                      </span>
                      <input
                        type="range"
                        className="sci-range"
                        min={0}
                        max={345}
                        step={15}
                        value={normalizeDeg(targetPos.rotDeg)}
                        onChange={(e) =>
                          updateTargetOrEditingItem((p) => ({
                            ...p,
                            rotDeg: Number(e.target.value),
                          }))
                        }
                      />
                    </label>
                    {selectedObject === 'techo' && (
                      <label className="flex flex-col gap-1 text-slate-300">
                        <span className="flex justify-between tabular-nums">
                          <span>Altura Y</span>
                          <strong className="text-sky-300">
                            {targetPos.y.toFixed(1)} m
                          </strong>
                        </span>
                        <input
                          type="range"
                          className="sci-range"
                          min={0}
                          max={12}
                          step={0.1}
                          value={targetPos.y}
                          onChange={(e) =>
                            updateTargetOrEditingItem((p) => ({
                              ...p,
                              y: Number(e.target.value),
                            }))
                          }
                        />
                      </label>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={handleGrabForwardSpot}
                      className="flex items-center gap-1 rounded border border-slate-700 bg-[#0b152a] px-2 py-1 text-[10px] text-slate-200 cursor-pointer"
                    >
                      <MapPin className="h-3 w-3 text-amber-400" />
                      <span>Frente a mí</span>
                    </button>
                    {editingItemId ? (
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={handleDeleteEditingItem}
                          className="rounded border border-rose-500/50 bg-rose-950/50 px-2 py-1 text-[10px] text-rose-200 cursor-pointer"
                        >
                          Eliminar
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingItemId(null);
                            setSnapStatus(null);
                          }}
                          className="flex items-center gap-1 rounded border border-emerald-400 bg-emerald-950/75 px-2.5 py-1 text-[11px] font-semibold text-white cursor-pointer"
                        >
                          <Check className="h-3 w-3" />
                          <span>Listo</span>
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={isObserverOnly}
                        onClick={() =>
                          handlePlaceAtExactSpot(
                            selectedObject,
                            targetPos.x,
                            targetPos.y,
                            targetPos.z,
                            targetPos.rotDeg
                          )
                        }
                        className="flex items-center gap-1 rounded border border-cyan-400 bg-cyan-950/75 px-2.5 py-1 text-[11px] font-semibold text-white disabled:opacity-40 cursor-pointer"
                      >
                        <Crosshair className="h-3 w-3" />
                        <span>Ubicar pieza</span>
                      </button>
                    )}
                  </div>
                </div>

                {activeItems.length > 0 && (
                  <div className="flex flex-wrap gap-1 rounded-md border border-slate-800 bg-[#081022] p-2 text-[10px]">
                    {activeItems.map((it, idx) => {
                      const short =
                        ALL_OBJECT_OPTIONS.find((o) => o.kind === it.kind)
                          ?.short ?? it.kind;
                      const active = editingItemId === it.id;
                      return (
                        <button
                          key={it.id}
                          type="button"
                          onClick={() =>
                            active
                              ? setEditingItemId(null)
                              : handleSelectItemForEdit(it)
                          }
                          className={`rounded border px-2 py-0.5 tabular-nums cursor-pointer ${
                            active
                              ? 'border-amber-400 bg-amber-950/70 text-amber-200'
                              : 'border-slate-700 bg-[#0b152a] text-slate-300'
                          }`}
                        >
                          #{idx + 1} {short}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TAB: TERRENO, COLISEO & CIELO 3D */}
            {drawerTab === 'terreno' && (
              <div className="flex flex-col gap-3">
                <div className="flex flex-col gap-2 rounded-md border border-slate-800 bg-[#081022] p-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-emerald-300">
                      Capas de Suelo ({currentFloor.label})
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowMetricGrid((g) => !g)}
                      className={`flex items-center gap-1 rounded border px-2 py-0.5 text-[10px] cursor-pointer ${
                        showMetricGrid
                          ? 'border-cyan-400 bg-cyan-950/60 text-cyan-200'
                          : 'border-slate-700 bg-[#0b152a] text-slate-300'
                      }`}
                    >
                      <Grid3x3 className="h-3 w-3" />
                      <span>Rejilla 3D</span>
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {FLOOR_PRESETS.map((floor) => (
                      <button
                        key={floor.id}
                        type="button"
                        onClick={() => handleSelectFloor(floor.id)}
                        className={`flex items-center gap-1.5 rounded border px-2 py-1 text-[11px] cursor-pointer ${
                          activeConfig.floor === floor.id
                            ? 'border-emerald-400 bg-emerald-950/60 font-semibold text-white'
                            : 'border-slate-700 bg-[#0a1326] text-slate-300'
                        }`}
                      >
                        <span
                          className="h-2 w-2 rounded-sm"
                          style={{ backgroundColor: floor.swatch }}
                        />
                        <span>{floor.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-2 rounded-md border border-slate-800 bg-[#081022] p-2.5">
                  <span className="text-xs font-semibold text-amber-300">
                    Coliseo y Cielo HD
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {COLISEUM_PRESETS.map((col) => (
                      <button
                        key={col.id}
                        type="button"
                        onClick={() => handleSelectColiseum(col.id)}
                        className={`flex items-center gap-1 rounded border px-2 py-1 text-[11px] cursor-pointer ${
                          activeConfig.coliseum === col.id
                            ? 'border-amber-400 bg-amber-950/55 font-semibold text-white'
                            : 'border-slate-700 bg-[#0a1326] text-slate-300'
                        }`}
                      >
                        <Building2 className="h-3 w-3" />
                        <span>{col.label}</span>
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-1.5 border-t border-slate-800 pt-2">
                    {SKY_PRESETS.map((sky) => (
                      <button
                        key={sky.id}
                        type="button"
                        onClick={() => handleSelectSky(sky.id)}
                        className={`flex items-center gap-1.5 rounded border px-2 py-1 text-[11px] cursor-pointer ${
                          activeConfig.sky === sky.id
                            ? 'border-cyan-400 bg-cyan-950/60 font-semibold text-white'
                            : 'border-slate-700 bg-[#0a1326] text-slate-300'
                        }`}
                      >
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: sky.swatch }}
                        />
                        <span>{sky.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB: OBSERVADOR, ZOOM ÓPTICO, ALTURAS, LÁSER Y PNG */}
            {drawerTab === 'observador' && (
              <div className="flex flex-col gap-3">
                <div className="flex flex-col gap-2 rounded-md border border-slate-800 bg-[#081022] p-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-cyan-300">
                      Zoom Teleobjetivo ({activeConfig.zoom.toFixed(2)}×)
                    </span>
                    <span className="text-[10px] text-slate-400 tabular-nums">
                      FOV{' '}
                      {Math.round(
                        THREE.MathUtils.clamp(
                          BASE_FOV / activeConfig.zoom,
                          6.5,
                          105
                        )
                      )}
                      °
                    </span>
                  </div>
                  <input
                    type="range"
                    className="sci-range"
                    min={MIN_ZOOM}
                    max={MAX_ZOOM}
                    step={0.1}
                    value={activeConfig.zoom}
                    onChange={(e) =>
                      updateCurrentConfig((prev) => ({
                        ...prev,
                        zoom: clampZoom(Number(e.target.value)),
                      }))
                    }
                  />
                  <div className="flex flex-wrap gap-1">
                    {ZOOM_PRESETS.map((z) => (
                      <button
                        key={z}
                        type="button"
                        onClick={() => handleSetZoomExact(z)}
                        className={`flex-1 rounded border py-1 text-[10px] tabular-nums cursor-pointer ${
                          Math.abs(activeConfig.zoom - z) < 0.2
                            ? 'border-cyan-400 bg-cyan-950/70 font-semibold text-white'
                            : 'border-slate-700 bg-[#0b152a] text-slate-300'
                        }`}
                      >
                        {z}×
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-2 rounded-md border border-slate-800 bg-[#081022] p-2.5 text-[11px]">
                  <span className="font-semibold text-violet-300">
                    Altura y Velocidad de Desplazamiento
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {EYE_HEIGHT_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setEyeHeight(opt.value)}
                        className={`rounded border px-2 py-1 text-[10px] tabular-nums cursor-pointer ${
                          eyeHeight === opt.value
                            ? 'border-cyan-400 bg-cyan-950/65 font-semibold text-white'
                            : 'border-slate-700 bg-[#0b152a] text-slate-300'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-1 border-t border-slate-800 pt-2">
                    {WALK_SPEED_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setWalkSpeed(opt.value)}
                        className={`rounded border px-2 py-1 text-[10px] tabular-nums cursor-pointer ${
                          walkSpeed === opt.value
                            ? 'border-amber-400 bg-amber-950/60 font-semibold text-white'
                            : 'border-slate-700 bg-[#0b152a] text-slate-300'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                    {CAMERA_SPEED_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setCameraSpeed(opt.value)}
                        className={`rounded border px-2 py-1 text-[10px] tabular-nums cursor-pointer ${
                          cameraSpeed === opt.value
                            ? 'border-violet-400 bg-violet-950/65 font-semibold text-white'
                            : 'border-slate-700 bg-[#0b152a] text-slate-300'
                        }`}
                      >
                        Giro {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 rounded-md border border-slate-800 bg-[#081022] p-2.5 text-[11px]">
                  <button
                    type="button"
                    onClick={handleMarkRulerPoint}
                    className="flex items-center gap-1 rounded border border-amber-500/60 bg-amber-950/45 px-2.5 py-1 text-amber-200 cursor-pointer"
                  >
                    <Ruler className="h-3.5 w-3.5" />
                    <span>
                      {!rulerPoints.a || rulerPoints.b
                        ? 'Láser A'
                        : 'Láser B'}
                      {measuredDist !== null
                        ? ` (${measuredDist.toFixed(1)}m)`
                        : ''}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCapturePng}
                    className="flex items-center gap-1 rounded border border-emerald-500/50 bg-emerald-950/40 px-2.5 py-1 text-emerald-200 cursor-pointer"
                  >
                    <Camera className="h-3.5 w-3.5" />
                    <span>PNG</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleResetView}
                    className="flex items-center gap-1 rounded border border-slate-700 bg-[#0b152a] px-2.5 py-1 text-slate-200 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Centrar</span>
                  </button>
                </div>
              </div>
            )}

            {/* TAB: CAMBIO RÁPIDO DE ESTADIO & BITÁCORA */}
            {drawerTab === 'estadios' && (
              <div className="flex flex-col gap-3">
                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                  {STADIUM_ROOM_IDS.map((id) => {
                    const m = ROOM_METADATA[id];
                    const isCurrent = id === stadiumId;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => onSelectRoom(id)}
                        className={`rounded border px-2.5 py-1.5 text-center text-xs cursor-pointer ${
                          isCurrent
                            ? 'border-amber-400/75 bg-amber-950/45 font-semibold text-amber-200'
                            : 'border-slate-700 bg-[#081022] text-slate-200 hover:border-amber-400/50'
                        }`}
                      >
                        {m.shortTitle}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => onSelectRoom('mecanica')}
                    className="rounded border border-cyan-500/45 bg-cyan-950/35 px-2.5 py-1.5 text-center text-xs font-medium text-cyan-200 hover:bg-cyan-900/45 cursor-pointer"
                  >
                    ← Experimentación
                  </button>
                </div>

                <PhysicsLogPanel
                  logs={logs}
                  title={`Registro · Estadio ${meta.num}`}
                />
              </div>
            )}
          </div>
        </aside>
      )}

      {/* Subtle Bottom-Left Live Coordinate Chip (Does not obstruct view) */}
      <div className="pointer-events-none absolute bottom-3 left-3 z-10 flex flex-wrap items-center gap-2 rounded-lg border border-slate-700/75 bg-[#040814]/88 px-2.5 py-1 font-mono text-[10px] text-slate-300 tabular-nums">
        <span className="font-semibold text-amber-300">Estadio {meta.num}</span>
        <span className="text-slate-600">·</span>
        <span>
          X:{playerHud.x.toFixed(1)} Z:{playerHud.z.toFixed(1)} m
        </span>
        <span className="text-slate-600">·</span>
        <span>{playerHud.headingDeg}°</span>
        <span className="text-slate-600">·</span>
        <span className="text-pink-300">{activeNodes.length} nodos</span>
        <span className="text-slate-600">·</span>
        <span className="text-amber-300">{activeDones.length} dones</span>
      </div>
    </div>
  );
}


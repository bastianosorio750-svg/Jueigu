import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { UnifiedCommandCenter } from './UnifiedCommandCenter';
import { TopTelemetryBar } from './TopTelemetryBar';
import { EdgeMenuRails } from './EdgeMenuRails';
import { MobileGameDock } from './MobileGameDock';
import { MusicPlayerWidget } from './MusicPlayerWidget';
import { StadiumCardDuelPanel } from './StadiumCardDuelPanel';
import {
  CardDuelState,
  advanceToNextPlayerRound,
  createInitialCardDuelState,
  endPlayerTurnToEnemy,
  resolveCardPlay,
} from '../utils/stadiumCardDuel';
import {
  BrainCircuit,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cloud,
  Compass,
  Cpu,
  Crosshair,
  Crown,
  Eye,
  Hammer,
  Hand,
  Handshake,
  Link2,
  Map as MapIcon,
  Music,
  Pencil,
  Pickaxe,
  RotateCw,
  Route,
  Save,
  ScrollText,
  Send,
  Shield,
  Sparkles,
  Store,
  Sun,
  Swords,
  Ticket,
  UserPlus,
  Volume2,
  VolumeX,
  Wallet,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import {
  AiDirectorMood,
  AiWorldDirectorDecision,
  AiWorldDirectorStatePayload,
  consultAiWorldDirector,
} from '../utils/aiWorldDirector';
import {
  GeminiPersonalOption,
  GlobalQuadAtlasSnapshot,
  GuideNewsEntry,
  GuideSubTab,
  QuadOccupancyEntry,
} from './GuiaPersonalPanel';
import {
  ReincarnationCouncilModal,
  ReincarnationCouncilTab,
} from './ReincarnationCouncilModal';
import {
  GladiatorTacticalOrder,
  StadiumBetSlip,
  StadiumChallengeModal,
  getWeaponBaseCoinPrice,
} from './StadiumChallengeModal';
import {
  GlobalEconomicNetworkStats,
  StructureHubTab,
  SynthesisMatrixModal,
} from './SynthesisMatrixModal';
import {
  CONSTRUCTION_MARKET_CATALOG,
  ConstructionMarketItemSpec,
  RoadConstructionMarketModal,
  RoadMarketPurchaseEntry,
  computeRoadLogisticsDiscountPct,
  computeRoadMaterialCost,
} from './RoadConstructionMarketModal';
import { GeminiLiveVoiceHub } from './GeminiLiveVoiceHub';
import {
  LiveFunctionCall,
  LiveToolExecResult,
  MultiplayerDuelState,
  SweepWaypointReport,
  useGeminiLiveSession,
} from '../hooks/useGeminiLiveSession';
import { MiniatureFloatingRoomModal } from './MiniatureFloatingRoomModal';
import {
  CaravanLiveStats,
  DonesRateStats,
  KingdomWallLiveStats,
  KingdomWallSummaryItem,
} from './FloatingStatsPanel';
import {
  GlobalBankStandingEntry,
  GlobalKingdomEntry,
  GlobalTopNodeEntry,
  KingdomPlayStyle,
} from './GlobalUI';
import { GuardAssignment } from './KingdomManagementPanel';
import {
  ActiveEnvoyMissionUi,
  KingdomPersonalPreference,
  SmartNpcHabit,
  SmartNpcMind,
  TreatyConversationRecord,
  buildDefaultKingdomPreference,
  getEnvoyProfessionBonus,
  loadKingdomPreferences,
  loadSmartNpcs,
  loadTreatyTalks,
  saveKingdomPreferences,
  saveSmartNpcs,
  saveTreatyTalks,
} from '../utils/envoyTreatyMind';
import {
  DiplomaticProposalType,
  PROPOSAL_TYPE_LABELS,
} from '../utils/diplomacySimulator';
import {
  ACTION_LABELS,
  AUTOPILOT_RULES,
  AiAutoPilotActionType,
  AiAutoPilotTurnRecord,
  AiGuideMood,
  AiGuideNpcState,
  GuideRulesContext,
  computeLegalGuideActions,
  loadAutoPilotLog,
  loadGuideNpc,
  saveAutoPilotLog,
  saveGuideNpc,
} from '../utils/aiGuideNpc';
import {
  playSfxArenaFanfare,
  playSfxCardCombo,
  playSfxPersuasionChime,
  playSfxTreatyBell,
} from '../utils/audio';
import {
  BANCO_PAZ_DIPLOMA_DONES_COST,
  FLOATING_CITY_DONES_COST,
  FLOATING_CITY_MAX_TICKET_AUQ,
  FLOATING_CITY_MIN_TICKET_AUQ,
  FLOATING_CITY_RESOURCE_COST,
  FloatingCity3DHandles,
  FloatingCityRecord,
  MiniatureRoomState,
  PLAYER_INITIAL_DONES_TREASURY,
  buildFloatingCity3DMesh,
  buildFloatingCityPurchaseDelta,
  canOwnerAcquireFloatingCity,
  createPresetMiniatureRoom,
  getFloatingCityMissingResources,
} from '../utils/floatingCities';
import {
  LogEntry,
  LogLevel,
  ROOM_METADATA,
  SKY_PRESETS,
  SkyPresetId,
} from '../types/lab';
import {
  CharacterAction,
  CharacterGender,
  CharacterPersonality,
  CharacterPersonalityKey,
  DimensionStadiumParts,
  DonMeshParts,
  KingdomCapitalDomeParts,
  LegendaryRelicMeshParts,
  NucleusVaultParts,
  ReincarnationFountainMeshParts,
  buildDimensionStadiumMesh,
  buildDon50Mesh,
  buildEmbassyMesh,
  buildInstitutionalBankMesh,
  buildKingdomCapitalDomeMesh,
  buildKingdomWallCordon,
  buildLegendaryRelicMesh,
  buildNucleusVaultMesh,
  buildPlaceableObject,
  buildReincarnationFountainMesh,
  createNodePersonality,
  createWorldTagTexture,
  detectSoftwareWebGL,
  pickCharacterKnowledgeAndTastes,
  pickDefaultCharacterName,
} from '../utils/stadium3d';
import {
  InstancedKingdomLayer,
  InstancedKingdomRecord,
  InstancedResourceLayer,
  SpatialHashGrid,
  VirtualNodeView,
  VirtualizedNodeCrowdLayer,
  generateUniqueKingdomName,
} from '../utils/worldInstancing';
import {
  assignBankId,
  assignCardNumber,
  evaluateFreeDialogue,
} from '../utils/diplomacyLore';
import {
  BANK_CATALOG,
  BankId,
  INITIAL_NODE_FOOD,
  INITIAL_NODE_WOOD,
  InstitutionalBankKind,
  MAIN_STRUCTURE_SPECS,
  MainStructureKind,
  NodeProfessionKey,
  PROFESSION_CATALOG,
  getBankSpec,
  getCardTierInfo,
  getInstitutionalBankSpec,
  getProfessionSpec,
  isInstitutionalBankKind,
} from '../utils/techTree';
import {
  ARMOR_TIERS,
  BANK_PURCHASABLE_NODES,
  BankPurchasableNodeSpec,
  DON_50_CATALOG,
  DimensionStadiumSpec,
  GatherFocusKey,
  INITIAL_TECH_LEVELS,
  LIMITED_INITIAL_DONES,
  LIMITED_INITIAL_PAZ_COINS,
  LIMITED_STARTING_RESOURCES,
  NodeBattleLoadout,
  PLAYER_UNLIMITED_PAZ_COINS,
  PLAYER_UNLIMITED_RESOURCES,
  RESOURCE_SPECS,
  SCIENTIFIC_WEAPONS,
  STADIUM_ARENAS_CATALOG,
  ScientificResourceKey,
  ScientificResources,
  SpecialDonAbilitySpec,
  Tech100Spec,
  TechLevelsMap,
  computeQuantumBonuses,
  computeResourceStorageCaps,
  selectPreferredBattleLoadout,
} from '../utils/quantumTech100';
import {
  DirectAllocationTier,
  DirectCommandExecutionResult,
  DirectCommandSpec,
  DirectObjectiveType,
  buildDirectCommandSpec,
  canAffordDirectCost,
  formatDirectCostCompact,
} from '../utils/directCommands';
import {
  AETER_BANKS,
  AETER_CHRONICLES,
  AETER_WORLD_EVENTS,
  AeterBankInfluenceMap,
  AeterBankKey,
  AeterChronicleSpec,
  CONQUEROR_ALIGNMENTS,
  ConquerorAlignmentId,
  INITIAL_AETER_BANK_INFLUENCE,
  computeAeterBankBonuses,
  getAlignmentDoctrine,
} from '../utils/aeterChronicles';
import {
  INITIAL_WALLET_POCKETS,
  KINGDOM_ACHIEVEMENTS,
  KingdomAchievementIconKey,
  KingdomAchievementSpec,
  ResourceDeltaNotification,
  WALLET_PURPOSE_OPTIONS,
  WalletDestinationPurpose,
  WalletPocket,
  WalletPocketId,
  getWalletPurposeSpec,
} from '../utils/kingdomAchievements';
import {
  DynamicMarketState,
  DynamicMarketTransaction,
  NPC_ARTISAN_ITEMS,
  NpcArtisanItemId,
  NpcArtisanListing,
  createInitialDynamicMarket,
  getNpcArtisanItemSpec,
  pickNpcTastesAndGoods,
  recomputeMarketPrice,
} from '../utils/dynamicMarket';
import {
  COUNCIL_ORACLES,
  CouncilBankKey,
  CouncilDonRanks,
  CouncilEventCategory,
  CouncilMessageEntry,
  FallenNodeSnapshot,
  INITIAL_COUNCIL_RANKS,
  REINCARNATION_DONES_COST,
  REINCARNATION_FOUNTAINS,
  REINCARNATION_MIN_ALLIES,
  REINCARNATION_ORICALCO_COST,
  ReincarnationFountainSpec,
  VendettaCycleRecord,
  computeCouncilStadiumBonuses,
} from '../utils/consejoReincarnation';
import {
  QUANTUM_QUALITY_MODES,
  QuantumFrameOptimizer,
  QuantumFrameState,
  QuantumProcessorCoreParts,
  QuantumQualityMode,
  animateQuantumProcessor,
  buildQuantumProcessorCoreMesh,
  createAtmosphericSkyMaterial,
  createMedievalGroundPbrMaps,
} from '../utils/quantumProcessor';
import {
  ConstructionParticleSystem,
  DrawnWallEntity,
  InstancedVehicleLayer,
  ROAD_FORTIFICATION_TIERS,
  RoadPoint2D,
  VEHICLE_FACTIONS,
  VehicleFactionId,
  WALL_FORTIFICATION_TIERS,
  buildCurvedRoadMesh,
  buildDirectRouteMesh,
  buildSmartWallMesh,
  canAffordCost,
  computeDirectRouteConversionCost,
  computeDrawnRoadCost,
  computeDrawnWallCost,
  createMessengerMesh,
  formatResourceCostText,
  getVehicleFactionSpec,
  negateCost,
  pointToPolylineDistance,
  smoothAndRepairRoadPath,
} from '../utils/roadsAndVehicles';
import { createHorizonScenerySystem } from '../utils/horizonScenery';
import {
  createGlobeTerrainSystem,
  getSolidSurfaceCeiling,
  getTerrainElevation,
  getTerrainMoisture,
  getTerrainSlope,
  sampleGlobeBiome,
} from '../utils/globeTerrain';

interface GlobalMapRoomProps {
  logs: LogEntry[];
  initialNodeCount: number;
  regenerateSignal: number;
  defaultProfession: NodeProfessionKey;
  onChangeInitialNodeCount?: (count: number) => void;
  onRegenerateWorld?: () => void;
  onOpenLore?: () => void;
  onAppendLog: (msg: string, level?: LogLevel) => void;
}

type UnifiedMenuId =
  | 'inicio'
  | 'reino'
  | 'economia'
  | 'mundo'
  | 'estadios'
  | 'ia-voz'
  | 'sistema';

type CameraStyleId = 'primera-persona' | 'tactica-orbital' | 'cenital-edicion';
type TouchActionMode =
  | 'rts'
  | 'caja-rts'
  | 'agarrar-obra'
  | 'trazar-carretera'
  | 'trazar-muro'
  | 'rotar';

interface FirstPersonGazeAction {
  id: string;
  label: string;
  tone?: 'amber' | 'cyan' | 'emerald' | 'rose';
}

interface FirstPersonGazeInspect {
  key: string;
  category: string;
  title: string;
  subtitle: string;
  details: string[];
  distanceM: number | null;
  coordsText: string | null;
  isStructure: boolean;
  targetKind: string;
  targetId?: string;
  bankKind?: InstitutionalBankKind;
  actions: FirstPersonGazeAction[];
}

interface SelectedStructureSnapshot {
  id: string;
  kind: MainStructureKind | 'embajada' | 'carretera';
  label: string;
  x: number;
  z: number;
  rotYDeg: number;
  ownerName: string;
  isPlayerOwned: boolean;
  tollsCollected?: number;
  passesCount?: number;
  connectedTargets?: string[];
  fortificationLevel?: number;
  isFunctional?: boolean;
}

type CompetitionDomain =
  | 'global'
  | 'combate'
  | 'dones'
  | 'construccion'
  | 'economia'
  | 'ciencia';

type KingdomRank = 'sin-reino' | 'rey' | 'mando' | 'especialista' | 'peon';

const WORLD_SIZE = 100000;
const WORLD_HALF = WORLD_SIZE / 2;
const MAP_QUAD_SIZE = 500;
const MAP_QUADS_PER_AXIS = WORLD_SIZE / MAP_QUAD_SIZE; // 200
const MAP_TOTAL_QUADS = MAP_QUADS_PER_AXIS * MAP_QUADS_PER_AXIS; // 40,000 cuadros
const RENDER_RADIUS = 1350;
const RENDER_RADIUS_SQ = RENDER_RADIUS * RENDER_RADIUS;

const AETER_CINEMATIC_SHADER = {
  uniforms: {
    tDiffuse: { value: null },
    uVignette: { value: 0.28 },
    uWarmGoldTint: { value: 0.045 },
    uCoolShadowTint: { value: 0.045 },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float uVignette;
    uniform float uWarmGoldTint;
    uniform float uCoolShadowTint;
    varying vec2 vUv;
    void main() {
      vec4 base = texture2D(tDiffuse, vUv);
      vec3 col = base.rgb;
      float luma = dot(col, vec3(0.299, 0.587, 0.114));
      vec3 shadowColor = vec3(0.06, 0.14, 0.28);
      vec3 highlightColor = vec3(1.0, 0.86, 0.58);
      col = mix(col, col + shadowColor * uCoolShadowTint, clamp(1.0 - luma * 1.6, 0.0, 1.0));
      col = mix(col, col + highlightColor * uWarmGoldTint, smoothstep(0.45, 0.95, luma));
      vec2 centered = vUv - vec2(0.5);
      float dist = dot(centered, centered);
      float vig = clamp(1.0 - dist * uVignette * 2.1, 0.62, 1.0);
      col *= vig;
      gl_FragColor = vec4(col, base.a);
    }
  `,
};

// 1 Estadio por cada 1,000 cuadros (40,000 / 1,000 = 40 Estadios distribuidos en todo el mapa)
const FULL_STADIUM_CATALOG: DimensionStadiumSpec[] = (() => {
  const result: DimensionStadiumSpec[] = [...STADIUM_ARENAS_CATALOG];
  const styles: DimensionStadiumSpec['style'][] = [
    'romano',
    'moderno',
    'futurista',
    'anfiteatro',
    'supremo',
  ];
  const accents: { hex: number; css: string }[] = [
    { hex: 0x38bdf8, css: '#38bdf8' },
    { hex: 0xfbbf24, css: '#fbbf24' },
    { hex: 0x2dd4bf, css: '#2dd4bf' },
    { hex: 0xc084fc, css: '#c084fc' },
    { hex: 0xf43f5e, css: '#fb7185' },
  ];
  const totalRequired = Math.floor(MAP_TOTAL_QUADS / 1000); // 40 Estadios exactos
  for (let i = STADIUM_ARENAS_CATALOG.length; i < totalRequired; i += 1) {
    const idx = i + 1;
    const seq = i - STADIUM_ARENAS_CATALOG.length;
    const goldenAng = idx * 2.399963 + 0.31;
    const dist =
      seq < 4
        ? 850 + seq * 340
        : seq < 14
          ? 2400 + (seq - 4) * 1450
          : 17500 + (seq - 14) * 1350;
    const rawX = Math.cos(goldenAng) * dist;
    const rawZ = Math.sin(goldenAng) * dist;
    const clampedX = Math.max(
      -WORLD_HALF + 900,
      Math.min(WORLD_HALF - 900, Math.round(rawX / 50) * 50)
    );
    const clampedZ = Math.max(
      -WORLD_HALF + 900,
      Math.min(WORLD_HALF - 900, Math.round(rawZ / 50) * 50)
    );
    const tier = ((i % 5) + 1) as 1 | 2 | 3 | 4 | 5;
    const accent = accents[i % accents.length];
    const baseSpec = STADIUM_ARENAS_CATALOG[tier - 1];
    result.push({
      id: `estadio-sector-${idx}`,
      tier,
      name: `Estadio ${String(idx).padStart(2, '0')} · Sector ${Math.round(clampedX / 1000)},${Math.round(clampedZ / 1000)}`,
      subtitle: `Coliseo Regional Cuadro ${idx * 1000} · Nivel ${tier}`,
      style: styles[i % styles.length],
      x: clampedX,
      z: clampedZ,
      accentHex: accent.hex,
      accentCss: accent.css,
      guardianName: `Custodio Sectorial ${idx}`,
      guardianTitle: baseSpec.guardianTitle,
      guardianHp: baseSpec.guardianHp + (seq % 3) * 35,
      guardianAtk: baseSpec.guardianAtk + (seq % 3) * 4,
      rewards: { ...baseSpec.rewards },
    });
  }
  return result;
})();

const SPEED_PRESETS = [
  { label: '25 m/s', value: 25, desc: 'Observación local' },
  { label: '180 m/s', value: 180, desc: 'Crucero de sector' },
  { label: '1,200 m/s', value: 1200, desc: 'Vuelo regional' },
  { label: '4,000 m/s', value: 4000, desc: 'Hipersalto 100k' },
] as const;

const KINGDOM_NAMES = [
  'Reino de Aéter',
  'Soberanía Solar',
  'Bastión Cuántico',
  'Dominio Oricalco',
  'Corona del Vacío',
  'Ciudadela Fractal',
  'Imperio Crystalline',
  'Pacto Estelar',
  'Liga del Horizonte',
  'Trono de Diamantix',
  'Hermandad del Núcleo',
  'Dominio de Oricalia',
];

const KINGDOM_PALETTE = [
  { css: '#22d3ee', hex: 0x22d3ee },
  { css: '#fbbf24', hex: 0xfbbf24 },
  { css: '#34d399', hex: 0x34d399 },
  { css: '#c084fc', hex: 0xc084fc },
  { css: '#fb7185', hex: 0xfb7185 },
  { css: '#38bdf8', hex: 0x38bdf8 },
  { css: '#f97316', hex: 0xf97316 },
  { css: '#a3e635', hex: 0xa3e635 },
];

const REASONING_STYLES = [
  'Cálculo logístico y conservación de rutas',
  'Expansión territorial agresiva y alianzas selectivas',
  'Síntesis científica y aprovechamiento de dones',
  'Equilibrio defensivo y custodia de puntos estratégicos',
  'Especulación mercantil y lectura de cartas rivales',
];

interface StrategicClaimPoint {
  id: string;
  label: string;
  resourceKey?: ScientificResourceKey;
  kind: 'deposito' | 'mina' | 'estructura';
  x: number;
  z: number;
  claimedByKingdomId: string | null;
}

interface GlobalTreeNode {
  id: string;
  kind: 'maderero' | 'frutal';
  x: number;
  z: number;
  remaining: number;
  maxYield: number;
  cooldown: number;
  baseScale: number;
  instIdx: number;
}

interface GlobalMineNode {
  id: string;
  x: number;
  z: number;
  remaining: number;
  maxYield: number;
  discovered: boolean;
  cooldown: number;
  instIdx: number;
}

interface ScientificDepositNode {
  id: string;
  resourceKey: ScientificResourceKey;
  label: string;
  x: number;
  z: number;
  remaining: number;
  maxYield: number;
  cooldown: number;
  instIdx: number;
}

interface GlobalDon50Node {
  id: string;
  index: number;
  label: string;
  categoryLabel: string;
  accentCss: string;
  x: number;
  z: number;
  collected: boolean;
  parts: DonMeshParts;
}

interface LegendaryDropNode {
  id: string;
  x: number;
  z: number;
  claimed: boolean;
  parts: LegendaryRelicMeshParts;
}

const PLAYER_KINGDOM_ID = 'reino-jugador';
const PLAYER2_KINGDOM_ID = 'coalicion-j2';

const isHumanPlayerKingdomId = (id: string | null | undefined): boolean =>
  id === PLAYER_KINGDOM_ID || id === PLAYER2_KINGDOM_ID;

const getKingdomIdForSlot = (slot: 'J1' | 'J2'): string =>
  slot === 'J2' ? PLAYER2_KINGDOM_ID : PLAYER_KINGDOM_ID;

export type KingdomDiplomacyStatus = 'neutral' | 'paz' | 'guerra';

export interface KingdomDiplomacyRecord {
  status: KingdomDiplomacyStatus;
  updatedAt: string;
  warsDeclared: number;
  treatiesSigned: number;
}

interface GlobalStructure {
  id: string;
  kind: MainStructureKind | 'embajada' | 'carretera';
  ownerNodeId: string;
  ownerName: string;
  bankId: BankId;
  x: number;
  z: number;
  mesh: THREE.Group;
  beaconMesh: THREE.Mesh;
  tollsCollected: number;
  passesCount: number;
  connectedTargets: string[];
  fortificationLevel: number;
  isFunctional: boolean;
}

interface RoadLinkRecord {
  id: string;
  roadId: string;
  ownerNodeId: string;
  ownerName: string;
  fromX: number;
  fromZ: number;
  toX: number;
  toZ: number;
  targetKind: 'reino' | 'nodo' | 'carretera';
  targetLabel: string;
  isFunctional: boolean;
}

interface DrawnRoadEntity {
  id: string;
  ownerNodeId: string;
  ownerName: string;
  points: RoadPoint2D[];
  lengthMeters: number;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  fortificationLevel: number;
  isFunctional: boolean;
  isBlueprint: boolean;
  tollsCollected: number;
  passesCount: number;
  mesh?: THREE.Group;
}

interface DrawnRoadSnapshot {
  id: string;
  lengthMeters: number;
  fortificationLevel: number;
  isFunctional: boolean;
  isBlueprint: boolean;
  tollsCollected: number;
  passesCount: number;
  startX: number;
  startZ: number;
  endX: number;
  endZ: number;
  connectedToMarketHint: boolean;
}

export interface DirectKingdomRouteSnapshot {
  id: string;
  kingdomId: string;
  kingdomName: string;
  rulerName: string;
  accentCss: string;
  lengthMeters: number;
  convertedRoadId: string | null;
  startX: number;
  startZ: number;
  endX: number;
  endZ: number;
  activeMessengers: number;
}

interface DirectKingdomRouteEntity {
  id: string;
  kingdomId: string;
  kingdomName: string;
  rulerName: string;
  accentHex: number;
  accentCss: string;
  points: RoadPoint2D[];
  lengthMeters: number;
  convertedRoadId: string | null;
  mesh?: THREE.Group;
}

interface KingdomMessengerEntity {
  id: string;
  routeId: string;
  kingdomId: string | null;
  kingdomName: string;
  rulerName: string;
  personality: 'Militarista' | 'Mercantil' | 'Místico' | 'Honorable';
  accentCss: string;
  accentHex: number;
  message: string;
  points: RoadPoint2D[];
  progress: number;
  totalRouteMeters: number;
  speedMps: number;
  x: number;
  z: number;
  mesh: THREE.Group;
  isTreatyEnvoy?: boolean;
  direction?: 'player-to-npc' | 'npc-to-player';
  envoyNodeId?: string;
  envoyNodeName?: string;
  envoyProfession?: NodeProfessionKey;
  proposalType?: DiplomaticProposalType;
}

interface KingdomMessengerSnapshot {
  id: string;
  routeId: string;
  kingdomName: string;
  rulerName: string;
  accentCss: string;
  remainingMeters: number;
  progressPct: number;
  convertedRoad: boolean;
  x: number;
  z: number;
}

interface DrawnWallSnapshot {
  id: string;
  lengthMeters: number;
  fortificationLevel: number;
  hp: number;
  maxHp: number;
  isFunctional: boolean;
  isBlueprint: boolean;
  snappedToEdge: boolean;
  startX: number;
  startZ: number;
  endX: number;
  endZ: number;
}

export type TradeRouteMode = 'auto' | 'manual';
export type TollEscortTier = 'sin-escolta' | 'guardia-vial' | 'escolta-elite';
export type TollFeePolicy = 'bajo' | 'estandar' | 'alto';

export interface TradeContractRecord {
  id: string;
  kind: 'tratado-comercial' | 'venta-simple';
  targetKingdomId: string;
  targetKingdomName: string;
  resourceKey: ScientificResourceKey;
  amount: number;
  rewardAuQ: number;
  rewardDones: number;
  routeMode: TradeRouteMode;
  waypointsCount: number;
  tollEscortTier: TollEscortTier;
  status: 'en-transito' | 'entregado' | 'interceptado';
  progressPct: number;
  ambushesRepelled: number;
  createdAt: string;
  resolvedAt?: string;
  statusNote: string;
}

interface VehicleEntity {
  id: string;
  factionId: VehicleFactionId;
  ownerKind: 'player' | 'npc';
  kingdomId: string | null;
  x: number;
  z: number;
  rotY: number;
  targetX: number;
  targetZ: number;
  carryingCargo: Partial<Record<ScientificResourceKey, number>>;
  cargoTotal: number;
  returningToCapital: boolean;
  onFunctionalRoad: boolean;
  roadSpeedBonus: number;
  tollCooldown: number;
  deliveriesCount: number;
  statusLabel: string;
  tradeContractId?: string;
  targetKingdomId?: string;
  waypoints?: { x: number; z: number }[];
  waypointIdx?: number;
  tollEscortTier?: TollEscortTier;
  ambushCheckTimer?: number;
  totalRouteDist?: number;
  distanceTraveled?: number;
}

interface VehicleUiSnapshot {
  id: string;
  factionId: VehicleFactionId;
  factionName: string;
  ownerKind: 'player' | 'npc';
  x: number;
  z: number;
  cargoTotal: number;
  onFunctionalRoad: boolean;
  effectiveSpeed: number;
  deliveriesCount: number;
  statusLabel: string;
  accentCss: string;
}

interface GlobalInstitutionalBank {
  id: string;
  kind: InstitutionalBankKind;
  x: number;
  z: number;
  mesh: THREE.Group;
  beaconMesh: THREE.Mesh;
  lastConsultAt: number;
}

interface KingdomInternal {
  id: string;
  name: string;
  founderId: string;
  kingId: string;
  kingName: string;
  bankId: BankId;
  accentCss: string;
  accentHex: number;
  centerX: number;
  centerZ: number;
  wallRadius: number;
  wallSegments: number;
  wallExpansionTier: number;
  wallFortificationLevel: number;
  memberIds: string[];
  preferredResources: ScientificResourceKey[];
  claimedPoints: StrategicClaimPoint[];
  cordonGroup?: THREE.Group;
  capitalParts?: KingdomCapitalDomeParts;
  isAiControlled?: boolean;
  delegationTimer: number;
}

interface DelegatedOrder {
  type: 'estadio' | 'atacar' | 'rts-mover' | 'extraer';
  label: string;
  targetX: number;
  targetZ: number;
  targetNodeId?: string;
  stadiumId?: string;
  issuedByKing: string;
  expiresAt: number;
}

interface ActiveArenaBattle {
  stadiumId: string;
  challengeMode: '1v1' | 'grupo';
  opponentKind: 'guardian' | 'rival';
  allyNodeIds: string[];
  allyRosterNames: string[];
  rivalNodeIds: string[];
  enemyRosterNames: string[];
  championId: string;
  championName: string;
  championHp: number;
  championMaxHp: number;
  championAtk: number;
  guardianName: string;
  guardianTitle: string;
  guardianHp: number;
  guardianMaxHp: number;
  guardianAtk: number;
  autoStyleLabel: string;
  autoGearSummary: string;
  autoArmorMitBonus: number;
  autoCritChance: number;
  lastLog: string;
  tacticalOrder?: GladiatorTacticalOrder;
  activeBet?: StadiumBetSlip | null;
  cardDuel: CardDuelState;
}

interface StadiumArenaEntity {
  spec: DimensionStadiumSpec;
  parts: DimensionStadiumParts;
  beaconMesh: THREE.Mesh;
}

interface GlobalFountainEntity {
  spec: ReincarnationFountainSpec;
  parts: ReincarnationFountainMeshParts;
  beaconMesh: THREE.Mesh;
}

interface GlobalCharacterNode {
  id: string;
  name: string;
  gender: CharacterGender;
  profession: NodeProfessionKey;
  bankId: BankId;
  cardNumber: number;
  personality: CharacterPersonality;
  reasoningStyle: string;
  preferredResource: ScientificResourceKey;
  practicalSkills: string[];
  tastes: string[];
  unlockedKnow: string[];
  learningLog: string[];
  kingdomId: string | null;
  kingdomRank: KingdomRank;
  isPlayerOwned?: boolean;
  isBankEnforcer?: boolean;
  guardAssignment: GuardAssignment;
  delegatedOrder: DelegatedOrder | null;
  x: number;
  z: number;
  rotY: number;
  targetX: number;
  targetZ: number;
  action: CharacterAction | 'atacando';
  actionTimer: number;
  thought: string;
  innerThought: string;
  walkPhase: number;
  hp: number;
  maxHp: number;
  attackPower: number;
  attackCooldown: number;
  attackSwingTimer: number;
  combatTargetId: string | null;
  respawnTimer: number;
  isFallen: boolean;
  deathX: number;
  deathZ: number;
  lastKillerId: string | null;
  lastKillerName: string;
  lastKillerKingdomName: string;
  revengeTargetId: string | null;
  reincarnationCount: number;
  phoenixUsed: boolean;
  food: number;
  wood: number;
  minerals: number;
  weaponLevel: number;
  donesCollected: number;
  resourcesGathered: number;
  structuresBuilt: number;
  combatWins: number;
  damageDealt: number;
  dialoguesHeld: number;
  techUnlocked: number;
  totalScore: number;
  diplomacyMap: Record<string, 'aliado' | 'enemigo'>;
  interactingWithId: string | null;
  talkCooldown: number;
  tollCooldown: number;
  tollGoldEarned: number;
  favoriteItemId: NpcArtisanItemId;
  inventoryItems: { itemId: NpcArtisanItemId; qty: number }[];
  tradesCompleted: number;
  tradeProfitAuQ: number;
  auQBalance: number;
  carryingCargo: Partial<Record<ScientificResourceKey, number>>;
  cargoTotal: number;
  returningToCapital: boolean;
  lastSpriteKey: string;
  spriteKey: string;
  accentHex: number;
  accentCss: string;
  personalityLabel: string;
  professionLabel: string;
  isCombat: boolean;
  isInteracting: boolean;
  hasKingdom: boolean;
  unlockedCount: number;
  cachedLoadout?: NodeBattleLoadout;
  cachedLoadoutWeaponLv?: number;
  cachedLoadoutArmorTier?: number;
  squadSize?: number;
}

interface DialogueThoughtEntry {
  id: string;
  ts: string;
  nodeAId: string;
  nodeAName: string;
  bankAId: BankId;
  cardA: number;
  nodeBId: string;
  nodeBName: string;
  bankBId: BankId;
  cardB: number;
  verdict: 'aliado' | 'enemigo';
  reason: string;
  lineA: string;
  lineB: string;
  innerThoughtA: string;
  innerThoughtB: string;
  x: number;
  z: number;
}

interface CombatClashFx {
  mesh: THREE.Mesh;
  ttl: number;
  maxTtl: number;
}

interface CharacterUiSnapshot {
  id: string;
  name: string;
  gender: CharacterGender;
  profession: NodeProfessionKey;
  bankId: BankId;
  cardNumber: number;
  isPlayerOwned: boolean;
  personalityKey: CharacterPersonalityKey;
  personalityLabel: string;
  preferredResource: ScientificResourceKey;
  reasoningStyle: string;
  learningLog: string[];
  kingdomId: string | null;
  kingdomName: string | null;
  kingdomRank: KingdomRank;
  delegatedLabel: string | null;
  accentCss: string;
  action: CharacterAction | 'atacando';
  thought: string;
  innerThought: string;
  x: number;
  z: number;
  hp: number;
  maxHp: number;
  weaponLevel: number;
  battleLoadout: NodeBattleLoadout;
  food: number;
  wood: number;
  minerals: number;
  combatWins: number;
  damageDealt: number;
  donesCollected: number;
  resourcesGathered: number;
  structuresBuilt: number;
  techUnlocked: number;
  dialoguesHeld: number;
  totalScore: number;
  allyCount: number;
  enemyCount: number;
  isAlive: boolean;
  tastes: string[];
  favoriteItemId: NpcArtisanItemId;
  inventoryItems: { itemId: NpcArtisanItemId; qty: number }[];
  tradesCompleted: number;
  tradeProfitAuQ: number;
  auQBalance: number;
  cargoTotal: number;
  returningToCapital: boolean;
  guardAssignment: GuardAssignment;
}

interface KingdomUiSnapshot {
  id: string;
  name: string;
  kingId: string;
  kingName: string;
  bankId: BankId;
  accentCss: string;
  centerX: number;
  centerZ: number;
  wallRadius: number;
  wallSegments: number;
  wallExpansionTier: number;
  wallFortificationLevel: number;
  memberIds: string[];
  preferredResources: ScientificResourceKey[];
  claimedPoints: { id: string; label: string; x: number; z: number }[];
  isAiControlled: boolean;
  hasCapital: boolean;
  attackPct: number;
  gatheringPct: number;
  playStyle: KingdomPlayStyle;
  kingdomScore: number;
}

interface BankStanding {
  bankId: BankId;
  name: string;
  accentCss: string;
  nodes: number;
  totalScore: number;
  wins: number;
  structures: number;
  techs: number;
}

function shortBankName(bankId: BankId): string {
  return getBankSpec(bankId).name.replace('Banco ', 'B.');
}

function rankLabel(rank: KingdomRank): string {
  if (rank === 'rey') return '👑 Rey';
  if (rank === 'mando') return 'Mando';
  if (rank === 'especialista') return 'Especialista';
  if (rank === 'peon') return 'Peón';
  return 'Sin Reino';
}

function createSectorBeaconMesh(colorHex: number, height = 160): THREE.Mesh {
  const geo = new THREE.CylinderGeometry(0.65, 2.2, height, 10, 1, true);
  geo.translate(0, height / 2, 0);
  const mat = new THREE.MeshBasicMaterial({
    color: colorHex,
    transparent: true,
    opacity: 0.24,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  return new THREE.Mesh(geo, mat);
}

function disposeObjectTree(obj: THREE.Object3D) {
  obj.traverse((child) => {
    if (child.userData?.sharedAsset) return;
    if (child instanceof THREE.Mesh || child instanceof THREE.Sprite) {
      if ('geometry' in child && child.geometry) {
        child.geometry.dispose();
      }
      const mat = child.material;
      const disposeMat = (m: THREE.Material) => {
        const pbr = m as THREE.MeshStandardMaterial & {
          map?: THREE.Texture | null;
          normalMap?: THREE.Texture | null;
          roughnessMap?: THREE.Texture | null;
          emissiveMap?: THREE.Texture | null;
        };
        if (pbr.map) pbr.map.dispose();
        if (pbr.normalMap) pbr.normalMap.dispose();
        if (pbr.roughnessMap) pbr.roughnessMap.dispose();
        if (pbr.emissiveMap) pbr.emissiveMap.dispose();
        m.dispose();
      };
      if (Array.isArray(mat)) {
        mat.forEach(disposeMat);
      } else if (mat) {
        disposeMat(mat);
      }
    }
  });
}

function isNearRoad(x: number, z: number): boolean {
  if (Math.abs(x % 280) < 8 || Math.abs(z % 280) < 8) return true;
  for (const st of FULL_STADIUM_CATALOG) {
    if (Math.hypot(x - st.x, z - st.z) < 260 && Math.abs((x - st.x) - (z - st.z)) < 14) return true;
  }
  return false;
}

function distancePointToSegment(
  px: number,
  pz: number,
  ax: number,
  az: number,
  bx: number,
  bz: number
): number {
  const abx = bx - ax;
  const abz = bz - az;
  const lenSq = abx * abx + abz * abz;
  if (lenSq < 0.0001) return Math.hypot(px - ax, pz - az);
  const t = Math.max(0, Math.min(1, ((px - ax) * abx + (pz - az) * abz) / lenSq));
  return Math.hypot(px - (ax + abx * t), pz - (az + abz * t));
}

function randomGlobalCoord(
  nearCenter: boolean,
  worldHalf = WORLD_HALF
): { x: number; z: number } {
  if (nearCenter) {
    const maxR = Math.max(220, Math.min(680, worldHalf * 0.35));
    const r = 45 + Math.random() * maxR;
    const ang = Math.random() * Math.PI * 2;
    return {
      x: Math.cos(ang) * r,
      z: Math.sin(ang) * r,
    };
  }
  const margin = Math.max(800, worldHalf - 1500);
  return {
    x: (Math.random() * 2 - 1) * margin,
    z: (Math.random() * 2 - 1) * margin,
  };
}

function tagInteractiveRecursive(
  root: THREE.Object3D,
  payload: { kind: string; id?: string; bankKind?: InstitutionalBankKind }
) {
  root.traverse((child) => {
    child.userData.interactiveTarget = payload;
  });
}

export function GlobalMapRoom({
  logs,
  initialNodeCount,
  regenerateSignal,
  defaultProfession,
  onChangeInitialNodeCount,
  onRegenerateWorld,
  onOpenLore,
  onAppendLog,
}: GlobalMapRoomProps) {
  const roomMeta = ROOM_METADATA['mapa-global'];

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const radarCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const logRef = useRef(onAppendLog);
  logRef.current = onAppendLog;

  const [skyPreset, setSkyPreset] = useState<SkyPresetId>('dia-despejado');
  const skyPresetRef = useRef<SkyPresetId>(skyPreset);
  skyPresetRef.current = skyPreset;
  const [cameraFov, setCameraFov] = useState<number>(66);
  const [cameraStyle, setCameraStyle] =
    useState<CameraStyleId>('tactica-orbital');
  const cameraStyleRef = useRef<CameraStyleId>(cameraStyle);
  cameraStyleRef.current = cameraStyle;
  const [gravityEnabled, setGravityEnabled] = useState<boolean>(false);
  const gravityEnabledRef = useRef<boolean>(gravityEnabled);
  gravityEnabledRef.current = gravityEnabled;
  const [touchActionMode, setTouchActionMode] =
    useState<TouchActionMode>('rts');
  const touchActionModeRef = useRef<TouchActionMode>(touchActionMode);
  touchActionModeRef.current = touchActionMode;
  const [dragStructuresEnabled, setDragStructuresEnabled] =
    useState<boolean>(false);
  const dragStructuresEnabledRef = useRef<boolean>(dragStructuresEnabled);
  dragStructuresEnabledRef.current = dragStructuresEnabled;
  const [placingKingdomSlot, setPlacingKingdomSlot] =
    useState<'J1' | 'J2' | null>(null);
  const placingKingdomSlotRef = useRef<'J1' | 'J2' | null>(null);
  placingKingdomSlotRef.current = placingKingdomSlot;
  const activeDuelPlayerRef = useRef<'J1' | 'J2'>('J1');
  const [kingdomPlacementStatus, setKingdomPlacementStatus] = useState<{
    clear: boolean;
    reason: string;
    x: number;
    z: number;
  } | null>(null);
  const [capitalStats, setCapitalStats] = useState<{
    deliveredTotal: number;
    deliveriesCount: number;
    lastDeliveredText: string | null;
  }>({ deliveredTotal: 0, deliveriesCount: 0, lastDeliveredText: null });
  const [selectedStructure, setSelectedStructure] =
    useState<SelectedStructureSnapshot | null>(null);
  const selectedStructureIdRef = useRef<string | null>(null);
  selectedStructureIdRef.current = selectedStructure?.id ?? null;
  const [stadiumSearch, setStadiumSearch] = useState<string>('');
  const [kingdomListSearch, setKingdomListSearch] = useState<string>('');
  const [kingdomListPage, setKingdomListPage] = useState<number>(0);
  const [quadAtlas, setQuadAtlas] = useState<GlobalQuadAtlasSnapshot>({
    totalQuads: MAP_TOTAL_QUADS,
    quadSizeMeters: MAP_QUAD_SIZE,
    stadiumTotal: FULL_STADIUM_CATALOG.length,
    bankBranchTotal: 0,
    activeQuadsCount: 0,
    playerKingdomName: null,
    playerStructures: [],
    playerNodesCount: 0,
    externalKingdoms: [],
    unclaimedDonesCount: 50,
    unclaimedRelicsCount: 26,
    cameraPos: { x: 0, y: 28, z: 105 },
    cameraStyle: 'tactica-orbital',
    skyPreset: 'dia-despejado',
    topQuads: [],
  });
  const [speedPresetIdx, setSpeedPresetIdx] = useState<number>(1);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [isPointerLocked, setIsPointerLocked] = useState<boolean>(false);
  const [showHud, setShowHud] = useState<boolean>(true);
  const showHudRef = useRef<boolean>(showHud);
  showHudRef.current = showHud;
  const touchMoveVecRef = useRef<{ fwd: number; strafe: number; vert: number }>({
    fwd: 0,
    strafe: 0,
    vert: 0,
  });
  const [gazeInspect, setGazeInspect] = useState<FirstPersonGazeInspect | null>(null);
  const gazeInspectRef = useRef<FirstPersonGazeInspect | null>(null);
  gazeInspectRef.current = gazeInspect;
  const [gazePanelPinned, setGazePanelPinned] = useState<boolean>(false);
  const gazePanelPinnedRef = useRef<boolean>(false);
  gazePanelPinnedRef.current = gazePanelPinned;
  const gazePanelHoveredRef = useRef<boolean>(false);
  const [selectedUnitIds, setSelectedUnitIds] = useState<string[]>([]);
  const [autoSupplyActive, setAutoSupplyActive] = useState<boolean>(true);
  const selectedUnitIdsRef = useRef<string[]>([]);
  selectedUnitIdsRef.current = selectedUnitIds;
  const [marqueeRect, setMarqueeRect] = useState<{
    x: number;
    y: number;
    w: number;
    h: number;
  } | null>(null);
  const lastUnitTapRef = useRef<{ id: string; at: number } | null>(null);
  const [rtsOrderFlash, setRtsOrderFlash] = useState<string | null>(null);
  const [aiDirectorEnabled, setAiDirectorEnabled] = useState<boolean>(true);
  const aiDirectorEnabledRef = useRef<boolean>(aiDirectorEnabled);
  aiDirectorEnabledRef.current = aiDirectorEnabled;
  const [aiDirectorBusy, setAiDirectorBusy] = useState<boolean>(false);
  const aiDirectorBusyRef = useRef<boolean>(false);
  aiDirectorBusyRef.current = aiDirectorBusy;
  const [aiDirectorError, setAiDirectorError] = useState<string | null>(null);
  const [aiDirectorCommand, setAiDirectorCommand] = useState<string>('');
  const [aiDirectorMood, setAiDirectorMood] =
    useState<AiDirectorMood>('equilibrio');
  const [aiDirectorHistory, setAiDirectorHistory] = useState<
    {
      id: string;
      ts: string;
      narration: string;
      mood: AiDirectorMood;
      actions: string[];
    }[]
  >([]);
  const worldSizeMetersRef = useRef<number>(WORLD_SIZE);
  const getWorldSize = () => worldSizeMetersRef.current;
  const getWorldHalf = () => worldSizeMetersRef.current / 2;
  const getQuadsPerAxis = () =>
    Math.max(10, Math.round(worldSizeMetersRef.current / MAP_QUAD_SIZE));
  const getTotalQuads = () => {
    const q = getQuadsPerAxis();
    return q * q;
  };

  const [unifiedMenuOpen, setUnifiedMenuOpen] = useState<boolean>(false);
  const [activeMenuId, setActiveMenuId] = useState<UnifiedMenuId>('inicio');
  const [activeSubMenuId, setActiveSubMenuId] = useState<string>('resumen');
  const [menuAiQuery, setMenuAiQuery] = useState<string>('');
  const [menuRedirectNote, setMenuRedirectNote] = useState<string | null>(null);
  const [showCornerMinimap, setShowCornerMinimap] = useState<boolean>(true);
  const [resetConfirmPending, setResetConfirmPending] = useState<boolean>(false);
  const [mapSizeOption, setMapSizeOption] = useState<'pequeno' | 'estandar' | 'personalizado'>('estandar');
  const [customMapSizeInput, setCustomMapSizeInput] = useState<number>(100000);

  const navigateUnifiedMenu = (
    menuId: UnifiedMenuId,
    subMenuId?: string,
    note?: string
  ) => {
    setActiveMenuId(menuId);
    if (subMenuId) {
      setActiveSubMenuId(subMenuId);
    } else {
      const defaults: Record<UnifiedMenuId, string> = {
        inicio: 'resumen',
        reino: 'capital',
        economia: 'cartera',
        mundo: 'reinos',
        estadios: 'arenas',
        'ia-voz': 'guia-live',
        sistema: 'codice',
      };
      setActiveSubMenuId(defaults[menuId]);
    }
    if (note) {
      setMenuRedirectNote(note);
    }
    setUnifiedMenuOpen(true);
  };

  const routeQueryToMenuSubmenu = (
    rawQuery: string
  ): { menuId: UnifiedMenuId; subMenuId: string; label: string } => {
    const q = rawQuery
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();
    if (/(muro|muralla|trazar muro|pared|barricada|bastion|fortificar muro)/.test(q)) {
      return { menuId: 'reino', subMenuId: 'muros-obras', label: 'Mi Reino → Muros Inteligentes y Obras' };
    }
    if (/(carretera|peaje|via|trazar carretera|ruta|convoy|camino)/.test(q)) {
      return { menuId: 'economia', subMenuId: 'carreteras', label: 'Economía y Red → Carreteras y Peajes' };
    }
    if (/(mercado|vender|comprar|tratado|caravana|comercio)/.test(q)) {
      return { menuId: 'economia', subMenuId: 'mercados', label: 'Economía y Red → Mercados y Contratos' };
    }
    if (/(banco|munddi|paz|fe|diploma|sede|nucleo|armeria|tec|tecnologia|don|dones)/.test(q)) {
      return { menuId: 'economia', subMenuId: 'bancos', label: 'Economía y Red → Sedes y Bancos' };
    }
    if (/(cartera|bolsillo|reparto|au-q|moneda|diplomacia|aliado|guerra)/.test(q)) {
      return { menuId: 'economia', subMenuId: 'cartera', label: 'Economía y Red → Cartera y Diplomacia' };
    }
    if (/(ciudad flotante|boleto|boletos|turismo|miniatura)/.test(q)) {
      return { menuId: 'reino', subMenuId: 'ciudad-flotante', label: 'Mi Reino → Ciudad Flotante' };
    }
    if (/(vehiculo|flota|camion|transporte)/.test(q)) {
      return { menuId: 'reino', subMenuId: 'vehiculos', label: 'Mi Reino → Flota y Vehículos' };
    }
    if (/(pacto|doctrina|ecos|alineamiento)/.test(q)) {
      return { menuId: 'reino', subMenuId: 'doctrina', label: 'Mi Reino → Doctrina y Pacto' };
    }
    if (/(guardia|militar|defensa|patrulla|escolta)/.test(q)) {
      return { menuId: 'reino', subMenuId: 'militares', label: 'Mi Reino → Militares y Guardia' };
    }
    if (/(capital|fundar|reino|reubicar)/.test(q)) {
      return { menuId: 'reino', subMenuId: 'capital', label: 'Mi Reino → Capital Soberana' };
    }
    if (/(estadio|arena|reto|torneo|guardian)/.test(q)) {
      return { menuId: 'estadios', subMenuId: 'arenas', label: 'Estadios y Arena → Arenas' };
    }
    if (/(gladiador|crear gladiador|luchador|forjar)/.test(q)) {
      return { menuId: 'estadios', subMenuId: 'gladiadores', label: 'Estadios y Arena → Crear Gladiadores' };
    }
    if (/(escuadra|grupo de batalla|4v4|2v2)/.test(q)) {
      return { menuId: 'estadios', subMenuId: 'escuadra', label: 'Estadios y Arena → Grupo de Batalla' };
    }
    if (/(espectador|gradas|victoria)/.test(q)) {
      return { menuId: 'estadios', subMenuId: 'espectador', label: 'Estadios y Arena → Espectador' };
    }
    if (/(multijugador|2j|dos jugadores|duelo|voz|microfono|live|turno)/.test(q)) {
      return { menuId: 'ia-voz', subMenuId: 'voz-duelo', label: 'Guía IA y Voz → Voz Live y Duelo 2J' };
    }
    if (/(director|ia mundial|evento)/.test(q)) {
      return { menuId: 'ia-voz', subMenuId: 'director', label: 'Guía IA y Voz → Director IA' };
    }
    if (/(guia|ayuda|como jugar|pregunta|ia)/.test(q)) {
      return { menuId: 'ia-voz', subMenuId: 'guia-live', label: 'Guía IA y Voz → Guía Personal IA' };
    }
    if (/(codice|manual|copiar|instrucciones|explicacion)/.test(q)) {
      return { menuId: 'sistema', subMenuId: 'codice', label: 'Códice y Sistema → Códice Escrito' };
    }
    if (/(lore|historia|leyenda)/.test(q)) {
      return { menuId: 'sistema', subMenuId: 'lore', label: 'Códice y Sistema → Lore' };
    }
    if (/(guardar|cargar|partida|slot|reiniciar|exportar|importar)/.test(q)) {
      return { menuId: 'sistema', subMenuId: 'partidas', label: 'Códice y Sistema → Partidas y Reinicio' };
    }
    if (/(tamano|mapa pequeno|estandar|personalizado|camara|cielo|cuantico|fps|minimapa|zen|pantalla)/.test(q)) {
      return { menuId: 'sistema', subMenuId: 'mapa-vista', label: 'Códice y Sistema → Mapa, Vista y Cielo' };
    }
    if (/(bitacora|log|registro)/.test(q)) {
      return { menuId: 'sistema', subMenuId: 'bitacora', label: 'Códice y Sistema → Bitácora' };
    }
    if (/(reencarnacion|fuente|consejo|venganza|oraculo)/.test(q)) {
      return { menuId: 'mundo', subMenuId: 'reencarnacion', label: 'Mundo y Atlas → Reencarnación y Consejo' };
    }
    if (/(cronica|cinco bancos|conquistador)/.test(q)) {
      return { menuId: 'mundo', subMenuId: 'cronicas', label: 'Mundo y Atlas → Crónicas' };
    }
    if (/(atlas|cuadro|coordenada|sector)/.test(q)) {
      return { menuId: 'mundo', subMenuId: 'atlas', label: 'Mundo y Atlas → Atlas de Cuadros' };
    }
    if (/(nodo|tropa|unidades|pensamiento|mente|ranking|reinos npc)/.test(q)) {
      return { menuId: 'inicio', subMenuId: 'unidades', label: 'Centro y Tropa → Unidades y Nodos' };
    }
    return { menuId: 'ia-voz', subMenuId: 'guia-live', label: 'Guía IA y Voz → Consulta Proactiva' };
  };

  const handleSaveGame = (slotIndex: number) => {
    try {
      const stateToSave = {
        version: 2,
        timestamp: new Date().toISOString(),
        characters: characters.map((c) => ({ ...c })),
        kingdoms: kingdoms.map((k) => ({ ...k })),
        resources: sciResources,
        donesBalance,
        pazCoins,
        initialNodeCount,
        mapSizeOption,
        customMapSizeInput,
        worldSizeMeters: worldSizeMetersRef.current,
      };
      localStorage.setItem(`piara_save_slot_${slotIndex}`, JSON.stringify(stateToSave));
      logRef.current(`💾 Partida guardada en el Slot ${slotIndex} (${new Date().toLocaleTimeString()}).`, 'ok');
    } catch (err) {
      logRef.current(`Error al guardar partida: ${String(err)}`, 'warn');
    }
  };

  const handleLoadGame = (slotIndex: number) => {
    try {
      const raw = localStorage.getItem(`piara_save_slot_${slotIndex}`);
      if (!raw) {
        logRef.current(`No hay ninguna partida guardada en el Slot ${slotIndex}.`, 'warn');
        return;
      }
      const data = JSON.parse(raw);
      if (data && (data.characters || data.nodes) && data.resources) {
        const loadedChars = data.characters || data.nodes;
        const loadedKingdoms = data.kingdoms || data.kingdomsList || [];
        const savedMeters =
          typeof data.worldSizeMeters === 'number'
            ? data.worldSizeMeters
            : data.mapSizeOption === 'pequeno'
              ? 30000
              : data.mapSizeOption === 'personalizado' &&
                  typeof data.customMapSizeInput === 'number'
                ? Math.max(10000, Math.min(300000, data.customMapSizeInput))
                : WORLD_SIZE;
        worldSizeMetersRef.current = savedMeters;
        setCharacters(loadedChars);
        if (loadedKingdoms.length > 0) setKingdoms(loadedKingdoms);
        setSciResources(data.resources);
        if (typeof data.donesBalance === 'number') setDonesBalance(data.donesBalance);
        setPazCoins(data.pazCoins || 0);
        if (typeof data.initialNodeCount === 'number' && onChangeInitialNodeCount) {
          onChangeInitialNodeCount(data.initialNodeCount);
        }
        if (data.mapSizeOption) setMapSizeOption(data.mapSizeOption);
        if (typeof data.customMapSizeInput === 'number') setCustomMapSizeInput(data.customMapSizeInput);
        apiRef.current?.restoreSavedWorld({
          characters: loadedChars,
          kingdoms: loadedKingdoms,
          worldSizeMeters: savedMeters,
        });
        logRef.current(`📂 Partida cargada desde el Slot ${slotIndex} (${data.timestamp}).`, 'ok');
        setUnifiedMenuOpen(false);
      } else {
        logRef.current(`Los datos del Slot ${slotIndex} están incompletos o corruptos.`, 'warn');
      }
    } catch (err) {
      logRef.current(`Error al cargar partida: ${String(err)}`, 'warn');
    }
  };

  const confirmResetGame = () => {
    apiRef.current?.resetGlobalWorld(initialNodeCount);
    setResetConfirmPending(false);
    setUnifiedMenuOpen(false);
    logRef.current('🔄 Juego reiniciado a las condiciones iniciales.', 'warn');
  };

  const handleExportSaveFile = () => {
    try {
      const stateToSave = {
        version: 2,
        timestamp: new Date().toISOString(),
        characters: characters.map((c) => ({ ...c })),
        kingdoms: kingdoms.map((k) => ({ ...k })),
        resources: sciResources,
        donesBalance,
        pazCoins,
        initialNodeCount,
        mapSizeOption,
        customMapSizeInput,
        worldSizeMeters: worldSizeMetersRef.current,
      };
      const blob = new Blob([JSON.stringify(stateToSave, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `piara-eterno-partida-${Date.now()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      logRef.current('📥 Partida exportada como archivo JSON.', 'ok');
    } catch (err) {
      logRef.current(`Error al exportar archivo: ${String(err)}`, 'warn');
    }
  };

  const handleImportSaveFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const text = String(evt.target?.result ?? '');
        const data = JSON.parse(text);
        if (data && (data.characters || data.nodes) && data.resources) {
          const loadedChars = data.characters || data.nodes;
          const loadedKingdoms = data.kingdoms || data.kingdomsList || [];
          const savedMeters =
            typeof data.worldSizeMeters === 'number'
              ? data.worldSizeMeters
              : data.mapSizeOption === 'pequeno'
                ? 30000
                : data.mapSizeOption === 'personalizado' &&
                    typeof data.customMapSizeInput === 'number'
                  ? Math.max(10000, Math.min(300000, data.customMapSizeInput))
                  : WORLD_SIZE;
          worldSizeMetersRef.current = savedMeters;
          setCharacters(loadedChars);
          if (loadedKingdoms.length > 0) setKingdoms(loadedKingdoms);
          setSciResources(data.resources);
          if (typeof data.donesBalance === 'number') setDonesBalance(data.donesBalance);
          setPazCoins(data.pazCoins || 0);
          if (typeof data.initialNodeCount === 'number' && onChangeInitialNodeCount) {
            onChangeInitialNodeCount(data.initialNodeCount);
          }
          if (data.mapSizeOption) setMapSizeOption(data.mapSizeOption);
          if (typeof data.customMapSizeInput === 'number') setCustomMapSizeInput(data.customMapSizeInput);
          apiRef.current?.restoreSavedWorld({
            characters: loadedChars,
            kingdoms: loadedKingdoms,
            worldSizeMeters: savedMeters,
          });
          logRef.current('📂 Partida importada desde archivo JSON.', 'ok');
          setUnifiedMenuOpen(false);
        } else {
          logRef.current('El archivo JSON no tiene un formato válido de Piara Eterno.', 'warn');
        }
      } catch (err) {
        logRef.current(`Error al leer archivo JSON: ${String(err)}`, 'warn');
      }
    };
    reader.readAsText(file);
  };

  const handleApplyMapSize = (option: 'pequeno' | 'estandar' | 'personalizado', customVal?: number) => {
    setMapSizeOption(option);
    if (typeof customVal === 'number') {
      setCustomMapSizeInput(customVal);
    }
    const newSize =
      option === 'pequeno'
        ? 30000
        : option === 'personalizado'
          ? Math.max(10000, Math.min(300000, customVal ?? customMapSizeInput))
          : 100000;
    worldSizeMetersRef.current = newSize;
    logRef.current(`🗺️ Tamaño de mapa actualizado a ${option.toUpperCase()} (${newSize.toLocaleString('es-ES')} × ${newSize.toLocaleString('es-ES')} m). Regenerando...`, 'ok');
    apiRef.current?.resetGlobalWorld(initialNodeCount);
    setUnifiedMenuOpen(false);
  };

  const activeMenuRef = useRef<{
    open: boolean;
    menu: UnifiedMenuId;
    sub: string;
  }>({ open: unifiedMenuOpen, menu: activeMenuId, sub: activeSubMenuId });
  activeMenuRef.current = {
    open: unifiedMenuOpen,
    menu: activeMenuId,
    sub: activeSubMenuId,
  };
  const [guideSubTab, setGuideSubTab] = useState<GuideSubTab>('live');
  const guideSubTabRef = useRef<GuideSubTab>(guideSubTab);
  guideSubTabRef.current = guideSubTab;

  // Creación de Gladiadores & Grupo de Batalla Personal
  const [customGladName, setCustomGladName] = useState<string>('');
  const [customGladGender, setCustomGladGender] =
    useState<CharacterGender>('masculino');
  const [customGladProfession, setCustomGladProfession] =
    useState<NodeProfessionKey>('guerrero');
  const [customGladWeaponTier, setCustomGladWeaponTier] = useState<number>(1);
  const [personalBattleSquadIds, setPersonalBattleSquadIds] = useState<
    string[]
  >([]);
  const [quantumMode, setQuantumMode] =
    useState<QuantumQualityMode>('auto-cuantico');
  const quantumModeRef = useRef<QuantumQualityMode>(quantumMode);
  quantumModeRef.current = quantumMode;
  const [minimapMinimized, setMinimapMinimized] = useState<boolean>(
    () => typeof window !== 'undefined' && window.innerWidth < 1024
  );
  const [minimapHoverCoords, setMinimapHoverCoords] = useState<{
    x: number;
    z: number;
  } | null>(null);
  const [simPaused, setSimPaused] = useState<boolean>(false);
  const [simSpeed, setSimSpeed] = useState<1 | 2 | 4>(1);
  const [compDomain, setCompDomain] = useState<CompetitionDomain>('global');

  // Unified Structure Function Modal State (Nucleo 100 Tech, Mercado, Armeria, Recoleccion, 50 Dones, Bancos)
  const [hubOpen, setHubOpen] = useState<boolean>(false);
  const [hubInitialTab, setHubInitialTab] = useState<StructureHubTab>('nucleo');
  const [focusedBankKind, setFocusedBankKind] =
    useState<InstitutionalBankKind | null>(null);
  const [focusedBankCoords, setFocusedBankCoords] = useState<{
    x: number;
    z: number;
  } | null>(null);

  // 100 Technologies + 50 Dones + Scientific Economy State
  const [techLevels, setTechLevels] = useState<TechLevelsMap>(
    INITIAL_TECH_LEVELS
  );
  const [collectedDonIds, setCollectedDonIds] = useState<string[]>([]);
  const [spentDonCount, setSpentDonCount] = useState<number>(0);
  const [unlockedSpecialSkillIds, setUnlockedSpecialSkillIds] = useState<string[]>([]);
  // Tesorería de Dones, Ciudades Flotantes (1 por propietario + 1 en tierra) y Diploma Banco Paz
  const [donesBalance, setDonesBalance] = useState<number>(
    PLAYER_INITIAL_DONES_TREASURY
  );
  const donesBalanceRef = useRef<number>(donesBalance);
  donesBalanceRef.current = donesBalance;
  const [hasTourismDiploma, setHasTourismDiploma] = useState<boolean>(false);
  const hasTourismDiplomaRef = useRef<boolean>(hasTourismDiploma);
  hasTourismDiplomaRef.current = hasTourismDiploma;
  const [floatingCities, setFloatingCities] = useState<FloatingCityRecord[]>([]);
  const floatingCitiesRef = useRef<FloatingCityRecord[]>(floatingCities);
  floatingCitiesRef.current = floatingCities;
  const [placingFloatingCity, setPlacingFloatingCity] = useState<boolean>(false);
  const placingFloatingCityRef = useRef<boolean>(false);
  placingFloatingCityRef.current = placingFloatingCity;
  const [floatingCityPlacementCoords, setFloatingCityPlacementCoords] = useState<{
    x: number;
    z: number;
  } | null>(null);
  const [activeMiniatureCityId, setActiveMiniatureCityId] = useState<string | null>(
    null
  );
  const [ticketPromptCityId, setTicketPromptCityId] = useState<string | null>(
    null
  );
  const [purchasedTicketCityIds, setPurchasedTicketCityIds] = useState<string[]>(
    []
  );
  const syncFloatingCities3DRef = useRef<
    ((cities: FloatingCityRecord[]) => void) | null
  >(null);
  const [reincarnationModal, setReincarnationModal] = useState<{
    tab: ReincarnationCouncilTab;
    fountainId?: string;
  } | null>(null);
  const [fallenNodes, setFallenNodes] = useState<FallenNodeSnapshot[]>([]);
  const [vendettas, setVendettas] = useState<VendettaCycleRecord[]>([]);
  const [councilRanks, setCouncilRanks] = useState<CouncilDonRanks>(
    INITIAL_COUNCIL_RANKS
  );
  const [councilLogs, setCouncilLogs] = useState<CouncilMessageEntry[]>([]);

  // Piara Eterno · Sistema del Aéter (Cinco Bancos, Los Ecos Libres, Conquistador, Crónicas y Eventos Mundiales)
  const [conquerorLevel, setConquerorLevel] = useState<number>(1);
  const [conquerorExp, setConquerorExp] = useState<number>(0);
  const [conquerorExpReq, setConquerorExpReq] = useState<number>(100);
  const [conquerorAlignment, setConquerorAlignment] =
    useState<ConquerorAlignmentId>('ecos-libres');
  const [webglContextLost, setWebglContextLost] = useState<boolean>(false);
  const [aeterInfluence, setAeterInfluence] = useState<AeterBankInfluenceMap>(
    INITIAL_AETER_BANK_INFLUENCE
  );
  const [ritualsCount, setRitualsCount] = useState<number>(0);
  const [unlockedChronicleIds, setUnlockedChronicleIds] = useState<string[]>([
    'capital',
  ]);
  const [visitedSectorKeys, setVisitedSectorKeys] = useState<string[]>(['0,0']);
  const [bankHostileToPlayer, setBankHostileToPlayer] = useState<boolean>(false);
  const bankHostileRef = useRef<boolean>(false);
  bankHostileRef.current = bankHostileToPlayer;
  const [primaryFocus, setPrimaryFocus] =
    useState<GatherFocusKey>('equilibrado');
  const [secondaryFocus, setSecondaryFocus] = useState<GatherFocusKey | null>(
    null
  );
  const [craftedWeaponTier, setCraftedWeaponTier] = useState<number>(0);
  const [sciResources, setSciResources] = useState<ScientificResources>(
    PLAYER_UNLIMITED_RESOURCES
  );
  const sciResourcesRef = useRef<ScientificResources>(sciResources);
  sciResourcesRef.current = sciResources;
  const [marketDayTick, setMarketDayTick] = useState<number>(1);
  const marketDayTickRef = useRef<number>(marketDayTick);
  marketDayTickRef.current = marketDayTick;
  const [dynamicMarket, setDynamicMarket] = useState<DynamicMarketState>(() =>
    createInitialDynamicMarket()
  );
  const dynamicMarketRef = useRef<DynamicMarketState>(dynamicMarket);
  const [autoSellUserSurplus, setAutoSellUserSurplus] = useState<boolean>(true);
  const autoSellUserSurplusRef = useRef<boolean>(autoSellUserSurplus);
  autoSellUserSurplusRef.current = autoSellUserSurplus;
  const [marketTransactions, setMarketTransactions] = useState<
    DynamicMarketTransaction[]
  >([]);
  const [cargaSubitaUntil, setCargaSubitaUntil] = useState<number>(0);
  // Monedas de Oro acuñadas por Banco Paz (Jugador con arcas ilimitadas)
  const [pazCoins, setPazCoins] = useState<number>(PLAYER_UNLIMITED_PAZ_COINS);
  const [nodeContextMenu, setNodeContextMenu] = useState<{
    nodeId: string;
    screenX: number;
    screenY: number;
  } | null>(null);
  const [challengeModal, setChallengeModal] = useState<{
    stadiumId: string;
    challengerId: string;
    targetId?: string;
    insideStadium: boolean;
  } | null>(null);
  const [combatCameraMode, setCombatCameraMode] = useState<
    'primera-persona' | 'sobre-combatiente'
  >('primera-persona');
  const combatCameraModeRef = useRef(combatCameraMode);
  combatCameraModeRef.current = combatCameraMode;
  const [spectatorSession, setSpectatorSession] = useState<{
    stadiumId: string;
    stadiumName: string;
    allyId: string;
    enemyId: string;
    allyName: string;
    enemyName: string;
    allyHp: number;
    allyMaxHp: number;
    enemyHp: number;
    enemyMaxHp: number;
    allyBalance: number;
    enemyBalance: number;
    tacticalOrder: GladiatorTacticalOrder;
    bet: StadiumBetSlip | null;
    stadiumRewardAuQ: number;
  } | null>(null);
  const spectatorSessionRef = useRef(spectatorSession);
  spectatorSessionRef.current = spectatorSession;
  const [nearbyDoorStadiumId, setNearbyDoorStadiumId] = useState<string | null>(
    null
  );

  const [selectedProfession, setSelectedProfession] =
    useState<NodeProfessionKey>(defaultProfession);
  useEffect(() => {
    setSelectedProfession(defaultProfession);
  }, [defaultProfession]);

  const [characters, setCharacters] = useState<CharacterUiSnapshot[]>([]);
  const [kingdoms, setKingdoms] = useState<KingdomUiSnapshot[]>([]);
  const [selectedKingdomId, setSelectedKingdomId] = useState<string | null>(
    null
  );
  const [delegateSubordinateId, setDelegateSubordinateId] =
    useState<string>('ALL');
  const [delegateStadiumId, setDelegateStadiumId] = useState<string>(
    STADIUM_ARENAS_CATALOG[0].id
  );
  const [delegateAttackTargetId, setDelegateAttackTargetId] =
    useState<string>('');
  const [kingdomDiplomacy, setKingdomDiplomacy] = useState<
    Record<string, KingdomDiplomacyRecord>
  >({});
  const kingdomDiplomacyRef = useRef(kingdomDiplomacy);
  kingdomDiplomacyRef.current = kingdomDiplomacy;
  const [tollGoldEarned, setTollGoldEarned] = useState<number>(0);
  const [trafficCurrencyBalance, setTrafficCurrencyBalance] =
    useState<number>(0);
  const [trafficCurrencySpent, setTrafficCurrencySpent] = useState<number>(0);
  const [roadMarketOpen, setRoadMarketOpen] = useState<boolean>(false);
  const [roadMarketPurchases, setRoadMarketPurchases] = useState<
    RoadMarketPurchaseEntry[]
  >([]);
  const prevMarketConnectedRef = useRef<boolean>(false);
  const worldReadyForMarketAutoOpenRef = useRef<boolean>(false);
  const [roadNetworkStats, setRoadNetworkStats] = useState<{
    roadsCount: number;
    linksCount: number;
    connectedKingdoms: number;
    connectedNodes: number;
    totalPasses: number;
    roadLengthMeters: number;
    functionalRoadsCount: number;
    inactiveRoadsCount: number;
    marketConnected: boolean;
    lastTollEvent: string | null;
  }>({
    roadsCount: 0,
    linksCount: 0,
    connectedKingdoms: 0,
    connectedNodes: 0,
    totalPasses: 0,
    roadLengthMeters: 0,
    functionalRoadsCount: 0,
    inactiveRoadsCount: 0,
    marketConnected: false,
    lastTollEvent: null,
  });
  const roadNetworkStatsRef = useRef(roadNetworkStats);
  roadNetworkStatsRef.current = roadNetworkStats;
  const [drawnRoadsUi, setDrawnRoadsUi] = useState<DrawnRoadSnapshot[]>([]);
  const [directRoutesUi, setDirectRoutesUi] = useState<DirectKingdomRouteSnapshot[]>([]);
  const [activeMessengersUi, setActiveMessengersUi] = useState<KingdomMessengerSnapshot[]>([]);
  const [kingdomPreferences, setKingdomPreferences] = useState<
    Record<string, KingdomPersonalPreference>
  >(() => loadKingdomPreferences());
  const kingdomPreferencesRef = useRef(kingdomPreferences);
  kingdomPreferencesRef.current = kingdomPreferences;
  const [treatyTalks, setTreatyTalks] = useState<TreatyConversationRecord[]>(() =>
    loadTreatyTalks()
  );
  const treatyTalksRef = useRef(treatyTalks);
  treatyTalksRef.current = treatyTalks;
  const [smartNpcs, setSmartNpcs] = useState<SmartNpcMind[]>(() => loadSmartNpcs());
  const smartNpcsRef = useRef(smartNpcs);
  smartNpcsRef.current = smartNpcs;
  const [activeEnvoysUi, setActiveEnvoysUi] = useState<ActiveEnvoyMissionUi[]>([]);
  const [npcLearningBusyId, setNpcLearningBusyId] = useState<string | null>(null);
  const [autoNpcLearning, setAutoNpcLearning] = useState<boolean>(true);
  const [envoyError, setEnvoyError] = useState<string | null>(null);
  const [isNegotiatingTreaty, setIsNegotiatingTreaty] = useState<boolean>(false);
  const npcLearnCursorRef = useRef<number>(0);
  const autoNpcLearningBusyRef = useRef<boolean>(false);
  const [aiGuideNpc, setAiGuideNpc] = useState<AiGuideNpcState>(() => loadGuideNpc());
  const aiGuideNpcRef = useRef(aiGuideNpc);
  aiGuideNpcRef.current = aiGuideNpc;
  const [aiAutoPlayEnabled, setAiAutoPlayEnabled] = useState<boolean>(false);
  const aiAutoPlayEnabledRef = useRef(aiAutoPlayEnabled);
  aiAutoPlayEnabledRef.current = aiAutoPlayEnabled;
  const [aiAutoPlayBusy, setAiAutoPlayBusy] = useState<boolean>(false);
  const [guideChatBusy, setGuideChatBusy] = useState<boolean>(false);
  const aiAutoPlayBusyRef = useRef<boolean>(false);
  const [aiAutoPlayLog, setAiAutoPlayLog] = useState<AiAutoPilotTurnRecord[]>(() =>
    loadAutoPilotLog()
  );
  const aiGuideTargetRef = useRef<{ x: number; z: number }>({
    x: aiGuideNpc.targetX,
    z: aiGuideNpc.targetZ,
  });
  const aiGuidePosRef = useRef<{ x: number; z: number }>({
    x: aiGuideNpc.x,
    z: aiGuideNpc.z,
  });
  const [pendingBlueprint, setPendingBlueprint] =
    useState<DrawnRoadSnapshot | null>(null);
  const [drawnWallsUi, setDrawnWallsUi] = useState<DrawnWallSnapshot[]>([]);
  const [pendingWallBlueprint, setPendingWallBlueprint] =
    useState<DrawnWallSnapshot | null>(null);
  const [vehiclesUi, setVehiclesUi] = useState<VehicleUiSnapshot[]>([]);
  const [tradeContracts, setTradeContracts] = useState<TradeContractRecord[]>([]);
  const tradeContractsRef = useRef<TradeContractRecord[]>(tradeContracts);
  tradeContractsRef.current = tradeContracts;
  const [tradeRouteMode, setTradeRouteMode] = useState<TradeRouteMode>('auto');
  const [manualWaypointsDraft, setManualWaypointsDraft] = useState<
    { id: string; label: string; x: number; z: number }[]
  >([]);
  const [tollFeePolicy, setTollFeePolicy] = useState<TollFeePolicy>('estandar');
  const tollFeePolicyRef = useRef<TollFeePolicy>(tollFeePolicy);
  tollFeePolicyRef.current = tollFeePolicy;
  const [tollEscortTier, setTollEscortTier] =
    useState<TollEscortTier>('guardia-vial');
  const [tradeTargetKingdomId, setTradeTargetKingdomId] = useState<string>('');
  const [tradeResourceKey, setTradeResourceKey] =
    useState<ScientificResourceKey>('madera');
  const [tradeAmount, setTradeAmount] = useState<number>(50);
  const [tradeKind, setTradeKind] = useState<
    'tratado-comercial' | 'venta-simple'
  >('tratado-comercial');
  const donEarningsLogRef = useRef<{ ts: number; amount: number; source: string }[]>([]);
  const [donesRateStats, setDonesRateStats] = useState<DonesRateStats>({
    donesPerMin: 0,
    buckets6x10s: [0, 0, 0, 0, 0, 0],
    lastSource: null,
    lastAmount: 0,
  });
  const donesRateStatsRef = useRef(donesRateStats);
  donesRateStatsRef.current = donesRateStats;
  const [caravanStats, setCaravanStats] = useState<CaravanLiveStats>({
    activeCount: 0,
    playerCount: 0,
    npcCount: 0,
    onFunctionalRoadCount: 0,
    totalCargoInTransit: 0,
    totalDeliveries: 0,
    avgSpeed: 0,
  });
  const caravanStatsRef = useRef(caravanStats);
  caravanStatsRef.current = caravanStats;
  const [kingdomWallStats, setKingdomWallStats] = useState<KingdomWallLiveStats>({
    totalKingdoms: 0,
    fortifiedCount: 0,
    expandedCount: 0,
    maxFortLevel: 0,
    avgDefensePct: 0,
    playerWall: null,
    topKingdoms: [],
  });
  const kingdomWallStatsRef = useRef(kingdomWallStats);
  kingdomWallStatsRef.current = kingdomWallStats;

  // Logros del Reino, Notificaciones +/-, Noticias Centralizadas y Cartera Personalizada
  const [resourceNotifications, setResourceNotifications] = useState<
    ResourceDeltaNotification[]
  >([]);
  const [worldFloatingToasts, setWorldFloatingToasts] = useState<
    {
      id: string;
      kind: 'positivo' | 'negativo' | 'mixto';
      title: string;
      deltaText: string;
      worldX: number;
      worldY: number;
      worldZ: number;
      expiresAt: number;
    }[]
  >([]);
  const worldFloatingToastsRef = useRef(worldFloatingToasts);
  worldFloatingToastsRef.current = worldFloatingToasts;
  const worldFloatingDomRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const lastWorldActionAnchorRef = useRef<{ x: number; y: number; z: number }>({
    x: 0,
    y: 4,
    z: 0,
  });
  const [guideNewsItems, setGuideNewsItems] = useState<GuideNewsEntry[]>([]);
  const [unreadGuideCount, setUnreadGuideCount] = useState<number>(0);
  const [visitedEmbassyKinds, setVisitedEmbassyKinds] = useState<
    InstitutionalBankKind[]
  >([]);
  const [unlockedKingdomAchievementIds, setUnlockedKingdomAchievementIds] =
    useState<string[]>([]);
  const [walletUnassignedAuQ, setWalletUnassignedAuQ] = useState<number>(300);
  const [walletAutoDistribute, setWalletAutoDistribute] = useState<boolean>(true);
  const [walletPockets, setWalletPockets] = useState<WalletPocket[]>(
    INITIAL_WALLET_POCKETS
  );
  const [walletExecutionsCount, setWalletExecutionsCount] = useState<number>(0);

  // Stadium Arena Combat State & Reto al Estadio Configurator
  const [selectedStadiumId, setSelectedStadiumId] = useState<string>(
    STADIUM_ARENAS_CATALOG[0].id
  );
  const [stadiumChampionId, setStadiumChampionId] = useState<string>('');
  const [challengeMode, setChallengeMode] = useState<'1v1' | 'grupo'>('1v1');
  const [challengeOpponentKind, setChallengeOpponentKind] = useState<
    'guardian' | 'rival'
  >('guardian');
  const [challengeSquadSize, setChallengeSquadSize] = useState<2 | 3 | 4>(3);
  const [challengeRivalId, setChallengeRivalId] = useState<string>('');
  const [stadiumStats, setStadiumStats] = useState<
    Record<string, { wins: number; lastWinner: string | null }>
  >({});
  const [activeArenaBattle, setActiveArenaBattle] =
    useState<ActiveArenaBattle | null>(null);
  const activeArenaBattleRef = useRef<ActiveArenaBattle | null>(null);
  activeArenaBattleRef.current = activeArenaBattle;
  const [lastArenaVictoryBanner, setLastArenaVictoryBanner] = useState<{
    stadiumName: string;
    rewardsSummary: string;
    donUnlockedName: string | null;
  } | null>(null);
  const [stadiumResultBanner, setStadiumResultBanner] = useState<{
    stadiumName: string;
    winnerName: string;
    rewardAuQ: number;
    newBalanceAuQ: number;
    outsideCoords: string;
    betOutcomeText: string | null;
  } | null>(null);
  const setStadiumResultBannerRef = useRef(setStadiumResultBanner);
  setStadiumResultBannerRef.current = setStadiumResultBanner;

  const [dialogueThoughts, setDialogueThoughts] = useState<
    DialogueThoughtEntry[]
  >([]);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const selectedNodeIdRef = useRef<string | null>(null);
  selectedNodeIdRef.current = selectedNodeId;
  const [followingNodeId, setFollowingNodeId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState<string>('');
  const [donLocations, setDonLocations] = useState<
    { id: string; index: number; name: string; collected: boolean; x: number; z: number }[]
  >([]);
  const [telemetry, setTelemetry] = useState({
    x: 0,
    y: 46,
    z: 95,
    groundElev: 0,
    yawDeg: 0,
    pitchDeg: -39,
    aliveCount: 0,
    combatCount: 0,
    dialogueCount: 0,
    structuresCount: 0,
    kingdomsCount: 0,
    donesCollected: 0,
    minesDiscovered: 0,
    totalMines: 0,
    fps: 60,
    frameMs: 16.6,
  });
  const telemetryRef = useRef(telemetry);
  telemetryRef.current = telemetry;
  const [bankLandmarks, setBankLandmarks] = useState<
    { id: string; kind: InstitutionalBankKind; x: number; z: number }[]
  >([]);

  const bonuses = computeQuantumBonuses(
    techLevels,
    collectedDonIds,
    primaryFocus,
    unlockedSpecialSkillIds
  );
  const councilBonuses = computeCouncilStadiumBonuses(councilRanks);
  const aeterBonuses = computeAeterBankBonuses(aeterInfluence);
  const alignmentSpec = getAlignmentDoctrine(conquerorAlignment);

  const grantConquerorExp = (amount: number) => {
    if (amount <= 0) return;
    setConquerorExp((prevExp) => {
      let total = prevExp + amount;
      let req = conquerorExpReq;
      let gainedLv = 0;
      while (total >= req) {
        total -= req;
        req = Math.floor(req * 1.5);
        gainedLv += 1;
      }
      if (gainedLv > 0) {
        const nextLv = conquerorLevel + gainedLv;
        setConquerorLevel(nextLv);
        setConquerorExpReq(req);
        const title = `¡Ascenso de Conquistador · Nivel ${nextLv}!`;
        const body = `Tu dominio en Piara Eterno crece (+${nextLv * 120} Conocimiento y prestigio en los Cinco Bancos).`;
        pushGuideNews('aeter', title, body, '#fbbf24');
        pushCouncilSpeech('nivel');
      }
      return total;
    });
  };

  const pushCouncilSpeech = (
    category: CouncilEventCategory,
    preferredKey?: CouncilBankKey,
    customMsg?: string
  ) => {
    const oracle = preferredKey
      ? (COUNCIL_ORACLES.find((o) => o.key === preferredKey) ?? COUNCIL_ORACLES[0])
      : COUNCIL_ORACLES[Math.floor(Math.random() * COUNCIL_ORACLES.length)];
    const pool = oracle.lines[category] ?? oracle.lines.idle;
    const text =
      customMsg ??
      pool[Math.floor(Math.random() * pool.length)] ??
      oracle.lines.idle[0];
    const entry: CouncilMessageEntry = {
      id: `cm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      ts: new Date().toTimeString().slice(0, 8),
      bankKey: oracle.key,
      aiName: oracle.aiName,
      bankLabel: oracle.bankLabel,
      accentCss: oracle.accentCss,
      category,
      message: text,
    };
    setCouncilLogs((prev) => [entry, ...prev].slice(0, 36));
    setGuideNewsItems((prev) =>
      [
        {
          id: `gn-${entry.id}`,
          ts: entry.ts,
          category: 'consejo' as const,
          title: `${entry.aiName} (${entry.bankLabel})`,
          body: entry.message,
          accentCss: entry.accentCss,
        },
        ...prev,
      ].slice(0, 60)
    );
    if (
      !(
        activeMenuRef.current.open &&
        activeMenuRef.current.menu === 'ia-voz' &&
        activeMenuRef.current.sub === 'guia-live' &&
        guideSubTabRef.current === 'notificaciones'
      )
    ) {
      setUnreadGuideCount((c) => Math.min(99, c + 1));
    }
  };

  // Live refs read by 3D simulation loop
  const simPausedRef = useRef(simPaused);
  simPausedRef.current = simPaused;
  const simSpeedRef = useRef(simSpeed);
  simSpeedRef.current = simSpeed;
  const moveSpeedRef = useRef<number>(SPEED_PRESETS[speedPresetIdx].value);
  moveSpeedRef.current = SPEED_PRESETS[speedPresetIdx].value;
  const techLevelsRef = useRef<TechLevelsMap>(techLevels);
  techLevelsRef.current = techLevels;
  const collectedDonsRef = useRef<string[]>(collectedDonIds);
  collectedDonsRef.current = collectedDonIds;
  const spentDonCountRef = useRef<number>(spentDonCount);
  spentDonCountRef.current = spentDonCount;
  const primaryFocusRef = useRef<GatherFocusKey>(primaryFocus);
  primaryFocusRef.current = primaryFocus;
  const secondaryFocusRef = useRef<GatherFocusKey | null>(secondaryFocus);
  secondaryFocusRef.current = secondaryFocus;
  const bonusesRef = useRef(bonuses);
  bonusesRef.current = bonuses;
  const councilBonusesRef = useRef(councilBonuses);
  councilBonusesRef.current = councilBonuses;
  const alignmentSpecRef = useRef(alignmentSpec);
  alignmentSpecRef.current = alignmentSpec;
  const councilRanksRef = useRef(councilRanks);
  councilRanksRef.current = councilRanks;
  const pushCouncilSpeechRef = useRef(pushCouncilSpeech);
  pushCouncilSpeechRef.current = pushCouncilSpeech;
  const unlockedSkillsRef = useRef<string[]>(unlockedSpecialSkillIds);
  unlockedSkillsRef.current = unlockedSpecialSkillIds;
  const craftedWeaponTierRef = useRef(craftedWeaponTier);
  craftedWeaponTierRef.current = craftedWeaponTier;
  const cargaSubitaUntilRef = useRef(cargaSubitaUntil);
  cargaSubitaUntilRef.current = cargaSubitaUntil;
  const followingNodeIdRef = useRef<string | null>(followingNodeId);
  followingNodeIdRef.current = followingNodeId;

  const pushGuideNews = (
    category: GuideNewsEntry['category'],
    title: string,
    body: string,
    accentCss: string,
    coords?: { x: number; z: number }
  ) => {
    const entry: GuideNewsEntry = {
      id: `gn-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      ts: new Date().toTimeString().slice(0, 8),
      category,
      title,
      body,
      accentCss,
      coords,
    };
    setGuideNewsItems((prev) => [entry, ...prev].slice(0, 60));
    if (
      !(
        activeMenuRef.current.open &&
        activeMenuRef.current.menu === 'ia-voz' &&
        activeMenuRef.current.sub === 'guia-live' &&
        guideSubTabRef.current === 'notificaciones'
      )
    ) {
      setUnreadGuideCount((c) => Math.min(99, c + 1));
    }
  };
  const pushGuideNewsRef = useRef(pushGuideNews);
  pushGuideNewsRef.current = pushGuideNews;

  const [aiKingdomToast, setAiKingdomToast] = useState<{
    id: string;
    kingdomId: string | null;
    kingdomName: string;
    rulerName: string;
    personality: 'Militarista' | 'Mercantil' | 'Místico' | 'Honorable';
    accentCss: string;
    message: string;
    x: number;
    z: number;
    routeId: string | null;
    routeLengthMeters: number;
    convertedToRoad: boolean;
  } | null>(null);
  const [kingdomVoiceEnabled, setKingdomVoiceEnabled] = useState<boolean>(true);
  const kingdomVoiceEnabledRef = useRef<boolean>(kingdomVoiceEnabled);
  kingdomVoiceEnabledRef.current = kingdomVoiceEnabled;
  const [kingdomVoiceStatus, setKingdomVoiceStatus] = useState<
    'idle' | 'loading' | 'speaking' | 'error'
  >('idle');
  const [kingdomVoiceName, setKingdomVoiceName] = useState<string | null>(null);
  const [kingdomVoiceError, setKingdomVoiceError] = useState<string | null>(null);
  const kingdomAudioRef = useRef<HTMLAudioElement | null>(null);
  const kingdomVoiceCacheRef = useRef<
    Map<string, { audioBase64: string; mimeType: string; voiceName: string }>
  >(new Map());
  const kingdomVoiceRequestSeqRef = useRef<number>(0);

  const stopKingdomVoiceAudio = () => {
    kingdomVoiceRequestSeqRef.current += 1;
    if (kingdomAudioRef.current) {
      try {
        kingdomAudioRef.current.pause();
        kingdomAudioRef.current.currentTime = 0;
      } catch {
        // ignore
      }
      kingdomAudioRef.current = null;
    }
    setKingdomVoiceStatus('idle');
  };

  useEffect(() => {
    return () => {
      if (kingdomAudioRef.current) {
        try {
          kingdomAudioRef.current.pause();
        } catch {
          // ignore
        }
        kingdomAudioRef.current = null;
      }
    };
  }, []);

  const speakKingdomDirectMessage = async (
    payload: {
      id: string;
      rulerName: string;
      kingdomName: string;
      personality: string;
      message: string;
      speakerRole?: 'reino' | 'emisario' | 'guia';
      profession?: string;
      temperament?: string;
    },
    manualClick = false,
    options?: { waitUntilEnded?: boolean; skipStop?: boolean }
  ): Promise<void> => {
    if (!options?.skipStop) {
      stopKingdomVoiceAudio();
    }
    const seq = kingdomVoiceRequestSeqRef.current;
    const cacheKey = `${payload.speakerRole ?? 'reino'}|${payload.profession ?? ''}|${payload.temperament ?? ''}|${payload.rulerName}|${payload.personality}|${payload.kingdomName}|${payload.message}`;
    setKingdomVoiceError(null);

    const playAudioClip = async (clip: {
      audioBase64: string;
      mimeType: string;
      voiceName: string;
    }): Promise<void> => {
      if (seq !== kingdomVoiceRequestSeqRef.current) return;
      setKingdomVoiceName(clip.voiceName);
      const audio = new Audio(
        `data:${clip.mimeType};base64,${clip.audioBase64}`
      );
      kingdomAudioRef.current = audio;

      await new Promise<void>((resolve) => {
        let settled = false;
        const finish = () => {
          if (settled) return;
          settled = true;
          if (kingdomAudioRef.current === audio) {
            kingdomAudioRef.current = null;
            setKingdomVoiceStatus('idle');
          }
          resolve();
        };
        const safetyTimer = window.setTimeout(finish, 26000);
        audio.onended = () => {
          window.clearTimeout(safetyTimer);
          finish();
        };
        audio.onerror = () => {
          window.clearTimeout(safetyTimer);
          if (kingdomAudioRef.current === audio) {
            kingdomAudioRef.current = null;
            setKingdomVoiceStatus('error');
            setKingdomVoiceError('No se pudo reproducir el clip de audio.');
          }
          if (!settled) {
            settled = true;
            resolve();
          }
        };
        setKingdomVoiceStatus('speaking');
        audio
          .play()
          .then(() => {
            if (!options?.waitUntilEnded) {
              window.clearTimeout(safetyTimer);
              if (!settled) {
                settled = true;
                resolve();
              }
            }
          })
          .catch(() => {
            window.clearTimeout(safetyTimer);
            if (kingdomAudioRef.current === audio) {
              kingdomAudioRef.current = null;
            }
            setKingdomVoiceStatus('idle');
            if (!manualClick) {
              setKingdomVoiceError('Pulsa "Escuchar Voz" para reproducir el audio.');
            }
            if (!settled) {
              settled = true;
              resolve();
            }
          });
      });
    };

    const cached = kingdomVoiceCacheRef.current.get(cacheKey);
    if (cached) {
      await playAudioClip(cached);
      return;
    }

    setKingdomVoiceStatus('loading');
    try {
      const res = await fetch('/api/kingdom-voice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rulerName: payload.rulerName,
          kingdomName: payload.kingdomName,
          personality: payload.personality,
          message: payload.message,
          speakerRole: payload.speakerRole,
          profession: payload.profession,
          temperament: payload.temperament,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (seq !== kingdomVoiceRequestSeqRef.current) return;
      if (!res.ok || !data?.audioBase64) {
        setKingdomVoiceStatus('error');
        setKingdomVoiceError(
          typeof data?.error === 'string'
            ? data.error
            : 'No se pudo generar voz diplomática.'
        );
        return;
      }
      const clip = {
        audioBase64: String(data.audioBase64),
        mimeType: String(data.mimeType || 'audio/wav'),
        voiceName: String(data.voiceName || 'Fenrir'),
      };
      kingdomVoiceCacheRef.current.set(cacheKey, clip);
      if (kingdomVoiceCacheRef.current.size > 32) {
        const firstKey = kingdomVoiceCacheRef.current.keys().next().value;
        if (firstKey) kingdomVoiceCacheRef.current.delete(firstKey);
      }
      await playAudioClip(clip);
    } catch {
      if (seq !== kingdomVoiceRequestSeqRef.current) return;
      setKingdomVoiceStatus('error');
      setKingdomVoiceError('Error de red al solicitar voz de Gemini TTS.');
    }
  };

  const speakVoiceHandoffSequence = async (
    turns: Array<{
      id: string;
      rulerName: string;
      kingdomName: string;
      personality: string;
      message: string;
      speakerRole: 'reino' | 'emisario' | 'guia';
      profession?: string;
      temperament?: string;
    }>,
    manualClick = false
  ): Promise<void> => {
    stopKingdomVoiceAudio();
    const mySeq = kingdomVoiceRequestSeqRef.current;
    for (const turn of turns) {
      if (mySeq !== kingdomVoiceRequestSeqRef.current) return;
      const clean = turn.message.trim();
      if (!clean) continue;
      await speakKingdomDirectMessage(
        { ...turn, message: clean },
        manualClick,
        { waitUntilEnded: true, skipStop: true }
      );
    }
  };

  const deliverKingdomDirectMessageRef = useRef<
    (payload: {
      kingdomId: string | null;
      kingdomName: string;
      rulerName: string;
      personality: 'Militarista' | 'Mercantil' | 'Místico' | 'Honorable';
      accentCss: string;
      message: string;
      x: number;
      z: number;
      routeId: string | null;
      routeLengthMeters: number;
      convertedToRoad: boolean;
    }) => void
  >(() => {});
  deliverKingdomDirectMessageRef.current = (payload) => {
    const id = `ait-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setAiKingdomToast({ id, ...payload });
    pushGuideNews(
      'reino',
      `[${payload.personality}] ${payload.rulerName} · ${payload.kingdomName}`,
      payload.message,
      payload.accentCss,
      { x: payload.x, z: payload.z }
    );
    if (kingdomVoiceEnabledRef.current) {
      void speakKingdomDirectMessage({ id, ...payload }, false);
    } else {
      stopKingdomVoiceAudio();
      setKingdomVoiceError(null);
    }
  };

  const dispatchKingdomMessengerRef = useRef<
    (payload: {
      kingdomId: string | null;
      kingdomName: string;
      rulerName: string;
      personality: 'Militarista' | 'Mercantil' | 'Místico' | 'Honorable';
      accentCss: string;
      message: string;
      x: number;
      z: number;
    }) => boolean
  >(() => false);

  const handleTreatyEnvoyArrivalRef = useRef<
    (payload: {
      direction: 'player-to-npc' | 'npc-to-player';
      kingdomId: string;
      kingdomName: string;
      rulerName: string;
      personality: 'Militarista' | 'Mercantil' | 'Místico' | 'Honorable';
      accentCss: string;
      envoyNodeId: string;
      envoyNodeName: string;
      envoyProfession: NodeProfessionKey;
      proposalType: DiplomaticProposalType;
      message: string;
      distanceMeters: number;
      x: number;
      z: number;
      routeId: string | null;
      convertedToRoad: boolean;
    }) => Promise<void>
  >(async () => {});

  const mapPlayStyleToVoicePersonality = (
    playStyle: string
  ): 'Militarista' | 'Mercantil' | 'Místico' | 'Honorable' => {
    const lower = playStyle.toLowerCase();
    if (lower.includes('militar')) return 'Militarista';
    if (lower.includes('mercantil')) return 'Mercantil';
    if (lower.includes('místic') || lower.includes('mistic')) return 'Místico';
    return 'Honorable';
  };

  useEffect(() => {
    saveKingdomPreferences(kingdomPreferences);
  }, [kingdomPreferences]);

  useEffect(() => {
    saveTreatyTalks(treatyTalks);
  }, [treatyTalks]);

  useEffect(() => {
    saveSmartNpcs(smartNpcs);
  }, [smartNpcs]);

  useEffect(() => {
    const externals = kingdoms.filter(
      (k) => k.id !== PLAYER_KINGDOM_ID && !k.id.startsWith('reino-j2')
    );
    if (externals.length === 0) return;
    setKingdomPreferences((prev) => {
      let changed = false;
      const next = { ...prev };
      for (const k of externals) {
        if (!next[k.id]) {
          next[k.id] = buildDefaultKingdomPreference({
            id: k.id,
            name: k.name,
            playStyle: k.playStyle,
            diplomacyStatus: kingdomDiplomacyRef.current[k.id]?.status ?? 'neutral',
          });
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [kingdoms]);

  handleTreatyEnvoyArrivalRef.current = async (payload) => {
    setEnvoyError(null);
    setIsNegotiatingTreaty(true);
    const kSnapshot = kingdoms.find((k) => k.id === payload.kingdomId);
    const existingPref =
      kingdomPreferencesRef.current[payload.kingdomId] ??
      buildDefaultKingdomPreference({
        id: payload.kingdomId,
        name: payload.kingdomName,
        playStyle: kSnapshot?.playStyle ?? 'Honorable',
        diplomacyStatus: kingdomDiplomacyRef.current[payload.kingdomId]?.status ?? 'neutral',
      });
    const envoyBonus = getEnvoyProfessionBonus(payload.envoyProfession);
    const currentDiplo =
      kingdomDiplomacyRef.current[payload.kingdomId]?.status ?? 'neutral';

    try {
      const resp = await fetch('/api/envoy-negotiation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          direction: payload.direction,
          kingdom: {
            id: payload.kingdomId,
            name: payload.kingdomName,
            rulerName: payload.rulerName,
            personality: payload.personality,
            playStyle: kSnapshot?.playStyle ?? 'Honorable',
            diplomacyStatus: currentDiplo,
            wallLevel: kSnapshot?.wallFortificationLevel ?? 1,
            members: kSnapshot?.memberIds.length ?? 6,
            preferences: existingPref,
          },
          envoy: {
            id: payload.envoyNodeId,
            name: payload.envoyNodeName,
            profession: payload.envoyProfession,
            bonusLabel: envoyBonus.label,
            bonusPct: envoyBonus.bonusPct,
            bestFor: envoyBonus.bestFor,
          },
          proposalType: payload.proposalType,
          playerMessage: payload.message,
          worldContext: {
            playerKingdomName:
              kingdoms.find((k) => k.id === PLAYER_KINGDOM_ID)?.name ?? 'Tu Capital',
            playerResources: sciResourcesRef.current,
            donesBalance,
            roadConnected: payload.convertedToRoad,
            recentTalksCount: treatyTalksRef.current.length,
          },
        }),
      });

      const data = await resp.json();
      if (!resp.ok) {
        setEnvoyError(
          data?.error || 'No se pudo completar la negociación con Gemini.'
        );
        return;
      }

      const nowStr = new Date().toTimeString().slice(0, 8);
      const outcome =
        data.outcome === 'aceptado' ||
        data.outcome === 'contrapropuesta' ||
        data.outcome === 'rechazado'
          ? data.outcome
          : 'contrapropuesta';
      const newStatus =
        data.newDiplomacyStatus === 'paz' ||
        data.newDiplomacyStatus === 'neutral' ||
        data.newDiplomacyStatus === 'guerra'
          ? data.newDiplomacyStatus
          : currentDiplo;
      const trustDelta =
        typeof data.trustDelta === 'number'
          ? Math.max(-25, Math.min(25, Math.round(data.trustDelta)))
          : 0;
      const turns = Array.isArray(data.turns) ? data.turns : [];

      const record: TreatyConversationRecord = {
        id: `talk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        ts: nowStr,
        direction: payload.direction,
        kingdomId: payload.kingdomId,
        kingdomName: payload.kingdomName,
        rulerName: payload.rulerName,
        accentCss: payload.accentCss,
        personality: payload.personality,
        envoyNodeId: payload.envoyNodeId,
        envoyName: payload.envoyNodeName,
        envoyProfession: payload.envoyProfession,
        proposalType: payload.proposalType,
        outcome,
        newDiplomacyStatus: newStatus,
        trustDelta,
        guideSummary: String(data.guideSummary || 'Acuerdo procesado por la IA Guía.'),
        counterOfferNote: data.counterOfferNote ? String(data.counterOfferNote) : undefined,
        learnedLesson: String(data.learnedLesson || 'El diálogo directo fortalece el reino.'),
        turns,
        distanceMeters: payload.distanceMeters,
      };

      setTreatyTalks((prev) => [record, ...prev].slice(0, 40));

      setKingdomPreferences((prev) => {
        const base = prev[payload.kingdomId] ?? existingPref;
        const nextTrust = Math.max(0, Math.min(100, base.trustScore + trustDelta));
        const nextLessons = [
          record.learnedLesson,
          ...base.learnedLessons.filter((l) => l !== record.learnedLesson),
        ].slice(0, 6);
        return {
          ...prev,
          [payload.kingdomId]: {
            ...base,
            trustScore: nextTrust,
            treatiesSigned: base.treatiesSigned + (outcome === 'aceptado' ? 1 : 0),
            treatiesRejected: base.treatiesRejected + (outcome === 'rechazado' ? 1 : 0),
            autonomousGoal: String(data.updatedAutonomousGoal || base.autonomousGoal),
            learnedLessons: nextLessons,
            lastDialogueAt: nowStr,
          },
        };
      });

      apiRef.current?.setKingdomDiplomacyStatus(payload.kingdomId, newStatus);

      if (outcome === 'aceptado') {
        playSfxTreatyBell();
        applyResourceDelta({ auQ: 120 });
        earnDonesRef.current(2, `Tratado con ${payload.kingdomName}`);
        emitWorldFloatingToast(
          'positivo',
          `Tratado Aceptado · ${payload.kingdomName}`,
          '+120 Au-Q · +2 Dones',
          { x: payload.x, z: payload.z }
        );
      }

      const envoyTurnText =
        turns.find((t: { speakerRole?: string; text?: string }) => t.speakerRole === 'emisario')?.text ||
        payload.message;
      const kingdomTurnText =
        turns.find((t: { speakerRole?: string; text?: string }) => t.speakerRole === 'reino')?.text ||
        record.guideSummary;

      const idToast = `ait-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setAiKingdomToast({
        id: idToast,
        kingdomId: payload.kingdomId,
        kingdomName: payload.kingdomName,
        rulerName: payload.rulerName,
        personality: payload.personality,
        accentCss: payload.accentCss,
        message: `${payload.envoyNodeName}: "${envoyTurnText}" — ${payload.rulerName}: "${kingdomTurnText}" [${outcome.toUpperCase()}]`,
        x: payload.x,
        z: payload.z,
        routeId: payload.routeId,
        routeLengthMeters: payload.distanceMeters,
        convertedToRoad: payload.convertedToRoad,
      });

      pushGuideNews(
        'reino',
        `Emisario ${payload.envoyNodeName} → ${payload.kingdomName} (${outcome.toUpperCase()})`,
        `${envoyTurnText} · ${payload.rulerName}: ${kingdomTurnText}`,
        payload.accentCss,
        { x: payload.x, z: payload.z }
      );

      // Voice handoff: Guide AI stops and yields the floor to the arriving Envoy,
      // then the Kingdom sovereign responds in their unique voice, then Guide closes.
      if (kingdomVoiceEnabledRef.current) {
        liveSessionRef.current?.appendTranscript(
          'model',
          `Cedo la voz al emisario ${payload.envoyNodeName}, que trae palabra oficial de ${payload.kingdomName}.`,
          'Aurelia (IA Guía)'
        );
        void speakVoiceHandoffSequence(
          [
            {
              id: `${record.id}-handoff`,
              rulerName: 'Aurelia',
              kingdomName: 'Oráculo de Aéter',
              personality: 'Místico',
              speakerRole: 'guia',
              message: `Atención, mi soberano. Ha llegado ${payload.envoyNodeName} desde ${payload.kingdomName}. Le cedo la palabra.`,
            },
            {
              id: `${record.id}-envoy`,
              rulerName: payload.envoyNodeName,
              kingdomName: payload.kingdomName,
              personality: payload.personality,
              speakerRole: 'emisario',
              profession: payload.envoyProfession,
              temperament: existingPref.temperament,
              message: envoyTurnText,
            },
            {
              id: `${record.id}-reino`,
              rulerName: payload.rulerName,
              kingdomName: payload.kingdomName,
              personality: payload.personality,
              speakerRole: 'reino',
              temperament: existingPref.temperament,
              message: kingdomTurnText,
            },
            {
              id: `${record.id}-guia-close`,
              rulerName: 'Aurelia',
              kingdomName: 'Oráculo de Aéter',
              personality: 'Místico',
              speakerRole: 'guia',
              message: record.guideSummary,
            },
          ],
          false
        );
      } else {
        stopKingdomVoiceAudio();
      }

      liveSessionRef.current?.appendTranscript(
        'tool',
        `Emisario ${payload.envoyNodeName} concluyó charla con ${payload.kingdomName}: ${outcome.toUpperCase()} (${newStatus.toUpperCase()}). ${record.guideSummary}`,
        'Diplomacia'
      );
      logRef.current(
        `📜 Tratado con ${payload.kingdomName}: ${outcome.toUpperCase()} (${trustDelta >= 0 ? `+${trustDelta}` : trustDelta} conf.)`,
        outcome === 'aceptado' ? 'ok' : outcome === 'rechazado' ? 'warn' : 'info'
      );
    } catch {
      setEnvoyError('Error de red al negociar tratado con el servidor.');
    } finally {
      setIsNegotiatingTreaty(false);
    }
  };

  const triggerSmartNpcLearning = async (targetNpcId?: string) => {
    if (autoNpcLearningBusyRef.current) return;
    const pool = smartNpcsRef.current;
    if (pool.length === 0) return;
    const npc = targetNpcId
      ? pool.find((n) => n.id === targetNpcId) ?? pool[0]
      : pool[npcLearnCursorRef.current % pool.length];
    if (!targetNpcId) {
      npcLearnCursorRef.current = (npcLearnCursorRef.current + 1) % pool.length;
    }

    autoNpcLearningBusyRef.current = true;
    setNpcLearningBusyId(npc.id);
    try {
      const externalList = kingdoms.filter(
        (k) => k.id !== PLAYER_KINGDOM_ID && !k.id.startsWith('reino-j2')
      );
      const warsCount = externalList.filter(
        (k) => kingdomDiplomacyRef.current[k.id]?.status === 'guerra'
      ).length;
      const peaceCount = externalList.filter(
        (k) => kingdomDiplomacyRef.current[k.id]?.status === 'paz'
      ).length;
      const latestTalk = treatyTalksRef.current[0];

      const resp = await fetch('/api/npc-learning', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          npc: {
            name: npc.name,
            profession: npc.profession,
            personality: npc.personality,
            homeKingdomName: npc.homeKingdomName,
            knowledgeLevel: npc.knowledgeLevel,
            currentHabit: npc.currentHabit,
            autonomousGoal: npc.autonomousGoal,
            playerOpinion: npc.playerOpinion,
            recentLessons: npc.memoryLog.slice(0, 3).map((m) => m.lesson),
          },
          worldObservations: {
            totalKingdoms: externalList.length,
            peaceTreatiesActive: peaceCount,
            warsActive: warsCount,
            activeCaravans: caravanStatsRef.current.activeCount,
            functionalRoads: roadNetworkStatsRef.current.functionalRoadsCount,
            playerResources: sciResourcesRef.current,
            donesBalance,
            lastTreatyOutcome: latestTalk
              ? `${latestTalk.kingdomName}: ${latestTalk.outcome} (${latestTalk.proposalType})`
              : 'Ninguno aún',
          },
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setEnvoyError(
          data?.error || 'El NPC no pudo completar su aprendizaje con Gemini.'
        );
        return;
      }

      const nowStr = new Date().toTimeString().slice(0, 8);
      const newLesson = String(data.newLesson || '').trim();
      const validHabit: SmartNpcHabit =
        data.currentHabit === 'comerciar' ||
        data.currentHabit === 'construir' ||
        data.currentHabit === 'vigilar' ||
        data.currentHabit === 'negociar' ||
        data.currentHabit === 'entrenar' ||
        data.currentHabit === 'explorar'
          ? data.currentHabit
          : npc.currentHabit;
      const xpGain = Math.max(15, Math.min(80, Number(data.xpGain) || 35));
      const opDelta = Math.max(-15, Math.min(15, Number(data.playerOpinionDelta) || 0));

      setSmartNpcs((prev) =>
        prev.map((item) => {
          if (item.id !== npc.id) return item;
          const totalXp = item.experiencePoints + xpGain;
          const levelsUp = Math.floor(totalXp / 100);
          const skills = data.newSkill
            ? Array.from(new Set([...item.learnedSkills, String(data.newSkill)])).slice(-8)
            : item.learnedSkills;
          return {
            ...item,
            knowledgeLevel: Math.min(99, item.knowledgeLevel + levelsUp),
            experiencePoints: totalXp % 100,
            currentHabit: validHabit,
            autonomousGoal: String(data.autonomousGoal || item.autonomousGoal),
            playerOpinion: Math.max(-100, Math.min(100, item.playerOpinion + opDelta)),
            lastThought: String(data.lastThought || item.lastThought),
            learnedSkills: skills,
            memoryLog: newLesson
              ? [{ ts: nowStr, lesson: newLesson }, ...item.memoryLog].slice(0, 12)
              : item.memoryLog,
            lastLearnedAt: nowStr,
          };
        })
      );

      if (data.wantsToSendEnvoy && activeEnvoysUi.length === 0 && externalList.length > 0) {
        const homeK =
          externalList.find((k) => k.name === npc.homeKingdomName) ??
          externalList[Math.floor(Math.random() * externalList.length)];
        const pref = kingdomPreferencesRef.current[homeK.id];
        apiRef.current?.dispatchTreatyEnvoy?.({
          kingdomId: homeK.id,
          proposalType: pref?.favoriteTreaty ?? 'tratado-comercial',
          message: `${npc.name} sugiere dialogar: ${String(data.autonomousGoal || 'busquemos un acuerdo estable.')}`,
          direction: 'npc-to-player',
        });
      }
    } catch {
      // Quietly avoid spamming user toast on background polling errors
    } finally {
      autoNpcLearningBusyRef.current = false;
      setNpcLearningBusyId(null);
    }
  };

  const triggerSmartNpcLearningRef = useRef(triggerSmartNpcLearning);
  triggerSmartNpcLearningRef.current = triggerSmartNpcLearning;

  const playTreatyTalkAudio = async (talk: TreatyConversationRecord) => {
    const pref = kingdomPreferencesRef.current[talk.kingdomId];
    const sequence = talk.turns.map((t, idx) => {
      const role: 'reino' | 'emisario' | 'guia' =
        t.speakerRole === 'emisario'
          ? 'emisario'
          : t.speakerRole === 'guia'
            ? 'guia'
            : 'reino';
      return {
        id: `${talk.id}-turn-${idx}`,
        rulerName: role === 'guia' ? 'Aurelia' : role === 'emisario' ? talk.envoyName : talk.rulerName,
        kingdomName: role === 'guia' ? 'Oráculo de Aéter' : talk.kingdomName,
        personality: role === 'guia' ? 'Místico' : talk.personality,
        speakerRole: role,
        profession: role === 'emisario' ? talk.envoyProfession : undefined,
        temperament: pref?.temperament,
        message: t.text,
      };
    });
    if (sequence.length === 0) {
      sequence.push({
        id: talk.id,
        rulerName: talk.rulerName,
        kingdomName: talk.kingdomName,
        personality: talk.personality,
        speakerRole: 'reino',
        profession: undefined,
        temperament: pref?.temperament,
        message: talk.guideSummary,
      });
    }
    await speakVoiceHandoffSequence(sequence, true);
  };

  useEffect(() => {
    if (!autoNpcLearning || simPaused) return;
    const id = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      void triggerSmartNpcLearningRef.current();
    }, 58000);
    return () => window.clearInterval(id);
  }, [autoNpcLearning, simPaused]);

  useEffect(() => {
    saveGuideNpc(aiGuideNpc);
    aiGuideTargetRef.current = { x: aiGuideNpc.targetX, z: aiGuideNpc.targetZ };
  }, [aiGuideNpc]);

  useEffect(() => {
    saveAutoPilotLog(aiAutoPlayLog);
  }, [aiAutoPlayLog]);

  const speakGuideNarration = async (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    await speakKingdomDirectMessage(
      {
        id: `aurelia-${Date.now()}`,
        rulerName: 'Aurelia',
        kingdomName: 'Oráculo de Aéter',
        personality: 'Místico',
        speakerRole: 'guia',
        message: clean,
      },
      true
    );
  };

  const getGuideRulesContext = (): GuideRulesContext => {
    const externals = kingdoms.filter(
      (k) => k.id !== PLAYER_KINGDOM_ID && !k.id.startsWith('reino-j2')
    );
    const hasPlayerKingdom = kingdoms.some((k) => k.id === PLAYER_KINGDOM_ID);
    const res = sciResourcesRef.current;
    return {
      playerMadera: res.madera ?? 0,
      playerMinerales: res.minerales ?? 0,
      playerAuQ: res.auQ ?? 0,
      externalKingdomsCount: externals.length,
      activeEnvoysCount: activeEnvoysUi.length,
      hasPlayerKingdom,
    };
  };

  const executeAiAutoPlayTurn = async () => {
    if (aiAutoPlayBusyRef.current) return;
    const npc = aiGuideNpcRef.current;
    const rules = getGuideRulesContext();
    const legal = computeLegalGuideActions(npc, rules);
    const externals = kingdoms.filter(
      (k) => k.id !== PLAYER_KINGDOM_ID && !k.id.startsWith('reino-j2')
    );
    const playerK = kingdoms.find((k) => k.id === PLAYER_KINGDOM_ID);

    aiAutoPlayBusyRef.current = true;
    setAiAutoPlayBusy(true);
    try {
      const resp = await fetch('/api/ai-autopilot-turn', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guideNpc: {
            name: npc.name,
            title: npc.title,
            hp: npc.hp,
            maxHp: npc.maxHp,
            stamina: npc.stamina,
            maxStamina: npc.maxStamina,
            auQPurse: npc.auQPurse,
            level: npc.level,
            x: Math.round(npc.x),
            z: Math.round(npc.z),
            cooldowns: npc.cooldowns,
            recentDiary: npc.diary.slice(0, 3),
          },
          allowedActions: legal.allowed,
          worldState: {
            playerKingdom: playerK
              ? {
                  name: playerK.name,
                  wallLevel: playerK.wallFortificationLevel,
                  members: playerK.memberIds.length,
                }
              : null,
            playerResources: sciResourcesRef.current,
            donesBalance,
            activeEnvoys: activeEnvoysUi.length,
            externalKingdoms: externals.slice(0, 6).map((k) => ({
              id: k.id,
              name: k.name,
              kingName: k.kingName,
              diplomacy: kingdomDiplomacyRef.current[k.id]?.status ?? 'neutral',
              trust: kingdomPreferencesRef.current[k.id]?.trustScore ?? 50,
            })),
          },
        }),
      });

      const data = await resp.json();
      if (!resp.ok) {
        setEnvoyError(
          data?.error || 'Aurelia no pudo consultar su próximo movimiento con Gemini.'
        );
        return;
      }

      // Enforce strict game rules: reject any action not present in legal.allowed
      const requestedAction = String(data.action || 'rest_recover') as AiAutoPilotActionType;
      const chosenAction: AiAutoPilotActionType = legal.allowed.includes(requestedAction)
        ? requestedAction
        : legal.allowed[0] ?? 'rest_recover';

      const mood: AiGuideMood =
        data.mood === 'serena' ||
        data.mood === 'decidida' ||
        data.mood === 'cautelosa' ||
        data.mood === 'inspirada' ||
        data.mood === 'vigilante'
          ? data.mood
          : 'decidida';

      let targetX = playerK ? playerK.centerX + 14 : 16;
      let targetZ = playerK ? playerK.centerZ + 14 : 18;
      let destinationLabel = playerK ? playerK.name : 'Capital';
      let costSummary = 'Sin coste material';
      let outcomeSummary = 'Movimiento completado';
      let staminaDelta = 0;
      let hpDelta = 0;
      let purseDelta = 0;
      let xpGain = 24;
      const nextCooldowns = { ...npc.cooldowns };

      if (chosenAction === 'gather_resources') {
        staminaDelta = -AUTOPILOT_RULES.GATHER_STAMINA_COST;
        targetX = (playerK?.centerX ?? 0) + Math.round((Math.random() - 0.5) * 140);
        targetZ = (playerK?.centerZ ?? 0) + Math.round((Math.random() - 0.5) * 140);
        destinationLabel = 'Veta cercana';
        const maderaGain = 28;
        const mineralesGain = 22;
        const auQGain = 35;
        applyResourceDelta({ madera: maderaGain, minerales: mineralesGain, auQ: auQGain });
        purseDelta = 18;
        costSummary = `${AUTOPILOT_RULES.GATHER_STAMINA_COST} energía`;
        outcomeSummary = `+${maderaGain} madera, +${mineralesGain} min., +${auQGain} Au-Q (+18 propios)`;
      } else if (chosenAction === 'send_envoy' && externals.length > 0) {
        const pickedK =
          externals.find((k) => k.id === data.targetKingdomId) ??
          externals[Math.floor(Math.random() * externals.length)];
        const validProposals: DiplomaticProposalType[] = [
          'tratado-comercial',
          'alianza-defensiva',
          'alto-el-fuego',
          'corredor-libre',
          'tributo-paz',
        ];
        const prop: DiplomaticProposalType = validProposals.includes(data.proposalType)
          ? data.proposalType
          : kingdomPreferencesRef.current[pickedK.id]?.favoriteTreaty ?? 'tratado-comercial';
        const dispatched = apiRef.current?.dispatchTreatyEnvoy?.({
          kingdomId: pickedK.id,
          proposalType: prop,
          message: String(data.strategicReason || 'Aurelia propone un pacto duradero.'),
          direction: 'player-to-npc',
        });
        staminaDelta = -AUTOPILOT_RULES.ENVOY_STAMINA_COST;
        nextCooldowns.envoy = AUTOPILOT_RULES.ENVOY_COOLDOWN_SEC;
        targetX = pickedK.centerX;
        targetZ = pickedK.centerZ;
        destinationLabel = `Rumbo a ${pickedK.name}`;
        costSummary = `${AUTOPILOT_RULES.ENVOY_STAMINA_COST} energía · Enf. ${AUTOPILOT_RULES.ENVOY_COOLDOWN_SEC}s`;
        outcomeSummary = dispatched
          ? `Emisario 3D enviado (${prop})`
          : 'Sin tropa disponible para escoltar';
        xpGain = 36;
      } else if (chosenAction === 'persuade_rival' && externals.length > 0) {
        // Prioritize hostile or low-trust kingdoms for functional philosophical persuasion
        const sortedRivals = [...externals].sort((a, b) => {
          const sa = kingdomDiplomacyRef.current[a.id]?.status === 'guerra' ? 0 : kingdomDiplomacyRef.current[a.id]?.status === 'neutral' ? 1 : 2;
          const sb = kingdomDiplomacyRef.current[b.id]?.status === 'guerra' ? 0 : kingdomDiplomacyRef.current[b.id]?.status === 'neutral' ? 1 : 2;
          if (sa !== sb) return sa - sb;
          return (kingdomPreferencesRef.current[a.id]?.trustScore ?? 50) - (kingdomPreferencesRef.current[b.id]?.trustScore ?? 50);
        });
        const pickedK =
          externals.find((k) => k.id === data.targetKingdomId) ?? sortedRivals[0];
        const prevStatus = kingdomDiplomacyRef.current[pickedK.id]?.status ?? 'neutral';
        const trustGain = prevStatus === 'guerra' ? 14 : 10;
        const auQGain = prevStatus === 'guerra' ? 58 : prevStatus === 'neutral' ? 46 : 38;
        const maderaGain = 22;
        const mineralesGain = 16;
        applyResourceDelta({ auQ: auQGain, madera: maderaGain, minerales: mineralesGain });
        purseDelta = 16;
        staminaDelta = -AUTOPILOT_RULES.PERSUADE_STAMINA_COST;
        nextCooldowns.persuade = AUTOPILOT_RULES.PERSUADE_COOLDOWN_SEC;

        const nextStatus: 'neutral' | 'paz' =
          prevStatus === 'guerra' ? 'neutral' : 'paz';
        if (nextStatus !== prevStatus) {
          apiRef.current?.setKingdomDiplomacyStatus(pickedK.id, nextStatus);
        }
        setKingdomPreferences((prev) => {
          const existing = prev[pickedK.id];
          if (!existing) return prev;
          return {
            ...prev,
            [pickedK.id]: {
              ...existing,
              trustScore: Math.min(100, existing.trustScore + trustGain),
              lastDialogueAt: new Date().toTimeString().slice(0, 8),
              learnedLessons: [
                'Aurelia persuadió con diálogo justo y reciprocidad económica.',
                ...existing.learnedLessons.slice(0, 5),
              ],
            },
          };
        });
        targetX = Math.round(((playerK?.centerX ?? 0) + pickedK.centerX) * 0.55);
        targetZ = Math.round(((playerK?.centerZ ?? 0) + pickedK.centerZ) * 0.55);
        destinationLabel = `Parlamento con ${pickedK.name}`;
        costSummary = `${AUTOPILOT_RULES.PERSUADE_STAMINA_COST} energía · Enf. ${AUTOPILOT_RULES.PERSUADE_COOLDOWN_SEC}s`;
        outcomeSummary = `+${auQGain} Au-Q, +${maderaGain} mad., +${mineralesGain} min. · ${prevStatus.toUpperCase()}→${nextStatus.toUpperCase()} (+${trustGain} conf.)`;
        xpGain = 48;

        playSfxPersuasionChime();
        const spokenArg = String(
          data.persuasionLine ||
            `Soberano de ${pickedK.name}, la concordia y el intercambio mutuo multiplican el bienestar de ambos pueblos sin derramar hierro.`
        ).trim();
        const persuasionRecord: TreatyConversationRecord = {
          id: `persuade-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          ts: new Date().toTimeString().slice(0, 8),
          direction: 'player-to-npc',
          kingdomId: pickedK.id,
          kingdomName: pickedK.name,
          rulerName: pickedK.kingName,
          accentCss: pickedK.accentCss,
          personality: (() => {
            const temp = kingdomPreferencesRef.current[pickedK.id]?.temperament;
            if (temp === 'militar' || temp === 'expansivo') return 'Militarista';
            if (temp === 'mercantil') return 'Mercantil';
            if (temp === 'mistico') return 'Místico';
            return 'Honorable';
          })(),
          envoyNodeId: 'aurelia-guide-npc',
          envoyName: 'Aurelia (Filósofa IA)',
          envoyProfession: 'erudito',
          proposalType: 'tratado-comercial',
          outcome: 'aceptado',
          newDiplomacyStatus: nextStatus,
          trustDelta: trustGain,
          guideSummary: `Persuasión filosófica funcional ante ${pickedK.name}: +${auQGain} Au-Q, +${maderaGain} mad., +${mineralesGain} min.`,
          learnedLesson: 'La palabra justa desarma la hostilidad y transforma rivales en socios.',
          turns: [
            { speakerRole: 'guia', speakerName: 'Aurelia', text: spokenArg },
            {
              speakerRole: 'reino',
              speakerName: pickedK.kingName,
              text: `Tu argumento honra a nuestros sabios, Aurelia. Elevamos nuestra confianza (+${trustGain}) y compartimos suministros con tu soberano.`,
            },
          ],
          distanceMeters: Math.round(Math.hypot(pickedK.centerX - (playerK?.centerX ?? 0), pickedK.centerZ - (playerK?.centerZ ?? 0))),
        };
        setTreatyTalks((prev) => [persuasionRecord, ...prev].slice(0, 40));
      } else if (chosenAction === 'fortify_wall') {
        staminaDelta = -AUTOPILOT_RULES.FORTIFY_STAMINA_COST;
        nextCooldowns.fortify = AUTOPILOT_RULES.FORTIFY_COOLDOWN_SEC;
        applyResourceDelta({
          madera: -AUTOPILOT_RULES.FORTIFY_MADERA_COST,
          minerales: -AUTOPILOT_RULES.FORTIFY_MINERALES_COST,
        });
        apiRef.current?.fortifyPlayerKingdomWall?.('J1');
        targetX = (playerK?.centerX ?? 0) + 22;
        targetZ = (playerK?.centerZ ?? 0) - 18;
        destinationLabel = 'Muralla de la Capital';
        costSummary = `${AUTOPILOT_RULES.FORTIFY_MADERA_COST} mad., ${AUTOPILOT_RULES.FORTIFY_MINERALES_COST} min., ${AUTOPILOT_RULES.FORTIFY_STAMINA_COST} energ.`;
        outcomeSummary = 'Refuerzo estructural ejecutado';
        xpGain = 42;
      } else if (chosenAction === 'deploy_trade') {
        const pursePay = Math.min(npc.auQPurse, AUTOPILOT_RULES.TRADE_AUQ_COST);
        const kingdomPay = Math.max(0, AUTOPILOT_RULES.TRADE_AUQ_COST - pursePay);
        purseDelta = -pursePay + 32;
        if (kingdomPay > 0) applyResourceDelta({ auQ: -kingdomPay + 48 });
        else applyResourceDelta({ auQ: 48 });
        staminaDelta = -AUTOPILOT_RULES.TRADE_STAMINA_COST;
        nextCooldowns.trade = AUTOPILOT_RULES.TRADE_COOLDOWN_SEC;
        const pulseMsg = apiRef.current?.aiTriggerEconomyPulse?.() ?? 'Intercambio completado';
        targetX = (playerK?.centerX ?? 0) - 42;
        targetZ = (playerK?.centerZ ?? 0) + 34;
        destinationLabel = 'Plaza Comercial';
        costSummary = `${AUTOPILOT_RULES.TRADE_AUQ_COST} Au-Q · ${AUTOPILOT_RULES.TRADE_STAMINA_COST} energía`;
        outcomeSummary = pulseMsg;
        xpGain = 34;
      } else if (chosenAction === 'patrol_frontier') {
        staminaDelta = -AUTOPILOT_RULES.PATROL_STAMINA_COST;
        const borderK = externals[Math.floor(Math.random() * Math.max(1, externals.length))];
        targetX = borderK
          ? Math.round(((playerK?.centerX ?? 0) + borderK.centerX) * 0.5)
          : (playerK?.centerX ?? 0) + 120;
        targetZ = borderK
          ? Math.round(((playerK?.centerZ ?? 0) + borderK.centerZ) * 0.5)
          : (playerK?.centerZ ?? 0) - 105;
        destinationLabel = borderK ? `Frontera con ${borderK.name}` : 'Perímetro externo';
        costSummary = `${AUTOPILOT_RULES.PATROL_STAMINA_COST} energía`;
        outcomeSummary = 'Reconocimiento fronterizo activo';
        xpGain = 26;
      } else if (chosenAction === 'train_stadium') {
        staminaDelta = -AUTOPILOT_RULES.STADIUM_STAMINA_COST;
        purseDelta = -AUTOPILOT_RULES.STADIUM_AUQ_COST;
        nextCooldowns.stadium = AUTOPILOT_RULES.STADIUM_COOLDOWN_SEC;
        const arena = STADIUM_ARENAS_CATALOG[0];
        targetX = arena.x;
        targetZ = arena.z;
        destinationLabel = arena.name;
        earnDonesRef.current(1, 'Práctica de Aurelia en el Estadio');
        costSummary = `${AUTOPILOT_RULES.STADIUM_AUQ_COST} Au-Q propios · ${AUTOPILOT_RULES.STADIUM_STAMINA_COST} energía`;
        outcomeSummary = 'Maestría elevada (+1 Don)';
        xpGain = 50;
      } else {
        staminaDelta = 38;
        hpDelta = 24;
        targetX = (playerK?.centerX ?? 0) + 14;
        targetZ = (playerK?.centerZ ?? 0) + 14;
        destinationLabel = 'Santuario de la Capital';
        costSummary = 'Tiempo de descanso';
        outcomeSummary = '+38 energía · +24 vida';
        xpGain = 10;
      }

      const narration = String(
        data.narration ||
          'Muevo mis pasos bajo las leyes del dominio, midiendo cada latido de energía antes de obrar.'
      ).trim();
      const nowStr = new Date().toTimeString().slice(0, 8);

      setAiGuideNpc((prev) => {
        const nextXp = prev.xp + xpGain;
        const lvlUps = Math.floor(nextXp / 100);
        return {
          ...prev,
          x: aiGuidePosRef.current.x,
          z: aiGuidePosRef.current.z,
          targetX,
          targetZ,
          hp: Math.max(10, Math.min(prev.maxHp, prev.hp + hpDelta)),
          stamina: Math.max(0, Math.min(prev.maxStamina, prev.stamina + staminaDelta)),
          auQPurse: Math.max(0, prev.auQPurse + purseDelta),
          level: Math.min(99, prev.level + lvlUps),
          xp: nextXp % 100,
          currentAction: chosenAction,
          currentDestinationLabel: destinationLabel,
          mood,
          lastSpokenLine: narration,
          cooldowns: nextCooldowns,
          movesExecuted: prev.movesExecuted + 1,
          diary: [
            { ts: nowStr, action: chosenAction, entry: String(data.diaryEntry || narration) },
            ...prev.diary,
          ].slice(0, 14),
        };
      });

      const logEntry: AiAutoPilotTurnRecord = {
        id: `ap-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        ts: nowStr,
        action: chosenAction,
        actionLabel: ACTION_LABELS[chosenAction],
        costSummary,
        outcomeSummary,
        narration,
        strategicReason: String(data.strategicReason || ''),
        mood,
        x: Math.round(targetX),
        z: Math.round(targetZ),
      };
      setAiAutoPlayLog((prev) => [logEntry, ...prev].slice(0, 35));

      pushGuideNews(
        'reino',
        `Aurelia (IA) · ${ACTION_LABELS[chosenAction]}`,
        narration,
        '#22d3ee',
        { x: Math.round(targetX), z: Math.round(targetZ) }
      );
      liveSessionRef.current?.appendTranscript('model', narration, 'Aurelia (IA)');
      if (aiAutoPlayEnabledRef.current || kingdomVoiceEnabledRef.current) {
        void speakGuideNarration(narration);
      }
      logRef.current(
        `✦ Aurelia ejecutó «${ACTION_LABELS[chosenAction]}» (${costSummary}).`,
        'info'
      );
    } catch {
      setEnvoyError('Error de red al ejecutar la jugada automática de Aurelia.');
    } finally {
      aiAutoPlayBusyRef.current = false;
      setAiAutoPlayBusy(false);
    }
  };

  const executeAiAutoPlayTurnRef = useRef(executeAiAutoPlayTurn);
  executeAiAutoPlayTurnRef.current = executeAiAutoPlayTurn;

  const toggleKingdomAutoGovernment = () => {
    const next = !aiAutoPlayEnabledRef.current;
    aiAutoPlayEnabledRef.current = next;
    setAiAutoPlayEnabled(next);
    if (next) {
      kingdomVoiceEnabledRef.current = true;
      setAutoNpcLearning(true);
      setKingdomVoiceEnabled(true);
      const pK = kingdoms.find((k) => k.id === PLAYER_KINGDOM_ID);
      const res = sciResourcesRef.current;
      const announcement = `Soberano, asumo desde este instante el gobierno pensante de ${pK?.name ?? 'tu reino'}. He activado la autonomía de nuestros habitantes, contemplo nuestras reservas (${Math.round(res.auQ ?? 0)} Au-Q y ${Math.round(res.madera ?? 0)} de madera) y persuadiré con inteligencia a cada reino rival para prosperar sin crueldad, relatándote en voz alta cada paso.`;
      setAiGuideNpc((g) => ({
        ...g,
        mood: 'inspirada',
        lastSpokenLine: announcement,
      }));
      liveSessionRef.current?.appendTranscript('model', announcement, 'Aurelia (Gobierno IA)');
      pushGuideNews(
        'reino',
        'Gobierno Automático IA · Activado',
        announcement,
        '#22d3ee',
        pK ? { x: pK.centerX, z: pK.centerZ } : undefined
      );
      void speakGuideNarration(announcement);
      void triggerSmartNpcLearningRef.current();
      logRef.current(
        '✦ Gobierno IA activado: Aurelia preparó y administra tu reino narrando cada cambio por voz.',
        'ok'
      );
    } else {
      const farewell = 'De acuerdo, te devuelvo el timón directo de tu reino. Quedo atenta a tu próxima voz.';
      liveSessionRef.current?.appendTranscript('model', farewell, 'Aurelia (Gobierno IA)');
      if (kingdomVoiceEnabledRef.current) {
        void speakGuideNarration(farewell);
      }
      logRef.current('✦ Gobierno IA pausado; retomas el mando manual.', 'info');
    }
  };

  // Real-time stamina regeneration & cooldown countdown for Aurelia's embodied NPC
  useEffect(() => {
    if (simPaused) return;
    const id = window.setInterval(() => {
      setAiGuideNpc((prev) => ({
        ...prev,
        x: aiGuidePosRef.current.x,
        z: aiGuidePosRef.current.z,
        stamina: Math.min(prev.maxStamina, prev.stamina + 2.2),
        hp: Math.min(prev.maxHp, prev.hp + 0.6),
        cooldowns: {
          envoy: Math.max(0, prev.cooldowns.envoy - 2),
          persuade: Math.max(0, (prev.cooldowns.persuade ?? 0) - 2),
          fortify: Math.max(0, prev.cooldowns.fortify - 2),
          trade: Math.max(0, prev.cooldowns.trade - 2),
          stadium: Math.max(0, prev.cooldowns.stadium - 2),
        },
      }));
    }, 2000);
    return () => window.clearInterval(id);
  }, [simPaused]);

  const handleDirectGuideChat = async (userMessage: string): Promise<string | null> => {
    const clean = userMessage.trim();
    if (!clean) return null;
    setGuideChatBusy(true);
    setEnvoyError(null);
    try {
      const pK = kingdoms.find((k) => k.id === PLAYER_KINGDOM_ID);
      const externals = kingdoms.filter(
        (k) => k.id !== PLAYER_KINGDOM_ID && !k.id.startsWith('reino-j2')
      );
      const resp = await fetch('/api/guide-philosopher-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userMessage: clean,
          worldState: {
            playerKingdomName: pK?.name ?? 'Tu Capital',
            playerResources: sciResourcesRef.current,
            donesBalance,
            autoGovernmentActive: aiAutoPlayEnabledRef.current,
            kingdomsSummary: externals.slice(0, 6).map((k) => ({
              name: k.name,
              kingName: k.kingName,
              status: kingdomDiplomacyRef.current[k.id]?.status ?? 'neutral',
              trust: kingdomPreferencesRef.current[k.id]?.trustScore ?? 50,
            })),
          },
        }),
      });
      const data = await resp.json();
      if (!resp.ok || !data?.reply) {
        setEnvoyError(data?.error || 'Aurelia no pudo responder en este instante.');
        return null;
      }
      const reply = String(data.reply).trim();
      setAiGuideNpc((g) => ({ ...g, lastSpokenLine: reply, mood: 'serena' }));
      liveSessionRef.current?.appendTranscript('user', clean, 'Soberano');
      liveSessionRef.current?.appendTranscript('model', reply, 'Aurelia (Filósofa IA)');
      void speakGuideNarration(reply);
      return reply;
    } catch {
      setEnvoyError('Error de red al conversar con Aurelia.');
      return null;
    } finally {
      setGuideChatBusy(false);
    }
  };

  // Direct autonomous Auto-Play loop (acts immediately without asking permission when enabled)
  useEffect(() => {
    if (!aiAutoPlayEnabled || simPaused) return;
    void executeAiAutoPlayTurnRef.current();
    const id = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      void executeAiAutoPlayTurnRef.current();
    }, 22000);
    return () => window.clearInterval(id);
  }, [aiAutoPlayEnabled, simPaused]);

  // Organic Living World Chronicles (seasonal prosperity & philosophical tides)
  useEffect(() => {
    if (simPaused) return;
    const livingEvents = [
      {
        title: 'Congreso de Filósofos',
        body: 'Eruditos de distintos reinos intercambian pergaminos de armonía en las plazas (+24 Au-Q, +1 Don).',
        auQ: 24,
        madera: 8,
        dones: 1,
        accent: '#22d3ee',
      },
      {
        title: 'Brisa de Oricalco',
        body: 'Corrientes minerales enriquecen las vetas del dominio y templan las murallas (+18 Min., +18 Au-Q).',
        auQ: 18,
        minerales: 18,
        dones: 0,
        accent: '#fbbf24',
      },
      {
        title: 'Feria del Estadio de los 50',
        body: 'Mercaderes y cronistas celebran los duelos arcanos en torno a la capital (+30 Au-Q, +12 Mad.).',
        auQ: 30,
        madera: 12,
        dones: 0,
        accent: '#a78bfa',
      },
      {
        title: 'Tregua de las Murallas',
        body: 'Las guardias fronterizas comparten raciones y reducen fricciones diplomáticas (+20 Au-Q, +1 Don).',
        auQ: 20,
        minerales: 10,
        dones: 1,
        accent: '#34d399',
      },
    ];
    let eventIdx = 0;
    const id = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      const ev = livingEvents[eventIdx % livingEvents.length];
      eventIdx += 1;
      applyResourceDeltaRef.current({
        auQ: ev.auQ,
        madera: ev.madera ?? 0,
        minerales: ev.minerales ?? 0,
      });
      if (ev.dones > 0) {
        earnDonesRef.current(ev.dones, ev.title);
      }
      pushGuideNewsRef.current('aeter', `✦ ${ev.title}`, ev.body, ev.accent);
    }, 78000);
    return () => window.clearInterval(id);
  }, [simPaused]);

  const [musicPlayerVisible, setMusicPlayerVisible] = useState<boolean>(
    () => typeof window === 'undefined' || window.innerWidth >= 1024
  );
  const liveKingdomPoolRef = useRef<
    { id: string; name: string; kingName: string; accentCss: string; centerX: number; centerZ: number }[]
  >([]);

  const triggerAiKingdomTransmission = (
    eventType: 'bulk_recruit' | 'war_declared' | 'trade_deal' | 'idle' = 'bulk_recruit'
  ) => {
    const personas: {
      rulerName: string;
      fallbackKingdom: string;
      personality: 'Militarista' | 'Mercantil' | 'Místico' | 'Honorable';
      accentCss: string;
      lines: Record<'bulk_recruit' | 'war_declared' | 'trade_deal' | 'idle', string>;
    }[] = [
      {
        rulerName: 'Emperador Kaelen',
        fallbackKingdom: 'Hegemonía de Hierro',
        personality: 'Militarista',
        accentCss: '#f43f5e',
        lines: {
          bulk_recruit: '¡Vuestras nuevas legiones no intimidan nuestras murallas! Mantened vuestros escuadrones lejos de nuestros bosques y minas.',
          war_declared: 'Nuestras vanguardias ya marchan sobre las cordilleras. ¡El acero decidirá la soberanía del globo!',
          trade_deal: 'Aceptaremos paso libre solo si vuestras tropas respetan nuestras fronteras occidentales.',
          idle: 'Nuestros exploradores vigilan las tierras altas. ¿Traéis comercio o desafío abierto?',
        },
      },
      {
        rulerName: 'Oráculo Callista',
        fallbackKingdom: 'Banco de la Serenidad',
        personality: 'Místico',
        accentCss: '#c084fc',
        lines: {
          bulk_recruit: 'Las líneas del globo vibran con vuestra movilización. Recordad que cada soldado altera el equilibrio del Aéter.',
          war_declared: 'Las estrellas lamentan el choque venidero. Buscad redención en las Fuentes de la Reencarnación.',
          trade_deal: 'El intercambio armónico multiplica los Dones en ambos hemisferios del planeta.',
          idle: 'Observamos calma en el horizonte oceánico. Nuestras rutas espirituales están abiertas para vuestros emisarios.',
        },
      },
      {
        rulerName: 'Reina Aeliana',
        fallbackKingdom: 'Imperio de Jade',
        personality: 'Mercantil',
        accentCss: '#34d399',
        lines: {
          bulk_recruit: 'Vuestro despliegue militar exige suministros. Nuestras caravanas pueden abasteceros con madera y alimento a buen precio.',
          war_declared: 'La guerra encarece las rutas marítimas. Recalcularemos aranceles en todas las carreteras.',
          trade_deal: '¡Excelente acuerdo! Nuestras caravanas ya trazan ruta hacia vuestra Capital.',
          idle: 'Los bosques del sur producen en abundancia. ¿Firmamos un pacto de libre comercio hoy?',
        },
      },
      {
        rulerName: 'Sovereign Vex',
        fallbackKingdom: 'Coalición del Horizonte',
        personality: 'Honorable',
        accentCss: '#fbbf24',
        lines: {
          bulk_recruit: 'Un ejército digno de respeto. Si buscáis gloria verdadera, probad vuestros campeones en el Estadio.',
          war_declared: 'Respondemos con honor al llamado de batalla. ¡Que prevalezca el mejor estratega!',
          trade_deal: 'La palabra sellada entre reinos vale más que el oro cuántico.',
          idle: 'Nuestras guarniciones saludan vuestro estandarte desde las mesetas del este.',
        },
      },
    ];
    const picked = personas[Math.floor(Math.random() * personas.length)];
    const realPool = liveKingdomPoolRef.current;
    const realKingdom =
      realPool.length > 0
        ? realPool[Math.floor(Math.random() * realPool.length)]
        : null;
    const kingdomName = realKingdom?.name ?? picked.fallbackKingdom;
    const rulerName = realKingdom?.kingName ?? picked.rulerName;
    const accentCss = realKingdom?.accentCss ?? picked.accentCss;
    const msg = picked.lines[eventType] ?? picked.lines.idle;
    const coords = realKingdom
      ? { x: Math.round(realKingdom.centerX), z: Math.round(realKingdom.centerZ) }
      : { x: 420, z: -280 };

    const dispatched = dispatchKingdomMessengerRef.current({
      kingdomId: realKingdom?.id ?? null,
      kingdomName,
      rulerName,
      personality: picked.personality,
      accentCss,
      message: msg,
      x: coords.x,
      z: coords.z,
    });
    if (!dispatched) {
      deliverKingdomDirectMessageRef.current({
        kingdomId: realKingdom?.id ?? null,
        kingdomName,
        rulerName,
        personality: picked.personality,
        accentCss,
        message: msg,
        x: coords.x,
        z: coords.z,
        routeId: null,
        routeLengthMeters: 0,
        convertedToRoad: false,
      });
    }
  };

  const emitWorldFloatingToast = (
    kind: 'positivo' | 'negativo' | 'mixto',
    title: string,
    deltaText: string,
    worldCoords?: { x: number; y?: number; z: number }
  ) => {
    const anchor = lastWorldActionAnchorRef.current;
    const worldX = worldCoords ? worldCoords.x : anchor.x;
    const worldZ = worldCoords ? worldCoords.z : anchor.z;
    const worldY =
      worldCoords && typeof worldCoords.y === 'number'
        ? worldCoords.y
        : worldCoords
          ? Math.max(2, anchor.y)
          : anchor.y;
    const id = `wft-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const expiresAt = performance.now() + 1000;
    setWorldFloatingToasts((prev) =>
      [
        ...prev.filter((item) => item.expiresAt > performance.now()),
        { id, kind, title, deltaText, worldX, worldY, worldZ, expiresAt },
      ].slice(-5)
    );
    window.setTimeout(() => {
      setWorldFloatingToasts((prev) => prev.filter((item) => item.id !== id));
    }, 1020);
  };

  const pushResourceDeltaNotification = (
    kind: 'positivo' | 'negativo' | 'mixto',
    title: string,
    deltaText: string,
    detail?: string,
    worldCoords?: { x: number; y?: number; z: number }
  ) => {
    const id = `rn-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const entry: ResourceDeltaNotification = {
      id,
      kind,
      title,
      deltaText,
      detail,
      createdAt: Date.now(),
    };
    setResourceNotifications((prev) => [entry, ...prev].slice(0, 60));
    emitWorldFloatingToast(kind, title, deltaText, worldCoords);
    if (
      !(
        activeMenuRef.current.open &&
        activeMenuRef.current.menu === 'ia-voz' &&
        activeMenuRef.current.sub === 'guia-live' &&
        guideSubTabRef.current === 'notificaciones'
      )
    ) {
      setUnreadGuideCount((c) => Math.min(99, c + 1));
    }
  };

  const applyResourceDelta = (delta: Partial<ScientificResources>) => {
    setSciResources((prev) => {
      const next = { ...prev };
      (Object.keys(delta) as (keyof ScientificResources)[]).forEach((k) => {
        const diff = delta[k];
        if (typeof diff === 'number' && diff !== 0) {
          next[k] = Math.max(0, (prev[k] ?? 0) + diff);
        }
      });
      return next;
    });
  };

  const walletAutoDistributeRef = useRef<boolean>(walletAutoDistribute);
  walletAutoDistributeRef.current = walletAutoDistribute;

  const creditWalletAuQ = (amount: number, _sourceLabel?: string) => {
    if (amount <= 0) return;
    if (!walletAutoDistributeRef.current) {
      setWalletUnassignedAuQ((prev) => prev + amount);
      return;
    }
    const sumPct = walletPockets.reduce((s, p) => s + p.splitPct, 0);
    if (sumPct <= 0) {
      setWalletUnassignedAuQ((u) => u + amount);
      return;
    }
    setWalletPockets((prev) => {
      const activeSumPct = prev.reduce((s, p) => s + p.splitPct, 0);
      if (activeSumPct <= 0) return prev;
      let assignedSum = 0;
      return prev.map((p, idx) => {
        const share =
          idx === prev.length - 1
            ? Math.max(0, amount - assignedSum)
            : Math.floor((amount * p.splitPct) / activeSumPct);
        assignedSum += share;
        return { ...p, balanceAuQ: p.balanceAuQ + share };
      });
    });
  };

  const markEmbassyVisited = (kind: InstitutionalBankKind) => {
    const bSpec = getInstitutionalBankSpec(kind);
    if (bSpec.tier !== 'embajada-banco') return;
    setVisitedEmbassyKinds((prev) =>
      prev.includes(kind) ? prev : [...prev, kind]
    );
  };

  const pushMarketTransaction = (
    tx: Omit<DynamicMarketTransaction, 'id' | 'ts'>
  ) => {
    const entry: DynamicMarketTransaction = {
      ...tx,
      id: `mtx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      ts: new Date().toTimeString().slice(0, 8),
    };
    setMarketTransactions((prev) => [entry, ...prev].slice(0, 32));
  };

  const emitWorldFloatingToastRef = useRef(emitWorldFloatingToast);
  emitWorldFloatingToastRef.current = emitWorldFloatingToast;
  const pushResourceDeltaRef = useRef(pushResourceDeltaNotification);
  pushResourceDeltaRef.current = pushResourceDeltaNotification;
  const applyResourceDeltaRef = useRef(applyResourceDelta);
  applyResourceDeltaRef.current = applyResourceDelta;
  const creditWalletAuQRef = useRef(creditWalletAuQ);
  creditWalletAuQRef.current = creditWalletAuQ;
  const creditTrafficCurrencyRef = useRef<(amt: number) => void>(() => {});
  creditTrafficCurrencyRef.current = (amt: number) => {
    if (amt > 0) {
      setTrafficCurrencyBalance((b) => b + amt);
    }
  };
  const markEmbassyVisitedRef = useRef(markEmbassyVisited);
  markEmbassyVisitedRef.current = markEmbassyVisited;
  const pushMarketTransactionRef = useRef(pushMarketTransaction);
  pushMarketTransactionRef.current = pushMarketTransaction;
  const startStadiumFightRef = useRef<
    | ((
        stadiumId: string,
        overrideAllyId?: string,
        overrides?: {
          mode?: '1v1' | 'grupo';
          squadSize?: 2 | 3 | 4;
          opponentKind?: 'guardian' | 'rival';
          rivalId?: string;
          squadIds?: string[];
          tacticalOrder?: GladiatorTacticalOrder;
          bet?: StadiumBetSlip | null;
        }
      ) => void)
    | null
  >(null);
  const enterSpectatorRef = useRef<
    | ((params: {
        stadiumId: string;
        challengerId: string;
        targetId: string;
        tacticalOrder?: GladiatorTacticalOrder;
        bet?: StadiumBetSlip | null;
      }) => void)
    | null
  >(null);
  const settleStadiumBetRef = useRef<
    (
      bet: StadiumBetSlip | null | undefined,
      winningSide: 'ally' | 'enemy',
      winnerDisplayName: string
    ) => string | null
  >(() => null);
  const mintPazCoinsRef = useRef<((count: number) => void) | null>(null);
  const sacredRitualRef = useRef<(() => void) | null>(null);
  const toggleFloatingCityTourismRef = useRef<((cityId: string) => void) | null>(null);
  const cycleSkyPresetRef = useRef<(() => void) | null>(null);

  const computeDonesRateSnapshot = () => {
    const now = Date.now();
    const cutoff = now - 60_000;
    const pruned = donEarningsLogRef.current.filter((e) => e.ts >= cutoff);
    donEarningsLogRef.current = pruned;
    const buckets = [0, 0, 0, 0, 0, 0];
    let total = 0;
    for (let i = 0; i < pruned.length; i += 1) {
      const entry = pruned[i];
      total += entry.amount;
      const ageMs = Math.max(0, now - entry.ts);
      const bucketIdx = Math.min(5, Math.max(0, 5 - Math.floor(ageMs / 10_000)));
      buckets[bucketIdx] += entry.amount;
    }
    const latest = pruned[pruned.length - 1];
    setDonesRateStats((prev) => ({
      donesPerMin: total,
      buckets6x10s: buckets,
      lastSource: latest ? latest.source : prev.lastSource,
      lastAmount: latest ? latest.amount : prev.lastAmount,
    }));
  };

  const earnDones = (amount: number, source: string) => {
    if (amount <= 0) return;
    setDonesBalance((d) => d + amount);
    donEarningsLogRef.current.push({ ts: Date.now(), amount, source });
    computeDonesRateSnapshot();
  };
  const earnDonesRef = useRef(earnDones);
  earnDonesRef.current = earnDones;

  useEffect(() => {
    if (simPaused) return;
    const timer = window.setInterval(() => {
      computeDonesRateSnapshot();
    }, 1400);
    return () => window.clearInterval(timer);
  }, [simPaused]);

  const minimapPingRef = useRef<{
    x: number;
    z: number;
    expiresAt: number;
  } | null>(null);

  // Imperative bridge to 3D engine
  const apiRef = useRef<{
    applySky: (sky: SkyPresetId) => void;
    setFov: (fov: number) => void;
    setCameraStyle: (style: CameraStyleId) => void;
    adjustZoom: (deltaFactor: number) => void;
    togglePointerLock: () => void;
    triggerGazeAction: (
      targetKind: string,
      targetId: string | undefined,
      bankKind: InstitutionalBankKind | undefined,
      actionId: string
    ) => void;
    teleportTo: (x: number, z: number, height?: number) => void;
    glideCameraToSweepTarget: (
      camX: number,
      camZ: number,
      camY: number,
      lookX: number,
      lookZ: number
    ) => void;
    spawnPlayerRandomNode: (
      professionOverride?: NodeProfessionKey,
      actorMode?: 'J1' | 'J2'
    ) => void;
    spawnBulkPlayerNodes: (
      count: number,
      professionOverride?: NodeProfessionKey,
      actorMode?: 'J1' | 'J2'
    ) => void;
    spawnCustomGladiator: (opts: {
      name?: string;
      gender: CharacterGender;
      profession: NodeProfessionKey;
      weaponTier: number;
    }) => void;
    buyBankNode: (spec: BankPurchasableNodeSpec) => void;
    triggerBankRetaliation: () => void;
    spawnRandomNode: (
      gender: CharacterGender,
      profession: NodeProfessionKey,
      nearCamera: boolean
    ) => void;
    buildPlayerStructure: (
      kind: MainStructureKind | 'embajada' | 'carretera',
      customX?: number,
      customZ?: number,
      actorMode?: 'J1' | 'J2'
    ) => void;
    autoArrangePlayerKingdom: (actorMode?: 'J1' | 'J2') => void;
    connectRoadToNearest: (structureId?: string) => void;
    rotateSelectedStructure: () => void;
    clearSelectedStructure: () => void;
    renameNode: (id: string, nextName: string) => void;
    triggerGlobalSkirmish: () => void;
    triggerHadronStrike: () => void;
    repairWithNanogels: () => void;
    formKingdomNow: () => void;
    delegateStadiumOrder: (
      kingdomId: string,
      subordinateId: string,
      stadiumId: string
    ) => void;
    delegateAttackOrder: (
      kingdomId: string,
      subordinateId: string,
      targetNodeId: string
    ) => void;
    stageStadiumChallenge: (params: {
      stadiumId: string;
      mode: '1v1' | 'grupo';
      opponentKind: 'guardian' | 'rival';
      allyIds: string[];
      rivalIds: string[];
      tacticalOrder?: GladiatorTacticalOrder;
    }) => void;
    completeStadiumVictory: (
      stadiumId: string,
      victorName: string,
      scaleFactor: number,
      allyIds?: string[],
      rivalIds?: string[],
      activeBet?: StadiumBetSlip | null
    ) => void;
    closeAllStadiumInteriors: () => void;
    equipNodeWeapon: (
      nodeId: string,
      weaponTier: number,
      doublePriceInside: boolean
    ) => void;
    enterStadiumAsSpectator: (
      stadiumId: string,
      challengerId: string,
      targetId: string,
      tacticalOrder?: GladiatorTacticalOrder,
      bet?: StadiumBetSlip | null
    ) => void;
    commandSpectatorGladiator: (
      order: GladiatorTacticalOrder | 'golpe-aeter'
    ) => void;
    exitSpectatorThroughDoor: (stadiumId: string) => void;
    forfeitGladiator: (
      allyIds: string[],
      stadiumId: string,
      killerName?: string,
      killerId?: string,
      activeBet?: StadiumBetSlip | null
    ) => void;
    reincarnateFallenNode: (fallenId: string, fountainId: string) => void;
    pursueVengeance: (vendettaId: string) => void;
    breakGrudgeAndAlly: (vendettaId: string) => void;
    emitStadiumClash: (stadiumId: string, colorHex: number) => void;
    setKingdomDiplomacyStatus: (
      targetKingdomId: string,
      status: KingdomDiplomacyStatus
    ) => void;
    spawnAutonomousCoalition: (count?: number) => void;
    startRandomKingdomsWorld: (
      kingdomCount?: number,
      freeNodeCount?: number
    ) => void;
    tradeNpcArtisanItem: (
      nodeId: string,
      itemId: NpcArtisanItemId,
      action: 'comprar' | 'vender'
    ) => void;
    setQuantumMode: (mode: QuantumQualityMode) => void;
    placeOrRelocatePlayerKingdom: (
      tx?: number,
      tz?: number,
      playerSlot?: 'J1' | 'J2'
    ) => void;
    autoLocatePlayerKingdom: (playerSlot?: 'J1' | 'J2') => void;
    focusPlayerCapital: (playerSlot: 'J1' | 'J2') => boolean;
    orderPlayerNodeGather: (nodeId?: string, actorMode?: 'J1' | 'J2') => void;
    fortifyPlayerKingdomWall: (actorMode?: 'J1' | 'J2') => void;
    repairPlayerKingdomWall: (actorMode?: 'J1' | 'J2') => void;
    fortifyRoad: (roadId: string) => void;
    repairRoadEdges: (roadId: string) => void;
    buildPlannedRoad: (roadId: string) => void;
    discardPlannedRoad: (roadId: string) => void;
    convertDirectRouteToRoad: (routeId: string) => boolean;
    accelerateMessenger: (messengerId: string) => void;
    focusMessenger: (messengerId: string) => void;
    dispatchTreatyEnvoy: (payload: {
      nodeId?: string;
      kingdomId: string;
      proposalType: DiplomaticProposalType;
      message: string;
      direction?: 'player-to-npc' | 'npc-to-player';
    }) => boolean;
    buildPlannedWall: (wallId: string) => void;
    discardPlannedWall: (wallId: string) => void;
    fortifySmartWall: (wallId: string) => void;
    repairSmartWall: (wallId: string) => void;
    deployPlayerVehicle: (
      factionId: VehicleFactionId,
      actorMode?: 'J1' | 'J2'
    ) => void;
    selectPlayerUnits: (ids: string[]) => void;
    selectAllPlayerUnits: () => void;
    issueRtsMoveOrder: (tx: number, tz: number) => void;
    issueRtsAttackOrder: (enemyId: string) => void;
    issueRtsGatherOrder: (tx?: number, tz?: number) => void;
    emitRtsGroundPing: (x: number, z: number, colorHex?: number) => void;
    aiFortifyWorldWalls: (intensity?: number) => number;
    aiTriggerEconomyPulse: () => string;
    aiDeployWorldCaravan: () => string;
    setGuardAssignment: (nodeId: string | 'ALL', role: GuardAssignment) => void;
    dispatchTradeContract: (params: {
      kind: 'tratado-comercial' | 'venta-simple';
      targetKingdomId: string;
      resourceKey: ScientificResourceKey;
      amount: number;
      routeMode: TradeRouteMode;
      manualWaypoints?: { x: number; z: number }[];
      tollEscortTier: TollEscortTier;
    }) => void;
    getCameraLookSpot: () => { x: number; z: number };
    advancePlayerTroops: (
      distanceMeters?: number,
      direction?: string,
      actorMode?: 'J1' | 'J2'
    ) => {
      movedCount: number;
      targetX: number;
      targetZ: number;
      aiReaction: string;
    };
    attackKingdomByQuery: (
      query: string,
      actorMode?: 'J1' | 'J2',
      intensity?: 'vanguardia' | 'total'
    ) => {
      ok: boolean;
      kingdomName: string;
      attackersCount: number;
      targetX: number;
      targetZ: number;
      aiReaction: string;
      scoreDelta: number;
    };
    executeDirectStrategicCommand: (
      cmd: DirectCommandSpec
    ) => DirectCommandExecutionResult;
    restoreSavedWorld: (saved: {
      characters?: CharacterUiSnapshot[];
      kingdoms?: KingdomUiSnapshot[];
      worldSizeMeters?: number;
    }) => void;
    resetGlobalWorld: (count: number) => void;
  } | null>(null);

  useEffect(() => {
    if (regenerateSignal > 0) {
      apiRef.current?.resetGlobalWorld(initialNodeCount);
    }
  }, [regenerateSignal, initialNodeCount]);

  useEffect(() => {
    const onFsChange = () => {
      const fs = document.fullscreenElement === containerRef.current;
      setIsFullscreen(fs);
      if (!fs && document.pointerLockElement) {
        document.exitPointerLock();
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = async () => {
    if (!containerRef.current) return;
    try {
      if (document.fullscreenElement === containerRef.current) {
        await document.exitFullscreen();
      } else {
        await containerRef.current.requestFullscreen();
      }
    } catch {
      // Ignored inside restricted iframes
    }
  };

  // Market 7-day trend gentle ticker
  useEffect(() => {
    const timer = window.setInterval(() => {
      setMarketDayTick((t) => t + 1);
    }, 12000);
    return () => window.clearInterval(timer);
  }, []);

  // Main Three.js Unified World Engine
  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    const width = Math.max(host.clientWidth, 1);
    const height = Math.max(host.clientHeight, 1);
    const getAspectAdjustedFov = (baseFov: number, aspect: number): number => {
      if (!Number.isFinite(aspect) || aspect >= 0.98) return baseFov;
      const safeAspect = Math.max(0.38, aspect);
      const targetHalfHFov = Math.atan(
        Math.tan(THREE.MathUtils.degToRad(baseFov * 0.5)) *
          Math.max(0.74, safeAspect / 0.85)
      );
      const vertFovDeg = THREE.MathUtils.radToDeg(
        2 * Math.atan(Math.tan(targetHalfHFov) / Math.max(0.46, safeAspect))
      );
      return Math.min(98, Math.max(baseFov, vertFovDeg));
    };

    const isSoftwareGl = detectSoftwareWebGL();
    const quantumOptimizer = new QuantumFrameOptimizer(isSoftwareGl);
    quantumOptimizer.setMode(quantumModeRef.current);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.5)
    );
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);

    const onWebglContextLost = (ev: Event) => {
      ev.preventDefault();
      setWebglContextLost(true);
    };
    const onWebglContextRestored = () => {
      setWebglContextLost(false);
    };
    renderer.domElement.addEventListener(
      'webglcontextlost',
      onWebglContextLost,
      false
    );
    renderer.domElement.addEventListener(
      'webglcontextrestored',
      onWebglContextRestored,
      false
    );

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0c1e38');
    scene.fog = new THREE.FogExp2('#1b395c', 0.00058);

    const initialAspect = width / height;
    const camera = new THREE.PerspectiveCamera(
      getAspectAdjustedFov(cameraFov, initialAspect),
      initialAspect,
      0.85,
      9500
    );
    camera.rotation.order = 'YXZ';

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.92;

    const hemiLight = new THREE.HemisphereLight(0xc7e6ff, 0x263222, 1.02);
    scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0xfff5e4, 1.95);
    dirLight.position.set(140, 260, 120);
    dirLight.castShadow = !isSoftwareGl;
    dirLight.shadow.mapSize.set(
      isSoftwareGl ? 1024 : 2048,
      isSoftwareGl ? 1024 : 2048
    );
    dirLight.shadow.camera.near = 10;
    dirLight.shadow.camera.far = 620;
    dirLight.shadow.bias = -0.0004;
    dirLight.shadow.normalBias = 0.025;
    const dCam = 120;
    dirLight.shadow.camera.left = -dCam;
    dirLight.shadow.camera.right = dCam;
    dirLight.shadow.camera.top = dCam;
    dirLight.shadow.camera.bottom = -dCam;
    scene.add(dirLight);
    scene.add(dirLight.target);

    // Cool rim directional light to separate silhouettes cleanly against horizon
    const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.42);
    rimLight.position.set(-150, 115, -140);
    rimLight.castShadow = false;
    scene.add(rimLight);
    scene.add(rimLight.target);

    let composer: EffectComposer | null = null;
    let bloomPass: UnrealBloomPass | null = null;
    if (!isSoftwareGl) {
      composer = new EffectComposer(renderer);
      const renderPass = new RenderPass(scene, camera);
      bloomPass = new UnrealBloomPass(
        new THREE.Vector2(Math.max(160, Math.floor(width * 0.5)), Math.max(130, Math.floor(height * 0.5))),
        0.44,
        0.58,
        0.82
      );
      const cinematicPass = new ShaderPass(AETER_CINEMATIC_SHADER);
      const outputPass = new OutputPass();
      composer.addPass(renderPass);
      composer.addPass(bloomPass);
      composer.addPass(cinematicPass);
      composer.addPass(outputPass);
    }

    const skyGeo = new THREE.SphereGeometry(8600, 40, 24);
    const skyMat = createAtmosphericSkyMaterial(isSoftwareGl);
    const skyDome = new THREE.Mesh(skyGeo, skyMat);
    scene.add(skyDome);

    const horizonScenery = createHorizonScenerySystem(isSoftwareGl);
    scene.add(horizonScenery.group);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const groundPbr = createMedievalGroundPbrMaps(maxAniso);
    const GROUND_PATCH = 9600;
    const globeTerrain = createGlobeTerrainSystem(
      groundPbr,
      GROUND_PATCH,
      getWorldHalf(),
      isSoftwareGl
    );
    scene.add(globeTerrain.groundMesh);
    scene.add(globeTerrain.oceanMesh);
    scene.add(globeTerrain.globeRimGroup);
    const getElev = (wx: number, wz: number) =>
      getTerrainElevation(wx, wz, getWorldHalf());

    let currentSkyPreset: SkyPresetId = 'dia-despejado';
    const applySkyFn = (preset: SkyPresetId) => {
      currentSkyPreset = preset;
      if (preset === 'noche-estrellada') {
        skyMat.uniforms.uPresetIdx.value = 2;
        skyMat.uniforms.uSunDir.value.set(-0.35, 0.48, -0.8).normalize();
        scene.background = new THREE.Color('#040814');
        scene.fog = new THREE.FogExp2('#070d1f', 0.00062);
        hemiLight.intensity = 0.64;
        dirLight.intensity = 0.86;
        dirLight.color.set('#a5b4fc');
        rimLight.intensity = 0.38;
        rimLight.color.set('#38bdf8');
        renderer.toneMappingExposure = 1.16;
      } else if (preset === 'atardecer') {
        skyMat.uniforms.uPresetIdx.value = 1;
        skyMat.uniforms.uSunDir.value.set(-0.62, 0.14, -0.77).normalize();
        scene.background = new THREE.Color('#2d162c');
        scene.fog = new THREE.FogExp2('#3b1f2b', 0.00056);
        hemiLight.intensity = 0.88;
        dirLight.intensity = 1.55;
        dirLight.color.set('#fb923c');
        rimLight.intensity = 0.44;
        rimLight.color.set('#f472b6');
        renderer.toneMappingExposure = 1.12;
      } else if (preset === 'onirico-sueno') {
        skyMat.uniforms.uPresetIdx.value = 3;
        skyMat.uniforms.uSunDir.value.set(0.32, 0.36, -0.87).normalize();
        scene.background = new THREE.Color('#1a1033');
        scene.fog = new THREE.FogExp2('#231545', 0.00058);
        hemiLight.intensity = 0.94;
        dirLight.intensity = 1.42;
        dirLight.color.set('#e879f9');
        rimLight.intensity = 0.45;
        rimLight.color.set('#2dd4bf');
        renderer.toneMappingExposure = 1.1;
      } else if (preset === 'camara-oscura') {
        skyMat.uniforms.uPresetIdx.value = 4;
        skyMat.uniforms.uSunDir.value.set(0.18, 0.25, -0.95).normalize();
        scene.background = new THREE.Color('#13161d');
        scene.fog = new THREE.FogExp2('#1d2028', 0.00068);
        hemiLight.intensity = 0.62;
        dirLight.intensity = 0.92;
        dirLight.color.set('#cbd5e1');
        rimLight.intensity = 0.48;
        rimLight.color.set('#f97316');
        renderer.toneMappingExposure = 1.15;
      } else {
        skyMat.uniforms.uPresetIdx.value = 0;
        skyMat.uniforms.uSunDir.value.set(0.45, 0.42, -0.78).normalize();
        scene.background = new THREE.Color('#132d4c');
        scene.fog = new THREE.FogExp2('#214e78', 0.00048);
        hemiLight.intensity = 1.02;
        dirLight.intensity = 1.95;
        dirLight.color.set('#fff5e4');
        rimLight.intensity = 0.42;
        rimLight.color.set('#93c5fd');
        renderer.toneMappingExposure = 1.06;
      }
    };
    applySkyFn('dia-despejado');

    const worldEntitiesGroup = new THREE.Group();
    scene.add(worldEntitiesGroup);
    const roadLinksGroup = new THREE.Group();
    scene.add(roadLinksGroup);
    const drawnRoadsGroup = new THREE.Group();
    scene.add(drawnRoadsGroup);
    const directRoutesGroup = new THREE.Group();
    scene.add(directRoutesGroup);
    const messengersGroup = new THREE.Group();
    scene.add(messengersGroup);

    // Embodied 3D NPC for Aurelia (Guide AI playing strictly by world rules)
    const guideNpcGroup = new THREE.Group();
    const guideBody = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.62, 1.35, 6, 12),
      new THREE.MeshStandardMaterial({
        color: 0x06b6d4,
        emissive: 0x0891b2,
        emissiveIntensity: 0.45,
        roughness: 0.25,
        metalness: 0.45,
      })
    );
    guideBody.position.y = 1.35;
    guideNpcGroup.add(guideBody);
    const guideHead = new THREE.Mesh(
      new THREE.SphereGeometry(0.46, 14, 12),
      new THREE.MeshStandardMaterial({
        color: 0xe0f2fe,
        emissive: 0x67e8f9,
        emissiveIntensity: 0.55,
        roughness: 0.2,
      })
    );
    guideHead.position.y = 2.65;
    guideNpcGroup.add(guideHead);
    const guideHalo = new THREE.Mesh(
      new THREE.TorusGeometry(0.95, 0.08, 8, 28),
      new THREE.MeshStandardMaterial({
        color: 0xfde047,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.85,
        roughness: 0.15,
        metalness: 0.7,
      })
    );
    guideHalo.name = 'guideHalo';
    guideHalo.rotation.x = Math.PI / 2;
    guideHalo.position.y = 3.35;
    guideNpcGroup.add(guideHalo);
    const guideRing = new THREE.Mesh(
      new THREE.RingGeometry(1.1, 1.45, 28),
      new THREE.MeshBasicMaterial({
        color: 0x22d3ee,
        transparent: true,
        opacity: 0.6,
        side: THREE.DoubleSide,
      })
    );
    guideRing.name = 'guideRing';
    guideRing.rotation.x = -Math.PI / 2;
    guideRing.position.y = 0.08;
    guideNpcGroup.add(guideRing);
    guideNpcGroup.position.set(
      aiGuidePosRef.current.x,
      getElev(aiGuidePosRef.current.x, aiGuidePosRef.current.z),
      aiGuidePosRef.current.z
    );
    scene.add(guideNpcGroup);

    const drawnWallsGroup = new THREE.Group();
    scene.add(drawnWallsGroup);
    const activeDrawPreviewGroup = new THREE.Group();
    scene.add(activeDrawPreviewGroup);
    const instancedLayersGroup = new THREE.Group();
    scene.add(instancedLayersGroup);
    const floatingCitiesGroup = new THREE.Group();
    scene.add(floatingCitiesGroup);
    const floatingCityHandles: {
      city: FloatingCityRecord;
      handles: FloatingCity3DHandles;
    }[] = [];

    const instancedResources = new InstancedResourceLayer(3200, 1800, 2000, 2800, getElev);
    const instancedKingdoms = new InstancedKingdomLayer(1400, getElev);
    const virtualizedCrowd = new VirtualizedNodeCrowdLayer(2800, getElev);
    const instancedVehicles = new InstancedVehicleLayer(320, getElev);
    const constructionParticles = new ConstructionParticleSystem(380, getElev);
    instancedLayersGroup.add(instancedResources.group);
    instancedLayersGroup.add(instancedKingdoms.group);
    instancedLayersGroup.add(virtualizedCrowd.group);
    instancedLayersGroup.add(instancedVehicles.group);
    instancedLayersGroup.add(constructionParticles.group);

    // Real-time 3D Troop Advance & Combat Trajectory Vectors
    const MAX_TROOP_VECTORS = 260;
    const troopLinePositions = new Float32Array(MAX_TROOP_VECTORS * 2 * 3);
    const troopLineColors = new Float32Array(MAX_TROOP_VECTORS * 2 * 3);
    const troopLineGeo = new THREE.BufferGeometry();
    troopLineGeo.setAttribute(
      'position',
      new THREE.BufferAttribute(troopLinePositions, 3)
    );
    troopLineGeo.setAttribute(
      'color',
      new THREE.BufferAttribute(troopLineColors, 3)
    );
    troopLineGeo.setDrawRange(0, 0);
    const troopLineMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
    });
    const troopAdvanceLines = new THREE.LineSegments(troopLineGeo, troopLineMat);
    troopAdvanceLines.frustumCulled = false;
    scene.add(troopAdvanceLines);

    // Instanced medieval highland boulders around central domain & highlands (single draw call)
    const rockGeo = new THREE.DodecahedronGeometry(1.15, 0);
    const rockMat = new THREE.MeshStandardMaterial({
      color: 0x525d6b,
      roughness: 0.9,
      metalness: 0.08,
    });
    const instancedRocks = new THREE.InstancedMesh(rockGeo, rockMat, 340);
    const dummyRock = new THREE.Object3D();
    let rockIdx = 0;
    for (let rIdx = 0; rIdx < 340; rIdx += 1) {
      const ang = rIdx * 2.39996;
      const dist = 36 + Math.sqrt(rIdx + 1) * 52;
      const rx = Math.cos(ang) * dist;
      const rz = Math.sin(ang) * dist;
      const ry = getElev(rx, rz);
      if (ry < 0.25) continue;
      const s = 0.55 + ((rIdx * 17) % 10) * 0.14;
      dummyRock.position.set(rx, ry + s * 0.32, rz);
      dummyRock.rotation.set(rIdx * 0.7, rIdx * 1.1, rIdx * 0.3);
      dummyRock.scale.set(s * 1.25, s * 0.72, s);
      dummyRock.updateMatrix();
      instancedRocks.setMatrixAt(rockIdx, dummyRock.matrix);
      rockIdx += 1;
    }
    instancedRocks.count = rockIdx;
    instancedRocks.instanceMatrix.needsUpdate = true;
    instancedRocks.computeBoundingSphere();
    instancedRocks.receiveShadow = true;
    instancedRocks.castShadow = !isSoftwareGl;
    scene.add(instancedRocks);

    let nucleusParts: NucleusVaultParts | null = null;
    let quantumParts: QuantumProcessorCoreParts | null = null;
    const stadiumArenas: StadiumArenaEntity[] = [];
    const fountains: GlobalFountainEntity[] = [];
    const trees: GlobalTreeNode[] = [];
    const mines: GlobalMineNode[] = [];
    const deposits: ScientificDepositNode[] = [];
    const dones50: GlobalDon50Node[] = [];
    const legendaries: LegendaryDropNode[] = [];
    const nodes: GlobalCharacterNode[] = [];
    const structures: GlobalStructure[] = [];
    const roadLinks: RoadLinkRecord[] = [];
    const drawnRoads: DrawnRoadEntity[] = [];
    const directRoutes: DirectKingdomRouteEntity[] = [];
    const messengersList: KingdomMessengerEntity[] = [];
    const drawnWalls: DrawnWallEntity[] = [];
    const vehiclesList: VehicleEntity[] = [];
    const institutionalBanks: GlobalInstitutionalBank[] = [];
    const kingdomsList: KingdomInternal[] = [];
    const strategicPoints: StrategicClaimPoint[] = [];
    const vendettasList: VendettaCycleRecord[] = [];
    const clashFxs: CombatClashFx[] = [];
    const recentBattles: { x: number; z: number; ttl: number }[] = [];

    // Spatial Hash Grids + preallocated query scratch arrays for O(1) collision, gathering & clearance
    const treeGrid = new SpatialHashGrid<GlobalTreeNode>(160);
    const mineGrid = new SpatialHashGrid<GlobalMineNode>(160);
    const depositGrid = new SpatialHashGrid<ScientificDepositNode>(160);
    const kingdomGrid = new SpatialHashGrid<{ x: number; z: number; k: KingdomInternal }>(500);
    const bankGrid = new SpatialHashGrid<GlobalInstitutionalBank>(250);
    const structureGrid = new SpatialHashGrid<GlobalStructure>(180);
    const kingdomMembersMap = new Map<string, GlobalCharacterNode[]>();
    const qTrees: GlobalTreeNode[] = [];
    const qMines: GlobalMineNode[] = [];
    const qDeposits: ScientificDepositNode[] = [];
    const qKingdoms: { x: number; z: number; k: KingdomInternal }[] = [];
    const qBanks: GlobalInstitutionalBank[] = [];
    const qStructs: GlobalStructure[] = [];

    const minimapStaticCanvas = document.createElement('canvas');
    minimapStaticCanvas.width = 186;
    minimapStaticCanvas.height = 186;
    let minimapStaticDirty = true;
    let minimapStaticAt = -10;
    let elapsed = 0;

    const rebuildFloatingCities3D = (cities: FloatingCityRecord[]) => {
      for (const ch of [...floatingCitiesGroup.children]) {
        floatingCitiesGroup.remove(ch);
        disposeObjectTree(ch);
      }
      floatingCityHandles.length = 0;
      for (const c of cities) {
        const handles = buildFloatingCity3DMesh(c);
        floatingCitiesGroup.add(handles.root);
        floatingCityHandles.push({ city: c, handles });
      }
      minimapStaticDirty = true;
    };
    syncFloatingCities3DRef.current = rebuildFloatingCities3D;
    rebuildFloatingCities3D(floatingCitiesRef.current);

    const hasNearbyMarketHint = (pts: readonly RoadPoint2D[]): boolean => {
      if (pts.length === 0) return false;
      const markets = structures.filter((s) => s.kind === 'mercado');
      for (const mk of markets) {
        if (pointToPolylineDistance(mk.x, mk.z, pts) <= 95) return true;
      }
      for (const other of drawnRoads) {
        if (other.isBlueprint || !other.isFunctional) continue;
        for (let i = 0; i < pts.length; i += 4) {
          if (pointToPolylineDistance(pts[i].x, pts[i].z, other.points) <= 55) {
            return true;
          }
        }
      }
      return false;
    };

    const toDrawnRoadSnapshot = (rd: DrawnRoadEntity): DrawnRoadSnapshot => {
      const start = rd.points[0] ?? { x: 0, z: 0 };
      const end = rd.points[rd.points.length - 1] ?? start;
      return {
        id: rd.id,
        lengthMeters: rd.lengthMeters,
        fortificationLevel: rd.fortificationLevel,
        isFunctional: rd.isFunctional,
        isBlueprint: rd.isBlueprint,
        tollsCollected: rd.tollsCollected,
        passesCount: rd.passesCount,
        startX: Math.round(start.x),
        startZ: Math.round(start.z),
        endX: Math.round(end.x),
        endZ: Math.round(end.z),
        connectedToMarketHint: rd.isFunctional || hasNearbyMarketHint(rd.points),
      };
    };

    const syncDrawnRoadsUiNow = () => {
      setDrawnRoadsUi(drawnRoads.map(toDrawnRoadSnapshot));
    };

    const syncDirectRoutesUiNow = () => {
      setDirectRoutesUi(
        directRoutes.map((dr) => {
          const st = dr.points[0] ?? { x: 0, z: 0 };
          const en = dr.points[dr.points.length - 1] ?? st;
          const activeCount = messengersList.filter((m) => m.routeId === dr.id).length;
          return {
            id: dr.id,
            kingdomId: dr.kingdomId,
            kingdomName: dr.kingdomName,
            rulerName: dr.rulerName,
            accentCss: dr.accentCss,
            lengthMeters: dr.lengthMeters,
            convertedRoadId: dr.convertedRoadId,
            startX: Math.round(st.x),
            startZ: Math.round(st.z),
            endX: Math.round(en.x),
            endZ: Math.round(en.z),
            activeMessengers: activeCount,
          };
        })
      );
    };

    const syncActiveMessengersUiNow = () => {
      setActiveMessengersUi(
        messengersList.map((m) => {
          const route = directRoutes.find((r) => r.id === m.routeId);
          return {
            id: m.id,
            routeId: m.routeId,
            kingdomName: m.kingdomName,
            rulerName: m.rulerName,
            accentCss: m.accentCss,
            remainingMeters: Math.max(
              0,
              Math.round(m.totalRouteMeters * (1 - m.progress))
            ),
            progressPct: Math.min(100, Math.round(m.progress * 100)),
            convertedRoad: Boolean(route?.convertedRoadId),
            x: Math.round(m.x),
            z: Math.round(m.z),
          };
        })
      );
      setActiveEnvoysUi(
        messengersList
          .filter((m) => m.isTreatyEnvoy && m.proposalType && m.envoyProfession)
          .map((m) => ({
            id: m.id,
            direction: m.direction ?? 'player-to-npc',
            envoyName: m.envoyNodeName ?? 'Emisario',
            envoyProfession: m.envoyProfession as NodeProfessionKey,
            targetKingdomName: m.kingdomName,
            proposalType: m.proposalType as DiplomaticProposalType,
            accentCss: m.accentCss,
            progressPct: Math.min(100, Math.round(m.progress * 100)),
            remainingMeters: Math.max(
              0,
              Math.round(m.totalRouteMeters * (1 - m.progress))
            ),
            x: Math.round(m.x),
            z: Math.round(m.z),
          }))
      );
    };

    const samplePathPointAtProgress = (
      points: RoadPoint2D[],
      progress: number
    ): { x: number; z: number; rotY: number } => {
      if (points.length === 0) return { x: 0, z: 0, rotY: 0 };
      if (points.length === 1) return { x: points[0].x, z: points[0].z, rotY: 0 };
      const p = Math.max(0, Math.min(1, progress));
      const fIdx = p * (points.length - 1);
      const i0 = Math.min(points.length - 2, Math.floor(fIdx));
      const frac = fIdx - i0;
      const a = points[i0];
      const b = points[i0 + 1];
      const x = a.x + (b.x - a.x) * frac;
      const z = a.z + (b.z - a.z) * frac;
      const rotY = Math.atan2(b.x - a.x, b.z - a.z);
      return { x, z, rotY };
    };

    const ensureDirectRouteForKingdom = (opts: {
      kingdomId: string;
      kingdomName: string;
      rulerName: string;
      accentCss: string;
      accentHex: number;
      fromX: number;
      fromZ: number;
      toX: number;
      toZ: number;
    }): DirectKingdomRouteEntity => {
      const existing = directRoutes.find((r) => r.kingdomId === opts.kingdomId);
      if (existing) {
        existing.kingdomName = opts.kingdomName;
        existing.rulerName = opts.rulerName;
        return existing;
      }

      const midX = (opts.fromX + opts.toX) * 0.5;
      const midZ = (opts.fromZ + opts.toZ) * 0.5;
      const dx = opts.toX - opts.fromX;
      const dz = opts.toZ - opts.fromZ;
      const dist = Math.hypot(dx, dz) || 1;
      const curveOffset = Math.min(45, dist * 0.08) * (directRoutes.length % 2 === 0 ? 1 : -1);
      const nx = -dz / dist;
      const nz = dx / dist;

      const smoothed = smoothAndRepairRoadPath([
        { x: opts.fromX, z: opts.fromZ },
        { x: midX + nx * curveOffset, z: midZ + nz * curveOffset },
        { x: opts.toX, z: opts.toZ },
      ]);

      const routeId = `droute-${opts.kingdomId}-${directRoutes.length + 1}`;
      const mesh = buildDirectRouteMesh(smoothed.points, opts.accentHex, getElev);
      tagInteractiveRecursive(mesh, { kind: 'ruta-directa', id: routeId });
      directRoutesGroup.add(mesh);

      const route: DirectKingdomRouteEntity = {
        id: routeId,
        kingdomId: opts.kingdomId,
        kingdomName: opts.kingdomName,
        rulerName: opts.rulerName,
        accentHex: opts.accentHex,
        accentCss: opts.accentCss,
        points: smoothed.points,
        lengthMeters: Math.max(40, smoothed.lengthMeters),
        convertedRoadId: null,
        mesh,
      };
      directRoutes.push(route);
      minimapStaticDirty = true;
      syncDirectRoutesUiNow();
      return route;
    };

    dispatchKingdomMessengerRef.current = (payload) => {
      const pk = kingdomsList.find((k) => k.id === PLAYER_KINGDOM_ID);
      const toX = pk ? pk.centerX : 0;
      const toZ = pk ? pk.centerZ : 0;
      const senderK = payload.kingdomId
        ? kingdomsList.find((k) => k.id === payload.kingdomId)
        : undefined;
      const fromX = senderK ? senderK.centerX : payload.x;
      const fromZ = senderK ? senderK.centerZ : payload.z;
      const routeKey = payload.kingdomId || `ext-${payload.kingdomName.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
      const accentHex = Number.parseInt(payload.accentCss.replace('#', ''), 16) || 0xfbbf24;

      const route = ensureDirectRouteForKingdom({
        kingdomId: routeKey,
        kingdomName: payload.kingdomName,
        rulerName: payload.rulerName,
        accentCss: payload.accentCss,
        accentHex,
        fromX,
        fromZ,
        toX,
        toZ,
      });

      const isConverted = Boolean(route.convertedRoadId);
      const speedMps = isConverted ? 54 : 28;
      // If kingdom is distant across the globe, start courier on final visible approach along the direct route (~180-240m)
      const visibleMeters = isConverted ? 160 : 210;
      const startProgress =
        route.lengthMeters > visibleMeters + 40
          ? Math.max(0, 1 - visibleMeters / route.lengthMeters)
          : 0;
      const initialSample = samplePathPointAtProgress(route.points, startProgress);

      const mId = `msg-${Date.now().toString(36)}-${messengersList.length + 1}`;
      const mesh = createMessengerMesh(accentHex);
      mesh.position.set(initialSample.x, getElev(initialSample.x, initialSample.z), initialSample.z);
      mesh.rotation.y = initialSample.rotY;
      tagInteractiveRecursive(mesh, { kind: 'mensajero-reino', id: mId });
      messengersGroup.add(mesh);

      messengersList.push({
        id: mId,
        routeId: route.id,
        kingdomId: payload.kingdomId,
        kingdomName: payload.kingdomName,
        rulerName: payload.rulerName,
        personality: payload.personality,
        accentCss: payload.accentCss,
        accentHex,
        message: payload.message,
        points: route.points,
        progress: startProgress,
        totalRouteMeters: route.lengthMeters,
        speedMps,
        x: initialSample.x,
        z: initialSample.z,
        mesh,
      });
      syncDirectRoutesUiNow();
      syncActiveMessengersUiNow();
      return true;
    };

    const rebuildDrawnRoadMesh = (rd: DrawnRoadEntity) => {
      if (rd.mesh) {
        drawnRoadsGroup.remove(rd.mesh);
        disposeObjectTree(rd.mesh);
      }
      const mesh = buildCurvedRoadMesh(rd.points, {
        fortificationLevel: rd.fortificationLevel,
        isFunctional: rd.isFunctional,
        isBlueprint: rd.isBlueprint,
        connectedToMarketHint: rd.isBlueprint
          ? hasNearbyMarketHint(rd.points)
          : rd.isFunctional,
      });
      drawnRoadsGroup.add(mesh);
      rd.mesh = mesh;
      minimapStaticDirty = true;
    };

    const snapWallEndpoint = (pt: RoadPoint2D): { point: RoadPoint2D; snapped: boolean } => {
      const SNAP_DIST = 14;
      let bestX = pt.x;
      let bestZ = pt.z;
      let bestD = SNAP_DIST;
      let snapped = false;

      for (const w of drawnWalls) {
        if (w.points.length === 0) continue;
        const endpoints = [w.points[0], w.points[w.points.length - 1]];
        for (const ep of endpoints) {
          const d = Math.hypot(pt.x - ep.x, pt.z - ep.z);
          if (d < bestD) {
            bestD = d;
            bestX = ep.x;
            bestZ = ep.z;
            snapped = true;
          }
        }
      }

      for (const kd of kingdomsList) {
        const dx = pt.x - kd.centerX;
        const dz = pt.z - kd.centerZ;
        const rad = Math.hypot(dx, dz);
        const rimDiff = Math.abs(rad - kd.wallRadius);
        if (rimDiff < bestD && rad > 1) {
          bestD = rimDiff;
          bestX = kd.centerX + (dx / rad) * kd.wallRadius;
          bestZ = kd.centerZ + (dz / rad) * kd.wallRadius;
          snapped = true;
        }
      }

      return { point: { x: bestX, z: bestZ }, snapped };
    };

    const toDrawnWallSnapshot = (wl: DrawnWallEntity): DrawnWallSnapshot => {
      const start = wl.points[0] ?? { x: 0, z: 0 };
      const end = wl.points[wl.points.length - 1] ?? start;
      return {
        id: wl.id,
        lengthMeters: wl.lengthMeters,
        fortificationLevel: wl.fortificationLevel,
        hp: Math.round(wl.hp),
        maxHp: Math.round(wl.maxHp),
        isFunctional: wl.isFunctional,
        isBlueprint: wl.isBlueprint,
        snappedToEdge: wl.snappedToEdge,
        startX: Math.round(start.x),
        startZ: Math.round(start.z),
        endX: Math.round(end.x),
        endZ: Math.round(end.z),
      };
    };

    const syncDrawnWallsUiNow = () => {
      setDrawnWallsUi(drawnWalls.map(toDrawnWallSnapshot));
    };

    const rebuildDrawnWallMesh = (wl: DrawnWallEntity) => {
      if (wl.mesh) {
        drawnWallsGroup.remove(wl.mesh);
        disposeObjectTree(wl.mesh);
      }
      const mesh = buildSmartWallMesh(wl.points, {
        fortificationLevel: wl.fortificationLevel,
        isBlueprint: wl.isBlueprint,
        snappedToEdge: wl.snappedToEdge,
        hpRatio: wl.maxHp > 0 ? Math.max(0.15, wl.hp / wl.maxHp) : 1,
      });
      drawnWallsGroup.add(mesh);
      wl.mesh = mesh;
      minimapStaticDirty = true;
    };

    const syncInstancedKingdoms = () => {
      const recs: InstancedKingdomRecord[] = kingdomsList.map((k) => ({
        id: k.id,
        name: k.name,
        accentHex: k.accentHex,
        accentCss: k.accentCss,
        centerX: k.centerX,
        centerZ: k.centerZ,
        wallRadius: k.wallRadius,
        memberCount: k.memberIds.length,
        fortificationLevel: k.wallFortificationLevel,
        isPlayer: isHumanPlayerKingdomId(k.id),
      }));
      instancedKingdoms.syncAll(recs);
      kingdomGrid.insertAll(
        kingdomsList.map((k) => ({ x: k.centerX, z: k.centerZ, k }))
      );
      minimapStaticDirty = true;
    };

    const syncBoundRigImmediate = (node: GlobalCharacterNode) => {
      const rig = virtualizedCrowd.getBoundRig(node.id);
      if (rig) {
        rig.root.position.set(node.x, getElev(node.x, node.z), node.z);
        rig.root.rotation.y = node.rotY;
        rig.root.visible = !node.isFallen && node.respawnTimer <= 0;
      }
    };

    const selectionRingGeo = new THREE.RingGeometry(4.2, 5.4, 32);
    selectionRingGeo.rotateX(-Math.PI / 2);
    const selectionRingMat = new THREE.MeshBasicMaterial({
      color: 0x34d399,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const selectionRingMesh = new THREE.Mesh(selectionRingGeo, selectionRingMat);
    selectionRingMesh.visible = false;
    scene.add(selectionRingMesh);

    const RTS_RING_CAP = 120;
    const unitRingGeo = new THREE.RingGeometry(1.15, 1.58, 24);
    unitRingGeo.rotateX(-Math.PI / 2);
    const unitRingMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const unitSelectionRings = new THREE.InstancedMesh(
      unitRingGeo,
      unitRingMat,
      RTS_RING_CAP
    );
    unitSelectionRings.count = 0;
    unitSelectionRings.frustumCulled = false;
    scene.add(unitSelectionRings);

    const rtsPingGeo = new THREE.RingGeometry(1.6, 2.5, 32);
    rtsPingGeo.rotateX(-Math.PI / 2);
    const rtsPingMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const rtsPingMesh = new THREE.Mesh(rtsPingGeo, rtsPingMat);
    rtsPingMesh.visible = false;
    scene.add(rtsPingMesh);
    let rtsPingTtl = 0;
    const rtsPingMaxTtl = 0.85;
    const _rtsRingDummy = new THREE.Object3D();
    const _projVec = new THREE.Vector3();

    const spawnRtsPing = (x: number, z: number, colorHex = 0x22d3ee) => {
      rtsPingMat.color.setHex(colorHex);
      rtsPingMesh.position.set(x, getElev(x, z) + 0.36, z);
      rtsPingMesh.scale.setScalar(0.55);
      rtsPingMat.opacity = 0.95;
      rtsPingMesh.visible = true;
      rtsPingTtl = rtsPingMaxTtl;
    };

    const kingdomPlacementGeo = new THREE.RingGeometry(42, 46, 48);
    kingdomPlacementGeo.rotateX(-Math.PI / 2);
    const kingdomPlacementMat = new THREE.MeshBasicMaterial({
      color: 0x34d399,
      transparent: true,
      opacity: 0.88,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const kingdomPlacementRing = new THREE.Mesh(
      kingdomPlacementGeo,
      kingdomPlacementMat
    );
    kingdomPlacementRing.visible = false;
    scene.add(kingdomPlacementRing);

    const fp = {
      posX: 0,
      posY: 46,
      posZ: 95,
      targetPosY: 46,
      zoomVelX: 0,
      zoomVelY: 0,
      zoomVelZ: 0,
      velY: 0,
      onGround: false,
      targetFov: 66,
      yaw: 0,
      pitch: -0.68,
      targetYaw: 0,
      targetPitch: -0.68,
      flyTarget: null as { x: number; y: number; z: number } | null,
    };

    const keys = new Set<string>();
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.code === 'KeyM' || e.code === 'Tab') {
        e.preventDefault();
        setUnifiedMenuOpen((v) => !v);
        return;
      }
      if (e.code === 'KeyG') {
        const nextGravity = !gravityEnabledRef.current;
        gravityEnabledRef.current = nextGravity;
        fp.velY = 0;
        setGravityEnabled(nextGravity);
        logRef.current(
          nextGravity
            ? '🌍 Gravedad activada: la cámara camina sobre el relieve sólido (Espacio para saltar, pendientes afectan velocidad).'
            : '🛸 Gravedad libre: vuelo libre del ojo hacia el cielo o suelo manteniendo terreno sólido infranqueable.',
          'info'
        );
        return;
      }
      if (e.code === 'KeyL') {
        e.preventDefault();
        try {
          if (document.pointerLockElement === renderer.domElement) {
            document.exitPointerLock?.();
          } else {
            renderer.domElement.requestPointerLock?.();
          }
        } catch {
          // Ignore pointer lock restriction in restricted iframes
        }
        return;
      }
      if (e.code === 'KeyH') {
        e.preventDefault();
        setShowHud((h) => !h);
        return;
      }
      if (e.code === 'KeyF') {
        const curGaze = gazeInspectRef.current;
        if (
          cameraStyleRef.current === 'primera-persona' &&
          curGaze &&
          curGaze.isStructure &&
          curGaze.actions.length > 0
        ) {
          e.preventDefault();
          apiRef.current?.triggerGazeAction(
            curGaze.targetKind,
            curGaze.targetId,
            curGaze.bankKind,
            curGaze.actions[0].id
          );
          return;
        }
      }
      if (e.code === 'Escape') {
        setUnifiedMenuOpen(false);
        setSelectedUnitIds([]);
        setMarqueeRect(null);
        setNodeContextMenu(null);
        if (dragMode === 'draw-road' || dragMode === 'draw-wall') {
          activeDrawStroke = [];
          for (const ch of [...activeDrawPreviewGroup.children]) {
            activeDrawPreviewGroup.remove(ch);
            disposeObjectTree(ch);
          }
          dragMode = 'none';
        }
      }
      keys.add(e.code);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keys.delete(e.code);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    let dragMode:
      | 'none'
      | 'look'
      | 'pan'
      | 'grab-structure'
      | 'draw-road'
      | 'draw-wall'
      | 'box-select-pending'
      | 'box-select' = 'none';
    let activeDrawStroke: RoadPoint2D[] = [];
    let grabbedStructureId: string | null = null;
    let grabOrigX = 0;
    let grabOrigZ = 0;
    let grabOffsetX = 0;
    let grabOffsetZ = 0;
    let grabValidSpot = true;
    const activePointers = new Map<number, { x: number; y: number }>();
    let lastPanCenter: { x: number; y: number; dist: number; angle: number } | null = null;
    let lastMouseX = 0;
    let lastMouseY = 0;
    let pointerDownX = 0;
    let pointerDownY = 0;
    let rightClickPending = false;
    const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const raycaster = new THREE.Raycaster();
    const clickNdc = new THREE.Vector2();
    const hitPoint = new THREE.Vector3();

    const resolveWorldCollisions = (
      px: number,
      py: number,
      pz: number,
      entityRadius: number,
      isCamera: boolean
    ): { x: number; y: number; z: number; doorStadiumId: string | null } => {
      const worldHalf = getWorldHalf();
      let rx = Math.max(-worldHalf, Math.min(worldHalf, px));
      let ry = py;
      let rz = Math.max(-worldHalf, Math.min(worldHalf, pz));
      let doorStadiumId: string | null = null;

      // 1. Spectator mode: immune and strictly locked to the terraced gradas ring (1st-person height)
      if (isCamera && spectatorSessionRef.current) {
        const specSa = stadiumArenas.find(
          (sa) => sa.spec.id === spectatorSessionRef.current?.stadiumId
        );
        if (specSa) {
          const dx = rx - specSa.spec.x;
          const dz = rz - specSa.spec.z;
          let uInner = Math.hypot(
            dx / specSa.parts.rxInner,
            dz / specSa.parts.rzInner
          );
          const uOuter = Math.hypot(
            dx / specSa.parts.rxOuter,
            dz / specSa.parts.rzOuter
          );
          if (uInner < 1.04 && uInner > 0.001) {
            const k = 1.04 / uInner;
            rx = specSa.spec.x + dx * k;
            rz = specSa.spec.z + dz * k;
            uInner = 1.04;
          } else if (uInner <= 0.001) {
            rx = specSa.spec.x;
            rz = specSa.spec.z + specSa.parts.rzInner * 1.08;
            uInner = 1.08;
          }
          if (uOuter > 0.95 && uOuter > 0.001) {
            const k = 0.95 / uOuter;
            rx = specSa.spec.x + dx * k;
            rz = specSa.spec.z + dz * k;
            uInner = Math.hypot(
              (rx - specSa.spec.x) / specSa.parts.rxInner,
              (rz - specSa.spec.z) / specSa.parts.rzInner
            );
          }
          const outerRatio = Math.max(1.22, specSa.parts.rxOuter / specSa.parts.rxInner);
          const standT = Math.max(0, Math.min(1, (uInner - 1.04) / (outerRatio - 1.04)));
          // First-person eye elevation matches terraced stadium bleachers
          ry = 5.8 + standT * 5.6;
          return { x: rx, y: ry, z: rz, doorStadiumId: specSa.spec.id };
        }
      }

      // 2. Solid Impassable Objects (ground level for camera < 15.5m, always for ground nodes)
      if (!isCamera || ry < 15.5) {
        // Central Nucleus Vault
        const nDist = Math.hypot(rx, rz);
        const nMin = 9.0 + entityRadius;
        if (nDist < nMin && nDist > 0.001) {
          rx = (rx / nDist) * nMin;
          rz = (rz / nDist) * nMin;
        }

        // Impassable Trees (Spatial Hash O(1))
        treeGrid.queryRadius(rx, rz, 8, qTrees);
        for (let i = 0; i < qTrees.length; i += 1) {
          const t = qTrees[i];
          const dx = rx - t.x;
          const dz = rz - t.z;
          const d = Math.hypot(dx, dz);
          const minD = 2.1 + entityRadius;
          if (d < minD && d > 0.001) {
            rx = t.x + (dx / d) * minD;
            rz = t.z + (dz / d) * minD;
          }
        }

        // Impassable Mineral Mines (Spatial Hash O(1))
        mineGrid.queryRadius(rx, rz, 10, qMines);
        for (let i = 0; i < qMines.length; i += 1) {
          const m = qMines[i];
          const dx = rx - m.x;
          const dz = rz - m.z;
          const d = Math.hypot(dx, dz);
          const minD = 3.4 + entityRadius;
          if (d < minD && d > 0.001) {
            rx = m.x + (dx / d) * minD;
            rz = m.z + (dz / d) * minD;
          }
        }

        // Impassable Functional Structures (except doors/roads)
        structureGrid.queryRadius(rx, rz, 12, qStructs);
        for (let i = 0; i < qStructs.length; i += 1) {
          const st = qStructs[i];
          if (st.kind === 'carretera') continue;
          const dx = rx - st.x;
          const dz = rz - st.z;
          const d = Math.hypot(dx, dz);
          const minD = 4.2 + entityRadius;
          if (d < minD && d > 0.001) {
            rx = st.x + (dx / d) * minD;
            rz = st.z + (dz / d) * minD;
          }
        }

        // Impassable Institutional Banks
        bankGrid.queryRadius(rx, rz, 18, qBanks);
        for (let i = 0; i < qBanks.length; i += 1) {
          const b = qBanks[i];
          const dx = rx - b.x;
          const dz = rz - b.z;
          const d = Math.hypot(dx, dz);
          const minD = 10.5 + entityRadius;
          if (d < minD && d > 0.001) {
            rx = b.x + (dx / d) * minD;
            rz = b.z + (dz / d) * minD;
          }
        }

        // Impassable Fuentes de la Reencarnación
        for (const ft of fountains) {
          if (Math.abs(ft.spec.x - rx) > 14 || Math.abs(ft.spec.z - rz) > 14) continue;
          const dx = rx - ft.spec.x;
          const dz = rz - ft.spec.z;
          const d = Math.hypot(dx, dz);
          const minD = 7.8 + entityRadius;
          if (d < minD && d > 0.001) {
            rx = ft.spec.x + (dx / d) * minD;
            rz = ft.spec.z + (dz / d) * minD;
          }
        }

        // Impassable Coliseums & Grandstands, EXCEPT at Dimension Doors (Puertas)
        for (const sa of stadiumArenas) {
          const dx = rx - sa.spec.x;
          const dz = rz - sa.spec.z;
          if (
            Math.abs(dx) > sa.parts.rxOuter + 8 ||
            Math.abs(dz) > sa.parts.rzOuter + 8
          ) {
            continue;
          }
          const inDoorCorridor =
            Math.abs(dx) <= sa.parts.gateHalfWidth - entityRadius * 0.3;

          if (inDoorCorridor) {
            if (Math.abs(Math.abs(dz) - sa.parts.rzOuter) <= 5.0) {
              doorStadiumId = sa.spec.id;
            }
            continue; // Passable Dimension Door!
          }

          const uInner = Math.hypot(
            dx / sa.parts.rxInner,
            dz / sa.parts.rzInner
          );
          const uOuter = Math.hypot(
            dx / sa.parts.rxOuter,
            dz / sa.parts.rzOuter
          );
          if (uInner >= 0.97 && uOuter <= 1.03) {
            const distFromInner = uInner - 0.97;
            const distFromOuter = 1.03 - uOuter;
            if (distFromInner < distFromOuter && uInner > 0.001) {
              const k = 0.96 / uInner;
              rx = sa.spec.x + dx * k;
              rz = sa.spec.z + dz * k;
            } else if (uOuter > 0.001) {
              const k = 1.04 / uOuter;
              rx = sa.spec.x + dx * k;
              rz = sa.spec.z + dz * k;
            }
          }
        }
      }

      if (isCamera) {
        const solidCeiling = getSolidSurfaceCeiling(rx, rz, worldHalf, 4.4);
        const slopeData = getTerrainSlope(rx, rz, worldHalf);
        const slopeMargin = Math.min(1.4, slopeData.slope * 2.2);
        const minCamY = solidCeiling + 2.6 + slopeMargin;
        if (ry <= minCamY) {
          ry = minCamY;
          fp.onGround = true;
          if (fp.velY < 0) fp.velY = 0;
        } else {
          fp.onGround = ry <= minCamY + 0.35;
        }
        if (fp.targetPosY < minCamY) {
          fp.targetPosY = minCamY;
        }
      }
      return { x: rx, y: ry, z: rz, doorStadiumId };
    };

    const panByScreenDelta = (dx: number, dy: number) => {
      fp.flyTarget = null;
      if (followingNodeIdRef.current) setFollowingNodeId(null);
      const scale = Math.max(0.18, fp.posY * 0.0085) * (camera.fov / 70);
      const sinY = Math.sin(fp.yaw);
      const cosY = Math.cos(fp.yaw);
      const rightStep = -dx * scale;
      const fwdStep = dy * scale;
      const resolved = resolveWorldCollisions(
        fp.posX + cosY * rightStep + -sinY * fwdStep,
        fp.posY,
        fp.posZ + -sinY * rightStep + -cosY * fwdStep,
        1.2,
        true
      );
      fp.posX = resolved.x;
      fp.posY = resolved.y;
      fp.posZ = resolved.z;
    };

    const applyEyeZoom = (
      zoomIn: boolean,
      strength: number,
      clientX?: number,
      clientY?: number
    ) => {
      if (spectatorSessionRef.current || activeArenaBattleRef.current) {
        const fovDelta = (zoomIn ? -4.2 : 4.2) * strength;
        fp.targetFov = Math.max(16, Math.min(92, fp.targetFov + fovDelta));
        setCameraFov(Math.round(fp.targetFov));
        return;
      }
      fp.flyTarget = null;
      const worldHalf = getWorldHalf();
      const groundFloor = getSolidSurfaceCeiling(fp.posX, fp.posZ, worldHalf, 4.4);
      const minEyeY = groundFloor + 2.6;

      // True 3D eye look ray (supports aiming straight up at the sky or straight down at the ground)
      const cosP = Math.cos(fp.targetPitch);
      let dirX = -Math.sin(fp.targetYaw) * cosP;
      let dirY = Math.sin(fp.targetPitch);
      let dirZ = -Math.cos(fp.targetYaw) * cosP;

      const isFirstPerson = cameraStyleRef.current === 'primera-persona';
      if (
        !isFirstPerson &&
        clientX !== undefined &&
        clientY !== undefined &&
        document.pointerLockElement !== renderer.domElement
      ) {
        const rect = renderer.domElement.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          clickNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
          clickNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
          raycaster.setFromCamera(clickNdc, camera);
          const rd = raycaster.ray.direction;
          dirX = dirX * 0.35 + rd.x * 0.65;
          dirY = dirY * 0.35 + rd.y * 0.65;
          dirZ = dirZ * 0.35 + rd.z * 0.65;
          const len = Math.hypot(dirX, dirY, dirZ) || 1;
          dirX /= len;
          dirY /= len;
          dirZ /= len;
        }
      }

      const nearFloor = fp.posY <= minEyeY + 1.8;

      if (isFirstPerson) {
        if (!gravityEnabledRef.current) {
          // Free-eye flight in 1st person: zoom flies along the gaze ray (up to sky or toward ground) AND tightens optical focus
          const alt = Math.max(6, fp.posY - groundFloor);
          const mag = Math.max(8, Math.min(340, alt * 0.55)) * strength;
          const sign = zoomIn ? 1 : -1;
          fp.zoomVelX += dirX * mag * sign;
          fp.zoomVelY += dirY * mag * sign;
          fp.zoomVelZ += dirZ * mag * sign;
          fp.targetPosY = Math.max(minEyeY, Math.min(1600, fp.posY + fp.zoomVelY * 0.16));
          fp.targetFov = Math.max(
            16,
            Math.min(92, fp.targetFov + (zoomIn ? -2.8 : 3.2) * strength)
          );
        } else {
          // Grounded eye mode: optical zoom onto whatever you aim at (sky, horizon, or ground)
          fp.targetFov = Math.max(
            16,
            Math.min(92, fp.targetFov + (zoomIn ? -5.0 : 5.0) * strength)
          );
        }
        setCameraFov(Math.round(fp.targetFov));
        return;
      }

      // Orbital / Cenital: move smoothly along the 3D gaze ray; when right at ground eye-level, engage optical zoom
      const altAboveGround = Math.max(4, fp.posY - groundFloor);
      const impulseMag = Math.max(7, Math.min(460, altAboveGround * 0.72)) * strength;

      if (zoomIn) {
        if (nearFloor && dirY <= 0.08) {
          fp.targetFov = Math.max(16, fp.targetFov - 4.8 * strength);
        } else {
          fp.zoomVelX += dirX * impulseMag;
          fp.zoomVelY += dirY * impulseMag;
          fp.zoomVelZ += dirZ * impulseMag;
          fp.targetPosY = Math.max(minEyeY, Math.min(1600, fp.posY + fp.zoomVelY * 0.16));
          fp.targetFov = Math.max(18, fp.targetFov - 1.4 * strength);
        }
      } else {
        if (fp.targetFov < 64) {
          fp.targetFov = Math.min(72, fp.targetFov + 4.4 * strength);
        } else {
          const liftBias = fp.posY < groundFloor + 18 ? 0.24 : 0.06;
          fp.zoomVelX += -dirX * impulseMag;
          fp.zoomVelY += (-dirY + liftBias) * impulseMag;
          fp.zoomVelZ += -dirZ * impulseMag;
          fp.targetPosY = Math.max(minEyeY, Math.min(1600, fp.posY + fp.zoomVelY * 0.16));
          fp.targetFov = Math.min(92, fp.targetFov + 1.2 * strength);
        }
      }
      setCameraFov(Math.round(fp.targetFov));
    };

    const onContextMenu = (e: MouseEvent) => e.preventDefault();

    const isStructureOwnedBySlot = (
      st: GlobalStructure,
      slot: 'J1' | 'J2'
    ): boolean => {
      if (slot === 'J2') {
        if (st.ownerNodeId === PLAYER2_KINGDOM_ID) return true;
        const owner = nodes.find((n) => n.id === st.ownerNodeId);
        return Boolean(
          owner &&
            (owner.kingdomId === PLAYER2_KINGDOM_ID || owner.id.startsWith('j2-'))
        );
      }
      if (st.ownerNodeId === 'player') return true;
      const owner = nodes.find((n) => n.id === st.ownerNodeId);
      return Boolean(owner?.isPlayerOwned);
    };

    const isPlayerMovableStructure = (st: GlobalStructure): boolean =>
      isStructureOwnedBySlot(st, 'J1') || isStructureOwnedBySlot(st, 'J2');

    const getStructureLabel = (
      kind: MainStructureKind | 'embajada' | 'carretera'
    ): string => {
      if (kind === 'embajada') return 'Embajada de Piara';
      if (kind === 'carretera') return 'Carretera con Peaje';
      return MAIN_STRUCTURE_SPECS.find((s) => s.kind === kind)?.label ?? kind;
    };

    const validateStructureSpot = (sx: number, sz: number): boolean => {
      if (getElev(sx, sz) < 0.25) return false;
      if (Math.hypot(sx, sz) < 15) return false;
      for (const sa of stadiumArenas) {
        if (Math.hypot(sx - sa.spec.x, sz - sa.spec.z) < 62) return false;
      }
      for (const bk of institutionalBanks) {
        if (Math.hypot(sx - bk.x, sz - bk.z) < 22) return false;
      }
      for (const ft of fountains) {
        if (Math.hypot(sx - ft.spec.x, sz - ft.spec.z) < 16) return false;
      }
      return true;
    };

    const getKingdomClearanceReport = (
      cx: number,
      cz: number,
      wallRadius = 46,
      ignoreKingdomId: string | null = PLAYER_KINGDOM_ID
    ): { clear: boolean; reason: string } => {
      const worldHalf = getWorldHalf();
      const boundLimit = worldHalf - wallRadius - 80;
      if (Math.abs(cx) > boundLimit || Math.abs(cz) > boundLimit) {
        return { clear: false, reason: 'Borde exterior del mapa' };
      }
      if (getElev(cx, cz) < 0.35) {
        return { clear: false, reason: 'Océano o costa profunda' };
      }
      if (Math.hypot(cx, cz) < wallRadius + 75) {
        return { clear: false, reason: 'Núcleo Central y Q-CORE' };
      }
      for (const sa of stadiumArenas) {
        if (Math.hypot(cx - sa.spec.x, cz - sa.spec.z) < wallRadius + 165) {
          return { clear: false, reason: sa.spec.name };
        }
      }
      for (const ft of fountains) {
        if (Math.hypot(cx - ft.spec.x, cz - ft.spec.z) < wallRadius + 95) {
          return { clear: false, reason: ft.spec.name };
        }
      }
      bankGrid.queryRadius(cx, cz, wallRadius + 100, qBanks);
      for (let i = 0; i < qBanks.length; i += 1) {
        const bk = qBanks[i];
        if (Math.hypot(cx - bk.x, cz - bk.z) < wallRadius + 95) {
          return {
            clear: false,
            reason: getInstitutionalBankSpec(bk.kind).label,
          };
        }
      }
      structureGrid.queryRadius(cx, cz, wallRadius + 45, qStructs);
      for (let i = 0; i < qStructs.length; i += 1) {
        const st = qStructs[i];
        if (
          isHumanPlayerKingdomId(ignoreKingdomId) &&
          isStructureOwnedBySlot(
            st,
            ignoreKingdomId === PLAYER2_KINGDOM_ID ? 'J2' : 'J1'
          )
        ) {
          continue;
        }
        if (Math.hypot(cx - st.x, cz - st.z) < wallRadius + 38) {
          return { clear: false, reason: getStructureLabel(st.kind) };
        }
      }
      kingdomGrid.queryRadius(cx, cz, wallRadius + 150, qKingdoms);
      for (let i = 0; i < qKingdoms.length; i += 1) {
        const ek = qKingdoms[i].k;
        if (ignoreKingdomId && ek.id === ignoreKingdomId) continue;
        if (
          Math.hypot(cx - ek.centerX, cz - ek.centerZ) <
          wallRadius + ek.wallRadius + 85
        ) {
          return { clear: false, reason: ek.name };
        }
      }
      return { clear: true, reason: 'Zona libre de estructuras' };
    };

    const findNearestClearKingdomSpot = (
      tx: number,
      tz: number,
      wallRadius = 46,
      ignoreKingdomId: string | null = PLAYER_KINGDOM_ID
    ): { x: number; z: number } => {
      const worldHalf = getWorldHalf();
      const clampedX = Math.max(
        -worldHalf + wallRadius + 90,
        Math.min(worldHalf - wallRadius - 90, tx)
      );
      const clampedZ = Math.max(
        -worldHalf + wallRadius + 90,
        Math.min(worldHalf - wallRadius - 90, tz)
      );
      if (getKingdomClearanceReport(clampedX, clampedZ, wallRadius, ignoreKingdomId).clear) {
        return { x: clampedX, z: clampedZ };
      }
      for (let i = 1; i <= 140; i += 1) {
        const ang = i * 2.399963;
        const r = 45 + Math.sqrt(i) * 58;
        const cx = Math.max(
          -worldHalf + wallRadius + 90,
          Math.min(worldHalf - wallRadius - 90, clampedX + Math.cos(ang) * r)
        );
        const cz = Math.max(
          -worldHalf + wallRadius + 90,
          Math.min(worldHalf - wallRadius - 90, clampedZ + Math.sin(ang) * r)
        );
        if (getKingdomClearanceReport(cx, cz, wallRadius, ignoreKingdomId).clear) {
          return { x: cx, z: cz };
        }
      }
      return { x: clampedX + 420, z: clampedZ + 420 };
    };

    const selectStructureForEdit = (st: GlobalStructure) => {
      selectionRingMesh.position.set(st.x, 0.28, st.z);
      selectionRingMesh.visible = true;
      (selectionRingMesh.material as THREE.MeshBasicMaterial).color.setHex(
        0x34d399
      );
      setSelectedStructure({
        id: st.id,
        kind: st.kind,
        label: getStructureLabel(st.kind),
        x: Math.round(st.x),
        z: Math.round(st.z),
        rotYDeg: Math.round(((st.mesh.rotation.y * 180) / Math.PI) % 360),
        ownerName: st.ownerName,
        isPlayerOwned: isPlayerMovableStructure(st),
        tollsCollected: st.tollsCollected,
        passesCount: st.passesCount,
        connectedTargets: [...st.connectedTargets],
        fortificationLevel: st.fortificationLevel,
        isFunctional: st.isFunctional,
      });
    };

    const rebuildRoadConnections = () => {
      for (const child of [...roadLinksGroup.children]) {
        roadLinksGroup.remove(child);
        disposeObjectTree(child);
      }
      roadLinks.length = 0;

      const roadStructs = structures.filter((s) => s.kind === 'carretera');
      const marketStructs = structures.filter((s) => s.kind === 'mercado');
      const builtDrawnRoads = drawnRoads.filter((r) => !r.isBlueprint);

      // Conectividad hacia un Mercado (obligatorio para que la carretera sea funcional)
      const functionalPointIds = new Set<string>();
      const functionalDrawnIds = new Set<string>();
      const queue: ({ kind: 'point'; id: string } | { kind: 'drawn'; id: string })[] = [];

      for (const rd of roadStructs) {
        const directMarket = marketStructs.some(
          (mk) => Math.hypot(mk.x - rd.x, mk.z - rd.z) <= 95
        );
        if (directMarket) {
          functionalPointIds.add(rd.id);
          queue.push({ kind: 'point', id: rd.id });
        }
      }
      for (const dr of builtDrawnRoads) {
        const directMarket = marketStructs.some(
          (mk) => pointToPolylineDistance(mk.x, mk.z, dr.points) <= 95
        );
        if (directMarket) {
          functionalDrawnIds.add(dr.id);
          queue.push({ kind: 'drawn', id: dr.id });
        }
      }

      // BFS por adyacencia entre tramos puntuales y carreteras trazadas
      let qHead = 0;
      while (qHead < queue.length) {
        const cur = queue[qHead];
        qHead += 1;
        if (cur.kind === 'point') {
          const p = roadStructs.find((s) => s.id === cur.id);
          if (!p) continue;
          for (const otherP of roadStructs) {
            if (functionalPointIds.has(otherP.id)) continue;
            if (Math.hypot(otherP.x - p.x, otherP.z - p.z) <= 280) {
              functionalPointIds.add(otherP.id);
              queue.push({ kind: 'point', id: otherP.id });
            }
          }
          for (const dr of builtDrawnRoads) {
            if (functionalDrawnIds.has(dr.id)) continue;
            if (pointToPolylineDistance(p.x, p.z, dr.points) <= 95) {
              functionalDrawnIds.add(dr.id);
              queue.push({ kind: 'drawn', id: dr.id });
            }
          }
        } else {
          const d = builtDrawnRoads.find((r) => r.id === cur.id);
          if (!d) continue;
          for (const p of roadStructs) {
            if (functionalPointIds.has(p.id)) continue;
            if (pointToPolylineDistance(p.x, p.z, d.points) <= 95) {
              functionalPointIds.add(p.id);
              queue.push({ kind: 'point', id: p.id });
            }
          }
          for (const otherD of builtDrawnRoads) {
            if (functionalDrawnIds.has(otherD.id)) continue;
            let touches = false;
            for (let i = 0; i < d.points.length; i += 3) {
              if (
                pointToPolylineDistance(
                  d.points[i].x,
                  d.points[i].z,
                  otherD.points
                ) <= 55
              ) {
                touches = true;
                break;
              }
            }
            if (!touches && d.points.length > 0) {
              const tailPt = d.points[d.points.length - 1];
              if (
                pointToPolylineDistance(tailPt.x, tailPt.z, otherD.points) <= 55
              ) {
                touches = true;
              }
            }
            if (touches) {
              functionalDrawnIds.add(otherD.id);
              queue.push({ kind: 'drawn', id: otherD.id });
            }
          }
        }
      }

      for (const rd of roadStructs) {
        rd.isFunctional = functionalPointIds.has(rd.id);
      }
      for (const dr of drawnRoads) {
        const nextFunc = !dr.isBlueprint && functionalDrawnIds.has(dr.id);
        if (dr.isFunctional !== nextFunc) {
          dr.isFunctional = nextFunc;
          rebuildDrawnRoadMesh(dr);
        }
      }

      minimapStaticDirty = true;
      if (roadStructs.length === 0 && builtDrawnRoads.length === 0) {
        setRoadNetworkStats((prev) => ({
          roadsCount: 0,
          linksCount: 0,
          connectedKingdoms: 0,
          connectedNodes: 0,
          totalPasses: prev.totalPasses,
          roadLengthMeters: 0,
          functionalRoadsCount: 0,
          inactiveRoadsCount: 0,
          marketConnected: false,
          lastTollEvent: prev.lastTollEvent,
        }));
        syncDrawnRoadsUiNow();
        return;
      }

      const connectedKingdomIds = new Set<string>();
      const connectedNodeIds = new Set<string>();

      const addCorridorStrip = (
        fromX: number,
        fromZ: number,
        toX: number,
        toZ: number,
        accentHex: number,
        isFunctional: boolean
      ) => {
        const dx = toX - fromX;
        const dz = toZ - fromZ;
        const dist = Math.hypot(dx, dz);
        if (dist < 4) return;
        const corridor = new THREE.Group();
        const mx = (fromX + toX) * 0.5;
        const mz = (fromZ + toZ) * 0.5;
        corridor.position.set(mx, 0, mz);
        corridor.rotation.y = Math.atan2(dx, dz);
        corridor.userData.roadMid = { mx, mz };

        const bed = new THREE.Mesh(
          new THREE.BoxGeometry(3.2, 0.08, dist),
          new THREE.MeshStandardMaterial({
            color: isFunctional ? 0x334155 : 0x1e293b,
            roughness: 0.88,
            metalness: 0.14,
          })
        );
        bed.position.y = 0.04;
        bed.receiveShadow = true;
        corridor.add(bed);

        // Dynamic Risk Level Calculation based on military guard units nearby
        const guardCount = characters.filter((c) => {
          if (!c.isAlive) return false;
          if (
            c.guardAssignment !== 'patrulla-ruta' &&
            c.guardAssignment !== 'escolta-caravana'
          )
            return false;
          return Math.hypot(c.x - mx, c.z - mz) <= 160;
        }).length;

        let riskColor = 0xef4444; // Rojo (Alto riesgo / Desprotegida)
        if (guardCount >= 2) {
          riskColor = 0x22c55e; // Verde (Bajo riesgo / Protegida)
        } else if (guardCount === 1) {
          riskColor = 0xeab308; // Amarillo (Riesgo moderado)
        }

        const stripeColor = isFunctional ? riskColor : 0x475569;
        const stripe = new THREE.Mesh(
          new THREE.BoxGeometry(0.24, 0.1, dist * 0.96),
          new THREE.MeshStandardMaterial({
            color: stripeColor,
            emissive: stripeColor,
            emissiveIntensity: isFunctional ? 0.75 : 0.08,
            roughness: 0.3,
          })
        );
        stripe.position.y = 0.05;
        corridor.add(stripe);

        roadLinksGroup.add(corridor);
      };

      for (const rd of roadStructs) {
        rd.connectedTargets = [];
        const tierSpec =
          ROAD_FORTIFICATION_TIERS[
            Math.max(0, Math.min(5, rd.fortificationLevel))
          ];
        const bankAccent =
          rd.fortificationLevel > 0
            ? tierSpec.accentHex
            : getBankSpec(rd.bankId).accentHex;

        // 1. Conectar Reinos cercanos (hasta 2 dentro de 380m via Spatial Hash)
        kingdomGrid.queryRadius(rd.x, rd.z, 400, qKingdoms);
        const nearKingdoms = qKingdoms
          .map((item) => ({
            kd: item.k,
            d: Math.hypot(item.k.centerX - rd.x, item.k.centerZ - rd.z),
          }))
          .filter((item) => item.d <= 380 && item.d >= 6)
          .sort((a, b) => a.d - b.d)
          .slice(0, 2);

        for (const { kd } of nearKingdoms) {
          connectedKingdomIds.add(kd.id);
          rd.connectedTargets.push(`🏰 ${kd.name}`);
          roadLinks.push({
            id: `rl-k-${rd.id}-${kd.id}`,
            roadId: rd.id,
            ownerNodeId: rd.ownerNodeId,
            ownerName: rd.ownerName,
            fromX: rd.x,
            fromZ: rd.z,
            toX: kd.centerX,
            toZ: kd.centerZ,
            targetKind: 'reino',
            targetLabel: kd.name,
            isFunctional: rd.isFunctional,
          });
          addCorridorStrip(
            rd.x,
            rd.z,
            kd.centerX,
            kd.centerZ,
            0xfbbf24,
            rd.isFunctional
          );
        }

        // 2. Conectar Nodos cercanos activos (hasta 2 dentro de 220m)
        const nearNodes = nodes
          .filter((nd) => !nd.isFallen && nd.respawnTimer <= 0)
          .map((nd) => ({
            nd,
            d: Math.hypot(nd.x - rd.x, nd.z - rd.z),
          }))
          .filter((item) => item.d <= 220 && item.d >= 6)
          .sort((a, b) => a.d - b.d)
          .slice(0, 2);

        for (const { nd } of nearNodes) {
          connectedNodeIds.add(nd.id);
          rd.connectedTargets.push(`🧍 ${nd.name}`);
          roadLinks.push({
            id: `rl-n-${rd.id}-${nd.id}`,
            roadId: rd.id,
            ownerNodeId: rd.ownerNodeId,
            ownerName: rd.ownerName,
            fromX: rd.x,
            fromZ: rd.z,
            toX: nd.x,
            toZ: nd.z,
            targetKind: 'nodo',
            targetLabel: nd.name,
            isFunctional: rd.isFunctional,
          });
          addCorridorStrip(
            rd.x,
            rd.z,
            nd.x,
            nd.z,
            bankAccent,
            rd.isFunctional
          );
        }

        // 3. Enlazar con Carreteras vecinas para formar red continua (hasta 2 dentro de 280m)
        const peerRoads = roadStructs
          .filter((other) => other.id !== rd.id)
          .map((other) => ({
            other,
            d: Math.hypot(other.x - rd.x, other.z - rd.z),
          }))
          .filter((item) => item.d <= 280 && item.d >= 8)
          .sort((a, b) => a.d - b.d)
          .slice(0, 2);

        for (const { other } of peerRoads) {
          rd.connectedTargets.push(`🛣 Enlace Vial`);
          if (rd.id < other.id) {
            const pairFunc = rd.isFunctional || other.isFunctional;
            roadLinks.push({
              id: `rl-r-${rd.id}-${other.id}`,
              roadId: rd.id,
              ownerNodeId: rd.ownerNodeId,
              ownerName: rd.ownerName,
              fromX: rd.x,
              fromZ: rd.z,
              toX: other.x,
              toZ: other.z,
              targetKind: 'carretera',
              targetLabel: other.ownerName,
              isFunctional: pairFunc,
            });
            addCorridorStrip(
              rd.x,
              rd.z,
              other.x,
              other.z,
              0x38bdf8,
              pairFunc
            );
          }
        }

        // 4. Respaldo: si no hubo nada cercano, conectar al Reino o Nodo más próximo (<= 650m)
        if (rd.connectedTargets.length === 0) {
          const fallbackK = kingdomsList
            .map((kd) => ({
              kd,
              d: Math.hypot(kd.centerX - rd.x, kd.centerZ - rd.z),
            }))
            .sort((a, b) => a.d - b.d)[0];
          const fallbackN = nodes
            .filter((nd) => !nd.isFallen && nd.respawnTimer <= 0)
            .map((nd) => ({
              nd,
              d: Math.hypot(nd.x - rd.x, nd.z - rd.z),
            }))
            .sort((a, b) => a.d - b.d)[0];

          if (fallbackK && fallbackK.d <= 650) {
            connectedKingdomIds.add(fallbackK.kd.id);
            rd.connectedTargets.push(`🏰 ${fallbackK.kd.name}`);
            roadLinks.push({
              id: `rl-fk-${rd.id}-${fallbackK.kd.id}`,
              roadId: rd.id,
              ownerNodeId: rd.ownerNodeId,
              ownerName: rd.ownerName,
              fromX: rd.x,
              fromZ: rd.z,
              toX: fallbackK.kd.centerX,
              toZ: fallbackK.kd.centerZ,
              targetKind: 'reino',
              targetLabel: fallbackK.kd.name,
              isFunctional: rd.isFunctional,
            });
            addCorridorStrip(
              rd.x,
              rd.z,
              fallbackK.kd.centerX,
              fallbackK.kd.centerZ,
              0xfbbf24,
              rd.isFunctional
            );
          } else if (fallbackN && fallbackN.d <= 650) {
            connectedNodeIds.add(fallbackN.nd.id);
            rd.connectedTargets.push(`🧍 ${fallbackN.nd.name}`);
            roadLinks.push({
              id: `rl-fn-${rd.id}-${fallbackN.nd.id}`,
              roadId: rd.id,
              ownerNodeId: rd.ownerNodeId,
              ownerName: rd.ownerName,
              fromX: rd.x,
              fromZ: rd.z,
              toX: fallbackN.nd.x,
              toZ: fallbackN.nd.z,
              targetKind: 'nodo',
              targetLabel: fallbackN.nd.name,
              isFunctional: rd.isFunctional,
            });
            addCorridorStrip(
              rd.x,
              rd.z,
              fallbackN.nd.x,
              fallbackN.nd.z,
              bankAccent,
              rd.isFunctional
            );
          }
        }
      }

      const totalPasses =
        roadStructs.reduce((sum, r) => sum + r.passesCount, 0) +
        builtDrawnRoads.reduce((sum, r) => sum + r.passesCount, 0);
      const playerRoadStructs = roadStructs.filter(isPlayerMovableStructure);
      const playerRoadIds = new Set(playerRoadStructs.map((r) => r.id));
      let roadLengthMeters = playerRoadStructs.length * 25;
      for (const link of roadLinks) {
        if (playerRoadIds.has(link.roadId) || link.ownerNodeId === 'player') {
          roadLengthMeters += Math.round(
            Math.hypot(link.toX - link.fromX, link.toZ - link.fromZ)
          );
        }
      }
      for (const dr of builtDrawnRoads) {
        if (dr.ownerNodeId === 'player') {
          roadLengthMeters += dr.lengthMeters;
        }
      }

      const functionalRoadsCount =
        roadStructs.filter((r) => r.isFunctional).length +
        builtDrawnRoads.filter((r) => r.isFunctional).length;
      const totalRoadsCount = roadStructs.length + builtDrawnRoads.length;
      const inactiveRoadsCount = Math.max(
        0,
        totalRoadsCount - functionalRoadsCount
      );

      const isNowConnected = functionalRoadsCount > 0;
      setRoadNetworkStats((prev) => ({
        roadsCount: totalRoadsCount,
        linksCount: roadLinks.length,
        connectedKingdoms: connectedKingdomIds.size,
        connectedNodes: connectedNodeIds.size,
        totalPasses,
        roadLengthMeters,
        functionalRoadsCount,
        inactiveRoadsCount,
        marketConnected: isNowConnected,
        lastTollEvent: prev.lastTollEvent,
      }));
      syncDrawnRoadsUiNow();

      if (isNowConnected) {
        if (
          worldReadyForMarketAutoOpenRef.current &&
          !prevMarketConnectedRef.current
        ) {
          prevMarketConnectedRef.current = true;
          setRoadMarketOpen(true);
          pushResourceDeltaRef.current(
            'positivo',
            '🛣 Mercado Vial de Construcción Activado',
            'Red Vial enlazada a Mercado',
            'Usa las monedas de tráfico (Au-Q) para comprar madera, minerales, Cry, Ori y más.'
          );
          logRef.current(
            '🛣 Mercado Vial de Construcción ACTIVADO: tu carretera conectó con un Mercado y ya genera peajes y suministro de materiales.',
            'ok'
          );
        } else {
          prevMarketConnectedRef.current = true;
        }
      } else {
        prevMarketConnectedRef.current = false;
      }

      if (selectedStructureIdRef.current) {
        const curSel = structures.find(
          (s) => s.id === selectedStructureIdRef.current
        );
        if (curSel) selectStructureForEdit(curSel);
      }
    };

    const wrapAngleRad = (a: number): number => {
      let r = a;
      while (r > Math.PI) r -= Math.PI * 2;
      while (r < -Math.PI) r += Math.PI * 2;
      return r;
    };

    const flashRtsOrder = (msg: string) => {
      setRtsOrderFlash(msg);
      window.setTimeout(() => {
        setRtsOrderFlash((cur) => (cur === msg ? null : cur));
      }, 2200);
    };

    const issueRtsMoveTo = (tx: number, tz: number) => {
      const ids = selectedUnitIdsRef.current;
      if (ids.length === 0) return;
      const units = ids
        .map((id) =>
          nodes.find((n) => n.id === id && n.isPlayerOwned && !n.isFallen && n.respawnTimer <= 0)
        )
        .filter((n): n is GlobalCharacterNode => Boolean(n));
      if (units.length === 0) return;
      const worldHalf = getWorldHalf();
      const cx = Math.max(-worldHalf + 45, Math.min(worldHalf - 45, tx));
      const cz = Math.max(-worldHalf + 45, Math.min(worldHalf - 45, tz));
      const cols = Math.max(1, Math.ceil(Math.sqrt(units.length)));
      const nowSec = performance.now() / 1000;
      units.forEach((u, idx) => {
        const row = Math.floor(idx / cols);
        const col = idx % cols;
        const ox = units.length > 1 ? (col - (cols - 1) * 0.5) * 4.2 : 0;
        const oz = units.length > 1 ? (row - (Math.ceil(units.length / cols) - 1) * 0.5) * 4.2 : 0;
        const gx = Math.max(-worldHalf + 40, Math.min(worldHalf - 40, cx + ox));
        const gz = Math.max(-worldHalf + 40, Math.min(worldHalf - 40, cz + oz));
        u.combatTargetId = null;
        u.returningToCapital = false;
        u.delegatedOrder = {
          type: 'rts-mover',
          label: `Mover (${Math.round(gx)}, ${Math.round(gz)})`,
          targetX: gx,
          targetZ: gz,
          issuedByKing: 'Comando RTS',
          expiresAt: nowSec + 45,
        };
        u.targetX = gx;
        u.targetZ = gz;
        u.action = 'explorando';
        u.thought = `📍 En marcha (${Math.round(gx)}, ${Math.round(gz)})`;
        updateNodeSprite(u);
      });
      spawnRtsPing(cx, cz, 0x22d3ee);
      flashRtsOrder(`📍 ${units.length} unidad(es) → (${Math.round(cx)}, ${Math.round(cz)})`);
    };

    const issueRtsAttackTarget = (enemyId: string) => {
      const ids = selectedUnitIdsRef.current;
      const enemy = nodes.find((n) => n.id === enemyId && !n.isPlayerOwned && !n.isFallen && n.respawnTimer <= 0);
      if (ids.length === 0 || !enemy) return;
      const units = ids
        .map((id) =>
          nodes.find((n) => n.id === id && n.isPlayerOwned && !n.isFallen && n.respawnTimer <= 0)
        )
        .filter((n): n is GlobalCharacterNode => Boolean(n));
      if (units.length === 0) return;
      const nowSec = performance.now() / 1000;
      for (const u of units) {
        u.diplomacyMap[enemy.id] = 'enemigo';
        u.combatTargetId = enemy.id;
        u.returningToCapital = false;
        u.delegatedOrder = {
          type: 'atacar',
          label: `Atacar ${enemy.name}`,
          targetX: enemy.x,
          targetZ: enemy.z,
          targetNodeId: enemy.id,
          issuedByKing: 'Comando RTS',
          expiresAt: nowSec + 45,
        };
        u.targetX = enemy.x;
        u.targetZ = enemy.z;
        u.action = 'atacando';
        u.thought = `⚔ RTS vs ${enemy.name}`;
        updateNodeSprite(u);
      }
      spawnRtsPing(enemy.x, enemy.z, 0xf43f5e);
      flashRtsOrder(`⚔ ${units.length} unidad(es) atacan a ${enemy.name}`);
    };

    const issueRtsGatherAt = (tx?: number, tz?: number) => {
      const ids = selectedUnitIdsRef.current;
      const units = (ids.length > 0
        ? ids.map((id) => nodes.find((n) => n.id === id && n.isPlayerOwned && !n.isFallen && n.respawnTimer <= 0))
        : nodes.filter((n) => n.isPlayerOwned && !n.isFallen && n.respawnTimer <= 0)
      ).filter((n): n is GlobalCharacterNode => Boolean(n));
      if (units.length === 0) return;
      const nowSec = performance.now() / 1000;
      let pingX = tx ?? units[0].x;
      let pingZ = tz ?? units[0].z;
      for (const u of units) {
        let bestX = tx ?? u.x + 60;
        let bestZ = tz ?? u.z + 60;
        let bestD2 = Infinity;
        const refX = typeof tx === 'number' ? tx : u.x;
        const refZ = typeof tz === 'number' ? tz : u.z;
        depositGrid.queryRadius(refX, refZ, 1200, qDeposits);
        for (const dep of qDeposits) {
          if (dep.remaining <= 0) continue;
          const d2 = (dep.x - refX) ** 2 + (dep.z - refZ) ** 2;
          if (d2 < bestD2) {
            bestD2 = d2;
            bestX = dep.x;
            bestZ = dep.z;
          }
        }
        mineGrid.queryRadius(refX, refZ, 1200, qMines);
        for (const m of qMines) {
          if (m.remaining <= 0) continue;
          const d2 = (m.x - refX) ** 2 + (m.z - refZ) ** 2;
          if (d2 < bestD2) {
            bestD2 = d2;
            bestX = m.x;
            bestZ = m.z;
          }
        }
        treeGrid.queryRadius(refX, refZ, 1200, qTrees);
        for (const tr of qTrees) {
          if (tr.remaining <= 0) continue;
          const d2 = (tr.x - refX) ** 2 + (tr.z - refZ) ** 2;
          if (d2 < bestD2) {
            bestD2 = d2;
            bestX = tr.x;
            bestZ = tr.z;
          }
        }
        pingX = bestX;
        pingZ = bestZ;
        u.combatTargetId = null;
        u.returningToCapital = false;
        u.delegatedOrder = {
          type: 'extraer',
          label: 'Extraer → Capital',
          targetX: bestX,
          targetZ: bestZ,
          issuedByKing: 'Comando RTS',
          expiresAt: nowSec + 45,
        };
        u.targetX = bestX;
        u.targetZ = bestZ;
        u.action = 'explorando';
        u.thought = '⛏ Extrayendo → Capital';
        updateNodeSprite(u);
      }
      spawnRtsPing(pingX, pingZ, 0x34d399);
      flashRtsOrder(`⛏ ${units.length} unidad(es) extrayendo → Capital`);
    };

    const commitBoxSelection = (x1: number, y1: number, x2: number, y2: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const minX = Math.min(x1, x2) - rect.left;
      const maxX = Math.max(x1, x2) - rect.left;
      const minY = Math.min(y1, y2) - rect.top;
      const maxY = Math.max(y1, y2) - rect.top;
      const picked: string[] = [];
      for (let i = 0; i < nodes.length; i += 1) {
        const n = nodes[i];
        if (!n.isPlayerOwned || n.isFallen || n.respawnTimer > 0) continue;
        _projVec.set(n.x, 1.0, n.z).project(camera);
        if (_projVec.z < -1 || _projVec.z > 1) continue;
        const sx = ((_projVec.x + 1) * 0.5) * rect.width;
        const sy = ((-_projVec.y + 1) * 0.5) * rect.height;
        if (sx >= minX && sx <= maxX && sy >= minY && sy <= maxY) {
          picked.push(n.id);
          if (picked.length >= RTS_RING_CAP) break;
        }
      }
      setSelectedUnitIds(picked);
      if (picked.length > 0) {
        setSelectedNodeId(picked[0]);
        flashRtsOrder(`🛡 ${picked.length} unidad(es) seleccionadas`);
      }
    };

    const dispatchContextualRtsCommand = (clientX: number, clientY: number) => {
      if (selectedUnitIdsRef.current.length === 0) return;
      const rect = renderer.domElement.getBoundingClientRect();
      clickNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      clickNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(clickNdc, camera);
      const hits = raycaster.intersectObjects(virtualizedCrowd.getInteractiveTargets(), true);
      for (const hit of hits) {
        const tag = hit.object.userData.interactiveTarget as
          | { kind: string; id?: string }
          | undefined;
        if (tag?.kind === 'node' && tag.id) {
          const targetNode = nodes.find((n) => n.id === tag.id);
          if (targetNode && !targetNode.isPlayerOwned) {
            issueRtsAttackTarget(targetNode.id);
            return;
          }
        }
      }
      if (raycaster.ray.intersectPlane(groundPlane, hitPoint)) {
        const gx = Math.max(-WORLD_HALF + 40, Math.min(WORLD_HALF - 40, hitPoint.x));
        const gz = Math.max(-WORLD_HALF + 40, Math.min(WORLD_HALF - 40, hitPoint.z));
        let nearResource = false;
        depositGrid.queryRadius(gx, gz, 12, qDeposits);
        if (qDeposits.some((d) => d.remaining > 0)) nearResource = true;
        if (!nearResource) {
          mineGrid.queryRadius(gx, gz, 12, qMines);
          if (qMines.some((m) => m.remaining > 0)) nearResource = true;
        }
        if (!nearResource) {
          treeGrid.queryRadius(gx, gz, 12, qTrees);
          if (qTrees.some((t) => t.remaining > 0)) nearResource = true;
        }
        if (nearResource) {
          issueRtsGatherAt(gx, gz);
        } else {
          issueRtsMoveTo(gx, gz);
        }
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      lastMouseX = e.clientX;
      lastMouseY = e.clientY;
      pointerDownX = e.clientX;
      pointerDownY = e.clientY;
      rightClickPending = e.button === 2;
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      setMarqueeRect(null);

      if (activePointers.size === 2) {
        dragMode = 'pan';
        grabbedStructureId = null;
        rightClickPending = false;
        const pts = Array.from(activePointers.values());
        lastPanCenter = {
          x: (pts[0].x + pts[1].x) * 0.5,
          y: (pts[0].y + pts[1].y) * 0.5,
          dist: Math.max(
            10,
            Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y)
          ),
          angle: Math.atan2(pts[1].y - pts[0].y, pts[1].x - pts[0].x),
        };
        return;
      }

      if (
        e.button === 0 &&
        (touchActionModeRef.current === 'trazar-carretera' ||
          touchActionModeRef.current === 'trazar-muro') &&
        !spectatorSessionRef.current &&
        !activeArenaBattleRef.current
      ) {
        const rect = renderer.domElement.getBoundingClientRect();
        clickNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        clickNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(clickNdc, camera);
        if (raycaster.ray.intersectPlane(groundPlane, hitPoint)) {
          const worldHalf = getWorldHalf();
          let sx = Math.max(-worldHalf + 40, Math.min(worldHalf - 40, hitPoint.x));
          let sz = Math.max(-worldHalf + 40, Math.min(worldHalf - 40, hitPoint.z));
          const isWallMode = touchActionModeRef.current === 'trazar-muro';
          if (isWallMode) {
            const snapStart = snapWallEndpoint({ x: sx, z: sz });
            sx = snapStart.point.x;
            sz = snapStart.point.z;
          }
          dragMode = isWallMode ? 'draw-wall' : 'draw-road';
          activeDrawStroke = [{ x: sx, z: sz }];
          for (const ch of [...activeDrawPreviewGroup.children]) {
            activeDrawPreviewGroup.remove(ch);
            disposeObjectTree(ch);
          }
          fp.flyTarget = null;
          return;
        }
      }

      if (
        e.button === 0 &&
        !spectatorSessionRef.current &&
        !activeArenaBattleRef.current
      ) {
        const shouldTryGrab =
          touchActionModeRef.current === 'agarrar-obra' ||
          cameraStyleRef.current === 'cenital-edicion' ||
          dragStructuresEnabledRef.current ||
          Boolean(selectedStructureIdRef.current);

        if (shouldTryGrab) {
          const rect = renderer.domElement.getBoundingClientRect();
          clickNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          clickNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
          raycaster.setFromCamera(clickNdc, camera);
          const hits = raycaster.intersectObjects(
            worldEntitiesGroup.children,
            true
          );
          for (const hit of hits) {
            const tag = hit.object.userData.interactiveTarget as
              | { kind: string; id?: string }
              | undefined;
            if (!tag?.id) continue;
            const targetSt = structures.find((s) => s.id === tag.id);
            if (targetSt && isPlayerMovableStructure(targetSt)) {
              const canDragImmediately =
                touchActionModeRef.current === 'agarrar-obra' ||
                cameraStyleRef.current === 'cenital-edicion' ||
                dragStructuresEnabledRef.current ||
                selectedStructureIdRef.current === targetSt.id;
              if (canDragImmediately) {
                dragMode = 'grab-structure';
                grabbedStructureId = targetSt.id;
                grabOrigX = targetSt.x;
                grabOrigZ = targetSt.z;
                grabValidSpot = true;
                if (raycaster.ray.intersectPlane(groundPlane, hitPoint)) {
                  grabOffsetX = targetSt.x - hitPoint.x;
                  grabOffsetZ = targetSt.z - hitPoint.z;
                } else {
                  grabOffsetX = 0;
                  grabOffsetZ = 0;
                }
                fp.flyTarget = null;
                selectStructureForEdit(targetSt);
                return;
              }
            }
          }
        }
      }

      const isEyeFirstPerson = cameraStyleRef.current === 'primera-persona';
      const camGroundFloor = getSolidSurfaceCeiling(
        fp.posX,
        fp.posZ,
        getWorldHalf(),
        4.4
      );
      const isLowEyeTouch =
        e.pointerType === 'touch' &&
        fp.posY <= camGroundFloor + 6.5 &&
        touchActionModeRef.current === 'rts';

      if (e.button === 1 || (e.button === 0 && e.shiftKey)) {
        dragMode = 'pan';
      } else if (e.button === 2) {
        dragMode = 'look';
      } else if (e.button === 0 && e.altKey) {
        dragMode = 'look';
      } else if (e.button === 0) {
        if (touchActionModeRef.current === 'caja-rts') {
          dragMode = 'box-select-pending';
        } else if (isEyeFirstPerson || isLowEyeTouch) {
          dragMode = 'look';
        } else if (e.pointerType === 'touch') {
          dragMode = 'pan';
        } else {
          dragMode = 'box-select-pending';
        }
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (activePointers.has(e.pointerId)) {
        activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      }
      if (activePointers.size === 2 && lastPanCenter) {
        const pts = Array.from(activePointers.values());
        const cx = (pts[0].x + pts[1].x) * 0.5;
        const cy = (pts[0].y + pts[1].y) * 0.5;
        const dist = Math.max(
          10,
          Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y)
        );
        const angle = Math.atan2(pts[1].y - pts[0].y, pts[1].x - pts[0].x);
        panByScreenDelta(cx - lastPanCenter.x, cy - lastPanCenter.y);
        const dAngle = wrapAngleRad(angle - lastPanCenter.angle);
        if (Math.abs(dAngle) > 0.004) {
          fp.targetYaw += dAngle * 1.15;
        }
        const ratio = lastPanCenter.dist / dist;
        if (Math.abs(ratio - 1) > 0.008) {
          applyEyeZoom(ratio < 1, Math.min(2.2, Math.abs(1 - ratio) * 14));
        }
        lastPanCenter = { x: cx, y: cy, dist, angle };
        return;
      }

      if (dragMode === 'box-select-pending') {
        if (Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY) >= 8) {
          dragMode = 'box-select';
        }
      }
      if (dragMode === 'box-select') {
        const rect = renderer.domElement.getBoundingClientRect();
        const x0 = Math.max(rect.left, Math.min(rect.right, pointerDownX)) - rect.left;
        const y0 = Math.max(rect.top, Math.min(rect.bottom, pointerDownY)) - rect.top;
        const x1 = Math.max(rect.left, Math.min(rect.right, e.clientX)) - rect.left;
        const y1 = Math.max(rect.top, Math.min(rect.bottom, e.clientY)) - rect.top;
        setMarqueeRect({
          x: Math.min(x0, x1),
          y: Math.min(y0, y1),
          w: Math.abs(x1 - x0),
          h: Math.abs(y1 - y0),
        });
        return;
      }

      if (dragMode === 'draw-road' || dragMode === 'draw-wall') {
        const rect = renderer.domElement.getBoundingClientRect();
        clickNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        clickNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(clickNdc, camera);
        if (raycaster.ray.intersectPlane(groundPlane, hitPoint)) {
          const worldHalf = getWorldHalf();
          const nx = Math.max(-worldHalf + 40, Math.min(worldHalf - 40, hitPoint.x));
          const nz = Math.max(-worldHalf + 40, Math.min(worldHalf - 40, hitPoint.z));
          const lastPt = activeDrawStroke[activeDrawStroke.length - 1];
          if (!lastPt || Math.hypot(nx - lastPt.x, nz - lastPt.z) >= 3.2) {
            activeDrawStroke.push({ x: nx, z: nz });
            if (activeDrawStroke.length >= 2) {
              const smoothed = smoothAndRepairRoadPath(activeDrawStroke);
              for (const ch of [...activeDrawPreviewGroup.children]) {
                activeDrawPreviewGroup.remove(ch);
                disposeObjectTree(ch);
              }
              if (dragMode === 'draw-wall') {
                const startSnap = snapWallEndpoint(smoothed.points[0]);
                const endSnap = snapWallEndpoint(smoothed.points[smoothed.points.length - 1]);
                const previewPts = [...smoothed.points];
                previewPts[0] = startSnap.point;
                previewPts[previewPts.length - 1] = endSnap.point;
                const previewWallMesh = buildSmartWallMesh(previewPts, {
                  fortificationLevel: 0,
                  isBlueprint: true,
                  snappedToEdge: startSnap.snapped || endSnap.snapped,
                  hpRatio: 1,
                });
                activeDrawPreviewGroup.add(previewWallMesh);
              } else {
                const previewMesh = buildCurvedRoadMesh(smoothed.points, {
                  fortificationLevel: 0,
                  isFunctional: false,
                  isBlueprint: true,
                  connectedToMarketHint: hasNearbyMarketHint(smoothed.points),
                });
                activeDrawPreviewGroup.add(previewMesh);
              }
            }
          }
        }
        return;
      }

      if (dragMode === 'grab-structure' && grabbedStructureId) {
        const grabbed = structures.find((s) => s.id === grabbedStructureId);
        if (grabbed) {
          const rect = renderer.domElement.getBoundingClientRect();
          clickNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          clickNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
          raycaster.setFromCamera(clickNdc, camera);
          if (raycaster.ray.intersectPlane(groundPlane, hitPoint)) {
            const worldHalf = getWorldHalf();
            const nx = Math.max(
              -worldHalf + 35,
              Math.min(worldHalf - 35, hitPoint.x + grabOffsetX)
            );
            const nz = Math.max(
              -worldHalf + 35,
              Math.min(worldHalf - 35, hitPoint.z + grabOffsetZ)
            );
            grabValidSpot = validateStructureSpot(nx, nz);
            grabbed.x = nx;
            grabbed.z = nz;
            grabbed.mesh.position.set(nx, 0, nz);
            grabbed.beaconMesh.position.set(nx, 0, nz);
            selectionRingMesh.position.set(nx, 0.28, nz);
            selectionRingMesh.visible = true;
            (selectionRingMesh.material as THREE.MeshBasicMaterial).color.setHex(
              grabValidSpot ? 0x34d399 : 0xf43f5e
            );
          }
        }
        return;
      }

      const activePlacingSlot = placingKingdomSlotRef.current;
      if (activePlacingSlot) {
        const rect = renderer.domElement.getBoundingClientRect();
        clickNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        clickNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(clickNdc, camera);
        if (raycaster.ray.intersectPlane(groundPlane, hitPoint)) {
          const targetKId = getKingdomIdForSlot(activePlacingSlot);
          const pk = kingdomsList.find((k) => k.id === targetKId);
          const rad = pk?.wallRadius ?? 42;
          const report = getKingdomClearanceReport(
            hitPoint.x,
            hitPoint.z,
            rad,
            targetKId
          );
          kingdomPlacementRing.position.set(hitPoint.x, 0.36, hitPoint.z);
          kingdomPlacementRing.scale.setScalar(rad / 44);
          kingdomPlacementRing.visible = true;
          kingdomPlacementMat.color.setHex(
            report.clear
              ? activePlacingSlot === 'J2'
                ? 0xf59e0b
                : 0x34d399
              : 0xf43f5e
          );
          setKingdomPlacementStatus({
            clear: report.clear,
            reason: report.reason,
            x: Math.round(hitPoint.x),
            z: Math.round(hitPoint.z),
          });
        }
      } else if (placingFloatingCityRef.current) {
        const rect = renderer.domElement.getBoundingClientRect();
        clickNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        clickNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(clickNdc, camera);
        if (raycaster.ray.intersectPlane(groundPlane, hitPoint)) {
          const fx = Math.max(-WORLD_HALF + 80, Math.min(WORLD_HALF - 80, hitPoint.x));
          const fz = Math.max(-WORLD_HALF + 80, Math.min(WORLD_HALF - 80, hitPoint.z));
          kingdomPlacementRing.position.set(fx, 0.38, fz);
          kingdomPlacementRing.scale.setScalar(20 / 44);
          kingdomPlacementRing.visible = true;
          kingdomPlacementMat.color.setHex(0x22d3ee);
          setFloatingCityPlacementCoords({
            x: Math.round(fx),
            z: Math.round(fz),
          });
        }
      } else if (kingdomPlacementRing.visible) {
        kingdomPlacementRing.visible = false;
      }

      if (document.pointerLockElement === renderer.domElement) {
        const lockSens = 0.0022 * (camera.fov / 70);
        fp.targetYaw -= e.movementX * lockSens;
        fp.targetPitch = Math.max(
          -1.555,
          Math.min(1.555, fp.targetPitch - e.movementY * lockSens)
        );
      } else if (dragMode === 'look') {
        const dx = e.clientX - lastMouseX;
        const dy = e.clientY - lastMouseY;
        lastMouseX = e.clientX;
        lastMouseY = e.clientY;
        const sens = 0.0042 * (camera.fov / 70);
        fp.targetYaw -= dx * sens;
        fp.targetPitch = Math.max(
          -1.555,
          Math.min(1.555, fp.targetPitch - dy * sens)
        );
      } else if (dragMode === 'pan') {
        const dx = e.clientX - lastMouseX;
        const dy = e.clientY - lastMouseY;
        lastMouseX = e.clientX;
        lastMouseY = e.clientY;
        panByScreenDelta(dx, dy);
      }
    };

    const awardStadiumVictory = (
      stadiumSpec: DimensionStadiumSpec,
      victorName: string,
      scaleFactor: number
    ) => {
      const qb = bonusesRef.current;
      const cb = councilBonusesRef.current;
      const al = alignmentSpecRef.current;
      const gMul = qb.gatherMul * cb.lootMul * al.resourceMul * scaleFactor;
      const kMul = qb.knowledgeMul * cb.lootMul * al.resourceMul * scaleFactor;
      const fMul = qb.fameMul * cb.lootMul * scaleFactor;

      const gained = {
        auQ: Math.max(1, Math.round(stadiumSpec.rewards.auQ * gMul)),
        alimento: Math.max(1, Math.round(stadiumSpec.rewards.alimento * gMul)),
        eo: Math.max(1, Math.round(stadiumSpec.rewards.eo * gMul)),
        cry: Math.max(1, Math.round(stadiumSpec.rewards.cry * gMul)),
        dia: Math.max(0, Math.round(stadiumSpec.rewards.dia * gMul)),
        ori: Math.max(0, Math.round(stadiumSpec.rewards.ori * gMul)),
        ng: Math.max(0, Math.round(stadiumSpec.rewards.ng * gMul)),
        madera: Math.max(1, Math.round(stadiumSpec.rewards.madera * gMul)),
        minerales: Math.max(1, Math.round(stadiumSpec.rewards.minerales * gMul)),
        conoc: Math.max(1, Math.round(stadiumSpec.rewards.conoc * kMul)),
        fama: Math.max(2, Math.round(stadiumSpec.rewards.fama * fMul)),
      };

      setSciResources((prev) => ({
        ...prev,
        auQ: prev.auQ + gained.auQ,
        alimento: prev.alimento + gained.alimento,
        eo: prev.eo + gained.eo,
        cry: prev.cry + gained.cry,
        dia: prev.dia + gained.dia,
        ori: prev.ori + gained.ori,
        ng: prev.ng + gained.ng,
        madera: prev.madera + gained.madera,
        minerales: prev.minerales + gained.minerales,
        conoc: prev.conoc + gained.conoc,
        fama: prev.fama + gained.fama,
      }));

      // Unlock 1 unclaimed Don del Vacío on full stadium victories (or 45% chance on autonomous skirmish wins)
      let wonDonName: string | null = null;
      const nextUnclaimed = dones50.find((d) => !d.collected);
      if (nextUnclaimed && (scaleFactor >= 0.9 || Math.random() < 0.45)) {
        nextUnclaimed.collected = true;
        nextUnclaimed.parts.root.visible = false;
        wonDonName = `#${nextUnclaimed.index} ${nextUnclaimed.label}`;
        setCollectedDonIds((prev) =>
          prev.includes(nextUnclaimed.id) ? prev : [...prev, nextUnclaimed.id]
        );
        earnDonesRef.current(1500, `Victoria en ${stadiumSpec.name}`);
        setDonLocations((prev) =>
          prev.map((dl) =>
            dl.id === nextUnclaimed.id ? { ...dl, collected: true } : dl
          )
        );
      }

      setStadiumStats((prev) => ({
        ...prev,
        [stadiumSpec.id]: {
          wins: (prev[stadiumSpec.id]?.wins ?? 0) + 1,
          lastWinner: victorName,
        },
      }));

      const rewardsSummary = `+${gained.auQ} Au-Q · +${gained.alimento} Alim · +${gained.cry} Cry · +${gained.eo} Eo · +${gained.dia} Dia · +${gained.ori} Ori · +${gained.ng} Ng · +${gained.conoc} Conoc · +${gained.fama} Fama`;

      if (scaleFactor >= 0.9) {
        setLastArenaVictoryBanner({
          stadiumName: stadiumSpec.name,
          rewardsSummary,
          donUnlockedName: wonDonName,
        });
      }

      creditWalletAuQRef.current(gained.auQ, `Victoria en ${stadiumSpec.name}`);
      pushResourceDeltaRef.current(
        'positivo',
        `Victoria en ${stadiumSpec.name}`,
        `+${gained.auQ} Au-Q · +${gained.cry} Cry · +${gained.conoc} Conoc`,
        wonDonName ? `Don desbloqueado: ${wonDonName}` : undefined
      );

      logRef.current(
        `🏆 Victoria en ${stadiumSpec.name} por ${victorName}: ${rewardsSummary}${wonDonName ? ` · Premio Don: ${wonDonName}` : ''}`,
        'ok'
      );
    };

    const handleSceneClickPick = (e: PointerEvent) => {
      if (e.button !== 0) return;
      const moveDist = Math.hypot(
        e.clientX - pointerDownX,
        e.clientY - pointerDownY
      );
      if (moveDist > 10) return;

      const rect = renderer.domElement.getBoundingClientRect();
      clickNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      clickNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(clickNdc, camera);

      const activePlacingSlot = placingKingdomSlotRef.current;
      if (activePlacingSlot) {
        if (raycaster.ray.intersectPlane(groundPlane, hitPoint)) {
          const targetKId = getKingdomIdForSlot(activePlacingSlot);
          const pk = kingdomsList.find((k) => k.id === targetKId);
          const rad = pk?.wallRadius ?? 42;
          const report = getKingdomClearanceReport(
            hitPoint.x,
            hitPoint.z,
            rad,
            targetKId
          );
          if (!report.clear) {
            logRef.current(
              `⚠ Zona ocupada: no puedes ubicar Capital ${activePlacingSlot} ahí porque interfiere con ${report.reason}. Busca una zona verde libre.`,
              'warn'
            );
            return;
          }
          createOrRelocatePlayerKingdomAt(
            hitPoint.x,
            hitPoint.z,
            true,
            activePlacingSlot
          );
          setPlacingKingdomSlot(null);
          setKingdomPlacementStatus(null);
          kingdomPlacementRing.visible = false;
        }
        return;
      }

      if (placingFloatingCityRef.current) {
        if (raycaster.ray.intersectPlane(groundPlane, hitPoint)) {
          const worldHalf = getWorldHalf();
          const fx = Math.max(-worldHalf + 80, Math.min(worldHalf - 80, hitPoint.x));
          const fz = Math.max(-worldHalf + 80, Math.min(worldHalf - 80, hitPoint.z));
          const placed = buyAndPlacePlayerFloatingCityRef.current(fx, fz);
          if (placed) {
            setPlacingFloatingCity(false);
            setFloatingCityPlacementCoords(null);
            kingdomPlacementRing.visible = false;
          }
        }
        return;
      }

      const hits = raycaster.intersectObjects(
        [
          ...worldEntitiesGroup.children,
          ...floatingCitiesGroup.children,
          ...virtualizedCrowd.getInteractiveTargets(),
        ],
        true
      );
      for (const hit of hits) {
        const tag = hit.object.userData.interactiveTarget as
          | { kind: string; id?: string; bankKind?: InstitutionalBankKind }
          | undefined;
        if (!tag) continue;

        if (tag.kind === 'ciudad-flotante' && tag.id) {
          setNodeContextMenu(null);
          handleInteractFloatingCityRef.current(tag.id);
          return;
        }
        if (tag.kind === 'capital-reino') {
          setNodeContextMenu(null);
          const clickedSlot: 'J1' | 'J2' = tag.id === 'capital-j2' ? 'J2' : 'J1';
          if (liveSessionRef.current?.multiplayer.active) {
            liveSessionRef.current.selectMultiplayerPlayer(clickedSlot, false);
          }
          navigateUnifiedMenu(
            'reino',
            'capital',
            clickedSlot === 'J2'
              ? 'Capital J2 (Ciudadela Bastión) inspeccionada'
              : 'Capital J1 (Cúpula Cristalina) inspeccionada'
          );
          logRef.current(
            clickedSlot === 'J2'
              ? '🔥 Capital de Jugador 2 (Ciudadela Bastión Ámbar): fortaleza solar donde las unidades de J2 entregan recursos.'
              : '🏛 Capital de Jugador 1 (Cúpula Cristalina Cyan): centro soberano donde los nodos de J1 entregan recursos.',
            'ok'
          );
          return;
        }
        if (
          (tag.kind === 'estadio-arena' || tag.kind === 'puerta-dimension') &&
          tag.id
        ) {
          setNodeContextMenu(null);
          setSelectedStadiumId(tag.id);
          setChallengeModal({
            stadiumId: tag.id,
            challengerId: stadiumChampionId || '',
            insideStadium: true,
          });
          return;
        }
        if (tag.kind === 'nucleo') {
          setNodeContextMenu(null);
          setHubInitialTab('nucleo');
          setHubOpen(true);
          return;
        }
        if (tag.kind === 'procesador-cuantico') {
          setNodeContextMenu(null);
          navigateUnifiedMenu('sistema', 'mapa-vista', 'Procesador Cuántico Q-CORE');
          logRef.current(
            '⚛ Procesador Cuántico Q-CORE inspeccionado: optimización adaptativa PBR y estabilización 60 FPS activa.',
            'ok'
          );
          return;
        }
        if (tag.id) {
          const pickedStructure = structures.find((s) => s.id === tag.id);
          if (pickedStructure && isPlayerMovableStructure(pickedStructure)) {
            setNodeContextMenu(null);
            selectStructureForEdit(pickedStructure);
            return;
          }
        }
        if (tag.kind === 'mercado') {
          setNodeContextMenu(null);
          setHubInitialTab('mercado');
          setHubOpen(true);
          return;
        }
        if (tag.kind === 'equipo-mejoras-armas') {
          setNodeContextMenu(null);
          setHubInitialTab('armeria');
          setHubOpen(true);
          return;
        }
        if (tag.kind === 'recoleccion-pura') {
          setNodeContextMenu(null);
          setHubInitialTab('recoleccion');
          setHubOpen(true);
          return;
        }
        if (tag.kind === 'banco-institucional' && tag.bankKind) {
          setNodeContextMenu(null);
          const bSpec = getInstitutionalBankSpec(tag.bankKind);
          const bankEnt = institutionalBanks.find((b) => b.id === tag.id);
          setFocusedBankKind(tag.bankKind);
          setFocusedBankCoords(
            bankEnt ? { x: Math.round(bankEnt.x), z: Math.round(bankEnt.z) } : null
          );
          if (bSpec.tier === 'embajada-banco') {
            markEmbassyVisitedRef.current(tag.bankKind);
            const embCount = institutionalBanks.filter(
              (b) => getInstitutionalBankSpec(b.kind).tier === 'embajada-banco'
            ).length;
            pushResourceDeltaRef.current(
              'positivo',
              `Embajada Consultada: ${bSpec.label}`,
              '+Mercado Global sincronizado',
              'Progreso para Magnate Bancario'
            );
            logRef.current(
              `🏛 Conexión a Red Económica vía ${bSpec.label}${bankEnt ? ` (${Math.round(bankEnt.x)}, ${Math.round(bankEnt.z)})` : ''}: ${embCount} Embajadas activas · Arcas Bancarias 3× · Consultando Mercado Global.`,
              'ok'
            );
            setHubInitialTab('mercado');
          } else {
            logRef.current(
              `🏛 Inspección en ${bSpec.label}: consulta estratégica disponible. Banco Paz acuña 1 Moneda de Oro por 100 Au-Q.`,
              'info'
            );
            setHubInitialTab('bancos');
          }
          setHubOpen(true);
          return;
        }
        if (tag.kind === 'fuente-reencarnacion' && tag.id) {
          setNodeContextMenu(null);
          setReincarnationModal({ tab: 'fuentes', fountainId: tag.id });
          return;
        }
        if (tag.kind === 'don50' && tag.id) {
          setNodeContextMenu(null);
          const d = dones50.find((x) => x.id === tag.id && !x.collected);
          if (d) {
            d.collected = true;
            d.parts.root.visible = false;
            setCollectedDonIds((prev) =>
              prev.includes(d.id) ? prev : [...prev, d.id]
            );
            earnDonesRef.current(1500, `Don #${d.index} recogido`);
            setDonLocations((prev) =>
              prev.map((dl) =>
                dl.id === d.id ? { ...dl, collected: true } : dl
              )
            );
            pushResourceDeltaRef.current(
              'positivo',
              'Don del Vacío Recogido',
              `+1 Don (#${d.index} ${d.label})`,
              undefined,
              { x: d.x, y: getElev(d.x, d.z) + 4, z: d.z }
            );
            logRef.current(
              `✨ Don del Vacío recolectado: #${d.index} ${d.label}. Canjeable por Habilidades Especiales en el Núcleo.`,
              'ok'
            );
            return;
          }
        }
        if (tag.kind === 'reliquia-legendaria' && tag.id) {
          setNodeContextMenu(null);
          const rel = legendaries.find((r) => r.id === tag.id && !r.claimed);
          if (rel) {
            claimLegendaryRelic(rel);
            return;
          }
        }
        if (tag.kind === 'node' && tag.id) {
          const clickedNode = nodes.find((n) => n.id === tag.id);
          if (clickedNode?.isPlayerOwned) {
            setNodeContextMenu(null);
            setSelectedNodeId(clickedNode.id);
            const nowMs = performance.now();
            const isDoubleTap =
              lastUnitTapRef.current?.id === clickedNode.id &&
              nowMs - lastUnitTapRef.current.at < 450;
            lastUnitTapRef.current = { id: clickedNode.id, at: nowMs };
            if (isDoubleTap) {
              const nearby = nodes
                .filter(
                  (n) =>
                    n.isPlayerOwned &&
                    !n.isFallen &&
                    n.respawnTimer <= 0 &&
                    Math.hypot(n.x - clickedNode.x, n.z - clickedNode.z) <= 95
                )
                .slice(0, RTS_RING_CAP)
                .map((n) => n.id);
              setSelectedUnitIds(nearby);
              flashRtsOrder(`🛡 Escuadra cercana (${nearby.length}) seleccionada`);
            } else {
              setSelectedUnitIds([clickedNode.id]);
              flashRtsOrder(`👑 ${clickedNode.name} seleccionado (toca terreno para mover)`);
            }
            return;
          }
          if (
            clickedNode &&
            !clickedNode.isPlayerOwned &&
            selectedUnitIdsRef.current.length > 0
          ) {
            setNodeContextMenu(null);
            issueRtsAttackTarget(clickedNode.id);
            return;
          }
          setSelectedNodeId(tag.id);
          setNodeContextMenu({
            nodeId: tag.id,
            screenX: e.clientX - rect.left,
            screenY: e.clientY - rect.top,
          });
          return;
        }
      }

      if (selectedUnitIdsRef.current.length > 0) {
        setNodeContextMenu(null);
        dispatchContextualRtsCommand(e.clientX, e.clientY);
        return;
      }
      setNodeContextMenu(null);
    };

    const onPointerUp = (e: PointerEvent) => {
      if (dragMode === 'box-select') {
        commitBoxSelection(pointerDownX, pointerDownY, e.clientX, e.clientY);
        setMarqueeRect(null);
        activePointers.delete(e.pointerId);
        if (activePointers.size < 2) lastPanCenter = null;
        if (activePointers.size === 0) dragMode = 'none';
        return;
      }

      if (dragMode === 'draw-wall') {
        for (const ch of [...activeDrawPreviewGroup.children]) {
          activeDrawPreviewGroup.remove(ch);
          disposeObjectTree(ch);
        }
        if (activeDrawStroke.length >= 2) {
          const rawStart = activeDrawStroke[0];
          const rawEnd = activeDrawStroke[activeDrawStroke.length - 1];
          const s0 = snapWallEndpoint(rawStart);
          const s1 = snapWallEndpoint(rawEnd);
          const snappedStroke = [...activeDrawStroke];
          snappedStroke[0] = s0.point;
          snappedStroke[snappedStroke.length - 1] = s1.point;
          const smoothed = smoothAndRepairRoadPath(snappedStroke);
          if (smoothed.lengthMeters >= 8 && smoothed.points.length >= 2) {
            const newId = `wl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
            const baseHp = Math.round(620 + smoothed.lengthMeters * 4.5);
            const wallEntity: DrawnWallEntity = {
              id: newId,
              ownerNodeId: 'player',
              ownerName: 'Mi Reino',
              points: smoothed.points,
              lengthMeters: smoothed.lengthMeters,
              minX: smoothed.minX,
              maxX: smoothed.maxX,
              minZ: smoothed.minZ,
              maxZ: smoothed.maxZ,
              fortificationLevel: 0,
              hp: baseHp,
              maxHp: baseHp,
              isFunctional: false,
              isBlueprint: true,
              snappedToEdge: s0.snapped || s1.snapped,
            };
            drawnWalls.push(wallEntity);
            rebuildDrawnWallMesh(wallEntity);
            const wallSnap = toDrawnWallSnapshot(wallEntity);
            syncDrawnWallsUiNow();
            setPendingWallBlueprint(wallSnap);
            const estCost = formatResourceCostText(
              computeDrawnWallCost(smoothed.lengthMeters)
            );
            logRef.current(
              `🧱 Plano de Muro Inteligente (${smoothed.lengthMeters} m) trazado${wallSnap.snappedToEdge ? ' con auto-acople magnético' : ''}. Coste: ${estCost}.`,
              'info'
            );
          } else {
            logRef.current(
              '🧱 Trazo muy corto: desliza el dedo al menos 8 m para planificar un Muro Inteligente.',
              'warn'
            );
          }
        }
        activeDrawStroke = [];
        activePointers.delete(e.pointerId);
        if (activePointers.size < 2) lastPanCenter = null;
        if (activePointers.size === 0) dragMode = 'none';
        return;
      }

      if (dragMode === 'draw-road') {
        for (const ch of [...activeDrawPreviewGroup.children]) {
          activeDrawPreviewGroup.remove(ch);
          disposeObjectTree(ch);
        }
        if (activeDrawStroke.length >= 2) {
          const smoothed = smoothAndRepairRoadPath(activeDrawStroke);
          if (smoothed.lengthMeters >= 10 && smoothed.points.length >= 2) {
            const newId = `dr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
            const entity: DrawnRoadEntity = {
              id: newId,
              ownerNodeId: 'player',
              ownerName: 'Mi Reino',
              points: smoothed.points,
              lengthMeters: smoothed.lengthMeters,
              minX: smoothed.minX,
              maxX: smoothed.maxX,
              minZ: smoothed.minZ,
              maxZ: smoothed.maxZ,
              fortificationLevel: 0,
              isFunctional: false,
              isBlueprint: true,
              tollsCollected: 0,
              passesCount: 0,
            };
            drawnRoads.push(entity);
            rebuildDrawnRoadMesh(entity);
            const snap = toDrawnRoadSnapshot(entity);
            syncDrawnRoadsUiNow();
            setPendingBlueprint(snap);
            const estCost = formatResourceCostText(
              computeDrawnRoadCost(smoothed.lengthMeters)
            );
            logRef.current(
              `✏️ Trazo de carretera (${smoothed.lengthMeters} m) suavizado y bordes reparados. Coste estimado: ${estCost}. ${snap.connectedToMarketHint ? 'Conecta con Mercado.' : 'Enlaza un Mercado para activarla.'}`,
              'info'
            );
          } else {
            logRef.current(
              '✏️ Trazo demasiado corto: desliza el dedo al menos 10 metros para planificar una carretera.',
              'warn'
            );
          }
        }
        activeDrawStroke = [];
        activePointers.delete(e.pointerId);
        if (activePointers.size < 2) lastPanCenter = null;
        if (activePointers.size === 0) dragMode = 'none';
        return;
      }

      if (dragMode === 'grab-structure' && grabbedStructureId) {
        const grabbed = structures.find((s) => s.id === grabbedStructureId);
        if (grabbed) {
          if (grabValidSpot) {
            const sp = strategicPoints.find((p) => p.id === `sp-${grabbed.id}`);
            if (sp) {
              sp.x = grabbed.x;
              sp.z = grabbed.z;
            }
            structureGrid.insertAll(structures);
            rebuildRoadConnections();
            selectStructureForEdit(grabbed);
            logRef.current(
              `🏗 Obra "${getStructureLabel(grabbed.kind)}" acomodada en (${Math.round(grabbed.x)}, ${Math.round(grabbed.z)}).`,
              'ok'
            );
          } else {
            grabbed.x = grabOrigX;
            grabbed.z = grabOrigZ;
            grabbed.mesh.position.set(grabOrigX, 0, grabOrigZ);
            grabbed.beaconMesh.position.set(grabOrigX, 0, grabOrigZ);
            selectStructureForEdit(grabbed);
            logRef.current(
              '⚠ Ubicación bloqueada: las obras de Mi Reino deben respetar el perímetro sólido de Estadios, Bancos y Núcleo.',
              'warn'
            );
          }
        }
        grabbedStructureId = null;
        activePointers.delete(e.pointerId);
        if (activePointers.size < 2) lastPanCenter = null;
        if (activePointers.size === 0) dragMode = 'none';
        return;
      }

      if (
        e.button === 2 &&
        rightClickPending &&
        Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY) <= 7
      ) {
        dispatchContextualRtsCommand(e.clientX, e.clientY);
      } else if (activePointers.size === 1) {
        handleSceneClickPick(e);
      }
      rightClickPending = false;
      setMarqueeRect(null);
      activePointers.delete(e.pointerId);
      if (activePointers.size < 2) lastPanCenter = null;
      if (activePointers.size === 0) dragMode = 'none';
    };

    const onDoubleClick = (e: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      clickNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      clickNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(clickNdc, camera);
      if (raycaster.ray.intersectPlane(groundPlane, hitPoint)) {
        const worldHalf = getWorldHalf();
        const tx = Math.max(-worldHalf, Math.min(worldHalf, hitPoint.x));
        const tz = Math.max(-worldHalf, Math.min(worldHalf, hitPoint.z));
        setFollowingNodeId(null);
        const floorAtTarget = getSolidSurfaceCeiling(tx, tz, worldHalf, 4.0);
        fp.flyTarget = {
          x: tx - Math.sin(fp.yaw) * 18,
          y: Math.max(floorAtTarget + 12, Math.min(fp.posY, floorAtTarget + 46)),
          z: tz - Math.cos(fp.yaw) * 18,
        };
        fp.targetPosY = fp.flyTarget.y;
        minimapPingRef.current = {
          x: tx,
          z: tz,
          expiresAt: performance.now() + 1400,
        };
      }
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const normStrength = Math.max(0.45, Math.min(2.0, Math.abs(e.deltaY) / 100));
      applyEyeZoom(e.deltaY < 0, normStrength, e.clientX, e.clientY);
    };
    const onPointerLockChange = () => {
      setIsPointerLocked(document.pointerLockElement === renderer.domElement);
    };

    renderer.domElement.addEventListener('contextmenu', onContextMenu);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('dblclick', onDoubleClick);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    renderer.domElement.addEventListener('wheel', onWheel, { passive: false });
    document.addEventListener('pointerlockchange', onPointerLockChange);

    const recordLearning = (node: GlobalCharacterNode, lesson: string) => {
      if (node.learningLog[0] === lesson) return;
      node.learningLog = [lesson, ...node.learningLog].slice(0, 8);
      node.unlockedCount = node.unlockedKnow.length + node.learningLog.length;
    };

    const syncNodeViewFlags = (node: GlobalCharacterNode) => {
      node.isCombat = node.action === 'atacando';
      node.isInteracting = node.action === 'conversando';
      node.hasKingdom = Boolean(node.kingdomId);
      node.unlockedCount = node.unlockedKnow.length + node.learningLog.length;
    };

    const updateNodeSprite = (node: GlobalCharacterNode) => {
      syncNodeViewFlags(node);
      const kTag =
        node.kingdomRank === 'rey'
          ? '👑'
          : node.kingdomId
            ? '🏰'
            : '';
      const hpRatio = node.hp / Math.max(1, node.maxHp);
      const spriteKey = `${kTag}|${node.name}|${node.thought}|${node.innerThought}|${node.isCombat}|${node.isInteracting}|${Math.round(hpRatio * 20)}|${node.unlockedCount}|${node.weaponLevel}`;
      node.lastSpriteKey = spriteKey;
      node.spriteKey = spriteKey;
    };

    const spawnNodeInternal = (
      gender: CharacterGender,
      profession: NodeProfessionKey,
      x: number,
      z: number,
      idxSeed: number
    ): GlobalCharacterNode => {
      const seed = Math.random() * 100 + idxSeed * 1.37;
      const bankId = assignBankId(seed, profession);
      const cardNumber = assignCardNumber(seed * 0.73 + 0.19, profession);
      const bankSpec = getBankSpec(bankId);
      const personality = createNodePersonality(gender, undefined, seed);
      const { practicalSkills } = pickCharacterKnowledgeAndTastes(
        personality.key,
        seed
      );
      const profSpec = getProfessionSpec(profession);
      const name = pickDefaultCharacterName(gender, idxSeed);
      const rotY = Math.random() * Math.PI * 2;
      const nodeId = `gn-${Date.now()}-${Math.random().toString(36).slice(2, 6)}-${idxSeed}`;

      const maxHp =
        profession === 'guerrero'
          ? 165
          : profession === 'constructor'
            ? 140
            : 120;
      const baseAtk =
        profession === 'guerrero'
          ? 18
          : profession === 'herrero'
            ? 14
            : 11;
      const initWeapon = profession === 'guerrero' ? 1 : 0;

      const sciKeys: ScientificResourceKey[] = [
        'auQ',
        'alimento',
        'eo',
        'cry',
        'dia',
        'ori',
        'ng',
        'madera',
        'minerales',
      ];
      const preferredResource =
        profession === 'erudito'
          ? 'dia'
          : profession === 'herrero'
            ? 'ori'
            : profession === 'comerciante'
              ? 'cry'
              : profession === 'lenador'
                ? 'madera'
                : profession === 'minero'
                  ? 'minerales'
                  : sciKeys[idxSeed % sciKeys.length];

      const npcMarketProfile = pickNpcTastesAndGoods(
        personality.key,
        profession,
        preferredResource,
        seed
      );

      const professionLabel = `${profSpec.shortLabel} · ${shortBankName(bankId)}`;
      const initThought = `${profSpec.shortLabel} listo`;
      const initInner = `Busco aliados afines o vetas de ${preferredResource.toUpperCase()}.`;
      const initSpriteKey = `|${name}|${initThought}|${initInner}|false|false|20|1|${initWeapon}`;

      const node: GlobalCharacterNode = {
        id: nodeId,
        name,
        gender,
        profession,
        bankId,
        cardNumber,
        personality,
        reasoningStyle: REASONING_STYLES[idxSeed % REASONING_STYLES.length],
        preferredResource,
        practicalSkills: [profSpec.shortLabel, ...practicalSkills.slice(0, 2)],
        tastes: npcMarketProfile.tastes,
        unlockedKnow: [],
        learningLog: [
          `Iniciado como ${profSpec.shortLabel} (${bankSpec.name})`,
        ],
        kingdomId: null,
        kingdomRank: 'sin-reino',
        delegatedOrder: null,
        x,
        z,
        rotY,
        targetX: x + (Math.random() - 0.5) * 95,
        targetZ: z + (Math.random() - 0.5) * 95,
        action: 'explorando',
        actionTimer: 1 + Math.random() * 2,
        thought: initThought,
        innerThought: initInner,
        walkPhase: Math.random() * Math.PI * 2,
        hp: maxHp,
        maxHp,
        attackPower: baseAtk,
        attackCooldown: 0,
        attackSwingTimer: 0,
        combatTargetId: null,
        respawnTimer: 0,
        isFallen: false,
        deathX: 0,
        deathZ: 0,
        lastKillerId: null,
        lastKillerName: '',
        lastKillerKingdomName: '',
        revengeTargetId: null,
        reincarnationCount: 0,
        phoenixUsed: false,
        food: INITIAL_NODE_FOOD,
        wood: INITIAL_NODE_WOOD,
        minerals: 10 + Math.floor(Math.random() * 18),
        weaponLevel: initWeapon,
        donesCollected: 0,
        resourcesGathered: 0,
        structuresBuilt: 0,
        combatWins: 0,
        damageDealt: 0,
        dialoguesHeld: 0,
        techUnlocked: 0,
        totalScore: 0,
        diplomacyMap: {},
        interactingWithId: null,
        talkCooldown: Math.random() * 2,
        tollCooldown: 0,
        tollGoldEarned: 0,
        favoriteItemId: npcMarketProfile.favoriteItemId,
        inventoryItems: npcMarketProfile.inventoryItems,
        tradesCompleted: 0,
        tradeProfitAuQ: 0,
        auQBalance:
          (profession === 'comerciante'
            ? 300
            : profession === 'guerrero'
              ? 220
              : profession === 'herrero'
                ? 200
                : 140) +
          cardNumber * 4,
        carryingCargo: {},
        cargoTotal: 0,
        returningToCapital: false,
        isPlayerOwned: false,
        guardAssignment: profession === 'guerrero' ? 'patrulla-ruta' : 'libre',
        lastSpriteKey: initSpriteKey,
        spriteKey: initSpriteKey,
        accentHex: bankSpec.accentHex,
        accentCss: bankSpec.accentCss,
        personalityLabel: personality.label,
        professionLabel,
        isCombat: false,
        isInteracting: false,
        hasKingdom: false,
        unlockedCount: 1,
      };
      nodes.push(node);
      return node;
    };

    const spawnStructureAt = (
      kind: MainStructureKind | 'embajada' | 'carretera',
      sx: number,
      sz: number,
      ownerNodeId: string,
      ownerName: string,
      bankId: BankId
    ): GlobalStructure | null => {
      if (isInstitutionalBankKind(kind)) return null;
      const bank = getBankSpec(bankId);
      const stId = `gs-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const mesh =
        kind === 'embajada' ? buildEmbassyMesh() : buildPlaceableObject(kind);
      const stY = getElev(sx, sz);
      mesh.position.set(sx, stY, sz);
      tagInteractiveRecursive(mesh, { kind, id: stId });
      worldEntitiesGroup.add(mesh);

      const beaconMesh = createSectorBeaconMesh(bank.accentHex, 95);
      beaconMesh.position.set(sx, stY, sz);
      worldEntitiesGroup.add(beaconMesh);

      const createdStruct: GlobalStructure = {
        id: stId,
        kind,
        ownerNodeId,
        ownerName,
        bankId,
        x: sx,
        z: sz,
        mesh,
        beaconMesh,
        tollsCollected: 0,
        passesCount: 0,
        connectedTargets: [],
        fortificationLevel: 0,
        isFunctional: false,
      };
      structures.push(createdStruct);
      structureGrid.insert(createdStruct);
      minimapStaticDirty = true;

      strategicPoints.push({
        id: `sp-${stId}`,
        label: getStructureLabel(kind),
        kind: 'estructura',
        x: sx,
        z: sz,
        claimedByKingdomId: null,
      });
      if (kind === 'carretera' || kind === 'mercado') {
        rebuildRoadConnections();
        if (kind === 'carretera') {
          const firstLink = roadLinks.find((l) => l.roadId === stId);
          if (firstLink) {
            mesh.rotation.y = Math.atan2(firstLink.toX - sx, firstLink.toZ - sz);
          }
          constructionParticles.emitRoadConstruction(
            [
              { x: sx - 5, z: sz },
              { x: sx, z: sz },
              { x: sx + 5, z: sz },
            ],
            0xfbbf24,
            1.8
          );
        }
      }
      return createdStruct;
    };

    const rebuildKingdomCordonMesh = (k: KingdomInternal) => {
      if (k.cordonGroup) {
        worldEntitiesGroup.remove(k.cordonGroup);
        disposeObjectTree(k.cordonGroup);
      }
      const expansionTier = Math.floor(Math.max(0, k.memberIds.length) / 100);
      k.wallExpansionTier = expansionTier;
      if (isHumanPlayerKingdomId(k.id)) {
        const res = buildKingdomWallCordon(
          k.memberIds.length,
          k.accentHex,
          k.accentCss,
          k.name,
          { fortificationLevel: k.wallFortificationLevel }
        );
        res.group.position.set(k.centerX, getElev(k.centerX, k.centerZ), k.centerZ);
        worldEntitiesGroup.add(res.group);
        k.cordonGroup = res.group;
        k.wallRadius = res.wallRadius;
        k.wallSegments = res.segmentCount;
      } else {
        k.wallRadius = 38 + expansionTier * 16;
        k.wallSegments = 84 + expansionTier * 36;
      }
      syncInstancedKingdoms();
    };

    const foundKingdomFromCoalition = (
      founder: GlobalCharacterNode,
      coalitionMembers: GlobalCharacterNode[],
      options?: { batchMode?: boolean; overrideSpot?: { x: number; z: number } }
    ): KingdomInternal => {
      const kIdx = kingdomsList.length;
      const palette = KINGDOM_PALETTE[kIdx % KINGDOM_PALETTE.length];
      const name = generateUniqueKingdomName(kIdx);
      const kId = `reino-${kIdx}-${Math.random().toString(36).slice(2, 6)}`;
      const isBatch = Boolean(options?.batchMode);

      const sorted = [...coalitionMembers].sort(
        (a, b) =>
          b.cardNumber - a.cardNumber || (a.id === founder.id ? -1 : 1)
      );
      const king = sorted[0];

      let cx = options?.overrideSpot?.x ??
        sorted.reduce((s, m) => s + m.x, 0) / Math.max(1, sorted.length);
      let cz = options?.overrideSpot?.z ??
        sorted.reduce((s, m) => s + m.z, 0) / Math.max(1, sorted.length);
      if (!options?.overrideSpot) {
        if (Math.hypot(cx, cz) < 120) {
          const ang = kIdx * 2.1 + 0.6;
          cx = Math.cos(ang) * 260;
          cz = Math.sin(ang) * 260;
        }
        const safeSpot = findNearestClearKingdomSpot(cx, cz, 45, null);
        cx = safeSpot.x;
        cz = safeSpot.z;
      }

      const prefCounts = new Map<ScientificResourceKey, number>();
      for (const m of sorted) {
        prefCounts.set(
          m.preferredResource,
          (prefCounts.get(m.preferredResource) ?? 0) + 1
        );
      }
      const preferredResources = [...prefCounts.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map((e) => e[0]);

      const availablePoints: StrategicClaimPoint[] = [];
      if (!isBatch) {
        const localDeps = depositGrid.queryRadius(cx, cz, 900, qDeposits);
        for (let i = 0; i < localDeps.length && availablePoints.length < 3; i += 1) {
          const dep = localDeps[i];
          availablePoints.push({
            id: `sp-dep-${dep.id}`,
            label: dep.label,
            resourceKey: dep.resourceKey,
            kind: 'deposito',
            x: dep.x,
            z: dep.z,
            claimedByKingdomId: kId,
          });
        }
      }

      const wallExpansionTier = Math.floor(sorted.length / 100);
      const wallRadius = 38 + wallExpansionTier * 16;
      const wallSegments = 84 + wallExpansionTier * 36;

      const kingdom: KingdomInternal = {
        id: kId,
        name,
        founderId: founder.id,
        kingId: king.id,
        kingName: king.name,
        bankId: king.bankId,
        accentCss: palette.css,
        accentHex: palette.hex,
        centerX: cx,
        centerZ: cz,
        wallRadius,
        wallSegments,
        wallExpansionTier,
        wallFortificationLevel: 0,
        memberIds: sorted.map((m) => m.id),
        preferredResources,
        claimedPoints: availablePoints,
        isAiControlled: true,
        delegationTimer: 3 + (kIdx % 9),
      };
      kingdomsList.push(kingdom);
      kingdomMembersMap.set(kId, sorted);

      sorted.forEach((member, idx) => {
        member.kingdomId = kId;
        member.kingdomRank =
          idx === 0
            ? 'rey'
            : idx <= 2
              ? 'mando'
              : idx <= 5
                ? 'especialista'
                : 'peon';
        for (const peer of sorted) {
          if (peer.id !== member.id) {
            member.diplomacyMap[peer.id] = 'aliado';
          }
        }
        member.thought =
          idx === 0
            ? `👑 Fundé ${name}!`
            : `🏰 Unido a ${name} (${rankLabel(member.kingdomRank)})`;
        member.innerThought =
          idx === 0
            ? `Con ${wallSegments} muros (${sorted.length}²), delegaré misiones estratégicas.`
            : `Obedeceré las directivas de ${king.name} en ${name}.`;
        recordLearning(
          member,
          `Fundación de ${name} (${sorted.length} nodos · ${wallSegments} muros N²)`
        );
        updateNodeSprite(member);
      });

      if (!isBatch) {
        syncInstancedKingdoms();
        logRef.current(
          `👑 ¡Nuevo Reino fundado! ${name} (${sorted.length} nodos aliados) · Rey ${king.name} · Cordón de ${wallSegments} muros (${sorted.length}²).`,
          'ok'
        );
        rebuildRoadConnections();
      }
      return kingdom;
    };

    let foundingCursor = 0;
    const checkKingdomFounding = () => {
      if (nodes.length === 0) return;
      const nodeById = new Map(nodes.map((n) => [n.id, n]));
      const scanLimit = Math.min(120, nodes.length);
      for (let step = 0; step < scanLimit; step += 1) {
        const candidate = nodes[(foundingCursor + step) % nodes.length];
        if (
          candidate.isPlayerOwned ||
          candidate.kingdomId ||
          candidate.isFallen ||
          candidate.respawnTimer > 0
        ) {
          continue;
        }
        const entries = Object.entries(candidate.diplomacyMap);
        if (entries.length < 8) continue;
        const unaffiliatedAllies: GlobalCharacterNode[] = [];
        for (const [otherId, verdict] of entries) {
          if (verdict !== 'aliado') continue;
          const other = nodeById.get(otherId);
          if (
            other &&
            !other.isPlayerOwned &&
            !other.kingdomId &&
            !other.isFallen &&
            other.respawnTimer <= 0
          ) {
            unaffiliatedAllies.push(other);
            if (unaffiliatedAllies.length >= 8) break;
          }
        }
        if (unaffiliatedAllies.length >= 8) {
          const coalition = [candidate, ...unaffiliatedAllies.slice(0, 8)];
          foundKingdomFromCoalition(candidate, coalition);
          break;
        }
      }
      foundingCursor = (foundingCursor + scanLimit) % Math.max(1, nodes.length);
    };

    const spawnClashVisual = (x: number, z: number, colorHex: number) => {
      const ringGeo = new THREE.RingGeometry(0.6, 1.8, 16);
      ringGeo.rotateX(-Math.PI / 2);
      const ringMat = new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.9,
        side: THREE.DoubleSide,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.set(x, getElev(x, z) + 1.35, z);
      worldEntitiesGroup.add(ring);
      clashFxs.push({ mesh: ring, ttl: 0.45, maxTtl: 0.45 });
    };

    const setAllStadiumInteriors = (openStadiumId: string | null) => {
      for (const sa of stadiumArenas) {
        sa.parts.setInteriorOpen(sa.spec.id === openStadiumId);
      }
    };

    const ensurePlayerKingdomCapital = (pk: KingdomInternal) => {
      const slot: 'J1' | 'J2' = pk.id === PLAYER2_KINGDOM_ID ? 'J2' : 'J1';
      const capY = getElev(pk.centerX, pk.centerZ);
      if (!pk.capitalParts) {
        const capParts = buildKingdomCapitalDomeMesh(
          pk.accentHex,
          pk.accentCss,
          pk.name,
          isSoftwareGl,
          slot === 'J2' ? 'j2' : 'j1'
        );
        capParts.root.position.set(pk.centerX, capY, pk.centerZ);
        tagInteractiveRecursive(capParts.root, {
          kind: 'capital-reino',
          id: slot === 'J2' ? 'capital-j2' : 'capital-j1',
        });
        worldEntitiesGroup.add(capParts.root);
        pk.capitalParts = capParts;
      } else {
        pk.capitalParts.root.position.set(pk.centerX, capY, pk.centerZ);
      }
    };

    const getNodesForSlot = (
      playerSlot: 'J1' | 'J2',
      aliveOnly = false
    ): GlobalCharacterNode[] =>
      nodes.filter((n) => {
        if (aliveOnly && (n.isFallen || n.respawnTimer > 0)) return false;
        return playerSlot === 'J2'
          ? n.kingdomId === PLAYER2_KINGDOM_ID || n.id.startsWith('j2-')
          : Boolean(n.isPlayerOwned);
      });

    const createOrRelocatePlayerKingdomAt = (
      tx: number,
      tz: number,
      exactSpot = false,
      playerSlot: 'J1' | 'J2' = 'J1'
    ) => {
      const targetId = getKingdomIdForSlot(playerSlot);
      const isJ2 = playerSlot === 'J2';
      const accentHex = isJ2 ? 0xf59e0b : 0x22d3ee;
      const accentCss = isJ2 ? '#f59e0b' : '#22d3ee';
      const mpJ2Name = liveSessionRef.current?.multiplayer.playerNames.J2;
      const defaultKName = isJ2
        ? mpJ2Name && mpJ2Name !== 'Jugador 2'
          ? `Bastión ${mpJ2Name}`
          : 'Bastión Jugador 2'
        : 'Mi Reino Soberano';

      let pk = kingdomsList.find((k) => k.id === targetId);
      const rad = pk?.wallRadius ?? 42;
      const report = getKingdomClearanceReport(tx, tz, rad, targetId);
      const spot =
        exactSpot && report.clear
          ? { x: tx, z: tz }
          : findNearestClearKingdomSpot(tx, tz, rad, targetId);

      if (!pk) {
        let slotNodes = getNodesForSlot(playerSlot, false);
        if (isJ2 && slotNodes.length === 0) {
          for (let i = 0; i < 2; i += 1) {
            const spawned = spawnNodeInternal(
              i % 2 === 0 ? 'masculino' : 'femenino',
              i === 0 ? 'guerrero' : 'recolector-dones',
              spot.x + (i === 0 ? -10 : 10),
              spot.z + 12,
              150 + i
            );
            spawned.id = `j2-unit-${Date.now()}-${i}`;
            spawned.name = i === 0 ? 'Adalid J2' : 'Vigía J2';
            spawned.bankId = 'banco-paz';
            spawned.kingdomId = PLAYER2_KINGDOM_ID;
            spawned.accentCss = accentCss;
            spawned.accentHex = accentHex;
            spawned.thought = '🔥 Custodio del Bastión J2';
            updateNodeSprite(spawned);
            slotNodes.push(spawned);
          }
        }
        const king = slotNodes[0];
        const claimed = strategicPoints
          .filter((sp) => !sp.claimedByKingdomId)
          .sort(
            (a, b) =>
              Math.hypot(a.x - spot.x, a.z - spot.z) -
              Math.hypot(b.x - spot.x, b.z - spot.z)
          )
          .slice(0, 3);
        for (const sp of claimed) {
          sp.claimedByKingdomId = targetId;
        }
        const initTier = Math.floor(slotNodes.length / 100);
        const cordonRes = buildKingdomWallCordon(
          slotNodes.length,
          accentHex,
          accentCss,
          defaultKName,
          { fortificationLevel: 0 }
        );
        cordonRes.group.position.set(spot.x, getElev(spot.x, spot.z), spot.z);
        worldEntitiesGroup.add(cordonRes.group);
        pk = {
          id: targetId,
          name: defaultKName,
          founderId: king?.id ?? (isJ2 ? 'player-j2' : 'player'),
          kingId: king?.id ?? (isJ2 ? 'player-j2' : 'player'),
          kingName: king?.name ?? (isJ2 ? 'Comandante J2' : 'Soberano'),
          bankId: king?.bankId ?? (isJ2 ? 'banco-paz' : 'banco-munddi'),
          accentCss,
          accentHex,
          centerX: spot.x,
          centerZ: spot.z,
          wallRadius: cordonRes.wallRadius,
          wallSegments: cordonRes.segmentCount,
          wallExpansionTier: initTier,
          wallFortificationLevel: 0,
          memberIds: slotNodes.map((n) => n.id),
          preferredResources: king ? [king.preferredResource] : ['auQ'],
          claimedPoints: claimed,
          cordonGroup: cordonRes.group,
          isAiControlled: false,
          delegationTimer: 3,
        };
        kingdomsList.push(pk);
        kingdomMembersMap.set(targetId, [...slotNodes]);
        syncInstancedKingdoms();
        ensurePlayerKingdomCapital(pk);
        if (!vehiclesList.some((v) => v.kingdomId === targetId)) {
          const starterSpec = getVehicleFactionSpec(
            isJ2 ? 'expreso-paz' : 'caravana-munddi'
          );
          vehiclesList.push({
            id: `veh-${isJ2 ? 'j2' : 'p'}-init-${Date.now()}`,
            factionId: starterSpec.id,
            ownerKind: 'player',
            kingdomId: targetId,
            x: spot.x + 12,
            z: spot.z + 12,
            rotY: 0,
            targetX: spot.x + 95,
            targetZ: spot.z + 45,
            carryingCargo: {},
            cargoTotal: 0,
            returningToCapital: false,
            onFunctionalRoad: false,
            roadSpeedBonus: 0,
            tollCooldown: 0,
            deliveriesCount: 0,
            statusLabel: isJ2
              ? 'Patrulla logística J2'
              : 'Patrulla logística inicial',
          });
        }
        slotNodes.forEach((pn, idx) => {
          pn.kingdomId = targetId;
          pn.kingdomRank = idx === 0 ? 'rey' : idx <= 2 ? 'mando' : 'especialista';
          const ang = (idx / Math.max(1, slotNodes.length)) * Math.PI * 2;
          pn.x = spot.x + Math.cos(ang) * 14;
          pn.z = spot.z + Math.sin(ang) * 14;
          pn.targetX = pn.x;
          pn.targetZ = pn.z;
          syncBoundRigImmediate(pn);
          updateNodeSprite(pn);
        });
        setSelectedKingdomId(targetId);
        logRef.current(
          isJ2
            ? `🔥 ¡${defaultKName} (Capital J2 · Ciudadela Bastión Ámbar) fundado en (${Math.round(spot.x)}, ${Math.round(spot.z)})!`
            : `🏛 ¡Mi Reino Soberano (Capital J1 · Cúpula Cristalina Cyan) fundado en (${Math.round(spot.x)}, ${Math.round(spot.z)})!`,
          'ok'
        );
      } else {
        pk.centerX = spot.x;
        pk.centerZ = spot.z;
        pk.cordonGroup?.position.set(spot.x, getElev(spot.x, spot.z), spot.z);
        syncInstancedKingdoms();
        ensurePlayerKingdomCapital(pk);

        const slotStructs = structures.filter((st) =>
          isStructureOwnedBySlot(st, playerSlot)
        );
        slotStructs.forEach((st, idx) => {
          const ring = Math.floor(idx / 6);
          const posInRing = idx % 6;
          const totalInRing = Math.min(6, slotStructs.length - ring * 6);
          const ang = (posInRing / Math.max(1, totalInRing)) * Math.PI * 2;
          const rOrbit = 20 + ring * 14;
          let sx = spot.x + Math.cos(ang) * rOrbit;
          let sz = spot.z + Math.sin(ang) * rOrbit;
          if (!validateStructureSpot(sx, sz)) {
            sx = spot.x + Math.cos(ang + 0.7) * 16;
            sz = spot.z + Math.sin(ang + 0.7) * 16;
          }
          st.x = sx;
          st.z = sz;
          const stGroundY = getElev(sx, sz);
          st.mesh.position.set(sx, stGroundY, sz);
          st.beaconMesh.position.set(sx, stGroundY, sz);
          const sp = strategicPoints.find((p) => p.id === `sp-${st.id}`);
          if (sp) {
            sp.x = sx;
            sp.z = sz;
          }
        });
        structureGrid.insertAll(structures);

        const slotNodes = getNodesForSlot(playerSlot, true);
        slotNodes.forEach((pn, idx) => {
          const ang = (idx / Math.max(1, slotNodes.length)) * Math.PI * 2;
          pn.x = spot.x + Math.cos(ang) * (12 + (idx % 3) * 4);
          pn.z = spot.z + Math.sin(ang) * (12 + (idx % 3) * 4);
          syncBoundRigImmediate(pn);
          if (pn.returningToCapital) {
            pn.targetX = spot.x;
            pn.targetZ = spot.z;
          }
        });
        setSelectedKingdomId(targetId);
        logRef.current(
          isJ2
            ? `🔥 Capital J2 (${pk.name} · Ciudadela Bastión) reubicada en (${Math.round(spot.x)}, ${Math.round(spot.z)}).`
            : `🏛 Capital J1 (${pk.name} · Cúpula Cristalina) reubicada en (${Math.round(spot.x)}, ${Math.round(spot.z)}).`,
          'ok'
        );
      }

      minimapStaticDirty = true;
      spawnClashVisual(spot.x, spot.z, accentHex);
      rebuildRoadConnections();
      minimapPingRef.current = {
        x: spot.x,
        z: spot.z,
        expiresAt: performance.now() + 3000,
      };
      fp.flyTarget = {
        x: spot.x,
        y: 42,
        z: spot.z + 52,
      };
      fp.targetPosY = 42;
      fp.targetPitch = -0.68;

      setKingdoms(
        kingdomsList.map((k) => ({
          id: k.id,
          name: k.name,
          kingId: k.kingId,
          kingName: k.kingName,
          bankId: k.bankId,
          accentCss: k.accentCss,
          centerX: Math.round(k.centerX),
          centerZ: Math.round(k.centerZ),
          wallRadius: Math.round(k.wallRadius),
          wallSegments: k.wallSegments,
          wallExpansionTier: k.wallExpansionTier,
          wallFortificationLevel: k.wallFortificationLevel,
          memberIds: [...k.memberIds],
          preferredResources: [...k.preferredResources],
          claimedPoints: k.claimedPoints.map((sp) => ({
            id: sp.id,
            label: sp.label,
            x: Math.round(sp.x),
            z: Math.round(sp.z),
          })),
          isAiControlled: Boolean(k.isAiControlled ?? !isHumanPlayerKingdomId(k.id)),
          hasCapital: Boolean(k.capitalParts),
          attackPct: Math.min(99, 25 + k.memberIds.length * 4),
          gatheringPct: Math.min(99, 28 + k.claimedPoints.length * 8),
          playStyle: k.wallFortificationLevel >= 2 ? 'Fortificador Defensivo' : 'Equilibrado',
          kingdomScore: k.memberIds.length * 55 + k.wallFortificationLevel * 180,
        }))
      );
      pushResourceDeltaRef.current(
        'positivo',
        isJ2 ? 'Capital J2 (Bastión Solar) Lista' : 'Capital J1 (Cúpula Cristalina) Lista',
        `(${Math.round(spot.x)}, ${Math.round(spot.z)})`,
        isJ2
          ? 'Ciudadela Bastión Ámbar lista para Jugador 2'
          : 'Cúpula Cristalina Cyan lista para Jugador 1',
        { x: spot.x, y: getElev(spot.x, spot.z) + 6, z: spot.z }
      );
    };

    const assignNodeToPlayerKingdom = (
      node: GlobalCharacterNode,
      playerSlot: 'J1' | 'J2' = 'J1'
    ) => {
      const targetId = getKingdomIdForSlot(playerSlot);
      const isJ2 = playerSlot === 'J2';
      const accentHex = isJ2 ? 0xf59e0b : 0x22d3ee;
      const accentCss = isJ2 ? '#f59e0b' : '#22d3ee';
      const mpJ2Name = liveSessionRef.current?.multiplayer.playerNames.J2;
      const defaultKName = isJ2
        ? mpJ2Name && mpJ2Name !== 'Jugador 2'
          ? `Bastión ${mpJ2Name}`
          : 'Bastión Jugador 2'
        : 'Mi Reino Soberano';

      if (isJ2) {
        node.isPlayerOwned = false;
        node.bankId = 'banco-paz';
        node.accentCss = accentCss;
        node.accentHex = accentHex;
        if (!node.id.startsWith('j2-')) {
          node.id = `j2-unit-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
        }
      } else {
        node.isPlayerOwned = true;
      }
      if (node.profession === 'guerrero' && node.guardAssignment === 'libre') {
        node.guardAssignment = 'patrulla-ruta';
      }
      let pk = kingdomsList.find((k) => k.id === targetId);
      if (!pk) {
        const desiredX = Math.hypot(node.x, node.z) < 120 ? (isJ2 ? -185 : 115) : node.x;
        const desiredZ = Math.hypot(node.x, node.z) < 120 ? (isJ2 ? -155 : 115) : node.z;
        const spot = findNearestClearKingdomSpot(desiredX, desiredZ, 42, targetId);
        const claimed = strategicPoints
          .filter((sp) => !sp.claimedByKingdomId)
          .sort(
            (a, b) =>
              Math.hypot(a.x - spot.x, a.z - spot.z) -
              Math.hypot(b.x - spot.x, b.z - spot.z)
          )
          .slice(0, 3);
        for (const sp of claimed) {
          sp.claimedByKingdomId = targetId;
        }
        const cordonRes = buildKingdomWallCordon(1, accentHex, accentCss, defaultKName, {
          fortificationLevel: 0,
        });
        cordonRes.group.position.set(spot.x, getElev(spot.x, spot.z), spot.z);
        worldEntitiesGroup.add(cordonRes.group);
        pk = {
          id: targetId,
          name: defaultKName,
          founderId: node.id,
          kingId: node.id,
          kingName: node.name,
          bankId: node.bankId,
          accentCss,
          accentHex,
          centerX: spot.x,
          centerZ: spot.z,
          wallRadius: cordonRes.wallRadius,
          wallSegments: cordonRes.segmentCount,
          wallExpansionTier: 0,
          wallFortificationLevel: 0,
          memberIds: [node.id],
          preferredResources: [node.preferredResource],
          claimedPoints: claimed,
          cordonGroup: cordonRes.group,
          isAiControlled: false,
          delegationTimer: 3,
        };
        kingdomsList.push(pk);
        kingdomMembersMap.set(targetId, [node]);
        syncInstancedKingdoms();
        ensurePlayerKingdomCapital(pk);
        if (!vehiclesList.some((v) => v.kingdomId === targetId)) {
          const starterSpec = getVehicleFactionSpec(
            isJ2 ? 'expreso-paz' : 'caravana-munddi'
          );
          vehiclesList.push({
            id: `veh-${isJ2 ? 'j2' : 'p'}-init-${Date.now()}`,
            factionId: starterSpec.id,
            ownerKind: 'player',
            kingdomId: targetId,
            x: spot.x + 12,
            z: spot.z + 12,
            rotY: 0,
            targetX: spot.x + 95,
            targetZ: spot.z + 45,
            carryingCargo: {},
            cargoTotal: 0,
            returningToCapital: false,
            onFunctionalRoad: false,
            roadSpeedBonus: 0,
            tollCooldown: 0,
            deliveriesCount: 0,
            statusLabel: isJ2
              ? 'Patrulla logística J2'
              : 'Patrulla logística inicial',
          });
        }
        constructionParticles.emitWallConstruction(
          pk.centerX,
          pk.centerZ,
          pk.wallRadius,
          accentHex,
          2.6
        );
        node.kingdomId = targetId;
        node.kingdomRank = 'rey';
        node.x = spot.x + 12;
        node.z = spot.z + 12;
        node.targetX = node.x;
        node.targetZ = node.z;
        syncBoundRigImmediate(node);
        node.thought = isJ2 ? '🔥 Fundé Bastión J2!' : '👑 Fundé Mi Reino + Capital!';
        node.innerThought = `Entregaré los recursos extraídos en la Capital de ${defaultKName}.`;
        setSelectedKingdomId(targetId);
      } else {
        if (pk.kingId === 'player' || pk.kingId === 'player-j2') {
          pk.founderId = node.id;
          pk.kingId = node.id;
          pk.kingName = node.name;
          pk.bankId = node.bankId;
        }
        if (!pk.memberIds.includes(node.id)) {
          pk.memberIds.push(node.id);
        }
        const pMems = kingdomMembersMap.get(targetId) ?? [];
        if (!pMems.includes(node)) {
          pMems.push(node);
          kingdomMembersMap.set(targetId, pMems);
        }
        node.kingdomId = targetId;
        node.kingdomRank =
          pk.kingId === node.id
            ? 'rey'
            : pk.memberIds.length <= 3
              ? 'mando'
              : pk.memberIds.length <= 6
                ? 'especialista'
                : 'peon';
        for (const peer of nodes) {
          if (peer.kingdomId === targetId && peer.id !== node.id) {
            node.diplomacyMap[peer.id] = 'aliado';
            peer.diplomacyMap[node.id] = 'aliado';
          }
        }
        if (!pk.preferredResources.includes(node.preferredResource)) {
          pk.preferredResources = [...pk.preferredResources, node.preferredResource].slice(0, 3);
        }
        const nextExpansionTier = Math.floor(pk.memberIds.length / 100);
        if (nextExpansionTier !== pk.wallExpansionTier) {
          rebuildKingdomCordonMesh(pk);
          constructionParticles.emitWallConstruction(
            pk.centerX,
            pk.centerZ,
            pk.wallRadius,
            pk.accentHex,
            3.0
          );
          pushResourceDeltaRef.current(
            'positivo',
            `¡Muralla Expandida! (${pk.memberIds.length} Nodos)`,
            `Nivel de Expansión ${nextExpansionTier}`,
            `Perímetro ampliado a ${pk.wallRadius} m (${pk.wallSegments} almenas)`,
            { x: pk.centerX, y: getElev(pk.centerX, pk.centerZ) + 6, z: pk.centerZ }
          );
          logRef.current(
            `🏰 ¡Hito de 100 Nodos! Las murallas de ${pk.name} se expandieron al Nivel ${nextExpansionTier}.`,
            'ok'
          );
        } else {
          syncInstancedKingdoms();
        }
        ensurePlayerKingdomCapital(pk);
        node.thought = `🏰 Unido a ${pk.name} (${pk.memberIds.length} nodos)`;
        node.innerThought = `Extraeré recursos del mapa para entregarlos en la Capital de ${pk.name}.`;
      }
      recordLearning(
        node,
        `Integrado en ${pk.name} (${pk.memberIds.length} nodos · Muralla Exp.${pk.wallExpansionTier})`
      );
      updateNodeSprite(node);
      rebuildRoadConnections();
    };

    const spawnLegendaryAt = (lx: number, lz: number, idxSeed: number) => {
      const parts = buildLegendaryRelicMesh();
      parts.root.position.set(lx, getElev(lx, lz), lz);
      const rId = `leg-${Date.now()}-${idxSeed}-${Math.random().toString(36).slice(2, 5)}`;
      tagInteractiveRecursive(parts.root, {
        kind: 'reliquia-legendaria',
        id: rId,
      });
      worldEntitiesGroup.add(parts.root);
      legendaries.push({
        id: rId,
        x: lx,
        z: lz,
        claimed: false,
        parts,
      });
    };

    const claimLegendaryRelic = (
      rel: LegendaryDropNode,
      finderNode?: GlobalCharacterNode
    ) => {
      if (rel.claimed) return;
      rel.claimed = true;
      rel.parts.root.visible = false;
      spawnClashVisual(rel.x, rel.z, 0xfde047);

      const roll = Math.random();
      if (roll < 0.55) {
        // Regalo legendario de tropas élites armadas que se unen automáticamente a tu Reino
        const troopCount = 2 + Math.floor(Math.random() * 3); // 2..4 tropas
        const spawnedNames: string[] = [];
        for (let ti = 0; ti < troopCount; ti += 1) {
          const ang = (ti / troopCount) * Math.PI * 2;
          const tx = rel.x + Math.cos(ang) * 5;
          const tz = rel.z + Math.sin(ang) * 5;
          const gender: CharacterGender = ti % 2 === 0 ? 'masculino' : 'femenino';
          const prof: NodeProfessionKey =
            ti === 0 ? 'guerrero' : Math.random() < 0.6 ? 'guerrero' : 'herrero';
          const troop = spawnNodeInternal(gender, prof, tx, tz, nodes.length + 1 + ti);
          troop.weaponLevel = 2 + Math.floor(Math.random() * 3);
          troop.maxHp += 90;
          troop.hp = troop.maxHp;
          troop.attackPower += 12;
          assignNodeToPlayerKingdom(troop);
          spawnedNames.push(`${troop.name} (Arma T${troop.weaponLevel})`);
        }
        emitWorldFloatingToastRef.current(
          'positivo',
          'Reliquia Legendaria',
          `+${troopCount} Tropas Élite`,
          { x: rel.x, y: getElev(rel.x, rel.z) + 4, z: rel.z }
        );
        logRef.current(
          `★ ¡Reliquia Legendaria abierta${finderNode ? ` por ${finderNode.name}` : ''}! Regalo de TROPAS ÉLITE (+${troopCount} unidades armadas unidas a Mi Reino): ${spawnedNames.join(', ')}.`,
          'ok'
        );
      } else {
        // Regalo legendario de recursos masivos + Don del Vacío
        const nextDon = dones50.find((d) => !d.collected);
        let donText = '';
        if (nextDon) {
          nextDon.collected = true;
          nextDon.parts.root.visible = false;
          setCollectedDonIds((prev) =>
            prev.includes(nextDon.id) ? prev : [...prev, nextDon.id]
          );
          setDonLocations((prev) =>
            prev.map((dl) =>
              dl.id === nextDon.id ? { ...dl, collected: true } : dl
            )
          );
          donText = ` + Don #${nextDon.index} (${nextDon.label})`;
        }
        if (finderNode) {
          finderNode.donesCollected += 1;
          finderNode.resourcesGathered += 150;
          finderNode.totalScore += 220;
          recordLearning(finderNode, `Descubrió Reliquia Legendaria con botín masivo`);
        }
        applyResourceDeltaRef.current({
          auQ: 5000,
          ori: 500,
          dia: 500,
          ng: 500,
        });
        creditWalletAuQRef.current(500, 'Reliquia Legendaria');
        pushResourceDeltaRef.current(
          'positivo',
          'Reliquia Legendaria Abierta',
          '+5,000 Au-Q · +500 Ori/Dia/Ng',
          '+500 Au-Q acreditados a tu Cartera',
          { x: rel.x, y: getElev(rel.x, rel.z) + 4, z: rel.z }
        );
        logRef.current(
          `★ ¡Reliquia Legendaria abierta${finderNode ? ` por ${finderNode.name}` : ''}! Tesoro de recursos masivos (+5,000 Au-Q, +500 Ori/Dia/Ng${donText}) asegurado en tu bóveda.`,
          'ok'
        );
      }
    };

    const syncFallenSnapshot = () => {
      const kingdomById = new Map(kingdomsList.map((k) => [k.id, k]));
      const nowTime = new Date().toTimeString().slice(0, 8);
      const list: FallenNodeSnapshot[] = nodes
        .filter((n) => n.isFallen)
        .map((n) => ({
          id: n.id,
          name: n.name,
          profession: n.profession,
          cardNumber: n.cardNumber,
          kingdomId: n.kingdomId,
          kingdomName: n.kingdomId ? (kingdomById.get(n.kingdomId)?.name ?? null) : null,
          isPlayerOwned: Boolean(n.isPlayerOwned),
          deathX: Math.round(n.deathX),
          deathZ: Math.round(n.deathZ),
          diedAtLabel: nowTime,
          killerId: n.lastKillerId,
          killerName: n.lastKillerName || 'Adversario Desconocido',
          killerKingdomName: n.lastKillerKingdomName || 'Independiente',
          reincarnationCount: n.reincarnationCount,
        }));
      setFallenNodes(list);
    };

    const markNodeAsFallen = (
      victim: GlobalCharacterNode,
      killerId: string | null,
      killerName: string,
      killerKingdomName: string
    ) => {
      victim.hp = 0;
      victim.isFallen = true;
      victim.respawnTimer = 999999;
      victim.deathX = victim.x;
      victim.deathZ = victim.z;
      victim.lastKillerId = killerId;
      victim.lastKillerName = killerName;
      victim.lastKillerKingdomName = killerKingdomName;
      victim.combatTargetId = null;
      victim.delegatedOrder = null;
      victim.action = 'explorando';
      syncBoundRigImmediate(victim);
      recordLearning(
        victim,
        `Cayó en (${Math.round(victim.x)}, ${Math.round(victim.z)}) ante ${killerName}. Requiere 3 aliados, 100 Ori y 3 Dones en una Fuente.`
      );
      syncFallenSnapshot();
      pushCouncilSpeechRef.current(
        'reencarnacion',
        'fe',
        `${victim.name} (#${victim.cardNumber}) cayó ante ${killerName}. Reúne 3 aliados, 100 Oricalco y 3 Dones en una Fuente para reencarnar lejos de ese punto.`
      );
    };

    const performReincarnationInternal = (
      fallen: GlobalCharacterNode,
      fountainEntity: GlobalFountainEntity,
      autonomousNpc: boolean
    ): boolean => {
      if (!fallen.isFallen) return false;
      const allies = nodes.filter(
        (n) =>
          !n.isFallen &&
          n.respawnTimer <= 0 &&
          n.id !== fallen.id &&
          ((fallen.isPlayerOwned && n.isPlayerOwned) ||
            (fallen.kingdomId && n.kingdomId === fallen.kingdomId) ||
            n.diplomacyMap[fallen.id] === 'aliado' ||
            fallen.diplomacyMap[n.id] === 'aliado' ||
            (!fallen.isPlayerOwned && !fallen.kingdomId && n.bankId === fallen.bankId))
      );
      if (allies.length < REINCARNATION_MIN_ALLIES) {
        if (!autonomousNpc) {
          logRef.current(
            `⚠ Se requieren al menos ${REINCARNATION_MIN_ALLIES} nodos aliados vivos junto a la Fuente (disponibles: ${allies.length}).`,
            'warn'
          );
        }
        return false;
      }
      if (!autonomousNpc) {
        const availDones =
          collectedDonsRef.current.length - spentDonCountRef.current;
        if (availDones < REINCARNATION_DONES_COST) {
          logRef.current(
            `⚠ Dones insuficientes para reencarnar: necesitas ${REINCARNATION_DONES_COST} Dones (1 por cada nodo invocador; tienes ${availDones}).`,
            'warn'
          );
          return false;
        }
        setSpentDonCount((prev) => prev + REINCARNATION_DONES_COST);
        applyResourceDeltaRef.current({ ori: -REINCARNATION_ORICALCO_COST });
        pushResourceDeltaRef.current(
          'negativo',
          `Reencarnación: ${fallen.name}`,
          `-${REINCARNATION_ORICALCO_COST} Ori · -${REINCARNATION_DONES_COST} Dones`
        );
      }

      const invocators = allies.slice(0, REINCARNATION_MIN_ALLIES);
      invocators.forEach((ally, idx) => {
        const ang = (idx / invocators.length) * Math.PI * 2;
        ally.x = Math.max(
          -WORLD_HALF + 40,
          Math.min(WORLD_HALF - 40, fountainEntity.spec.x + Math.cos(ang) * 10.5)
        );
        ally.z = Math.max(
          -WORLD_HALF + 40,
          Math.min(WORLD_HALF - 40, fountainEntity.spec.z + Math.sin(ang) * 10.5)
        );
        ally.targetX = fountainEntity.spec.x + Math.cos(ang) * 9;
        ally.targetZ = fountainEntity.spec.z + Math.sin(ang) * 9;
        ally.rotY = Math.atan2(
          fountainEntity.spec.x - ally.x,
          fountainEntity.spec.z - ally.z
        );
        syncBoundRigImmediate(ally);
        ally.donesCollected = Math.max(0, ally.donesCollected - 1);
        ally.thought = `💧 Invocando a ${fallen.name} (-1 Don)`;
        ally.innerThought = `Ofrendamos 100 Oricalco y 3 Dones en ${fountainEntity.spec.name}.`;
        recordLearning(
          ally,
          `Invocó reencarnación de ${fallen.name} en ${fountainEntity.spec.name} (-1 Don)`
        );
        updateNodeSprite(ally);
      });

      // Compute spawn strictly far away from previous death location (>= 420m)
      const fAng = Math.random() * Math.PI * 2;
      let rx = fountainEntity.spec.x + Math.cos(fAng) * 16;
      let rz = fountainEntity.spec.z + Math.sin(fAng) * 16;
      if (Math.hypot(rx - fallen.deathX, rz - fallen.deathZ) < 420) {
        const awayAng = Math.atan2(
          fountainEntity.spec.z - fallen.deathZ || Math.sin(fAng),
          fountainEntity.spec.x - fallen.deathX || Math.cos(fAng)
        );
        rx = fallen.deathX + Math.cos(awayAng) * 480;
        rz = fallen.deathZ + Math.sin(awayAng) * 480;
      }
      rx = Math.max(-WORLD_HALF + 55, Math.min(WORLD_HALF - 55, rx));
      rz = Math.max(-WORLD_HALF + 55, Math.min(WORLD_HALF - 55, rz));

      fallen.isFallen = false;
      fallen.respawnTimer = 0;
      fallen.hp = Math.round(fallen.maxHp * bonusesRef.current.hpMul);
      fallen.phoenixUsed = false;
      fallen.x = rx;
      fallen.z = rz;
      fallen.targetX = rx + (Math.random() - 0.5) * 40;
      fallen.targetZ = rz + (Math.random() - 0.5) * 40;
      fallen.reincarnationCount += 1;
      fallen.revengeTargetId = fallen.lastKillerId;
      if (fallen.lastKillerId) {
        fallen.diplomacyMap[fallen.lastKillerId] = 'enemigo';
      }
      fallen.action = 'explorando';
      fallen.thought = `💧 Reencarnado · Asesino: ${fallen.lastKillerName}`;
      fallen.innerThought = `Recuerdo quién me derribó (${fallen.lastKillerName}). ¿Cobro venganza o rompo el rencor?`;
      syncBoundRigImmediate(fallen);
      recordLearning(
        fallen,
        `Reencarnó en ${fountainEntity.spec.name} (Ciclo #${fallen.reincarnationCount}) lejos de (${Math.round(fallen.deathX)}, ${Math.round(fallen.deathZ)}). Asesino revelado: ${fallen.lastKillerName}`
      );
      updateNodeSprite(fallen);
      spawnClashVisual(fountainEntity.spec.x, fountainEntity.spec.z, fountainEntity.spec.accentHex);
      spawnClashVisual(rx, rz, 0x38bdf8);

      const kingdomById = new Map(kingdomsList.map((k) => [k.id, k]));
      const victimKingdomName = fallen.kingdomId
        ? (kingdomById.get(fallen.kingdomId)?.name ?? 'Reino Propio')
        : 'Independiente';
      const existingIdx = vendettasList.findIndex(
        (v) =>
          v.victimId === fallen.id &&
          v.killerId === fallen.lastKillerId &&
          v.status !== 'perdonada'
      );
      const tsNow = new Date().toTimeString().slice(0, 8);
      if (existingIdx >= 0) {
        vendettasList[existingIdx] = {
          ...vendettasList[existingIdx],
          cycleCount: vendettasList[existingIdx].cycleCount + 1,
          status: 'activa',
          reincarnatedAt: {
            x: Math.round(rx),
            z: Math.round(rz),
            fountainName: fountainEntity.spec.name,
          },
          updatedAtLabel: tsNow,
        };
      } else {
        vendettasList.unshift({
          id: `ven-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          victimId: fallen.id,
          victimName: `${fallen.name} #${fallen.cardNumber}`,
          victimKingdomName,
          killerId: fallen.lastKillerId,
          killerName: fallen.lastKillerName || 'Adversario',
          killerKingdomName: fallen.lastKillerKingdomName || 'Independiente',
          cycleCount: fallen.reincarnationCount,
          status: 'activa',
          reincarnatedAt: {
            x: Math.round(rx),
            z: Math.round(rz),
            fountainName: fountainEntity.spec.name,
          },
          updatedAtLabel: tsNow,
        });
      }
      setVendettas([...vendettasList]);
      syncFallenSnapshot();

      logRef.current(
        `💧 Reencarnación completada en ${fountainEntity.spec.name}: ${fallen.name} volvió a (${Math.round(rx)}, ${Math.round(rz)}) con ${REINCARNATION_MIN_ALLIES} aliados, ${REINCARNATION_ORICALCO_COST} Oricalco y ${REINCARNATION_DONES_COST} Dones. Asesino revelado: ${fallen.lastKillerName}.`,
        'ok'
      );
      pushCouncilSpeechRef.current(
        'reencarnacion',
        undefined,
        `${fallen.name} ha reencarnado lejos de su caída y conoce a su asesino (${fallen.lastKillerName}). ¿Alimentarás el ciclo de venganza o buscarás una alianza?`
      );
      return true;
    };

    const populateGlobalWorld = (initialKingdomTarget: number) => {
      for (const child of [...worldEntitiesGroup.children]) {
        worldEntitiesGroup.remove(child);
        disposeObjectTree(child);
      }
      for (const child of [...roadLinksGroup.children]) {
        roadLinksGroup.remove(child);
        disposeObjectTree(child);
      }
      const worldHalf = getWorldHalf();
      const quadsPerAxis = getQuadsPerAxis();
      const totalQuads = getTotalQuads();
      const landmarkScale = Math.min(1, (worldHalf - 550) / 48500);

      for (const child of [...drawnRoadsGroup.children]) {
        drawnRoadsGroup.remove(child);
        disposeObjectTree(child);
      }
      for (const child of [...directRoutesGroup.children]) {
        directRoutesGroup.remove(child);
        disposeObjectTree(child);
      }
      for (const child of [...messengersGroup.children]) {
        messengersGroup.remove(child);
        disposeObjectTree(child);
      }
      for (const child of [...drawnWallsGroup.children]) {
        drawnWallsGroup.remove(child);
        disposeObjectTree(child);
      }
      for (const child of [...activeDrawPreviewGroup.children]) {
        activeDrawPreviewGroup.remove(child);
        disposeObjectTree(child);
      }
      instancedResources.clear();
      instancedKingdoms.clear();
      virtualizedCrowd.clearAssignments();
      instancedVehicles.updateFrame([], 0, 0, 1, 0);
      constructionParticles.clear();
      treeGrid.clear();
      mineGrid.clear();
      depositGrid.clear();
      kingdomGrid.clear();
      bankGrid.clear();
      structureGrid.clear();
      kingdomMembersMap.clear();
      minimapStaticDirty = true;

      trees.length = 0;
      mines.length = 0;
      deposits.length = 0;
      dones50.length = 0;
      legendaries.length = 0;
      nodes.length = 0;
      structures.length = 0;
      roadLinks.length = 0;
      drawnRoads.length = 0;
      directRoutes.length = 0;
      messengersList.length = 0;
      drawnWalls.length = 0;
      vehiclesList.length = 0;
      institutionalBanks.length = 0;
      stadiumArenas.length = 0;
      fountains.length = 0;
      kingdomsList.length = 0;
      strategicPoints.length = 0;
      vendettasList.length = 0;
      clashFxs.length = 0;
      recentBattles.length = 0;
      setDrawnRoadsUi([]);
      setDirectRoutesUi([]);
      setActiveMessengersUi([]);
      setPendingBlueprint(null);
      setDrawnWallsUi([]);
      setPendingWallBlueprint(null);
      setVehiclesUi([]);
      worldReadyForMarketAutoOpenRef.current = false;
      prevMarketConnectedRef.current = false;
      setRoadNetworkStats({
        roadsCount: 0,
        linksCount: 0,
        connectedKingdoms: 0,
        connectedNodes: 0,
        totalPasses: 0,
        roadLengthMeters: 0,
        functionalRoadsCount: 0,
        inactiveRoadsCount: 0,
        marketConnected: false,
        lastTollEvent: null,
      });

      // 0A. Central Núcleo / Bóveda Capital + Procesador Cuántico Q-CORE
      nucleusParts = buildNucleusVaultMesh();
      nucleusParts.root.position.set(0, 0, 0);
      tagInteractiveRecursive(nucleusParts.root, { kind: 'nucleo' });
      worldEntitiesGroup.add(nucleusParts.root);

      quantumParts = buildQuantumProcessorCoreMesh(isSoftwareGl);
      quantumParts.root.position.set(24, 0, -14);
      tagInteractiveRecursive(quantumParts.root, {
        kind: 'procesador-cuantico',
      });
      worldEntitiesGroup.add(quantumParts.root);

      // 0A-BIS. 40 Estadios Imponentes escalados proporcionalmente al tamaño de mapa actual
      for (const baseStSpec of FULL_STADIUM_CATALOG) {
        const stSpec = {
          ...baseStSpec,
          x: Math.round(baseStSpec.x * landmarkScale),
          z: Math.round(baseStSpec.z * landmarkScale),
        };
        const stParts = buildDimensionStadiumMesh(
          stSpec.style,
          stSpec.name,
          stSpec.subtitle,
          stSpec.accentHex,
          stSpec.accentCss
        );
        const stY = getElev(stSpec.x, stSpec.z);
        stParts.root.position.set(stSpec.x, stY, stSpec.z);
        tagInteractiveRecursive(stParts.root, {
          kind: 'estadio-arena',
          id: stSpec.id,
        });
        for (const gateGrp of stParts.gateRoots) {
          tagInteractiveRecursive(gateGrp, {
            kind: 'puerta-dimension',
            id: stSpec.id,
          });
        }
        worldEntitiesGroup.add(stParts.root);

        const stBeacon = createSectorBeaconMesh(stSpec.accentHex, 195);
        stBeacon.position.set(stSpec.x, stY, stSpec.z);
        worldEntitiesGroup.add(stBeacon);

        stadiumArenas.push({
          spec: stSpec,
          parts: stParts,
          beaconMesh: stBeacon,
        });
      }

      // 0A-TER. 5 Fuentes de la Reencarnación repartidas proporcionalmente al tamaño del mapa
      for (const baseFSpec of REINCARNATION_FOUNTAINS) {
        const fSpec = {
          ...baseFSpec,
          x: Math.round(baseFSpec.x * landmarkScale),
          z: Math.round(baseFSpec.z * landmarkScale),
        };
        const fParts = buildReincarnationFountainMesh(
          fSpec.name,
          fSpec.accentHex,
          fSpec.accentCss
        );
        const fY = getElev(fSpec.x, fSpec.z);
        fParts.root.position.set(fSpec.x, fY, fSpec.z);
        tagInteractiveRecursive(fParts.root, {
          kind: 'fuente-reencarnacion',
          id: fSpec.id,
        });
        worldEntitiesGroup.add(fParts.root);

        const fBeacon = createSectorBeaconMesh(fSpec.accentHex, 130);
        fBeacon.position.set(fSpec.x, fY, fSpec.z);
        worldEntitiesGroup.add(fBeacon);

        fountains.push({
          spec: fSpec,
          parts: fParts,
          beaconMesh: fBeacon,
        });
      }

      // 0B. Permanent Unbuildable Bancos Centrales, Estructuras y Sucursales (Munddi, Paz, Fe)
      const bankBlueprints: {
        kind: InstitutionalBankKind;
        x: number;
        z: number;
        rotDeg: number;
      }[] = [
        { kind: 'banco-central-munddi', x: -135, z: -105, rotDeg: 25 },
        { kind: 'banco-central-paz', x: 145, z: -95, rotDeg: -25 },
        { kind: 'banco-central-fe', x: 12, z: 165, rotDeg: 180 },
        { kind: 'sucursal-munddi', x: -72, z: -26, rotDeg: 10 },
        { kind: 'sucursal-paz', x: 74, z: -24, rotDeg: -12 },
        { kind: 'sucursal-fe', x: 14, z: -84, rotDeg: 0 },
        { kind: 'estructura-boveda-munddi', x: -240, z: 85, rotDeg: 40 },
        { kind: 'estructura-custodia-paz', x: 245, z: 95, rotDeg: -45 },
        { kind: 'estructura-credito-fe', x: -20, z: -260, rotDeg: 0 },
        { kind: 'embajada-munddi', x: -110, z: 78, rotDeg: 20 },
        { kind: 'embajada-paz', x: 114, z: 76, rotDeg: -22 },
        { kind: 'embajada-fe', x: -4, z: -148, rotDeg: 0 },
      ];
      const randomBankPool: InstitutionalBankKind[] = [
        'sucursal-munddi',
        'sucursal-paz',
        'sucursal-fe',
        'estructura-boveda-munddi',
        'estructura-custodia-paz',
        'estructura-credito-fe',
        'banco-central-munddi',
        'banco-central-paz',
        'banco-central-fe',
      ];
      const bankStepBase = Math.max(80, Math.round((500 * totalQuads) / MAP_TOTAL_QUADS));
      let quadCursor = Math.floor(Math.random() * Math.min(220, Math.max(12, Math.floor(totalQuads * 0.05))));
      let bankRandIdx = 0;
      while (quadCursor < totalQuads) {
        const col = quadCursor % quadsPerAxis;
        const row = Math.floor(quadCursor / quadsPerAxis);
        const rx =
          -worldHalf +
          col * MAP_QUAD_SIZE +
          110 +
          Math.random() * (MAP_QUAD_SIZE - 220);
        const rz =
          -worldHalf +
          row * MAP_QUAD_SIZE +
          110 +
          Math.random() * (MAP_QUAD_SIZE - 220);
        const tooCloseToOrigin = Math.hypot(rx, rz) < 320;
        const tooCloseToStadium = stadiumArenas.some(
          (st) => Math.hypot(rx - st.spec.x, rz - st.spec.z) < 165
        );
        const tooCloseToBank = bankBlueprints.some(
          (b) => Math.hypot(rx - b.x, rz - b.z) < 140
        );
        if (!tooCloseToOrigin && !tooCloseToStadium && !tooCloseToBank) {
          const kind =
            randomBankPool[
              (bankRandIdx + Math.floor(Math.random() * 3)) %
                randomBankPool.length
            ];
          bankBlueprints.push({
            kind,
            x: Math.round(rx),
            z: Math.round(rz),
            rotDeg: Math.round(Math.random() * 360),
          });
          bankRandIdx += 1;
        }
        quadCursor += bankStepBase + Math.floor(Math.random() * Math.max(30, Math.round(bankStepBase * 0.4)));
      }

      // Red de Embajadas de Munddi, Paz y Fe
      const embassyPool: InstitutionalBankKind[] = [
        'embajada-munddi',
        'embajada-paz',
        'embajada-fe',
      ];
      let embCursor = Math.floor(Math.random() * Math.min(190, Math.max(10, Math.floor(totalQuads * 0.05))));
      let embRandIdx = 0;
      while (embCursor < totalQuads) {
        const col = embCursor % quadsPerAxis;
        const row = Math.floor(embCursor / quadsPerAxis);
        const rx =
          -worldHalf +
          col * MAP_QUAD_SIZE +
          105 +
          Math.random() * (MAP_QUAD_SIZE - 210);
        const rz =
          -worldHalf +
          row * MAP_QUAD_SIZE +
          105 +
          Math.random() * (MAP_QUAD_SIZE - 210);
        const tooCloseToOrigin = Math.hypot(rx, rz) < 300;
        const tooCloseToStadium = stadiumArenas.some(
          (st) => Math.hypot(rx - st.spec.x, rz - st.spec.z) < 165
        );
        const tooCloseToBank = bankBlueprints.some(
          (b) => Math.hypot(rx - b.x, rz - b.z) < 130
        );
        if (!tooCloseToOrigin && !tooCloseToStadium && !tooCloseToBank) {
          const kind = embassyPool[embRandIdx % embassyPool.length];
          bankBlueprints.push({
            kind,
            x: Math.round(rx),
            z: Math.round(rz),
            rotDeg: Math.round(Math.random() * 360),
          });
          embRandIdx += 1;
        }
        embCursor += 500 + Math.floor(Math.random() * 201); // Embajadas cada 500 a 700 cuadros
      }

      const nextLandmarkList: {
        id: string;
        kind: InstitutionalBankKind;
        x: number;
        z: number;
      }[] = [];
      for (let bi = 0; bi < bankBlueprints.length; bi += 1) {
        const bp = bankBlueprints[bi];
        const bSpec = getInstitutionalBankSpec(bp.kind);
        const bMesh = buildInstitutionalBankMesh(bp.kind);
        const bY = getElev(bp.x, bp.z);
        bMesh.position.set(bp.x, bY, bp.z);
        bMesh.rotation.y = (bp.rotDeg * Math.PI) / 180;
        const tagTex = createWorldTagTexture(
          bSpec.label,
          bSpec.tier === 'embajada-banco'
            ? 'Consultar Mercado Global · Red 3×'
            : `${bSpec.tierLabel} · No construible`,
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
          bSpec.tier === 'banco'
            ? 11.4
            : bSpec.tier === 'embajada-banco'
              ? 10.6
              : bSpec.tier === 'estructura-banco'
                ? 8.6
                : 6.4,
          0
        );
        spr.scale.set(bSpec.tier === 'embajada-banco' ? 5.6 : 5.2, 1.35, 1);
        bMesh.add(spr);

        const bId = `gbank-${bi}`;
        tagInteractiveRecursive(bMesh, {
          kind: 'banco-institucional',
          id: bId,
          bankKind: bp.kind,
        });
        worldEntitiesGroup.add(bMesh);

        const beaconMesh = createSectorBeaconMesh(bSpec.accentHex, 145);
        beaconMesh.position.set(bp.x, bY, bp.z);
        worldEntitiesGroup.add(beaconMesh);

        institutionalBanks.push({
          id: bId,
          kind: bp.kind,
          x: bp.x,
          z: bp.z,
          mesh: bMesh,
          beaconMesh,
          lastConsultAt: -99,
        });
        nextLandmarkList.push({
          id: bId,
          kind: bp.kind,
          x: bp.x,
          z: bp.z,
        });
      }
      setBankLandmarks(nextLandmarkList);
      bankGrid.insertAll(institutionalBanks);

      // Helper: distribución aleatoria estratificada 32×32 (1,024 sectores) por TODO el mapa evitando océano y estructuras
      const isResourceSpotClear = (rx: number, rz: number): boolean => {
        if (Math.hypot(rx, rz) < 42) return false;
        if (getElev(rx, rz) < 0.35) return false;
        for (const st of FULL_STADIUM_CATALOG) {
          if (Math.hypot(rx - st.x, rz - st.z) < 125) return false;
        }
        for (const ft of REINCARNATION_FOUNTAINS) {
          if (Math.hypot(rx - ft.x, rz - ft.z) < 28) return false;
        }
        bankGrid.queryRadius(rx, rz, 36, qBanks);
        for (let i = 0; i < qBanks.length; i += 1) {
          if (Math.hypot(rx - qBanks[i].x, rz - qBanks[i].z) < 32) return false;
        }
        return true;
      };

      const pickStratifiedMapCoord = (
        slotIdx: number,
        totalGridSlots: number,
        preferInnerBelt: boolean
      ): { x: number; z: number } => {
        const sectorsPerAxis = 32;
        const sectorTotal = sectorsPerAxis * sectorsPerAxis; // 1,024 sectores cubriendo todo el mundo
        const usableSpan = (worldHalf - 650) * 2;
        const sectorSize = usableSpan / sectorsPerAxis;

        for (let retry = 0; retry < 12; retry += 1) {
          let rx = 0;
          let rz = 0;
          if (preferInnerBelt && retry < 4) {
            const r = 60 + Math.random() * Math.min(1450, Math.max(320, worldHalf - 500));
            const ang =
              ((slotIdx + retry * 0.37) / Math.max(1, totalGridSlots)) *
                Math.PI *
                2 +
              (Math.random() - 0.5) * 0.8;
            rx = Math.cos(ang) * r;
            rz = Math.sin(ang) * r;
          } else {
            const secIdx =
              Math.floor(slotIdx * 1.6180339 + retry * 19 + Math.random() * 13) %
              sectorTotal;
            const sx = secIdx % sectorsPerAxis;
            const sz = Math.floor(secIdx / sectorsPerAxis);
            rx =
              -(worldHalf - 650) +
              (sx + 0.06 + Math.random() * 0.88) * sectorSize;
            rz =
              -(worldHalf - 650) +
              (sz + 0.06 + Math.random() * 0.88) * sectorSize;
          }
          if (isResourceSpotClear(rx, rz)) {
            return { x: rx, z: rz };
          }
        }
        return randomGlobalCoord(false, worldHalf);
      };

      // 1. Bosques Densos (Arboledas orgánicas según humedad) y Frutales por TODO el globo (3,600 instancias GPU)
      const forestGroves: { x: number; z: number; radius: number }[] = [];
      for (let g = 0; g < 68; g += 1) {
        const innerG = g < 10;
        let gx = 0;
        let gz = 0;
        for (let attempt = 0; attempt < 8; attempt += 1) {
          const cand = pickStratifiedMapCoord(g * 17 + attempt * 7, 68, innerG);
          gx = cand.x;
          gz = cand.z;
          if (getTerrainMoisture(gx, gz) >= 0.48) break;
        }
        forestGroves.push({ x: gx, z: gz, radius: 26 + (g % 5) * 9 });
      }

      const groveTreesTotal = 2160;
      for (let i = 0; i < 3600; i += 1) {
        let tx = 0;
        let tz = 0;
        if (i < groveTreesTotal) {
          const grove = forestGroves[i % forestGroves.length];
          const ang = (i * 2.399963) + Math.random() * 0.45;
          const dist = 5 + Math.sqrt(((i % 34) + 1) / 34) * grove.radius;
          const candX = grove.x + Math.cos(ang) * dist;
          const candZ = grove.z + Math.sin(ang) * dist;
          if (isResourceSpotClear(candX, candZ)) {
            tx = candX;
            tz = candZ;
          } else {
            const fb = pickStratifiedMapCoord(i, 3600, i < 240);
            tx = fb.x;
            tz = fb.z;
          }
        } else {
          const inner = i < groveTreesTotal + 240;
          const fb = pickStratifiedMapCoord(i, 3600, inner);
          tx = fb.x;
          tz = fb.z;
        }
        const kind = i % 3 === 0 ? 'frutal' : 'maderero';
        trees.push({
          id: `gt-${i}`,
          kind,
          x: tx,
          z: tz,
          remaining: 55,
          maxYield: 55,
          cooldown: 0,
          baseScale: 0.88 + Math.random() * 0.62,
          instIdx: 0,
        });
      }

      // 2. Minas Profundas aleatorias por TODO el mapa (1,600 instancias GPU)
      for (let i = 0; i < 1600; i += 1) {
        const inner = i < 120;
        const { x, z } = pickStratifiedMapCoord(i * 3 + 7, 1600, inner);
        const mId = `gm-${i}`;
        mines.push({
          id: mId,
          x,
          z,
          remaining: 95,
          maxYield: 95,
          discovered: inner && i < 32,
          cooldown: 0,
          instIdx: 0,
        });
      }

      // 3. Vetas Científicas aleatorias por TODO el mapa (2,400 entre los 7 recursos científicos)
      const sciOrder: ScientificResourceKey[] = [
        'auQ',
        'alimento',
        'eo',
        'cry',
        'dia',
        'ori',
        'ng',
      ];
      for (let i = 0; i < 2400; i += 1) {
        const inner = i < 150;
        const { x, z } = pickStratifiedMapCoord(i * 5 + 13, 2400, inner);
        const resourceKey = sciOrder[i % sciOrder.length];
        const spec = RESOURCE_SPECS.find((r) => r.key === resourceKey)!;
        const dId = `sd-${i}`;
        deposits.push({
          id: dId,
          resourceKey,
          label: spec.label,
          x,
          z,
          remaining: 110,
          maxYield: 110,
          cooldown: 0,
          instIdx: 0,
        });
      }

      instancedResources.syncAll(trees, mines, deposits);
      treeGrid.insertAll(trees);
      mineGrid.insertAll(mines);
      depositGrid.insertAll(deposits);

      // 4. Los 50 Dones del Vacío repartidos globalmente (DON_50_CATALOG: 1..50)
      const initialDonLocs: {
        id: string;
        index: number;
        name: string;
        collected: boolean;
        x: number;
        z: number;
      }[] = [];
      for (let i = 0; i < DON_50_CATALOG.length; i += 1) {
        const spec = DON_50_CATALOG[i];
        const inner = i < 10;
        const { x, z } = pickStratifiedMapCoord(i * 7 + 3, DON_50_CATALOG.length, inner);
        const parts = buildDon50Mesh(spec);
        parts.root.position.set(x, getElev(x, z), z);
        tagInteractiveRecursive(parts.root, { kind: 'don50', id: spec.id });
        worldEntitiesGroup.add(parts.root);
        dones50.push({
          id: spec.id,
          index: spec.index,
          label: spec.name,
          categoryLabel: spec.categoryLabel,
          accentCss: spec.colorCss,
          x,
          z,
          collected: false,
          parts,
        });
        initialDonLocs.push({
          id: spec.id,
          index: spec.index,
          name: spec.name,
          collected: false,
          x,
          z,
        });
      }
      setDonLocations(initialDonLocs);
      setCollectedDonIds([]);

      // 4B. 28 Reliquias Legendarias repartidas por todo el mapa
      for (let li = 0; li < 28; li += 1) {
        const inner = li < 5;
        const { x, z } = pickStratifiedMapCoord(li * 11 + 19, 28, inner);
        spawnLegendaryAt(x, z, li);
      }

      // 5. Primera Simulación Funcional con N Reinos (por defecto 1,000 Reinos IA en todo el mapa)
      const targetKingdoms = Math.max(0, Math.round(initialKingdomTarget));
      const nearBeltKingdoms = Math.min(14, Math.round(targetKingdoms * 0.05));
      const worldSectorAxis = Math.max(1, Math.ceil(Math.sqrt(Math.max(1, targetKingdoms - nearBeltKingdoms))));
      const sectorSpan = (worldHalf - 420) * 2;
      const cellW = sectorSpan / worldSectorAxis;

      for (let k = 0; k < targetKingdoms; k += 1) {
        let baseX = 0;
        let baseZ = 0;
        if (k < nearBeltKingdoms) {
          const ang = (k / Math.max(1, nearBeltKingdoms)) * Math.PI * 2 + 0.25;
          const rad = 280 + ((k * 37) % 15) * 105;
          baseX = Math.cos(ang) * rad;
          baseZ = Math.sin(ang) * rad;
        } else {
          const gIdx = k - nearBeltKingdoms;
          const gx = gIdx % worldSectorAxis;
          const gz = Math.floor(gIdx / worldSectorAxis);
          baseX = -(worldHalf - 420) + (gx + 0.18 + Math.random() * 0.64) * cellW;
          baseZ = -(worldHalf - 420) + (gz + 0.18 + Math.random() * 0.64) * cellW;
          if (Math.hypot(baseX, baseZ) < 260) {
            baseX += baseX >= 0 ? 320 : -320;
            baseZ += baseZ >= 0 ? 320 : -320;
          }
        }
        const clearSpot = findNearestClearKingdomSpot(baseX, baseZ, 38, null);
        const citizens: GlobalCharacterNode[] = [];
        for (let c = 0; c < 2; c += 1) {
          const prof =
            PROFESSION_CATALOG[(k * 2 + c) % PROFESSION_CATALOG.length].key;
          const gender: CharacterGender = (k + c) % 2 === 0 ? 'masculino' : 'femenino';
          const ang = c * Math.PI + Math.random() * 0.6;
          const r = 8 + Math.random() * 10;
          const nx = Math.max(
            -worldHalf + 60,
            Math.min(worldHalf - 60, clearSpot.x + Math.cos(ang) * r)
          );
          const nz = Math.max(
            -worldHalf + 60,
            Math.min(worldHalf - 60, clearSpot.z + Math.sin(ang) * r)
          );
          citizens.push(spawnNodeInternal(gender, prof, nx, nz, k * 2 + c + 1));
        }
        const createdK = foundKingdomFromCoalition(citizens[0], citizens, {
          batchMode: true,
          overrideSpot: clearSpot,
        });
        kingdomGrid.insert({ x: createdK.centerX, z: createdK.centerZ, k: createdK });
      }

      // Exploradores libres adicionales repartidos por todo el mapa
      const freeExplorerCount =
        targetKingdoms > 0 ? Math.min(100, Math.max(24, Math.round(targetKingdoms * 0.1))) : 0;
      for (let f = 0; f < freeExplorerCount; f += 1) {
        const prof = PROFESSION_CATALOG[f % PROFESSION_CATALOG.length].key;
        const gender: CharacterGender = f % 2 === 0 ? 'masculino' : 'femenino';
        const inner = f < Math.round(freeExplorerCount * 0.35);
        const ang = f * 2.399963;
        const outerSpan = Math.max(1200, worldHalf - 900);
        const r = inner ? 48 + Math.random() * 680 : 1000 + Math.random() * outerSpan;
        const fx = Math.max(
          -worldHalf + 60,
          Math.min(worldHalf - 60, Math.cos(ang) * r)
        );
        const fz = Math.max(
          -worldHalf + 60,
          Math.min(worldHalf - 60, Math.sin(ang) * r)
        );
        spawnNodeInternal(gender, prof, fx, fz, targetKingdoms * 2 + f + 1);
      }

      if (targetKingdoms > 0) {
        syncInstancedKingdoms();
      }

      // Flota inicial de 45 vehículos de las 5 facciones circulando a distintas velocidades
      const initialVehCount = targetKingdoms > 0 ? 45 : 15;
      for (let vi = 0; vi < initialVehCount; vi += 1) {
        const fac = VEHICLE_FACTIONS[vi % VEHICLE_FACTIONS.length];
        const anchorK = kingdomsList[vi % Math.max(1, kingdomsList.length)];
        const vx = anchorK
          ? anchorK.centerX + (Math.random() - 0.5) * 45
          : (Math.random() - 0.5) * 420;
        const vz = anchorK
          ? anchorK.centerZ + (Math.random() - 0.5) * 45
          : (Math.random() - 0.5) * 420;
        const destK =
          kingdomsList[(vi * 7 + 3) % Math.max(1, kingdomsList.length)];
        vehiclesList.push({
          id: `veh-npc-${vi}`,
          factionId: fac.id,
          ownerKind: 'npc',
          kingdomId: anchorK?.id ?? null,
          x: vx,
          z: vz,
          rotY: 0,
          targetX: destK ? destK.centerX : vx + (Math.random() - 0.5) * 320,
          targetZ: destK ? destK.centerZ : vz + (Math.random() - 0.5) * 320,
          carryingCargo: {},
          cargoTotal: 8 + (vi % 16),
          returningToCapital: false,
          onFunctionalRoad: false,
          roadSpeedBonus: 0,
          tollCooldown: 0,
          deliveriesCount: 0,
          statusLabel: `Ruta ${fac.name}`,
        });
      }

      setDialogueThoughts([]);
      setKingdoms(
        kingdomsList.map((k) => ({
          id: k.id,
          name: k.name,
          kingId: k.kingId,
          kingName: k.kingName,
          bankId: k.bankId,
          accentCss: k.accentCss,
          centerX: Math.round(k.centerX),
          centerZ: Math.round(k.centerZ),
          wallRadius: Math.round(k.wallRadius),
          wallSegments: k.wallSegments,
          wallExpansionTier: k.wallExpansionTier,
          wallFortificationLevel: k.wallFortificationLevel,
          memberIds: [...k.memberIds],
          preferredResources: [...k.preferredResources],
          claimedPoints: k.claimedPoints.map((sp) => ({
            id: sp.id,
            label: sp.label,
            x: Math.round(sp.x),
            z: Math.round(sp.z),
          })),
          isAiControlled: Boolean(k.isAiControlled ?? !isHumanPlayerKingdomId(k.id)),
          hasCapital: Boolean(k.capitalParts),
          attackPct: Math.min(99, 25 + k.memberIds.length * 4),
          gatheringPct: Math.min(99, 28 + k.claimedPoints.length * 8),
          playStyle: k.wallFortificationLevel >= 2 ? 'Fortificador Defensivo' : 'Equilibrado',
          kingdomScore: k.memberIds.length * 55 + k.wallFortificationLevel * 180,
        }))
      );
      liveKingdomPoolRef.current = kingdomsList
        .filter((k) => !isHumanPlayerKingdomId(k.id))
        .slice(0, 60)
        .map((k) => ({
          id: k.id,
          name: k.name,
          kingName: k.kingName,
          accentCss: k.accentCss,
          centerX: k.centerX,
          centerZ: k.centerZ,
        }));
      globeTerrain.updatePatchAroundCamera(
        fp.posX,
        fp.posZ,
        worldHalf,
        elapsed,
        currentSkyPreset,
        true
      );
      let bootOnRoad = 0;
      let bootCargo = 0;
      let bootDeliv = 0;
      let bootSpdSum = 0;
      let bootPlayerVeh = 0;
      for (let vi = 0; vi < vehiclesList.length; vi += 1) {
        const v = vehiclesList[vi];
        const sp = getVehicleFactionSpec(v.factionId);
        if (v.ownerKind === 'player') bootPlayerVeh += 1;
        if (v.onFunctionalRoad) bootOnRoad += 1;
        bootCargo += v.cargoTotal;
        bootDeliv += v.deliveriesCount;
        bootSpdSum += sp.baseSpeed + v.roadSpeedBonus;
      }
      setCaravanStats({
        activeCount: vehiclesList.length,
        playerCount: bootPlayerVeh,
        npcCount: Math.max(0, vehiclesList.length - bootPlayerVeh),
        onFunctionalRoadCount: bootOnRoad,
        totalCargoInTransit: bootCargo,
        totalDeliveries: bootDeliv,
        avgSpeed:
          vehiclesList.length > 0
            ? Number((bootSpdSum / vehiclesList.length).toFixed(1))
            : 0,
      });
      setKingdomWallStats({
        totalKingdoms: kingdomsList.length,
        fortifiedCount: kingdomsList.filter((k) => k.wallFortificationLevel > 0).length,
        expandedCount: kingdomsList.filter((k) => k.wallExpansionTier > 0).length,
        maxFortLevel: kingdomsList.reduce(
          (mx, k) => Math.max(mx, k.wallFortificationLevel),
          0
        ),
        avgDefensePct:
          kingdomsList.length > 0
            ? Math.round(
                kingdomsList.reduce(
                  (acc, k) =>
                    acc +
                    WALL_FORTIFICATION_TIERS[Math.min(5, k.wallFortificationLevel)]
                      .defenseBonusPct,
                  0
                ) / kingdomsList.length
              )
            : 0,
        playerWall: null,
        topKingdoms: kingdomsList.slice(0, 5).map((k) => ({
          id: k.id,
          name: k.name,
          fortLevel: k.wallFortificationLevel,
          expansionTier: k.wallExpansionTier,
          memberCount: k.memberIds.length,
          wallRadius: Math.round(k.wallRadius),
          wallSegments: k.wallSegments,
          defenseBonusPct:
            WALL_FORTIFICATION_TIERS[Math.min(5, k.wallFortificationLevel)]
              .defenseBonusPct,
          centerX: Math.round(k.centerX),
          centerZ: Math.round(k.centerZ),
          accentCss: k.accentCss,
        })),
      });
      setKingdomDiplomacy({});
      setTollGoldEarned(0);
      setTrafficCurrencyBalance(0);
      setTrafficCurrencySpent(0);
      setRoadMarketOpen(false);
      setRoadMarketPurchases([]);
      worldReadyForMarketAutoOpenRef.current = true;
      setVisitedEmbassyKinds([]);
      setUnlockedKingdomAchievementIds([]);
      setWalletUnassignedAuQ(300);
      setWalletPockets(INITIAL_WALLET_POCKETS);
      setWalletExecutionsCount(0);
      setResourceNotifications([]);
      setCapitalStats({
        deliveredTotal: 0,
        deliveriesCount: 0,
        lastDeliveredText: null,
      });
      setPlacingKingdomSlot(null);
      setKingdomPlacementStatus(null);
      const freshMarket = createInitialDynamicMarket();
      dynamicMarketRef.current = freshMarket;
      setDynamicMarket(freshMarket);
      setMarketTransactions([]);
      setRoadNetworkStats({
        roadsCount: 0,
        linksCount: 0,
        connectedKingdoms: 0,
        connectedNodes: 0,
        totalPasses: 0,
        roadLengthMeters: 0,
        functionalRoadsCount: 0,
        inactiveRoadsCount: 0,
        marketConnected: false,
        lastTollEvent: null,
      });
      setSelectedKingdomId(kingdomsList[0]?.id ?? null);
      setSelectedNodeId(nodes[0]?.id ?? null);
      setActiveArenaBattle(null);
      setSpectatorSession(null);
      setLastArenaVictoryBanner(null);
      setStadiumStats({});
      setSciResources(PLAYER_UNLIMITED_RESOURCES);
      setPazCoins(PLAYER_UNLIMITED_PAZ_COINS);
      setSpentDonCount(0);
      setUnlockedSpecialSkillIds([]);
      setFallenNodes([]);
      setVendettas([]);
      setCouncilRanks(INITIAL_COUNCIL_RANKS);
      setCouncilLogs([
        {
          id: `cm-init-1`,
          ts: new Date().toTimeString().slice(0, 8),
          bankKey: 'serenidad',
          aiName: 'CALLISTA',
          bankLabel: 'Banco de la Serenidad',
          accentCss: '#4ade80',
          category: 'idle',
          message:
            'El Consejo de las Cinco IAs vigila las Fuentes de la Reencarnación. Entrega Dones para potenciar tus Estadios y rompe rencores antes de los conflictos globales.',
        },
      ]);
      setBankHostileToPlayer(false);
      setTechLevels(INITIAL_TECH_LEVELS);
      setCraftedWeaponTier(0);
      setSelectedStructure(null);
      selectionRingMesh.visible = false;
      logRef.current(
        targetKingdoms === 0
          ? `Piara: Mapa limpio iniciado — ${trees.length} bosques, ${mines.length} minas, ${deposits.length} vetas científicas por todo el mapa y arcas ∞.`
          : `⚛ Simulación Hiper-Fluida iniciada: ${kingdomsList.length} Reinos IA activos (${nodes.length} nodos), ${trees.length + mines.length + deposits.length} recursos aleatorios por los 40,000 cuadros y 40 Estadios.`,
        'ok'
      );
    };

    populateGlobalWorld(initialNodeCount);
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const resolveStadiumWinnerOutside = ({
      stadiumSpec,
      winners,
      losers,
      scaleFactor,
      winningSide,
      fallbackWinnerName,
      activeBet,
      isAutonomousNpc = false,
    }: {
      stadiumSpec: DimensionStadiumSpec;
      winners: GlobalCharacterNode[];
      losers: GlobalCharacterNode[];
      scaleFactor: number;
      winningSide: 'ally' | 'enemy';
      fallbackWinnerName?: string;
      activeBet?: StadiumBetSlip | null;
      isAutonomousNpc?: boolean;
    }) => {
      const stSa =
        stadiumArenas.find((s) => s.spec.id === stadiumSpec.id) ??
        stadiumArenas[0];
      const baseArenaPrize = Math.max(
        140,
        Math.round(
          stadiumSpec.rewards.auQ *
            Math.max(0.5, scaleFactor) *
            (1 + stadiumSpec.tier * 0.25)
        )
      );
      let loserBountyTotal = 0;
      for (const loser of losers) {
        const take = Math.min(
          loser.auQBalance,
          Math.max(30, Math.round(loser.auQBalance * 0.25))
        );
        loser.auQBalance = Math.max(0, loser.auQBalance - take);
        loserBountyTotal += take;
      }
      const totalPurse = baseArenaPrize + loserBountyTotal;
      const perWinnerGain =
        winners.length > 0
          ? Math.max(50, Math.round(totalPurse / winners.length))
          : totalPurse;

      const rxOff = (stSa?.parts.rxOuter ?? 34) + 18;
      const rzOff = (stSa?.parts.rzOuter ?? 34) + 18;
      let primaryOutX = stadiumSpec.x;
      let primaryOutZ = stadiumSpec.z + rzOff;
      let outsideCoords = `(${Math.round(primaryOutX)}, ${Math.round(primaryOutZ)})`;

      winners.forEach((winner, idx) => {
        winner.auQBalance = Math.round((winner.auQBalance ?? 140) + perWinnerGain);
        winner.combatWins += 1;
        winner.totalScore += Math.round(120 * Math.max(0.6, scaleFactor));
        winner.isFallen = false;
        winner.respawnTimer = 0;
        winner.hp = Math.max(
          Math.round(winner.maxHp * 0.72),
          Math.min(winner.maxHp, winner.hp + Math.round(winner.maxHp * 0.3))
        );
        winner.combatTargetId = null;
        winner.delegatedOrder = null;
        winner.action = 'explorando';
        winner.actionTimer = 4;

        const spreadAng = (idx - (winners.length - 1) / 2) * 0.34;
        const outX = Math.max(
          -WORLD_HALF + 32,
          Math.min(WORLD_HALF - 32, stadiumSpec.x + Math.sin(spreadAng) * rxOff)
        );
        const outZ = Math.max(
          -WORLD_HALF + 32,
          Math.min(WORLD_HALF - 32, stadiumSpec.z + Math.cos(spreadAng) * rzOff)
        );
        winner.x = outX;
        winner.z = outZ;
        winner.rotY = spreadAng;
        winner.targetX = outX + Math.sin(spreadAng) * 14;
        winner.targetZ = outZ + Math.cos(spreadAng) * 14;
        syncBoundRigImmediate(winner);

        winner.thought = `🏆 +${perWinnerGain} Au-Q · Saldo: ${winner.auQBalance}`;
        winner.innerThought = `Salí de ${stadiumSpec.name} tras ganar con nuevo saldo de ${winner.auQBalance} Au-Q.`;
        recordLearning(
          winner,
          `Ganó en ${stadiumSpec.name} (+${perWinnerGain} Au-Q) y reapareció fuera con saldo ${winner.auQBalance} Au-Q`
        );
        updateNodeSprite(winner);

        if (idx === 0) {
          primaryOutX = outX;
          primaryOutZ = outZ;
          outsideCoords = `(${Math.round(outX)}, ${Math.round(outZ)})`;
          spawnClashVisual(outX, outZ, stadiumSpec.accentHex);
          pushResourceDeltaRef.current(
            'positivo',
            `🏆 ${winner.name} salió del Estadio`,
            `+${perWinnerGain} Au-Q · Saldo: ${winner.auQBalance} Au-Q`,
            stadiumSpec.name,
            { x: outX, y: getElev(outX, outZ) + 4.5, z: outZ }
          );
        }
      });

      const winnerDisplay = winners[0]
        ? `${winners[0].name} #${winners[0].cardNumber}`
        : (fallbackWinnerName ?? stadiumSpec.guardianName);
      const newBalance = winners[0]?.auQBalance ?? baseArenaPrize;

      if (!isAutonomousNpc) {
        const betOutcomeText = settleStadiumBetRef.current(
          activeBet,
          winningSide,
          winnerDisplay
        );
        setStadiumResultBannerRef.current({
          stadiumName: stadiumSpec.name,
          winnerName: winnerDisplay,
          rewardAuQ: perWinnerGain,
          newBalanceAuQ: newBalance,
          outsideCoords,
          betOutcomeText,
        });
        setAllStadiumInteriors(null);
        setSpectatorSession(null);

        if (stSa) {
          fp.posX = primaryOutX + 3;
          fp.posZ = primaryOutZ + 22;
          fp.posY = Math.max(getElev(fp.posX, fp.posZ) + 8.5, 11);
          fp.targetPosY = fp.posY;
          fp.yaw = Math.atan2(-(primaryOutX - fp.posX), -(primaryOutZ - fp.posZ));
          fp.targetYaw = fp.yaw;
          fp.pitch = -0.24;
          fp.targetPitch = -0.24;
          fp.flyTarget = null;
        }
        if (winners[0]) {
          setSelectedNodeId(winners[0].id);
        }
      }
    };

    apiRef.current = {
      applySky: applySkyFn,
      setFov: (fov) => {
        fp.targetFov = Math.max(24, Math.min(105, fov));
        camera.fov = fp.targetFov;
        camera.updateProjectionMatrix();
      },
      setCameraStyle: (style) => {
        setCameraStyle(style);
        setFollowingNodeId(null);
        fp.flyTarget = null;
        fp.velY = 0;
        const groundFloor = getSolidSurfaceCeiling(
          fp.posX,
          fp.posZ,
          getWorldHalf(),
          4.4
        );
        fp.zoomVelX = 0;
        fp.zoomVelY = 0;
        fp.zoomVelZ = 0;
        if (style === 'primera-persona') {
          setGravityEnabled(true);
          fp.targetPosY = groundFloor + 2.8;
          fp.targetPitch = -0.02;
          fp.targetFov = 72;
          setDragStructuresEnabled(false);
        } else if (style === 'cenital-edicion') {
          setGazeInspect(null);
          setGravityEnabled(false);
          fp.targetPosY = Math.max(groundFloor + 28, 92);
          fp.targetPitch = -1.28;
          fp.targetFov = 58;
          setDragStructuresEnabled(true);
          setTouchActionMode('agarrar-obra');
        } else {
          setGazeInspect(null);
          setGravityEnabled(false);
          fp.targetPosY = Math.max(groundFloor + 14, 28);
          fp.targetPitch = -0.26;
          fp.targetFov = 70;
          setDragStructuresEnabled(false);
        }
        setCameraFov(Math.round(fp.targetFov));
      },
      adjustZoom: (deltaFactor) => {
        const strength = Math.max(0.65, Math.min(2.4, Math.abs(1 - deltaFactor) * 5));
        applyEyeZoom(deltaFactor < 1, strength);
      },
      togglePointerLock: () => {
        try {
          if (document.pointerLockElement === renderer.domElement) {
            document.exitPointerLock?.();
          } else {
            renderer.domElement.requestPointerLock?.();
          }
        } catch {
          // Ignore pointer lock restriction in restricted iframes
        }
      },
      triggerGazeAction: (targetKind, targetId, bankKind, actionId) => {
        const unlockCursorForUi = () => {
          if (document.pointerLockElement === renderer.domElement) {
            try {
              document.exitPointerLock?.();
            } catch {
              // ignore
            }
          }
        };

        if (targetKind === 'nucleo') {
          unlockCursorForUi();
          if (actionId === 'sintesis-tech') {
            setHubInitialTab('nucleo');
          } else if (actionId === 'habilidades') {
            setHubInitialTab('armeria');
          } else if (actionId === 'dones-50') {
            setHubInitialTab('dones');
          } else {
            setHubInitialTab('nucleo');
          }
          setHubOpen(true);
          return;
        }
        if (targetKind === 'procesador-cuantico') {
          if (actionId === 'cambiar-cielo') {
            cycleSkyPresetRef.current?.();
            return;
          }
          if (actionId === 'alternar-quantum') {
            const modes: QuantumQualityMode[] = ['auto-cuantico', 'ultra-fluido', 'realismo-cinematico'];
            const nextM = modes[(modes.indexOf(quantumModeRef.current) + 1) % modes.length];
            setQuantumMode(nextM);
            apiRef.current?.setQuantumMode(nextM);
            return;
          }
          unlockCursorForUi();
          navigateUnifiedMenu('sistema', 'mapa-vista', 'Procesador Cuántico Q-CORE');
          return;
        }
        if (targetKind === 'capital-reino') {
          const slot: 'J1' | 'J2' = targetId === 'capital-j2' ? 'J2' : 'J1';
          if (actionId === 'fortificar-muralla') {
            apiRef.current?.fortifyPlayerKingdomWall(slot);
            return;
          }
          if (actionId === 'reparar-muralla') {
            apiRef.current?.repairPlayerKingdomWall(slot);
            return;
          }
          if (actionId === 'reclutar-tropa') {
            apiRef.current?.spawnPlayerRandomNode(undefined, slot);
            return;
          }
          if (actionId === 'extraer-recursos') {
            apiRef.current?.orderPlayerNodeGather(undefined, slot);
            return;
          }
          unlockCursorForUi();
          navigateUnifiedMenu(
            'reino',
            'capital',
            slot === 'J2'
              ? 'Capital J2 (Ciudadela Bastión)'
              : 'Capital J1 (Cúpula Cristalina)'
          );
          return;
        }
        if (targetKind === 'banco-institucional' && bankKind) {
          if (actionId === 'acunar-paz') {
            mintPazCoinsRef.current?.(10);
            return;
          }
          unlockCursorForUi();
          const bSpec = getInstitutionalBankSpec(bankKind);
          const bankEnt = institutionalBanks.find((b) => b.id === targetId);
          setFocusedBankKind(bankKind);
          setFocusedBankCoords(
            bankEnt ? { x: Math.round(bankEnt.x), z: Math.round(bankEnt.z) } : null
          );
          if (actionId === 'mercado-vial') {
            setRoadMarketOpen(true);
            return;
          }
          if (actionId === 'ver-bancos') {
            setHubInitialTab('bancos');
          } else if (bSpec.tier === 'embajada-banco') {
            markEmbassyVisitedRef.current(bankKind);
            setHubInitialTab('mercado');
          } else {
            setHubInitialTab('bancos');
          }
          setHubOpen(true);
          return;
        }
        if (
          (targetKind === 'estadio-arena' || targetKind === 'puerta-dimension') &&
          targetId
        ) {
          unlockCursorForUi();
          setSelectedStadiumId(targetId);
          if (actionId === 'duelo-1v1') {
            setGazePanelPinned(false);
            startStadiumFightRef.current?.(targetId, stadiumChampionId || undefined, {
              mode: '1v1',
              opponentKind: 'guardian',
            });
            return;
          }
          if (actionId === 'duelo-grupo') {
            setGazePanelPinned(false);
            startStadiumFightRef.current?.(targetId, stadiumChampionId || undefined, {
              mode: 'grupo',
              squadSize: 3,
              opponentKind: 'guardian',
            });
            return;
          }
          if (actionId === 'espectador') {
            setGazePanelPinned(false);
            enterSpectatorRef.current?.({
              stadiumId: targetId,
              challengerId: stadiumChampionId || '',
              targetId: 'GUARDIAN',
            });
            return;
          }
          setChallengeModal({
            stadiumId: targetId,
            challengerId: stadiumChampionId || '',
            insideStadium: true,
          });
          return;
        }
        if (targetKind === 'fuente-reencarnacion' && targetId) {
          if (actionId === 'ritual-consejo') {
            sacredRitualRef.current?.();
            return;
          }
          unlockCursorForUi();
          setReincarnationModal({ tab: 'fuentes', fountainId: targetId });
          return;
        }
        if (targetKind === 'ciudad-flotante' && targetId) {
          if (actionId === 'alternar-turismo') {
            toggleFloatingCityTourismRef.current?.(targetId);
            return;
          }
          unlockCursorForUi();
          if (actionId === 'miniatura-3d') {
            setActiveMiniatureCityId(targetId);
            return;
          }
          handleInteractFloatingCityRef.current(targetId);
          return;
        }
        if (targetKind === 'carretera-trazada' && targetId) {
          if (actionId === 'construir-via') {
            apiRef.current?.buildPlannedRoad(targetId);
          } else if (actionId === 'descartar-via') {
            apiRef.current?.discardPlannedRoad(targetId);
          } else if (actionId === 'fortificar') {
            apiRef.current?.fortifyRoad(targetId);
          } else if (actionId === 'reparar') {
            apiRef.current?.repairRoadEdges(targetId);
          } else if (actionId === 'materiales') {
            unlockCursorForUi();
            setRoadMarketOpen(true);
          }
          return;
        }
        if (targetKind === 'ruta-directa' && targetId) {
          if (actionId === 'convertir-ruta') {
            apiRef.current?.convertDirectRouteToRoad(targetId);
          }
          return;
        }
        if (targetKind === 'mensajero-reino' && targetId) {
          if (actionId === 'recibir-mensaje') {
            apiRef.current?.accelerateMessenger(targetId);
          } else if (actionId === 'convertir-ruta') {
            const ms = messengersList.find((m) => m.id === targetId);
            if (ms) apiRef.current?.convertDirectRouteToRoad(ms.routeId);
          }
          return;
        }
        if (targetKind === 'muro-trazado') {
          if (targetId && actionId === 'construir-muro') {
            apiRef.current?.buildPlannedWall(targetId);
            return;
          }
          if (targetId && actionId === 'fortificar-muro') {
            apiRef.current?.fortifySmartWall(targetId);
            return;
          }
          if (targetId && actionId === 'reparar-muro') {
            apiRef.current?.repairSmartWall(targetId);
            return;
          }
          unlockCursorForUi();
          navigateUnifiedMenu('reino', 'murallas', 'Muro Inteligente inspeccionado');
          return;
        }
        if (targetKind === 'muralla-reino' && targetId) {
          if (targetId === PLAYER_KINGDOM_ID || targetId === PLAYER2_KINGDOM_ID) {
            const slot: 'J1' | 'J2' = targetId === PLAYER2_KINGDOM_ID ? 'J2' : 'J1';
            if (actionId === 'fortificar-muralla') {
              apiRef.current?.fortifyPlayerKingdomWall(slot);
              return;
            }
            if (actionId === 'reparar-muralla') {
              apiRef.current?.repairPlayerKingdomWall(slot);
              return;
            }
          } else if (actionId === 'paz-diplomatica') {
            apiRef.current?.setKingdomDiplomacyStatus(targetId, 'paz');
            return;
          } else if (actionId === 'desafiar-reino') {
            apiRef.current?.setKingdomDiplomacyStatus(targetId, 'guerra');
            return;
          }
          unlockCursorForUi();
          setSelectedKingdomId(targetId);
          navigateUnifiedMenu('mundo', 'reinos', 'Reino inspeccionado en 1ª persona');
          return;
        }

        // Built structures (mercado, armería, recolección, embajada, carretera)
        if (targetId) {
          const st = structures.find((s) => s.id === targetId);
          if (st) {
            if (actionId === 'editar') {
              selectStructureForEdit(st);
              logRef.current(
                `🏗 Estructura "${getStructureLabel(st.kind)}" seleccionada desde 1ª persona.`,
                'ok'
              );
              return;
            }
            if (actionId === 'rotar' && isPlayerMovableStructure(st)) {
              st.mesh.rotation.y += Math.PI / 4;
              selectStructureForEdit(st);
              return;
            }
            if (actionId === 'fortificar') {
              apiRef.current?.fortifyRoad(st.id);
              return;
            }
            if (actionId === 'reparar') {
              apiRef.current?.repairRoadEdges(st.id);
              return;
            }
            if (actionId === 'conectar') {
              apiRef.current?.connectRoadToNearest(st.id);
              return;
            }
            if (actionId === 'extraer-aqui') {
              apiRef.current?.orderPlayerNodeGather(undefined, 'J1');
              return;
            }
            if (actionId === 'materiales') {
              unlockCursorForUi();
              setRoadMarketOpen(true);
              return;
            }
            if (actionId === 'cartera-economia') {
              unlockCursorForUi();
              navigateUnifiedMenu('economia', 'cartera', 'Cartera y Contratos desde Mercado');
              return;
            }
            if (actionId === 'abrir-funcion') {
              unlockCursorForUi();
              if (st.kind === 'mercado') setHubInitialTab('mercado');
              else if (st.kind === 'equipo-mejoras-armas') setHubInitialTab('armeria');
              else if (st.kind === 'recoleccion-pura') setHubInitialTab('recoleccion');
              else setHubInitialTab('nucleo');
              setHubOpen(true);
              return;
            }
          }
        }
      },
      teleportTo: (tx, tz, height = 28) => {
        const worldHalf = getWorldHalf();
        fp.flyTarget = null;
        fp.velY = 0;
        fp.posX = Math.max(-worldHalf + 20, Math.min(worldHalf - 20, tx));
        fp.posZ = Math.max(-worldHalf + 20, Math.min(worldHalf - 20, tz));
        const groundFloor = getSolidSurfaceCeiling(fp.posX, fp.posZ, worldHalf, 4.4);
        const finalH = groundFloor + Math.max(2.8, height);
        fp.posY = finalH;
        fp.targetPosY = finalH;
        fp.pitch = -0.32;
        fp.targetPitch = -0.32;
      },
      glideCameraToSweepTarget: (camX, camZ, camY, lookX, lookZ) => {
        const worldHalf = getWorldHalf();
        const clampedCamX = Math.max(-worldHalf + 35, Math.min(worldHalf - 35, camX));
        const clampedCamZ = Math.max(-worldHalf + 35, Math.min(worldHalf - 35, camZ));
        const groundFloor = getSolidSurfaceCeiling(
          clampedCamX,
          clampedCamZ,
          worldHalf,
          4.0
        );
        const safeY = Math.max(groundFloor + 16, camY);
        fp.flyTarget = {
          x: clampedCamX,
          y: safeY,
          z: clampedCamZ,
        };
        fp.targetPosY = safeY;
        const dx = lookX - clampedCamX;
        const dz = lookZ - clampedCamZ;
        const horizDist = Math.max(1, Math.hypot(dx, dz));
        const desiredYaw = Math.atan2(-dx, -dz);
        let deltaYaw = desiredYaw - fp.yaw;
        while (deltaYaw > Math.PI) deltaYaw -= Math.PI * 2;
        while (deltaYaw < -Math.PI) deltaYaw += Math.PI * 2;
        fp.targetYaw = fp.yaw + deltaYaw;
        const targetGround = getSolidSurfaceCeiling(lookX, lookZ, worldHalf, 2.0);
        const desiredPitch = Math.max(
          -0.95,
          Math.min(-0.18, -Math.atan2(safeY - targetGround, horizDist) * 0.92)
        );
        fp.targetPitch = desiredPitch;
        minimapPingRef.current = {
          x: lookX,
          z: lookZ,
          expiresAt: performance.now() + 4200,
        };
      },
      spawnPlayerRandomNode: (professionOverride, actorMode = 'J1') => {
        const worldHalf = getWorldHalf();
        const gender: CharacterGender =
          Math.random() < 0.5 ? 'masculino' : 'femenino';
        const prof =
          professionOverride ??
          PROFESSION_CATALOG[
            Math.floor(Math.random() * PROFESSION_CATALOG.length)
          ].key;
        const x = Math.max(
          -worldHalf + 60,
          Math.min(worldHalf - 60, fp.posX + (Math.random() - 0.5) * 26)
        );
        const z = Math.max(
          -worldHalf + 60,
          Math.min(worldHalf - 60, fp.posZ + (Math.random() - 0.5) * 26)
        );
        const created = spawnNodeInternal(
          gender,
          prof,
          x,
          z,
          nodes.length + 1 + Math.floor(Math.random() * 50)
        );
        if (actorMode === 'J2') {
          created.id = `j2-unit-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
          created.name = `Guerrero J2 (${getProfessionSpec(prof).shortLabel})`;
          assignNodeToPlayerKingdom(created, 'J2');
          created.thought = '🔥 Unidad de Jugador 2 reclutada';
        } else {
          assignNodeToPlayerKingdom(created, 'J1');
        }
        constructionParticles.emitNodeMaterialization(
          created.x,
          created.z,
          actorMode === 'J2' ? 0xf59e0b : 0x22d3ee,
          24
        );
        spawnRtsPing(
          created.x,
          created.z,
          actorMode === 'J2' ? 0xf59e0b : 0x22d3ee
        );
        setSelectedNodeId(created.id);
        setStadiumChampionId((cur) => cur || created.id);
        setPersonalBattleSquadIds((prev) =>
          prev.length < 4 && !prev.includes(created.id)
            ? [...prev, created.id]
            : prev
        );
        applyResourceDeltaRef.current({ alimento: -25, auQ: -20 });
        pushResourceDeltaRef.current(
          'negativo',
          `Reclutamiento (${actorMode}): ${created.name}`,
          '-25 Alim · -20 Au-Q',
          undefined,
          { x: created.x, y: getElev(created.x, created.z) + 3.5, z: created.z }
        );
        logRef.current(
          `🎲 Nodo Aleatorio (${actorMode}) creado: ${created.name} (#${created.cardNumber} · ${getProfessionSpec(created.profession).shortLabel}).`,
          'ok'
        );
      },
      spawnBulkPlayerNodes: (count = 10, professionOverride, actorMode = 'J1') => {
        const worldHalf = getWorldHalf();
        const costAlim = count * 2.5;
        const costAuQ = count * 2.0;
        const res = sciResourcesRef.current;
        if (res.alimento < costAlim || res.auQ < costAuQ) {
          logRef.current(
            `⚠ Recursos insuficientes para reclutar ${count} soldados. Requieres ${costAlim} Alim y ${costAuQ} Au-Q.`,
            'warn'
          );
          pushResourceDeltaRef.current(
            'negativo',
            `Rechazo Reclutamiento x${count}`,
            `Faltan recursos`
          );
          return;
        }
        applyResourceDeltaRef.current({ alimento: -costAlim, auQ: -costAuQ });
        const pkPreview = kingdomsList.find(
          (k) =>
            k.id ===
            (actorMode === 'J2' ? PLAYER2_KINGDOM_ID : PLAYER_KINGDOM_ID)
        );
        const bxP = pkPreview ? pkPreview.centerX : fp.posX;
        const bzP = pkPreview ? pkPreview.centerZ : fp.posZ;
        pushResourceDeltaRef.current(
          'negativo',
          `Reclutamiento Masivo x${count} (${actorMode})`,
          `-${costAlim} Alim · -${costAuQ} Au-Q`,
          undefined,
          { x: bxP, y: getElev(bxP, bzP) + 5, z: bzP }
        );

        const visualUnitsCount = count >= 100 ? 10 : count >= 10 ? 2 : 1;
        const soldiersPerUnit = Math.round(count / visualUnitsCount);

        const pk = kingdomsList.find(
          (k) =>
            k.id ===
            (actorMode === 'J2' ? PLAYER2_KINGDOM_ID : PLAYER_KINGDOM_ID)
        );
        const baseX = pk ? pk.centerX : fp.posX;
        const baseZ = pk ? pk.centerZ : fp.posZ;

        let lastCreatedId = '';
        for (let i = 0; i < visualUnitsCount; i++) {
          const gender: CharacterGender =
            Math.random() < 0.5 ? 'masculino' : 'femenino';
          const prof = professionOverride ?? 'guerrero';
          const angle = (i / visualUnitsCount) * Math.PI * 2;
          const radius = 12 + Math.random() * 10;
          const x = Math.max(
            -worldHalf + 60,
            Math.min(worldHalf - 60, baseX + Math.cos(angle) * radius)
          );
          const z = Math.max(
            -worldHalf + 60,
            Math.min(worldHalf - 60, baseZ + Math.sin(angle) * radius)
          );

          const created = spawnNodeInternal(
            gender,
            prof,
            x,
            z,
            nodes.length + 1 + Math.floor(Math.random() * 100)
          );
          created.name = `Escuadrón x${soldiersPerUnit} (${getProfessionSpec(prof).shortLabel}) [${actorMode}]`;
          if (actorMode === 'J2') {
            created.id = `j2-unit-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 5)}`;
            assignNodeToPlayerKingdom(created, 'J2');
          } else {
            assignNodeToPlayerKingdom(created, 'J1');
          }
          created.squadSize = soldiersPerUnit;
          created.attackPower = (created.attackPower || 15) * soldiersPerUnit;
          created.hp = (created.hp || 100) * Math.min(5, soldiersPerUnit);
          created.thought = `⚔ [EJÉRCITO x${soldiersPerUnit}] Escuadrón (${soldiersPerUnit} soldados)`;
          constructionParticles.emitNodeMaterialization(
            created.x,
            created.z,
            actorMode === 'J2' ? 0xf59e0b : 0x22d3ee,
            18
          );
          lastCreatedId = created.id;
        }
        spawnRtsPing(
          baseX,
          baseZ,
          actorMode === 'J2' ? 0xf59e0b : 0x22d3ee
        );

        if (lastCreatedId) {
          setSelectedNodeId(lastCreatedId);
        }
        logRef.current(
          `⚔ Reclutamiento Masivo Exitoso (${actorMode}): ${count} soldados materializados en ${visualUnitsCount} escuadrones proxy (Ratio 1:${soldiersPerUnit}).`,
          'ok'
        );
        triggerAiKingdomTransmission('bulk_recruit');
      },
      spawnCustomGladiator: ({ name, gender, profession, weaponTier }) => {
        const worldHalf = getWorldHalf();
        const pk = kingdomsList.find((k) => k.id === PLAYER_KINGDOM_ID);
        const baseX = pk ? pk.centerX : fp.posX;
        const baseZ = pk ? pk.centerZ : fp.posZ;
        const x = Math.max(
          -worldHalf + 60,
          Math.min(worldHalf - 60, baseX + (Math.random() - 0.5) * 22)
        );
        const z = Math.max(
          -worldHalf + 60,
          Math.min(worldHalf - 60, baseZ + (Math.random() - 0.5) * 22)
        );
        const created = spawnNodeInternal(
          gender,
          profession,
          x,
          z,
          nodes.length + 1 + Math.floor(Math.random() * 40)
        );
        if (name && name.trim().length > 0) {
          created.name = name.trim().slice(0, 28);
        }
        const safeTier = Math.max(0, Math.min(3, Math.round(weaponTier)));
        if (safeTier > 0) {
          created.weaponLevel = Math.max(created.weaponLevel, safeTier);
          created.attackPower += safeTier * 6;
          created.maxHp += safeTier * 22;
          created.hp = created.maxHp;
        }
        assignNodeToPlayerKingdom(created);
        constructionParticles.emitNodeMaterialization(created.x, created.z, 0x34d399, 24);
        spawnRtsPing(created.x, created.z, 0x34d399);
        setSelectedNodeId(created.id);
        setStadiumChampionId(created.id);
        setPersonalBattleSquadIds((prev) =>
          prev.length < 4 && !prev.includes(created.id)
            ? [...prev, created.id]
            : prev
        );
        const auCost = 30 + safeTier * 25;
        applyResourceDeltaRef.current({ alimento: -25, auQ: -auCost });
        pushResourceDeltaRef.current(
          'negativo',
          `Gladiador Forjado: ${created.name}`,
          `-25 Alim · -${auCost} Au-Q`,
          `${getProfessionSpec(profession).shortLabel} · Arma Nv.${created.weaponLevel}`,
          { x: created.x, y: getElev(created.x, created.z) + 3.5, z: created.z }
        );
        logRef.current(
          `⚔ Gladiador creado en Mi Reino: ${created.name} (#${created.cardNumber} · ${getProfessionSpec(profession).label} · Arma Nv.${created.weaponLevel}).`,
          'ok'
        );
      },
      buyBankNode: (spec) => {
        const worldHalf = getWorldHalf();
        const x = Math.max(
          -worldHalf + 60,
          Math.min(worldHalf - 60, fp.posX + (Math.random() - 0.5) * 20)
        );
        const z = Math.max(
          -worldHalf + 60,
          Math.min(worldHalf - 60, fp.posZ + (Math.random() - 0.5) * 20)
        );
        const created = spawnNodeInternal(
          Math.random() < 0.5 ? 'masculino' : 'femenino',
          spec.profession,
          x,
          z,
          nodes.length + 1
        );
        created.name = spec.name;
        created.bankId = spec.bankId;
        created.cardNumber = spec.cardNumber;
        created.maxHp = spec.maxHp;
        created.hp = spec.maxHp;
        created.attackPower = spec.attackPower;
        created.weaponLevel = spec.weaponLevel;
        created.practicalSkills = [spec.predeterminedSkill, ...created.practicalSkills];
        created.learningLog = [
          `Contratado de ${spec.bankLabel}: ${spec.predeterminedSkill}`,
          ...created.learningLog,
        ];
        assignNodeToPlayerKingdom(created);
        setSelectedNodeId(created.id);
        setPazCoins((c) => Math.max(0, c - spec.coinCost));
        pushResourceDeltaRef.current(
          'negativo',
          `Contratación ${spec.bankLabel}: ${spec.name}`,
          `-${spec.coinCost} Monedas Paz`,
          undefined,
          { x: created.x, y: getElev(created.x, created.z) + 4, z: created.z }
        );
        logRef.current(
          `🏦 Nodo Élite contratado de ${spec.bankLabel}: ${spec.name} (Carta #${spec.cardNumber} · Arma T${spec.weaponLevel} · ${spec.predeterminedSkill}) se unió a Mi Reino.`,
          'ok'
        );
      },
      triggerBankRetaliation: () => {
        bankHostileRef.current = true;
        const pk = kingdomsList.find((k) => k.id === PLAYER_KINGDOM_ID);
        const baseX = pk?.centerX ?? fp.posX;
        const baseZ = pk?.centerZ ?? fp.posZ;
        for (let ei = 0; ei < 6; ei += 1) {
          const ang = (ei / 6) * Math.PI * 2;
          const bankIds: BankId[] = ['banco-munddi', 'banco-paz', 'banco-fe'];
          const bId = bankIds[ei % 3];
          const enforcer = spawnNodeInternal(
            'masculino',
            'guerrero',
            baseX + Math.cos(ang) * 58,
            baseZ + Math.sin(ang) * 58,
            900 + ei
          );
          enforcer.bankId = bId;
          enforcer.isPlayerOwned = false;
          enforcer.isBankEnforcer = true;
          enforcer.name = `Ejecutor ${shortBankName(bId)} X`;
          enforcer.cardNumber = 50;
          enforcer.weaponLevel = 10;
          enforcer.maxHp = 18500;
          enforcer.hp = 18500;
          enforcer.attackPower = 920;
          enforcer.thought = '⚔ ¡Represalia Bancaria Nivel 10!';
          enforcer.innerThought = 'Atentaste contra el poder económico 3× de la Banca.';
          updateNodeSprite(enforcer);
        }
        logRef.current(
          '🚨 ¡ALERTA MÁXIMA! Atentaste contra el poder económico 3× de los Bancos: 6 Ejecutores Bancarios Nivel 10 (18,500 HP) desplegados contra tu Reino.',
          'warn'
        );
      },
      spawnRandomNode: (gender, profession, nearCamera) => {
        const worldHalf = getWorldHalf();
        const { x, z } = nearCamera
          ? {
              x: fp.posX + (Math.random() - 0.5) * 32,
              z: fp.posZ + (Math.random() - 0.5) * 32,
            }
          : randomGlobalCoord(false, worldHalf);
        const created = spawnNodeInternal(
          gender,
          profession,
          Math.max(-worldHalf + 50, Math.min(worldHalf - 50, x)),
          Math.max(-worldHalf + 50, Math.min(worldHalf - 50, z)),
          nodes.length + 1
        );
        assignNodeToPlayerKingdom(created);
        setSelectedNodeId(created.id);
        applyResourceDeltaRef.current({ alimento: -25, auQ: -20 });
        pushResourceDeltaRef.current(
          'negativo',
          `Nuevo Nodo: ${created.name}`,
          '-25 Alim · -20 Au-Q',
          undefined,
          { x: created.x, y: getElev(created.x, created.z) + 3.5, z: created.z }
        );
        logRef.current(
          `Nuevo nodo ${created.name} (#${created.cardNumber} · ${shortBankName(created.bankId)}) unido a Mi Reino en (${Math.round(created.x)}, ${Math.round(created.z)}).`,
          'ok'
        );
      },
      buildPlayerStructure: (kind, customX, customZ, actorMode = 'J1') => {
        if (isInstitutionalBankKind(kind)) return;
        const worldHalf = getWorldHalf();
        let bx =
          typeof customX === 'number'
            ? customX
            : fp.posX - Math.sin(fp.yaw) * 18;
        let bz =
          typeof customZ === 'number'
            ? customZ
            : fp.posZ - Math.cos(fp.yaw) * 18;
        bx = Math.max(-worldHalf + 60, Math.min(worldHalf - 60, bx));
        bz = Math.max(-worldHalf + 60, Math.min(worldHalf - 60, bz));
        for (let step = 0; step < 12 && !validateStructureSpot(bx, bz); step += 1) {
          const ang = (step / 12) * Math.PI * 2;
          bx += Math.cos(ang) * 28;
          bz += Math.sin(ang) * 28;
        }
        const created = spawnStructureAt(
          kind,
          bx,
          bz,
          actorMode === 'J2' ? PLAYER2_KINGDOM_ID : 'player',
          actorMode === 'J2' ? 'Jugador 2' : 'Jugador 1',
          actorMode === 'J2' ? 'banco-paz' : 'banco-munddi'
        );
        if (created) {
          const buildCost =
            kind === 'carretera'
              ? { madera: -15, minerales: -10, auQ: -10 }
              : kind === 'embajada'
                ? { madera: -60, minerales: -45, auQ: -50, cry: -15 }
                : { madera: -35, minerales: -25, auQ: -20 };
          const costText =
            kind === 'carretera'
              ? '-15 Madera · -10 Minerales · -10 Au-Q'
              : kind === 'embajada'
                ? '-60 Madera · -45 Minerales · -50 Au-Q · -15 Cry'
                : '-35 Madera · -25 Minerales · -20 Au-Q';
          applyResourceDeltaRef.current(buildCost);
          pushResourceDeltaRef.current(
            'negativo',
            `Construcción realizada · ${getStructureLabel(kind)}`,
            costText,
            undefined,
            { x: created.x, y: getElev(created.x, created.z) + 5, z: created.z }
          );
          selectStructureForEdit(created);
          logRef.current(
            `🏗 (${actorMode}) Obra ${getStructureLabel(kind)} construida y seleccionada en (${Math.round(bx)}, ${Math.round(bz)}).`,
            'ok'
          );
        }
      },
      autoArrangePlayerKingdom: (actorMode = 'J1') => {
        const targetId = getKingdomIdForSlot(actorMode);
        const playerStructs = structures.filter((st) =>
          isStructureOwnedBySlot(st, actorMode)
        );
        if (playerStructs.length === 0) {
          logRef.current(
            `Aún no tienes estructuras construidas para ${actorMode}. Construye un Mercado, Armería, Acopio o Carretera.`,
            'info'
          );
          return;
        }
        const pk = kingdomsList.find((k) => k.id === targetId);
        let anchorX = pk ? pk.centerX : fp.posX;
        let anchorZ = pk ? pk.centerZ : fp.posZ;
        if (!validateStructureSpot(anchorX, anchorZ) || Math.hypot(anchorX, anchorZ) < 42) {
          anchorX = 0;
          anchorZ = 56;
          for (let a = 0; a < 16 && !validateStructureSpot(anchorX, anchorZ); a += 1) {
            const ang = (a / 16) * Math.PI * 2;
            anchorX = Math.cos(ang) * 68;
            anchorZ = Math.sin(ang) * 68;
          }
        }

        const kindWeight: Record<string, number> = {
          embajada: 0,
          mercado: 1,
          'equipo-mejoras-armas': 2,
          'recoleccion-pura': 3,
          carretera: 4,
        };
        const ordered = [...playerStructs].sort(
          (a, b) => (kindWeight[a.kind] ?? 9) - (kindWeight[b.kind] ?? 9)
        );
        ordered.forEach((st, idx) => {
          const ring = Math.floor(idx / 6);
          const posInRing = idx % 6;
          const totalInRing = Math.min(6, ordered.length - ring * 6);
          const ang = (posInRing / Math.max(1, totalInRing)) * Math.PI * 2;
          const radius = 20 + ring * 18;
          let tx = anchorX + Math.cos(ang) * radius;
          let tz = anchorZ + Math.sin(ang) * radius;
          for (let shift = 0; shift < 8 && !validateStructureSpot(tx, tz); shift += 1) {
            tx += Math.cos(ang + shift * 0.5) * 22;
            tz += Math.sin(ang + shift * 0.5) * 22;
          }
          st.x = tx;
          st.z = tz;
          st.mesh.position.set(tx, 0, tz);
          st.beaconMesh.position.set(tx, 0, tz);
          st.mesh.rotation.y = Math.atan2(anchorX - tx, anchorZ - tz);
            const sp = strategicPoints.find((p) => p.id === `sp-${st.id}`);
            if (sp) {
              sp.x = tx;
              sp.z = tz;
            }
            if (selectedStructureIdRef.current === st.id) {
              selectStructureForEdit(st);
            }
          });
        structureGrid.insertAll(structures);
        rebuildRoadConnections();
        fp.flyTarget = {
          x: anchorX,
          y: 62,
          z: anchorZ + 52,
        };
        fp.targetPosY = 62;
        fp.targetPitch = -0.82;
        minimapPingRef.current = {
          x: anchorX,
          z: anchorZ,
          expiresAt: performance.now() + 2600,
        };
        logRef.current(
          `🏛 ${ordered.length} estructuras de Mi Reino ordenadas en ciudadela simétrica alrededor de (${Math.round(anchorX)}, ${Math.round(anchorZ)}).`,
          'ok'
        );
      },
      connectRoadToNearest: (structureId) => {
        const anchorRoad = structureId
          ? structures.find((s) => s.id === structureId && s.kind === 'carretera')
          : structures
              .filter((s) => s.kind === 'carretera' && isPlayerMovableStructure(s))
              .sort(
                (a, b) =>
                  Math.hypot(a.x - fp.posX, a.z - fp.posZ) -
                  Math.hypot(b.x - fp.posX, b.z - fp.posZ)
              )[0];

        const baseX = anchorRoad ? anchorRoad.x : fp.posX;
        const baseZ = anchorRoad ? anchorRoad.z : fp.posZ;

        const targetCandidates: {
          x: number;
          z: number;
          label: string;
          isMarket?: boolean;
        }[] = [
          ...structures
            .filter((s) => s.kind === 'mercado')
            .map((mk) => ({
              x: mk.x,
              z: mk.z,
              label: `Mercado (${mk.ownerName})`,
              isMarket: true,
            })),
          ...kingdomsList.map((kd) => ({
            x: kd.centerX,
            z: kd.centerZ,
            label: kd.name,
          })),
          ...nodes
            .filter((n) => !n.isFallen && n.respawnTimer <= 0)
            .map((n) => ({
              x: n.x,
              z: n.z,
              label: n.name,
            })),
        ].filter((t) => Math.hypot(t.x - baseX, t.z - baseZ) > 16);

        if (targetCandidates.length === 0) {
          logRef.current(
            '🛣 No hay nodos, mercados o reinos disponibles en el mapa para enlazar todavía.',
            'info'
          );
          return;
        }

        const preferMarket = Boolean(!anchorRoad || !anchorRoad.isFunctional);
        targetCandidates.sort((a, b) => {
          const da = Math.hypot(a.x - baseX, a.z - baseZ);
          const db = Math.hypot(b.x - baseX, b.z - baseZ);
          if (preferMarket && Boolean(a.isMarket) !== Boolean(b.isMarket)) {
            if (a.isMarket && da < 720) return -1;
            if (b.isMarket && db < 720) return 1;
          }
          return da - db;
        });
        const bestTarget = targetCandidates[0];
        const dist = Math.hypot(bestTarget.x - baseX, bestTarget.z - baseZ);
        const stepRatio = dist > 180 ? 150 / dist : 0.55;
        let rx = baseX + (bestTarget.x - baseX) * stepRatio;
        let rz = baseZ + (bestTarget.z - baseZ) * stepRatio;
        for (let step = 0; step < 10 && !validateStructureSpot(rx, rz); step += 1) {
          const ang = (step / 10) * Math.PI * 2;
          rx += Math.cos(ang) * 24;
          rz += Math.sin(ang) * 24;
        }
        const worldHalf = getWorldHalf();
        rx = Math.max(-worldHalf + 60, Math.min(worldHalf - 60, rx));
        rz = Math.max(-worldHalf + 60, Math.min(worldHalf - 60, rz));

        const created = spawnStructureAt(
          'carretera',
          rx,
          rz,
          'player',
          'Jugador',
          'banco-munddi'
        );
        if (created) {
          created.mesh.rotation.y = Math.atan2(
            bestTarget.x - rx,
            bestTarget.z - rz
          );
          applyResourceDeltaRef.current({ madera: -15, minerales: -10, auQ: -10 });
          pushResourceDeltaRef.current(
            'negativo',
            `Enlace Carretera → ${bestTarget.label}`,
            '-15 Madera · -10 Minerales · -10 Au-Q',
            undefined,
            { x: created.x, y: getElev(created.x, created.z) + 4, z: created.z }
          );
          rebuildRoadConnections();
          selectStructureForEdit(created);
          minimapPingRef.current = {
            x: rx,
            z: rz,
            expiresAt: performance.now() + 2400,
          };
          logRef.current(
            `🛣 Tramo de Carretera con Peaje enlazado hacia "${bestTarget.label}" en (${Math.round(rx)}, ${Math.round(rz)}). (+5 Vel · Peaje automático al dueño).`,
            'ok'
          );
        }
      },
      rotateSelectedStructure: () => {
        const sid = selectedStructureIdRef.current;
        if (!sid) return;
        const target = structures.find((s) => s.id === sid);
        if (!target || !isPlayerMovableStructure(target)) return;
        target.mesh.rotation.y += Math.PI / 4;
        selectStructureForEdit(target);
        emitWorldFloatingToastRef.current(
          'mixto',
          `${getStructureLabel(target.kind)} rotado`,
          `${Math.round(((target.mesh.rotation.y * 180) / Math.PI) % 360)}°`,
          { x: target.x, y: getElev(target.x, target.z) + 4.5, z: target.z }
        );
      },
      clearSelectedStructure: () => {
        selectionRingMesh.visible = false;
        setSelectedStructure(null);
      },
      renameNode: (id, nextName) => {
        const clean = nextName.trim().slice(0, 18);
        if (!clean) return;
        const target = nodes.find((n) => n.id === id);
        if (!target) return;
        if (!target.isPlayerOwned) {
          logRef.current(
            '⚠ Los nodos repartidos por el Sistema no pueden ser renombrados ni controlados.',
            'warn'
          );
          return;
        }
        target.name = clean;
        updateNodeSprite(target);
      },
      triggerGlobalSkirmish: () => {
        let ignited = 0;
        for (const a of nodes) {
          if (a.respawnTimer > 0) continue;
          let closestEnemy: GlobalCharacterNode | null = null;
          let bestDist = 450 * 450;
          for (const b of nodes) {
            if (
              a.id === b.id ||
              b.respawnTimer > 0 ||
              (a.kingdomId && a.kingdomId === b.kingdomId) ||
              (!a.kingdomId && a.bankId === b.bankId)
            ) {
              continue;
            }
            const d2 = (a.x - b.x) ** 2 + (a.z - b.z) ** 2;
            if (d2 < bestDist) {
              bestDist = d2;
              closestEnemy = b;
            }
          }
          if (closestEnemy) {
            a.diplomacyMap[closestEnemy.id] = 'enemigo';
            closestEnemy.diplomacyMap[a.id] = 'enemigo';
            a.combatTargetId = closestEnemy.id;
            a.action = 'atacando';
            a.thought = `⚔ ¡Asalto contra ${closestEnemy.name}!`;
            a.innerThought = `No habrá tregua hasta superar a ${closestEnemy.name}.`;
            ignited += 1;
          }
        }
        logRef.current(
          `Escaramuza táctica activada: ${ignited} nodos iniciaron combate.`,
          'warn'
        );
      },
      triggerHadronStrike: () => {
        let hits = 0;
        for (const n of nodes) {
          if (n.respawnTimer > 0) continue;
          const d2 = (n.x - fp.posX) ** 2 + (n.z - fp.posZ) ** 2;
          if (d2 < 140 * 140) {
            spawnClashVisual(n.x, n.z, 0xf43f5e);
            n.hp = Math.max(10, n.hp - 48);
            hits += 1;
          }
        }
        logRef.current(
          `⚡ Colisionador de Hadrones Táctico activado (${hits} objetivos alcanzados).`,
          'warn'
        );
      },
      repairWithNanogels: () => {
        let healed = 0;
        for (const n of nodes) {
          if (n.respawnTimer <= 0 && n.hp < n.maxHp) {
            n.hp = n.maxHp;
            healed += 1;
          }
        }
        logRef.current(
          `🧬 Nanogeles de Memoria aplicados: ${healed} nodos restaurados al 100% HP.`,
          'ok'
        );
      },
      formKingdomNow: () => {
        const pool = nodes.filter(
          (n) => !n.kingdomId && n.respawnTimer <= 0
        );
        if (pool.length < 9) {
          logRef.current(
            `Se requieren al menos 9 nodos sin reino para fundar un Reino (disponibles: ${pool.length}).`,
            'warn'
          );
          return;
        }
        const founder = [...pool].sort(
          (a, b) => b.cardNumber - a.cardNumber
        )[0];
        const cohort = [...pool]
          .filter((x) => x.id !== founder.id)
          .sort(
            (a, b) =>
              Math.hypot(a.x - founder.x, a.z - founder.z) -
              Math.hypot(b.x - founder.x, b.z - founder.z)
          )
          .slice(0, 8);
        const created = foundKingdomFromCoalition(founder, [
          founder,
          ...cohort,
        ]);
        setSelectedKingdomId(created.id);
      },
      delegateStadiumOrder: (kingdomId, subordinateId, stadiumId) => {
        if (!isHumanPlayerKingdomId(kingdomId)) {
          logRef.current('⚠ Solo puedes delegar órdenes a nodos de Jugador 1 o Jugador 2.', 'warn');
          return;
        }
        const kingdom = kingdomsList.find((k) => k.id === kingdomId);
        if (!kingdom) return;
        const slot: 'J1' | 'J2' = kingdomId === PLAYER2_KINGDOM_ID ? 'J2' : 'J1';
        const targetStadium =
          FULL_STADIUM_CATALOG.find((s) => s.id === stadiumId) ??
          FULL_STADIUM_CATALOG[0];

        const targets = getNodesForSlot(slot, true).filter(
          (n) => n.kingdomRank !== 'rey' && (subordinateId === 'ALL' || n.id === subordinateId)
        );
        for (const sub of targets) {
          const jitterX = (Math.random() - 0.5) * 14;
          const jitterZ = (Math.random() - 0.5) * 14;
          sub.combatTargetId = null;
          sub.delegatedOrder = {
            type: 'estadio',
            label: `Luchar en ${targetStadium.name}`,
            targetX: targetStadium.x + jitterX,
            targetZ: targetStadium.z + jitterZ,
            stadiumId: targetStadium.id,
            issuedByKing: kingdom.kingName,
            expiresAt: performance.now() / 1000 + 45,
          };
          sub.targetX = targetStadium.x + jitterX;
          sub.targetZ = targetStadium.z + jitterZ;
          sub.action = 'atacando';
          sub.thought = `🏟 Orden Real: ${targetStadium.name}`;
          sub.innerThought = `El Rey ${kingdom.kingName} me envía a luchar en ${targetStadium.name} por recursos y Dones.`;
          recordLearning(
            sub,
            `Enviado por Rey ${kingdom.kingName} al ${targetStadium.name}`
          );
          updateNodeSprite(sub);
        }
        logRef.current(
          `👑 Rey ${kingdom.kingName} (${kingdom.name}) envió a ${targets.length} subordinados a luchar en ${targetStadium.name}.`,
          'ok'
        );
      },
      delegateAttackOrder: (kingdomId, subordinateId, targetNodeId) => {
        if (!isHumanPlayerKingdomId(kingdomId)) {
          logRef.current('⚠ Solo puedes delegar órdenes a nodos de Jugador 1 o Jugador 2.', 'warn');
          return;
        }
        const slot: 'J1' | 'J2' = kingdomId === PLAYER2_KINGDOM_ID ? 'J2' : 'J1';
        const kingdom = kingdomsList.find((k) => k.id === kingdomId);
        const enemy =
          nodes.find((n) => n.id === targetNodeId && n.kingdomId !== kingdomId && n.respawnTimer <= 0) ??
          nodes.find(
            (n) => n.kingdomId !== kingdomId && n.respawnTimer <= 0
          );
        if (!kingdom || !enemy) return;

        const targets = getNodesForSlot(slot, true).filter(
          (n) => n.kingdomRank !== 'rey' && (subordinateId === 'ALL' || n.id === subordinateId)
        );
        for (const sub of targets) {
          sub.diplomacyMap[enemy.id] = 'enemigo';
          sub.combatTargetId = enemy.id;
          sub.delegatedOrder = {
            type: 'atacar',
            label: `Atacar a ${enemy.name}`,
            targetX: enemy.x,
            targetZ: enemy.z,
            targetNodeId: enemy.id,
            issuedByKing: kingdom.kingName,
            expiresAt: performance.now() / 1000 + 45,
          };
          sub.action = 'atacando';
          sub.thought = `⚔ Orden Real vs ${enemy.name}`;
          sub.innerThought = `Cumplo la ofensiva ordenada por ${kingdom.kingName}.`;
          recordLearning(
            sub,
            `Ofensiva real ordenada contra ${enemy.name} (#${enemy.cardNumber})`
          );
          updateNodeSprite(sub);
        }
        logRef.current(
          `⚔ Rey ${kingdom.kingName} (${kingdom.name}) envió a ${targets.length} subordinados a atacar a ${enemy.name}.`,
          'warn'
        );
      },
      stageStadiumChallenge: ({
        stadiumId,
        mode,
        opponentKind,
        allyIds,
        rivalIds,
        tacticalOrder = 'equilibrada',
      }) => {
        const stSpec =
          FULL_STADIUM_CATALOG.find((s) => s.id === stadiumId) ??
          FULL_STADIUM_CATALOG[0];

        setAllStadiumInteriors(stSpec.id);
        setFollowingNodeId(null);
        fp.flyTarget = null;

        const allyNodes = allyIds
          .map((id) => nodes.find((n) => n.id === id && n.respawnTimer <= 0))
          .filter((n): n is GlobalCharacterNode => Boolean(n));
        const rivalNodes = rivalIds
          .map((id) => nodes.find((n) => n.id === id && n.respawnTimer <= 0))
          .filter((n): n is GlobalCharacterNode => Boolean(n));

        const qArmorTier = bonusesRef.current.armorTier;

        allyNodes.forEach((ally, idx) => {
          const zOffset =
            allyNodes.length > 1
              ? (idx - (allyNodes.length - 1) / 2) * 4.5
              : 0;
          const loadout = selectPreferredBattleLoadout({
            profession: ally.profession,
            personalityKey: ally.personality.key,
            preferredResource: ally.preferredResource,
            weaponLevel: ally.weaponLevel,
            armorTier: qArmorTier,
            donesCollected: ally.donesCollected,
          });
          ally.weaponLevel = Math.max(ally.weaponLevel, loadout.weaponTier);
          if (tacticalOrder === 'ofensiva') {
            ally.attackPower = Math.max(ally.attackPower, Math.round(ally.attackPower * 1.15));
          } else if (tacticalOrder === 'defensiva') {
            ally.hp = Math.min(ally.maxHp, ally.hp + Math.round(ally.maxHp * 0.2));
          } else if (tacticalOrder === 'cuantica') {
            ally.weaponLevel = Math.max(ally.weaponLevel, loadout.weaponTier + 1);
          }
          ally.x = stSpec.x - 9;
          ally.z = stSpec.z + zOffset;
          ally.rotY = Math.PI / 2;
          ally.targetX = stSpec.x - 3;
          ally.targetZ = stSpec.z + zOffset;
          syncBoundRigImmediate(ally);
          ally.action = 'atacando';
          ally.actionTimer = 8;
          ally.combatTargetId = rivalNodes[idx % Math.max(1, rivalNodes.length)]?.id ?? null;
          const orderTag =
            tacticalOrder === 'ofensiva'
              ? 'Asalto'
              : tacticalOrder === 'defensiva'
                ? 'Guardia'
                : tacticalOrder === 'cuantica'
                  ? 'Aéter'
                  : 'Equil.';
          ally.thought = `⚔ [${orderTag}] ${loadout.weaponName}`;
          ally.innerThought = `${loadout.preferenceReason} Orden táctica: ${orderTag}.`;
          recordLearning(
            ally,
            `Ingresó a ${stSpec.name} (${mode.toUpperCase()} · ${orderTag}) con ${loadout.weaponName}`
          );
          updateNodeSprite(ally);
        });

        rivalNodes.forEach((rival, idx) => {
          const zOffset =
            rivalNodes.length > 1
              ? (idx - (rivalNodes.length - 1) / 2) * 4.5
              : 0;
          const rLoadout = selectPreferredBattleLoadout({
            profession: rival.profession,
            personalityKey: rival.personality.key,
            preferredResource: rival.preferredResource,
            weaponLevel: rival.weaponLevel,
            armorTier: qArmorTier,
            donesCollected: rival.donesCollected,
          });
          rival.weaponLevel = Math.max(rival.weaponLevel, rLoadout.weaponTier);
          rival.x = stSpec.x + 9;
          rival.z = stSpec.z + zOffset;
          rival.rotY = -Math.PI / 2;
          rival.targetX = stSpec.x + 3;
          rival.targetZ = stSpec.z + zOffset;
          syncBoundRigImmediate(rival);
          rival.action = 'atacando';
          rival.actionTimer = 8;
          rival.combatTargetId = allyNodes[idx % Math.max(1, allyNodes.length)]?.id ?? null;
          rival.thought =
            mode === 'grupo'
              ? `🛡 ${rLoadout.weaponName} en ${stSpec.name}`
              : `⚔ ${rLoadout.weaponName}`;
          rival.innerThought = `${rLoadout.preferenceReason}`;
          for (const ally of allyNodes) {
            ally.diplomacyMap[rival.id] = 'enemigo';
            rival.diplomacyMap[ally.id] = 'enemigo';
          }
          recordLearning(
            rival,
            `Desafiado en cámara formal de ${stSpec.name} (${rLoadout.weaponName})`
          );
          updateNodeSprite(rival);
        });

        const lead = allyNodes[0];
        const enemyAnchorX = rivalNodes[0]?.x ?? stSpec.x + 9;
        const enemyAnchorZ = rivalNodes[0]?.z ?? stSpec.z;
        const startX = lead ? lead.x : stSpec.x - 9;
        const startZ = lead ? lead.z : stSpec.z;
        const lookYaw = Math.atan2(-(enemyAnchorX - startX), -(enemyAnchorZ - startZ));
        if (combatCameraModeRef.current === 'sobre-combatiente') {
          fp.posX = startX + Math.sin(lookYaw) * 7.6;
          fp.posZ = startZ + Math.cos(lookYaw) * 7.6;
          fp.posY = 6.6;
          fp.pitch = -0.34;
          fp.targetPitch = -0.34;
        } else {
          fp.posX = startX - Math.sin(lookYaw) * 0.6;
          fp.posZ = startZ - Math.cos(lookYaw) * 0.6;
          fp.posY = 2.65;
          fp.pitch = -0.05;
          fp.targetPitch = -0.05;
        }
        fp.yaw = lookYaw;
        fp.targetYaw = lookYaw;

        spawnClashVisual(stSpec.x, stSpec.z, stSpec.accentHex);
      },
      completeStadiumVictory: (
        stadiumId,
        victorName,
        scaleFactor,
        allyIds,
        rivalIds,
        activeBet
      ) => {
        const stSpec =
          FULL_STADIUM_CATALOG.find((s) => s.id === stadiumId) ??
          FULL_STADIUM_CATALOG[0];

        const allyNodes = (allyIds ?? [])
          .map((id) => nodes.find((n) => n.id === id))
          .filter((n): n is GlobalCharacterNode => Boolean(n));
        const rivalNodes = (rivalIds ?? [])
          .map((id) => nodes.find((n) => n.id === id))
          .filter((n): n is GlobalCharacterNode => Boolean(n));

        if (rivalNodes.length > 0) {
          const leadAlly = allyNodes[0];
          const killerKingdom = leadAlly?.kingdomId
            ? (kingdomsList.find((k) => k.id === leadAlly.kingdomId)?.name ??
              'Reino Desafiante')
            : victorName;
          for (const rival of rivalNodes) {
            markNodeAsFallen(
              rival,
              allyNodes[0]?.id ?? null,
              victorName,
              killerKingdom
            );
            updateNodeSprite(rival);
          }
        }

        const hasPlayerUnit = allyNodes.some((a) => a.isPlayerOwned);
        playSfxArenaFanfare();
        awardStadiumVictory(
          stSpec,
          victorName,
          hasPlayerUnit ? scaleFactor : Math.max(0.55, scaleFactor * 0.6)
        );
        resolveStadiumWinnerOutside({
          stadiumSpec: stSpec,
          winners: allyNodes,
          losers: rivalNodes,
          scaleFactor,
          winningSide: 'ally',
          fallbackWinnerName: victorName,
          activeBet,
          isAutonomousNpc: false,
        });
      },
      closeAllStadiumInteriors: () => {
        setAllStadiumInteriors(null);
      },
      equipNodeWeapon: (nodeId, weaponTier, doublePriceInside) => {
        const target = nodes.find((n) => n.id === nodeId);
        if (!target) return;
        target.weaponLevel = Math.max(target.weaponLevel, weaponTier);
        const wSpec = SCIENTIFIC_WEAPONS.find((w) => w.tier === weaponTier);
        target.thought = `🔫 Armado: ${wSpec?.name ?? `Nivel ${weaponTier}`}`;
        target.innerThought = doublePriceInside
          ? `Adquirí arma dentro del Estadio (2×) listo para combatir.`
          : `Equipado por vendedores exteriores (1×) antes de ingresar.`;
        recordLearning(
          target,
          `Equipó ${wSpec?.name ?? `Arma T${weaponTier}`} (${doublePriceInside ? 'Estadio 2×' : 'Exterior 1×'})`
        );
        updateNodeSprite(target);
      },
      enterStadiumAsSpectator: (
        stadiumId,
        challengerId,
        targetId,
        tacticalOrder = 'equilibrada',
        bet = null
      ) => {
        const stSa =
          stadiumArenas.find((s) => s.spec.id === stadiumId) ?? stadiumArenas[0];
        if (!stSa) return;
        const stSpec = stSa.spec;
        setAllStadiumInteriors(stSpec.id);
        fp.posX = stSpec.x;
        fp.posZ = stSpec.z + stSa.parts.rzInner * 1.12;
        fp.posY = 8.4;
        fp.yaw = 0;
        fp.targetYaw = 0;
        fp.pitch = -0.22;
        fp.targetPitch = -0.22;
        fp.flyTarget = null;
        setFollowingNodeId(null);

        const ally =
          nodes.find(
            (n) => n.id === challengerId && !n.isFallen && n.respawnTimer <= 0
          ) ??
          nodes.find(
            (n) => n.profession === 'guerrero' && !n.isFallen && n.respawnTimer <= 0
          ) ??
          nodes.find((n) => !n.isFallen && n.respawnTimer <= 0);
        const enemy =
          nodes.find(
            (n) =>
              n.id === targetId &&
              n.id !== ally?.id &&
              !n.isFallen &&
              n.respawnTimer <= 0
          ) ??
          nodes.find(
            (n) =>
              n.id !== ally?.id &&
              !n.isPlayerOwned &&
              n.profession === 'guerrero' &&
              !n.isFallen &&
              n.respawnTimer <= 0
          ) ??
          nodes.find(
            (n) =>
              n.id !== ally?.id &&
              !n.isPlayerOwned &&
              !n.isFallen &&
              n.respawnTimer <= 0
          ) ??
          nodes.find((n) => n.id !== ally?.id && !n.isFallen && n.respawnTimer <= 0);

        const stadiumRewardAuQ = Math.max(
          140,
          Math.round(stSpec.rewards.auQ * (1 + stSpec.tier * 0.25))
        );

        if (ally && enemy) {
          ally.x = stSpec.x - 8;
          ally.z = stSpec.z;
          ally.rotY = Math.PI / 2;
          ally.hp = Math.max(ally.hp, Math.round(ally.maxHp * 0.85));
          if (tacticalOrder === 'ofensiva') {
            ally.attackPower = Math.round(ally.attackPower * 1.2);
          } else if (tacticalOrder === 'defensiva') {
            ally.maxHp = Math.round(ally.maxHp * 1.22);
            ally.hp = ally.maxHp;
          } else if (tacticalOrder === 'cuantica') {
            ally.weaponLevel = Math.max(ally.weaponLevel + 1, 2);
            ally.attackPower = Math.round(ally.attackPower * 1.12);
          }
          syncBoundRigImmediate(ally);
          ally.diplomacyMap[enemy.id] = 'enemigo';
          ally.combatTargetId = enemy.id;
          ally.action = 'atacando';
          ally.actionTimer = 14;
          ally.thought = `⚔ ${tacticalOrder.toUpperCase()} en ${stSpec.name}`;

          enemy.x = stSpec.x + 8;
          enemy.z = stSpec.z;
          enemy.rotY = -Math.PI / 2;
          enemy.hp = Math.max(enemy.hp, Math.round(enemy.maxHp * 0.85));
          syncBoundRigImmediate(enemy);
          enemy.diplomacyMap[ally.id] = 'enemigo';
          enemy.combatTargetId = ally.id;
          enemy.action = 'atacando';
          enemy.actionTimer = 14;
          enemy.thought = `⚔ Duelo ante gradas`;

          updateNodeSprite(ally);
          updateNodeSprite(enemy);
          spawnClashVisual(stSpec.x, stSpec.z, stSpec.accentHex);

          setSpectatorSession({
            stadiumId: stSpec.id,
            stadiumName: stSpec.name,
            allyId: ally.id,
            enemyId: enemy.id,
            allyName: `${ally.name} #${ally.cardNumber}`,
            enemyName: `${enemy.name} #${enemy.cardNumber}`,
            allyHp: Math.round(ally.hp),
            allyMaxHp: ally.maxHp,
            enemyHp: Math.round(enemy.hp),
            enemyMaxHp: enemy.maxHp,
            allyBalance: Math.round(ally.auQBalance),
            enemyBalance: Math.round(enemy.auQBalance),
            tacticalOrder,
            bet,
            stadiumRewardAuQ,
          });
        } else {
          const bankDuels = [
            ['Campeón Banco Munddi', 'Campeón Banco Paz'],
            ['Campeón Banco Paz', 'Campeón Banco Fe'],
            ['Campeón Banco Fe', 'Campeón Banco Munddi'],
          ];
          const pair = bankDuels[stSpec.tier % bankDuels.length];
          spawnClashVisual(stSpec.x, stSpec.z, stSpec.accentHex);
          setSpectatorSession({
            stadiumId: stSpec.id,
            stadiumName: stSpec.name,
            allyId: '',
            enemyId: '',
            allyName: pair[0],
            enemyName: pair[1],
            allyHp: 1200,
            allyMaxHp: 1200,
            enemyHp: 1200,
            enemyMaxHp: 1200,
            allyBalance: 320,
            enemyBalance: 320,
            tacticalOrder,
            bet,
            stadiumRewardAuQ,
          });
        }
      },
      commandSpectatorGladiator: (order) => {
        const sp = spectatorSessionRef.current;
        if (!sp || !sp.allyId || !sp.enemyId) return;
        const stSa =
          stadiumArenas.find((s) => s.spec.id === sp.stadiumId) ?? stadiumArenas[0];
        const ally = nodes.find((n) => n.id === sp.allyId && !n.isFallen);
        const enemy = nodes.find((n) => n.id === sp.enemyId && !n.isFallen);
        if (!ally || !enemy || !stSa) return;

        if (order === 'golpe-aeter') {
          const burstDmg = Math.max(
            18,
            Math.round(ally.attackPower * (1 + ally.weaponLevel * 0.35) * 1.35)
          );
          enemy.hp = Math.max(0, enemy.hp - burstDmg);
          ally.damageDealt += burstDmg;
          ally.thought = `⚡ ¡Golpe Aéter -${burstDmg} HP!`;
          spawnClashVisual(enemy.x, enemy.z, 0x38bdf8);
          updateNodeSprite(ally);
          if (enemy.hp <= 0) {
            const attackerKingdom = ally.kingdomId
              ? (kingdomsList.find((k) => k.id === ally.kingdomId)?.name ??
                'Arena')
              : shortBankName(ally.bankId);
            markNodeAsFallen(
              enemy,
              ally.id,
              `${ally.name} #${ally.cardNumber}`,
              attackerKingdom
            );
            resolveStadiumWinnerOutside({
              stadiumSpec: stSa.spec,
              winners: [ally],
              losers: [enemy],
              scaleFactor: 1.0,
              winningSide: 'ally',
              activeBet: sp.bet,
              isAutonomousNpc: false,
            });
            return;
          }
          setSpectatorSession((prev) =>
            prev
              ? {
                  ...prev,
                  allyHp: Math.round(ally.hp),
                  enemyHp: Math.round(enemy.hp),
                }
              : null
          );
          return;
        }

        if (order === 'defensiva') {
          ally.hp = Math.min(
            ally.maxHp,
            Math.round(ally.hp + ally.maxHp * 0.12)
          );
          ally.thought = `🛡 Orden: Guardia (+HP)`;
        } else if (order === 'ofensiva') {
          ally.attackCooldown = 0;
          ally.attackPower += 3;
          ally.thought = `⚔ Orden: Asalto (+ATK)`;
        } else if (order === 'cuantica') {
          ally.weaponLevel = Math.max(ally.weaponLevel, 2);
          ally.attackPower += 2;
          ally.thought = `⚡ Orden: Pulso Aéter`;
        } else {
          ally.thought = `⚖ Orden: Equilibrada`;
        }
        ally.combatTargetId = enemy.id;
        ally.action = 'atacando';
        updateNodeSprite(ally);
        setSpectatorSession((prev) =>
          prev
            ? {
                ...prev,
                tacticalOrder: order,
                allyHp: Math.round(ally.hp),
                enemyHp: Math.round(enemy.hp),
              }
            : null
        );
      },
      exitSpectatorThroughDoor: (stadiumId) => {
        const stSa =
          stadiumArenas.find((s) => s.spec.id === stadiumId) ?? stadiumArenas[0];
        if (stSa) {
          fp.posX = stSa.spec.x;
          fp.posZ = stSa.spec.z + stSa.parts.rzOuter + 14;
          fp.posY = 10.5;
          fp.yaw = 0;
          fp.targetYaw = 0;
          fp.pitch = -0.18;
          fp.targetPitch = -0.18;
        }
        setAllStadiumInteriors(null);
        setSpectatorSession(null);
      },
      forfeitGladiator: (allyIds, stadiumId, killerName, killerId, activeBet) => {
        const stSpec =
          FULL_STADIUM_CATALOG.find((s) => s.id === stadiumId) ??
          FULL_STADIUM_CATALOG[0];
        const losers: GlobalCharacterNode[] = [];
        for (const id of allyIds) {
          const g = nodes.find((n) => n.id === id);
          if (!g) continue;
          losers.push(g);
          g.weaponLevel = 0;
          g.x = stSpec.x;
          g.z = stSpec.z;
          markNodeAsFallen(
            g,
            killerId ?? null,
            killerName ?? stSpec.guardianName,
            stSpec.name
          );
        }
        const killerNode = killerId
          ? nodes.find((n) => n.id === killerId && !n.isFallen)
          : undefined;
        resolveStadiumWinnerOutside({
          stadiumSpec: stSpec,
          winners: killerNode ? [killerNode] : [],
          losers,
          scaleFactor: 1.0,
          winningSide: 'enemy',
          fallbackWinnerName: killerName ?? stSpec.guardianName,
          activeBet,
          isAutonomousNpc: false,
        });
      },
      reincarnateFallenNode: (fallenId, fountainId) => {
        const fallen = nodes.find((n) => n.id === fallenId && n.isFallen);
        const fEnt =
          fountains.find((f) => f.spec.id === fountainId) ?? fountains[0];
        if (!fallen || !fEnt) return;
        performReincarnationInternal(fallen, fEnt, false);
      },
      pursueVengeance: (vendettaId) => {
        const vIdx = vendettasList.findIndex((v) => v.id === vendettaId);
        if (vIdx < 0) return;
        const v = vendettasList[vIdx];
        const victim = nodes.find((n) => n.id === v.victimId && !n.isFallen);
        const killer = v.killerId
          ? nodes.find((n) => n.id === v.killerId && !n.isFallen && n.respawnTimer <= 0)
          : undefined;
        vendettasList[vIdx] = {
          ...v,
          status: 'venganza-en-curso',
          updatedAtLabel: new Date().toTimeString().slice(0, 8),
        };
        setVendettas([...vendettasList]);

        if (victim) {
          if (killer) {
            victim.diplomacyMap[killer.id] = 'enemigo';
            victim.revengeTargetId = killer.id;
            victim.combatTargetId = killer.id;
            victim.action = 'atacando';
            victim.thought = `🔥 Venganza vs ${killer.name}`;
            victim.innerThought = `Cobro venganza por mi caída anterior (${v.cycleCount}º ciclo).`;
            recordLearning(victim, `Inició persecución de venganza contra ${killer.name}`);
            updateNodeSprite(victim);

            const esk = nodes
              .filter(
                (n) =>
                  !n.isFallen &&
                  n.respawnTimer <= 0 &&
                  n.id !== victim.id &&
                  ((victim.isPlayerOwned && n.isPlayerOwned) ||
                    (victim.kingdomId && n.kingdomId === victim.kingdomId))
              )
              .slice(0, 2);
            for (const ally of esk) {
              ally.diplomacyMap[killer.id] = 'enemigo';
              ally.combatTargetId = killer.id;
              ally.action = 'atacando';
              ally.thought = `⚔ Apoyo venganza de ${victim.name}`;
              updateNodeSprite(ally);
            }
          } else {
            victim.thought = `🔥 Buscando a ${v.killerName}`;
            updateNodeSprite(victim);
          }
        }
        logRef.current(
          `🔥 Venganza activada: ${v.victimName} marcha contra ${v.killerName}. Cuidado: los ciclos repetitivos agotan tus Dones y Oricalco.`,
          'warn'
        );
        pushCouncilSpeechRef.current(
          'venganza',
          'logos',
          `Has activado la venganza de ${v.victimName} contra ${v.killerName}. Otros reinos observan con temor esta escalada.`
        );
      },
      breakGrudgeAndAlly: (vendettaId) => {
        const vIdx = vendettasList.findIndex((v) => v.id === vendettaId);
        if (vIdx < 0) return;
        const v = vendettasList[vIdx];
        vendettasList[vIdx] = {
          ...v,
          status: 'perdonada',
          updatedAtLabel: new Date().toTimeString().slice(0, 8),
        };
        setVendettas([...vendettasList]);

        const victim = nodes.find((n) => n.id === v.victimId);
        const killer = v.killerId
          ? nodes.find((n) => n.id === v.killerId)
          : undefined;

        if (victim) {
          victim.revengeTargetId = null;
          victim.combatTargetId = null;
          victim.action = 'explorando';
          victim.hp = Math.min(victim.maxHp, Math.round(victim.hp + victim.maxHp * 0.2));
          if (killer) {
            victim.diplomacyMap[killer.id] = 'aliado';
            killer.diplomacyMap[victim.id] = 'aliado';
            if (killer.combatTargetId === victim.id) killer.combatTargetId = null;
            if (killer.revengeTargetId === victim.id) killer.revengeTargetId = null;
            killer.action = 'explorando';
            killer.thought = `🤝 Alianza de Paz con ${victim.name}`;
            recordLearning(killer, `Rompió el rencor y se alió con ${victim.name}`);
            updateNodeSprite(killer);
          }
          victim.thought = `🕊 Rencor roto · Alianza sellada`;
          victim.innerThought = `Superé la venganza para proteger el mundo de los conflictos globales.`;
          recordLearning(victim, `Rompió el rencor con ${v.killerName} y selló una alianza`);
          updateNodeSprite(victim);
          spawnClashVisual(victim.x, victim.z, 0x4ade80);
        }

        logRef.current(
          `🕊 ¡Rencor roto! ${v.victimName} y ${v.killerName} sellaron una alianza en vez de extender la guerra. Reinos vecinos respiran aliviados.`,
          'ok'
        );
        pushCouncilSpeechRef.current(
          'alianza',
          'serenidad',
          `Has roto el ciclo de venganza entre ${v.victimName} y ${v.killerName}. La unión te prepara mejor para los conflictos globales.`
        );
      },
      emitStadiumClash: (stadiumId, colorHex) => {
        const stSpec = FULL_STADIUM_CATALOG.find((s) => s.id === stadiumId);
        if (!stSpec) return;
        spawnClashVisual(
          stSpec.x + (Math.random() - 0.5) * 10,
          stSpec.z + (Math.random() - 0.5) * 10,
          colorHex
        );
      },
      setKingdomDiplomacyStatus: (targetKingdomId, status) => {
        const targetK = kingdomsList.find((k) => k.id === targetKingdomId);
        if (!targetK) {
          logRef.current('No se encontró el reino objetivo en el mapa.', 'warn');
          return;
        }
        const nowStr = new Date().toTimeString().slice(0, 8);
        setKingdomDiplomacy((prev) => {
          const cur = prev[targetKingdomId];
          const next: Record<string, KingdomDiplomacyRecord> = {
            ...prev,
            [targetKingdomId]: {
              status,
              updatedAt: nowStr,
              warsDeclared:
                (cur?.warsDeclared ?? 0) + (status === 'guerra' ? 1 : 0),
              treatiesSigned:
                (cur?.treatiesSigned ?? 0) + (status === 'paz' ? 1 : 0),
            },
          };
          kingdomDiplomacyRef.current = next;
          return next;
        });

        const playerNodes = nodes.filter(
          (n) => n.isPlayerOwned || n.kingdomId === PLAYER_KINGDOM_ID
        );
        const rivalNodes = nodes.filter((n) => n.kingdomId === targetKingdomId);
        const rivalIds = new Set(rivalNodes.map((n) => n.id));
        const playerIds = new Set(playerNodes.map((n) => n.id));

        for (const pNode of playerNodes) {
          for (const rNode of rivalNodes) {
            if (status === 'guerra') {
              pNode.diplomacyMap[rNode.id] = 'enemigo';
              rNode.diplomacyMap[pNode.id] = 'enemigo';
            } else if (status === 'paz') {
              pNode.diplomacyMap[rNode.id] = 'aliado';
              rNode.diplomacyMap[pNode.id] = 'aliado';
            } else {
              delete pNode.diplomacyMap[rNode.id];
              delete rNode.diplomacyMap[pNode.id];
            }
          }
          if (status !== 'guerra') {
            if (pNode.combatTargetId && rivalIds.has(pNode.combatTargetId)) {
              pNode.combatTargetId = null;
              pNode.action = 'explorando';
            }
            if (
              status === 'paz' &&
              pNode.revengeTargetId &&
              rivalIds.has(pNode.revengeTargetId)
            ) {
              pNode.revengeTargetId = null;
            }
            if (status === 'paz') {
              pNode.thought = `🕊 Tratado de Paz con ${targetK.name}`;
              recordLearning(pNode, `Firmó Tratado de Paz con ${targetK.name}`);
            }
          } else {
            pNode.thought = `⚔ Guerra declarada vs ${targetK.name}`;
            recordLearning(pNode, `Entró en guerra formal contra ${targetK.name}`);
          }
          updateNodeSprite(pNode);
        }

        for (const rNode of rivalNodes) {
          if (status !== 'guerra') {
            if (rNode.combatTargetId && playerIds.has(rNode.combatTargetId)) {
              rNode.combatTargetId = null;
              rNode.action = 'explorando';
            }
            if (
              status === 'paz' &&
              rNode.revengeTargetId &&
              playerIds.has(rNode.revengeTargetId)
            ) {
              rNode.revengeTargetId = null;
            }
            if (status === 'paz') {
              rNode.thought = `🕊 Paz sellada con Mi Reino`;
              recordLearning(rNode, `Aceptó Tratado de Paz con Mi Reino`);
            }
          } else {
            rNode.thought = `⚔ ¡En guerra vs Mi Reino!`;
            recordLearning(rNode, `Movilizado por guerra contra Mi Reino`);
          }
          updateNodeSprite(rNode);
        }

        if (status === 'guerra') {
          spawnClashVisual(targetK.centerX, targetK.centerZ, 0xf43f5e);
          logRef.current(
            `⚔ ¡Guerra declarada contra ${targetK.name} (Rey ${targetK.kingName})! Tus nodos hostilizan a sus tropas.`,
            'warn'
          );
          pushCouncilSpeechRef.current(
            'venganza',
            'logos',
            `Has declarado la guerra a ${targetK.name}. Vigila tus rutas comerciales y prepárate en los Estadios.`
          );
        } else if (status === 'paz') {
          spawnClashVisual(targetK.centerX, targetK.centerZ, 0x34d399);
          logRef.current(
            `🕊 Tratado de Paz firmado con ${targetK.name}. Las hostilidades quedan suspendidas.`,
            'ok'
          );
          pushCouncilSpeechRef.current(
            'alianza',
            'serenidad',
            `Excelente decisión diplomática: la paz con ${targetK.name} fortalece el equilibrio del mapa.`
          );
        } else {
          logRef.current(
            `⚖ Postura diplomática restablecida a Neutral frente a ${targetK.name}.`,
            'info'
          );
        }
      },
      spawnAutonomousCoalition: (count = 12) => {
        const size = Math.max(9, Math.min(24, Math.round(count)));
        const rawAng = Math.random() * Math.PI * 2;
        const rawRad = 240 + Math.random() * 1400;
        const clearSpot = findNearestClearKingdomSpot(
          Math.cos(rawAng) * rawRad,
          Math.sin(rawAng) * rawRad,
          48,
          null
        );
        const baseX = clearSpot.x;
        const baseZ = clearSpot.z;

        const coalition: GlobalCharacterNode[] = [];
        const worldHalf = getWorldHalf();
        for (let i = 0; i < size; i += 1) {
          const prof =
            PROFESSION_CATALOG[
              Math.floor(Math.random() * PROFESSION_CATALOG.length)
            ].key;
          const gender: CharacterGender = i % 2 === 0 ? 'masculino' : 'femenino';
          const ang = (i / size) * Math.PI * 2;
          const r = 10 + Math.random() * 14;
          const nx = Math.max(
            -worldHalf + 80,
            Math.min(worldHalf - 80, baseX + Math.cos(ang) * r)
          );
          const nz = Math.max(
            -worldHalf + 80,
            Math.min(worldHalf - 80, baseZ + Math.sin(ang) * r)
          );
          const created = spawnNodeInternal(
            gender,
            prof,
            nx,
            nz,
            nodes.length + 1 + i
          );
          coalition.push(created);
        }
        const newKingdom = foundKingdomFromCoalition(coalition[0], coalition);
        setKingdoms((prev) => [
          ...prev,
          {
            id: newKingdom.id,
            name: newKingdom.name,
            kingId: newKingdom.kingId,
            kingName: newKingdom.kingName,
            bankId: newKingdom.bankId,
            accentCss: newKingdom.accentCss,
            centerX: Math.round(newKingdom.centerX),
            centerZ: Math.round(newKingdom.centerZ),
            wallRadius: Math.round(newKingdom.wallRadius),
            wallSegments: newKingdom.wallSegments,
            wallExpansionTier: newKingdom.wallExpansionTier,
            wallFortificationLevel: newKingdom.wallFortificationLevel,
            memberIds: [...newKingdom.memberIds],
            preferredResources: [...newKingdom.preferredResources],
            claimedPoints: newKingdom.claimedPoints.map((sp) => ({
              id: sp.id,
              label: sp.label,
              x: Math.round(sp.x),
              z: Math.round(sp.z),
            })),
            isAiControlled: true,
            hasCapital: false,
            attackPct: Math.min(99, 25 + newKingdom.memberIds.length * 4),
            gatheringPct: Math.min(99, 28 + newKingdom.claimedPoints.length * 8),
            playStyle: 'Equilibrado',
            kingdomScore: newKingdom.memberIds.length * 55,
          },
        ]);
        minimapPingRef.current = {
          x: newKingdom.centerX,
          z: newKingdom.centerZ,
          expiresAt: performance.now() + 3000,
        };
      },
      startRandomKingdomsWorld: (kingdomCount = 6, freeNodeCount = 48) => {
        setSimPaused(false);
        const totalKingdoms = Math.max(2, Math.min(10, Math.round(kingdomCount)));
        const totalFree = Math.max(0, Math.min(180, Math.round(freeNodeCount)));
        const createdKingdomSnapshots: KingdomUiSnapshot[] = [];
        let spawnedNodeTotal = 0;
        const worldHalf = getWorldHalf();

        for (let k = 0; k < totalKingdoms; k += 1) {
          const baseAng =
            (k / totalKingdoms) * Math.PI * 2 + (Math.random() - 0.5) * 0.55;
          const baseRadius =
            k < 3
              ? 280 + Math.random() * Math.min(820, worldHalf * 0.2)
              : 1000 + Math.random() * Math.min(9500, Math.max(1200, worldHalf - 1500));
          const clearSpot = findNearestClearKingdomSpot(
            Math.cos(baseAng) * baseRadius,
            Math.sin(baseAng) * baseRadius,
            48,
            null
          );
          const baseX = clearSpot.x;
          const baseZ = clearSpot.z;

          const coalitionSize = 9 + Math.floor(Math.random() * 6);
          const coalition: GlobalCharacterNode[] = [];
          for (let i = 0; i < coalitionSize; i += 1) {
            const prof =
              PROFESSION_CATALOG[
                Math.floor(Math.random() * PROFESSION_CATALOG.length)
              ].key;
            const gender: CharacterGender =
              Math.random() < 0.5 ? 'masculino' : 'femenino';
            const ang = (i / coalitionSize) * Math.PI * 2 + Math.random() * 0.35;
            const r = 10 + Math.random() * 18;
            const nx = Math.max(
              -worldHalf + 80,
              Math.min(worldHalf - 80, baseX + Math.cos(ang) * r)
            );
            const nz = Math.max(
              -worldHalf + 80,
              Math.min(worldHalf - 80, baseZ + Math.sin(ang) * r)
            );
            const created = spawnNodeInternal(
              gender,
              prof,
              nx,
              nz,
              nodes.length + 1 + i
            );
            coalition.push(created);
            spawnedNodeTotal += 1;
          }

          const newKingdom = foundKingdomFromCoalition(coalition[0], coalition);
          createdKingdomSnapshots.push({
            id: newKingdom.id,
            name: newKingdom.name,
            kingId: newKingdom.kingId,
            kingName: newKingdom.kingName,
            bankId: newKingdom.bankId,
            accentCss: newKingdom.accentCss,
            centerX: Math.round(newKingdom.centerX),
            centerZ: Math.round(newKingdom.centerZ),
            wallRadius: Math.round(newKingdom.wallRadius),
            wallSegments: newKingdom.wallSegments,
            wallExpansionTier: newKingdom.wallExpansionTier,
            wallFortificationLevel: newKingdom.wallFortificationLevel,
            memberIds: [...newKingdom.memberIds],
            preferredResources: [...newKingdom.preferredResources],
            claimedPoints: newKingdom.claimedPoints.map((sp) => ({
              id: sp.id,
              label: sp.label,
              x: Math.round(sp.x),
              z: Math.round(sp.z),
            })),
            isAiControlled: true,
            hasCapital: false,
            attackPct: Math.min(99, 25 + newKingdom.memberIds.length * 4),
            gatheringPct: Math.min(99, 28 + newKingdom.claimedPoints.length * 8),
            playStyle: 'Equilibrado',
            kingdomScore: newKingdom.memberIds.length * 55,
          });
        }

        for (let f = 0; f < totalFree; f += 1) {
          const prof =
            PROFESSION_CATALOG[
              Math.floor(Math.random() * PROFESSION_CATALOG.length)
            ].key;
          const gender: CharacterGender =
            Math.random() < 0.5 ? 'masculino' : 'femenino';
          const ang = Math.random() * Math.PI * 2;
          const radius =
            f < Math.round(totalFree * 0.35)
              ? 85 + Math.random() * 900
              : 1000 + Math.random() * Math.min(12000, Math.max(1500, worldHalf - 1500));
          const nx = Math.max(
            -worldHalf + 80,
            Math.min(worldHalf - 80, Math.cos(ang) * radius)
          );
          const nz = Math.max(
            -worldHalf + 80,
            Math.min(worldHalf - 80, Math.sin(ang) * radius)
          );
          spawnNodeInternal(gender, prof, nx, nz, nodes.length + 1 + f);
          spawnedNodeTotal += 1;
        }

        if (createdKingdomSnapshots.length > 0) {
          setKingdoms((prev) => [...prev, ...createdKingdomSnapshots]);
          minimapPingRef.current = {
            x: createdKingdomSnapshots[0].centerX,
            z: createdKingdomSnapshots[0].centerZ,
            expiresAt: performance.now() + 3500,
          };
        }
        setSelectedNodeId((cur) => cur ?? nodes[0]?.id ?? null);
        pushResourceDeltaRef.current(
          'positivo',
          'Reinos NPCs Creados (IA)',
          `+${createdKingdomSnapshots.length} Reinos IA · +${spawnedNodeTotal} Nodos`,
          'Controlados por la IA del juego; tú solo controlas Mi Reino'
        );
        logRef.current(
          `🤖 ¡${createdKingdomSnapshots.length} Reinos NPCs creados (${createdKingdomSnapshots.map((k) => k.name).join(', ')}) con ${spawnedNodeTotal} nodos autónomos! Son controlados 100% por la IA del juego; tú solo controlas los nodos de Mi Reino.`,
          'ok'
        );
      },
      tradeNpcArtisanItem: (nodeId, itemId, action) => {
        const npc = nodes.find((n) => n.id === nodeId && !n.isFallen);
        if (!npc) return;
        const itemSpec = getNpcArtisanItemSpec(itemId);
        const kingdomName = npc.kingdomId
          ? (kingdomsList.find((k) => k.id === npc.kingdomId)?.name ??
            'Reino Vecino')
          : shortBankName(npc.bankId);
        const nextMarket = { ...dynamicMarketRef.current };
        const mEntry = { ...nextMarket[itemSpec.resourceKey] };

        if (action === 'comprar') {
          const slot = npc.inventoryItems.find((it) => it.itemId === itemId);
          if (!slot || slot.qty <= 0) return;
          const unitPrice = Math.max(
            5,
            Math.round(
              itemSpec.basePriceAuQ *
                (mEntry.currentPrice / Math.max(0.4, mEntry.basePrice))
            )
          );
          slot.qty -= 1;
          if (slot.qty <= 0) {
            const altIdx =
              (NPC_ARTISAN_ITEMS.findIndex((x) => x.id === itemId) + 4) %
              NPC_ARTISAN_ITEMS.length;
            npc.inventoryItems = [
              ...npc.inventoryItems.filter((it) => it.qty > 0),
              { itemId: NPC_ARTISAN_ITEMS[altIdx].id, qty: 2 },
            ];
          }
          mEntry.demand += 14;
          const oldP = mEntry.currentPrice;
          mEntry.prevPrice = oldP;
          mEntry.currentPrice = recomputeMarketPrice(
            mEntry,
            marketDayTickRef.current
          );
          mEntry.npcSoldTotal += 1;
          nextMarket[itemSpec.resourceKey] = mEntry;
          dynamicMarketRef.current = nextMarket;
          setDynamicMarket(nextMarket);

          applyResourceDeltaRef.current({
            auQ: -unitPrice,
            conoc: 8,
            fama: 6,
          });
          npc.tradesCompleted += 1;
          npc.tradeProfitAuQ += unitPrice;
          npc.auQBalance += unitPrice;
          npc.thought = `🤝 Vendí ${itemSpec.name} (+${unitPrice} Au-Q)`;
          recordLearning(npc, `Vendió ${itemSpec.name} al Reino Jugador`);
          updateNodeSprite(npc);
          const pct =
            oldP > 0 ? (((mEntry.currentPrice - oldP) / oldP) * 100).toFixed(1) : '0.0';
          pushResourceDeltaRef.current(
            'negativo',
            `Artículo NPC: ${itemSpec.name}`,
            `-${unitPrice} Au-Q · +8 Conoc · +6 Fama`,
            `Adquirido de ${npc.name} (${kingdomName})`
          );
          pushMarketTransactionRef.current({
            kind: 'contrato-usuario',
            actorName: npc.name,
            kingdomName,
            itemOrResourceLabel: itemSpec.name,
            qty: 1,
            unitPriceAuQ: unitPrice,
            totalAuQ: unitPrice,
            buyerTaste: npc.tastes[0],
            impactLabel: `Demanda ↑ · ${itemSpec.resourceKey.toUpperCase()} +${pct}%`,
          });
          logRef.current(
            `🛍 Adquiriste "${itemSpec.name}" de ${npc.name} (${kingdomName}) por ${unitPrice} Au-Q (+8 Conoc · +6 Fama).`,
            'ok'
          );
        } else {
          const resKey: ScientificResourceKey =
            npc.preferredResource === 'auQ' ? itemSpec.resourceKey : npc.preferredResource;
          const rEntry = { ...nextMarket[resKey] };
          const batchQty = 15;
          const revenue = Math.max(
            8,
            Math.round(batchQty * rEntry.currentPrice * 1.25)
          );
          rEntry.supply += batchQty;
          rEntry.npcBoughtTotal += batchQty;
          const oldP = rEntry.currentPrice;
          rEntry.prevPrice = oldP;
          rEntry.currentPrice = recomputeMarketPrice(
            rEntry,
            marketDayTickRef.current
          );
          nextMarket[resKey] = rEntry;
          dynamicMarketRef.current = nextMarket;
          setDynamicMarket(nextMarket);

          applyResourceDeltaRef.current({
            [resKey]: -batchQty,
            auQ: revenue,
          } as Partial<ScientificResources>);
          creditWalletAuQRef.current(revenue, `Venta a ${npc.name}`);
          npc.tradesCompleted += 1;
          npc.resourcesGathered += batchQty;
          npc.thought = `💎 Compré ${batchQty} ${resKey.toUpperCase()} (+25% gusto)`;
          recordLearning(npc, `Compró ${batchQty} ${resKey.toUpperCase()} según gusto`);
          updateNodeSprite(npc);
          const pct =
            oldP > 0 ? (((rEntry.currentPrice - oldP) / oldP) * 100).toFixed(1) : '0.0';
          pushResourceDeltaRef.current(
            'positivo',
            `Venta Afín a ${npc.name}`,
            `+${revenue} Au-Q (-${batchQty} ${resKey.toUpperCase()})`,
            `Bono por gusto: ${npc.tastes[0]}`
          );
          pushMarketTransactionRef.current({
            kind: 'compra-reino',
            actorName: npc.name,
            kingdomName,
            itemOrResourceLabel: resKey.toUpperCase(),
            qty: batchQty,
            unitPriceAuQ: rEntry.currentPrice,
            totalAuQ: revenue,
            buyerTaste: npc.tastes[0],
            impactLabel: `Oferta ↑ · Precio ${pct}%`,
          });
          logRef.current(
            `📦 Vendiste ${batchQty} ${resKey.toUpperCase()} a ${npc.name} (${kingdomName}) por ${revenue} Au-Q (+25% bono de preferencia).`,
            'ok'
          );
        }
      },
      setQuantumMode: (mode) => {
        quantumOptimizer.setMode(mode);
        if (mode === 'ultra-fluido') {
          renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.15));
        } else if (mode === 'realismo-cinematico') {
          renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
        } else {
          renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.5));
        }
        composer?.setPixelRatio(renderer.getPixelRatio());
      },
      placeOrRelocatePlayerKingdom: (tx, tz, playerSlot = 'J1') => {
        const targetX = typeof tx === 'number' ? tx : fp.posX - Math.sin(fp.yaw) * 45;
        const targetZ = typeof tz === 'number' ? tz : fp.posZ - Math.cos(fp.yaw) * 45;
        createOrRelocatePlayerKingdomAt(targetX, targetZ, false, playerSlot);
      },
      autoLocatePlayerKingdom: (playerSlot = 'J1') => {
        let targetX = fp.posX - Math.sin(fp.yaw) * 55;
        let targetZ = fp.posZ - Math.cos(fp.yaw) * 55;
        if (playerSlot === 'J2' && !kingdomsList.some((k) => k.id === PLAYER2_KINGDOM_ID)) {
          const j1K = kingdomsList.find((k) => k.id === PLAYER_KINGDOM_ID);
          if (j1K && Math.hypot(targetX - j1K.centerX, targetZ - j1K.centerZ) < 150) {
            targetX = j1K.centerX - 240;
            targetZ = j1K.centerZ - 180;
          }
        }
        createOrRelocatePlayerKingdomAt(targetX, targetZ, false, playerSlot);
      },
      focusPlayerCapital: (playerSlot) => {
        const targetId = getKingdomIdForSlot(playerSlot);
        const pk = kingdomsList.find((k) => k.id === targetId);
        if (!pk) {
          logRef.current(
            `⚠ Capital ${playerSlot} aún no está ubicada en el mapa. Usa "Ubicar Cap. ${playerSlot}" o "Auto-ubicar".`,
            'warn'
          );
          return false;
        }
        setFollowingNodeId(null);
        setSelectedKingdomId(pk.id);
        fp.flyTarget = {
          x: pk.centerX,
          y: 42,
          z: pk.centerZ + 52,
        };
        fp.targetPosY = 42;
        fp.targetPitch = -0.68;
        minimapPingRef.current = {
          x: pk.centerX,
          z: pk.centerZ,
          expiresAt: performance.now() + 2600,
        };
        spawnClashVisual(
          pk.centerX,
          pk.centerZ,
          playerSlot === 'J2' ? 0xf59e0b : 0x22d3ee
        );
        logRef.current(
          `🎯 Enfocando Capital ${playerSlot} (${pk.name}) en (${Math.round(pk.centerX)}, ${Math.round(pk.centerZ)}).`,
          'ok'
        );
        return true;
      },
      orderPlayerNodeGather: (nodeId, actorMode = 'J1') => {
        const targetId = getKingdomIdForSlot(actorMode);
        let pk = kingdomsList.find((k) => k.id === targetId);
        if (!pk) {
          createOrRelocatePlayerKingdomAt(
            fp.posX + (actorMode === 'J2' ? -145 : 95),
            fp.posZ + (actorMode === 'J2' ? -125 : 95),
            false,
            actorMode
          );
          pk = kingdomsList.find((k) => k.id === targetId);
        }
        const targets = getNodesForSlot(actorMode, true).filter(
          (n) => !nodeId || n.id === nodeId
        );
        if (targets.length === 0) {
          logRef.current(
            `⚠ No tienes nodos activos en ${actorMode}. Crea un nodo para enviarlo a extraer recursos.`,
            'warn'
          );
          return;
        }
        let assigned = 0;
        for (const pNode of targets) {
          let bestX = pNode.x + 80;
          let bestZ = pNode.z + 80;
          let bestLabel = 'Veta cercana';
          let bestD2 = Infinity;
          for (const dep of deposits) {
            if (dep.remaining <= 0) continue;
            const d2 = (dep.x - pNode.x) ** 2 + (dep.z - pNode.z) ** 2;
            if (d2 < bestD2) {
              bestD2 = d2;
              bestX = dep.x;
              bestZ = dep.z;
              bestLabel = dep.label;
            }
          }
          for (const m of mines) {
            if (m.remaining <= 0) continue;
            const d2 = (m.x - pNode.x) ** 2 + (m.z - pNode.z) ** 2;
            if (d2 < bestD2) {
              bestD2 = d2;
              bestX = m.x;
              bestZ = m.z;
              bestLabel = 'Mina de Minerales';
            }
          }
          for (const t of trees) {
            if (t.remaining <= 0) continue;
            const d2 = (t.x - pNode.x) ** 2 + (t.z - pNode.z) ** 2;
            if (d2 < bestD2) {
              bestD2 = d2;
              bestX = t.x;
              bestZ = t.z;
              bestLabel = t.kind === 'frutal' ? 'Árbol Frutal' : 'Bosque';
            }
          }
          pNode.combatTargetId = null;
          pNode.delegatedOrder = null;
          pNode.returningToCapital = false;
          pNode.targetX = bestX;
          pNode.targetZ = bestZ;
          pNode.action = 'explorando';
          pNode.thought = `⛏ Rumbo a ${bestLabel} → Capital`;
          pNode.innerThought = `Extraeré recursos y los llevaré a la Capital de ${pk?.name ?? actorMode}.`;
          updateNodeSprite(pNode);
          assigned += 1;
        }
        logRef.current(
          `📦 (${actorMode}) ${assigned} nodo(s) enviados a extraer recursos del mapa y entregarlos en ${pk?.name ?? 'su Capital'}.`,
          'ok'
        );
      },
      fortifyPlayerKingdomWall: (actorMode = 'J1') => {
        const pk = kingdomsList.find(
          (k) => k.id === getKingdomIdForSlot(actorMode)
        );
        if (!pk) {
          logRef.current(
            `⚠ Primero ubica la Capital de ${actorMode} para poder fortificar su muralla.`,
            'warn'
          );
          return;
        }
        if (pk.wallFortificationLevel >= 5) {
          logRef.current(
            `🛡 La muralla de ${pk.name} ya alcanzó la fortificación máxima (Nv.5).`,
            'info'
          );
          return;
        }
        const nextLv = pk.wallFortificationLevel + 1;
        const tierSpec = WALL_FORTIFICATION_TIERS[nextLv];
        if (actorMode === 'J1' && !canAffordCost(sciResourcesRef.current, tierSpec.cost)) {
          logRef.current(
            `⚠ Materiales insuficientes para ${tierSpec.name}: necesitas ${formatResourceCostText(tierSpec.cost)}.`,
            'warn'
          );
          return;
        }
        if (actorMode === 'J1') {
          applyResourceDeltaRef.current(negateCost(tierSpec.cost));
        }
        pk.wallFortificationLevel = nextLv;
        rebuildKingdomCordonMesh(pk);
        syncInstancedKingdoms();
        constructionParticles.emitWallConstruction(
          pk.centerX,
          pk.centerZ,
          pk.wallRadius,
          tierSpec.accentHex,
          3.2
        );
        pushResourceDeltaRef.current(
          'negativo',
          `[${actorMode}] Muralla Fortificada · Nv.${nextLv}`,
          actorMode === 'J1' ? formatResourceCostText(tierSpec.cost) : 'Despliegue J2',
          `${pk.name} · ${tierSpec.name} (+${tierSpec.defenseBonusPct}% Defensa)`,
          { x: pk.centerX, y: getElev(pk.centerX, pk.centerZ) + 7, z: pk.centerZ }
        );
        logRef.current(
          `🛡 (${actorMode}) Muralla de ${pk.name} fortificada a Nv.${nextLv} (${tierSpec.name}).`,
          'ok'
        );
      },
      repairPlayerKingdomWall: (actorMode = 'J1') => {
        const pk = kingdomsList.find(
          (k) => k.id === getKingdomIdForSlot(actorMode)
        );
        if (!pk) {
          logRef.current(
            `⚠ Ubica la Capital de ${actorMode} primero para reparar su muralla.`,
            'warn'
          );
          return;
        }
        const repairCost = { madera: 15, minerales: 15 };
        if (actorMode === 'J1' && !canAffordCost(sciResourcesRef.current, repairCost)) {
          logRef.current(
            '⚠ Necesitas 15 Mad · 15 Min para reparar la muralla.',
            'warn'
          );
          return;
        }
        if (actorMode === 'J1') {
          applyResourceDeltaRef.current(negateCost(repairCost));
        }
        rebuildKingdomCordonMesh(pk);
        constructionParticles.emitWallConstruction(
          pk.centerX,
          pk.centerZ,
          pk.wallRadius,
          actorMode === 'J2' ? 0xf59e0b : 0x38bdf8,
          2.6
        );
        pushResourceDeltaRef.current(
          'negativo',
          `[${actorMode}] Reparación de Muralla`,
          actorMode === 'J1' ? '-15 Mad · -15 Min' : 'Mantenimiento J2',
          `Cordón de ${pk.wallSegments} segmentos restaurado`,
          { x: pk.centerX, y: getElev(pk.centerX, pk.centerZ) + 7, z: pk.centerZ }
        );
        logRef.current(
          `🔧 (${actorMode}) Muralla de ${pk.name} reparada y sellada (${pk.wallRadius} m).`,
          'ok'
        );
      },
      fortifyRoad: (roadId) => {
        const dr = drawnRoads.find((r) => r.id === roadId && !r.isBlueprint);
        if (dr) {
          if (dr.fortificationLevel >= 5) {
            logRef.current(
              '🛡 Esta carretera ya tiene fortificación máxima (Nv.5).',
              'info'
            );
            return;
          }
          const nextLv = dr.fortificationLevel + 1;
          const tierSpec = ROAD_FORTIFICATION_TIERS[nextLv];
          if (!canAffordCost(sciResourcesRef.current, tierSpec.cost)) {
            logRef.current(
              `⚠ Necesitas ${formatResourceCostText(tierSpec.cost)} para fortificar a ${tierSpec.name}.`,
              'warn'
            );
            return;
          }
          applyResourceDeltaRef.current(negateCost(tierSpec.cost));
          dr.fortificationLevel = nextLv;
          rebuildDrawnRoadMesh(dr);
          constructionParticles.emitRoadConstruction(
            dr.points,
            tierSpec.accentHex,
            2.8
          );
          syncDrawnRoadsUiNow();
          const midPt = dr.points[Math.floor(dr.points.length / 2)] ?? { x: dr.minX, z: dr.minZ };
          pushResourceDeltaRef.current(
            'negativo',
            `Carretera Fortificada · Nv.${nextLv}`,
            formatResourceCostText(tierSpec.cost),
            `${tierSpec.name} (+${tierSpec.speedBonus} Vel)`,
            { x: midPt.x, y: getElev(midPt.x, midPt.z) + 4, z: midPt.z }
          );
          logRef.current(
            `🛡 Carretera (${dr.lengthMeters} m) fortificada a Nv.${nextLv}: ${tierSpec.name}.`,
            'ok'
          );
          return;
        }
        const st = structures.find(
          (s) => s.id === roadId && s.kind === 'carretera'
        );
        if (!st) return;
        if (st.fortificationLevel >= 5) {
          logRef.current(
            '🛡 Este tramo vial ya está en nivel máximo (Nv.5).',
            'info'
          );
          return;
        }
        const nextLv = st.fortificationLevel + 1;
        const tierSpec = ROAD_FORTIFICATION_TIERS[nextLv];
        if (!canAffordCost(sciResourcesRef.current, tierSpec.cost)) {
          logRef.current(
            `⚠ Necesitas ${formatResourceCostText(tierSpec.cost)} para fortificar este tramo.`,
            'warn'
          );
          return;
        }
        applyResourceDeltaRef.current(negateCost(tierSpec.cost));
        st.fortificationLevel = nextLv;
        (st.beaconMesh.material as THREE.MeshBasicMaterial).color.setHex(
          tierSpec.accentHex
        );
        st.mesh.scale.setScalar(1 + nextLv * 0.08);
        rebuildRoadConnections();
        constructionParticles.emitRoadConstruction(
          [
            { x: st.x - 6, z: st.z },
            { x: st.x, z: st.z },
            { x: st.x + 6, z: st.z },
          ],
          tierSpec.accentHex,
          2.6
        );
        selectStructureForEdit(st);
        pushResourceDeltaRef.current(
          'negativo',
          `Tramo Fortificado · Nv.${nextLv}`,
          formatResourceCostText(tierSpec.cost),
          `${tierSpec.name} (+${tierSpec.speedBonus} Vel)`,
          { x: st.x, y: getElev(st.x, st.z) + 5, z: st.z }
        );
        logRef.current(
          `🛡 Tramo de carretera fortificado a Nv.${nextLv} (${tierSpec.name}).`,
          'ok'
        );
      },
      repairRoadEdges: (roadId) => {
        const dr = drawnRoads.find((r) => r.id === roadId);
        if (dr) {
          const reSmoothed = smoothAndRepairRoadPath(dr.points);
          dr.points = reSmoothed.points;
          dr.lengthMeters = reSmoothed.lengthMeters;
          dr.minX = reSmoothed.minX;
          dr.maxX = reSmoothed.maxX;
          dr.minZ = reSmoothed.minZ;
          dr.maxZ = reSmoothed.maxZ;
          rebuildDrawnRoadMesh(dr);
          constructionParticles.emitRoadConstruction(
            dr.points,
            0x38bdf8,
            2.4
          );
          syncDrawnRoadsUiNow();
          const midPt = dr.points[Math.floor(dr.points.length / 2)] ?? { x: dr.minX, z: dr.minZ };
          emitWorldFloatingToastRef.current(
            'mixto',
            'Bordes Reparados',
            `Vía suavizada (${dr.lengthMeters} m)`,
            { x: midPt.x, y: getElev(midPt.x, midPt.z) + 4, z: midPt.z }
          );
          logRef.current(
            `🔧 Bordes reparados y trazado suavizado en carretera de ${dr.lengthMeters} m.`,
            'ok'
          );
          return;
        }
        const st = structures.find(
          (s) => s.id === roadId && s.kind === 'carretera'
        );
        if (!st) return;
        rebuildRoadConnections();
        constructionParticles.emitRoadConstruction(
          [
            { x: st.x - 6, z: st.z },
            { x: st.x, z: st.z },
            { x: st.x + 6, z: st.z },
          ],
          0x38bdf8,
          2.2
        );
        emitWorldFloatingToastRef.current(
          'mixto',
          'Empalmes Reparados',
          'Vía restaurada',
          { x: st.x, y: getElev(st.x, st.z) + 5, z: st.z }
        );
        logRef.current(
          `🔧 Bordes y empalmes viales reparados en (${Math.round(st.x)}, ${Math.round(st.z)}).`,
          'ok'
        );
      },
      buildPlannedRoad: (roadId) => {
        const dr = drawnRoads.find((r) => r.id === roadId && r.isBlueprint);
        if (!dr) return;
        const cost = computeDrawnRoadCost(dr.lengthMeters);
        if (!canAffordCost(sciResourcesRef.current, cost)) {
          logRef.current(
            `⚠ Materiales insuficientes para construir carretera (${dr.lengthMeters} m): ${formatResourceCostText(cost)}.`,
            'warn'
          );
          return;
        }
        applyResourceDeltaRef.current(negateCost(cost));
        dr.isBlueprint = false;
        rebuildDrawnRoadMesh(dr);
        rebuildRoadConnections();
        constructionParticles.emitRoadConstruction(dr.points, 0x22d3ee, 3.0);
        setPendingBlueprint((cur) => (cur?.id === roadId ? null : cur));
        syncDrawnRoadsUiNow();
        const midPt = dr.points[Math.floor(dr.points.length / 2)] ?? { x: dr.minX, z: dr.minZ };
        pushResourceDeltaRef.current(
          'negativo',
          `Construcción realizada · Vía (${dr.lengthMeters} m)`,
          formatResourceCostText(cost),
          dr.isFunctional
            ? 'Conectada a Mercado · Activa'
            : 'Construye/enlaza un Mercado para activarla',
          { x: midPt.x, y: getElev(midPt.x, midPt.z) + 4, z: midPt.z }
        );
        logRef.current(
          `🛣 Carretera curvada/suavizada (${dr.lengthMeters} m) construida con bordes reparados. ${dr.isFunctional ? '✅ Conectada a un Mercado y funcional.' : '⚠ Enlaza un Mercado para habilitar peajes y velocidad.'}`,
          dr.isFunctional ? 'ok' : 'warn'
        );
      },
      discardPlannedRoad: (roadId) => {
        const idx = drawnRoads.findIndex((r) => r.id === roadId);
        if (idx < 0) return;
        const [removed] = drawnRoads.splice(idx, 1);
        if (removed.mesh) {
          drawnRoadsGroup.remove(removed.mesh);
          disposeObjectTree(removed.mesh);
        }
        setPendingBlueprint((cur) => (cur?.id === roadId ? null : cur));
        if (!removed.isBlueprint) {
          rebuildRoadConnections();
        } else {
          syncDrawnRoadsUiNow();
        }
      },
      convertDirectRouteToRoad: (routeId) => {
        const route = directRoutes.find((r) => r.id === routeId);
        if (!route) return false;
        if (route.convertedRoadId) {
          logRef.current(
            `ℹ La ruta directa desde ${route.kingdomName} ya fue convertida en carretera funcional.`,
            'info'
          );
          return true;
        }
        const cost = computeDirectRouteConversionCost(route.lengthMeters);
        if (!canAffordCost(sciResourcesRef.current, cost)) {
          logRef.current(
            `⚠ Recursos insuficientes para convertir la ruta desde ${route.kingdomName} (${route.lengthMeters} m): ${formatResourceCostText(cost)}.`,
            'warn'
          );
          return false;
        }
        applyResourceDeltaRef.current(negateCost(cost));
        if (route.mesh) {
          directRoutesGroup.remove(route.mesh);
          disposeObjectTree(route.mesh);
          route.mesh = undefined;
        }

        const xs = route.points.map((p) => p.x);
        const zs = route.points.map((p) => p.z);
        const newRoadId = `road-from-${route.id}-${Date.now().toString(36).slice(-4)}`;
        const newRoad: DrawnRoadEntity = {
          id: newRoadId,
          ownerNodeId: 'player',
          ownerName: 'Mi Reino',
          points: route.points,
          lengthMeters: route.lengthMeters,
          minX: Math.min(...xs),
          maxX: Math.max(...xs),
          minZ: Math.min(...zs),
          maxZ: Math.max(...zs),
          fortificationLevel: 0,
          isFunctional: true,
          isBlueprint: false,
          tollsCollected: 0,
          passesCount: 0,
        };
        drawnRoads.push(newRoad);
        route.convertedRoadId = newRoadId;

        for (const m of messengersList) {
          if (m.routeId === route.id) {
            m.speedMps = 54;
          }
        }

        rebuildDrawnRoadMesh(newRoad);
        rebuildRoadConnections();
        constructionParticles.emitRoadConstruction(newRoad.points, 0xfbbf24, 3.4);
        syncDrawnRoadsUiNow();
        syncDirectRoutesUiNow();
        syncActiveMessengersUiNow();
        setAiKingdomToast((cur) =>
          cur && cur.routeId === route.id ? { ...cur, convertedToRoad: true } : cur
        );

        const midPt = newRoad.points[Math.floor(newRoad.points.length / 2)] ?? { x: 0, z: 0 };
        pushResourceDeltaRef.current(
          'negativo',
          `Ruta Directa → Carretera (${route.kingdomName})`,
          formatResourceCostText(cost),
          `Vía comercial y mensajería rápida (${route.lengthMeters} m)`,
          { x: midPt.x, y: getElev(midPt.x, midPt.z) + 4, z: midPt.z }
        );
        logRef.current(
          `🛣 ¡Inversión completada! Ruta directa desde ${route.kingdomName} (${route.lengthMeters} m) convertida en Carretera funcional.`,
          'ok'
        );
        return true;
      },
      accelerateMessenger: (messengerId) => {
        const idx = messengersList.findIndex((m) => m.id === messengerId);
        if (idx < 0) return;
        const m = messengersList[idx];
        messengersGroup.remove(m.mesh);
        disposeObjectTree(m.mesh);
        messengersList.splice(idx, 1);
        const route = directRoutes.find((r) => r.id === m.routeId);
        if (m.isTreatyEnvoy && m.kingdomId && m.proposalType && m.envoyProfession) {
          void handleTreatyEnvoyArrivalRef.current({
            direction: m.direction ?? 'player-to-npc',
            kingdomId: m.kingdomId,
            kingdomName: m.kingdomName,
            rulerName: m.rulerName,
            personality: m.personality,
            accentCss: m.accentCss,
            envoyNodeId: m.envoyNodeId ?? 'emisario-3d',
            envoyNodeName: m.envoyNodeName ?? 'Emisario',
            envoyProfession: m.envoyProfession,
            proposalType: m.proposalType,
            message: m.message,
            distanceMeters: route?.lengthMeters ?? m.totalRouteMeters,
            x: Math.round(m.x),
            z: Math.round(m.z),
            routeId: m.routeId,
            convertedToRoad: Boolean(route?.convertedRoadId),
          });
        } else {
          deliverKingdomDirectMessageRef.current({
            kingdomId: m.kingdomId,
            kingdomName: m.kingdomName,
            rulerName: m.rulerName,
            personality: m.personality,
            accentCss: m.accentCss,
            message: m.message,
            x: Math.round(m.x),
            z: Math.round(m.z),
            routeId: m.routeId,
            routeLengthMeters: route?.lengthMeters ?? m.totalRouteMeters,
            convertedToRoad: Boolean(route?.convertedRoadId),
          });
        }
        syncDirectRoutesUiNow();
        syncActiveMessengersUiNow();
      },
      focusMessenger: (messengerId) => {
        const m = messengersList.find((item) => item.id === messengerId);
        if (!m) return;
        apiRef.current?.teleportTo(m.x, m.z + 24, 18);
      },
      dispatchTreatyEnvoy: (payload) => {
        const targetK = kingdomsList.find((k) => k.id === payload.kingdomId);
        if (!targetK) {
          setEnvoyError('No se encontró el reino seleccionado en el mapa.');
          return false;
        }
        const pk = kingdomsList.find((k) => k.id === PLAYER_KINGDOM_ID);
        const direction = payload.direction ?? 'player-to-npc';
        const livingCandidate = payload.nodeId
          ? nodes.find((n) => n.id === payload.nodeId && !n.isFallen && n.respawnTimer <= 0)
          : direction === 'npc-to-player'
            ? nodes.find(
                (n) =>
                  n.kingdomId === targetK.id && !n.isFallen && n.respawnTimer <= 0
              ) ?? nodes.find((n) => !n.isFallen && n.respawnTimer <= 0)
            : nodes.find(
                (n) => n.isPlayerOwned && !n.isFallen && n.respawnTimer <= 0
              ) ?? nodes.find((n) => !n.isFallen && n.respawnTimer <= 0);

        if (!livingCandidate) {
          setEnvoyError('Necesitas al menos una tropa o nodo vivo para enviarlo como emisario.');
          return false;
        }

        const pX = pk ? pk.centerX : 0;
        const pZ = pk ? pk.centerZ : 0;
        const fromX = direction === 'player-to-npc' ? pX : targetK.centerX;
        const fromZ = direction === 'player-to-npc' ? pZ : targetK.centerZ;
        const toX = direction === 'player-to-npc' ? targetK.centerX : pX;
        const toZ = direction === 'player-to-npc' ? targetK.centerZ : pZ;
        const accentHex =
          Number.parseInt(targetK.accentCss.replace('#', ''), 16) || 0xfbbf24;

        const route = ensureDirectRouteForKingdom({
          kingdomId: targetK.id,
          kingdomName: targetK.name,
          rulerName: targetK.kingName,
          accentCss: targetK.accentCss,
          accentHex,
          fromX,
          fromZ,
          toX,
          toZ,
        });

        const pathPoints =
          direction === 'player-to-npc'
            ? route.points
            : [...route.points].reverse();
        const isConverted = Boolean(route.convertedRoadId);
        const speedMps = isConverted ? 62 : 34;
        const visibleMeters = isConverted ? 150 : 195;
        const startProgress =
          route.lengthMeters > visibleMeters + 40
            ? Math.max(0, 1 - visibleMeters / route.lengthMeters)
            : 0;
        const initialSample = samplePathPointAtProgress(pathPoints, startProgress);

        const mId = `env-${Date.now().toString(36)}-${messengersList.length + 1}`;
        const mesh = createMessengerMesh(accentHex);
        mesh.position.set(
          initialSample.x,
          getElev(initialSample.x, initialSample.z),
          initialSample.z
        );
        mesh.rotation.y = initialSample.rotY;
        tagInteractiveRecursive(mesh, { kind: 'mensajero-reino', id: mId });
        messengersGroup.add(mesh);

        messengersList.push({
          id: mId,
          routeId: route.id,
          kingdomId: targetK.id,
          kingdomName: targetK.name,
          rulerName: targetK.kingName,
          personality: mapPlayStyleToVoicePersonality(
            kingdomPreferencesRef.current[targetK.id]?.temperament ?? targetK.bankId
          ),
          accentCss: targetK.accentCss,
          accentHex,
          message: payload.message,
          points: pathPoints,
          progress: startProgress,
          totalRouteMeters: route.lengthMeters,
          speedMps,
          x: initialSample.x,
          z: initialSample.z,
          mesh,
          isTreatyEnvoy: true,
          direction,
          envoyNodeId: livingCandidate.id,
          envoyNodeName: livingCandidate.name,
          envoyProfession: livingCandidate.profession,
          proposalType: payload.proposalType,
        });

        setEnvoyError(null);
        syncDirectRoutesUiNow();
        syncActiveMessengersUiNow();
        logRef.current(
          direction === 'player-to-npc'
            ? `🕊 Emisario ${livingCandidate.name} (${livingCandidate.profession}) partió hacia ${targetK.name} con propuesta de ${PROPOSAL_TYPE_LABELS[payload.proposalType].label}.`
            : `📨 ${targetK.name} envió al emisario ${livingCandidate.name} hacia tu capital.`,
          'info'
        );
        return true;
      },
      buildPlannedWall: (wallId) => {
        const wl = drawnWalls.find((w) => w.id === wallId && w.isBlueprint);
        if (!wl) return;
        const cost = computeDrawnWallCost(wl.lengthMeters);
        if (!canAffordCost(sciResourcesRef.current, cost)) {
          logRef.current(
            `⚠ Materiales insuficientes para construir Muro Inteligente (${wl.lengthMeters} m): ${formatResourceCostText(cost)}.`,
            'warn'
          );
          return;
        }
        applyResourceDeltaRef.current(negateCost(cost));
        wl.isBlueprint = false;
        wl.isFunctional = true;
        rebuildDrawnWallMesh(wl);
        constructionParticles.emitRoadConstruction(wl.points, 0x38bdf8, 3.0);
        setPendingWallBlueprint((cur) => (cur?.id === wallId ? null : cur));
        syncDrawnWallsUiNow();
        const midPt = wl.points[Math.floor(wl.points.length / 2)] ?? { x: wl.minX, z: wl.minZ };
        pushResourceDeltaRef.current(
          'negativo',
          `Construcción realizada · Muro (${wl.lengthMeters} m)`,
          formatResourceCostText(cost),
          wl.snappedToEdge ? 'Acoplado al perímetro' : 'Defensa táctil activa',
          { x: midPt.x, y: getElev(midPt.x, midPt.z) + 5, z: midPt.z }
        );
        logRef.current(
          `🧱 Muro Inteligente (${wl.lengthMeters} m) erigido. Bloquea y ralentiza unidades hostiles en su perímetro.`,
          'ok'
        );
      },
      discardPlannedWall: (wallId) => {
        const idx = drawnWalls.findIndex((w) => w.id === wallId);
        if (idx < 0) return;
        const [removed] = drawnWalls.splice(idx, 1);
        if (removed.mesh) {
          drawnWallsGroup.remove(removed.mesh);
          disposeObjectTree(removed.mesh);
        }
        setPendingWallBlueprint((cur) => (cur?.id === wallId ? null : cur));
        minimapStaticDirty = true;
        syncDrawnWallsUiNow();
      },
      fortifySmartWall: (wallId) => {
        const wl = drawnWalls.find((w) => w.id === wallId && !w.isBlueprint);
        if (!wl) return;
        if (wl.fortificationLevel >= 5) {
          logRef.current('🧱 Este muro ya está al nivel máximo de fortificación (Nv.5).', 'info');
          return;
        }
        const nextLv = wl.fortificationLevel + 1;
        const tierSpec = WALL_FORTIFICATION_TIERS[nextLv];
        if (!canAffordCost(sciResourcesRef.current, tierSpec.cost)) {
          logRef.current(
            `⚠ Materiales insuficientes para fortificar muro a ${tierSpec.name}: ${formatResourceCostText(tierSpec.cost)}.`,
            'warn'
          );
          return;
        }
        applyResourceDeltaRef.current(negateCost(tierSpec.cost));
        wl.fortificationLevel = nextLv;
        wl.maxHp = Math.round(wl.maxHp * 1.38);
        wl.hp = wl.maxHp;
        rebuildDrawnWallMesh(wl);
        constructionParticles.emitRoadConstruction(wl.points, tierSpec.accentHex, 2.8);
        syncDrawnWallsUiNow();
        const midPt = wl.points[Math.floor(wl.points.length / 2)] ?? { x: wl.minX, z: wl.minZ };
        pushResourceDeltaRef.current(
          'negativo',
          `Muro Fortificado · Nv.${nextLv}`,
          formatResourceCostText(tierSpec.cost),
          `${tierSpec.name} · ${wl.maxHp} HP`,
          { x: midPt.x, y: getElev(midPt.x, midPt.z) + 5, z: midPt.z }
        );
        logRef.current(
          `🛡 Muro Inteligente fortificado a Nv.${nextLv} (${tierSpec.name}) · ${wl.maxHp} HP.`,
          'ok'
        );
      },
      repairSmartWall: (wallId) => {
        const wl = drawnWalls.find((w) => w.id === wallId && !w.isBlueprint);
        if (!wl) return;
        const repairCost = { madera: 10, minerales: 12 };
        if (!canAffordCost(sciResourcesRef.current, repairCost)) {
          logRef.current('⚠ Necesitas 10 Mad · 12 Min para reparar este muro.', 'warn');
          return;
        }
        applyResourceDeltaRef.current(negateCost(repairCost));
        wl.hp = wl.maxHp;
        rebuildDrawnWallMesh(wl);
        constructionParticles.emitRoadConstruction(wl.points, 0x38bdf8, 2.0);
        syncDrawnWallsUiNow();
        const midPt = wl.points[Math.floor(wl.points.length / 2)] ?? { x: wl.minX, z: wl.minZ };
        pushResourceDeltaRef.current(
          'negativo',
          'Muro Inteligente Reparado',
          '-10 Mad · -12 Min',
          'Integridad al 100% HP',
          { x: midPt.x, y: getElev(midPt.x, midPt.z) + 5, z: midPt.z }
        );
        logRef.current(`🔧 Muro Inteligente (${wl.lengthMeters} m) restaurado al 100% HP.`, 'ok');
      },
      deployPlayerVehicle: (factionId, actorMode = 'J1') => {
        const spec = getVehicleFactionSpec(factionId);
        if (actorMode === 'J1' && !canAffordCost(sciResourcesRef.current, spec.cost)) {
          logRef.current(
            `⚠ Materiales insuficientes para desplegar ${spec.name}: ${formatResourceCostText(spec.cost)}.`,
            'warn'
          );
          return;
        }
        const targetId = getKingdomIdForSlot(actorMode);
        let pk = kingdomsList.find((k) => k.id === targetId);
        if (!pk) {
          createOrRelocatePlayerKingdomAt(
            fp.posX + (actorMode === 'J2' ? -145 : 95),
            fp.posZ + (actorMode === 'J2' ? -125 : 95),
            false,
            actorMode
          );
          pk = kingdomsList.find((k) => k.id === targetId);
        }
        if (actorMode === 'J1') {
          applyResourceDeltaRef.current(negateCost(spec.cost));
        }
        const sx = (pk?.centerX ?? fp.posX) + (Math.random() - 0.5) * 16;
        const sz = (pk?.centerZ ?? fp.posZ) + (Math.random() - 0.5) * 16;
        let tx = sx + 80;
        let tz = sz + 80;
        let bestD2 = Infinity;
        for (const dep of deposits) {
          if (dep.remaining <= 0) continue;
          const d2 = (dep.x - sx) ** 2 + (dep.z - sz) ** 2;
          if (d2 < bestD2) {
            bestD2 = d2;
            tx = dep.x;
            tz = dep.z;
          }
        }
        for (const m of mines) {
          if (m.remaining <= 0) continue;
          const d2 = (m.x - sx) ** 2 + (m.z - sz) ** 2;
          if (d2 < bestD2) {
            bestD2 = d2;
            tx = m.x;
            tz = m.z;
          }
        }
        const veh: VehicleEntity = {
          id: `veh-${actorMode === 'J2' ? 'j2' : 'p'}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          factionId: spec.id,
          ownerKind: 'player',
          kingdomId: targetId,
          x: sx,
          z: sz,
          rotY: Math.atan2(tx - sx, tz - sz),
          targetX: tx,
          targetZ: tz,
          carryingCargo: {},
          cargoTotal: 0,
          returningToCapital: false,
          onFunctionalRoad: false,
          roadSpeedBonus: 0,
          tollCooldown: 0,
          deliveriesCount: 0,
          statusLabel: 'Rumbo a extracción',
        };
        vehiclesList.push(veh);
        spawnClashVisual(sx, sz, spec.accentHex);
        pushResourceDeltaRef.current(
          'negativo',
          `Vehículo Desplegado: ${spec.name}`,
          formatResourceCostText(spec.cost),
          `Vel: ${spec.baseSpeed} m/s · Cap: ${spec.cargoCapacity}`,
          { x: sx, y: getElev(sx, sz) + 4, z: sz }
        );
        logRef.current(
          `🚚 ${spec.name} desplegado en Mi Reino (${spec.baseSpeed} m/s · Cap. ${spec.cargoCapacity}). Recolectará recursos y entregará en la Capital.`,
          'ok'
        );
      },
      selectPlayerUnits: (ids) => {
        const clean = ids.filter((id) =>
          nodes.some((n) => n.id === id && n.isPlayerOwned && !n.isFallen && n.respawnTimer <= 0)
        );
        setSelectedUnitIds(clean.slice(0, RTS_RING_CAP));
        if (clean.length > 0) setSelectedNodeId(clean[0]);
      },
      selectAllPlayerUnits: () => {
        const all = nodes
          .filter((n) => n.isPlayerOwned && !n.isFallen && n.respawnTimer <= 0)
          .slice(0, RTS_RING_CAP)
          .map((n) => n.id);
        setSelectedUnitIds(all);
        if (all.length > 0) {
          setSelectedNodeId(all[0]);
          flashRtsOrder(`🛡 Todo Mi Reino seleccionado (${all.length})`);
        }
      },
      issueRtsMoveOrder: (tx, tz) => {
        issueRtsMoveTo(tx, tz);
      },
      issueRtsAttackOrder: (enemyId) => {
        issueRtsAttackTarget(enemyId);
      },
      issueRtsGatherOrder: (tx, tz) => {
        issueRtsGatherAt(tx, tz);
      },
      emitRtsGroundPing: (x, z, colorHex = 0x22d3ee) => {
        spawnRtsPing(x, z, colorHex);
      },
      aiFortifyWorldWalls: (intensity = 1) => {
        const count = Math.max(1, Math.min(3, Math.round(intensity)));
        const candidates = kingdomsList
          .filter((k) => !isHumanPlayerKingdomId(k.id) && k.wallFortificationLevel < 5)
          .sort((a, b) => b.memberIds.length - a.memberIds.length);
        let upgraded = 0;
        for (let i = 0; i < Math.min(count, candidates.length); i += 1) {
          const k = candidates[i];
          k.wallFortificationLevel += 1;
          const tier = WALL_FORTIFICATION_TIERS[Math.min(5, k.wallFortificationLevel)];
          if (Math.hypot(k.centerX - fp.posX, k.centerZ - fp.posZ) < 1200) {
            constructionParticles.emitWallConstruction(
              k.centerX,
              k.centerZ,
              k.wallRadius,
              tier.accentHex,
              2.4
            );
          }
          upgraded += 1;
        }
        if (upgraded > 0) syncInstancedKingdoms();
        return upgraded;
      },
      aiTriggerEconomyPulse: () => {
        const keysPool: ScientificResourceKey[] = ['auQ', 'madera', 'minerales', 'cry', 'eo', 'ori'];
        const nextMarket = { ...dynamicMarketRef.current };
        const pickedKey = keysPool[Math.floor(Math.random() * keysPool.length)];
        const entry = { ...nextMarket[pickedKey] };
        entry.prevPrice = entry.currentPrice;
        entry.demand = Math.max(4, entry.demand + Math.round((Math.random() - 0.35) * 18));
        entry.currentPrice = recomputeMarketPrice(entry, marketDayTickRef.current);
        nextMarket[pickedKey] = entry;
        dynamicMarketRef.current = nextMarket;
        setDynamicMarket(nextMarket);
        if (roadNetworkStatsRef.current.marketConnected) {
          creditTrafficCurrencyRef.current(45);
        }
        return `${pickedKey.toUpperCase()} → ${entry.currentPrice} Au-Q`;
      },
      aiDeployWorldCaravan: () => {
        const poolFactions: VehicleFactionId[] = ['caravana-munddi', 'expreso-paz', 'convoy-fe'];
        const fac = getVehicleFactionSpec(
          poolFactions[Math.floor(Math.random() * poolFactions.length)]
        );
        const npcKingdoms = kingdomsList.filter((k) => !isHumanPlayerKingdomId(k.id));
        const origin = npcKingdoms[Math.floor(Math.random() * npcKingdoms.length)];
        const ox = (origin?.centerX ?? 0) + (Math.random() - 0.5) * 40;
        const oz = (origin?.centerZ ?? 0) + (Math.random() - 0.5) * 40;
        const tx = ox + (Math.random() - 0.5) * 320;
        const tz = oz + (Math.random() - 0.5) * 320;
        if (vehiclesList.length < 220) {
          vehiclesList.push({
            id: `veh-ai-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            factionId: fac.id,
            ownerKind: 'npc',
            kingdomId: origin?.id ?? null,
            x: ox,
            z: oz,
            rotY: Math.atan2(tx - ox, tz - oz),
            targetX: tx,
            targetZ: tz,
            carryingCargo: {},
            cargoTotal: 0,
            returningToCapital: false,
            onFunctionalRoad: false,
            roadSpeedBonus: 0,
            tollCooldown: 0,
            deliveriesCount: 0,
            statusLabel: 'Ruta IA Autónoma',
          });
        }
        return `${fac.name} en ${origin?.name ?? 'Ruta Global'}`;
      },
      setGuardAssignment: (nodeId, role) => {
        const targets = nodes.filter(
          (n) =>
            n.isPlayerOwned &&
            !n.isFallen &&
            n.respawnTimer <= 0 &&
            (nodeId === 'ALL' || n.id === nodeId)
        );
        if (targets.length === 0) {
          logRef.current(
            '⚠ No hay unidades activas en Mi Reino para asignar guardia.',
            'warn'
          );
          return;
        }
        const pk = kingdomsList.find((k) => k.id === PLAYER_KINGDOM_ID);
        const activeTradeVeh = vehiclesList.find(
          (v) => v.ownerKind === 'player' && Boolean(v.tradeContractId)
        );
        const roadWaypoints: { x: number; z: number }[] = [
          ...drawnRoads
            .filter((dr) => !dr.isBlueprint && dr.isFunctional)
            .map((dr) => {
              const pt = dr.points[Math.floor(dr.points.length * 0.5)] ?? dr.points[0];
              return { x: pt?.x ?? 0, z: pt?.z ?? 0 };
            }),
          ...structures
            .filter((s) => s.kind === 'carretera' && s.isFunctional)
            .map((s) => ({ x: s.x, z: s.z })),
          ...structures
            .filter((s) => s.kind === 'mercado')
            .map((s) => ({ x: s.x, z: s.z })),
        ];

        for (let ti = 0; ti < targets.length; ti += 1) {
          const n = targets[ti];
          n.guardAssignment = role;
          n.delegatedOrder = null;
          n.returningToCapital = false;
          if (role === 'patrulla-ruta') {
            const rw =
              roadWaypoints.length > 0
                ? roadWaypoints[ti % roadWaypoints.length]
                : {
                    x: (pk?.centerX ?? n.x) + Math.cos(ti * 1.4) * 75,
                    z: (pk?.centerZ ?? n.z) + Math.sin(ti * 1.4) * 75,
                  };
            n.targetX = rw.x + (Math.random() - 0.5) * 14;
            n.targetZ = rw.z + (Math.random() - 0.5) * 14;
            n.action = 'explorando';
            n.thought = '🛡 Patrulla vial activa';
            n.innerThought = 'Vigilo las carreteras contra saqueadores de caravanas.';
          } else if (role === 'escolta-caravana') {
            if (activeTradeVeh) {
              n.targetX = activeTradeVeh.x;
              n.targetZ = activeTradeVeh.z;
            } else if (pk) {
              n.targetX = pk.centerX + (Math.random() - 0.5) * 26;
              n.targetZ = pk.centerZ + (Math.random() - 0.5) * 26;
            }
            n.action = 'explorando';
            n.thought = '🛡 Escoltando caravanas';
            n.innerThought = 'Protejo los convoyes comerciales hasta su destino.';
          } else if (role === 'reserva-capital') {
            if (pk) {
              const ang = (ti / Math.max(1, targets.length)) * Math.PI * 2;
              const rad = Math.max(18, pk.wallRadius * 0.72);
              n.targetX = pk.centerX + Math.cos(ang) * rad;
              n.targetZ = pk.centerZ + Math.sin(ang) * rad;
            }
            n.action = 'explorando';
            n.thought = '🛡 Guardia de Capital';
            n.innerThought = 'Custodio el perímetro y las arcas de Mi Reino.';
          } else {
            n.thought = '⚡ Libre en el mapa';
          }
          updateNodeSprite(n);
        }

        const roleLabel =
          role === 'patrulla-ruta'
            ? 'Patrulla en Carreteras'
            : role === 'escolta-caravana'
              ? 'Escolta de Caravanas'
              : role === 'reserva-capital'
                ? 'Guardia de Capital'
                : 'Autonomía Libre';
        logRef.current(
          `🛡 Orden militar aplicada a ${targets.length} unidad(es): ${roleLabel}.`,
          'ok'
        );
      },
      dispatchTradeContract: ({
        kind,
        targetKingdomId,
        resourceKey,
        amount,
        routeMode,
        manualWaypoints,
        tollEscortTier,
      }) => {
        const cleanAmt = Math.max(10, Math.min(5000, Math.round(amount)));
        const targetK = kingdomsList.find(
          (k) => k.id === targetKingdomId && !isHumanPlayerKingdomId(k.id)
        );
        if (!targetK) {
          logRef.current(
            '⚠ Selecciona un reino externo válido para enviar la caravana comercial.',
            'warn'
          );
          return;
        }
        const escortCostAuQ =
          tollEscortTier === 'escolta-elite'
            ? 75
            : tollEscortTier === 'guardia-vial'
              ? 25
              : 0;
        const curRes = sciResourcesRef.current;
        if ((curRes[resourceKey] ?? 0) < cleanAmt) {
          logRef.current(
            `⚠ No tienes ${cleanAmt} de ${resourceKey.toUpperCase()} disponibles para despachar la carga.`,
            'warn'
          );
          return;
        }
        if (escortCostAuQ > 0 && (curRes.auQ ?? 0) < escortCostAuQ && resourceKey !== 'auQ') {
          logRef.current(
            `⚠ Necesitas ${escortCostAuQ} Au-Q para contratar la escolta de peaje.`,
            'warn'
          );
          return;
        }

        let pk = kingdomsList.find((k) => k.id === PLAYER_KINGDOM_ID);
        if (!pk) {
          createOrRelocatePlayerKingdomAt(fp.posX + 95, fp.posZ + 95, false);
          pk = kingdomsList.find((k) => k.id === PLAYER_KINGDOM_ID);
        }
        const originX = pk?.centerX ?? fp.posX;
        const originZ = pk?.centerZ ?? fp.posZ;

        // Deduct physical cargo + escort cost at dispatch (lost if intercepted!)
        const deductDelta: Partial<Record<ScientificResourceKey, number>> = {
          [resourceKey]: -cleanAmt,
        };
        if (escortCostAuQ > 0) {
          deductDelta.auQ = (deductDelta.auQ ?? 0) - escortCostAuQ;
        }
        applyResourceDeltaRef.current(deductDelta as Partial<ScientificResources>);

        const waypoints: { x: number; z: number }[] = [];
        if (routeMode === 'manual' && manualWaypoints && manualWaypoints.length > 0) {
          for (const wp of manualWaypoints) {
            waypoints.push({ x: wp.x, z: wp.z });
          }
        } else {
          // Automatic route: chain up to 2 functional road/market hubs on the corridor toward target
          const totalDirect = Math.hypot(
            targetK.centerX - originX,
            targetK.centerZ - originZ
          );
          const roadHubs = [
            ...drawnRoads
              .filter((dr) => !dr.isBlueprint && dr.isFunctional)
              .map((dr) => {
                const pt =
                  dr.points[Math.floor(dr.points.length * 0.5)] ?? dr.points[0];
                return { x: pt?.x ?? 0, z: pt?.z ?? 0 };
              }),
            ...structures
              .filter((s) => s.kind === 'mercado' || (s.kind === 'carretera' && s.isFunctional))
              .map((s) => ({ x: s.x, z: s.z })),
          ]
            .filter((hub) => {
              const dStart = Math.hypot(hub.x - originX, hub.z - originZ);
              const dEnd = Math.hypot(hub.x - targetK.centerX, hub.z - targetK.centerZ);
              return dStart > 28 && dEnd > 28 && dStart + dEnd < totalDirect * 1.48;
            })
            .sort(
              (a, b) =>
                Math.hypot(a.x - originX, a.z - originZ) -
                Math.hypot(b.x - originX, b.z - originZ)
            );
          for (let hi = 0; hi < Math.min(2, roadHubs.length); hi += 1) {
            waypoints.push(roadHubs[hi]);
          }
        }
        waypoints.push({ x: targetK.centerX, z: targetK.centerZ });

        let totalDist = 0;
        let px = originX;
        let pz = originZ;
        for (const wp of waypoints) {
          totalDist += Math.hypot(wp.x - px, wp.z - pz);
          px = wp.x;
          pz = wp.z;
        }
        totalDist = Math.max(40, totalDist);

        const marketEntry = dynamicMarketRef.current[resourceKey];
        const unitPrice = marketEntry ? marketEntry.currentPrice : 2;
        const kindMult = kind === 'tratado-comercial' ? 1.35 : 1.08;
        const rewardAuQ = Math.max(
          25,
          Math.round(cleanAmt * unitPrice * kindMult)
        );
        const rewardDones = kind === 'tratado-comercial' ? 120 : 55;

        const contractId = `tc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        const facId: VehicleFactionId =
          tollEscortTier === 'escolta-elite' ? 'expreso-paz' : 'caravana-munddi';
        const firstTarget = waypoints[0];
        const veh: VehicleEntity = {
          id: `veh-tc-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          factionId: facId,
          ownerKind: 'player',
          kingdomId: PLAYER_KINGDOM_ID,
          x: originX,
          z: originZ,
          rotY: Math.atan2(firstTarget.x - originX, firstTarget.z - originZ),
          targetX: firstTarget.x,
          targetZ: firstTarget.z,
          carryingCargo: { [resourceKey]: cleanAmt },
          cargoTotal: cleanAmt,
          returningToCapital: false,
          onFunctionalRoad: false,
          roadSpeedBonus: 0,
          tollCooldown: 0,
          deliveriesCount: 0,
          statusLabel:
            kind === 'tratado-comercial'
              ? `Tratado → ${targetK.name}`
              : `Venta → ${targetK.name}`,
          tradeContractId: contractId,
          targetKingdomId: targetK.id,
          waypoints,
          waypointIdx: 0,
          tollEscortTier,
          ambushCheckTimer: 3.6,
          totalRouteDist: totalDist,
          distanceTraveled: 0,
        };
        vehiclesList.push(veh);

        const newRecord: TradeContractRecord = {
          id: contractId,
          kind,
          targetKingdomId: targetK.id,
          targetKingdomName: targetK.name,
          resourceKey,
          amount: cleanAmt,
          rewardAuQ,
          rewardDones,
          routeMode,
          waypointsCount: waypoints.length,
          tollEscortTier,
          status: 'en-transito',
          progressPct: 1,
          ambushesRepelled: 0,
          createdAt: new Date().toTimeString().slice(0, 8),
          statusNote: `Caravana despachada (${routeMode === 'manual' ? 'Ruta Manual' : 'Ruta Auto'})`,
        };
        setTradeContracts((prev) => [newRecord, ...prev].slice(0, 30));

        // Send assigned caravan escorts immediately to cover this convoy
        for (const n of nodes) {
          if (
            n.isPlayerOwned &&
            !n.isFallen &&
            n.respawnTimer <= 0 &&
            n.guardAssignment === 'escolta-caravana'
          ) {
            n.targetX = originX;
            n.targetZ = originZ;
            n.thought = `🛡 Escoltando envío → ${targetK.name}`;
            updateNodeSprite(n);
          }
        }

        spawnClashVisual(originX, originZ, 0x34d399);
        pushResourceDeltaRef.current(
          'negativo',
          `Carga Despachada (${targetK.name})`,
          `-${cleanAmt} ${resourceKey.toUpperCase()}${escortCostAuQ > 0 ? ` · -${escortCostAuQ} Au-Q escolta` : ''}`,
          `Recompensa al llegar: +${rewardAuQ} Au-Q · +${rewardDones} Dones`
        );
        logRef.current(
          `🚚 ${kind === 'tratado-comercial' ? 'Tratado Comercial' : 'Venta Simple'} enviado a ${targetK.name}: ${cleanAmt} ${resourceKey.toUpperCase()} (${routeMode.toUpperCase()}, ${waypoints.length} tramo(s)). Si llega sin robo, cobrarás +${rewardAuQ} Au-Q.`,
          'ok'
        );
      },
      getCameraLookSpot: () => ({
        x: Math.round(fp.posX - Math.sin(fp.yaw) * 48),
        z: Math.round(fp.posZ - Math.cos(fp.yaw) * 48),
      }),
      advancePlayerTroops: (
        distanceMeters = 140,
        direction = 'frente',
        actorMode = 'J1'
      ) => {
        const dist = Math.max(25, Math.min(1800, Math.round(distanceMeters || 140)));
        const dirNorm = direction.toLowerCase();
        let dx = -Math.sin(fp.yaw) * dist;
        let dz = -Math.cos(fp.yaw) * dist;
        if (dirNorm.includes('norte')) {
          dx = 0;
          dz = -dist;
        } else if (dirNorm.includes('sur')) {
          dx = 0;
          dz = dist;
        } else if (dirNorm.includes('este')) {
          dx = dist;
          dz = 0;
        } else if (dirNorm.includes('oeste')) {
          dx = -dist;
          dz = 0;
        }

        let units: GlobalCharacterNode[] = [];
        if (actorMode === 'J2') {
          units = getNodesForSlot('J2', true);
          if (units.length === 0) {
            const pk2 = kingdomsList.find((k) => k.id === PLAYER2_KINGDOM_ID);
            const bx = pk2 ? pk2.centerX : fp.posX + 26;
            const bz = pk2 ? pk2.centerZ : fp.posZ + 26;
            for (let i = 0; i < 4; i += 1) {
              const spawned = spawnNodeInternal(
                'masculino',
                'guerrero',
                bx + (i - 1.5) * 6,
                bz + 6,
                100 + i
              );
              spawned.id = `j2-unit-${Date.now()}-${i}`;
              spawned.name = `Vanguardia J2-${i + 1}`;
              assignNodeToPlayerKingdom(spawned, 'J2');
              spawned.thought = '🔥 Escuadra Jugador 2 lista';
              updateNodeSprite(spawned);
              units.push(spawned);
            }
          }
        } else {
          units = nodes.filter(
            (n) => n.isPlayerOwned && !n.isFallen && n.respawnTimer <= 0
          );
          if (units.length === 0) {
            for (let i = 0; i < 3; i += 1) {
              const spawned = spawnNodeInternal(
                i % 2 === 0 ? 'masculino' : 'femenino',
                'guerrero',
                fp.posX + (i - 1) * 8,
                fp.posZ + 12,
                200 + i
              );
              assignNodeToPlayerKingdom(spawned);
              units.push(spawned);
            }
          }
          setSelectedUnitIds(units.slice(0, RTS_RING_CAP).map((u) => u.id));
        }

        const worldHalf = getWorldHalf();
        const cx =
          units.reduce((acc, u) => acc + u.x, 0) / Math.max(1, units.length);
        const cz =
          units.reduce((acc, u) => acc + u.z, 0) / Math.max(1, units.length);
        const tx = Math.max(-worldHalf + 50, Math.min(worldHalf - 50, cx + dx));
        const tz = Math.max(-worldHalf + 50, Math.min(worldHalf - 50, cz + dz));
        const cols = Math.max(1, Math.ceil(Math.sqrt(units.length)));
        const nowSec = performance.now() / 1000;

        units.forEach((u, idx) => {
          const row = Math.floor(idx / cols);
          const col = idx % cols;
          const ox = units.length > 1 ? (col - (cols - 1) * 0.5) * 4.5 : 0;
          const oz =
            units.length > 1
              ? (row - (Math.ceil(units.length / cols) - 1) * 0.5) * 4.5
              : 0;
          u.combatTargetId = null;
          u.returningToCapital = false;
          u.targetX = Math.max(-worldHalf + 45, Math.min(worldHalf - 45, tx + ox));
          u.targetZ = Math.max(-worldHalf + 45, Math.min(worldHalf - 45, tz + oz));
          u.action = 'explorando';
          u.delegatedOrder = {
            type: 'rts-mover',
            label: `Avance ${dist}m`,
            targetX: u.targetX,
            targetZ: u.targetZ,
            issuedByKing: actorMode === 'J2' ? 'Jugador 2' : 'Voz RTS',
            expiresAt: nowSec + 45,
          };
          u.thought = `📍 Avance (${Math.round(u.targetX)}, ${Math.round(u.targetZ)})`;
          updateNodeSprite(u);
        });

        spawnRtsPing(tx, tz, actorMode === 'J2' ? 0xf59e0b : 0x22d3ee);
        flashRtsOrder(
          `📍 ${actorMode === 'J2' ? '[J2] ' : ''}${units.length} tropas avanzan ${dist}m → (${Math.round(tx)}, ${Math.round(tz)})`
        );
        logRef.current(
          `📍 Orden de voz (${actorMode}): ${units.length} tropa(s) avanzan ${dist}m hacia (${Math.round(tx)}, ${Math.round(tz)}).`,
          'ok'
        );

        return {
          movedCount: units.length,
          targetX: Math.round(tx),
          targetZ: Math.round(tz),
          aiReaction:
            'Exploradores neutrales despejaron el corredor ante el avance en formación.',
        };
      },
      attackKingdomByQuery: (query, actorMode = 'J1', intensity = 'total') => {
        const selfId = getKingdomIdForSlot(actorMode);
        let external = kingdomsList.filter((k) => k.id !== selfId && !isHumanPlayerKingdomId(k.id));
        if (external.length === 0) {
          apiRef.current?.startRandomKingdomsWorld(6, 48);
          external = kingdomsList.filter((k) => k.id !== selfId && !isHumanPlayerKingdomId(k.id));
        }

        const norm = (s: string) =>
          s
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .trim();
        const q = norm(query || '');
        const otherHumanId = actorMode === 'J2' ? PLAYER_KINGDOM_ID : PLAYER2_KINGDOM_ID;
        const otherHumanK = kingdomsList.find((k) => k.id === otherHumanId) ?? null;
        const asksOtherHuman =
          otherHumanK &&
          ((actorMode === 'J2' && /(jugador 1|\bj1\b|mi reino|soberano|cupula)/.test(q)) ||
            (actorMode === 'J1' && /(jugador 2|\bj2\b|bastion|coalicion)/.test(q)));
        let targetK =
          (asksOtherHuman ? otherHumanK : null) ??
          external.find((k) => q && norm(k.name).includes(q)) ??
          external.find((k) => q && norm(k.kingName).includes(q)) ??
          null;

        if (!targetK && q.includes('imperio') && external.length > 0) {
          const sorted = [...external].sort(
            (a, b) => b.memberIds.length - a.memberIds.length
          );
          targetK = sorted[0];
          if (targetK && !norm(targetK.name).includes('imperio')) {
            targetK.name = `Imperio ${targetK.name}`;
          }
        }
        if (!targetK) {
          targetK =
            [...external].sort(
              (a, b) => b.memberIds.length - a.memberIds.length
            )[0] ?? null;
        }
        if (!targetK) {
          return {
            ok: false,
            kingdomName: query || 'Objetivo',
            attackersCount: 0,
            targetX: 0,
            targetZ: 0,
            aiReaction: 'No se encontraron reinos rivales disponibles en el mapa.',
            scoreDelta: 0,
          };
        }

        if (actorMode === 'J1' && !isHumanPlayerKingdomId(targetK.id)) {
          apiRef.current?.setKingdomDiplomacyStatus(targetK.id, 'guerra');
        }

        let attackers: GlobalCharacterNode[] = [];
        if (actorMode === 'J2') {
          attackers = getNodesForSlot('J2', true);
          if (attackers.length < 4) {
            const need = 4 - attackers.length;
            const pk2 = kingdomsList.find((k) => k.id === PLAYER2_KINGDOM_ID);
            const spawnBaseX = pk2 ? pk2.centerX : targetK.centerX - 85;
            const spawnBaseZ = pk2 ? pk2.centerZ : targetK.centerZ + 65;
            for (let i = 0; i < need; i += 1) {
              const spawned = spawnNodeInternal(
                i % 2 === 0 ? 'masculino' : 'femenino',
                'guerrero',
                spawnBaseX + i * 7,
                spawnBaseZ + (i % 2) * 7,
                300 + i
              );
              spawned.id = `j2-strike-${Date.now()}-${i}`;
              spawned.name = `Asalto J2-${attackers.length + 1}`;
              assignNodeToPlayerKingdom(spawned, 'J2');
              attackers.push(spawned);
            }
          }
        } else {
          attackers = nodes.filter(
            (n) => n.isPlayerOwned && !n.isFallen && n.respawnTimer <= 0
          );
          if (attackers.length < 3) {
            const need = 3 - attackers.length;
            for (let i = 0; i < need; i += 1) {
              const spawned = spawnNodeInternal(
                i % 2 === 0 ? 'masculino' : 'femenino',
                'guerrero',
                fp.posX + i * 7,
                fp.posZ + 14,
                400 + i
              );
              assignNodeToPlayerKingdom(spawned);
              attackers.push(spawned);
            }
          }
          setSelectedUnitIds(attackers.slice(0, RTS_RING_CAP).map((u) => u.id));
        }

        if (intensity === 'vanguardia' && attackers.length > 2) {
          attackers = attackers.slice(0, Math.max(2, Math.ceil(attackers.length / 2)));
        }

        const defenders = nodes.filter(
          (n) =>
            n.kingdomId === targetK!.id && !n.isFallen && n.respawnTimer <= 0
        );
        const nowSec = performance.now() / 1000;

        attackers.forEach((u, idx) => {
          const def =
            defenders.length > 0
              ? defenders[idx % defenders.length]
              : null;
          if (def) {
            u.diplomacyMap[def.id] = 'enemigo';
            def.diplomacyMap[u.id] = 'enemigo';
            u.combatTargetId = def.id;
          }
          u.returningToCapital = false;
          u.targetX = targetK!.centerX + (Math.random() - 0.5) * 18;
          u.targetZ = targetK!.centerZ + (Math.random() - 0.5) * 18;
          u.action = 'atacando';
          u.delegatedOrder = {
            type: 'atacar',
            label: `Asalto vs ${targetK!.name}`,
            targetX: u.targetX,
            targetZ: u.targetZ,
            targetNodeId: def?.id,
            issuedByKing: actorMode === 'J2' ? 'Jugador 2' : 'Mi Reino',
            expiresAt: nowSec + 60,
          };
          u.thought = `⚔ ¡Asalto a ${targetK!.name}!`;
          u.innerThought = `Avanzamos sobre ${targetK!.name} por orden táctica de voz.`;
          updateNodeSprite(u);
        });

        // AI World Reaction: Rival kingdom fortifies wall & rallies counter-defense!
        let wallUpgraded = false;
        if (targetK.wallFortificationLevel < 5) {
          targetK.wallFortificationLevel += 1;
          wallUpgraded = true;
          rebuildKingdomCordonMesh(targetK);
        }
        defenders.slice(0, 6).forEach((d, idx) => {
          const targetAtt = attackers[idx % attackers.length];
          if (targetAtt) {
            d.combatTargetId = targetAtt.id;
            d.targetX = targetAtt.x;
            d.targetZ = targetAtt.z;
          }
          d.action = 'atacando';
          d.thought = `🛡 ¡Defensa de ${targetK!.name}!`;
          d.innerThought = `Repelimos la incursión de ${actorMode === 'J2' ? 'Jugador 2' : 'Mi Reino'}.`;
          updateNodeSprite(d);
        });
        syncInstancedKingdoms();

        spawnClashVisual(targetK.centerX, targetK.centerZ, 0xf43f5e);
        spawnRtsPing(targetK.centerX, targetK.centerZ, 0xf43f5e);
        flashRtsOrder(
          `⚔ ${actorMode === 'J2' ? '[J2] ' : ''}Ofensiva (${attackers.length} tropas) → ${targetK.name}`
        );
        fp.flyTarget = {
          x: targetK.centerX,
          y: 44,
          z: targetK.centerZ + 68,
        };

        const aiReaction = `${targetK.name} (Rey ${targetK.kingName}) movilizó ${Math.min(6, defenders.length)} defensores al combate${wallUpgraded ? ` y elevó su muralla a Nv.${targetK.wallFortificationLevel}` : ''}.`;
        logRef.current(
          `⚔ Ofensiva por Voz (${actorMode}): ${attackers.length} unidad(es) atacan ${targetK.name} (${Math.round(targetK.centerX)}, ${Math.round(targetK.centerZ)}). Reacción IA: ${aiReaction}`,
          'warn'
        );

        return {
          ok: true,
          kingdomName: targetK.name,
          attackersCount: attackers.length,
          targetX: Math.round(targetK.centerX),
          targetZ: Math.round(targetK.centerZ),
          aiReaction,
          scoreDelta: 45 + attackers.length * 8,
        };
      },
      executeDirectStrategicCommand: (cmd: DirectCommandSpec): DirectCommandExecutionResult => {
        const slot: 'J1' | 'J2' = cmd.actorSlot === 'J2' ? 'J2' : 'J1';
        const kingdomId = getKingdomIdForSlot(slot);

        if (slot === 'J1') {
          const afford = canAffordDirectCost(
            sciResourcesRef.current,
            donesBalanceRef.current,
            cmd.resourceBudget
          );
          if (!afford.affordable) {
            const msg = `⚠ Comando "${cmd.title}" cancelado: ${afford.missingLabel ?? 'recursos insuficientes'}.`;
            logRef.current(msg, 'warn');
            return {
              ok: false,
              commandTitle: cmd.title,
              objectiveLabel: cmd.objectiveLabel,
              unitsDeployed: 0,
              resourcesSpentLabel: formatDirectCostCompact(cmd.resourceBudget),
              impactAchieved: afford.missingLabel ?? 'Recursos insuficientes',
            };
          }
        }

        let pk = kingdomsList.find((k) => k.id === kingdomId);
        if (!pk) {
          createOrRelocatePlayerKingdomAt(
            fp.posX + (slot === 'J2' ? -145 : 95),
            fp.posZ + (slot === 'J2' ? -125 : 95),
            false,
            slot
          );
          pk = kingdomsList.find((k) => k.id === kingdomId);
        }

        // Deduct exact allocated resource budget for J1
        const spentEntries: Partial<ScientificResources> = {};
        let donesCost = 0;
        for (const [k, rawV] of Object.entries(cmd.resourceBudget)) {
          const v = typeof rawV === 'number' ? Math.round(rawV) : 0;
          if (v <= 0) continue;
          if (k === 'dones') {
            donesCost += v;
          } else {
            (spentEntries as Record<string, number>)[k] = -v;
          }
        }
        if (slot === 'J1') {
          if (Object.keys(spentEntries).length > 0) {
            applyResourceDeltaRef.current(spentEntries);
          }
          if (donesCost > 0) {
            setDonesBalance((d) => Math.max(0, d - donesCost));
          }
        }

        let pool = getNodesForSlot(slot, true).filter((n) => n.kingdomRank !== 'rey');
        if (pool.length === 0) {
          const allSlotNodes = getNodesForSlot(slot, true);
          pool = allSlotNodes;
        }
        if (pool.length === 0) {
          const baseX = pk?.centerX ?? fp.posX;
          const baseZ = pk?.centerZ ?? fp.posZ;
          for (let i = 0; i < 2; i += 1) {
            const spawned = spawnNodeInternal(
              i % 2 === 0 ? 'masculino' : 'femenino',
              cmd.preferredProfessions[0] ?? 'guerrero',
              baseX + (i - 0.5) * 8,
              baseZ + 10,
              460 + i
            );
            if (slot === 'J2') {
              spawned.id = `j2-cmd-${Date.now()}-${i}`;
              spawned.name = `Escuadra J2-${i + 1}`;
            }
            assignNodeToPlayerKingdom(spawned, slot);
            pool.push(spawned);
          }
        }

        const quota =
          cmd.troopQuota === 'ALL'
            ? pool.length
            : Math.max(1, Math.min(pool.length, cmd.troopQuota));

        const txBase = cmd.targetCoords?.x ?? pk?.centerX ?? fp.posX;
        const tzBase = cmd.targetCoords?.z ?? pk?.centerZ ?? fp.posZ;

        const rankedPool = [...pool].sort((a, b) => {
          const prefA = cmd.preferredProfessions.indexOf(a.profession);
          const prefB = cmd.preferredProfessions.indexOf(b.profession);
          const rankA = prefA === -1 ? 99 : prefA;
          const rankB = prefB === -1 ? 99 : prefB;
          if (rankA !== rankB) return rankA - rankB;
          const scoreA = a.hp / Math.max(1, a.maxHp) + a.weaponLevel * 0.2;
          const scoreB = b.hp / Math.max(1, b.maxHp) + b.weaponLevel * 0.2;
          if (Math.abs(scoreB - scoreA) > 0.15) return scoreB - scoreA;
          return (
            Math.hypot(a.x - txBase, a.z - tzBase) -
            Math.hypot(b.x - txBase, b.z - tzBase)
          );
        });

        const selected = rankedPool.slice(0, quota);
        const nowSec = performance.now() / 1000;

        // Apply tactical/optimal budget buffs cleanly onto deployed squad
        selected.forEach((u) => {
          if (cmd.allocationTier === 'tactico') {
            u.hp = Math.min(u.maxHp, u.hp + Math.round(u.maxHp * 0.2));
            u.attackPower = Math.max(u.attackPower, Math.round(u.attackPower * 1.15));
          } else if (cmd.allocationTier === 'optimo') {
            u.hp = u.maxHp;
            u.weaponLevel = Math.min(10, u.weaponLevel + 1);
            u.attackPower = Math.max(u.attackPower, Math.round(u.attackPower * 1.3));
          }
        });

        let impactAchieved = cmd.impactSummary;
        let focusX = txBase;
        let focusZ = tzBase;
        let pingHex = 0x22d3ee;

        if (cmd.objectiveType === 'assault-kingdom') {
          const external = kingdomsList.filter(
            (k) => k.id !== kingdomId && !isHumanPlayerKingdomId(k.id)
          );
          const targetK =
            external.find((k) => k.id === cmd.targetId) ??
            [...external].sort((a, b) => a.memberIds.length - b.memberIds.length)[0];

          if (targetK) {
            focusX = targetK.centerX;
            focusZ = targetK.centerZ;
            pingHex = 0xf43f5e;
            if (slot === 'J1') {
              apiRef.current?.setKingdomDiplomacyStatus(targetK.id, 'guerra');
            }
            if (cmd.allocationTier === 'optimo' && targetK.wallFortificationLevel > 0) {
              targetK.wallFortificationLevel = Math.max(0, targetK.wallFortificationLevel - 1);
              rebuildKingdomCordonMesh(targetK);
              syncInstancedKingdoms();
            }
            const defenders = nodes.filter(
              (n) => n.kingdomId === targetK.id && !n.isFallen && n.respawnTimer <= 0
            );
            selected.forEach((u, idx) => {
              const def = defenders.length > 0 ? defenders[idx % defenders.length] : null;
              if (def) {
                u.diplomacyMap[def.id] = 'enemigo';
                def.diplomacyMap[u.id] = 'enemigo';
                u.combatTargetId = def.id;
              }
              u.returningToCapital = false;
              u.targetX = targetK.centerX + (Math.random() - 0.5) * 16;
              u.targetZ = targetK.centerZ + (Math.random() - 0.5) * 16;
              u.action = 'atacando';
              u.delegatedOrder = {
                type: 'atacar',
                label: `Orden Directa vs ${targetK.name}`,
                targetX: u.targetX,
                targetZ: u.targetZ,
                targetNodeId: def?.id,
                issuedByKing: pk?.kingName ?? slot,
                expiresAt: nowSec + 75,
              };
              u.thought = `⚔ Asalto Directo: ${targetK.name}`;
              u.innerThought = `Cumplo orden directa (${cmd.allocationTier}) contra ${targetK.name}.`;
              recordLearning(u, `Comando directo: asalto a ${targetK.name}`);
              updateNodeSprite(u);
            });
            spawnClashVisual(targetK.centerX, targetK.centerZ, 0xf43f5e);
            impactAchieved = `${selected.length} unidades en ofensiva (${cmd.allocationTier}) sobre ${targetK.name}${cmd.allocationTier === 'optimo' ? ' · Muralla rival debilitada' : ''}.`;
          }
        } else if (cmd.objectiveType === 'capture-stadium') {
          const stadium =
            FULL_STADIUM_CATALOG.find((s) => s.id === cmd.targetId) ??
            FULL_STADIUM_CATALOG[0];
          focusX = stadium.x;
          focusZ = stadium.z;
          pingHex = stadium.accentHex;
          selected.forEach((u, idx) => {
            const ang = (idx / Math.max(1, selected.length)) * Math.PI * 2;
            const jx = Math.cos(ang) * 8;
            const jz = Math.sin(ang) * 8;
            u.combatTargetId = null;
            u.returningToCapital = false;
            u.targetX = stadium.x + jx;
            u.targetZ = stadium.z + jz;
            u.action = 'atacando';
            u.delegatedOrder = {
              type: 'estadio',
              label: `Conquista: ${stadium.name}`,
              targetX: u.targetX,
              targetZ: u.targetZ,
              stadiumId: stadium.id,
              issuedByKing: pk?.kingName ?? slot,
              expiresAt: nowSec + 75,
            };
            u.thought = `🏟 Orden Directa: ${stadium.name}`;
            u.innerThought = `Capturaré ${stadium.name} con refuerzo ${cmd.allocationTier}.`;
            recordLearning(u, `Desplegado a capturar ${stadium.name}`);
            updateNodeSprite(u);
          });
          spawnClashVisual(stadium.x, stadium.z, stadium.accentHex);
          impactAchieved = `${selected.length} gladiadores desplegados en ${stadium.name} (${cmd.allocationTier}).`;
        } else if (cmd.objectiveType === 'targeted-gather') {
          const targetRes: ScientificResourceKey = cmd.targetResource ?? 'auQ';
          pingHex = 0x10b981;
          const matchingSources: { x: number; z: number; label: string }[] = [];

          if (targetRes === 'madera' || targetRes === 'alimento') {
            const wantFruit = targetRes === 'alimento';
            for (const t of trees) {
              if (t.remaining <= 0) continue;
              if ((t.kind === 'frutal') === wantFruit) {
                matchingSources.push({
                  x: t.x,
                  z: t.z,
                  label: wantFruit ? 'Árbol Frutal' : 'Bosque Maderero',
                });
              }
            }
          } else if (targetRes === 'minerales') {
            for (const m of mines) {
              if (m.remaining > 0) {
                matchingSources.push({ x: m.x, z: m.z, label: 'Mina de Minerales' });
              }
            }
          }
          for (const dep of deposits) {
            if (dep.remaining > 0 && dep.resourceKey === targetRes) {
              matchingSources.push({ x: dep.x, z: dep.z, label: dep.label });
            }
          }
          // Fallback to any remaining deposit if exact resource depleted nearby
          if (matchingSources.length === 0) {
            for (const dep of deposits) {
              if (dep.remaining > 0) {
                matchingSources.push({ x: dep.x, z: dep.z, label: dep.label });
              }
            }
          }

          const refX = pk?.centerX ?? fp.posX;
          const refZ = pk?.centerZ ?? fp.posZ;
          matchingSources.sort(
            (a, b) => Math.hypot(a.x - refX, a.z - refZ) - Math.hypot(b.x - refX, b.z - refZ)
          );

          const bonusYield =
            cmd.allocationTier === 'optimo' ? 14 : cmd.allocationTier === 'tactico' ? 7 : 0;

          selected.forEach((u, idx) => {
            const src =
              matchingSources[idx % Math.max(1, Math.min(matchingSources.length, 6))] ?? {
                x: refX + 65,
                z: refZ + 65,
                label: `Veta ${targetRes.toUpperCase()}`,
              };
            if (idx === 0) {
              focusX = src.x;
              focusZ = src.z;
            }
            u.combatTargetId = null;
            u.returningToCapital = false;
            u.targetX = src.x;
            u.targetZ = src.z;
            u.action = 'explorando';
            if (bonusYield > 0) {
              u.carryingCargo[targetRes] = (u.carryingCargo[targetRes] ?? 0) + bonusYield;
              u.cargoTotal += bonusYield;
            }
            u.delegatedOrder = {
              type: 'extraer',
              label: `Extraer ${targetRes.toUpperCase()}`,
              targetX: src.x,
              targetZ: src.z,
              issuedByKing: pk?.kingName ?? slot,
              expiresAt: nowSec + 90,
            };
            u.thought = `⛏ Extracción Directa: ${targetRes.toUpperCase()}`;
            u.innerThought = `Voy directo a ${src.label} para abastecer la Capital de ${targetRes.toUpperCase()}.`;
            recordLearning(u, `Extracción quirúrgica asignada: ${targetRes.toUpperCase()}`);
            updateNodeSprite(u);
          });
          impactAchieved = `${selected.length} especialista(s) en ruta directa a vetas de ${targetRes.toUpperCase()}${bonusYield > 0 ? ` (+${bonusYield}/u bono de carga)` : ''}.`;
        } else if (cmd.objectiveType === 'fortify-dominion') {
          pingHex = 0xf59e0b;
          if (pk) {
            focusX = pk.centerX;
            focusZ = pk.centerZ;
            if (cmd.allocationTier === 'optimo' && pk.wallFortificationLevel < 5) {
              pk.wallFortificationLevel += 1;
            }
            rebuildKingdomCordonMesh(pk);
            syncInstancedKingdoms();
            constructionParticles.emitWallConstruction(
              pk.centerX,
              pk.centerZ,
              pk.wallRadius,
              0xf59e0b,
              3.0
            );
          }
          selected.forEach((u, idx) => {
            const role: GuardAssignment = idx % 2 === 0 ? 'patrulla-ruta' : 'reserva-capital';
            u.guardAssignment = role;
            u.delegatedOrder = null;
            u.targetX = (pk?.centerX ?? fp.posX) + Math.cos(idx * 1.4) * ((pk?.wallRadius ?? 45) * 0.85);
            u.targetZ = (pk?.centerZ ?? fp.posZ) + Math.sin(idx * 1.4) * ((pk?.wallRadius ?? 45) * 0.85);
            u.thought = `🛡 Blindaje Directo (${role})`;
            updateNodeSprite(u);
          });
          impactAchieved = `Dominio blindado: ${selected.length} defensores en perímetro/rutas${pk ? ` · Muralla Nv.${pk.wallFortificationLevel}` : ''}.`;
        } else if (cmd.objectiveType === 'escorted-convoy') {
          pingHex = 0x38bdf8;
          const partner =
            kingdomsList.find((k) => k.id === cmd.targetId && !isHumanPlayerKingdomId(k.id)) ??
            kingdomsList.find((k) => !isHumanPlayerKingdomId(k.id));
          if (partner) {
            focusX = partner.centerX;
            focusZ = partner.centerZ;
            const surplusKey: ScientificResourceKey =
              sciResourcesRef.current.madera >= sciResourcesRef.current.minerales
                ? 'madera'
                : 'minerales';
            const cargoAmt = Math.min(40, Math.max(15, Math.floor((sciResourcesRef.current[surplusKey] ?? 20) * 0.15)));
            if ((sciResourcesRef.current[surplusKey] ?? 0) >= 15) {
              apiRef.current?.dispatchTradeContract({
                kind: 'tratado-comercial',
                targetKingdomId: partner.id,
                resourceKey: surplusKey,
                amount: cargoAmt,
                routeMode: 'auto',
                tollEscortTier:
                  cmd.allocationTier === 'optimo'
                    ? 'escolta-elite'
                    : cmd.allocationTier === 'tactico'
                      ? 'guardia-vial'
                      : 'sin-escolta',
              });
            }
            selected.forEach((u) => {
              u.guardAssignment = 'escolta-caravana';
              u.delegatedOrder = {
                type: 'rts-mover',
                label: `Escolta → ${partner.name}`,
                targetX: partner.centerX,
                targetZ: partner.centerZ,
                issuedByKing: pk?.kingName ?? slot,
                expiresAt: nowSec + 75,
              };
              u.thought = `🚚 Escolta Directa → ${partner.name}`;
              updateNodeSprite(u);
            });
            impactAchieved = `Convoy despachado hacia ${partner.name} con ${selected.length} escoltas (${cmd.allocationTier}).`;
          }
        } else if (cmd.objectiveType === 'claim-void-dones') {
          pingHex = 0xa855f7;
          const refX = pk?.centerX ?? fp.posX;
          const refZ = pk?.centerZ ?? fp.posZ;
          const openDones = dones50
            .filter((d) => !d.collected)
            .sort(
              (a, b) =>
                Math.hypot(a.x - refX, a.z - refZ) - Math.hypot(b.x - refX, b.z - refZ)
            );
          selected.forEach((u, idx) => {
            const targetDon = openDones[idx % Math.max(1, openDones.length)];
            if (targetDon) {
              if (idx === 0) {
                focusX = targetDon.x;
                focusZ = targetDon.z;
              }
              u.combatTargetId = null;
              u.returningToCapital = false;
              u.targetX = targetDon.x;
              u.targetZ = targetDon.z;
              u.action = 'explorando';
              u.delegatedOrder = {
                type: 'rts-mover',
                label: `Don #${targetDon.index}`,
                targetX: targetDon.x,
                targetZ: targetDon.z,
                issuedByKing: pk?.kingName ?? slot,
                expiresAt: nowSec + 90,
              };
              u.thought = `✨ Rumbo a Don #${targetDon.index}`;
              u.innerThought = `Recuperaré el Don #${targetDon.index} (${targetDon.label}).`;
              updateNodeSprite(u);
            }
          });
          impactAchieved =
            openDones.length > 0
              ? `${selected.length} explorador(es) en ruta a Dones libres (Don #${openDones[0].index}).`
              : 'Todos los Dones del Vacío han sido reclamados.';
        }

        spawnRtsPing(focusX, focusZ, pingHex);
        minimapPingRef.current = {
          x: focusX,
          z: focusZ,
          expiresAt: performance.now() + 3400,
        };
        flashRtsOrder(`🎯 ${cmd.title} · ${selected.length} unid.`);
        const spentStr = formatDirectCostCompact(cmd.resourceBudget);
        pushResourceDeltaRef.current(
          'mixto',
          `Orden Directa: ${cmd.title}`,
          `${selected.length} unid. · ${spentStr}`,
          impactAchieved,
          { x: focusX, y: getElev(focusX, focusZ) + 7, z: focusZ }
        );
        pushGuideNewsRef.current(
          'aeter',
          `Orden Directa: ${cmd.title}`,
          `Objetivo: ${cmd.objectiveLabel} | Recursos: ${spentStr} | ${impactAchieved}`,
          '#fbbf24',
          { x: focusX, z: focusZ }
        );
        logRef.current(
          `🎯 [${slot}] ${cmd.title} | Objetivo: ${cmd.objectiveLabel} | Recursos: ${spentStr} | Impacto: ${impactAchieved}`,
          'ok'
        );

        return {
          ok: true,
          commandTitle: cmd.title,
          objectiveLabel: cmd.objectiveLabel,
          unitsDeployed: selected.length,
          resourcesSpentLabel: spentStr,
          impactAchieved,
          targetCoords: { x: Math.round(focusX), z: Math.round(focusZ) },
        };
      },
      restoreSavedWorld: (saved) => {
        if (typeof saved.worldSizeMeters === 'number') {
          worldSizeMetersRef.current = saved.worldSizeMeters;
        }
        const savedKingdomCount = Math.max(
          0,
          (saved.kingdoms?.filter((k) => !isHumanPlayerKingdomId(k.id)).length ?? initialNodeCount)
        );
        fp.posX = 0;
        fp.posY = 46;
        fp.posZ = 95;
        fp.targetPosY = 46;
        fp.targetFov = 66;
        camera.fov = 66;
        camera.updateProjectionMatrix();
        setCameraFov(66);
        fp.yaw = 0;
        fp.pitch = -0.68;
        fp.targetYaw = 0;
        fp.targetPitch = -0.68;
        fp.flyTarget = null;
        selectionRingMesh.visible = false;
        setSelectedStructure(null);
        setFollowingNodeId(null);
        setSelectedUnitIds([]);
        setMarqueeRect(null);
        populateGlobalWorld(savedKingdomCount || initialNodeCount);
        const playerSavedK = saved.kingdoms?.find((k) => k.id === PLAYER_KINGDOM_ID);
        if (playerSavedK) {
          createOrRelocatePlayerKingdomAt(playerSavedK.centerX, playerSavedK.centerZ, false, 'J1');
          const pk = kingdomsList.find((k) => k.id === PLAYER_KINGDOM_ID);
          if (pk) {
            pk.wallFortificationLevel = playerSavedK.wallFortificationLevel ?? 0;
            rebuildKingdomCordonMesh(pk);
            syncInstancedKingdoms();
          }
          fp.posX = playerSavedK.centerX;
          fp.posZ = playerSavedK.centerZ + 68;
        }
        const player2SavedK = saved.kingdoms?.find((k) => k.id === PLAYER2_KINGDOM_ID);
        if (player2SavedK) {
          createOrRelocatePlayerKingdomAt(player2SavedK.centerX, player2SavedK.centerZ, false, 'J2');
          const pk2 = kingdomsList.find((k) => k.id === PLAYER2_KINGDOM_ID);
          if (pk2) {
            pk2.wallFortificationLevel = player2SavedK.wallFortificationLevel ?? 0;
            rebuildKingdomCordonMesh(pk2);
            syncInstancedKingdoms();
          }
        }
        minimapStaticDirty = true;
      },
      resetGlobalWorld: (count) => {
        fp.posX = 0;
        fp.posY = 46;
        fp.posZ = 95;
        fp.targetPosY = 46;
        fp.targetFov = 66;
        camera.fov = 66;
        camera.updateProjectionMatrix();
        setCameraFov(66);
        fp.yaw = 0;
        fp.pitch = -0.68;
        fp.targetYaw = 0;
        fp.targetPitch = -0.68;
        fp.flyTarget = null;
        selectionRingMesh.visible = false;
        setSelectedStructure(null);
        setFollowingNodeId(null);
        setSelectedUnitIds([]);
        setMarqueeRect(null);
        populateGlobalWorld(count);
      },
    };

    let animId = 0;
    let softwareTimerId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let uiTimer = 0;
    let gazeTimer = 0;
    let lastGazeSig = '';
    const gazeNdc = new THREE.Vector2(0, 0);
    const gazeRaycaster = new THREE.Raycaster();
    gazeRaycaster.far = 2400;
    const gazeTargetsBuffer: THREE.Object3D[] = [];
    let heavyUiTimer = 0;
    let atlasTimer = 0;
    let kingdomCheckTimer = 0;
    let legendarySpawnTimer = 0;
    let interBankBattleTimer = 0;
    let councilAutoTimer = 0;
    let npcReincarnationTimer = 0;
    let userProductionTimer = 0;
    let roadTrafficTimer = 0;
    let kingdomMarketTimer = 0;
    let aiCommsTimer = 8;
    let frameCount = 0;
    let kingdomTickCounter = 0;
    let kingdomSliceCursor = 0;
    let fpsAccumMs = 0;
    let fpsFrames = 0;
    let measuredFps = 60;
    const priorityNodeIds = new Set<string>();

    const commitGazeInspect = (next: FirstPersonGazeInspect | null) => {
      const sig = next
        ? `${next.key}|${next.distanceM ?? ''}|${next.subtitle}|${next.details.join('|')}|${next.actions.map((a) => a.id).join(',')}`
        : '';
      if (sig === lastGazeSig) return;
      lastGazeSig = sig;
      setGazeInspect(next);
    };

    const updateFirstPersonGazeInspect = () => {
      if (
        cameraStyleRef.current !== 'primera-persona' ||
        !showHudRef.current ||
        activeMenuRef.current.open ||
        activeArenaBattleRef.current ||
        spectatorSessionRef.current
      ) {
        if (gazePanelPinnedRef.current) setGazePanelPinned(false);
        commitGazeInspect(null);
        return;
      }

      // While hovering or pinning an observed structure panel, hold its details & action menu steady
      if (
        gazeInspectRef.current?.isStructure &&
        (gazePanelHoveredRef.current || gazePanelPinnedRef.current)
      ) {
        return;
      }

      gazeRaycaster.setFromCamera(gazeNdc, camera);
      gazeTargetsBuffer.length = 0;
      for (const ch of worldEntitiesGroup.children) gazeTargetsBuffer.push(ch);
      for (const ch of floatingCitiesGroup.children) gazeTargetsBuffer.push(ch);
      for (const ch of virtualizedCrowd.getInteractiveTargets()) gazeTargetsBuffer.push(ch);
      for (const ch of drawnRoadsGroup.children) gazeTargetsBuffer.push(ch);
      for (const ch of directRoutesGroup.children) gazeTargetsBuffer.push(ch);
      for (const ch of messengersGroup.children) gazeTargetsBuffer.push(ch);
      for (const ch of drawnWallsGroup.children) gazeTargetsBuffer.push(ch);
      for (const ch of instancedResources.group.children) {
        if (ch instanceof THREE.InstancedMesh) gazeTargetsBuffer.push(ch);
      }
      for (const ch of instancedKingdoms.group.children) {
        if (ch instanceof THREE.InstancedMesh) gazeTargetsBuffer.push(ch);
      }
      gazeTargetsBuffer.push(globeTerrain.groundMesh);
      gazeTargetsBuffer.push(globeTerrain.oceanMesh);

      const hits = gazeRaycaster.intersectObjects(gazeTargetsBuffer, true);
      let pickedHit: THREE.Intersection | null = null;
      for (let i = 0; i < hits.length; i += 1) {
        const h = hits[i];
        if (h.object instanceof THREE.Sprite) continue;
        // Skip transparent sector beacons that don't carry interactiveTarget
        if (
          h.object !== globeTerrain.groundMesh &&
          h.object !== globeTerrain.oceanMesh &&
          !h.object.userData.interactiveTarget &&
          !(h.object instanceof THREE.InstancedMesh) &&
          !drawnRoadsGroup.children.includes(h.object) &&
          !directRoutesGroup.children.includes(h.object) &&
          !messengersGroup.children.includes(h.object) &&
          !drawnWallsGroup.children.includes(h.object)
        ) {
          // Allow child meshes of drawnRoads/drawnWalls/directRoutes/messengers groups
          let p: THREE.Object3D | null = h.object.parent;
          let isRoadOrWallChild = false;
          while (p) {
            if (
              p === drawnRoadsGroup ||
              p === directRoutesGroup ||
              p === messengersGroup ||
              p === drawnWallsGroup
            ) {
              isRoadOrWallChild = true;
              break;
            }
            p = p.parent;
          }
          if (!isRoadOrWallChild) continue;
        }
        pickedHit = h;
        break;
      }

      if (!pickedHit) {
        // Sky dome / celestial astro check
        const cosP = Math.cos(fp.pitch);
        const fx = -Math.sin(fp.yaw) * cosP;
        const fy = Math.sin(fp.pitch);
        const fz = -Math.cos(fp.yaw) * cosP;
        const sunDir = skyMat.uniforms.uSunDir.value;
        const sunDot = fx * sunDir.x + fy * sunDir.y + fz * sunDir.z;
        const skyLabel =
          SKY_PRESETS.find((s) => s.id === currentSkyPreset)?.label ?? 'Cielo';
        const cardinal = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'][
          Math.round(((((-fp.yaw * 180) / Math.PI) % 360) + 360) % 360 / 45) % 8
        ];
        const pDeg = Math.round((fp.pitch * 180) / Math.PI);
        if (sunDot > 0.96) {
          commitGazeInspect({
            key: `sky-sun-${currentSkyPreset}`,
            category: 'Bóveda Celeste',
            title:
              currentSkyPreset === 'noche-estrellada'
                ? 'Astro Lunar Principal'
                : 'Disco Solar del Globo',
            subtitle: `Atmósfera: ${skyLabel}`,
            details: [`Rumbo ${cardinal}`, `Elevación +${Math.max(0, pDeg)}°`],
            distanceM: null,
            coordsText: null,
            isStructure: false,
            targetKind: 'cielo',
            actions: [],
          });
        } else {
          commitGazeInspect({
            key: `sky-${currentSkyPreset}`,
            category: 'Bóveda Celeste',
            title: skyLabel,
            subtitle:
              pDeg >= 35
                ? 'Cenit atmosférico del globo terráqueo'
                : 'Horizonte atmosférico',
            details: [`Rumbo ${cardinal}`, `Inclinación ${pDeg >= 0 ? `+${pDeg}` : pDeg}°`],
            distanceM: null,
            coordsText: null,
            isStructure: false,
            targetKind: 'cielo',
            actions: [],
          });
        }
        return;
      }

      const distM = Math.max(1, Math.round(pickedHit.distance));
      const hx = pickedHit.point.x;
      const hz = pickedHit.point.z;
      const coordsText = `${Math.round(hx)}, ${Math.round(hz)}`;
      const tag = pickedHit.object.userData.interactiveTarget as
        | { kind: string; id?: string; bankKind?: InstitutionalBankKind }
        | undefined;

      if (tag) {
        if (tag.kind === 'nucleo') {
          const ownCount = nodes.filter((n) => n.isPlayerOwned && !n.isFallen).length;
          commitGazeInspect({
            key: 'nucleo',
            category: 'Estructura Soberana',
            title: 'Núcleo Central · Bóveda del Mundo',
            subtitle: 'Centro maestro de Dones, tecnología cuántica y tesorería real',
            details: [
              `${donesBalanceRef.current.toLocaleString('es-ES')} Dones`,
              `${Math.round(sciResourcesRef.current.auQ).toLocaleString('es-ES')} Au-Q`,
              `${ownCount} aliados activos`,
            ],
            distanceM: distM,
            coordsText,
            isStructure: true,
            targetKind: 'nucleo',
            actions: [
              { id: 'abrir-nucleo', label: 'Abrir Bóveda [F]', tone: 'amber' },
              { id: 'sintesis-tech', label: 'Síntesis Tech', tone: 'cyan' },
              { id: 'habilidades', label: 'Habilidades', tone: 'emerald' },
              { id: 'dones-50', label: '50 Dones', tone: 'rose' },
            ],
          });
          return;
        }
        if (tag.kind === 'procesador-cuantico') {
          commitGazeInspect({
            key: 'qcore',
            category: 'Estructura Cuántica',
            title: 'Procesador Cuántico Q-CORE',
            subtitle: 'Motor PBR adaptativo, sombreado espacial y telemetría del globo',
            details: [
              `${measuredFps} FPS`,
              `DPR ${qFrameState.effectiveDpr.toFixed(2)}`,
              `Visión ${Math.round(qFrameState.renderRadius)}m`,
            ],
            distanceM: distM,
            coordsText,
            isStructure: true,
            targetKind: 'procesador-cuantico',
            actions: [
              { id: 'abrir-qcore', label: 'Ajustes Q-CORE [F]', tone: 'amber' },
              { id: 'cambiar-cielo', label: 'Cambiar Cielo', tone: 'cyan' },
              { id: 'alternar-quantum', label: 'Alternar Quantum', tone: 'emerald' },
            ],
          });
          return;
        }
        if (tag.kind === 'capital-reino') {
          const slot: 'J1' | 'J2' = tag.id === 'capital-j2' ? 'J2' : 'J1';
          const pk = kingdomsList.find(
            (k) => k.id === (slot === 'J2' ? PLAYER2_KINGDOM_ID : PLAYER_KINGDOM_ID)
          );
          commitGazeInspect({
            key: `capital-${slot}`,
            category: 'Estructura Capital',
            title: pk?.name ?? `Capital ${slot}`,
            subtitle: `Sede soberana · ${pk?.memberIds.length ?? 0} miembros · Muralla Nv.${pk?.wallFortificationLevel ?? 0}/5`,
            details: [
              `Expansión Tier ${pk?.wallExpansionTier ?? 0}`,
              `Radio ${Math.round(pk?.wallRadius ?? 42)}m`,
              `Rey: ${pk?.kingName ?? slot}`,
            ],
            distanceM: distM,
            coordsText,
            isStructure: true,
            targetKind: 'capital-reino',
            targetId: tag.id,
            actions: [
              { id: 'gestionar', label: 'Gestionar Capital [F]', tone: 'amber' },
              { id: 'fortificar-muralla', label: 'Fortificar Muralla', tone: 'emerald' },
              { id: 'reparar-muralla', label: 'Reparar Muralla', tone: 'cyan' },
              { id: 'reclutar-tropa', label: '+ Reclutar Tropa', tone: 'emerald' },
              { id: 'extraer-recursos', label: 'Extraer Recursos', tone: 'cyan' },
            ],
          });
          return;
        }
        if (tag.kind === 'banco-institucional' && tag.bankKind) {
          const bSpec = getInstitutionalBankSpec(tag.bankKind);
          const isEmbassy = bSpec.tier === 'embajada-banco';
          const liq = Math.max(1_000_000, Math.round(sciResourcesRef.current.auQ)) * 3;
          commitGazeInspect({
            key: `bank-${tag.id ?? tag.bankKind}`,
            category: isEmbassy ? 'Estructura Embajada' : 'Estructura Bancaria',
            title: bSpec.label,
            subtitle: isEmbassy
              ? 'Embajada conectada a la Red Económica Global y rutas comerciales'
              : 'Reserva institucional, bóveda 3× y acuñación de Monedas Paz',
            details: [
              `Liquidez ${liq.toLocaleString('es-ES')} Au-Q`,
              'Tasa: 1 Paz = 100 Au-Q',
            ],
            distanceM: distM,
            coordsText,
            isStructure: true,
            targetKind: 'banco-institucional',
            targetId: tag.id,
            bankKind: tag.bankKind,
            actions: isEmbassy
              ? [
                  { id: 'consultar-banco', label: 'Mercado Global [F]', tone: 'amber' },
                  { id: 'mercado-vial', label: 'Materiales Viales', tone: 'emerald' },
                  { id: 'ver-bancos', label: 'Sedes Bancarias', tone: 'cyan' },
                ]
              : [
                  { id: 'consultar-banco', label: 'Consultar Banco [F]', tone: 'amber' },
                  { id: 'acunar-paz', label: 'Acuñar 10 Paz', tone: 'emerald' },
                ],
          });
          return;
        }
        if ((tag.kind === 'estadio-arena' || tag.kind === 'puerta-dimension') && tag.id) {
          const stSpec = FULL_STADIUM_CATALOG.find((s) => s.id === tag.id);
          if (stSpec) {
            commitGazeInspect({
              key: `stadium-${stSpec.id}`,
              category: 'Estructura Arena · Cartas',
              title: stSpec.name,
              subtitle: `${stSpec.subtitle} · Guardián: ${stSpec.guardianName}`,
              details: [
                `Nivel ${stSpec.tier}/5`,
                `Duelo de Cartas Extendido`,
                `Botín +${stSpec.rewards.auQ} Au-Q · +${stSpec.rewards.conoc} Conoc`,
              ],
              distanceM: distM,
              coordsText,
              isStructure: true,
              targetKind: tag.kind,
              targetId: stSpec.id,
              actions: [
                { id: 'duelo-1v1', label: 'Duelo Cartas 1v1 [F]', tone: 'amber' },
                { id: 'duelo-grupo', label: 'Escuadra 3v3', tone: 'rose' },
                { id: 'espectador', label: 'Espectador', tone: 'cyan' },
                { id: 'desafiar', label: 'Configurar', tone: 'emerald' },
              ],
            });
            return;
          }
        }
        if (tag.kind === 'fuente-reencarnacion' && tag.id) {
          const fSpec = REINCARNATION_FOUNTAINS.find((f) => f.id === tag.id);
          if (fSpec) {
            commitGazeInspect({
              key: `fountain-${fSpec.id}`,
              category: 'Estructura Mística',
              title: fSpec.name,
              subtitle: 'Santuario de reencarnación y rituales del Consejo del Aéter',
              details: [
                'Invocación: 3 aliados · 100 Ori · 3 Dones',
                'Energía ancestral activa',
              ],
              distanceM: distM,
              coordsText,
              isStructure: true,
              targetKind: 'fuente-reencarnacion',
              targetId: fSpec.id,
              actions: [
                { id: 'abrir-fuente', label: 'Abrir Fuente [F]', tone: 'amber' },
                { id: 'ritual-consejo', label: 'Ritual Sagrado', tone: 'cyan' },
              ],
            });
            return;
          }
        }
        if (tag.kind === 'ciudad-flotante' && tag.id) {
          const fc = floatingCitiesRef.current.find((c) => c.id === tag.id);
          if (fc) {
            commitGazeInspect({
              key: `fc-${fc.id}`,
              category: 'Estructura Aérea',
              title: fc.name,
              subtitle: `Ciudadela suspendida · Altitud ${Math.round(fc.altitude)}m · Dueño: ${fc.ownerName}`,
              details: [
                fc.tourismOpen ? 'Turismo Abierto' : 'Turismo Cerrado',
                `Entrada ${fc.ticketPriceAuQ} Au-Q`,
                `Recaudado +${fc.tourismRevenueAuQ} Au-Q`,
              ],
              distanceM: distM,
              coordsText,
              isStructure: true,
              targetKind: 'ciudad-flotante',
              targetId: fc.id,
              actions: [
                { id: 'interactuar-fc', label: 'Abrir Ciudadela [F]', tone: 'amber' },
                { id: 'miniatura-3d', label: 'Vista Miniatura', tone: 'cyan' },
                { id: 'alternar-turismo', label: fc.tourismOpen ? 'Cerrar Turismo' : 'Abrir Turismo', tone: 'emerald' },
              ],
            });
            return;
          }
        }
        if (tag.kind === 'don50' && tag.id) {
          const d = dones50.find((x) => x.id === tag.id && !x.collected);
          if (d) {
            commitGazeInspect({
              key: `don-${d.id}`,
              category: 'Don del Vacío',
              title: `Don #${d.index} · ${d.label}`,
              subtitle: d.categoryLabel,
              details: ['+1,500 Dones al recolectar'],
              distanceM: distM,
              coordsText,
              isStructure: false,
              targetKind: 'don50',
              targetId: d.id,
              actions: [],
            });
            return;
          }
        }
        if (tag.kind === 'reliquia-legendaria' && tag.id) {
          commitGazeInspect({
            key: `relic-${tag.id}`,
            category: 'Reliquia Legendaria',
            title: 'Reliquia Antigua del Globo',
            subtitle: 'Botín de alto rango para reinos y campeones',
            details: ['Toca para reclamar al acercarte'],
            distanceM: distM,
            coordsText,
            isStructure: false,
            targetKind: 'reliquia-legendaria',
            targetId: tag.id,
            actions: [],
          });
          return;
        }
        if (tag.kind === 'node' && tag.id) {
          const nd = nodes.find((n) => n.id === tag.id);
          if (nd) {
            const kd = nd.kingdomId
              ? kingdomsList.find((k) => k.id === nd.kingdomId)
              : null;
            const profLabel = getProfessionSpec(nd.profession).shortLabel;
            const bankShort = shortBankName(nd.bankId);
            const estAtk = Math.round(
              nd.attackPower + nd.weaponLevel * 6 + (nd.cardNumber >= 26 ? 12 : nd.cardNumber >= 11 ? 5 : 0)
            );
            commitGazeInspect({
              key: `node-${nd.id}`,
              category: nd.isPlayerOwned ? 'Tropa Aliada' : 'Unidad del Mundo',
              title: `${nd.name} · Carta #${nd.cardNumber} (${profLabel})`,
              subtitle: `${kd ? kd.name : 'Independiente'} · ${bankShort} · ${nd.action}`,
              details: [
                `HP ${Math.round(nd.hp)}/${Math.round(nd.maxHp)}`,
                `ATK ${estAtk}`,
                `Arma Nv.${nd.weaponLevel}`,
                `${nd.combatWins} vic.`,
              ],
              distanceM: distM,
              coordsText,
              isStructure: false,
              targetKind: 'node',
              targetId: nd.id,
              actions: [],
            });
            return;
          }
        }
        if (tag.id) {
          const st = structures.find((s) => s.id === tag.id);
          if (st) {
            const movable = isPlayerMovableStructure(st);
            const actions: FirstPersonGazeAction[] = [];
            let structDetails: string[] = [];
            if (st.kind === 'carretera') {
              structDetails = [
                `Fort. Nv.${st.fortificationLevel}/5`,
                `+${st.tollsCollected} Au-Q peajes`,
                `${st.passesCount} tránsitos`,
                st.isFunctional ? 'Conectada a Mercado' : 'Pendiente de Mercado',
              ];
              if (movable) {
                actions.push({ id: 'fortificar', label: 'Fortificar [F]', tone: 'amber' });
                actions.push({ id: 'reparar', label: 'Reparar', tone: 'cyan' });
                actions.push({ id: 'conectar', label: 'Conectar', tone: 'emerald' });
                actions.push({ id: 'materiales', label: 'Materiales', tone: 'emerald' });
                actions.push({ id: 'rotar', label: 'Rotar 45°', tone: 'cyan' });
              }
            } else {
              const fnLabel =
                st.kind === 'mercado'
                  ? 'Abrir Mercado [F]'
                  : st.kind === 'equipo-mejoras-armas'
                    ? 'Abrir Armería [F]'
                    : st.kind === 'recoleccion-pura'
                      ? 'Abrir Recolección [F]'
                      : 'Abrir Función [F]';
              actions.push({ id: 'abrir-funcion', label: fnLabel, tone: 'amber' });
              if (st.kind === 'mercado') {
                structDetails = [
                  `Rotación ${Math.round(((st.mesh.rotation.y * 180) / Math.PI) % 360)}°`,
                  `Au-Q ${Math.round(sciResourcesRef.current.auQ).toLocaleString('es-ES')}`,
                  `Tráfico ${Math.round(sciResourcesRef.current.auQ > 0 ? 1 : 0) ? 'Activo' : 'Listo'}`,
                ];
                actions.push({ id: 'materiales', label: 'Materiales Viales', tone: 'emerald' });
                actions.push({ id: 'cartera-economia', label: 'Cartera y Contratos', tone: 'cyan' });
              } else if (st.kind === 'equipo-mejoras-armas') {
                structDetails = [
                  `Rotación ${Math.round(((st.mesh.rotation.y * 180) / Math.PI) % 360)}°`,
                  `Arma T${craftedWeaponTierRef.current || 1}`,
                  `Ori ${Math.round(sciResourcesRef.current.ori)} · Eo ${Math.round(sciResourcesRef.current.eo)}`,
                ];
              } else if (st.kind === 'recoleccion-pura') {
                structDetails = [
                  `Mad ${Math.round(sciResourcesRef.current.madera)} · Min ${Math.round(sciResourcesRef.current.minerales)}`,
                  `Alim ${Math.round(sciResourcesRef.current.alimento)}`,
                ];
                actions.push({ id: 'extraer-aqui', label: 'Extraer con Tropas', tone: 'emerald' });
              } else {
                structDetails = [
                  `Rotación ${Math.round(((st.mesh.rotation.y * 180) / Math.PI) % 360)}°`,
                ];
              }
              if (movable) {
                actions.push({ id: 'rotar', label: 'Rotar 45°', tone: 'cyan' });
                actions.push({ id: 'editar', label: 'Editar / Mover', tone: 'emerald' });
              }
            }
            commitGazeInspect({
              key: `struct-${st.id}`,
              category: movable ? 'Estructura Propia' : 'Estructura de Reino',
              title: getStructureLabel(st.kind),
              subtitle: `Dueño: ${st.ownerName}${st.kind === 'carretera' ? (st.isFunctional ? ' · Funcional' : ' · Sin Mercado') : ''}`,
              details: structDetails,
              distanceM: distM,
              coordsText,
              isStructure: true,
              targetKind: st.kind,
              targetId: st.id,
              actions,
            });
            return;
          }
        }
      }

      // Check active kingdom messengers & direct routes near hit point
      for (let i = 0; i < messengersList.length; i += 1) {
        const ms = messengersList[i];
        if (Math.hypot(hx - ms.x, hz - ms.z) <= 6.5) {
          const r = directRoutes.find((item) => item.id === ms.routeId);
          commitGazeInspect({
            key: `messenger-${ms.id}`,
            category: 'Emisario en Ruta',
            title: `Mensajero de ${ms.kingdomName}`,
            subtitle: `${ms.rulerName} · Resta ${Math.max(0, Math.round(ms.totalRouteMeters * (1 - ms.progress)))}m`,
            details: [
              r?.convertedRoadId ? 'Sobre Carretera' : 'Sobre Ruta Directa',
              `${Math.round(ms.speedMps)} m/s`,
            ],
            distanceM: distM,
            coordsText,
            isStructure: true,
            targetKind: 'mensajero-reino',
            targetId: ms.id,
            actions: [
              { id: 'recibir-mensaje', label: 'Recibir Mensaje [F]', tone: 'emerald' },
              ...(r && !r.convertedRoadId
                ? [{ id: 'convertir-ruta', label: 'Convertir en Carretera', tone: 'amber' as const }]
                : []),
            ],
          });
          return;
        }
      }
      for (let i = 0; i < directRoutes.length; i += 1) {
        const dr = directRoutes[i];
        if (dr.convertedRoadId) continue;
        if (pointToPolylineDistance(hx, hz, dr.points) <= 5.5) {
          const convCost = computeDirectRouteConversionCost(dr.lengthMeters);
          commitGazeInspect({
            key: `direct-route-${dr.id}`,
            category: 'Ruta Directa de Mensajeros',
            title: `Senda · ${dr.kingdomName}`,
            subtitle: `${dr.lengthMeters}m · Emisarios hacia tu Capital`,
            details: [`Coste carretera: ${formatResourceCostText(convCost)}`],
            distanceM: distM,
            coordsText,
            isStructure: true,
            targetKind: 'ruta-directa',
            targetId: dr.id,
            actions: [
              { id: 'convertir-ruta', label: 'Invertir en Carretera [F]', tone: 'amber' },
            ],
          });
          return;
        }
      }

      // Check drawn roads / drawn walls near hit point
      for (let i = 0; i < drawnRoads.length; i += 1) {
        const dr = drawnRoads[i];
        if (pointToPolylineDistance(hx, hz, dr.points) <= 6.5) {
          commitGazeInspect({
            key: `droad-${dr.id}`,
            category: 'Estructura Vial',
            title: dr.isBlueprint ? 'Plano de Carretera' : 'Carretera Trazada',
            subtitle: `${dr.lengthMeters}m · ${dr.isFunctional ? 'Conectada a Mercado' : 'Pendiente de Mercado'}`,
            details: [
              `Fort. Nv.${dr.fortificationLevel}/5`,
              `+${dr.tollsCollected} Au-Q`,
              `${dr.passesCount} pasos`,
            ],
            distanceM: distM,
            coordsText,
            isStructure: true,
            targetKind: 'carretera-trazada',
            targetId: dr.id,
            actions: dr.isBlueprint
              ? [
                  { id: 'construir-via', label: 'Construir Vía [F]', tone: 'emerald' },
                  { id: 'descartar-via', label: 'Descartar Plano', tone: 'rose' },
                ]
              : [
                  { id: 'fortificar', label: 'Fortificar [F]', tone: 'amber' },
                  { id: 'reparar', label: 'Reparar Bordes', tone: 'cyan' },
                  { id: 'materiales', label: 'Materiales', tone: 'emerald' },
                ],
          });
          return;
        }
      }
      for (let i = 0; i < drawnWalls.length; i += 1) {
        const wl = drawnWalls[i];
        if (pointToPolylineDistance(hx, hz, wl.points) <= 6.5) {
          commitGazeInspect({
            key: `dwall-${wl.id}`,
            category: 'Estructura Defensiva',
            title: wl.isBlueprint ? 'Plano de Muro Inteligente' : 'Muro Inteligente',
            subtitle: `${wl.lengthMeters}m · HP ${Math.round(wl.hp)}/${Math.round(wl.maxHp)}`,
            details: [
              `Fort. Nv.${wl.fortificationLevel}/5`,
              wl.isFunctional ? 'Perímetro activo' : 'Inactivo / Dañado',
            ],
            distanceM: distM,
            coordsText,
            isStructure: true,
            targetKind: 'muro-trazado',
            targetId: wl.id,
            actions: wl.isBlueprint
              ? [
                  { id: 'construir-muro', label: 'Construir Muro [F]', tone: 'emerald' },
                  { id: 'ver-murallas', label: 'Gestionar Murallas', tone: 'cyan' },
                ]
              : [
                  { id: 'fortificar-muro', label: 'Fortificar Muro [F]', tone: 'amber' },
                  { id: 'reparar-muro', label: 'Reparar Muro', tone: 'emerald' },
                  { id: 'ver-murallas', label: 'Gestionar Murallas', tone: 'cyan' },
                ],
          });
          return;
        }
      }

      // Check instanced resources (Trees, Mines, Scientific Deposits) near hit point
      treeGrid.queryRadius(hx, hz, 4.8, qTrees);
      if (qTrees.length > 0) {
        let bestT = qTrees[0];
        let bestTd = Math.hypot(bestT.x - hx, bestT.z - hz);
        for (let i = 1; i < qTrees.length; i += 1) {
          const d = Math.hypot(qTrees[i].x - hx, qTrees[i].z - hz);
          if (d < bestTd) {
            bestTd = d;
            bestT = qTrees[i];
          }
        }
        if (bestT.remaining > 0) {
          commitGazeInspect({
            key: `tree-${bestT.id}`,
            category: 'Recurso Forestal',
            title: bestT.kind === 'frutal' ? 'Árbol Frutal del Globo' : 'Pino Maderero',
            subtitle: bestT.kind === 'frutal' ? 'Fuente de alimento natural' : 'Fuente de madera noble',
            details: [`Reserva ${Math.round(bestT.remaining)}/${bestT.maxYield}`],
            distanceM: distM,
            coordsText,
            isStructure: false,
            targetKind: 'arbol',
            targetId: bestT.id,
            actions: [],
          });
          return;
        }
      }

      mineGrid.queryRadius(hx, hz, 5.2, qMines);
      if (qMines.length > 0) {
        let bestM = qMines[0];
        let bestMd = Math.hypot(bestM.x - hx, bestM.z - hz);
        for (let i = 1; i < qMines.length; i += 1) {
          const d = Math.hypot(qMines[i].x - hx, qMines[i].z - hz);
          if (d < bestMd) {
            bestMd = d;
            bestM = qMines[i];
          }
        }
        if (bestM.remaining > 0) {
          commitGazeInspect({
            key: `mine-${bestM.id}`,
            category: 'Yacimiento Mineral',
            title: 'Mina Profunda',
            subtitle: bestM.discovered ? 'Mina explorada y activa' : 'Veta mineral detectada',
            details: [`Reserva ${Math.round(bestM.remaining)}/${bestM.maxYield}`],
            distanceM: distM,
            coordsText,
            isStructure: false,
            targetKind: 'mina',
            targetId: bestM.id,
            actions: [],
          });
          return;
        }
      }

      depositGrid.queryRadius(hx, hz, 4.8, qDeposits);
      if (qDeposits.length > 0) {
        let bestD = qDeposits[0];
        let bestDd = Math.hypot(bestD.x - hx, bestD.z - hz);
        for (let i = 1; i < qDeposits.length; i += 1) {
          const d = Math.hypot(qDeposits[i].x - hx, qDeposits[i].z - hz);
          if (d < bestDd) {
            bestDd = d;
            bestD = qDeposits[i];
          }
        }
        if (bestD.remaining > 0) {
          commitGazeInspect({
            key: `dep-${bestD.id}`,
            category: 'Veta Científica',
            title: `Cristal de ${bestD.label}`,
            subtitle: 'Recurso estratégico de alto valor tecnológico',
            details: [`Reserva ${Math.round(bestD.remaining)}/${bestD.maxYield}`],
            distanceM: distM,
            coordsText,
            isStructure: false,
            targetKind: 'veta-cientifica',
            targetId: bestD.id,
            actions: [],
          });
          return;
        }
      }

      // Check Kingdom Walls (instancedKingdoms)
      if (instancedKingdoms.group.children.includes(pickedHit.object)) {
        let nearestK: KingdomInternal | null = null;
        let nearestKd = Infinity;
        for (let i = 0; i < kingdomsList.length; i += 1) {
          const k = kingdomsList[i];
          const ringDiff = Math.abs(Math.hypot(hx - k.centerX, hz - k.centerZ) - k.wallRadius);
          if (ringDiff < nearestKd) {
            nearestKd = ringDiff;
            nearestK = k;
          }
        }
        if (nearestK && nearestKd < 22) {
          const isPlayerK =
            nearestK.id === PLAYER_KINGDOM_ID || nearestK.id === PLAYER2_KINGDOM_ID;
          commitGazeInspect({
            key: `kwall-${nearestK.id}`,
            category: isPlayerK ? 'Muralla Propia' : 'Muralla de Reino',
            title: `Muralla de ${nearestK.name}`,
            subtitle: `Rey: ${nearestK.kingName} · ${nearestK.memberIds.length} miembros`,
            details: [`Fort. Nv.${nearestK.wallFortificationLevel}/5`, `Radio ${Math.round(nearestK.wallRadius)}m`],
            distanceM: distM,
            coordsText,
            isStructure: true,
            targetKind: 'muralla-reino',
            targetId: nearestK.id,
            actions: isPlayerK
              ? [
                  { id: 'fortificar-muralla', label: 'Fortificar Muralla [F]', tone: 'emerald' },
                  { id: 'reparar-muralla', label: 'Reparar Muralla', tone: 'cyan' },
                  { id: 'ver-reino', label: 'Gestionar Reino', tone: 'amber' },
                ]
              : [
                  { id: 'ver-reino', label: 'Inspeccionar Reino [F]', tone: 'amber' },
                  { id: 'paz-diplomatica', label: 'Proponer Paz', tone: 'emerald' },
                  { id: 'desafiar-reino', label: 'Desafiar Reino', tone: 'rose' },
                ],
          });
          return;
        }
      }

      // Ocean or Solid Globe Terrain biome inspection
      if (pickedHit.object === globeTerrain.oceanMesh) {
        commitGazeInspect({
          key: 'ocean-border',
          category: 'Geografía del Globo',
          title: 'Océano Perimetral del Mundo',
          subtitle: 'Límite marítimo natural del globo terráqueo',
          details: ['Aguas profundas navegables'],
          distanceM: distM,
          coordsText,
          isStructure: false,
          targetKind: 'oceano',
          actions: [],
        });
        return;
      }

      const worldHalf = getWorldHalf();
      const biomeSample = sampleGlobeBiome(hx, hz, worldHalf);
      const slopeInfo = getTerrainSlope(hx, hz, worldHalf);
      const biomeTitle =
        biomeSample.biome === 'oceano'
          ? 'Océano Perimetral'
          : biomeSample.biome === 'costa'
            ? 'Costa Arenosa del Globo'
            : biomeSample.biome === 'bosque'
              ? 'Zona Boscosa Fértil'
              : biomeSample.biome === 'meseta'
                ? 'Meseta Elevada'
                : biomeSample.biome === 'montana'
                  ? biomeSample.elevation > 44
                    ? 'Cumbre Nevada de Alta Montaña'
                    : 'Cordillera Rocosa'
                  : 'Llanura Central del Globo';
      commitGazeInspect({
        key: `terrain-${biomeSample.biome}-${Math.round(biomeSample.elevation)}`,
        category: 'Relieve Sólido',
        title: biomeTitle,
        subtitle: `Elevación ${Math.round(biomeSample.elevation)}m · Pendiente ${Math.round(slopeInfo.slope * 100)}%`,
        details: ['Terreno sólido físico'],
        distanceM: distM,
        coordsText,
        isStructure: false,
        targetKind: 'terreno',
        actions: [],
      });
    };

    const qFrameState: QuantumFrameState = {
      avgFrameMs: 16.6,
      effectiveDpr: renderer.getPixelRatio(),
      renderRadius: isSoftwareGl ? 850 : 1200,
      renderRadiusSq: (isSoftwareGl ? 850 : 1200) ** 2,
      bloomEnabled: !isSoftwareGl,
      shadowsEnabled: !isSoftwareGl,
      uiIntervalSec: 0.4,
      heavySyncIntervalSec: 1.1,
      loadFactor: 0.25,
      maxDetailedRigs: isSoftwareGl ? 40 : 64,
      simSliceDivisor: 10,
    };

    const glCtx = isSoftwareGl ? renderer.getContext() : null;
    const afterDrawYield = (cb: () => void) => {
      if (glCtx && typeof WebGL2RenderingContext !== 'undefined' && glCtx instanceof WebGL2RenderingContext) {
        const sync = glCtx.fenceSync(glCtx.SYNC_GPU_COMMANDS_COMPLETE, 0);
        if (sync) {
          glCtx.flush();
          const poll = () => {
            if (disposed) {
              glCtx.deleteSync(sync);
              return;
            }
            const status = glCtx.clientWaitSync(sync, 0, 0);
            if (status === glCtx.TIMEOUT_EXPIRED) {
              softwareTimerId = window.setTimeout(poll, 16);
              return;
            }
            glCtx.deleteSync(sync);
            softwareTimerId = window.setTimeout(cb, 32);
          };
          softwareTimerId = window.setTimeout(poll, 16);
          return;
        }
      }
      softwareTimerId = window.setTimeout(cb, 48);
    };

    const frameLoop = (now: number) => {
      if (disposed) return;
      frameCount += 1;
      const frameDeltaMs = Math.max(1, now - lastTime);
      const rawDt = Math.min(0.05, Math.max(0.001, frameDeltaMs / 1000));
      lastTime = now;
      fpsAccumMs += frameDeltaMs;
      fpsFrames += 1;
      if (fpsAccumMs >= 500) {
        measuredFps = Math.max(
          1,
          Math.min(144, Math.round((fpsFrames * 1000) / fpsAccumMs))
        );
        fpsAccumMs = 0;
        fpsFrames = 0;
      }

      const dprChanged = quantumOptimizer.step(frameDeltaMs, renderer, qFrameState);
      if (dprChanged && composer) {
        composer.setPixelRatio(qFrameState.effectiveDpr);
      }
      if (renderer.shadowMap.enabled !== qFrameState.shadowsEnabled) {
        renderer.shadowMap.enabled = qFrameState.shadowsEnabled;
        dirLight.castShadow = qFrameState.shadowsEnabled;
      }

      // 1. Damped Camera Flight & Smooth Zoom (portrait-aware horizontal framing)
      fp.yaw = THREE.MathUtils.damp(fp.yaw, fp.targetYaw, 22, rawDt);
      fp.pitch = THREE.MathUtils.damp(fp.pitch, fp.targetPitch, 22, rawDt);
      const desiredCameraFov = getAspectAdjustedFov(fp.targetFov, camera.aspect);
      if (Math.abs(camera.fov - desiredCameraFov) > 0.05) {
        camera.fov = THREE.MathUtils.damp(camera.fov, desiredCameraFov, 14, rawDt);
        camera.updateProjectionMatrix();
      }

      const liveBattle = activeArenaBattleRef.current;
      const followId = followingNodeIdRef.current;

      if (liveBattle) {
        fp.flyTarget = null;
        const stSpec =
          FULL_STADIUM_CATALOG.find((s) => s.id === liveBattle.stadiumId) ??
          FULL_STADIUM_CATALOG[0];
        const leadAlly = liveBattle.allyNodeIds
          .map((id) => nodes.find((n) => n.id === id && n.respawnTimer <= 0))
          .find(Boolean);
        const leadRival = liveBattle.rivalNodeIds
          .map((id) => nodes.find((n) => n.id === id && n.respawnTimer <= 0))
          .find(Boolean);

        // Animate active fighters inside the stadium pit dynamically
        const phase = performance.now() * 0.0024;
        if (leadAlly) {
          leadAlly.x = stSpec.x - 4.2 + Math.sin(phase * 1.3) * 1.8;
          leadAlly.z = stSpec.z + Math.cos(phase * 0.9) * 2.4;
          const tX = leadRival ? leadRival.x : stSpec.x + 5.5;
          const tZ = leadRival ? leadRival.z : stSpec.z;
          leadAlly.rotY = Math.atan2(tX - leadAlly.x, tZ - leadAlly.z);
          leadAlly.walkPhase += rawDt * 8;
          syncBoundRigImmediate(leadAlly);
        }
        if (leadRival) {
          leadRival.x = stSpec.x + 4.2 - Math.sin(phase * 1.1) * 1.8;
          leadRival.z = stSpec.z - Math.cos(phase * 0.9) * 2.4;
          const aX = leadAlly ? leadAlly.x : stSpec.x - 4.2;
          const aZ = leadAlly ? leadAlly.z : stSpec.z;
          leadRival.rotY = Math.atan2(aX - leadRival.x, aZ - leadRival.z);
          leadRival.walkPhase += rawDt * 8;
          syncBoundRigImmediate(leadRival);
        }

        const anchorX = leadAlly ? leadAlly.x : stSpec.x - 4.2;
        const anchorZ = leadAlly ? leadAlly.z : stSpec.z;
        const enemyX = leadRival ? leadRival.x : stSpec.x + 5.5;
        const enemyZ = leadRival ? leadRival.z : stSpec.z;
        const duelYaw = Math.atan2(-(enemyX - anchorX), -(enemyZ - anchorZ));

        if (combatCameraModeRef.current === 'sobre-combatiente') {
          // Over-combatant tactical chase cam directly behind/above the fighter
          const backX = anchorX + Math.sin(duelYaw) * 7.6;
          const backZ = anchorZ + Math.cos(duelYaw) * 7.6;
          fp.posX += (backX - fp.posX) * Math.min(1, rawDt * 8);
          fp.posZ += (backZ - fp.posZ) * Math.min(1, rawDt * 8);
          fp.posY += (6.6 - fp.posY) * Math.min(1, rawDt * 8);
          if (dragMode !== 'look') {
            fp.targetYaw = duelYaw;
            fp.targetPitch = -0.34;
          }
        } else {
          // First-Person perspective directly from the lead combatant's eyes
          const eyeX = anchorX - Math.sin(duelYaw) * 0.55;
          const eyeZ = anchorZ - Math.cos(duelYaw) * 0.55;
          fp.posX += (eyeX - fp.posX) * Math.min(1, rawDt * 12);
          fp.posZ += (eyeZ - fp.posZ) * Math.min(1, rawDt * 12);
          fp.posY += (2.65 - fp.posY) * Math.min(1, rawDt * 12);
          if (dragMode !== 'look') {
            fp.targetYaw = duelYaw;
            fp.targetPitch = -0.05;
          }
        }
      } else if (followId) {
        const fNode = nodes.find(
          (n) => n.id === followId && n.respawnTimer <= 0
        );
        if (fNode) {
          fp.flyTarget = null;
          const desiredX = fNode.x - Math.sin(fp.yaw) * 18;
          const desiredZ = fNode.z - Math.cos(fp.yaw) * 18;
          const desiredY =
            getSolidSurfaceCeiling(desiredX, desiredZ, getWorldHalf(), 4.0) + 10;
          fp.posX += (desiredX - fp.posX) * Math.min(1, rawDt * 6);
          fp.posZ += (desiredZ - fp.posZ) * Math.min(1, rawDt * 6);
          fp.posY += (desiredY - fp.posY) * Math.min(1, rawDt * 6);
          fp.targetPosY = fp.posY;
        }
      } else if (fp.flyTarget) {
        const targetGroundY =
          getSolidSurfaceCeiling(fp.flyTarget.x, fp.flyTarget.z, getWorldHalf(), 4.0) + 3.2;
        const safeFlyY = Math.max(fp.flyTarget.y, targetGroundY);
        fp.posX = THREE.MathUtils.damp(fp.posX, fp.flyTarget.x, 6.0, rawDt);
        fp.posY = THREE.MathUtils.damp(fp.posY, safeFlyY, 6.0, rawDt);
        fp.posZ = THREE.MathUtils.damp(fp.posZ, fp.flyTarget.z, 6.0, rawDt);
        const d = Math.hypot(
          fp.flyTarget.x - fp.posX,
          safeFlyY - fp.posY,
          fp.flyTarget.z - fp.posZ
        );
        if (d < 0.5) {
          fp.posX = fp.flyTarget.x;
          fp.posY = safeFlyY;
          fp.posZ = fp.flyTarget.z;
          fp.flyTarget = null;
        }
      }

      const touchVec = touchMoveVecRef.current;
      const keyFwd =
        (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) -
        (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0);
      const keyStrafe =
        (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) -
        (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
      const fwd = Math.max(-1, Math.min(1, keyFwd + touchVec.fwd));
      const strafe = Math.max(-1, Math.min(1, keyStrafe + touchVec.strafe));
      const gravityActive =
        !liveBattle &&
        !followId &&
        !spectatorSessionRef.current &&
        gravityEnabledRef.current;
      const keyVert = spectatorSessionRef.current || liveBattle
        ? 0
        : (keys.has('KeyE') || (!gravityActive && keys.has('Space')) ? 1 : 0) -
          (keys.has('KeyQ') || keys.has('KeyC') || keys.has('ControlLeft')
            ? 1
            : 0);
      const vert =
        spectatorSessionRef.current || liveBattle
          ? 0
          : Math.max(-1, Math.min(1, keyVert + touchVec.vert));

      const boost = keys.has('ShiftLeft') || keys.has('ShiftRight') ? 2.5 : 1;
      let roadBonus = 0;
      if (Math.abs(fwd) > 0.01 || Math.abs(strafe) > 0.01) {
        structureGrid.queryRadius(fp.posX, fp.posZ, 12, qStructs);
        for (let i = 0; i < qStructs.length; i += 1) {
          const s = qStructs[i];
          if (s.kind === 'carretera' && s.isFunctional) {
            roadBonus = Math.max(
              roadBonus,
              ROAD_FORTIFICATION_TIERS[Math.min(5, s.fortificationLevel)].speedBonus
            );
          }
        }
        if (roadBonus === 0) {
          for (let i = 0; i < drawnRoads.length; i += 1) {
            const dr = drawnRoads[i];
            if (
              !dr.isBlueprint &&
              dr.isFunctional &&
              fp.posX >= dr.minX - 6 &&
              fp.posX <= dr.maxX + 6 &&
              fp.posZ >= dr.minZ - 6 &&
              fp.posZ <= dr.maxZ + 6 &&
              pointToPolylineDistance(fp.posX, fp.posZ, dr.points) <= 5.0
            ) {
              roadBonus = Math.max(
                roadBonus,
                ROAD_FORTIFICATION_TIERS[Math.min(5, dr.fortificationLevel)].speedBonus
              );
              break;
            }
          }
        }
      }
      const spd = (spectatorSessionRef.current
        ? Math.min(34, moveSpeedRef.current)
        : moveSpeedRef.current * boost) + roadBonus;

      if (
        !liveBattle &&
        (Math.abs(fwd) > 0.01 ||
          Math.abs(strafe) > 0.01 ||
          Math.abs(vert) > 0.01)
      ) {
        fp.flyTarget = null;
        if (followId) setFollowingNodeId(null);
        const sinY = Math.sin(fp.yaw);
        const cosY = Math.cos(fp.yaw);
        const isFirstPersonFlight =
          cameraStyleRef.current === 'primera-persona' && !gravityActive;
        const cosP = isFirstPersonFlight ? Math.cos(fp.pitch) : 1;
        const eyeFwdY = isFirstPersonFlight ? Math.sin(fp.pitch) : 0;
        const moveDx = (-sinY * cosP * fwd + cosY * strafe) * spd * rawDt;
        const moveDz = (-cosY * cosP * fwd - sinY * strafe) * spd * rawDt;
        let slopeSpeedMul = 1.0;
        if (gravityActive && (Math.abs(moveDx) > 0.001 || Math.abs(moveDz) > 0.001)) {
          const curH = getElev(fp.posX, fp.posZ);
          const nextH = getElev(fp.posX + moveDx, fp.posZ + moveDz);
          const horizStep = Math.max(0.05, Math.hypot(moveDx, moveDz));
          const grade = (nextH - curH) / horizStep;
          slopeSpeedMul =
            grade > 0
              ? Math.max(0.58, 1.0 - grade * 0.72)
              : Math.min(1.28, 1.0 - grade * 0.48);
        }
        fp.posX += moveDx * slopeSpeedMul;
        fp.posZ += moveDz * slopeSpeedMul;
        if (!gravityActive) {
          const flightPitchDy = eyeFwdY * fwd * spd * rawDt;
          fp.posY = Math.max(
            2.6,
            Math.min(
              1800,
              fp.posY + flightPitchDy + vert * Math.min(spd, 450) * rawDt
            )
          );
          if (Math.abs(vert) > 0.01 || Math.abs(flightPitchDy) > 0.001) {
            fp.targetPosY = fp.posY;
          }
        } else if (keys.has('KeyE')) {
          fp.velY = Math.max(fp.velY, 18);
          fp.onGround = false;
        }
      }

      if (
        !liveBattle &&
        !followId &&
        !spectatorSessionRef.current &&
        (Math.abs(fp.zoomVelX) > 0.02 ||
          Math.abs(fp.zoomVelY) > 0.02 ||
          Math.abs(fp.zoomVelZ) > 0.02)
      ) {
        fp.posX += fp.zoomVelX * rawDt;
        fp.posZ += fp.zoomVelZ * rawDt;
        if (!gravityActive) {
          fp.posY = Math.max(2.6, Math.min(1800, fp.posY + fp.zoomVelY * rawDt));
          fp.targetPosY = fp.posY;
        }
        const zoomDecay = Math.exp(-10.5 * rawDt);
        fp.zoomVelX *= zoomDecay;
        fp.zoomVelY *= zoomDecay;
        fp.zoomVelZ *= zoomDecay;
      }

      if (gravityActive && !fp.flyTarget) {
        if (keys.has('Space') && fp.onGround) {
          fp.velY = 12.4;
          fp.onGround = false;
        }
        fp.velY = Math.max(-55, fp.velY - 26 * rawDt);
        fp.posY += fp.velY * rawDt;
        fp.targetPosY = fp.posY;
      } else if (
        !liveBattle &&
        !followId &&
        !fp.flyTarget &&
        !spectatorSessionRef.current &&
        Math.abs(vert) < 0.01 &&
        Math.abs(fp.zoomVelY) < 0.05 &&
        Math.abs(fp.posY - fp.targetPosY) > 0.04
      ) {
        fp.posY = THREE.MathUtils.damp(fp.posY, fp.targetPosY, 12, rawDt);
      }

      const camResolved = resolveWorldCollisions(
        fp.posX,
        fp.posY,
        fp.posZ,
        1.25,
        true
      );
      fp.posX = camResolved.x;
      fp.posY = camResolved.y;
      fp.posZ = camResolved.z;

      camera.position.set(fp.posX, fp.posY, fp.posZ);
      camera.rotation.set(fp.pitch, fp.yaw, 0, 'YXZ');

      skyDome.position.set(fp.posX, 0, fp.posZ);
      skyMat.uniforms.uTime.value = elapsed;

      // Texel-snapped directional shadow frustum to eliminate shadow edge shimmer
      const shadowSnap = 2;
      const sX = Math.round(fp.posX / shadowSnap) * shadowSnap;
      const sZ = Math.round(fp.posZ / shadowSnap) * shadowSnap;
      dirLight.position.set(sX + 140, 260, sZ + 120);
      dirLight.target.position.set(sX, 0, sZ);
      dirLight.target.updateMatrixWorld();
      rimLight.position.set(sX - 150, 115, sZ - 140);
      rimLight.target.position.set(sX, 0, sZ);
      rimLight.target.updateMatrixWorld();

      globeTerrain.updatePatchAroundCamera(
        fp.posX,
        fp.posZ,
        getWorldHalf(),
        elapsed,
        currentSkyPreset
      );

      // Animate Nucleus Vault & Quantum Processor Core + Player Kingdom Capital + Selected Structure Ring
      if (nucleusParts) {
        nucleusParts.coreCrystal.rotation.y += rawDt * 0.7;
        nucleusParts.outerRing.rotation.z += rawDt * 0.45;
        nucleusParts.innerRing.rotation.x -= rawDt * 0.6;
      }
      for (const kid of [PLAYER_KINGDOM_ID, PLAYER2_KINGDOM_ID]) {
        const liveHumanKingdom = kingdomsList.find((k) => k.id === kid);
        if (liveHumanKingdom?.capitalParts) {
          const capBaseY = getElev(
            liveHumanKingdom.centerX,
            liveHumanKingdom.centerZ
          );
          liveHumanKingdom.capitalParts.root.position.set(
            liveHumanKingdom.centerX,
            capBaseY,
            liveHumanKingdom.centerZ
          );
          liveHumanKingdom.capitalParts.altarCrystal.rotation.y += rawDt * 1.1;
          liveHumanKingdom.capitalParts.altarCrystal.position.y =
            2.05 + Math.sin(elapsed * 2.4) * 0.14;
          liveHumanKingdom.capitalParts.ringMesh.rotation.z -= rawDt * 0.85;
        }
      }
      animateQuantumProcessor(
        quantumParts,
        elapsed,
        rawDt,
        qFrameState.loadFactor
      );
      horizonScenery.updateFrame(elapsed, fp.posX, fp.posZ, currentSkyPreset);
      constructionParticles.updateFrame(rawDt);
      if (selectionRingMesh.visible) {
        selectionRingMesh.position.y =
          getElev(selectionRingMesh.position.x, selectionRingMesh.position.z) + 0.28;
        selectionRingMesh.scale.setScalar(1 + Math.sin(now * 0.005) * 0.08);
      }

      const selIds = selectedUnitIdsRef.current;
      let selRingIdx = 0;
      if (selIds.length > 0) {
        const pulseScale = 1 + Math.sin(now * 0.008) * 0.09;
        for (let si = 0; si < selIds.length && selRingIdx < RTS_RING_CAP; si += 1) {
          const u = nodes.find((n) => n.id === selIds[si]);
          if (u && u.isPlayerOwned && !u.isFallen && u.respawnTimer <= 0) {
            _rtsRingDummy.position.set(u.x, getElev(u.x, u.z) + 0.18, u.z);
            _rtsRingDummy.scale.setScalar(pulseScale);
            _rtsRingDummy.updateMatrix();
            unitSelectionRings.setMatrixAt(selRingIdx, _rtsRingDummy.matrix);
            selRingIdx += 1;
          }
        }
      }
      unitSelectionRings.count = selRingIdx;
      if (selRingIdx > 0 || unitSelectionRings.instanceMatrix.needsUpdate) {
        unitSelectionRings.instanceMatrix.needsUpdate = true;
      }

      // Real-time 3D Troop Advance & Combat Trajectory Vectors
      let vecIdx = 0;
      for (let ni = 0; ni < nodes.length && vecIdx < MAX_TROOP_VECTORS; ni += 1) {
        const u = nodes[ni];
        if (
          !u.isPlayerOwned ||
          u.isFallen ||
          u.respawnTimer > 0
        ) {
          continue;
        }
        const dx = u.targetX - u.x;
        const dz = u.targetZ - u.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 4.5 && u.action !== 'atacando') continue;
        const sy = getElev(u.x, u.z) + 0.55;
        const ty = getElev(u.targetX, u.targetZ) + 0.55;
        const pOff = vecIdx * 6;
        troopLinePositions[pOff] = u.x;
        troopLinePositions[pOff + 1] = sy;
        troopLinePositions[pOff + 2] = u.z;
        troopLinePositions[pOff + 3] = u.targetX;
        troopLinePositions[pOff + 4] = ty;
        troopLinePositions[pOff + 5] = u.targetZ;
        const isAtk = u.action === 'atacando' || Boolean(u.combatTargetId);
        const rC = isAtk ? 0.96 : u.squadSize && u.squadSize > 1 ? 0.98 : 0.13;
        const gC = isAtk ? 0.25 : u.squadSize && u.squadSize > 1 ? 0.75 : 0.83;
        const bC = isAtk ? 0.37 : u.squadSize && u.squadSize > 1 ? 0.14 : 0.93;
        troopLineColors[pOff] = rC;
        troopLineColors[pOff + 1] = gC;
        troopLineColors[pOff + 2] = bC;
        troopLineColors[pOff + 3] = rC;
        troopLineColors[pOff + 4] = gC;
        troopLineColors[pOff + 5] = bC;
        vecIdx += 1;
      }
      troopLineGeo.setDrawRange(0, vecIdx * 2);
      if (vecIdx > 0) {
        (troopLineGeo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
        (troopLineGeo.attributes.color as THREE.BufferAttribute).needsUpdate = true;
      }

      aiCommsTimer += rawDt;
      if (aiCommsTimer >= 34) {
        aiCommsTimer = 0;
        if (liveKingdomPoolRef.current.length > 0 && !simPausedRef.current) {
          triggerAiKingdomTransmission('idle');
        }
      }
      if (rtsPingTtl > 0) {
        rtsPingTtl -= rawDt;
        if (rtsPingTtl <= 0) {
          rtsPingMesh.visible = false;
        } else {
          const t = 1 - rtsPingTtl / rtsPingMaxTtl;
          rtsPingMesh.scale.setScalar(0.55 + t * 2.5);
          rtsPingMat.opacity = Math.max(0, (1 - t) * 0.92);
        }
      }

      // 2. Simulation Step
      const simDt = simPausedRef.current ? 0 : rawDt * simSpeedRef.current;
      elapsed += simDt;
      const qBonuses = bonusesRef.current;
      const cargaBoost =
        performance.now() < cargaSubitaUntilRef.current ? 1.4 : 1.0;

      if (simDt > 0) {
        for (const t of trees) {
          if (t.remaining <= 0) {
            t.cooldown -= simDt;
            if (t.cooldown <= 0) {
              t.remaining = t.maxYield;
              instancedResources.updateTreeScale(t, true);
            }
          }
        }
        for (const m of mines) {
          if (m.remaining <= 0) {
            m.cooldown -= simDt;
            if (m.cooldown <= 0) {
              m.remaining = m.maxYield;
              instancedResources.updateMineActive(m, true);
            }
          }
        }
        for (const dep of deposits) {
          if (dep.remaining <= 0) {
            dep.cooldown -= simDt;
            if (dep.cooldown <= 0) {
              dep.remaining = dep.maxYield;
              instancedResources.updateDepositActive(dep, true);
            }
          }
        }

        for (let i = clashFxs.length - 1; i >= 0; i -= 1) {
          const fx = clashFxs[i];
          fx.ttl -= rawDt;
          if (fx.ttl <= 0) {
            worldEntitiesGroup.remove(fx.mesh);
            disposeObjectTree(fx.mesh);
            clashFxs.splice(i, 1);
          } else {
            const p = 1 - fx.ttl / fx.maxTtl;
            fx.mesh.scale.setScalar(1 + p * 2.8);
            const mat = fx.mesh.material as THREE.MeshBasicMaterial;
            mat.opacity = 0.9 * (1 - p);
          }
        }

        for (let i = recentBattles.length - 1; i >= 0; i -= 1) {
          recentBattles[i].ttl -= simDt;
          if (recentBattles[i].ttl <= 0) recentBattles.splice(i, 1);
        }

        // Periodic Legendary Relic spawns (randomly anywhere on map)
        legendarySpawnTimer += simDt;
        if (legendarySpawnTimer >= 22) {
          legendarySpawnTimer = 0;
          const activeLegs = legendaries.filter((l) => !l.claimed).length;
          if (activeLegs < 18) {
            const c = randomGlobalCoord(Math.random() < 0.25);
            spawnLegendaryAt(c.x, c.z, Math.floor(elapsed));
          }
        }

        // Ambient 5-AI Bank Council thoughts & autonomous NPC reincarnation check
        councilAutoTimer += simDt;
        if (councilAutoTimer >= 42) {
          councilAutoTimer = 0;
          pushCouncilSpeechRef.current('idle');
        }

        npcReincarnationTimer += simDt;
        if (npcReincarnationTimer >= 14) {
          npcReincarnationTimer = 0;
          const npcFallen = nodes.find((n) => n.isFallen && !n.isPlayerOwned);
          if (npcFallen && fountains.length > 0) {
            const pickF =
              fountains[Math.floor(Math.random() * fountains.length)];
            performReincarnationInternal(npcFallen, pickF, true);
          }
        }

        // User Kingdom Production -> Feeds Reserves & User Market Stock
        userProductionTimer += simDt;
        if (userProductionTimer >= 4.5) {
          userProductionTimer = 0;
          const pNodes = nodes.filter(
            (n) => n.isPlayerOwned && !n.isFallen && n.respawnTimer <= 0
          );
          const pMarketOrAcopio = structures.filter(
            (s) =>
              s.ownerNodeId === 'player' &&
              (s.kind === 'mercado' || s.kind === 'recoleccion-pura')
          );
          if (pNodes.length > 0 || pMarketOrAcopio.length > 0) {
            const yieldBase = Math.max(
              3,
              Math.round(
                (pNodes.length * 1.4 + pMarketOrAcopio.length * 4.5) *
                  qBonuses.gatherMul
              )
            );
            const focusPool: ScientificResourceKey[] = [
              primaryFocusRef.current === 'equilibrado'
                ? 'cry'
                : primaryFocusRef.current,
              secondaryFocusRef.current && secondaryFocusRef.current !== 'equilibrado'
                ? secondaryFocusRef.current
                : 'madera',
              'alimento',
              'minerales',
              'ori',
              'eo',
            ];
            const prodKey =
              focusPool[Math.floor(elapsed) % focusPool.length] ?? 'cry';
            const deltaAmt = prodKey === 'auQ' ? yieldBase * 2 : yieldBase;
            applyResourceDeltaRef.current({
              [prodKey]: deltaAmt,
            } as Partial<ScientificResources>);

            if (autoSellUserSurplusRef.current && prodKey !== 'auQ') {
              const offerAdd = Math.max(2, Math.round(deltaAmt * 0.55));
              const nextMarket = { ...dynamicMarketRef.current };
              const entry = { ...nextMarket[prodKey] };
              entry.userOfferedStock += offerAdd;
              entry.supply += offerAdd * 0.3;
              entry.prevPrice = entry.currentPrice;
              entry.currentPrice = recomputeMarketPrice(
                entry,
                marketDayTickRef.current
              );
              nextMarket[prodKey] = entry;
              dynamicMarketRef.current = nextMarket;
              setDynamicMarket(nextMarket);
            }
          }
        }

        // Connected Road Network Merchant Traffic -> Generates spendable Traffic Au-Q
        roadTrafficTimer += simDt;
        if (roadTrafficTimer >= 4.0) {
          roadTrafficTimer = 0;
          const funcDrawn = drawnRoads.filter(
            (dr) =>
              !dr.isBlueprint && dr.isFunctional && dr.ownerNodeId === 'player'
          );
          const funcStructs = structures.filter(
            (s) =>
              s.kind === 'carretera' &&
              s.isFunctional &&
              isPlayerMovableStructure(s)
          );
          const activeLinksCount = roadLinks.filter((l) => l.isFunctional).length;
          if (
            (funcDrawn.length > 0 || funcStructs.length > 0) &&
            activeLinksCount > 0
          ) {
            const pickDrawn =
              funcDrawn.length > 0
                ? funcDrawn[Math.floor(elapsed) % funcDrawn.length]
                : null;
            const pickStruct =
              !pickDrawn && funcStructs.length > 0
                ? funcStructs[Math.floor(elapsed) % funcStructs.length]
                : null;
            const fortLv = pickDrawn
              ? pickDrawn.fortificationLevel
              : (pickStruct?.fortificationLevel ?? 0);
            const rTier = ROAD_FORTIFICATION_TIERS[Math.min(5, fortLv)];
            const tollFee = Math.round(
              (8 + Math.min(12, activeLinksCount * 2)) * rTier.tollMultiplier
            );
            let fxX = 0;
            let fxZ = 0;
            if (pickDrawn) {
              pickDrawn.passesCount += 1;
              pickDrawn.tollsCollected += tollFee;
              const midPt =
                pickDrawn.points[Math.floor(pickDrawn.points.length * 0.5)] ??
                pickDrawn.points[0];
              if (midPt) {
                fxX = midPt.x;
                fxZ = midPt.z;
              }
            } else if (pickStruct) {
              pickStruct.passesCount += 1;
              pickStruct.tollsCollected += tollFee;
              fxX = pickStruct.x;
              fxZ = pickStruct.z;
            }
            setTollGoldEarned((g) => g + tollFee);
            creditTrafficCurrencyRef.current(tollFee);
            applyResourceDeltaRef.current({ auQ: tollFee });
            creditWalletAuQRef.current(tollFee, 'Tráfico Vial');
            setRoadNetworkStats((prev) => ({
              ...prev,
              totalPasses: prev.totalPasses + 1,
              lastTollEvent: `Caravana comercial pagó +${tollFee} Au-Q en corredor conectado`,
            }));
            spawnClashVisual(fxX, fxZ, 0xfacc15);
          }
        }

        // Neighboring Kingdoms Automatic Dynamic Market (Buy User Stock & Sell Surplus)
        kingdomMarketTimer += simDt;
        if (kingdomMarketTimer >= 3.4) {
          kingdomMarketTimer = 0;
          const marketActors = nodes.filter(
            (n) => !n.isPlayerOwned && !n.isFallen && n.respawnTimer <= 0
          );
          if (marketActors.length > 0) {
            const nextMarket = { ...dynamicMarketRef.current };
            let mutated = false;

            // 1. Neighbor buys user-generated resources based on preference & taste
            const buyer =
              marketActors[
                Math.floor((elapsed * 3.7) % marketActors.length)
              ];
            const buyerDip = buyer.kingdomId
              ? kingdomDiplomacyRef.current[buyer.kingdomId]?.status
              : undefined;
            if (buyerDip !== 'guerra') {
              const tradableOrder: ScientificResourceKey[] = [
                buyer.preferredResource !== 'auQ'
                  ? buyer.preferredResource
                  : 'cry',
                getNpcArtisanItemSpec(buyer.favoriteItemId).resourceKey,
                'alimento',
                'madera',
                'minerales',
                'cry',
                'eo',
                'ori',
                'dia',
                'ng',
              ];
              const targetKey = tradableOrder.find(
                (rk) => rk !== 'auQ' && (nextMarket[rk]?.userOfferedStock ?? 0) >= 2
              );
              if (targetKey) {
                const entry = { ...nextMarket[targetKey] };
                const pazBonus = buyerDip === 'paz' ? 1.35 : 1.0;
                const qty = Math.max(
                  2,
                  Math.min(
                    Math.floor(entry.userOfferedStock),
                    Math.round((4 + Math.random() * 9) * pazBonus)
                  )
                );
                entry.userOfferedStock = Math.max(0, entry.userOfferedStock - qty);
                entry.demand += qty * 1.45;
                entry.npcBoughtTotal += qty;
                const oldP = entry.currentPrice;
                const newP = recomputeMarketPrice(
                  entry,
                  marketDayTickRef.current
                );
                entry.prevPrice = oldP;
                entry.currentPrice = newP;
                nextMarket[targetKey] = entry;
                mutated = true;

                const revenueAuQ = Math.max(2, Math.round(qty * newP * pazBonus));
                applyResourceDeltaRef.current({ auQ: revenueAuQ });
                creditWalletAuQRef.current(
                  revenueAuQ,
                  `Venta Mercado (${buyer.name})`
                );
                buyer.tradesCompleted += 1;
                buyer.tradeProfitAuQ += revenueAuQ;
                buyer.auQBalance += revenueAuQ;
                buyer.resourcesGathered += qty;
                const resSpec =
                  RESOURCE_SPECS.find((r) => r.key === targetKey) ??
                  RESOURCE_SPECS[0];
                const kLabel = buyer.kingdomId
                  ? (kingdomsList.find((k) => k.id === buyer.kingdomId)?.name ??
                    'Reino Vecino')
                  : shortBankName(buyer.bankId);
                buyer.thought = `🛒 Compré ${qty} ${resSpec.shortLabel} (${revenueAuQ} Au-Q)`;
                buyer.innerThought = `Adquirí ${resSpec.label} del Jugador por afinidad con ${buyer.tastes[0]}.`;
                const pct =
                  oldP > 0 ? (((newP - oldP) / oldP) * 100).toFixed(1) : '0.0';
                pushResourceDeltaRef.current(
                  'positivo',
                  `Mercado · Compra de ${kLabel}`,
                  `+${revenueAuQ} Au-Q (${qty} ${resSpec.shortLabel})`,
                  `Demanda ↑ · ${resSpec.shortLabel} ${Number(pct) >= 0 ? `+${pct}%` : `${pct}%`}`
                );
                pushMarketTransactionRef.current({
                  kind: 'compra-reino',
                  actorName: buyer.name,
                  kingdomName: kLabel,
                  itemOrResourceLabel: resSpec.label,
                  qty,
                  unitPriceAuQ: newP,
                  totalAuQ: revenueAuQ,
                  buyerTaste: buyer.tastes[0],
                  impactLabel: `Demanda ↑ · Precio +${pct}%`,
                });
              }
            }

            // 2. Another neighbor sells own goods / surplus into Global Market
            const seller =
              marketActors[
                Math.floor((elapsed * 5.3 + 2) % marketActors.length)
              ];
            const sellerItem = getNpcArtisanItemSpec(
              seller.inventoryItems[0]?.itemId ?? seller.favoriteItemId
            );
            const sellKey = sellerItem.resourceKey;
            const sEntry = { ...nextMarket[sellKey] };
            const sellQty = 5 + Math.floor(Math.random() * 9);
            sEntry.supply += sellQty * 1.35;
            sEntry.demand = Math.max(30, sEntry.demand - sellQty * 0.25);
            sEntry.npcSoldTotal += sellQty;
            const sOldP = sEntry.currentPrice;
            const sNewP = recomputeMarketPrice(sEntry, marketDayTickRef.current);
            sEntry.prevPrice = sOldP;
            sEntry.currentPrice = sNewP;
            nextMarket[sellKey] = sEntry;
            mutated = true;

            seller.tradesCompleted += 1;
            const sResSpec =
              RESOURCE_SPECS.find((r) => r.key === sellKey) ?? RESOURCE_SPECS[0];
            const sKingdom = seller.kingdomId
              ? (kingdomsList.find((k) => k.id === seller.kingdomId)?.name ??
                'Reino Vecino')
              : shortBankName(seller.bankId);
            seller.thought = `📦 Oferté ${sellQty} ${sResSpec.shortLabel} · ${sellerItem.name}`;
            const sPct =
              sOldP > 0 ? (((sNewP - sOldP) / sOldP) * 100).toFixed(1) : '0.0';
            pushMarketTransactionRef.current({
              kind: 'venta-reino',
              actorName: seller.name,
              kingdomName: sKingdom,
              itemOrResourceLabel: `${sResSpec.shortLabel} (${sellerItem.name})`,
              qty: sellQty,
              unitPriceAuQ: sNewP,
              totalAuQ: Math.round(sellQty * sNewP),
              buyerTaste: seller.tastes[0],
              impactLabel: `Oferta ↑ · Precio ${sPct}%`,
            });

            if (mutated) {
              dynamicMarketRef.current = nextMarket;
              setDynamicMarket(nextMarket);
            }
          }
        }

        // Inter-Bank Stadium Skirmishes (Banks fight ONLY each other in Stadiums, never player unless provoked)
        interBankBattleTimer += simDt;
        if (interBankBattleTimer >= 16) {
          interBankBattleTimer = 0;
          const arena =
            stadiumArenas[Math.floor(Math.random() * stadiumArenas.length)];
          if (arena) {
            const matchups = [
              'Banco Munddi vs Banco Paz',
              'Banco Paz vs Banco Fe',
              'Banco Fe vs Banco Munddi',
            ];
            const pairLabel = matchups[Math.floor(Math.random() * matchups.length)];
            recentBattles.push({ x: arena.spec.x, z: arena.spec.z, ttl: 4 });
            if (arena.parts.interiorGroup.visible) {
              spawnClashVisual(arena.spec.x, arena.spec.z, arena.spec.accentHex);
            }
            if (spectatorSessionRef.current?.stadiumId === arena.spec.id && !spectatorSessionRef.current.allyId) {
              logRef.current(`🏦 Combate Interbancario en ${arena.spec.name}: ${pairLabel} (en gradas).`, 'info');
            }
          }
        }

        const nowSec = performance.now() / 1000;
        const GRID_CELL = 100;
        const nodeById = new Map<string, GlobalCharacterNode>();
        const nodeGrid = new Map<string, GlobalCharacterNode[]>();
        for (const n of nodes) {
          if (n.isFallen || n.respawnTimer > 0) continue;
          nodeById.set(n.id, n);
          const gxCell = Math.floor(n.x / GRID_CELL);
          const gzCell = Math.floor(n.z / GRID_CELL);
          const key = `${gxCell},${gzCell}`;
          const bucket = nodeGrid.get(key);
          if (bucket) bucket.push(n);
          else nodeGrid.set(key, [n]);
        }

        // Autonomous Kingdom checks & Royal Delegation (sliced O(1) per tick)
        kingdomCheckTimer += simDt;
        if (kingdomCheckTimer >= 2.5) {
          kingdomCheckTimer = 0;
          kingdomTickCounter += 1;
          if (kingdomTickCounter % 4 === 0) {
            checkKingdomFounding();
          }

          if (kingdomsList.length > 0) {
            const sliceBatch = Math.min(100, kingdomsList.length);
            for (let si = 0; si < sliceBatch; si += 1) {
              const kingdom = kingdomsList[(kingdomSliceCursor + si) % kingdomsList.length];
              kingdom.delegationTimer -= 2.5 * Math.max(1, Math.ceil(kingdomsList.length / sliceBatch));
              if (kingdom.delegationTimer <= 0) {
                kingdom.delegationTimer = 9 + Math.random() * 5;
                const members = kingdomMembersMap.get(kingdom.id) ?? [];
                let pickSub: GlobalCharacterNode | null = null;
                for (let mi = 0; mi < members.length; mi += 1) {
                  const cand = members[mi];
                  if (
                    cand.kingdomRank !== 'rey' &&
                    !cand.isFallen &&
                    cand.respawnTimer <= 0 &&
                    !cand.delegatedOrder
                  ) {
                    pickSub = cand;
                    break;
                  }
                }
                if (pickSub) {
                  let enemyNear: GlobalCharacterNode | null = null;
                  const kCx = Math.floor(kingdom.centerX / GRID_CELL);
                  const kCz = Math.floor(kingdom.centerZ / GRID_CELL);
                  for (let ox = -2; ox <= 2 && !enemyNear; ox += 1) {
                    for (let oz = -2; oz <= 2 && !enemyNear; oz += 1) {
                      const cell = nodeGrid.get(`${kCx + ox},${kCz + oz}`);
                      if (!cell) continue;
                      for (const e of cell) {
                        if (
                          e.kingdomId !== kingdom.id &&
                          Math.hypot(e.x - kingdom.centerX, e.z - kingdom.centerZ) < 240
                        ) {
                          enemyNear = e;
                          break;
                        }
                      }
                    }
                  }
                  if (
                    (pickSub.profession === 'guerrero' || Math.random() < 0.35) &&
                    enemyNear
                  ) {
                    pickSub.diplomacyMap[enemyNear.id] = 'enemigo';
                    pickSub.combatTargetId = enemyNear.id;
                    pickSub.delegatedOrder = {
                      type: 'atacar',
                      label: `Defender frontera vs ${enemyNear.name}`,
                      targetX: enemyNear.x,
                      targetZ: enemyNear.z,
                      targetNodeId: enemyNear.id,
                      issuedByKing: kingdom.kingName,
                      expiresAt: nowSec + 25,
                    };
                    pickSub.action = 'atacando';
                    pickSub.thought = `👑 Orden Real: vs ${enemyNear.name}`;
                    recordLearning(
                      pickSub,
                      `Delegado por ${kingdom.kingName} para defender ${kingdom.name}`
                    );
                  } else {
                    const arenaPick =
                      FULL_STADIUM_CATALOG[
                        Math.floor(Math.random() * FULL_STADIUM_CATALOG.length)
                      ];
                    const jx = (Math.random() - 0.5) * 14;
                    const jz = (Math.random() - 0.5) * 14;
                    pickSub.delegatedOrder = {
                      type: 'estadio',
                      label: `Combate en ${arenaPick.name}`,
                      targetX: arenaPick.x + jx,
                      targetZ: arenaPick.z + jz,
                      stadiumId: arenaPick.id,
                      issuedByKing: kingdom.kingName,
                      expiresAt: nowSec + 30,
                    };
                    pickSub.targetX = arenaPick.x + jx;
                    pickSub.targetZ = arenaPick.z + jz;
                    pickSub.action = 'atacando';
                    pickSub.thought = `🏟 Orden Real: ${arenaPick.name}`;
                    recordLearning(
                      pickSub,
                      `Delegado por ${kingdom.kingName} a combatir en ${arenaPick.name}`
                    );
                  }
                }
                if (
                  !isHumanPlayerKingdomId(kingdom.id) &&
                  kingdom.wallFortificationLevel < 4 &&
                  Math.random() < 0.06
                ) {
                  kingdom.wallFortificationLevel += 1;
                  syncInstancedKingdoms();
                }
              }
            }
            kingdomSliceCursor = (kingdomSliceCursor + sliceBatch) % kingdomsList.length;
          }
        }

        const simSliceDiv = Math.max(4, qFrameState.simSliceDivisor || 10);
        const curSliceSlot = frameCount % simSliceDiv;
        const nearCamSimSq = 1100 * 1100;

        for (let nodeIdx = 0; nodeIdx < nodes.length; nodeIdx += 1) {
          const node = nodes[nodeIdx];
          if (node.isFallen || node.respawnTimer > 0) {
            continue;
          }

          const camD2 = (node.x - fp.posX) ** 2 + (node.z - fp.posZ) ** 2;
          const isAlwaysLive =
            camD2 <= nearCamSimSq ||
            Boolean(node.isPlayerOwned) ||
            node.id === followId ||
            Boolean(liveBattle && (liveBattle.allyNodeIds.includes(node.id) || liveBattle.rivalNodeIds.includes(node.id)));
          if (!isAlwaysLive && (nodeIdx % simSliceDiv) !== curSliceSlot) {
            syncNodeViewFlags(node);
            continue;
          }
          const nodeDt = isAlwaysLive ? simDt : Math.min(0.45, simDt * simSliceDiv);

          if (node.delegatedOrder && nowSec > node.delegatedOrder.expiresAt) {
            node.delegatedOrder = null;
          }

          node.talkCooldown = Math.max(0, node.talkCooldown - nodeDt);
          node.attackCooldown = Math.max(0, node.attackCooldown - nodeDt);
          node.attackSwingTimer = Math.max(0, node.attackSwingTimer - nodeDt);
          node.tollCooldown = Math.max(0, node.tollCooldown - nodeDt);

          // Conversing state
          if (node.action === 'conversando') {
            node.actionTimer -= nodeDt;
            if (node.interactingWithId) {
              const partner = nodeById.get(node.interactingWithId);
              if (partner) {
                node.rotY = Math.atan2(partner.x - node.x, partner.z - node.z);
              }
            }
            if (node.actionTimer <= 0) {
              const formerId = node.interactingWithId;
              const verdict = formerId ? node.diplomacyMap[formerId] : undefined;
              node.interactingWithId = null;
              node.talkCooldown = 6 + Math.random() * 5;
              if (
                verdict === 'enemigo' &&
                formerId &&
                (node.profession === 'guerrero' || Math.random() < 0.55)
              ) {
                const target = nodeById.get(formerId);
                if (target && (!node.kingdomId || target.kingdomId !== node.kingdomId)) {
                  node.combatTargetId = target.id;
                  node.action = 'atacando';
                  node.thought = `⚔ Atacando a ${target.name}`;
                  node.innerThought = `Según mi criterio, ${target.name} amenaza mis recursos.`;
                  syncNodeViewFlags(node);
                  continue;
                }
              }
              node.action = 'explorando';
            } else {
              syncNodeViewFlags(node);
              continue;
            }
          }

          // Combat AI
          const spDuel = spectatorSessionRef.current;
          if (
            spDuel &&
            spDuel.allyId &&
            spDuel.enemyId &&
            (node.id === spDuel.allyId || node.id === spDuel.enemyId)
          ) {
            const partnerId =
              node.id === spDuel.allyId ? spDuel.enemyId : spDuel.allyId;
            if (node.combatTargetId !== partnerId) {
              node.combatTargetId = partnerId;
              node.action = 'atacando';
            }
          }
          if (node.action === 'atacando' || node.combatTargetId) {
            const target = node.combatTargetId
              ? nodeById.get(node.combatTargetId)
              : undefined;
            const isActiveSpecPair =
              Boolean(
                spDuel &&
                  target &&
                  ((node.id === spDuel.allyId && target.id === spDuel.enemyId) ||
                    (node.id === spDuel.enemyId && target.id === spDuel.allyId))
              );
            if (
              !target ||
              (!isActiveSpecPair &&
                node.kingdomId &&
                target.kingdomId === node.kingdomId)
            ) {
              node.combatTargetId = null;
              node.action = 'explorando';
            } else {
              const dx = target.x - node.x;
              const dz = target.z - node.z;
              const dist = Math.hypot(dx, dz);
              if (dist > 280 && !node.delegatedOrder) {
                node.combatTargetId = null;
                node.action = 'explorando';
              } else {
                node.action = 'atacando';
                node.rotY = Math.atan2(dx, dz);
                if (dist > 3.2) {
                  const nodeElev = getElev(node.x, node.z);
                  const stepDirX = dx / dist;
                  const stepDirZ = dz / dist;
                  const aheadElev = getElev(node.x + stepDirX * 2.5, node.z + stepDirZ * 2.5);
                  const slopeGrade = (aheadElev - nodeElev) / 2.5;
                  const gravityChaseMul =
                    slopeGrade > 0
                      ? Math.max(0.62, 1.0 - slopeGrade * 0.65)
                      : Math.min(1.28, 1.0 - slopeGrade * 0.45);
                  const chaseSpeed =
                    5.4 *
                    node.personality.walkSpeedMul *
                    qBonuses.speedMul *
                    cargaBoost *
                    gravityChaseMul;
                  const step = Math.min(dist - 2.6, chaseSpeed * nodeDt);
                  node.x += stepDirX * step;
                  node.z += stepDirZ * step;
                  node.walkPhase += nodeDt * 10 * gravityChaseMul;
                } else if (node.attackCooldown <= 0) {
                  const spMatch = spectatorSessionRef.current;
                  const isSpecAlly = spMatch?.allyId === node.id;
                  const isSpecTargetAlly = spMatch?.allyId === target.id;
                  const orderStance = spMatch?.tacticalOrder ?? 'equilibrada';
                  node.attackCooldown =
                    isSpecAlly && orderStance === 'cuantica' ? 0.68 : 0.92;
                  node.attackSwingTimer = 0.35;
                  const nodeElev = getElev(node.x, node.z);
                  const targetElev = getElev(target.x, target.z);
                  const elevDiff = nodeElev - targetElev;
                  const highGroundMul =
                    elevDiff > 1.4
                      ? Math.min(1.26, 1.0 + (elevDiff - 1.4) * 0.035)
                      : elevDiff < -1.8
                        ? Math.max(0.84, 1.0 + (elevDiff + 1.8) * 0.025)
                        : 1.0;
                  const profBonus = node.profession === 'guerrero' ? 1.42 : 1.0;
                  const weaponBonus =
                    craftedWeaponTierRef.current > 0
                      ? (SCIENTIFIC_WEAPONS[craftedWeaponTierRef.current - 1]
                          ?.bonusDamage ?? 0) * 0.35
                      : 0;
                  const wallProtect =
                    target.kingdomId && qBonuses.reclusionCuanticaUnlocked
                      ? 0.75
                      : 1.0;
                  const orderAtkMul = isSpecAlly
                    ? orderStance === 'ofensiva'
                      ? 1.24
                      : orderStance === 'cuantica'
                        ? 1.18
                        : 1.0
                    : 1.0;
                  const orderDefMul = isSpecTargetAlly
                    ? orderStance === 'defensiva'
                      ? 0.72
                      : 1.0
                    : 1.0;
                  const dmg = Math.max(
                    4,
                    Math.round(
                      (node.attackPower + weaponBonus) *
                        (1 + node.weaponLevel * 0.4) *
                        (0.85 + (node.cardNumber / 50) * 0.35) *
                        profBonus *
                        qBonuses.attackMul *
                        wallProtect *
                        highGroundMul *
                        orderAtkMul *
                        orderDefMul *
                        (0.88 + Math.random() * 0.24)
                    )
                  );
                  target.hp = Math.max(0, target.hp - dmg);
                  node.damageDealt += dmg;
                  node.totalScore += Math.round(dmg * 1.2);
                  node.thought =
                    highGroundMul > 1.06
                      ? `⛰ Ventaja Altura -${dmg} HP a ${target.name}`
                      : `⚔ Golpe -${dmg} HP a ${target.name}`;
                  node.innerThought =
                    highGroundMul > 1.06
                      ? `Aprovecho +${Math.round((highGroundMul - 1) * 100)}% daño por elevación y gravedad.`
                      : `Evalúo la guardia de carta #${target.cardNumber}.`;
                  if (highGroundMul > 1.08 && Math.random() < 0.28) {
                    recordLearning(
                      node,
                      `Altura Táctica: +${Math.round((highGroundMul - 1) * 100)}% ataque desde elevación (${Math.round(nodeElev)}m)`
                    );
                  }

                  if (target.respawnTimer <= 0 && target.action !== 'atacando') {
                    target.diplomacyMap[node.id] = 'enemigo';
                    target.combatTargetId = node.id;
                    target.action = 'atacando';
                    target.thought = `🛡 Contraatacando a ${node.name}`;
                    target.innerThought = `Aprendo el patrón de ataque de ${node.name}.`;
                  }

                  spawnClashVisual(
                    (node.x + target.x) * 0.5,
                    (node.z + target.z) * 0.5,
                    getBankSpec(node.bankId).accentHex
                  );
                  recentBattles.push({
                    x: target.x,
                    z: target.z,
                    ttl: 3.5,
                  });

                  if (target.hp <= 0) {
                    if (
                      qBonuses.protocoloFenixUnlocked &&
                      !target.phoenixUsed &&
                      !(
                        spMatch &&
                        (node.id === spMatch.allyId || target.id === spMatch.allyId)
                      )
                    ) {
                      target.phoenixUsed = true;
                      target.hp = Math.round(
                        target.maxHp * qBonuses.hpMul * 0.45
                      );
                      target.thought = '🔥 Protocolo Fénix activado!';
                      recordLearning(
                        target,
                        `Sobrevivió con Protocolo Fénix frente a ${node.name}`
                      );
                    } else {
                      node.combatWins += 1;
                      node.totalScore += 130;
                      node.combatTargetId = null;
                      node.delegatedOrder = null;
                      node.action = 'explorando';
                      recordLearning(
                        node,
                        `Venció a ${target.name} (#${target.cardNumber}) y aprendió su táctica`
                      );
                      recordLearning(
                        target,
                        `Derrotado por ${node.name}; refuerza guardia`
                      );

                      const attackerKingdom = node.kingdomId
                        ? (kingdomsList.find((k) => k.id === node.kingdomId)?.name ??
                          'Reino Rival')
                        : shortBankName(node.bankId);
                      markNodeAsFallen(
                        target,
                        node.id,
                        `${node.name} #${node.cardNumber}`,
                        attackerKingdom
                      );

                      const specStadium = spMatch
                        ? stadiumArenas.find((sa) => sa.spec.id === spMatch.stadiumId)
                        : undefined;
                      const involvesSpectatorMatch =
                        Boolean(
                          spMatch &&
                            specStadium &&
                            (node.id === spMatch.allyId ||
                              target.id === spMatch.allyId ||
                              node.id === spMatch.enemyId ||
                              target.id === spMatch.enemyId)
                        );

                      if (involvesSpectatorMatch && spMatch && specStadium) {
                        const winSide: 'ally' | 'enemy' =
                          node.id === spMatch.allyId ? 'ally' : 'enemy';
                        resolveStadiumWinnerOutside({
                          stadiumSpec: specStadium.spec,
                          winners: [node],
                          losers: [target],
                          scaleFactor: 1.0,
                          winningSide: winSide,
                          activeBet: spMatch.bet,
                          isAutonomousNpc: false,
                        });
                      } else {
                        const wonArena = stadiumArenas.find(
                          (sa) =>
                            Math.hypot(node.x - sa.spec.x, node.z - sa.spec.z) <=
                            sa.parts.arenaRadius + 16
                        );
                        if (wonArena) {
                          if (node.isPlayerOwned) {
                            awardStadiumVictory(
                              wonArena.spec,
                              `${node.name} (${node.profession})`,
                              0.35
                            );
                          }
                          node.resourcesGathered += 25;
                          resolveStadiumWinnerOutside({
                            stadiumSpec: wonArena.spec,
                            winners: [node],
                            losers: [target],
                            scaleFactor: 0.45,
                            winningSide: 'ally',
                            isAutonomousNpc: true,
                          });
                        } else {
                          node.thought = `⚔ Vencí a ${target.name} (fuera de Estadio)`;
                          node.innerThought = `Duelo ganado en campo abierto; solo los Estadios otorgan premios y salida triunfal.`;
                        }
                      }
                    }
                  }
                }
                syncNodeViewFlags(node);
                continue;
              }
            }
          }

          // Free Dialogue (Spatial grid 3x3 lookup keeps 1000 nodes fast)
          if (node.talkCooldown <= 0) {
            let candidate: GlobalCharacterNode | null = null;
            let bestDist = 13 * 13;
            const cxCell = Math.floor(node.x / GRID_CELL);
            const czCell = Math.floor(node.z / GRID_CELL);
            for (let gxOff = -1; gxOff <= 1; gxOff += 1) {
              for (let gzOff = -1; gzOff <= 1; gzOff += 1) {
                const cell = nodeGrid.get(`${cxCell + gxOff},${czCell + gzOff}`);
                if (!cell) continue;
                for (const other of cell) {
                  if (
                    other.id === node.id ||
                    other.action === 'conversando' ||
                    other.action === 'atacando' ||
                    other.talkCooldown > 0
                  ) {
                    continue;
                  }
                  const d2 = (other.x - node.x) ** 2 + (other.z - node.z) ** 2;
                  if (d2 < bestDist) {
                    bestDist = d2;
                    candidate = other;
                  }
                }
              }
            }
            if (candidate) {
              if (
                node.diplomacyMap[candidate.id] === 'enemigo' &&
                (!node.kingdomId || node.kingdomId !== candidate.kingdomId) &&
                (node.profession === 'guerrero' || node.weaponLevel > 0)
              ) {
                node.combatTargetId = candidate.id;
                node.action = 'atacando';
                node.thought = `⚔ Emboscada a ${candidate.name}`;
                node.innerThought = `Es rival declarado; ataco primero.`;
                continue;
              }

              const outcome = evaluateFreeDialogue(
                {
                  id: node.id,
                  name: node.name,
                  profession: node.profession,
                  personalityKey: node.personality.key,
                  bankId: node.bankId,
                  cardNumber: node.cardNumber,
                  tastes: node.tastes,
                  practicalSkills: node.practicalSkills,
                },
                {
                  id: candidate.id,
                  name: candidate.name,
                  profession: candidate.profession,
                  personalityKey: candidate.personality.key,
                  bankId: candidate.bankId,
                  cardNumber: candidate.cardNumber,
                  tastes: candidate.tastes,
                  practicalSkills: candidate.practicalSkills,
                },
                1 + qBonuses.diplomacyBonus
              );

              node.diplomacyMap[candidate.id] = outcome.verdict;
              candidate.diplomacyMap[node.id] = outcome.verdict;

              node.action = 'conversando';
              candidate.action = 'conversando';
              node.actionTimer = 2.6;
              candidate.actionTimer = 2.6;
              node.interactingWithId = candidate.id;
              candidate.interactingWithId = node.id;
              node.dialoguesHeld += 1;
              candidate.dialoguesHeld += 1;
              node.totalScore += 18;
              candidate.totalScore += 18;

              if (outcome.verdict === 'aliado') {
                const gift = candidate.practicalSkills[0];
                if (gift && !node.unlockedKnow.includes(gift)) {
                  node.unlockedKnow.push(gift);
                  node.totalScore += 22;
                }
                const giftB = node.practicalSkills[0];
                if (giftB && !candidate.unlockedKnow.includes(giftB)) {
                  candidate.unlockedKnow.push(giftB);
                  candidate.totalScore += 22;
                }
                recordLearning(
                  node,
                  `Pacto con ${candidate.name} · Aprendió "${gift ?? 'cooperación'}"`
                );
                recordLearning(
                  candidate,
                  `Alianza con ${node.name} · Sumó "${giftB ?? 'sinergia'}"`
                );

                // Taste-Driven Artisan Barter between NPCs!
                const candOfferSlot =
                  candidate.inventoryItems.find((slot) => {
                    if (slot.qty <= 0) return false;
                    const sp = getNpcArtisanItemSpec(slot.itemId);
                    return (
                      sp.id === node.favoriteItemId ||
                      sp.matchingTastes.some((t) => node.tastes.includes(t))
                    );
                  }) ?? candidate.inventoryItems.find((slot) => slot.qty > 0);
                const nodeOfferSlot = node.inventoryItems.find(
                  (slot) => slot.qty > 0
                );
                if (candOfferSlot && nodeOfferSlot) {
                  const candSpec = getNpcArtisanItemSpec(candOfferSlot.itemId);
                  const nodeSpec = getNpcArtisanItemSpec(nodeOfferSlot.itemId);
                  candOfferSlot.qty = Math.max(0, candOfferSlot.qty - 1);
                  nodeOfferSlot.qty = Math.max(0, nodeOfferSlot.qty - 1);
                  if (candOfferSlot.qty === 0) {
                    candOfferSlot.qty = 2;
                  }
                  if (nodeOfferSlot.qty === 0) {
                    nodeOfferSlot.qty = 2;
                  }
                  node.tradesCompleted += 1;
                  candidate.tradesCompleted += 1;
                  node.totalScore += 16;
                  candidate.totalScore += 16;
                  const matchedTaste =
                    candSpec.matchingTastes.find((t) => node.tastes.includes(t)) ??
                    node.tastes[0];
                  const nextMarket = { ...dynamicMarketRef.current };
                  const mEntry = { ...nextMarket[candSpec.resourceKey] };
                  mEntry.demand += 3;
                  mEntry.prevPrice = mEntry.currentPrice;
                  mEntry.currentPrice = recomputeMarketPrice(
                    mEntry,
                    marketDayTickRef.current
                  );
                  nextMarket[candSpec.resourceKey] = mEntry;
                  dynamicMarketRef.current = nextMarket;
                  const kA = node.kingdomId
                    ? (kingdomsList.find((k) => k.id === node.kingdomId)?.name ??
                      'Reino')
                    : shortBankName(node.bankId);
                  recordLearning(
                    node,
                    `Trueque (${matchedTaste}): obtuvo ${candSpec.name} por ${nodeSpec.name}`
                  );
                  pushMarketTransactionRef.current({
                    kind: 'trueque-npc',
                    actorName: `${node.name} ↔ ${candidate.name}`,
                    kingdomName: kA,
                    itemOrResourceLabel: `${candSpec.name} ↔ ${nodeSpec.name}`,
                    qty: 1,
                    unitPriceAuQ: mEntry.currentPrice,
                    totalAuQ: 0,
                    buyerTaste: matchedTaste,
                    impactLabel: `Trueque por gusto · ${candSpec.resourceKey.toUpperCase()} ↑`,
                  });
                }
              } else {
                recordLearning(
                  node,
                  `Identificó rivalidad con ${candidate.name} (${outcome.reason})`
                );
              }

              node.thought =
                outcome.verdict === 'aliado'
                  ? `🤝 Aliado con ${candidate.name}`
                  : `⚡ Tensión con ${candidate.name}`;
              candidate.thought =
                outcome.verdict === 'aliado'
                  ? `🤝 Pacto con ${node.name}`
                  : `⚡ Rivalidad con ${node.name}`;
              node.innerThought = outcome.innerThoughtA;
              candidate.innerThought = outcome.innerThoughtB;

              const entry: DialogueThoughtEntry = {
                id: `dt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                ts: new Date().toTimeString().slice(0, 8),
                nodeAId: node.id,
                nodeAName: node.name,
                bankAId: node.bankId,
                cardA: node.cardNumber,
                nodeBId: candidate.id,
                nodeBName: candidate.name,
                bankBId: candidate.bankId,
                cardB: candidate.cardNumber,
                verdict: outcome.verdict,
                reason: outcome.reason,
                lineA: outcome.lineA,
                lineB: outcome.lineB,
                innerThoughtA: outcome.innerThoughtA,
                innerThoughtB: outcome.innerThoughtB,
                x: Math.round((node.x + candidate.x) * 0.5),
                z: Math.round((node.z + candidate.z) * 0.5),
              };
              setDialogueThoughts((prev) => [entry, ...prev].slice(0, 32));
              continue;
            }
          }

          // Revenge seeker: hunt assassin across the map until avenged or forgiven
          if (node.revengeTargetId) {
            const revengeVictim = nodeById.get(node.revengeTargetId);
            if (
              revengeVictim &&
              node.diplomacyMap[revengeVictim.id] !== 'aliado'
            ) {
              node.combatTargetId = revengeVictim.id;
              node.action = 'atacando';
              node.thought = `🔥 Venganza vs ${revengeVictim.name}`;
              node.innerThought = `Sé quién me asesinó; no descansaré hasta romper el rencor o vencerlo.`;
              continue;
            }
          }

          // Hostile scan via spatial hash (fallback to full scan only for Bank Enforcers)
          const isPlayerGuard =
            Boolean(node.isPlayerOwned) &&
            (node.guardAssignment === 'patrulla-ruta' ||
              node.guardAssignment === 'escolta-caravana');
          const aggroRadius = node.isBankEnforcer
            ? 450
            : isPlayerGuard
              ? 78
              : node.profession === 'guerrero'
                ? 52
                : 22;
          let autoEnemy: GlobalCharacterNode | null = null;
          let autoBest = aggroRadius * aggroRadius;
          if (node.isBankEnforcer) {
            for (const other of nodes) {
              if (other.id === node.id || other.isFallen || other.respawnTimer > 0 || !other.isPlayerOwned) {
                continue;
              }
              const d2 = (other.x - node.x) ** 2 + (other.z - node.z) ** 2;
              if (d2 < autoBest) {
                autoBest = d2;
                autoEnemy = other;
              }
            }
          } else {
            const cxCell = Math.floor(node.x / GRID_CELL);
            const czCell = Math.floor(node.z / GRID_CELL);
            for (let gxOff = -1; gxOff <= 1; gxOff += 1) {
              for (let gzOff = -1; gzOff <= 1; gzOff += 1) {
                const cell = nodeGrid.get(`${cxCell + gxOff},${czCell + gzOff}`);
                if (!cell) continue;
                for (const other of cell) {
                  if (
                    other.id === node.id ||
                    (node.kingdomId && other.kingdomId === node.kingdomId)
                  ) {
                    continue;
                  }
                  if (!node.isPlayerOwned && other.isPlayerOwned && !bankHostileRef.current) {
                    const kdRel = node.kingdomId
                      ? kingdomDiplomacyRef.current[node.kingdomId]?.status
                      : undefined;
                    if (kdRel !== 'guerra') {
                      continue;
                    }
                  }
                  const dipStatus =
                    node.isPlayerOwned && other.kingdomId
                      ? kingdomDiplomacyRef.current[other.kingdomId]?.status
                      : !node.isPlayerOwned && other.isPlayerOwned && node.kingdomId
                        ? kingdomDiplomacyRef.current[node.kingdomId]?.status
                        : undefined;
                  if (dipStatus === 'paz') continue;
                  const isKnownEnemy =
                    dipStatus === 'guerra' ||
                    node.diplomacyMap[other.id] === 'enemigo';
                  const isBankRival =
                    node.profession === 'guerrero' &&
                    other.bankId !== node.bankId &&
                    node.diplomacyMap[other.id] !== 'aliado' &&
                    (!other.isPlayerOwned || bankHostileRef.current);
                  if (!isKnownEnemy && !isBankRival) continue;
                  const d2 = (other.x - node.x) ** 2 + (other.z - node.z) ** 2;
                  if (d2 < autoBest) {
                    autoBest = d2;
                    autoEnemy = other;
                  }
                }
              }
            }
          }
          if (autoEnemy && Math.random() < nodeDt * 1.1) {
            node.combatTargetId = autoEnemy.id;
            node.action = 'atacando';
            node.thought = `⚔ Persiguiendo a ${autoEnemy.name}`;
            node.innerThought = `Superar a ${autoEnemy.name} elevará mi rango.`;
            syncNodeViewFlags(node);
            continue;
          }

          // Autonomous Sintonizador Regenerativo heal
          if (
            unlockedSkillsRef.current.includes('sintonizador-regenerativo') &&
            node.isPlayerOwned &&
            node.hp > 0 &&
            node.hp < node.maxHp
          ) {
            node.hp = Math.min(node.maxHp, node.hp + nodeDt * 6);
          }

          // Keep returning human player (J1 & J2) nodes locked onto their respective Kingdom Capital
          const nodeSlot: 'J1' | 'J2' | null = node.isPlayerOwned
            ? 'J1'
            : node.kingdomId === PLAYER2_KINGDOM_ID || node.id.startsWith('j2-')
              ? 'J2'
              : null;
          const playerKingdom = nodeSlot
            ? kingdomsList.find((k) => k.id === getKingdomIdForSlot(nodeSlot))
            : undefined;
          if (nodeSlot && node.returningToCapital && playerKingdom) {
            node.targetX = playerKingdom.centerX;
            node.targetZ = playerKingdom.centerZ;
          }

          // Movement & Purposeful Autonomous Gathering / Dones / Relics / Groups / Capital Delivery
          const dx = node.targetX - node.x;
          const dz = node.targetZ - node.z;
          const dist = Math.hypot(dx, dz);

          if (dist > 2.2) {
            structureGrid.queryRadius(node.x, node.z, 12, qStructs);
            let directRoadStruct: GlobalStructure | null = null;
            for (let i = 0; i < qStructs.length; i += 1) {
              const s = qStructs[i];
              if (
                s.kind === 'carretera' &&
                s.isFunctional &&
                Math.hypot(s.x - node.x, s.z - node.z) < 8.5
              ) {
                directRoadStruct = s;
                break;
              }
            }
            let matchedLink: RoadLinkRecord | null = null;
            if (!directRoadStruct) {
              for (const link of roadLinks) {
                if (
                  link.isFunctional &&
                  distancePointToSegment(
                    node.x,
                    node.z,
                    link.fromX,
                    link.fromZ,
                    link.toX,
                    link.toZ
                  ) < 4.5
                ) {
                  matchedLink = link;
                  break;
                }
              }
            }
            let matchedDrawnRoad: DrawnRoadEntity | null = null;
            for (let di = 0; di < drawnRoads.length; di += 1) {
              const dr = drawnRoads[di];
              if (
                !dr.isBlueprint &&
                dr.isFunctional &&
                node.x >= dr.minX - 6 &&
                node.x <= dr.maxX + 6 &&
                node.z >= dr.minZ - 6 &&
                node.z <= dr.maxZ + 6 &&
                pointToPolylineDistance(node.x, node.z, dr.points) <= 4.5
              ) {
                matchedDrawnRoad = dr;
                break;
              }
            }
            const tollRoadStruct =
              directRoadStruct ??
              (matchedLink
                ? structures.find((s) => s.id === matchedLink!.roadId) ?? null
                : null);
            const onFunctionalRoad = Boolean(
              tollRoadStruct || matchedLink || matchedDrawnRoad
            );
            const roadFortLv = Math.min(
              5,
              matchedDrawnRoad?.fortificationLevel ??
                tollRoadStruct?.fortificationLevel ??
                0
            );
            const roadTier = ROAD_FORTIFICATION_TIERS[roadFortLv];
            const roadBonus = onFunctionalRoad ? roadTier.speedBonus : 0;
            const cargoBonus =
              node.profession === 'comerciante'
                ? onFunctionalRoad
                  ? 5.2
                  : 3.2
                : 0;

            // Road Toll ('Peaje'): solo carreteras funcionales conectadas a un Mercado cobran peaje y aceleran
            if (onFunctionalRoad && node.tollCooldown <= 0) {
              if (
                matchedDrawnRoad &&
                matchedDrawnRoad.ownerNodeId !== node.id &&
                !(node.isPlayerOwned && matchedDrawnRoad.ownerNodeId === 'player')
              ) {
                node.tollCooldown = 12;
                const baseFee = node.profession === 'comerciante' ? 10 : 5;
                const tollFee = Math.round(baseFee * roadTier.tollMultiplier);
                matchedDrawnRoad.passesCount += 1;
                matchedDrawnRoad.tollsCollected += tollFee;
                if (matchedDrawnRoad.ownerNodeId === 'player') {
                  setTollGoldEarned((g) => g + tollFee);
                  creditTrafficCurrencyRef.current(tollFee);
                  applyResourceDeltaRef.current({ auQ: tollFee, conoc: 2 });
                  creditWalletAuQRef.current(
                    tollFee,
                    `Peaje Vía (${node.name})`
                  );
                  pushResourceDeltaRef.current(
                    'positivo',
                    'Peaje de Carretera Trazada',
                    `+${tollFee} Au-Q · +2 Conoc`,
                    `${node.name} transitó por vía Nv.${roadFortLv}`,
                    { x: node.x, y: getElev(node.x, node.z) + 4, z: node.z }
                  );
                }
                node.thought = `🪙 Peaje +${tollFee} Au-Q (${matchedDrawnRoad.ownerName})`;
                spawnClashVisual(node.x, node.z, roadTier.accentHex);
                setRoadNetworkStats((prev) => ({
                  ...prev,
                  totalPasses: prev.totalPasses + 1,
                  lastTollEvent: `${node.name} pagó ${tollFee} Au-Q en carretera trazada`,
                }));
              } else if (
                tollRoadStruct &&
                tollRoadStruct.ownerNodeId !== node.id
              ) {
                node.tollCooldown = 12;
                const baseFee = node.profession === 'comerciante' ? 10 : 5;
                const tollFee = Math.round(baseFee * roadTier.tollMultiplier);
                tollRoadStruct.passesCount += 1;
                tollRoadStruct.tollsCollected += tollFee;
                const ownerNode = nodes.find(
                  (o) => o.id === tollRoadStruct.ownerNodeId
                );
                if (ownerNode) {
                  ownerNode.tollGoldEarned += tollFee;
                  ownerNode.auQBalance += tollFee;
                  ownerNode.totalScore += tollFee;
                }
                if (
                  tollRoadStruct.ownerNodeId === 'player' ||
                  ownerNode?.isPlayerOwned
                ) {
                  setTollGoldEarned((g) => g + tollFee);
                  creditTrafficCurrencyRef.current(tollFee);
                  applyResourceDeltaRef.current({ auQ: tollFee, conoc: 2 });
                  creditWalletAuQRef.current(tollFee, `Peaje (${node.name})`);
                  pushResourceDeltaRef.current(
                    'positivo',
                    'Peaje de Carretera Cobrado',
                    `+${tollFee} Au-Q · +2 Conoc`,
                    `${node.name} transitó por ${tollRoadStruct.ownerName}`,
                    { x: tollRoadStruct.x, y: getElev(tollRoadStruct.x, tollRoadStruct.z) + 5, z: tollRoadStruct.z }
                  );
                }
                node.thought = `🪙 Peaje +${tollFee} Au-Q (${tollRoadStruct.ownerName})`;
                spawnClashVisual(tollRoadStruct.x, tollRoadStruct.z, 0xfacc15);
                setRoadNetworkStats((prev) => ({
                  ...prev,
                  totalPasses: prev.totalPasses + 1,
                  lastTollEvent: `${node.name} pagó ${tollFee} Au-Q a ${tollRoadStruct.ownerName}`,
                }));
                if (selectedStructureIdRef.current === tollRoadStruct.id) {
                  selectStructureForEdit(tollRoadStruct);
                }
              }
            }

            const alSpeed = node.isPlayerOwned
              ? alignmentSpecRef.current.speedMul
              : 1.0;
            let wallSlowMul = 1.0;
            const prevNx = node.x;
            const prevNz = node.z;
            const elevNow = getElev(prevNx, prevNz);
            const elevAhead = getElev(
              prevNx + (dx / dist) * 2.4,
              prevNz + (dz / dist) * 2.4
            );
            const walkGrade = (elevAhead - elevNow) / 2.4;
            const terrainGravityMul =
              walkGrade > 0
                ? Math.max(0.64, 1.0 - walkGrade * 0.62)
                : Math.min(1.24, 1.0 - walkGrade * 0.42);
            const walkSpeed =
              (4.6 + roadBonus + cargoBonus) *
              node.personality.walkSpeedMul *
              qBonuses.speedMul *
              alSpeed *
              cargaBoost *
              terrainGravityMul;
            const step = Math.min(dist, walkSpeed * nodeDt);
            const nextCandX = prevNx + (dx / dist) * step;
            const nextCandZ = prevNz + (dz / dist) * step;

            if (!node.isPlayerOwned && !node.id.startsWith('j2-') && drawnWalls.length > 0) {
              for (let wi = 0; wi < drawnWalls.length; wi += 1) {
                const wl = drawnWalls[wi];
                if (wl.isBlueprint || !wl.isFunctional || wl.hp <= 0) continue;
                if (
                  nextCandX < wl.minX - 6 ||
                  nextCandX > wl.maxX + 6 ||
                  nextCandZ < wl.minZ - 6 ||
                  nextCandZ > wl.maxZ + 6
                ) {
                  continue;
                }
                const dWall = pointToPolylineDistance(nextCandX, nextCandZ, wl.points);
                if (dWall <= 3.6) {
                  wallSlowMul = 0.28;
                  const repelAngle = Math.atan2(prevNz - wl.points[0].z, prevNx - wl.points[0].x);
                  node.x = prevNx + Math.cos(repelAngle) * 1.4;
                  node.z = prevNz + Math.sin(repelAngle) * 1.4;
                  node.targetX = prevNx + Math.cos(repelAngle + 0.85) * 16;
                  node.targetZ = prevNz + Math.sin(repelAngle + 0.85) * 16;
                  wl.hp = Math.max(0, wl.hp - 1.5 * nodeDt);
                  if (wl.hp <= 0) {
                    wl.isFunctional = false;
                    rebuildDrawnWallMesh(wl);
                  }
                  break;
                }
              }
            }
            if (wallSlowMul === 1.0) {
              node.x = nextCandX;
              node.z = nextCandZ;
            } else {
              node.x = prevNx + ((nextCandX - prevNx) * wallSlowMul);
              node.z = prevNz + ((nextCandZ - prevNz) * wallSlowMul);
            }
            if (elevNow > 13.5 && Math.random() < nodeDt * 0.08) {
              recordLearning(
                node,
                `Relieve de Cumbres (${Math.round(elevNow)}m): marcha adaptada a la gravedad en pendiente`
              );
            } else if (walkGrade < -0.18 && Math.random() < nodeDt * 0.1) {
              recordLearning(
                node,
                `Impulso Gravitatorio: descenso veloz por ladera (+${Math.round((terrainGravityMul - 1) * 100)}%)`
              );
            }
            node.rotY = Math.atan2(dx, dz);
            node.walkPhase += nodeDt * 7.2 * terrainGravityMul;
          } else {
            let acted = false;

            // -1. Deliver extracted resources directly to Jugador 1 / Jugador 2 Capital
            if (
              nodeSlot &&
              node.returningToCapital &&
              playerKingdom &&
              node.cargoTotal > 0 &&
              Math.hypot(
                node.x - playerKingdom.centerX,
                node.z - playerKingdom.centerZ
              ) <= 12
            ) {
              const cargoDelta = { ...node.carryingCargo } as Partial<ScientificResources>;
              const deliveredEntries = Object.entries(cargoDelta)
                .filter(([, amt]) => typeof amt === 'number' && amt > 0)
                .map(([key, amt]) => `+${amt} ${key.toUpperCase()}`);
              const deliveredAmount = node.cargoTotal;
              applyResourceDeltaRef.current(cargoDelta);
              if (typeof cargoDelta.auQ === 'number' && cargoDelta.auQ > 0) {
                creditWalletAuQRef.current(
                  cargoDelta.auQ,
                  `Entrega Capital ${nodeSlot} (${node.name})`
                );
              }
              const summaryText =
                deliveredEntries.join(' · ') || `+${deliveredAmount} Rec`;
              setCapitalStats((prev) => ({
                deliveredTotal: prev.deliveredTotal + deliveredAmount,
                deliveriesCount: prev.deliveriesCount + 1,
                lastDeliveredText: `[${nodeSlot}] ${node.name}: ${summaryText}`,
              }));
              earnDonesRef.current(15, `Entrega en Capital ${nodeSlot} (${node.name})`);
              node.resourcesGathered += deliveredAmount;
              node.totalScore += deliveredAmount * 2;
              node.carryingCargo = {};
              node.cargoTotal = 0;
              node.returningToCapital = false;
              node.thought = `🏛 Entregado en Capital ${nodeSlot} (${summaryText})`;
              node.innerThought =
                `Los recursos transportados ya se reflejan en ${playerKingdom.name}.`;
              recordLearning(
                node,
                `Entregó ${summaryText} en la Capital ${nodeSlot}`
              );
              updateNodeSprite(node);
              spawnClashVisual(
                playerKingdom.centerX,
                playerKingdom.centerZ,
                nodeSlot === 'J2' ? 0xf59e0b : 0x22d3ee
              );
              pushResourceDeltaRef.current(
                'positivo',
                `Entrega en Capital ${nodeSlot}`,
                `${summaryText} · +15 Dones`,
                `${node.name} → ${playerKingdom.name}`,
                {
                  x: playerKingdom.centerX,
                  y: getElev(playerKingdom.centerX, playerKingdom.centerZ) + 7,
                  z: playerKingdom.centerZ,
                }
              );
              logRef.current(
                `🏛 [${nodeSlot}] ${node.name} entregó ${summaryText} en ${playerKingdom.name}.`,
                'ok'
              );
              acted = true;
            }

            // 0. Claim Nearby Legendary Relics!
            if (!acted) {
              for (const rel of legendaries) {
                if (!rel.claimed) {
                  const d2 = (rel.x - node.x) ** 2 + (rel.z - node.z) ** 2;
                  if (d2 < 46) {
                    claimLegendaryRelic(rel, node);
                    acted = true;
                    break;
                  }
                }
              }
            }

            // 1. Collect Unclaimed Dones del Vacío in the field (to buy Special Abilities)
            if (!acted) {
              for (const don of dones50) {
                if (!don.collected) {
                  const d2 = (don.x - node.x) ** 2 + (don.z - node.z) ** 2;
                  if (d2 < 42) {
                    don.collected = true;
                    don.parts.root.visible = false;
                    node.donesCollected += 1;
                    node.totalScore += 45;
                    setCollectedDonIds((prev) =>
                      prev.includes(don.id) ? prev : [...prev, don.id]
                    );
                    if (node.isPlayerOwned) {
                      earnDonesRef.current(1500, `Don por ${node.name}`);
                      emitWorldFloatingToastRef.current(
                        'positivo',
                        `Don #${don.index} Recolectado`,
                        '+1 Don · +1.500 Dones',
                        { x: don.x, y: getElev(don.x, don.z) + 4, z: don.z }
                      );
                    }
                    setDonLocations((prev) =>
                      prev.map((dl) =>
                        dl.id === don.id ? { ...dl, collected: true } : dl
                      )
                    );
                    node.thought = `✨ Don #${don.index} recolectado`;
                    node.innerThought = `Obtuve ${don.label}; ya podemos canjearlo por Habilidades Especiales.`;
                    recordLearning(node, `Recolectó Don #${don.index} (${don.label})`);
                    acted = true;
                    break;
                  }
                }
              }
            }

            // 2. Scientific Deposits (Spatial Hash O(1))
            if (!acted) {
              depositGrid.queryRadius(node.x, node.z, 14, qDeposits);
              for (let di = 0; di < qDeposits.length; di += 1) {
                const dep = qDeposits[di];
                if (dep.remaining > 0) {
                  const d2 = (dep.x - node.x) ** 2 + (dep.z - node.z) ** 2;
                  if (d2 < 48) {
                    if (nodeSlot && !node.returningToCapital) {
                      const amt = Math.min(dep.remaining, 12);
                      dep.remaining = Math.max(0, dep.remaining - amt);
                      if (dep.remaining <= 0) {
                        dep.cooldown = 22;
                        instancedResources.updateDepositActive(dep, false);
                      }
                      node.carryingCargo[dep.resourceKey] =
                        (node.carryingCargo[dep.resourceKey] ?? 0) + amt;
                      node.cargoTotal += amt;
                      node.returningToCapital = true;
                      if (playerKingdom) {
                        node.targetX = playerKingdom.centerX;
                        node.targetZ = playerKingdom.centerZ;
                      }
                      node.thought = `📦 +${amt} ${dep.resourceKey.toUpperCase()} → Capital ${nodeSlot}`;
                      node.innerThought =
                        `Llevo lo extraído a la Capital ${nodeSlot} para sumarlo al Reino.`;
                      recordLearning(
                        node,
                        `Extrajo +${amt} de ${dep.label} rumbo a la Capital ${nodeSlot}`
                      );
                    } else {
                      node.totalScore += 12;
                      node.thought = `🔍 Veta ${dep.label}`;
                      node.innerThought = `Cartografié ${dep.label} para mi reino.`;
                    }
                    acted = true;
                    break;
                  }
                }
              }
            }

            // 3. Trees (Spatial Hash O(1))
            if (!acted) {
              treeGrid.queryRadius(node.x, node.z, 14, qTrees);
              for (let ti = 0; ti < qTrees.length; ti += 1) {
                const tree = qTrees[ti];
                if (tree.remaining > 0) {
                  const d2 = (tree.x - node.x) ** 2 + (tree.z - node.z) ** 2;
                  if (d2 < 46) {
                    const amt = Math.min(tree.remaining, 10);
                    tree.remaining = Math.max(0, tree.remaining - amt);
                    if (tree.remaining <= 0) {
                      tree.cooldown = 18;
                      instancedResources.updateTreeScale(tree, false);
                    }
                    if (nodeSlot && !node.returningToCapital) {
                      const resKey: ScientificResourceKey =
                        tree.kind === 'frutal' ? 'alimento' : 'madera';
                      node.carryingCargo[resKey] =
                        (node.carryingCargo[resKey] ?? 0) + amt;
                      node.cargoTotal += amt;
                      node.returningToCapital = true;
                      if (playerKingdom) {
                        node.targetX = playerKingdom.centerX;
                        node.targetZ = playerKingdom.centerZ;
                      }
                      node.thought =
                        tree.kind === 'frutal'
                          ? `🍎 +${amt} Alimento → Capital ${nodeSlot}`
                          : `🪵 +${amt} Madera → Capital ${nodeSlot}`;
                    } else {
                      node.thought =
                        tree.kind === 'frutal'
                          ? '🍎 Frutal aprovechado'
                          : '🪵 Bosque aprovechado';
                      node.totalScore += 8;
                    }
                    acted = true;
                    break;
                  }
                }
              }
            }

            // 4. Mineral Mines (Spatial Hash O(1))
            if (!acted) {
              mineGrid.queryRadius(node.x, node.z, 14, qMines);
              for (let mi = 0; mi < qMines.length; mi += 1) {
                const mine = qMines[mi];
                if (mine.remaining > 0) {
                  const d2 = (mine.x - node.x) ** 2 + (mine.z - node.z) ** 2;
                  if (d2 < 48) {
                    mine.discovered = true;
                    if (nodeSlot && !node.returningToCapital) {
                      const amt = Math.min(mine.remaining, 12);
                      mine.remaining = Math.max(0, mine.remaining - amt);
                      if (mine.remaining <= 0) {
                        mine.cooldown = 24;
                        instancedResources.updateMineActive(mine, false);
                      }
                      node.carryingCargo.minerales =
                        (node.carryingCargo.minerales ?? 0) + amt;
                      node.cargoTotal += amt;
                      node.returningToCapital = true;
                      if (playerKingdom) {
                        node.targetX = playerKingdom.centerX;
                        node.targetZ = playerKingdom.centerZ;
                      }
                      node.thought = `⛏ +${amt} Minerales → Capital ${nodeSlot}`;
                    } else {
                      node.totalScore += 14;
                      node.thought = '⛏ Mina descubierta';
                    }
                    acted = true;
                    break;
                  }
                }
              }
            }

            // 5. Personal Warrior Training inside Stadiums
            if (!acted) {
              const insideStadium = stadiumArenas.find(
                (sa) =>
                  Math.hypot(node.x - sa.spec.x, node.z - sa.spec.z) <=
                  sa.parts.arenaRadius + 16
              );
              if (insideStadium) {
                if (node.delegatedOrder?.type === 'estadio') {
                  node.delegatedOrder = null;
                }
                const rivalInArena = nodes.find(
                  (other) =>
                    other.id !== node.id &&
                    other.respawnTimer <= 0 &&
                    (!node.kingdomId || other.kingdomId !== node.kingdomId) &&
                    Math.hypot(
                      other.x - insideStadium.spec.x,
                      other.z - insideStadium.spec.z
                    ) <=
                      insideStadium.parts.arenaRadius + 24
                );
                if (rivalInArena) {
                  node.diplomacyMap[rivalInArena.id] = 'enemigo';
                  node.combatTargetId = rivalInArena.id;
                  node.action = 'atacando';
                  node.thought = `🏟⚔ Duelo en ${insideStadium.spec.name}`;
                  node.innerThought = `¡Combato en ${insideStadium.spec.name} por los recursos del Núcleo!`;
                  acted = true;
                } else if (Math.random() < 0.25) {
                  // Clear Stadium Challenge vs Guardian Echo for Autonomous Node
                  awardStadiumVictory(
                    insideStadium.spec,
                    `${node.name} (${node.profession})`,
                    0.35
                  );
                  node.combatWins += 1;
                  node.totalScore += 95;
                  node.resourcesGathered += 20;
                  node.thought = `🏟🏆 Vencí en ${insideStadium.spec.name}`;
                  recordLearning(
                    node,
                    `Conquistó desafío de ${insideStadium.spec.name}`
                  );
                  spawnClashVisual(
                    node.x,
                    node.z,
                    insideStadium.spec.accentHex
                  );
                  acted = true;
                }
              }
            }

            // 5B. Autonomous Free Building (Nodes freely build roads with tolls or functional structures!)
            if (
              !acted &&
              structures.length < 90 &&
              Math.random() < 0.085 &&
              Math.hypot(node.x, node.z) > 42
            ) {
              const tooCloseToArena = stadiumArenas.some(
                (sa) => Math.hypot(node.x - sa.spec.x, node.z - sa.spec.z) < 95
              );
              const tooCloseToExisting = structures.some(
                (st) => Math.hypot(node.x - st.x, node.z - st.z) < 16
              );
              if (!tooCloseToArena && !tooCloseToExisting) {
                const buildKind: MainStructureKind | 'carretera' =
                  node.profession === 'constructor' || node.profession === 'comerciante'
                    ? Math.random() < 0.65
                      ? 'carretera'
                      : 'mercado'
                    : node.profession === 'herrero'
                      ? 'equipo-mejoras-armas'
                      : node.profession === 'lenador' || node.profession === 'minero'
                        ? 'recoleccion-pura'
                        : 'mercado';
                spawnStructureAt(
                  buildKind,
                  node.x,
                  node.z,
                  node.id,
                  node.name,
                  node.bankId
                );
                node.structuresBuilt += 1;
                node.totalScore += 32;
                node.thought =
                  buildKind === 'carretera'
                    ? '🛣 Carretera + Peaje construida'
                    : `🏗 Erigí ${buildKind}`;
                node.innerThought =
                  buildKind === 'carretera'
                    ? 'Cada viajero que cruce mi carretera pagará peaje de oro.'
                    : 'Amplío libremente la infraestructura del mapa.';
                recordLearning(
                  node,
                  `Construyó libremente ${buildKind} en (${Math.round(node.x)}, ${Math.round(node.z)})`
                );
                acted = true;
              }
            }

            // 6. Pick Next Purposeful Destination (Capital Delivery, Resources, Relics, Dones, Groups, Estadios)
            if (nodeSlot && node.returningToCapital && playerKingdom) {
              node.targetX = playerKingdom.centerX;
              node.targetZ = playerKingdom.centerZ;
            } else if (node.delegatedOrder) {
              if (
                node.delegatedOrder.type === 'rts-mover' &&
                Math.hypot(
                  node.x - node.delegatedOrder.targetX,
                  node.z - node.delegatedOrder.targetZ
                ) <= 3.6
              ) {
                node.delegatedOrder = null;
                node.targetX = node.x;
                node.targetZ = node.z;
                node.action = 'explorando';
                node.thought = '📍 Posición RTS alcanzada';
                updateNodeSprite(node);
              } else {
                node.targetX = node.delegatedOrder.targetX;
                node.targetZ = node.delegatedOrder.targetZ;
              }
            } else {
              let nextTx = node.x + (Math.random() - 0.5) * 140;
              let nextTz = node.z + (Math.random() - 0.5) * 140;
              let pickedPurpose = false;

              if (node.isPlayerOwned && node.guardAssignment !== 'libre') {
                if (node.guardAssignment === 'escolta-caravana') {
                  const activeConvoy = vehiclesList.find(
                    (v) => v.ownerKind === 'player' && Boolean(v.tradeContractId)
                  );
                  if (activeConvoy) {
                    nextTx = activeConvoy.x + (Math.random() - 0.5) * 18;
                    nextTz = activeConvoy.z + (Math.random() - 0.5) * 18;
                    node.action = 'explorando';
                    node.thought = '🛡 Escoltando caravana';
                    pickedPurpose = true;
                  }
                }
                if (
                  !pickedPurpose &&
                  (node.guardAssignment === 'patrulla-ruta' ||
                    node.guardAssignment === 'escolta-caravana')
                ) {
                  const patrolPts: { x: number; z: number }[] = [
                    ...drawnRoads
                      .filter((dr) => !dr.isBlueprint && dr.isFunctional)
                      .map((dr) => {
                        const pt =
                          dr.points[Math.floor(Math.random() * dr.points.length)] ??
                          dr.points[0];
                        return { x: pt?.x ?? 0, z: pt?.z ?? 0 };
                      }),
                    ...structures
                      .filter((s) => s.kind === 'carretera' || s.kind === 'mercado')
                      .map((s) => ({ x: s.x, z: s.z })),
                  ];
                  if (patrolPts.length > 0) {
                    const pp =
                      patrolPts[Math.floor(Math.random() * patrolPts.length)];
                    nextTx = pp.x + (Math.random() - 0.5) * 16;
                    nextTz = pp.z + (Math.random() - 0.5) * 16;
                    node.action = 'explorando';
                    node.thought = '🛡 Patrulla vial activa';
                    pickedPurpose = true;
                  }
                }
                if (!pickedPurpose && node.guardAssignment === 'reserva-capital' && playerKingdom) {
                  const ang = Math.random() * Math.PI * 2;
                  const rad = Math.max(16, playerKingdom.wallRadius * 0.72);
                  nextTx = playerKingdom.centerX + Math.cos(ang) * rad;
                  nextTz = playerKingdom.centerZ + Math.sin(ang) * rad;
                  node.action = 'explorando';
                  node.thought = '🛡 Guardia de Capital';
                  pickedPurpose = true;
                }
              }

              if (!pickedPurpose && node.isPlayerOwned && Math.random() < 0.62) {
                let bestResX = 0;
                let bestResZ = 0;
                let bestResD2 = 1600 * 1600;
                let foundRes = false;
                depositGrid.queryRadius(node.x, node.z, 1200, qDeposits);
                for (let di = 0; di < qDeposits.length; di += 1) {
                  const dep = qDeposits[di];
                  if (dep.remaining <= 0) continue;
                  const d2 = (dep.x - node.x) ** 2 + (dep.z - node.z) ** 2;
                  if (d2 < bestResD2) {
                    bestResD2 = d2;
                    bestResX = dep.x;
                    bestResZ = dep.z;
                    foundRes = true;
                  }
                }
                mineGrid.queryRadius(node.x, node.z, 1200, qMines);
                for (let mi = 0; mi < qMines.length; mi += 1) {
                  const m = qMines[mi];
                  if (m.remaining <= 0) continue;
                  const d2 = (m.x - node.x) ** 2 + (m.z - node.z) ** 2;
                  if (d2 < bestResD2) {
                    bestResD2 = d2;
                    bestResX = m.x;
                    bestResZ = m.z;
                    foundRes = true;
                  }
                }
                if (foundRes) {
                  nextTx = bestResX;
                  nextTz = bestResZ;
                  node.action = 'explorando';
                  node.thought = '⛏ Buscando recursos → Capital';
                  pickedPurpose = true;
                }
              }

              if (!pickedPurpose && Math.random() < 0.36) {
                let bestRelic: LegendaryDropNode | null = null;
                let bestRelicD2 = 950 * 950;
                for (const rel of legendaries) {
                  if (rel.claimed) continue;
                  const d2 = (rel.x - node.x) ** 2 + (rel.z - node.z) ** 2;
                  if (d2 < bestRelicD2) {
                    bestRelicD2 = d2;
                    bestRelic = rel;
                  }
                }
                if (bestRelic) {
                  nextTx = bestRelic.x;
                  nextTz = bestRelic.z;
                  node.action = 'explorando';
                  pickedPurpose = true;
                } else {
                  let bestDon: (typeof dones50)[number] | null = null;
                  let bestDonD2 = 700 * 700;
                  for (const don of dones50) {
                    if (don.collected) continue;
                    const d2 = (don.x - node.x) ** 2 + (don.z - node.z) ** 2;
                    if (d2 < bestDonD2) {
                      bestDonD2 = d2;
                      bestDon = don;
                    }
                  }
                  if (bestDon) {
                    nextTx = bestDon.x;
                    nextTz = bestDon.z;
                    node.action = 'explorando';
                    pickedPurpose = true;
                  }
                }
              }

              if (!pickedPurpose && node.kingdomId && Math.random() < 0.35) {
                const groupMate = nodes.find(
                  (peer) =>
                    peer.id !== node.id &&
                    peer.respawnTimer <= 0 &&
                    peer.kingdomId === node.kingdomId &&
                    Math.hypot(peer.x - node.x, peer.z - node.z) < 420
                );
                if (groupMate) {
                  nextTx = groupMate.x + (Math.random() - 0.5) * 26;
                  nextTz = groupMate.z + (Math.random() - 0.5) * 26;
                  node.action = 'explorando';
                  node.thought = `🤝 En grupo con ${groupMate.name}`;
                  pickedPurpose = true;
                }
              }

              if (!pickedPurpose) {
                if (
                  roadLinks.length > 0 &&
                  (node.profession === 'comerciante' || Math.random() < 0.25)
                ) {
                  const pickLink =
                    roadLinks[Math.floor(Math.random() * roadLinks.length)];
                  const useTo = Math.random() < 0.65;
                  nextTx = (useTo ? pickLink.toX : pickLink.fromX) + (Math.random() - 0.5) * 6;
                  nextTz = (useTo ? pickLink.toZ : pickLink.fromZ) + (Math.random() - 0.5) * 6;
                  node.action = 'explorando';
                  node.thought = `🛣 En ruta hacia ${pickLink.targetLabel}`;
                } else if (
                  node.profession === 'guerrero' ||
                  node.profession === 'recolector-dones' ||
                  Math.random() < 0.45
                ) {
                  const pickArena =
                    stadiumArenas[Math.floor(Math.random() * stadiumArenas.length)];
                  if (pickArena) {
                    nextTx =
                      pickArena.spec.x + (Math.random() - 0.5) * 18;
                    nextTz =
                      pickArena.spec.z + (Math.random() - 0.5) * 18;
                    node.action = 'atacando';
                  }
                } else if (node.profession === 'minero') {
                  const nearestMine = mines.find(
                    (m) => m.remaining > 0 && !m.discovered
                  );
                  if (nearestMine) {
                    nextTx = nearestMine.x;
                    nextTz = nearestMine.z;
                  }
                  node.action = 'explorando';
                } else {
                  node.action = 'explorando';
                }
              }

              const worldHalf = getWorldHalf();
              node.targetX = Math.max(
                -worldHalf + 40,
                Math.min(worldHalf - 40, nextTx)
              );
              node.targetZ = Math.max(
                -worldHalf + 40,
                Math.min(worldHalf - 40, nextTz)
              );
            }
          }

          const nodeResolved = resolveWorldCollisions(
            node.x,
            0,
            node.z,
            0.85,
            false
          );
          node.x = nodeResolved.x;
          node.z = nodeResolved.z;
          if (camD2 <= 240 * 240 || Boolean(nodeSlot)) {
            updateNodeSprite(node);
          } else {
            syncNodeViewFlags(node);
          }
        }

        // 2B. Vehicle Factions Simulation (trade caravan delivery/interception + road tolls + J1/J2 Capital delivery)
        const pk1VehTarget = kingdomsList.find((k) => k.id === PLAYER_KINGDOM_ID);
        const pk2VehTarget = kingdomsList.find((k) => k.id === PLAYER2_KINGDOM_ID);
        const tollPolicyMult =
          tollFeePolicyRef.current === 'alto'
            ? 1.45
            : tollFeePolicyRef.current === 'bajo'
              ? 0.7
              : 1.0;
        for (let vi = 0; vi < vehiclesList.length; vi += 1) {
          const veh = vehiclesList[vi];
          const spec = getVehicleFactionSpec(veh.factionId);
          const pkVehTarget =
            veh.kingdomId === PLAYER2_KINGDOM_ID ? pk2VehTarget : pk1VehTarget;
          if (veh.tollCooldown > 0) veh.tollCooldown -= simDt;

          if (
            !veh.tradeContractId &&
            veh.ownerKind === 'player' &&
            veh.returningToCapital &&
            pkVehTarget
          ) {
            veh.targetX = pkVehTarget.centerX;
            veh.targetZ = pkVehTarget.centerZ;
          }

          // Check if vehicle is riding a functional Market-connected road
          let vehRoadFortLv = -1;
          let vehRoadStruct: GlobalStructure | null = null;
          let vehDrawnRoad: DrawnRoadEntity | null = null;

          structureGrid.queryRadius(veh.x, veh.z, 11, qStructs);
          for (let si = 0; si < qStructs.length; si += 1) {
            const st = qStructs[si];
            if (st.kind === 'carretera' && st.isFunctional) {
              vehRoadStruct = st;
              vehRoadFortLv = Math.max(vehRoadFortLv, st.fortificationLevel);
              break;
            }
          }
          if (vehRoadFortLv < 0) {
            for (let li = 0; li < roadLinks.length; li += 1) {
              const lk = roadLinks[li];
              if (
                lk.isFunctional &&
                distancePointToSegment(
                  veh.x,
                  veh.z,
                  lk.fromX,
                  lk.fromZ,
                  lk.toX,
                  lk.toZ
                ) < 4.5
              ) {
                const st = structures.find((s) => s.id === lk.roadId) ?? null;
                vehRoadStruct = st;
                vehRoadFortLv = st ? st.fortificationLevel : 0;
                break;
              }
            }
          }
          if (vehRoadFortLv < 0) {
            for (let di = 0; di < drawnRoads.length; di += 1) {
              const dr = drawnRoads[di];
              if (
                !dr.isBlueprint &&
                dr.isFunctional &&
                veh.x >= dr.minX - 6 &&
                veh.x <= dr.maxX + 6 &&
                veh.z >= dr.minZ - 6 &&
                veh.z <= dr.maxZ + 6 &&
                pointToPolylineDistance(veh.x, veh.z, dr.points) <= 5.0
              ) {
                vehDrawnRoad = dr;
                vehRoadFortLv = dr.fortificationLevel;
                break;
              }
            }
          }

          veh.onFunctionalRoad = vehRoadFortLv >= 0;
          const vRoadTier =
            veh.onFunctionalRoad
              ? ROAD_FORTIFICATION_TIERS[Math.min(5, vehRoadFortLv)]
              : null;
          veh.roadSpeedBonus = vRoadTier ? vRoadTier.speedBonus : 0;

          // Automatic toll when NPC or foreign vehicle uses a functional player road
          if (veh.onFunctionalRoad && veh.tollCooldown <= 0 && vRoadTier) {
            const ownerIsPlayer =
              vehDrawnRoad?.ownerNodeId === 'player' ||
              vehRoadStruct?.ownerNodeId === 'player';
            if (veh.ownerKind === 'npc' && ownerIsPlayer) {
              veh.tollCooldown = 14;
              const tollFee = Math.max(
                2,
                Math.round(9 * vRoadTier.tollMultiplier * tollPolicyMult)
              );
              if (vehDrawnRoad) {
                vehDrawnRoad.passesCount += 1;
                vehDrawnRoad.tollsCollected += tollFee;
              } else if (vehRoadStruct) {
                vehRoadStruct.passesCount += 1;
                vehRoadStruct.tollsCollected += tollFee;
              }
              setTollGoldEarned((g) => g + tollFee);
              creditTrafficCurrencyRef.current(tollFee);
              applyResourceDeltaRef.current({ auQ: tollFee, conoc: 2 });
              creditWalletAuQRef.current(tollFee, `Peaje Flota (${spec.name})`);
              setRoadNetworkStats((prev) => ({
                ...prev,
                totalPasses: prev.totalPasses + 1,
                lastTollEvent: `${spec.name} pagó ${tollFee} Au-Q de peaje`,
              }));
            }
          }

          // Active Trade Contract Ambush / Interception Check
          if (veh.tradeContractId) {
            veh.ambushCheckTimer = (veh.ambushCheckTimer ?? 4.0) - simDt;
            if (veh.ambushCheckTimer <= 0) {
              veh.ambushCheckTimer = 4.2;
              const dOrigin = pkVehTarget
                ? Math.hypot(veh.x - pkVehTarget.centerX, veh.z - pkVehTarget.centerZ)
                : 999;
              const dDest = Math.hypot(veh.targetX - veh.x, veh.targetZ - veh.z);
              const pctNow = veh.totalRouteDist
                ? Math.min(
                    98,
                    Math.max(
                      2,
                      Math.round(((veh.distanceTraveled ?? 0) / veh.totalRouteDist) * 100)
                    )
                  )
                : 50;
              setTradeContracts((prev) =>
                prev.map((tc) =>
                  tc.id === veh.tradeContractId && tc.status === 'en-transito'
                    ? { ...tc, progressPct: pctNow }
                    : tc
                )
              );

              if (dOrigin > 42 && dDest > 28) {
                let guardNodesNearby = 0;
                for (let ni = 0; ni < nodes.length; ni += 1) {
                  const gn = nodes[ni];
                  if (
                    gn.isPlayerOwned &&
                    !gn.isFallen &&
                    gn.respawnTimer <= 0 &&
                    (gn.guardAssignment === 'patrulla-ruta' ||
                      gn.guardAssignment === 'escolta-caravana' ||
                      gn.profession === 'guerrero') &&
                    Math.hypot(gn.x - veh.x, gn.z - veh.z) <= 165
                  ) {
                    guardNodesNearby += 1;
                  }
                }
                const escortBonus =
                  veh.tollEscortTier === 'escolta-elite'
                    ? 0.86
                    : veh.tollEscortTier === 'guardia-vial'
                      ? 0.48
                      : 0;
                const roadBonusDef = veh.onFunctionalRoad ? 0.16 : 0;
                const totalDefense = Math.min(
                  0.98,
                  escortBonus + roadBonusDef + guardNodesNearby * 0.28
                );
                const targetDipl = veh.targetKingdomId
                  ? kingdomDiplomacyRef.current[veh.targetKingdomId]?.status
                  : undefined;
                const ambushChance =
                  (veh.onFunctionalRoad ? 0.11 : 0.30) +
                  (targetDipl === 'guerra' ? 0.25 : 0);

                if (Math.random() < ambushChance) {
                  if (Math.random() < totalDefense) {
                    // Guard / Escort repelled ambush!
                    spawnClashVisual(veh.x, veh.z, 0x34d399);
                    setTradeContracts((prev) =>
                      prev.map((tc) =>
                        tc.id === veh.tradeContractId
                          ? {
                              ...tc,
                              ambushesRepelled: tc.ambushesRepelled + 1,
                              statusNote: 'Guardia vial repelió intento de robo',
                            }
                          : tc
                      )
                    );
                  } else {
                    // Intercepted & Robbed! Cargo lost, does NOT count as delivered
                    const lostId = veh.tradeContractId;
                    const lostCargo = veh.cargoTotal;
                    spawnClashVisual(veh.x, veh.z, 0xf43f5e);
                    setTradeContracts((prev) =>
                      prev.map((tc) =>
                        tc.id === lostId
                          ? {
                              ...tc,
                              status: 'interceptado',
                              resolvedAt: new Date().toTimeString().slice(0, 8),
                              statusNote:
                                'Interceptada y robada en ruta (sin guardia suficiente)',
                            }
                          : tc
                      )
                    );
                    pushResourceDeltaRef.current(
                      'negativo',
                      'Caravana Comercial Interceptada',
                      `-${lostCargo} carga perdida`,
                      'Asigna guardias militares en carreteras o escolta de peaje',
                      { x: veh.x, y: getElev(veh.x, veh.z) + 4, z: veh.z }
                    );
                    logRef.current(
                      `🚨 ¡Caravana comercial interceptada y robada en (${Math.round(veh.x)}, ${Math.round(veh.z)})! No cuenta como entrega. Refuerza las guardias en Carreteras/Militares.`,
                      'warn'
                    );
                    vehiclesList.splice(vi, 1);
                    vi -= 1;
                    continue;
                  }
                }
              }
            }
          }

          const vdx = veh.targetX - veh.x;
          const vdz = veh.targetZ - veh.z;
          const vDist = Math.hypot(vdx, vdz);
          if (vDist > 4.0) {
            const effSpeed = spec.baseSpeed + veh.roadSpeedBonus;
            const vStep = Math.min(vDist, effSpeed * simDt);
            veh.x += (vdx / vDist) * vStep;
            veh.z += (vdz / vDist) * vStep;
            veh.rotY = Math.atan2(vdx, vdz);
            veh.distanceTraveled = (veh.distanceTraveled ?? 0) + vStep;
          } else if (veh.tradeContractId) {
            const wps = veh.waypoints ?? [];
            const curWpIdx = veh.waypointIdx ?? 0;
            if (curWpIdx < wps.length - 1) {
              const nextIdx = curWpIdx + 1;
              veh.waypointIdx = nextIdx;
              veh.targetX = wps[nextIdx].x;
              veh.targetZ = wps[nextIdx].z;
              veh.statusLabel = `Tramo ${nextIdx + 1}/${wps.length}`;
            } else {
              // Delivered safely to destination kingdom!
              const doneId = veh.tradeContractId;
              const matchedContract = tradeContractsRef.current.find(
                (tc) => tc.id === doneId
              );
              const rewardAuQ = matchedContract?.rewardAuQ ?? Math.max(30, veh.cargoTotal * 2);
              const rewardDones = matchedContract?.rewardDones ?? 60;
              const destName = matchedContract?.targetKingdomName ?? 'Reino Aliado';
              applyResourceDeltaRef.current({ auQ: rewardAuQ, conoc: 4 });
              creditWalletAuQRef.current(rewardAuQ, `Entrega Comercial (${destName})`);
              earnDonesRef.current(rewardDones, `Entrega Comercial (${destName})`);
              setCapitalStats((prev) => ({
                deliveredTotal: prev.deliveredTotal + veh.cargoTotal,
                deliveriesCount: prev.deliveriesCount + 1,
                lastDeliveredText: `Comercio ${destName}: +${rewardAuQ} Au-Q`,
              }));
              setTradeContracts((prev) =>
                prev.map((tc) =>
                  tc.id === doneId
                    ? {
                        ...tc,
                        status: 'entregado',
                        progressPct: 100,
                        resolvedAt: new Date().toTimeString().slice(0, 8),
                        statusNote: `Entregado en ${destName} (+${rewardAuQ} Au-Q)`,
                      }
                    : tc
                )
              );
              if (veh.targetKingdomId) {
                const tkId = veh.targetKingdomId;
                setKingdomDiplomacy((prev) => {
                  const cur = prev[tkId];
                  return {
                    ...prev,
                    [tkId]: {
                      status: cur?.status ?? 'paz',
                      updatedAt: new Date().toTimeString().slice(0, 8),
                      warsDeclared: cur?.warsDeclared ?? 0,
                      treatiesSigned: (cur?.treatiesSigned ?? 0) + 1,
                    },
                  };
                });
              }
              spawnClashVisual(veh.x, veh.z, 0x34d399);
              pushResourceDeltaRef.current(
                'positivo',
                `Entrega Comercial (${destName})`,
                `+${rewardAuQ} Au-Q · +${rewardDones} Dones`,
                'Caravana arribó intacta a destino',
                { x: veh.x, y: getElev(veh.x, veh.z) + 4, z: veh.z }
              );
              logRef.current(
                `🤝 ¡Caravana comercial entregada en ${destName}! Cobraste +${rewardAuQ} Au-Q y +${rewardDones} Dones.`,
                'ok'
              );
              vehiclesList.splice(vi, 1);
              vi -= 1;
              continue;
            }
          } else if (veh.ownerKind === 'player') {
            if (
              veh.returningToCapital &&
              pkVehTarget &&
              Math.hypot(veh.x - pkVehTarget.centerX, veh.z - pkVehTarget.centerZ) <= 16
            ) {
              const cargoDelta = { ...veh.carryingCargo } as Partial<ScientificResources>;
              const deliveredAmt = veh.cargoTotal;
              if (deliveredAmt > 0) {
                applyResourceDeltaRef.current(cargoDelta);
                if (typeof cargoDelta.auQ === 'number' && cargoDelta.auQ > 0) {
                  creditWalletAuQRef.current(
                    cargoDelta.auQ,
                    `Convoy ${spec.name}`
                  );
                }
                const summary =
                  Object.entries(cargoDelta)
                    .filter(([, amt]) => typeof amt === 'number' && amt > 0)
                    .map(([k, amt]) => `+${amt} ${k.toUpperCase()}`)
                    .join(' · ') || `+${deliveredAmt} Rec`;
                setCapitalStats((prev) => ({
                  deliveredTotal: prev.deliveredTotal + deliveredAmt,
                  deliveriesCount: prev.deliveriesCount + 1,
                  lastDeliveredText: `${spec.name}: ${summary}`,
                }));
                pushResourceDeltaRef.current(
                  'positivo',
                  `Entrega Vehicular (${spec.name})`,
                  summary,
                  'Descargado en Cúpula Capital',
                  {
                    x: pkVehTarget.centerX,
                    y: getElev(pkVehTarget.centerX, pkVehTarget.centerZ) + 6,
                    z: pkVehTarget.centerZ,
                  }
                );
                spawnClashVisual(
                  pkVehTarget.centerX,
                  pkVehTarget.centerZ,
                  spec.accentHex
                );
                veh.deliveriesCount += 1;
                earnDonesRef.current(35, `Convoy ${spec.name}`);
              }
              veh.carryingCargo = {};
              veh.cargoTotal = 0;
              veh.returningToCapital = false;
              veh.statusLabel = 'Rumbo a extracción';

              // Pick next deposit or mine
              let nextX = veh.x + (Math.random() - 0.5) * 320;
              let nextZ = veh.z + (Math.random() - 0.5) * 320;
              let bestD2 = 1800 * 1800;
              depositGrid.queryRadius(veh.x, veh.z, 1400, qDeposits);
              for (let di = 0; di < qDeposits.length; di += 1) {
                const dep = qDeposits[di];
                if (dep.remaining <= 0) continue;
                const d2 = (dep.x - veh.x) ** 2 + (dep.z - veh.z) ** 2;
                if (d2 < bestD2) {
                  bestD2 = d2;
                  nextX = dep.x;
                  nextZ = dep.z;
                }
              }
              mineGrid.queryRadius(veh.x, veh.z, 1400, qMines);
              for (let mi = 0; mi < qMines.length; mi += 1) {
                const m = qMines[mi];
                if (m.remaining <= 0) continue;
                const d2 = (m.x - veh.x) ** 2 + (m.z - veh.z) ** 2;
                if (d2 < bestD2) {
                  bestD2 = d2;
                  nextX = m.x;
                  nextZ = m.z;
                }
              }
              veh.targetX = nextX;
              veh.targetZ = nextZ;
            } else {
              // Load cargo from nearby deposit, mine, or tree
              let loaded = false;
              depositGrid.queryRadius(veh.x, veh.z, 26, qDeposits);
              for (let di = 0; di < qDeposits.length; di += 1) {
                const dep = qDeposits[di];
                if (dep.remaining > 0) {
                  const amt = Math.min(dep.remaining, spec.cargoCapacity);
                  dep.remaining = Math.max(0, dep.remaining - amt);
                  if (dep.remaining <= 0) {
                    dep.cooldown = 22;
                    instancedResources.updateDepositActive(dep, false);
                  }
                  veh.carryingCargo[dep.resourceKey] =
                    (veh.carryingCargo[dep.resourceKey] ?? 0) + amt;
                  veh.cargoTotal += amt;
                  loaded = true;
                  break;
                }
              }
              if (!loaded) {
                mineGrid.queryRadius(veh.x, veh.z, 26, qMines);
                for (let mi = 0; mi < qMines.length; mi += 1) {
                  const m = qMines[mi];
                  if (m.remaining > 0) {
                    const amt = Math.min(m.remaining, spec.cargoCapacity);
                    m.remaining = Math.max(0, m.remaining - amt);
                    if (m.remaining <= 0) {
                      m.cooldown = 24;
                      instancedResources.updateMineActive(m, false);
                    }
                    veh.carryingCargo.minerales =
                      (veh.carryingCargo.minerales ?? 0) + amt;
                    veh.cargoTotal += amt;
                    loaded = true;
                    break;
                  }
                }
              }
              if (!loaded) {
                veh.carryingCargo.madera =
                  (veh.carryingCargo.madera ?? 0) +
                  Math.max(4, Math.round(spec.cargoCapacity * 0.4));
                veh.cargoTotal += Math.max(
                  4,
                  Math.round(spec.cargoCapacity * 0.4)
                );
              }
              veh.returningToCapital = true;
              veh.statusLabel = 'Entregando a Capital';
              if (pkVehTarget) {
                veh.targetX = pkVehTarget.centerX;
                veh.targetZ = pkVehTarget.centerZ;
              }
            }
          } else {
            // NPC faction vehicle routes between functional roads, markets and kingdoms
            const marketPool = structures.filter((s) => s.kind === 'mercado');
            const functionalRoadWaypoints: { x: number; z: number; label: string }[] = [
              ...drawnRoads
                .filter((dr) => !dr.isBlueprint && dr.isFunctional)
                .map((dr) => {
                  const pt = dr.points[Math.floor(dr.points.length * 0.5)] ?? dr.points[0];
                  return {
                    x: pt ? pt.x : 0,
                    z: pt ? pt.z : 0,
                    label: `Tránsito Vial (${dr.ownerName})`,
                  };
                }),
              ...structures
                .filter((s) => s.kind === 'carretera' && s.isFunctional)
                .map((s) => ({
                  x: s.x,
                  z: s.z,
                  label: `Peaje Vial (${s.ownerName})`,
                })),
            ];
            if (functionalRoadWaypoints.length > 0 && Math.random() < 0.35) {
              const rw =
                functionalRoadWaypoints[
                  Math.floor(Math.random() * functionalRoadWaypoints.length)
                ];
              veh.targetX = rw.x;
              veh.targetZ = rw.z;
              veh.statusLabel = rw.label;
            } else if (marketPool.length > 0 && Math.random() < 0.55) {
              const mk =
                marketPool[Math.floor(Math.random() * marketPool.length)];
              veh.targetX = mk.x;
              veh.targetZ = mk.z;
              veh.statusLabel = `Comercio en Mercado`;
            } else if (kingdomsList.length > 0) {
              const kd =
                kingdomsList[Math.floor(Math.random() * kingdomsList.length)];
              veh.targetX = kd.centerX + (Math.random() - 0.5) * 35;
              veh.targetZ = kd.centerZ + (Math.random() - 0.5) * 35;
              veh.statusLabel = `Ruta ${kd.name}`;
            } else {
              veh.targetX = (Math.random() - 0.5) * 1400;
              veh.targetZ = (Math.random() - 0.5) * 1400;
            }
            veh.deliveriesCount += 1;
          }
        }

        // Advance active 3D messengers riding along Direct Routes -> deliver message + TTS voice on arrival
        // Move Aurelia's embodied 3D NPC physically across the map toward her chosen rule-bound destination
        {
          const gx = aiGuidePosRef.current.x;
          const gz = aiGuidePosRef.current.z;
          const tx = aiGuideTargetRef.current.x;
          const tz = aiGuideTargetRef.current.z;
          const dx = tx - gx;
          const dz = tz - gz;
          const dist = Math.hypot(dx, dz);
          if (dist > 0.6) {
            const step = Math.min(dist, 22 * simDt);
            const nx = gx + (dx / dist) * step;
            const nz = gz + (dz / dist) * step;
            aiGuidePosRef.current.x = nx;
            aiGuidePosRef.current.z = nz;
            guideNpcGroup.position.set(nx, getElev(nx, nz), nz);
            guideNpcGroup.rotation.y = Math.atan2(dx, dz);
          } else {
            guideNpcGroup.position.set(gx, getElev(gx, gz), gz);
          }
          const halo = guideNpcGroup.getObjectByName('guideHalo') as THREE.Mesh | undefined;
          const gRing = guideNpcGroup.getObjectByName('guideRing') as THREE.Mesh | undefined;
          const currentMood = aiGuideNpcRef.current.mood;
          const moodHex =
            currentMood === 'inspirada'
              ? 0xfacc15
              : currentMood === 'decidida'
                ? 0x34d399
                : currentMood === 'vigilante'
                  ? 0xf97316
                  : currentMood === 'cautelosa'
                    ? 0xa78bfa
                    : 0x22d3ee;
          if (halo) {
            halo.rotation.z += simDt * 1.8;
            halo.position.y = 3.35 + Math.sin(elapsed * 3.2) * 0.14;
            const mat = halo.material as THREE.MeshStandardMaterial;
            if (mat?.emissive) mat.emissive.setHex(moodHex);
          }
          if (gRing) {
            const rMat = gRing.material as THREE.MeshBasicMaterial;
            if (rMat?.color) rMat.color.setHex(moodHex);
          }
        }

        if (messengersList.length > 0) {
          let messengersChanged = false;
          for (let mi = messengersList.length - 1; mi >= 0; mi -= 1) {
            const m = messengersList[mi];
            const route = directRoutes.find((r) => r.id === m.routeId);
            const curSpeed = route?.convertedRoadId ? 54 : m.speedMps;
            const stepProgress =
              (curSpeed * simDt) / Math.max(40, m.totalRouteMeters);
            m.progress = Math.min(1, m.progress + stepProgress);

            const sampled = samplePathPointAtProgress(m.points, m.progress);
            m.x = sampled.x;
            m.z = sampled.z;
            const my = getElev(m.x, m.z);
            m.mesh.position.set(m.x, my, m.z);
            m.mesh.rotation.y = sampled.rotY;
            const beacon = m.mesh.getObjectByName('messengerScrollBeacon');
            if (beacon) {
              beacon.rotation.y += simDt * 3.4;
              beacon.position.y = 2.85 + Math.sin(elapsed * 5 + mi) * 0.18;
            }

            if (m.progress >= 1) {
              messengersGroup.remove(m.mesh);
              disposeObjectTree(m.mesh);
              messengersList.splice(mi, 1);
              messengersChanged = true;

              spawnClashVisual(m.x, m.z, m.accentHex);
              if (m.isTreatyEnvoy && m.kingdomId && m.proposalType && m.envoyProfession) {
                void handleTreatyEnvoyArrivalRef.current({
                  direction: m.direction ?? 'player-to-npc',
                  kingdomId: m.kingdomId,
                  kingdomName: m.kingdomName,
                  rulerName: m.rulerName,
                  personality: m.personality,
                  accentCss: m.accentCss,
                  envoyNodeId: m.envoyNodeId ?? 'emisario-3d',
                  envoyNodeName: m.envoyNodeName ?? 'Emisario',
                  envoyProfession: m.envoyProfession,
                  proposalType: m.proposalType,
                  message: m.message,
                  distanceMeters: route?.lengthMeters ?? m.totalRouteMeters,
                  x: Math.round(m.x),
                  z: Math.round(m.z),
                  routeId: m.routeId,
                  convertedToRoad: Boolean(route?.convertedRoadId),
                });
              } else {
                deliverKingdomDirectMessageRef.current({
                  kingdomId: m.kingdomId,
                  kingdomName: m.kingdomName,
                  rulerName: m.rulerName,
                  personality: m.personality,
                  accentCss: m.accentCss,
                  message: m.message,
                  x: Math.round(m.x),
                  z: Math.round(m.z),
                  routeId: m.routeId,
                  routeLengthMeters: route?.lengthMeters ?? m.totalRouteMeters,
                  convertedToRoad: Boolean(route?.convertedRoadId),
                });
              }
            }
          }
          if (messengersChanged || frameCount % 15 === 0) {
            syncActiveMessengersUiNow();
            if (messengersChanged) syncDirectRoutesUiNow();
          }
        }
      }

      // 3. Distance-based Quantum Instancing + Virtualized Crowd + Pooled Detailed Rigs
      const activeR = qFrameState.renderRadius;
      const activeRSq = qFrameState.renderRadiusSq;

      depositGrid.queryRadius(fp.posX, fp.posZ, 85, qDeposits);
      mineGrid.queryRadius(fp.posX, fp.posZ, 85, qMines);
      instancedResources.updateFrame(elapsed, fp.posX, fp.posZ, qDeposits, qMines);

      kingdomGrid.queryRadius(fp.posX, fp.posZ, 850, qKingdoms);
      const nearbyKingdomRecs: InstancedKingdomRecord[] = [];
      for (let i = 0; i < qKingdoms.length; i += 1) {
        const k = qKingdoms[i].k;
        nearbyKingdomRecs.push({
          id: k.id,
          name: k.name,
          accentHex: k.accentHex,
          accentCss: k.accentCss,
          centerX: k.centerX,
          centerZ: k.centerZ,
          wallRadius: k.wallRadius,
          memberCount: k.memberIds.length,
          fortificationLevel: k.wallFortificationLevel,
          isPlayer: isHumanPlayerKingdomId(k.id),
        });
      }
      instancedKingdoms.updateDetailedNearby(
        fp.posX,
        fp.posZ,
        nearbyKingdomRecs,
        frameCount
      );
      instancedVehicles.updateFrame(
        vehiclesList,
        fp.posX,
        fp.posZ,
        activeRSq,
        elapsed
      );

      for (const d of dones50) {
        const d2 = (d.x - fp.posX) ** 2 + (d.z - fp.posZ) ** 2;
        d.parts.root.visible = !d.collected && d2 <= activeRSq;
        if (d.parts.root.visible) {
          d.parts.crystal.rotation.y = elapsed * 1.4;
          d.parts.crystal.position.y = 1.15 + Math.sin(elapsed * 2.8) * 0.16;
        }
      }
      for (const rel of legendaries) {
        const d2 = (rel.x - fp.posX) ** 2 + (rel.z - fp.posZ) ** 2;
        rel.parts.root.visible = !rel.claimed && d2 <= (activeR * 1.4) ** 2;
        if (rel.parts.root.visible) {
          rel.parts.coreMesh.rotation.y = elapsed * 1.6;
          rel.parts.haloMesh.rotation.x = elapsed * 1.2;
          rel.parts.haloMesh.rotation.y = elapsed * 0.9;
        }
      }
      for (const st of structures) {
        const d2 = (st.x - fp.posX) ** 2 + (st.z - fp.posZ) ** 2;
        st.mesh.visible = d2 <= activeRSq;
        st.beaconMesh.visible = d2 <= 4800 * 4800;
      }
      for (const linkObj of roadLinksGroup.children) {
        const mid = linkObj.userData.roadMid as
          | { mx: number; mz: number }
          | undefined;
        if (mid) {
          const d2 = (mid.mx - fp.posX) ** 2 + (mid.mz - fp.posZ) ** 2;
          linkObj.visible = d2 <= (activeR * 1.45) ** 2;
        }
      }
      for (const ib of institutionalBanks) {
        const d2 = (ib.x - fp.posX) ** 2 + (ib.z - fp.posZ) ** 2;
        ib.mesh.visible = d2 <= (activeR * 1.35) ** 2;
        ib.beaconMesh.visible = d2 <= 6500 * 6500;
      }
      for (const sa of stadiumArenas) {
        const d2 = (sa.spec.x - fp.posX) ** 2 + (sa.spec.z - fp.posZ) ** 2;
        sa.parts.root.visible = d2 <= (activeR * 1.45) ** 2;
        sa.beaconMesh.visible = d2 <= 8000 * 8000;
        if (sa.parts.root.visible) {
          sa.parts.duelRing.rotation.z = elapsed * 0.45;
        }
      }
      for (let fIdx = 0; fIdx < floatingCityHandles.length; fIdx += 1) {
        const entry = floatingCityHandles[fIdx];
        const d2 = (entry.city.x - fp.posX) ** 2 + (entry.city.z - fp.posZ) ** 2;
        entry.handles.root.visible = d2 <= Math.max(activeRSq * 2.2, 4200 * 4200);
        if (entry.handles.root.visible) {
          entry.handles.citadelGroup.position.y =
            entry.handles.baseAltitude + Math.sin(elapsed * 0.9 + fIdx) * 1.15;
          entry.handles.haloRing.rotation.z = elapsed * 0.45;
          entry.handles.crystalCore.rotation.y = elapsed * 0.95;
          entry.handles.portalRing.rotation.z = -elapsed * 0.35;
        }
      }

      for (const ft of fountains) {
        const d2 = (ft.spec.x - fp.posX) ** 2 + (ft.spec.z - fp.posZ) ** 2;
        ft.parts.root.visible = d2 <= (activeR * 1.35) ** 2;
        ft.beaconMesh.visible = d2 <= 8000 * 8000;
        if (ft.parts.root.visible) {
          ft.parts.prismMesh.rotation.y = elapsed * 1.15;
          ft.parts.prismMesh.position.y = 3.2 + Math.sin(elapsed * 2.2) * 0.22;
          ft.parts.haloMesh.rotation.z = -elapsed * 0.85;
        }
      }

      priorityNodeIds.clear();
      if (selectedNodeIdRef.current) priorityNodeIds.add(selectedNodeIdRef.current);
      if (followId) priorityNodeIds.add(followId);
      if (liveBattle) {
        for (const aid of liveBattle.allyNodeIds) priorityNodeIds.add(aid);
        for (const rid of liveBattle.rivalNodeIds) priorityNodeIds.add(rid);
      }
      if (spectatorSessionRef.current) {
        if (spectatorSessionRef.current.allyId) priorityNodeIds.add(spectatorSessionRef.current.allyId);
        if (spectatorSessionRef.current.enemyId) priorityNodeIds.add(spectatorSessionRef.current.enemyId);
      }

      virtualizedCrowd.updateFrame(
        nodes as unknown as VirtualNodeView[],
        fp.posX,
        fp.posZ,
        activeRSq,
        qFrameState.maxDetailedRigs,
        qBonuses.armorTier,
        priorityNodeIds,
        frameCount
      );

      // 4. Periodic React UI + First-Person Gaze Scan + Offscreen-Cached Interactive Minimap Sync
      uiTimer += rawDt;
      gazeTimer += rawDt;
      heavyUiTimer += rawDt;
      atlasTimer += rawDt;
      if (gazeTimer >= 0.12) {
        gazeTimer = 0;
        updateFirstPersonGazeInspect();
      }
      if (uiTimer >= qFrameState.uiIntervalSec) {
        uiTimer = 0;

        const rCanvas = radarCanvasRef.current;
        if (rCanvas) {
          const rCtx = rCanvas.getContext('2d');
          if (rCtx) {
            const rw = rCanvas.width;
            const rh = rCanvas.height;
            const worldSize = getWorldSize();
            const worldHalf = getWorldHalf();
            const toRx = (wx: number) => ((wx + worldHalf) / worldSize) * rw;
            const toRz = (wz: number) => ((wz + worldHalf) / worldSize) * rh;

            if (
              minimapStaticDirty ||
              minimapStaticCanvas.width !== rw ||
              minimapStaticCanvas.height !== rh ||
              elapsed - minimapStaticAt > 5.0
            ) {
              minimapStaticCanvas.width = rw;
              minimapStaticCanvas.height = rh;
              const sCtx = minimapStaticCanvas.getContext('2d');
              if (sCtx) {
                // Realistic World Globe Cartography (Ocean Borders, Coastlines, Forests, Highlands & Meridians 🌐)
                const biomeGrid = 42;
                const cellW = rw / biomeGrid;
                const cellH = rh / biomeGrid;
                for (let gy = 0; gy < biomeGrid; gy += 1) {
                  const wz = ((gy + 0.5) / biomeGrid) * worldSize - worldHalf;
                  for (let gx = 0; gx < biomeGrid; gx += 1) {
                    const wx = ((gx + 0.5) / biomeGrid) * worldSize - worldHalf;
                    const sample = sampleGlobeBiome(wx, wz, worldHalf);
                    sCtx.fillStyle =
                      sample.biome === 'oceano'
                        ? '#09223b'
                        : sample.biome === 'costa'
                          ? '#2f5e53'
                          : sample.biome === 'bosque'
                            ? '#133d24'
                            : sample.biome === 'meseta'
                              ? '#32483b'
                              : sample.biome === 'montana'
                                ? '#4c5766'
                                : '#1d4f33';
                    sCtx.fillRect(
                      Math.floor(gx * cellW),
                      Math.floor(gy * cellH),
                      Math.ceil(cellW),
                      Math.ceil(cellH)
                    );
                  }
                }

                // Globe Outer Border Ring + Latitude / Longitude Meridian Lines
                sCtx.strokeStyle = 'rgba(251, 191, 36, 0.35)';
                sCtx.lineWidth = 1.5;
                sCtx.strokeRect(2, 2, rw - 4, rh - 4);

                sCtx.strokeStyle = 'rgba(56, 189, 248, 0.18)';
                sCtx.lineWidth = 1;
                sCtx.beginPath();
                sCtx.ellipse(rw / 2, rh / 2, rw * 0.45, rh * 0.45, 0, 0, Math.PI * 2);
                sCtx.ellipse(rw / 2, rh / 2, rw * 0.24, rh * 0.45, 0, 0, Math.PI * 2);
                sCtx.stroke();

                sCtx.strokeStyle = 'rgba(56, 189, 248, 0.24)';
                sCtx.beginPath();
                sCtx.moveTo(rw / 2, 0);
                sCtx.lineTo(rw / 2, rh);
                sCtx.moveTo(0, rh / 2);
                sCtx.lineTo(rw, rh / 2);
                sCtx.stroke();

                sCtx.fillStyle = 'rgba(226, 232, 240, 0.85)';
                sCtx.font = 'bold 9px monospace';
                sCtx.textAlign = 'center';
                sCtx.fillText('N', rw / 2, 10);
                sCtx.fillText('S', rw / 2, rh - 4);
                sCtx.fillText('O', 8, rh / 2 - 3);
                sCtx.fillText('E', rw - 8, rh / 2 - 3);

                // Kingdom Perimeters (1,000+ kingdoms cached onto static canvas)
                for (let ki = 0; ki < kingdomsList.length; ki += 1) {
                  const kd = kingdomsList[ki];
                  const kx = toRx(kd.centerX);
                  const kz = toRz(kd.centerZ);
                  if (kd.id === PLAYER_KINGDOM_ID) {
                    sCtx.strokeStyle = '#22d3ee';
                    sCtx.lineWidth = 2;
                    sCtx.strokeRect(kx - 4, kz - 4, 8, 8);
                  } else if (kd.id === PLAYER2_KINGDOM_ID) {
                    sCtx.strokeStyle = '#f59e0b';
                    sCtx.lineWidth = 2;
                    sCtx.beginPath();
                    sCtx.moveTo(kx, kz - 5);
                    sCtx.lineTo(kx + 5, kz);
                    sCtx.lineTo(kx, kz + 5);
                    sCtx.lineTo(kx - 5, kz);
                    sCtx.closePath();
                    sCtx.stroke();
                  } else {
                    sCtx.fillStyle = kd.accentCss;
                    sCtx.fillRect(kx - 1.5, kz - 1.5, 3, 3);
                  }
                }

                if (roadLinks.length > 0) {
                  for (const lk of roadLinks) {
                    sCtx.strokeStyle = lk.isFunctional
                      ? 'rgba(250, 204, 21, 0.85)'
                      : 'rgba(100, 116, 139, 0.55)';
                    sCtx.lineWidth = lk.isFunctional ? 1.8 : 1.1;
                    sCtx.beginPath();
                    sCtx.moveTo(toRx(lk.fromX), toRz(lk.fromZ));
                    sCtx.lineTo(toRx(lk.toX), toRz(lk.toZ));
                    sCtx.stroke();
                  }
                }

                if (directRoutes.length > 0) {
                  for (const dr of directRoutes) {
                    if (dr.convertedRoadId || dr.points.length < 2) continue;
                    sCtx.setLineDash([2, 3]);
                    sCtx.strokeStyle = dr.accentCss || '#fbbf24';
                    sCtx.lineWidth = 1.4;
                    sCtx.beginPath();
                    sCtx.moveTo(toRx(dr.points[0].x), toRz(dr.points[0].z));
                    for (let pi = 1; pi < dr.points.length; pi += 1) {
                      sCtx.lineTo(toRx(dr.points[pi].x), toRz(dr.points[pi].z));
                    }
                    sCtx.stroke();
                  }
                  sCtx.setLineDash([]);
                }

                if (drawnRoads.length > 0) {
                  for (const dr of drawnRoads) {
                    if (dr.points.length < 2) continue;
                    if (dr.isBlueprint) {
                      sCtx.setLineDash([3, 3]);
                      sCtx.strokeStyle = 'rgba(34, 211, 238, 0.78)';
                      sCtx.lineWidth = 1.6;
                    } else if (dr.isFunctional) {
                      sCtx.setLineDash([]);
                      sCtx.strokeStyle =
                        ROAD_FORTIFICATION_TIERS[
                          Math.min(5, dr.fortificationLevel)
                        ].accentCss;
                      sCtx.lineWidth = 2.0 + dr.fortificationLevel * 0.2;
                    } else {
                      sCtx.setLineDash([2, 2]);
                      sCtx.strokeStyle = 'rgba(100, 116, 139, 0.75)';
                      sCtx.lineWidth = 1.4;
                    }
                    sCtx.beginPath();
                    sCtx.moveTo(toRx(dr.points[0].x), toRz(dr.points[0].z));
                    for (let pi = 1; pi < dr.points.length; pi += 1) {
                      sCtx.lineTo(toRx(dr.points[pi].x), toRz(dr.points[pi].z));
                    }
                    sCtx.stroke();
                  }
                  sCtx.setLineDash([]);
                }

                if (drawnWalls.length > 0) {
                  for (const wl of drawnWalls) {
                    if (wl.points.length < 2) continue;
                    if (wl.isBlueprint) {
                      sCtx.setLineDash([2, 2]);
                      sCtx.strokeStyle = 'rgba(245, 158, 11, 0.8)';
                      sCtx.lineWidth = 1.8;
                    } else if (wl.isFunctional) {
                      sCtx.setLineDash([]);
                      sCtx.strokeStyle =
                        WALL_FORTIFICATION_TIERS[Math.min(5, wl.fortificationLevel)].accentCss;
                      sCtx.lineWidth = 2.4 + wl.fortificationLevel * 0.25;
                    } else {
                      sCtx.setLineDash([2, 2]);
                      sCtx.strokeStyle = 'rgba(244, 63, 94, 0.72)';
                      sCtx.lineWidth = 1.6;
                    }
                    sCtx.beginPath();
                    sCtx.moveTo(toRx(wl.points[0].x), toRz(wl.points[0].z));
                    for (let pi = 1; pi < wl.points.length; pi += 1) {
                      sCtx.lineTo(toRx(wl.points[pi].x), toRz(wl.points[pi].z));
                    }
                    sCtx.stroke();
                  }
                  sCtx.setLineDash([]);
                }

                for (const st of structures) {
                  sCtx.fillStyle =
                    st.kind === 'carretera'
                      ? '#facc15'
                      : getBankSpec(st.bankId).accentCss;
                  sCtx.fillRect(toRx(st.x) - 2, toRz(st.z) - 2, 4, 4);
                }

                for (const ib of institutionalBanks) {
                  const bSpec = getInstitutionalBankSpec(ib.kind);
                  const bx = toRx(ib.x);
                  const bz = toRz(ib.z);
                  const isEmbassy = bSpec.tier === 'embajada-banco';
                  const sz = bSpec.tier === 'banco' ? 4.2 : isEmbassy ? 3.2 : 2.6;
                  sCtx.fillStyle = bSpec.accentCss;
                  if (isEmbassy) {
                    sCtx.fillRect(bx - sz * 0.75, bz - sz * 0.65, sz * 1.5, sz * 1.3);
                  } else {
                    sCtx.fillRect(bx - sz * 0.6, bz - sz * 0.6, sz * 1.2, sz * 1.2);
                  }
                }

                sCtx.fillStyle = '#22d3ee';
                sCtx.beginPath();
                sCtx.arc(rw / 2, rh / 2, 3.6, 0, Math.PI * 2);
                sCtx.fill();

                for (let si = 0; si < stadiumArenas.length; si += 1) {
                  const sa = stadiumArenas[si];
                  const sx = toRx(sa.spec.x);
                  const sz = toRz(sa.spec.z);
                  const isCore = Math.hypot(sa.spec.x, sa.spec.z) < 900;
                  sCtx.strokeStyle = sa.spec.accentCss;
                  sCtx.lineWidth = isCore ? 1.6 : 1.1;
                  sCtx.beginPath();
                  sCtx.arc(sx, sz, isCore ? 4.0 : 2.4, 0, Math.PI * 2);
                  sCtx.stroke();
                }

                for (const ft of fountains) {
                  const fx = toRx(ft.spec.x);
                  const fz = toRz(ft.spec.z);
                  sCtx.strokeStyle = '#c084fc';
                  sCtx.lineWidth = 1.4;
                  sCtx.beginPath();
                  sCtx.arc(fx, fz, 3.5, 0, Math.PI * 2);
                  sCtx.stroke();
                }
              }
              minimapStaticDirty = false;
              minimapStaticAt = elapsed;
            }

            rCtx.drawImage(minimapStaticCanvas, 0, 0);

            if (qBonuses.revealAllDonesUnlocked || qBonuses.tacticalVisionUnlocked) {
              for (const d of dones50) {
                if (d.collected) continue;
                rCtx.fillStyle = d.accentCss;
                rCtx.fillRect(toRx(d.x) - 1, toRz(d.z) - 1, 2.5, 2.5);
              }
            }

            for (const rel of legendaries) {
              if (rel.claimed) continue;
              const rx = toRx(rel.x);
              const rz = toRz(rel.z);
              rCtx.fillStyle = '#fde047';
              rCtx.fillRect(rx - 2, rz - 2, 4, 4);
            }

            for (const bt of recentBattles) {
              rCtx.strokeStyle = '#fb7185';
              rCtx.lineWidth = 1.5;
              rCtx.beginPath();
              rCtx.arc(toRx(bt.x), toRz(bt.z), 5.5, 0, Math.PI * 2);
              rCtx.stroke();
            }

            const stride = Math.max(1, Math.ceil(nodes.length / 900));
            for (let ni = 0; ni < nodes.length; ni += stride) {
              const n = nodes[ni];
              if (n.isFallen || n.respawnTimer > 0) continue;
              const rx = toRx(n.x);
              const rz = toRz(n.z);
              rCtx.fillStyle = n.isPlayerOwned
                ? n.squadSize && n.squadSize > 1
                  ? '#fbbf24'
                  : '#34d399'
                : n.isCombat
                  ? '#f43f5e'
                  : n.kingdomRank === 'rey'
                    ? '#fef08a'
                    : n.accentCss;
              if (n.kingdomRank === 'rey' || n.isPlayerOwned) {
                const sz = n.squadSize && n.squadSize > 1 ? 4 : 3;
                rCtx.fillRect(rx - sz * 0.5, rz - sz * 0.5, sz, sz);
              } else {
                rCtx.fillRect(rx - 1, rz - 1, 1.8, 1.8);
              }
            }

            // Real-time player troop march vectors on Minimap
            let mmVecs = 0;
            for (let ni = 0; ni < nodes.length && mmVecs < 64; ni += 1) {
              const u = nodes[ni];
              if (!u.isPlayerOwned || u.isFallen || u.respawnTimer > 0) continue;
              if (Math.hypot(u.targetX - u.x, u.targetZ - u.z) < 12) continue;
              rCtx.strokeStyle =
                u.action === 'atacando' || u.combatTargetId
                  ? 'rgba(244, 63, 94, 0.85)'
                  : 'rgba(34, 211, 238, 0.8)';
              rCtx.lineWidth = 1.2;
              rCtx.beginPath();
              rCtx.moveTo(toRx(u.x), toRz(u.z));
              rCtx.lineTo(toRx(u.targetX), toRz(u.targetZ));
              rCtx.stroke();
              mmVecs += 1;
            }

            for (let vi = 0; vi < vehiclesList.length; vi += 1) {
              const v = vehiclesList[vi];
              const spec = getVehicleFactionSpec(v.factionId);
              const vx = toRx(v.x);
              const vz = toRz(v.z);
              rCtx.fillStyle = spec.accentCss;
              rCtx.fillRect(vx - 1.5, vz - 1.5, 3, 3);
              if (v.ownerKind === 'player') {
                rCtx.strokeStyle = '#22d3ee';
                rCtx.lineWidth = 1.1;
                rCtx.strokeRect(vx - 2.5, vz - 2.5, 5, 5);
              }
            }

            for (let mi = 0; mi < messengersList.length; mi += 1) {
              const ms = messengersList[mi];
              const mx = toRx(ms.x);
              const mz = toRz(ms.z);
              rCtx.fillStyle = '#fde047';
              rCtx.beginPath();
              rCtx.arc(mx, mz, 3.2, 0, Math.PI * 2);
              rCtx.fill();
              rCtx.strokeStyle = ms.accentCss;
              rCtx.lineWidth = 1.4;
              rCtx.stroke();
            }

            for (const fc of floatingCitiesRef.current) {
              const fx = toRx(fc.x);
              const fz = toRz(fc.z);
              rCtx.fillStyle = fc.isPlayerOwned ? '#22d3ee' : fc.accentCss;
              rCtx.beginPath();
              rCtx.moveTo(fx, fz - 4.5);
              rCtx.lineTo(fx + 4.5, fz);
              rCtx.lineTo(fx, fz + 4.5);
              rCtx.lineTo(fx - 4.5, fz);
              rCtx.closePath();
              rCtx.fill();
              rCtx.strokeStyle = fc.hasBancoPazDiploma ? '#fbbf24' : '#ffffff';
              rCtx.lineWidth = 1.2;
              rCtx.stroke();
            }

            const ping = minimapPingRef.current;
            if (ping && performance.now() < ping.expiresAt) {
              const px = toRx(ping.x);
              const pz = toRz(ping.z);
              rCtx.strokeStyle = '#22d3ee';
              rCtx.lineWidth = 2;
              rCtx.beginPath();
              rCtx.arc(px, pz, 7, 0, Math.PI * 2);
              rCtx.stroke();
            }

            const cx = toRx(fp.posX);
            const cz = toRz(fp.posZ);
            rCtx.strokeStyle = '#ffffff';
            rCtx.lineWidth = 1.8;
            rCtx.beginPath();
            rCtx.arc(cx, cz, 4.5, 0, Math.PI * 2);
            rCtx.stroke();
            rCtx.beginPath();
            rCtx.moveTo(cx, cz);
            rCtx.lineTo(
              cx - Math.sin(fp.yaw) * 14,
              cz - Math.cos(fp.yaw) * 14
            );
            rCtx.stroke();
          }
        }

        if (heavyUiTimer >= qFrameState.heavySyncIntervalSec) {
          heavyUiTimer = 0;
          const kingdomById = new Map(kingdomsList.map((k) => [k.id, k]));

          // Capped React UI snapshot list (player nodes + priority + top 120 score NPCs)
          const selectedUiNodes: GlobalCharacterNode[] = [];
          const includedIds = new Set<string>();
          for (const n of nodes) {
            if (
              n.isPlayerOwned ||
              n.id === selectedNodeIdRef.current ||
              n.id === followId ||
              priorityNodeIds.has(n.id)
            ) {
              selectedUiNodes.push(n);
              includedIds.add(n.id);
            }
          }
          const npcSample: GlobalCharacterNode[] = [];
          for (let i = 0; i < nodes.length; i += 1) {
            const n = nodes[i];
            if (!includedIds.has(n.id) && !n.isFallen && n.respawnTimer <= 0) {
              npcSample.push(n);
            }
          }
          if (npcSample.length > 120) {
            npcSample.sort((a, b) => b.totalScore - a.totalScore);
            npcSample.length = 120;
          }
          for (const npc of npcSample) selectedUiNodes.push(npc);

          const snapshots: CharacterUiSnapshot[] = selectedUiNodes.map((n) => {
            const vals = Object.values(n.diplomacyMap);
            const kd = n.kingdomId ? kingdomById.get(n.kingdomId) : undefined;
            if (
              !n.cachedLoadout ||
              n.cachedLoadoutWeaponLv !== n.weaponLevel ||
              n.cachedLoadoutArmorTier !== qBonuses.armorTier
            ) {
              n.cachedLoadout = selectPreferredBattleLoadout({
                profession: n.profession,
                personalityKey: n.personality.key,
                preferredResource: n.preferredResource,
                weaponLevel: n.weaponLevel,
                armorTier: qBonuses.armorTier,
                donesCollected: n.donesCollected,
              });
              n.cachedLoadoutWeaponLv = n.weaponLevel;
              n.cachedLoadoutArmorTier = qBonuses.armorTier;
            }
            return {
              id: n.id,
              name: n.name,
              gender: n.gender,
              profession: n.profession,
              bankId: n.bankId,
              cardNumber: n.cardNumber,
              isPlayerOwned: Boolean(n.isPlayerOwned),
              personalityKey: n.personality.key,
              personalityLabel: n.personalityLabel,
              preferredResource: n.preferredResource,
              reasoningStyle: n.reasoningStyle,
              learningLog: n.learningLog,
              kingdomId: n.kingdomId,
              kingdomName: kd?.name ?? null,
              kingdomRank: n.kingdomRank,
              delegatedLabel: n.delegatedOrder?.label ?? null,
              accentCss: kd?.accentCss ?? n.accentCss,
              action: n.action,
              thought: n.thought,
              innerThought: n.innerThought,
              x: Math.round(n.x),
              z: Math.round(n.z),
              hp: n.hp,
              maxHp: Math.round(n.maxHp * qBonuses.hpMul),
              weaponLevel: n.weaponLevel,
              battleLoadout: n.cachedLoadout,
              food: n.food,
              wood: n.wood,
              minerals: n.minerals,
              combatWins: n.combatWins,
              damageDealt: n.damageDealt,
              donesCollected: n.donesCollected,
              resourcesGathered: n.resourcesGathered,
              structuresBuilt: n.structuresBuilt,
              techUnlocked: n.techUnlocked,
              dialoguesHeld: n.dialoguesHeld,
              totalScore: n.totalScore,
              allyCount: vals.filter((v) => v === 'aliado').length,
              enemyCount: vals.filter((v) => v === 'enemigo').length,
              isAlive: n.respawnTimer <= 0,
              tastes: [...n.tastes],
              favoriteItemId: n.favoriteItemId,
              inventoryItems: n.inventoryItems.map((it) => ({ ...it })),
              tradesCompleted: n.tradesCompleted,
              tradeProfitAuQ: n.tradeProfitAuQ,
              auQBalance: Math.round(n.auQBalance),
              cargoTotal: n.cargoTotal,
              returningToCapital: n.returningToCapital,
              guardAssignment: n.guardAssignment,
            };
          });
          setCharacters(snapshots);

          const nodeById = new Map(nodes.map((n) => [n.id, n]));
          const kSnapshots: KingdomUiSnapshot[] = kingdomsList.map((k) => {
            let sumScore = 0;
            let sumWins = 0;
            let sumDmg = 0;
            let sumGathered = 0;
            let sumBuilt = 0;
            let warriorCount = 0;
            for (const mid of k.memberIds) {
              const mn = nodeById.get(mid);
              if (!mn) continue;
              sumScore += mn.totalScore;
              sumWins += mn.combatWins;
              sumDmg += mn.damageDealt;
              sumGathered += mn.resourcesGathered;
              sumBuilt += mn.structuresBuilt;
              if (mn.profession === 'guerrero') warriorCount += 1;
            }
            const rawAtk = Math.min(
              99,
              Math.max(
                12,
                Math.round(
                  20 +
                    warriorCount * 6 +
                    sumWins * 5 +
                    Math.min(35, sumDmg / 45)
                )
              )
            );
            const rawGather = Math.min(
              99,
              Math.max(
                14,
                Math.round(
                  24 +
                    k.claimedPoints.length * 10 +
                    Math.min(40, sumGathered / 6) +
                    sumBuilt * 3
                )
              )
            );
            const playStyle: KingdomPlayStyle =
              k.wallFortificationLevel >= 2 && sumBuilt >= 2
                ? 'Fortificador Defensivo'
                : rawAtk >= rawGather + 10
                  ? 'Militar Expansivo'
                  : rawGather >= rawAtk + 10
                    ? 'Mercantil Recolector'
                    : 'Equilibrado';
            const kingdomScore = Math.round(
              sumScore +
                k.memberIds.length * 45 +
                k.wallFortificationLevel * 180 +
                k.claimedPoints.length * 120
            );
            return {
              id: k.id,
              name: k.name,
              kingId: k.kingId,
              kingName: k.kingName,
              bankId: k.bankId,
              accentCss: k.accentCss,
              centerX: Math.round(k.centerX),
              centerZ: Math.round(k.centerZ),
              wallRadius: Math.round(k.wallRadius),
              wallSegments: k.wallSegments,
              wallExpansionTier: k.wallExpansionTier,
              wallFortificationLevel: k.wallFortificationLevel,
              memberIds: [...k.memberIds],
              preferredResources: [...k.preferredResources],
              claimedPoints: k.claimedPoints.map((sp) => ({
                id: sp.id,
                label: sp.label,
                x: Math.round(sp.x),
                z: Math.round(sp.z),
              })),
              isAiControlled: Boolean(
                k.isAiControlled ?? !isHumanPlayerKingdomId(k.id)
              ),
              hasCapital: Boolean(k.capitalParts),
              attackPct: rawAtk,
              gatheringPct: rawGather,
              playStyle,
              kingdomScore,
            };
          });
          setKingdoms(kSnapshots);
          setDrawnRoadsUi(drawnRoads.map(toDrawnRoadSnapshot));
          syncDirectRoutesUiNow();
          syncActiveMessengersUiNow();
          const playerVehs = vehiclesList.filter((v) => v.ownerKind === 'player');
          const npcVehs = vehiclesList
            .filter((v) => v.ownerKind !== 'player')
            .slice(0, 18);
          setVehiclesUi(
            [...playerVehs, ...npcVehs].map((v) => {
              const spec = getVehicleFactionSpec(v.factionId);
              return {
                id: v.id,
                factionId: v.factionId,
                factionName: spec.name,
                ownerKind: v.ownerKind,
                x: Math.round(v.x),
                z: Math.round(v.z),
                cargoTotal: v.cargoTotal,
                onFunctionalRoad: v.onFunctionalRoad,
                effectiveSpeed: Number(
                  (spec.baseSpeed + v.roadSpeedBonus).toFixed(1)
                ),
                deliveriesCount: v.deliveriesCount,
                statusLabel: v.statusLabel,
                accentCss: spec.accentCss,
              };
            })
          );

          // Full-map exact Caravan & Kingdom Wall live telemetry
          let totalPlayerVeh = 0;
          let totalOnRoadVeh = 0;
          let totalCargoVeh = 0;
          let totalDelivVeh = 0;
          let sumSpdVeh = 0;
          for (let vi = 0; vi < vehiclesList.length; vi += 1) {
            const v = vehiclesList[vi];
            const sp = getVehicleFactionSpec(v.factionId);
            if (v.ownerKind === 'player') totalPlayerVeh += 1;
            if (v.onFunctionalRoad) totalOnRoadVeh += 1;
            totalCargoVeh += v.cargoTotal;
            totalDelivVeh += v.deliveriesCount;
            sumSpdVeh += sp.baseSpeed + v.roadSpeedBonus;
          }
          setCaravanStats({
            activeCount: vehiclesList.length,
            playerCount: totalPlayerVeh,
            npcCount: Math.max(0, vehiclesList.length - totalPlayerVeh),
            onFunctionalRoadCount: totalOnRoadVeh,
            totalCargoInTransit: totalCargoVeh,
            totalDeliveries: totalDelivVeh,
            avgSpeed:
              vehiclesList.length > 0
                ? Number((sumSpdVeh / vehiclesList.length).toFixed(1))
                : 0,
          });

          let fortifiedKingdoms = 0;
          let expandedKingdoms = 0;
          let maxFortLv = 0;
          let sumDefPct = 0;
          let playerWallSnapshot: KingdomWallLiveStats['playerWall'] = null;
          const wallCandidates: KingdomWallSummaryItem[] = [];

          for (let ki = 0; ki < kingdomsList.length; ki += 1) {
            const k = kingdomsList[ki];
            const defPct =
              WALL_FORTIFICATION_TIERS[Math.min(5, k.wallFortificationLevel)]
                .defenseBonusPct;
            if (k.wallFortificationLevel > 0) fortifiedKingdoms += 1;
            if (k.wallExpansionTier > 0) expandedKingdoms += 1;
            if (k.wallFortificationLevel > maxFortLv) {
              maxFortLv = k.wallFortificationLevel;
            }
            sumDefPct += defPct;
            const summaryItem: KingdomWallSummaryItem = {
              id: k.id,
              name: k.name,
              fortLevel: k.wallFortificationLevel,
              expansionTier: k.wallExpansionTier,
              memberCount: k.memberIds.length,
              wallRadius: Math.round(k.wallRadius),
              wallSegments: k.wallSegments,
              defenseBonusPct: defPct,
              centerX: Math.round(k.centerX),
              centerZ: Math.round(k.centerZ),
              accentCss: k.accentCss,
            };
            if (k.id === PLAYER_KINGDOM_ID) {
              const nextTier =
                k.wallFortificationLevel < 5
                  ? WALL_FORTIFICATION_TIERS[k.wallFortificationLevel + 1]
                  : null;
              playerWallSnapshot = {
                ...summaryItem,
                progressToNext100: k.memberIds.length % 100,
                nextFortCostText: nextTier
                  ? formatResourceCostText(nextTier.cost)
                  : null,
              };
            }
            wallCandidates.push(summaryItem);
          }

          wallCandidates.sort(
            (a, b) =>
              b.fortLevel * 1000 +
              b.memberCount -
              (a.fortLevel * 1000 + a.memberCount)
          );

          setKingdomWallStats({
            totalKingdoms: kingdomsList.length,
            fortifiedCount: fortifiedKingdoms,
            expandedCount: expandedKingdoms,
            maxFortLevel: maxFortLv,
            avgDefensePct:
              kingdomsList.length > 0
                ? Math.round(sumDefPct / kingdomsList.length)
                : 0,
            playerWall: playerWallSnapshot,
            topKingdoms: wallCandidates.slice(0, 6),
          });
        }

        const yawDeg = Math.round(
          ((((-fp.yaw * 180) / Math.PI) % 360) + 360) % 360
        );
        const pitchDeg = Math.round((fp.pitch * 180) / Math.PI);
        let aliveCount = 0;
        let combatCount = 0;
        let dialogueCount = 0;
        for (let i = 0; i < nodes.length; i += 1) {
          const n = nodes[i];
          if (!n.isFallen && n.respawnTimer <= 0) {
            aliveCount += 1;
            if (n.action === 'atacando') combatCount += 1;
            else if (n.action === 'conversando') dialogueCount += 1;
          }
        }
        setTelemetry({
          x: Math.round(fp.posX),
          y: Math.round(fp.posY),
          z: Math.round(fp.posZ),
          groundElev: Math.round(getElev(fp.posX, fp.posZ)),
          yawDeg,
          pitchDeg,
          aliveCount,
          combatCount,
          dialogueCount,
          structuresCount: structures.length,
          kingdomsCount: kingdomsList.length,
          donesCollected: dones50.filter((d) => d.collected).length,
          minesDiscovered: mines.filter((m) => m.discovered).length,
          totalMines: mines.length,
          fps: measuredFps,
          frameMs: Number(qFrameState.avgFrameMs.toFixed(1)),
        });

        const selStruct = selectedStructureIdRef.current
          ? structures.find((s) => s.id === selectedStructureIdRef.current)
          : null;
        if (selStruct) {
          lastWorldActionAnchorRef.current = {
            x: selStruct.x,
            y: getElev(selStruct.x, selStruct.z) + 5,
            z: selStruct.z,
          };
        } else {
          const lookX = fp.posX - Math.sin(fp.yaw) * 18;
          const lookZ = fp.posZ - Math.cos(fp.yaw) * 18;
          lastWorldActionAnchorRef.current = {
            x: lookX,
            y: getElev(lookX, lookZ) + 4,
            z: lookZ,
          };
        }

        const atlasNeededInterval =
          activeMenuRef.current.open && activeMenuRef.current.menu === 'ia-voz' ? 1.4 : 5.0;
        if (atlasTimer >= atlasNeededInterval) {
          atlasTimer = 0;
        const worldHalf = getWorldHalf();
        const quadsPerAxis = getQuadsPerAxis();
        const totalQuads = getTotalQuads();
        const quadAcc = new Map<string, QuadOccupancyEntry>();
        const getQuadBucket = (wx: number, wz: number): QuadOccupancyEntry => {
          const col = Math.max(
            0,
            Math.min(
              quadsPerAxis - 1,
              Math.floor((wx + worldHalf) / MAP_QUAD_SIZE)
            )
          );
          const row = Math.max(
            0,
            Math.min(
              quadsPerAxis - 1,
              Math.floor((wz + worldHalf) / MAP_QUAD_SIZE)
            )
          );
          const quadKey = `${col},${row}`;
          let entry = quadAcc.get(quadKey);
          if (!entry) {
            const centerX = Math.round(
              -worldHalf + (col + 0.5) * MAP_QUAD_SIZE
            );
            const centerZ = Math.round(
              -worldHalf + (row + 0.5) * MAP_QUAD_SIZE
            );
            const qNs = centerZ < -4000 ? 'Norte' : centerZ > 4000 ? 'Sur' : 'Centro';
            const qEw = centerX < -4000 ? 'Oeste' : centerX > 4000 ? 'Este' : 'Central';
            entry = {
              quadKey,
              col,
              row,
              centerX,
              centerZ,
              distanceFromCam: Math.round(
                Math.hypot(centerX - fp.posX, centerZ - fp.posZ)
              ),
              quadrantLabel:
                qNs === 'Centro' && qEw === 'Central'
                  ? 'Corazón Real'
                  : `${qNs}-${qEw}`,
              stadiumCount: 0,
              bankCount: 0,
              playerStructureCount: 0,
              kingdomCount: 0,
              relicCount: 0,
              donCount: 0,
              resourceCount: 0,
              nodeCount: 0,
              highlights: [],
            };
            quadAcc.set(quadKey, entry);
          }
          return entry;
        };

        for (const sa of stadiumArenas) {
          const q = getQuadBucket(sa.spec.x, sa.spec.z);
          q.stadiumCount += 1;
          if (q.highlights.length < 3) q.highlights.push(sa.spec.name);
        }
        for (const ib of institutionalBanks) {
          const q = getQuadBucket(ib.x, ib.z);
          q.bankCount += 1;
          if (q.highlights.length < 3) {
            q.highlights.push(getInstitutionalBankSpec(ib.kind).label);
          }
        }
        for (const st of structures) {
          if (isPlayerMovableStructure(st)) {
            const q = getQuadBucket(st.x, st.z);
            q.playerStructureCount += 1;
            if (q.highlights.length < 3) {
              q.highlights.push(getStructureLabel(st.kind));
            }
          }
        }
        for (const kd of kingdomsList) {
          const q = getQuadBucket(kd.centerX, kd.centerZ);
          q.kingdomCount += 1;
          if (q.highlights.length < 3) q.highlights.push(kd.name);
        }
        for (const rel of legendaries) {
          if (rel.claimed) continue;
          const q = getQuadBucket(rel.x, rel.z);
          q.relicCount += 1;
        }
        for (const don of dones50) {
          if (don.collected) continue;
          const q = getQuadBucket(don.x, don.z);
          q.donCount += 1;
        }
        for (const m of mines) {
          if (m.remaining <= 0) continue;
          getQuadBucket(m.x, m.z).resourceCount += 1;
        }
        for (const d of deposits) {
          if (d.remaining <= 0) continue;
          getQuadBucket(d.x, d.z).resourceCount += 1;
        }
        for (const n of nodes) {
          if (n.isFallen || n.respawnTimer > 0) continue;
          getQuadBucket(n.x, n.z).nodeCount += 1;
        }

        const topQuads = Array.from(quadAcc.values())
          .sort((a, b) => {
            const scoreA =
              a.playerStructureCount * 40 +
              a.stadiumCount * 15 +
              a.bankCount * 10 +
              a.relicCount * 12 +
              a.kingdomCount * 12 +
              a.donCount * 4 +
              a.resourceCount;
            const scoreB =
              b.playerStructureCount * 40 +
              b.stadiumCount * 15 +
              b.bankCount * 10 +
              b.relicCount * 12 +
              b.kingdomCount * 12 +
              b.donCount * 4 +
              b.resourceCount;
            return scoreB - scoreA || a.distanceFromCam - b.distanceFromCam;
          })
          .slice(0, 64);

        const playerKingdomObj = kingdomsList.find(
          (k) => k.id === PLAYER_KINGDOM_ID
        );
        setQuadAtlas({
          totalQuads,
          quadSizeMeters: MAP_QUAD_SIZE,
          stadiumTotal: stadiumArenas.length,
          bankBranchTotal: institutionalBanks.length,
          activeQuadsCount: quadAcc.size,
          playerKingdomName: playerKingdomObj?.name ?? null,
          playerStructures: structures
            .filter(isPlayerMovableStructure)
            .map((s) => ({
              id: s.id,
              kind: getStructureLabel(s.kind),
              x: Math.round(s.x),
              z: Math.round(s.z),
            })),
          playerNodesCount: nodes.filter((n) => n.isPlayerOwned && !n.isFallen)
            .length,
          externalKingdoms: kingdomsList
            .filter((k) => !isHumanPlayerKingdomId(k.id))
            .sort(
              (a, b) =>
                (a.centerX - fp.posX) ** 2 +
                (a.centerZ - fp.posZ) ** 2 -
                ((b.centerX - fp.posX) ** 2 + (b.centerZ - fp.posZ) ** 2)
            )
            .map((k) => ({
              id: k.id,
              name: k.name,
              kingName: k.kingName,
              members: k.memberIds.length,
              x: Math.round(k.centerX),
              z: Math.round(k.centerZ),
              diplomacyStatus:
                kingdomDiplomacyRef.current[k.id]?.status ?? 'neutral',
            })),
          unclaimedDonesCount: dones50.filter((d) => !d.collected).length,
          unclaimedRelicsCount: legendaries.filter((l) => !l.claimed).length,
          cameraPos: {
            x: Math.round(fp.posX),
            y: Math.round(fp.posY),
            z: Math.round(fp.posZ),
          },
          cameraStyle: cameraStyleRef.current,
          skyPreset,
          topQuads,
        });
        }

        setNearbyDoorStadiumId(camResolved.doorStadiumId);

        if (spectatorSessionRef.current) {
          const spCur = spectatorSessionRef.current;
          const aNode = nodes.find((n) => n.id === spCur.allyId);
          const eNode = nodes.find((n) => n.id === spCur.enemyId);
          if (aNode || eNode) {
            setSpectatorSession((prev) =>
              prev
                ? {
                    ...prev,
                    allyHp: aNode ? Math.max(0, Math.round(aNode.hp)) : prev.allyHp,
                    enemyHp: eNode ? Math.max(0, Math.round(eNode.hp)) : prev.enemyHp,
                    allyBalance: aNode
                      ? Math.round(aNode.auQBalance)
                      : prev.allyBalance,
                    enemyBalance: eNode
                      ? Math.round(eNode.auQBalance)
                      : prev.enemyBalance,
                  }
                : null
            );
          }
        }
      }

      if (composer && qFrameState.bloomEnabled) {
        composer.render();
      } else {
        renderer.render(scene, camera);
      }

      // Project active 1-second world-anchored action bars right next to their 3D objects
      const activeToasts = worldFloatingToastsRef.current;
      if (activeToasts.length > 0 && host) {
        const cw = host.clientWidth || window.innerWidth;
        const ch = host.clientHeight || window.innerHeight;
        const projVec = new THREE.Vector3();
        let lastPlacedY = -999;
        const maxToastWidth = Math.min(220, Math.max(150, cw - 24));
        for (let ti = 0; ti < activeToasts.length; ti += 1) {
          const t = activeToasts[ti];
          const el = worldFloatingDomRefs.current[t.id];
          if (!el) continue;
          projVec.set(t.worldX, t.worldY, t.worldZ).project(camera);
          let sx: number;
          let sy: number;
          if (projVec.z <= 1) {
            sx = (projVec.x * 0.5 + 0.5) * cw + 14;
            sy = (-projVec.y * 0.5 + 0.5) * ch - 22;
          } else {
            sx = cw * 0.5 - maxToastWidth * 0.5;
            sy = ch * 0.42;
          }
          sx = Math.max(8, Math.min(Math.max(8, cw - maxToastWidth - 8), sx));
          sy = Math.max(54, Math.min(Math.max(60, ch - 76), sy));
          if (Math.abs(sy - lastPlacedY) < 42) {
            sy = Math.max(54, Math.min(Math.max(60, ch - 76), lastPlacedY + 44));
          }
          lastPlacedY = sy;
          el.style.transform = `translate3d(${Math.round(sx)}px, ${Math.round(sy)}px, 0)`;
        }
      }

      if (isSoftwareGl) {
        afterDrawYield(() => {
          if (!disposed) animId = requestAnimationFrame(frameLoop);
        });
      } else {
        animId = requestAnimationFrame(frameLoop);
      }
    };

    animId = requestAnimationFrame(frameLoop);

    const onResize = () => {
      if (!host) return;
      const w = Math.max(host.clientWidth, 1);
      const h = Math.max(host.clientHeight, 1);
      renderer.setSize(w, h);
      composer?.setSize(w, h);
      bloomPass?.resolution.set(
        Math.max(160, Math.floor(w * 0.5)),
        Math.max(130, Math.floor(h * 0.5))
      );
      camera.aspect = w / h;
      camera.fov = getAspectAdjustedFov(fp.targetFov, camera.aspect);
      camera.updateProjectionMatrix();
    };
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(host);
    window.addEventListener('resize', onResize);
    window.visualViewport?.addEventListener('resize', onResize);

    return () => {
      disposed = true;
      cancelAnimationFrame(animId);
      if (softwareTimerId) window.clearTimeout(softwareTimerId);
      resizeObserver.disconnect();
      window.removeEventListener('resize', onResize);
      window.visualViewport?.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      renderer.domElement.removeEventListener('contextmenu', onContextMenu);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('dblclick', onDoubleClick);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      renderer.domElement.removeEventListener('wheel', onWheel);
      renderer.domElement.removeEventListener(
        'webglcontextlost',
        onWebglContextLost
      );
      renderer.domElement.removeEventListener(
        'webglcontextrestored',
        onWebglContextRestored
      );
      document.removeEventListener('pointerlockchange', onPointerLockChange);
      if (document.pointerLockElement === renderer.domElement) {
        document.exitPointerLock();
      }
      unitRingGeo.dispose();
      unitRingMat.dispose();
      rtsPingGeo.dispose();
      rtsPingMat.dispose();
      instancedResources.dispose();
      instancedKingdoms.dispose();
      instancedVehicles.dispose();
      constructionParticles.dispose();
      troopLineGeo.dispose();
      troopLineMat.dispose();
      globeTerrain.dispose();
      horizonScenery.dispose();
      virtualizedCrowd.dispose();
      syncFloatingCities3DRef.current = null;
      disposeObjectTree(scene);
      composer?.dispose();
      bloomPass?.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
      apiRef.current = null;
    };
  }, [initialNodeCount]);

  // Handlers for 100 Tech Synthesis, Market, Armory, Active Skills, Special Don Abilities & Banks
  const handleUnlockTechLevel = (tech: Tech100Spec) => {
    const cur = techLevels[tech.lineId] ?? 0;
    if (tech.level !== cur + 1) return;

    const c = tech.cost;
    applyResourceDelta({
      auQ: -c.auQ,
      cry: -c.cry,
      dia: -c.dia,
      ori: -c.ori,
      eo: -c.eo,
      ng: -c.ng,
      conoc: -c.conoc,
    });
    setTechLevels((prev) => ({
      ...prev,
      [tech.lineId]: tech.level,
    }));
    const spentParts: string[] = [];
    if (c.auQ > 0) spentParts.push(`-${c.auQ} Au-Q`);
    if (c.cry > 0) spentParts.push(`-${c.cry} Cry`);
    if (c.conoc > 0) spentParts.push(`-${c.conoc} Conoc`);
    pushResourceDeltaNotification(
      'negativo',
      `Tecnología ${tech.roman}: ${tech.name}`,
      spentParts.slice(0, 3).join(' · ') || '-Recursos de Síntesis'
    );
    onAppendLog(
      `🔬 Síntesis completada: ${tech.roman}. ${tech.name} (${tech.effect}).`,
      'ok'
    );
  };

  const handleBuyRoadConstructionMaterial = (
    item: ConstructionMarketItemSpec,
    multiplier: number
  ) => {
    if (!roadNetworkStats.marketConnected) return;
    const discountPct = computeRoadLogisticsDiscountPct(
      roadNetworkStats.functionalRoadsCount,
      roadNetworkStats.connectedKingdoms
    );
    const totalCostAuQ = computeRoadMaterialCost(item, multiplier, discountPct);
    if (trafficCurrencyBalance < totalCostAuQ) return;

    const delta: Partial<ScientificResources> = {};
    const gainParts: string[] = [];
    (Object.keys(item.yields) as ScientificResourceKey[]).forEach((k) => {
      const amt = item.yields[k];
      if (typeof amt === 'number' && amt > 0) {
        const totalAmt = amt * multiplier;
        delta[k] = totalAmt;
        const spec = RESOURCE_SPECS.find((r) => r.key === k);
        gainParts.push(`${totalAmt} ${spec?.shortLabel ?? k.toUpperCase()}`);
      }
    });
    if (sciResourcesRef.current.auQ > 0) {
      delta.auQ = -Math.min(sciResourcesRef.current.auQ, totalCostAuQ);
    }

    setTrafficCurrencyBalance((b) => Math.max(0, b - totalCostAuQ));
    setTrafficCurrencySpent((s) => s + totalCostAuQ);
    applyResourceDelta(delta);

    const gainText = gainParts.join(' · ');
    const entry: RoadMarketPurchaseEntry = {
      id: `rmp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      ts: new Date().toTimeString().slice(0, 8),
      itemName: multiplier > 1 ? `${item.name} ×${multiplier}` : item.name,
      gainText,
      costAuQ: totalCostAuQ,
    };
    setRoadMarketPurchases((prev) => [entry, ...prev].slice(0, 24));
    pushResourceDeltaNotification(
      'mixto',
      `Mercado Vial: ${entry.itemName}`,
      `-${totalCostAuQ} Au-Q Tráfico  /  +${gainText}`,
      discountPct > 0
        ? `Descuento logístico -${discountPct}% aplicado`
        : 'Suministro directo por red vial'
    );
    onAppendLog(
      `🧱 Compra en Mercado Vial: ${entry.itemName} (+${gainText}) por ${totalCostAuQ} Au-Q generados por tráfico.`,
      'ok'
    );
  };

  const handleMarketTrade = (
    fromKey: ScientificResourceKey,
    toKey: ScientificResourceKey,
    amountFrom: number
  ) => {
    if (fromKey === toKey) return;
    const nextMarket = { ...dynamicMarketRef.current };
    const fromEntry = { ...nextMarket[fromKey] };
    const toEntry = { ...nextMarket[toKey] };
    const priceFrom = fromEntry.currentPrice;
    const priceTo = toEntry.currentPrice;
    const gain = Math.floor(
      ((amountFrom * priceFrom) / Math.max(0.2, priceTo)) *
        (1 - bonuses.marketFeeRate)
    );
    if (gain <= 0) return;

    if (fromKey !== 'auQ') {
      fromEntry.supply += amountFrom * 0.65;
      fromEntry.prevPrice = fromEntry.currentPrice;
      fromEntry.currentPrice = recomputeMarketPrice(fromEntry, marketDayTick);
      nextMarket[fromKey] = fromEntry;
    }
    if (toKey !== 'auQ') {
      toEntry.demand += gain * 0.8;
      toEntry.prevPrice = toEntry.currentPrice;
      toEntry.currentPrice = recomputeMarketPrice(toEntry, marketDayTick);
      nextMarket[toKey] = toEntry;
    }
    dynamicMarketRef.current = nextMarket;
    setDynamicMarket(nextMarket);

    applyResourceDelta({
      [fromKey]: -amountFrom,
      [toKey]: gain,
      fama: 4,
    } as Partial<ScientificResources>);
    pushMarketTransaction({
      kind: 'contrato-usuario',
      actorName: 'Bóveda Soberana',
      kingdomName: 'Mi Reino',
      itemOrResourceLabel: `${fromKey.toUpperCase()} → ${toKey.toUpperCase()}`,
      qty: amountFrom,
      unitPriceAuQ: priceTo,
      totalAuQ: Math.round(gain * priceTo),
      impactLabel: `Oferta ${fromKey.toUpperCase()} ↑ · Demanda ${toKey.toUpperCase()} ↑`,
    });
    pushResourceDeltaNotification(
      'mixto',
      'Intercambio en Mercado Dinámico',
      `-${amountFrom} ${fromKey.toUpperCase()}  /  +${gain} ${toKey.toUpperCase()}`,
      `Precios ajustados por Oferta/Demanda`
    );
    onAppendLog(
      `⚖ Contrato de Mercado Dinámico: -${amountFrom} ${fromKey.toUpperCase()} ↔ +${gain} ${toKey.toUpperCase()} (+4 Fama).`,
      'ok'
    );
  };

  const handleListUserMarketOffer = (
    key: ScientificResourceKey,
    qty: number
  ) => {
    if (key === 'auQ' || sciResources[key] < qty) return;
    const nextMarket = { ...dynamicMarketRef.current };
    const entry = { ...nextMarket[key] };
    entry.userOfferedStock += qty;
    entry.supply += qty * 0.35;
    entry.prevPrice = entry.currentPrice;
    entry.currentPrice = recomputeMarketPrice(entry, marketDayTick);
    nextMarket[key] = entry;
    dynamicMarketRef.current = nextMarket;
    setDynamicMarket(nextMarket);
    applyResourceDelta({ [key]: -qty } as Partial<ScientificResources>);
    pushResourceDeltaNotification(
      'mixto',
      'Lote Publicado en Mercado',
      `-${qty} ${key.toUpperCase()} reserva → +${qty} en venta`,
      'Disponible para compra automática de reinos vecinos'
    );
    onAppendLog(
      `📦 Publicaste +${qty} ${key.toUpperCase()} para venta automática a reinos vecinos.`,
      'ok'
    );
  };

  const handleCraftWeapon = (tier: number) => {
    const spec = SCIENTIFIC_WEAPONS.find((w) => w.tier === tier);
    if (!spec || bonuses.weaponTier < tier) return;
    applyResourceDelta({
      ori: -spec.craftCostOri,
      eo: -spec.craftCostEo,
      armasForjadas: 1,
    });
    setCraftedWeaponTier(tier);
    pushResourceDeltaNotification(
      'negativo',
      `Arma Forjada: ${spec.name}`,
      `-${spec.craftCostOri} Ori · -${spec.craftCostEo} Eo`
    );
    onAppendLog(
      `🔫 Arma científica forjada y equipada: ${spec.name} (+${spec.bonusDamage} Daño).`,
      'ok'
    );
  };

  const handleTriggerActiveSkill = (
    skill:
      | 'carga-subita'
      | 'colisionador'
      | 'forja-instantanea'
      | 'vision-tactica'
      | 'reparar-ng'
  ) => {
    if (skill === 'carga-subita') {
      setCargaSubitaUntil(performance.now() + 6000);
      emitWorldFloatingToast('positivo', 'Carga Súbita Activa', '+40% Velocidad · 6s');
      onAppendLog('⚡ Habilidad Carga Súbita activa (+40% velocidad 6s).', 'ok');
    } else if (skill === 'colisionador') {
      apiRef.current?.triggerHadronStrike();
    } else if (skill === 'forja-instantanea') {
      const nextTier = Math.min(10, Math.max(1, bonuses.weaponTier));
      setCraftedWeaponTier(nextTier);
      emitWorldFloatingToast('positivo', 'Forja Instantánea', `Arma Nv.${nextTier} Equipada`);
      onAppendLog(
        `🔥 Forja Instantánea ejecutada: arma Nivel ${nextTier} desplegada.`,
        'ok'
      );
    } else if (skill === 'reparar-ng') {
      apiRef.current?.repairWithNanogels();
    } else if (skill === 'vision-tactica') {
      setMinimapMinimized(false);
      onAppendLog(
        '👁 Modo Visión Táctica: Estadios, Reinos, Reliquias y Dones resaltados en minimapa.',
        'ok'
      );
    }
  };

  const handleUnlockSpecialSkill = (skill: SpecialDonAbilitySpec) => {
    const availableDones = collectedDonIds.length - spentDonCount;
    if (
      unlockedSpecialSkillIds.includes(skill.id) ||
      availableDones < skill.donCost
    ) {
      return;
    }
    setSpentDonCount((prev) => prev + skill.donCost);
    setUnlockedSpecialSkillIds((prev) => [...prev, skill.id]);
    pushResourceDeltaNotification(
      'negativo',
      `Habilidad Especial: ${skill.name}`,
      `-${skill.donCost} Don(es) del Vacío`
    );
    onAppendLog(
      `✨ Habilidad Especial desbloqueada con ${skill.donCost} Don(es): ${skill.name} (${skill.effectSummary}).`,
      'ok'
    );
  };

  const handleBuyBankNode = (bankNode: BankPurchasableNodeSpec) => {
    apiRef.current?.buyBankNode(bankNode);
  };

  const handleAttackBankEconomy = () => {
    setBankHostileToPlayer(true);
    apiRef.current?.triggerBankRetaliation();
  };

  const handleConsultBank = (kind: InstitutionalBankKind) => {
    const spec = getInstitutionalBankSpec(kind);
    if (spec.tier === 'embajada-banco') {
      markEmbassyVisited(kind);
      const embCount = bankLandmarks.filter(
        (b) => getInstitutionalBankSpec(b.kind).tier === 'embajada-banco'
      ).length;
      const traders = characters.filter(
        (c) => c.isAlive && c.profession === 'comerciante'
      ).length;
      const bankLiquidity =
        Math.max(1_000_000, Math.round(sciResources.auQ)) * 3;
      setMarketDayTick((t) => t + 1);
      pushResourceDeltaNotification(
        'positivo',
        `Embajada Consultada: ${spec.label}`,
        '+Red Económica Actualizada',
        'Progreso para Magnate Bancario'
      );
      onAppendLog(
        `🏛 ${spec.label} · Red Económica Global (${embCount} Embajadas · Liquidez ${bankLiquidity.toLocaleString()} Au-Q · ${traders} comerciantes · Peajes +${tollGoldEarned} Au-Q). Mercado actualizado al ciclo #${marketDayTick + 2}.`,
        'ok'
      );
      return;
    }
    onAppendLog(
      `🏛 Consulta en ${spec.label} (No construible · Arcas 3×): "${spec.effectSummary}". Pacto de no agresión activo salvo atentado.`,
      'info'
    );
  };

  const handleVoteAeterBank = (bankKey: AeterBankKey) => {
    const bank = AETER_BANKS.find((b) => b.key === bankKey) ?? AETER_BANKS[0];
    setAeterInfluence((prev) => ({
      ...prev,
      [bankKey]: {
        value: (prev[bankKey]?.value ?? 0) + 20,
        votes: (prev[bankKey]?.votes ?? 0) + 1,
      },
    }));
    grantConquerorExp(18);
    pushCouncilSpeech('voto', bankKey);
    pushResourceDeltaNotification(
      'positivo',
      `Voto en ${bank.fullName}`,
      '+20 Influencia · +18 XP'
    );
    onAppendLog(
      `🗳 Voto registrado en ${bank.fullName} (+20 influencia · ${bank.bonusLabel}).`,
      'ok'
    );
  };

  const handleSacredRitual = () => {
    const pick = AETER_BANKS[Math.floor(Math.random() * AETER_BANKS.length)];
    setRitualsCount((r) => r + 1);
    setAeterInfluence((prev) => ({
      ...prev,
      [pick.key]: {
        value: (prev[pick.key]?.value ?? 0) + 28,
        votes: (prev[pick.key]?.votes ?? 0) + 1,
      },
    }));
    grantConquerorExp(32);
    pushCouncilSpeech('ritual', pick.key);
    pushResourceDeltaNotification(
      'positivo',
      `Ritual Sagrado · ${pick.fullName}`,
      '+28 Influencia · +32 XP'
    );
    onAppendLog(
      `✨ Ritual Sagrado del Aéter completado: ${pick.fullName} recibe +28 de influencia (${pick.poder}).`,
      'ok'
    );
  };

  const handleTriggerAeterEvent = () => {
    const ev =
      AETER_WORLD_EVENTS[Math.floor(Math.random() * AETER_WORLD_EVENTS.length)];
    if (ev.preferredBank) {
      const bk = ev.preferredBank;
      setAeterInfluence((prev) => ({
        ...prev,
        [bk]: {
          value: (prev[bk]?.value ?? 0) + 20,
          votes: prev[bk]?.votes ?? 0,
        },
      }));
    }
    applyResourceDelta({
      conoc: ev.rewardConoc,
      cry: ev.rewardCry,
      fama: ev.rewardFama,
    });
    grantConquerorExp(35);
    pushGuideNews('aeter', `⚡ ${ev.title}`, ev.body, ev.accentCss);
    pushResourceDeltaNotification(
      'positivo',
      ev.title,
      `+${ev.rewardConoc} Conoc · +${ev.rewardCry} Cry · +${ev.rewardFama} Fama`
    );
    pushCouncilSpeech('evento', ev.preferredBank);
    onAppendLog(`⚡ Evento Mundial del Aéter: ${ev.title} — ${ev.body}`, 'ok');
  };

  const handleSelectAlignment = (id: ConquerorAlignmentId) => {
    setConquerorAlignment(id);
    const spec = getAlignmentDoctrine(id);
    grantConquerorExp(15);
    pushResourceDeltaNotification(
      'positivo',
      `Doctrina: ${spec.name}`,
      `+15 XP · ${spec.bonusesLabel}`
    );
    pushGuideNews(
      'reino',
      `✦ Pacto de los Ecos · ${spec.name}`,
      `${spec.bonusesLabel} — Liderazgo: ${spec.leaderLabel}.`,
      spec.colorCss
    );
    onAppendLog(
      `⚖ Doctrina del Reino actualizada bajo El Pacto de los Ecos: ${spec.name} (${spec.bonusesLabel}).`,
      'ok'
    );
  };

  const handleConsultOracle = (bankKey: CouncilBankKey) => {
    const oracle =
      COUNCIL_ORACLES.find((o) => o.key === bankKey) ?? COUNCIL_ORACLES[0];
    const pool = [
      oracle.donAdviceBody,
      ...oracle.lines.idle,
      ...oracle.lines.estadio,
    ];
    const msg = pool[Math.floor(Math.random() * pool.length)];
    pushCouncilSpeech('idle', bankKey, `${oracle.donAdviceTitle} — ${msg}`);
    onAppendLog(
      `🧠 Consejo de ${oracle.aiName} (${oracle.bankLabel}): ${oracle.donAdviceBody}`,
      'info'
    );
  };

  const handleDeliverDonToOracle = (bankKey: CouncilBankKey) => {
    const availableDones = collectedDonIds.length - spentDonCount;
    if (availableDones < 1) {
      onAppendLog(
        '⚠ No tienes Dones del Vacío disponibles para entregar al Consejo.',
        'warn'
      );
      return;
    }
    const oracle =
      COUNCIL_ORACLES.find((o) => o.key === bankKey) ?? COUNCIL_ORACLES[0];
    setSpentDonCount((prev) => prev + 1);
    setCouncilRanks((prev) => ({
      ...prev,
      [bankKey]: prev[bankKey] + 1,
    }));
    pushResourceDeltaNotification(
      'negativo',
      `Don entregado a ${oracle.aiName}`,
      '-1 Don del Vacío'
    );
    pushCouncilSpeech('don_entregado', bankKey);
    onAppendLog(
      `✨ Don entregado a ${oracle.aiName} (${oracle.bankLabel}): ${oracle.stadiumBuffSummary}.`,
      'ok'
    );
  };

  // Ciudades Flotantes (100,000 Dones + 200,000 de cada recurso · Máx 1 flotante y 1 en tierra por dueño)
  const buyAndPlacePlayerFloatingCity = (tx: number, tz: number): boolean => {
    if (!canOwnerAcquireFloatingCity('player', floatingCitiesRef.current)) {
      onAppendLog(
        '⚠ Límite estricto: cada propietario solo puede poseer 1 Ciudad Flotante y 1 Reino en tierra.',
        'warn'
      );
      return false;
    }
    const missing = getFloatingCityMissingResources(
      sciResourcesRef.current,
      donesBalanceRef.current
    );
    if (missing.length > 0) {
      const summary = missing
        .slice(0, 4)
        .map((m) => `${m.label}: ${m.have.toLocaleString('es-ES')}/${m.need.toLocaleString('es-ES')}`)
        .join(' · ');
      onAppendLog(
        `⚠ Fondos insuficientes para Ciudad Flotante (100,000 Dones + 200,000 de cada recurso). Faltan: ${summary}.`,
        'warn'
      );
      return false;
    }
    const worldHalf = getWorldHalf();
    const clampedX = Math.max(-worldHalf + 90, Math.min(worldHalf - 90, tx));
    const clampedZ = Math.max(-worldHalf + 90, Math.min(worldHalf - 90, tz));
    setDonesBalance((d) => Math.max(0, d - FLOATING_CITY_DONES_COST));
    applyResourceDelta(buildFloatingCityPurchaseDelta());
    const playerKingdom = kingdoms.find((k) => k.id === PLAYER_KINGDOM_ID);
    const cityName = playerKingdom
      ? `Acrópolis Celeste de ${playerKingdom.name}`
      : 'Ciudadela Flotante Soberana';
    const newCity: FloatingCityRecord = {
      id: `fc-player-${Date.now()}`,
      name: cityName,
      ownerId: 'player',
      ownerName: playerKingdom?.kingName ?? 'Soberano',
      isPlayerOwned: true,
      x: Math.round(clampedX),
      z: Math.round(clampedZ),
      altitude: 42,
      accentHex: 0x22d3ee,
      accentCss: '#22d3ee',
      hasBancoPazDiploma: hasTourismDiplomaRef.current,
      tourismOpen: false,
      ticketPriceAuQ: 100,
      ticketsSold: 0,
      tourismRevenueAuQ: 0,
      tourismRevenueDones: 0,
      lastVisitorNote: null,
      miniatureRoom: createPresetMiniatureRoom('ciudadela-mini', 'obsidian-aeter'),
      createdAt: Date.now(),
    };
    setFloatingCities((prev) => [...prev, newCity]);
    pushResourceDeltaNotification(
      'mixto',
      '☁ Ciudad Flotante Construida',
      '-100,000 Dones · -200,000 c/recurso',
      `Ubicada en (${newCity.x}, ${newCity.z}) · Clic para entrar a su Dimensión Miniatura`,
      { x: newCity.x, y: 44, z: newCity.z }
    );
    pushGuideNews(
      'reino',
      '☁ Nueva Ciudad Flotante Soberana',
      `Erigida en (${newCity.x}, ${newCity.z}). Haz clic en la ciudadela o su portal para decorar la Dimensión Miniatura.`,
      '#22d3ee'
    );
    onAppendLog(
      `☁ ¡Ciudad Flotante comprada y ubicada en (${newCity.x}, ${newCity.z})! Coste descontado: 100,000 Dones y 200,000 de cada recurso. Haz clic en ella para acceder a su Dimensión Miniatura.`,
      'ok'
    );
    return true;
  };
  const buyAndPlacePlayerFloatingCityRef = useRef(buyAndPlacePlayerFloatingCity);
  buyAndPlacePlayerFloatingCityRef.current = buyAndPlacePlayerFloatingCity;

  const handleBuyBancoPazDiploma = () => {
    if (hasTourismDiplomaRef.current) return;
    if (bankHostileRef.current) {
      onAppendLog(
        '⚠ Banco Paz bloqueó la emisión de diplomas por estado hostil.',
        'warn'
      );
      return;
    }
    if (donesBalanceRef.current < BANCO_PAZ_DIPLOMA_DONES_COST) {
      onAppendLog(
        `⚠ Necesitas ${BANCO_PAZ_DIPLOMA_DONES_COST} Dones para comprar el Diploma Turístico en Banco Paz.`,
        'warn'
      );
      return;
    }
    setDonesBalance((d) => Math.max(0, d - BANCO_PAZ_DIPLOMA_DONES_COST));
    setHasTourismDiploma(true);
    setFloatingCities((prev) =>
      prev.map((c) =>
        c.isPlayerOwned
          ? { ...c, hasBancoPazDiploma: true, tourismOpen: true }
          : c
      )
    );
    pushResourceDeltaNotification(
      'mixto',
      '🎓 Diploma Banco Paz Adquirido',
      '-100 Dones → Turismo Flotante Certificado',
      'Ya puedes cobrar boletos de entrada en tu Ciudad Flotante'
    );
    onAppendLog(
      '🎓 Diploma de Turismo Flotante adquirido en Banco Paz (-100 Dones). Tu Ciudad Flotante ya puede cobrar boletos de entrada a turistas.',
      'ok'
    );
  };

  const handleSimulateNpcFloatingCityPurchase = () => {
    const eligibleNpcKingdom = kingdoms.find(
      (k) =>
        !isHumanPlayerKingdomId(k.id) &&
        canOwnerAcquireFloatingCity(k.id, floatingCitiesRef.current)
    );
    if (!eligibleNpcKingdom) {
      onAppendLog(
        '⚠ Todos los Reinos NPCs existentes ya tienen 1 Ciudad Flotante o no hay reinos NPC creados aún (límite: 1 flotante y 1 en tierra por dueño).',
        'warn'
      );
      return;
    }
    const worldHalf = getWorldHalf();
    const ang = Math.random() * Math.PI * 2;
    const fx = Math.max(
      -worldHalf + 120,
      Math.min(worldHalf - 120, eligibleNpcKingdom.centerX + Math.cos(ang) * 75)
    );
    const fz = Math.max(
      -worldHalf + 120,
      Math.min(worldHalf - 120, eligibleNpcKingdom.centerZ + Math.sin(ang) * 75)
    );
    const colorHex = Number.parseInt(
      eligibleNpcKingdom.accentCss.replace('#', ''),
      16
    );
    const npcCity: FloatingCityRecord = {
      id: `fc-npc-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      name: `Santuario Celeste · ${eligibleNpcKingdom.name}`,
      ownerId: eligibleNpcKingdom.id,
      ownerName: `${eligibleNpcKingdom.kingName} (${eligibleNpcKingdom.name})`,
      isPlayerOwned: false,
      x: Math.round(fx),
      z: Math.round(fz),
      altitude: 44,
      accentHex: Number.isFinite(colorHex) ? colorHex : 0xfbbf24,
      accentCss: eligibleNpcKingdom.accentCss,
      hasBancoPazDiploma: true,
      tourismOpen: true,
      ticketPriceAuQ: 150,
      ticketsSold: 12,
      tourismRevenueAuQ: 1800,
      tourismRevenueDones: 120,
      lastVisitorNote: 'Atracción abierta con boleto Banco Paz',
      miniatureRoom: createPresetMiniatureRoom(
        Math.random() < 0.5 ? 'jardin-recursos' : 'ciudadela-mini',
        Math.random() < 0.5 ? 'marmol-solar' : 'bosque-cristal'
      ),
      createdAt: Date.now(),
    };
    setFloatingCities((prev) => [...prev, npcCity]);
    pushGuideNews(
      'aeter',
      `☁ ${eligibleNpcKingdom.name} compró Ciudad Flotante`,
      `Ubicada en (${npcCity.x}, ${npcCity.z}). Cobra ${npcCity.ticketPriceAuQ} Au-Q por boleto turístico.`,
      npcCity.accentCss
    );
    onAppendLog(
      `☁ ${eligibleNpcKingdom.name} adquirió su única Ciudad Flotante (100k Dones + 200k c/recurso) en (${npcCity.x}, ${npcCity.z}) y abrió boletería turística (${npcCity.ticketPriceAuQ} Au-Q).`,
      'info'
    );
  };

  const handleInteractFloatingCity = (cityId: string) => {
    const target = floatingCitiesRef.current.find((c) => c.id === cityId);
    if (!target) return;
    if (target.isPlayerOwned) {
      setActiveMiniatureCityId(target.id);
      return;
    }
    if (
      !target.tourismOpen ||
      !target.hasBancoPazDiploma ||
      purchasedTicketCityIds.includes(target.id)
    ) {
      setActiveMiniatureCityId(target.id);
      return;
    }
    setTicketPromptCityId(target.id);
  };
  const handleInteractFloatingCityRef = useRef(handleInteractFloatingCity);
  handleInteractFloatingCityRef.current = handleInteractFloatingCity;

  const handlePurchaseTouristTicket = (cityId: string) => {
    const target = floatingCitiesRef.current.find((c) => c.id === cityId);
    if (!target) return;
    if (sciResourcesRef.current.auQ < target.ticketPriceAuQ) {
      onAppendLog(
        `⚠ Necesitas ${target.ticketPriceAuQ} Au-Q para comprar el boleto turístico de ${target.name}.`,
        'warn'
      );
      return;
    }
    applyResourceDelta({ auQ: -target.ticketPriceAuQ });
    setPurchasedTicketCityIds((prev) =>
      prev.includes(cityId) ? prev : [...prev, cityId]
    );
    setFloatingCities((prev) =>
      prev.map((c) =>
        c.id === cityId
          ? {
              ...c,
              ticketsSold: c.ticketsSold + 1,
              tourismRevenueAuQ: c.tourismRevenueAuQ + target.ticketPriceAuQ,
              lastVisitorNote: 'Visita reciente del Soberano',
            }
          : c
      )
    );
    setTicketPromptCityId(null);
    setActiveMiniatureCityId(cityId);
    pushResourceDeltaNotification(
      'negativo',
      `🎟 Boleto Turístico: ${target.name}`,
      `-${target.ticketPriceAuQ} Au-Q`,
      'Acceso desbloqueado a Dimensión Miniatura'
    );
    onAppendLog(
      `🎟 Boleto comprado (-${target.ticketPriceAuQ} Au-Q) para visitar la Dimensión Miniatura de ${target.name}.`,
      'ok'
    );
  };

  // Sincroniza las Ciudades Flotantes con la escena 3D cuando cambian
  useEffect(() => {
    syncFloatingCities3DRef.current?.(floatingCities);
  }, [floatingCities]);

  // Turismo autónomo de NPCs cuando tu Ciudad Flotante tiene Diploma Banco Paz y está abierta al público
  useEffect(() => {
    if (simPaused) return;
    const timer = window.setInterval(() => {
      const openPlayerCity = floatingCitiesRef.current.find(
        (c) => c.isPlayerOwned && c.hasBancoPazDiploma && c.tourismOpen
      );
      if (!openPlayerCity) return;
      const ticketAuQ = openPlayerCity.ticketPriceAuQ;
      const bonusDones = 10 + Math.min(20, openPlayerCity.miniatureRoom.pieces.length);
      applyResourceDeltaRef.current({ auQ: ticketAuQ });
      creditWalletAuQRef.current(ticketAuQ, 'Boleto Ciudad Flotante');
      earnDones(bonusDones, 'Turismo Ciudad Flotante');
      setFloatingCities((prev) =>
        prev.map((c) =>
          c.id === openPlayerCity.id
            ? {
                ...c,
                ticketsSold: c.ticketsSold + 1,
                tourismRevenueAuQ: c.tourismRevenueAuQ + ticketAuQ,
                tourismRevenueDones: c.tourismRevenueDones + bonusDones,
                lastVisitorNote: `Turista NPC admiró ${openPlayerCity.miniatureRoom.pieces.length} miniaturas (+${ticketAuQ} Au-Q)`,
              }
            : c
        )
      );
    }, 9500);
    return () => window.clearInterval(timer);
  }, [simPaused]);

  // Banco Paz Coin Minting
  const handleMintPazCoins = (count: number) => {
    const auCost = count * 100;
    applyResourceDelta({ auQ: -auCost });
    setPazCoins((prev) => prev + count);
    pushResourceDeltaNotification(
      'mixto',
      'Acuñación Banco Paz',
      `-${auCost} Au-Q  /  +${count} Moneda(s) Paz`
    );
    onAppendLog(
      `🪙 Banco Paz acuñó ${count} Moneda(s) de Oro (-${auCost} Au-Q).`,
      'ok'
    );
  };

  // Buy Weapon for Gladiator (1x outside nodes, 2x double price inside stadium)
  const handleBuyWeaponForGladiator = (
    nodeId: string,
    tier: number,
    insideStadiumDoublePrice: boolean
  ) => {
    const cost = getWeaponBaseCoinPrice(tier) * (insideStadiumDoublePrice ? 2 : 1);
    const wSpec = SCIENTIFIC_WEAPONS.find((w) => w.tier === tier);
    setPazCoins((prev) => Math.max(0, prev - cost));
    apiRef.current?.equipNodeWeapon(nodeId, tier, insideStadiumDoublePrice);
    setCharacters((prev) =>
      prev.map((c) =>
        c.id === nodeId ? { ...c, weaponLevel: Math.max(c.weaponLevel, tier) } : c
      )
    );
    pushResourceDeltaNotification(
      'negativo',
      `Compra Arma: ${wSpec?.name ?? `Tier ${tier}`}`,
      `-${cost} Monedas Banco Paz`
    );
    onAppendLog(
      `🔫 Arma adquirida (${insideStadiumDoublePrice ? 'Interior Estadio 2×' : 'Nodos Exteriores 1×'}): ${wSpec?.name ?? `Tier ${tier}`} (-${cost} Monedas Banco Paz).`,
      'ok'
    );
  };

  // Personalized Wallet Handlers (Deposit, Distribute, Customize Destination & Invest)
  const handleDepositToWallet = (amount: number) => {
    applyResourceDelta({ auQ: -amount });
    creditWalletAuQ(amount, 'Transferencia de Bóveda');
    pushResourceDeltaNotification(
      'mixto',
      'Ingreso a Cartera Personalizada',
      `-${amount} Au-Q Bóveda  /  +${amount} Au-Q Cartera`
    );
    onAppendLog(
      `💼 Ingresaste ${amount} Au-Q desde la Bóveda Soberana a tu Cartera Personalizada.`,
      'ok'
    );
  };

  const handleAutoSplitWallet = () => {
    if (walletUnassignedAuQ <= 0) return;
    const totalToSplit = walletUnassignedAuQ;
    const sumPct = walletPockets.reduce((s, p) => s + p.splitPct, 0);
    if (sumPct <= 0) return;
    let distributed = 0;
    setWalletPockets((prev) =>
      prev.map((p, idx) => {
        const share =
          idx === prev.length - 1
            ? Math.max(0, totalToSplit - distributed)
            : Math.floor((totalToSplit * p.splitPct) / sumPct);
        distributed += share;
        return { ...p, balanceAuQ: p.balanceAuQ + share };
      })
    );
    setWalletUnassignedAuQ(0);
    pushResourceDeltaNotification(
      'positivo',
      'Fondos Repartidos en Cartera',
      `${totalToSplit} Au-Q asignados según tus %`
    );
  };

  const handleTransferPocket = (pocketId: WalletPocketId, delta: number) => {
    if (delta > 0) {
      const actual = Math.min(delta, walletUnassignedAuQ);
      if (actual <= 0) return;
      setWalletUnassignedAuQ((u) => u - actual);
      setWalletPockets((prev) =>
        prev.map((p) =>
          p.id === pocketId ? { ...p, balanceAuQ: p.balanceAuQ + actual } : p
        )
      );
    } else if (delta < 0) {
      const target = walletPockets.find((p) => p.id === pocketId);
      if (!target) return;
      const actual = Math.min(Math.abs(delta), target.balanceAuQ);
      if (actual <= 0) return;
      setWalletUnassignedAuQ((u) => u + actual);
      setWalletPockets((prev) =>
        prev.map((p) =>
          p.id === pocketId ? { ...p, balanceAuQ: p.balanceAuQ - actual } : p
        )
      );
    }
  };

  const handleAdjustPocketSplit = (pocketId: WalletPocketId, deltaPct: number) => {
    setWalletPockets((prev) =>
      prev.map((p) =>
        p.id === pocketId
          ? { ...p, splitPct: Math.max(0, Math.min(100, p.splitPct + deltaPct)) }
          : p
      )
    );
  };

  const handleChangePocketPurpose = (
    pocketId: WalletPocketId,
    purpose: WalletDestinationPurpose
  ) => {
    setWalletPockets((prev) =>
      prev.map((p) => (p.id === pocketId ? { ...p, purpose } : p))
    );
  };

  const handleRenamePocket = (pocketId: WalletPocketId, nextLabel: string) => {
    setWalletPockets((prev) =>
      prev.map((p) => (p.id === pocketId ? { ...p, label: nextLabel } : p))
    );
  };

  const handleExecutePocketDestination = (pocketId: WalletPocketId) => {
    const pocket = walletPockets.find((p) => p.id === pocketId);
    if (!pocket) return;
    const pSpec = getWalletPurposeSpec(pocket.purpose);
    if (pocket.balanceAuQ < pSpec.costAuQ) {
      onAppendLog(
        `⚠ Saldo insuficiente en "${pocket.label}" (${pocket.balanceAuQ}/${pSpec.costAuQ} Au-Q). Asigna fondos desde tu Cartera o Bóveda.`,
        'warn'
      );
      return;
    }

    setWalletPockets((prev) =>
      prev.map((p) =>
        p.id === pocketId
          ? {
              ...p,
              balanceAuQ: p.balanceAuQ - pSpec.costAuQ,
              investedAuQ: p.investedAuQ + pSpec.costAuQ,
            }
          : p
      )
    );
    setWalletExecutionsCount((c) => c + 1);
    pushResourceDeltaNotification(
      'negativo',
      `Inversión (${pocket.label}): ${pSpec.label}`,
      `-${pSpec.costAuQ} Au-Q de Cartera`
    );

    if (pocket.purpose === 'carreteras-peajes') {
      apiRef.current?.connectRoadToNearest();
    } else if (pocket.purpose === 'defensa-murallas') {
      applyResourceDelta({ madera: 45, minerales: 35 });
      pushResourceDeltaNotification(
        'positivo',
        'Acopio Defensivo Entregado',
        '+45 Madera · +35 Minerales'
      );
    } else if (pocket.purpose === 'armas-gladiadores') {
      const nextTier = Math.min(10, Math.max(1, craftedWeaponTier + 1));
      setCraftedWeaponTier(nextTier);
      grantConquerorExp(15);
      pushResourceDeltaNotification(
        'positivo',
        'Escuadra Equipada',
        `Armería Activa Tier ${nextTier} · +15 XP`
      );
    } else if (pocket.purpose === 'reclutar-nodos') {
      apiRef.current?.spawnPlayerRandomNode();
    } else if (pocket.purpose === 'comercio-bancos') {
      setMarketDayTick((t) => t + 1);
      applyResourceDelta({ cry: 25, fama: 30 });
      pushResourceDeltaNotification(
        'positivo',
        'Impulso Comercial',
        '+25 Cry · +30 Fama'
      );
    } else if (pocket.purpose === 'diplomacia-pactos') {
      applyResourceDelta({ fama: 45 });
      grantConquerorExp(18);
      pushResourceDeltaNotification(
        'positivo',
        'Fondo Diplomático Aplicado',
        '+45 Fama · +18 XP'
      );
    } else if (pocket.purpose === 'ciencia-tecnologia') {
      applyResourceDelta({ conoc: 90, dia: 25 });
      pushResourceDeltaNotification(
        'positivo',
        'Beca Cuántica Completada',
        '+90 Conoc · +25 Dia'
      );
    } else if (pocket.purpose === 'rescate-fuentes') {
      apiRef.current?.repairWithNanogels();
      pushResourceDeltaNotification(
        'positivo',
        'Sanación de Unidades',
        '+100% HP restaurado en el mapa'
      );
    }
  };

  const deductStadiumBet = (bet: StadiumBetSlip | null | undefined) => {
    if (!bet || bet.stake <= 0) return;
    if (bet.currency === 'auQ') {
      applyResourceDelta({ auQ: -bet.stake });
    } else {
      setPazCoins((p) => Math.max(0, p - bet.stake));
    }
    pushResourceDeltaNotification(
      'negativo',
      `🎟 Apuesta: ${bet.backedName}`,
      `-${bet.stake} ${bet.currency === 'auQ' ? 'Au-Q' : 'Paz'} (×${bet.odds.toFixed(2)})`
    );
  };

  const settleStadiumBet = (
    bet: StadiumBetSlip | null | undefined,
    winningSide: 'ally' | 'enemy',
    winnerDisplayName: string
  ): string | null => {
    if (!bet || bet.stake <= 0) return null;
    const won = bet.backedSide === winningSide;
    if (won) {
      if (bet.currency === 'auQ') {
        applyResourceDelta({ auQ: bet.potentialPayout });
        creditWalletAuQ(
          bet.potentialPayout,
          `Apuesta Ganada (${bet.backedName})`
        );
      } else {
        setPazCoins((p) => p + bet.potentialPayout);
      }
      pushResourceDeltaNotification(
        'positivo',
        `🎟 Apuesta Ganada (${bet.backedName})`,
        `+${bet.potentialPayout} ${bet.currency === 'auQ' ? 'Au-Q' : 'Paz'} (×${bet.odds.toFixed(2)})`
      );
      return `🎟 Apuesta ganada sobre ${bet.backedName}: +${bet.potentialPayout} ${bet.currency === 'auQ' ? 'Au-Q' : 'Paz'}`;
    }
    pushResourceDeltaNotification(
      'negativo',
      `🎟 Apuesta Perdida`,
      `-${bet.stake} ${bet.currency === 'auQ' ? 'Au-Q' : 'Paz'} (Venció ${winnerDisplayName})`
    );
    return `🎟 Apuesta perdida (-${bet.stake} ${bet.currency === 'auQ' ? 'Au-Q' : 'Paz'}); venció ${winnerDisplayName}`;
  };
  settleStadiumBetRef.current = settleStadiumBet;

  const handleEnterSpectatorFromModal = (params: {
    stadiumId: string;
    challengerId: string;
    targetId: string;
    tacticalOrder?: GladiatorTacticalOrder;
    bet?: StadiumBetSlip | null;
  }) => {
    setChallengeModal(null);
    setUnifiedMenuOpen(false);
    setHubOpen(false);
    setActiveArenaBattle(null);
    setPazCoins((prev) => Math.max(0, prev - 10));
    pushResourceDeltaNotification(
      'negativo',
      'Entrada Espectador de Estadio',
      '-10 Monedas Banco Paz'
    );
    deductStadiumBet(params.bet);
    apiRef.current?.enterStadiumAsSpectator(
      params.stadiumId,
      params.challengerId,
      params.targetId,
      params.tacticalOrder ?? 'equilibrada',
      params.bet ?? null
    );
    onAppendLog(
      `👁 Entrando como Espectador (-10 Paz)${params.bet ? ` · Apuesta ${params.bet.stake} ${params.bet.currency === 'auQ' ? 'Au-Q' : 'Paz'} a ${params.bet.backedName}` : ''}.`,
      'ok'
    );
  };

  const handleEnterCombatantFromModal = (params: {
    stadiumId: string;
    challengerId: string;
    targetId: string;
    mode: '1v1' | 'grupo';
    squadSize: 2 | 3 | 4;
    tacticalOrder?: GladiatorTacticalOrder;
    bet?: StadiumBetSlip | null;
  }) => {
    const gladiator = characters.find(
      (c) => c.id === params.challengerId && c.isAlive
    );
    if (!gladiator) {
      onAppendLog(
        `⚠ Selecciona un gladiador vivo (Mío o NPC) para comandarlo en el Estadio.`,
        'warn'
      );
      return;
    }
    setSpectatorSession(null);
    setChallengeModal(null);
    setStadiumChampionId(params.challengerId);
    setChallengeMode(params.mode);
    setChallengeSquadSize(params.squadSize);
    setChallengeOpponentKind(params.targetId === 'GUARDIAN' ? 'guardian' : 'rival');
    if (params.targetId !== 'GUARDIAN') {
      setChallengeRivalId(params.targetId);
    }
    deductStadiumBet(params.bet);
    startStadiumFight(params.stadiumId, params.challengerId, {
      mode: params.mode,
      squadSize: params.squadSize,
      opponentKind: params.targetId === 'GUARDIAN' ? 'guardian' : 'rival',
      rivalId: params.targetId === 'GUARDIAN' ? '' : params.targetId,
      tacticalOrder: params.tacticalOrder ?? 'equilibrada',
      bet: params.bet ?? null,
    });
  };

  // Interactive Player Live Stadium Combat ('Reto al Estadio': 1v1 o Grupo automático con equipo por preferencia)
  const startStadiumFight = (
    stadiumId: string,
    overrideAllyId?: string,
    overrides?: {
      mode?: '1v1' | 'grupo';
      squadSize?: 2 | 3 | 4;
      opponentKind?: 'guardian' | 'rival';
      rivalId?: string;
      squadIds?: string[];
      tacticalOrder?: GladiatorTacticalOrder;
      bet?: StadiumBetSlip | null;
    }
  ) => {
    const spec =
      FULL_STADIUM_CATALOG.find((s) => s.id === stadiumId) ??
      FULL_STADIUM_CATALOG[0];
    const effectiveMode = overrides?.mode ?? challengeMode;
    const effectiveSquadSize = overrides?.squadSize ?? challengeSquadSize;
    const effectiveOpponentChoice =
      overrides?.opponentKind ?? challengeOpponentKind;
    const effectiveRivalId = overrides?.rivalId ?? challengeRivalId;
    const effectiveOrder: GladiatorTacticalOrder =
      overrides?.tacticalOrder ?? 'equilibrada';
    const effectiveBet = overrides?.bet ?? null;

    const aliveNodes = characters.filter((c) => c.isAlive);
    const playerNodes = aliveNodes.filter((c) => c.isPlayerOwned);
    const aliveWarriors = playerNodes.filter((c) => c.profession === 'guerrero');
    const chosenId = overrideAllyId ?? stadiumChampionId;

    const allySquad: CharacterUiSnapshot[] = [];
    if (overrides?.squadIds && overrides.squadIds.length > 0) {
      for (const sid of overrides.squadIds) {
        const found = aliveNodes.find((c) => c.id === sid);
        if (found && !allySquad.some((a) => a.id === found.id)) {
          allySquad.push(found);
        }
      }
    }

    const leadWarrior =
      allySquad[0] ??
      aliveNodes.find((c) => c.id === chosenId) ??
      aliveWarriors[0] ??
      playerNodes[0] ??
      aliveNodes[0] ??
      null;

    if (leadWarrior && allySquad.length === 0) {
      allySquad.push(leadWarrior);
      if (effectiveMode === 'grupo') {
        const peerSource = leadWarrior.isPlayerOwned ? playerNodes : aliveNodes;
        const sameKingdomWarriors = peerSource.filter(
          (c) =>
            c.id !== leadWarrior.id &&
            c.profession === 'guerrero' &&
            ((leadWarrior.kingdomId && c.kingdomId === leadWarrior.kingdomId) ||
              (!leadWarrior.kingdomId && c.bankId === leadWarrior.bankId))
        );
        const otherWarriors = peerSource.filter(
          (c) =>
            c.id !== leadWarrior.id &&
            c.profession === 'guerrero' &&
            !sameKingdomWarriors.some((sw) => sw.id === c.id)
        );
        const fallbackAlive = peerSource.filter(
          (c) => c.id !== leadWarrior.id && c.profession !== 'guerrero'
        );
        const pool = [
          ...sameKingdomWarriors,
          ...otherWarriors,
          ...fallbackAlive,
        ];
        for (const peer of pool) {
          if (allySquad.length >= effectiveSquadSize) break;
          allySquad.push(peer);
        }
      }
    }

    const allyNodeIds = allySquad.map((c) => c.id);
    const allyRosterNames =
      allySquad.length > 0
        ? allySquad.map((c) => `${c.name} #${c.cardNumber}`)
        : ['Adalid del Núcleo'];

    const weaponDmg =
      craftedWeaponTier > 0
        ? (SCIENTIFIC_WEAPONS[craftedWeaponTier - 1]?.bonusDamage ?? 0) * 0.45
        : 0;

    const baseChampMaxHp =
      allySquad.length > 0
        ? Math.round(
            allySquad.reduce((acc, c) => acc + c.maxHp + 65, 35) *
              bonuses.hpMul *
              alignmentSpec.defenseMul
          )
        : Math.round((140 + 90) * bonuses.hpMul * alignmentSpec.defenseMul);

    const baseChampAtk =
      allySquad.length > 0
        ? Math.round(
            (allySquad.reduce(
              (acc, c) =>
                acc + (c.profession === 'guerrero' ? 24 : 16) + c.weaponLevel * 4,
              0
            ) +
              weaponDmg) *
              bonuses.attackMul *
              councilBonuses.attackMul *
              aeterBonuses.attackMul *
              alignmentSpec.attackMul
          )
        : Math.round(
            (24 + weaponDmg) *
              bonuses.attackMul *
              councilBonuses.attackMul *
              aeterBonuses.attackMul *
              alignmentSpec.attackMul
          );

    const champMaxHp =
      effectiveOrder === 'defensiva'
        ? Math.round(baseChampMaxHp * 1.22)
        : baseChampMaxHp;
    const champAtk =
      effectiveOrder === 'ofensiva'
        ? Math.round(baseChampAtk * 1.2)
        : effectiveOrder === 'cuantica'
          ? Math.round(baseChampAtk * 1.12)
          : baseChampAtk;

    let rivalSquad: CharacterUiSnapshot[] = [];
    if (effectiveOpponentChoice === 'rival') {
      const candidateRivals = aliveNodes.filter(
        (c) => !allyNodeIds.includes(c.id)
      );
      const preferredRival =
        candidateRivals.find((c) => c.id === effectiveRivalId) ??
        candidateRivals.find(
          (c) =>
            c.profession === 'guerrero' &&
            (!leadWarrior?.kingdomId || c.kingdomId !== leadWarrior.kingdomId)
        ) ??
        candidateRivals[0] ??
        null;

      if (preferredRival) {
        rivalSquad.push(preferredRival);
        if (effectiveMode === 'grupo') {
          const rivalPeers = candidateRivals
            .filter((c) => c.id !== preferredRival.id)
            .sort((a, b) => {
              const aWarrior = a.profession === 'guerrero' ? 1 : 0;
              const bWarrior = b.profession === 'guerrero' ? 1 : 0;
              return bWarrior - aWarrior;
            });
          for (const rp of rivalPeers) {
            if (rivalSquad.length >= allySquad.length) break;
            rivalSquad.push(rp);
          }
        }
      }
    }

    const effectiveRivalMode =
      effectiveOpponentChoice === 'rival' && rivalSquad.length > 0
        ? 'rival'
        : 'guardian';

    const rivalNodeIds =
      effectiveRivalMode === 'rival' ? rivalSquad.map((r) => r.id) : [];

    const enemyRosterNames =
      effectiveRivalMode === 'rival'
        ? rivalSquad.map((r) => `${r.name} #${r.cardNumber}`)
        : effectiveMode === 'grupo'
          ? [
              spec.guardianName,
              ...Array.from(
                { length: Math.max(1, allySquad.length - 1) },
                (_, i) => `Centinela ${spec.tier}-${i + 1}`
              ),
            ]
          : [spec.guardianName];

    const enemyName =
      effectiveRivalMode === 'rival'
        ? rivalSquad.length > 1
          ? `Escuadra Rival (${rivalSquad.length})`
          : `${rivalSquad[0].name} (#${rivalSquad[0].cardNumber})`
        : effectiveMode === 'grupo'
          ? `Guardia de ${spec.guardianName} (${enemyRosterNames.length})`
          : spec.guardianName;

    const enemyTitle =
      effectiveRivalMode === 'rival'
        ? rivalSquad.length > 1
          ? 'Escuadra Desafiante del Mapa'
          : `${getProfessionSpec(rivalSquad[0].profession).label} Rival`
        : spec.guardianTitle;

    const groupCount = Math.max(1, allySquad.length);
    const enemyMaxHp =
      effectiveRivalMode === 'rival'
        ? Math.max(
            spec.guardianHp,
            Math.round(
              rivalSquad.reduce((acc, r) => acc + r.maxHp + 85, 50) *
                (1 + spec.tier * 0.12)
            )
          )
        : effectiveMode === 'grupo'
          ? Math.round(spec.guardianHp * (1 + (groupCount - 1) * 0.55))
          : spec.guardianHp;

    const enemyAtk =
      effectiveRivalMode === 'rival'
        ? Math.max(
            spec.guardianAtk,
            Math.round(
              rivalSquad.reduce(
                (acc, r) =>
                  acc + (r.profession === 'guerrero' ? 20 : 14) + r.weaponLevel * 3,
                8
              )
            )
          )
        : effectiveMode === 'grupo'
          ? Math.round(spec.guardianAtk * (1 + (groupCount - 1) * 0.42))
          : spec.guardianAtk;

    const champName =
      allySquad.length > 1
        ? `Escuadra ${leadWarrior?.name ?? 'Núcleo'} (${allySquad.length})`
        : allyRosterNames[0];

    setSelectedStadiumId(spec.id);
    setUnifiedMenuOpen(false);
    setHubOpen(false);
    setFollowingNodeId(null);

    apiRef.current?.stageStadiumChallenge({
      stadiumId: spec.id,
      mode: effectiveMode,
      opponentKind: effectiveRivalMode,
      allyIds: allyNodeIds,
      rivalIds: rivalNodeIds,
      tacticalOrder: effectiveOrder,
    });

    const leadLoadout = leadWarrior
      ? leadWarrior.battleLoadout
      : selectPreferredBattleLoadout({
          profession: 'guerrero',
          personalityKey: 'estrategico',
          preferredResource: 'ori',
          weaponLevel: Math.max(2, craftedWeaponTier),
          armorTier: bonuses.armorTier,
          donesCollected: collectedDonIds.length,
        });

    const initialCardDuel = createInitialCardDuelState({
      allyMaxHp: champMaxHp,
      allyAtk: Math.round(champAtk * (1 + leadLoadout.weaponBonusDamage / 100)),
      enemyMaxHp,
      enemyAtk,
      allyProfession: leadWarrior?.profession ?? 'guerrero',
      weaponTier: Math.max(craftedWeaponTier, leadWarrior?.weaponLevel ?? 1),
      stadiumTier: spec.tier,
      isSquad: effectiveMode === 'grupo',
      championName: champName,
      enemyName,
      allyCardNumber: leadWarrior?.cardNumber,
      enemyCardNumber:
        effectiveRivalMode === 'rival' && rivalSquad[0]
          ? rivalSquad[0].cardNumber
          : Math.min(50, Math.max(1, spec.tier * 9)),
    });

    if (effectiveOrder === 'defensiva') {
      initialCardDuel.ally.shield += 16;
    } else if (effectiveOrder === 'cuantica') {
      initialCardDuel.ally.maxAeter += 1;
      initialCardDuel.ally.aeter += 1;
    }

    setActiveArenaBattle({
      stadiumId: spec.id,
      challengeMode: effectiveMode,
      opponentKind: effectiveRivalMode,
      allyNodeIds,
      allyRosterNames,
      rivalNodeIds,
      enemyRosterNames,
      championId: leadWarrior?.id ?? 'nucleo-adalid',
      championName: champName,
      championHp: initialCardDuel.ally.hp,
      championMaxHp: initialCardDuel.ally.maxHp,
      championAtk: Math.round(champAtk * (1 + leadLoadout.weaponBonusDamage / 100)),
      guardianName: enemyName,
      guardianTitle: enemyTitle,
      guardianHp: initialCardDuel.enemy.hp,
      guardianMaxHp: initialCardDuel.enemy.maxHp,
      guardianAtk: enemyAtk,
      autoStyleLabel: leadLoadout.styleLabel,
      autoGearSummary: `${leadLoadout.weaponName} + ${leadLoadout.armorKitLabel}`,
      autoArmorMitBonus: leadLoadout.armorMitBonus,
      autoCritChance: leadLoadout.critChance,
      lastLog: `🃏 Duelo de Cartas (${spec.name} · Orden ${effectiveOrder}): ${champName} vs ${enemyName}.`,
      tacticalOrder: effectiveOrder,
      activeBet: effectiveBet,
      cardDuel: initialCardDuel,
    });
    onAppendLog(
      `🃏 Duelo de Cartas en ${spec.name} (${effectiveMode === 'grupo' ? `${allyRosterNames.length}v${enemyRosterNames.length}` : '1v1'} · Orden ${effectiveOrder}): ${champName} vs ${enemyName}.`,
      'warn'
    );
  };

  startStadiumFightRef.current = startStadiumFight;
  enterSpectatorRef.current = handleEnterSpectatorFromModal;
  mintPazCoinsRef.current = handleMintPazCoins;
  sacredRitualRef.current = handleSacredRitual;
  toggleFloatingCityTourismRef.current = (cityId: string) => {
    setFloatingCities((prev) =>
      prev.map((c) => (c.id === cityId ? { ...c, tourismOpen: !c.tourismOpen } : c))
    );
  };
  cycleSkyPresetRef.current = () => {
    const order: SkyPresetId[] = [
      'dia-despejado',
      'atardecer',
      'noche-estrellada',
      'onirico-sueno',
    ];
    const next = order[(order.indexOf(skyPreset) + 1) % order.length];
    setSkyPreset(next);
    apiRef.current?.applySky(next);
  };

  const handlePlayDuelCard = (cardUid: string) => {
    const battle = activeArenaBattleRef.current;
    if (!battle || battle.cardDuel.phase !== 'player-turn') return;
    const spec =
      FULL_STADIUM_CATALOG.find((s) => s.id === battle.stadiumId) ??
      FULL_STADIUM_CATALOG[0];

    const res = resolveCardPlay({
      duel: battle.cardDuel,
      actor: 'ally',
      cardUid,
      actorName: battle.championName,
      targetName: battle.guardianName,
    });
    if (!res.summaryLine) return;

    if (res.dealtDamage > 0) {
      apiRef.current?.emitStadiumClash(spec.id, spec.accentHex);
    }
    if (/espejo|hermandad|buscador|fusi[oó]n|divin/i.test(res.summaryLine)) {
      playSfxCardCombo();
    }

    setActiveArenaBattle((prev) =>
      prev
        ? {
            ...prev,
            championHp: res.nextDuel.ally.hp,
            guardianHp: res.nextDuel.enemy.hp,
            lastLog: res.summaryLine,
            cardDuel: res.nextDuel,
          }
        : null
    );
  };

  const handleEndDuelPlayerTurn = () => {
    const battle = activeArenaBattleRef.current;
    if (!battle || battle.cardDuel.phase !== 'player-turn') return;
    const nextDuel = endPlayerTurnToEnemy(battle.cardDuel);
    setActiveArenaBattle((prev) =>
      prev
        ? {
            ...prev,
            championHp: nextDuel.ally.hp,
            guardianHp: nextDuel.enemy.hp,
            cardDuel: nextDuel,
          }
        : null
    );
  };

  const handleToggleDuelAutoPlay = () => {
    setActiveArenaBattle((prev) =>
      prev
        ? {
            ...prev,
            cardDuel: {
              ...prev.cardDuel,
              autoPlayEnabled: !prev.cardDuel.autoPlayEnabled,
            },
          }
        : null
    );
  };

  // Extended-Time Enemy Card Turn Resolution (plays 1 enemy card every 750ms, then starts next round)
  useEffect(() => {
    if (!activeArenaBattle || simPaused) return;
    const duelPhase = activeArenaBattle.cardDuel.phase;
    const autoOn = activeArenaBattle.cardDuel.autoPlayEnabled;
    if (duelPhase !== 'enemy-turn' && !(duelPhase === 'player-turn' && autoOn)) {
      return;
    }

    const timer = window.setTimeout(() => {
      const battle = activeArenaBattleRef.current;
      if (!battle) return;
      const spec =
        FULL_STADIUM_CATALOG.find((s) => s.id === battle.stadiumId) ??
        FULL_STADIUM_CATALOG[0];

      if (battle.cardDuel.phase === 'enemy-turn') {
        const nextEnemyCard =
          battle.cardDuel.enemyIntent[0] ??
          battle.cardDuel.enemy.hand.find(
            (c) => c.cost <= battle.cardDuel.enemy.aeter
          ) ??
          null;

        if (nextEnemyCard && battle.cardDuel.enemy.playedThisTurn < 3) {
          const res = resolveCardPlay({
            duel: battle.cardDuel,
            actor: 'enemy',
            cardUid: nextEnemyCard.uid,
            actorName: battle.guardianName,
            targetName: battle.championName,
          });
          if (res.dealtDamage > 0) {
            apiRef.current?.emitStadiumClash(spec.id, 0xf43f5e);
          }
          setActiveArenaBattle((prev) =>
            prev
              ? {
                  ...prev,
                  championHp: res.nextDuel.ally.hp,
                  guardianHp: res.nextDuel.enemy.hp,
                  lastLog: res.summaryLine || prev.lastLog,
                  cardDuel: res.nextDuel,
                }
              : null
          );
        } else {
          const nextRoundDuel = advanceToNextPlayerRound(
            battle.cardDuel,
            battle.challengeMode === 'grupo'
          );
          setActiveArenaBattle((prev) =>
            prev
              ? {
                  ...prev,
                  championHp: nextRoundDuel.ally.hp,
                  guardianHp: nextRoundDuel.enemy.hp,
                  lastLog: nextRoundDuel.logEntries[0]?.text ?? prev.lastLog,
                  cardDuel: nextRoundDuel,
                }
              : null
          );
        }
        return;
      }

      if (battle.cardDuel.phase === 'player-turn' && battle.cardDuel.autoPlayEnabled) {
        const affordable = battle.cardDuel.ally.hand.filter(
          (c) => c.cost <= battle.cardDuel.ally.aeter
        );
        if (affordable.length > 0) {
          const lowHp =
            battle.cardDuel.ally.hp < battle.cardDuel.ally.maxHp * 0.45;
          const ranked = [...affordable].sort((a, b) => {
            const val = (c: typeof a) =>
              (lowHp ? (c.heal ?? 0) * 1.4 + (c.shield ?? 0) * 1.2 : 0) +
              (c.damage ?? 0) +
              (c.shield ?? 0) * 0.8 +
              (c.drawCards ?? 0) * 18 +
              c.cost * 8;
            return val(b) - val(a);
          });
          const res = resolveCardPlay({
            duel: battle.cardDuel,
            actor: 'ally',
            cardUid: ranked[0].uid,
            actorName: battle.championName,
            targetName: battle.guardianName,
          });
          if (res.dealtDamage > 0) {
            apiRef.current?.emitStadiumClash(spec.id, spec.accentHex);
          }
          setActiveArenaBattle((prev) =>
            prev
              ? {
                  ...prev,
                  championHp: res.nextDuel.ally.hp,
                  guardianHp: res.nextDuel.enemy.hp,
                  lastLog: res.summaryLine || prev.lastLog,
                  cardDuel: res.nextDuel,
                }
              : null
          );
        } else {
          const nextDuel = endPlayerTurnToEnemy(battle.cardDuel);
          setActiveArenaBattle((prev) =>
            prev
              ? {
                  ...prev,
                  championHp: nextDuel.ally.hp,
                  guardianHp: nextDuel.enemy.hp,
                  cardDuel: nextDuel,
                }
              : null
          );
        }
      }
    }, 750);

    return () => window.clearTimeout(timer);
  }, [activeArenaBattle, simPaused]);

  // Handle Victory cleanly outside the state updater
  useEffect(() => {
    if (activeArenaBattle && activeArenaBattle.guardianHp <= 0) {
      const wonBattle = activeArenaBattle;
      setActiveArenaBattle(null);
      apiRef.current?.completeStadiumVictory(
        wonBattle.stadiumId,
        wonBattle.championName,
        wonBattle.challengeMode === 'grupo' ? 1.25 : 1.0,
        wonBattle.allyNodeIds,
        wonBattle.rivalNodeIds,
        wonBattle.activeBet ?? null
      );
    }
  }, [activeArenaBattle]);

  // Handle Champion defeat cleanly outside the state updater (risked gladiator lost!)
  useEffect(() => {
    if (activeArenaBattle && activeArenaBattle.championHp <= 0) {
      const lostBattle = activeArenaBattle;
      setActiveArenaBattle(null);
      apiRef.current?.forfeitGladiator(
        lostBattle.allyNodeIds,
        lostBattle.stadiumId,
        lostBattle.guardianName,
        lostBattle.rivalNodeIds[0],
        lostBattle.activeBet ?? null
      );
      onAppendLog(
        `💀 Derrota en Estadio: ${lostBattle.guardianName} venció a ${lostBattle.championName}, obtuvo su recompensa y salió del Estadio.`,
        'warn'
      );
    }
  }, [activeArenaBattle, onAppendLog]);

  // Keyboard shortcuts [1..7] to play cards and [Enter] to end turn during Stadium Card Duel
  useEffect(() => {
    if (!activeArenaBattle) return;
    const onCombatKey = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.key >= '1' && e.key <= '7') {
        const idx = Number(e.key) - 1;
        const card = activeArenaBattleRef.current?.cardDuel.ally.hand[idx];
        if (card) {
          e.preventDefault();
          handlePlayDuelCard(card.uid);
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleEndDuelPlayerTurn();
      }
    };
    window.addEventListener('keydown', onCombatKey);
    return () => window.removeEventListener('keydown', onCombatKey);
  }, [Boolean(activeArenaBattle)]);

  // Rankings & Selected Entity Lookups
  const sortedCompetitors = [...characters].sort((a, b) => {
    if (compDomain === 'combate') {
      return (
        b.combatWins * 120 +
        b.damageDealt -
        (a.combatWins * 120 + a.damageDealt)
      );
    }
    if (compDomain === 'dones') {
      return (
        b.donesCollected * 60 +
        b.resourcesGathered -
        (a.donesCollected * 60 + a.resourcesGathered)
      );
    }
    if (compDomain === 'construccion') {
      return b.structuresBuilt - a.structuresBuilt || b.totalScore - a.totalScore;
    }
    if (compDomain === 'economia') {
      return (
        b.food + b.wood + b.minerals * 2 - (a.food + a.wood + a.minerals * 2)
      );
    }
    if (compDomain === 'ciencia') {
      return (
        b.techUnlocked * 80 +
        b.dialoguesHeld * 20 -
        (a.techUnlocked * 80 + a.dialoguesHeld * 20)
      );
    }
    return b.totalScore - a.totalScore;
  });

  const playerTotalStadiumWins = Object.values(stadiumStats).reduce(
    (acc, s) => acc + (s?.wins ?? 0),
    0
  );

  // Track explored 500x500m sectors & evaluate unlockable Aeter Chronicles
  useEffect(() => {
    const worldHalf = getWorldHalf();
    const qx = Math.floor((telemetry.x + worldHalf) / MAP_QUAD_SIZE);
    const qz = Math.floor((telemetry.z + worldHalf) / MAP_QUAD_SIZE);
    const key = `${qx},${qz}`;
    if (!visitedSectorKeys.includes(key)) {
      setVisitedSectorKeys((prev) =>
        prev.includes(key) ? prev : [...prev.slice(-199), key]
      );
      grantConquerorExp(8);
    }
  }, [telemetry.x, telemetry.z]);

  useEffect(() => {
    const playerNodesCount = characters.filter((c) => c.isPlayerOwned).length;
    const builtStructureKinds = Array.from(
      new Set(quadAtlas.playerStructures.map((s) => s.kind))
    );
    const diplomaticPeaceCount = Object.values(kingdomDiplomacy).filter(
      (d) => d.status === 'paz'
    ).length;
    const chronicleInput = {
      playerNodesCount,
      playerStructuresCount: telemetry.structuresCount,
      sectorsVisited: visitedSectorKeys.length,
      ritualsCount,
      bankInfluence: aeterInfluence,
      stadiumWins: playerTotalStadiumWins,
      donesCollected: collectedDonIds.length,
      conquerorLevel,
      builtStructureKinds,
      alignmentId: conquerorAlignment,
      diplomaticPeaceCount,
    };
    const newlyUnlocked: AeterChronicleSpec[] = [];
    for (const ch of AETER_CHRONICLES) {
      if (!unlockedChronicleIds.includes(ch.id) && ch.check(chronicleInput)) {
        newlyUnlocked.push(ch);
      }
    }
    if (newlyUnlocked.length > 0) {
      setUnlockedChronicleIds((prev) => [
        ...prev,
        ...newlyUnlocked.map((c) => c.id),
      ]);
      const first = newlyUnlocked[0];
      const totalExpGain = newlyUnlocked.reduce((acc, c) => acc + c.reward.exp, 0);
      if (totalExpGain > 0) grantConquerorExp(totalExpGain);
      const cronTitle = `🎁 Crónica Desbloqueada: ${first.name}`;
      const cronBody = `"${first.story}" (+${first.reward.exp} XP · +${first.reward.conoc} Conoc · +${first.reward.fama} Fama)`;
      pushGuideNews('aeter', cronTitle, cronBody, '#fbbf24');
      onAppendLog(
        `🎁 Crónica del Aéter desbloqueada: ${newlyUnlocked.map((c) => c.name).join(', ')}.`,
        'ok'
      );
    }
  }, [
    characters.length,
    telemetry.structuresCount,
    visitedSectorKeys.length,
    ritualsCount,
    aeterInfluence,
    playerTotalStadiumWins,
    collectedDonIds.length,
    conquerorLevel,
    conquerorAlignment,
    kingdomDiplomacy,
  ]);

  // Evaluate Kingdom Achievements (Constructor de Carreteras, Magnate Bancario, etc.)
  useEffect(() => {
    const playerNodesCount = characters.filter((c) => c.isPlayerOwned).length;
    const diplomaticPeaceCount = Object.values(kingdomDiplomacy).filter(
      (d) => d.status === 'paz'
    ).length;
    const walletTotalManagedAuQ =
      walletUnassignedAuQ +
      walletPockets.reduce((s, p) => s + p.balanceAuQ + p.investedAuQ, 0);

    const achInput = {
      roadLengthMeters: roadNetworkStats.roadLengthMeters,
      visitedEmbassiesCount: visitedEmbassyKinds.length,
      tollGoldEarned,
      playerNodesCount,
      playerStructuresCount: telemetry.structuresCount,
      walletTotalManagedAuQ,
      walletExecutionsCount,
      diplomaticPeaceCount,
      unlockedChroniclesCount: unlockedChronicleIds.length,
    };

    const newlyUnlocked: KingdomAchievementSpec[] = [];
    for (const ach of KINGDOM_ACHIEVEMENTS) {
      if (
        !unlockedKingdomAchievementIds.includes(ach.id) &&
        ach.check(achInput)
      ) {
        newlyUnlocked.push(ach);
      }
    }

    if (newlyUnlocked.length > 0) {
      setUnlockedKingdomAchievementIds((prev) => [
        ...prev,
        ...newlyUnlocked.map((a) => a.id),
      ]);
      const sumAuQ = newlyUnlocked.reduce((s, a) => s + a.rewardAuQ, 0);
      const sumConoc = newlyUnlocked.reduce((s, a) => s + a.rewardConoc, 0);
      applyResourceDelta({ auQ: sumAuQ, conoc: sumConoc });
      creditWalletAuQ(sumAuQ, `Logro: ${newlyUnlocked[0].title}`);
      grantConquerorExp(newlyUnlocked.length * 25);
      pushResourceDeltaNotification(
        'positivo',
        `Logro del Reino: ${newlyUnlocked[0].title}`,
        `+${sumAuQ} Au-Q · +${sumConoc} Conoc`,
        newlyUnlocked.length > 1
          ? `+${newlyUnlocked.length - 1} logro adicional desbloqueado`
          : newlyUnlocked[0].description
      );
      onAppendLog(
        `🏅 Logro(s) del Reino desbloqueado(s): ${newlyUnlocked.map((a) => a.title).join(', ')} (+${sumAuQ} Au-Q, +${sumConoc} Conocimiento).`,
        'ok'
      );
    }
  }, [
    roadNetworkStats.roadLengthMeters,
    visitedEmbassyKinds.length,
    tollGoldEarned,
    characters,
    telemetry.structuresCount,
    walletUnassignedAuQ,
    walletPockets,
    walletExecutionsCount,
    kingdomDiplomacy,
    unlockedChronicleIds.length,
  ]);

  const bankStandings: BankStanding[] = BANK_CATALOG.map((bank) => {
    const members = characters.filter((c) => c.bankId === bank.id);
    return {
      bankId: bank.id,
      name: bank.name,
      accentCss: bank.accentCss,
      nodes: members.length,
      totalScore: members.reduce((s, m) => s + m.totalScore, 0),
      wins: members.reduce((s, m) => s + m.combatWins, 0),
      structures: members.reduce((s, m) => s + m.structuresBuilt, 0),
      techs: members.reduce((s, m) => s + m.techUnlocked, 0),
    };
  }).sort((a, b) => b.totalScore - a.totalScore);

  const selectedNode =
    characters.find((c) => c.id === selectedNodeId) ?? characters[0] ?? null;

  const activeKingdom =
    kingdoms.find((k) => k.id === selectedKingdomId) ?? kingdoms[0] ?? null;

  const openStructureHub = (tab: StructureHubTab) => {
    setFocusedBankCoords(null);
    setHubInitialTab(tab);
    setHubOpen(true);
  };

  const executeGeminiOption = (opt: GeminiPersonalOption) => {
    if (opt.actionType === 'auto-arrange-kingdom') {
      apiRef.current?.autoArrangePlayerKingdom();
      return;
    }
    if (opt.actionType === 'camera-tactical') {
      const style = (
        opt.cameraStyle === 'primera-persona' ||
        opt.cameraStyle === 'cenital-edicion' ||
        opt.cameraStyle === 'tactica-orbital'
          ? opt.cameraStyle
          : 'cenital-edicion'
      ) as CameraStyleId;
      apiRef.current?.setCameraStyle(style);
      return;
    }
    if (opt.actionType === 'build-structure') {
      const kind = (
        opt.structureKind === 'equipo-mejoras-armas' ||
        opt.structureKind === 'recoleccion-pura' ||
        opt.structureKind === 'carretera' ||
        opt.structureKind === 'embajada'
          ? opt.structureKind
          : 'mercado'
      ) as MainStructureKind | 'embajada' | 'carretera';
      apiRef.current?.buildPlayerStructure(kind, opt.targetX, opt.targetZ);
      return;
    }
    if (opt.actionType === 'spawn-node') {
      apiRef.current?.spawnPlayerRandomNode();
      return;
    }
    if (opt.actionType === 'order-gather-capital') {
      apiRef.current?.orderPlayerNodeGather();
      return;
    }
    if (
      opt.actionType === 'diplomacy' &&
      opt.kingdomId &&
      (opt.diplomacyStatus === 'paz' ||
        opt.diplomacyStatus === 'guerra' ||
        opt.diplomacyStatus === 'neutral')
    ) {
      apiRef.current?.setKingdomDiplomacyStatus(
        opt.kingdomId,
        opt.diplomacyStatus
      );
      return;
    }
    if (opt.actionType === 'open-submenu') {
      const mId = (opt.menuId ?? 'inicio') as UnifiedMenuId;
      navigateUnifiedMenu(mId, opt.subMenuId, `Redirigido por Guía IA: ${opt.title}`);
      return;
    }
    if (
      typeof opt.targetX === 'number' &&
      typeof opt.targetZ === 'number'
    ) {
      minimapPingRef.current = {
        x: opt.targetX,
        z: opt.targetZ,
        expiresAt: performance.now() + 2600,
      };
      apiRef.current?.teleportTo(opt.targetX, opt.targetZ, 38);
      onAppendLog(
        `🤖 Guía Personal Gemini: "${opt.title}" → (${opt.targetX}, ${opt.targetZ}).`,
        'ok'
      );
    }
  };

  const getFullLiveWorldSnapshot = (mpState: MultiplayerDuelState) => {
    const pk = kingdoms.find((k) => k.id === PLAYER_KINGDOM_ID) ?? null;
    const pk2 = kingdoms.find((k) => k.id === PLAYER2_KINGDOM_ID) ?? null;
    const allied = characters.filter((c) => c.isPlayerOwned && c.isAlive);
    const j2Units = characters.filter(
      (c) => (c.kingdomId === PLAYER2_KINGDOM_ID || c.id.startsWith('j2-')) && c.isAlive
    );
    const npcs = kingdoms.filter((k) => !isHumanPlayerKingdomId(k.id));
    return {
      camara: {
        x: telemetry.x,
        z: telemetry.z,
        estilo: cameraStyle,
        cielo: skyPreset,
        simulacionPausada: simPaused,
        velocidad: simSpeed,
      },
      miReino: {
        fundado: Boolean(pk),
        nombre: pk?.name ?? 'Sin fundar',
        capital: pk ? { x: pk.centerX, z: pk.centerZ } : null,
        murallaNv: pk?.wallFortificationLevel ?? 0,
        tropasActivas: allied.length,
        aliadosMuestra: allied.slice(0, 12).map((a) => ({
          id: a.id,
          nombre: a.name,
          profesion: a.profession,
          guardia: a.guardAssignment,
          hp: `${a.hp}/${a.maxHp}`,
          x: a.x,
          z: a.z,
        })),
      },
      bastionJ2: {
        fundado: Boolean(pk2),
        nombre: pk2?.name ?? mpState.playerNames.J2,
        capital: pk2 ? { x: pk2.centerX, z: pk2.centerZ } : null,
        murallaNv: pk2?.wallFortificationLevel ?? 0,
        tropasActivas: j2Units.length,
      },
      economia: {
        dones: donesBalance,
        monedasPaz: pazCoins,
        diplomaBancoPaz: hasTourismDiploma,
        ciudadesFlotantes: floatingCities.length,
        auQ: Math.round(sciResources.auQ),
        madera: Math.round(sciResources.madera),
        minerales: Math.round(sciResources.minerales),
        cry: Math.round(sciResources.cry),
        eo: Math.round(sciResources.eo),
        ori: Math.round(sciResources.ori),
        conoc: Math.round(sciResources.conoc),
        dia: Math.round(sciResources.dia),
        redVialConectadaAlMercado: roadNetworkStats.marketConnected,
        auQTrafico: trafficCurrencyBalance,
        contratosActivos: tradeContracts.filter((t) => t.status === 'en-transito').length,
      },
      reinosNPCs: npcs.slice(0, 14).map((k) => ({
        id: k.id,
        nombre: k.name,
        rey: k.kingName,
        miembros: k.memberIds.length,
        ataquePct: k.attackPct,
        recoleccionPct: k.gatheringPct,
        estilo: k.playStyle,
        murallaNv: k.wallFortificationLevel,
        diplomacia: kingdomDiplomacy[k.id]?.status ?? 'neutral',
        x: k.centerX,
        z: k.centerZ,
      })),
      catalogoMercadoVial: CONSTRUCTION_MARKET_CATALOG.map((m) => ({
        id: m.id,
        nombre: m.name,
        costoAuQ: m.costTrafficAuQ,
      })),
      bancosNodosComprables: BANK_PURCHASABLE_NODES.map((b) => ({
        id: b.id,
        nombre: b.name,
        monedasPaz: b.coinCost,
      })),
      modoMultijugador: {
        activo: mpState.active,
        turnoActual: mpState.activePlayer,
        jugadorActivo: mpState.playerNames[mpState.activePlayer],
        nombres: mpState.playerNames,
        ronda: mpState.round,
        puntuaciones: mpState.scores,
      },
      pantallaTactica: {
        ultimoPuntoToque: minimapPingRef.current
          ? { x: minimapPingRef.current.x, z: minimapPingRef.current.z }
          : { x: telemetry.x, z: telemetry.z },
      },
    };
  };

  const liveSessionRef = useRef<ReturnType<typeof useGeminiLiveSession> | null>(
    null
  );

  const resolveKingdomByQuery = (query: string) => {
    const npcs = kingdoms.filter((k) => !isHumanPlayerKingdomId(k.id));
    const norm = (s: string) =>
      s
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim();
    const q = norm(query);
    return (
      npcs.find((k) => k.id === query) ??
      npcs.find((k) => q && norm(k.name).includes(q)) ??
      npcs.find((k) => q && norm(k.kingName).includes(q)) ??
      npcs[0] ??
      null
    );
  };

  const executeLiveToolCalls = async (
    calls: LiveFunctionCall[],
    mpState: MultiplayerDuelState
  ): Promise<LiveToolExecResult[]> => {
    const results: LiveToolExecResult[] = [];
    for (const fc of calls) {
      const name = fc.name ?? '';
      const args = fc.args ?? {};
      const actorMode: 'J1' | 'J2' =
        args.actorMode === 'J2' || (mpState.active && mpState.activePlayer === 'J2' && args.actorMode !== 'J1')
          ? 'J2'
          : 'J1';

      if (name === 'command_troops') {
        const action = String(args.action ?? 'advance_troops');
        if (action === 'direct_command' || action === 'targeted_gather') {
          const objType = (
            action === 'targeted_gather'
              ? 'targeted-gather'
              : args.objectiveType === 'capture-stadium' ||
                  args.objectiveType === 'assault-kingdom' ||
                  args.objectiveType === 'targeted-gather' ||
                  args.objectiveType === 'fortify-dominion' ||
                  args.objectiveType === 'escorted-convoy' ||
                  args.objectiveType === 'claim-void-dones'
                ? args.objectiveType
                : 'assault-kingdom'
          ) as DirectObjectiveType;
          const allocTier = (
            args.allocationTier === 'base' ||
            args.allocationTier === 'optimo' ||
            args.allocationTier === 'tactico'
              ? args.allocationTier
              : 'tactico'
          ) as DirectAllocationTier;
          const targetRes = (typeof args.targetResource === 'string'
            ? args.targetResource
            : 'auQ') as ScientificResourceKey;
          const quota =
            typeof args.troopQuota === 'number' && args.troopQuota > 0
              ? Math.round(args.troopQuota)
              : 'ALL';
          let matchedTargetId: string | undefined;
          if (objType === 'assault-kingdom' || objType === 'escorted-convoy') {
            matchedTargetId = args.targetName
              ? resolveKingdomByQuery(String(args.targetName))?.id
              : kingdoms.find((k) => !isHumanPlayerKingdomId(k.id))?.id;
          } else if (objType === 'capture-stadium') {
            const qStad = String(args.targetName ?? '').toLowerCase();
            matchedTargetId =
              STADIUM_ARENAS_CATALOG.find((s) =>
                qStad ? s.name.toLowerCase().includes(qStad) : false
              )?.id ?? STADIUM_ARENAS_CATALOG[0]?.id;
          }
          const pkSlot = kingdoms.find((k) => k.id === getKingdomIdForSlot(actorMode));
          const slotUnits = characters.filter(
            (c) =>
              c.isAlive &&
              (actorMode === 'J2'
                ? c.kingdomId === PLAYER2_KINGDOM_ID || c.id.startsWith('j2-')
                : Boolean(c.isPlayerOwned))
          );
          const spec = buildDirectCommandSpec({
            objectiveType: objType,
            targetId: matchedTargetId,
            targetResource: targetRes,
            troopQuota: quota,
            allocationTier: allocTier,
            snapshot: {
              actorSlot: actorMode,
              resources: sciResources,
              donesBalance,
              playerCapital: pkSlot
                ? {
                    name: pkSlot.name,
                    x: pkSlot.centerX,
                    z: pkSlot.centerZ,
                    wallLevel: pkSlot.wallFortificationLevel,
                  }
                : null,
              playerUnitsCount: slotUnits.length,
              warriorsCount: slotUnits.filter((u) => u.profession === 'guerrero').length,
              buildersCount: slotUnits.filter((u) => u.profession === 'constructor' || u.profession === 'herrero').length,
              gatherersCount: slotUnits.filter((u) => u.profession === 'minero' || u.profession === 'lenador' || u.profession === 'recolector-dones').length,
              highRiskRoadsCount: roadNetworkStats.inactiveRoadsCount,
              unclaimedDonesCount: Math.max(0, 50 - collectedDonIds.length),
              kingdoms: kingdoms
                .filter((k) => !isHumanPlayerKingdomId(k.id))
                .map((k) => ({
                  id: k.id,
                  name: k.name,
                  x: k.centerX,
                  z: k.centerZ,
                  members: k.memberIds.length,
                  wallLevel: k.wallFortificationLevel,
                  score: k.kingdomScore,
                  diplomacy: kingdomDiplomacy[k.id]?.status ?? 'neutral',
                })),
              stadiums: STADIUM_ARENAS_CATALOG,
            },
          });
          const execRes = apiRef.current?.executeDirectStrategicCommand(spec);
          results.push({
            id: fc.id,
            name,
            response: {
              ok: Boolean(execRes?.ok),
              result: execRes?.ok
                ? `[${actorMode}] ${execRes.commandTitle}: ${execRes.impactAchieved} (Inversión: ${execRes.resourcesSpentLabel}).`
                : execRes?.impactAchieved ?? 'No se pudo ejecutar la orden directa.',
              scoreDelta: execRes?.ok ? 38 : 0,
            },
          });
        } else if (action === 'advance_troops') {
          const dist = Number(args.distanceMeters ?? 140);
          const dir = String(args.direction ?? 'frente');
          const res = apiRef.current?.advancePlayerTroops(dist, dir, actorMode);
          results.push({
            id: fc.id,
            name,
            response: {
              ok: Boolean(res),
              result: res
                ? `${actorMode}: ${res.movedCount} tropa(s) avanzaron ${dist}m hacia (${res.targetX}, ${res.targetZ}).`
                : 'Motor 3D preparando tropas.',
              aiReaction: res?.aiReaction,
              scoreDelta: 20,
            },
          });
        } else if (action === 'move_to') {
          const tx = Number(args.targetX ?? telemetry.x);
          const tz = Number(args.targetZ ?? telemetry.z);
          apiRef.current?.selectAllPlayerUnits();
          apiRef.current?.issueRtsMoveOrder(tx, tz);
          results.push({
            id: fc.id,
            name,
            response: {
              ok: true,
              result: `Tropas dirigidas a coordenadas (${Math.round(tx)}, ${Math.round(tz)}).`,
              scoreDelta: 15,
            },
          });
        } else if (action === 'attack_kingdom') {
          const targetName = String(args.targetName ?? 'Imperio');
          const intensity =
            args.intensity === 'vanguardia' ? 'vanguardia' : 'total';
          const res = apiRef.current?.attackKingdomByQuery(
            targetName,
            actorMode,
            intensity
          );
          results.push({
            id: fc.id,
            name,
            response: {
              ok: Boolean(res?.ok),
              result: res?.ok
                ? `${actorMode} lanzó ataque (${intensity}) con ${res.attackersCount} tropas contra ${res.kingdomName} en (${res.targetX}, ${res.targetZ}).`
                : `No se halló el reino ${targetName}.`,
              aiReaction: res?.aiReaction,
              scoreDelta: res?.scoreDelta ?? 35,
            },
          });
        } else if (action === 'attack_nearest') {
          const firstNpc = kingdoms.find((k) => !isHumanPlayerKingdomId(k.id));
          const res = apiRef.current?.attackKingdomByQuery(
            firstNpc?.name ?? 'Imperio',
            actorMode,
            'total'
          );
          results.push({
            id: fc.id,
            name,
            response: {
              ok: Boolean(res?.ok),
              result: res?.ok
                ? `[${actorMode}] ${res.attackersCount} tropas atacan al reino cercano ${res.kingdomName}.`
                : 'No hay reinos enemigos cercanos aún.',
              aiReaction: res?.aiReaction,
              scoreDelta: res?.scoreDelta ?? 30,
            },
          });
        } else if (action === 'gather_resources') {
          apiRef.current?.orderPlayerNodeGather(
            typeof args.nodeId === 'string' && args.nodeId !== 'ALL'
              ? args.nodeId
              : undefined,
            actorMode
          );
          results.push({
            id: fc.id,
            name,
            response: {
              ok: true,
              result: `[${actorMode}] Aliados enviados a extraer recursos y entregarlos en la Capital ${actorMode}.`,
              scoreDelta: 18,
            },
          });
        } else if (action === 'assign_guard') {
          const role = (
            args.guardRole === 'escolta-caravana' ||
            args.guardRole === 'reserva-capital' ||
            args.guardRole === 'libre'
              ? args.guardRole
              : 'patrulla-ruta'
          ) as GuardAssignment;
          const nodeId = typeof args.nodeId === 'string' ? args.nodeId : 'ALL';
          apiRef.current?.setGuardAssignment(nodeId, role);
          results.push({
            id: fc.id,
            name,
            response: {
              ok: true,
              result: `Guardias militares asignados a rol "${role}".`,
              aiReaction: 'Bandas de saqueadores evitan las rutas recién vigiladas.',
              scoreDelta: 22,
            },
          });
        } else if (action === 'global_skirmish') {
          apiRef.current?.triggerGlobalSkirmish();
          results.push({
            id: fc.id,
            name,
            response: {
              ok: true,
              result: 'Escaramuza táctica global activada entre reinos.',
              aiReaction: 'Los ejércitos NPC entran en estado de alerta de combate.',
              scoreDelta: 30,
            },
          });
        } else if (action === 'hadron_strike') {
          apiRef.current?.triggerHadronStrike();
          results.push({
            id: fc.id,
            name,
            response: {
              ok: true,
              result: 'Colisionador de Hadrones Táctico detonado sobre el sector actual.',
              scoreDelta: 35,
            },
          });
        } else if (action === 'repair_nanogels') {
          apiRef.current?.repairWithNanogels();
          results.push({
            id: fc.id,
            name,
            response: {
              ok: true,
              result: 'Nanogeles de memoria aplicados: tropas curadas al 100% HP.',
              scoreDelta: 15,
            },
          });
        } else if (action === 'delegate_stadium') {
          apiRef.current?.delegateStadiumOrder(
            getKingdomIdForSlot(actorMode),
            'ALL',
            STADIUM_ARENAS_CATALOG[0]?.id ?? 'estadio-1'
          );
          results.push({
            id: fc.id,
            name,
            response: {
              ok: true,
              result: `[${actorMode}] Escuadra enviada al Estadio para combatir por recursos y gloria.`,
              scoreDelta: 25,
            },
          });
        } else {
          results.push({
            id: fc.id,
            name,
            response: { ok: false, result: `Acción de tropas desconocida: ${action}` },
          });
        }
      } else if (name === 'market_and_purchases') {
        const action = String(args.action ?? 'buy_road_material');
        if (action === 'buy_road_material') {
          const rawItem = String(args.itemId ?? 'madera').toLowerCase();
          const qty = Math.max(1, Math.min(20, Math.round(Number(args.quantity ?? 1))));
          const catalogItem =
            CONSTRUCTION_MARKET_CATALOG.find(
              (m) =>
                m.id.toLowerCase() === rawItem ||
                m.name.toLowerCase().includes(rawItem) ||
                Object.keys(m.yields).some((k) => k.toLowerCase() === rawItem)
            ) ?? CONSTRUCTION_MARKET_CATALOG[0];

          if (roadNetworkStatsRef.current.marketConnected) {
            handleBuyRoadConstructionMaterial(catalogItem, qty);
            results.push({
              id: fc.id,
              name,
              response: {
                ok: true,
                result: `Comprado ${catalogItem.name} ×${qty} en Mercado Vial.`,
                scoreDelta: 20,
              },
            });
          } else {
            const targetKey = (Object.keys(catalogItem.yields)[0] ??
              'madera') as ScientificResourceKey;
            handleMarketTrade('auQ', targetKey, qty * 30);
            results.push({
              id: fc.id,
              name,
              response: {
                ok: true,
                result: `Compra directa ejecutada en Mercado Dinámico: Au-Q → ${targetKey.toUpperCase()} (lote ×${qty}).`,
                aiReaction: `La demanda global de ${targetKey.toUpperCase()} subió en el mercado.`,
                scoreDelta: 20,
              },
            });
          }
        } else if (action === 'market_swap') {
          const fromKey = (String(args.fromResource ?? 'auQ') as ScientificResourceKey);
          const toKey = (String(args.toResource ?? 'madera') as ScientificResourceKey);
          const qty = Math.max(10, Math.round(Number(args.quantity ?? 50)));
          handleMarketTrade(fromKey, toKey, qty);
          results.push({
            id: fc.id,
            name,
            response: {
              ok: true,
              result: `Intercambio de mercado ejecutado: ${qty} ${fromKey.toUpperCase()} → ${toKey.toUpperCase()}.`,
              aiReaction: 'Los precios del mercado se recalibraron por oferta y demanda.',
              scoreDelta: 18,
            },
          });
        } else if (action === 'list_surplus') {
          const key = (String(args.fromResource ?? 'madera') as ScientificResourceKey);
          const qty = Math.max(10, Math.round(Number(args.quantity ?? 50)));
          handleListUserMarketOffer(key, qty);
          results.push({
            id: fc.id,
            name,
            response: {
              ok: true,
              result: `Publicado lote de ${qty} ${key.toUpperCase()} para venta automática.`,
              scoreDelta: 15,
            },
          });
        } else if (action === 'dispatch_caravan') {
          const targetK = resolveKingdomByQuery(String(args.targetKingdom ?? ''));
          if (!targetK) {
            results.push({
              id: fc.id,
              name,
              response: {
                ok: false,
                result: 'No hay reinos externos en el mapa para enviar caravana.',
              },
            });
          } else {
            const resKey = (String(args.fromResource ?? 'madera') as ScientificResourceKey);
            const qty = Math.max(10, Math.min(1000, Math.round(Number(args.quantity ?? 50))));
            const kind =
              args.contractKind === 'venta-simple'
                ? 'venta-simple'
                : 'tratado-comercial';
            const routeMode = args.routeMode === 'manual' ? 'manual' : 'auto';
            const escortTier = (
              args.escortTier === 'escolta-elite' || args.escortTier === 'sin-escolta'
                ? args.escortTier
                : 'guardia-vial'
            ) as TollEscortTier;
            apiRef.current?.dispatchTradeContract({
              kind,
              targetKingdomId: targetK.id,
              resourceKey: resKey,
              amount: qty,
              routeMode,
              tollEscortTier: escortTier,
            });
            results.push({
              id: fc.id,
              name,
              response: {
                ok: true,
                result: `Caravana física (${kind}) con ${qty} ${resKey.toUpperCase()} despachada hacia ${targetK.name} (${escortTier}).`,
                aiReaction: `${targetK.name} espera la entrega mientras patrullas hostiles vigilan el corredor.`,
                scoreDelta: 28,
              },
            });
          }
        } else if (action === 'craft_weapon') {
          const tier = Math.max(1, Math.min(10, Math.round(Number(args.weaponTier ?? 1))));
          handleCraftWeapon(tier);
          results.push({
            id: fc.id,
            name,
            response: {
              ok: true,
              result: `Arma científica Nivel ${tier} procesada para Mi Reino.`,
              scoreDelta: 22,
            },
          });
        } else if (action === 'buy_bank_node') {
          const q = String(args.itemId ?? '').toLowerCase();
          const bankSpec =
            BANK_PURCHASABLE_NODES.find(
              (b) => b.id.toLowerCase() === q || b.name.toLowerCase().includes(q)
            ) ?? BANK_PURCHASABLE_NODES[0];
          handleBuyBankNode(bankSpec);
          results.push({
            id: fc.id,
            name,
            response: {
              ok: true,
              result: `Contratación solicitada: ${bankSpec.name} (${bankSpec.bankLabel}, ${bankSpec.coinCost} Monedas Paz).`,
              scoreDelta: 30,
            },
          });
        } else if (action === 'buy_banco_paz_diploma') {
          handleBuyBancoPazDiploma();
          results.push({
            id: fc.id,
            name,
            response: {
              ok: true,
              result: 'Compra del Diploma Turístico en Banco Paz (100 dones) procesada.',
              scoreDelta: 35,
            },
          });
        } else if (action === 'mint_paz_coins') {
          const qty = Math.max(1, Math.min(500, Math.round(Number(args.quantity ?? 5))));
          handleMintPazCoins(qty);
          results.push({
            id: fc.id,
            name,
            response: {
              ok: true,
              result: `Acuñadas ${qty} Monedas Paz en Banco Paz.`,
              scoreDelta: 15,
            },
          });
        } else if (action === 'buy_floating_city') {
          const spot = apiRef.current?.getCameraLookSpot() ?? { x: telemetry.x, z: telemetry.z };
          const x = typeof args.x === 'number' ? args.x : spot.x;
          const z = typeof args.z === 'number' ? args.z : spot.z;
          const ok = buyAndPlacePlayerFloatingCityRef.current(x, z);
          results.push({
            id: fc.id,
            name,
            response: {
              ok,
              result: ok
                ? `Ciudad Flotante comprada y ubicada en (${Math.round(x)}, ${Math.round(z)}).`
                : 'Fondos insuficientes o límite alcanzado para Ciudad Flotante (100,000 dones + 200,000 c/recurso).',
              scoreDelta: ok ? 60 : 0,
            },
          });
        } else {
          results.push({
            id: fc.id,
            name,
            response: { ok: false, result: `Acción de mercado desconocida: ${action}` },
          });
        }
      } else if (name === 'kingdom_and_infrastructure') {
        const action = String(args.action ?? 'auto_arrange');
        if (action === 'build_structure') {
          const kind = (
            args.structureKind === 'equipo-mejoras-armas' ||
            args.structureKind === 'recoleccion-pura' ||
            args.structureKind === 'carretera' ||
            args.structureKind === 'embajada'
              ? args.structureKind
              : 'mercado'
          ) as MainStructureKind | 'embajada' | 'carretera';
          apiRef.current?.buildPlayerStructure(
            kind,
            typeof args.x === 'number' ? args.x : undefined,
            typeof args.z === 'number' ? args.z : undefined,
            actorMode
          );
          results.push({
            id: fc.id,
            name,
            response: {
              ok: true,
              result: `Estructura "${kind}" construida (${actorMode}).`,
              scoreDelta: 24,
            },
          });
        } else if (action === 'auto_arrange') {
          apiRef.current?.autoArrangePlayerKingdom(actorMode);
          results.push({
            id: fc.id,
            name,
            response: {
              ok: true,
              result: `Estructuras de Capital ${actorMode} ordenadas alrededor de su fortaleza.`,
              scoreDelta: 15,
            },
          });
        } else if (action === 'connect_road') {
          apiRef.current?.connectRoadToNearest();
          results.push({
            id: fc.id,
            name,
            response: {
              ok: true,
              result: 'Tramo de carretera con peaje enlazado hacia el nodo/reino más cercano.',
              scoreDelta: 20,
            },
          });
        } else if (action === 'fortify_wall') {
          apiRef.current?.fortifyPlayerKingdomWall(actorMode);
          results.push({
            id: fc.id,
            name,
            response: {
              ok: true,
              result: `Muralla de ${actorMode === 'J2' ? 'Capital J2 (Bastión Ámbar)' : 'Capital J1 (Mi Reino)'} fortificada.`,
              aiReaction: 'Los reinos vecinos detectan mayor defensa perimetral.',
              scoreDelta: 25,
            },
          });
        } else if (action === 'repair_wall') {
          apiRef.current?.repairPlayerKingdomWall(actorMode);
          results.push({
            id: fc.id,
            name,
            response: { ok: true, result: `Muralla de Capital ${actorMode} reparada.`, scoreDelta: 15 },
          });
        } else if (action === 'locate_kingdom') {
          const locSlot: 'J1' | 'J2' =
            args.targetPlayer === 'J2' ? 'J2' : args.targetPlayer === 'J1' ? 'J1' : actorMode;
          if (locSlot === 'J2' && !mpState.active) {
            liveSessionRef.current?.startMultiplayerDuel();
          }
          apiRef.current?.autoLocatePlayerKingdom(locSlot);
          results.push({
            id: fc.id,
            name,
            response: {
              ok: true,
              result: `Capital ${locSlot} ubicada en zona despejada.`,
              scoreDelta: 20,
            },
          });
        } else if (action === 'focus_capital') {
          const focSlot: 'J1' | 'J2' =
            args.targetPlayer === 'J2' ? 'J2' : args.targetPlayer === 'J1' ? 'J1' : actorMode;
          const ok = apiRef.current?.focusPlayerCapital(focSlot) ?? false;
          results.push({
            id: fc.id,
            name,
            response: {
              ok,
              result: ok
                ? `Cámara centrada en Capital ${focSlot}.`
                : `La Capital ${focSlot} aún no está fundada; ubícala en el mapa primero.`,
              scoreDelta: ok ? 10 : 0,
            },
          });
        } else if (action === 'spawn_node') {
          apiRef.current?.spawnPlayerRandomNode(
            typeof args.profession === 'string'
              ? (args.profession as NodeProfessionKey)
              : undefined,
            actorMode
          );
          results.push({
            id: fc.id,
            name,
            response: { ok: true, result: `Nuevo nodo aliado reclutado (${actorMode}).`, scoreDelta: 18 },
          });
        } else if (action === 'spawn_ai_kingdoms') {
          const cnt = Math.max(2, Math.min(10, Math.round(Number(args.kingdomCount ?? 6))));
          apiRef.current?.startRandomKingdomsWorld(cnt, 48);
          results.push({
            id: fc.id,
            name,
            response: {
              ok: true,
              result: `Generados ${cnt} reinos NPCs con IA autónoma en el mapa.`,
              aiReaction: 'Nuevos monarcas establecen fronteras y rutas en el continente.',
              scoreDelta: 25,
            },
          });
        } else if (action === 'form_kingdom') {
          apiRef.current?.formKingdomNow();
          results.push({
            id: fc.id,
            name,
            response: { ok: true, result: 'Fundación de reino ejecutada con coalición libre.', scoreDelta: 25 },
          });
        } else if (action === 'deploy_vehicle') {
          const fac = (
            args.vehicleFaction === 'expreso-paz' ||
            args.vehicleFaction === 'convoy-fe' ||
            args.vehicleFaction === 'unidad-central'
              ? args.vehicleFaction
              : 'caravana-munddi'
          ) as VehicleFactionId;
          apiRef.current?.deployPlayerVehicle(fac, actorMode);
          results.push({
            id: fc.id,
            name,
            response: { ok: true, result: `Vehículo "${fac}" desplegado para ${actorMode}.`, scoreDelta: 22 },
          });
        } else if (action === 'set_toll_policy') {
          const pol = (
            args.tollPolicy === 'libre' || args.tollPolicy === 'estricto'
              ? args.tollPolicy
              : 'estandar'
          ) as TollFeePolicy;
          setTollFeePolicy(pol);
          results.push({
            id: fc.id,
            name,
            response: { ok: true, result: `Política de peaje fijada en "${pol}".`, scoreDelta: 12 },
          });
        } else if (action === 'set_toll_escort') {
          const esc = (
            args.escortTier === 'sin-escolta' || args.escortTier === 'escolta-elite'
              ? args.escortTier
              : 'guardia-vial'
          ) as TollEscortTier;
          setTollEscortTier(esc);
          results.push({
            id: fc.id,
            name,
            response: { ok: true, result: `Escolta de peaje establecida en "${esc}".`, scoreDelta: 12 },
          });
        } else if (action === 'set_trade_route_mode') {
          const rm = args.routeMode === 'manual' ? 'manual' : 'auto';
          setTradeRouteMode(rm);
          results.push({
            id: fc.id,
            name,
            response: { ok: true, result: `Modo de ruta de caravanas cambiado a "${rm}".`, scoreDelta: 10 },
          });
        } else {
          results.push({
            id: fc.id,
            name,
            response: { ok: false, result: `Acción de infraestructura desconocida: ${action}` },
          });
        }
      } else if (name === 'set_kingdom_diplomacy') {
        const targetK = resolveKingdomByQuery(String(args.targetKingdom ?? ''));
        const st = (
          args.status === 'guerra' || args.status === 'paz' ? args.status : 'neutral'
        ) as KingdomDiplomacyStatus;
        if (!targetK) {
          results.push({
            id: fc.id,
            name,
            response: { ok: false, result: 'No se encontró el reino objetivo.' },
          });
        } else {
          apiRef.current?.setKingdomDiplomacyStatus(targetK.id, st);
          results.push({
            id: fc.id,
            name,
            response: {
              ok: true,
              result: `Diplomacia con ${targetK.name} cambiada a ${st.toUpperCase()}.`,
              aiReaction:
                st === 'guerra'
                  ? `${targetK.name} activa patrullas defensivas contra Mi Reino.`
                  : st === 'paz'
                    ? `${targetK.name} abre sus puertas a caravanas comerciales.`
                    : `${targetK.name} mantiene postura neutral vigilante.`,
              scoreDelta: 20,
            },
          });
        }
      } else if (name === 'control_camera_and_ui') {
        const action = String(args.action ?? 'teleport');
        if (action === 'teleport') {
          const x = Number(args.x ?? 0);
          const z = Number(args.z ?? 0);
          const lbl = String(args.label ?? `${Math.round(x)}, ${Math.round(z)}`);
          minimapPingRef.current = { x, z, expiresAt: performance.now() + 2600 };
          apiRef.current?.teleportTo(x, z, 38);
          results.push({
            id: fc.id,
            name,
            response: { ok: true, result: `Cámara teletransportada a ${lbl} (${Math.round(x)}, ${Math.round(z)}).` },
          });
        } else if (action === 'camera_style') {
          const st = (
            args.cameraStyle === 'primera-persona' || args.cameraStyle === 'cenital-edicion'
              ? args.cameraStyle
              : 'tactica-orbital'
          ) as CameraStyleId;
          apiRef.current?.setCameraStyle(st);
          results.push({
            id: fc.id,
            name,
            response: { ok: true, result: `Estilo de cámara cambiado a ${st}.` },
          });
        } else if (action === 'sky_preset') {
          const sky = String(args.skyPreset ?? 'dia-despejado') as SkyPresetId;
          setSkyPreset(sky);
          apiRef.current?.applySky(sky);
          results.push({
            id: fc.id,
            name,
            response: { ok: true, result: `Cielo cambiado a ${sky}.` },
          });
        } else if (action === 'sim_pause') {
          setSimPaused(true);
          results.push({ id: fc.id, name, response: { ok: true, result: 'Simulación pausada.' } });
        } else if (action === 'sim_resume') {
          setSimPaused(false);
          results.push({ id: fc.id, name, response: { ok: true, result: 'Simulación reanudada.' } });
        } else if (action === 'sim_speed') {
          const spd = Number(args.simSpeed ?? 2);
          const valid: 1 | 2 | 4 = spd >= 4 ? 4 : spd >= 2 ? 2 : 1;
          setSimSpeed(valid);
          results.push({ id: fc.id, name, response: { ok: true, result: `Velocidad de simulación ajustada a ${valid}×.` } });
        } else if (action === 'open_drawer') {
          const tab = String(args.drawerTab ?? 'reino');
          const sub = typeof args.subTab === 'string' ? args.subTab : undefined;
          const legacyMap: Record<string, { menu: UnifiedMenuId; sub: string }> = {
            'mi-reino': { menu: 'reino', sub: sub || 'capital' },
            mercados: { menu: 'economia', sub: 'mercados' },
            global: { menu: 'mundo', sub: 'reinos' },
            reinos: { menu: 'mundo', sub: 'reinos' },
            'carreteras-peajes': { menu: 'economia', sub: 'carreteras' },
            estadios: { menu: 'estadios', sub: sub || 'arenas' },
            'guia-personal': { menu: 'ia-voz', sub: 'guia-live' },
            nodos: { menu: 'inicio', sub: 'unidades' },
            pensamientos: { menu: 'inicio', sub: 'pensamientos' },
            competencia: { menu: 'inicio', sub: 'competencia' },
            entorno: { menu: 'sistema', sub: 'mapa-vista' },
            cronicas: { menu: 'mundo', sub: 'cronicas' },
            bitacora: { menu: 'sistema', sub: 'bitacora' },
            lore: { menu: 'sistema', sub: 'lore' },
            codice: { menu: 'sistema', sub: 'codice' },
            muros: { menu: 'reino', sub: 'muros-obras' },
          };
          const mapped = legacyMap[tab] ?? { menu: 'inicio' as UnifiedMenuId, sub: 'resumen' };
          navigateUnifiedMenu(mapped.menu, mapped.sub, `Abierto por voz: ${mapped.menu}`);
          results.push({ id: fc.id, name, response: { ok: true, result: `Menú unificado abierto en "${mapped.menu} → ${mapped.sub}".` } });
        } else if (action === 'close_drawer') {
          setUnifiedMenuOpen(false);
          results.push({ id: fc.id, name, response: { ok: true, result: 'Menú unificado cerrado.' } });
        } else if (action === 'quantum_mode') {
          const qm = String(args.quantumMode ?? 'auto-cuantico') as QuantumQualityMode;
          setQuantumMode(qm);
          apiRef.current?.setQuantumMode(qm);
          results.push({ id: fc.id, name, response: { ok: true, result: `Modo cuántico: ${qm}.` } });
        } else if (action === 'zoom') {
          const zf = Number(args.zoomFactor ?? 0.72);
          apiRef.current?.adjustZoom(zf);
          results.push({ id: fc.id, name, response: { ok: true, result: 'Zoom ajustado.' } });
        } else {
          results.push({ id: fc.id, name, response: { ok: false, result: `Acción de UI desconocida: ${action}` } });
        }
      } else if (name === 'multiplayer_turn_control') {
        const action = String(args.action ?? 'next_turn');
        const ctrl = liveSessionRef.current;
        if (action === 'start_duel') {
          navigateUnifiedMenu('ia-voz', 'voz-duelo', 'Duelo Multijugador Local 2J iniciado');
          ctrl?.startMultiplayerDuel(
            typeof args.player1Name === 'string' ? args.player1Name : undefined,
            typeof args.player2Name === 'string' ? args.player2Name : undefined
          );
          results.push({
            id: fc.id,
            name,
            response: { ok: true, result: 'Duelo multijugador local por turnos iniciado. Turno de Jugador 1.' },
          });
        } else if (action === 'select_player') {
          const tp: 'J1' | 'J2' = args.targetPlayer === 'J2' ? 'J2' : 'J1';
          if (!mpState.active) {
            ctrl?.startMultiplayerDuel();
          }
          ctrl?.selectMultiplayerPlayer(tp, false);
          activeDuelPlayerRef.current = tp;
          const focused = apiRef.current?.focusPlayerCapital(tp) ?? false;
          results.push({
            id: fc.id,
            name,
            response: {
              ok: true,
              result: `Jugador activo cambiado a ${mpState.playerNames[tp]} (${tp})${focused ? ' · Cámara en su Capital.' : '.'}`,
            },
          });
        } else if (action === 'focus_capital') {
          const tp: 'J1' | 'J2' =
            args.targetPlayer === 'J2'
              ? 'J2'
              : args.targetPlayer === 'J1'
                ? 'J1'
                : mpState.activePlayer;
          const focused = apiRef.current?.focusPlayerCapital(tp) ?? false;
          results.push({
            id: fc.id,
            name,
            response: {
              ok: focused,
              result: focused
                ? `Cámara enfocada en la Capital de ${mpState.playerNames[tp]} (${tp}).`
                : `La Capital de ${tp} aún no está ubicada en el mapa.`,
            },
          });
        } else if (action === 'next_turn') {
          const summary =
            typeof args.summary === 'string' ? args.summary : undefined;
          const aiReaction =
            typeof args.aiReaction === 'string' ? args.aiReaction : undefined;
          if (typeof args.scoreDelta === 'number' && args.scoreDelta > 0 && summary) {
            ctrl?.recordTurnOutcome(
              mpState.activePlayer,
              summary,
              aiReaction ?? 'El mundo se adapta al movimiento.',
              args.scoreDelta
            );
          }
          ctrl?.passMultiplayerTurn(summary, aiReaction, false);
          const nextPlayer: 'J1' | 'J2' = mpState.activePlayer === 'J1' ? 'J2' : 'J1';
          activeDuelPlayerRef.current = nextPlayer;
          apiRef.current?.focusPlayerCapital(nextPlayer);
          results.push({
            id: fc.id,
            name,
            response: {
              ok: true,
              result: `Turno pasado a ${mpState.playerNames[nextPlayer]} (${nextPlayer}) y cámara centrada en su Capital.`,
            },
          });
        } else if (action === 'end_duel') {
          ctrl?.stopMultiplayerDuel();
          activeDuelPlayerRef.current = 'J1';
          results.push({
            id: fc.id,
            name,
            response: {
              ok: true,
              result: `Duelo finalizado. Marcador: ${mpState.playerNames.J1} ${mpState.scores.J1} vs ${mpState.playerNames.J2} ${mpState.scores.J2}.`,
            },
          });
        } else {
          results.push({
            id: fc.id,
            name,
            response: {
              ok: true,
              result: `Marcador actual (Ronda ${mpState.round}): ${mpState.playerNames.J1} ${mpState.scores.J1} pts · ${mpState.playerNames.J2} ${mpState.scores.J2} pts.`,
            },
          });
        }
      } else {
        results.push({
          id: fc.id,
          name,
          response: { ok: false, result: `Herramienta no reconocida: ${name}` },
        });
      }
    }
    return results;
  };

  const advanceLiveMapSweep = ({
    stepIndex,
    moveCamera,
  }: {
    stepIndex: number;
    moveCamera: boolean;
  }): SweepWaypointReport | null => {
    const aliveChars = characters.filter((c) => c.isAlive);
    const alliedChars = aliveChars.filter((c) => c.isPlayerOwned);
    const pk = kingdoms.find((k) => k.id === PLAYER_KINGDOM_ID) ?? null;
    const pk2 = kingdoms.find((k) => k.id === PLAYER2_KINGDOM_ID) ?? null;
    const npcs = kingdoms.filter((k) => !isHumanPlayerKingdomId(k.id));
    const activeCaravans = tradeContracts.filter((t) => t.status === 'en-transito').length;
    const recentThought = dialogueThoughts[0]
      ? `${dialogueThoughts[0].nodeAName}: "${dialogueThoughts[0].innerThoughtA.slice(0, 90)}"`
      : undefined;

    type CandidateStop = {
      kind: SweepWaypointReport['sectorKind'];
      label: string;
      x: number;
      z: number;
      camDist: number;
      camHeight: number;
      summary: string;
      alert?: string;
    };

    const stops: CandidateStop[] = [];

    if (pk) {
      stops.push({
        kind: 'capital-j1',
        label: `Capital J1 · ${pk.name}`,
        x: pk.centerX,
        z: pk.centerZ,
        camDist: 72,
        camHeight: 54,
        summary: `Cúpula Cristalina Cyan de tu reino con ${alliedChars.length} tropas aliadas activas, muralla Nv.${pk.wallFortificationLevel}, ${Math.round(sciResources.auQ).toLocaleString('es-ES')} Au-Q, ${donesBalance} Dones y ${activeCaravans} caravanas en tránsito.`,
        alert:
          pk.wallFortificationLevel < 2
            ? 'Murallas aún bajas en la capital: conviene reforzar.'
            : undefined,
      });
    }

    if (pk2) {
      const j2Units = aliveChars.filter(
        (c) => c.kingdomId === PLAYER2_KINGDOM_ID || c.id.startsWith('j2-')
      ).length;
      stops.push({
        kind: 'capital-j2',
        label: `Capital J2 · ${pk2.name}`,
        x: pk2.centerX,
        z: pk2.centerZ,
        camDist: 76,
        camHeight: 58,
        summary: `Ciudadela Bastión Ámbar del Jugador 2 con ${j2Units} tropas activas y muralla Nv.${pk2.wallFortificationLevel}.`,
      });
    }

    // Prioritize kingdoms at war first, then strongest/most active NPCs
    const sortedNpcs = [...npcs].sort((a, b) => {
      const aw = kingdomDiplomacy[a.id]?.status === 'guerra' ? 1 : 0;
      const bw = kingdomDiplomacy[b.id]?.status === 'guerra' ? 1 : 0;
      if (aw !== bw) return bw - aw;
      return b.memberIds.length - a.memberIds.length;
    });
    for (const k of sortedNpcs.slice(0, 6)) {
      const dip = kingdomDiplomacy[k.id]?.status ?? 'neutral';
      stops.push({
        kind: 'reino-npc',
        label: `${k.name} (${dip.toUpperCase()})`,
        x: k.centerX,
        z: k.centerZ,
        camDist: 86,
        camHeight: 62,
        summary: `Reino ${k.playStyle} gobernado por ${k.kingName} con ${k.memberIds.length} miembros, muralla Nv.${k.wallFortificationLevel}, postura ${dip}, ataque ${k.attackPct}% y recolección ${k.gatheringPct}%.`,
        alert:
          dip === 'guerra'
            ? `Frente abierto en guerra contra ${k.name}.`
            : undefined,
      });
    }

    // Add featured rotating stadiums
    const stadiumOffset = Math.floor(stepIndex / Math.max(1, stops.length + 3)) % Math.max(1, FULL_STADIUM_CATALOG.length);
    for (let si = 0; si < Math.min(3, FULL_STADIUM_CATALOG.length); si += 1) {
      const st = FULL_STADIUM_CATALOG[(stadiumOffset + si) % FULL_STADIUM_CATALOG.length];
      stops.push({
        kind: 'estadio',
        label: st.name,
        x: st.x,
        z: st.z,
        camDist: 98,
        camHeight: 68,
        summary: `Coliseo Nv.${st.tier} (${st.style}) defendido por ${st.guardianName} (${st.guardianHp} HP, ${st.guardianAtk} ATK). Premio base: +${st.rewards.auQ} Au-Q.`,
      });
    }

    // Floating city landmark if deployed
    if (floatingCities.length > 0) {
      const fc = floatingCities[stepIndex % floatingCities.length];
      stops.push({
        kind: 'ciudad-flotante',
        label: `Ciudad Flotante · ${fc.name}`,
        x: fc.x,
        z: fc.z,
        camDist: 108,
        camHeight: 82,
        summary: `Metrópoli aérea soberana sobre (${Math.round(fc.x)}, ${Math.round(fc.z)}) dominando rutas comerciales desde el cielo.`,
      });
    }

    // Active squad cluster highlight
    if (alliedChars.length > 0) {
      const focusUnit = alliedChars[stepIndex % alliedChars.length];
      stops.push({
        kind: 'unidades',
        label: `Escuadra · ${focusUnit.name}`,
        x: focusUnit.x,
        z: focusUnit.z,
        camDist: 44,
        camHeight: 28,
        summary: `Unidad aliada ${focusUnit.name} (${focusUnit.profession}, guardia: ${focusUnit.guardAssignment || 'libre'}) con ${focusUnit.hp}/${focusUnit.maxHp} HP operando en (${Math.round(focusUnit.x)}, ${Math.round(focusUnit.z)}).`,
      });
    }

    if (stops.length === 0) {
      stops.push({
        kind: 'panorama',
        label: 'Vista panorámica',
        x: telemetry.x,
        z: telemetry.z,
        camDist: 0,
        camHeight: 45,
        summary: `Panorama actual del mapa en (${telemetry.x}, ${telemetry.z}) con ${aliveChars.length} nodos activos, ${kingdoms.length} reinos y ${activeCaravans} caravanas en movimiento.`,
      });
    }

    const totalSectors = stops.length;
    const chosen = moveCamera
      ? stops[stepIndex % totalSectors]
      : {
          kind: 'panorama' as const,
          label: `Sector libre (${telemetry.x}, ${telemetry.z})`,
          x: telemetry.x,
          z: telemetry.z,
          camDist: 0,
          camHeight: 0,
          summary: `Cámara libre del jugador en (${telemetry.x}, ${telemetry.z}). Hay ${aliveChars.length} nodos activos, ${kingdoms.length} reinos y ${activeCaravans} caravanas en tránsito.`,
        };

    if (moveCamera && chosen.camDist > 0) {
      const orbitAng = ((stepIndex * 1.15) % (Math.PI * 2));
      const camX = chosen.x + Math.cos(orbitAng) * chosen.camDist;
      const camZ = chosen.z + Math.sin(orbitAng) * chosen.camDist;
      apiRef.current?.glideCameraToSweepTarget(
        camX,
        camZ,
        chosen.camHeight,
        chosen.x,
        chosen.z
      );
    }

    const radius = moveCamera ? 240 : 320;
    const nearbyKingdoms = npcs
      .map((k) => ({
        name: k.name,
        king: k.kingName,
        diplomacy: kingdomDiplomacy[k.id]?.status ?? 'neutral',
        members: k.memberIds.length,
        wallLevel: k.wallFortificationLevel,
        distanceM: Math.round(Math.hypot(k.centerX - chosen.x, k.centerZ - chosen.z)),
      }))
      .sort((a, b) => a.distanceM - b.distanceM)
      .slice(0, 3);

    const nearbyUnits = aliveChars
      .map((u) => ({
        u,
        d: Math.hypot(u.x - chosen.x, u.z - chosen.z),
      }))
      .sort((a, b) => a.d - b.d)
      .filter((item) => item.d <= radius || !moveCamera)
      .slice(0, 5)
      .map(({ u }) => ({
        name: u.name,
        profession: u.profession,
        hp: `${u.hp}/${u.maxHp}`,
        owner: u.isPlayerOwned ? 'Aliado J1' : u.kingdomId === PLAYER2_KINGDOM_ID ? 'J2' : 'NPC',
        guard: u.guardAssignment || 'libre',
      }));

    const nearbyStadiums = FULL_STADIUM_CATALOG
      .map((st) => ({
        st,
        d: Math.hypot(st.x - chosen.x, st.z - chosen.z),
      }))
      .sort((a, b) => a.d - b.d)
      .slice(0, 2)
      .map(({ st }) => ({
        name: st.name,
        tier: st.tier,
        guardian: st.guardianName,
        rewardAuQ: st.rewards.auQ,
      }));

    return {
      sectorIndex: moveCamera ? stepIndex % totalSectors : 0,
      totalSectors,
      sectorKind: chosen.kind,
      sectorLabel: chosen.label,
      x: Math.round(chosen.x),
      z: Math.round(chosen.z),
      summary: chosen.summary,
      alert: chosen.alert,
      nearbyKingdoms,
      nearbyUnits,
      nearbyStadiums,
      activeCaravans,
      recentThought,
    };
  };

  const liveSession = useGeminiLiveSession({
    getWorldSnapshot: getFullLiveWorldSnapshot,
    onExecuteToolCalls: executeLiveToolCalls,
    onAdvanceMapSweep: advanceLiveMapSweep,
  });
  liveSessionRef.current = liveSession;
  activeDuelPlayerRef.current = liveSession.multiplayer.active
    ? liveSession.multiplayer.activePlayer
    : 'J1';

  const getMinimapWorldCoords = (
    e: React.MouseEvent<HTMLCanvasElement>
  ): { x: number; z: number } => {
    const rect = e.currentTarget.getBoundingClientRect();
    const u = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const v = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    const worldSize = getWorldSize();
    const worldHalf = getWorldHalf();
    return {
      x: Math.round(u * worldSize - worldHalf),
      z: Math.round(v * worldSize - worldHalf),
    };
  };

  const handleMinimapClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const { x: tx, z: tz } = getMinimapWorldCoords(e);
    setFollowingNodeId(null);
    minimapPingRef.current = {
      x: tx,
      z: tz,
      expiresAt: performance.now() + 1800,
    };
    apiRef.current?.teleportTo(tx, tz, 42);
    onAppendLog(
      `Minimapa: cámara redirigida a (${tx}, ${tz}) en Piara: Dimensión.`,
      'info'
    );
  };

  const renderThoughtsPanel = (compact = false) => (
    <div className="flex flex-col gap-3 text-xs">
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-2 font-display text-sm font-bold text-violet-200">
          <BrainCircuit className="h-4 w-4 text-violet-400" />
          <span>Lectura de Pensamientos al Dialogar</span>
        </span>
        <span className="font-mono text-[11px] text-violet-300 tabular-nums">
          {dialogueThoughts.length} registros
        </span>
      </div>

      {dialogueThoughts.length === 0 ? (
        <div className="rounded-xl border border-slate-800 bg-[#050a14] p-4 text-[11px] leading-relaxed text-slate-400">
          Los nodos conversan libremente para formar alianzas (9+ nodos fundan un Reino) o detectar rivales. Aquí verás sus diálogos y pensamientos internos.
        </div>
      ) : (
        <div
          className={`sci-scroll overflow-y-auto rounded-xl border border-slate-800 bg-[#050a14] divide-y divide-slate-800/75 ${
            compact ? 'max-h-[260px]' : 'max-h-[380px]'
          }`}
        >
          {dialogueThoughts.map((d) => {
            const bankA = getBankSpec(d.bankAId);
            const bankB = getBankSpec(d.bankBId);
            return (
              <div
                key={d.id}
                className="p-3.5 text-[11px]"
              >
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5 font-semibold">
                    <span style={{ color: bankA.accentCss }}>
                      {d.nodeAName} #{d.cardA}
                    </span>
                    <span className="text-slate-500">↔</span>
                    <span style={{ color: bankB.accentCss }}>
                      {d.nodeBName} #{d.cardB}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[11px] font-semibold uppercase tracking-wide ${
                        d.verdict === 'aliado'
                          ? 'text-emerald-300'
                          : 'text-rose-300'
                      }`}
                    >
                      {d.verdict === 'aliado' ? 'Aliados' : 'Posible rival'}
                    </span>
                    <button
                      type="button"
                      onClick={() => apiRef.current?.teleportTo(d.x, d.z, 18)}
                      className="rounded-md border border-cyan-500/45 bg-cyan-950/60 px-2 py-0.5 font-mono text-[10px] text-cyan-200 hover:bg-cyan-900/70 tabular-nums cursor-pointer"
                    >
                      ({d.x}, {d.z})
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-1 text-slate-200 leading-relaxed">
                  <div>{d.lineA}</div>
                  <div>{d.lineB}</div>
                </div>

                <div className="mt-2.5 grid gap-2 border-t border-slate-800/70 pt-2 sm:grid-cols-2">
                  <div className="text-[11px] text-violet-200">
                    <span className="font-semibold text-violet-300">
                      {d.nodeAName}:
                    </span>{' '}
                    <span className="italic">&ldquo;{d.innerThoughtA}&rdquo;</span>
                  </div>
                  <div className="text-[11px] text-violet-200">
                    <span className="font-semibold text-violet-300">
                      {d.nodeBName}:
                    </span>{' '}
                    <span className="italic">&ldquo;{d.innerThoughtB}&rdquo;</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  const renderCompetitionPanel = (compact = false) => (
    <div className="flex flex-col gap-4 text-xs">
      <div className="grid grid-cols-1 divide-y divide-slate-800 rounded-xl border border-slate-800 bg-[#050a14] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {bankStandings.map((bs, idx) => (
          <div
            key={bs.bankId}
            className="px-3.5 py-2.5"
          >
            <div className="flex items-center justify-between text-xs font-semibold">
              <span style={{ color: bs.accentCss }}>
                #{idx + 1} {bs.name}
              </span>
              <span className="font-mono text-slate-100 tabular-nums">
                {bs.totalScore} pts
              </span>
            </div>
            <div className="mt-1 flex items-center justify-between font-mono text-[10px] text-slate-400 tabular-nums">
              <span>{bs.nodes} nod.</span>
              <span>{bs.wins} vic.</span>
              <span>{bs.structures} obr.</span>
              <span>{bs.techs} tec.</span>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {(
          [
            ['global', 'Global'],
            ['combate', 'Combate'],
            ['dones', 'Dones'],
            ['construccion', 'Construcción'],
            ['economia', 'Economía'],
            ['ciencia', 'Ciencia'],
          ] as [CompetitionDomain, string][]
        ).map(([k, lbl]) => (
          <button
            key={k}
            type="button"
            onClick={() => setCompDomain(k)}
            className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
              compDomain === k
                ? 'border-amber-400/80 bg-amber-950/70 text-amber-100'
                : 'border-slate-800 bg-[#050a14] text-slate-400 hover:text-slate-200'
            }`}
          >
            {lbl}
          </button>
        ))}
      </div>

      <div
        className={`sci-scroll overflow-y-auto rounded-xl border border-slate-800 bg-[#050a14] ${
          compact ? 'max-h-[220px]' : 'max-h-[340px]'
        }`}
      >
        <table className="w-full text-left text-[11px]">
          <thead className="sticky top-0 border-b border-slate-800 bg-[#091224] text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            <tr>
              <th className="px-3 py-2">#</th>
              <th className="px-2 py-2">Nodo · Rango</th>
              <th className="px-2 py-2">Vic</th>
              <th className="px-2 py-2">Dones</th>
              <th className="px-2 py-2">Obras</th>
              <th className="px-2 py-2">Puntos</th>
              <th className="px-3 py-2 text-right">Sector</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {sortedCompetitors.slice(0, 18).map((c, idx) => (
              <tr
                key={c.id}
                className="hover:bg-slate-900/45"
              >
                <td className="px-3 py-2 font-mono font-bold text-slate-400 tabular-nums">
                  {idx + 1}
                </td>
                <td className="px-2 py-2">
                  <div className="flex items-center gap-1.5 font-semibold text-slate-100">
                    <span
                      className="inline-block h-2 w-2 rounded-full shrink-0"
                      style={{ backgroundColor: c.accentCss }}
                    />
                    <span>{c.name}</span>
                    <span className="font-mono text-[10px] text-slate-400">
                      #{c.cardNumber}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {getProfessionSpec(c.profession).shortLabel} ·{' '}
                    {c.kingdomName ?? 'Independiente'}
                  </div>
                </td>
                <td className="px-2 py-2 font-mono text-rose-300 tabular-nums">
                  {c.combatWins}
                </td>
                <td className="px-2 py-2 font-mono text-emerald-300 tabular-nums">
                  {c.donesCollected}
                </td>
                <td className="px-2 py-2 font-mono text-amber-300 tabular-nums">
                  {c.structuresBuilt}
                </td>
                <td className="px-2 py-2 font-mono font-bold text-cyan-200 tabular-nums">
                  {c.totalScore}
                </td>
                <td className="px-3 py-2 text-right">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedNodeId(c.id);
                      setFollowingNodeId(c.id);
                      apiRef.current?.teleportTo(c.x, c.z + 18, 12);
                    }}
                    className="rounded-md border border-cyan-500/45 bg-cyan-950/60 px-2.5 py-0.5 text-[11px] font-medium text-cyan-200 hover:bg-cyan-900/70 cursor-pointer"
                  >
                    Seguir
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const playerKingdomSummary =
    kingdoms.find((k) => k.id === PLAYER_KINGDOM_ID) ?? null;
  const player2KingdomSummary =
    kingdoms.find((k) => k.id === PLAYER2_KINGDOM_ID) ?? null;

  const startPlacingCapitalForSlot = (slot?: 'J1' | 'J2') => {
    const targetSlot: 'J1' | 'J2' =
      slot ?? (liveSession.multiplayer.active ? liveSession.multiplayer.activePlayer : 'J1');
    if (targetSlot === 'J2' && !liveSession.multiplayer.active) {
      liveSession.startMultiplayerDuel();
    }
    if (liveSession.multiplayer.active && liveSession.multiplayer.activePlayer !== targetSlot) {
      liveSession.selectMultiplayerPlayer(targetSlot, false);
    }
    activeDuelPlayerRef.current = targetSlot;
    setPlacingFloatingCity(false);
    setFloatingCityPlacementCoords(null);
    if (touchActionMode === 'trazar-carretera' || touchActionMode === 'trazar-muro') {
      setTouchActionMode('rts');
    }
    setPlacingKingdomSlot(targetSlot);
    setUnifiedMenuOpen(false);
  };

  const selectAndFocusMultiplayerSlot = (slot: 'J1' | 'J2') => {
    if (!liveSession.multiplayer.active) {
      liveSession.startMultiplayerDuel();
    }
    liveSession.selectMultiplayerPlayer(slot, liveSession.liveStatus === 'conectado');
    activeDuelPlayerRef.current = slot;
    apiRef.current?.focusPlayerCapital(slot);
  };

  const togglePlayerAndCapital = () => {
    const nextSlot: 'J1' | 'J2' =
      liveSession.multiplayer.active && liveSession.multiplayer.activePlayer === 'J2'
        ? 'J1'
        : 'J2';
    selectAndFocusMultiplayerSlot(nextSlot);
  };

  const playerNodesCount = characters.filter(
    (c) => c.isPlayerOwned && c.isAlive
  ).length;
  const totalStadiumWins = Object.values(stadiumStats).reduce(
    (acc, s) => acc + (s?.wins ?? 0),
    0
  );
  const sovereignMilestones = [
    {
      id: 'capital',
      label: 'Ubicar Mi Reino y su Cúpula Capital',
      done: Boolean(playerKingdomSummary?.hasCapital),
      cta: 'Ubicar Ahora',
      onAction: () => {
        startPlacingCapitalForSlot('J1');
      },
    },
    {
      id: 'allies',
      label: `Reclutar 3 aliados soberanos (${Math.min(3, playerNodesCount)}/3)`,
      done: playerNodesCount >= 3,
      cta: '+ Añadir Nodo',
      onAction: () => apiRef.current?.spawnPlayerRandomNode(),
    },
    {
      id: 'road-market',
      label: 'Conectar una carretera con un Mercado',
      done: roadNetworkStats.marketConnected,
      cta: 'Trazar Vía',
      onAction: () => {
        setTouchActionMode('trazar-carretera');
        setDragStructuresEnabled(false);
        setUnifiedMenuOpen(false);
      },
    },
    {
      id: 'road-buy',
      label: 'Adquirir materiales en el Mercado Vial',
      done: roadMarketPurchases.length > 0,
      cta: 'Mercado Vial',
      onAction: () => {
        if (roadNetworkStats.marketConnected) {
          setRoadMarketOpen(true);
        } else {
          navigateUnifiedMenu('economia', 'carreteras', 'Conecta primero tu carretera a un Mercado');
        }
      },
    },
    {
      id: 'stadium-win',
      label: 'Conquistar una victoria en los Estadios',
      done: totalStadiumWins > 0,
      cta: 'Ir a Estadios',
      onAction: () => {
        navigateUnifiedMenu('estadios', 'arenas', 'Selecciona una Arena para tu primer reto');
      },
    },
  ];
  const completedMilestonesCount = sovereignMilestones.filter(
    (m) => m.done
  ).length;

  const handleConsultDirector = async (directive?: string) => {
    if (aiDirectorBusyRef.current) return;
    setAiDirectorBusy(true);
    setAiDirectorError(null);
    try {
      const payload: AiWorldDirectorStatePayload = {
        camera: {
          x: telemetryRef.current.x,
          y: telemetryRef.current.y,
          z: telemetryRef.current.z,
        },
        skyPreset: skyPresetRef.current,
        donesPerMin: donesRateStatsRef.current.donesPerMin,
        donesBalance: donesBalanceRef.current,
        caravans: {
          activeCount: caravanStatsRef.current.activeCount,
          playerCount: caravanStatsRef.current.playerCount,
          npcCount: caravanStatsRef.current.npcCount,
          onRoadCount: caravanStatsRef.current.onFunctionalRoadCount,
        },
        walls: {
          totalKingdoms: kingdomWallStatsRef.current.totalKingdoms,
          fortifiedCount: kingdomWallStatsRef.current.fortifiedCount,
          avgDefensePct: kingdomWallStatsRef.current.avgDefensePct,
          playerWallLevel: kingdomWallStatsRef.current.playerWall?.fortLevel ?? null,
        },
        playerKingdom: playerKingdomSummary
          ? {
              name: playerKingdomSummary.name,
              centerX: playerKingdomSummary.centerX,
              centerZ: playerKingdomSummary.centerZ,
              unitsCount: playerNodesCount,
              deliveries: capitalStats.deliveriesCount,
            }
          : null,
        nearbyKingdoms: kingdoms.slice(0, 12).map((k) => ({
          id: k.id,
          name: k.name,
          kingName: k.kingName,
          members: k.memberIds.length,
          wallLevel: k.wallFortificationLevel,
          x: k.centerX,
          z: k.centerZ,
          diplomacy: kingdomDiplomacyRef.current[k.id]?.status ?? 'neutral',
        })),
        simSpeed: simSpeedRef.current,
        aliveNodes: telemetryRef.current.aliveCount,
      };

      const decision: AiWorldDirectorDecision = await consultAiWorldDirector(
        payload,
        directive,
        aiDirectorHistory.map((h) => h.narration)
      );

      const appliedLabels: string[] = [];
      for (const act of decision.actions) {
        if (act.type === 'fortify-npc-walls') {
          const count = apiRef.current?.aiFortifyWorldWalls(act.intensity ?? 1) ?? 0;
          appliedLabels.push(act.label || `Murallas IA fortificadas (${count})`);
        } else if (act.type === 'spawn-coalition') {
          apiRef.current?.spawnAutonomousCoalition(10);
          appliedLabels.push(act.label || 'Nueva coalición autónoma');
        } else if (
          act.type === 'diplomacy-shift' &&
          act.kingdomId &&
          act.diplomacyStatus
        ) {
          apiRef.current?.setKingdomDiplomacyStatus(act.kingdomId, act.diplomacyStatus);
          appliedLabels.push(act.label || `Diplomacia → ${act.diplomacyStatus}`);
        } else if (act.type === 'world-skirmish') {
          apiRef.current?.triggerGlobalSkirmish();
          appliedLabels.push(act.label || 'Escaramuza global iniciada');
        } else if (act.type === 'sky-shift' && act.skyPreset) {
          setSkyPreset(act.skyPreset);
          apiRef.current?.applySky(act.skyPreset);
          appliedLabels.push(act.label || `Cielo → ${act.skyPreset}`);
        } else if (act.type === 'economy-pulse') {
          const note = apiRef.current?.aiTriggerEconomyPulse() ?? '';
          appliedLabels.push(act.label || note || 'Pulso económico activo');
        } else if (act.type === 'deploy-caravan') {
          const note = apiRef.current?.aiDeployWorldCaravan() ?? '';
          appliedLabels.push(act.label || note || 'Caravana desplegada');
        } else if (act.type === 'player-support') {
          earnDones(120, 'Respaldo Director IA');
          apiRef.current?.repairPlayerKingdomWall();
          appliedLabels.push(act.label || 'Apoyo soberano (+120 Dones)');
        } else if (act.type === 'direct-faction-order') {
          const objType: DirectObjectiveType = act.objectiveType ?? 'targeted-gather';
          const allocTier: DirectAllocationTier = act.allocationTier ?? 'tactico';
          const pkSlot = kingdoms.find((k) => k.id === PLAYER_KINGDOM_ID);
          const slotUnits = characters.filter((c) => c.isAlive && c.isPlayerOwned);
          const spec = buildDirectCommandSpec({
            objectiveType: objType,
            targetId: act.kingdomId,
            targetResource: act.targetResource ?? 'auQ',
            troopQuota:
              typeof act.troopQuota === 'number' && act.troopQuota > 0
                ? Math.round(act.troopQuota)
                : Math.max(2, Math.min(6, slotUnits.length || 3)),
            allocationTier: allocTier,
            snapshot: {
              actorSlot: 'J1',
              resources: sciResources,
              donesBalance,
              playerCapital: pkSlot
                ? {
                    name: pkSlot.name,
                    x: pkSlot.centerX,
                    z: pkSlot.centerZ,
                    wallLevel: pkSlot.wallFortificationLevel,
                  }
                : null,
              playerUnitsCount: slotUnits.length,
              warriorsCount: slotUnits.filter((u) => u.profession === 'guerrero').length,
              buildersCount: slotUnits.filter((u) => u.profession === 'constructor' || u.profession === 'herrero').length,
              gatherersCount: slotUnits.filter((u) => u.profession === 'minero' || u.profession === 'lenador' || u.profession === 'recolector-dones').length,
              highRiskRoadsCount: roadNetworkStats.inactiveRoadsCount,
              unclaimedDonesCount: Math.max(0, 50 - collectedDonIds.length),
              kingdoms: kingdoms
                .filter((k) => !isHumanPlayerKingdomId(k.id))
                .map((k) => ({
                  id: k.id,
                  name: k.name,
                  x: k.centerX,
                  z: k.centerZ,
                  members: k.memberIds.length,
                  wallLevel: k.wallFortificationLevel,
                  score: k.kingdomScore,
                  diplomacy: kingdomDiplomacy[k.id]?.status ?? 'neutral',
                })),
              stadiums: STADIUM_ARENAS_CATALOG,
            },
          });
          const res = apiRef.current?.executeDirectStrategicCommand(spec);
          appliedLabels.push(
            act.label || (res?.ok ? `Orden Directa: ${res.commandTitle}` : 'Orden Directa omitida')
          );
        } else if (
          act.type === 'teleport-focus' &&
          typeof act.targetX === 'number' &&
          typeof act.targetZ === 'number'
        ) {
          apiRef.current?.teleportTo(act.targetX, act.targetZ, 28);
          appliedLabels.push(act.label || `Cámara en (${Math.round(act.targetX)}, ${Math.round(act.targetZ)})`);
        }
      }

      setAiDirectorMood(decision.worldMood);
      setAiDirectorHistory((prev) => [
        {
          id: `dir-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          ts: new Date().toTimeString().slice(0, 8),
          narration: decision.worldNarration,
          mood: decision.worldMood,
          actions: appliedLabels,
        },
        ...prev.slice(0, 14),
      ]);
      pushGuideNews(
        'aeter',
        `Director IA · ${decision.worldMood.toUpperCase()}`,
        decision.worldNarration,
        '#38bdf8'
      );
      logRef.current(`🤖 Director IA (${decision.worldMood}): ${decision.worldNarration}`, 'ok');
      setAiDirectorCommand('');
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'No se pudo consultar al Director IA.';
      setAiDirectorError(msg);
      logRef.current(`⚠ Director IA: ${msg}`, 'warn');
    } finally {
      setAiDirectorBusy(false);
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full overflow-hidden bg-[#030712] font-sans"
    >
      {/* Full-Viewport 3D WebGL Canvas */}
      <div
        ref={canvasHostRef}
        className="h-full w-full touch-none select-none cursor-grab active:cursor-grabbing"
      />

      {/* Subtle Atmospheric Edge Vignette & Strategic Visor Corners (zero center occlusion) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10"
        style={{
          background:
            'radial-gradient(ellipse at 50% 48%, rgba(2,6,16,0) 62%, rgba(2,6,16,0.44) 100%)',
        }}
      />

      {/* Subtle Central Eye Reticle in First-Person / Optical Zoom */}
      {showHud &&
        !unifiedMenuOpen &&
        !activeArenaBattle &&
        !spectatorSession &&
        (cameraStyle === 'primera-persona' || cameraFov < 56 || isPointerLocked) && (
          <div className="pointer-events-none fixed inset-0 z-15 flex items-center justify-center">
            <div className="relative flex items-center justify-center">
              <div className="h-7 w-7 rounded-full border border-amber-300/35" />
              <div className="absolute h-1 w-1 rounded-full bg-amber-300/90" />
              <span className="absolute top-8 whitespace-nowrap font-mono text-[9px] tracking-wider text-amber-200/80 tabular-nums">
                {telemetry.pitchDeg > 6
                  ? `Cielo +${telemetry.pitchDeg}°`
                  : telemetry.pitchDeg < -6
                    ? `Suelo ${telemetry.pitchDeg}°`
                    : 'Horizonte 0°'}
                {' · '}
                {(72 / Math.max(16, cameraFov)).toFixed(1)}×
              </span>
            </div>
          </div>
        )}

      {/* Real-Time 1-Second Object-Anchored Floating Change Bars */}
      {showHud && worldFloatingToasts.length > 0 && (
        <div className="pointer-events-none fixed inset-0 z-35 overflow-hidden">
          {worldFloatingToasts.map((toast) => {
            const borderTone =
              toast.kind === 'positivo'
                ? 'border-emerald-400/75 bg-[#051812]/94 text-emerald-100'
                : toast.kind === 'negativo'
                  ? 'border-amber-400/75 bg-[#191006]/94 text-amber-100'
                  : 'border-cyan-400/75 bg-[#061322]/94 text-cyan-100';
            const deltaTone =
              toast.kind === 'positivo'
                ? 'text-emerald-300'
                : toast.kind === 'negativo'
                  ? 'text-amber-300'
                  : 'text-cyan-300';
            return (
              <div
                key={toast.id}
                ref={(node) => {
                  if (node) worldFloatingDomRefs.current[toast.id] = node;
                  else delete worldFloatingDomRefs.current[toast.id];
                }}
                style={{ transform: 'translate3d(50vw, 44vh, 0)' }}
                className={`animate-float-toast-1s absolute top-0 left-0 max-w-[min(220px,calc(100vw-24px))] rounded-xl border px-2.5 py-1.5 shadow-2xl ${borderTone}`}
              >
                <div className="truncate text-[10px] font-bold tracking-wide">
                  {toast.title}
                </div>
                <div className={`truncate font-mono text-[10px] font-semibold tabular-nums ${deltaTone}`}>
                  {toast.deltaText}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* RTS Marquee Selection Box */}
      {showHud && marqueeRect && marqueeRect.w > 3 && marqueeRect.h > 3 && (
        <div
          style={{
            left: `${marqueeRect.x}px`,
            top: `${marqueeRect.y}px`,
            width: `${marqueeRect.w}px`,
            height: `${marqueeRect.h}px`,
          }}
          className="pointer-events-none fixed z-15 rounded border border-cyan-400/90 bg-cyan-400/12"
        />
      )}

      {/* Unified Non-Overlapping 3-Zone Strategic HUD (Top · Middle · Bottom) */}
      <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between gap-1 sm:gap-1.5 px-1.5 pt-[max(0.25rem,env(safe-area-inset-top))] pb-[max(0.25rem,env(safe-area-inset-bottom))] sm:p-2.5 text-xs">
        {/* ZONE 1: Ergonomic Telemetry & Quick-Access Header (unclipped so Tesorería dropdown renders cleanly over HUD) */}
        <div className="relative z-30 flex shrink-0 flex-col gap-1.5">
          {(!activeArenaBattle && !spectatorSession) || !showHud ? (
            <TopTelemetryBar
              resources={sciResources}
              donesBalance={donesBalance}
              donesCollectedCount={collectedDonIds.length}
              pazCoins={pazCoins}
              simPaused={simPaused}
              simSpeed={simSpeed}
              cameraStyle={cameraStyle}
              showHud={showHud}
              isFullscreen={isFullscreen}
              unreadNotifications={unreadGuideCount}
              voiceActive={
                liveSession.micActive ||
                liveSession.liveStatus === 'conectado'
              }
              voiceSpeaking={liveSession.isAiSpeaking}
              onTogglePause={() => setSimPaused((p) => !p)}
              onCycleSpeed={() =>
                setSimSpeed((s) => (s === 1 ? 2 : s === 2 ? 4 : 1))
              }
              onChangeCameraStyle={(style) =>
                apiRef.current?.setCameraStyle(style)
              }
              onToggleHud={() => setShowHud((h) => !h)}
              onToggleFullscreen={toggleFullscreen}
              onOpenCommandCenter={(menuId = 'inicio', subMenuId) => {
                if (
                  menuId === 'inicio' &&
                  !subMenuId &&
                  unifiedMenuOpen &&
                  activeMenuId === 'inicio'
                ) {
                  setUnifiedMenuOpen(false);
                } else {
                  navigateUnifiedMenu(menuId, subMenuId);
                }
              }}
              onToggleVoicePanel={() => {
                if (
                  unifiedMenuOpen &&
                  activeMenuId === 'ia-voz' &&
                  activeSubMenuId === 'voz-duelo'
                ) {
                  setUnifiedMenuOpen(false);
                } else {
                  navigateUnifiedMenu('ia-voz', 'voz-duelo');
                }
              }}
            />
          ) : null}

          {/* Row 1.5: Top-Center Context-Only Strips (isolated scroll cap so TopTelemetryBar dropdown never clips) */}
          <div className="flex max-h-[32dvh] flex-col gap-1.5 overflow-y-auto no-scrollbar">
          {showHud &&
            !activeArenaBattle &&
            !spectatorSession &&
            !unifiedMenuOpen && (
              <GeminiLiveVoiceHub
                live={liveSession}
                panelOpen={false}
                onClosePanel={() => setUnifiedMenuOpen(false)}
                onOpenPanel={() => navigateUnifiedMenu('ia-voz', 'voz-duelo')}
                j1Capital={
                  playerKingdomSummary
                    ? {
                        x: playerKingdomSummary.centerX,
                        z: playerKingdomSummary.centerZ,
                        name: playerKingdomSummary.name,
                      }
                    : null
                }
                j2Capital={
                  player2KingdomSummary
                    ? {
                        x: player2KingdomSummary.centerX,
                        z: player2KingdomSummary.centerZ,
                        name: player2KingdomSummary.name,
                      }
                    : null
                }
                onStartPlacingCapital={(slot) => startPlacingCapitalForSlot(slot)}
                onAutoLocateCapital={(slot) => {
                  if (slot === 'J2' && !liveSession.multiplayer.active) {
                    liveSession.startMultiplayerDuel();
                  }
                  apiRef.current?.autoLocatePlayerKingdom(slot);
                }}
                onFocusCapital={(slot) => apiRef.current?.focusPlayerCapital(slot)}
                onSelectPlayerAndCapital={selectAndFocusMultiplayerSlot}
                onTogglePlayerAndCapital={togglePlayerAndCapital}
              />
            )}

          {showHud && stadiumResultBanner && (
            <div className="pointer-events-auto mx-auto flex w-full max-w-[540px] items-center justify-between gap-2 rounded-xl border border-amber-400/75 bg-[#120b03]/96 px-2.5 py-1.5 text-[11px] text-amber-100 shadow-2xl">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5 font-display font-bold text-amber-200">
                  <span>🏆 {stadiumResultBanner.winnerName} salió de {stadiumResultBanner.stadiumName}</span>
                  <span className="font-mono text-[10px] text-emerald-300 tabular-nums">
                    +{stadiumResultBanner.rewardAuQ} Au-Q · Saldo: {stadiumResultBanner.newBalanceAuQ} Au-Q
                  </span>
                </div>
                <div className="truncate text-[10px] text-slate-300">
                  Reapareció afuera en {stadiumResultBanner.outsideCoords}
                  {stadiumResultBanner.betOutcomeText
                    ? ` · ${stadiumResultBanner.betOutcomeText}`
                    : ''}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setStadiumResultBanner(null)}
                aria-label="Cerrar resultado de estadio"
                className="shrink-0 rounded-lg p-1 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {showHud && placingKingdomSlot && (
            <div className="aeter-panel pointer-events-auto flex flex-wrap items-center justify-between gap-2 self-center rounded-xl px-3.5 py-2 text-[11px] text-slate-100 max-w-full">
              <div className="flex items-center gap-2">
                <Crown
                  className={`h-4 w-4 shrink-0 ${
                    placingKingdomSlot === 'J2' ? 'text-amber-300' : 'text-cyan-300'
                  }`}
                />
                {kingdomPlacementStatus ? (
                  kingdomPlacementStatus.clear ? (
                    <span className="font-bold text-emerald-300 tabular-nums">
                      Zona libre ({kingdomPlacementStatus.x}, {kingdomPlacementStatus.z}) · Clic para ubicar{' '}
                      {placingKingdomSlot === 'J2'
                        ? 'Capital J2 (Ciudadela Bastión Ámbar)'
                        : 'Capital J1 (Cúpula Cristalina Cyan)'}
                    </span>
                  ) : (
                    <span className="font-bold text-rose-300 tabular-nums">
                      Zona ocupada ({kingdomPlacementStatus.x}, {kingdomPlacementStatus.z}): interfiere con {kingdomPlacementStatus.reason}
                    </span>
                  )
                ) : (
                  <span className={placingKingdomSlot === 'J2' ? 'text-amber-200' : 'text-cyan-200'}>
                    {placingKingdomSlot === 'J2'
                      ? 'Ubicando Jugador 2 (Ciudadela Bastión Solar Ámbar): haz clic en una zona libre del mapa.'
                      : 'Ubicando Jugador 1 (Cúpula Cristalina Soberana Cyan): haz clic en una zona libre del mapa.'}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    apiRef.current?.autoLocatePlayerKingdom(placingKingdomSlot);
                    setPlacingKingdomSlot(null);
                    setKingdomPlacementStatus(null);
                  }}
                  className="rounded border border-emerald-400/80 bg-emerald-900/85 px-2.5 py-1 text-[10px] font-bold text-emerald-100 hover:bg-emerald-800 cursor-pointer"
                >
                  Zona Libre Auto ({placingKingdomSlot})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPlacingKingdomSlot(null);
                    setKingdomPlacementStatus(null);
                  }}
                  className="rounded border border-slate-600 bg-slate-900 px-2.5 py-1 text-[10px] text-slate-200 hover:bg-slate-800 cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}

          {showHud && placingFloatingCity && (
            <div className="aeter-panel pointer-events-auto flex flex-wrap items-center justify-between gap-2 self-center rounded-xl px-3.5 py-2 text-[11px] text-slate-100 max-w-full">
              <div className="flex items-center gap-2">
                <Cloud className="h-4 w-4 text-cyan-300 shrink-0" />
                <span className="font-bold text-cyan-200 tabular-nums">
                  {floatingCityPlacementCoords
                    ? `Ubicando Ciudad Flotante en (${floatingCityPlacementCoords.x}, ${floatingCityPlacementCoords.z}) · Clic en el mapa para comprar y erigir (100,000 Dones + 200,000 c/recurso)`
                    : 'Haz clic en cualquier punto del mapa para ubicar tu única Ciudad Flotante (100,000 Dones + 200,000 de cada recurso).'}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    const spot = apiRef.current?.getCameraLookSpot() ?? { x: 0, z: 0 };
                    if (buyAndPlacePlayerFloatingCity(spot.x, spot.z)) {
                      setPlacingFloatingCity(false);
                      setFloatingCityPlacementCoords(null);
                    }
                  }}
                  className="rounded border border-emerald-400/80 bg-emerald-900/85 px-2.5 py-1 text-[10px] font-bold text-emerald-100 hover:bg-emerald-800 cursor-pointer"
                >
                  Ubicar Frente a Cámara
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPlacingFloatingCity(false);
                    setFloatingCityPlacementCoords(null);
                  }}
                  className="rounded border border-slate-600 bg-slate-900 px-2.5 py-1 text-[10px] text-slate-200 hover:bg-slate-800 cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}

          {showHud && touchActionMode === 'trazar-carretera' && !pendingBlueprint && (
            <div className="aeter-panel pointer-events-auto flex flex-wrap items-center justify-between gap-2 self-center rounded-xl px-3 py-1.5 text-[11px] text-cyan-100 max-w-full">
              <span className="flex items-center gap-1.5">
                <Pencil className="h-3.5 w-3.5 text-cyan-300 shrink-0" />
                <span>
                  <strong className="text-white">Trazado de Carretera:</strong> desliza 1 dedo sobre el terreno para crear rectas o curvas suaves.
                </span>
              </span>
              <button
                type="button"
                onClick={() => setTouchActionMode('rotar')}
                className="rounded border border-slate-600 bg-slate-900 px-2 py-0.5 text-[10px] font-semibold text-slate-200 hover:bg-slate-800 cursor-pointer"
              >
                Terminar
              </button>
            </div>
          )}

          {showHud && touchActionMode === 'trazar-muro' && !pendingWallBlueprint && (
            <div className="aeter-panel pointer-events-auto flex flex-wrap items-center justify-between gap-2 self-center rounded-xl border-amber-400/50 px-3 py-1.5 text-[11px] text-amber-100 max-w-full">
              <span className="flex items-center gap-1.5">
                <Shield className="h-3.5 w-3.5 text-amber-300 shrink-0" />
                <span>
                  <strong className="text-white">Trazado de Muralla Inteligente:</strong> desliza 1 dedo sobre el terreno para ajustar la muralla automáticamente a los bordes.
                </span>
              </span>
              <button
                type="button"
                onClick={() => setTouchActionMode('rotar')}
                className="rounded border border-slate-600 bg-slate-900 px-2 py-0.5 text-[10px] font-semibold text-slate-200 hover:bg-slate-800 cursor-pointer"
              >
                Terminar
              </button>
            </div>
          )}

          {showHud && pendingBlueprint && (
            <div className="aeter-panel pointer-events-auto flex flex-wrap items-center justify-between gap-2 self-center rounded-xl border-amber-400/70 px-3.5 py-2 text-[11px] text-slate-100 max-w-full">
              <div className="flex flex-col gap-0.5">
                <div className="flex flex-wrap items-center gap-2 font-bold text-cyan-200 font-mono tabular-nums">
                  <span>🛣 Trazo Planificado ({pendingBlueprint.lengthMeters} m)</span>
                  <span
                    className={`rounded px-1.5 py-0.5 font-sans text-[10px] font-bold ${
                      pendingBlueprint.connectedToMarketHint
                        ? 'bg-emerald-950/90 text-emerald-300 border border-emerald-500/50'
                        : 'bg-amber-950/90 text-amber-300 border border-amber-500/50'
                    }`}
                  >
                    {pendingBlueprint.connectedToMarketHint
                      ? 'Conecta con Mercado (Activa al construir)'
                      : 'Sin conexión a Mercado (Enlaza un Mercado para activarla)'}
                  </span>
                </div>
                <div className="text-[10px] text-slate-300 tabular-nums">
                  Coste suavizado y bordes reparados:{' '}
                  <strong className="text-amber-300">
                    {formatResourceCostText(
                      computeDrawnRoadCost(pendingBlueprint.lengthMeters)
                    )}
                  </strong>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    apiRef.current?.buildPlannedRoad(pendingBlueprint.id)
                  }
                  className="rounded border border-emerald-400/80 bg-emerald-800/90 px-2.5 py-1 text-[10px] font-bold text-white hover:bg-emerald-700 cursor-pointer"
                >
                  Construir Ahora
                </button>
                <button
                  type="button"
                  onClick={() => setPendingBlueprint(null)}
                  className="rounded border border-cyan-400/70 bg-cyan-950/85 px-2.5 py-1 text-[10px] font-bold text-cyan-100 hover:bg-cyan-900 cursor-pointer"
                >
                  Guardar Trazo
                </button>
                <button
                  type="button"
                  onClick={() =>
                    apiRef.current?.discardPlannedRoad(pendingBlueprint.id)
                  }
                  className="rounded border border-rose-500/60 bg-rose-950/80 px-2.5 py-1 text-[10px] font-bold text-rose-200 hover:bg-rose-900 cursor-pointer"
                >
                  Descartar
                </button>
              </div>
            </div>
          )}

          {showHud && pendingWallBlueprint && (
            <div className="aeter-panel pointer-events-auto flex flex-wrap items-center justify-between gap-2 self-center rounded-xl border-amber-400/70 px-3.5 py-2 text-[11px] text-slate-100 max-w-full">
              <div className="flex flex-col gap-0.5">
                <div className="flex flex-wrap items-center gap-2 font-bold text-amber-200 font-mono tabular-nums">
                  <span>🛡 Muralla Planificada ({pendingWallBlueprint.lengthMeters} m)</span>
                  <span
                    className={`rounded px-1.5 py-0.5 font-sans text-[10px] font-bold ${
                      pendingWallBlueprint.snappedToEdge
                        ? 'bg-emerald-950/90 text-emerald-300 border border-emerald-500/50'
                        : 'bg-amber-950/90 text-amber-300 border border-amber-500/50'
                    }`}
                  >
                    {pendingWallBlueprint.snappedToEdge
                      ? 'Anclada a bordes existentes'
                      : 'Trazo libre en terreno'}
                  </span>
                </div>
                <div className="text-[10px] text-slate-300 tabular-nums">
                  Coste de construcción de muralla:{' '}
                  <strong className="text-amber-300">
                    {formatResourceCostText(
                      computeDrawnWallCost(pendingWallBlueprint.lengthMeters)
                    )}
                  </strong>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    apiRef.current?.buildPlannedWall(pendingWallBlueprint.id)
                  }
                  className="rounded border border-emerald-400/80 bg-emerald-800/90 px-2.5 py-1 text-[10px] font-bold text-white hover:bg-emerald-700 cursor-pointer"
                >
                  Construir Muralla
                </button>
                <button
                  type="button"
                  onClick={() => setPendingWallBlueprint(null)}
                  className="rounded border border-cyan-400/70 bg-cyan-950/85 px-2.5 py-1 text-[10px] font-bold text-cyan-100 hover:bg-cyan-900 cursor-pointer"
                >
                  Guardar Trazo
                </button>
                <button
                  type="button"
                  onClick={() =>
                    apiRef.current?.discardPlannedWall(pendingWallBlueprint.id)
                  }
                  className="rounded border border-rose-500/60 bg-rose-950/80 px-2.5 py-1 text-[10px] font-bold text-rose-200 hover:bg-rose-900 cursor-pointer"
                >
                  Descartar
                </button>
              </div>
            </div>
          )}

          {showHud && rtsOrderFlash && (
            <div className="pointer-events-none self-center rounded-lg border border-cyan-500/50 bg-[#050d1d]/92 px-3 py-1 font-mono text-[11px] font-semibold text-cyan-200 shadow-lg tabular-nums">
              {rtsOrderFlash}
            </div>
          )}

          {showHud && !activeArenaBattle && !spectatorSession && !unifiedMenuOpen && (
            <div className="pointer-events-auto flex max-w-[min(780px,calc(100vw-1.5rem))] flex-wrap items-center justify-center gap-2 self-center rounded-xl border border-cyan-400/40 bg-[#06121e]/94 px-2.5 py-1 text-[11px] text-cyan-50 shadow-lg">
              <button
                type="button"
                onClick={toggleKingdomAutoGovernment}
                className={`flex items-center gap-1.5 rounded-lg px-2 py-0.5 text-[10px] font-bold whitespace-nowrap transition cursor-pointer ${
                  aiAutoPlayEnabled
                    ? 'bg-emerald-500/25 text-emerald-200 ring-1 ring-emerald-400/50'
                    : 'bg-cyan-500/20 text-cyan-100 ring-1 ring-cyan-400/40 hover:bg-cyan-500/35'
                }`}
                title="Activa para que tu IA Guía prepare y gobierne tu reino hablando de cada cambio"
              >
                <Sparkles className={`h-3 w-3 shrink-0 ${aiAutoPlayBusy ? 'animate-spin text-amber-300' : aiAutoPlayEnabled ? 'text-emerald-300' : 'text-cyan-300'}`} />
                <span>{aiAutoPlayEnabled ? 'Gobierno IA: ON' : 'Gobierno IA'}</span>
              </button>
              {aiAutoPlayEnabled && (
                <>
                  <span className="font-semibold text-cyan-200 shrink-0 text-[10px] whitespace-nowrap">
                    {aiAutoPlayBusy
                      ? 'Decidiendo...'
                      : ACTION_LABELS[
                          aiGuideNpc.currentAction === 'en_espera'
                            ? 'rest_recover'
                            : aiGuideNpc.currentAction
                        ]}
                  </span>
                  <span className="max-w-[240px] truncate italic text-cyan-100/90 text-[10px]">
                    “{aiGuideNpc.lastSpokenLine}”
                  </span>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={aiAutoPlayBusy}
                      onClick={() => void executeAiAutoPlayTurn()}
                      className="rounded border border-emerald-400/45 bg-emerald-950/60 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-200 hover:bg-emerald-900 disabled:opacity-45 whitespace-nowrap cursor-pointer"
                    >
                      Jugada
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateUnifiedMenu('ia-voz', 'piloto-ia')}
                      className="rounded border border-cyan-400/45 bg-cyan-950/60 px-1.5 py-0.5 text-[10px] font-semibold text-cyan-200 hover:bg-cyan-900 whitespace-nowrap cursor-pointer"
                    >
                      Diálogo
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        apiRef.current?.teleportTo(aiGuideNpc.x, aiGuideNpc.z + 24, 18)
                      }
                      className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold hover:bg-white/20 whitespace-nowrap cursor-pointer"
                    >
                      Ver NPC
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
          {showHud && activeMessengersUi.length > 0 && !unifiedMenuOpen && (
            <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2 self-center rounded-full border border-amber-400/45 bg-[#060d1c]/92 px-3 py-1 text-[11px] text-slate-100 shadow-lg">
              <ScrollText className="h-3.5 w-3.5 text-amber-300" />
              <span className="font-semibold text-amber-100">
                Mensajero de{' '}
                <span style={{ color: activeMessengersUi[0].accentCss }}>
                  {activeMessengersUi[0].kingdomName}
                </span>
              </span>
              <span className="font-mono text-[10px] text-cyan-200 tabular-nums">
                {activeMessengersUi[0].remainingMeters}m ({activeMessengersUi[0].convertedRoad ? 'Carretera' : 'Ruta Directa'})
              </span>
              <button
                type="button"
                onClick={() => apiRef.current?.focusMessenger(activeMessengersUi[0].id)}
                className="rounded border border-cyan-500/50 bg-cyan-950/80 px-2 py-0.5 text-[10px] font-semibold text-cyan-200 hover:bg-cyan-900 cursor-pointer"
              >
                Enfocar
              </button>
              <button
                type="button"
                onClick={() => apiRef.current?.accelerateMessenger(activeMessengersUi[0].id)}
                className="rounded border border-emerald-500/50 bg-emerald-950/80 px-2 py-0.5 text-[10px] font-semibold text-emerald-200 hover:bg-emerald-900 cursor-pointer"
              >
                Recibir
              </button>
            </div>
          )}

          {showHud && aiKingdomToast && !unifiedMenuOpen && (
            <div className="aeter-panel pointer-events-auto relative self-center max-w-md overflow-hidden rounded-xl border border-amber-400/40 bg-[#060d1c]/95 px-3.5 py-2.5 text-xs text-slate-100 shadow-2xl">
              <div className="aeter-gold-hairline pointer-events-none absolute inset-x-0 top-0 h-[1.5px]" />
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-semibold tracking-wide text-amber-200/90">
                    <span style={{ color: aiKingdomToast.accentCss }}>
                      {aiKingdomToast.kingdomName}
                    </span>
                    <span aria-hidden="true" className="text-slate-600">·</span>
                    <span>{aiKingdomToast.personality}</span>
                    {aiKingdomToast.routeLengthMeters > 0 && (
                      <>
                        <span aria-hidden="true" className="text-slate-600">·</span>
                        <span className={aiKingdomToast.convertedToRoad ? 'text-emerald-300' : 'text-cyan-200'}>
                          {aiKingdomToast.convertedToRoad
                            ? `Carretera (${aiKingdomToast.routeLengthMeters}m)`
                            : `Ruta Directa (${aiKingdomToast.routeLengthMeters}m)`}
                        </span>
                      </>
                    )}
                  </div>
                  <div className="text-xs font-bold text-white">
                    {aiKingdomToast.rulerName}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    stopKingdomVoiceAudio();
                    setAiKingdomToast(null);
                  }}
                  aria-label="Cerrar mensaje diplomático"
                  className="rounded p-1 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-slate-300">
                &ldquo;{aiKingdomToast.message}&rdquo;
              </p>

              {/* Controles de Voz Real Gemini TTS */}
              <div className="mt-2 flex flex-wrap items-center gap-1.5 rounded-lg border border-slate-800 bg-[#040914]/90 px-2 py-1.5 text-[10px]">
                <button
                  type="button"
                  onClick={() => {
                    if (kingdomVoiceStatus === 'speaking') {
                      stopKingdomVoiceAudio();
                    } else {
                      void speakKingdomDirectMessage(aiKingdomToast, true);
                    }
                  }}
                  disabled={kingdomVoiceStatus === 'loading'}
                  className={`flex items-center gap-1 rounded px-2 py-0.5 font-semibold cursor-pointer ${
                    kingdomVoiceStatus === 'speaking'
                      ? 'bg-amber-600 text-slate-950'
                      : 'border border-cyan-500/50 bg-cyan-950/80 text-cyan-100 hover:bg-cyan-900'
                  } disabled:opacity-60`}
                >
                  {kingdomVoiceStatus === 'speaking' ? (
                    <VolumeX className="h-3 w-3" />
                  ) : (
                    <Volume2 className="h-3 w-3" />
                  )}
                  <span>
                    {kingdomVoiceStatus === 'loading'
                      ? 'Sintetizando voz...'
                      : kingdomVoiceStatus === 'speaking'
                        ? 'Detener Voz'
                        : 'Escuchar Voz'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const next = !kingdomVoiceEnabledRef.current;
                    kingdomVoiceEnabledRef.current = next;
                    setKingdomVoiceEnabled(next);
                    if (!next) stopKingdomVoiceAudio();
                  }}
                  className={`rounded border px-2 py-0.5 font-semibold cursor-pointer ${
                    kingdomVoiceEnabled
                      ? 'border-emerald-500/50 bg-emerald-950/70 text-emerald-200'
                      : 'border-slate-700 bg-slate-900 text-slate-400'
                  }`}
                >
                  Auto-Voz: {kingdomVoiceEnabled ? 'ON' : 'OFF'}
                </button>
                {kingdomVoiceName && kingdomVoiceStatus !== 'error' && (
                  <span className="font-mono text-slate-400">Voz {kingdomVoiceName}</span>
                )}
                {kingdomVoiceError && (
                  <span className="text-rose-300">{kingdomVoiceError}</span>
                )}
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[10px]">
                {aiKingdomToast.routeId && !aiKingdomToast.convertedToRoad && (
                  <button
                    type="button"
                    onClick={() => {
                      apiRef.current?.convertDirectRouteToRoad(aiKingdomToast.routeId!);
                    }}
                    className="flex items-center gap-1 rounded-md border border-amber-400/70 bg-amber-950/85 px-2 py-1 font-semibold text-amber-200 hover:bg-amber-900 cursor-pointer"
                  >
                    <Route className="h-3 w-3" />
                    <span>
                      Convertir Ruta en Carretera (
                      {formatResourceCostText(
                        computeDirectRouteConversionCost(aiKingdomToast.routeLengthMeters)
                      )}
                      )
                    </span>
                  </button>
                )}
                {aiKingdomToast.kingdomId && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        stopKingdomVoiceAudio();
                        apiRef.current?.setKingdomDiplomacyStatus(
                          aiKingdomToast.kingdomId!,
                          'paz'
                        );
                        onAppendLog(
                          `🤝 Pacto de Paz y Comercio propuesto a ${aiKingdomToast.kingdomName}.`,
                          'ok'
                        );
                        setAiKingdomToast(null);
                      }}
                      className="flex items-center gap-1 rounded-md border border-emerald-500/60 bg-emerald-950/80 px-2 py-1 font-semibold text-emerald-200 hover:bg-emerald-900 cursor-pointer"
                    >
                      <Handshake className="h-3 w-3" />
                      <span>Pacto / Comercio</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        stopKingdomVoiceAudio();
                        apiRef.current?.setKingdomDiplomacyStatus(
                          aiKingdomToast.kingdomId!,
                          'guerra'
                        );
                        onAppendLog(
                          `⚔ Desafío de guerra declarado contra ${aiKingdomToast.kingdomName}.`,
                          'warn'
                        );
                        setAiKingdomToast(null);
                      }}
                      className="flex items-center gap-1 rounded-md border border-rose-500/60 bg-rose-950/80 px-2 py-1 font-semibold text-rose-200 hover:bg-rose-900 cursor-pointer"
                    >
                      <Swords className="h-3 w-3" />
                      <span>Desafiar</span>
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => {
                    stopKingdomVoiceAudio();
                    apiRef.current?.teleportTo(
                      aiKingdomToast.x,
                      aiKingdomToast.z + 45,
                      34
                    );
                    setAiKingdomToast(null);
                  }}
                  className="flex items-center gap-1 rounded-md border border-cyan-500/60 bg-cyan-950/80 px-2 py-1 font-semibold text-cyan-200 hover:bg-cyan-900 cursor-pointer"
                >
                  <Eye className="h-3 w-3" />
                  <span>Ir al Reino</span>
                </button>
              </div>
            </div>
          )}

          {isPointerLocked && (
            <div className="pointer-events-none self-center rounded-full border border-amber-400/40 bg-[#050b18]/90 px-3.5 py-1 font-sans text-[11px] text-amber-200 shadow-lg">
              Ojo libre activo · Apunta al cielo, suelo o estructuras · Rueda para zoom · ESC para liberar
            </div>
          )}
          </div>
        </div>

        {/* ZONE 2: Desktop Margin Icon Rails (lg+) + Unified Command Center Modal */}
        <div className="relative flex min-h-0 flex-1 items-center justify-between gap-2">
          {showHud && !unifiedMenuOpen && !activeArenaBattle && !spectatorSession && (
            <div className="hidden lg:contents">
              <EdgeMenuRails
                activeMenuId={activeMenuId}
                activeSubMenuId={activeSubMenuId}
                unifiedMenuOpen={unifiedMenuOpen}
                unreadNotifications={unreadGuideCount}
                voiceActive={
                  liveSession.micActive ||
                  liveSession.liveStatus === 'conectado'
                }
                voiceSpeaking={liveSession.isAiSpeaking}
                cameraStyle={cameraStyle}
                isPointerLocked={isPointerLocked}
                gravityEnabled={gravityEnabled}
                skyPreset={skyPreset}
                onSelectMenu={(menuId, subMenuId) => {
                  navigateUnifiedMenu(menuId, subMenuId);
                }}
                onTogglePointerLock={() => apiRef.current?.togglePointerLock()}
                onToggleGravity={() => setGravityEnabled((g) => !g)}
                onFocusCapital={() => apiRef.current?.focusPlayerCapital('J1')}
                onSpawnTroop={() => apiRef.current?.spawnPlayerRandomNode()}
                onCycleSky={() => {
                  const order: SkyPresetId[] = [
                    'dia-despejado',
                    'atardecer',
                    'noche-estrellada',
                    'onirico-sueno',
                  ];
                  const next = order[(order.indexOf(skyPreset) + 1) % order.length];
                  setSkyPreset(next);
                  apiRef.current?.applySky(next);
                }}
                onZoomIn={() => apiRef.current?.adjustZoom(0.76)}
                onZoomOut={() => apiRef.current?.adjustZoom(1.32)}
              />
            </div>
          )}

          <UnifiedCommandCenter
            isOpen={showHud && unifiedMenuOpen && !activeArenaBattle && !spectatorSession}
            activeMenuId={activeMenuId}
            activeSubMenuId={activeSubMenuId}
            onSelectMenu={(menuId, subMenuId, note) => {
              navigateUnifiedMenu(menuId, subMenuId, note);
            }}
            onClose={() => setUnifiedMenuOpen(false)}
            menuAiQuery={menuAiQuery}
            onChangeMenuAiQuery={setMenuAiQuery}
            onSubmitAiQuery={(q) => {
              const dest = routeQueryToMenuSubmenu(q);
              setMenuAiQuery('');
              navigateUnifiedMenu(dest.menuId, dest.subMenuId, `Redirigido por IA: ${dest.label}`);
            }}
            menuRedirectNote={menuRedirectNote}
            onDismissRedirectNote={() => setMenuRedirectNote(null)}
            telemetry={telemetry}
            donesBalance={donesBalance}
            pazCoins={pazCoins}
            trafficCurrencyBalance={trafficCurrencyBalance}
            tollGoldEarned={tollGoldEarned}
            unreadGuideCount={unreadGuideCount}
            playerKingdomId={PLAYER_KINGDOM_ID}
            player2KingdomId={PLAYER2_KINGDOM_ID}
            characters={characters}
            kingdoms={kingdoms}
            selectedNode={selectedNode}
            onSelectNode={setSelectedNodeId}
            renameDraft={renameDraft}
            onChangeRenameDraft={setRenameDraft}
            onRenameNode={(id, name) => {
              apiRef.current?.renameNode(id, name);
              setRenameDraft('');
            }}
            selectedProfession={selectedProfession}
            onChangeSelectedProfession={setSelectedProfession}
            kingdomDiplomacy={kingdomDiplomacy}
            kingdomListSearch={kingdomListSearch}
            onChangeKingdomListSearch={setKingdomListSearch}
            kingdomListPage={kingdomListPage}
            onChangeKingdomListPage={setKingdomListPage}
            delegateSubordinateId={delegateSubordinateId}
            onChangeDelegateSubordinateId={setDelegateSubordinateId}
            delegateStadiumId={delegateStadiumId}
            onChangeDelegateStadiumId={setDelegateStadiumId}
            sciResources={sciResources}
            bonuses={bonuses}
            collectedDonIds={collectedDonIds}
            spentDonCount={spentDonCount}
            craftedWeaponTier={craftedWeaponTier}
            aeterInfluence={aeterInfluence}
            aeterBonuses={aeterBonuses}
            alignmentSpec={alignmentSpec}
            conquerorLevel={conquerorLevel}
            conquerorExp={conquerorExp}
            conquerorExpReq={conquerorExpReq}
            conquerorAlignment={conquerorAlignment}
            visitedSectorKeys={visitedSectorKeys}
            ritualsCount={ritualsCount}
            unlockedChronicleIds={unlockedChronicleIds}
            capitalStats={capitalStats}
            donesRateStats={donesRateStats}
            caravanStats={caravanStats}
            kingdomWallStats={kingdomWallStats}
            roadNetworkStats={roadNetworkStats}
            drawnRoadsUi={drawnRoadsUi}
            directRoutesUi={directRoutesUi}
            drawnWallsUi={drawnWallsUi}
            floatingCities={floatingCities}
            hasTourismDiploma={hasTourismDiploma}
            purchasedTicketCityIds={purchasedTicketCityIds}
            vehiclesUi={vehiclesUi}
            tradeContracts={tradeContracts}
            manualWaypointsDraft={manualWaypointsDraft}
            onChangeManualWaypointsDraft={setManualWaypointsDraft}
            tradeRouteMode={tradeRouteMode}
            onChangeTradeRouteMode={setTradeRouteMode}
            tradeResourceKey={tradeResourceKey}
            onChangeTradeResourceKey={setTradeResourceKey}
            tradeAmount={tradeAmount}
            onChangeTradeAmount={setTradeAmount}
            tradeKind={tradeKind}
            onChangeTradeKind={setTradeKind}
            tradeTargetKingdomId={tradeTargetKingdomId}
            onChangeTradeTargetKingdomId={setTradeTargetKingdomId}
            tollFeePolicy={tollFeePolicy}
            onChangeTollFeePolicy={setTollFeePolicy}
            tollEscortTier={tollEscortTier}
            onChangeTollEscortTier={setTollEscortTier}
            walletUnassignedAuQ={walletUnassignedAuQ}
            walletPockets={walletPockets}
            walletAutoDistribute={walletAutoDistribute}
            onToggleWalletAutoDistribute={() => setWalletAutoDistribute((v) => !v)}
            walletExecutionsCount={walletExecutionsCount}
            unlockedKingdomAchievementIds={unlockedKingdomAchievementIds}
            visitedEmbassyKinds={visitedEmbassyKinds}
            dynamicMarket={dynamicMarket}
            customGladName={customGladName}
            onChangeCustomGladName={setCustomGladName}
            customGladGender={customGladGender}
            onChangeCustomGladGender={setCustomGladGender}
            customGladProfession={customGladProfession}
            onChangeCustomGladProfession={setCustomGladProfession}
            customGladWeaponTier={customGladWeaponTier}
            onChangeCustomGladWeaponTier={setCustomGladWeaponTier}
            personalBattleSquadIds={personalBattleSquadIds}
            onToggleSquadMember={(id) =>
              setPersonalBattleSquadIds((prev) =>
                prev.includes(id)
                  ? prev.filter((x) => x !== id)
                  : prev.length >= 4
                    ? [...prev.slice(1), id]
                    : [...prev, id]
              )
            }
            stadiumsCatalog={FULL_STADIUM_CATALOG}
            selectedStadiumId={selectedStadiumId}
            onChangeSelectedStadiumId={setSelectedStadiumId}
            stadiumChampionId={stadiumChampionId}
            onChangeStadiumChampionId={setStadiumChampionId}
            challengeMode={challengeMode}
            onChangeChallengeMode={setChallengeMode}
            challengeSquadSize={challengeSquadSize}
            onChangeChallengeSquadSize={setChallengeSquadSize}
            challengeOpponentKind={challengeOpponentKind}
            onChangeChallengeOpponentKind={setChallengeOpponentKind}
            challengeRivalId={challengeRivalId}
            onChangeChallengeRivalId={setChallengeRivalId}
            stadiumSearch={stadiumSearch}
            onChangeStadiumSearch={setStadiumSearch}
            stadiumStats={stadiumStats}
            lastArenaVictoryBanner={lastArenaVictoryBanner}
            onDismissLastArenaVictory={() => setLastArenaVictoryBanner(null)}
            quadAtlas={quadAtlas}
            resourceNotifications={resourceNotifications}
            guideNewsItems={guideNewsItems}
            guideSubTab={guideSubTab}
            liveSession={liveSession}
            bankStandings={bankStandings}
            fallenNodes={fallenNodes}
            vendettas={vendettas}
            councilRanks={councilRanks}
            logs={logs}
            aiDirectorEnabled={aiDirectorEnabled}
            onToggleAiDirectorEnabled={() => setAiDirectorEnabled((v) => !v)}
            aiDirectorBusy={aiDirectorBusy}
            aiDirectorError={aiDirectorError}
            aiDirectorCommand={aiDirectorCommand}
            onChangeAiDirectorCommand={setAiDirectorCommand}
            aiDirectorMood={aiDirectorMood}
            aiDirectorHistory={aiDirectorHistory}
            onConsultDirector={handleConsultDirector}
            mapSizeOption={mapSizeOption}
            onChangeMapSizeOption={setMapSizeOption}
            customMapSizeInput={customMapSizeInput}
            onChangeCustomMapSizeInput={setCustomMapSizeInput}
            onApplyMapSize={handleApplyMapSize}
            resetConfirmPending={resetConfirmPending}
            onSetResetConfirmPending={setResetConfirmPending}
            onConfirmResetGame={confirmResetGame}
            onSaveGame={handleSaveGame}
            onLoadGame={handleLoadGame}
            onExportSaveFile={handleExportSaveFile}
            onImportSaveFile={handleImportSaveFile}
            initialNodeCount={initialNodeCount}
            cameraStyle={cameraStyle}
            onSetCameraStyle={(s) => apiRef.current?.setCameraStyle(s)}
            skyPreset={skyPreset}
            onChangeSkyPreset={(s) => {
              setSkyPreset(s);
              apiRef.current?.applySky(s);
            }}
            quantumMode={quantumMode}
            onChangeQuantumMode={(m) => {
              setQuantumMode(m);
              apiRef.current?.setQuantumMode(m);
            }}
            speedPresetIdx={speedPresetIdx}
            onChangeSpeedPresetIdx={setSpeedPresetIdx}
            speedPresets={SPEED_PRESETS}
            simPaused={simPaused}
            onToggleSimPaused={() => setSimPaused((p) => !p)}
            simSpeed={simSpeed}
            onCycleSimSpeed={() => setSimSpeed((s) => (s === 1 ? 2 : s === 2 ? 4 : 1))}
            showCornerMinimap={showCornerMinimap}
            onToggleCornerMinimap={() => setShowCornerMinimap((v) => !v)}
            musicPlayerVisible={musicPlayerVisible}
            onToggleMusicPlayer={() => setMusicPlayerVisible((v) => !v)}
            showHud={showHud}
            onToggleShowHud={() => setShowHud((h) => !h)}
            isFullscreen={isFullscreen}
            onToggleFullscreen={toggleFullscreen}
            touchActionMode={touchActionMode}
            onSetTouchActionMode={(m, closeMenu) => {
              setTouchActionMode(m);
              setDragStructuresEnabled(m === 'agarrar-obra');
              if (closeMenu) setUnifiedMenuOpen(false);
            }}
            dragStructuresEnabled={dragStructuresEnabled}
            sovereignMilestones={sovereignMilestones}
            completedMilestonesCount={completedMilestonesCount}
            renderThoughtsPanel={renderThoughtsPanel}
            renderCompetitionPanel={renderCompetitionPanel}
            onTeleportTo={(x, z, h) => apiRef.current?.teleportTo(x, z, h)}
            onFollowNode={(nodeId, x, z) => {
              setSelectedNodeId(nodeId);
              setFollowingNodeId(nodeId);
              apiRef.current?.teleportTo(x, z + 14, 12);
            }}
            onAdjustZoom={(factor) => apiRef.current?.adjustZoom(factor)}
            onSpawnRandomNode={(gender, prof, nearCam) =>
              apiRef.current?.spawnRandomNode(gender, prof, nearCam)
            }
            onSpawnPlayerNode={(prof, slot) =>
              apiRef.current?.spawnPlayerRandomNode(prof, slot ?? activeDuelPlayerRef.current)
            }
            onSpawnBulkPlayerNodes={(count, prof, slot) =>
              apiRef.current?.spawnBulkPlayerNodes(count, prof, slot ?? activeDuelPlayerRef.current)
            }
            onStartPlacingPlayerKingdom={(slot) => startPlacingCapitalForSlot(slot)}
            onAutoLocatePlayerKingdom={(slot) => {
              const targetSlot = slot ?? activeDuelPlayerRef.current;
              if (targetSlot === 'J2' && !liveSession.multiplayer.active) {
                liveSession.startMultiplayerDuel();
              }
              apiRef.current?.autoLocatePlayerKingdom(targetSlot);
            }}
            onFocusPlayerCapital={(slot) =>
              apiRef.current?.focusPlayerCapital(slot ?? activeDuelPlayerRef.current)
            }
            onSelectPlayerAndCapital={selectAndFocusMultiplayerSlot}
            onTogglePlayerAndCapital={togglePlayerAndCapital}
            onOrderGather={(nodeId, slot) =>
              apiRef.current?.orderPlayerNodeGather(nodeId, slot ?? activeDuelPlayerRef.current)
            }
            onFortifyPlayerWall={(slot) =>
              apiRef.current?.fortifyPlayerKingdomWall(slot ?? activeDuelPlayerRef.current)
            }
            onRepairPlayerWall={(slot) =>
              apiRef.current?.repairPlayerKingdomWall(slot ?? activeDuelPlayerRef.current)
            }
            onAutoArrangeKingdom={(slot) =>
              apiRef.current?.autoArrangePlayerKingdom(slot ?? activeDuelPlayerRef.current)
            }
            onDelegateStadium={(subId, stadId, slot) =>
              apiRef.current?.delegateStadiumOrder(
                getKingdomIdForSlot(slot ?? activeDuelPlayerRef.current),
                subId,
                stadId
              )
            }
            onExecuteDirectCommand={(cmd) =>
              apiRef.current?.executeDirectStrategicCommand(cmd) ?? {
                ok: false,
                commandTitle: cmd.title,
                objectiveLabel: cmd.objectiveLabel,
                unitsDeployed: 0,
                resourcesSpentLabel: cmd.budgetLabel,
                impactAchieved: 'Motor 3D inicializando.',
              }
            }
            onSetGuardAssignment={(nodeId, role) =>
              apiRef.current?.setGuardAssignment(nodeId, role)
            }
            onBuildStructure={(kind) =>
              apiRef.current?.buildPlayerStructure(
                kind,
                undefined,
                undefined,
                activeDuelPlayerRef.current
              )
            }
            onConnectRoadToNearest={() => apiRef.current?.connectRoadToNearest()}
            onBuildPlannedRoad={(id) => apiRef.current?.buildPlannedRoad(id)}
            onDiscardPlannedRoad={(id) => apiRef.current?.discardPlannedRoad(id)}
            onConvertDirectRouteToRoad={(id) => Boolean(apiRef.current?.convertDirectRouteToRoad(id))}
            onFortifyRoad={(id) => apiRef.current?.fortifyRoad(id)}
            onRepairRoadEdges={(id) => apiRef.current?.repairRoadEdges(id)}
            onBuildPlannedWall={(id) => apiRef.current?.buildPlannedWall(id)}
            onDiscardPlannedWall={(id) => apiRef.current?.discardPlannedWall(id)}
            onFortifySmartWall={(id) => apiRef.current?.fortifySmartWall(id)}
            onRepairSmartWall={(id) => apiRef.current?.repairSmartWall(id)}
            onStartPlacingFloatingCity={() => {
              setPlacingKingdomSlot(null);
              setPlacingFloatingCity(true);
              setUnifiedMenuOpen(false);
            }}
            onBuyFloatingCityAtCamera={() => {
              const spot = apiRef.current?.getCameraLookSpot() ?? { x: 0, z: 0 };
              buyAndPlacePlayerFloatingCity(spot.x, spot.z);
            }}
            onOpenMiniatureCity={(cityId) => {
              setUnifiedMenuOpen(false);
              setActiveMiniatureCityId(cityId);
            }}
            onToggleFloatingCityTourism={(cityId) =>
              setFloatingCities((prev) =>
                prev.map((c) => (c.id === cityId ? { ...c, tourismOpen: !c.tourismOpen } : c))
              )
            }
            onChangeFloatingCityTicketPrice={(cityId, price) =>
              setFloatingCities((prev) =>
                prev.map((c) => (c.id === cityId ? { ...c, ticketPriceAuQ: price } : c))
              )
            }
            onSimulateNpcFloatingCity={handleSimulateNpcFloatingCityPurchase}
            onInteractFloatingCity={(cityId) => {
              setUnifiedMenuOpen(false);
              handleInteractFloatingCity(cityId);
            }}
            onDeployVehicle={(factionId, slot) =>
              apiRef.current?.deployPlayerVehicle(factionId, slot ?? activeDuelPlayerRef.current)
            }
            onSelectAlignment={handleSelectAlignment}
            onSetDiplomacy={(kingdomId, status) =>
              apiRef.current?.setKingdomDiplomacyStatus(kingdomId, status)
            }
            onSpawnNpcKingdoms={() => apiRef.current?.startRandomKingdomsWorld(6, 48)}
            onSpawnCoalition={() => apiRef.current?.spawnAutonomousCoalition(12)}
            onConsolidateKingdom={() => apiRef.current?.formKingdomNow()}
            onDepositToWallet={handleDepositToWallet}
            onAutoSplitWallet={handleAutoSplitWallet}
            onRenamePocket={handleRenamePocket}
            onChangePocketPurpose={handleChangePocketPurpose}
            onAdjustPocketSplit={handleAdjustPocketSplit}
            onTransferPocket={handleTransferPocket}
            onExecutePocketDestination={handleExecutePocketDestination}
            onDispatchTradeContract={(targetKingdomId) =>
              apiRef.current?.dispatchTradeContract({
                kind: tradeKind,
                targetKingdomId,
                resourceKey: tradeResourceKey,
                amount: tradeAmount,
                routeMode: tradeRouteMode,
                manualWaypoints: manualWaypointsDraft,
                tollEscortTier,
              })
            }
            onOpenStructureHub={(tab) => openStructureHub(tab)}
            onOpenRoadMarket={() => setRoadMarketOpen(true)}
            onOpenReincarnationModal={(tab) => setReincarnationModal({ tab })}
            onSacredRitual={handleSacredRitual}
            onTriggerAeterEvent={handleTriggerAeterEvent}
            onVoteAeterBank={handleVoteAeterBank}
            onSpawnCustomGladiator={() => {
              apiRef.current?.spawnCustomGladiator({
                name: customGladName,
                gender: customGladGender,
                profession: customGladProfession,
                weaponTier: customGladWeaponTier,
              });
              setCustomGladName('');
            }}
            onOpenChallengeModal={(opts) => setChallengeModal(opts)}
            onStartSquadFight={() => {
              const squadNodes = characters.filter(
                (c) => c.isAlive && c.isPlayerOwned && personalBattleSquadIds.includes(c.id)
              );
              if (squadNodes.length === 0) return;
              setUnifiedMenuOpen(false);
              startStadiumFight(selectedStadiumId, squadNodes[0].id, {
                mode: squadNodes.length > 1 ? 'grupo' : '1v1',
                squadSize: Math.max(2, Math.min(4, squadNodes.length)) as 2 | 3 | 4,
                opponentKind: challengeOpponentKind,
                rivalId: challengeRivalId,
                squadIds: squadNodes.map((n) => n.id),
              });
            }}
            onEnterSpectator={() => {
              setUnifiedMenuOpen(false);
              handleEnterSpectatorFromModal({
                stadiumId: selectedStadiumId,
                challengerId: stadiumChampionId || '',
                targetId: challengeRivalId || 'GUARDIAN',
              });
            }}
            onMarkGuideRead={() => setUnreadGuideCount(0)}
            onClearGuideNotifications={() => {
              setResourceNotifications([]);
              setGuideNewsItems([]);
              setUnreadGuideCount(0);
            }}
            onExecuteGeminiOption={executeGeminiOption}
            onGetCameraLookSpot={() => apiRef.current?.getCameraLookSpot() ?? { x: 0, z: 0 }}
            kingdomPreferences={kingdomPreferences}
            activeEnvoys={activeEnvoysUi}
            treatyTalks={treatyTalks}
            smartNpcs={smartNpcs}
            npcLearningBusyId={npcLearningBusyId}
            autoNpcLearning={autoNpcLearning}
            envoyError={envoyError}
            isNegotiatingTreaty={isNegotiatingTreaty}
            onDispatchTreatyEnvoy={(payload) => {
              apiRef.current?.dispatchTreatyEnvoy({
                ...payload,
                direction: 'player-to-npc',
              });
            }}
            onFocusEnvoy={(id) => apiRef.current?.focusMessenger(id)}
            onAccelerateEnvoy={(id) => apiRef.current?.accelerateMessenger(id)}
            onPlayTalkAudio={(talk) => void playTreatyTalkAudio(talk)}
            onTriggerNpcLearn={(npcId) => void triggerSmartNpcLearning(npcId)}
            onToggleAutoNpcLearning={() => setAutoNpcLearning((prev) => !prev)}
            aiGuideNpc={aiGuideNpc}
            aiAutoPlayEnabled={aiAutoPlayEnabled}
            aiAutoPlayBusy={aiAutoPlayBusy}
            aiAutoPlayLog={aiAutoPlayLog}
            guideRulesContext={getGuideRulesContext()}
            onToggleAiAutoPlay={toggleKingdomAutoGovernment}
            onTriggerAiAutoPlayNow={() => void executeAiAutoPlayTurn()}
            onSpeakGuideLine={(text) => void speakGuideNarration(text)}
            onSendGuideChat={handleDirectGuideChat}
            guideChatBusy={guideChatBusy}
          />
        </div>

        {/* ZONE 3: Clean Non-Overlapping 3-Slot Bottom Grid (Left: Music · Center: Context & Inspection · Right: Minimap) */}
        <div className="grid shrink-0 grid-cols-1 gap-2 lg:grid-cols-[248px_minmax(0,1fr)_206px] lg:items-end lg:gap-3">
          {/* Bottom-Left (Desktop): Docked Music Player */}
          <div className="hidden lg:flex items-end justify-start">
            {showHud && !activeArenaBattle && !spectatorSession && (
              <MusicPlayerWidget
                visible={musicPlayerVisible}
                inlineDock
                onPowerOff={() => setMusicPlayerVisible(false)}
              />
            )}
          </div>

          {/* Bottom-Center: Nearby Door + RTS Squad + Gaze Inspection + Active Context/Duel Dock */}
          <div className="flex min-w-0 flex-col items-center justify-end gap-1.5">
            {showHud &&
              nearbyDoorStadiumId &&
              !spectatorSession &&
              !activeArenaBattle &&
              !challengeModal && (() => {
                const st = FULL_STADIUM_CATALOG.find(
                  (s) => s.id === nearbyDoorStadiumId
                );
                if (!st) return null;
                return (
                  <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2 rounded-xl border border-cyan-400/70 bg-[#060e1f]/95 px-3.5 py-2 font-sans text-xs text-slate-100 shadow-2xl">
                    <span>
                      Puerta de Dimensión: <strong style={{ color: st.accentCss }}>{st.name}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setChallengeModal({
                          stadiumId: st.id,
                          challengerId: stadiumChampionId || '',
                          insideStadium: true,
                        })
                      }
                      className="rounded-lg border border-rose-400/75 bg-rose-900/80 px-3 py-1 text-[11px] font-semibold text-white hover:bg-rose-800 whitespace-nowrap cursor-pointer"
                    >
                      Entrar (Espectador / Combatiente)
                    </button>
                  </div>
                );
              })()}

            {showHud &&
              selectedUnitIds.length > 0 &&
              !selectedStructure &&
              !activeArenaBattle &&
              !spectatorSession && (
                <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-1.5 rounded-xl border border-cyan-400/65 bg-[#061022]/94 px-3 py-1.5 text-[11px] text-cyan-100 shadow-xl">
                  <span className="font-mono font-bold tabular-nums text-cyan-300">
                    {selectedUnitIds.length} tropa{selectedUnitIds.length === 1 ? '' : 's'} RTS
                  </span>
                  <button
                    type="button"
                    onClick={() => apiRef.current?.advancePlayerTroops(120, 'frente', 'J1')}
                    className="rounded border border-cyan-500/60 bg-cyan-950/80 px-2.5 py-1 text-[11px] font-semibold text-cyan-100 hover:bg-cyan-900 cursor-pointer"
                  >
                    Avanzar
                  </button>
                  <button
                    type="button"
                    onClick={() => apiRef.current?.orderPlayerNodeGather()}
                    className="rounded border border-emerald-500/60 bg-emerald-950/80 px-2.5 py-1 text-[11px] font-semibold text-emerald-100 hover:bg-emerald-900 cursor-pointer"
                  >
                    Extraer
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedUnitIds([])}
                    aria-label="Limpiar selección de tropas"
                    className="rounded border border-slate-700 bg-slate-900 p-1 text-slate-300 hover:text-white cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

            {/* First-Person Non-Structure Gaze Readout: Compact single-line bottom strip (never blocks horizon/top bar) */}
            {cameraStyle === 'primera-persona' &&
              showHud &&
              !unifiedMenuOpen &&
              !activeArenaBattle &&
              !spectatorSession &&
              gazeInspect &&
              !gazeInspect.isStructure && (
                <div className="pointer-events-none flex max-w-full flex-wrap items-center justify-center gap-1.5 rounded-full border border-slate-700/75 bg-[#050b18]/86 px-3.5 py-1 text-[11px] text-slate-200 shadow-lg">
                  <span className="font-semibold text-amber-300">{gazeInspect.category}</span>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span className="font-semibold text-white truncate max-w-[200px] sm:max-w-none">
                    {gazeInspect.title}
                  </span>
                  {gazeInspect.distanceM !== null && (
                    <>
                      <span aria-hidden="true" className="text-slate-600">·</span>
                      <span className="font-mono text-cyan-200 tabular-nums">{gazeInspect.distanceM}m</span>
                    </>
                  )}
                  {gazeInspect.details.length > 0 && (
                    <>
                      <span aria-hidden="true" className="hidden sm:inline text-slate-600">·</span>
                      <span className="hidden sm:inline font-mono text-slate-300 tabular-nums truncate max-w-[260px]">
                        {gazeInspect.details.slice(0, 3).join(' · ')}
                      </span>
                    </>
                  )}
                </div>
              )}

            {/* First-Person Persistent Structure Inspection Card (cleanly anchored in bottom-center above dock) */}
            {cameraStyle === 'primera-persona' &&
              showHud &&
              !unifiedMenuOpen &&
              !activeArenaBattle &&
              !spectatorSession &&
              gazeInspect &&
              gazeInspect.isStructure && (
                <div
                  onPointerEnter={() => {
                    gazePanelHoveredRef.current = true;
                  }}
                  onPointerLeave={() => {
                    gazePanelHoveredRef.current = false;
                  }}
                  className="pointer-events-auto relative w-full max-w-xl max-h-[34dvh] overflow-y-auto sci-scroll rounded-2xl border border-amber-400/50 bg-[#050b18]/92 px-3 py-2.5 sm:px-3.5 sm:py-3 text-slate-100 shadow-2xl"
                >
                  <div className="aeter-gold-hairline pointer-events-none absolute inset-x-0 top-0 h-[1.5px]" />
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-amber-300">
                        <span>{gazeInspect.category}</span>
                        {gazeInspect.distanceM !== null && (
                          <>
                            <span aria-hidden="true" className="text-slate-500">·</span>
                            <span className="font-mono text-cyan-200 tabular-nums">
                              {gazeInspect.distanceM}m
                            </span>
                          </>
                        )}
                        {gazeInspect.coordsText && (
                          <>
                            <span aria-hidden="true" className="text-slate-500">·</span>
                            <span className="font-mono text-slate-400 tabular-nums">
                              ({gazeInspect.coordsText})
                            </span>
                          </>
                        )}
                      </div>
                      <div className="mt-0.5 truncate font-display text-sm font-bold text-white">
                        {gazeInspect.title}
                      </div>
                      <div className="text-xs leading-snug text-slate-300">
                        {gazeInspect.subtitle}
                      </div>
                      {gazeInspect.details.length > 0 && (
                        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-cyan-200 font-mono tabular-nums">
                          {gazeInspect.details.map((det, idx) => (
                            <span key={`${gazeInspect.key}-d-${idx}`} className="truncate max-w-[260px]">
                              {idx > 0 ? '· ' : ''}
                              {det}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => setGazePanelPinned((p) => !p)}
                        title={gazePanelPinned ? 'Soltar fijación de estructura' : 'Fijar detalles de estructura'}
                        className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                          gazePanelPinned
                            ? 'border-amber-400 bg-amber-400 text-slate-950'
                            : 'border-slate-700 bg-slate-900/90 text-slate-300 hover:border-amber-400/60 hover:text-white'
                        }`}
                      >
                        {gazePanelPinned ? 'Fijado' : 'Fijar'}
                      </button>
                      {gazePanelPinned && (
                        <button
                          type="button"
                          onClick={() => {
                            gazePanelHoveredRef.current = false;
                            setGazePanelPinned(false);
                            setGazeInspect(null);
                          }}
                          aria-label="Cerrar inspección de estructura"
                          className="rounded-lg border border-slate-700 bg-slate-900/90 p-1.5 text-slate-300 hover:text-white cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                  {gazeInspect.actions.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-slate-800 pt-2.5">
                      {gazeInspect.actions.map((act) => (
                        <button
                          key={act.id}
                          type="button"
                          onClick={() =>
                            apiRef.current?.triggerGazeAction(
                              gazeInspect.targetKind,
                              gazeInspect.targetId,
                              gazeInspect.bankKind,
                              act.id
                            )
                          }
                          className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                            act.tone === 'amber'
                              ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                              : act.tone === 'emerald'
                                ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                                : act.tone === 'rose'
                                  ? 'bg-rose-600 text-white hover:bg-rose-500'
                                  : 'bg-slate-800 text-cyan-200 hover:bg-slate-700'
                          }`}
                        >
                          {act.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

            {/* Mutually Exclusive Bottom-Center Primary Bar */}
            {showHud && activeArenaBattle ? (
              <StadiumCardDuelPanel
                stadiumName={
                  FULL_STADIUM_CATALOG.find(
                    (s) => s.id === activeArenaBattle.stadiumId
                  )?.name ?? 'Estadio del Globo'
                }
                challengeMode={activeArenaBattle.challengeMode}
                opponentKind={activeArenaBattle.opponentKind}
                championName={activeArenaBattle.championName}
                allyRosterNames={activeArenaBattle.allyRosterNames}
                guardianName={activeArenaBattle.guardianName}
                enemyRosterNames={activeArenaBattle.enemyRosterNames}
                duel={activeArenaBattle.cardDuel}
                combatCameraMode={combatCameraMode}
                tacticalOrder={activeArenaBattle.tacticalOrder}
                activeBet={activeArenaBattle.activeBet}
                onToggleCameraMode={() =>
                  setCombatCameraMode((prev) =>
                    prev === 'primera-persona'
                      ? 'sobre-combatiente'
                      : 'primera-persona'
                  )
                }
                onPlayCard={handlePlayDuelCard}
                onEndPlayerTurn={handleEndDuelPlayerTurn}
                onToggleAutoPlay={handleToggleDuelAutoPlay}
                onRetreat={() => {
                  setActiveArenaBattle(null);
                  apiRef.current?.closeAllStadiumInteriors();
                  onAppendLog(
                    'Retirada táctica del Estadio; el coliseo vuelve a sellarse.',
                    'info'
                  );
                }}
              />
            ) : showHud && spectatorSession ? (
              <div className="pointer-events-auto sci-scroll max-h-[38dvh] w-full max-w-[540px] overflow-y-auto rounded-2xl border border-cyan-400/75 bg-[#060e1f]/96 p-2.5 sm:p-3 font-sans text-xs text-slate-100 shadow-2xl">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <Eye className="h-4 w-4 shrink-0 text-cyan-300" />
                    <div className="min-w-0">
                      <div className="truncate font-display text-[12px] font-bold text-cyan-200">
                        {spectatorSession.stadiumName} · Bolsa +{spectatorSession.stadiumRewardAuQ} Au-Q
                      </div>
                      <div className="text-[10px] text-emerald-300">
                        Gradas (Inmune) · Orden: {spectatorSession.tacticalOrder.toUpperCase()}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      apiRef.current?.exitSpectatorThroughDoor(
                        spectatorSession.stadiumId
                      )
                    }
                    className="rounded-lg border border-amber-400/70 bg-amber-950/80 px-2.5 py-1 text-[10px] font-semibold text-amber-100 hover:bg-amber-900 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Salir por Puerta
                  </button>
                </div>

                <div className="mt-2 grid grid-cols-2 gap-1.5 text-[10px]">
                  <div className="rounded-lg border border-cyan-500/40 bg-[#040914] px-2.5 py-1.5">
                    <div className="flex justify-between font-semibold text-cyan-200">
                      <span className="truncate pr-1">{spectatorSession.allyName}</span>
                      <span className="font-mono tabular-nums">
                        {spectatorSession.allyHp}/{spectatorSession.allyMaxHp}
                      </span>
                    </div>
                    <div className="mt-0.5 font-mono text-[9px] text-amber-300 tabular-nums">
                      Saldo: {spectatorSession.allyBalance} Au-Q
                    </div>
                  </div>
                  <div className="rounded-lg border border-rose-500/40 bg-[#12060d] px-2.5 py-1.5">
                    <div className="flex justify-between font-semibold text-rose-200">
                      <span className="truncate pr-1">{spectatorSession.enemyName}</span>
                      <span className="font-mono tabular-nums">
                        {spectatorSession.enemyHp}/{spectatorSession.enemyMaxHp}
                      </span>
                    </div>
                    <div className="mt-0.5 font-mono text-[9px] text-amber-300 tabular-nums">
                      Saldo: {spectatorSession.enemyBalance} Au-Q
                    </div>
                  </div>
                </div>

                {spectatorSession.bet && (
                  <div className="mt-1.5 flex items-center justify-between rounded-lg border border-amber-400/45 bg-amber-950/35 px-2.5 py-1 text-[10px]">
                    <span className="truncate text-amber-200">
                      🎟 Apuesta por <strong className="text-white">{spectatorSession.bet.backedName}</strong>
                    </span>
                    <span className="shrink-0 font-mono font-bold text-emerald-300 tabular-nums">
                      {spectatorSession.bet.stake} → +{spectatorSession.bet.potentialPayout} {spectatorSession.bet.currency === 'auQ' ? 'Au-Q' : 'Paz'}
                    </span>
                  </div>
                )}

                {spectatorSession.allyId && (
                  <div className="mt-1.5 grid grid-cols-3 gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        apiRef.current?.commandSpectatorGladiator('ofensiva')
                      }
                      className={`min-h-[28px] rounded-lg border px-2 py-1 text-[10px] font-semibold cursor-pointer ${
                        spectatorSession.tacticalOrder === 'ofensiva'
                          ? 'border-rose-400 bg-rose-900/75 text-white'
                          : 'border-rose-500/40 bg-[#12060d] text-rose-200 hover:border-rose-400'
                      }`}
                    >
                      ⚔ Ofensiva
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        apiRef.current?.commandSpectatorGladiator('defensiva')
                      }
                      className={`min-h-[28px] rounded-lg border px-2 py-1 text-[10px] font-semibold cursor-pointer ${
                        spectatorSession.tacticalOrder === 'defensiva'
                          ? 'border-emerald-400 bg-emerald-900/75 text-white'
                          : 'border-emerald-500/40 bg-[#051510] text-emerald-200 hover:border-emerald-400'
                      }`}
                    >
                      🛡 Guardia
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        apiRef.current?.commandSpectatorGladiator('golpe-aeter')
                      }
                      className="min-h-[28px] rounded-lg border border-cyan-400/70 bg-cyan-900/75 px-2 py-1 text-[10px] font-semibold text-white hover:bg-cyan-800 cursor-pointer"
                    >
                      ⚡ Golpe Aéter
                    </button>
                  </div>
                )}
              </div>
            ) : showHud && selectedStructure ? (
              <div className="pointer-events-auto sci-scroll flex max-h-[32dvh] max-w-full flex-wrap items-center justify-center gap-1.5 overflow-y-auto rounded-xl border border-emerald-400/65 bg-[#051214]/96 px-3 py-2 font-sans text-xs text-slate-100 shadow-2xl">
                <div className="flex items-center gap-2 pr-1">
                  <Hammer className="h-3.5 w-3.5 text-emerald-400" />
                  <span className="font-display font-bold text-emerald-200">
                    {selectedStructure.label}
                  </span>
                  <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                    ({selectedStructure.x}, {selectedStructure.z}) · {selectedStructure.rotYDeg}°
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setTouchActionMode('agarrar-obra');
                    setDragStructuresEnabled(true);
                  }}
                  className={`flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer ${
                    dragStructuresEnabled || touchActionMode === 'agarrar-obra'
                      ? 'border-emerald-400 bg-emerald-700 text-white'
                      : 'border-emerald-500/55 bg-emerald-950/75 text-emerald-200 hover:bg-emerald-900'
                  }`}
                >
                  <Hand className="h-3.5 w-3.5" />
                  <span>Agarrar y Mover</span>
                </button>
                <button
                  type="button"
                  onClick={() => apiRef.current?.rotateSelectedStructure()}
                  className="flex items-center gap-1 rounded-lg border border-cyan-500/55 bg-cyan-950/75 px-2.5 py-1.5 text-[11px] font-semibold text-cyan-100 hover:bg-cyan-900 cursor-pointer"
                >
                  <RotateCw className="h-3.5 w-3.5" />
                  <span>Rotar 45°</span>
                </button>
                {selectedStructure.kind === 'carretera' ? (
                  <>
                    <span className="font-mono text-[11px] font-semibold text-yellow-200 tabular-nums px-1">
                      {selectedStructure.isFunctional ? 'Activa' : 'Sin Mercado'} · Fort. Nv.{selectedStructure.fortificationLevel ?? 0}/5 · +{selectedStructure.tollsCollected ?? 0} Au-Q
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        apiRef.current?.fortifyRoad(selectedStructure.id)
                      }
                      className="flex items-center gap-1 rounded-lg border border-amber-400/70 bg-amber-900/75 px-2.5 py-1.5 text-[11px] font-semibold text-amber-100 hover:bg-amber-800 cursor-pointer"
                    >
                      <Shield className="h-3.5 w-3.5" />
                      <span>Fortificar</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        apiRef.current?.repairRoadEdges(selectedStructure.id)
                      }
                      className="flex items-center gap-1 rounded-lg border border-cyan-400/70 bg-cyan-950/75 px-2.5 py-1.5 text-[11px] font-semibold text-cyan-100 hover:bg-cyan-900 cursor-pointer"
                    >
                      <Wrench className="h-3.5 w-3.5" />
                      <span>Reparar</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        apiRef.current?.connectRoadToNearest(selectedStructure.id)
                      }
                      className="flex items-center gap-1 rounded-lg border border-yellow-400/70 bg-yellow-900/75 px-2.5 py-1.5 text-[11px] font-semibold text-yellow-100 hover:bg-yellow-800 cursor-pointer"
                    >
                      <Link2 className="h-3.5 w-3.5" />
                      <span>Conectar</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setRoadMarketOpen(true)}
                      className="flex items-center gap-1 rounded-lg border border-emerald-400/70 bg-emerald-950/80 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-900 cursor-pointer"
                    >
                      <Store className="h-3.5 w-3.5" />
                      <span>Materiales</span>
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        if (selectedStructure.kind === 'mercado') openStructureHub('mercado');
                        else if (selectedStructure.kind === 'equipo-mejoras-armas')
                          openStructureHub('armeria');
                        else if (selectedStructure.kind === 'recoleccion-pura')
                          openStructureHub('recoleccion');
                        else openStructureHub('nucleo');
                      }}
                      className="flex items-center gap-1 rounded-lg border border-amber-500/55 bg-amber-950/75 px-2.5 py-1.5 text-[11px] font-semibold text-amber-100 hover:bg-amber-900 cursor-pointer"
                    >
                      <Store className="h-3.5 w-3.5" />
                      <span>Abrir Función</span>
                    </button>
                    {selectedStructure.kind === 'mercado' && (
                      <button
                        type="button"
                        onClick={() => setRoadMarketOpen(true)}
                        className="flex items-center gap-1 rounded-lg border border-emerald-400/70 bg-emerald-950/80 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-900 cursor-pointer"
                      >
                        <Store className="h-3.5 w-3.5" />
                        <span>Materiales</span>
                      </button>
                    )}
                  </>
                )}
                <button
                  type="button"
                  onClick={() =>
                    apiRef.current?.teleportTo(
                      selectedStructure.x,
                      selectedStructure.z + 24,
                      24
                    )
                  }
                  className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-[11px] text-slate-200 hover:border-cyan-400 cursor-pointer"
                >
                  <Crosshair className="h-3.5 w-3.5" />
                  <span>Centrar</span>
                </button>
                <button
                  type="button"
                  onClick={() => apiRef.current?.clearSelectedStructure()}
                  aria-label="Deseleccionar estructura"
                  className="rounded-lg border border-slate-700 bg-slate-900 p-1.5 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : null}
          </div>

          {/* Bottom Row Corners on Mobile (<lg) + Right Corner on Desktop (lg+): Music & Expandable Minimap */}
          <div className="flex flex-col gap-1.5 lg:contents">
            <div className="flex items-end justify-between gap-2 lg:justify-end">
              <div className="lg:hidden">
                {showHud && !activeArenaBattle && !spectatorSession && (
                  <MusicPlayerWidget
                    visible={musicPlayerVisible}
                    inlineDock
                    onPowerOff={() => setMusicPlayerVisible(false)}
                  />
                )}
              </div>

              {showHud && showCornerMinimap && !activeArenaBattle && !spectatorSession && (
                <div
                  className={
                    minimapMinimized
                      ? 'hidden lg:block pointer-events-auto shrink-0'
                      : 'pointer-events-auto shrink-0'
                  }
                >
                  <div className="aeter-panel relative overflow-hidden rounded-xl border border-amber-400/35 bg-[#050b18]/95 p-2 shadow-2xl">
                    <div className="aeter-gold-hairline pointer-events-none absolute inset-x-0 top-0 h-[1.5px]" />
                    {!minimapMinimized && (
                      <div className="mb-1.5 flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-[#040812]/90 px-2 py-1 text-[10px] text-slate-300">
                        <span className="font-mono text-[10px] text-slate-400 tabular-nums">
                          Alt {Math.round(telemetry.y)}m · {telemetry.groundElev}m
                        </span>
                        <button
                          type="button"
                          onClick={() => apiRef.current?.teleportTo(telemetry.x, telemetry.z, 16)}
                          className="rounded bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-amber-200 hover:bg-slate-800 cursor-pointer"
                          title="Acercar zoom a 16m"
                        >
                          16m
                        </button>
                      </div>
                    )}
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="flex items-center gap-1.5 font-semibold text-amber-100">
                        <MapIcon className="h-3.5 w-3.5 text-amber-300 shrink-0" />
                        <span className="font-mono tabular-nums whitespace-nowrap">
                          {minimapMinimized
                            ? `${telemetry.x}, ${telemetry.z}`
                            : 'MINIMAPA'}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setMinimapMinimized((m) => !m)}
                        aria-label={
                          minimapMinimized ? 'Expandir minimapa' : 'Minimizar minimapa'
                        }
                        className="flex items-center gap-1 rounded border border-slate-700 bg-slate-900/90 px-1.5 py-0.5 text-[10px] font-semibold text-slate-200 hover:border-amber-400 hover:text-amber-200 cursor-pointer whitespace-nowrap"
                      >
                        {minimapMinimized ? (
                          <>
                            <ChevronUp className="h-3 w-3" />
                            <span>Mapa</span>
                          </>
                        ) : (
                          <>
                            <ChevronDown className="h-3 w-3" />
                            <span>Ocultar</span>
                          </>
                        )}
                      </button>
                    </div>

                    {!minimapMinimized && (
                      <div className="mt-1.5 flex flex-col gap-1">
                        <div className="flex items-center justify-between text-[10px] text-slate-400">
                          <span>Clic para volar</span>
                          {minimapHoverCoords && (
                            <span className="font-mono font-bold text-amber-300 tabular-nums">
                              ({minimapHoverCoords.x}, {minimapHoverCoords.z})
                            </span>
                          )}
                        </div>
                        <canvas
                          ref={radarCanvasRef}
                          width={180}
                          height={180}
                          onClick={handleMinimapClick}
                          onMouseMove={(e) =>
                            setMinimapHoverCoords(getMinimapWorldCoords(e))
                          }
                          onMouseLeave={() => setMinimapHoverCoords(null)}
                          className="h-[136px] w-[136px] sm:h-[180px] sm:w-[180px] cursor-crosshair rounded border border-amber-400/35"
                        />
                        <div className="flex items-center justify-between text-[9px] text-slate-400">
                          <span className="text-emerald-300">◎ Estadios</span>
                          <span className="text-violet-300">◈ Fuentes</span>
                          <span className="text-yellow-300">◆ Reliquia</span>
                          <span className="text-amber-300">▢ Reinos</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {showHud && !unifiedMenuOpen && !activeArenaBattle && !spectatorSession && (
              <MobileGameDock
                activeMenuId={activeMenuId}
                activeSubMenuId={activeSubMenuId}
                unifiedMenuOpen={unifiedMenuOpen}
                unreadNotifications={unreadGuideCount}
                voiceActive={
                  liveSession.micActive || liveSession.liveStatus === 'conectado'
                }
                voiceSpeaking={liveSession.isAiSpeaking}
                cameraStyle={cameraStyle}
                isPointerLocked={isPointerLocked}
                gravityEnabled={gravityEnabled}
                skyPreset={skyPreset}
                showCornerMinimap={showCornerMinimap && !minimapMinimized}
                musicPlayerVisible={musicPlayerVisible}
                isFullscreen={isFullscreen}
                coordsText={`${telemetry.x}, ${telemetry.z}`}
                onSelectMenu={(menuId, subMenuId) => {
                  navigateUnifiedMenu(menuId, subMenuId);
                }}
                onTouchMoveChange={(fwd, strafe, vert = 0) => {
                  touchMoveVecRef.current.fwd = fwd;
                  touchMoveVecRef.current.strafe = strafe;
                  touchMoveVecRef.current.vert = vert;
                }}
                onTogglePointerLock={() => apiRef.current?.togglePointerLock()}
                onToggleGravity={() => setGravityEnabled((g) => !g)}
                onFocusCapital={() => apiRef.current?.focusPlayerCapital('J1')}
                onSpawnTroop={() => apiRef.current?.spawnPlayerRandomNode()}
                onCycleSky={() => {
                  const order: SkyPresetId[] = [
                    'dia-despejado',
                    'atardecer',
                    'noche-estrellada',
                    'onirico-sueno',
                  ];
                  const next = order[(order.indexOf(skyPreset) + 1) % order.length];
                  setSkyPreset(next);
                  apiRef.current?.applySky(next);
                }}
                onZoomIn={() => apiRef.current?.adjustZoom(0.76)}
                onZoomOut={() => apiRef.current?.adjustZoom(1.32)}
                onToggleCornerMinimap={() => {
                  if (!showCornerMinimap || minimapMinimized) {
                    setShowCornerMinimap(true);
                    setMinimapMinimized(false);
                  } else {
                    setMinimapMinimized(true);
                  }
                }}
                onToggleMusicPlayer={() => setMusicPlayerVisible((v) => !v)}
                onToggleFullscreen={toggleFullscreen}
              />
            )}
          </div>
        </div>
      </div>

      {/* Contextual Menu when clicking a Unit in the 3D Scene */}
      {showHud && nodeContextMenu && (() => {
        const ctxNode = characters.find((c) => c.id === nodeContextMenu.nodeId);
        if (!ctxNode) return null;
        const containerW = containerRef.current?.clientWidth ?? 360;
        const containerH = containerRef.current?.clientHeight ?? 620;
        const menuW = Math.min(296, Math.max(220, containerW - 16));
        const leftPx = Math.max(
          8,
          Math.min(containerW - menuW - 8, nodeContextMenu.screenX + 12)
        );
        const topPx = Math.max(
          56,
          Math.min(Math.max(64, containerH - 280), nodeContextMenu.screenY + 8)
        );
        const isVendor =
          ctxNode.profession === 'herrero' || ctxNode.profession === 'comerciante';
        const tierSpec = getCardTierInfo(ctxNode.cardNumber);
        return (
          <div
            style={{ left: `${leftPx}px`, top: `${topPx}px` }}
            className="aeter-panel sci-scroll pointer-events-auto absolute z-30 max-h-[calc(100dvh-5rem)] w-[min(296px,calc(100vw-1rem))] overflow-y-auto rounded-2xl border border-amber-400/45 bg-[#060c18]/97 p-3.5 font-sans text-xs text-slate-100 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div
                  className="truncate font-display text-sm font-bold"
                  style={{ color: ctxNode.accentCss }}
                >
                  {ctxNode.name} <span className="font-mono">#{ctxNode.cardNumber}</span>
                </div>
                <div className="text-[11px] text-slate-300">
                  {getProfessionSpec(ctxNode.profession).label} · {tierSpec.tierName}
                </div>
                <div className="text-[11px] text-slate-400">
                  {ctxNode.kingdomName ?? 'Independiente'} · {getBankSpec(ctxNode.bankId).name}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setNodeContextMenu(null)}
                aria-label="Cerrar menú contextual"
                className="rounded-lg p-1 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-2.5 grid grid-cols-2 gap-1.5 rounded-xl border border-slate-800 bg-[#040914] p-2 font-mono text-[11px] tabular-nums">
              <div className="flex justify-between">
                <span className="text-slate-400">HP</span>
                <span className="font-bold text-emerald-300">{ctxNode.hp}/{ctxNode.maxHp}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">ATK</span>
                <span className="font-bold text-rose-300">
                  {10 + ctxNode.weaponLevel * 8 + ctxNode.battleLoadout.weaponBonusDamage} (Nv.{ctxNode.weaponLevel})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Vic.</span>
                <span className="font-bold text-amber-300">{ctxNode.combatWins}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Saldo</span>
                <span className="font-bold text-cyan-300">{ctxNode.auQBalance} Au-Q</span>
              </div>
              <div className="col-span-2 truncate border-t border-slate-800/80 pt-1 font-sans text-[11px] text-amber-200">
                Arma: {ctxNode.battleLoadout.weaponName} · {ctxNode.action} · Carga {ctxNode.cargoTotal}u
              </div>
            </div>

            <div className="mt-2.5 flex flex-col gap-1.5 text-xs">
              {ctxNode.isPlayerOwned ? (
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setNodeContextMenu(null);
                      apiRef.current?.orderPlayerNodeGather(ctxNode.id);
                    }}
                    className="flex items-center justify-center gap-1 rounded-lg border border-cyan-400/75 bg-cyan-950/80 px-2.5 py-1.5 text-[11px] font-semibold text-cyan-100 hover:bg-cyan-900 whitespace-nowrap cursor-pointer"
                  >
                    <Pickaxe className="h-3.5 w-3.5" />
                    <span>Extraer</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setNodeContextMenu(null);
                      setChallengeModal({
                        stadiumId: selectedStadiumId,
                        challengerId: ctxNode.id,
                        insideStadium: false,
                      });
                    }}
                    className="flex items-center justify-center gap-1 rounded-lg border border-rose-400/75 bg-rose-900/75 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-rose-800 whitespace-nowrap cursor-pointer"
                  >
                    <Swords className="h-3.5 w-3.5" />
                    <span>Estadio</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setNodeContextMenu(null);
                      setChallengeModal({
                        stadiumId: selectedStadiumId,
                        challengerId: ctxNode.id,
                        insideStadium: false,
                      });
                    }}
                    className="flex items-center justify-center gap-1 rounded-lg border border-cyan-400/75 bg-cyan-900/70 px-2 py-1.5 text-[10px] font-semibold text-white hover:bg-cyan-800 whitespace-nowrap cursor-pointer"
                  >
                    <Swords className="h-3 w-3" />
                    <span>Comandar</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setNodeContextMenu(null);
                      setChallengeModal({
                        stadiumId: selectedStadiumId,
                        challengerId: stadiumChampionId || '',
                        targetId: ctxNode.id,
                        insideStadium: false,
                      });
                    }}
                    className="flex items-center justify-center gap-1 rounded-lg border border-amber-400/75 bg-amber-900/70 px-2 py-1.5 text-[10px] font-semibold text-white hover:bg-amber-800 whitespace-nowrap cursor-pointer"
                  >
                    <Swords className="h-3 w-3" />
                    <span>Desafiar</span>
                  </button>
                </div>
              )}

              {isVendor && (
                <button
                  type="button"
                  onClick={() => {
                    setNodeContextMenu(null);
                    setChallengeModal({
                      stadiumId: selectedStadiumId,
                      challengerId: stadiumChampionId || '',
                      insideStadium: false,
                    });
                  }}
                  className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-emerald-400/70 bg-emerald-950/75 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-100 hover:bg-emerald-900 whitespace-nowrap cursor-pointer"
                >
                  <Store className="h-3.5 w-3.5" />
                  <span>Comprar Arma (1× Exterior)</span>
                </button>
              )}

              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setFollowingNodeId(ctxNode.id);
                    minimapPingRef.current = {
                      x: ctxNode.x,
                      z: ctxNode.z,
                      expiresAt: performance.now() + 2000,
                    };
                    apiRef.current?.teleportTo(ctxNode.x, ctxNode.z + 18, 12);
                    setNodeContextMenu(null);
                  }}
                  className="flex items-center justify-center gap-1 rounded-lg border border-cyan-500/55 bg-cyan-950/60 px-2 py-1.5 text-[11px] text-cyan-200 hover:bg-cyan-900 cursor-pointer"
                >
                  <Compass className="h-3.5 w-3.5" /> {ctxNode.isPlayerOwned ? 'Seguir' : 'Observar'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedNodeId(ctxNode.id);
                    navigateUnifiedMenu(
                      'inicio',
                      'unidades',
                      `Ficha completa de ${ctxNode.name}`
                    );
                    setNodeContextMenu(null);
                  }}
                  className="flex items-center justify-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-[11px] text-slate-200 hover:border-cyan-400 cursor-pointer"
                >
                  Ver Ficha
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Modals & Floating Context Menus follow below */}

      {/* Reto al Estadio Modal */}
      {challengeModal && (
        <StadiumChallengeModal
          isOpen
          stadiums={FULL_STADIUM_CATALOG}
          initialStadiumId={challengeModal.stadiumId}
          initialChallengerId={challengeModal.challengerId}
          initialTargetId={challengeModal.targetId}
          initialInsideStadium={challengeModal.insideStadium}
          characters={characters}
          pazCoins={pazCoins}
          auQ={sciResources.auQ}
          unlimitedEconomy
          onMintPazCoins={handleMintPazCoins}
          onBuyWeaponForGladiator={handleBuyWeaponForGladiator}
          onQuickCreatePlayerNode={() => apiRef.current?.spawnPlayerRandomNode()}
          onEnterSpectator={handleEnterSpectatorFromModal}
          onEnterCombatant={handleEnterCombatantFromModal}
          onClose={() => setChallengeModal(null)}
        />
      )}

      {/* Functional Structure Modal Hub (Nucleo 100 Techs, Mercado, Armeria, Recoleccion, 50 Dones, Bancos) */}
      {hubOpen && (
        <SynthesisMatrixModal
          initialTab={hubInitialTab}
          focusedBankKind={focusedBankKind}
          focusedBankCoords={focusedBankCoords}
          economicNetwork={(() => {
            const munddiEmbassies = bankLandmarks.filter(
              (b) => b.kind === 'embajada-munddi'
            ).length;
            const pazEmbassies = bankLandmarks.filter(
              (b) => b.kind === 'embajada-paz'
            ).length;
            const feEmbassies = bankLandmarks.filter(
              (b) => b.kind === 'embajada-fe'
            ).length;
            return {
              totalEmbassies: munddiEmbassies + pazEmbassies + feEmbassies,
              munddiEmbassies,
              pazEmbassies,
              feEmbassies,
              totalBankNodes: bankLandmarks.length,
              bankLiquidity3xAuQ:
                Math.max(1_000_000, Math.round(sciResources.auQ)) * 3,
              activeTraders: characters.filter(
                (c) => c.isAlive && c.profession === 'comerciante'
              ).length,
              activeKingdoms: Math.max(1, kingdoms.length),
              structuresBuilt: telemetry.structuresCount,
              tollGoldCollected: tollGoldEarned,
              marketDayTick,
              pazCoinAuQRate: 100,
            } satisfies GlobalEconomicNetworkStats;
          })()}
          resources={sciResources}
          techLevels={techLevels}
          bonuses={bonuses}
          collectedDonIds={collectedDonIds}
          spentDonCount={spentDonCount}
          unlockedSpecialSkillIds={unlockedSpecialSkillIds}
          bankHostileToPlayer={bankHostileToPlayer}
          pazCoins={pazCoins}
          unlimitedEconomy
          primaryFocus={primaryFocus}
          secondaryFocus={secondaryFocus}
          craftedWeaponTier={craftedWeaponTier}
          marketDayTick={marketDayTick}
          bankLandmarks={bankLandmarks}
          donLocations={donLocations}
          aeterInfluence={aeterInfluence}
          onVoteAeterBank={handleVoteAeterBank}
          onSacredRitual={handleSacredRitual}
          onClose={() => setHubOpen(false)}
          onUnlockTechLevel={handleUnlockTechLevel}
          onSetPrimaryFocus={(f) => setPrimaryFocus(f)}
          onSetSecondaryFocus={(f) => setSecondaryFocus(f)}
          onMarketTrade={handleMarketTrade}
          onCraftWeapon={handleCraftWeapon}
          onTriggerActiveSkill={handleTriggerActiveSkill}
          onUnlockSpecialSkill={handleUnlockSpecialSkill}
          onBuyBankNode={handleBuyBankNode}
          onAttackBankEconomy={handleAttackBankEconomy}
          onConsultBank={handleConsultBank}
          onTeleportTo={(tx, tz) => apiRef.current?.teleportTo(tx, tz, 26)}
          onOpenStadiums={() => {
            setHubOpen(false);
            navigateUnifiedMenu('estadios', 'arenas');
          }}
          dynamicMarket={dynamicMarket}
          autoSellUserSurplus={autoSellUserSurplus}
          marketTransactions={marketTransactions}
          npcArtisanListings={characters
            .filter((c) => c.isAlive && c.inventoryItems.length > 0)
            .slice(0, 32)
            .map((c) => {
              const slot = c.inventoryItems[0];
              const itemSpec = getNpcArtisanItemSpec(slot.itemId);
              const mEntry = dynamicMarket[itemSpec.resourceKey];
              const dynPrice = Math.max(
                5,
                Math.round(
                  itemSpec.basePriceAuQ *
                    (mEntry.currentPrice / Math.max(0.4, mEntry.basePrice))
                )
              );
              return {
                nodeId: c.id,
                nodeName: c.name,
                kingdomName: c.kingdomName ?? shortBankName(c.bankId),
                accentCss: c.accentCss,
                profession: c.profession,
                tastes: c.tastes,
                preferredResource: c.preferredResource,
                item: itemSpec,
                qty: slot.qty,
                dynamicPriceAuQ: dynPrice,
              } satisfies NpcArtisanListing;
            })}
          onToggleAutoSellSurplus={() =>
            setAutoSellUserSurplus((prev) => !prev)
          }
          onListUserMarketOffer={handleListUserMarketOffer}
          onTradeNpcArtisanItem={(nodeId, itemId, action) =>
            apiRef.current?.tradeNpcArtisanItem(nodeId, itemId, action)
          }
          roadMarketActive={roadNetworkStats.marketConnected}
          trafficCurrencyBalance={trafficCurrencyBalance}
          roadFunctionalCount={roadNetworkStats.functionalRoadsCount}
          roadLinksCount={roadNetworkStats.linksCount}
          onOpenRoadConstructionMarket={() => setRoadMarketOpen(true)}
          donesBalance={donesBalance}
          hasTourismDiploma={hasTourismDiploma}
          onBuyBancoPazDiploma={handleBuyBancoPazDiploma}
        />
      )}

      {/* Modal Boleto Turístico para visitar Ciudad Flotante de otro propietario */}
      {ticketPromptCityId && (() => {
        const tc = floatingCities.find((c) => c.id === ticketPromptCityId);
        if (!tc) return null;
        const canPay = sciResources.auQ >= tc.ticketPriceAuQ;
        return (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/90 p-0 sm:p-4 font-sans text-slate-100"
          >
            <div className="mobile-sheet-surface animate-mobile-sheet w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl border-t sm:border border-amber-400/60 bg-[#070e1c] p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Ticket className="h-5 w-5 text-amber-300 shrink-0" />
                  <div>
                    <h3 className="font-display text-sm font-bold text-white">
                      Taquilla Turística · {tc.name}
                    </h3>
                    <div className="text-[11px] text-slate-400">
                      Propietario: {tc.ownerName} · Certificado por Banco Paz
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setTicketPromptCityId(null)}
                  className="text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Esta rara Ciudad Flotante cobra entrada para recorrer su Dimensión Miniatura decorada con muros pequeños, soldados y recursos a escala ({tc.miniatureRoom.pieces.length} piezas).
              </p>
              <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#050a14] px-3 py-2 text-xs font-mono tabular-nums">
                <span className="text-slate-300">Costo del Boleto:</span>
                <strong className="text-amber-300">{tc.ticketPriceAuQ} Au-Q</strong>
              </div>
              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setTicketPromptCityId(null)}
                  className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-300 hover:text-white cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={!canPay}
                  onClick={() => handlePurchaseTouristTicket(tc.id)}
                  className="flex items-center gap-1.5 rounded-lg border border-amber-400/80 bg-amber-500 px-3.5 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
                >
                  <Ticket className="h-3.5 w-3.5" />
                  <span>Comprar Boleto y Entrar</span>
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Minijuego 3D Dimensión Miniatura de la Ciudad Flotante */}
      {activeMiniatureCityId && (() => {
        const activeCity = floatingCities.find((c) => c.id === activeMiniatureCityId);
        if (!activeCity) return null;
        return (
          <MiniatureFloatingRoomModal
            city={activeCity}
            donesBalance={donesBalance}
            hasPlayerDiploma={hasTourismDiploma}
            onUpdateRoom={(cityId, nextRoom) =>
              setFloatingCities((prev) =>
                prev.map((c) =>
                  c.id === cityId ? { ...c, miniatureRoom: nextRoom } : c
                )
              )
            }
            onToggleTourism={(cityId, open) =>
              setFloatingCities((prev) =>
                prev.map((c) =>
                  c.id === cityId ? { ...c, tourismOpen: open } : c
                )
              )
            }
            onChangeTicketPrice={(cityId, priceAuQ) =>
              setFloatingCities((prev) =>
                prev.map((c) =>
                  c.id === cityId ? { ...c, ticketPriceAuQ: priceAuQ } : c
                )
              )
            }
            onOpenBancoPazForDiploma={() => {
              setHubInitialTab('bancos');
              setHubOpen(true);
            }}
            onTipHost={(cityId) => {
              if (sciResources.auQ < 25) return;
              applyResourceDelta({ auQ: -25 });
              setFloatingCities((prev) =>
                prev.map((c) =>
                  c.id === cityId
                    ? { ...c, tourismRevenueAuQ: c.tourismRevenueAuQ + 25 }
                    : c
                )
              );
              onAppendLog(
                `🪙 Enviaste una propina turística de 25 Au-Q a ${activeCity.name}.`,
                'ok'
              );
            }}
            onClose={() => setActiveMiniatureCityId(null)}
          />
        );
      })()}

      {/* Modal Mercado Vial Interactivo de Materiales de Construcción */}
      <RoadConstructionMarketModal
        isOpen={roadMarketOpen}
        isNetworkActive={roadNetworkStats.marketConnected}
        roadStats={roadNetworkStats}
        trafficCurrencyBalance={trafficCurrencyBalance}
        trafficCurrencyTotal={tollGoldEarned}
        trafficCurrencySpent={trafficCurrencySpent}
        resources={sciResources}
        purchaseHistory={roadMarketPurchases}
        onPurchase={handleBuyRoadConstructionMaterial}
        onBuildMarketHere={() => {
          setRoadMarketOpen(false);
          apiRef.current?.buildPlayerStructure('mercado');
        }}
        onBuildRoadHere={() => {
          setRoadMarketOpen(false);
          apiRef.current?.buildPlayerStructure('carretera');
        }}
        onConnectRoadToNearest={() => {
          apiRef.current?.connectRoadToNearest();
        }}
        onClose={() => setRoadMarketOpen(false)}
      />

      {/* Modal Fuentes de la Reencarnación, Rencor/Venganza y Consejo de las 5 IAs */}
      {reincarnationModal && (
        <ReincarnationCouncilModal
          initialTab={reincarnationModal.tab}
          initialFountainId={reincarnationModal.fountainId}
          fallenNodes={fallenNodes}
          aliveAlliesCount={characters.filter((c) => c.isAlive).length}
          availableDones={Math.max(0, collectedDonIds.length - spentDonCount)}
          orichalcumAvailable={sciResources.ori}
          unlimitedEconomy
          kingdomsCount={kingdoms.length}
          vendettas={vendettas}
          councilRanks={councilRanks}
          councilBonuses={councilBonuses}
          councilLogs={councilLogs}
          onClose={() => setReincarnationModal(null)}
          onTeleportTo={(tx, tz) => {
            setReincarnationModal(null);
            apiRef.current?.teleportTo(tx, tz, 26);
          }}
          onReincarnateNode={(fallenId, fountainId) =>
            apiRef.current?.reincarnateFallenNode(fallenId, fountainId)
          }
          onPursueVengeance={(vendettaId) =>
            apiRef.current?.pursueVengeance(vendettaId)
          }
          onBreakGrudge={(vendettaId) =>
            apiRef.current?.breakGrudgeAndAlly(vendettaId)
          }
          onConsultOracle={handleConsultOracle}
          onDeliverDonToOracle={handleDeliverDonToOracle}
        />
      )}

      {/* Save/Load, Map Size and Settings now live inside UnifiedCommandCenter */}

      {webglContextLost && (
        <div
          role="alert"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#040814]/92 p-4 font-sans"
        >
          <div className="max-w-md rounded-2xl border border-amber-500/55 bg-[#081022] p-6 text-center shadow-2xl">
            <h3 className="font-display text-base font-bold text-amber-300">
              Contexto gráfico 3D interrumpido
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              Tu navegador suspendió temporalmente la GPU WebGL. Tus datos del Reino y recursos permanecen en memoria; puedes reintentar restaurar la vista 3D.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 rounded-lg border border-cyan-400/75 bg-cyan-950/80 px-4 py-2 text-xs font-semibold text-cyan-100 hover:bg-cyan-900 cursor-pointer"
            >
              Restaurar Mundo 3D
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

import React from 'react';
import {
  Activity,
  Award,
  BookOpen,
  Bot,
  BoxSelect,
  BrainCircuit,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Cloud,
  CloudSun,
  Coins,
  Compass,
  Cpu,
  Crosshair,
  Crown,
  Droplets,
  Eye,
  FastForward,
  Flame,
  Globe,
  Globe2,
  Hammer,
  Hand,
  Handshake,
  Landmark,
  LayoutGrid,
  Link2,
  Lock,
  Map as MapIcon,
  MapPin,
  Maximize,
  Mic,
  Minimize,
  Music,
  Pause,
  Pencil,
  Pickaxe,
  Play,
  Plus,
  Radio,
  RotateCcw,
  Route,
  Scale,
  Search,
  Send,
  Shield,
  SlidersHorizontal,
  Sparkles,
  Store,
  Swords,
  Ticket,
  Trophy,
  Truck,
  UserPlus,
  Wallet,
  Wrench,
  X,
  Zap,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { CodexContentView } from './GameCodexModal';
import { GeminiLiveVoiceHub } from './GeminiLiveVoiceHub';
import {
  GlobalBankStandingEntry,
  GlobalDiplomacyState,
  GlobalKingdomEntry,
  GlobalTopNodeEntry,
  GlobalUI,
  KingdomPlayStyle,
} from './GlobalUI';
import { EnvoyTreatyChamber } from './EnvoyTreatyChamber';
import { ArcanoGrimoireModal } from './ArcanoGrimoireModal';
import { getNpcPersonalityFromCard } from '../utils/stadiumCards50';
import {
  ActiveEnvoyMissionUi,
  KingdomPersonalPreference,
  SmartNpcMind,
  TreatyConversationRecord,
} from '../utils/envoyTreatyMind';
import {
  AiAutoPilotTurnRecord,
  AiGuideNpcState,
  GuideRulesContext,
} from '../utils/aiGuideNpc';
import { DiplomaticProposalType } from '../utils/diplomacySimulator';
import {
  GeminiPersonalOption,
  GlobalQuadAtlasSnapshot,
  GuideNewsEntry,
  GuideSubTab,
  GuiaPersonalPanel,
} from './GuiaPersonalPanel';
import { GuardAssignment } from './KingdomManagementPanel';
import { LorePanel } from './LorePanel';
import { PhysicsLogPanel } from './PhysicsLogPanel';
import {
  CaravanLiveStats,
  DonesRateStats,
  KingdomWallLiveStats,
} from './FloatingStatsPanel';
import { ReincarnationCouncilTab } from './ReincarnationCouncilModal';
import { StructureHubTab } from './SynthesisMatrixModal';
import { SharedGeminiLiveController } from '../hooks/useGeminiLiveSession';
import { LogEntry, SKY_PRESETS, SkyPresetId } from '../types/lab';
import { AiDirectorMood } from '../utils/aiWorldDirector';
import {
  AETER_BANKS,
  AETER_CHRONICLES,
  AeterBankInfluenceMap,
  AeterBankKey,
  CONQUEROR_ALIGNMENTS,
  ConquerorAlignmentId,
} from '../utils/aeterChronicles';
import {
  CouncilBankKey,
  CouncilDonRanks,
  CouncilMessageEntry,
  FallenNodeSnapshot,
  VendettaCycleRecord,
} from '../utils/consejoReincarnation';
import {
  DynamicMarketState,
  NpcArtisanItemId,
  getNpcArtisanItemSpec,
} from '../utils/dynamicMarket';
import {
  BANCO_PAZ_DIPLOMA_DONES_COST,
  FLOATING_CITY_DONES_COST,
  FLOATING_CITY_MAX_TICKET_AUQ,
  FLOATING_CITY_MIN_TICKET_AUQ,
  FLOATING_CITY_RESOURCE_COST,
  FloatingCityRecord,
  getFloatingCityMissingResources,
} from '../utils/floatingCities';
import {
  KINGDOM_ACHIEVEMENTS,
  KingdomAchievementIconKey,
  ResourceDeltaNotification,
  WALLET_PURPOSE_OPTIONS,
  WalletDestinationPurpose,
  WalletPocket,
  WalletPocketId,
  getWalletPurposeSpec,
} from '../utils/kingdomAchievements';
import { QUANTUM_QUALITY_MODES, QuantumQualityMode } from '../utils/quantumProcessor';
import {
  DimensionStadiumSpec,
  NodeBattleLoadout,
  RESOURCE_SPECS,
  ScientificResourceKey,
  ScientificResources,
} from '../utils/quantumTech100';
import {
  ROAD_FORTIFICATION_TIERS,
  VEHICLE_FACTIONS,
  VehicleFactionId,
  WALL_FORTIFICATION_TIERS,
  computeDirectRouteConversionCost,
  computeDrawnRoadCost,
  computeDrawnWallCost,
  formatResourceCostText,
} from '../utils/roadsAndVehicles';
import {
  CharacterAction,
  CharacterGender,
  CharacterPersonalityKey,
} from '../utils/stadium3d';
import {
  BANK_CATALOG,
  BankId,
  InstitutionalBankKind,
  MAIN_STRUCTURE_SPECS,
  MainStructureKind,
  NodeProfessionKey,
  PROFESSION_CATALOG,
  getBankSpec,
  getCardTierInfo,
  getProfessionSpec,
} from '../utils/techTree';
import {
  DirectAllocationTier,
  DirectCommandExecutionResult,
  DirectCommandSpec,
  DirectCommandWorldSnapshot,
  DirectObjectiveType,
  buildDirectCommandSpec,
  computeOptimalDirectCommands,
} from '../utils/directCommands';

export type UnifiedMenuCategoryId =
  | 'inicio'
  | 'reino'
  | 'economia'
  | 'mundo'
  | 'estadios'
  | 'ia-voz'
  | 'sistema';

export interface UnifiedMenuSubItem {
  id: string;
  label: string;
}

export interface UnifiedMenuCategorySpec {
  id: UnifiedMenuCategoryId;
  label: string;
  subs: UnifiedMenuSubItem[];
}

export const UNIFIED_MENU_CATEGORIES: UnifiedMenuCategorySpec[] = [
  {
    id: 'inicio',
    label: 'Inicio',
    subs: [
      { id: 'resumen', label: 'Resumen' },
      { id: 'unidades', label: 'Unidades y Nodos' },
      { id: 'pensamientos', label: 'Pensamientos' },
      { id: 'competencia', label: 'Ranking' },
    ],
  },
  {
    id: 'reino',
    label: 'Mi Reino',
    subs: [
      { id: 'capital', label: 'Capital y Nodos' },
      { id: 'militares', label: 'Militares y Guardia' },
      { id: 'muros-obras', label: 'Muros Inteligentes y Obras' },
      { id: 'ciudad-flotante', label: 'Ciudad Flotante' },
      { id: 'vehiculos', label: 'Flota y Facciones' },
      { id: 'doctrina', label: 'Doctrina y Pacto' },
      { id: 'logros', label: 'Logros' },
    ],
  },
  {
    id: 'economia',
    label: 'Economía',
    subs: [
      { id: 'cartera', label: 'Cartera y Diplomacia' },
      { id: 'mercados', label: 'Mercados y Contratos' },
      { id: 'carreteras', label: 'Carreteras y Peajes' },
      { id: 'bancos', label: 'Sedes y Bancos' },
    ],
  },
  {
    id: 'mundo',
    label: 'Mundo',
    subs: [
      { id: 'reinos', label: 'Reinos Externos' },
      { id: 'atlas', label: 'Atlas de Cuadros' },
      { id: 'cronicas', label: 'Crónicas del Aéter' },
      { id: 'reencarnacion', label: 'Reencarnación y Consejo' },
    ],
  },
  {
    id: 'estadios',
    label: 'Estadios',
    subs: [
      { id: 'arenas', label: 'Arenas (40)' },
      { id: 'gladiadores', label: 'Crear Gladiadores' },
      { id: 'escuadra', label: 'Escuadra (4v4)' },
      { id: 'espectador', label: 'Espectador' },
    ],
  },
  {
    id: 'ia-voz',
    label: 'IA & Voz',
    subs: [
      { id: 'guia-live', label: 'Guía IA Proactiva' },
      { id: 'voz-duelo', label: 'Voz Live y Duelo 2J' },
      { id: 'director', label: 'Director IA' },
    ],
  },
  {
    id: 'sistema',
    label: 'Sistema',
    subs: [
      { id: 'codice', label: 'Códice Copiable' },
      { id: 'lore', label: 'Lore' },
      { id: 'partidas', label: 'Partidas y Reinicio' },
      { id: 'mapa-vista', label: 'Mapa, Vista y Cielo' },
      { id: 'bitacora', label: 'Bitácora' },
    ],
  },
];

export interface UCCCharacter {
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
  kingdomRank: 'sin-reino' | 'rey' | 'mando' | 'especialista' | 'peon';
  accentCss: string;
  action: CharacterAction | 'atacando';
  innerThought: string;
  x: number;
  z: number;
  hp: number;
  maxHp: number;
  weaponLevel: number;
  battleLoadout: NodeBattleLoadout;
  combatWins: number;
  donesCollected: number;
  totalScore: number;
  isAlive: boolean;
  tastes: string[];
  inventoryItems: { itemId: NpcArtisanItemId; qty: number }[];
  tradesCompleted: number;
  cargoTotal: number;
  auQBalance: number;
  guardAssignment: GuardAssignment;
}

export interface UCCKingdom {
  id: string;
  name: string;
  kingName: string;
  accentCss: string;
  centerX: number;
  centerZ: number;
  wallRadius: number;
  wallSegments: number;
  wallExpansionTier: number;
  wallFortificationLevel: number;
  memberIds: string[];
  claimedPoints: { id: string; label: string; x: number; z: number }[];
  hasCapital: boolean;
  attackPct: number;
  gatheringPct: number;
  playStyle: KingdomPlayStyle;
  kingdomScore: number;
}

export interface UCCDrawnRoad {
  id: string;
  lengthMeters: number;
  fortificationLevel: number;
  isFunctional: boolean;
  isBlueprint: boolean;
  tollsCollected: number;
  startX: number;
  startZ: number;
  connectedToMarketHint: boolean;
}

export interface UCCDirectRoute {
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

export interface UCCDrawnWall {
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
}

export interface UCCVehicle {
  id: string;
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

export interface UCCMilestone {
  id: string;
  label: string;
  done: boolean;
  cta: string;
  onAction: () => void;
}

export interface UnifiedCommandCenterProps {
  isOpen: boolean;
  activeMenuId: UnifiedMenuCategoryId;
  activeSubMenuId: string;
  onSelectMenu: (menuId: UnifiedMenuCategoryId, subMenuId?: string, note?: string) => void;
  onClose: () => void;
  menuAiQuery: string;
  onChangeMenuAiQuery: (v: string) => void;
  onSubmitAiQuery: (q: string) => void;
  menuRedirectNote: string | null;
  onDismissRedirectNote: () => void;

  telemetry: {
    x: number;
    y: number;
    z: number;
    aliveCount: number;
    structuresCount: number;
    kingdomsCount: number;
    donesCollected: number;
    fps: number;
    frameMs: number;
  };
  donesBalance: number;
  pazCoins: number;
  trafficCurrencyBalance: number;
  tollGoldEarned: number;
  unreadGuideCount: number;
  playerKingdomId: string;
  player2KingdomId: string;
  characters: UCCCharacter[];
  kingdoms: UCCKingdom[];
  selectedNode: UCCCharacter | null;
  onSelectNode: (id: string) => void;
  renameDraft: string;
  onChangeRenameDraft: (v: string) => void;
  onRenameNode: (id: string, name: string) => void;
  selectedProfession: NodeProfessionKey;
  onChangeSelectedProfession: (p: NodeProfessionKey) => void;
  kingdomDiplomacy: Record<string, GlobalDiplomacyState>;
  kingdomListSearch: string;
  onChangeKingdomListSearch: (v: string) => void;
  kingdomListPage: number;
  onChangeKingdomListPage: (p: number) => void;
  delegateSubordinateId: string;
  onChangeDelegateSubordinateId: (v: string) => void;
  delegateStadiumId: string;
  onChangeDelegateStadiumId: (v: string) => void;

  sciResources: ScientificResources;
  bonuses: {
    totalUnlockedTech: number;
    armorTier: number;
    attackMul: number;
    embajadaUnlocked: boolean;
  };
  collectedDonIds: string[];
  spentDonCount: number;
  craftedWeaponTier: number;
  aeterInfluence: AeterBankInfluenceMap;
  aeterBonuses: { attackMul: number; dominantBank: AeterBankKey | null };
  alignmentSpec: { name: string; leaderLabel: string; bonusesLabel: string; doctrineSummary: string; colorCss: string };
  conquerorLevel: number;
  conquerorExp: number;
  conquerorExpReq: number;
  conquerorAlignment: ConquerorAlignmentId;
  visitedSectorKeys: string[];
  ritualsCount: number;
  unlockedChronicleIds: string[];

  capitalStats: {
    deliveredTotal: number;
    deliveriesCount: number;
    lastDeliveredText: string | null;
  };
  donesRateStats: DonesRateStats;
  caravanStats: CaravanLiveStats;
  kingdomWallStats: KingdomWallLiveStats;
  roadNetworkStats: {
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
  };
  drawnRoadsUi: UCCDrawnRoad[];
  directRoutesUi: UCCDirectRoute[];
  drawnWallsUi: UCCDrawnWall[];
  floatingCities: FloatingCityRecord[];
  hasTourismDiploma: boolean;
  purchasedTicketCityIds: string[];
  vehiclesUi: UCCVehicle[];
  tradeContracts: {
    id: string;
    kind: 'tratado-comercial' | 'venta-simple';
    targetKingdomName: string;
    resourceKey: ScientificResourceKey;
    amount: number;
    rewardAuQ: number;
    status: 'en-transito' | 'entregado' | 'interceptado';
    progressPct: number;
    ambushesRepelled: number;
    statusNote: string;
  }[];
  manualWaypointsDraft: { id: string; label: string; x: number; z: number }[];
  onChangeManualWaypointsDraft: React.Dispatch<
    React.SetStateAction<{ id: string; label: string; x: number; z: number }[]>
  >;
  tradeRouteMode: 'auto' | 'manual';
  onChangeTradeRouteMode: (m: 'auto' | 'manual') => void;
  tradeResourceKey: ScientificResourceKey;
  onChangeTradeResourceKey: (k: ScientificResourceKey) => void;
  tradeAmount: number;
  onChangeTradeAmount: (n: number) => void;
  tradeKind: 'tratado-comercial' | 'venta-simple';
  onChangeTradeKind: (k: 'tratado-comercial' | 'venta-simple') => void;
  tradeTargetKingdomId: string;
  onChangeTradeTargetKingdomId: (id: string) => void;
  tollFeePolicy: 'bajo' | 'estandar' | 'alto';
  onChangeTollFeePolicy: (p: 'bajo' | 'estandar' | 'alto') => void;
  tollEscortTier: 'sin-escolta' | 'guardia-vial' | 'escolta-elite';
  onChangeTollEscortTier: (t: 'sin-escolta' | 'guardia-vial' | 'escolta-elite') => void;

  walletUnassignedAuQ: number;
  walletPockets: WalletPocket[];
  walletAutoDistribute: boolean;
  onToggleWalletAutoDistribute: () => void;
  walletExecutionsCount: number;
  unlockedKingdomAchievementIds: string[];
  visitedEmbassyKinds: InstitutionalBankKind[];
  dynamicMarket: DynamicMarketState;

  customGladName: string;
  onChangeCustomGladName: (v: string) => void;
  customGladGender: CharacterGender;
  onChangeCustomGladGender: (g: CharacterGender) => void;
  customGladProfession: NodeProfessionKey;
  onChangeCustomGladProfession: (p: NodeProfessionKey) => void;
  customGladWeaponTier: number;
  onChangeCustomGladWeaponTier: (t: number) => void;
  personalBattleSquadIds: string[];
  onToggleSquadMember: (id: string) => void;
  stadiumsCatalog: DimensionStadiumSpec[];
  selectedStadiumId: string;
  onChangeSelectedStadiumId: (id: string) => void;
  stadiumChampionId: string;
  onChangeStadiumChampionId: (id: string) => void;
  challengeMode: '1v1' | 'grupo';
  onChangeChallengeMode: (m: '1v1' | 'grupo') => void;
  challengeSquadSize: 2 | 3 | 4;
  onChangeChallengeSquadSize: (s: 2 | 3 | 4) => void;
  challengeOpponentKind: 'guardian' | 'rival';
  onChangeChallengeOpponentKind: (k: 'guardian' | 'rival') => void;
  challengeRivalId: string;
  onChangeChallengeRivalId: (id: string) => void;
  stadiumSearch: string;
  onChangeStadiumSearch: (s: string) => void;
  stadiumStats: Record<string, { wins: number; lastWinner: string | null }>;
  lastArenaVictoryBanner: {
    stadiumName: string;
    rewardsSummary: string;
    donUnlockedName: string | null;
  } | null;
  onDismissLastArenaVictory: () => void;

  quadAtlas: GlobalQuadAtlasSnapshot;
  resourceNotifications: ResourceDeltaNotification[];
  guideNewsItems: GuideNewsEntry[];
  guideSubTab: GuideSubTab;
  liveSession: SharedGeminiLiveController;
  bankStandings: GlobalBankStandingEntry[];
  fallenNodes: FallenNodeSnapshot[];
  vendettas: VendettaCycleRecord[];
  councilRanks: CouncilDonRanks;
  logs: LogEntry[];

  aiDirectorEnabled: boolean;
  onToggleAiDirectorEnabled: () => void;
  aiDirectorBusy: boolean;
  aiDirectorError: string | null;
  aiDirectorCommand: string;
  onChangeAiDirectorCommand: (v: string) => void;
  aiDirectorMood: AiDirectorMood;
  aiDirectorHistory: {
    id: string;
    ts: string;
    narration: string;
    mood: AiDirectorMood;
    actions: string[];
  }[];
  onConsultDirector: (directive?: string) => void;

  mapSizeOption: 'pequeno' | 'estandar' | 'personalizado';
  onChangeMapSizeOption: (o: 'pequeno' | 'estandar' | 'personalizado') => void;
  customMapSizeInput: number;
  onChangeCustomMapSizeInput: (n: number) => void;
  onApplyMapSize: (option: 'pequeno' | 'estandar' | 'personalizado', customVal?: number) => void;
  resetConfirmPending: boolean;
  onSetResetConfirmPending: (b: boolean) => void;
  onConfirmResetGame: () => void;
  onSaveGame: (slot: number) => void;
  onLoadGame: (slot: number) => void;
  onExportSaveFile: () => void;
  onImportSaveFile: (e: React.ChangeEvent<HTMLInputElement>) => void;
  initialNodeCount: number;

  cameraStyle: 'primera-persona' | 'tactica-orbital' | 'cenital-edicion';
  onSetCameraStyle: (s: 'primera-persona' | 'tactica-orbital' | 'cenital-edicion') => void;
  skyPreset: SkyPresetId;
  onChangeSkyPreset: (s: SkyPresetId) => void;
  quantumMode: QuantumQualityMode;
  onChangeQuantumMode: (m: QuantumQualityMode) => void;
  speedPresetIdx: number;
  onChangeSpeedPresetIdx: (i: number) => void;
  speedPresets: readonly { label: string; value: number; desc: string }[];
  simPaused: boolean;
  onToggleSimPaused: () => void;
  simSpeed: 1 | 2 | 4;
  onCycleSimSpeed: () => void;
  showCornerMinimap: boolean;
  onToggleCornerMinimap: () => void;
  musicPlayerVisible: boolean;
  onToggleMusicPlayer: () => void;
  showHud: boolean;
  onToggleShowHud: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  touchActionMode: 'rts' | 'caja-rts' | 'agarrar-obra' | 'trazar-carretera' | 'trazar-muro' | 'rotar';
  onSetTouchActionMode: (
    m: 'rts' | 'caja-rts' | 'agarrar-obra' | 'trazar-carretera' | 'trazar-muro' | 'rotar',
    closeMenu?: boolean
  ) => void;
  dragStructuresEnabled: boolean;

  sovereignMilestones: UCCMilestone[];
  completedMilestonesCount: number;
  renderThoughtsPanel: (compact?: boolean) => React.ReactNode;
  renderCompetitionPanel: (compact?: boolean) => React.ReactNode;

  onTeleportTo: (x: number, z: number, height?: number) => void;
  onFollowNode: (nodeId: string, x: number, z: number) => void;
  onAdjustZoom: (factor: number) => void;
  onSpawnRandomNode: (gender: CharacterGender, prof: NodeProfessionKey, nearCam: boolean) => void;
  onSpawnPlayerNode: (prof?: NodeProfessionKey, slot?: 'J1' | 'J2') => void;
  onSpawnBulkPlayerNodes: (count: number, prof?: NodeProfessionKey, slot?: 'J1' | 'J2') => void;
  onStartPlacingPlayerKingdom: (slot?: 'J1' | 'J2') => void;
  onAutoLocatePlayerKingdom: (slot?: 'J1' | 'J2') => void;
  onFocusPlayerCapital: (slot?: 'J1' | 'J2') => void;
  onSelectPlayerAndCapital: (slot: 'J1' | 'J2') => void;
  onTogglePlayerAndCapital: () => void;
  onOrderGather: (nodeId?: string, slot?: 'J1' | 'J2') => void;
  onFortifyPlayerWall: (slot?: 'J1' | 'J2') => void;
  onRepairPlayerWall: (slot?: 'J1' | 'J2') => void;
  onAutoArrangeKingdom: (slot?: 'J1' | 'J2') => void;
  onDelegateStadium: (subId: string, stadId: string, slot?: 'J1' | 'J2') => void;
  onExecuteDirectCommand: (cmd: DirectCommandSpec) => DirectCommandExecutionResult;
  onSetGuardAssignment: (nodeId: string | 'ALL', role: GuardAssignment) => void;
  onBuildStructure: (kind: MainStructureKind | 'embajada' | 'carretera') => void;
  onConnectRoadToNearest: () => void;
  onBuildPlannedRoad: (id: string) => void;
  onDiscardPlannedRoad: (id: string) => void;
  onConvertDirectRouteToRoad: (routeId: string) => boolean;
  onFortifyRoad: (id: string) => void;
  onRepairRoadEdges: (id: string) => void;
  onBuildPlannedWall: (id: string) => void;
  onDiscardPlannedWall: (id: string) => void;
  onFortifySmartWall: (id: string) => void;
  onRepairSmartWall: (id: string) => void;
  onStartPlacingFloatingCity: () => void;
  onBuyFloatingCityAtCamera: () => void;
  onOpenMiniatureCity: (cityId: string) => void;
  onToggleFloatingCityTourism: (cityId: string) => void;
  onChangeFloatingCityTicketPrice: (cityId: string, price: number) => void;
  onSimulateNpcFloatingCity: () => void;
  onInteractFloatingCity: (cityId: string) => void;
  onDeployVehicle: (factionId: VehicleFactionId, slot?: 'J1' | 'J2') => void;
  onSelectAlignment: (id: ConquerorAlignmentId) => void;
  onSetDiplomacy: (kingdomId: string, status: 'neutral' | 'paz' | 'guerra') => void;
  onSpawnNpcKingdoms: () => void;
  onSpawnCoalition: () => void;
  onConsolidateKingdom: () => void;
  onDepositToWallet: (amount: number) => void;
  onAutoSplitWallet: () => void;
  onRenamePocket: (id: WalletPocketId, lbl: string) => void;
  onChangePocketPurpose: (id: WalletPocketId, p: WalletDestinationPurpose) => void;
  onAdjustPocketSplit: (id: WalletPocketId, delta: number) => void;
  onTransferPocket: (id: WalletPocketId, delta: number) => void;
  onExecutePocketDestination: (id: WalletPocketId) => void;
  onDispatchTradeContract: (targetKingdomId: string) => void;
  onOpenStructureHub: (tab: StructureHubTab) => void;
  onOpenRoadMarket: () => void;
  onOpenReincarnationModal: (tab: ReincarnationCouncilTab) => void;
  onSacredRitual: () => void;
  onTriggerAeterEvent: () => void;
  onVoteAeterBank: (bankKey: AeterBankKey) => void;
  onSpawnCustomGladiator: () => void;
  onOpenChallengeModal: (opts: { stadiumId: string; challengerId: string; targetId?: string; insideStadium: boolean }) => void;
  onStartSquadFight: () => void;
  onEnterSpectator: () => void;
  onMarkGuideRead: () => void;
  onClearGuideNotifications: () => void;
  onExecuteGeminiOption: (opt: GeminiPersonalOption) => void;
  onGetCameraLookSpot: () => { x: number; z: number };
  kingdomPreferences?: Record<string, KingdomPersonalPreference>;
  activeEnvoys?: ActiveEnvoyMissionUi[];
  treatyTalks?: TreatyConversationRecord[];
  smartNpcs?: SmartNpcMind[];
  npcLearningBusyId?: string | null;
  autoNpcLearning?: boolean;
  envoyError?: string | null;
  isNegotiatingTreaty?: boolean;
  onDispatchTreatyEnvoy?: (payload: {
    nodeId: string;
    kingdomId: string;
    proposalType: DiplomaticProposalType;
    message: string;
  }) => void;
  onFocusEnvoy?: (messengerId: string) => void;
  onAccelerateEnvoy?: (messengerId: string) => void;
  onPlayTalkAudio?: (talk: TreatyConversationRecord) => void;
  onTriggerNpcLearn?: (npcId: string) => void;
  onToggleAutoNpcLearning?: () => void;
  aiGuideNpc?: AiGuideNpcState;
  aiAutoPlayEnabled?: boolean;
  aiAutoPlayBusy?: boolean;
  aiAutoPlayLog?: AiAutoPilotTurnRecord[];
  guideRulesContext?: GuideRulesContext;
  onToggleAiAutoPlay?: () => void;
  onTriggerAiAutoPlayNow?: () => void;
  onSpeakGuideLine?: (text: string) => void;
  onSendGuideChat?: (message: string) => Promise<string | null>;
  guideChatBusy?: boolean;
}

function rankLabel(rank: UCCCharacter['kingdomRank']): string {
  if (rank === 'rey') return 'Rey';
  if (rank === 'mando') return 'Mando';
  if (rank === 'especialista') return 'Especialista';
  if (rank === 'peon') return 'Peón';
  return 'Indep.';
}

export function UnifiedCommandCenter(props: UnifiedCommandCenterProps) {

  const {
    activeMenuId,
    activeSubMenuId,
    onSelectMenu,
    onClose,
    menuAiQuery,
    onChangeMenuAiQuery,
    onSubmitAiQuery,
    menuRedirectNote,
    onDismissRedirectNote,
    telemetry,
    donesBalance,
    pazCoins,
    trafficCurrencyBalance,
    tollGoldEarned,
    unreadGuideCount,
    playerKingdomId,
    player2KingdomId,
    characters,
    kingdoms,
    selectedNode,
    renameDraft,
    onChangeRenameDraft,
    onRenameNode,
    selectedProfession,
    onChangeSelectedProfession,
    kingdomDiplomacy,
    kingdomListSearch,
    onChangeKingdomListSearch,
    kingdomListPage,
    onChangeKingdomListPage,
    delegateSubordinateId,
    onChangeDelegateSubordinateId,
    delegateStadiumId,
    onChangeDelegateStadiumId,
    sciResources,
    bonuses,
    collectedDonIds,
    spentDonCount,
    craftedWeaponTier,
    aeterInfluence,
    aeterBonuses,
    alignmentSpec,
    conquerorLevel,
    conquerorExp,
    conquerorExpReq,
    conquerorAlignment,
    visitedSectorKeys,
    ritualsCount,
    unlockedChronicleIds,
    capitalStats,
    donesRateStats,
    caravanStats,
    kingdomWallStats,
    roadNetworkStats,
    drawnRoadsUi,
    directRoutesUi,
    drawnWallsUi,
    floatingCities,
    hasTourismDiploma,
    purchasedTicketCityIds,
    vehiclesUi,
    tradeContracts,
    manualWaypointsDraft,
    onChangeManualWaypointsDraft,
    tradeRouteMode,
    onChangeTradeRouteMode,
    tradeResourceKey,
    onChangeTradeResourceKey,
    tradeAmount,
    onChangeTradeAmount,
    tradeKind,
    onChangeTradeKind,
    tradeTargetKingdomId,
    onChangeTradeTargetKingdomId,
    tollFeePolicy,
    onChangeTollFeePolicy,
    tollEscortTier,
    onChangeTollEscortTier,
    walletUnassignedAuQ,
    walletPockets,
    walletAutoDistribute,
    onToggleWalletAutoDistribute,
    walletExecutionsCount,
    unlockedKingdomAchievementIds,
    visitedEmbassyKinds,
    dynamicMarket,
    customGladName,
    onChangeCustomGladName,
    customGladGender,
    onChangeCustomGladGender,
    customGladProfession,
    onChangeCustomGladProfession,
    customGladWeaponTier,
    onChangeCustomGladWeaponTier,
    personalBattleSquadIds,
    onToggleSquadMember,
    stadiumsCatalog,
    selectedStadiumId,
    onChangeSelectedStadiumId,
    stadiumChampionId,
    onChangeStadiumChampionId,
    challengeMode,
    onChangeChallengeMode,
    challengeSquadSize,
    onChangeChallengeSquadSize,
    challengeOpponentKind,
    onChangeChallengeOpponentKind,
    challengeRivalId,
    onChangeChallengeRivalId,
    stadiumSearch,
    onChangeStadiumSearch,
    stadiumStats,
    lastArenaVictoryBanner,
    onDismissLastArenaVictory,
    quadAtlas,
    resourceNotifications,
    guideNewsItems,
    guideSubTab,
    liveSession,
    bankStandings,
    fallenNodes,
    vendettas,
    councilRanks,
    logs,
    aiDirectorEnabled,
    onToggleAiDirectorEnabled,
    aiDirectorBusy,
    aiDirectorError,
    aiDirectorCommand,
    onChangeAiDirectorCommand,
    aiDirectorMood,
    aiDirectorHistory,
    onConsultDirector,
    mapSizeOption,
    onChangeMapSizeOption,
    customMapSizeInput,
    onChangeCustomMapSizeInput,
    onApplyMapSize,
    resetConfirmPending,
    onSetResetConfirmPending,
    onConfirmResetGame,
    onSaveGame,
    onLoadGame,
    onExportSaveFile,
    onImportSaveFile,
    initialNodeCount,
    cameraStyle,
    onSetCameraStyle,
    skyPreset,
    onChangeSkyPreset,
    quantumMode,
    onChangeQuantumMode,
    speedPresetIdx,
    onChangeSpeedPresetIdx,
    speedPresets,
    simPaused,
    onToggleSimPaused,
    simSpeed,
    onCycleSimSpeed,
    showCornerMinimap,
    onToggleCornerMinimap,
    musicPlayerVisible,
    onToggleMusicPlayer,
    showHud,
    onToggleShowHud,
    isFullscreen,
    onToggleFullscreen,
    touchActionMode,
    onSetTouchActionMode,
    dragStructuresEnabled,
    sovereignMilestones,
    completedMilestonesCount,
  } = props;

  const [unitSubView, setUnitSubView] = React.useState<'lista' | 'catalogo'>('lista');
  const [unitSearch, setUnitSearch] = React.useState('');
  const [unitOwnerFilter, setUnitOwnerFilter] = React.useState<'todos' | 'propios' | 'ia'>('todos');
  const [unitProfFilter, setUnitProfFilter] = React.useState<NodeProfessionKey | 'todas'>('todas');
  const [cmdObjectiveType, setCmdObjectiveType] = React.useState<DirectObjectiveType>('assault-kingdom');
  const [cmdTargetId, setCmdTargetId] = React.useState<string>('');
  const [cmdTargetResource, setCmdTargetResource] = React.useState<ScientificResourceKey>('auQ');
  const [cmdTroopQuota, setCmdTroopQuota] = React.useState<number | 'ALL'>(4);
  const [cmdAllocationTier, setCmdAllocationTier] = React.useState<DirectAllocationTier>('tactico');
  const [lastDirectResult, setLastDirectResult] = React.useState<DirectCommandExecutionResult | null>(null);
  const [reinosView, setReinosView] = React.useState<'directorio' | 'emisarios'>('emisarios');
  const [grimoirePreviewCardNum, setGrimoirePreviewCardNum] = React.useState<number | null>(null);

  const activeCategory =
    UNIFIED_MENU_CATEGORIES.find((c) => c.id === activeMenuId) ??
    UNIFIED_MENU_CATEGORIES[0];
  const activeSlot: 'J1' | 'J2' = liveSession.multiplayer.active
    ? liveSession.multiplayer.activePlayer
    : 'J1';
  const j1Kingdom =
    kingdoms.find((k) => k.id === playerKingdomId) ?? null;
  const j2Kingdom =
    kingdoms.find((k) => k.id === player2KingdomId) ?? null;
  const playerKingdom = activeSlot === 'J2' ? j2Kingdom : j1Kingdom;
  const j1Nodes = characters.filter((c) => c.isPlayerOwned);
  const j2Nodes = characters.filter(
    (c) => c.kingdomId === player2KingdomId || c.id.startsWith('j2-')
  );
  const playerNodes = activeSlot === 'J2' ? j2Nodes : j1Nodes;
  const alivePlayerNodes = playerNodes.filter((c) => c.isAlive);
  const externalKingdoms = kingdoms.filter(
    (k) => k.id !== playerKingdomId && k.id !== player2KingdomId
  );

  const normalizedQuery = menuAiQuery.trim().toLowerCase();
  const quickSearchTargets: {
    menuId: UnifiedMenuCategoryId;
    subId: string;
    label: string;
    keywords: string;
  }[] = [
    { menuId: 'reino', subId: 'militares', label: 'Órdenes Directas, Militares y Guardia', keywords: 'comando directo objetivo recursos eficiencia impacto tropas ejercito soldados militares reclutar comprar x10 x100 guardia' },
    { menuId: 'reino', subId: 'capital', label: 'Mi Capital y Nodos (x10 / x100)', keywords: 'capital nodos crear reclutar reino pueblo aldeanos' },
    { menuId: 'reino', subId: 'muros-obras', label: 'Muros Inteligentes y Obras', keywords: 'muro muralla fortaleza trazar construir edificio mina' },
    { menuId: 'mundo', subId: 'reinos', label: 'Reinos Externos e IA', keywords: 'reinos diplomacia guerra paz pacto mensajes ia vecinos' },
    { menuId: 'economia', subId: 'mercados', label: 'Mercados y Caravanas', keywords: 'mercado comercio caravana contrato au-q oro' },
    { menuId: 'economia', subId: 'carreteras', label: 'Carreteras y Peajes', keywords: 'carretera camino peaje via ruta' },
    { menuId: 'estadios', subId: 'arenas', label: 'Estadios 3D y Combate', keywords: 'estadio arena gladiador torneo duelo 4v4' },
    { menuId: 'sistema', subId: 'mapa-vista', label: 'Mapa Globo, Cámara y Audio OST', keywords: 'musica audio ost reproductor mapa globo minimapa camara cielo' },
    { menuId: 'sistema', subId: 'partidas', label: 'Guardar / Cargar Partida', keywords: 'guardar cargar exportar json reiniciar partida' },
  ];
  const matchedQuickTargets = normalizedQuery
    ? quickSearchTargets.filter(
        (t) =>
          t.label.toLowerCase().includes(normalizedQuery) ||
          t.keywords.includes(normalizedQuery)
      )
    : [];

  const activeSubIndex = Math.max(
    0,
    activeCategory.subs.findIndex((s) => s.id === activeSubMenuId)
  );
  const prevSub =
    activeCategory.subs[
      (activeSubIndex - 1 + activeCategory.subs.length) %
        activeCategory.subs.length
    ];
  const nextSub =
    activeCategory.subs[(activeSubIndex + 1) % activeCategory.subs.length];

  const categoryIcon = (id: UnifiedMenuCategoryId) => {
    switch (id) {
      case 'inicio':
        return <LayoutGrid className="h-3.5 w-3.5 shrink-0" />;
      case 'reino':
        return <Crown className="h-3.5 w-3.5 shrink-0" />;
      case 'economia':
        return <Wallet className="h-3.5 w-3.5 shrink-0" />;
      case 'mundo':
        return <Globe2 className="h-3.5 w-3.5 shrink-0" />;
      case 'estadios':
        return <Swords className="h-3.5 w-3.5 shrink-0" />;
      case 'ia-voz':
        return <Mic className="h-3.5 w-3.5 shrink-0" />;
      case 'sistema':
        return <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" />;
    }
  };

  const activeSubSpec =
    activeCategory.subs.find((s) => s.id === activeSubMenuId) ?? activeCategory.subs[0];

  if (!props.isOpen) return null;

  const directCommandSnapshot: DirectCommandWorldSnapshot = {
    actorSlot: activeSlot,
    resources: sciResources,
    donesBalance,
    playerCapital: playerKingdom
      ? {
          name: playerKingdom.name,
          x: playerKingdom.centerX,
          z: playerKingdom.centerZ,
          wallLevel: playerKingdom.wallFortificationLevel,
        }
      : null,
    playerUnitsCount: alivePlayerNodes.length,
    warriorsCount: alivePlayerNodes.filter((n) => n.profession === 'guerrero').length,
    buildersCount: alivePlayerNodes.filter(
      (n) => n.profession === 'constructor' || n.profession === 'herrero'
    ).length,
    gatherersCount: alivePlayerNodes.filter(
      (n) =>
        n.profession === 'minero' ||
        n.profession === 'lenador' ||
        n.profession === 'recolector-dones'
    ).length,
    highRiskRoadsCount: roadNetworkStats.inactiveRoadsCount,
    unclaimedDonesCount: Math.max(0, 50 - collectedDonIds.length),
    kingdoms: externalKingdoms.map((k) => ({
      id: k.id,
      name: k.name,
      x: k.centerX,
      z: k.centerZ,
      members: k.memberIds.length,
      wallLevel: k.wallFortificationLevel,
      score: k.kingdomScore,
      diplomacy: kingdomDiplomacy[k.id]?.status ?? 'neutral',
    })),
    stadiums: props.stadiumsCatalog,
  };

  const optimalDirectOrders = computeOptimalDirectCommands(directCommandSnapshot);
  const customDirectOrder = buildDirectCommandSpec({
    objectiveType: cmdObjectiveType,
    targetId:
      cmdObjectiveType === 'capture-stadium'
        ? cmdTargetId || props.stadiumsCatalog[0]?.id
        : cmdTargetId || externalKingdoms[0]?.id,
    targetResource: cmdTargetResource,
    troopQuota: cmdTroopQuota,
    allocationTier: cmdAllocationTier,
    snapshot: directCommandSnapshot,
  });

  const handleRunDirectOrder = (cmd: DirectCommandSpec) => {
    const res = props.onExecuteDirectCommand(cmd);
    setLastDirectResult(res);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      className="pointer-events-auto fixed inset-0 z-40 flex items-end lg:items-center justify-center bg-[#02050d]/84 p-0 lg:p-3 font-sans text-slate-100"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="mobile-sheet-surface lg:aeter-panel animate-mobile-sheet flex h-[92dvh] lg:h-[min(94dvh,860px)] max-h-[94dvh] lg:max-h-[calc(100dvh-1.25rem)] w-full lg:w-[min(1260px,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-t-2xl lg:rounded-xl border-t lg:border border-amber-400/30"
      >
        {/* Mobile Native Bottom-Sheet Drag Handle */}
        <div className="flex lg:hidden shrink-0 justify-center bg-[#060c1a] pt-1.5 pb-0.5">
          <span className="h-1 w-9 rounded-sm bg-slate-600/80" aria-hidden="true" />
        </div>
        <div className="aeter-gold-hairline h-[1.5px] w-full shrink-0" />

        {/* Cabecera Única Compacta: Título + Telemetría + Buscador Rápido + Tiempo + Cerrar */}
        <div className="shrink-0 space-y-1.5 border-b border-slate-800/85 bg-[#050914] px-3 sm:px-4 py-1.5 sm:py-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Crown className="h-4 w-4 text-amber-300 shrink-0" />
              <div className="min-w-0">
                <h2 className="font-display text-xs sm:text-[13px] font-bold tracking-wide text-amber-100 truncate">
                  Centro de Mando · Piara Eterno
                </h2>
                <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 font-mono text-[10px] text-slate-400 tabular-nums">
                  <span className="text-amber-300 font-semibold">
                    Au-Q {Math.round(props.sciResources.auQ).toLocaleString('es-ES')}
                  </span>
                  <span aria-hidden="true" className="text-slate-700">·</span>
                  <span className="text-violet-300 font-semibold">
                    Dones {donesBalance.toLocaleString('es-ES')}
                  </span>
                  <span aria-hidden="true" className="text-slate-700">·</span>
                  <span>
                    {telemetry.aliveCount} nodos · {telemetry.kingdomsCount} reinos
                  </span>
                  <span aria-hidden="true" className="hidden md:inline text-slate-700">·</span>
                  <span className="hidden md:inline text-slate-400">
                    ({telemetry.x}, {telemetry.z}) · {telemetry.fps} FPS
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {/* Buscador compacto en línea en escritorio */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (menuAiQuery.trim()) {
                    onSubmitAiQuery(menuAiQuery);
                  }
                }}
                className="hidden lg:flex items-center gap-1"
              >
                <div className="flex w-56 items-center gap-1.5 rounded-lg border border-slate-700/80 bg-[#070d1c] px-2.5 py-1 focus-within:border-amber-400/70">
                  <Search className="h-3.5 w-3.5 text-amber-300/85 shrink-0" />
                  <input
                    type="text"
                    value={menuAiQuery}
                    onChange={(e) => onChangeMenuAiQuery(e.target.value)}
                    placeholder="Buscar menú o función..."
                    className="w-full bg-transparent text-[11.5px] text-slate-100 outline-none placeholder:text-slate-500"
                  />
                </div>
                <button
                  type="submit"
                  className="ergo-btn min-h-[28px] rounded-lg border border-amber-400/55 bg-amber-500/90 px-2.5 py-0.5 text-[11px] font-bold text-slate-950 hover:bg-amber-400"
                >
                  Ir
                </button>
              </form>

              <div className="hidden sm:flex items-center gap-0.5 rounded-lg border border-slate-700/70 bg-[#070d1c] p-0.5">
                <button
                  type="button"
                  onClick={props.onToggleSimPaused}
                  className={`ergo-btn min-h-[24px] rounded-md px-2 py-0.5 text-[10.5px] ${
                    props.simPaused
                      ? 'bg-amber-500/18 text-amber-200'
                      : 'text-emerald-300 hover:bg-slate-800/80'
                  }`}
                  title={props.simPaused ? 'Reanudar simulación' : 'Pausar simulación'}
                >
                  {props.simPaused ? (
                    <Play className="h-3 w-3 shrink-0" />
                  ) : (
                    <Pause className="h-3 w-3 shrink-0" />
                  )}
                  <span>{props.simPaused ? 'Pausa' : 'Activo'}</span>
                </button>
                <span className="h-3.5 w-px bg-slate-800" aria-hidden="true" />
                <button
                  type="button"
                  onClick={props.onCycleSimSpeed}
                  className="ergo-btn min-h-[24px] rounded-md px-2 py-0.5 font-mono text-[10.5px] text-cyan-200 hover:bg-slate-800/80 tabular-nums"
                  title="Cambiar velocidad de simulación"
                >
                  {props.simSpeed}×
                </button>
              </div>

              {liveSession.multiplayer.active && (
                <button
                  type="button"
                  onClick={() => onSelectMenu('ia-voz', 'voz-duelo')}
                  className="ergo-btn min-h-[28px] rounded-lg border border-amber-400/55 bg-amber-950/65 px-2 py-0.5 text-[10.5px] text-amber-200 hover:bg-amber-900"
                >
                  2J · {liveSession.multiplayer.playerNames[liveSession.multiplayer.activePlayer]}
                </button>
              )}

              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar Centro de Mando"
                className="ergo-btn min-h-[28px] lg:min-h-[30px] rounded-lg border border-slate-700/80 bg-[#0b1326] px-2.5 py-0.5 text-[11px] text-slate-200 hover:border-amber-400/70 hover:text-white"
              >
                <X className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden sm:inline">Cerrar</span>
              </button>
            </div>
          </div>

          {/* Buscador en pantallas pequeñas */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (menuAiQuery.trim()) {
                onSubmitAiQuery(menuAiQuery);
              }
            }}
            className="flex lg:hidden items-center gap-1.5"
          >
            <div className="flex min-w-0 flex-1 items-center gap-1.5 rounded-lg border border-slate-700/80 bg-[#070d1c] px-2.5 py-1 focus-within:border-amber-400/70">
              <Search className="h-3 w-3 text-amber-300/85 shrink-0" />
              <input
                type="text"
                value={menuAiQuery}
                onChange={(e) => onChangeMenuAiQuery(e.target.value)}
                placeholder="Buscar unidades, estadios, apuestas..."
                className="w-full bg-transparent text-[11px] text-slate-100 outline-none placeholder:text-slate-500"
              />
            </div>
            <button
              type="submit"
              className="ergo-btn min-h-[28px] rounded-lg border border-amber-400/55 bg-amber-500/90 px-3 py-0.5 text-[11px] font-bold text-slate-950 hover:bg-amber-400"
            >
              Ir
            </button>
          </form>

          {matchedQuickTargets.length > 0 && (
            <div className="flex flex-wrap items-center gap-1">
              <span className="text-[10px] font-semibold text-slate-400">Accesos:</span>
              {matchedQuickTargets.slice(0, 5).map((qt) => (
                <button
                  key={`${qt.menuId}-${qt.subId}`}
                  type="button"
                  onClick={() => {
                    onSelectMenu(qt.menuId, qt.subId, `Acceso directo: ${qt.label}`);
                    onChangeMenuAiQuery('');
                  }}
                  className="rounded-md border border-cyan-500/35 bg-cyan-950/55 px-2 py-0.5 text-[10px] font-semibold text-cyan-200 hover:bg-cyan-900/80 cursor-pointer"
                >
                  {qt.label}
                </button>
              ))}
            </div>
          )}

          {menuRedirectNote && (
            <div className="flex items-center justify-between gap-2 rounded-lg border border-cyan-500/35 bg-cyan-950/45 px-2.5 py-1 text-[11px] text-cyan-100">
              <span className="flex items-center gap-1.5">
                <Compass className="h-3 w-3 text-cyan-300 shrink-0" />
                <span>{menuRedirectNote}</span>
              </span>
              <button
                type="button"
                onClick={onDismissRedirectNote}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          )}
        </div>

        {/* Sub-navegación Móvil/Tablet (< lg): Pestañas compactas */}
        <div className="lg:hidden shrink-0 border-b border-slate-800/85 bg-[#040812]">
          <div className="no-scrollbar flex items-center gap-1 overflow-x-auto px-2.5 py-1.5">
            {activeCategory.subs.map((sub) => {
              const active = sub.id === activeSubMenuId;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => onSelectMenu(activeCategory.id, sub.id)}
                  className={`ergo-btn min-h-[26px] shrink-0 rounded-md px-2.5 py-0.5 text-[10.5px] ${
                    active
                      ? 'border border-cyan-400/65 bg-cyan-500/22 text-cyan-100 font-semibold'
                      : 'border border-transparent bg-transparent text-slate-400 hover:bg-slate-800/60 hover:text-slate-100'
                  }`}
                >
                  {sub.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Cuerpo Principal: Barra Lateral en Escritorio (lg+) + Contenido Principal */}
        <div className="flex flex-1 min-h-0 flex-col lg:flex-row">
          {/* Barra Lateral Jerárquica en Escritorio */}
          <aside className="hidden lg:flex w-56 shrink-0 flex-col border-r border-slate-800/85 bg-[#040812]">
            <nav className="sci-scroll flex-1 space-y-2.5 overflow-y-auto p-2.5">
              {UNIFIED_MENU_CATEGORIES.map((cat) => {
                const catActive = cat.id === activeCategory.id;
                return (
                  <div
                    key={cat.id}
                    className="space-y-0.5 border-t border-slate-800/65 pt-2 first:border-t-0 first:pt-0"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectMenu(cat.id, cat.subs[0].id)}
                      className={`flex w-full items-center justify-between rounded-md px-2 py-1 text-left text-[11px] font-bold tracking-wider uppercase transition-colors cursor-pointer ${
                        catActive
                          ? 'text-amber-200'
                          : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
                      }`}
                    >
                      <span className="flex items-center gap-1.5">
                        <span className={catActive ? 'text-amber-300' : 'text-slate-500'}>
                          {categoryIcon(cat.id)}
                        </span>
                        <span>{cat.label}</span>
                      </span>
                      {cat.id === 'ia-voz' && unreadGuideCount > 0 && (
                        <span className="flex h-4 min-w-4 items-center justify-center rounded-md bg-rose-500 px-1 font-mono text-[9.5px] font-bold text-white tabular-nums">
                          {unreadGuideCount}
                        </span>
                      )}
                    </button>
                    <div className="space-y-0.5 pl-1.5">
                      {cat.subs.map((sub) => {
                        const subActive = catActive && sub.id === activeSubMenuId;
                        return (
                          <button
                            key={`${cat.id}-${sub.id}`}
                            type="button"
                            onClick={() => onSelectMenu(cat.id, sub.id)}
                            className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1 text-left text-[11.5px] transition-colors cursor-pointer ${
                              subActive
                                ? 'bg-cyan-500/18 font-semibold text-cyan-100 border border-cyan-400/45'
                                : 'text-slate-400 hover:bg-slate-800/45 hover:text-slate-200 border border-transparent'
                            }`}
                          >
                            <span className="truncate">{sub.label}</span>
                            {subActive && (
                              <ChevronRight className="h-3 w-3 shrink-0 text-cyan-300" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </nav>
            <div className="border-t border-slate-800/85 p-2.5">
              <button
                type="button"
                onClick={onClose}
                className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-950/55 px-2.5 py-1.5 text-[11.5px] font-semibold text-cyan-200 hover:bg-cyan-900/65 cursor-pointer"
              >
                <Compass className="h-3.5 w-3.5" />
                <span>Volver al Mundo 3D</span>
              </button>
            </div>
          </aside>

          {/* Columna Derecha: Sub-cabecera contextual + Área Desplazable */}
          <div className="flex flex-1 min-w-0 min-h-0 flex-col bg-[#060b16]">
            <div className="flex flex-wrap items-center justify-between gap-2 shrink-0 border-b border-slate-800/80 bg-[#050a14] px-3 sm:px-5 py-1.5 text-xs">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="text-amber-300">{categoryIcon(activeCategory.id)}</span>
                <span className="font-semibold text-slate-400 text-[11.5px]">
                  {activeCategory.label}
                </span>
                <span className="text-slate-600">/</span>
                <span className="font-display font-bold text-cyan-100 text-[12.5px] truncate">
                  {activeSubSpec.label}
                </span>
              </div>
              <div className="flex items-center gap-1">
                {activeCategory.subs.length > 1 && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onSelectMenu(activeCategory.id, prevSub.id)}
                      title={`Anterior: ${prevSub.label}`}
                      className="flex items-center gap-1 rounded-md border border-slate-800 bg-[#081022] px-2 py-0.5 text-[10.5px] font-semibold text-slate-300 hover:border-slate-600 hover:text-white cursor-pointer"
                    >
                      <ChevronLeft className="h-3 w-3" />
                      <span className="hidden sm:inline">{prevSub.label}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectMenu(activeCategory.id, nextSub.id)}
                      title={`Siguiente: ${nextSub.label}`}
                      className="flex items-center gap-1 rounded-md border border-slate-800 bg-[#081022] px-2 py-0.5 text-[10.5px] font-semibold text-slate-300 hover:border-slate-600 hover:text-white cursor-pointer"
                    >
                      <span className="hidden sm:inline">{nextSub.label}</span>
                      <ChevronRight className="h-3 w-3" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Scrollable Content Area */}
            <div className="sci-scroll flex-1 space-y-4 overflow-y-auto p-3 sm:p-5 text-xs sm:text-[13px]">
          {/* ================= 1. INICIO ================= */}
          {activeCategory.id === 'inicio' && activeSubMenuId === 'resumen' && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 font-mono tabular-nums">
                <div className="aeter-card rounded-xl p-3">
                  <div className="font-sans text-[10px] text-slate-400">Dones / min</div>
                  <div className="mt-1 text-base font-bold text-violet-300">
                    +{donesRateStats.donesPerMin}/m
                  </div>
                  <div className="mt-0.5 font-sans text-[10px] text-slate-400 truncate">
                    Tesoro: {donesBalance.toLocaleString('es-ES')}
                  </div>
                </div>
                <div className="aeter-card rounded-xl p-3">
                  <div className="font-sans text-[10px] text-slate-400">Caravanas Activas</div>
                  <div className="mt-1 text-base font-bold text-emerald-300">
                    {caravanStats.activeCount} ({caravanStats.playerCount} tuyas)
                  </div>
                  <div className="mt-0.5 font-sans text-[10px] text-slate-400">
                    Entregas: {caravanStats.totalDeliveries}
                  </div>
                </div>
                <div className="aeter-card rounded-xl p-3">
                  <div className="font-sans text-[10px] text-slate-400">Murallas Globales</div>
                  <div className="mt-1 text-base font-bold text-amber-300">
                    {kingdomWallStats.fortifiedCount}/{kingdomWallStats.totalKingdoms}
                  </div>
                  <div className="mt-0.5 font-sans text-[10px] text-slate-400">
                    Defensa media: +{kingdomWallStats.avgDefensePct}%
                  </div>
                </div>
                <div className="aeter-card rounded-xl p-3">
                  <div className="font-sans text-[10px] text-slate-400">Red Vial y Peajes</div>
                  <div className="mt-1 text-base font-bold text-cyan-300">
                    +{tollGoldEarned} Au-Q
                  </div>
                  <div className="mt-0.5 font-sans text-[10px] text-slate-400">
                    {roadNetworkStats.functionalRoadsCount} vías activas
                  </div>
                </div>
              </div>

              {/* Órdenes Directas de Máximo Impacto (Acceso Inmediato) */}
              <div className="aeter-card rounded-xl p-3 sm:p-3.5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="flex items-center gap-1.5 font-display text-xs sm:text-sm font-bold text-amber-200">
                      <Crosshair className="h-3.5 w-3.5 text-amber-300 shrink-0" />
                      <span>Órdenes Directas de Alto Impacto ({activeSlot})</span>
                    </h3>
                    <p className="text-[10.5px] text-slate-400">
                      Comandos de precisión con objetivo exacto, presupuesto real y retorno estratégico calculado.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectMenu('reino', 'militares')}
                    className="rounded-lg border border-amber-400/55 bg-amber-950/70 px-2.5 py-1 text-[10.5px] font-semibold text-amber-200 hover:bg-amber-900 cursor-pointer"
                  >
                    Constructor Completo →
                  </button>
                </div>

                {lastDirectResult && (
                  <div
                    className={`rounded-lg border px-2.5 py-1.5 text-[11px] ${
                      lastDirectResult.ok
                        ? 'border-emerald-500/45 bg-emerald-950/40 text-emerald-100'
                        : 'border-rose-500/45 bg-rose-950/40 text-rose-100'
                    }`}
                  >
                    <span className="font-bold">{lastDirectResult.commandTitle}:</span>{' '}
                    {lastDirectResult.impactAchieved} ({lastDirectResult.resourcesSpentLabel})
                  </div>
                )}

                <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                  {optimalDirectOrders.slice(0, 2).map((cmd) => (
                    <div
                      key={cmd.id}
                      className="flex flex-col justify-between gap-2 rounded-lg border border-slate-800 bg-[#050a14] p-2.5 text-[11px]"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-slate-100 truncate">{cmd.title}</span>
                          <span className="font-mono text-[10px] font-bold text-cyan-300 tabular-nums shrink-0">
                            {cmd.efficiencyPct}% Efic. · Imp {cmd.impactScore}
                          </span>
                        </div>
                        <div className="text-[10.5px] text-slate-300 truncate">
                          Objetivo: {cmd.objectiveLabel}
                        </div>
                        <div className="font-mono text-[10px] text-amber-300 tabular-nums">
                          Recursos: {cmd.budgetLabel} · Fuerza: {cmd.troopQuota === 'ALL' ? 'Todas' : `${cmd.troopQuota} unid.`}
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={!cmd.affordable && activeSlot === 'J1'}
                        onClick={() => handleRunDirectOrder(cmd)}
                        className="w-full rounded-lg border border-amber-400/70 bg-amber-500 px-2.5 py-1.5 text-[11px] font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-40 cursor-pointer"
                      >
                        {cmd.affordable || activeSlot === 'J2' ? 'Ejecutar Orden Directa' : cmd.missingLabel ?? 'Sin recursos'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Intuitive 6-Card Command Launchpad */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {[
                  {
                    menuId: 'reino' as UnifiedMenuCategoryId,
                    subId: 'militares',
                    title: 'Ejércitos y Militares (x10 / x100)',
                    desc: 'Recluta escuadrones 1:10 con presupuesto IA y marcha en vivo.',
                    accent: 'border-rose-500/45 bg-rose-950/25 text-rose-200',
                    Icon: Swords,
                  },
                  {
                    menuId: 'reino' as UnifiedMenuCategoryId,
                    subId: 'capital',
                    title: 'Mi Capital y Nodos',
                    desc: 'Ubica tu reino en el globo, crea nodos x10/x100 y ordena cosechar.',
                    accent: 'border-emerald-500/45 bg-emerald-950/25 text-emerald-200',
                    Icon: Crown,
                  },
                  {
                    menuId: 'mundo' as UnifiedMenuCategoryId,
                    subId: 'reinos',
                    title: 'Reinos IA y Diplomacia',
                    desc: 'Pactos, comercio o desafíos con personalidades de cada reino.',
                    accent: 'border-amber-500/45 bg-amber-950/25 text-amber-200',
                    Icon: Globe2,
                  },
                  {
                    menuId: 'economia' as UnifiedMenuCategoryId,
                    subId: 'mercados',
                    title: 'Mercados, Caravanas y Peajes',
                    desc: 'Gestiona contratos Au-Q, caravanas y red vial del globo.',
                    accent: 'border-cyan-500/45 bg-cyan-950/25 text-cyan-200',
                    Icon: Store,
                  },
                  {
                    menuId: 'estadios' as UnifiedMenuCategoryId,
                    subId: 'arenas',
                    title: 'Estadios 3D y Gladiadores',
                    desc: 'Combates 1v1 o escuadra 4v4 en las 40 arenas del mundo.',
                    accent: 'border-violet-500/45 bg-violet-950/25 text-violet-200',
                    Icon: Trophy,
                  },
                  {
                    menuId: 'sistema' as UnifiedMenuCategoryId,
                    subId: 'mapa-vista',
                    title: 'Globo, Cámara y Música OST',
                    desc: 'Ajusta el mapa mundial, vista orbital, minimapa y reproductor.',
                    accent: 'border-blue-500/45 bg-blue-950/25 text-blue-200',
                    Icon: Music,
                  },
                ].map((card) => (
                  <button
                    key={`${card.menuId}-${card.subId}`}
                    type="button"
                    onClick={() => onSelectMenu(card.menuId, card.subId)}
                    className={`flex items-start gap-2.5 rounded-xl border p-3 text-left transition-colors hover:brightness-125 cursor-pointer ${card.accent}`}
                  >
                    <card.Icon className="mt-0.5 h-4 w-4 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs font-bold">{card.title}</div>
                      <div className="mt-0.5 text-[10px] text-slate-300/85 leading-snug">
                        {card.desc}
                      </div>
                    </div>
                  </button>
                ))}
              </div>

              {/* Sovereign Milestones */}
              <div className="aeter-card rounded-xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-sm font-bold text-amber-200">
                    Ruta del Soberano ({completedMilestonesCount}/{sovereignMilestones.length})
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => props.onTeleportTo(0, 105, 28)}
                      className="rounded-lg border border-cyan-500/50 bg-cyan-950/70 px-2.5 py-1 text-[11px] font-semibold text-cyan-100 hover:bg-cyan-900 cursor-pointer"
                    >
                      Ir al Núcleo (0,0)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (playerKingdom) {
                          props.onTeleportTo(playerKingdom.centerX, playerKingdom.centerZ + 36, 24);
                        } else {
                          props.onStartPlacingPlayerKingdom();
                        }
                      }}
                      className="rounded-lg border border-emerald-500/50 bg-emerald-950/70 px-2.5 py-1 text-[11px] font-semibold text-emerald-100 hover:bg-emerald-900 cursor-pointer"
                    >
                      {playerKingdom ? 'Ir a Mi Capital' : 'Ubicar Mi Capital'}
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {sovereignMilestones.map((m) => (
                    <div
                      key={m.id}
                      className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-[11px] ${
                        m.done
                          ? 'border-emerald-500/45 bg-emerald-950/35 text-emerald-200'
                          : 'border-slate-800 bg-[#050a14] text-slate-200'
                      }`}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <CheckCircle2
                          className={`h-3.5 w-3.5 shrink-0 ${
                            m.done ? 'text-emerald-400' : 'text-slate-600'
                          }`}
                        />
                        <span className="truncate">{m.label}</span>
                      </span>
                      {!m.done && (
                        <button
                          type="button"
                          onClick={m.onAction}
                          className="shrink-0 rounded border border-amber-400/60 bg-amber-950/80 px-2 py-0.5 text-[10px] font-semibold text-amber-200 hover:bg-amber-900 cursor-pointer"
                        >
                          {m.cta}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Actions Strip */}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => props.onSpawnNpcKingdoms()}
                  className="flex items-center gap-1.5 rounded-lg border border-amber-400/70 bg-amber-500 px-3 py-1.5 text-[11px] font-bold text-slate-950 hover:bg-amber-400 cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Crear 6 Reinos NPC (IA)</span>
                </button>
                <button
                  type="button"
                  onClick={() => props.onSpawnPlayerNode()}
                  className="flex items-center gap-1.5 rounded-lg border border-emerald-400/70 bg-emerald-900/85 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-800 cursor-pointer"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  <span>+ Añadir Nodo a Mi Reino</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSetTouchActionMode('trazar-muro', true)}
                  className="flex items-center gap-1.5 rounded-lg border border-amber-400/70 bg-amber-950/80 px-3 py-1.5 text-[11px] font-semibold text-amber-100 hover:bg-amber-900 cursor-pointer"
                >
                  <Shield className="h-3.5 w-3.5" />
                  <span>Trazar Muro Inteligente (1 Dedo)</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSetTouchActionMode('trazar-carretera', true)}
                  className="flex items-center gap-1.5 rounded-lg border border-cyan-400/70 bg-cyan-950/80 px-3 py-1.5 text-[11px] font-semibold text-cyan-100 hover:bg-cyan-900 cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Trazar Carretera (1 Dedo)</span>
                </button>
              </div>
            </div>
          )}

          {activeCategory.id === 'inicio' && activeSubMenuId === 'unidades' && (() => {
            const qUnit = unitSearch.trim().toLowerCase();
            const filteredCharacters = characters.filter((c) => {
              if (unitOwnerFilter === 'propios' && !c.isPlayerOwned) return false;
              if (unitOwnerFilter === 'ia' && c.isPlayerOwned) return false;
              if (unitProfFilter !== 'todas' && c.profession !== unitProfFilter) return false;
              if (qUnit) {
                const hay = `${c.name} ${c.cardNumber} ${c.kingdomName ?? ''} ${getProfessionSpec(c.profession).label}`.toLowerCase();
                if (!hay.includes(qUnit)) return false;
              }
              return true;
            });

            return (
              <div className="space-y-5">
                {/* Selector de vista dentro de Unidades: Lista Activa vs Catálogo de Especificaciones */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-[#050a14] p-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setUnitSubView('lista')}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                        unitSubView === 'lista'
                          ? 'bg-cyan-600 text-white'
                          : 'bg-slate-900 text-slate-300 hover:text-white'
                      }`}
                    >
                      Unidades Activas ({characters.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setUnitSubView('catalogo')}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                        unitSubView === 'catalogo'
                          ? 'bg-amber-500 text-slate-950 font-bold'
                          : 'bg-slate-900 text-slate-300 hover:text-white'
                      }`}
                    >
                      Especificaciones: Roles, Cartas y Bancos
                    </button>
                  </div>
                  <span className="font-mono text-[11px] text-slate-400 tabular-nums px-2">
                    Aliados: {playerNodes.length} · IA: {characters.length - j1Nodes.length}
                  </span>
                </div>

                {unitSubView === 'catalogo' ? (
                  <div className="space-y-5">
                    {/* 8 Profesiones */}
                    <section className="space-y-2.5">
                      <h3 className="font-display text-sm font-bold text-cyan-200">
                        Las 8 Profesiones y Roles de Unidad
                      </h3>
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        {PROFESSION_CATALOG.map((prof) => (
                          <div
                            key={prof.key}
                            className="aeter-card rounded-xl p-3.5 space-y-1.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="flex items-center gap-2 font-display text-xs font-bold" style={{ color: prof.accentCss }}>
                                <span
                                  className="inline-block h-2.5 w-2.5 rounded-full shrink-0"
                                  style={{ backgroundColor: prof.accentCss }}
                                />
                                {prof.label}
                              </span>
                              <span className="font-mono text-[10px] text-slate-400">
                                {prof.shortLabel}
                              </span>
                            </div>
                            <p className="text-xs leading-relaxed text-slate-300">
                              {prof.roleRule}
                            </p>
                          </div>
                        ))}
                      </div>
                    </section>

                    {/* Cartografía Numérica 1–50 */}
                    <section className="space-y-2.5">
                      <h3 className="font-display text-sm font-bold text-amber-200">
                        Rangos de Carta Numérica (1–50)
                      </h3>
                      <div className="grid grid-cols-1 gap-2.5 md:grid-cols-3">
                        {[5, 18, 38].map((sampleCard) => {
                          const tier = getCardTierInfo(sampleCard);
                          return (
                            <div key={tier.rangeLabel} className="aeter-card rounded-xl p-3.5 space-y-1.5">
                              <div className="flex items-center justify-between">
                                <span className="font-display text-xs font-bold" style={{ color: tier.accentCss }}>
                                  {tier.tierName}
                                </span>
                                <span className="font-mono text-xs font-bold text-slate-200 tabular-nums">
                                  #{tier.rangeLabel}
                                </span>
                              </div>
                              <p className="text-xs leading-relaxed text-slate-300">
                                {tier.description}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </section>

                    {/* Las 3 Potencias Bancarias */}
                    <section className="space-y-2.5">
                      <h3 className="font-display text-sm font-bold text-violet-200">
                        Las 3 Potencias Bancarias
                      </h3>
                      <div className="grid grid-cols-1 gap-2.5 md:grid-cols-3">
                        {BANK_CATALOG.map((bk) => (
                          <div key={bk.id} className="aeter-card rounded-xl p-3.5 space-y-1.5">
                            <div className="font-display text-xs font-bold" style={{ color: bk.accentCss }}>
                              {bk.name}
                            </div>
                            <p className="text-xs text-slate-300 leading-relaxed">{bk.nature}</p>
                            <div className="border-t border-slate-800/80 pt-1.5 text-[11px] text-cyan-200">
                              <span className="font-semibold">Bono: </span>
                              {bk.passiveSummary}
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>
                  </div>
                ) : (
                  <>
                    {selectedNode && (() => {
                      const profSpec = getProfessionSpec(selectedNode.profession);
                      const bankSpec = getBankSpec(selectedNode.bankId);
                      const cardTier = getCardTierInfo(selectedNode.cardNumber);
                      const arcanoSpec = getNpcPersonalityFromCard(selectedNode.cardNumber);
                      const estAtk = 10 + selectedNode.weaponLevel * 8 + selectedNode.battleLoadout.weaponBonusDamage;
                      return (
                        <div className="aeter-card space-y-3 rounded-xl p-4">
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-display text-base font-bold" style={{ color: selectedNode.accentCss }}>
                                  {selectedNode.name}
                                </span>
                                <span className="font-mono text-xs tabular-nums" style={{ color: arcanoSpec.accentHex }}>
                                  Arcano #{selectedNode.cardNumber} · {arcanoSpec.archetypeTitle} ({arcanoSpec.gladiatorClass} · {cardTier.tierName})
                                </span>
                              </div>
                              <div className="mt-0.5 text-xs text-slate-300">
                                {profSpec.label} · {bankSpec.name} · {selectedNode.personalityLabel} · {selectedNode.gender === 'femenino' ? 'Femenino' : 'Masculino'}
                              </div>
                              <div className="mt-1 text-xs text-amber-300">
                                {selectedNode.kingdomName
                                  ? `${selectedNode.kingdomName} (${rankLabel(selectedNode.kingdomRank)})`
                                  : 'Sin Reino · Independiente'}
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5">
                              {selectedNode.isPlayerOwned && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => props.onOrderGather(selectedNode.id)}
                                    className="flex items-center gap-1.5 rounded-lg border border-emerald-400/70 bg-emerald-950/75 px-3 py-1.5 text-xs font-semibold text-emerald-100 hover:bg-emerald-900 whitespace-nowrap cursor-pointer"
                                  >
                                    <Pickaxe className="h-3.5 w-3.5" /> Extraer
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onChangeStadiumChampionId(selectedNode.id);
                                      onSelectMenu('estadios', 'arenas');
                                    }}
                                    className="flex items-center gap-1.5 rounded-lg border border-rose-500/60 bg-rose-950/70 px-3 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-900 whitespace-nowrap cursor-pointer"
                                  >
                                    <Swords className="h-3.5 w-3.5" /> Estadio
                                  </button>
                                </>
                              )}
                              <button
                                type="button"
                                onClick={() => setGrimoirePreviewCardNum(selectedNode.cardNumber)}
                                className="flex items-center gap-1.5 rounded-lg border border-amber-400/60 bg-amber-950/55 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-900/70 whitespace-nowrap cursor-pointer"
                              >
                                <BookOpen className="h-3.5 w-3.5" /> Carta #{selectedNode.cardNumber}
                              </button>
                              <button
                                type="button"
                                onClick={() => props.onFollowNode(selectedNode.id, selectedNode.x, selectedNode.z)}
                                className="flex items-center gap-1.5 rounded-lg border border-cyan-500/60 bg-cyan-950/60 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-900 whitespace-nowrap cursor-pointer"
                              >
                                <Compass className="h-3.5 w-3.5" /> {selectedNode.isPlayerOwned ? 'Seguir' : 'Observar'}
                              </button>
                            </div>
                          </div>

                          {/* Ficha Técnica Completa de la Unidad */}
                          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 font-mono tabular-nums text-xs">
                            <div className="rounded-lg border border-slate-800 bg-[#050a14] px-3 py-2">
                              <div className="font-sans text-[10px] text-slate-400">Salud (HP)</div>
                              <div className="mt-0.5 font-bold text-emerald-300">
                                {Math.round(selectedNode.hp)} / {Math.round(selectedNode.maxHp)}
                              </div>
                            </div>
                            <div className="rounded-lg border border-slate-800 bg-[#050a14] px-3 py-2">
                              <div className="font-sans text-[10px] text-slate-400">Ataque · Arma</div>
                              <div className="mt-0.5 font-bold text-rose-300">
                                {estAtk} ATK · Nv.{selectedNode.weaponLevel}
                              </div>
                              <div className="font-sans text-[10px] text-slate-400 truncate">
                                {selectedNode.battleLoadout.weaponName}
                              </div>
                            </div>
                            <div className="rounded-lg border border-slate-800 bg-[#050a14] px-3 py-2">
                              <div className="font-sans text-[10px] text-slate-400">Estilo & Blindaje</div>
                              <div className="mt-0.5 font-bold text-cyan-300">
                                {selectedNode.battleLoadout.styleLabel}
                              </div>
                              <div className="font-sans text-[10px] text-slate-400 truncate">
                                Mit. +{selectedNode.battleLoadout.armorMitBonus} · Crít. {Math.round(selectedNode.battleLoadout.critChance * 100)}%
                              </div>
                            </div>
                            <div className="rounded-lg border border-slate-800 bg-[#050a14] px-3 py-2">
                              <div className="font-sans text-[10px] text-slate-400">Historial</div>
                              <div className="mt-0.5 font-bold text-amber-300">
                                {selectedNode.combatWins} vic. · {selectedNode.donesCollected} dones
                              </div>
                              <div className="font-sans text-[10px] text-slate-400">
                                Carga {selectedNode.cargoTotal} · {selectedNode.tradesCompleted} com.
                              </div>
                            </div>
                          </div>

                          <div className="space-y-1.5 border-t border-slate-800/75 pt-2.5 text-xs">
                            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 rounded-lg border border-amber-400/25 bg-[#0a0f1d] p-2">
                              <div>
                                <span className="font-semibold text-amber-300">{arcanoSpec.donTitle}: </span>
                                <span className="text-slate-200">{arcanoSpec.donDesc}</span>
                              </div>
                              <div>
                                <span className="font-semibold text-cyan-300">{arcanoSpec.poderTitle}: </span>
                                <span className="text-slate-200">{arcanoSpec.poderDesc}</span>
                              </div>
                            </div>
                            <div>
                              <span className="font-semibold text-amber-300">Función de Oficio: </span>
                              <span className="text-slate-200">{profSpec.roleRule}</span>
                            </div>
                            <div>
                              <span className="font-semibold text-cyan-300">Razonamiento y Equipo: </span>
                              <span className="text-slate-200">
                                {selectedNode.reasoningStyle} — {selectedNode.battleLoadout.preferenceReason}
                              </span>
                            </div>
                            <div className="text-violet-200 italic">&ldquo;{selectedNode.innerThought}&rdquo;</div>
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {selectedNode.tastes.map((t) => (
                                <span key={t} className="rounded border border-violet-500/35 bg-violet-950/35 px-2 py-0.5 text-[11px] text-violet-200">
                                  {t}
                                </span>
                              ))}
                              {selectedNode.inventoryItems.map((slot) => {
                                const sp = getNpcArtisanItemSpec(slot.itemId);
                                return (
                                  <span key={slot.itemId} className="rounded border border-slate-700 bg-[#081022] px-2 py-0.5 text-[11px] font-semibold" style={{ color: sp.accentCss }}>
                                    {sp.name} ×{slot.qty}
                                  </span>
                                );
                              })}
                            </div>
                            {selectedNode.learningLog.length > 0 && (
                              <div className="pt-1 text-[11px] text-slate-400">
                                <span className="font-semibold text-slate-300">Aprendizaje reciente: </span>
                                {selectedNode.learningLog.slice(-2).join(' · ')}
                              </div>
                            )}
                          </div>

                          {selectedNode.isPlayerOwned && (
                            <div className="flex items-center gap-2 border-t border-slate-800/75 pt-2.5">
                              <input
                                type="text"
                                value={renameDraft}
                                onChange={(e) => onChangeRenameDraft(e.target.value)}
                                placeholder="Nuevo nombre para este nodo..."
                                className="flex-1 rounded-lg border border-slate-700 bg-[#081024] px-3 py-1.5 text-xs text-slate-100"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  onRenameNode(selectedNode.id, renameDraft);
                                  onChangeRenameDraft('');
                                }}
                                className="flex items-center gap-1 rounded-lg border border-amber-500/60 bg-amber-950/60 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-900 cursor-pointer"
                              >
                                <Pencil className="h-3.5 w-3.5" /> Renombrar
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })()}

                    <div className="aeter-card rounded-xl p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-display text-sm font-bold text-emerald-300">
                          Directorio y Despliegue de Unidades ({filteredCharacters.length}/{characters.length})
                        </span>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <select
                            value={selectedProfession}
                            onChange={(e) => onChangeSelectedProfession(e.target.value as NodeProfessionKey)}
                            className="rounded-lg border border-slate-700 bg-[#081022] px-2.5 py-1.5 text-xs text-slate-200"
                          >
                            {PROFESSION_CATALOG.map((p) => (
                              <option key={p.key} value={p.key}>
                                {p.label}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() => props.onSpawnRandomNode('masculino', selectedProfession, true)}
                            className="rounded-lg border border-cyan-500/60 bg-cyan-950/70 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-900 cursor-pointer"
                          >
                            + Masculino
                          </button>
                          <button
                            type="button"
                            onClick={() => props.onSpawnRandomNode('femenino', selectedProfession, false)}
                            className="rounded-lg border border-pink-500/60 bg-pink-950/70 px-3 py-1.5 text-xs font-semibold text-pink-200 hover:bg-pink-900 cursor-pointer"
                          >
                            + Femenino
                          </button>
                        </div>
                      </div>

                      {/* Filtros de búsqueda por texto, bando y profesión */}
                      <div className="flex flex-wrap items-center gap-2">
                        <div className="flex min-w-[180px] flex-1 items-center gap-2 rounded-lg border border-slate-800 bg-[#050a14] px-3 py-1.5">
                          <Search className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                          <input
                            type="text"
                            value={unitSearch}
                            onChange={(e) => setUnitSearch(e.target.value)}
                            placeholder="Filtrar por nombre, #carta, reino u oficio..."
                            className="w-full bg-transparent text-xs text-slate-100 outline-none placeholder:text-slate-500"
                          />
                        </div>
                        <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-[#050a14] p-0.5 text-[11px]">
                          {([
                            ['todos', 'Todos'],
                            ['propios', 'Mis Tropas'],
                            ['ia', 'Reinos IA'],
                          ] as const).map(([fk, fl]) => (
                            <button
                              key={fk}
                              type="button"
                              onClick={() => setUnitOwnerFilter(fk)}
                              className={`rounded-md px-2.5 py-1 font-semibold cursor-pointer ${
                                unitOwnerFilter === fk
                                  ? 'bg-cyan-600 text-white'
                                  : 'text-slate-400 hover:text-white'
                              }`}
                            >
                              {fl}
                            </button>
                          ))}
                        </div>
                        <select
                          value={unitProfFilter}
                          onChange={(e) => setUnitProfFilter(e.target.value as NodeProfessionKey | 'todas')}
                          className="rounded-lg border border-slate-800 bg-[#050a14] px-2.5 py-1.5 text-xs text-slate-200"
                        >
                          <option value="todas">Todas las profesiones</option>
                          {PROFESSION_CATALOG.map((p) => (
                            <option key={p.key} value={p.key}>
                              {p.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="sci-scroll grid max-h-[400px] grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2">
                        {filteredCharacters.slice(0, 120).map((c) => {
                          const estAtk = 10 + c.weaponLevel * 8 + c.battleLoadout.weaponBonusDamage;
                          const pSpec = getProfessionSpec(c.profession);
                          const arc = getNpcPersonalityFromCard(c.cardNumber);
                          return (
                            <button
                              key={c.id}
                              type="button"
                              onClick={() => props.onSelectNode(c.id)}
                              className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                                selectedNode?.id === c.id
                                  ? 'border-cyan-400 bg-cyan-950/40 text-white'
                                  : 'border-slate-800 bg-[#050b18] text-slate-300 hover:border-slate-600'
                              }`}
                            >
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1.5 truncate text-xs font-bold">
                                  <span style={{ color: pSpec.accentCss }}>●</span>
                                  <span className="truncate">{c.name}</span>
                                  <span className="font-mono text-[11px] text-slate-400">#{c.cardNumber}</span>
                                </div>
                                <div className="mt-0.5 truncate text-[10.5px] text-slate-400">
                                  <span className="font-semibold" style={{ color: arc.accentHex }}>
                                    {arc.archetypeTitle}
                                  </span>{' '}
                                  · {pSpec.shortLabel} · {c.kingdomName ?? 'Indep.'}
                                </div>
                              </div>
                              <div className="shrink-0 text-right font-mono text-[11px] tabular-nums">
                                <div className="font-bold text-emerald-300">
                                  HP {Math.round(c.hp)} · {estAtk} ATK
                                </div>
                                <div className="text-cyan-300">{c.totalScore}p</div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </>
                )}
              </div>
            );
          })()}

          {activeCategory.id === 'inicio' && activeSubMenuId === 'pensamientos' && (
            <>{props.renderThoughtsPanel(false)}</>
          )}

          {activeCategory.id === 'inicio' && activeSubMenuId === 'competencia' && (
            <>{props.renderCompetitionPanel(false)}</>
          )}

          {/* ================= 2. MI REINO ================= */}
          {activeCategory.id === 'reino' && activeSubMenuId === 'capital' && (
            <div className="space-y-5">
              {/* Selector de Jugador y Capitales Diferenciadas (Multijugador Local) */}
              <div className="aeter-card rounded-xl p-3.5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-xs font-bold text-amber-200">
                      Multijugador Local · Jugadores y Capitales Propias
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      {liveSession.multiplayer.active
                        ? `Modo 2J Activo · Turno de ${liveSession.multiplayer.playerNames[activeSlot]} (${activeSlot})`
                        : 'Activa 2J Local para ubicar y alternar entre la Cúpula Cyan (J1) y la Ciudadela Solar Ámbar (J2).'}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {!liveSession.multiplayer.active ? (
                      <button
                        type="button"
                        onClick={() => liveSession.startMultiplayerDuel()}
                        className="rounded-lg border border-amber-400/75 bg-amber-800/85 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-amber-700 cursor-pointer"
                      >
                        Activar Modo 2J Local
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={props.onTogglePlayerAndCapital}
                          className="rounded-lg border border-amber-400/75 bg-amber-800/85 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-amber-700 cursor-pointer"
                        >
                          Alternar Jugador y Capital
                        </button>
                        <button
                          type="button"
                          onClick={liveSession.stopMultiplayerDuel}
                          className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-[11px] text-slate-300 hover:border-rose-400 cursor-pointer"
                        >
                          Salir 2J
                        </button>
                      </>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {([
                    {
                      slot: 'J1' as const,
                      title: 'Jugador 1 · Cúpula Cristalina Soberana',
                      kingdom: j1Kingdom,
                      units: j1Nodes.filter((n) => n.isAlive).length,
                      isJ2: false,
                    },
                    {
                      slot: 'J2' as const,
                      title: 'Jugador 2 · Ciudadela Bastión Solar',
                      kingdom: j2Kingdom,
                      units: j2Nodes.filter((n) => n.isAlive).length,
                      isJ2: true,
                    },
                  ]).map(({ slot, title, kingdom, units, isJ2 }) => {
                    const isActive = activeSlot === slot;
                    return (
                      <div
                        key={slot}
                        className={`rounded-xl border p-3 transition-colors ${
                          isActive
                            ? isJ2
                              ? 'border-amber-400/90 bg-amber-950/45'
                              : 'border-cyan-400/90 bg-cyan-950/45'
                            : 'border-slate-800 bg-[#050a14]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className={`font-display text-xs font-bold ${isJ2 ? 'text-amber-300' : 'text-cyan-300'}`}>
                            {title}
                          </span>
                          <span className="font-mono text-[10px] text-slate-300 tabular-nums">
                            {units} uds
                          </span>
                        </div>
                        <div className="mt-1 text-[11px] font-semibold text-white">
                          {kingdom ? kingdom.name : `${liveSession.multiplayer.playerNames[slot]} (Sin ubicar)`}
                        </div>
                        <div className="mt-0.5 font-mono text-[10px] text-slate-400 tabular-nums">
                          {kingdom
                            ? `Coords (${kingdom.centerX}, ${kingdom.centerZ}) · Muralla Nv.${kingdom.wallFortificationLevel}`
                            : 'Capital aún no ubicada en el mapa 3D'}
                        </div>
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() => props.onSelectPlayerAndCapital(slot)}
                            className={`rounded-md border px-2.5 py-1 text-[10px] font-bold cursor-pointer ${
                              isActive
                                ? isJ2
                                  ? 'border-amber-300 bg-amber-500 text-slate-950'
                                  : 'border-cyan-300 bg-cyan-500 text-slate-950'
                                : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-slate-500'
                            }`}
                          >
                            {isActive ? `Activo (${slot})` : `Usar ${slot}`}
                          </button>
                          <button
                            type="button"
                            onClick={() => props.onStartPlacingPlayerKingdom(slot)}
                            className="rounded-md border border-cyan-500/60 bg-cyan-950/75 px-2.5 py-1 text-[10px] font-semibold text-cyan-100 hover:bg-cyan-900 cursor-pointer"
                          >
                            Ubicar en Mapa
                          </button>
                          <button
                            type="button"
                            onClick={() => props.onAutoLocatePlayerKingdom(slot)}
                            className="rounded-md border border-emerald-500/60 bg-emerald-950/75 px-2.5 py-1 text-[10px] font-semibold text-emerald-100 hover:bg-emerald-900 cursor-pointer"
                          >
                            {kingdom ? 'Reubicar Auto' : 'Auto-ubicar'}
                          </button>
                          {kingdom && (
                            <button
                              type="button"
                              onClick={() => props.onFocusPlayerCapital(slot)}
                              className="rounded-md border border-slate-600 bg-slate-900 px-2.5 py-1 text-[10px] font-semibold text-slate-100 hover:border-amber-400 cursor-pointer"
                            >
                              Ir a Capital
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className={`font-display text-sm font-bold ${activeSlot === 'J2' ? 'text-amber-300' : 'text-emerald-300'}`}>
                    {playerKingdom
                      ? `[${activeSlot}] ${playerKingdom.name}`
                      : `[${activeSlot}] Reino sin Capital ubicada`}
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Nodos de {activeSlot}: {playerNodes.length} ({alivePlayerNodes.length} activos) · Entregas a Capital: {capitalStats.deliveriesCount} (+{capitalStats.deliveredTotal})
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => props.onSpawnPlayerNode(undefined, activeSlot)}
                    className="flex items-center gap-1 rounded-lg border border-emerald-400/75 bg-emerald-800/85 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                  >
                    <UserPlus className="h-3.5 w-3.5" /> + Nodo ({activeSlot})
                  </button>
                  <button
                    type="button"
                    onClick={() => props.onStartPlacingPlayerKingdom(activeSlot)}
                    className="flex items-center gap-1 rounded-lg border border-cyan-400/70 bg-cyan-950/85 px-3 py-1.5 text-[11px] font-semibold text-cyan-100 hover:bg-cyan-900 cursor-pointer"
                  >
                    <Compass className="h-3.5 w-3.5" /> Ubicar {activeSlot}
                  </button>
                  <button
                    type="button"
                    onClick={() => props.onAutoLocatePlayerKingdom(activeSlot)}
                    className="flex items-center gap-1 rounded-lg border border-amber-400/70 bg-amber-950/80 px-3 py-1.5 text-[11px] font-semibold text-amber-100 hover:bg-amber-900 cursor-pointer"
                  >
                    <Crown className="h-3.5 w-3.5" /> {playerKingdom ? `Reubicar ${activeSlot}` : `Crear ${activeSlot}`}
                  </button>
                  <button
                    type="button"
                    onClick={() => props.onOrderGather(undefined, activeSlot)}
                    className="flex items-center gap-1 rounded-lg border border-cyan-400/75 bg-cyan-900/80 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-cyan-800 cursor-pointer"
                  >
                    <Pickaxe className="h-3.5 w-3.5" /> Extraer ({activeSlot})
                  </button>
                </div>
              </div>

              {/* Muralla Perimetral */}
              {(() => {
                const fortLv = playerKingdom?.wallFortificationLevel ?? 0;
                const curWallSpec = WALL_FORTIFICATION_TIERS[Math.min(5, fortLv)];
                const nextWallSpec = fortLv < 5 ? WALL_FORTIFICATION_TIERS[fortLv + 1] : null;
                return (
                  <div className="aeter-card rounded-xl p-3.5 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-display text-xs font-bold text-amber-300">
                        Muralla de {activeSlot} · Tier {playerKingdom?.wallExpansionTier ?? 0} · Radio {playerKingdom?.wallRadius ?? 54} m
                      </span>
                      <span className="font-mono text-[10px] font-semibold tabular-nums" style={{ color: curWallSpec.accentCss }}>
                        Fort. Nv.{fortLv}/5 · +{curWallSpec.defenseBonusPct}% Def
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={!playerKingdom || !nextWallSpec}
                        onClick={() => props.onFortifyPlayerWall(activeSlot)}
                        className="flex items-center gap-1 rounded-lg border border-amber-400/75 bg-amber-900/80 px-3 py-1.5 text-[11px] font-semibold text-amber-100 hover:bg-amber-800 disabled:opacity-40 cursor-pointer"
                      >
                        <Shield className="h-3.5 w-3.5" />
                        <span>{nextWallSpec ? `Fortificar (${formatResourceCostText(nextWallSpec.cost)})` : 'Máximo Nv.5'}</span>
                      </button>
                      <button
                        type="button"
                        disabled={!playerKingdom}
                        onClick={() => props.onRepairPlayerWall(activeSlot)}
                        className="flex items-center gap-1 rounded-lg border border-cyan-400/70 bg-cyan-950/85 px-3 py-1.5 text-[11px] font-semibold text-cyan-100 hover:bg-cyan-900 disabled:opacity-40 cursor-pointer"
                      >
                        <Wrench className="h-3.5 w-3.5" /> Reparar (15 Mad · 15 Min)
                      </button>
                      {playerKingdom && (
                        <button
                          type="button"
                          onClick={() => props.onAutoArrangeKingdom(activeSlot)}
                          className="flex items-center gap-1 rounded-lg border border-emerald-400/60 bg-emerald-950/80 px-3 py-1.5 text-[11px] font-semibold text-emerald-100 hover:bg-emerald-900 cursor-pointer"
                        >
                          <LayoutGrid className="h-3.5 w-3.5" /> Ordenar Obras ({activeSlot})
                        </button>
                      )}
                    </div>
                  </div>
                );
              })()}

              {alivePlayerNodes.length > 0 && (
                <div className="aeter-card rounded-xl p-3 space-y-2 text-[11px]">
                  <div className="font-semibold text-amber-300">Delegar Tropa a Estadio</div>
                  <div className="flex flex-wrap gap-2">
                    <select
                      value={delegateSubordinateId}
                      onChange={(e) => onChangeDelegateSubordinateId(e.target.value)}
                      className="flex-1 min-w-[160px] rounded-lg border border-slate-700 bg-[#081020] px-2.5 py-1.5 text-slate-200"
                    >
                      <option value="ALL">Todos mis nodos ({alivePlayerNodes.length})</option>
                      {alivePlayerNodes.map((n) => (
                        <option key={n.id} value={n.id}>
                          {n.name} ({rankLabel(n.kingdomRank)})
                        </option>
                      ))}
                    </select>
                    <select
                      value={delegateStadiumId}
                      onChange={(e) => onChangeDelegateStadiumId(e.target.value)}
                      className="flex-1 min-w-[160px] rounded-lg border border-slate-700 bg-[#081020] px-2.5 py-1.5 text-slate-200"
                    >
                      {stadiumsCatalog.map((st) => (
                        <option key={st.id} value={st.id}>
                          {st.name}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => props.onDelegateStadium(delegateSubordinateId, delegateStadiumId, activeSlot)}
                      className="rounded-lg border border-emerald-400/70 bg-emerald-950/75 px-3 py-1.5 font-semibold text-emerald-100 hover:bg-emerald-900 cursor-pointer"
                    >
                      Enviar a Estadio
                    </button>
                  </div>
                </div>
              )}

              <div className="sci-scroll max-h-[260px] overflow-y-auto divide-y divide-slate-800/80 rounded-xl border border-slate-800 bg-[#050a14]">
                {playerNodes.length === 0 ? (
                  <div className="p-4 text-center text-slate-400">
                    Aún no tienes nodos propios. Pulsa &ldquo;+ Nodo&rdquo; para reclutar el primero.
                  </div>
                ) : (
                  playerNodes.map((n) => (
                    <div key={n.id} className="flex flex-wrap items-center justify-between gap-2 p-3 text-[11px]">
                      <div className="min-w-0">
                        <div className="font-bold" style={{ color: n.accentCss }}>
                          {n.name} #{n.cardNumber} · {rankLabel(n.kingdomRank)}
                        </div>
                        <div className="text-slate-400">
                          {getProfessionSpec(n.profession).shortLabel} · HP {n.hp}/{n.maxHp} · ({n.x}, {n.z})
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => props.onTeleportTo(n.x, n.z + 12, 10)}
                          className="rounded border border-cyan-500/50 bg-cyan-950/70 px-2 py-1 font-semibold text-cyan-100 hover:bg-cyan-900 cursor-pointer"
                        >
                          Localizar
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            props.onSelectNode(n.id);
                            onChangeRenameDraft(n.name);
                            onSelectMenu('inicio', 'unidades');
                          }}
                          className="rounded border border-slate-700 bg-slate-900 px-2 py-1 text-slate-200 hover:border-cyan-400 cursor-pointer"
                        >
                          Ficha
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {activeCategory.id === 'reino' && activeSubMenuId === 'militares' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-sm font-bold text-amber-200">
                    Mando Militar y Guardia de Carreteras
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Asigna patrullas viales o escoltas directas para defender tus caravanas contra emboscadas.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => props.onSpawnPlayerNode('guerrero', activeSlot)}
                    className="flex items-center gap-1.5 rounded-lg border border-rose-400/75 bg-rose-900/80 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-rose-800 cursor-pointer"
                  >
                    <UserPlus className="h-3.5 w-3.5" /> Reclutar Guardia
                  </button>
                  <button
                    type="button"
                    onClick={() => props.onSpawnBulkPlayerNodes(10, 'guerrero', activeSlot)}
                    className="flex items-center gap-1.5 rounded-lg border border-amber-500/75 bg-amber-900/80 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-amber-800 cursor-pointer"
                    title="Costo: 25 Alimento, 20 Au-Q (Ratio 1:10)"
                  >
                    🛡 x10 Soldados
                  </button>
                  <button
                    type="button"
                    onClick={() => props.onSpawnBulkPlayerNodes(100, 'guerrero', activeSlot)}
                    className="flex items-center gap-1.5 rounded-lg border border-yellow-500/85 bg-yellow-900/90 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-yellow-800 cursor-pointer"
                    title="Costo: 250 Alimento, 200 Au-Q (Ratio 1:100)"
                  >
                    ⚔ x100 Ejército Masivo
                  </button>
                </div>
              </div>

              {/* Consola de Comandos Directos con Objetivo y Presupuesto */}
              <div className="aeter-card rounded-xl p-3.5 space-y-3 text-[11px]">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-2">
                  <div>
                    <h4 className="flex items-center gap-1.5 font-display text-xs sm:text-sm font-bold text-cyan-200">
                      <Crosshair className="h-4 w-4 text-cyan-300 shrink-0" />
                      <span>Comandos Directos de Dominio ({activeSlot})</span>
                    </h4>
                    <p className="text-[10.5px] text-slate-400">
                      Define objetivo exacto, fuerza especializada y dotación de recursos para máximo impacto estratégico.
                    </p>
                  </div>
                  <span className="font-mono text-[10px] text-amber-300 tabular-nums">
                    Activos: {alivePlayerNodes.length} · Guerreros: {directCommandSnapshot.warriorsCount}
                  </span>
                </div>

                {lastDirectResult && (
                  <div
                    className={`rounded-lg border px-3 py-2 text-[11px] ${
                      lastDirectResult.ok
                        ? 'border-emerald-500/45 bg-emerald-950/40 text-emerald-100'
                        : 'border-rose-500/45 bg-rose-950/40 text-rose-100'
                    }`}
                  >
                    <div className="font-bold">
                      {lastDirectResult.ok ? 'Orden Ejecutada' : 'Orden Bloqueada'}: {lastDirectResult.commandTitle}
                    </div>
                    <div className="mt-0.5 text-slate-200">
                      {lastDirectResult.impactAchieved} · Recursos: {lastDirectResult.resourcesSpentLabel}
                    </div>
                  </div>
                )}

                {/* Top 4 Órdenes Óptimas Calculadas */}
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {optimalDirectOrders.map((cmd) => (
                    <div
                      key={cmd.id}
                      className="flex flex-col justify-between gap-2 rounded-lg border border-slate-800 bg-[#050a14] p-2.5"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="font-bold text-slate-100 truncate">{cmd.title}</span>
                          <span className="font-mono text-[10px] font-bold text-emerald-300 tabular-nums shrink-0">
                            {cmd.efficiencyPct}% ROI
                          </span>
                        </div>
                        <div className="text-[10.5px] text-cyan-200/90 truncate">
                          {cmd.objectiveLabel}
                        </div>
                        <div className="text-[10px] text-slate-400 leading-snug">
                          {cmd.impactSummary}
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-1 pt-0.5 font-mono text-[10px] tabular-nums">
                          <span className="text-amber-300">{cmd.budgetLabel}</span>
                          <span className="text-slate-300">
                            {cmd.troopQuota === 'ALL' ? 'Todas' : `${cmd.troopQuota} unid.`} · {cmd.urgentReason ?? `Imp ${cmd.impactScore}`}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={!cmd.affordable && activeSlot === 'J1'}
                        onClick={() => handleRunDirectOrder(cmd)}
                        className="w-full rounded-lg border border-cyan-400/65 bg-cyan-950/85 px-2.5 py-1.5 text-[11px] font-bold text-cyan-100 hover:bg-cyan-900 disabled:opacity-40 cursor-pointer"
                      >
                        {cmd.affordable || activeSlot === 'J2'
                          ? `Ejecutar (${cmd.allocationTier.toUpperCase()})`
                          : cmd.missingLabel ?? 'Recursos insuficientes'}
                      </button>
                    </div>
                  ))}
                </div>

                {/* Constructor Preciso de Orden Directa */}
                <div className="rounded-lg border border-amber-400/35 bg-[#070d1b] p-3 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-xs font-bold text-amber-200">
                      Constructor de Orden Directa
                    </span>
                    <span className="font-mono text-[10px] font-bold text-cyan-300 tabular-nums">
                      Eficiencia {customDirectOrder.efficiencyPct}% · Impacto {customDirectOrder.impactScore}/100
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                    <label className="space-y-1">
                      <span className="block text-[10px] font-semibold text-slate-400">Objetivo</span>
                      <select
                        value={cmdObjectiveType}
                        onChange={(e) => {
                          setCmdObjectiveType(e.target.value as DirectObjectiveType);
                          setCmdTargetId('');
                        }}
                        className="w-full rounded-lg border border-slate-700 bg-[#050a14] px-2 py-1.5 text-[11px] text-slate-100"
                      >
                        <option value="assault-kingdom">Asaltar Reino Rival</option>
                        <option value="capture-stadium">Capturar Estadio</option>
                        <option value="targeted-gather">Extraer Recurso Específico</option>
                        <option value="fortify-dominion">Blindar Capital y Rutas</option>
                        <option value="escorted-convoy">Convoy Comercial Blindado</option>
                        <option value="claim-void-dones">Expedición Dones del Vacío</option>
                      </select>
                    </label>

                    <label className="space-y-1">
                      <span className="block text-[10px] font-semibold text-slate-400">Blanco Exacto</span>
                      {cmdObjectiveType === 'targeted-gather' ? (
                        <select
                          value={cmdTargetResource}
                          onChange={(e) => setCmdTargetResource(e.target.value as ScientificResourceKey)}
                          className="w-full rounded-lg border border-slate-700 bg-[#050a14] px-2 py-1.5 text-[11px] text-slate-100"
                        >
                          {RESOURCE_SPECS.map((r) => (
                            <option key={r.key} value={r.key}>
                              {r.label} ({Math.round(sciResources[r.key] ?? 0)})
                            </option>
                          ))}
                        </select>
                      ) : cmdObjectiveType === 'capture-stadium' ? (
                        <select
                          value={cmdTargetId || stadiumsCatalog[0]?.id || ''}
                          onChange={(e) => setCmdTargetId(e.target.value)}
                          className="w-full rounded-lg border border-slate-700 bg-[#050a14] px-2 py-1.5 text-[11px] text-slate-100"
                        >
                          {stadiumsCatalog.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.name} ({Math.round(s.x)}, {Math.round(s.z)})
                            </option>
                          ))}
                        </select>
                      ) : cmdObjectiveType === 'assault-kingdom' || cmdObjectiveType === 'escorted-convoy' ? (
                        <select
                          value={cmdTargetId || externalKingdoms[0]?.id || ''}
                          onChange={(e) => setCmdTargetId(e.target.value)}
                          className="w-full rounded-lg border border-slate-700 bg-[#050a14] px-2 py-1.5 text-[11px] text-slate-100"
                        >
                          {externalKingdoms.length === 0 ? (
                            <option value="">Sin reinos externos activos</option>
                          ) : (
                            externalKingdoms.map((k) => (
                              <option key={k.id} value={k.id}>
                                {k.name} · {(kingdomDiplomacy[k.id]?.status ?? 'neutral').toUpperCase()} (Nv.{k.wallFortificationLevel})
                              </option>
                            ))
                          )}
                        </select>
                      ) : (
                        <div className="rounded-lg border border-slate-800 bg-[#050a14] px-2 py-1.5 text-[11px] text-slate-300 truncate">
                          {cmdObjectiveType === 'fortify-dominion'
                            ? playerKingdom?.name ?? 'Capital + Rutas'
                            : `${Math.max(0, 50 - collectedDonIds.length)} Dones libres`}
                        </div>
                      )}
                    </label>

                    <label className="space-y-1">
                      <span className="block text-[10px] font-semibold text-slate-400">Fuerza Asignada</span>
                      <select
                        value={String(cmdTroopQuota)}
                        onChange={(e) =>
                          setCmdTroopQuota(e.target.value === 'ALL' ? 'ALL' : Number(e.target.value))
                        }
                        className="w-full rounded-lg border border-slate-700 bg-[#050a14] px-2 py-1.5 text-[11px] text-slate-100"
                      >
                        <option value="2">Vanguardia (2 unid.)</option>
                        <option value="4">Escuadra (4 unid.)</option>
                        <option value="8">Batallón (8 unid.)</option>
                        <option value="ALL">Fuerza Total ({alivePlayerNodes.length})</option>
                      </select>
                    </label>

                    <div className="space-y-1">
                      <span className="block text-[10px] font-semibold text-slate-400">Dotación de Recursos</span>
                      <div className="grid grid-cols-3 gap-1">
                        {(
                          [
                            ['base', 'Base 0'],
                            ['tactico', 'Táctico'],
                            ['optimo', 'Óptimo'],
                          ] as const
                        ).map(([tierKey, tierLbl]) => (
                          <button
                            key={tierKey}
                            type="button"
                            onClick={() => setCmdAllocationTier(tierKey)}
                            className={`rounded-lg border px-1.5 py-1.5 text-[10.5px] font-semibold cursor-pointer ${
                              cmdAllocationTier === tierKey
                                ? 'border-amber-400 bg-amber-500 text-slate-950 font-bold'
                                : 'border-slate-700 bg-[#050a14] text-slate-300 hover:border-amber-400/60'
                            }`}
                          >
                            {tierLbl}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-2">
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="font-mono text-[10.5px] font-semibold text-amber-300 tabular-nums">
                        Presupuesto: {customDirectOrder.budgetLabel}
                        {!customDirectOrder.affordable && activeSlot === 'J1' && customDirectOrder.missingLabel
                          ? ` · ${customDirectOrder.missingLabel}`
                          : ''}
                      </div>
                      <div className="text-[10.5px] text-slate-300">{customDirectOrder.impactSummary}</div>
                    </div>
                    <button
                      type="button"
                      disabled={!customDirectOrder.affordable && activeSlot === 'J1'}
                      onClick={() => handleRunDirectOrder(customDirectOrder)}
                      className="shrink-0 rounded-lg border border-amber-400 bg-amber-500 px-3.5 py-2 text-[11px] font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-40 cursor-pointer"
                    >
                      Ejecutar Comando Directo
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['patrulla-ruta', 'Todas a Patrulla Vial'],
                    ['escolta-caravana', 'Todas a Escolta'],
                    ['reserva-capital', 'Repliegue a Capital'],
                    ['libre', 'Liberar Todas'],
                  ] as const
                ).map(([role, lbl]) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => props.onSetGuardAssignment('ALL', role)}
                    className="rounded-lg border border-slate-700 bg-[#071020] px-3 py-1.5 text-[11px] font-semibold text-slate-200 hover:border-amber-400 cursor-pointer"
                  >
                    {lbl}
                  </button>
                ))}
              </div>

              <div className="sci-scroll max-h-[300px] overflow-y-auto divide-y divide-slate-800/75 rounded-xl border border-slate-800 bg-[#050a14]">
                {alivePlayerNodes.length === 0 ? (
                  <div className="p-4 text-center text-slate-400">
                    Recluta un guardia para desplegar defensores en tus rutas comerciales.
                  </div>
                ) : (
                  alivePlayerNodes.map((u) => (
                    <div key={u.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-[11px]">
                      <div className="min-w-0">
                        <div className="font-semibold text-slate-100">
                          {u.name} #{u.cardNumber} · {getProfessionSpec(u.profession).shortLabel}
                        </div>
                        <div className="font-mono text-[10px] text-slate-400 tabular-nums">
                          HP {u.hp}/{u.maxHp} · {u.combatWins} vic.
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {(
                          [
                            ['patrulla-ruta', 'Patrulla'],
                            ['escolta-caravana', 'Escolta'],
                            ['reserva-capital', 'Capital'],
                            ['libre', 'Libre'],
                          ] as const
                        ).map(([rk, rl]) => (
                          <button
                            key={rk}
                            type="button"
                            onClick={() => props.onSetGuardAssignment(u.id, rk)}
                            className={`rounded border px-2 py-0.5 text-[10px] font-semibold cursor-pointer ${
                              u.guardAssignment === rk
                                ? 'border-emerald-400 bg-emerald-700 text-white'
                                : 'border-slate-800 bg-[#081022] text-slate-400 hover:text-white'
                            }`}
                          >
                            {rl}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {activeCategory.id === 'reino' && activeSubMenuId === 'muros-obras' && (
            <div className="space-y-5">
              {/* Muros Inteligentes con 1 Dedo */}
              <section className="aeter-card rounded-xl p-4 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="flex items-center gap-1.5 font-display text-sm font-bold text-amber-200">
                      <Shield className="h-4 w-4 text-amber-400" />
                      <span>Muros Inteligentes con 1 Dedo</span>
                    </h3>
                    <p className="mt-1 text-[11px] text-slate-300">
                      Activa el trazo táctil para dibujar murallas sobre el terreno 3D. Se suavizan automáticamente, se encajan (&le;14 m) a muros vecinos y bloquean invasores.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSetTouchActionMode('trazar-muro', true)}
                    className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[11px] font-bold cursor-pointer ${
                      touchActionMode === 'trazar-muro'
                        ? 'border-amber-300 bg-amber-500 text-slate-950'
                        : 'border-amber-400/70 bg-amber-950/80 text-amber-100 hover:bg-amber-900'
                    }`}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>{touchActionMode === 'trazar-muro' ? 'Trazado Muro Activo' : 'Activar Trazado de Muro'}</span>
                  </button>
                </div>

                {drawnWallsUi.filter((w) => w.isBlueprint).length > 0 && (
                  <div className="space-y-1.5 border-t border-slate-800 pt-2.5">
                    <div className="text-[11px] font-semibold text-amber-300">Planos de Muro Pendientes</div>
                    {drawnWallsUi
                      .filter((w) => w.isBlueprint)
                      .map((wp) => (
                        <div key={wp.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-[#050a14] px-3 py-2 text-[11px]">
                          <span className="font-mono tabular-nums text-slate-200">
                            Muro {wp.lengthMeters} m · {formatResourceCostText(computeDrawnWallCost(wp.lengthMeters))}
                            {wp.snappedToEdge && <span className="ml-2 text-emerald-300">[Encajado]</span>}
                          </span>
                          <div className="flex gap-1.5">
                            <button type="button" onClick={() => props.onBuildPlannedWall(wp.id)} className="rounded bg-emerald-700 px-2.5 py-1 text-[10px] font-bold text-white hover:bg-emerald-600 cursor-pointer">Construir</button>
                            <button type="button" onClick={() => props.onTeleportTo(wp.startX, wp.startZ + 26, 24)} className="rounded bg-slate-800 px-2 py-1 text-[10px] text-cyan-200 cursor-pointer">Centrar</button>
                            <button type="button" onClick={() => props.onDiscardPlannedWall(wp.id)} className="rounded bg-rose-900 px-2 py-1 text-[10px] text-rose-200 cursor-pointer">Descartar</button>
                          </div>
                        </div>
                      ))}
                  </div>
                )}

                {drawnWallsUi.filter((w) => !w.isBlueprint).length > 0 && (
                  <div className="space-y-1.5 border-t border-slate-800 pt-2.5">
                    <div className="text-[11px] font-semibold text-emerald-300">
                      Muros Inteligentes Construidos ({drawnWallsUi.filter((w) => !w.isBlueprint).length})
                    </div>
                    {drawnWallsUi
                      .filter((w) => !w.isBlueprint)
                      .map((wl) => {
                        const nextTier =
                          wl.fortificationLevel < 5 ? WALL_FORTIFICATION_TIERS[wl.fortificationLevel + 1] : null;
                        return (
                          <div key={wl.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-[#050a14] px-3 py-2 text-[11px]">
                            <span className="font-mono tabular-nums text-slate-200">
                              {wl.lengthMeters} m · HP {Math.round(wl.hp)}/{Math.round(wl.maxHp)} · Fort. Nv.{wl.fortificationLevel}/5
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              {nextTier && (
                                <button
                                  type="button"
                                  title={formatResourceCostText(nextTier.cost)}
                                  onClick={() => props.onFortifySmartWall(wl.id)}
                                  className="rounded border border-amber-400/70 bg-amber-900/80 px-2.5 py-1 text-[10px] font-semibold text-amber-100 hover:bg-amber-800 cursor-pointer"
                                >
                                  Fortificar
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => props.onRepairSmartWall(wl.id)}
                                className="rounded border border-cyan-400/70 bg-cyan-950/80 px-2.5 py-1 text-[10px] font-semibold text-cyan-100 hover:bg-cyan-900 cursor-pointer"
                              >
                                Reparar
                              </button>
                              <button
                                type="button"
                                onClick={() => props.onTeleportTo(wl.startX, wl.startZ + 26, 24)}
                                className="rounded border border-slate-700 bg-slate-900 px-2 py-1 text-[10px] text-slate-200 cursor-pointer"
                              >
                                Centrar
                              </button>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                )}
              </section>

              {/* Obras Funcionales Frente a Cámara con Especificaciones Claras */}
              <section className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="flex items-center gap-1.5 font-display text-sm font-bold text-cyan-200">
                    <Hammer className="h-4 w-4 text-cyan-400" />
                    <span>Obras Funcionales y Especificaciones</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => onSetTouchActionMode(touchActionMode === 'agarrar-obra' ? 'rts' : 'agarrar-obra', true)}
                    className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                      dragStructuresEnabled || touchActionMode === 'agarrar-obra'
                        ? 'border-cyan-400 bg-cyan-700 text-white'
                        : 'border-cyan-500/55 bg-cyan-950/50 text-cyan-200 hover:bg-cyan-900/70'
                    }`}
                  >
                    <Hand className="h-3.5 w-3.5" /> {dragStructuresEnabled || touchActionMode === 'agarrar-obra' ? 'Mover Obras Activo' : 'Agarrar / Mover Obras'}
                  </button>
                </div>

                {/* Tarjetas con función y coste de cada estructura principal */}
                <div className="grid grid-cols-1 gap-2.5 md:grid-cols-3">
                  {MAIN_STRUCTURE_SPECS.map((spec) => (
                    <div key={spec.kind} className="aeter-card flex flex-col justify-between gap-2.5 rounded-xl p-3.5">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display text-xs font-bold" style={{ color: spec.accentCss }}>
                            {spec.label}
                          </span>
                          <span className="font-mono text-[11px] text-amber-200 tabular-nums">
                            {spec.baseFoodCost} Alim · {spec.baseWoodCost} Mad
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                          {spec.effectSummary}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => props.onBuildStructure(spec.kind)}
                        className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-[#081226] px-3 py-2 text-xs font-semibold text-white hover:border-cyan-400 cursor-pointer"
                      >
                        {spec.kind === 'mercado' ? (
                          <Store className="h-3.5 w-3.5 text-emerald-300" />
                        ) : spec.kind === 'equipo-mejoras-armas' ? (
                          <Shield className="h-3.5 w-3.5 text-rose-300" />
                        ) : (
                          <Pickaxe className="h-3.5 w-3.5 text-lime-300" />
                        )}
                        <span>Construir {spec.label}</span>
                      </button>
                    </div>
                  ))}
                </div>

                {/* Carretera, Embajada y Acciones de Red */}
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div className="aeter-card flex flex-col justify-between gap-2 rounded-xl p-3.5">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-display text-xs font-bold text-yellow-200">Carretera y Red Vial</span>
                        <span className="font-mono text-[11px] text-slate-400">Peaje y +Vel convoy</span>
                      </div>
                      <p className="mt-1 text-xs text-slate-300">
                        Conecta mercados, minas y reinos para acelerar vehículos hasta +16.5 vel y cobrar peajes automáticos.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <button type="button" onClick={() => props.onBuildStructure('carretera')} className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-yellow-500/55 bg-yellow-950/50 px-3 py-1.5 text-xs font-semibold text-yellow-200 hover:bg-yellow-900/70 cursor-pointer">
                        <Route className="h-3.5 w-3.5" /> + Carretera
                      </button>
                      <button type="button" onClick={() => onSetTouchActionMode('trazar-carretera', true)} className="flex items-center justify-center gap-1.5 rounded-lg border border-cyan-400/70 bg-cyan-950/75 px-3 py-1.5 text-xs font-semibold text-cyan-100 hover:bg-cyan-900 cursor-pointer">
                        <Pencil className="h-3.5 w-3.5" /> Trazar (1 Dedo)
                      </button>
                    </div>
                  </div>

                  <div className="aeter-card flex flex-col justify-between gap-2 rounded-xl p-3.5">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-display text-xs font-bold text-amber-200">Embajada Diplomática</span>
                        <span className="font-mono text-[11px] text-amber-300">Logro L10 · Tier VII</span>
                      </div>
                      <p className="mt-1 text-xs text-slate-300">
                        Sede oficial de pactos reales, comercio transfronterizo y emisión de tratados con los 3 Bancos.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <button type="button" disabled={!bonuses.embajadaUnlocked} onClick={() => props.onBuildStructure('embajada')} className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-amber-500/55 bg-amber-950/50 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-900/70 disabled:opacity-40 cursor-pointer">
                        <Landmark className="h-3.5 w-3.5" /> {bonuses.embajadaUnlocked ? '+ Construir Embajada' : 'Requiere L10 · Tier VII'}
                      </button>
                      <button type="button" onClick={() => props.onAutoArrangeKingdom(activeSlot)} className="flex items-center justify-center gap-1.5 rounded-lg border border-emerald-400/70 bg-emerald-950/70 px-3 py-1.5 text-xs font-semibold text-emerald-100 hover:bg-emerald-900 cursor-pointer">
                        <LayoutGrid className="h-3.5 w-3.5" /> Auto-Ordenar
                      </button>
                    </div>
                  </div>
                </div>

                {/* Tabla de Niveles de Fortificación de Murallas y Calzadas */}
                <div className="aeter-card rounded-xl p-3.5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-display text-xs font-bold text-slate-100">
                      Especificaciones de Fortificación (Nv.0 a Nv.5)
                    </h4>
                    <button type="button" onClick={props.onConnectRoadToNearest} className="flex items-center gap-1.5 rounded-lg border border-yellow-400/70 bg-yellow-950/70 px-2.5 py-1 text-[11px] font-semibold text-yellow-100 hover:bg-yellow-900 cursor-pointer">
                      <Link2 className="h-3.5 w-3.5" /> Extender Vía al Nodo Cercano
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 text-[11px]">
                    {WALL_FORTIFICATION_TIERS.slice(1).map((wt) => {
                      const rt = ROAD_FORTIFICATION_TIERS[wt.level];
                      return (
                        <div key={wt.level} className="rounded-lg border border-slate-800 bg-[#050a14] p-2.5 space-y-1">
                          <div className="flex items-center justify-between font-bold" style={{ color: wt.accentCss }}>
                            <span>Nv.{wt.level} · {wt.name}</span>
                            <span className="font-mono text-emerald-300">+{wt.defenseBonusPct}% Def</span>
                          </div>
                          <div className="text-slate-400">
                            Muro: {formatResourceCostText(wt.cost)}
                          </div>
                          {rt && (
                            <div className="font-mono text-[10px] text-cyan-200 tabular-nums">
                              Calzada {rt.name}: +{rt.speedBonus} vel · ×{rt.tollMultiplier} peaje
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </section>
            </div>
          )}

          {activeCategory.id === 'reino' && activeSubMenuId === 'ciudad-flotante' && (() => {
            const playerFloating = floatingCities.find((c) => c.isPlayerOwned) ?? null;
            const missing = getFloatingCityMissingResources(sciResources, donesBalance);
            const canAfford = missing.length === 0;
            const otherFloating = floatingCities.filter((c) => !c.isPlayerOwned);
            return (
              <div className="space-y-4 text-[11px]">
                <div className="aeter-card rounded-xl p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-display text-sm font-bold text-cyan-200">
                      <Cloud className="h-4 w-4 text-cyan-300" />
                      <span>Ciudad Flotante · Dimensión Miniatura (1/1)</span>
                    </div>
                    <span className="font-mono text-violet-200 tabular-nums">
                      Dones: {donesBalance.toLocaleString('es-ES')}
                    </span>
                  </div>

                  {!playerFloating ? (
                    <div className="space-y-3 border-t border-slate-800 pt-3">
                      <div className="text-amber-300 font-semibold">
                        Coste: {FLOATING_CITY_DONES_COST.toLocaleString('es-ES')} Dones + {FLOATING_CITY_RESOURCE_COST.toLocaleString('es-ES')} de cada recurso ({canAfford ? 'Listo' : `Faltan ${missing.length}`})
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button type="button" disabled={!canAfford} onClick={props.onStartPlacingFloatingCity} className="flex items-center gap-1.5 rounded-lg bg-cyan-600 px-3 py-1.5 font-bold text-white hover:bg-cyan-500 disabled:opacity-40 cursor-pointer">
                          <MapPin className="h-3.5 w-3.5" /> Comprar y Ubicar en Mapa
                        </button>
                        <button type="button" disabled={!canAfford} onClick={props.onBuyFloatingCityAtCamera} className="flex items-center gap-1.5 rounded-lg border border-amber-400/70 bg-amber-950/80 px-3 py-1.5 font-bold text-amber-100 hover:bg-amber-900 disabled:opacity-40 cursor-pointer">
                          <Cloud className="h-3.5 w-3.5" /> Comprar Frente a Cámara
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3 border-t border-slate-800 pt-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="font-bold text-emerald-300">{playerFloating.name}</div>
                          <div className="font-mono text-[10px] text-slate-400 tabular-nums">
                            ({playerFloating.x}, {playerFloating.z}) · Altitud {playerFloating.altitude} m · {playerFloating.miniatureRoom.pieces.length} miniaturas
                          </div>
                        </div>
                        <div className="flex gap-1.5">
                          <button type="button" onClick={() => props.onOpenMiniatureCity(playerFloating.id)} className="rounded-lg bg-cyan-600 px-3 py-1.5 font-bold text-white hover:bg-cyan-500 cursor-pointer">
                            Entrar Dimensión Miniatura
                          </button>
                          <button type="button" onClick={() => props.onTeleportTo(playerFloating.x, playerFloating.z + 55, 34)} className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-slate-200 cursor-pointer">
                            Localizar
                          </button>
                        </div>
                      </div>

                      <div className="rounded-lg border border-slate-800 bg-[#040914] p-3 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="flex items-center gap-1.5 font-bold text-amber-300">
                            <Award className="h-4 w-4" />
                            <span>{hasTourismDiploma ? 'Certificado Banco Paz' : `Diploma Turismo (${BANCO_PAZ_DIPLOMA_DONES_COST} Dones)`}</span>
                          </span>
                          {!hasTourismDiploma ? (
                            <button type="button" onClick={() => props.onOpenStructureHub('bancos')} className="rounded bg-amber-500 px-2.5 py-1 text-[10px] font-bold text-slate-950 cursor-pointer">
                              Ir a Banco Paz
                            </button>
                          ) : (
                            <button type="button" onClick={() => props.onToggleFloatingCityTourism(playerFloating.id)} className={`rounded px-2.5 py-1 text-[10px] font-bold cursor-pointer ${playerFloating.tourismOpen ? 'bg-emerald-700 text-white' : 'bg-slate-800 text-slate-300'}`}>
                              {playerFloating.tourismOpen ? 'Boletería Abierta' : 'Boletería Cerrada'}
                            </button>
                          )}
                        </div>
                        {hasTourismDiploma && (
                          <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-[10px] tabular-nums">
                            <label className="flex items-center gap-2 text-slate-300">
                              <span>Boleto:</span>
                              <input
                                type="range"
                                min={FLOATING_CITY_MIN_TICKET_AUQ}
                                max={FLOATING_CITY_MAX_TICKET_AUQ}
                                step={25}
                                value={playerFloating.ticketPriceAuQ}
                                onChange={(e) => props.onChangeFloatingCityTicketPrice(playerFloating.id, Number(e.target.value))}
                                className="w-28 accent-amber-400"
                              />
                              <strong className="text-amber-300">{playerFloating.ticketPriceAuQ} Au-Q</strong>
                            </label>
                            <span className="text-emerald-300">
                              {playerFloating.ticketsSold} boletos · +{playerFloating.tourismRevenueAuQ} Au-Q
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-xs font-bold text-amber-300">Registro Aéreo Mundial ({floatingCities.length})</span>
                    <button type="button" onClick={props.onSimulateNpcFloatingCity} className="flex items-center gap-1 rounded-lg border border-amber-400/65 bg-amber-950/75 px-2.5 py-1 text-[10px] font-semibold text-amber-100 hover:bg-amber-900 cursor-pointer">
                      <Ticket className="h-3.5 w-3.5" /> Reino NPC Compra Flotante
                    </button>
                  </div>
                  {otherFloating.length === 0 ? (
                    <div className="rounded-xl border border-slate-800 bg-[#050a14] p-3 text-center text-slate-400">
                      Ningún otro reino ha adquirido aún una Ciudad Flotante.
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-800/75 rounded-xl border border-slate-800 bg-[#050a14]">
                      {otherFloating.map((fc) => (
                        <div key={fc.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
                          <div>
                            <div className="font-semibold" style={{ color: fc.accentCss }}>{fc.name}</div>
                            <div className="font-mono text-[10px] text-slate-400 tabular-nums">
                              {fc.ownerName} · ({fc.x}, {fc.z}) · {fc.ticketPriceAuQ} Au-Q
                            </div>
                          </div>
                          <div className="flex gap-1.5">
                            <button type="button" onClick={() => props.onTeleportTo(fc.x, fc.z + 55, 34)} className="rounded border border-slate-700 bg-slate-900 px-2 py-1 text-[10px] text-slate-200 cursor-pointer">Ir</button>
                            <button type="button" onClick={() => props.onInteractFloatingCity(fc.id)} className="rounded border border-amber-400/70 bg-amber-900/80 px-2.5 py-1 text-[10px] font-bold text-amber-100 cursor-pointer">
                              {purchasedTicketCityIds.includes(fc.id) ? 'Entrar' : `Boleto (${fc.ticketPriceAuQ} Au-Q)`}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })()}

          {activeCategory.id === 'reino' && activeSubMenuId === 'vehiculos' && (
            <div className="space-y-4 text-[11px]">
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {VEHICLE_FACTIONS.map((fac) => (
                  <div key={fac.id} className="aeter-card flex flex-col justify-between gap-2 rounded-xl p-3">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs" style={{ color: fac.accentCss }}>{fac.name}</span>
                        <span className="font-mono text-[10px] text-cyan-200 tabular-nums">{fac.baseSpeed} m/s</span>
                      </div>
                      <div className="mt-1 text-slate-300">Capacidad: {fac.cargoCapacity} · {fac.description}</div>
                      <div className="mt-0.5 font-mono text-[10px] text-slate-400">{formatResourceCostText(fac.cost)}</div>
                    </div>
                    <button type="button" onClick={() => props.onDeployVehicle(fac.id, activeSlot)} className="rounded-lg border border-emerald-500/60 bg-emerald-950/80 px-2.5 py-1.5 font-semibold text-emerald-100 hover:bg-emerald-800 cursor-pointer">
                      Desplegar en Mi Reino
                    </button>
                  </div>
                ))}
              </div>

              <div className="space-y-2">
                <div className="font-display text-xs font-bold text-amber-300">Flota Activa ({vehiclesUi.length})</div>
                <div className="sci-scroll max-h-56 overflow-y-auto divide-y divide-slate-800/75 rounded-xl border border-slate-800 bg-[#050a14]">
                  {vehiclesUi.map((v) => (
                    <div key={v.id} className="flex items-center justify-between gap-2 px-3 py-2">
                      <div>
                        <span className="font-semibold" style={{ color: v.accentCss }}>{v.factionName}</span>{' '}
                        <span className="text-[10px] text-slate-400">({v.ownerKind === 'player' ? 'Mi Reino' : 'NPC'}) · {v.effectiveSpeed} m/s · {v.statusLabel}</span>
                      </div>
                      <button type="button" onClick={() => props.onTeleportTo(v.x, v.z + 24, 22)} className="rounded border border-cyan-500/50 bg-cyan-950/75 px-2 py-1 text-[10px] text-cyan-200 cursor-pointer">
                        Localizar
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeCategory.id === 'reino' && activeSubMenuId === 'doctrina' && (
            <div className="space-y-3 text-[11px]">
              <div>
                <h3 className="font-display text-sm font-bold text-teal-200">
                  El Pacto de los Ecos · Doctrina Activa: <span style={{ color: alignmentSpec.colorCss }}>{alignmentSpec.name}</span>
                </h3>
                <p className="mt-1 text-slate-400">{alignmentSpec.doctrineSummary}</p>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {CONQUEROR_ALIGNMENTS.map((doc) => {
                  const active = doc.id === conquerorAlignment;
                  return (
                    <button
                      key={doc.id}
                      type="button"
                      onClick={() => props.onSelectAlignment(doc.id)}
                      className={`rounded-xl border p-3 text-left cursor-pointer ${
                        active ? 'border-amber-400/80 bg-[#0d1926]' : 'border-slate-800 bg-[#050a14] hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-center justify-between font-semibold" style={{ color: doc.colorCss }}>
                        <span>{doc.name}</span>
                        {active && <span className="font-mono text-[10px] text-amber-300">ACTIVA</span>}
                      </div>
                      <div className="mt-1 text-slate-400">{doc.bonusesLabel}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {activeCategory.id === 'reino' && activeSubMenuId === 'logros' && (() => {
            const diplomaticPeaceCount = Object.values(kingdomDiplomacy).filter((d) => d.status === 'paz').length;
            const walletTotalManagedAuQ = walletUnassignedAuQ + walletPockets.reduce((s, p) => s + p.balanceAuQ + p.investedAuQ, 0);
            const achInput = {
              roadLengthMeters: roadNetworkStats.roadLengthMeters,
              visitedEmbassiesCount: visitedEmbassyKinds.length,
              tollGoldEarned,
              playerNodesCount: playerNodes.length,
              playerStructuresCount: telemetry.structuresCount,
              walletTotalManagedAuQ,
              walletExecutionsCount,
              diplomaticPeaceCount,
              unlockedChroniclesCount: unlockedChronicleIds.length,
            };
            const renderAchIcon = (iconKey: KingdomAchievementIconKey, colorCss: string) => {
              const p = { className: 'h-4 w-4 shrink-0', style: { color: colorCss } };
              if (iconKey === 'route') return <Route {...p} />;
              if (iconKey === 'landmark') return <Landmark {...p} />;
              if (iconKey === 'coins') return <Coins {...p} />;
              if (iconKey === 'crown') return <Crown {...p} />;
              if (iconKey === 'wallet') return <Wallet {...p} />;
              return <Handshake {...p} />;
            };
            return (
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 text-[11px]">
                {KINGDOM_ACHIEVEMENTS.map((ach) => {
                  const unlocked = unlockedKingdomAchievementIds.includes(ach.id);
                  const pct = ach.progressPct(achInput);
                  return (
                    <div key={ach.id} className={`rounded-xl border p-3 ${unlocked ? 'border-emerald-500/55 bg-[#071813]' : 'border-slate-800 bg-[#050a14]'}`}>
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2 font-semibold text-slate-100">
                          {renderAchIcon(ach.iconKey, ach.accentCss)}
                          <span>{ach.title}</span>
                        </span>
                        <span className="font-mono text-[10px] text-emerald-300 tabular-nums">
                          {unlocked ? 'Completado' : ach.progressText(achInput)}
                        </span>
                      </div>
                      <p className="mt-1 text-slate-400">{ach.description}</p>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-900">
                        <div className="h-full" style={{ width: `${pct}%`, backgroundColor: unlocked ? '#34d399' : ach.accentCss }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })()}

          {/* ================= 3. ECONOMÍA ================= */}
          {activeCategory.id === 'economia' && activeSubMenuId === 'cartera' && (() => {
            const assignedTotal = walletPockets.reduce((s, p) => s + p.balanceAuQ, 0);
            const walletTotal = walletUnassignedAuQ + assignedTotal;
            const pctSum = walletPockets.reduce((s, p) => s + p.splitPct, 0);
            const qLower = kingdomListSearch.trim().toLowerCase();
            const filteredExt = qLower
              ? externalKingdoms.filter((ek) => ek.name.toLowerCase().includes(qLower) || ek.kingName.toLowerCase().includes(qLower))
              : externalKingdoms;
            const totalPages = Math.max(1, Math.ceil(filteredExt.length / 12));
            const safePage = Math.min(kingdomListPage, totalPages - 1);
            const visibleExt = filteredExt.slice(safePage * 12, (safePage + 1) * 12);

            return (
              <div className="space-y-5 text-[11px]">
                {/* Cartera Personalizada */}
                <section className="aeter-card rounded-xl p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="flex items-center gap-1.5 font-display text-sm font-bold text-cyan-200">
                        <Wallet className="h-4 w-4 text-cyan-300" />
                        <span>Cartera Soberana ({walletTotal.toLocaleString('es-ES')} Au-Q)</span>
                      </h3>
                      <div className="font-mono text-[10px] text-slate-400 tabular-nums">
                        Sin asignar: <strong className="text-amber-300">{walletUnassignedAuQ.toLocaleString('es-ES')} Au-Q</strong> · Paz Coins: {pazCoins.toLocaleString('es-ES')} · Peajes: +{tollGoldEarned} Au-Q
                      </div>
                    </div>
                    <button type="button" onClick={props.onToggleWalletAutoDistribute} className={`rounded border px-2.5 py-1 font-semibold cursor-pointer ${walletAutoDistribute ? 'border-emerald-400/70 bg-emerald-950/70 text-emerald-200' : 'border-slate-700 bg-slate-900 text-slate-300'}`}>
                      Reparto: {walletAutoDistribute ? 'Auto' : 'Manual'}
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    <button type="button" onClick={() => props.onDepositToWallet(250)} className="flex items-center gap-1 rounded-lg border border-amber-500/60 bg-amber-950/70 px-2.5 py-1 font-semibold text-amber-200 cursor-pointer">
                      <Plus className="h-3 w-3" /> 250 Au-Q
                    </button>
                    <button type="button" onClick={() => props.onDepositToWallet(500)} className="flex items-center gap-1 rounded-lg border border-amber-500/60 bg-amber-950/70 px-2.5 py-1 font-semibold text-amber-200 cursor-pointer">
                      <Plus className="h-3 w-3" /> 500 Au-Q
                    </button>
                    <button type="button" disabled={walletUnassignedAuQ <= 0 || pctSum <= 0} onClick={props.onAutoSplitWallet} className="rounded-lg border border-cyan-500/60 bg-cyan-950/70 px-2.5 py-1 font-semibold text-cyan-100 disabled:opacity-40 cursor-pointer">
                      Repartir según % ({pctSum}%)
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {walletPockets.map((pocket) => {
                      const pSpec = getWalletPurposeSpec(pocket.purpose);
                      const canExec = pocket.balanceAuQ >= pSpec.costAuQ;
                      return (
                        <div key={pocket.id} className="rounded-xl border border-slate-800 bg-[#050a14] p-3 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            {pocket.isCustomLabel ? (
                              <input
                                type="text"
                                value={pocket.label}
                                maxLength={28}
                                onChange={(e) => props.onRenamePocket(pocket.id, e.target.value)}
                                className="min-w-0 flex-1 rounded border border-slate-700 bg-[#091224] px-2 py-0.5 font-semibold text-emerald-200"
                              />
                            ) : (
                              <span className="font-bold" style={{ color: pocket.accentCss }}>{pocket.label}</span>
                            )}
                            <span className="font-mono font-bold text-white tabular-nums">{pocket.balanceAuQ} Au-Q</span>
                          </div>
                          <select
                            value={pocket.purpose}
                            onChange={(e) => props.onChangePocketPurpose(pocket.id, e.target.value as WalletDestinationPurpose)}
                            className="w-full rounded border border-slate-700 bg-[#081020] px-2 py-1 text-slate-100"
                          >
                            {WALLET_PURPOSE_OPTIONS.map((opt) => (
                              <option key={opt.id} value={opt.id}>{opt.label}</option>
                            ))}
                          </select>
                          <div className="flex items-center justify-between font-mono text-[10px] tabular-nums">
                            <span>Cuota {pocket.splitPct}%</span>
                            <div className="flex gap-1">
                              <button type="button" onClick={() => props.onAdjustPocketSplit(pocket.id, -5)} className="rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 cursor-pointer">-5%</button>
                              <button type="button" onClick={() => props.onAdjustPocketSplit(pocket.id, 5)} className="rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 cursor-pointer">+5%</button>
                              <button type="button" disabled={walletUnassignedAuQ <= 0} onClick={() => props.onTransferPocket(pocket.id, 50)} className="rounded border border-emerald-500/50 bg-emerald-950/60 px-1.5 py-0.5 text-emerald-200 disabled:opacity-40 cursor-pointer">+50</button>
                              <button type="button" disabled={pocket.balanceAuQ <= 0} onClick={() => props.onTransferPocket(pocket.id, -50)} className="rounded border border-rose-500/50 bg-rose-950/60 px-1.5 py-0.5 text-rose-200 disabled:opacity-40 cursor-pointer">-50</button>
                            </div>
                          </div>
                          <button type="button" disabled={!canExec} onClick={() => props.onExecutePocketDestination(pocket.id)} className="w-full rounded-lg border border-cyan-500/55 bg-cyan-950/75 px-2.5 py-1.5 font-semibold text-cyan-100 hover:bg-cyan-900 disabled:opacity-40 cursor-pointer">
                            {pSpec.actionLabel}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* Bóveda Soberana */}
                <section className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 font-mono tabular-nums">
                  {RESOURCE_SPECS.map((res) => (
                    <div key={res.key} className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#050a14] px-2.5 py-1.5">
                      <span className="font-sans" style={{ color: res.colorCss }}>{res.shortLabel}</span>
                      <span className="font-bold text-white">{sciResources[res.key].toLocaleString('es-ES')}</span>
                    </div>
                  ))}
                </section>

                {/* Diplomacia */}
                <section className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 font-display text-xs font-bold text-violet-200">
                      <Scale className="h-4 w-4 text-violet-400" /> Diplomacia con Reinos Externos ({externalKingdoms.length})
                    </span>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={kingdomListSearch}
                        onChange={(e) => {
                          onChangeKingdomListSearch(e.target.value);
                          onChangeKingdomListPage(0);
                        }}
                        placeholder="Buscar reino..."
                        className="rounded-lg border border-slate-700 bg-[#050a14] px-2.5 py-1 text-slate-100"
                      />
                      <button type="button" disabled={safePage <= 0} onClick={() => onChangeKingdomListPage(Math.max(0, safePage - 1))} className="rounded border border-slate-700 px-2 py-1 disabled:opacity-40 cursor-pointer">◀</button>
                      <span className="font-mono text-[10px]">{safePage + 1}/{totalPages}</span>
                      <button type="button" disabled={safePage >= totalPages - 1} onClick={() => onChangeKingdomListPage(Math.min(totalPages - 1, safePage + 1))} className="rounded border border-slate-700 px-2 py-1 disabled:opacity-40 cursor-pointer">▶</button>
                    </div>
                  </div>
                  <div className="divide-y divide-slate-800/75 rounded-xl border border-slate-800 bg-[#050a14]">
                    {visibleExt.map((ek) => {
                      const status = kingdomDiplomacy[ek.id]?.status ?? 'neutral';
                      return (
                        <div key={ek.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5">
                          <div>
                            <div className="font-bold" style={{ color: ek.accentCss }}>{ek.name}</div>
                            <div className="text-[10px] text-slate-400">Rey {ek.kingName} · {ek.memberIds.length} nodos · ({ek.centerX}, {ek.centerZ})</div>
                          </div>
                          <div className="flex flex-wrap gap-1">
                            <button type="button" onClick={() => props.onTeleportTo(ek.centerX, ek.centerZ + 38, 26)} className="rounded border border-cyan-500/50 bg-cyan-950/70 px-2 py-1 text-[10px] text-cyan-100 cursor-pointer">Localizar</button>
                            {status !== 'guerra' && <button type="button" onClick={() => props.onSetDiplomacy(ek.id, 'guerra')} className="rounded border border-rose-500/60 bg-rose-950/80 px-2 py-1 text-[10px] text-rose-100 cursor-pointer">Guerra</button>}
                            {status !== 'paz' && <button type="button" onClick={() => props.onSetDiplomacy(ek.id, 'paz')} className="rounded border border-emerald-500/60 bg-emerald-950/80 px-2 py-1 text-[10px] text-emerald-100 cursor-pointer">Paz</button>}
                            {status !== 'neutral' && <button type="button" onClick={() => props.onSetDiplomacy(ek.id, 'neutral')} className="rounded border border-slate-700 bg-slate-900 px-2 py-1 text-[10px] text-slate-300 cursor-pointer">Neutral</button>}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              </div>
            );
          })()}

          {activeCategory.id === 'economia' && activeSubMenuId === 'mercados' && (() => {
            const selectedTarget =
              externalKingdoms.find((k) => k.id === tradeTargetKingdomId) ??
              externalKingdoms.find((k) => kingdomDiplomacy[k.id]?.status === 'paz') ??
              externalKingdoms[0] ??
              null;
            const effectiveTargetId = selectedTarget?.id ?? '';
            const unitPrice = dynamicMarket[tradeResourceKey]?.currentPrice ?? 2;
            const estimatedAuQ = Math.max(25, Math.round(tradeAmount * unitPrice * (tradeKind === 'tratado-comercial' ? 1.35 : 1.08)));
            const stockAvail = Math.round(sciResources[tradeResourceKey] ?? 0);

            return (
              <div className="space-y-4 text-[11px]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-sm font-bold text-emerald-300">
                    Tratados Comerciales y Caravanas Físicas
                  </h3>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => props.onOpenStructureHub('mercado')} className="rounded-lg border border-cyan-400/70 bg-cyan-950/80 px-3 py-1.5 font-semibold text-cyan-100 cursor-pointer">Mercado Dinámico</button>
                    <button type="button" onClick={props.onOpenRoadMarket} className="rounded-lg border border-emerald-400/75 bg-emerald-800/90 px-3 py-1.5 font-semibold text-white cursor-pointer">Mercado Vial ({trafficCurrencyBalance} Au-Q)</button>
                  </div>
                </div>

                <div className="aeter-card rounded-xl p-3.5 space-y-3">
                  <div className="flex flex-wrap gap-1.5">
                    <button type="button" onClick={() => onChangeTradeKind('tratado-comercial')} className={`rounded px-2.5 py-1 font-semibold cursor-pointer ${tradeKind === 'tratado-comercial' ? 'bg-emerald-600 text-white' : 'bg-slate-900 text-slate-300'}`}>Tratado (+35%)</button>
                    <button type="button" onClick={() => onChangeTradeKind('venta-simple')} className={`rounded px-2.5 py-1 font-semibold cursor-pointer ${tradeKind === 'venta-simple' ? 'bg-amber-600 text-white' : 'bg-slate-900 text-slate-300'}`}>Venta Simple (+8%)</button>
                  </div>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                    <select value={effectiveTargetId} onChange={(e) => onChangeTradeTargetKingdomId(e.target.value)} className="rounded-lg border border-slate-700 bg-[#081022] px-2.5 py-1.5 text-slate-100">
                      {externalKingdoms.length === 0 ? <option value="">Sin reinos</option> : externalKingdoms.map((k) => <option key={k.id} value={k.id}>{k.name}</option>)}
                    </select>
                    <select value={tradeResourceKey} onChange={(e) => onChangeTradeResourceKey(e.target.value as ScientificResourceKey)} className="rounded-lg border border-slate-700 bg-[#081022] px-2.5 py-1.5 text-slate-100">
                      {RESOURCE_SPECS.map((sp) => <option key={sp.key} value={sp.key}>{sp.label} ({Math.round(sciResources[sp.key] ?? 0)})</option>)}
                    </select>
                    <select value={tradeAmount} onChange={(e) => onChangeTradeAmount(Number(e.target.value))} className="rounded-lg border border-slate-700 bg-[#081022] px-2.5 py-1.5 font-mono text-slate-100 tabular-nums">
                      {[25, 50, 100, 250, 500, 1000].map((a) => <option key={a} value={a}>{a} u.</option>)}
                    </select>
                    <select value={tollEscortTier} onChange={(e) => onChangeTollEscortTier(e.target.value as 'sin-escolta' | 'guardia-vial' | 'escolta-elite')} className="rounded-lg border border-slate-700 bg-[#081022] px-2.5 py-1.5 text-slate-100">
                      <option value="sin-escolta">Sin Escolta (0)</option>
                      <option value="guardia-vial">Guardia Vial (25 Au-Q)</option>
                      <option value="escolta-elite">Escolta Élite (75 Au-Q)</option>
                    </select>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <span className="font-mono text-emerald-300 tabular-nums">Estimado: +{estimatedAuQ} Au-Q · Stock {stockAvail}</span>
                    <button type="button" disabled={!effectiveTargetId || stockAvail < tradeAmount} onClick={() => props.onDispatchTradeContract(effectiveTargetId)} className="flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-1.5 font-bold text-white hover:bg-emerald-600 disabled:opacity-40 cursor-pointer">
                      <Truck className="h-3.5 w-3.5" /> Despachar Caravana
                    </button>
                  </div>
                </div>

                <div className="sci-scroll max-h-[240px] overflow-y-auto divide-y divide-slate-800/75 rounded-xl border border-slate-800 bg-[#050a14]">
                  {tradeContracts.length === 0 ? (
                    <div className="p-4 text-center text-slate-400">Sin caravanas comerciales despachadas todavía.</div>
                  ) : (
                    tradeContracts.map((tc) => (
                      <div key={tc.id} className="px-3.5 py-2.5">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-slate-100">{tc.kind === 'tratado-comercial' ? 'Tratado' : 'Venta'} → {tc.targetKingdomName}</span>
                          <span className="font-mono text-[10px] font-bold text-cyan-300">{tc.status} ({tc.progressPct}%)</span>
                        </div>
                        <div className="font-mono text-[10px] text-slate-400 tabular-nums">{tc.amount} {tc.resourceKey.toUpperCase()} · +{tc.rewardAuQ} Au-Q · {tc.statusNote}</div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })()}

          {activeCategory.id === 'economia' && activeSubMenuId === 'carreteras' && (
            <div className="space-y-4 text-[11px]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-sm font-bold text-indigo-200">Rutas, Peajes y Carreteras Trazadas</h3>
                <div className="flex gap-1.5">
                  <button type="button" onClick={() => onChangeTradeRouteMode('auto')} className={`rounded px-2.5 py-1 font-semibold cursor-pointer ${tradeRouteMode === 'auto' ? 'bg-cyan-600 text-white' : 'bg-slate-900 text-slate-300'}`}>Ruta Auto</button>
                  <button type="button" onClick={() => onChangeTradeRouteMode('manual')} className={`rounded px-2.5 py-1 font-semibold cursor-pointer ${tradeRouteMode === 'manual' ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-slate-300'}`}>Ruta Manual ({manualWaypointsDraft.length})</button>
                  <button type="button" onClick={() => onSetTouchActionMode('trazar-carretera', true)} className="rounded border border-cyan-400/70 bg-cyan-950/80 px-2.5 py-1 font-semibold text-cyan-100 cursor-pointer">+ Trazar Vía</button>
                </div>
              </div>

              {tradeRouteMode === 'manual' && (
                <div className="aeter-card rounded-xl p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-indigo-200">Puntos Manuales ({manualWaypointsDraft.length}/6)</span>
                    <button
                      type="button"
                      onClick={() => {
                        const spot = props.onGetCameraLookSpot();
                        onChangeManualWaypointsDraft((prev) =>
                          prev.length >= 6 ? prev : [...prev, { id: `wp-${Date.now()}-${prev.length}`, label: `P${prev.length + 1}`, x: spot.x, z: spot.z }]
                        );
                      }}
                      className="rounded border border-cyan-400/70 bg-cyan-950/80 px-2.5 py-1 text-[10px] font-semibold text-cyan-100 cursor-pointer"
                    >
                      + Añadir Punto en Cámara
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {manualWaypointsDraft.map((wp, i) => (
                      <span key={wp.id} className="rounded border border-slate-700 bg-[#050a14] px-2 py-0.5 font-mono text-[10px]">
                        {i + 1}. ({wp.x}, {wp.z}){' '}
                        <button type="button" onClick={() => onChangeManualWaypointsDraft((prev) => prev.filter((p) => p.id !== wp.id))} className="text-rose-400 ml-1 cursor-pointer">×</button>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {(
                  [
                    ['bajo', 'Peaje Bajo (0.7×)'],
                    ['estandar', 'Peaje Estándar (1.0×)'],
                    ['alto', 'Peaje Alto (1.45×)'],
                  ] as const
                ).map(([k, lbl]) => (
                  <button key={k} type="button" onClick={() => onChangeTollFeePolicy(k)} className={`rounded-xl border p-2.5 text-left font-bold cursor-pointer ${tollFeePolicy === k ? 'border-amber-400 bg-amber-950/60 text-white' : 'border-slate-800 bg-[#050a14] text-slate-300'}`}>
                    {lbl}
                  </button>
                ))}
              </div>

              {drawnRoadsUi.filter((r) => r.isBlueprint).length > 0 && (
                <div className="space-y-1.5">
                  <div className="font-semibold text-cyan-200">Planos de Carretera Pendientes</div>
                  {drawnRoadsUi.filter((r) => r.isBlueprint).map((bp) => (
                    <div key={bp.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-[#050a14] px-3 py-2">
                      <span className="font-mono">{bp.lengthMeters} m · {formatResourceCostText(computeDrawnRoadCost(bp.lengthMeters))}</span>
                      <div className="flex gap-1.5">
                        <button type="button" onClick={() => props.onBuildPlannedRoad(bp.id)} className="rounded bg-emerald-700 px-2 py-1 text-[10px] font-bold text-white cursor-pointer">Construir</button>
                        <button type="button" onClick={() => props.onDiscardPlannedRoad(bp.id)} className="rounded bg-rose-900 px-2 py-1 text-[10px] text-rose-200 cursor-pointer">Descartar</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {drawnRoadsUi.filter((r) => !r.isBlueprint).length > 0 && (
                <div className="space-y-1.5">
                  <div className="font-semibold text-amber-300">Carreteras Construidas ({drawnRoadsUi.filter((r) => !r.isBlueprint).length})</div>
                  {drawnRoadsUi.filter((r) => !r.isBlueprint).map((dr) => {
                    const nextTier = dr.fortificationLevel < 5 ? ROAD_FORTIFICATION_TIERS[dr.fortificationLevel + 1] : null;
                    return (
                      <div key={dr.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-[#050a14] px-3 py-2">
                        <span className="font-mono tabular-nums">
                          {dr.lengthMeters} m · {dr.isFunctional ? 'Activa' : 'Sin Mercado'} · Fort Nv.{dr.fortificationLevel}/5 · +{dr.tollsCollected} Au-Q
                        </span>
                        <div className="flex gap-1.5">
                          {nextTier && <button type="button" onClick={() => props.onFortifyRoad(dr.id)} className="rounded bg-amber-900/80 px-2 py-1 text-[10px] font-semibold text-amber-100 cursor-pointer">Fortificar</button>}
                          <button type="button" onClick={() => props.onRepairRoadEdges(dr.id)} className="rounded bg-cyan-950/80 px-2 py-1 text-[10px] font-semibold text-cyan-100 cursor-pointer">Reparar Bordes</button>
                          <button type="button" onClick={() => props.onTeleportTo(dr.startX, dr.startZ + 28, 26)} className="rounded bg-slate-900 px-2 py-1 text-[10px] text-slate-200 cursor-pointer">Centrar</button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <div className="font-semibold text-amber-200">
                    Rutas Directas de Mensajeros ({directRoutesUi.length})
                  </div>
                  <span className="text-[10px] text-slate-400">
                    Invierte para convertirlas en carreteras comerciales
                  </span>
                </div>
                {directRoutesUi.length === 0 ? (
                  <div className="rounded-lg border border-slate-800 bg-[#050a14] px-3 py-2 text-slate-400">
                    Aún no han partido mensajeros diplomáticos. Cuando un reino te envíe un mensaje directo, aparecerá su ruta aquí.
                  </div>
                ) : (
                  directRoutesUi.map((dr) => {
                    const convCost = computeDirectRouteConversionCost(dr.lengthMeters);
                    const isConverted = Boolean(dr.convertedRoadId);
                    return (
                      <div key={dr.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-[#050a14] px-3 py-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5 font-semibold text-white">
                            <span style={{ color: dr.accentCss }}>{dr.kingdomName}</span>
                            <span className="text-slate-500">·</span>
                            <span className="text-slate-300">{dr.rulerName}</span>
                            {dr.activeMessengers > 0 && (
                              <span className="rounded bg-amber-950/90 border border-amber-500/40 px-1.5 py-0.5 text-[10px] text-amber-200">
                                {dr.activeMessengers} mensajero en ruta
                              </span>
                            )}
                          </div>
                          <div className="font-mono text-[10px] text-slate-400 tabular-nums">
                            {dr.lengthMeters} m · {isConverted ? 'Convertida en Carretera Funcional' : `Inversión: ${formatResourceCostText(convCost)}`}
                          </div>
                        </div>
                        <div className="flex gap-1.5">
                          {!isConverted ? (
                            <button
                              type="button"
                              onClick={() => props.onConvertDirectRouteToRoad(dr.id)}
                              className="rounded border border-amber-500/60 bg-amber-900/75 px-2.5 py-1 text-[10px] font-bold text-amber-100 hover:bg-amber-800 cursor-pointer"
                            >
                              Convertir en Carretera
                            </button>
                          ) : (
                            <span className="rounded border border-emerald-500/40 bg-emerald-950/80 px-2 py-1 text-[10px] font-semibold text-emerald-300">
                              Carretera Activa
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              props.onTeleportTo(dr.startX, dr.startZ + 28, 28);
                              onClose();
                            }}
                            className="rounded bg-slate-900 px-2 py-1 text-[10px] text-slate-200 cursor-pointer"
                          >
                            Centrar
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {activeCategory.id === 'economia' && activeSubMenuId === 'bancos' && (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 text-xs">
              {(
                [
                  ['nucleo', `Núcleo (${bonuses.totalUnlockedTech}/100 Techs)`, 'Árbol tecnológico de Dimensión Única', Cpu, 'text-cyan-300'],
                  ['mercado', 'Mercado Dinámico Global', 'Oferta/demanda y comercio con NPCs', Store, 'text-emerald-300'],
                  ['armeria', `Armería y Mejoras (Nv.${bonuses.armorTier})`, 'Forja armaduras y armas científicas', Shield, 'text-rose-300'],
                  ['recoleccion', 'Acopio y Logística', 'Enfoque primario y secundario', Pickaxe, 'text-lime-300'],
                  ['dones', `50 Dones y Habilidades (${collectedDonIds.length}/50)`, 'Habilidades especiales del Vacío', Sparkles, 'text-amber-300'],
                  ['bancos', 'Bancos 3× y Embajadas', 'Munddi, Paz (Diploma) y Fe', Landmark, 'text-violet-300'],
                ] as const
              ).map(([tabId, title, desc, Icon, colorCls]) => (
                <button
                  key={tabId}
                  type="button"
                  onClick={() => props.onOpenStructureHub(tabId)}
                  className="aeter-card flex items-center gap-3 rounded-xl p-3.5 text-left hover:border-amber-400/55 cursor-pointer"
                >
                  <Icon className={`h-5 w-5 shrink-0 ${colorCls}`} />
                  <div>
                    <div className="font-bold text-slate-100">{title}</div>
                    <div className="text-[11px] text-slate-400">{desc}</div>
                  </div>
                </button>
              ))}
              <button
                type="button"
                onClick={() => props.onOpenReincarnationModal('fuentes')}
                className="aeter-card flex items-center gap-3 rounded-xl p-3.5 text-left hover:border-cyan-400/55 sm:col-span-2 cursor-pointer"
              >
                <Droplets className="h-5 w-5 shrink-0 text-cyan-300" />
                <div>
                  <div className="font-bold text-cyan-200">
                    Fuentes de Reencarnación ({fallenNodes.length} caídos) · Consejo de 5 IAs
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Resucita caídos, gestiona venganzas y consulta al Consejo
                  </div>
                </div>
              </button>
            </div>
          )}

          {/* ================= 4. MUNDO ================= */}
          {activeCategory.id === 'mundo' && activeSubMenuId === 'reinos' && (
            <div className="flex flex-col gap-2.5">
              <div className="flex flex-wrap items-center gap-1.5 border-b border-white/10 pb-2">
                <button
                  type="button"
                  onClick={() => setReinosView('emisarios')}
                  className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition ${
                    reinosView === 'emisarios'
                      ? 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/40'
                      : 'bg-white/5 text-stone-300 hover:bg-white/10'
                  }`}
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Emisarios, Tratados e IA</span>
                  {(props.activeEnvoys?.length ?? 0) > 0 && (
                    <span className="rounded bg-amber-400/25 px-1 text-[10px] font-bold text-amber-200 tabular-nums">
                      {props.activeEnvoys?.length}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setReinosView('directorio')}
                  className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition ${
                    reinosView === 'directorio'
                      ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-400/40'
                      : 'bg-white/5 text-stone-300 hover:bg-white/10'
                  }`}
                >
                  <Globe className="h-3.5 w-3.5" />
                  <span>Directorio de Reinos ({externalKingdoms.length})</span>
                </button>
              </div>

              {reinosView === 'emisarios' ? (
                <EnvoyTreatyChamber
                  kingdoms={externalKingdoms.map((k) => ({
                    id: k.id,
                    name: k.name,
                    kingName: k.kingName,
                    playStyle: k.playStyle,
                    accentCss: k.accentCss,
                    diplomacyStatus: kingdomDiplomacy[k.id]?.status ?? 'neutral',
                    members: k.memberIds.length,
                    wallLevel: k.wallFortificationLevel,
                    x: k.centerX,
                    z: k.centerZ,
                  }))}
                  kingdomPreferences={props.kingdomPreferences ?? {}}
                  availableNodes={characters.map((c) => ({
                    id: c.id,
                    name: c.name,
                    cardNumber: c.cardNumber,
                    profession: c.profession,
                    hp: c.hp,
                    maxHp: c.maxHp,
                    isAlive: c.isAlive,
                    isPlayerOwned: c.isPlayerOwned,
                  }))}
                  activeEnvoys={props.activeEnvoys ?? []}
                  treatyTalks={props.treatyTalks ?? []}
                  smartNpcs={props.smartNpcs ?? []}
                  npcLearningBusyId={props.npcLearningBusyId ?? null}
                  autoNpcLearning={props.autoNpcLearning ?? true}
                  envoyError={props.envoyError ?? null}
                  isNegotiating={props.isNegotiatingTreaty ?? false}
                  onDispatchEnvoy={(payload) => props.onDispatchTreatyEnvoy?.(payload)}
                  onFocusEnvoy={(id) => props.onFocusEnvoy?.(id)}
                  onAccelerateEnvoy={(id) => props.onAccelerateEnvoy?.(id)}
                  onPlayTalkAudio={(talk) => props.onPlayTalkAudio?.(talk)}
                  onTriggerNpcLearn={(npcId) => props.onTriggerNpcLearn?.(npcId)}
                  onToggleAutoNpcLearning={() => props.onToggleAutoNpcLearning?.()}
                  onFocusCoords={(x, z) => props.onTeleportTo(x, z + 38, 26)}
                  aiGuideNpc={props.aiGuideNpc}
                  aiAutoPlayEnabled={props.aiAutoPlayEnabled}
                  aiAutoPlayBusy={props.aiAutoPlayBusy}
                  aiAutoPlayLog={props.aiAutoPlayLog}
                  guideRulesContext={props.guideRulesContext}
                  onToggleAiAutoPlay={props.onToggleAiAutoPlay}
                  onTriggerAiAutoPlayNow={props.onTriggerAiAutoPlayNow}
                  onSpeakGuideLine={props.onSpeakGuideLine}
                  onSendGuideChat={props.onSendGuideChat}
                  guideChatBusy={props.guideChatBusy}
                />
              ) : (
                <GlobalUI
                  externalKingdoms={externalKingdoms as unknown as GlobalKingdomEntry[]}
                  playerKingdomScore={playerKingdom?.kingdomScore ?? 0}
                  playerKingdomName={playerKingdom?.name ?? null}
                  diplomacyMap={kingdomDiplomacy}
                  topNodes={[...characters]
                    .sort((a, b) => b.totalScore - a.totalScore)
                    .slice(0, 30)
                    .map((c) => ({
                      id: c.id,
                      name: c.name,
                      cardNumber: c.cardNumber,
                      kingdomName: c.kingdomName,
                      accentCss: c.accentCss,
                      totalScore: c.totalScore,
                      combatWins: c.combatWins,
                      x: c.x,
                      z: c.z,
                    })) satisfies GlobalTopNodeEntry[]}
                  bankStandings={bankStandings}
                  onProposeTreaty={(kingdomId, kind) => {
                    if (kind === 'comercial') {
                      onChangeTradeTargetKingdomId(kingdomId);
                      onChangeTradeKind('tratado-comercial');
                      onSelectMenu('economia', 'mercados', 'Preparado tratado comercial para el reino elegido.');
                    } else {
                      props.onSetDiplomacy(kingdomId, kind);
                    }
                  }}
                  onFocusCoords={(x, z, h) => props.onTeleportTo(x, z + 38, h ?? 26)}
                  onSpawnNpcKingdoms={props.onSpawnNpcKingdoms}
                  onConsolidateKingdom={props.onConsolidateKingdom}
                />
              )}
            </div>
          )}

          {activeCategory.id === 'mundo' && activeSubMenuId === 'atlas' && (
            <div className="space-y-4 text-[11px]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-sm font-bold text-cyan-200">
                    Atlas Cartográfico de {quadAtlas.totalQuads.toLocaleString('es-ES')} Cuadros
                  </h3>
                  <p className="text-slate-400">
                    Cuadros activos: {quadAtlas.activeQuadsCount} · Estadios: {quadAtlas.stadiumTotal} · Dones libres: {quadAtlas.unclaimedDonesCount} · Reliquias: {quadAtlas.unclaimedRelicsCount}
                  </p>
                </div>
              </div>
              <div className="sci-scroll grid max-h-[380px] grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2">
                {quadAtlas.topQuads.map((q) => (
                  <div key={q.quadKey} className="aeter-card flex items-center justify-between gap-2 rounded-xl p-3">
                    <div className="min-w-0">
                      <div className="font-bold text-amber-200">
                        Sector {q.quadKey} · {q.quadrantLabel}
                      </div>
                      <div className="font-mono text-[10px] text-slate-400 tabular-nums">
                        ({q.centerX}, {q.centerZ}) · {Math.round(q.distanceFromCam)} m · Nodos {q.nodeCount} · Obras {q.playerStructureCount}
                      </div>
                      {q.highlights.length > 0 && (
                        <div className="mt-1 truncate text-[10px] text-cyan-300">{q.highlights.join(' · ')}</div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => props.onTeleportTo(q.centerX, q.centerZ + 36, 28)}
                      className="shrink-0 rounded-lg border border-cyan-500/60 bg-cyan-950/75 px-2.5 py-1 font-semibold text-cyan-100 hover:bg-cyan-900 cursor-pointer"
                    >
                      Ir
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeCategory.id === 'mundo' && activeSubMenuId === 'cronicas' && (
            <div className="space-y-4 text-[11px]">
              <div className="aeter-card rounded-xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-sm font-bold text-amber-200">
                      Conquistador del Aéter · Nivel {conquerorLevel}
                    </h3>
                    <div className="font-mono text-[10px] text-slate-400 tabular-nums">
                      EXP {conquerorExp}/{conquerorExpReq} · Sectores: {visitedSectorKeys.length} · Rituales: {ritualsCount} · {unlockedChronicleIds.length}/{AETER_CHRONICLES.length} Crónicas
                    </div>
                  </div>
                  <div className="flex gap-1.5">
                    <button type="button" onClick={props.onSacredRitual} className="flex items-center gap-1 rounded-lg border border-violet-400/70 bg-violet-950/80 px-3 py-1.5 font-semibold text-violet-100 cursor-pointer">
                      <Sparkles className="h-3.5 w-3.5 text-amber-300" /> Ritual Sagrado
                    </button>
                    <button type="button" onClick={props.onTriggerAeterEvent} className="flex items-center gap-1 rounded-lg border border-cyan-400/70 bg-cyan-950/80 px-3 py-1.5 font-semibold text-cyan-100 cursor-pointer">
                      <Zap className="h-3.5 w-3.5" /> Evento Aéter
                    </button>
                  </div>
                </div>
                <div className="divide-y divide-slate-800/75 rounded-lg border border-slate-800 bg-[#050a14]">
                  {AETER_BANKS.map((ab) => {
                    const st = aeterInfluence[ab.key] ?? { value: 0, votes: 0 };
                    return (
                      <div key={ab.key} className="flex items-center justify-between px-3 py-2">
                        <div>
                          <span className="font-semibold" style={{ color: ab.colorCss }}>{ab.fullName}</span>
                          {aeterBonuses.dominantBank === ab.key && <span className="ml-2 text-amber-300 font-bold">[Dominante]</span>}
                          <div className="text-[10px] text-slate-400">{st.value} pts · {ab.bonusLabel}</div>
                        </div>
                        <button type="button" onClick={() => props.onVoteAeterBank(ab.key)} className="rounded border border-cyan-500/50 bg-cyan-950/70 px-2.5 py-1 font-semibold text-cyan-100 cursor-pointer">
                          Votar
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="divide-y divide-slate-800/75 rounded-xl border border-slate-800 bg-[#050a14]">
                {AETER_CHRONICLES.map((ch) => {
                  const unlocked = unlockedChronicleIds.includes(ch.id);
                  return (
                    <div key={ch.id} className={`px-3.5 py-2.5 ${unlocked ? '' : 'opacity-65'}`}>
                      <div className="flex items-center justify-between">
                        <span className={`flex items-center gap-1.5 font-semibold ${unlocked ? 'text-amber-300' : 'text-slate-400'}`}>
                          {unlocked ? <Sparkles className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
                          <span>{unlocked ? ch.name : 'Crónica Sellada'}</span>
                        </span>
                        <span className="font-mono text-[10px] text-emerald-300 tabular-nums">+{ch.reward.exp} XP</span>
                      </div>
                      <p className="mt-0.5 text-slate-300">{ch.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeCategory.id === 'mundo' && activeSubMenuId === 'reencarnacion' && (
            <div className="space-y-4 text-[11px]">
              <div className="aeter-card rounded-xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-sm font-bold text-cyan-200">
                      Fuentes de Reencarnación y Consejo de las 5 IAs
                    </h3>
                    <p className="text-slate-400">
                      Nodos caídos: {fallenNodes.length} · Venganzas activas: {vendettas.length}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => props.onOpenReincarnationModal('fuentes')}
                    className="rounded-lg bg-cyan-600 px-3.5 py-1.5 font-bold text-white hover:bg-cyan-500 cursor-pointer"
                  >
                    Abrir Consejo y Fuentes Completo
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-5 font-mono tabular-nums">
                  {(['munddi', 'paz', 'fe', 'ecos', 'aeter'] as CouncilBankKey[]).map((bk) => (
                    <div key={bk} className="rounded-lg border border-slate-800 bg-[#050a14] p-2.5 text-center">
                      <div className="uppercase text-[10px] text-amber-300">{bk}</div>
                      <div className="mt-1 text-sm font-bold text-white">Rango {councilRanks[bk] ?? 0}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ================= 5. ESTADIOS ================= */}
          {activeCategory.id === 'estadios' && activeSubMenuId === 'arenas' && (
            <div className="space-y-2.5 text-xs">
              <div className="aeter-card rounded-xl p-2.5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-display text-xs sm:text-sm font-bold text-rose-200">
                    Mando, Apuestas y Recompensa de Estadios
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      props.onOpenChallengeModal({
                        stadiumId: selectedStadiumId,
                        challengerId: stadiumChampionId || '',
                        insideStadium: false,
                      })
                    }
                    className="rounded-lg bg-amber-400 px-3 py-1 text-[11px] font-bold text-slate-950 hover:bg-amber-300 cursor-pointer"
                  >
                    Abrir Mando & Apuestas
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3 text-[10.5px]">
                  <div className="rounded-lg border border-slate-800 bg-[#050a14] p-2">
                    <div className="font-semibold text-amber-300">Comandar Gladiadores</div>
                    <p className="mt-0.5 text-slate-300">
                      Dirige a cualquier gladiador (propio o NPC) con órdenes Ofensivas, Guardia o Cuánticas y mazo de cartas.
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-800 bg-[#050a14] p-2">
                    <div className="font-semibold text-cyan-300">Apuestas con Cuotas</div>
                    <p className="mt-0.5 text-slate-300">
                      Apuesta Au-Q o Monedas Paz por cualquier luchador en Combate o desde Gradas Espectador.
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-800 bg-[#050a14] p-2">
                    <div className="font-semibold text-emerald-300">Salida & Nuevo Saldo</div>
                    <p className="mt-0.5 text-slate-300">
                      Al concluir la batalla, el ganador suma sus recompensas a su saldo y reaparece fuera del estadio.
                    </p>
                  </div>
                </div>
              </div>

              <div className="aeter-card rounded-xl p-2.5 space-y-2">
                <div className="grid grid-cols-2 gap-1.5">
                  <button type="button" onClick={() => onChangeChallengeMode('1v1')} className={`rounded-lg border px-2.5 py-1.5 font-semibold cursor-pointer ${challengeMode === '1v1' ? 'border-cyan-400 bg-cyan-950/80 text-cyan-100' : 'border-slate-800 bg-[#050a14] text-slate-400'}`}>Duelo 1v1</button>
                  <button type="button" onClick={() => onChangeChallengeMode('grupo')} className={`rounded-lg border px-2.5 py-1.5 font-semibold cursor-pointer ${challengeMode === 'grupo' ? 'border-amber-400 bg-amber-950/75 text-amber-100' : 'border-slate-800 bg-[#050a14] text-slate-400'}`}>Grupo (×1.25 Botín)</button>
                </div>
                {challengeMode === 'grupo' && (
                  <div className="flex items-center justify-between rounded-lg border border-amber-500/35 bg-[#120d05] px-2.5 py-1.5">
                    <span className="text-amber-200 font-semibold">Escuadra</span>
                    <div className="flex gap-1">
                      {([2, 3, 4] as const).map((sz) => (
                        <button key={sz} type="button" onClick={() => onChangeChallengeSquadSize(sz)} className={`rounded px-2 py-0.5 font-mono font-bold cursor-pointer ${challengeSquadSize === sz ? 'bg-amber-700 text-white' : 'bg-slate-900 text-slate-400'}`}>{sz}v{sz}</button>
                      ))}
                    </div>
                  </div>
                )}
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  <select value={stadiumChampionId} onChange={(e) => onChangeStadiumChampionId(e.target.value)} className="rounded-lg border border-slate-700 bg-[#050a14] px-2.5 py-1.5 text-[11px] text-slate-100">
                    <option value="">Gladiador A Automático</option>
                    {characters.filter((c) => c.isAlive).slice(0, 32).map((c) => <option key={c.id} value={c.id}>{c.isPlayerOwned ? '[Mío] ' : '[NPC] '}{c.name} #{c.cardNumber} · {Math.round(c.auQBalance)} Au-Q ({c.combatWins}V)</option>)}
                  </select>
                  <select value={challengeRivalId} onChange={(e) => onChangeChallengeRivalId(e.target.value)} className="rounded-lg border border-slate-700 bg-[#050a14] px-2.5 py-1.5 text-[11px] text-slate-100">
                    <option value="">{challengeOpponentKind === 'guardian' ? 'Guardián del Estadio' : 'Rival Automático'}</option>
                    {characters.filter((c) => c.isAlive && c.id !== stadiumChampionId).slice(0, 32).map((c) => <option key={c.id} value={c.id}>{c.name} #{c.cardNumber} · {Math.round(c.auQBalance)} Au-Q</option>)}
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-[#050a14] px-2.5 py-1.5">
                <Search className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                <input
                  type="text"
                  value={stadiumSearch}
                  onChange={(e) => onChangeStadiumSearch(e.target.value)}
                  placeholder={`Buscar entre ${stadiumsCatalog.length} estadios...`}
                  className="w-full bg-transparent text-xs text-slate-100 outline-none"
                />
              </div>

              <div className="sci-scroll max-h-[340px] overflow-y-auto divide-y divide-slate-800/80 rounded-xl border border-slate-800 bg-[#050a14]">
                {stadiumsCatalog
                  .filter((st) => {
                    const q = stadiumSearch.trim().toLowerCase();
                    if (!q) return true;
                    return st.name.toLowerCase().includes(q) || st.guardianName.toLowerCase().includes(q) || `nivel ${st.tier}`.includes(q);
                  })
                  .sort((a, b) => Math.hypot(a.x - telemetry.x, a.z - telemetry.z) - Math.hypot(b.x - telemetry.x, b.z - telemetry.z))
                  .map((st) => (
                    <div key={st.id} className="flex flex-wrap items-center justify-between gap-2 p-2.5">
                      <div>
                        <div className="font-bold" style={{ color: st.accentCss }}>{st.name} · Nv.{st.tier} ({stadiumStats[st.id]?.wins ?? 0} vic.)</div>
                        <div className="text-[10.5px] text-slate-400">Guardián {st.guardianName} · +{st.rewards.auQ} Au-Q</div>
                      </div>
                      <div className="flex gap-1.5">
                        <button type="button" onClick={() => props.onOpenChallengeModal({ stadiumId: st.id, challengerId: stadiumChampionId || '', insideStadium: true })} className="rounded-lg bg-rose-800 px-3 py-1 text-[11px] font-semibold text-white hover:bg-rose-700 cursor-pointer">
                          Comandar / Apostar
                        </button>
                        <button type="button" onClick={() => { onChangeSelectedStadiumId(st.id); props.onTeleportTo(st.x, st.z + 44, 24); }} className="rounded-lg border border-cyan-500/50 bg-cyan-950/60 px-2.5 py-1 text-[11px] text-cyan-200 cursor-pointer">
                          Ir
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {activeCategory.id === 'estadios' && activeSubMenuId === 'gladiadores' && (
            <div className="space-y-4 text-[11px]">
              <div className="aeter-card rounded-xl p-4 space-y-3">
                <h3 className="font-display text-sm font-bold text-rose-200">Forjar Gladiador Personalizado</h3>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <input type="text" value={customGladName} maxLength={28} onChange={(e) => onChangeCustomGladName(e.target.value)} placeholder="Nombre (opcional)..." className="rounded-lg border border-slate-700 bg-[#050a14] px-3 py-1.5 text-slate-100" />
                  <select value={customGladProfession} onChange={(e) => onChangeCustomGladProfession(e.target.value as NodeProfessionKey)} className="rounded-lg border border-slate-700 bg-[#050a14] px-3 py-1.5 text-slate-100">
                    {PROFESSION_CATALOG.map((p) => <option key={p.key} value={p.key}>{p.label}</option>)}
                  </select>
                  <div className="grid grid-cols-2 gap-1.5">
                    {([['masculino', 'Gladiador'], ['femenino', 'Gladiadora']] as const).map(([gk, gl]) => (
                      <button key={gk} type="button" onClick={() => onChangeCustomGladGender(gk)} className={`rounded-lg border py-1.5 font-semibold cursor-pointer ${customGladGender === gk ? 'border-rose-400 bg-rose-900/75 text-white' : 'border-slate-700 bg-[#050a14] text-slate-300'}`}>{gl}</button>
                    ))}
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[0, 1, 2, 3].map((t) => (
                      <button key={t} type="button" onClick={() => onChangeCustomGladWeaponTier(t)} className={`rounded-lg border py-1.5 font-mono font-semibold cursor-pointer ${customGladWeaponTier === t ? 'border-amber-400 bg-amber-900/75 text-white' : 'border-slate-700 bg-[#050a14] text-slate-300'}`}>Nv.{t}</button>
                    ))}
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-amber-200">Coste: 25 Alim · {30 + customGladWeaponTier * 25} Au-Q</span>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => props.onOpenStructureHub('armeria')} className="rounded-lg border border-rose-500/50 bg-rose-950/70 px-3 py-1.5 font-semibold text-rose-200 cursor-pointer">Abrir Armería</button>
                    <button type="button" onClick={props.onSpawnCustomGladiator} className="rounded-lg bg-emerald-700 px-3.5 py-1.5 font-bold text-white hover:bg-emerald-600 cursor-pointer">Crear Gladiador</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeCategory.id === 'estadios' && activeSubMenuId === 'escuadra' && (
            <div className="space-y-4 text-[11px]">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-bold text-amber-200">
                  Grupo de Batalla Personal ({personalBattleSquadIds.length}/4)
                </h3>
                <button type="button" disabled={personalBattleSquadIds.length === 0} onClick={props.onStartSquadFight} className="rounded-lg bg-rose-700 px-3.5 py-1.5 font-bold text-white hover:bg-rose-600 disabled:opacity-40 cursor-pointer">
                  Lanzar Combate de Escuadra
                </button>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {alivePlayerNodes.map((n) => {
                  const inSquad = personalBattleSquadIds.includes(n.id);
                  return (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => onToggleSquadMember(n.id)}
                      className={`flex items-center justify-between rounded-xl border px-3 py-2 text-left cursor-pointer ${
                        inSquad ? 'border-emerald-400 bg-emerald-950/55 text-white' : 'border-slate-800 bg-[#050a14] text-slate-300'
                      }`}
                    >
                      <span className="font-semibold" style={{ color: n.accentCss }}>{n.name} #{n.cardNumber}</span>
                      <span className="font-mono text-[10px]">{inSquad ? 'En Grupo' : 'Añadir'}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {activeCategory.id === 'estadios' && activeSubMenuId === 'espectador' && (
            <div className="space-y-4 text-[11px]">
              {lastArenaVictoryBanner && (
                <div className="rounded-xl border border-emerald-500/50 bg-emerald-950/35 p-3.5">
                  <div className="flex items-center justify-between font-bold text-emerald-200">
                    <span>Última Victoria: {lastArenaVictoryBanner.stadiumName}</span>
                    <button type="button" onClick={onDismissLastArenaVictory} className="text-slate-400 hover:text-white cursor-pointer"><X className="h-3.5 w-3.5" /></button>
                  </div>
                  <div className="mt-1 font-mono text-emerald-100">{lastArenaVictoryBanner.rewardsSummary}</div>
                </div>
              )}
              <div className="aeter-card rounded-xl p-4 space-y-2.5">
                <h3 className="font-display text-sm font-bold text-cyan-200">Entrar como Espectador (Gradas Inmunes · 10 Paz)</h3>
                <div className="flex flex-wrap gap-2">
                  <select value={selectedStadiumId} onChange={(e) => onChangeSelectedStadiumId(e.target.value)} className="flex-1 rounded-lg border border-slate-700 bg-[#050a14] px-3 py-1.5 text-slate-100">
                    {stadiumsCatalog.map((st) => <option key={st.id} value={st.id}>{st.name} · {st.guardianName}</option>)}
                  </select>
                  <button type="button" onClick={props.onEnterSpectator} className="rounded-lg bg-cyan-700 px-3.5 py-1.5 font-bold text-white hover:bg-cyan-600 cursor-pointer">
                    Entrar en Gradas
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ================= 6. IA & VOZ ================= */}
          {activeCategory.id === 'ia-voz' && activeSubMenuId === 'guia-live' && (
            <GuiaPersonalPanel
              atlas={quadAtlas}
              notifications={resourceNotifications}
              newsItems={guideNewsItems}
              alliedNodes={playerNodes.map((c) => ({
                id: c.id,
                name: c.name,
                cardNumber: c.cardNumber,
                profession: c.profession,
                kingdomRank: rankLabel(c.kingdomRank),
                x: c.x,
                z: c.z,
                hp: c.hp,
                maxHp: c.maxHp,
                isAlive: c.isAlive,
                action: c.action,
                cargoTotal: c.cargoTotal,
                weaponLevel: c.weaponLevel,
                weaponName: c.battleLoadout.weaponName,
                innerThought: c.innerThought,
                accentCss: c.accentCss,
              }))}
              playerKingdomInfo={
                playerKingdom
                  ? {
                      name: playerKingdom.name,
                      kingName: playerKingdom.kingName,
                      centerX: playerKingdom.centerX,
                      centerZ: playerKingdom.centerZ,
                      hasCapital: playerKingdom.hasCapital,
                      deliveriesCount: capitalStats.deliveriesCount,
                      deliveredTotal: capitalStats.deliveredTotal,
                      lastDeliveredText: capitalStats.lastDeliveredText,
                    }
                  : null
              }
              unreadCount={unreadGuideCount}
              initialSubTab={guideSubTab}
              onMarkNotificationsRead={props.onMarkGuideRead}
              onClearNotifications={props.onClearGuideNotifications}
              onTeleportTo={props.onTeleportTo}
              onFollowNode={props.onFollowNode}
              onOrderGatherToCapital={props.onOrderGather}
              onSpawnPlayerNode={(prof) => props.onSpawnPlayerNode(prof as NodeProfessionKey | undefined)}
              onExecuteDiplomacy={(kid, st) => props.onSetDiplomacy(kid, st)}
              onExecuteOption={props.onExecuteGeminiOption}
              onAutoArrangeKingdom={props.onAutoArrangeKingdom}
              onSwitchCameraTactical={() => onSetCameraStyle('cenital-edicion')}
              onNavigateSubMenu={(menuId, subMenuId, note) =>
                onSelectMenu(menuId as UnifiedMenuCategoryId, subMenuId, note)
              }
              sharedLive={liveSession}
            />
          )}

          {activeCategory.id === 'ia-voz' && activeSubMenuId === 'voz-duelo' && (
            <div className="flex justify-center">
              <GeminiLiveVoiceHub
                live={liveSession}
                panelOpen
                onClosePanel={onClose}
                onOpenPanel={() => onSelectMenu('ia-voz', 'voz-duelo')}
                j1Capital={
                  j1Kingdom
                    ? { x: j1Kingdom.centerX, z: j1Kingdom.centerZ, name: j1Kingdom.name }
                    : null
                }
                j2Capital={
                  j2Kingdom
                    ? { x: j2Kingdom.centerX, z: j2Kingdom.centerZ, name: j2Kingdom.name }
                    : null
                }
                onStartPlacingCapital={(slot) => props.onStartPlacingPlayerKingdom(slot)}
                onAutoLocateCapital={(slot) => props.onAutoLocatePlayerKingdom(slot)}
                onFocusCapital={(slot) => props.onFocusPlayerCapital(slot)}
                onSelectPlayerAndCapital={props.onSelectPlayerAndCapital}
                onTogglePlayerAndCapital={props.onTogglePlayerAndCapital}
              />
            </div>
          )}

          {activeCategory.id === 'ia-voz' && activeSubMenuId === 'director' && (
            <div className="space-y-4 text-[11px]">
              <div className="aeter-card rounded-xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="flex items-center gap-2 font-display text-sm font-bold text-amber-200">
                      <Bot className="h-4 w-4 text-amber-300" />
                      <span>Director Mundial de IA · Clima y Eventos</span>
                    </h3>
                    <div className="mt-0.5 text-slate-400">
                      Estado actual: <strong className="uppercase text-cyan-300">{aiDirectorMood}</strong>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onToggleAiDirectorEnabled}
                    className={`rounded-lg border px-3 py-1 font-semibold cursor-pointer ${
                      aiDirectorEnabled ? 'border-emerald-400/70 bg-emerald-950/75 text-emerald-200' : 'border-slate-700 bg-slate-900 text-slate-400'
                    }`}
                  >
                    {aiDirectorEnabled ? 'Director Activo' : 'Director Pausado'}
                  </button>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    onConsultDirector(aiDirectorCommand);
                  }}
                  className="flex flex-wrap gap-2"
                >
                  <input
                    type="text"
                    value={aiDirectorCommand}
                    onChange={(e) => onChangeAiDirectorCommand(e.target.value)}
                    placeholder="Directiva opcional al Director IA (ej: fortalece murallas, desata tormenta, activa comercio)..."
                    className="min-w-[200px] flex-1 rounded-lg border border-slate-700 bg-[#050a14] px-3 py-1.5 text-slate-100 outline-none focus:border-amber-400"
                  />
                  <button
                    type="submit"
                    disabled={aiDirectorBusy}
                    className="flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-1.5 font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-50 cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>{aiDirectorBusy ? 'Ejecutando...' : 'Consultar Director IA'}</span>
                  </button>
                </form>

                {aiDirectorError && (
                  <div className="rounded-lg border border-rose-500/50 bg-rose-950/50 px-3 py-2 text-rose-200">
                    {aiDirectorError}
                  </div>
                )}
              </div>

              <div className="sci-scroll max-h-[260px] overflow-y-auto divide-y divide-slate-800/80 rounded-xl border border-slate-800 bg-[#050a14]">
                {aiDirectorHistory.length === 0 ? (
                  <div className="p-4 text-center text-slate-400">
                    Aún no hay decisiones del Director IA en esta sesión. Pulsa &ldquo;Consultar Director IA&rdquo; para disparar un ciclo táctico.
                  </div>
                ) : (
                  aiDirectorHistory.map((h) => (
                    <div key={h.id} className="p-3 space-y-1">
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="font-mono uppercase text-amber-300">{h.mood}</span>
                        <span className="font-mono text-slate-500">{h.ts}</span>
                      </div>
                      <p className="text-slate-200">{h.narration}</p>
                      {h.actions.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-1">
                          {h.actions.map((a, idx) => (
                            <span key={idx} className="rounded border border-cyan-500/40 bg-cyan-950/50 px-2 py-0.5 text-[10px] text-cyan-200">
                              {a}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* ================= 7. SISTEMA ================= */}
          {activeCategory.id === 'sistema' && activeSubMenuId === 'codice' && (
            <CodexContentView compact />
          )}

          {activeCategory.id === 'sistema' && activeSubMenuId === 'lore' && (
            <LorePanel compact />
          )}

          {activeCategory.id === 'sistema' && activeSubMenuId === 'partidas' && (
            <div className="space-y-4 text-xs">
              <p className="text-slate-300">
                Guarda tu progreso en 3 ranuras locales o exporta/importa un archivo JSON completo.
              </p>
              <div className="grid grid-cols-1 gap-2.5">
                {[1, 2, 3].map((slot) => {
                  const raw = typeof window !== 'undefined' ? localStorage.getItem(`piara_save_slot_${slot}`) : null;
                  let meta: { timestamp?: string; characters?: unknown[]; nodes?: unknown[] } | null = null;
                  try {
                    if (raw) meta = JSON.parse(raw);
                  } catch {
                    meta = null;
                  }
                  const count = meta?.characters?.length ?? meta?.nodes?.length ?? 0;
                  return (
                    <div key={slot} className="aeter-card flex flex-wrap items-center justify-between gap-2 rounded-xl p-3">
                      <div>
                        <div className="font-bold text-violet-300">Slot de Partida #{slot}</div>
                        <div className="text-[11px] text-slate-400">
                          {meta ? `Guardado: ${new Date(meta.timestamp || Date.now()).toLocaleString()} · ${count} nodos` : 'Vacío'}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => onSaveGame(slot)} className="rounded-lg border border-violet-500/60 bg-violet-950/70 px-3 py-1.5 font-semibold text-violet-200 hover:bg-violet-900 cursor-pointer">
                          Guardar
                        </button>
                        <button type="button" disabled={!meta} onClick={() => onLoadGame(slot)} className="rounded-lg border border-cyan-500/60 bg-cyan-950/70 px-3 py-1.5 font-semibold text-cyan-200 hover:bg-cyan-900 disabled:opacity-40 cursor-pointer">
                          Cargar
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-3">
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={onExportSaveFile} className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-slate-200 hover:border-amber-400 cursor-pointer">
                    Exportar JSON
                  </button>
                  <label className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-slate-200 hover:border-amber-400 cursor-pointer">
                    <span>Importar JSON</span>
                    <input type="file" accept=".json" onChange={onImportSaveFile} className="hidden" />
                  </label>
                </div>

                {!resetConfirmPending ? (
                  <button type="button" onClick={() => onSetResetConfirmPending(true)} className="flex items-center gap-1.5 rounded-lg border border-amber-500/60 bg-amber-950/60 px-3 py-1.5 font-semibold text-amber-200 hover:bg-amber-900 cursor-pointer">
                    <RotateCcw className="h-3.5 w-3.5" /> Reiniciar Partida ({initialNodeCount} nodos)
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-semibold text-rose-300">¿Confirmar reinicio total?</span>
                    <button type="button" onClick={onConfirmResetGame} className="rounded-lg bg-rose-600 px-3 py-1.5 font-bold text-white hover:bg-rose-500 cursor-pointer">Sí, Reiniciar</button>
                    <button type="button" onClick={() => onSetResetConfirmPending(false)} className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-slate-200 cursor-pointer">Cancelar</button>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeCategory.id === 'sistema' && activeSubMenuId === 'mapa-vista' && (
            <div className="space-y-5 text-[11px]">
              {/* Map Size */}
              <div className="aeter-card rounded-xl p-4 space-y-3">
                <div className="flex items-center gap-2 font-display text-xs font-bold text-blue-300">
                  <Globe2 className="h-4 w-4" />
                  <span>Dimensiones del Mundo 3D (Regenera el mapa al aplicar)</span>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {[
                    { id: 'pequeno', title: 'Pequeño (30,000 m)', desc: 'Partidas rápidas' },
                    { id: 'estandar', title: 'Estándar (100,000 m)', desc: '40,000 cuadros y 40 estadios' },
                    { id: 'personalizado', title: 'Personalizado', desc: '10,000 – 300,000 m' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        if (opt.id !== 'personalizado') {
                          onApplyMapSize(opt.id as 'pequeno' | 'estandar');
                        } else {
                          onChangeMapSizeOption('personalizado');
                        }
                      }}
                      className={`rounded-xl border p-2.5 text-left cursor-pointer ${
                        mapSizeOption === opt.id ? 'border-blue-400 bg-blue-950/70 text-white' : 'border-slate-800 bg-[#050a14] text-slate-300'
                      }`}
                    >
                      <div className="font-bold">{opt.title}</div>
                      <div className="text-[10px] text-slate-400">{opt.desc}</div>
                    </button>
                  ))}
                </div>
                {mapSizeOption === 'personalizado' && (
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <input
                      type="range"
                      min={10000}
                      max={300000}
                      step={10000}
                      value={customMapSizeInput}
                      onChange={(e) => onChangeCustomMapSizeInput(Number(e.target.value))}
                      className="flex-1 accent-blue-500"
                    />
                    <span className="font-mono text-blue-300">{customMapSizeInput.toLocaleString('es-ES')} m</span>
                    <button type="button" onClick={() => onApplyMapSize('personalizado', customMapSizeInput)} className="rounded-lg bg-blue-600 px-3 py-1 font-bold text-white cursor-pointer">
                      Aplicar
                    </button>
                  </div>
                )}
              </div>

              {/* Camera, Speed, Zoom, Touch Modes */}
              <div className="aeter-card rounded-xl p-4 space-y-3">
                <div className="font-display text-xs font-bold text-cyan-200">
                  Cámara, Modos Táctiles y Simulación
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <div className="mb-1 text-slate-400">Perspectiva</div>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(
                        [
                          ['primera-persona', '1ª Pers'],
                          ['tactica-orbital', 'Órbita'],
                          ['cenital-edicion', 'Cenital'],
                        ] as const
                      ).map(([sid, slbl]) => (
                        <button key={sid} type="button" onClick={() => onSetCameraStyle(sid)} className={`rounded border py-1.5 font-semibold cursor-pointer ${cameraStyle === sid ? 'border-cyan-400 bg-cyan-700 text-white' : 'border-slate-700 bg-slate-900 text-slate-300'}`}>{slbl}</button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="mb-1 text-slate-400">Velocidad de Vuelo & Zoom</div>
                    <div className="flex items-center gap-1.5">
                      <div className="grid flex-1 grid-cols-4 gap-1">
                        {speedPresets.map((sp, idx) => (
                          <button key={sp.label} type="button" onClick={() => onChangeSpeedPresetIdx(idx)} className={`rounded border py-1.5 font-semibold cursor-pointer ${speedPresetIdx === idx ? 'border-cyan-400 bg-cyan-700 text-white' : 'border-slate-700 bg-slate-900 text-slate-300'}`}>{sp.label}</button>
                        ))}
                      </div>
                      <button type="button" onClick={() => props.onAdjustZoom(0.72)} className="rounded border border-slate-700 bg-slate-900 p-1.5 cursor-pointer" title="Acercar"><ZoomIn className="h-3.5 w-3.5" /></button>
                      <button type="button" onClick={() => props.onAdjustZoom(1.38)} className="rounded border border-slate-700 bg-slate-900 p-1.5 cursor-pointer" title="Alejar"><ZoomOut className="h-3.5 w-3.5" /></button>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="mb-1 text-slate-400">Modo de Interacción / Trazo en Terreno</div>
                  <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-6">
                    {(
                      [
                        ['rts', 'RTS', Crosshair],
                        ['caja-rts', 'Caja RTS', BoxSelect],
                        ['agarrar-obra', 'Agarrar', Hand],
                        ['trazar-carretera', 'Vía 1 Dedo', Pencil],
                        ['trazar-muro', 'Muro 1 Dedo', Shield],
                        ['rotar', 'Rotar', SlidersHorizontal],
                      ] as const
                    ).map(([mk, mlbl, MIcon]) => (
                      <button
                        key={mk}
                        type="button"
                        onClick={() => onSetTouchActionMode(mk, mk === 'trazar-carretera' || mk === 'trazar-muro')}
                        className={`flex items-center justify-center gap-1 rounded border py-1.5 font-semibold cursor-pointer ${
                          touchActionMode === mk ? 'border-amber-400 bg-amber-600 text-slate-950' : 'border-slate-700 bg-slate-900 text-slate-300'
                        }`}
                      >
                        <MIcon className="h-3 w-3" /> {mlbl}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-1 block text-slate-400">Atmósfera y Cielo 3D</span>
                    <select value={skyPreset} onChange={(e) => onChangeSkyPreset(e.target.value as SkyPresetId)} className="w-full rounded-lg border border-slate-700 bg-[#050a14] px-3 py-1.5 text-slate-100">
                      {SKY_PRESETS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                    </select>
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-slate-400">Procesador Cuántico ({telemetry.fps} FPS)</span>
                    <select value={quantumMode} onChange={(e) => onChangeQuantumMode(e.target.value as QuantumQualityMode)} className="w-full rounded-lg border border-slate-700 bg-[#050a14] px-3 py-1.5 text-cyan-100">
                      {QUANTUM_QUALITY_MODES.map((qm) => <option key={qm.id} value={qm.id}>{qm.shortLabel}</option>)}
                    </select>
                  </label>
                </div>

                <div className="flex flex-wrap gap-2 border-t border-slate-800 pt-3">
                  <button type="button" onClick={onToggleSimPaused} className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-semibold cursor-pointer">
                    {simPaused ? <Play className="h-3.5 w-3.5 text-emerald-400" /> : <Pause className="h-3.5 w-3.5 text-amber-400" />}
                    <span>{simPaused ? 'Reanudar Sim' : 'Pausar Sim'}</span>
                  </button>
                  <button type="button" onClick={onCycleSimSpeed} className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-mono font-semibold text-cyan-300 cursor-pointer">
                    <FastForward className="h-3.5 w-3.5" /> Velocidad {simSpeed}×
                  </button>
                  <button type="button" onClick={onToggleCornerMinimap} className={`flex items-center gap-1 rounded-lg border px-3 py-1.5 font-semibold cursor-pointer ${showCornerMinimap ? 'border-cyan-400 bg-cyan-950/70 text-cyan-100' : 'border-slate-700 bg-slate-900 text-slate-300'}`}>
                    <MapIcon className="h-3.5 w-3.5" /> Minimapa Esquina: {showCornerMinimap ? 'Visible' : 'Oculto'}
                  </button>
                  <button type="button" onClick={onToggleMusicPlayer} className={`flex items-center gap-1 rounded-lg border px-3 py-1.5 font-semibold cursor-pointer ${musicPlayerVisible ? 'border-amber-400 bg-amber-950/70 text-amber-100' : 'border-slate-700 bg-slate-900 text-slate-300'}`}>
                    <Music className="h-3.5 w-3.5" /> Música OST: {musicPlayerVisible ? 'Encendida' : 'Apagada'}
                  </button>
                  <button type="button" onClick={onToggleShowHud} className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-semibold cursor-pointer">
                    <Eye className="h-3.5 w-3.5 text-cyan-400" /> {showHud ? 'Activar Vista Zen' : 'Mostrar HUD'}
                  </button>
                  <button type="button" onClick={onToggleFullscreen} className="flex items-center gap-1 rounded-lg border border-cyan-500/60 bg-cyan-950/80 px-3 py-1.5 font-semibold text-cyan-100 cursor-pointer">
                    {isFullscreen ? <Minimize className="h-3.5 w-3.5" /> : <Maximize className="h-3.5 w-3.5" />}
                    <span>{isFullscreen ? 'Salir Pantalla Completa' : 'Pantalla Completa'}</span>
                  </button>
                  <button type="button" onClick={() => props.onTeleportTo(24, -14, 18)} className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-semibold text-cyan-200 cursor-pointer">
                    <Activity className="h-3.5 w-3.5" /> Ver Q-CORE 3D
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeCategory.id === 'sistema' && activeSubMenuId === 'bitacora' && (
            <PhysicsLogPanel logs={logs} />
          )}
            </div>
          </div>
        </div>

        {/* Barra de Navegación Inferior Nativa dentro de la Hoja Móvil (< lg) */}
        <nav
          aria-label="Categorías del Centro de Mando"
          className="mobile-dock-bar lg:hidden grid shrink-0 grid-cols-7 items-center gap-0.5 border-t border-slate-800/90 px-1 pt-0.5 pb-[max(0.3rem,env(safe-area-inset-bottom))]"
        >
          {UNIFIED_MENU_CATEGORIES.map((cat) => {
            const active = cat.id === activeCategory.id;
            const shortNames: Record<UnifiedMenuCategoryId, string> = {
              inicio: 'Inicio',
              reino: 'Reino',
              economia: 'Econ.',
              mundo: 'Mundo',
              estadios: 'Estadios',
              'ia-voz': 'Voz IA',
              sistema: 'Sistema',
            };
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectMenu(cat.id, cat.subs[0].id)}
                className={`relative flex min-h-[38px] flex-col items-center justify-center gap-0.5 rounded-lg px-0.5 py-0.5 text-[9px] font-semibold leading-none transition-colors active:scale-95 cursor-pointer ${
                  active
                    ? 'border border-amber-400/50 bg-amber-400/18 text-amber-100'
                    : 'border border-transparent text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                }`}
              >
                <span className={active ? 'text-amber-300' : 'text-slate-400'}>
                  {categoryIcon(cat.id)}
                </span>
                <span className="truncate max-w-full">{shortNames[cat.id]}</span>
                {cat.id === 'ia-voz' && unreadGuideCount > 0 && (
                  <span className="absolute top-0.5 right-1 flex h-3 min-w-3 items-center justify-center rounded-full bg-rose-500 px-0.5 font-mono text-[8px] font-bold text-white tabular-nums">
                    {unreadGuideCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {grimoirePreviewCardNum !== null && (
        <ArcanoGrimoireModal
          isOpen={true}
          initialCardNumber={grimoirePreviewCardNum}
          onClose={() => setGrimoirePreviewCardNum(null)}
        />
      )}
    </div>
  );
}

export type WalletDestinationPurpose =
  | 'carreteras-peajes'
  | 'defensa-murallas'
  | 'armas-gladiadores'
  | 'reclutar-nodos'
  | 'comercio-bancos'
  | 'diplomacia-pactos'
  | 'ciencia-tecnologia'
  | 'rescate-fuentes';

export interface WalletPurposeSpec {
  id: WalletDestinationPurpose;
  label: string;
  actionLabel: string;
  costAuQ: number;
  effectDesc: string;
}

export const WALLET_PURPOSE_OPTIONS: WalletPurposeSpec[] = [
  {
    id: 'carreteras-peajes',
    label: 'Carreteras y Peajes',
    actionLabel: 'Trazar Tramo Vial (-80 Au-Q)',
    costAuQ: 80,
    effectDesc: 'Despliega una carretera con peaje enlazada automáticamente (+5 Vel).',
  },
  {
    id: 'defensa-murallas',
    label: 'Murallas y Acopio',
    actionLabel: 'Reforzar Acopio (-90 Au-Q)',
    costAuQ: 90,
    effectDesc: 'Aporta +45 Madera y +35 Minerales para fortificar Mi Reino.',
  },
  {
    id: 'armas-gladiadores',
    label: 'Armamento de Gladiadores',
    actionLabel: 'Equipar Escuadra (-100 Au-Q)',
    costAuQ: 100,
    effectDesc: 'Potencia el ataque y blindaje de tus combatientes (+1 Tier / +15 HP).',
  },
  {
    id: 'reclutar-nodos',
    label: 'Reclutamiento de Nodos',
    actionLabel: 'Alistar Nodo (-120 Au-Q)',
    costAuQ: 120,
    effectDesc: 'Incorpora un nuevo ciudadano autónomo directamente a Mi Reino.',
  },
  {
    id: 'comercio-bancos',
    label: 'Comercio y Embajadas',
    actionLabel: 'Impulso Mercantil (-75 Au-Q)',
    costAuQ: 75,
    effectDesc: 'Avanza el ciclo del mercado global y rinde +25 Cristal y +30 Fama.',
  },
  {
    id: 'diplomacia-pactos',
    label: 'Tratados Diplomáticos',
    actionLabel: 'Fondo de Paz (-85 Au-Q)',
    costAuQ: 85,
    effectDesc: 'Eleva tu prestigio (+45 Fama y +18 XP de Conquistador) ante otros reinos.',
  },
  {
    id: 'ciencia-tecnologia',
    label: 'Investigación y Tecnología',
    actionLabel: 'Beca Cuántica (-95 Au-Q)',
    costAuQ: 95,
    effectDesc: 'Genera +90 Conocimiento y +25 Diamante de Datos para el Núcleo.',
  },
  {
    id: 'rescate-fuentes',
    label: 'Fuentes y Sanación',
    actionLabel: 'Curar Aliados (-70 Au-Q)',
    costAuQ: 70,
    effectDesc: 'Repara estructuras y restaura vitalidad de tus nodos activos en el mapa.',
  },
];

export function getWalletPurposeSpec(
  id: WalletDestinationPurpose
): WalletPurposeSpec {
  return (
    WALLET_PURPOSE_OPTIONS.find((p) => p.id === id) ?? WALLET_PURPOSE_OPTIONS[0]
  );
}

export type WalletPocketId =
  | 'infraestructura'
  | 'ejercito'
  | 'comercio'
  | 'personalizado';

export interface WalletPocket {
  id: WalletPocketId;
  label: string;
  isCustomLabel?: boolean;
  purpose: WalletDestinationPurpose;
  balanceAuQ: number;
  splitPct: number;
  investedAuQ: number;
  accentCss: string;
}

export const INITIAL_WALLET_POCKETS: WalletPocket[] = [
  {
    id: 'infraestructura',
    label: 'Infraestructura Vial',
    purpose: 'carreteras-peajes',
    balanceAuQ: 150,
    splitPct: 30,
    investedAuQ: 0,
    accentCss: '#fbbf24',
  },
  {
    id: 'ejercito',
    label: 'Defensa y Estadios',
    purpose: 'armas-gladiadores',
    balanceAuQ: 125,
    splitPct: 25,
    investedAuQ: 0,
    accentCss: '#fb7185',
  },
  {
    id: 'comercio',
    label: 'Red Bancaria y Comercio',
    purpose: 'comercio-bancos',
    balanceAuQ: 125,
    splitPct: 25,
    investedAuQ: 0,
    accentCss: '#22d3ee',
  },
  {
    id: 'personalizado',
    label: 'Fondo Personalizado',
    isCustomLabel: true,
    purpose: 'ciencia-tecnologia',
    balanceAuQ: 100,
    splitPct: 20,
    investedAuQ: 0,
    accentCss: '#34d399',
  },
];

export type KingdomAchievementIconKey =
  | 'route'
  | 'landmark'
  | 'coins'
  | 'crown'
  | 'wallet'
  | 'handshake';

export interface KingdomAchievementInput {
  roadLengthMeters: number;
  visitedEmbassiesCount: number;
  tollGoldEarned: number;
  playerNodesCount: number;
  playerStructuresCount: number;
  walletTotalManagedAuQ: number;
  walletExecutionsCount: number;
  diplomaticPeaceCount: number;
  unlockedChroniclesCount: number;
}

export interface KingdomAchievementSpec {
  id: string;
  title: string;
  description: string;
  iconKey: KingdomAchievementIconKey;
  accentCss: string;
  rewardAuQ: number;
  rewardConoc: number;
  progressText: (s: KingdomAchievementInput) => string;
  progressPct: (s: KingdomAchievementInput) => number;
  check: (s: KingdomAchievementInput) => boolean;
}

export const KINGDOM_ACHIEVEMENTS: KingdomAchievementSpec[] = [
  {
    id: 'constructor-carreteras',
    title: 'Constructor de Carreteras',
    description: 'Alcanza 250 m de longitud total en tu red de carreteras con peaje.',
    iconKey: 'route',
    accentCss: '#fbbf24',
    rewardAuQ: 80,
    rewardConoc: 50,
    progressText: (s) => `${Math.min(250, Math.round(s.roadLengthMeters))} / 250 m`,
    progressPct: (s) => Math.min(100, Math.round((s.roadLengthMeters / 250) * 100)),
    check: (s) => s.roadLengthMeters >= 250,
  },
  {
    id: 'magnate-bancario',
    title: 'Magnate Bancario',
    description: 'Interactúa con las 3 Embajadas (Munddi, Paz y Fe) en el mapa o concilio.',
    iconKey: 'landmark',
    accentCss: '#22d3ee',
    rewardAuQ: 120,
    rewardConoc: 75,
    progressText: (s) => `${Math.min(3, s.visitedEmbassiesCount)} / 3 Embajadas`,
    progressPct: (s) =>
      Math.min(100, Math.round((s.visitedEmbassiesCount / 3) * 100)),
    check: (s) => s.visitedEmbassiesCount >= 3,
  },
  {
    id: 'senor-peajes',
    title: 'Señor de los Peajes',
    description: 'Recauda al menos 25 Au-Q por tránsito de viajeros en tus vías.',
    iconKey: 'coins',
    accentCss: '#f59e0b',
    rewardAuQ: 60,
    rewardConoc: 40,
    progressText: (s) => `${Math.min(25, Math.round(s.tollGoldEarned))} / 25 Au-Q`,
    progressPct: (s) => Math.min(100, Math.round((s.tollGoldEarned / 25) * 100)),
    check: (s) => s.tollGoldEarned >= 25,
  },
  {
    id: 'fundador-soberano',
    title: 'Fundador Soberano',
    description: 'Reúne 3 nodos propios y 3 estructuras construidas en Mi Reino.',
    iconKey: 'crown',
    accentCss: '#34d399',
    rewardAuQ: 100,
    rewardConoc: 65,
    progressText: (s) =>
      `${Math.min(3, s.playerNodesCount)}/3 nodos · ${Math.min(3, s.playerStructuresCount)}/3 obras`,
    progressPct: (s) =>
      Math.min(
        100,
        Math.round(
          ((Math.min(3, s.playerNodesCount) +
            Math.min(3, s.playerStructuresCount)) /
            6) *
            100
        )
      ),
    check: (s) => s.playerNodesCount >= 3 && s.playerStructuresCount >= 3,
  },
  {
    id: 'tesorero-estrategico',
    title: 'Tesorero Estratégico',
    description: 'Asigna y ejecuta al menos 1 inversión desde tu Cartera Personalizada.',
    iconKey: 'wallet',
    accentCss: '#a78bfa',
    rewardAuQ: 75,
    rewardConoc: 45,
    progressText: (s) =>
      `${Math.min(1, s.walletExecutionsCount)} / 1 inversión`,
    progressPct: (s) => (s.walletExecutionsCount >= 1 ? 100 : 0),
    check: (s) => s.walletExecutionsCount >= 1,
  },
  {
    id: 'diplomatico-pacto',
    title: 'Diplomático del Pacto',
    description: 'Firma 1 Tratado de Paz con otro Reino o desbloquea 5 Crónicas.',
    iconKey: 'handshake',
    accentCss: '#2dd4bf',
    rewardAuQ: 90,
    rewardConoc: 80,
    progressText: (s) =>
      s.diplomaticPeaceCount >= 1
        ? '1 / 1 Tratado'
        : `${Math.min(5, s.unlockedChroniclesCount)} / 5 Crónicas`,
    progressPct: (s) =>
      s.diplomaticPeaceCount >= 1
        ? 100
        : Math.min(100, Math.round((s.unlockedChroniclesCount / 5) * 100)),
    check: (s) => s.diplomaticPeaceCount >= 1 || s.unlockedChroniclesCount >= 5,
  },
];

export interface ResourceDeltaNotification {
  id: string;
  kind: 'positivo' | 'negativo' | 'mixto';
  title: string;
  deltaText: string;
  detail?: string;
  createdAt: number;
}

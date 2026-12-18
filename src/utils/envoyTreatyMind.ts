import { DiplomaticProposalType } from './diplomacySimulator';
import { ScientificResourceKey } from './quantumTech100';
import { NodeProfessionKey } from './techTree';

export type KingdomTemperament =
  | 'diplomatico'
  | 'expansivo'
  | 'mercantil'
  | 'militar'
  | 'mistico'
  | 'protector';

export interface KingdomPersonalPreference {
  kingdomId: string;
  kingdomName: string;
  temperament: KingdomTemperament;
  preferredResources: ScientificResourceKey[];
  favoriteTreaty: DiplomaticProposalType;
  dislikes: string;
  trustScore: number; // 0..100
  autonomousGoal: string;
  treatiesSigned: number;
  treatiesRejected: number;
  learnedLessons: string[];
  lastDialogueAt: string | null;
}

export interface TreatyDialogueTurn {
  speakerRole: 'emisario' | 'reino' | 'guia';
  speakerName: string;
  text: string;
}

export interface TreatyConversationRecord {
  id: string;
  ts: string;
  direction: 'player-to-npc' | 'npc-to-player';
  kingdomId: string;
  kingdomName: string;
  rulerName: string;
  accentCss: string;
  personality: 'Militarista' | 'Mercantil' | 'Místico' | 'Honorable';
  envoyNodeId: string;
  envoyName: string;
  envoyProfession: NodeProfessionKey;
  proposalType: DiplomaticProposalType;
  outcome: 'aceptado' | 'contrapropuesta' | 'rechazado';
  newDiplomacyStatus: 'paz' | 'neutral' | 'guerra';
  trustDelta: number;
  guideSummary: string;
  counterOfferNote?: string;
  learnedLesson: string;
  turns: TreatyDialogueTurn[];
  distanceMeters: number;
}

export interface ActiveEnvoyMissionUi {
  id: string;
  direction: 'player-to-npc' | 'npc-to-player';
  envoyName: string;
  envoyProfession: NodeProfessionKey;
  targetKingdomName: string;
  proposalType: DiplomaticProposalType;
  accentCss: string;
  progressPct: number;
  remainingMeters: number;
  x: number;
  z: number;
}

export type SmartNpcHabit =
  | 'comerciar'
  | 'construir'
  | 'vigilar'
  | 'negociar'
  | 'entrenar'
  | 'explorar';

export interface SmartNpcMind {
  id: string;
  name: string;
  profession: NodeProfessionKey;
  personality: string;
  homeKingdomName: string;
  accentCss: string;
  knowledgeLevel: number; // 1..99
  experiencePoints: number;
  currentHabit: SmartNpcHabit;
  autonomousGoal: string;
  playerOpinion: number; // -100..100
  lastThought: string;
  learnedSkills: string[];
  memoryLog: { ts: string; lesson: string }[];
  preferredResource: ScientificResourceKey;
  lastLearnedAt: string | null;
}

const STORAGE_PREFS_KEY = 'piara-kingdom-preferences-v1';
const STORAGE_TALKS_KEY = 'piara-treaty-talks-v1';
const STORAGE_SMART_NPCS_KEY = 'piara-smart-npcs-v1';

export function getEnvoyProfessionBonus(profession: NodeProfessionKey): {
  label: string;
  bonusPct: number;
  bestFor: DiplomaticProposalType;
} {
  switch (profession) {
    case 'comerciante':
      return { label: 'Maestro Mercantil', bonusPct: 16, bestFor: 'tratado-comercial' };
    case 'erudito':
      return { label: 'Orador Erudito', bonusPct: 18, bestFor: 'alianza-defensiva' };
    case 'guerrero':
      return { label: 'Escolta Disuasorio', bonusPct: 14, bestFor: 'alto-el-fuego' };
    case 'constructor':
      return { label: 'Ingeniero de Rutas', bonusPct: 15, bestFor: 'corredor-libre' };
    case 'herrero':
      return { label: 'Artesano de Pactos', bonusPct: 12, bestFor: 'alianza-defensiva' };
    case 'recolector-dones':
      return { label: 'Portador de Dones', bonusPct: 17, bestFor: 'tributo-paz' };
    case 'minero':
      return { label: 'Tasador Mineral', bonusPct: 11, bestFor: 'tratado-comercial' };
    case 'lenador':
    default:
      return { label: 'Explorador Fronterizo', bonusPct: 10, bestFor: 'corredor-libre' };
  }
}

export function buildDefaultKingdomPreference(input: {
  id: string;
  name: string;
  playStyle: string;
  diplomacyStatus: 'neutral' | 'paz' | 'guerra';
}): KingdomPersonalPreference {
  const ps = input.playStyle.toLowerCase();
  let temperament: KingdomTemperament = 'diplomatico';
  let preferredResources: ScientificResourceKey[] = ['auQ', 'ori'];
  let favoriteTreaty: DiplomaticProposalType = 'tratado-comercial';
  let dislikes = 'Incumplimientos en frontera';
  let autonomousGoal = 'Evaluar alianzas de beneficio mutuo';

  if (ps.includes('militar')) {
    temperament = 'militar';
    preferredResources = ['ori', 'dia'];
    favoriteTreaty = 'alianza-defensiva';
    dislikes = 'Debilidad en las murallas o falta de escolta';
    autonomousGoal = 'Asegurar flancos armados y exigir respeto estratégico';
  } else if (ps.includes('mercantil')) {
    temperament = 'mercantil';
    preferredResources = ['auQ', 'madera'];
    favoriteTreaty = 'corredor-libre';
    dislikes = 'Peajes abusivos o rutas bloqueadas';
    autonomousGoal = 'Abrir corredores libres para caravanas rentables';
  } else if (ps.includes('místic') || ps.includes('mistic')) {
    temperament = 'mistico';
    preferredResources = ['cry', 'eo'];
    favoriteTreaty = 'tributo-paz';
    dislikes = 'Agresiones sin diálogo ni respeto a los Dones';
    autonomousGoal = 'Preservar el equilibrio del Aéter y los pactos serenos';
  } else if (ps.includes('fortificador')) {
    temperament = 'protector';
    preferredResources = ['minerales', 'madera'];
    favoriteTreaty = 'alianza-defensiva';
    dislikes = 'Incursiones cerca de sus murallas';
    autonomousGoal = 'Fortificar fronteras y buscar socios leales';
  } else if (ps.includes('expans')) {
    temperament = 'expansivo';
    preferredResources = ['alimento', 'auQ'];
    favoriteTreaty = 'tratado-comercial';
    dislikes = 'Estancamiento económico en los sectores cercanos';
    autonomousGoal = 'Expandir influencia con pactos y comercio rápido';
  }

  return {
    kingdomId: input.id,
    kingdomName: input.name,
    temperament,
    preferredResources,
    favoriteTreaty,
    dislikes,
    trustScore:
      input.diplomacyStatus === 'paz'
        ? 72
        : input.diplomacyStatus === 'guerra'
          ? 24
          : 50,
    autonomousGoal,
    treatiesSigned: 0,
    treatiesRejected: 0,
    learnedLessons: [
      `Prefiere tratados de tipo ${favoriteTreaty.replace('-', ' ')}.`,
      `Valora reservas de ${preferredResources.join(' y ').toUpperCase()}.`,
    ],
    lastDialogueAt: null,
  };
}

export function createInitialSmartNpcs(): SmartNpcMind[] {
  return [
    {
      id: 'smart-npc-eco',
      name: 'Eco (Cronista Libre)',
      profession: 'erudito',
      personality: 'Analítica, curiosa y mediadora',
      homeKingdomName: 'Los Ecos Libres',
      accentCss: '#2dd4bf',
      knowledgeLevel: 12,
      experiencePoints: 40,
      currentHabit: 'negociar',
      autonomousGoal: 'Observar qué reinos cumplen sus tratados para aconsejar acuerdos seguros.',
      playerOpinion: 28,
      lastThought: 'Las rutas que unen mercados y bancos resisten mejor las crisis.',
      learnedSkills: ['Lectura de tratados', 'Mediación bancaria'],
      memoryLog: [
        {
          ts: 'Inicio',
          lesson: 'Los emisarios con oficios afines logran mayor confianza al negociar.',
        },
      ],
      preferredResource: 'ori',
      lastLearnedAt: null,
    },
    {
      id: 'smart-npc-kieran',
      name: 'Kieran (Estratega Vial)',
      profession: 'comerciante',
      personality: 'Pragmático, observador y ambicioso',
      homeKingdomName: 'Red Munddi',
      accentCss: '#fbbf24',
      knowledgeLevel: 10,
      experiencePoints: 25,
      currentHabit: 'comerciar',
      autonomousGoal: 'Detectar escasez de recursos en el mapa y proponer caravanas oportunas.',
      playerOpinion: 18,
      lastThought: 'Quien domina la carretera fortificada fija el ritmo de la economía.',
      learnedSkills: ['Evaluación de peajes', 'Detección de oportunidades'],
      memoryLog: [
        {
          ts: 'Inicio',
          lesson: 'Un corredor libre duplica el flujo seguro entre capitales vecinas.',
        },
      ],
      preferredResource: 'auQ',
      lastLearnedAt: null,
    },
    {
      id: 'smart-npc-valerius',
      name: 'Vaelor (Centinela Autónomo)',
      profession: 'guerrero',
      personality: 'Disciplinado, atento y protector',
      homeKingdomName: 'Guardia de la Dimensión',
      accentCss: '#fb7185',
      knowledgeLevel: 11,
      experiencePoints: 30,
      currentHabit: 'vigilar',
      autonomousGoal: 'Aprender de los combates de los estadios y reforzar los frentes débiles.',
      playerOpinion: 12,
      lastThought: 'Las murallas bajas invitan a los reinos agresivos a romper treguas.',
      learnedSkills: ['Lectura de fronteras', 'Disuasión táctica'],
      memoryLog: [
        {
          ts: 'Inicio',
          lesson: 'Una guardia equilibrada sostiene tanto las caravanas como la paz.',
        },
      ],
      preferredResource: 'dia',
      lastLearnedAt: null,
    },
    {
      id: 'smart-npc-lyra',
      name: 'Lyra (Arquitecta del Aéter)',
      profession: 'constructor',
      personality: 'Creativa, paciente y visionaria',
      homeKingdomName: 'Orden del Aéter',
      accentCss: '#a78bfa',
      knowledgeLevel: 9,
      experiencePoints: 20,
      currentHabit: 'construir',
      autonomousGoal: 'Estudiar la expansión de las capitales para recomendar mejoras clave.',
      playerOpinion: 24,
      lastThought: 'El equilibrio entre madera, minerales y Cry decide la solidez del reino.',
      learnedSkills: ['Optimización de ciudadela', 'Sinergia estructural'],
      memoryLog: [
        {
          ts: 'Inicio',
          lesson: 'Las estructuras ordenadas alrededor de la capital aceleran la logística.',
        },
      ],
      preferredResource: 'cry',
      lastLearnedAt: null,
    },
  ];
}

export function loadKingdomPreferences(): Record<string, KingdomPersonalPreference> {
  try {
    const raw = localStorage.getItem(STORAGE_PREFS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, KingdomPersonalPreference>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveKingdomPreferences(prefs: Record<string, KingdomPersonalPreference>): void {
  try {
    localStorage.setItem(STORAGE_PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadTreatyTalks(): TreatyConversationRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_TALKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as TreatyConversationRecord[];
    return Array.isArray(parsed) ? parsed.slice(0, 40) : [];
  } catch {
    return [];
  }
}

export function saveTreatyTalks(talks: TreatyConversationRecord[]): void {
  try {
    localStorage.setItem(STORAGE_TALKS_KEY, JSON.stringify(talks.slice(0, 40)));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadSmartNpcs(): SmartNpcMind[] {
  try {
    const raw = localStorage.getItem(STORAGE_SMART_NPCS_KEY);
    if (!raw) return createInitialSmartNpcs();
    const parsed = JSON.parse(raw) as SmartNpcMind[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : createInitialSmartNpcs();
  } catch {
    return createInitialSmartNpcs();
  }
}

export function saveSmartNpcs(npcs: SmartNpcMind[]): void {
  try {
    localStorage.setItem(STORAGE_SMART_NPCS_KEY, JSON.stringify(npcs.slice(0, 12)));
  } catch {
    // Ignore storage quota errors
  }
}

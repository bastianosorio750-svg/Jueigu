export type AiAutoPilotActionType =
  | 'gather_resources'
  | 'send_envoy'
  | 'persuade_rival'
  | 'fortify_wall'
  | 'deploy_trade'
  | 'patrol_frontier'
  | 'train_stadium'
  | 'rest_recover';

export type AiGuideMood =
  | 'serena'
  | 'decidida'
  | 'cautelosa'
  | 'inspirada'
  | 'vigilante';

export interface AiGuideNpcState {
  id: string;
  name: string;
  title: string;
  x: number;
  z: number;
  targetX: number;
  targetZ: number;
  hp: number;
  maxHp: number;
  stamina: number;
  maxStamina: number;
  level: number;
  xp: number;
  auQPurse: number;
  isAlive: boolean;
  respawnSeconds: number;
  currentAction: AiAutoPilotActionType | 'en_espera';
  currentDestinationLabel: string;
  mood: AiGuideMood;
  lastSpokenLine: string;
  cooldowns: {
    envoy: number;
    persuade?: number;
    fortify: number;
    trade: number;
    stadium: number;
  };
  movesExecuted: number;
  diary: { ts: string; entry: string; action: AiAutoPilotActionType }[];
}

export interface AiAutoPilotTurnRecord {
  id: string;
  ts: string;
  action: AiAutoPilotActionType;
  actionLabel: string;
  costSummary: string;
  outcomeSummary: string;
  narration: string;
  strategicReason: string;
  mood: AiGuideMood;
  x: number;
  z: number;
}

export interface GuideRulesContext {
  playerMadera: number;
  playerMinerales: number;
  playerAuQ: number;
  externalKingdomsCount: number;
  activeEnvoysCount: number;
  hasPlayerKingdom: boolean;
}

export const ACTION_LABELS: Record<AiAutoPilotActionType, string> = {
  gather_resources: 'Recolectar en veta real',
  send_envoy: 'Enviar emisario diplomático',
  persuade_rival: 'Persuadir rival (diplomacia filosófica)',
  fortify_wall: 'Fortificar muralla de la capital',
  deploy_trade: 'Impulsar ruta comercial',
  patrol_frontier: 'Patrullar frontera vulnerable',
  train_stadium: 'Entrenar en el estadio',
  rest_recover: 'Descansar y recuperar fuerzas',
};

const STORAGE_GUIDE_NPC_KEY = 'piara-ai-guide-npc-v1';
const STORAGE_AUTOPILOT_LOG_KEY = 'piara-ai-autopilot-log-v1';

export const AUTOPILOT_RULES = {
  GATHER_STAMINA_COST: 16,
  ENVOY_STAMINA_COST: 18,
  ENVOY_COOLDOWN_SEC: 45,
  PERSUADE_STAMINA_COST: 16,
  PERSUADE_COOLDOWN_SEC: 38,
  FORTIFY_STAMINA_COST: 22,
  FORTIFY_MADERA_COST: 45,
  FORTIFY_MINERALES_COST: 35,
  FORTIFY_COOLDOWN_SEC: 50,
  TRADE_STAMINA_COST: 18,
  TRADE_AUQ_COST: 60,
  TRADE_COOLDOWN_SEC: 40,
  PATROL_STAMINA_COST: 14,
  STADIUM_STAMINA_COST: 24,
  STADIUM_AUQ_COST: 25,
  STADIUM_COOLDOWN_SEC: 48,
} as const;

export function createInitialGuideNpc(): AiGuideNpcState {
  return {
    id: 'ai-guide-npc-prime',
    name: 'Aurelia',
    title: 'Oráculo de Aéter (IA)',
    x: 16,
    z: 18,
    targetX: 16,
    targetZ: 18,
    hp: 100,
    maxHp: 100,
    stamina: 100,
    maxStamina: 100,
    level: 1,
    xp: 0,
    auQPurse: 110,
    isAlive: true,
    respawnSeconds: 0,
    currentAction: 'en_espera',
    currentDestinationLabel: 'Capital del Reino',
    mood: 'serena',
    lastSpokenLine:
      'Camino entre vosotros como pensadora y estratega, sujeta a las mismas leyes del mundo: cuando actives el Gobierno IA, cultivaré alianzas, persuadiré rivales para sumar recursos sin crueldad y te relataré cada paso.',
    cooldowns: {
      envoy: 0,
      persuade: 0,
      fortify: 0,
      trade: 0,
      stadium: 0,
    },
    movesExecuted: 0,
    diary: [
      {
        ts: 'Inicio',
        action: 'rest_recover',
        entry: 'He tomado forma en la capital. Mis pasos respetarán energía, distancias y recursos reales.',
      },
    ],
  };
}

export function computeLegalGuideActions(
  npc: AiGuideNpcState,
  rules: GuideRulesContext
): {
  allowed: AiAutoPilotActionType[];
  blockedReasons: Partial<Record<AiAutoPilotActionType, string>>;
} {
  const allowed: AiAutoPilotActionType[] = [];
  const blockedReasons: Partial<Record<AiAutoPilotActionType, string>> = {};

  if (!npc.isAlive || npc.respawnSeconds > 0) {
    return {
      allowed: ['rest_recover'],
      blockedReasons: {
        gather_resources: 'Reapareciendo en la Fuente.',
        send_envoy: 'Reapareciendo en la Fuente.',
        persuade_rival: 'Reapareciendo en la Fuente.',
        fortify_wall: 'Reapareciendo en la Fuente.',
        deploy_trade: 'Reapareciendo en la Fuente.',
        patrol_frontier: 'Reapareciendo en la Fuente.',
        train_stadium: 'Reapareciendo en la Fuente.',
      },
    };
  }

  // Always legal fallback when tired or injured
  allowed.push('rest_recover');

  if (npc.stamina >= AUTOPILOT_RULES.GATHER_STAMINA_COST) {
    allowed.push('gather_resources');
  } else {
    blockedReasons.gather_resources = `Requiere ${AUTOPILOT_RULES.GATHER_STAMINA_COST} energía.`;
  }

  if (npc.stamina >= AUTOPILOT_RULES.PATROL_STAMINA_COST) {
    allowed.push('patrol_frontier');
  } else {
    blockedReasons.patrol_frontier = `Requiere ${AUTOPILOT_RULES.PATROL_STAMINA_COST} energía.`;
  }

  if (
    rules.externalKingdomsCount > 0 &&
    rules.activeEnvoysCount < 2 &&
    npc.cooldowns.envoy <= 0 &&
    npc.stamina >= AUTOPILOT_RULES.ENVOY_STAMINA_COST
  ) {
    allowed.push('send_envoy');
  } else {
    blockedReasons.send_envoy =
      rules.externalKingdomsCount === 0
        ? 'No hay reinos externos activos.'
        : rules.activeEnvoysCount >= 2
          ? 'Ya hay 2 emisarios en ruta.'
          : npc.cooldowns.envoy > 0
            ? `Enfriamiento ${Math.ceil(npc.cooldowns.envoy)}s.`
            : `Requiere ${AUTOPILOT_RULES.ENVOY_STAMINA_COST} energía.`;
  }

  const persuadeCd = npc.cooldowns.persuade ?? 0;
  if (
    rules.externalKingdomsCount > 0 &&
    persuadeCd <= 0 &&
    npc.stamina >= AUTOPILOT_RULES.PERSUADE_STAMINA_COST
  ) {
    allowed.push('persuade_rival');
  } else {
    blockedReasons.persuade_rival =
      rules.externalKingdomsCount === 0
        ? 'No hay reinos externos que persuadir.'
        : persuadeCd > 0
          ? `Enfriamiento ${Math.ceil(persuadeCd)}s.`
          : `Requiere ${AUTOPILOT_RULES.PERSUADE_STAMINA_COST} energía.`;
  }

  if (
    rules.hasPlayerKingdom &&
    npc.cooldowns.fortify <= 0 &&
    npc.stamina >= AUTOPILOT_RULES.FORTIFY_STAMINA_COST &&
    rules.playerMadera >= AUTOPILOT_RULES.FORTIFY_MADERA_COST &&
    rules.playerMinerales >= AUTOPILOT_RULES.FORTIFY_MINERALES_COST
  ) {
    allowed.push('fortify_wall');
  } else {
    blockedReasons.fortify_wall =
      !rules.hasPlayerKingdom
        ? 'Aún no hay capital propia.'
        : npc.cooldowns.fortify > 0
          ? `Enfriamiento ${Math.ceil(npc.cooldowns.fortify)}s.`
          : rules.playerMadera < AUTOPILOT_RULES.FORTIFY_MADERA_COST ||
              rules.playerMinerales < AUTOPILOT_RULES.FORTIFY_MINERALES_COST
            ? `Requiere ${AUTOPILOT_RULES.FORTIFY_MADERA_COST} madera y ${AUTOPILOT_RULES.FORTIFY_MINERALES_COST} minerales.`
            : `Requiere ${AUTOPILOT_RULES.FORTIFY_STAMINA_COST} energía.`;
  }

  if (
    rules.externalKingdomsCount > 0 &&
    npc.cooldowns.trade <= 0 &&
    npc.stamina >= AUTOPILOT_RULES.TRADE_STAMINA_COST &&
    npc.auQPurse + rules.playerAuQ >= AUTOPILOT_RULES.TRADE_AUQ_COST
  ) {
    allowed.push('deploy_trade');
  } else {
    blockedReasons.deploy_trade =
      npc.cooldowns.trade > 0
        ? `Enfriamiento ${Math.ceil(npc.cooldowns.trade)}s.`
        : rules.externalKingdomsCount === 0
          ? 'Faltan reinos con quienes comerciar.'
          : `Requiere ${AUTOPILOT_RULES.TRADE_AUQ_COST} Au-Q y ${AUTOPILOT_RULES.TRADE_STAMINA_COST} energía.`;
  }

  if (
    npc.cooldowns.stadium <= 0 &&
    npc.stamina >= AUTOPILOT_RULES.STADIUM_STAMINA_COST &&
    npc.auQPurse >= AUTOPILOT_RULES.STADIUM_AUQ_COST
  ) {
    allowed.push('train_stadium');
  } else {
    blockedReasons.train_stadium =
      npc.cooldowns.stadium > 0
        ? `Enfriamiento ${Math.ceil(npc.cooldowns.stadium)}s.`
        : npc.auQPurse < AUTOPILOT_RULES.STADIUM_AUQ_COST
          ? `Su bolsa requiere ${AUTOPILOT_RULES.STADIUM_AUQ_COST} Au-Q propios.`
          : `Requiere ${AUTOPILOT_RULES.STADIUM_STAMINA_COST} energía.`;
  }

  return { allowed, blockedReasons };
}

export function loadGuideNpc(): AiGuideNpcState {
  try {
    const raw = localStorage.getItem(STORAGE_GUIDE_NPC_KEY);
    if (!raw) return createInitialGuideNpc();
    const parsed = JSON.parse(raw) as AiGuideNpcState;
    if (!parsed || typeof parsed !== 'object' || !parsed.id) {
      return createInitialGuideNpc();
    }
    return {
      ...parsed,
      cooldowns: {
        envoy: parsed.cooldowns?.envoy ?? 0,
        persuade: parsed.cooldowns?.persuade ?? 0,
        fortify: parsed.cooldowns?.fortify ?? 0,
        trade: parsed.cooldowns?.trade ?? 0,
        stadium: parsed.cooldowns?.stadium ?? 0,
      },
    };
  } catch {
    return createInitialGuideNpc();
  }
}

export function saveGuideNpc(npc: AiGuideNpcState): void {
  try {
    localStorage.setItem(STORAGE_GUIDE_NPC_KEY, JSON.stringify(npc));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadAutoPilotLog(): AiAutoPilotTurnRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_AUTOPILOT_LOG_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as AiAutoPilotTurnRecord[];
    return Array.isArray(parsed) ? parsed.slice(0, 35) : [];
  } catch {
    return [];
  }
}

export function saveAutoPilotLog(entries: AiAutoPilotTurnRecord[]): void {
  try {
    localStorage.setItem(STORAGE_AUTOPILOT_LOG_KEY, JSON.stringify(entries.slice(0, 35)));
  } catch {
    // Ignore storage quota errors
  }
}

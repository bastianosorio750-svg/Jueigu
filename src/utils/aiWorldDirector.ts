import { SkyPresetId } from '../types/lab';

export type AiDirectorMood =
  | 'prosperidad'
  | 'expansion'
  | 'tension'
  | 'tormenta-aeter'
  | 'paz'
  | 'equilibrio';

export type AiDirectorActionType =
  | 'fortify-npc-walls'
  | 'spawn-coalition'
  | 'diplomacy-shift'
  | 'world-skirmish'
  | 'sky-shift'
  | 'economy-pulse'
  | 'deploy-caravan'
  | 'player-support'
  | 'teleport-focus'
  | 'direct-faction-order';

export interface AiDirectorAction {
  type: AiDirectorActionType;
  label: string;
  kingdomId?: string;
  diplomacyStatus?: 'guerra' | 'paz' | 'neutral';
  skyPreset?: SkyPresetId;
  targetX?: number;
  targetZ?: number;
  intensity?: number;
  objectiveType?:
    | 'capture-stadium'
    | 'assault-kingdom'
    | 'targeted-gather'
    | 'fortify-dominion'
    | 'escorted-convoy'
    | 'claim-void-dones';
  targetResource?:
    | 'auQ'
    | 'alimento'
    | 'eo'
    | 'cry'
    | 'dia'
    | 'ori'
    | 'ng'
    | 'madera'
    | 'minerales';
  allocationTier?: 'base' | 'tactico' | 'optimo';
  troopQuota?: number;
}

export interface AiWorldDirectorDecision {
  worldNarration: string;
  worldMood: AiDirectorMood;
  actions: AiDirectorAction[];
}

export interface AiWorldDirectorStatePayload {
  camera: { x: number; y: number; z: number };
  skyPreset: SkyPresetId;
  donesPerMin: number;
  donesBalance: number;
  caravans: {
    activeCount: number;
    playerCount: number;
    npcCount: number;
    onRoadCount: number;
  };
  walls: {
    totalKingdoms: number;
    fortifiedCount: number;
    avgDefensePct: number;
    playerWallLevel: number | null;
  };
  playerKingdom: {
    name: string | null;
    centerX: number;
    centerZ: number;
    unitsCount: number;
    deliveries: number;
  } | null;
  nearbyKingdoms: {
    id: string;
    name: string;
    kingName: string;
    members: number;
    wallLevel: number;
    x: number;
    z: number;
    diplomacy: string;
  }[];
  simSpeed: number;
  aliveNodes: number;
}

export async function consultAiWorldDirector(
  worldState: AiWorldDirectorStatePayload,
  playerDirective?: string,
  recentDecisions?: string[]
): Promise<AiWorldDirectorDecision> {
  const res = await fetch('/api/world-director', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      worldState,
      playerDirective: playerDirective?.trim() || undefined,
      recentDecisions: recentDecisions?.slice(-5),
    }),
  });

  const data = (await res.json().catch(() => ({}))) as Partial<
    AiWorldDirectorDecision
  > & { error?: string };

  if (!res.ok) {
    throw new Error(
      data.error || `Error ${res.status} al consultar el Director IA.`
    );
  }

  return {
    worldNarration:
      typeof data.worldNarration === 'string' && data.worldNarration.trim()
        ? data.worldNarration.trim()
        : 'Ciclo táctico ejecutado por el Director IA.',
    worldMood: (data.worldMood as AiDirectorMood) || 'expansion',
    actions: Array.isArray(data.actions) ? data.actions.slice(0, 4) : [],
  };
}

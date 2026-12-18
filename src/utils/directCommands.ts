import {
  DimensionStadiumSpec,
  RESOURCE_SPECS,
  ScientificResourceKey,
  ScientificResources,
} from './quantumTech100';
import { NodeProfessionKey } from './techTree';

export type DirectObjectiveType =
  | 'capture-stadium'
  | 'assault-kingdom'
  | 'targeted-gather'
  | 'fortify-dominion'
  | 'escorted-convoy'
  | 'claim-void-dones';

export type DirectAllocationTier = 'base' | 'tactico' | 'optimo';

export type DirectCommandCost = Partial<Record<ScientificResourceKey, number>> & {
  dones?: number;
};

export interface DirectCommandSpec {
  id: string;
  objectiveType: DirectObjectiveType;
  title: string;
  objectiveLabel: string;
  targetId?: string;
  targetResource?: ScientificResourceKey;
  targetCoords?: { x: number; z: number };
  troopQuota: number | 'ALL';
  preferredProfessions: NodeProfessionKey[];
  allocationTier: DirectAllocationTier;
  resourceBudget: DirectCommandCost;
  budgetLabel: string;
  affordable: boolean;
  missingLabel?: string;
  efficiencyPct: number;
  impactScore: number;
  impactSummary: string;
  urgentReason?: string;
  actorSlot?: 'J1' | 'J2';
}

export interface DirectCommandExecutionResult {
  ok: boolean;
  commandTitle: string;
  objectiveLabel: string;
  unitsDeployed: number;
  resourcesSpentLabel: string;
  impactAchieved: string;
  targetCoords?: { x: number; z: number };
}

export interface DirectCommandWorldSnapshot {
  actorSlot: 'J1' | 'J2';
  resources: ScientificResources;
  donesBalance: number;
  playerCapital: { name: string; x: number; z: number; wallLevel: number } | null;
  playerUnitsCount: number;
  warriorsCount: number;
  buildersCount: number;
  gatherersCount: number;
  highRiskRoadsCount: number;
  unclaimedDonesCount: number;
  kingdoms: {
    id: string;
    name: string;
    x: number;
    z: number;
    members: number;
    wallLevel: number;
    score: number;
    diplomacy: 'neutral' | 'paz' | 'guerra';
  }[];
  stadiums: DimensionStadiumSpec[];
}

const RESOURCE_SHORT_NAMES: Record<ScientificResourceKey | 'dones', string> = {
  auQ: 'Au-Q',
  alimento: 'Alim',
  eo: 'Eo',
  cry: 'Cry',
  dia: 'Dia',
  ori: 'Ori',
  ng: 'Ng',
  madera: 'Mad',
  minerales: 'Min',
  dones: 'Dones',
};

export function formatDirectCostCompact(cost: DirectCommandCost): string {
  const entries = Object.entries(cost).filter(
    ([, v]) => typeof v === 'number' && v > 0
  ) as [ScientificResourceKey | 'dones', number][];
  if (entries.length === 0) return '0 Rec (Reasignación)';
  return entries
    .map(([k, v]) => `${Math.round(v)} ${RESOURCE_SHORT_NAMES[k] ?? k.toUpperCase()}`)
    .join(' · ');
}

export function canAffordDirectCost(
  resources: ScientificResources,
  donesBalance: number,
  cost: DirectCommandCost
): { affordable: boolean; missingLabel?: string } {
  const missing: string[] = [];
  for (const [key, rawVal] of Object.entries(cost)) {
    const req = typeof rawVal === 'number' ? rawVal : 0;
    if (req <= 0) continue;
    if (key === 'dones') {
      if (donesBalance < req) {
        missing.push(`${Math.ceil(req - donesBalance)} Dones`);
      }
    } else {
      const rKey = key as ScientificResourceKey;
      const avail = resources[rKey] ?? 0;
      if (avail < req) {
        missing.push(`${Math.ceil(req - avail)} ${RESOURCE_SHORT_NAMES[rKey] ?? rKey}`);
      }
    }
  }
  return {
    affordable: missing.length === 0,
    missingLabel: missing.length > 0 ? `Faltan: ${missing.join(', ')}` : undefined,
  };
}

export function getPreferredProfessionsForObjective(
  objectiveType: DirectObjectiveType,
  targetResource?: ScientificResourceKey
): NodeProfessionKey[] {
  switch (objectiveType) {
    case 'assault-kingdom':
    case 'capture-stadium':
      return ['guerrero', 'herrero', 'recolector-dones'];
    case 'targeted-gather':
      if (targetResource === 'madera' || targetResource === 'alimento') {
        return ['lenador', 'recolector-dones', 'comerciante'];
      }
      if (targetResource === 'minerales' || targetResource === 'ori') {
        return ['minero', 'herrero', 'constructor'];
      }
      return ['recolector-dones', 'minero', 'erudito'];
    case 'fortify-dominion':
      return ['constructor', 'herrero', 'guerrero'];
    case 'escorted-convoy':
      return ['comerciante', 'guerrero', 'herrero'];
    case 'claim-void-dones':
      return ['recolector-dones', 'erudito', 'comerciante'];
  }
}

export function computeBudgetForTier(
  objectiveType: DirectObjectiveType,
  tier: DirectAllocationTier,
  troopQuota: number | 'ALL',
  unitsTotal: number
): DirectCommandCost {
  if (tier === 'base') return {};
  const count = troopQuota === 'ALL' ? Math.max(1, Math.min(12, unitsTotal || 4)) : Math.max(1, troopQuota);
  const scale = tier === 'optimo' ? 2 : 1;

  switch (objectiveType) {
    case 'assault-kingdom':
      return {
        auQ: (20 + count * 4) * scale,
        alimento: (15 + count * 2) * scale,
        ...(tier === 'optimo' ? { ori: 6 } : {}),
      };
    case 'capture-stadium':
      return {
        auQ: (15 + count * 3) * scale,
        alimento: 12 * scale,
        ...(tier === 'optimo' ? { cry: 8 } : {}),
      };
    case 'targeted-gather':
      return {
        alimento: (10 + count * 2) * scale,
        ...(tier === 'optimo' ? { auQ: 22, eo: 6 } : { auQ: 10 }),
      };
    case 'fortify-dominion':
      return {
        madera: 25 * scale,
        minerales: 25 * scale,
        auQ: 15 * scale,
      };
    case 'escorted-convoy':
      return {
        auQ: 20 * scale,
        madera: 18 * scale,
        alimento: 12 * scale,
      };
    case 'claim-void-dones':
      return {
        alimento: 14 * scale,
        ...(tier === 'optimo' ? { auQ: 20, eo: 8 } : { auQ: 8 }),
      };
  }
}

export function buildDirectCommandSpec(params: {
  id?: string;
  objectiveType: DirectObjectiveType;
  targetId?: string;
  targetResource?: ScientificResourceKey;
  troopQuota: number | 'ALL';
  allocationTier: DirectAllocationTier;
  snapshot: DirectCommandWorldSnapshot;
  urgentReason?: string;
}): DirectCommandSpec {
  const {
    objectiveType,
    targetId,
    targetResource = 'auQ',
    troopQuota,
    allocationTier,
    snapshot,
    urgentReason,
  } = params;

  const resourceBudget = computeBudgetForTier(
    objectiveType,
    allocationTier,
    troopQuota,
    snapshot.playerUnitsCount
  );
  const afford = canAffordDirectCost(
    snapshot.resources,
    snapshot.donesBalance,
    resourceBudget
  );
  const budgetLabel = formatDirectCostCompact(resourceBudget);
  const preferredProfessions = getPreferredProfessionsForObjective(
    objectiveType,
    targetResource
  );
  const tierMul = allocationTier === 'optimo' ? 1.45 : allocationTier === 'tactico' ? 1.22 : 1.0;

  if (objectiveType === 'assault-kingdom') {
    const rival =
      snapshot.kingdoms.find((k) => k.id === targetId) ??
      [...snapshot.kingdoms].sort((a, b) => a.score - b.score)[0];
    const targetName = rival?.name ?? 'Reino Rival';
    const powerRatio = Math.min(
      1.3,
      Math.max(0.4, (snapshot.warriorsCount + 2) / Math.max(2, (rival?.members ?? 4) + (rival?.wallLevel ?? 1)))
    );
    const impactScore = Math.min(99, Math.round((64 + powerRatio * 22) * (allocationTier === 'optimo' ? 1.15 : allocationTier === 'tactico' ? 1.06 : 0.95)));
    const efficiencyPct = Math.min(
      98,
      Math.round(
        (afford.affordable ? 68 : 28) +
          powerRatio * 20 -
          (rival?.wallLevel ?? 0) * 4 +
          (rival?.diplomacy === 'guerra' ? 12 : 0)
      )
    );
    return {
      id: params.id ?? `cmd-assault-${rival?.id ?? 'any'}-${allocationTier}`,
      objectiveType,
      title: `Asalto Directo: ${targetName}`,
      objectiveLabel: rival
        ? `${rival.name} (${Math.round(rival.x)}, ${Math.round(rival.z)}) · Muralla Nv.${rival.wallLevel}`
        : 'Reino rival más vulnerable',
      targetId: rival?.id,
      targetCoords: rival ? { x: rival.x, z: rival.z } : undefined,
      troopQuota,
      preferredProfessions,
      allocationTier,
      resourceBudget,
      budgetLabel,
      affordable: afford.affordable,
      missingLabel: afford.missingLabel,
      efficiencyPct,
      impactScore,
      impactSummary:
        allocationTier === 'optimo'
          ? `Ofensiva blindada (+45% ATK, +1 Arma) sobre ${targetName}; rompe defensas y captura botín prioritario.`
          : allocationTier === 'tactico'
            ? `Escuadra con estímulo táctico (+22% ATK) directo al núcleo de ${targetName}.`
            : `Movilización sin coste extra hacia ${targetName} priorizando guerreros.`,
      urgentReason,
      actorSlot: snapshot.actorSlot,
    };
  }

  if (objectiveType === 'capture-stadium') {
    const stadium =
      snapshot.stadiums.find((s) => s.id === targetId) ?? snapshot.stadiums[0];
    const impactScore = Math.min(96, Math.round(68 * tierMul));
    const efficiencyPct = Math.min(
      97,
      Math.round((afford.affordable ? 76 : 34) + (allocationTier === 'tactico' ? 12 : 6))
    );
    return {
      id: params.id ?? `cmd-stadium-${stadium?.id ?? 'estadio-1'}-${allocationTier}`,
      objectiveType,
      title: `Conquista de Arena: ${stadium?.name ?? 'Estadio'}`,
      objectiveLabel: stadium
        ? `${stadium.name} (${Math.round(stadium.x)}, ${Math.round(stadium.z)}) · +${stadium.rewards.auQ} Au-Q · Tier ${stadium.tier}`
        : 'Estadio Dimensional',
      targetId: stadium?.id,
      targetCoords: stadium ? { x: stadium.x, z: stadium.z } : undefined,
      troopQuota,
      preferredProfessions,
      allocationTier,
      resourceBudget,
      budgetLabel,
      affordable: afford.affordable,
      missingLabel: afford.missingLabel,
      efficiencyPct,
      impactScore,
      impactSummary: `Despliega combatientes con bono (${Math.round((tierMul - 1) * 100)}%) directo a ${stadium?.name ?? 'la arena'} por Au-Q y Dones.`,
      urgentReason,
      actorSlot: snapshot.actorSlot,
    };
  }

  if (objectiveType === 'targeted-gather') {
    const spec =
      RESOURCE_SPECS.find((r) => r.key === targetResource) ?? RESOURCE_SPECS[0];
    const currentAmt = Math.round(snapshot.resources[targetResource] ?? 0);
    const scarcityBonus = currentAmt < 80 ? 22 : currentAmt < 200 ? 12 : 4;
    const impactScore = Math.min(95, Math.round((62 + scarcityBonus) * (allocationTier === 'optimo' ? 1.16 : 1.0)));
    const efficiencyPct = Math.min(99, Math.round((afford.affordable ? 74 : 30) + scarcityBonus));
    return {
      id: params.id ?? `cmd-gather-${targetResource}-${allocationTier}`,
      objectiveType,
      title: `Extracción Quirúrgica: ${spec.shortLabel}`,
      objectiveLabel: `Vetas/Fuentes de ${spec.label} (Reserva actual: ${currentAmt})`,
      targetId: targetResource,
      targetResource,
      troopQuota,
      preferredProfessions,
      allocationTier,
      resourceBudget,
      budgetLabel,
      affordable: afford.affordable,
      missingLabel: afford.missingLabel,
      efficiencyPct,
      impactScore,
      impactSummary: `Envía especialistas (${preferredProfessions[0]}) directo a depósitos de ${spec.label} con retorno acelerado (+${Math.round((tierMul - 1) * 100)}% rendimiento) hacia la Capital.`,
      urgentReason,
      actorSlot: snapshot.actorSlot,
    };
  }

  if (objectiveType === 'fortify-dominion') {
    const wallLv = snapshot.playerCapital?.wallLevel ?? 0;
    const threatBoost = snapshot.highRiskRoadsCount * 8 + (wallLv < 2 ? 16 : 4);
    const impactScore = Math.min(97, Math.round(66 + threatBoost));
    const efficiencyPct = Math.min(
      98,
      Math.round((afford.affordable ? 75 : 35) + Math.min(20, threatBoost))
    );
    return {
      id: params.id ?? `cmd-fortify-${allocationTier}`,
      objectiveType,
      title: 'Blindaje de Capital y Rutas',
      objectiveLabel: snapshot.playerCapital
        ? `${snapshot.playerCapital.name} (${Math.round(snapshot.playerCapital.x)}, ${Math.round(snapshot.playerCapital.z)}) · Muralla Nv.${wallLv}/5`
        : 'Perímetro de Capital y Carreteras',
      targetCoords: snapshot.playerCapital
        ? { x: snapshot.playerCapital.x, z: snapshot.playerCapital.z }
        : undefined,
      troopQuota,
      preferredProfessions,
      allocationTier,
      resourceBudget,
      budgetLabel,
      affordable: afford.affordable,
      missingLabel: afford.missingLabel,
      efficiencyPct,
      impactScore,
      impactSummary:
        allocationTier === 'base'
          ? 'Reasigna obreros y patrullas viales para cubrir carreteras en riesgo y defender la Capital.'
          : 'Refuerza la muralla de la Capital, repara daños y posiciona guardia élite en rutas comerciales.',
      urgentReason,
      actorSlot: snapshot.actorSlot,
    };
  }

  if (objectiveType === 'escorted-convoy') {
    const partner =
      snapshot.kingdoms.find((k) => k.id === targetId) ??
      snapshot.kingdoms
        .filter((k) => k.diplomacy !== 'guerra')
        .sort((a, b) => b.score - a.score)[0] ??
      snapshot.kingdoms[0];
    const impactScore = Math.min(95, Math.round(65 * tierMul));
    const efficiencyPct = Math.min(
      96,
      Math.round((afford.affordable ? 78 : 30) + (partner?.diplomacy === 'paz' ? 14 : 6))
    );
    return {
      id: params.id ?? `cmd-convoy-${partner?.id ?? 'auto'}-${allocationTier}`,
      objectiveType,
      title: `Convoy Blindado → ${partner?.name ?? 'Socio'}`,
      objectiveLabel: partner
        ? `Ruta comercial hacia ${partner.name} (${Math.round(partner.x)}, ${Math.round(partner.z)})`
        : 'Caravana comercial escoltada',
      targetId: partner?.id,
      targetCoords: partner ? { x: partner.x, z: partner.z } : undefined,
      troopQuota,
      preferredProfessions,
      allocationTier,
      resourceBudget,
      budgetLabel,
      affordable: afford.affordable,
      missingLabel: afford.missingLabel,
      efficiencyPct,
      impactScore,
      impactSummary: `Despacha envío prioritario con escolta armada hacia ${partner?.name ?? 'socio estratégico'} para asegurar Au-Q y Dones.`,
      urgentReason,
      actorSlot: snapshot.actorSlot,
    };
  }

  // claim-void-dones
  const impactScore = Math.min(94, Math.round(70 * tierMul));
  const efficiencyPct = Math.min(
    98,
    Math.round((afford.affordable ? 80 : 35) + (snapshot.unclaimedDonesCount > 0 ? 15 : 0))
  );
  return {
    id: params.id ?? `cmd-dones-${allocationTier}`,
    objectiveType: 'claim-void-dones',
    title: 'Expedición a Dones del Vacío',
    objectiveLabel: `Dones libres detectados: ${snapshot.unclaimedDonesCount}/50 (+1,500 Dones c/u)`,
    troopQuota,
    preferredProfessions,
    allocationTier,
    resourceBudget,
    budgetLabel,
    affordable: afford.affordable,
    missingLabel: afford.missingLabel,
    efficiencyPct,
    impactScore,
    impactSummary:
      'Enruta exploradores y recolectores directamente al Don del Vacío sin reclamar más cercano para desbloquear poder de facción.',
    urgentReason,
    actorSlot: snapshot.actorSlot,
  };
}

export function computeOptimalDirectCommands(
  snapshot: DirectCommandWorldSnapshot
): DirectCommandSpec[] {
  const candidates: DirectCommandSpec[] = [];

  // 1. Bottleneck critical resource gather
  const trackedKeys: ScientificResourceKey[] = ['auQ', 'minerales', 'madera', 'alimento', 'ori', 'cry'];
  const lowestResource = [...trackedKeys].sort(
    (a, b) => (snapshot.resources[a] ?? 0) - (snapshot.resources[b] ?? 0)
  )[0];
  candidates.push(
    buildDirectCommandSpec({
      id: 'opt-gather-bottleneck',
      objectiveType: 'targeted-gather',
      targetResource: lowestResource,
      troopQuota: Math.max(2, Math.min(5, Math.ceil(snapshot.playerUnitsCount * 0.45))),
      allocationTier: snapshot.resources.alimento >= 30 ? 'tactico' : 'base',
      snapshot,
      urgentReason: `Reserva mínima (${Math.round(snapshot.resources[lowestResource] ?? 0)})`,
    })
  );

  // 2. Weakest hostile or vulnerable rival kingdom assault
  const rivalCandidates = [...snapshot.kingdoms].sort((a, b) => {
    const aWar = a.diplomacy === 'guerra' ? -400 : 0;
    const bWar = b.diplomacy === 'guerra' ? -400 : 0;
    return a.score + aWar - (b.score + bWar);
  });
  if (rivalCandidates[0]) {
    const target = rivalCandidates[0];
    candidates.push(
      buildDirectCommandSpec({
        id: 'opt-assault-rival',
        objectiveType: 'assault-kingdom',
        targetId: target.id,
        troopQuota: Math.max(3, Math.min(8, Math.ceil(snapshot.playerUnitsCount * 0.6))),
        allocationTier: snapshot.resources.auQ >= 90 && snapshot.resources.ori >= 6 ? 'optimo' : 'tactico',
        snapshot,
        urgentReason: target.diplomacy === 'guerra' ? 'En guerra activa' : 'Flanco vulnerable',
      })
    );
  }

  // 3. Nearest / best stadium capture
  if (snapshot.stadiums.length > 0) {
    const capX = snapshot.playerCapital?.x ?? 0;
    const capZ = snapshot.playerCapital?.z ?? 0;
    const nearestStadium = [...snapshot.stadiums].sort(
      (a, b) => Math.hypot(a.x - capX, a.z - capZ) - Math.hypot(b.x - capX, b.z - capZ)
    )[0];
    candidates.push(
      buildDirectCommandSpec({
        id: 'opt-stadium-nearest',
        objectiveType: 'capture-stadium',
        targetId: nearestStadium.id,
        troopQuota: Math.max(2, Math.min(4, snapshot.playerUnitsCount || 3)),
        allocationTier: snapshot.resources.auQ >= 35 ? 'tactico' : 'base',
        snapshot,
        urgentReason: 'Recompensa Au-Q + Dones',
      })
    );
  }

  // 4. Fortify Dominion when threat/high risk roads or low wall level
  if (snapshot.playerCapital && (snapshot.highRiskRoadsCount > 0 || snapshot.playerCapital.wallLevel < 3)) {
    candidates.push(
      buildDirectCommandSpec({
        id: 'opt-fortify-dominion',
        objectiveType: 'fortify-dominion',
        troopQuota: Math.max(2, Math.min(5, snapshot.buildersCount + 2)),
        allocationTier:
          snapshot.resources.madera >= 25 && snapshot.resources.minerales >= 25 ? 'tactico' : 'base',
        snapshot,
        urgentReason:
          snapshot.highRiskRoadsCount > 0
            ? `${snapshot.highRiskRoadsCount} ruta(s) en riesgo`
            : `Muralla Nv.${snapshot.playerCapital.wallLevel}`,
      })
    );
  }

  // 5. Claim Void Dones if unclaimed exist
  if (snapshot.unclaimedDonesCount > 0) {
    candidates.push(
      buildDirectCommandSpec({
        id: 'opt-claim-dones',
        objectiveType: 'claim-void-dones',
        troopQuota: Math.max(1, Math.min(3, snapshot.playerUnitsCount || 2)),
        allocationTier: snapshot.resources.alimento >= 20 ? 'tactico' : 'base',
        snapshot,
        urgentReason: `${snapshot.unclaimedDonesCount} Dones libres`,
      })
    );
  }

  // 6. Escorted Trade Convoy
  if (snapshot.kingdoms.some((k) => k.diplomacy !== 'guerra')) {
    candidates.push(
      buildDirectCommandSpec({
        id: 'opt-escorted-convoy',
        objectiveType: 'escorted-convoy',
        troopQuota: Math.max(2, Math.min(4, snapshot.playerUnitsCount || 2)),
        allocationTier:
          snapshot.resources.auQ >= 25 && snapshot.resources.madera >= 20 ? 'tactico' : 'base',
        snapshot,
        urgentReason: 'Flujo Au-Q asegurado',
      })
    );
  }

  return candidates
    .sort((a, b) => {
      const scoreA = (a.affordable ? 15 : 0) + a.efficiencyPct * 0.55 + a.impactScore * 0.45;
      const scoreB = (b.affordable ? 15 : 0) + b.efficiencyPct * 0.55 + b.impactScore * 0.45;
      return scoreB - scoreA;
    })
    .slice(0, 4);
}

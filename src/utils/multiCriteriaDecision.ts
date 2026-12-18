import { ScientificResources } from './quantumTech100';

export interface McdaWeights {
  resources: number; // 0..100
  defense: number;   // 0..100
  diplomacy: number; // 0..100
}

export interface WorldPredictiveMetrics {
  caravanInterceptionRiskPct: number;
  highRiskRoadsCount: number;
  mediumRiskRoadsCount: number;
  safeRoadsCount: number;
  guardCoveragePct: number;
  wallDefensePct: number;
  donesNetPerMin: number;
  projectedDones5Min: number;
  projectedAuQ5Min: number;
  hostileKingdomsCount: number;
  alliedKingdomsCount: number;
  neutralKingdomsCount: number;
  weakestEnemyKingdom: {
    id: string;
    name: string;
    x: number;
    z: number;
    score: number;
    wallLevel: number;
  } | null;
  bestTradePartner: {
    id: string;
    name: string;
    x: number;
    z: number;
    status: 'neutral' | 'paz' | 'guerra';
    synergyScore: number;
  } | null;
  activeConstructionCount: number;
  playerWorkersCount: number;
  playerWarriorsCount: number;
  overallThreatIndex: number; // 0..100
  overallReadinessIndex: number; // 0..100
  forecastSummary: string;
}

export type McdaActionKey =
  | 'build-wall-fortify'
  | 'deploy-road-guards'
  | 'sign-trade-treaty'
  | 'forge-defensive-alliance'
  | 'build-market-economy'
  | 'build-armory-weapons'
  | 'tactical-preemptive-strike'
  | 'recruit-specialists';

export interface McdaAlternative {
  id: McdaActionKey;
  title: string;
  category: 'Defensa' | 'Economía' | 'Diplomacia' | 'Militar';
  summary: string;
  costLabel: string;
  affordable: boolean;
  resourceScore: number;   // 0..100
  defenseScore: number;    // 0..100
  diplomacyScore: number;  // 0..100
  weightedScore: number;   // 0..100
  predictiveOutcome: string;
  targetKingdomId?: string;
  targetKingdomName?: string;
}

export interface WorldKeyEventEntry {
  id: string;
  ts: string;
  category: 'combate' | 'economia' | 'diplomacia' | 'infraestructura' | 'estadio';
  severity: 'alta' | 'media' | 'baja';
  title: string;
  detail: string;
  impactSummary: string;
  x?: number;
  z?: number;
}

export interface WorldAutoDigest {
  generatedAt: string;
  headline: string;
  keyChanges: string[];
  emergingRisks: string[];
  topRecommendation: string;
  deltaStats: {
    donesDelta: number;
    auQDelta: number;
    hostilesCount: number;
    alliesCount: number;
    activeCaravans: number;
  };
}

export interface McdaInputSnapshot {
  resources: ScientificResources;
  donesBalance: number;
  pazCoins: number;
  donesPerMin: number;
  auQPerMin: number;
  wallFortLevel: number;
  wallDefensePct: number;
  activeGuardsCount: number;
  playerUnitsCount: number;
  playerWarriorsCount: number;
  playerBuildersCount: number;
  activeConstructionCount: number;
  activeCaravansCount: number;
  interceptedCaravansCount: number;
  highRiskRoadsCount: number;
  mediumRiskRoadsCount: number;
  safeRoadsCount: number;
  hasMarket: boolean;
  hasArmory: boolean;
  kingdoms: {
    id: string;
    name: string;
    x: number;
    z: number;
    members: number;
    wallLevel: number;
    attackPct: number;
    gatheringPct: number;
    score: number;
    status: 'neutral' | 'paz' | 'guerra';
  }[];
}

export function normalizeWeights(weights: McdaWeights): McdaWeights {
  const r = Math.max(0, weights.resources);
  const d = Math.max(0, weights.defense);
  const dip = Math.max(0, weights.diplomacy);
  const sum = r + d + dip;
  if (sum <= 0) {
    return { resources: 34, defense: 33, diplomacy: 33 };
  }
  const nr = Math.round((r / sum) * 100);
  const nd = Math.round((d / sum) * 100);
  const ndip = Math.max(0, 100 - nr - nd);
  return { resources: nr, defense: nd, diplomacy: ndip };
}

export function computePredictiveMetrics(
  input: McdaInputSnapshot
): WorldPredictiveMetrics {
  const totalRoads = Math.max(
    1,
    input.highRiskRoadsCount + input.mediumRiskRoadsCount + input.safeRoadsCount
  );
  const guardCoveragePct = Math.min(
    100,
    Math.round(
      (input.activeGuardsCount / Math.max(1, input.activeCaravansCount * 2 + 2)) * 100
    )
  );
  const roadHazardRatio =
    (input.highRiskRoadsCount * 1.0 + input.mediumRiskRoadsCount * 0.45) / totalRoads;

  const hostileKingdoms = input.kingdoms.filter((k) => k.status === 'guerra');
  const alliedKingdoms = input.kingdoms.filter((k) => k.status === 'paz');
  const neutralKingdoms = input.kingdoms.filter((k) => k.status === 'neutral');

  const caravanInterceptionRiskPct = Math.max(
    4,
    Math.min(
      95,
      Math.round(
        roadHazardRatio * 55 +
          hostileKingdoms.length * 11 -
          guardCoveragePct * 0.38
      )
    )
  );

  const projectedDones5Min = Math.round(input.donesBalance + input.donesPerMin * 5);
  const projectedAuQ5Min = Math.round(input.resources.auQ + input.auQPerMin * 5);

  const weakestEnemyKingdom =
    hostileKingdoms.length > 0
      ? [...hostileKingdoms].sort((a, b) => a.score - b.score)[0]
      : neutralKingdoms.length > 0
        ? [...neutralKingdoms].sort((a, b) => a.score - b.score)[0]
        : null;

  const bestTradePartner =
    [...alliedKingdoms, ...neutralKingdoms]
      .map((k) => ({
        id: k.id,
        name: k.name,
        x: k.x,
        z: k.z,
        status: k.status,
        synergyScore: Math.round(
          (k.status === 'paz' ? 35 : 15) + k.gatheringPct * 0.65 - k.attackPct * 0.2
        ),
      }))
      .sort((a, b) => b.synergyScore - a.synergyScore)[0] ?? null;

  const overallThreatIndex = Math.max(
    5,
    Math.min(
      100,
      Math.round(
        hostileKingdoms.length * 18 +
          caravanInterceptionRiskPct * 0.45 +
          Math.max(0, 45 - input.wallDefensePct) * 0.5
      )
    )
  );

  const overallReadinessIndex = Math.max(
    5,
    Math.min(
      100,
      Math.round(
        guardCoveragePct * 0.35 +
          Math.min(100, input.wallDefensePct * 1.4) * 0.3 +
          Math.min(100, input.playerUnitsCount * 8) * 0.2 +
          Math.min(100, alliedKingdoms.length * 25) * 0.15
      )
    )
  );

  let forecastSummary =
    'Estabilidad equilibrada: mantén patrullas viales y tratados activos para acumular Au-Q y Dones.';
  if (overallThreatIndex >= 65) {
    forecastSummary = `Riesgo elevado (${overallThreatIndex}%): ${hostileKingdoms.length} reino(s) hostil(es) y ${caravanInterceptionRiskPct}% de riesgo de interceptación vial en los próximos 5 min.`;
  } else if (input.highRiskRoadsCount > 0) {
    forecastSummary = `Atención logística: ${input.highRiskRoadsCount} ruta(s) sin escolta suficiente elevan la probabilidad de emboscada a ${caravanInterceptionRiskPct}%.`;
  } else if (alliedKingdoms.length === 0 && neutralKingdoms.length > 0) {
    forecastSummary = `Oportunidad diplomática: tienes ${neutralKingdoms.length} reinos neutrales disponibles para firmar pactos comerciales y reducir fricción militar.`;
  }

  return {
    caravanInterceptionRiskPct,
    highRiskRoadsCount: input.highRiskRoadsCount,
    mediumRiskRoadsCount: input.mediumRiskRoadsCount,
    safeRoadsCount: input.safeRoadsCount,
    guardCoveragePct,
    wallDefensePct: input.wallDefensePct,
    donesNetPerMin: input.donesPerMin,
    projectedDones5Min,
    projectedAuQ5Min,
    hostileKingdomsCount: hostileKingdoms.length,
    alliedKingdomsCount: alliedKingdoms.length,
    neutralKingdomsCount: neutralKingdoms.length,
    weakestEnemyKingdom: weakestEnemyKingdom
      ? {
          id: weakestEnemyKingdom.id,
          name: weakestEnemyKingdom.name,
          x: weakestEnemyKingdom.x,
          z: weakestEnemyKingdom.z,
          score: weakestEnemyKingdom.score,
          wallLevel: weakestEnemyKingdom.wallLevel,
        }
      : null,
    bestTradePartner,
    activeConstructionCount: input.activeConstructionCount,
    playerWorkersCount: input.playerUnitsCount,
    playerWarriorsCount: input.playerWarriorsCount,
    overallThreatIndex,
    overallReadinessIndex,
    forecastSummary,
  };
}

export function evaluateMultiCriteriaDecisions(
  input: McdaInputSnapshot,
  weights: McdaWeights
): {
  normalizedWeights: McdaWeights;
  predictive: WorldPredictiveMetrics;
  alternatives: McdaAlternative[];
} {
  const norm = normalizeWeights(weights);
  const pred = computePredictiveMetrics(input);
  const wR = norm.resources / 100;
  const wD = norm.defense / 100;
  const wDip = norm.diplomacy / 100;

  const canAffordWall = input.resources.madera >= 15 && input.resources.minerales >= 20;
  const canAffordMarket = input.resources.madera >= 40 && input.resources.auQ >= 60;
  const canAffordArmory = input.resources.minerales >= 50 && input.resources.auQ >= 80;
  const canAffordTreaty = input.resources.madera >= 30 || input.resources.minerales >= 30;
  const canAffordAlly = input.donesBalance >= 40 || input.resources.auQ >= 80;
  const canRecruit = input.resources.alimento >= 25 && input.resources.auQ >= 35;

  const partner = pred.bestTradePartner;
  const enemy = pred.weakestEnemyKingdom;

  const rawAlternatives: Omit<McdaAlternative, 'weightedScore'>[] = [
    {
      id: 'build-wall-fortify',
      title: 'Materializar Muros y Fortificar Muralla',
      category: 'Defensa',
      summary:
        'Levanta un tramo de muro defensivo y asigna obreros para reforzar el perímetro de la Capital.',
      costLabel: '15 Madera · 20 Minerales · 5 Au-Q',
      affordable: canAffordWall,
      resourceScore: canAffordWall
        ? Math.min(96, 68 + Math.round(input.resources.minerales / 15))
        : 24,
      defenseScore: Math.min(
        98,
        74 + (input.wallFortLevel < 3 ? 20 : 8) + Math.round(pred.overallThreatIndex * 0.12)
      ),
      diplomacyScore: 62, // Deterrence increases respect without provoking war
      predictiveOutcome: `+18% resiliencia perimetral; disuade incursiones hostiles (${pred.overallThreatIndex}% amenaza actual).`,
    },
    {
      id: 'deploy-road-guards',
      title: 'Desplegar Patrullas y Escolta Vial',
      category: 'Defensa',
      summary:
        'Asigna tus guerreros y guardias a proteger rutas en riesgo amarillo/rojo y escoltar caravanas.',
      costLabel: '0 Au-Q (Reasignación táctica inmediata)',
      affordable: input.playerUnitsCount > 0,
      resourceScore: 95,
      defenseScore: Math.min(
        98,
        66 + pred.highRiskRoadsCount * 16 + (pred.guardCoveragePct < 60 ? 18 : 6)
      ),
      diplomacyScore: 70, // Safer trade routes attract neutral partners
      predictiveOutcome: `Reduce riesgo de interceptación de ${pred.caravanInterceptionRiskPct}% a ~${Math.max(5, pred.caravanInterceptionRiskPct - 24)}%.`,
    },
    {
      id: 'forge-defensive-alliance',
      title: partner
        ? `Negociar Alianza y Paz con ${partner.name}`
        : 'Negociar Alianza Diplomática Regional',
      category: 'Diplomacia',
      summary:
        'Abre una ronda diplomática formal para convertir reinos neutrales/rivales en aliados y reducir frentes.',
      costLabel: '60 Au-Q o 40 Dones (según términos)',
      affordable: Boolean(partner) && canAffordAlly,
      resourceScore: canAffordAlly ? 72 : 35,
      defenseScore: Math.min(90, 58 + pred.hostileKingdomsCount * 12),
      diplomacyScore: partner ? 96 : 64,
      predictiveOutcome: partner
        ? `Asegura flanco con ${partner.name} y habilita comercio protegido (+35% retorno de tratado).`
        : 'Requiere reinos externos activos en el mapa.',
      targetKingdomId: partner?.id,
      targetKingdomName: partner?.name,
    },
    {
      id: 'sign-trade-treaty',
      title: partner
        ? `Despachar Caravana de Tratado → ${partner.name}`
        : 'Despachar Caravana Comercial Escoltada',
      category: 'Economía',
      summary:
        'Envía excedentes por carretera con escolta vial para generar flujo sostenido de Au-Q y Dones.',
      costLabel: '30 Madera/Minerales + Escolta Vial',
      affordable: Boolean(partner) && canAffordTreaty,
      resourceScore: canAffordTreaty ? 92 : 32,
      defenseScore: pred.caravanInterceptionRiskPct > 55 ? 42 : 68,
      diplomacyScore: 86,
      predictiveOutcome: `+95 a +140 Au-Q y +120 Dones proyectados al completar ruta con ${partner?.name ?? 'socio externo'}.`,
      targetKingdomId: partner?.id,
      targetKingdomName: partner?.name,
    },
    {
      id: 'build-market-economy',
      title: input.hasMarket
        ? 'Expandir Red de Mercados y Acopio'
        : 'Construir Mercado Funcional de Reino',
      category: 'Economía',
      summary:
        'Habilita intercambio de excedentes, ingresos de peaje por tráfico y tienda vial de materiales.',
      costLabel: '40 Madera · 60 Au-Q',
      affordable: canAffordMarket,
      resourceScore: canAffordMarket ? (input.hasMarket ? 78 : 95) : 28,
      defenseScore: 44,
      diplomacyScore: 76,
      predictiveOutcome: 'Desbloquea tráfico comercial rentable (+35% Au-Q/min estimado).',
    },
    {
      id: 'build-armory-weapons',
      title: input.hasArmory
        ? 'Mejorar Armería Científica y Forja'
        : 'Construir Armería / Mejoras de Guerra',
      category: 'Militar',
      summary:
        'Equipa a tus nodos con armas de mayor nivel para dominar combates en estadios y defensa de rutas.',
      costLabel: '50 Minerales · 80 Au-Q',
      affordable: canAffordArmory,
      resourceScore: canAffordArmory ? 66 : 22,
      defenseScore: 86,
      diplomacyScore: 52,
      predictiveOutcome: '+24% poder de combate de escuadras y mayor tasa de victoria en estadios.',
    },
    {
      id: 'recruit-specialists',
      title: 'Reclutar y Especializar Nodos Constructores',
      category: 'Economía',
      summary:
        'Incorpora un nuevo nodo versátil y acelera obras activas, extracción hacia la Capital y guardias.',
      costLabel: '25 Alimento · 35 Au-Q',
      affordable: canRecruit,
      resourceScore: canRecruit ? 86 : 30,
      defenseScore: 68,
      diplomacyScore: 60,
      predictiveOutcome: `+3.2 fuerza de obra/s en construcción o +1 guardia patrullando.`,
    },
    {
      id: 'tactical-preemptive-strike',
      title: enemy
        ? `Ofensiva Táctica contra ${enemy.name}`
        : 'Ofensiva Táctica Preventiva',
      category: 'Militar',
      summary:
        'Despliega vanguardia militar contra el reino rival más vulnerable para capturar botín y frenar su expansión.',
      costLabel: 'Alto riesgo diplomático · Requiere escuadra',
      affordable: Boolean(enemy) && input.playerWarriorsCount >= 1,
      resourceScore: input.playerWarriorsCount >= 2 ? 74 : 40,
      defenseScore: enemy && enemy.wallLevel <= 1 ? 65 : 42,
      diplomacyScore: 18, // Provokes hostility
      predictiveOutcome: enemy
        ? `Botín potencial alto sobre ${enemy.name}, pero eleva hostilidad regional a Guerra.`
        : 'Sin objetivos rivales disponibles.',
      targetKingdomId: enemy?.id,
      targetKingdomName: enemy?.name,
    },
  ];

  const alternatives: McdaAlternative[] = rawAlternatives
    .map((alt) => {
      const affordPenalty = alt.affordable ? 1 : 0.72;
      const weightedScore = Math.round(
        (alt.resourceScore * wR + alt.defenseScore * wD + alt.diplomacyScore * wDip) *
          affordPenalty
      );
      return {
        ...alt,
        weightedScore,
      };
    })
    .sort((a, b) => b.weightedScore - a.weightedScore);

  return {
    normalizedWeights: norm,
    predictive: pred,
    alternatives,
  };
}

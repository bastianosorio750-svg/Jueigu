import { KingdomDiplomacyStatus } from '../components/GlobalMapRoom';
import { BankId, MainStructureKind, NodeProfessionKey } from './techTree';
import { ScientificResourceKey, ScientificResources } from './quantumTech100';

export type WorldEventCategory =
  | 'caravana'
  | 'estadio'
  | 'obra'
  | 'diplomacia'
  | 'combate'
  | 'reino'
  | 'economia';

export type WorldEventSeverity = 'alta' | 'media' | 'baja';

export interface WorldEventRecord {
  id: string;
  ts: string;
  timestampMs: number;
  category: WorldEventCategory;
  severity: WorldEventSeverity;
  title: string;
  detail: string;
  coords?: { x: number; z: number };
  factionName?: string;
}

export interface StrategicKingdomSnapshot {
  id: string;
  name: string;
  kingName: string;
  bankId: BankId;
  accentCss: string;
  centerX: number;
  centerZ: number;
  wallRadius: number;
  wallFortificationLevel: number;
  memberCount: number;
  attackPct: number;
  gatheringPct: number;
  playStyle: string;
  diplomacyStatus: KingdomDiplomacyStatus;
  kingdomScore: number;
}

export interface StrategicTradeContractSnapshot {
  id: string;
  kind: 'tratado-comercial' | 'venta-simple';
  targetKingdomId: string;
  targetKingdomName: string;
  resourceKey: ScientificResourceKey;
  amount: number;
  rewardAuQ: number;
  status: 'en-transito' | 'entregado' | 'interceptado';
  tollEscortTier: 'sin-escolta' | 'guardia-vial' | 'escolta-elite';
}

export interface StrategicStadiumSnapshot {
  id: string;
  name: string;
  x: number;
  z: number;
  tier: number;
  wins: number;
  controllingFactionId: string | null;
  controllingFactionName: string;
  controllingFactionColor: string;
}

export interface StrategicConstructionSnapshot {
  id: string;
  kind: MainStructureKind | 'embajada' | 'carretera' | 'muro';
  label: string;
  x: number;
  z: number;
  progressPct: number;
  buildersCount: number;
  workforcePerSec: number;
}

export interface StrategicWorldInput {
  playerKingdomFounded: boolean;
  playerKingdomCenter: { x: number; z: number } | null;
  playerWallLevel: number;
  playerNodesCount: number;
  playerAliveNodesCount: number;
  playerGuardsCount: number;
  playerBuildersCount: number;
  donesBalance: number;
  donesPerMin: number;
  sciResources: ScientificResources;
  roadMarketConnected: boolean;
  functionalRoadsCount: number;
  activeTradeContracts: StrategicTradeContractSnapshot[];
  recentInterceptedCount: number;
  recentDeliveredCount: number;
  npcKingdoms: StrategicKingdomSnapshot[];
  stadiums: StrategicStadiumSnapshot[];
  activeConstructions: StrategicConstructionSnapshot[];
  events: WorldEventRecord[];
}

export interface PredictiveRiskItem {
  id: string;
  domain: 'caravanas' | 'estadios' | 'economia' | 'diplomacia' | 'obras';
  label: string;
  riskPct: number; // 0-100
  horizonLabel: string;
  forecastText: string;
  mitigationLabel: string;
  coords?: { x: number; z: number };
}

export interface AutoWorldSummaryReport {
  generatedAt: string;
  globalThreatIndex: number; // 0-100
  headline: string;
  keyDeltas: string[];
  predictiveRisks: PredictiveRiskItem[];
  economicProjection60s: {
    donesGain: number;
    auQNetEstimate: number;
    resourceBottleneck: string | null;
  };
  urgentCoords?: { x: number; z: number };
}

export interface DiplomaticProposalInput {
  targetKingdom: StrategicKingdomSnapshot;
  desiredStatus: 'paz' | 'neutral';
  withTradeTreaty: boolean;
  offerAuQ: number;
  offerResourceKey: ScientificResourceKey;
  offerResourceAmt: number;
  tollWaiver: boolean;
  nonAggressionCycles: number;
}

export interface DiplomaticSimulationResult {
  acceptanceProbability: number; // 5-98
  verdict:
    | 'Aceptación Alta'
    | 'Negociación Favorable'
    | 'Contrapropuesta Probable'
    | 'Rechazo Probable';
  recommendedAuQ: number;
  recommendedResourceAmt: number;
  recommendedTollWaiver: boolean;
  projectedTradeYieldAuQ: number;
  deterrenceGainPct: number;
  leverageScore: number;
  factorBreakdown: {
    label: string;
    impactPct: number;
  }[];
  summary: string;
}

export interface McdaWeights {
  costWeight: number;
  defenseWeight: number;
  diplomacyWeight: number;
}

export type McdaActionType =
  | 'build-muro'
  | 'build-mercado'
  | 'assign-builders'
  | 'fortify-wall'
  | 'assign-route-guards'
  | 'negotiate-peace'
  | 'dispatch-protected-caravan'
  | 'focus-stadium'
  | 'locate-player-kingdom';

export interface McdaEvaluatedOption {
  id: string;
  title: string;
  category: string;
  description: string;
  resourceCostText: string;
  feasible: boolean;
  resourceCostScore: number; // 0-100 (higher = better cost-efficiency / affordability)
  defenseScore: number; // 0-100
  diplomacyScore: number; // 0-100
  weightedScore: number; // 0-100
  tradeOffNote: string;
  actionType: McdaActionType;
  targetKingdomId?: string;
  targetCoords?: { x: number; z: number };
}

export function normalizeMcdaWeights(weights: McdaWeights): McdaWeights {
  const c = Math.max(0, weights.costWeight);
  const d = Math.max(0, weights.defenseWeight);
  const p = Math.max(0, weights.diplomacyWeight);
  const sum = c + d + p;
  if (sum <= 0.001) {
    return { costWeight: 34, defenseWeight: 33, diplomacyWeight: 33 };
  }
  return {
    costWeight: Math.round((c / sum) * 100),
    defenseWeight: Math.round((d / sum) * 100),
    diplomacyWeight: Math.max(0, 100 - Math.round((c / sum) * 100) - Math.round((d / sum) * 100)),
  };
}

export function computeWorldPredictiveInsights(
  input: StrategicWorldInput
): AutoWorldSummaryReport {
  const warKingdoms = input.npcKingdoms.filter((k) => k.diplomacyStatus === 'guerra');
  const peaceKingdoms = input.npcKingdoms.filter((k) => k.diplomacyStatus === 'paz');
  const activeConvoys = input.activeTradeContracts.filter((c) => c.status === 'en-transito');
  const unescortedConvoys = activeConvoys.filter((c) => c.tollEscortTier === 'sin-escolta');

  // 1. Caravan ambush risk forecast
  const guardCoverage =
    activeConvoys.length === 0
      ? Math.min(1, input.playerGuardsCount / 2)
      : Math.min(1, input.playerGuardsCount / Math.max(1, activeConvoys.length * 1.5));
  const rawAmbushRisk =
    (activeConvoys.length > 0 ? 24 : 8) +
    unescortedConvoys.length * 22 +
    warKingdoms.length * 14 -
    guardCoverage * 34 -
    (input.roadMarketConnected ? 12 : 0);
  const caravanRiskPct = Math.max(5, Math.min(96, Math.round(rawAmbushRisk)));

  // 2. Stadium faction shift risk
  const playerOwnedStadiums = input.stadiums.filter(
    (s) => s.controllingFactionId === 'reino-jugador'
  );
  const contestedStadiums = input.stadiums.filter(
    (s) => s.controllingFactionId !== null && s.controllingFactionId !== 'reino-jugador'
  );
  const recentStadiumFlips = input.events.filter(
    (e) => e.category === 'estadio' && Date.now() - e.timestampMs < 180_000
  );
  const stadiumThreatPct = Math.max(
    10,
    Math.min(
      92,
      Math.round(
        18 +
          contestedStadiums.length * 4 +
          warKingdoms.length * 10 -
          playerOwnedStadiums.length * 8 +
          recentStadiumFlips.length * 9
      )
    )
  );

  // 3. Economic & Construction forecast
  const res = input.sciResources;
  let bottleneck: string | null = null;
  if (res.madera < 40) bottleneck = 'Madera baja (<40)';
  else if (res.minerales < 35) bottleneck = 'Minerales bajos (<35)';
  else if (res.auQ < 50) bottleneck = 'Reserva Au-Q ajustada (<50)';

  const econRiskPct = Math.max(
    6,
    Math.min(
      90,
      Math.round(
        (res.madera < 40 ? 28 : 0) +
          (res.minerales < 35 ? 26 : 0) +
          (res.auQ < 50 ? 24 : 0) +
          (input.roadMarketConnected ? -14 : 18) +
          (input.playerAliveNodesCount < 4 ? 18 : 0)
      )
    )
  );

  // 4. Diplomatic escalation risk
  const strongestEnemy = [...warKingdoms].sort((a, b) => b.attackPct - a.attackPct)[0];
  const wallGap = strongestEnemy
    ? Math.max(0, strongestEnemy.wallFortificationLevel - input.playerWallLevel)
    : 0;
  const diploRiskPct = Math.max(
    8,
    Math.min(
      95,
      Math.round(
        14 +
          warKingdoms.length * 22 +
          wallGap * 10 -
          peaceKingdoms.length * 6 -
          input.playerWallLevel * 6
      )
    )
  );

  // 5. Construction stall risk
  const stalledWorks = input.activeConstructions.filter((c) => c.buildersCount === 0);
  const worksRiskPct =
    input.activeConstructions.length === 0
      ? 0
      : Math.min(95, Math.round((stalledWorks.length / input.activeConstructions.length) * 85 + 10));

  const predictiveRisks: PredictiveRiskItem[] = [
    {
      id: 'risk-caravans',
      domain: 'caravanas',
      label: 'Riesgo de Emboscada a Caravanas',
      riskPct: caravanRiskPct,
      horizonLabel: 'Próx. 60s',
      forecastText:
        activeConvoys.length === 0
          ? `Sin envíos en tránsito; ${input.playerGuardsCount} guardias en ruta.`
          : `${activeConvoys.length} envío(s) activos (${unescortedConvoys.length} sin escolta élite). Probabilidad de robo estimada ${caravanRiskPct}%.`,
      mitigationLabel:
        caravanRiskPct >= 45
          ? 'Asigna Patrulla Vial o Escolta Élite antes del próximo envío.'
          : 'Cobertura de rutas estable.',
      coords: input.playerKingdomCenter ?? undefined,
    },
    {
      id: 'risk-diplomacy',
      domain: 'diplomacia',
      label: 'Escalada Bélica y Presión de Frontera',
      riskPct: diploRiskPct,
      horizonLabel: 'Próx. 180s',
      forecastText:
        warKingdoms.length > 0
          ? `${warKingdoms.length} reino(s) en guerra (${strongestEnemy?.name}). Muralla actual Nv.${input.playerWallLevel}.`
          : `Sin guerras declaradas; ${peaceKingdoms.length} pacto(s) de paz activos.`,
      mitigationLabel:
        warKingdoms.length > 0
          ? `Simula tratado con ${strongestEnemy?.name} o fortifica murallas.`
          : 'Mantén disuasión con muros y pactos comerciales.',
      coords: strongestEnemy
        ? { x: strongestEnemy.centerX, z: strongestEnemy.centerZ }
        : undefined,
    },
    {
      id: 'risk-stadiums',
      domain: 'estadios',
      label: 'Disputa de Estadios por Facciones',
      riskPct: stadiumThreatPct,
      horizonLabel: 'Continuo',
      forecastText:
        playerOwnedStadiums.length > 0
          ? `Controlas ${playerOwnedStadiums.length} estadio(s); ${contestedStadiums.length} bajo facciones rivales.`
          : `${contestedStadiums.length} estadios controlados por IA rival; conquista arenas para sumar Dones.`,
      mitigationLabel: 'Envía escuadra de guerreros al estadio más cercano.',
      coords: contestedStadiums[0]
        ? { x: contestedStadiums[0].x, z: contestedStadiums[0].z }
        : input.stadiums[0]
          ? { x: input.stadiums[0].x, z: input.stadiums[0].z }
          : undefined,
    },
    {
      id: 'risk-economy',
      domain: 'economia',
      label: 'Presión de Recursos y Suministro',
      riskPct: econRiskPct,
      horizonLabel: 'Próx. 120s',
      forecastText: bottleneck
        ? `Cuello de botella detectado: ${bottleneck}. Mercado vial ${input.roadMarketConnected ? 'conectado' : 'pendiente'}.`
        : `Reservas saludables (${Math.round(res.auQ)} Au-Q · ${Math.round(res.madera)} Mad · ${Math.round(res.minerales)} Min).`,
      mitigationLabel: bottleneck
        ? 'Envía nodos recolectores/mineros o enlaza Carretera a Mercado.'
        : 'Capital y red de suministro en superávit.',
    },
  ];

  if (input.activeConstructions.length > 0) {
    predictiveRisks.push({
      id: 'risk-obras',
      domain: 'obras',
      label: 'Demora en Obras Activas',
      riskPct: worksRiskPct,
      horizonLabel: 'Inmediato',
      forecastText: `${input.activeConstructions.length} obra(s) en marcha (${stalledWorks.length} sin obreros asignados).`,
      mitigationLabel:
        stalledWorks.length > 0
          ? 'Asigna nodos constructores para acelerar la materialización.'
          : 'Obreros progresando en las obras.',
      coords: {
        x: input.activeConstructions[0].x,
        z: input.activeConstructions[0].z,
      },
    });
  }

  const globalThreatIndex = Math.round(
    caravanRiskPct * 0.28 +
      diploRiskPct * 0.34 +
      stadiumThreatPct * 0.18 +
      econRiskPct * 0.2
  );

  // Automatic key deltas & executive summary
  const keyDeltas: string[] = [];
  if (input.recentInterceptedCount > 0) {
    keyDeltas.push(
      `🚨 ${input.recentInterceptedCount} caravana(s) interceptada(s); revisa guardias viales.`
    );
  }
  if (recentStadiumFlips.length > 0) {
    const latest = recentStadiumFlips[0];
    keyDeltas.push(`🏟 ${latest.title}: ${latest.detail}`);
  }
  if (input.activeConstructions.length > 0) {
    const firstWork = input.activeConstructions[0];
    keyDeltas.push(
      `🔨 Obra activa: ${firstWork.label} al ${firstWork.progressPct}% (${firstWork.buildersCount} obreros, ${firstWork.workforcePerSec.toFixed(1)}/s).`
    );
  }
  if (warKingdoms.length > 0) {
    keyDeltas.push(
      `⚔ ${warKingdoms.length} frente(s) en guerra activa (${warKingdoms.map((w) => w.name).slice(0, 2).join(', ')}).`
    );
  }
  if (input.recentDeliveredCount > 0) {
    keyDeltas.push(
      `🤝 ${input.recentDeliveredCount} entrega(s) comerciales completadas con éxito.`
    );
  }
  if (keyDeltas.length === 0) {
    keyDeltas.push(
      input.playerKingdomFounded
        ? `👑 ${input.playerAliveNodesCount} nodos activos operando desde la Capital; ${input.donesPerMin} Dones/min.`
        : `🧭 Sin Capital fundada aún: ${input.playerAliveNodesCount} nodos iniciales listos para construir muros y fundar tu reino.`
    );
  }

  const recentEvents = input.events.slice(0, 3);
  recentEvents.forEach((ev) => {
    const line = `${ev.title}: ${ev.detail}`;
    if (!keyDeltas.some((d) => d.includes(ev.title)) && keyDeltas.length < 5) {
      keyDeltas.push(line);
    }
  });

  const headline =
    globalThreatIndex >= 65
      ? 'Alerta táctica elevada: prioriza defensa de rutas y disuasión diplomática.'
      : globalThreatIndex >= 40
        ? 'Equilibrio dinámico: oportunidades de expansión vial, muros y tratados.'
        : 'Panorama estable: momento óptimo para construir infraestructura y conquistar estadios.';

  const urgentRisk = [...predictiveRisks].sort((a, b) => b.riskPct - a.riskPct)[0];

  return {
    generatedAt: new Date().toTimeString().slice(0, 8),
    globalThreatIndex,
    headline,
    keyDeltas,
    predictiveRisks,
    economicProjection60s: {
      donesGain: Math.max(0, Math.round(input.donesPerMin)),
      auQNetEstimate: Math.round(
        (input.roadMarketConnected ? 35 : 10) +
          peaceKingdoms.length * 18 -
          warKingdoms.length * 12
      ),
      resourceBottleneck: bottleneck,
    },
    urgentCoords: urgentRisk?.coords,
  };
}

export function simulateDiplomaticNegotiation(
  proposal: DiplomaticProposalInput,
  world: Pick<
    StrategicWorldInput,
    | 'playerNodesCount'
    | 'playerWallLevel'
    | 'sciResources'
    | 'npcKingdoms'
  >
): DiplomaticSimulationResult {
  const k = proposal.targetKingdom;
  const factors: { label: string; impactPct: number }[] = [];

  // Base disposition
  let prob =
    k.diplomacyStatus === 'paz'
      ? 72
      : k.diplomacyStatus === 'neutral'
        ? 48
        : 22;
  factors.push({
    label: `Postura actual (${k.diplomacyStatus.toUpperCase()})`,
    impactPct: prob - 45,
  });

  // Military deterrence ratio
  const myForce = world.playerNodesCount * 14 + world.playerWallLevel * 22;
  const enemyForce = k.memberCount * 12 + k.wallFortificationLevel * 20 + k.attackPct * 0.4;
  const ratio = myForce / Math.max(20, enemyForce);
  const deterrenceImpact = Math.max(-18, Math.min(24, Math.round((ratio - 0.9) * 26)));
  prob += deterrenceImpact;
  factors.push({ label: 'Disuasión militar y murallas', impactPct: deterrenceImpact });

  // Personality affinity
  let styleImpact = 0;
  if (k.playStyle.includes('Defensivo')) {
    styleImpact = proposal.desiredStatus === 'paz' ? 10 : 6;
  } else if (k.playStyle.includes('Agresivo') || k.playStyle.includes('Guerrero')) {
    styleImpact = proposal.withTradeTreaty ? -6 : -10;
  } else {
    styleImpact = 4;
  }
  prob += styleImpact;
  factors.push({ label: `Doctrina rival (${k.playStyle})`, impactPct: styleImpact });

  // Economic Offer Valuation
  const resWeight =
    proposal.offerResourceKey === 'ori' || proposal.offerResourceKey === 'dia'
      ? 2.2
      : proposal.offerResourceKey === 'cry' || proposal.offerResourceKey === 'eo'
        ? 1.6
        : 0.9;
  const offerScore =
    proposal.offerAuQ * 0.24 +
    proposal.offerResourceAmt * resWeight * 0.22 +
    (proposal.tollWaiver ? 11 : 0) +
    (proposal.withTradeTreaty ? 7 : 0) +
    Math.min(8, proposal.nonAggressionCycles * 1.5);
  const offerImpact = Math.max(0, Math.min(38, Math.round(offerScore)));
  prob += offerImpact;
  factors.push({ label: 'Paquete de oferta y concesiones', impactPct: offerImpact });

  const clampedProb = Math.max(5, Math.min(98, Math.round(prob)));

  const verdict: DiplomaticSimulationResult['verdict'] =
    clampedProb >= 75
      ? 'Aceptación Alta'
      : clampedProb >= 55
        ? 'Negociación Favorable'
        : clampedProb >= 35
          ? 'Contrapropuesta Probable'
          : 'Rechazo Probable';

  const gapPct = Math.max(0, 75 - clampedProb);
  const recommendedAuQ =
    gapPct === 0
      ? proposal.offerAuQ
      : Math.round(proposal.offerAuQ + Math.max(25, gapPct * 2.5));
  const recommendedResourceAmt =
    gapPct === 0
      ? proposal.offerResourceAmt
      : Math.round(proposal.offerResourceAmt + Math.max(15, gapPct * 1.4));
  const recommendedTollWaiver = proposal.tollWaiver || gapPct >= 18;

  const projectedTradeYieldAuQ = Math.round(
    (proposal.withTradeTreaty ? 65 + k.gatheringPct * 0.9 : 20) +
      (clampedProb / 100) * 45 -
      (proposal.tollWaiver ? 14 : 0)
  );
  const deterrenceGainPct = Math.max(
    4,
    Math.min(45, Math.round((clampedProb / 100) * 28 + proposal.nonAggressionCycles * 2))
  );
  const leverageScore = Math.max(
    10,
    Math.min(100, Math.round(50 + deterrenceImpact + offerImpact * 0.6))
  );

  const summary =
    clampedProb >= 70
      ? `${k.name} (Rey ${k.kingName}) muestra ${clampedProb}% de disposición favorable. Retorno comercial proyectado: +${projectedTradeYieldAuQ} Au-Q.`
      : `${k.name} exige mejores garantías (${clampedProb}% actual). Contrapropuesta óptima: ${recommendedAuQ} Au-Q y ${recommendedResourceAmt} ${proposal.offerResourceKey.toUpperCase()}${recommendedTollWaiver ? ' + exención de peaje' : ''}.`;

  return {
    acceptanceProbability: clampedProb,
    verdict,
    recommendedAuQ,
    recommendedResourceAmt,
    recommendedTollWaiver,
    projectedTradeYieldAuQ,
    deterrenceGainPct,
    leverageScore,
    factorBreakdown: factors,
    summary,
  };
}

export function evaluateMultiCriteriaOptions(
  input: StrategicWorldInput,
  rawWeights: McdaWeights
): { weights: McdaWeights; options: McdaEvaluatedOption[] } {
  const weights = normalizeMcdaWeights(rawWeights);
  const wC = weights.costWeight / 100;
  const wD = weights.defenseWeight / 100;
  const wP = weights.diplomacyWeight / 100;

  const res = input.sciResources;
  const warKingdom = input.npcKingdoms.find((k) => k.diplomacyStatus === 'guerra');
  const neutralKingdom =
    input.npcKingdoms.find((k) => k.diplomacyStatus === 'neutral') ?? input.npcKingdoms[0];
  const partnerKingdom =
    input.npcKingdoms.find((k) => k.diplomacyStatus === 'paz') ?? neutralKingdom;
  const contestedArena =
    input.stadiums.find((s) => s.controllingFactionId !== 'reino-jugador') ?? input.stadiums[0];

  const candidates: Omit<McdaEvaluatedOption, 'weightedScore'>[] = [];

  // 1. Materializar Muro Defensivo
  const wallAffordable = res.madera >= 10 && res.minerales >= 15 && res.auQ >= 5;
  candidates.push({
    id: 'mcda-build-muro',
    title: 'Materializar Muro Defensivo',
    category: 'Infraestructura y Defensa',
    description:
      'Erige un muro de piedra en el frente estratégico; los nodos constructores lo completan según su fuerza de trabajo.',
    resourceCostText: '10 Madera · 15 Minerales · 5 Au-Q',
    feasible: wallAffordable,
    resourceCostScore: wallAffordable ? 92 : 30,
    defenseScore: input.playerWallLevel < 2 ? 88 : 74,
    diplomacyScore: 54,
    tradeOffNote: 'Costo mínimo de recursos con alto retorno defensivo inmediato.',
    actionType: 'build-muro',
    targetCoords: input.playerKingdomCenter ?? { x: 0, z: 25 },
  });

  // 2. Construir / Conectar Mercado Real
  const mktAffordable = res.madera >= 35 && res.minerales >= 25 && res.auQ >= 20;
  candidates.push({
    id: 'mcda-build-mercado',
    title: 'Construir Mercado para Red Comercial',
    category: 'Economía y Logística',
    description:
      'Activa rutas viales cercanas, habilita intercambio dinámico y atrae caravanas NPC con cobro de peajes.',
    resourceCostText: '35 Madera · 25 Minerales · 20 Au-Q',
    feasible: mktAffordable,
    resourceCostScore: input.roadMarketConnected ? 66 : mktAffordable ? 84 : 25,
    defenseScore: 42,
    diplomacyScore: 76,
    tradeOffNote: 'Prioriza flujo comercial y relaciones de mercado sobre blindaje directo.',
    actionType: 'build-mercado',
    targetCoords: input.playerKingdomCenter ?? { x: 18, z: 28 },
  });

  // 3. Fortificar Muralla Perimetral de Mi Reino
  const wallUpgradeAffordable = res.madera >= 60 && res.minerales >= 50 && res.auQ >= 40;
  if (input.playerKingdomFounded) {
    candidates.push({
      id: 'mcda-fortify-wall',
      title: `Fortificar Muralla del Reino (Nv.${input.playerWallLevel} → Nv.${Math.min(5, input.playerWallLevel + 1)})`,
      category: 'Defensa Soberana',
      description:
        'Incrementa el blindaje perimetral de tu capital y disuade agresiones de reinos vecinos.',
      resourceCostText: '60 Madera · 50 Minerales · 40 Au-Q',
      feasible: wallUpgradeAffordable && input.playerWallLevel < 5,
      resourceCostScore: wallUpgradeAffordable ? 58 : 20,
      defenseScore: 96,
      diplomacyScore: 68,
      tradeOffNote: 'Mayor costo material, pero máxima disuasión y defensa capitalina.',
      actionType: 'fortify-wall',
      targetCoords: input.playerKingdomCenter ?? undefined,
    });
  } else {
    candidates.push({
      id: 'mcda-locate-kingdom',
      title: 'Fundar Capital y Cúpula de Mi Reino',
      category: 'Soberanía',
      description:
        'Establece la cúpula capital y muralla base para concentrar entregas de tus nodos trabajadores.',
      resourceCostText: 'Sin costo adicional',
      feasible: true,
      resourceCostScore: 96,
      defenseScore: 82,
      diplomacyScore: 74,
      tradeOffNote: 'Desbloquea recaudación capitalina y protección de perímetro.',
      actionType: 'locate-player-kingdom',
    });
  }

  // 4. Desplegar Patrullas de Guardia en Carreteras
  candidates.push({
    id: 'mcda-assign-guards',
    title: 'Desplegar Nodos en Patrulla Vial',
    category: 'Seguridad Comercial',
    description:
      'Moviliza tus unidades para proteger caravanas y reducir drásticamente el riesgo de intercepción.',
    resourceCostText: '0 Recursos (Reasignación de fuerza)',
    feasible: input.playerAliveNodesCount > 0,
    resourceCostScore: input.playerAliveNodesCount > 0 ? 95 : 15,
    defenseScore: 89,
    diplomacyScore: 62,
    tradeOffNote: 'Costo cero en recursos; reduce temporalmente recolección directa.',
    actionType: 'assign-route-guards',
  });

  // 5. Acelerar Obras Asignando Nodos Constructores
  if (input.activeConstructions.length > 0) {
    candidates.push({
      id: 'mcda-assign-builders',
      title: `Asignar Obreros a ${input.activeConstructions[0].label}`,
      category: 'Fuerza de Trabajo',
      description:
        'Suma la fuerza de trabajo de tus nodos activos para acelerar la materialización de la obra en curso.',
      resourceCostText: '0 Recursos (Fuerza laboral)',
      feasible: input.playerAliveNodesCount > 0,
      resourceCostScore: 98,
      defenseScore: input.activeConstructions[0].kind === 'muro' ? 84 : 60,
      diplomacyScore: 52,
      tradeOffNote: 'Termina estructuras pendientes sin gastar recursos extra.',
      actionType: 'assign-builders',
      targetCoords: {
        x: input.activeConstructions[0].x,
        z: input.activeConstructions[0].z,
      },
    });
  }

  // 6. Acuerdo Diplomático de Paz / Desescalada
  if (warKingdom || neutralKingdom) {
    const targetK = warKingdom ?? neutralKingdom!;
    const peaceCostOk = res.auQ >= 40;
    candidates.push({
      id: 'mcda-negotiate-peace',
      title: warKingdom
        ? `Pacto de Paz Urgente con ${targetK.name}`
        : `Alianza Comercial de Paz con ${targetK.name}`,
      category: 'Diplomacia',
      description: warKingdom
        ? `Detiene hostilidades activas con ${targetK.name} y protege rutas del corredor.`
        : `Establece paz formal con ${targetK.name} para abrir caravanas seguras.`,
      resourceCostText: '40 Au-Q de cortesía diplomática',
      feasible: peaceCostOk,
      resourceCostScore: peaceCostOk ? 76 : 28,
      defenseScore: warKingdom ? 82 : 55,
      diplomacyScore: 96,
      tradeOffNote: 'Máximo impacto diplomático y ahorro de bajas militares.',
      actionType: 'negotiate-peace',
      targetKingdomId: targetK.id,
      targetCoords: { x: targetK.centerX, z: targetK.centerZ },
    });
  }

  // 7. Despachar Caravana Comercial Escoltada
  if (partnerKingdom) {
    const canSend = res.madera >= 50 && res.auQ >= 35;
    candidates.push({
      id: 'mcda-dispatch-caravan',
      title: `Caravana Escoltada hacia ${partnerKingdom.name}`,
      category: 'Comercio y Diplomacia',
      description:
        'Envía 50 Madera con Guardia Vial para generar Au-Q, Dones y fortalecer tratados.',
      resourceCostText: '50 Madera · 35 Au-Q (Escolta)',
      feasible: canSend,
      resourceCostScore: canSend ? 72 : 24,
      defenseScore: 64,
      diplomacyScore: 88,
      tradeOffNote: 'Convierte excedente en Au-Q y Dones bajo riesgo controlado.',
      actionType: 'dispatch-protected-caravan',
      targetKingdomId: partnerKingdom.id,
      targetCoords: { x: partnerKingdom.centerX, z: partnerKingdom.centerZ },
    });
  }

  // 8. Disputar Estadio para Cambio de Facción
  if (contestedArena) {
    candidates.push({
      id: 'mcda-focus-stadium',
      title: `Asaltar ${contestedArena.name}`,
      category: 'Control de Estadios',
      description:
        'Envía a tus nodos hacia el estadio para reclamar la facción dominante y ganar Dones.',
      resourceCostText: '0 Recursos (Riesgo en combate)',
      feasible: input.playerAliveNodesCount > 0,
      resourceCostScore: 86,
      defenseScore: 71,
      diplomacyScore: 48,
      tradeOffNote: 'Alto rendimiento en Dones y prestigio; menor aporte diplomático pacífico.',
      actionType: 'focus-stadium',
      targetCoords: { x: contestedArena.x, z: contestedArena.z },
    });
  }

  const options: McdaEvaluatedOption[] = candidates
    .map((c) => {
      const weightedScore = Math.round(
        c.resourceCostScore * wC + c.defenseScore * wD + c.diplomacyScore * wP
      );
      return {
        ...c,
        weightedScore,
      };
    })
    .sort((a, b) => {
      if (a.feasible !== b.feasible) return a.feasible ? -1 : 1;
      return b.weightedScore - a.weightedScore;
    });

  return { weights, options };
}

export function getProfessionRoleBonuses(profession: NodeProfessionKey): {
  workforcePerSec: number;
  gatherMultiplier: number;
  combatMultiplier: number;
  specialtySummary: string;
} {
  switch (profession) {
    case 'constructor':
      return {
        workforcePerSec: 3.4,
        gatherMultiplier: 1.15,
        combatMultiplier: 1.0,
        specialtySummary: 'Fuerza constructora 3.4/s (+140% velocidad de obra) · Polivalente',
      };
    case 'herrero':
      return {
        workforcePerSec: 2.5,
        gatherMultiplier: 1.15,
        combatMultiplier: 1.2,
        specialtySummary: 'Forja/Obra 2.5/s · Refuerzo de armas y fortificaciones',
      };
    case 'guerrero':
      return {
        workforcePerSec: 1.25,
        gatherMultiplier: 1.0,
        combatMultiplier: 1.6,
        specialtySummary: 'Combate +60% · Escolta de caravanas · También trabaja y construye',
      };
    case 'recolector-dones':
      return {
        workforcePerSec: 1.85,
        gatherMultiplier: 1.65,
        combatMultiplier: 1.0,
        specialtySummary: 'Recolección y Dones +65% · Obra 1.85/s',
      };
    case 'minero':
      return {
        workforcePerSec: 1.9,
        gatherMultiplier: 1.6,
        combatMultiplier: 1.05,
        specialtySummary: 'Extracción mineral +60% · Obra 1.9/s',
      };
    case 'lenador':
      return {
        workforcePerSec: 1.85,
        gatherMultiplier: 1.6,
        combatMultiplier: 1.05,
        specialtySummary: 'Tala y cosecha +60% · Obra 1.85/s',
      };
    case 'comerciante':
      return {
        workforcePerSec: 1.5,
        gatherMultiplier: 1.35,
        combatMultiplier: 0.95,
        specialtySummary: 'Comercio, peajes y suministro +35% · Obra 1.5/s',
      };
    case 'erudito':
      return {
        workforcePerSec: 1.45,
        gatherMultiplier: 1.3,
        combatMultiplier: 1.0,
        specialtySummary: 'Conocimiento científico +45% · Obra 1.45/s',
      };
    default:
      return {
        workforcePerSec: 1.5,
        gatherMultiplier: 1.1,
        combatMultiplier: 1.0,
        specialtySummary: 'Trabajo multipropósito equilibrado',
      };
  }
}

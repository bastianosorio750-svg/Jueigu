import { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Compass,
  Handshake,
  Loader2,
  Scale,
  Shield,
  Sparkles,
  TrendingUp,
  Zap,
} from 'lucide-react';
import {
  DiplomaticKingdomProfile,
  DiplomaticOfferTerms,
  PROPOSAL_TYPE_LABELS,
  DiplomaticProposalType,
  simulateDiplomaticNegotiation,
} from '../utils/diplomacySimulator';
import {
  McdaActionKey,
  McdaAlternative,
  McdaInputSnapshot,
  McdaWeights,
  WorldAutoDigest,
  WorldKeyEventEntry,
  evaluateMultiCriteriaDecisions,
} from '../utils/multiCriteriaDecision';
import { RESOURCE_SPECS, ScientificResourceKey } from '../utils/quantumTech100';

export interface AiStrategicBriefingResponse {
  executiveSummary: string;
  predictiveOutlook: string;
  recommendedComplexOrder: string;
  diplomaticTip: string;
  riskLevel: 'bajo' | 'medio' | 'alto';
}

interface StrategicDecisionHubProps {
  mcdaInput: McdaInputSnapshot;
  weights: McdaWeights;
  onChangeWeights: (next: McdaWeights) => void;
  onExecuteMcdaAction: (alt: McdaAlternative) => void;
  diplomaticProfiles: DiplomaticKingdomProfile[];
  playerStrengthScore: number;
  onCommitNegotiation: (
    terms: DiplomaticOfferTerms,
    accepted: boolean,
    acceptancePct: number,
    newStatus: 'paz' | 'neutral'
  ) => void;
  keyEvents: WorldKeyEventEntry[];
  autoDigest: WorldAutoDigest;
  aiBriefing: AiStrategicBriefingResponse | null;
  aiBriefingLoading: boolean;
  aiBriefingError: string | null;
  onRequestAiBriefing: () => void;
  onSendComplexOrderToLive: (orderText: string) => void;
  onTeleportTo: (x: number, z: number) => void;
  initialSubTab?: 'mcda' | 'negociacion' | 'resumen';
}

export function StrategicDecisionHub({
  mcdaInput,
  weights,
  onChangeWeights,
  onExecuteMcdaAction,
  diplomaticProfiles,
  playerStrengthScore,
  onCommitNegotiation,
  keyEvents,
  autoDigest,
  aiBriefing,
  aiBriefingLoading,
  aiBriefingError,
  onRequestAiBriefing,
  onSendComplexOrderToLive,
  onTeleportTo,
  initialSubTab = 'mcda',
}: StrategicDecisionHubProps) {
  const [subTab, setSubTab] = useState<'mcda' | 'negociacion' | 'resumen'>(
    initialSubTab
  );
  const [selectedKingdomId, setSelectedKingdomId] = useState<string>(
    diplomaticProfiles[0]?.id ?? ''
  );
  const [proposalType, setProposalType] =
    useState<DiplomaticProposalType>('tratado-comercial');
  const [offerAuQ, setOfferAuQ] = useState<number>(40);
  const [offerResourceKey, setOfferResourceKey] =
    useState<ScientificResourceKey>('madera');
  const [offerResourceAmount, setOfferResourceAmount] = useState<number>(30);
  const [offerDones, setOfferDones] = useState<number>(15);
  const [escortGuarantee, setEscortGuarantee] = useState<boolean>(true);
  const [tariffDiscountPct, setTariffDiscountPct] = useState<number>(10);
  const [lastNegOutcome, setLastNegOutcome] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const mcdaEvaluation = useMemo(
    () => evaluateMultiCriteriaDecisions(mcdaInput, weights),
    [mcdaInput, weights]
  );

  const activeKingdom = useMemo(() => {
    return (
      diplomaticProfiles.find((k) => k.id === selectedKingdomId) ??
      diplomaticProfiles[0] ??
      null
    );
  }, [diplomaticProfiles, selectedKingdomId]);

  const currentTerms: DiplomaticOfferTerms | null = activeKingdom
    ? {
        kingdomId: activeKingdom.id,
        proposalType,
        offerAuQ,
        offerResourceKey,
        offerResourceAmount,
        offerDones,
        escortGuarantee,
        tariffDiscountPct,
      }
    : null;

  const negotiationPreview = useMemo(() => {
    if (!activeKingdom || !currentTerms) return null;
    return simulateDiplomaticNegotiation(activeKingdom, currentTerms, {
      resources: mcdaInput.resources,
      donesBalance: mcdaInput.donesBalance,
      playerStrengthScore,
      playerWallLevel: mcdaInput.wallFortLevel,
    });
  }, [
    activeKingdom,
    currentTerms,
    mcdaInput.resources,
    mcdaInput.donesBalance,
    mcdaInput.wallFortLevel,
    playerStrengthScore,
  ]);

  const canPayNegotiation =
    mcdaInput.resources.auQ >= offerAuQ &&
    (mcdaInput.resources[offerResourceKey] ?? 0) >= offerResourceAmount &&
    mcdaInput.donesBalance >= offerDones;

  const handleSubmitNegotiation = () => {
    if (!activeKingdom || !currentTerms || !negotiationPreview || !canPayNegotiation) {
      return;
    }
    const roll = Math.random() * 100;
    const accepted = roll <= negotiationPreview.acceptanceProbabilityPct;
    onCommitNegotiation(
      currentTerms,
      accepted,
      negotiationPreview.acceptanceProbabilityPct,
      negotiationPreview.newStatusOnSuccess
    );
    setLastNegOutcome({
      ok: accepted,
      message: accepted
        ? `Acuerdo sellado con ${activeKingdom.name} (${negotiationPreview.acceptanceProbabilityPct}% prob.): postura actualizada a ${negotiationPreview.newStatusOnSuccess.toUpperCase()}.`
        : `${activeKingdom.name} rechazó la propuesta (${negotiationPreview.acceptanceProbabilityPct}% prob.). Ajusta la oferta o aplica la contrapropuesta.`,
    });
  };

  const applyPresetWeights = (preset: 'equilibrado' | 'defensa' | 'recursos' | 'diplomacia') => {
    if (preset === 'equilibrado') onChangeWeights({ resources: 34, defense: 33, diplomacy: 33 });
    else if (preset === 'defensa') onChangeWeights({ resources: 20, defense: 60, diplomacy: 20 });
    else if (preset === 'recursos') onChangeWeights({ resources: 60, defense: 20, diplomacy: 20 });
    else onChangeWeights({ resources: 20, defense: 20, diplomacy: 60 });
  };

  return (
    <div className="space-y-5 text-xs font-sans text-slate-100">
      {/* Header & Predictive Readiness Strip */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-3.5">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 font-display text-sm font-bold text-cyan-200">
            <Scale className="h-4 w-4 text-cyan-400 shrink-0" />
            <span>Centro de Decisiones Multi-Criterio, Negociación y Predicción</span>
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
            Evalúa costos de recursos, defensa y diplomacia de forma simultánea, simula tratados antes de firmarlos y consulta resúmenes predictivos del mundo.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-800 bg-[#040914] p-1 text-[11px] font-semibold">
          <button
            type="button"
            onClick={() => setSubTab('mcda')}
            className={`rounded-lg px-3 py-1.5 cursor-pointer whitespace-nowrap transition-colors ${
              subTab === 'mcda'
                ? 'bg-cyan-600 text-white'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            Matriz Multi-Criterio
          </button>
          <button
            type="button"
            onClick={() => setSubTab('negociacion')}
            className={`rounded-lg px-3 py-1.5 cursor-pointer whitespace-nowrap transition-colors ${
              subTab === 'negociacion'
                ? 'bg-emerald-600 text-white'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            Simulador Diplomático
          </button>
          <button
            type="button"
            onClick={() => setSubTab('resumen')}
            className={`rounded-lg px-3 py-1.5 cursor-pointer whitespace-nowrap transition-colors ${
              subTab === 'resumen'
                ? 'bg-amber-600 text-white'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            Resumen y Predicción ({keyEvents.length})
          </button>
        </div>
      </div>

      {/* Predictive Telemetry Bar */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 font-mono tabular-nums">
        <div className="rounded-xl border border-slate-800 bg-[#050b18] px-3 py-2">
          <div className="font-sans text-[10px] text-slate-400">Índice de Amenaza</div>
          <div
            className={`mt-0.5 text-sm font-bold ${
              mcdaEvaluation.predictive.overallThreatIndex >= 60
                ? 'text-rose-300'
                : mcdaEvaluation.predictive.overallThreatIndex >= 35
                  ? 'text-amber-300'
                  : 'text-emerald-300'
            }`}
          >
            {mcdaEvaluation.predictive.overallThreatIndex}%
          </div>
          <div className="font-sans text-[10px] text-slate-400">
            {mcdaEvaluation.predictive.hostileKingdomsCount} hostiles ·{' '}
            {mcdaEvaluation.predictive.alliedKingdomsCount} aliados
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#050b18] px-3 py-2">
          <div className="font-sans text-[10px] text-slate-400">Riesgo Emboscada Vial</div>
          <div
            className={`mt-0.5 text-sm font-bold ${
              mcdaEvaluation.predictive.caravanInterceptionRiskPct >= 50
                ? 'text-rose-300'
                : 'text-cyan-200'
            }`}
          >
            {mcdaEvaluation.predictive.caravanInterceptionRiskPct}%
          </div>
          <div className="font-sans text-[10px] text-slate-400">
            Cobertura guardias: {mcdaEvaluation.predictive.guardCoveragePct}%
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#050b18] px-3 py-2">
          <div className="font-sans text-[10px] text-slate-400">Proyección +5 min</div>
          <div className="mt-0.5 text-sm font-bold text-amber-300">
            {mcdaEvaluation.predictive.projectedAuQ5Min.toLocaleString('es-ES')} Au-Q
          </div>
          <div className="font-sans text-[10px] text-slate-400">
            {mcdaEvaluation.predictive.projectedDones5Min.toLocaleString('es-ES')} Dones
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#050b18] px-3 py-2">
          <div className="font-sans text-[10px] text-slate-400">Preparación del Reino</div>
          <div className="mt-0.5 text-sm font-bold text-emerald-300">
            {mcdaEvaluation.predictive.overallReadinessIndex}%
          </div>
          <div className="font-sans text-[10px] text-slate-400">
            Muralla +{mcdaEvaluation.predictive.wallDefensePct}% ·{' '}
            {mcdaEvaluation.predictive.playerWorkersCount} nodos
          </div>
        </div>
      </div>

      {/* TAB 1: MULTI-CRITERIA DECISION SUPPORT */}
      {subTab === 'mcda' && (
        <div className="space-y-4">
          <section className="rounded-xl border border-slate-800 bg-[#050b18] p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-display text-xs font-bold text-slate-100">
                Ponderación Multi-Criterio (Total 100%)
              </div>
              <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                <button
                  type="button"
                  onClick={() => applyPresetWeights('equilibrado')}
                  className="rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 font-semibold text-slate-200 hover:border-cyan-400 cursor-pointer whitespace-nowrap"
                >
                  Equilibrado
                </button>
                <button
                  type="button"
                  onClick={() => applyPresetWeights('defensa')}
                  className="rounded-md border border-rose-500/45 bg-rose-950/60 px-2.5 py-1 font-semibold text-rose-200 hover:bg-rose-900 cursor-pointer whitespace-nowrap"
                >
                  Priorizar Defensa
                </button>
                <button
                  type="button"
                  onClick={() => applyPresetWeights('recursos')}
                  className="rounded-md border border-amber-500/45 bg-amber-950/60 px-2.5 py-1 font-semibold text-amber-200 hover:bg-amber-900 cursor-pointer whitespace-nowrap"
                >
                  Priorizar Recursos
                </button>
                <button
                  type="button"
                  onClick={() => applyPresetWeights('diplomacia')}
                  className="rounded-md border border-emerald-500/45 bg-emerald-950/60 px-2.5 py-1 font-semibold text-emerald-200 hover:bg-emerald-900 cursor-pointer whitespace-nowrap"
                >
                  Priorizar Diplomacia
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <label className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="font-semibold text-amber-200">Recursos / Costo</span>
                  <span className="font-mono text-amber-300 tabular-nums">
                    {mcdaEvaluation.normalizedWeights.resources}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={weights.resources}
                  onChange={(e) =>
                    onChangeWeights({ ...weights, resources: Number(e.target.value) })
                  }
                  className="w-full accent-amber-400 cursor-pointer"
                />
              </label>

              <label className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="font-semibold text-rose-200">Defensa y Seguridad</span>
                  <span className="font-mono text-rose-300 tabular-nums">
                    {mcdaEvaluation.normalizedWeights.defense}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={weights.defense}
                  onChange={(e) =>
                    onChangeWeights({ ...weights, defense: Number(e.target.value) })
                  }
                  className="w-full accent-rose-400 cursor-pointer"
                />
              </label>

              <label className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="font-semibold text-emerald-200">Diplomacia y Alianzas</span>
                  <span className="font-mono text-emerald-300 tabular-nums">
                    {mcdaEvaluation.normalizedWeights.diplomacy}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={weights.diplomacy}
                  onChange={(e) =>
                    onChangeWeights({ ...weights, diplomacy: Number(e.target.value) })
                  }
                  className="w-full accent-emerald-400 cursor-pointer"
                />
              </label>
            </div>
          </section>

          <div className="space-y-2.5">
            {mcdaEvaluation.alternatives.map((alt, idx) => (
              <div
                key={alt.id}
                className={`rounded-xl border p-3.5 transition-colors ${
                  idx === 0
                    ? 'border-cyan-400/75 bg-[#071225]'
                    : 'border-slate-800 bg-[#050b18]'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-cyan-300 tabular-nums">
                        #{idx + 1}
                      </span>
                      <span className="font-display text-xs font-bold text-white">
                        {alt.title}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        · {alt.category} · {alt.costLabel}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                      {alt.summary}
                    </p>
                    <p className="mt-1 text-[11px] text-cyan-200/90">
                      Predicción: {alt.predictiveOutcome}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-col items-end gap-2">
                    <div className="text-right font-mono tabular-nums">
                      <div className="text-base font-bold text-amber-300">
                        {alt.weightedScore}
                        <span className="text-[10px] text-slate-400">/100</span>
                      </div>
                      <div className="font-sans text-[10px] text-slate-400">
                        {alt.affordable ? 'Viable ahora' : 'Recursos bajos'}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onExecuteMcdaAction(alt)}
                      className="flex items-center gap-1.5 rounded-lg border border-cyan-400/75 bg-cyan-800/85 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-cyan-700 cursor-pointer whitespace-nowrap"
                    >
                      <Zap className="h-3.5 w-3.5" />
                      <span>Ejecutar Decisión</span>
                    </button>
                  </div>
                </div>

                {/* Simultaneous 3-Criteria Score Breakdown */}
                <div className="mt-3 grid grid-cols-3 gap-2.5 border-t border-slate-800/80 pt-2.5 font-mono text-[10px] tabular-nums">
                  <div>
                    <div className="flex justify-between font-sans text-slate-400">
                      <span>Recursos</span>
                      <span className="font-mono text-amber-300">{alt.resourceScore}</span>
                    </div>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-sm bg-slate-800">
                      <div
                        className="h-full bg-amber-400"
                        style={{ width: `${alt.resourceScore}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between font-sans text-slate-400">
                      <span>Defensa</span>
                      <span className="font-mono text-rose-300">{alt.defenseScore}</span>
                    </div>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-sm bg-slate-800">
                      <div
                        className="h-full bg-rose-400"
                        style={{ width: `${alt.defenseScore}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between font-sans text-slate-400">
                      <span>Diplomacia</span>
                      <span className="font-mono text-emerald-300">{alt.diplomacyScore}</span>
                    </div>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-sm bg-slate-800">
                      <div
                        className="h-full bg-emerald-400"
                        style={{ width: `${alt.diplomacyScore}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: DIPLOMATIC NEGOTIATION SIMULATOR */}
      {subTab === 'negociacion' && (
        <div className="space-y-4">
          {!activeKingdom || !negotiationPreview ? (
            <div className="rounded-xl border border-slate-800 bg-[#050b18] p-4 text-center text-[11px] text-slate-400">
              No hay reinos externos en el mapa actualmente. Genera reinos IA desde la pestaña Global para negociar tratados.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {/* Left: Terms Builder */}
              <section className="space-y-3 rounded-xl border border-slate-800 bg-[#050b18] p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-xs font-bold text-emerald-200">
                    Configurar Términos de Negociación
                  </span>
                  <span className="font-mono text-[10px] text-slate-400 tabular-nums">
                    Tu fuerza: {Math.round(playerStrengthScore)} vs {activeKingdom.score}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <label className="space-y-1">
                    <span className="text-[10px] font-medium text-slate-400">
                      Reino Destino
                    </span>
                    <select
                      value={activeKingdom.id}
                      onChange={(e) => {
                        setSelectedKingdomId(e.target.value);
                        setLastNegOutcome(null);
                      }}
                      className="w-full rounded-lg border border-slate-700 bg-[#040812] px-2.5 py-1.5 text-[11px] text-slate-100 outline-none focus:border-emerald-400"
                    >
                      {diplomaticProfiles.map((k) => (
                        <option key={k.id} value={k.id}>
                          {k.name} ({k.currentStatus.toUpperCase()} · {k.playStyle})
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="space-y-1">
                    <span className="text-[10px] font-medium text-slate-400">
                      Tipo de Acuerdo
                    </span>
                    <select
                      value={proposalType}
                      onChange={(e) =>
                        setProposalType(e.target.value as DiplomaticProposalType)
                      }
                      className="w-full rounded-lg border border-slate-700 bg-[#040812] px-2.5 py-1.5 text-[11px] text-slate-100 outline-none focus:border-emerald-400"
                    >
                      {(Object.keys(PROPOSAL_TYPE_LABELS) as DiplomaticProposalType[]).map(
                        (pt) => (
                          <option key={pt} value={pt}>
                            {PROPOSAL_TYPE_LABELS[pt].label}
                          </option>
                        )
                      )}
                    </select>
                  </label>
                </div>

                <div className="text-[11px] text-slate-400">
                  {PROPOSAL_TYPE_LABELS[proposalType].description}
                </div>

                <div className="space-y-2.5 border-t border-slate-800/80 pt-3">
                  <label className="block space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-300">Oferta en Au-Q</span>
                      <span className="font-mono text-amber-300 tabular-nums">
                        {offerAuQ} / {Math.round(mcdaInput.resources.auQ)} disp.
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={Math.max(150, Math.min(400, Math.round(mcdaInput.resources.auQ)))}
                      step={5}
                      value={offerAuQ}
                      onChange={(e) => setOfferAuQ(Number(e.target.value))}
                      className="w-full accent-amber-400 cursor-pointer"
                    />
                  </label>

                  <div className="grid grid-cols-2 gap-2">
                    <label className="space-y-1">
                      <span className="text-[10px] text-slate-400">Recurso Ofrecido</span>
                      <select
                        value={offerResourceKey}
                        onChange={(e) =>
                          setOfferResourceKey(e.target.value as ScientificResourceKey)
                        }
                        className="w-full rounded-lg border border-slate-700 bg-[#040812] px-2 py-1.5 text-[11px] text-slate-100 outline-none"
                      >
                        {RESOURCE_SPECS.filter((r) => r.key !== 'auQ').map((r) => (
                          <option key={r.key} value={r.key}>
                            {r.label} ({Math.round(mcdaInput.resources[r.key] ?? 0)})
                            {activeKingdom.preferredResources.includes(r.key)
                              ? ' · Afín'
                              : ''}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="space-y-1">
                      <span className="text-[10px] text-slate-400">
                        Cantidad ({offerResourceAmount})
                      </span>
                      <input
                        type="range"
                        min={0}
                        max={Math.max(
                          60,
                          Math.min(250, Math.round(mcdaInput.resources[offerResourceKey] ?? 0))
                        )}
                        step={5}
                        value={offerResourceAmount}
                        onChange={(e) => setOfferResourceAmount(Number(e.target.value))}
                        className="mt-2 w-full accent-cyan-400 cursor-pointer"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <label className="space-y-1">
                      <div className="flex justify-between text-[10px] text-slate-400">
                        <span>Dones cedidos</span>
                        <span className="font-mono text-violet-300 tabular-nums">
                          {offerDones}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={Math.max(60, Math.min(200, Math.round(mcdaInput.donesBalance)))}
                        step={5}
                        value={offerDones}
                        onChange={(e) => setOfferDones(Number(e.target.value))}
                        className="w-full accent-violet-400 cursor-pointer"
                      />
                    </label>

                    <label className="space-y-1">
                      <div className="flex justify-between text-[10px] text-slate-400">
                        <span>Rebaja de Peaje</span>
                        <span className="font-mono text-emerald-300 tabular-nums">
                          {tariffDiscountPct}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={30}
                        step={5}
                        value={tariffDiscountPct}
                        onChange={(e) => setTariffDiscountPct(Number(e.target.value))}
                        className="w-full accent-emerald-400 cursor-pointer"
                      />
                    </label>
                  </div>

                  <label className="flex items-center gap-2 pt-1 text-[11px] text-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={escortGuarantee}
                      onChange={(e) => setEscortGuarantee(e.target.checked)}
                      className="accent-emerald-400"
                    />
                    <span>Incluir garantía de escolta militar en rutas (+11% aceptación)</span>
                  </label>
                </div>
              </section>

              {/* Right: Predictive Simulation Readout */}
              <section className="flex flex-col justify-between space-y-3 rounded-xl border border-slate-800 bg-[#050b18] p-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-xs font-bold text-cyan-200">
                      Simulación Predictiva del Acuerdo
                    </span>
                    <span
                      className={`font-mono text-sm font-bold tabular-nums ${
                        negotiationPreview.acceptanceProbabilityPct >= 72
                          ? 'text-emerald-300'
                          : negotiationPreview.acceptanceProbabilityPct >= 44
                            ? 'text-amber-300'
                            : 'text-rose-300'
                      }`}
                    >
                      {negotiationPreview.acceptanceProbabilityPct}% ·{' '}
                      {negotiationPreview.verdictLabel}
                    </span>
                  </div>

                  <div className="h-2 w-full overflow-hidden rounded-sm bg-slate-800">
                    <div
                      className={`h-full transition-all duration-200 ${
                        negotiationPreview.acceptanceProbabilityPct >= 72
                          ? 'bg-emerald-400'
                          : negotiationPreview.acceptanceProbabilityPct >= 44
                            ? 'bg-amber-400'
                            : 'bg-rose-500'
                      }`}
                      style={{
                        width: `${negotiationPreview.acceptanceProbabilityPct}%`,
                      }}
                    />
                  </div>

                  <p className="text-[11px] leading-relaxed text-slate-300">
                    {negotiationPreview.kingdomMotivation}
                  </p>

                  <div className="grid grid-cols-3 gap-2 border-y border-slate-800 py-2.5 font-mono text-[10px] tabular-nums">
                    <div>
                      <div className="font-sans text-slate-400">Eficiencia Costo</div>
                      <div className="mt-0.5 text-xs font-bold text-amber-300">
                        {negotiationPreview.criteriaImpact.resourceCostRating}/100
                      </div>
                    </div>
                    <div>
                      <div className="font-sans text-slate-400">Alivio Defensivo</div>
                      <div className="mt-0.5 text-xs font-bold text-rose-300">
                        -{negotiationPreview.estimatedDefenseReductionPct}% riesgo
                      </div>
                    </div>
                    <div>
                      <div className="font-sans text-slate-400">Retorno Comercial</div>
                      <div className="mt-0.5 text-xs font-bold text-emerald-300">
                        +{negotiationPreview.estimatedTradeIncomeAuQ} Au-Q
                      </div>
                    </div>
                  </div>

                  <div className="rounded-lg border border-slate-800 bg-[#040914] p-2.5 text-[11px]">
                    <div className="font-semibold text-cyan-200">
                      {negotiationPreview.counterOfferSuggestion.label}
                    </div>
                    {negotiationPreview.acceptanceProbabilityPct < 78 && (
                      <button
                        type="button"
                        onClick={() => {
                          setOfferAuQ(
                            Math.min(
                              Math.round(mcdaInput.resources.auQ),
                              negotiationPreview.counterOfferSuggestion.recommendedAuQ
                            )
                          );
                          setOfferResourceAmount(
                            Math.min(
                              Math.round(mcdaInput.resources[offerResourceKey] ?? 0),
                              negotiationPreview.counterOfferSuggestion
                                .recommendedResourceAmount
                            )
                          );
                          setOfferDones(
                            Math.min(
                              Math.round(mcdaInput.donesBalance),
                              negotiationPreview.counterOfferSuggestion.recommendedDones
                            )
                          );
                        }}
                        className="mt-2 rounded-md border border-cyan-500/60 bg-cyan-950/75 px-2.5 py-1 text-[10px] font-semibold text-cyan-100 hover:bg-cyan-900 cursor-pointer whitespace-nowrap"
                      >
                        Aplicar Contrapropuesta Óptima
                      </button>
                    )}
                  </div>
                </div>

                <div className="space-y-2 pt-2">
                  {lastNegOutcome && (
                    <div
                      className={`rounded-lg border px-3 py-2 text-[11px] ${
                        lastNegOutcome.ok
                          ? 'border-emerald-500/55 bg-emerald-950/50 text-emerald-200'
                          : 'border-rose-500/55 bg-rose-950/50 text-rose-200'
                      }`}
                    >
                      {lastNegOutcome.message}
                    </div>
                  )}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={!canPayNegotiation}
                      onClick={handleSubmitNegotiation}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-emerald-400/80 bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-600 disabled:opacity-45 cursor-pointer whitespace-nowrap"
                    >
                      <Handshake className="h-4 w-4" />
                      <span>
                        {canPayNegotiation
                          ? 'Enviar Propuesta Formal'
                          : 'Recursos Insuficientes'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onSendComplexOrderToLive(
                          `Simula y negocia un ${PROPOSAL_TYPE_LABELS[proposalType].label} con ${activeKingdom.name} ofreciendo ${offerAuQ} Au-Q y ${offerResourceAmount} de ${offerResourceKey}`
                        )
                      }
                      className="flex items-center gap-1.5 rounded-lg border border-cyan-500/65 bg-cyan-950/80 px-3 py-2 text-[11px] font-semibold text-cyan-100 hover:bg-cyan-900 cursor-pointer whitespace-nowrap"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Ejecutar con Live</span>
                    </button>
                  </div>
                </div>
              </section>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: AUTOMATIC WORLD EVENT DIGEST & PREDICTIVE BRIEFING */}
      {subTab === 'resumen' && (
        <div className="space-y-4">
          <section className="rounded-xl border border-slate-800 bg-[#050b18] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-amber-300 shrink-0" />
                <span className="font-display text-xs font-bold text-amber-200">
                  Resumen Automático de Cambios en el Mundo · {autoDigest.generatedAt}
                </span>
              </div>
              <button
                type="button"
                disabled={aiBriefingLoading}
                onClick={onRequestAiBriefing}
                className="flex items-center gap-1.5 rounded-lg border border-cyan-400/75 bg-cyan-800/85 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-cyan-700 disabled:opacity-50 cursor-pointer whitespace-nowrap"
              >
                {aiBriefingLoading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <TrendingUp className="h-3.5 w-3.5" />
                )}
                <span>Analizar con Gemini IA</span>
              </button>
            </div>

            <div className="text-xs font-semibold text-white">{autoDigest.headline}</div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5 border-t border-slate-800/80 pt-2">
                <div className="text-[10px] font-semibold uppercase tracking-wide text-cyan-300">
                  Cambios Clave Detectados
                </div>
                <ul className="space-y-1 text-[11px] text-slate-300">
                  {autoDigest.keyChanges.map((item, i) => (
                    <li key={i}>• {item}</li>
                  ))}
                </ul>
              </div>

              <div className="space-y-1.5 border-t border-slate-800/80 pt-2">
                <div className="text-[10px] font-semibold uppercase tracking-wide text-rose-300">
                  Riesgos Emergentes y Predicción
                </div>
                <ul className="space-y-1 text-[11px] text-slate-300">
                  {autoDigest.emergingRisks.map((item, i) => (
                    <li key={i}>• {item}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-2.5 text-[11px]">
              <span className="text-emerald-200">
                <strong className="text-emerald-300">Recomendación directa:</strong>{' '}
                {autoDigest.topRecommendation}
              </span>
              <button
                type="button"
                onClick={() => onSendComplexOrderToLive(autoDigest.topRecommendation)}
                className="rounded-md border border-emerald-500/60 bg-emerald-950/80 px-2.5 py-1 text-[10px] font-semibold text-emerald-100 hover:bg-emerald-900 cursor-pointer whitespace-nowrap"
              >
                Ordenar a Gemini Live
              </button>
            </div>

            {aiBriefingError && (
              <div className="rounded-lg border border-rose-500/50 bg-rose-950/50 px-3 py-2 text-[11px] text-rose-200">
                {aiBriefingError}
              </div>
            )}

            {aiBriefing && (
              <div className="space-y-2 rounded-xl border border-cyan-500/45 bg-[#071225] p-3 text-[11px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display font-bold text-cyan-200">
                    Informe Predictivo Gemini IA
                  </span>
                  <span className="font-mono text-[10px] uppercase text-amber-300">
                    Riesgo {aiBriefing.riskLevel}
                  </span>
                </div>
                <p className="text-slate-200 leading-relaxed">
                  {aiBriefing.executiveSummary}
                </p>
                <p className="text-cyan-200/90 leading-relaxed">
                  <strong className="text-cyan-300">Tendencia:</strong>{' '}
                  {aiBriefing.predictiveOutlook}
                </p>
                <p className="text-emerald-200/90 leading-relaxed">
                  <strong className="text-emerald-300">Consejo diplomático:</strong>{' '}
                  {aiBriefing.diplomaticTip}
                </p>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-2">
                  <span className="text-amber-200">
                    Orden sugerida: &ldquo;{aiBriefing.recommendedComplexOrder}&rdquo;
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onSendComplexOrderToLive(aiBriefing.recommendedComplexOrder)
                    }
                    className="rounded-md border border-cyan-400/75 bg-cyan-800 px-2.5 py-1 text-[10px] font-semibold text-white hover:bg-cyan-700 cursor-pointer whitespace-nowrap"
                  >
                    Ejecutar Orden Compleja
                  </button>
                </div>
              </div>
            )}
          </section>

          <section className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-display text-xs font-bold text-slate-200">
                Bitácora Cronológica de Eventos Clave
              </span>
              <span className="font-mono text-[10px] text-slate-400 tabular-nums">
                {keyEvents.length} eventos
              </span>
            </div>

            {keyEvents.length === 0 ? (
              <div className="rounded-xl border border-slate-800 bg-[#050b18] p-4 text-center text-[11px] text-slate-400">
                Aún no se registran eventos críticos recientes. A medida que ocurran tratados, interceptaciones, construcciones o cambios de estadio aparecerán aquí automáticamente.
              </div>
            ) : (
              <div className="sci-scroll max-h-[280px] divide-y divide-slate-800/80 overflow-y-auto rounded-xl border border-slate-800 bg-[#050b18]">
                {keyEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="flex flex-wrap items-start justify-between gap-2 px-3.5 py-2.5 text-[11px]"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        {ev.severity === 'alta' ? (
                          <AlertTriangle className="h-3.5 w-3.5 text-rose-400 shrink-0" />
                        ) : (
                          <Shield className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                        )}
                        <span className="font-semibold text-white">{ev.title}</span>
                        <span className="font-mono text-[10px] text-slate-400 tabular-nums">
                          {ev.ts} · {ev.category}
                        </span>
                      </div>
                      <div className="mt-0.5 text-slate-300">{ev.detail}</div>
                      <div className="mt-0.5 text-[10px] text-amber-200/90">
                        Impacto: {ev.impactSummary}
                      </div>
                    </div>

                    {typeof ev.x === 'number' && typeof ev.z === 'number' && (
                      <button
                        type="button"
                        onClick={() => onTeleportTo(ev.x!, ev.z!)}
                        className="flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-[10px] text-cyan-200 hover:border-cyan-400 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Compass className="h-3 w-3" />
                        <span>Ir ({ev.x}, {ev.z})</span>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

import { useState } from 'react';
import {
  BrainCircuit,
  Compass,
  Droplets,
  Flame,
  Handshake,
  Shield,
  Sparkles,
  Swords,
  Users,
  X,
} from 'lucide-react';
import {
  COUNCIL_ORACLES,
  CouncilBankKey,
  CouncilDonRanks,
  CouncilMessageEntry,
  CouncilStadiumBonuses,
  FallenNodeSnapshot,
  REINCARNATION_DONES_COST,
  REINCARNATION_FOUNTAINS,
  REINCARNATION_MIN_ALLIES,
  REINCARNATION_ORICALCO_COST,
  VendettaCycleRecord,
  computeGlobalConflictState,
  getCouncilMood,
} from '../utils/consejoReincarnation';

export type ReincarnationCouncilTab = 'fuentes' | 'rencor' | 'consejo';

interface ReincarnationCouncilModalProps {
  initialTab: ReincarnationCouncilTab;
  initialFountainId?: string;
  fallenNodes: FallenNodeSnapshot[];
  aliveAlliesCount: number;
  availableDones: number;
  orichalcumAvailable: number;
  unlimitedEconomy?: boolean;
  kingdomsCount: number;
  vendettas: VendettaCycleRecord[];
  councilRanks: CouncilDonRanks;
  councilBonuses: CouncilStadiumBonuses;
  councilLogs: CouncilMessageEntry[];
  onClose: () => void;
  onTeleportTo: (x: number, z: number) => void;
  onReincarnateNode: (fallenId: string, fountainId: string) => void;
  onPursueVengeance: (vendettaId: string) => void;
  onBreakGrudge: (vendettaId: string) => void;
  onConsultOracle: (bankKey: CouncilBankKey) => void;
  onDeliverDonToOracle: (bankKey: CouncilBankKey) => void;
}

export function ReincarnationCouncilModal({
  initialTab,
  initialFountainId,
  fallenNodes,
  aliveAlliesCount,
  availableDones,
  orichalcumAvailable,
  unlimitedEconomy = false,
  kingdomsCount,
  vendettas,
  councilRanks,
  councilBonuses,
  councilLogs,
  onClose,
  onTeleportTo,
  onReincarnateNode,
  onPursueVengeance,
  onBreakGrudge,
  onConsultOracle,
  onDeliverDonToOracle,
}: ReincarnationCouncilModalProps) {
  const [tab, setTab] = useState<ReincarnationCouncilTab>(initialTab);
  const [selectedFountainId, setSelectedFountainId] = useState<string>(
    initialFountainId ?? REINCARNATION_FOUNTAINS[0].id
  );

  const unresolvedVendettas = vendettas.filter((v) => v.status !== 'perdonada');
  const conflict = computeGlobalConflictState(
    vendettas,
    fallenNodes.length,
    kingdomsCount
  );

  const hasEnoughAllies = aliveAlliesCount >= REINCARNATION_MIN_ALLIES;
  const hasEnoughOri =
    unlimitedEconomy || orichalcumAvailable >= REINCARNATION_ORICALCO_COST;
  const hasEnoughDones = availableDones >= REINCARNATION_DONES_COST;
  const canInvokeReincarnation =
    hasEnoughAllies && hasEnoughOri && hasEnoughDones;

  const selectedFountain =
    REINCARNATION_FOUNTAINS.find((f) => f.id === selectedFountainId) ??
    REINCARNATION_FOUNTAINS[0];

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#02050e]/90 p-0 sm:p-4 font-mono text-slate-100">
      <div className="mobile-sheet-surface animate-mobile-sheet flex max-h-[92dvh] sm:max-h-[94dvh] w-full max-w-full sm:max-w-[min(64rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-t-3xl sm:rounded-2xl border-t sm:border border-cyan-500/45 bg-[#060c1a] pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-2xl">
        <div className="flex sm:hidden justify-center pt-2 pb-1">
          <span className="h-1 w-11 rounded-full bg-slate-600/85" aria-hidden="true" />
        </div>
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-5 py-3.5">
          <div>
            <h2 className="text-base font-bold text-slate-100">
              Fuentes de la Reencarnación y Consejo de las Cinco IAs
            </h2>
            <p className="mt-0.5 text-[11px] text-slate-400">
              Aliados vivos: <span className="text-emerald-300 tabular-nums">{aliveAlliesCount}</span>
              {' · '}
              Oricalco: <span className="text-cyan-300 tabular-nums">{unlimitedEconomy ? '∞' : orichalcumAvailable}</span>
              {' · '}
              Dones disponibles: <span className="text-amber-300 tabular-nums">{availableDones}</span>
              {' · '}
              Caídos: <span className="text-rose-300 tabular-nums">{fallenNodes.length}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana"
            className="flex min-h-[38px] items-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-cyan-400 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
            <span>Cerrar</span>
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-800 bg-[#050914] px-5 py-2.5">
          <button
            type="button"
            onClick={() => setTab('fuentes')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
              tab === 'fuentes'
                ? 'bg-cyan-600 text-white'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Droplets className="h-3.5 w-3.5" />
            <span>Fuentes de Reencarnación ({fallenNodes.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('rencor')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
              tab === 'rencor'
                ? 'bg-rose-600 text-white'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Flame className="h-3.5 w-3.5" />
            <span>Venganza y Alianzas ({unresolvedVendettas.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('consejo')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
              tab === 'consejo'
                ? 'bg-violet-600 text-white'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <BrainCircuit className="h-3.5 w-3.5" />
            <span>Consejo de IAs y Dones ({councilBonuses.totalDonesDelivered})</span>
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="sci-scroll flex-1 overflow-y-auto p-5">
          {tab === 'fuentes' && (
            <div className="flex flex-col gap-5">
              {/* Ritual Requirements Summary */}
              <div className="rounded-lg border border-cyan-500/35 bg-[#081226] p-4">
                <div className="text-xs font-bold text-cyan-200">
                  Protocolo de Invocación en Fuente de la Reencarnación
                </div>
                <p className="mt-1 text-[11px] text-slate-300 leading-relaxed">
                  Los nodos caídos aparecen lejos de su muerte anterior solo cuando son invocados en conjunto por al menos {REINCARNATION_MIN_ALLIES} aliados vivos, ofrendando {REINCARNATION_ORICALCO_COST} de Oricalco y {REINCARNATION_DONES_COST} Dones (1 Don por cada nodo invocador). Al renacer sabrán exactamente quién los asesinó.
                </p>
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3 text-[11px] tabular-nums">
                  <div
                    className={`rounded border px-3 py-2 ${
                      hasEnoughAllies
                        ? 'border-emerald-500/50 bg-emerald-950/25 text-emerald-200'
                        : 'border-rose-500/50 bg-rose-950/25 text-rose-200'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-bold">
                      <Users className="h-3.5 w-3.5" />
                      <span>Aliados en conjunto: {aliveAlliesCount}/{REINCARNATION_MIN_ALLIES}</span>
                    </div>
                  </div>
                  <div
                    className={`rounded border px-3 py-2 ${
                      hasEnoughOri
                        ? 'border-emerald-500/50 bg-emerald-950/25 text-emerald-200'
                        : 'border-rose-500/50 bg-rose-950/25 text-rose-200'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-bold">
                      <Shield className="h-3.5 w-3.5" />
                      <span>Oricalco: {unlimitedEconomy ? '∞' : orichalcumAvailable}/{REINCARNATION_ORICALCO_COST}</span>
                    </div>
                  </div>
                  <div
                    className={`rounded border px-3 py-2 ${
                      hasEnoughDones
                        ? 'border-emerald-500/50 bg-emerald-950/25 text-emerald-200'
                        : 'border-rose-500/50 bg-rose-950/25 text-rose-200'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-bold">
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Dones (1×3): {availableDones}/{REINCARNATION_DONES_COST}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Target Fountain Selector */}
              <div>
                <div className="mb-2 text-xs font-bold text-slate-200">
                  1. Seleccionar Fuente de Destino (Garantiza reaparición lejana)
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {REINCARNATION_FOUNTAINS.map((f) => {
                    const active = selectedFountain.id === f.id;
                    return (
                      <div
                        key={f.id}
                        className={`flex flex-col justify-between gap-2 rounded-lg border p-3 text-[11px] ${
                          active
                            ? 'border-cyan-400 bg-[#0c1b36]'
                            : 'border-slate-800 bg-[#050a16]'
                        }`}
                      >
                        <div>
                          <div className="font-bold" style={{ color: f.accentCss }}>
                            {f.name}
                          </div>
                          <div className="mt-0.5 text-[10px] text-slate-400">
                            {f.subtitle} · ({f.x}, {f.z})
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedFountainId(f.id)}
                            className={`flex-1 rounded border px-2 py-1 text-[10px] font-bold whitespace-nowrap cursor-pointer ${
                              active
                                ? 'border-cyan-400 bg-cyan-600 text-white'
                                : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-cyan-500'
                            }`}
                          >
                            {active ? 'Fuente Elegida' : 'Elegir Fuente'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onTeleportTo(f.x, f.z);
                              onClose();
                            }}
                            className="flex items-center gap-1 rounded border border-slate-700 bg-slate-900 px-2 py-1 text-[10px] text-slate-200 hover:border-cyan-400 whitespace-nowrap cursor-pointer"
                          >
                            <Compass className="h-3 w-3" />
                            <span>Ir</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Fallen Nodes List */}
              <div>
                <div className="mb-2 text-xs font-bold text-slate-200">
                  2. Nodos Eliminados Esperando Invocación ({fallenNodes.length})
                </div>
                {fallenNodes.length === 0 ? (
                  <div className="rounded-lg border border-slate-800 bg-[#050a16] p-4 text-xs text-slate-400">
                    Ningún nodo caído espera reencarnación en este momento. Cuando un nodo muera en combate o en un Estadio, aparecerá aquí junto al registro de quién lo asesinó.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
                    {fallenNodes.map((fn) => {
                      const distToFountain = Math.round(
                        Math.hypot(
                          selectedFountain.x - fn.deathX,
                          selectedFountain.z - fn.deathZ
                        )
                      );
                      return (
                        <div
                          key={fn.id}
                          className="flex flex-col justify-between gap-2.5 rounded-lg border border-rose-500/40 bg-[#120710] p-3.5 text-xs"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-bold text-rose-200">
                                {fn.name} #{fn.cardNumber}
                              </span>
                              <span className="text-[10px] text-slate-400 tabular-nums">
                                {fn.diedAtLabel} · Ciclo {fn.reincarnationCount + 1}
                              </span>
                            </div>
                            <div className="mt-1 text-[11px] text-slate-300">
                              {fn.profession} · {fn.kingdomName ?? 'Independiente'} · Murió en ({fn.deathX}, {fn.deathZ})
                            </div>
                            <div className="mt-1.5 text-[11px] text-amber-200">
                              Asesinado por: <strong className="text-rose-300">{fn.killerName}</strong> ({fn.killerKingdomName})
                            </div>
                            <div className="mt-1 text-[10px] text-cyan-300 tabular-nums">
                              Distancia desde muerte a {selectedFountain.name}: {Math.max(420, distToFountain)}m
                            </div>
                          </div>

                          <button
                            type="button"
                            disabled={!canInvokeReincarnation}
                            onClick={() =>
                              onReincarnateNode(fn.id, selectedFountain.id)
                            }
                            className="flex items-center justify-center gap-1.5 rounded-lg border border-cyan-400/75 bg-cyan-900/80 px-3 py-2 text-[11px] font-bold text-white hover:bg-cyan-800 disabled:border-slate-700 disabled:bg-slate-900 disabled:text-slate-500 whitespace-nowrap cursor-pointer disabled:cursor-not-allowed"
                          >
                            <Droplets className="h-3.5 w-3.5" />
                            <span>
                              {canInvokeReincarnation
                                ? `Invocar (3 Aliados · 100 Ori · 3 Dones)`
                                : !hasEnoughAllies
                                  ? `Faltan aliados vivos (${aliveAlliesCount}/3)`
                                  : `Faltan Dones recolectados (${availableDones}/3)`}
                            </span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'rencor' && (
            <div className="flex flex-col gap-5">
              {/* Global Conflict Status */}
              <div className="rounded-lg border border-slate-700 bg-[#090f1e] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-100">
                    Presión de Conflictos Globales entre Reinos
                  </span>
                  <span
                    className="text-xs font-bold tabular-nums"
                    style={{ color: conflict.colorCss }}
                  >
                    {conflict.label} · {conflict.conflictPct}%
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded bg-slate-800">
                  <div
                    className="h-full transition-all"
                    style={{
                      width: `${conflict.conflictPct}%`,
                      backgroundColor: conflict.colorCss,
                    }}
                  />
                </div>
                <p className="mt-2.5 text-[11px] text-slate-300 leading-relaxed">
                  {conflict.warningText}
                </p>
              </div>

              {/* Vendettas & Breaking the Grudge */}
              <div>
                <div className="mb-2 text-xs font-bold text-slate-200">
                  Registro de Asesinatos, Venganzas y Pactos de Tregua ({vendettas.length})
                </div>
                {vendettas.length === 0 ? (
                  <div className="rounded-lg border border-slate-800 bg-[#050a16] p-4 text-xs text-slate-400">
                    Aún no existen ciclos activos de venganza. Cuando un nodo reencarne en una Fuente sabrá quién lo eliminó y podrás decidir si cobrar venganza o romper el rencor.
                  </div>
                ) : (
                  <div className="flex flex-col gap-2.5">
                    {vendettas.map((vd) => {
                      const resolved = vd.status === 'perdonada';
                      return (
                        <div
                          key={vd.id}
                          className={`flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3.5 text-xs ${
                            resolved
                              ? 'border-emerald-500/45 bg-emerald-950/15'
                              : 'border-amber-500/45 bg-[#140c08]'
                          }`}
                        >
                          <div className="min-w-[260px] flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-bold text-slate-100">
                                {vd.victimName} ({vd.victimKingdomName})
                              </span>
                              <span className="text-slate-500">↔</span>
                              <span className="font-bold text-rose-300">
                                {vd.killerName} ({vd.killerKingdomName})
                              </span>
                              <span className="text-[10px] text-slate-400 tabular-nums">
                                · Ciclo #{vd.cycleCount} · {vd.updatedAtLabel}
                              </span>
                            </div>
                            <p className="mt-1 text-[11px] text-slate-300">
                              {resolved
                                ? `Rencor roto: alianza sellada para ahorrar Oricalco y Dones frente a conflictos globales.`
                                : `Renació en ${vd.reincarnatedAt.fountainName} (${vd.reincarnatedAt.x}, ${vd.reincarnatedAt.z}). Sabe quién lo mató; extender la guerra multiplicará las bajas en ambos bandos.`}
                            </p>
                          </div>

                          {!resolved ? (
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => onPursueVengeance(vd.id)}
                                className="flex items-center gap-1.5 rounded-lg border border-rose-500/75 bg-rose-950/85 px-3 py-1.5 text-[11px] font-bold text-rose-100 hover:bg-rose-900 whitespace-nowrap cursor-pointer"
                              >
                                <Swords className="h-3.5 w-3.5" />
                                <span>Cobrar Venganza</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => onBreakGrudge(vd.id)}
                                className="flex items-center gap-1.5 rounded-lg border border-emerald-400/75 bg-emerald-950/85 px-3 py-1.5 text-[11px] font-bold text-emerald-100 hover:bg-emerald-900 whitespace-nowrap cursor-pointer"
                              >
                                <Handshake className="h-3.5 w-3.5" />
                                <span>Romper Rencor y Aliar</span>
                              </button>
                            </div>
                          ) : (
                            <span className="text-[11px] font-bold text-emerald-300 whitespace-nowrap">
                              Alianza Activa
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'consejo' && (
            <div className="flex flex-col gap-5">
              {/* Active Stadium Buff Summary from Delivered Dones */}
              <div className="rounded-lg border border-violet-500/45 bg-[#0c081d] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-violet-200">
                    Potenciación de Batallas en Estadios mediante Dones Entregados al Consejo
                  </span>
                  <span className="text-xs font-bold text-amber-300 tabular-nums">
                    Dones disponibles: {availableDones} · Entregados: {councilBonuses.totalDonesDelivered}
                  </span>
                </div>
                <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-5 text-[11px] tabular-nums">
                  <div className="rounded border border-slate-800 bg-[#060916] px-2.5 py-1.5">
                    <div className="text-[10px] text-slate-400">Ataque Estadios</div>
                    <div className="font-bold text-rose-300">
                      +{Math.round((councilBonuses.attackMul - 1) * 100)}%
                    </div>
                  </div>
                  <div className="rounded border border-slate-800 bg-[#060916] px-2.5 py-1.5">
                    <div className="text-[10px] text-slate-400">Arma [2] / CD</div>
                    <div className="font-bold text-cyan-300">
                      +{Math.round((councilBonuses.weaponDmgMul - 1) * 100)}%
                    </div>
                  </div>
                  <div className="rounded border border-slate-800 bg-[#060916] px-2.5 py-1.5">
                    <div className="text-[10px] text-slate-400">Guardia [3]</div>
                    <div className="font-bold text-slate-200">
                      +{Math.round(councilBonuses.guardMitBonus * 100)}% Mitig.
                    </div>
                  </div>
                  <div className="rounded border border-slate-800 bg-[#060916] px-2.5 py-1.5">
                    <div className="text-[10px] text-slate-400">Regeneración</div>
                    <div className="font-bold text-emerald-300">
                      +{councilBonuses.regenPerSec} HP/s
                    </div>
                  </div>
                  <div className="rounded border border-slate-800 bg-[#060916] px-2.5 py-1.5">
                    <div className="text-[10px] text-slate-400">Pulso [4] y Botín</div>
                    <div className="font-bold text-amber-300">
                      +{Math.round((councilBonuses.pulseDmgMul - 1) * 100)}%
                    </div>
                  </div>
                </div>
              </div>

              {/* The 5 Bank AI Oracles */}
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {COUNCIL_ORACLES.map((oracle) => {
                  const rank = councilRanks[oracle.key] ?? 0;
                  const mood = getCouncilMood(
                    oracle.key,
                    rank,
                    unresolvedVendettas.length
                  );
                  const logs = councilLogs
                    .filter((l) => l.bankKey === oracle.key)
                    .slice(0, 3);
                  return (
                    <div
                      key={oracle.key}
                      className="flex flex-col justify-between gap-3 rounded-lg border border-slate-800 bg-[#060a18] p-3.5 text-xs"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div
                              className="text-sm font-bold"
                              style={{ color: oracle.accentCss }}
                            >
                              {oracle.aiName} · {oracle.bankLabel}
                            </div>
                            <div className="text-[10px] text-slate-400">
                              {oracle.tagline} · Rango {rank}
                            </div>
                          </div>
                          <span
                            className="text-[10px] font-bold whitespace-nowrap"
                            style={{ color: mood.colorCss }}
                          >
                            {mood.label}
                          </span>
                        </div>

                        <div className="mt-2.5 rounded border border-slate-800/90 bg-[#040812] p-2.5">
                          <div className="text-[10px] font-bold text-amber-300">
                            {oracle.donAdviceTitle}
                          </div>
                          <p className="mt-1 text-[10px] text-slate-300 leading-relaxed">
                            {oracle.donAdviceBody}
                          </p>
                          <div className="mt-1.5 text-[10px] font-semibold text-emerald-300">
                            {oracle.stadiumBuffSummary}
                          </div>
                        </div>

                        <div className="mt-2 rounded border border-slate-800/80 bg-[#03060f] p-2 text-[10px] text-slate-300 space-y-1">
                          {logs.length === 0 ? (
                            <div className="italic text-slate-500">
                              Este oráculo aún aguarda tu primera consulta.
                            </div>
                          ) : (
                            logs.map((entry) => (
                              <div key={entry.id} className="leading-snug">
                                <span className="text-slate-500 tabular-nums">[{entry.ts}]</span>{' '}
                                {entry.message}
                              </div>
                            ))
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => onConsultOracle(oracle.key)}
                          className="flex-1 rounded-lg border border-violet-500/65 bg-violet-950/75 px-3 py-1.5 text-[11px] font-bold text-violet-100 hover:bg-violet-900 whitespace-nowrap cursor-pointer"
                        >
                          Consultar al Oráculo
                        </button>
                        <button
                          type="button"
                          disabled={availableDones < 1}
                          onClick={() => onDeliverDonToOracle(oracle.key)}
                          className="flex items-center gap-1 rounded-lg border border-amber-400/75 bg-amber-950/80 px-3 py-1.5 text-[11px] font-bold text-amber-100 hover:bg-amber-900 disabled:border-slate-700 disabled:bg-slate-900 disabled:text-slate-500 whitespace-nowrap cursor-pointer disabled:cursor-not-allowed"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          <span>Entregar 1 Don</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

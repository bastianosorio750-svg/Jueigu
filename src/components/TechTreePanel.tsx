import { useState } from 'react';
import { CheckCircle2, FlaskConical, Landmark, Lock, Sparkles } from 'lucide-react';
import {
  BANK_CATALOG,
  BankId,
  computeTechBonuses,
  TECH_TREE_CATALOG,
  TechAdvanceId,
  TechNodeSpec,
} from '../utils/techTree';

interface TechTreePanelProps {
  knowledgePoints: number;
  unlockedTech: TechAdvanceId[];
  onUnlockTech: (techId: TechAdvanceId) => void;
  weaponUpgradeLevel?: number;
  compact?: boolean;
}

const TIER_X: Record<1 | 2 | 3, number> = {
  1: 150,
  2: 450,
  3: 750,
};

const ROW_Y: Record<0 | 1 | 2, number> = {
  0: 74,
  1: 215,
  2: 356,
};

export function TechTreePanel({
  knowledgePoints,
  unlockedTech,
  onUnlockTech,
  weaponUpgradeLevel = 0,
  compact = false,
}: TechTreePanelProps) {
  const [bankFilter, setBankFilter] = useState<'all' | BankId>('all');
  const bonuses = computeTechBonuses(unlockedTech, weaponUpgradeLevel);
  const byId = new Map<TechAdvanceId, TechNodeSpec>(
    TECH_TREE_CATALOG.map((t) => [t.id, t])
  );

  const isUnlocked = (id: TechAdvanceId) => unlockedTech.includes(id);
  const prereqsMet = (node: TechNodeSpec) =>
    node.requires.every((req) => isUnlocked(req));

  return (
    <div className="flex flex-col gap-3 font-mono">
      {/* Encabezado y Conocimientos Recolectados */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-violet-500/40 bg-[#081022] p-2.5">
        <div className="flex items-center gap-2">
          <FlaskConical className="h-4 w-4 text-violet-300 shrink-0" />
          <div>
            <div className="text-xs font-bold text-slate-100">
              Bancos · Tecnologías de las Tres Potencias
            </div>
            <div className="text-[10px] text-slate-400">
              Explora y desbloquea avances de Banco Munddi, Banco Paz y Banco Fe con tus conocimientos.
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="flex items-center gap-1.5 rounded border border-violet-400/60 bg-violet-950/60 px-2.5 py-1 font-bold text-violet-200 tabular-nums">
            <Sparkles className="h-3.5 w-3.5 text-violet-300" />
            <span>Conocimientos: {knowledgePoints}</span>
          </span>
          <span className="rounded border border-slate-700 bg-[#040814] px-2 py-1 text-[11px] text-cyan-300 tabular-nums">
            {unlockedTech.length}/{TECH_TREE_CATALOG.length} avances
          </span>
        </div>
      </div>

      {/* Selector de Bancos y Filosofía Económica */}
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
          <button
            type="button"
            onClick={() => setBankFilter('all')}
            className={`rounded border px-2 py-1 font-semibold cursor-pointer ${
              bankFilter === 'all'
                ? 'border-cyan-400 bg-cyan-950/70 text-white'
                : 'border-slate-800 bg-[#040814] text-slate-300 hover:border-slate-600'
            }`}
          >
            Todos los Bancos ({TECH_TREE_CATALOG.length})
          </button>
          {BANK_CATALOG.map((bank) => {
            const active = bankFilter === bank.id;
            const bankUnlockedCount = TECH_TREE_CATALOG.filter(
              (t) => t.bankId === bank.id && isUnlocked(t.id)
            ).length;
            const bankTotal = TECH_TREE_CATALOG.filter(
              (t) => t.bankId === bank.id
            ).length;
            return (
              <button
                key={bank.id}
                type="button"
                onClick={() => setBankFilter(active ? 'all' : bank.id)}
                className={`flex items-center gap-1.5 rounded border px-2 py-1 font-semibold cursor-pointer ${
                  active
                    ? 'text-white'
                    : 'border-slate-800 bg-[#040814] text-slate-300 hover:border-slate-600'
                }`}
                style={
                  active
                    ? {
                        borderColor: bank.accentCss,
                        backgroundColor: `${bank.accentCss}24`,
                      }
                    : undefined
                }
              >
                <Landmark className="h-3 w-3" style={{ color: bank.accentCss }} />
                <span>{bank.name}</span>
                <span className="text-slate-400 tabular-nums">
                  ({bankUnlockedCount}/{bankTotal})
                </span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-1.5 md:grid-cols-3 text-[10px]">
          {BANK_CATALOG.map((bank) => {
            const highlighted = bankFilter === 'all' || bankFilter === bank.id;
            return (
              <div
                key={bank.id}
                className={`rounded border p-2 transition-opacity ${
                  highlighted
                    ? 'border-slate-700/80 bg-[#070f21]'
                    : 'border-slate-800/60 bg-[#040814] opacity-50'
                }`}
              >
                <div className="font-bold" style={{ color: bank.accentCss }}>
                  {bank.name}
                </div>
                <div className="mt-0.5 text-slate-300 leading-snug">
                  {bank.passiveSummary}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bonificaciones Activas */}
      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-6 text-[10px]">
        <div className="rounded border border-slate-800 bg-[#040814] px-2 py-1.5">
          <div className="text-slate-400">Cosecha</div>
          <div className="font-bold text-emerald-300 tabular-nums">
            +{Math.round((bonuses.gatherEfficiencyMul * bonuses.forestBonusMul - 1) * 100)}%
          </div>
        </div>
        <div className="rounded border border-slate-800 bg-[#040814] px-2 py-1.5">
          <div className="text-slate-400">Descubrimiento</div>
          <div className="font-bold text-cyan-300 tabular-nums">
            +{Math.round((bonuses.discoveryRadiusMul - 1) * 100)}% radio
          </div>
        </div>
        <div className="rounded border border-slate-800 bg-[#040814] px-2 py-1.5">
          <div className="text-slate-400">Costo Obras</div>
          <div className="font-bold text-amber-300 tabular-nums">
            -{Math.round((1 - bonuses.structureCostMul) * 100)}%
          </div>
        </div>
        <div className="rounded border border-slate-800 bg-[#040814] px-2 py-1.5">
          <div className="text-slate-400">Forja Armas</div>
          <div className="font-bold text-orange-300 tabular-nums">
            -{Math.round((1 - bonuses.forgingCostMul) * 100)}% min.
          </div>
        </div>
        <div className="rounded border border-slate-800 bg-[#040814] px-2 py-1.5">
          <div className="text-slate-400">Combate Guerrero</div>
          <div className="font-bold text-rose-300 tabular-nums">
            +{Math.round((bonuses.combatPowerMul - 1) * 100)}%
          </div>
        </div>
        <div className="rounded border border-slate-800 bg-[#040814] px-2 py-1.5">
          <div className="text-slate-400">Mercado / Pacto</div>
          <div className="font-bold text-violet-300 tabular-nums">
            +{Math.round((bonuses.marketBonusMul - 1) * 100)}% / +{bonuses.diplomacyAffinityBonus} alian.
          </div>
        </div>
      </div>

      {/* Grafo Visual por Niveles con Conectores SVG */}
      <div
        className={`relative overflow-x-auto rounded-lg border border-slate-800 bg-[#040814] ${
          compact ? 'p-2.5' : 'p-3.5'
        }`}
      >
        <div className="relative min-w-[680px]">
          {/* Encabezados de Nivel */}
          <div className="mb-2 grid grid-cols-3 gap-4 text-center text-[10px] font-bold tracking-wide text-slate-400">
            <div className="rounded border border-slate-800/80 bg-[#081022] py-1">
              Nivel 1 · Base Bancaria
            </div>
            <div className="rounded border border-slate-800/80 bg-[#081022] py-1">
              Nivel 2 · Especialización
            </div>
            <div className="rounded border border-slate-800/80 bg-[#081022] py-1">
              Nivel 3 · Cartas Maestras
            </div>
          </div>

          {/* Contenedor de Nodos + SVG */}
          <div className="relative">
            <svg
              viewBox="0 0 900 430"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              {TECH_TREE_CATALOG.flatMap((node) =>
                node.requires.map((reqId) => {
                  const parent = byId.get(reqId);
                  if (!parent) return null;
                  const x1 = TIER_X[parent.tier] + 95;
                  const y1 = ROW_Y[parent.row];
                  const x2 = TIER_X[node.tier] - 95;
                  const y2 = ROW_Y[node.row];
                  const mx = (x1 + x2) / 2;
                  const activeEdge = isUnlocked(parent.id) && isUnlocked(node.id);
                  const readyEdge = isUnlocked(parent.id) && !isUnlocked(node.id);
                  const stroke = activeEdge
                    ? '#34d399'
                    : readyEdge
                      ? '#fbbf24'
                      : '#334155';
                  return (
                    <path
                      key={`${parent.id}->${node.id}`}
                      d={`M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`}
                      fill="none"
                      stroke={stroke}
                      strokeWidth={activeEdge ? 3.5 : 2.2}
                      strokeDasharray={readyEdge ? '6 4' : undefined}
                      opacity={activeEdge ? 0.95 : readyEdge ? 0.85 : 0.65}
                    />
                  );
                })
              )}
            </svg>

            {/* Grid 3 columnas x 3 filas */}
            <div className="relative z-10 grid grid-cols-3 grid-rows-3 gap-x-6 gap-y-3">
              {TECH_TREE_CATALOG.map((node) => {
                const unlocked = isUnlocked(node.id);
                const ready = !unlocked && prereqsMet(node);
                const canAfford = ready && knowledgePoints >= node.costKnowledge;
                const matchesBank = bankFilter === 'all' || bankFilter === node.bankId;
                const colStart =
                  node.tier === 1
                    ? 'col-start-1'
                    : node.tier === 2
                      ? 'col-start-2'
                      : 'col-start-3';
                const rowStart =
                  node.row === 0
                    ? 'row-start-1'
                    : node.row === 1
                      ? 'row-start-2'
                      : 'row-start-3';

                return (
                  <div
                    key={node.id}
                    className={`${colStart} ${rowStart} flex flex-col justify-between gap-1.5 rounded-md border p-2.5 transition-all ${
                      unlocked
                        ? 'border-emerald-400/80 bg-emerald-950/35'
                        : ready
                          ? 'border-amber-400/70 bg-[#0b152a]'
                          : 'border-slate-800 bg-[#070d1d] opacity-75'
                    } ${matchesBank ? '' : 'opacity-35'}`}
                  >
                    <div className="flex items-start justify-between gap-1.5">
                      <div className="min-w-0">
                        <div
                          className="text-[10px] font-bold tracking-wide"
                          style={{ color: node.accentCss }}
                        >
                          {node.branchLabel}
                        </div>
                        <div className="text-[11px] font-bold text-slate-100 leading-tight">
                          {node.title}
                        </div>
                      </div>
                      <span
                        className={`shrink-0 rounded border px-1.5 py-0.5 text-[9px] font-bold tabular-nums ${
                          unlocked
                            ? 'border-emerald-400/70 bg-emerald-950/70 text-emerald-200'
                            : ready
                              ? 'border-amber-400/60 bg-amber-950/60 text-amber-200'
                              : 'border-slate-700 bg-[#040814] text-slate-400'
                        }`}
                      >
                        {unlocked ? 'Activo' : `${node.costKnowledge} Conoc.`}
                      </span>
                    </div>

                    <p className="text-[10px] leading-snug text-slate-300">
                      {node.effectSummary}
                    </p>

                    <div className="flex items-center justify-between gap-2 pt-0.5">
                      {unlocked ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-300">
                          <CheckCircle2 className="h-3 w-3" />
                          <span>Investigado</span>
                        </span>
                      ) : ready ? (
                        <button
                          type="button"
                          onClick={() => onUnlockTech(node.id)}
                          disabled={!canAfford}
                          className={`w-full rounded border px-2 py-1 text-[10px] font-bold transition-colors cursor-pointer ${
                            canAfford
                              ? 'border-cyan-400 bg-cyan-950/75 text-cyan-100 hover:bg-cyan-900'
                              : 'border-slate-700 bg-[#050b18] text-slate-400 cursor-not-allowed'
                          }`}
                        >
                          {canAfford
                            ? `Investigar (${node.costKnowledge} Conoc.)`
                            : `Requiere ${node.costKnowledge} Conocimiento(s)`}
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] text-slate-500">
                          <Lock className="h-3 w-3" />
                          <span>
                            Requiere:{' '}
                            {node.requires
                              .map((r) => byId.get(r)?.title ?? r)
                              .join(' + ')}
                          </span>
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

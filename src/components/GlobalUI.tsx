import { useMemo, useState } from 'react';
import {
  Compass,
  Crown,
  Globe,
  Handshake,
  Search,
  Shield,
  Sparkles,
  Swords,
  Trophy,
  Truck,
} from 'lucide-react';
import { BankId, getBankSpec } from '../utils/techTree';
import { ScientificResourceKey } from '../utils/quantumTech100';

export type KingdomPlayStyle =
  | 'Militar Expansivo'
  | 'Mercantil Recolector'
  | 'Fortificador Defensivo'
  | 'Equilibrado';

export type GlobalDiplomacyFilter =
  | 'todos'
  | 'aliados'
  | 'enemigos'
  | 'neutrales';

export interface GlobalKingdomEntry {
  id: string;
  name: string;
  kingId: string;
  kingName: string;
  bankId: BankId;
  accentCss: string;
  centerX: number;
  centerZ: number;
  wallRadius: number;
  wallSegments: number;
  wallExpansionTier: number;
  wallFortificationLevel: number;
  memberIds: string[];
  preferredResources: ScientificResourceKey[];
  claimedPoints: { id: string; label: string; x: number; z: number }[];
  attackPct: number;
  gatheringPct: number;
  playStyle: KingdomPlayStyle;
  kingdomScore: number;
}

export interface GlobalDiplomacyState {
  status: 'neutral' | 'paz' | 'guerra';
  updatedAt: string;
  warsDeclared: number;
  treatiesSigned: number;
}

export interface GlobalTopNodeEntry {
  id: string;
  name: string;
  cardNumber: number;
  kingdomName: string | null;
  accentCss: string;
  totalScore: number;
  combatWins: number;
  x: number;
  z: number;
}

export interface GlobalBankStandingEntry {
  bankId: BankId;
  name: string;
  accentCss: string;
  nodes: number;
  totalScore: number;
  wins: number;
}

interface GlobalUIProps {
  externalKingdoms: GlobalKingdomEntry[];
  playerKingdomScore: number;
  playerKingdomName: string | null;
  diplomacyMap: Record<string, GlobalDiplomacyState>;
  topNodes: GlobalTopNodeEntry[];
  bankStandings: GlobalBankStandingEntry[];
  onProposeTreaty: (
    kingdomId: string,
    kind: 'comercial' | 'paz' | 'guerra' | 'neutral'
  ) => void;
  onFocusCoords: (x: number, z: number, height?: number) => void;
  onSpawnNpcKingdoms: () => void;
  onConsolidateKingdom: () => void;
}

export function GlobalUI({
  externalKingdoms,
  playerKingdomScore,
  playerKingdomName,
  diplomacyMap,
  topNodes,
  bankStandings,
  onProposeTreaty,
  onFocusCoords,
  onSpawnNpcKingdoms,
  onConsolidateKingdom,
}: GlobalUIProps) {
  const [filter, setFilter] = useState<GlobalDiplomacyFilter>('todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [inspectedKingdomId, setInspectedKingdomId] = useState<string | null>(
    null
  );
  const [scoreView, setScoreView] = useState<'reinos' | 'nodos' | 'bancos'>(
    'reinos'
  );

  const counts = useMemo(() => {
    let allies = 0;
    let enemies = 0;
    let neutral = 0;
    for (const k of externalKingdoms) {
      const st = diplomacyMap[k.id]?.status ?? 'neutral';
      if (st === 'paz') allies += 1;
      else if (st === 'guerra') enemies += 1;
      else neutral += 1;
    }
    return {
      total: externalKingdoms.length,
      allies,
      enemies,
      neutral,
    };
  }, [externalKingdoms, diplomacyMap]);

  const sortedHighestKingdoms = useMemo(
    () =>
      [...externalKingdoms].sort((a, b) => b.kingdomScore - a.kingdomScore),
    [externalKingdoms]
  );

  const filteredKingdoms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sortedHighestKingdoms.filter((k) => {
      const st = diplomacyMap[k.id]?.status ?? 'neutral';
      if (filter === 'aliados' && st !== 'paz') return false;
      if (filter === 'enemigos' && st !== 'guerra') return false;
      if (filter === 'neutrales' && st !== 'neutral') return false;
      if (!q) return true;
      return (
        k.name.toLowerCase().includes(q) ||
        k.kingName.toLowerCase().includes(q) ||
        k.playStyle.toLowerCase().includes(q)
      );
    });
  }, [sortedHighestKingdoms, diplomacyMap, filter, searchQuery]);

  const inspectedKingdom = useMemo(
    () =>
      inspectedKingdomId
        ? externalKingdoms.find((k) => k.id === inspectedKingdomId) ?? null
        : null,
    [externalKingdoms, inspectedKingdomId]
  );

  const statusMeta = (status: 'neutral' | 'paz' | 'guerra') => {
    if (status === 'paz') {
      return {
        label: 'Aliado',
        textCls: 'text-emerald-300',
        borderCls: 'border-emerald-500/40',
      };
    }
    if (status === 'guerra') {
      return {
        label: 'Enemigo',
        textCls: 'text-rose-300',
        borderCls: 'border-rose-500/40',
      };
    }
    return {
      label: 'Neutral',
      textCls: 'text-slate-300',
      borderCls: 'border-slate-700',
    };
  };

  return (
    <div className="space-y-5 text-xs font-sans">
      {/* Header Summary */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800/80 pb-3.5">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 font-display text-sm font-bold text-amber-200">
            <Globe className="h-4 w-4 text-amber-300 shrink-0" />
            <span>Panorama Global · Reinos Externos y Puntuaciones</span>
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
            Por defecto solo ves el perfil superficial de cada reino (ataque, recolección y estilo). Presiona cualquier reino para revelar sus estadísticas completas o proponer tratados.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onSpawnNpcKingdoms}
            className="rounded-lg border border-amber-400/80 bg-amber-400 px-3 py-1.5 text-[11px] font-bold text-slate-950 hover:bg-amber-300 cursor-pointer whitespace-nowrap"
          >
            + Crear Reinos IA
          </button>
          <button
            type="button"
            onClick={onConsolidateKingdom}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-[11px] font-semibold text-slate-200 hover:border-amber-400 cursor-pointer whitespace-nowrap"
          >
            Consolidar (9 nodos)
          </button>
        </div>
      </div>

      {/* Highest Scores Panel */}
      <section className="rounded-xl border border-slate-800 bg-[#050b18] p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Trophy className="h-4 w-4 text-amber-300 shrink-0" />
            <span className="font-display text-xs font-bold text-amber-200">
              Puntuaciones Más Altas
            </span>
            <span className="font-mono text-[11px] text-emerald-300 tabular-nums">
              · {playerKingdomName ?? 'Mi Reino'}:{' '}
              {playerKingdomScore.toLocaleString('es-ES')} pts
            </span>
          </div>

          <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-[#040812] p-0.5 text-[10px] font-semibold">
            {(
              [
                ['reinos', 'Reinos'],
                ['nodos', 'Top Nodos'],
                ['bancos', 'Bancos'],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setScoreView(k)}
                className={`rounded-md px-2.5 py-1 cursor-pointer whitespace-nowrap ${
                  scoreView === k
                    ? 'bg-amber-600/85 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        {scoreView === 'reinos' && (
          <div className="overflow-x-auto">
            {sortedHighestKingdoms.length === 0 ? (
              <div className="py-2 text-[11px] text-slate-400">
                Aún no hay reinos externos puntuando en el mapa global.
              </div>
            ) : (
              <table className="w-full text-left text-[11px]">
                <thead className="border-b border-slate-800 text-[10px] uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="py-1.5 pr-2">#</th>
                    <th className="py-1.5 pr-2">Reino</th>
                    <th className="py-1.5 pr-2">Estilo</th>
                    <th className="py-1.5 pr-2 text-right">Atq / Rec</th>
                    <th className="py-1.5 text-right">Puntaje</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70 font-mono tabular-nums">
                  {sortedHighestKingdoms.slice(0, 5).map((k, idx) => {
                    const rel = diplomacyMap[k.id]?.status ?? 'neutral';
                    const meta = statusMeta(rel);
                    return (
                      <tr
                        key={k.id}
                        onClick={() =>
                          setInspectedKingdomId((cur) =>
                            cur === k.id ? null : k.id
                          )
                        }
                        className="hover:bg-slate-900/55 cursor-pointer"
                      >
                        <td className="py-1.5 pr-2 text-slate-400 font-bold">
                          {idx + 1}
                        </td>
                        <td className="py-1.5 pr-2 font-sans">
                          <span
                            className="font-semibold"
                            style={{ color: k.accentCss }}
                          >
                            {k.name}
                          </span>
                          <span className={`ml-2 text-[10px] ${meta.textCls}`}>
                            {meta.label}
                          </span>
                        </td>
                        <td className="py-1.5 pr-2 font-sans text-slate-300">
                          {k.playStyle}
                        </td>
                        <td className="py-1.5 pr-2 text-right text-slate-300">
                          <span className="text-rose-300">{k.attackPct}%</span>
                          {' / '}
                          <span className="text-emerald-300">
                            {k.gatheringPct}%
                          </span>
                        </td>
                        <td className="py-1.5 text-right font-bold text-amber-300">
                          {k.kingdomScore.toLocaleString('es-ES')}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}

        {scoreView === 'nodos' && (
          <div className="divide-y divide-slate-800/70">
            {topNodes.slice(0, 6).map((n, idx) => (
              <div
                key={n.id}
                className="flex items-center justify-between gap-2 py-1.5 text-[11px]"
              >
                <div className="min-w-0 truncate">
                  <span className="mr-2 font-mono font-bold text-slate-400 tabular-nums">
                    #{idx + 1}
                  </span>
                  <span className="font-semibold" style={{ color: n.accentCss }}>
                    {n.name}
                  </span>
                  <span className="ml-1.5 font-mono text-[10px] text-slate-400">
                    #{n.cardNumber} · {n.kingdomName ?? 'Independiente'}
                  </span>
                </div>
                <div className="flex shrink-0 items-center gap-2 font-mono tabular-nums">
                  <span className="text-rose-300">{n.combatWins} vic</span>
                  <span className="font-bold text-cyan-200">
                    {n.totalScore.toLocaleString('es-ES')} pts
                  </span>
                  <button
                    type="button"
                    onClick={() => onFocusCoords(n.x, n.z, 16)}
                    className="rounded border border-slate-700 bg-slate-900 px-2 py-0.5 text-[10px] text-cyan-200 hover:border-cyan-400 cursor-pointer"
                  >
                    Ver
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {scoreView === 'bancos' && (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {bankStandings.map((bs, idx) => (
              <div
                key={bs.bankId}
                className="rounded-lg border border-slate-800 bg-[#040914] px-3 py-2"
              >
                <div className="flex items-center justify-between text-[11px] font-semibold">
                  <span style={{ color: bs.accentCss }}>
                    #{idx + 1} {bs.name}
                  </span>
                  <span className="font-mono text-white tabular-nums">
                    {bs.totalScore.toLocaleString('es-ES')}
                  </span>
                </div>
                <div className="mt-1 font-mono text-[10px] text-slate-400 tabular-nums">
                  {bs.nodes} nodos · {bs.wins} victorias
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Filters & Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-800 bg-[#050b18] p-1">
          {(
            [
              ['todos', `Todos (${counts.total})`],
              ['aliados', `Aliados (${counts.allies})`],
              ['enemigos', `Enemigos (${counts.enemies})`],
              ['neutrales', `Neutrales (${counts.neutral})`],
            ] as const
          ).map(([fKey, fLbl]) => (
            <button
              key={fKey}
              type="button"
              onClick={() => setFilter(fKey)}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                filter === fKey
                  ? fKey === 'aliados'
                    ? 'bg-emerald-700 text-white'
                    : fKey === 'enemigos'
                      ? 'bg-rose-700 text-white'
                      : 'bg-cyan-700 text-white'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              {fLbl}
            </button>
          ))}
        </div>

        <label className="flex min-w-[180px] flex-1 items-center gap-2 rounded-lg border border-slate-700/90 bg-[#050b18] px-2.5 py-1.5">
          <Search className="h-3.5 w-3.5 text-slate-400 shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar reino o estilo de juego..."
            className="w-full bg-transparent text-[11px] text-slate-100 outline-none placeholder:text-slate-500"
          />
        </label>
      </div>

      {/* Superficial Kingdoms Directory (Click a kingdom to inspect detailed stats) */}
      {filteredKingdoms.length === 0 ? (
        <div className="rounded-xl border border-slate-800 bg-[#050b18] p-4 text-center text-[11px] text-slate-400">
          {externalKingdoms.length === 0
            ? 'No hay reinos externos en el mapa todavía. Pulsa "+ Crear Reinos IA" para poblar el panorama global.'
            : 'Ningún reino coincide con este filtro diplomático.'}
        </div>
      ) : (
        <div className="space-y-2">
          {filteredKingdoms.map((k) => {
            const rel = diplomacyMap[k.id];
            const status = rel?.status ?? 'neutral';
            const meta = statusMeta(status);
            const isInspected = inspectedKingdom?.id === k.id;

            return (
              <div
                key={k.id}
                className={`rounded-xl border transition-colors ${
                  isInspected
                    ? 'border-cyan-400/75 bg-[#081226]'
                    : 'border-slate-800 bg-[#050b18] hover:border-slate-700'
                }`}
              >
                {/* Superficial Row (Always visible) */}
                <button
                  type="button"
                  onClick={() =>
                    setInspectedKingdomId((cur) => (cur === k.id ? null : k.id))
                  }
                  className="flex w-full flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-left cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="font-display text-xs font-bold"
                        style={{ color: k.accentCss }}
                      >
                        {k.name}
                      </span>
                      <span className={`text-[10px] font-semibold ${meta.textCls}`}>
                        {meta.label}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        · {k.playStyle}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] tabular-nums">
                    <span className="text-rose-300">
                      Ataque {k.attackPct}%
                    </span>
                    <span className="text-emerald-300">
                      Recol. {k.gatheringPct}%
                    </span>
                    <span className="font-bold text-amber-300">
                      {k.kingdomScore.toLocaleString('es-ES')} pts
                    </span>
                  </div>
                </button>

                {/* Action Strip for Treaties */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/70 px-3.5 py-2">
                  <span className="text-[10px] text-slate-400">
                    {isInspected
                      ? 'Estadísticas completas desplegadas'
                      : 'Haz clic arriba en el reino para ver sus estadísticas'}
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onProposeTreaty(k.id, 'comercial')}
                      className="flex items-center gap-1 rounded-md border border-cyan-500/60 bg-cyan-950/75 px-2.5 py-1 text-[10px] font-semibold text-cyan-100 hover:bg-cyan-900 cursor-pointer whitespace-nowrap"
                    >
                      <Truck className="h-3 w-3" />
                      <span>Proponer Tratado</span>
                    </button>
                    {status !== 'paz' && (
                      <button
                        type="button"
                        onClick={() => onProposeTreaty(k.id, 'paz')}
                        className="flex items-center gap-1 rounded-md border border-emerald-500/60 bg-emerald-950/75 px-2.5 py-1 text-[10px] font-semibold text-emerald-100 hover:bg-emerald-900 cursor-pointer whitespace-nowrap"
                      >
                        <Handshake className="h-3 w-3" />
                        <span>Alianza / Paz</span>
                      </button>
                    )}
                    {status !== 'guerra' && (
                      <button
                        type="button"
                        onClick={() => onProposeTreaty(k.id, 'guerra')}
                        className="flex items-center gap-1 rounded-md border border-rose-500/60 bg-rose-950/75 px-2.5 py-1 text-[10px] font-semibold text-rose-100 hover:bg-rose-900 cursor-pointer whitespace-nowrap"
                      >
                        <Swords className="h-3 w-3" />
                        <span>Hostil</span>
                      </button>
                    )}
                    {status !== 'neutral' && (
                      <button
                        type="button"
                        onClick={() => onProposeTreaty(k.id, 'neutral')}
                        className="rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-[10px] text-slate-300 hover:text-white cursor-pointer whitespace-nowrap"
                      >
                        Neutral
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onFocusCoords(k.centerX, k.centerZ, 28)}
                      className="flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-[10px] text-slate-200 hover:border-cyan-400 cursor-pointer whitespace-nowrap"
                    >
                      <Compass className="h-3 w-3" />
                      <span>Ubicar</span>
                    </button>
                  </div>
                </div>

                {/* Detailed Stats Drawer (ONLY shown when kingdom is pressed!) */}
                {isInspected && (
                  <div className="space-y-3 border-t border-cyan-500/35 bg-[#040a16] px-3.5 py-3 text-[11px]">
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 font-mono tabular-nums">
                      <div className="rounded-lg border border-slate-800 bg-[#060d1c] px-2.5 py-1.5">
                        <div className="font-sans text-[10px] text-slate-400">
                          Monarca · Banco
                        </div>
                        <div className="mt-0.5 truncate font-sans font-semibold text-amber-200">
                          {k.kingName} · {getBankSpec(k.bankId).name.replace('Banco ', 'B.')}
                        </div>
                      </div>
                      <div className="rounded-lg border border-slate-800 bg-[#060d1c] px-2.5 py-1.5">
                        <div className="font-sans text-[10px] text-slate-400">
                          Población / Muros
                        </div>
                        <div className="mt-0.5 font-semibold text-cyan-200">
                          {k.memberIds.length} nod · {k.wallSegments} seg
                        </div>
                      </div>
                      <div className="rounded-lg border border-slate-800 bg-[#060d1c] px-2.5 py-1.5">
                        <div className="font-sans text-[10px] text-slate-400">
                          Muralla y Radio
                        </div>
                        <div className="mt-0.5 flex items-center gap-1 font-semibold text-emerald-300">
                          <Shield className="h-3 w-3 shrink-0" />
                          <span>
                            Nv.{k.wallFortificationLevel}/5 · {k.wallRadius}m
                          </span>
                        </div>
                      </div>
                      <div className="rounded-lg border border-slate-800 bg-[#060d1c] px-2.5 py-1.5">
                        <div className="font-sans text-[10px] text-slate-400">
                          Tratados / Guerras
                        </div>
                        <div className="mt-0.5 font-semibold text-slate-100">
                          {rel?.treatiesSigned ?? 0} paz · {rel?.warsDeclared ?? 0} war
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-300">
                      <span className="flex items-center gap-1.5">
                        <Crown className="h-3 w-3 text-amber-300" />
                        <span>
                          Recursos afines:{' '}
                          <strong className="font-mono text-cyan-200">
                            {k.preferredResources.map((r) => r.toUpperCase()).join(', ') || 'Mixto'}
                          </strong>
                        </span>
                      </span>
                      <span className="flex items-center gap-1.5 font-mono tabular-nums text-slate-400">
                        <Sparkles className="h-3 w-3 text-violet-300" />
                        <span>
                          Coords ({k.centerX}, {k.centerZ}) · {k.claimedPoints.length} vetas tomadas
                        </span>
                      </span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

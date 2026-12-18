import { useRef, useState } from 'react';
import {
  Activity,
  ChevronDown,
  ChevronUp,
  Compass,
  Crown,
  GripVertical,
  RotateCcw,
  Shield,
  Sparkles,
  Store,
  Truck,
  Wrench,
  X,
} from 'lucide-react';
import { WALL_FORTIFICATION_TIERS } from '../utils/roadsAndVehicles';

export interface DonesRateStats {
  donesPerMin: number;
  buckets6x10s: number[];
  lastSource: string | null;
  lastAmount: number;
}

export interface CaravanLiveStats {
  activeCount: number;
  playerCount: number;
  npcCount: number;
  onFunctionalRoadCount: number;
  totalCargoInTransit: number;
  totalDeliveries: number;
  avgSpeed: number;
}

export interface KingdomWallSummaryItem {
  id: string;
  name: string;
  fortLevel: number;
  expansionTier: number;
  memberCount: number;
  wallRadius: number;
  wallSegments: number;
  defenseBonusPct: number;
  centerX: number;
  centerZ: number;
  accentCss: string;
}

export interface KingdomWallLiveStats {
  totalKingdoms: number;
  fortifiedCount: number;
  expandedCount: number;
  maxFortLevel: number;
  avgDefensePct: number;
  playerWall:
    | (KingdomWallSummaryItem & {
        progressToNext100: number;
        nextFortCostText: string | null;
      })
    | null;
  topKingdoms: KingdomWallSummaryItem[];
}

interface FloatingStatsPanelProps {
  donesBalance: number;
  donesCollectedCount: number;
  donesRate: DonesRateStats;
  caravans: CaravanLiveStats;
  walls: KingdomWallLiveStats;
  roadMarketConnected: boolean;
  onFocusCoords: (x: number, z: number, height?: number) => void;
  onLocateOrCreatePlayerKingdom: () => void;
  onFortifyPlayerWall: () => void;
  onRepairPlayerWall: () => void;
  onDeployCaravan: () => void;
  onOpenFleetDrawer: () => void;
  onOpenRoadMarket: () => void;
  onClose: () => void;
}

export function FloatingStatsPanel({
  donesBalance,
  donesCollectedCount,
  donesRate,
  caravans,
  walls,
  roadMarketConnected,
  onFocusCoords,
  onLocateOrCreatePlayerKingdom,
  onFortifyPlayerWall,
  onRepairPlayerWall,
  onDeployCaravan,
  onOpenFleetDrawer,
  onOpenRoadMarket,
  onClose,
}: FloatingStatsPanelProps) {
  const [minimized, setMinimized] = useState<boolean>(
    () => typeof window !== 'undefined' && window.innerWidth < 768
  );
  const [activeTab, setActiveTab] = useState<'resumen' | 'murallas'>('resumen');
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });
  const dragStateRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const handleDragPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: dragOffset.x,
      origY: dragOffset.y,
    };
  };

  const handleDragPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragStateRef.current;
    if (!st?.active) return;
    const dx = e.clientX - st.startX;
    const dy = e.clientY - st.startY;
    const maxDx = typeof window !== 'undefined' ? Math.max(240, window.innerWidth - 360) : 600;
    const maxDy = typeof window !== 'undefined' ? Math.max(180, window.innerHeight - 260) : 420;
    setDragOffset({
      x: Math.max(-40, Math.min(maxDx, st.origX + dx)),
      y: Math.max(-20, Math.min(maxDy, st.origY + dy)),
    });
  };

  const handleDragPointerUp = () => {
    if (dragStateRef.current) {
      dragStateRef.current.active = false;
      dragStateRef.current = null;
    }
  };

  const buckets = donesRate.buckets6x10s.length === 6 ? donesRate.buckets6x10s : [0, 0, 0, 0, 0, 0];
  const maxBucket = Math.max(10, ...buckets);
  const sparkW = 92;
  const sparkH = 26;
  const sparkPoints = buckets.map((v, idx) => {
    const x = (idx / Math.max(1, buckets.length - 1)) * sparkW;
    const y = sparkH - 3 - (v / maxBucket) * (sparkH - 6);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const sparkPath = `M ${sparkPoints.join(' L ')}`;
  const sparkArea = `M 0,${sparkH} L ${sparkPoints.join(' L ')} L ${sparkW},${sparkH} Z`;

  const pWall = walls.playerWall;
  const pFortTier = WALL_FORTIFICATION_TIERS[Math.min(5, pWall?.fortLevel ?? 0)];
  const roadRatioPct =
    caravans.activeCount > 0
      ? Math.round((caravans.onFunctionalRoadCount / caravans.activeCount) * 100)
      : 0;
  const isDragged = dragOffset.x !== 0 || dragOffset.y !== 0;

  return (
    <aside
      aria-label="Panel de Estadísticas en Tiempo Real"
      style={
        isDragged
          ? { transform: `translate3d(${dragOffset.x}px, ${dragOffset.y}px, 0)` }
          : undefined
      }
      className="pointer-events-auto flex max-h-full w-[min(332px,calc(100vw-1rem))] flex-col overflow-hidden rounded-xl border border-slate-700/85 bg-[#060c1a]/95 text-slate-100 shadow-2xl select-none"
    >
      {/* Header / Drag Handle */}
      <div
        onPointerDown={handleDragPointerDown}
        onPointerMove={handleDragPointerMove}
        onPointerUp={handleDragPointerUp}
        onPointerCancel={handleDragPointerUp}
        className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-800/90 px-3 py-2 cursor-grab active:cursor-grabbing"
      >
        <div className="flex min-w-0 items-center gap-1.5">
          <GripVertical className="h-3.5 w-3.5 shrink-0 text-slate-500" />
          <Activity className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
          <span className="truncate font-display text-[11px] font-bold tracking-wide text-cyan-100">
            Telemetría en Vivo
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {minimized && (
            <span className="mr-1 font-mono text-[10px] font-semibold text-slate-300 tabular-nums">
              <span className="text-violet-300">+{donesRate.donesPerMin}/m</span>
              {' · '}
              <span className="text-amber-300">{caravans.activeCount}c</span>
              {' · '}
              <span className="text-emerald-300">
                Nv.{pWall?.fortLevel ?? 0}
              </span>
            </span>
          )}
          {isDragged && (
            <button
              type="button"
              onClick={() => setDragOffset({ x: 0, y: 0 })}
              title="Restablecer posición"
              className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-cyan-300 cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setMinimized((m) => !m)}
            aria-label={minimized ? 'Expandir estadísticas' : 'Minimizar estadísticas'}
            className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
          >
            {minimized ? (
              <ChevronDown className="h-3.5 w-3.5" />
            ) : (
              <ChevronUp className="h-3.5 w-3.5" />
            )}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Ocultar panel de estadísticas"
            className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-rose-300 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {!minimized && (
        <div className="sci-scroll flex-1 overflow-y-auto">
          {/* Clean 2-Tab Switcher */}
          <div className="sticky top-0 z-10 grid grid-cols-2 border-b border-slate-800/80 bg-[#050914] text-[10px] font-semibold">
            <button
              type="button"
              onClick={() => setActiveTab('resumen')}
              className={`py-1.5 transition-colors cursor-pointer ${
                activeTab === 'resumen'
                  ? 'border-b-2 border-cyan-400 text-cyan-200 bg-[#091224]'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Pulso Económico y Flota
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('murallas')}
              className={`py-1.5 transition-colors cursor-pointer ${
                activeTab === 'murallas'
                  ? 'border-b-2 border-amber-400 text-amber-200 bg-[#091224]'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Murallas ({walls.totalKingdoms})
            </button>
          </div>

          {activeTab === 'resumen' ? (
            <div className="divide-y divide-slate-800/80 text-[11px]">
              {/* 1. Producción de Dones por Minuto */}
              <div className="px-3 py-2.5 space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-violet-300">
                      <Sparkles className="h-3 w-3 shrink-0" />
                      <span>Producción de Dones</span>
                    </div>
                    <div className="mt-0.5 flex items-baseline gap-1.5 font-mono tabular-nums">
                      <span className="text-lg font-bold text-white leading-none">
                        +{donesRate.donesPerMin.toLocaleString('es-ES')}
                      </span>
                      <span className="text-[10px] font-semibold text-violet-300">
                        Dones/min
                      </span>
                    </div>
                  </div>
                  <svg
                    width={sparkW}
                    height={sparkH}
                    viewBox={`0 0 ${sparkW} ${sparkH}`}
                    aria-label="Historial de Dones por minuto"
                    className="shrink-0 overflow-visible"
                  >
                    <defs>
                      <linearGradient id="donesSparkGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#a78bfa" stopOpacity="0.35" />
                        <stop offset="100%" stopColor="#a78bfa" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>
                    <path d={sparkArea} fill="url(#donesSparkGrad)" />
                    <path
                      d={sparkPath}
                      fill="none"
                      stroke="#a78bfa"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-400 font-mono tabular-nums">
                  <span>
                    Tesorería:{' '}
                    <strong className="text-violet-200">
                      {donesBalance.toLocaleString('es-ES')}
                    </strong>
                  </span>
                  <span>
                    Reliquias:{' '}
                    <strong className="text-amber-300">
                      {donesCollectedCount}/50
                    </strong>
                  </span>
                </div>

                {donesRate.lastSource && (
                  <div className="truncate text-[10px] text-emerald-300/90 font-mono tabular-nums">
                    Último ingreso: +{donesRate.lastAmount.toLocaleString('es-ES')} · {donesRate.lastSource}
                  </div>
                )}
              </div>

              {/* 2. Caravanas Activas */}
              <div className="px-3 py-2.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-amber-300">
                    <Truck className="h-3 w-3 shrink-0" />
                    <span>Caravanas Activas</span>
                  </div>
                  <div className="flex items-baseline gap-1.5 font-mono tabular-nums">
                    <span className="text-base font-bold text-white">
                      {caravans.activeCount}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      ({caravans.playerCount} tuyas · {caravans.npcCount} IA)
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-1.5 text-[10px] font-mono tabular-nums">
                  <div className="rounded-md border border-slate-800 bg-[#050914] px-2 py-1">
                    <div className="text-[9px] text-slate-400">Vía Activa</div>
                    <div className="font-semibold text-emerald-300">
                      {caravans.onFunctionalRoadCount} ({roadRatioPct}%)
                    </div>
                  </div>
                  <div className="rounded-md border border-slate-800 bg-[#050914] px-2 py-1">
                    <div className="text-[9px] text-slate-400">Carga / Entr.</div>
                    <div className="font-semibold text-cyan-200">
                      {caravans.totalCargoInTransit}u · {caravans.totalDeliveries}
                    </div>
                  </div>
                  <div className="rounded-md border border-slate-800 bg-[#050914] px-2 py-1">
                    <div className="text-[9px] text-slate-400">Vel. Media</div>
                    <div className="font-semibold text-amber-200">
                      {caravans.avgSpeed.toFixed(1)} m/s
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={onDeployCaravan}
                    className="flex flex-1 items-center justify-center gap-1 rounded-md border border-cyan-500/55 bg-cyan-950/70 px-2 py-1 text-[10px] font-semibold text-cyan-100 hover:bg-cyan-900 cursor-pointer"
                  >
                    <Truck className="h-3 w-3" />
                    <span>+ Caravana</span>
                  </button>
                  <button
                    type="button"
                    onClick={onOpenFleetDrawer}
                    className="rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-[10px] font-semibold text-slate-200 hover:border-cyan-400 cursor-pointer"
                  >
                    Flota
                  </button>
                  {roadMarketConnected && (
                    <button
                      type="button"
                      onClick={onOpenRoadMarket}
                      className="flex items-center gap-1 rounded-md border border-emerald-500/55 bg-emerald-950/70 px-2 py-1 text-[10px] font-semibold text-emerald-200 hover:bg-emerald-900 cursor-pointer"
                    >
                      <Store className="h-3 w-3" />
                      <span>Vial</span>
                    </button>
                  )}
                </div>
              </div>

              {/* 3. Estado Actual de Murallas de Reinos (Resumen rápido) */}
              <div className="px-3 py-2.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                    <Shield className="h-3 w-3 shrink-0" />
                    <span>Murallas de Reinos</span>
                  </div>
                  <span className="font-mono text-[10px] text-slate-400 tabular-nums">
                    {walls.fortifiedCount}/{walls.totalKingdoms} fortif. · +{walls.avgDefensePct}% def.
                  </span>
                </div>

                {pWall ? (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="flex items-center gap-1 truncate font-semibold text-cyan-200">
                        <Crown className="h-3 w-3 shrink-0 text-amber-300" />
                        <span className="truncate">{pWall.name}</span>
                      </span>
                      <span
                        className="shrink-0 font-mono text-[10px] font-bold tabular-nums"
                        style={{ color: pFortTier.accentCss }}
                      >
                        Nv.{pWall.fortLevel}/5 · +{pWall.defenseBonusPct}% Def
                      </span>
                    </div>

                    <div className="flex items-center justify-between font-mono text-[10px] text-slate-400 tabular-nums">
                      <span>
                        Exp.{pWall.expansionTier} ({pWall.progressToNext100}/100 nodos)
                      </span>
                      <span>
                        R {pWall.wallRadius}m · {pWall.wallSegments} seg
                      </span>
                    </div>

                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-900">
                      <div
                        className="h-full bg-cyan-400 transition-all"
                        style={{ width: `${pWall.progressToNext100}%` }}
                      />
                    </div>

                    <div className="flex items-center gap-1.5 pt-0.5">
                      <button
                        type="button"
                        disabled={!pWall.nextFortCostText}
                        title={pWall.nextFortCostText ?? 'Nivel máximo alcanzado'}
                        onClick={onFortifyPlayerWall}
                        className="flex flex-1 items-center justify-center gap-1 rounded-md border border-amber-500/60 bg-amber-950/70 px-2 py-1 text-[10px] font-semibold text-amber-100 hover:bg-amber-900 disabled:border-slate-800 disabled:bg-slate-900 disabled:text-slate-500 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <Shield className="h-3 w-3" />
                        <span>{pWall.nextFortCostText ? 'Fortificar' : 'Máx Nv.5'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={onRepairPlayerWall}
                        className="flex items-center justify-center gap-1 rounded-md border border-cyan-500/55 bg-cyan-950/70 px-2 py-1 text-[10px] font-semibold text-cyan-100 hover:bg-cyan-900 cursor-pointer"
                      >
                        <Wrench className="h-3 w-3" />
                        <span>Reparar</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onFocusCoords(pWall.centerX, pWall.centerZ, 28)}
                        title="Centrar cámara en la muralla de Mi Reino"
                        className="flex items-center justify-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-[10px] font-semibold text-slate-200 hover:border-cyan-400 cursor-pointer"
                      >
                        <Compass className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-2 rounded-md border border-slate-800 bg-[#050914] px-2.5 py-2 text-[10px]">
                    <span className="text-slate-300">
                      Tu Reino aún no tiene muralla ubicada.
                    </span>
                    <button
                      type="button"
                      onClick={onLocateOrCreatePlayerKingdom}
                      className="shrink-0 rounded border border-cyan-500/60 bg-cyan-950/80 px-2 py-1 font-semibold text-cyan-200 hover:bg-cyan-900 cursor-pointer"
                    >
                      Ubicar
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* Detailed Kingdom Walls Global State Tab */
            <div className="divide-y divide-slate-800/80 text-[11px]">
              <div className="grid grid-cols-3 gap-1.5 px-3 py-2.5 text-center font-mono text-[10px] tabular-nums">
                <div className="rounded-md border border-slate-800 bg-[#050914] p-1.5">
                  <div className="text-[9px] text-slate-400">Fortificados</div>
                  <div className="font-bold text-amber-300">
                    {walls.fortifiedCount}/{walls.totalKingdoms}
                  </div>
                </div>
                <div className="rounded-md border border-slate-800 bg-[#050914] p-1.5">
                  <div className="text-[9px] text-slate-400">Expandidos</div>
                  <div className="font-bold text-cyan-300">
                    {walls.expandedCount}
                  </div>
                </div>
                <div className="rounded-md border border-slate-800 bg-[#050914] p-1.5">
                  <div className="text-[9px] text-slate-400">Máx. / Media</div>
                  <div className="font-bold text-emerald-300">
                    Nv.{walls.maxFortLevel} · +{walls.avgDefensePct}%
                  </div>
                </div>
              </div>

              <div className="px-3 py-2.5 space-y-1.5">
                <div className="flex items-center justify-between text-[10px] font-semibold text-slate-400">
                  <span>Murallas Destacadas del Mapa</span>
                  <span>Clic para volar</span>
                </div>
                <div className="sci-scroll max-h-[168px] space-y-1 overflow-y-auto pr-0.5">
                  {walls.topKingdoms.map((k) => {
                    const tierSpec = WALL_FORTIFICATION_TIERS[Math.min(5, k.fortLevel)];
                    return (
                      <button
                        key={k.id}
                        type="button"
                        onClick={() => onFocusCoords(k.centerX, k.centerZ, 28)}
                        className="flex w-full items-center justify-between gap-2 rounded-md border border-slate-800/90 bg-[#050914] px-2.5 py-1.5 text-left hover:border-cyan-500/60 cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div
                            className="truncate text-[11px] font-semibold"
                            style={{ color: k.accentCss }}
                          >
                            {k.name}
                          </div>
                          <div className="font-mono text-[9px] text-slate-400 tabular-nums">
                            {k.memberCount} nodos · R {k.wallRadius}m · Exp.{k.expansionTier}
                          </div>
                        </div>
                        <span
                          className="shrink-0 font-mono text-[10px] font-bold tabular-nums"
                          style={{ color: tierSpec.accentCss }}
                        >
                          Nv.{k.fortLevel} (+{k.defenseBonusPct}%)
                        </span>
                      </button>
                    );
                  })}
                  {walls.topKingdoms.length === 0 && (
                    <div className="py-3 text-center text-[10px] text-slate-500">
                      Sin reinos amurallados activos todavía.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </aside>
  );
}

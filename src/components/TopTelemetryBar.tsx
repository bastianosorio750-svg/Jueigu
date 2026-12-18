import { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  Coins,
  Compass,
  Eye,
  EyeOff,
  Gem,
  LayoutGrid,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Sparkles,
} from 'lucide-react';
import { ScientificResources } from '../utils/quantumTech100';

export type CameraStyleOption =
  | 'primera-persona'
  | 'tactica-orbital'
  | 'cenital-edicion';

export type TelemetryMenuId =
  | 'inicio'
  | 'reino'
  | 'economia'
  | 'mundo'
  | 'estadios'
  | 'ia-voz'
  | 'sistema';

interface TopTelemetryBarProps {
  resources: ScientificResources;
  donesBalance: number;
  donesCollectedCount: number;
  pazCoins: number;
  simPaused: boolean;
  simSpeed: 1 | 2 | 4;
  cameraStyle: CameraStyleOption;
  showHud: boolean;
  isFullscreen: boolean;
  unreadNotifications: number;
  voiceActive: boolean;
  voiceSpeaking: boolean;
  onTogglePause: () => void;
  onCycleSpeed: () => void;
  onChangeCameraStyle: (style: CameraStyleOption) => void;
  onToggleHud: () => void;
  onToggleFullscreen: () => void;
  onOpenCommandCenter: (menuId?: TelemetryMenuId, subMenuId?: string) => void;
  onToggleVoicePanel: () => void;
}

function formatCompact(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 10_000) return `${(n / 1_000).toFixed(1)}k`;
  return Math.round(n).toLocaleString('es-ES');
}

const CAMERA_OPTIONS: {
  id: CameraStyleOption;
  tinyLabel: string;
  shortLabel: string;
  title: string;
}[] = [
  {
    id: 'primera-persona',
    tinyLabel: '1ª',
    shortLabel: '1ª Pers.',
    title: 'Vista Primera Persona (Ojo libre y exploración)',
  },
  {
    id: 'tactica-orbital',
    tinyLabel: 'Órb.',
    shortLabel: 'Orbital',
    title: 'Cámara Táctica Orbital 3D',
  },
  {
    id: 'cenital-edicion',
    tinyLabel: 'Cen.',
    shortLabel: 'Cenital',
    title: 'Vista Cenital de Construcción y Mapa',
  },
];

export function TopTelemetryBar({
  resources,
  donesBalance,
  donesCollectedCount,
  pazCoins,
  simPaused,
  simSpeed,
  cameraStyle,
  showHud,
  isFullscreen,
  unreadNotifications,
  onTogglePause,
  onCycleSpeed,
  onChangeCameraStyle,
  onToggleHud,
  onToggleFullscreen,
  onOpenCommandCenter,
}: TopTelemetryBarProps) {
  const [resourcesExpanded, setResourcesExpanded] = useState(false);
  const treasuryContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!resourcesExpanded) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (
        treasuryContainerRef.current &&
        !treasuryContainerRef.current.contains(e.target as Node)
      ) {
        setResourcesExpanded(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setResourcesExpanded(false);
      }
    };
    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [resourcesExpanded]);

  const cycleCameraStyle = () => {
    const order: CameraStyleOption[] = [
      'tactica-orbital',
      'cenital-edicion',
      'primera-persona',
    ];
    const next = order[(order.indexOf(cameraStyle) + 1) % order.length];
    onChangeCameraStyle(next);
  };

  const activeCameraMeta =
    CAMERA_OPTIONS.find((opt) => opt.id === cameraStyle) ?? CAMERA_OPTIONS[1];

  if (!showHud) {
    return (
      <div className="pointer-events-none fixed top-2.5 right-2.5 z-40 flex items-center">
        <button
          type="button"
          onClick={onToggleHud}
          title="Restaurar interfaz [H]"
          className="aeter-pill ergo-btn pointer-events-auto border-cyan-400/55 px-3 text-cyan-100 hover:border-cyan-300"
        >
          <Eye className="h-4 w-4 text-cyan-400" />
          <span>HUD</span>
        </button>
      </div>
    );
  }

  return (
    <header className="pointer-events-none relative z-40 w-full">
      <div className="flex items-center justify-between gap-1">
        {/* MARGEN SUPERIOR IZQUIERDO: Centro de Mando + Tesorería ultra-compacta */}
        <div className="pointer-events-auto flex items-center gap-1.5 min-w-0">
          <button
            type="button"
            onClick={() => onOpenCommandCenter('inicio')}
            title="Abrir Centro de Mando Unificado [M]"
            className="aeter-pill ergo-btn relative min-h-[30px] sm:min-h-[32px] border-amber-400/55 bg-gradient-to-b from-[#1e2538] to-[#0a1224] px-2.5 py-0.5 text-amber-50 hover:border-amber-300"
          >
            <LayoutGrid className="h-3.5 w-3.5 text-amber-300 shrink-0" />
            <span className="hidden sm:inline font-display text-[11px] font-bold tracking-wide">
              Mando
            </span>
            {unreadNotifications > 0 && (
              <span className="flex h-4 min-w-4 items-center justify-center rounded-md bg-amber-400 px-1 font-mono text-[9px] font-bold text-slate-950 tabular-nums">
                {unreadNotifications}
              </span>
            )}
          </button>

          <div ref={treasuryContainerRef} className="relative min-w-0">
            <button
              type="button"
              onClick={() => setResourcesExpanded((v) => !v)}
              aria-expanded={resourcesExpanded}
              title="Desplegar Tesorería Dimensional"
              className={`aeter-pill ergo-btn min-h-[30px] sm:min-h-[32px] px-2.5 py-0.5 text-slate-100 ${
                resourcesExpanded
                  ? 'border-amber-400/75 text-white'
                  : 'hover:border-amber-400/45'
              }`}
            >
              <span className="flex items-center gap-1 font-mono text-[10.5px] sm:text-[11.5px] font-bold text-amber-300 tabular-nums">
                <Coins className="h-3 w-3 shrink-0 text-amber-400" />
                {formatCompact(resources.auQ)}
              </span>
              <span className="text-slate-600 text-[10px]" aria-hidden="true">·</span>
              <span className="flex items-center gap-1 font-mono text-[10.5px] sm:text-[11.5px] font-semibold text-violet-300 tabular-nums">
                <Sparkles className="h-3 w-3 shrink-0 text-violet-400" />
                {formatCompact(donesBalance)}
              </span>
              <span className="hidden xl:flex items-center gap-1 font-mono text-[11.5px] text-cyan-300 tabular-nums">
                <span className="text-slate-600" aria-hidden="true">·</span>
                <Gem className="h-3.5 w-3.5 shrink-0" />
                {formatCompact(resources.cry)}
              </span>
              <ChevronDown
                className={`h-3 w-3 text-slate-400 transition-transform ${
                  resourcesExpanded ? 'rotate-180 text-amber-300' : ''
                }`}
              />
            </button>

            {resourcesExpanded && (
              <div className="aeter-panel animate-panel-reveal sci-scroll fixed sm:absolute top-[42px] sm:top-full left-2 right-2 sm:left-0 sm:right-auto sm:mt-1.5 z-50 max-h-[calc(100dvh-5rem)] sm:w-[296px] overflow-y-auto rounded-xl border border-amber-400/35 p-3 text-xs shadow-2xl">
                <div className="aeter-gold-hairline pointer-events-none absolute inset-x-0 top-0 h-[1.5px]" />
                <div className="mb-2 flex items-center justify-between border-b border-slate-800/90 pb-2">
                  <span className="font-display text-xs font-bold tracking-wide text-amber-100">
                    Tesorería Dimensional
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setResourcesExpanded(false);
                      onOpenCommandCenter('economia', 'cartera');
                    }}
                    className="text-[11px] font-semibold text-cyan-300 hover:text-cyan-100 cursor-pointer"
                  >
                    Cartera →
                  </button>
                </div>
                <div className="divide-y divide-slate-800/80 font-mono text-[11px] tabular-nums">
                  <div className="flex items-center justify-between py-1.5">
                    <span className="text-amber-300">Au-Q</span>
                    <span className="font-bold text-white">
                      {formatCompact(resources.auQ)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-1.5">
                    <span className="text-violet-300">Dones ({donesCollectedCount}/50)</span>
                    <span className="font-bold text-white">
                      {formatCompact(donesBalance)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-1.5">
                    <span className="text-cyan-300">Cry / Eo</span>
                    <span className="text-slate-100">
                      {formatCompact(resources.cry)} / {formatCompact(resources.eo)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-1.5">
                    <span className="text-emerald-300">Ori / Dia</span>
                    <span className="text-slate-100">
                      {formatCompact(resources.ori)} / {formatCompact(resources.dia)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-1.5">
                    <span className="text-orange-300">Madera / Minerales</span>
                    <span className="text-slate-100">
                      {formatCompact(resources.madera)} / {formatCompact(resources.minerales)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-1.5">
                    <span className="text-lime-300">Alimento / Monedas Paz</span>
                    <span className="text-slate-100">
                      {formatCompact(resources.alimento)} / {formatCompact(pazCoins)}
                    </span>
                  </div>
                </div>
                <div className="mt-2.5 grid grid-cols-2 gap-1.5 border-t border-slate-800/90 pt-2 text-[11px]">
                  <button
                    type="button"
                    onClick={() => {
                      setResourcesExpanded(false);
                      onOpenCommandCenter('economia', 'mercados');
                    }}
                    className="min-h-[30px] rounded-lg border border-slate-700/80 bg-slate-900/90 px-2 py-1 font-semibold text-slate-200 hover:border-amber-400/60 hover:text-white cursor-pointer"
                  >
                    Mercados
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setResourcesExpanded(false);
                      onOpenCommandCenter('economia', 'bancos');
                    }}
                    className="min-h-[30px] rounded-lg border border-slate-700/80 bg-slate-900/90 px-2 py-1 font-semibold text-slate-200 hover:border-cyan-400/60 hover:text-white cursor-pointer"
                  >
                    Bancos 3×
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* MARGEN SUPERIOR DERECHO: Perspectiva, Simulación y HUD */}
        <div className="pointer-events-auto flex items-center gap-1 shrink-0">
          {/* Perspectiva: 3 botones en escritorio lg+, 1 ciclo compacto en pantallas menores */}
          <div className="aeter-pill hidden lg:flex items-center gap-0.5 p-0.5">
            {CAMERA_OPTIONS.map((cam) => {
              const active = cameraStyle === cam.id;
              return (
                <button
                  key={cam.id}
                  type="button"
                  onClick={() => onChangeCameraStyle(cam.id)}
                  title={cam.title}
                  className={`ergo-btn min-h-[26px] rounded-lg px-2 py-0.5 text-[11px] ${
                    active
                      ? 'bg-amber-400 text-slate-950 font-bold'
                      : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                  }`}
                >
                  <Compass className="h-3 w-3 shrink-0" />
                  <span>{cam.shortLabel}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={cycleCameraStyle}
            title={`Cambiar perspectiva (${activeCameraMeta.shortLabel})`}
            className="aeter-pill ergo-btn lg:hidden min-h-[30px] border-amber-400/40 px-2 py-0.5 text-amber-200 hover:border-amber-300"
          >
            <Compass className="h-3 w-3 shrink-0 text-amber-300" />
            <span className="sm:hidden text-[10.5px] font-bold">{activeCameraMeta.tinyLabel}</span>
            <span className="hidden sm:inline text-[11px]">{activeCameraMeta.shortLabel}</span>
          </button>

          {/* Simulación: Pausa / Velocidad */}
          <div className="aeter-pill flex items-center gap-0.5 p-0.5">
            <button
              type="button"
              onClick={onTogglePause}
              title={simPaused ? 'Reanudar simulación' : 'Pausar simulación'}
              className={`ergo-btn min-h-[26px] sm:min-h-[28px] rounded-lg px-1.5 py-0.5 text-[11px] ${
                simPaused
                  ? 'bg-amber-500/20 text-amber-200'
                  : 'text-emerald-300 hover:bg-slate-800/75'
              }`}
            >
              {simPaused ? (
                <Play className="h-3 w-3 shrink-0" />
              ) : (
                <Pause className="h-3 w-3 shrink-0" />
              )}
            </button>
            <button
              type="button"
              onClick={onCycleSpeed}
              title="Velocidad de simulación (1× / 2× / 4×)"
              className="ergo-btn min-h-[26px] sm:min-h-[28px] rounded-lg px-1.5 py-0.5 font-mono text-[10.5px] sm:text-[11px] font-bold text-cyan-200 tabular-nums hover:bg-slate-800/75"
            >
              {simSpeed}×
            </button>
          </div>

          {/* Ocultar HUD */}
          <button
            type="button"
            onClick={onToggleHud}
            title="Ocultar interfaz [H]"
            aria-label="Ocultar interfaz"
            className="aeter-pill ergo-btn min-h-[30px] sm:min-h-[32px] px-2 py-0.5 text-slate-300 hover:border-cyan-400/50 hover:text-white"
          >
            <EyeOff className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
            <span className="hidden xl:inline text-[11px]">HUD</span>
          </button>

          {/* Pantalla completa */}
          <button
            type="button"
            onClick={onToggleFullscreen}
            title={isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'}
            aria-label={isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'}
            className="aeter-pill ergo-btn min-h-[30px] sm:min-h-[32px] hidden sm:inline-flex px-2 py-0.5 text-slate-300 hover:border-slate-500 hover:text-white"
          >
            {isFullscreen ? (
              <Minimize2 className="h-3.5 w-3.5 shrink-0" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5 shrink-0" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}

import { useEffect, useRef, useState } from 'react';
import {
  Anchor,
  ArrowDown,
  ArrowUp,
  BookOpen,
  Compass,
  Crosshair,
  Crown,
  Gamepad2,
  Globe2,
  LayoutGrid,
  Map as MapIcon,
  Maximize2,
  Mic,
  Minimize2,
  Moon,
  Music,
  Radio,
  Shield,
  SlidersHorizontal,
  Sun,
  Swords,
  UserPlus,
  Users,
  Wallet,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { SkyPresetId } from '../types/lab';
import { CameraStyleOption, TelemetryMenuId } from './TopTelemetryBar';

interface MobileGameDockProps {
  activeMenuId: TelemetryMenuId;
  activeSubMenuId: string;
  unifiedMenuOpen: boolean;
  unreadNotifications: number;
  voiceActive: boolean;
  voiceSpeaking: boolean;
  cameraStyle: CameraStyleOption;
  isPointerLocked: boolean;
  gravityEnabled: boolean;
  skyPreset: SkyPresetId;
  showCornerMinimap: boolean;
  musicPlayerVisible: boolean;
  isFullscreen: boolean;
  coordsText: string;
  onSelectMenu: (menuId: TelemetryMenuId, subMenuId?: string) => void;
  onTouchMoveChange: (forward: number, strafe: number, vertical?: number) => void;
  onTogglePointerLock: () => void;
  onToggleGravity: () => void;
  onFocusCapital: () => void;
  onSpawnTroop: () => void;
  onCycleSky: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onToggleCornerMinimap: () => void;
  onToggleMusicPlayer: () => void;
  onToggleFullscreen: () => void;
}

const MOBILE_PRIMARY_TABS: {
  id: string;
  menuId: TelemetryMenuId;
  subId: string;
  label: string;
  icon: typeof LayoutGrid;
  activeColor: string;
}[] = [
  {
    id: 'inicio',
    menuId: 'inicio',
    subId: 'resumen',
    label: 'Inicio',
    icon: LayoutGrid,
    activeColor: 'text-cyan-300',
  },
  {
    id: 'reino',
    menuId: 'reino',
    subId: 'capital',
    label: 'Reino',
    icon: Crown,
    activeColor: 'text-amber-300',
  },
  {
    id: 'economia',
    menuId: 'economia',
    subId: 'cartera',
    label: 'Economía',
    icon: Wallet,
    activeColor: 'text-yellow-300',
  },
  {
    id: 'estadios',
    menuId: 'estadios',
    subId: 'arenas',
    label: 'Estadios',
    icon: Swords,
    activeColor: 'text-rose-300',
  },
  {
    id: 'mundo',
    menuId: 'mundo',
    subId: 'reinos',
    label: 'Mundo',
    icon: Globe2,
    activeColor: 'text-indigo-300',
  },
  {
    id: 'ia-voz',
    menuId: 'ia-voz',
    subId: 'voz-duelo',
    label: 'Voz IA',
    icon: Mic,
    activeColor: 'text-violet-300',
  },
];

export function MobileGameDock({
  activeMenuId,
  activeSubMenuId,
  unifiedMenuOpen,
  unreadNotifications,
  voiceActive,
  voiceSpeaking,
  cameraStyle,
  isPointerLocked,
  gravityEnabled,
  skyPreset,
  showCornerMinimap,
  musicPlayerVisible,
  isFullscreen,
  coordsText,
  onSelectMenu,
  onTouchMoveChange,
  onTogglePointerLock,
  onToggleGravity,
  onFocusCapital,
  onSpawnTroop,
  onCycleSky,
  onZoomIn,
  onZoomOut,
  onToggleCornerMinimap,
  onToggleMusicPlayer,
  onToggleFullscreen,
}: MobileGameDockProps) {
  const [joystickOpen, setJoystickOpen] = useState(
    () => cameraStyle === 'primera-persona'
  );
  const [quickToolsOpen, setQuickToolsOpen] = useState(false);
  const [stickKnob, setStickKnob] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });
  const [verticalHeld, setVerticalHeld] = useState<number>(0);

  const stickVecRef = useRef<{ fwd: number; strafe: number; vert: number }>({
    fwd: 0,
    strafe: 0,
    vert: 0,
  });
  const stickBaseRef = useRef<HTMLDivElement | null>(null);
  const stickPointerIdRef = useRef<number | null>(null);

  useEffect(() => {
    if (cameraStyle === 'primera-persona') {
      setJoystickOpen(true);
    }
  }, [cameraStyle]);

  useEffect(() => {
    return () => {
      onTouchMoveChange(0, 0, 0);
    };
  }, [onTouchMoveChange]);

  const isNightSky =
    skyPreset === 'noche-estrellada' || skyPreset === 'onirico-sueno';

  const applyStickPointer = (clientX: number, clientY: number) => {
    const el = stickBaseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxRadius = Math.max(24, rect.width * 0.36);
    const dx = clientX - cx;
    const dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    const clampedDist = Math.min(maxRadius, dist);
    const ang = Math.atan2(dy, dx);
    const kx = dist > 0.001 ? Math.cos(ang) * clampedDist : 0;
    const ky = dist > 0.001 ? Math.sin(ang) * clampedDist : 0;
    const normX = Math.max(-1, Math.min(1, kx / maxRadius));
    const normY = Math.max(-1, Math.min(1, -ky / maxRadius));
    setStickKnob({ x: kx, y: ky });
    stickVecRef.current.fwd = Math.abs(normY) < 0.08 ? 0 : normY;
    stickVecRef.current.strafe = Math.abs(normX) < 0.08 ? 0 : normX;
    onTouchMoveChange(
      stickVecRef.current.fwd,
      stickVecRef.current.strafe,
      stickVecRef.current.vert
    );
  };

  const resetStick = () => {
    stickPointerIdRef.current = null;
    setStickKnob({ x: 0, y: 0 });
    stickVecRef.current.fwd = 0;
    stickVecRef.current.strafe = 0;
    onTouchMoveChange(0, 0, stickVecRef.current.vert);
  };

  const setVerticalStep = (dir: number) => {
    setVerticalHeld(dir);
    stickVecRef.current.vert = dir;
    onTouchMoveChange(
      stickVecRef.current.fwd,
      stickVecRef.current.strafe,
      dir
    );
  };

  return (
    <div className="lg:hidden pointer-events-none flex w-full flex-col gap-1">
      {/* Row above dock: Compact Touch Thumbstick + Popover Quick Tools */}
      <div className="flex items-end justify-between gap-1.5">
        {/* Left-Thumb Virtual 3D Movement Pad */}
        {joystickOpen ? (
          <div className="pointer-events-auto flex items-end gap-1">
            <div className="flex flex-col items-center rounded-2xl border border-cyan-400/35 bg-[#050c1a]/88 p-1 shadow-2xl">
              <div
                ref={stickBaseRef}
                onPointerDown={(e) => {
                  e.preventDefault();
                  stickPointerIdRef.current = e.pointerId;
                  e.currentTarget.setPointerCapture(e.pointerId);
                  applyStickPointer(e.clientX, e.clientY);
                }}
                onPointerMove={(e) => {
                  if (stickPointerIdRef.current !== e.pointerId) return;
                  e.preventDefault();
                  applyStickPointer(e.clientX, e.clientY);
                }}
                onPointerUp={(e) => {
                  if (stickPointerIdRef.current !== e.pointerId) return;
                  e.preventDefault();
                  resetStick();
                }}
                onPointerCancel={resetStick}
                className="relative flex h-[74px] w-[74px] touch-none select-none items-center justify-center rounded-full border border-cyan-400/40 bg-[#040915]/95"
                aria-label="Joystick táctil de movimiento 3D"
              >
                <div className="pointer-events-none h-9 w-9 rounded-full border border-slate-700/70" />
                <div
                  style={{
                    transform: `translate3d(${stickKnob.x}px, ${stickKnob.y}px, 0)`,
                  }}
                  className="pointer-events-none absolute flex h-7 w-7 items-center justify-center rounded-full border border-cyan-300 bg-gradient-to-br from-cyan-400 to-sky-600 shadow-lg"
                >
                  <Compass className="h-3.5 w-3.5 text-slate-950" />
                </div>
              </div>
            </div>

            {/* Vertical Elevate / Descend buttons when airborne */}
            {!gravityEnabled && (
              <div className="flex flex-col gap-1">
                <button
                  type="button"
                  onPointerDown={() => setVerticalStep(1)}
                  onPointerUp={() => setVerticalStep(0)}
                  onPointerLeave={() => setVerticalStep(0)}
                  onPointerCancel={() => setVerticalStep(0)}
                  aria-label="Elevar cámara"
                  className={`flex h-8 w-8 touch-none items-center justify-center rounded-lg border transition-colors ${
                    verticalHeld > 0
                      ? 'border-cyan-300 bg-cyan-500 text-slate-950'
                      : 'border-slate-700/80 bg-[#050c1a]/90 text-cyan-200'
                  }`}
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onPointerDown={() => setVerticalStep(-1)}
                  onPointerUp={() => setVerticalStep(0)}
                  onPointerLeave={() => setVerticalStep(0)}
                  onPointerCancel={() => setVerticalStep(0)}
                  aria-label="Descender cámara"
                  className={`flex h-8 w-8 touch-none items-center justify-center rounded-lg border transition-colors ${
                    verticalHeld < 0
                      ? 'border-cyan-300 bg-cyan-500 text-slate-950'
                      : 'border-slate-700/80 bg-[#050c1a]/90 text-cyan-200'
                  }`}
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
        ) : (
          <div />
        )}

        {/* Right Side Popover: Collapsible World & Utility Controls */}
        <div className="pointer-events-auto relative flex flex-col items-end gap-1">
          {quickToolsOpen && (
            <div className="aeter-panel animate-mobile-sheet w-[min(272px,calc(100vw-1rem))] rounded-2xl border border-cyan-400/45 p-2 shadow-2xl">
              <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1">
                <span className="font-display text-[11px] font-bold text-amber-100">
                  Utilidades · {coordsText}
                </span>
                <button
                  type="button"
                  onClick={() => setQuickToolsOpen(false)}
                  aria-label="Cerrar controles rápidos"
                  className="rounded-lg p-0.5 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-4 gap-1 text-[9.5px] font-semibold">
                <button
                  type="button"
                  onClick={onZoomIn}
                  className="flex min-h-[36px] flex-col items-center justify-center gap-0.5 rounded-lg border border-slate-800 bg-[#071022] text-cyan-200 active:scale-95"
                >
                  <ZoomIn className="h-3.5 w-3.5" />
                  <span>Acercar</span>
                </button>
                <button
                  type="button"
                  onClick={onZoomOut}
                  className="flex min-h-[36px] flex-col items-center justify-center gap-0.5 rounded-lg border border-slate-800 bg-[#071022] text-cyan-200 active:scale-95"
                >
                  <ZoomOut className="h-3.5 w-3.5" />
                  <span>Alejar</span>
                </button>
                <button
                  type="button"
                  onClick={onCycleSky}
                  className="flex min-h-[36px] flex-col items-center justify-center gap-0.5 rounded-lg border border-slate-800 bg-[#071022] text-amber-200 active:scale-95"
                >
                  {isNightSky ? (
                    <Moon className="h-3.5 w-3.5 text-indigo-300" />
                  ) : (
                    <Sun className="h-3.5 w-3.5 text-amber-300" />
                  )}
                  <span>Cielo</span>
                </button>
                <button
                  type="button"
                  onClick={onToggleGravity}
                  className={`flex min-h-[36px] flex-col items-center justify-center gap-0.5 rounded-lg border active:scale-95 ${
                    gravityEnabled
                      ? 'border-emerald-400/70 bg-emerald-950/75 text-emerald-200'
                      : 'border-slate-800 bg-[#071022] text-slate-300'
                  }`}
                >
                  <Anchor className="h-3.5 w-3.5" />
                  <span>Grav.</span>
                </button>
                <button
                  type="button"
                  onClick={onToggleCornerMinimap}
                  className={`flex min-h-[36px] flex-col items-center justify-center gap-0.5 rounded-lg border active:scale-95 ${
                    showCornerMinimap
                      ? 'border-amber-400/70 bg-amber-950/60 text-amber-200'
                      : 'border-slate-800 bg-[#071022] text-slate-300'
                  }`}
                >
                  <MapIcon className="h-3.5 w-3.5" />
                  <span>Mapa</span>
                </button>
                <button
                  type="button"
                  onClick={onToggleMusicPlayer}
                  className={`flex min-h-[36px] flex-col items-center justify-center gap-0.5 rounded-lg border active:scale-95 ${
                    musicPlayerVisible
                      ? 'border-cyan-400/70 bg-cyan-950/65 text-cyan-200'
                      : 'border-slate-800 bg-[#071022] text-slate-300'
                  }`}
                >
                  <Music className="h-3.5 w-3.5" />
                  <span>Música</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setQuickToolsOpen(false);
                    onSelectMenu('inicio', 'unidades');
                  }}
                  className="flex min-h-[36px] flex-col items-center justify-center gap-0.5 rounded-lg border border-slate-800 bg-[#071022] text-emerald-200 active:scale-95"
                >
                  <Users className="h-3.5 w-3.5" />
                  <span>Nodos</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setQuickToolsOpen(false);
                    onSelectMenu('reino', 'muros-obras');
                  }}
                  className="flex min-h-[36px] flex-col items-center justify-center gap-0.5 rounded-lg border border-slate-800 bg-[#071022] text-sky-200 active:scale-95"
                >
                  <Shield className="h-3.5 w-3.5" />
                  <span>Obras</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setQuickToolsOpen(false);
                    onSelectMenu('sistema', 'codice');
                  }}
                  className="flex min-h-[36px] flex-col items-center justify-center gap-0.5 rounded-lg border border-slate-800 bg-[#071022] text-slate-200 active:scale-95"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Códice</span>
                </button>
                {cameraStyle === 'primera-persona' && (
                  <button
                    type="button"
                    onClick={onTogglePointerLock}
                    className={`flex min-h-[36px] flex-col items-center justify-center gap-0.5 rounded-lg border active:scale-95 ${
                      isPointerLocked
                        ? 'border-amber-300 bg-amber-500 text-slate-950'
                        : 'border-slate-800 bg-[#071022] text-amber-200'
                    }`}
                  >
                    <Crosshair className="h-3.5 w-3.5" />
                    <span>Ojo</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onToggleFullscreen}
                  className="flex min-h-[36px] flex-col items-center justify-center gap-0.5 rounded-lg border border-slate-800 bg-[#071022] text-slate-200 active:scale-95"
                >
                  {isFullscreen ? (
                    <Minimize2 className="h-3.5 w-3.5" />
                  ) : (
                    <Maximize2 className="h-3.5 w-3.5" />
                  )}
                  <span>Full</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Ultra-Compact Single-Row Micro Action Strip */}
      <div className="pointer-events-auto flex items-center justify-between gap-1 overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setJoystickOpen((v) => !v)}
            className={`aeter-pill ergo-btn min-h-[28px] px-2 py-0.5 text-[10px] ${
              joystickOpen
                ? 'border-cyan-400/80 bg-cyan-950/90 text-cyan-200'
                : 'text-slate-200'
            }`}
          >
            <Gamepad2 className="h-3 w-3 text-cyan-300" />
            <span>Mover</span>
          </button>

          <button
            type="button"
            onClick={onFocusCapital}
            className="aeter-pill ergo-btn min-h-[28px] border-amber-400/45 px-2 py-0.5 text-[10px] text-amber-200"
          >
            <Crown className="h-3 w-3 text-amber-300" />
            <span>Capital</span>
          </button>

          <button
            type="button"
            onClick={onSpawnTroop}
            className="aeter-pill ergo-btn min-h-[28px] border-emerald-400/45 px-2 py-0.5 text-[10px] text-emerald-200"
          >
            <UserPlus className="h-3 w-3 text-emerald-300" />
            <span>+Tropa</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => setQuickToolsOpen((v) => !v)}
          className={`aeter-pill ergo-btn min-h-[28px] px-2 py-0.5 text-[10px] shrink-0 ${
            quickToolsOpen
              ? 'border-amber-400 bg-amber-400 text-slate-950 font-bold'
              : 'border-slate-700 text-slate-100'
          }`}
        >
          <SlidersHorizontal className="h-3 w-3" />
          <span>Utilidades</span>
        </button>
      </div>

      {/* Slim Native Mobile App Bottom Navigation Dock */}
      <nav
        aria-label="Navegación principal móvil"
        className="mobile-dock-bar pointer-events-auto grid grid-cols-6 items-center gap-0.5 rounded-xl p-1"
      >
        {MOBILE_PRIMARY_TABS.map((tab) => {
          const isVoiceLive = tab.id === 'ia-voz' && (voiceActive || voiceSpeaking);
          const IconComp =
            tab.id === 'ia-voz' && voiceSpeaking ? Radio : tab.icon;
          const isActive =
            unifiedMenuOpen &&
            activeMenuId === tab.menuId &&
            (tab.id === 'inicio' ? activeSubMenuId === 'resumen' : true);

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectMenu(tab.menuId, tab.subId)}
              className={`relative flex min-h-[40px] flex-col items-center justify-center gap-0.5 rounded-lg px-0.5 py-0.5 text-[9.5px] font-semibold leading-none transition-colors active:scale-95 cursor-pointer ${
                isActive
                  ? 'bg-slate-800/85 text-white'
                  : isVoiceLive
                    ? 'bg-emerald-950/70 text-emerald-200'
                    : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 left-2 right-2 h-0.5 rounded-full bg-amber-400"
                />
              )}
              <IconComp
                className={`h-3.5 w-3.5 shrink-0 ${
                  isVoiceLive
                    ? 'text-emerald-300'
                    : isActive
                      ? tab.activeColor
                      : 'text-slate-400'
                }`}
              />
              <span className="truncate max-w-full">{tab.label}</span>
              {tab.id === 'ia-voz' && unreadNotifications > 0 && (
                <span className="absolute top-0.5 right-1 flex h-3 min-w-3 items-center justify-center rounded-md bg-rose-500 px-0.5 font-mono text-[8px] font-bold text-white tabular-nums">
                  {unreadNotifications}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
}

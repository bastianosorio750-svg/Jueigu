import { useState } from 'react';
import {
  Anchor,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Crosshair,
  Crown,
  Globe2,
  LayoutGrid,
  Mic,
  Moon,
  Radio,
  Shield,
  SlidersHorizontal,
  Sun,
  Swords,
  Tag,
  UserPlus,
  Users,
  Wallet,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { SkyPresetId } from '../types/lab';
import { CameraStyleOption, TelemetryMenuId } from './TopTelemetryBar';

interface EdgeMenuRailsProps {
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
  onSelectMenu: (menuId: TelemetryMenuId, subMenuId?: string) => void;
  onTogglePointerLock: () => void;
  onToggleGravity: () => void;
  onFocusCapital: () => void;
  onSpawnTroop: () => void;
  onCycleSky: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
}

interface LeftMenuShortcut {
  id: string;
  menuId: TelemetryMenuId;
  subId: string;
  label: string;
  title: string;
  colorClass: string;
  activeBorderClass: string;
  icon: typeof LayoutGrid;
}

const LEFT_MENU_SHORTCUTS: LeftMenuShortcut[] = [
  {
    id: 'inicio',
    menuId: 'inicio',
    subId: 'resumen',
    label: 'Inicio',
    title: 'Inicio y Resumen Estratégico',
    colorClass: 'text-cyan-300',
    activeBorderClass: 'border-cyan-400 bg-cyan-950/90',
    icon: LayoutGrid,
  },
  {
    id: 'unidades',
    menuId: 'inicio',
    subId: 'unidades',
    label: 'Unidades',
    title: 'Unidades, Roles, Cartas y Especificaciones',
    colorClass: 'text-emerald-300',
    activeBorderClass: 'border-emerald-400 bg-emerald-950/90',
    icon: Users,
  },
  {
    id: 'reino',
    menuId: 'reino',
    subId: 'capital',
    label: 'Reino',
    title: 'Mi Reino, Capital y Militares',
    colorClass: 'text-amber-300',
    activeBorderClass: 'border-amber-400 bg-amber-950/90',
    icon: Crown,
  },
  {
    id: 'obras',
    menuId: 'reino',
    subId: 'muros-obras',
    label: 'Obras',
    title: 'Muros Inteligentes, Obras y Fortificación',
    colorClass: 'text-sky-300',
    activeBorderClass: 'border-sky-400 bg-sky-950/90',
    icon: Shield,
  },
  {
    id: 'economia',
    menuId: 'economia',
    subId: 'cartera',
    label: 'Economía',
    title: 'Cartera, Mercados, Carreteras y Bancos',
    colorClass: 'text-yellow-300',
    activeBorderClass: 'border-yellow-400 bg-yellow-950/90',
    icon: Wallet,
  },
  {
    id: 'mundo',
    menuId: 'mundo',
    subId: 'reinos',
    label: 'Mundo',
    title: 'Reinos Externos, Atlas y Crónicas',
    colorClass: 'text-indigo-300',
    activeBorderClass: 'border-indigo-400 bg-indigo-950/90',
    icon: Globe2,
  },
  {
    id: 'estadios',
    menuId: 'estadios',
    subId: 'arenas',
    label: 'Estadios',
    title: 'Estadios 3D y Duelo de Cartas',
    colorClass: 'text-rose-300',
    activeBorderClass: 'border-rose-400 bg-rose-950/90',
    icon: Swords,
  },
  {
    id: 'voz',
    menuId: 'ia-voz',
    subId: 'voz-duelo',
    label: 'Voz IA',
    title: 'Voz Live IA, Guía y Duelo 2 Jugadores',
    colorClass: 'text-violet-300',
    activeBorderClass: 'border-violet-400 bg-violet-950/90',
    icon: Mic,
  },
  {
    id: 'codice',
    menuId: 'sistema',
    subId: 'codice',
    label: 'Sistema',
    title: 'Códice, Partidas y Configuración',
    colorClass: 'text-slate-200',
    activeBorderClass: 'border-slate-400 bg-slate-800/95',
    icon: BookOpen,
  },
];

export function EdgeMenuRails({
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
  onSelectMenu,
  onTogglePointerLock,
  onToggleGravity,
  onFocusCapital,
  onSpawnTroop,
  onCycleSky,
  onZoomIn,
  onZoomOut,
}: EdgeMenuRailsProps) {
  const [leftOpen, setLeftOpen] = useState(
    () => typeof window === 'undefined' || window.innerHeight >= 540
  );
  const [showLabels, setShowLabels] = useState(false);
  const [rightOpen, setRightOpen] = useState(
    () => typeof window === 'undefined' || window.innerHeight >= 640
  );

  const isNightSky =
    skyPreset === 'noche-estrellada' || skyPreset === 'onirico-sueno';

  return (
    <>
      {/* MARGEN IZQUIERDO: Menús desplegables con iconos referenciales */}
      <aside
        aria-label="Menús laterales del juego"
        className="pointer-events-auto flex max-h-full flex-col items-start gap-1 overflow-y-auto no-scrollbar py-0.5 shrink-0"
      >
        {!leftOpen ? (
          <button
            type="button"
            onClick={() => setLeftOpen(true)}
            title="Desplegar iconos de menús"
            className="edge-icon-btn relative text-amber-200 hover:border-amber-400"
          >
            <LayoutGrid className="h-4 w-4 text-amber-300" />
            <ChevronRight className="absolute -right-1 bottom-0.5 h-3 w-3 rounded-full bg-slate-950 text-cyan-300" />
            {unreadNotifications > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-400 px-1 font-mono text-[9px] font-bold text-slate-950">
                {unreadNotifications}
              </span>
            )}
          </button>
        ) : (
          <div
            className={`flex flex-col items-start gap-0.5 rounded-xl border border-slate-700/45 bg-[#050b18]/92 p-1 shadow-xl ${
              showLabels ? 'max-w-[138px] sm:max-w-[158px]' : ''
            }`}
          >
            <div className="flex w-full items-center justify-between gap-1 pb-0.5 mb-0.5 border-b border-slate-800/80">
              <button
                type="button"
                onClick={() => setLeftOpen(false)}
                title="Contraer barra de menús"
                className="flex h-6 w-full items-center justify-center gap-1 rounded-lg text-[10px] font-semibold text-slate-300 hover:bg-slate-800/80 hover:text-white cursor-pointer"
              >
                <ChevronLeft className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                {showLabels && <span>Menús</span>}
              </button>
            </div>

            {LEFT_MENU_SHORTCUTS.map((item, idx) => {
              const IconComp =
                item.id === 'voz' && voiceSpeaking ? Radio : item.icon;
              const isActive =
                unifiedMenuOpen &&
                activeMenuId === item.menuId &&
                (item.id === 'unidades' || item.id === 'obras'
                  ? activeSubMenuId === item.subId
                  : true);
              const isVoiceLive = item.id === 'voz' && (voiceActive || voiceSpeaking);
              const showDivider = idx === 7;

              return (
                <div key={item.id} className={showLabels ? 'w-full' : ''}>
                  {showDivider && (
                    <div className="my-0.5 h-px w-full bg-slate-800/90" aria-hidden="true" />
                  )}
                  <button
                    type="button"
                    onClick={() => onSelectMenu(item.menuId, item.subId)}
                    title={item.title}
                    className={`group relative flex items-center gap-2 rounded-lg border transition-colors cursor-pointer ${
                      showLabels ? 'h-7 w-full px-2 justify-start' : 'h-8 w-8 justify-center'
                    } ${
                      isActive
                        ? item.activeBorderClass
                        : isVoiceLive
                          ? 'border-emerald-400/75 bg-emerald-950/75'
                          : 'border-transparent bg-transparent hover:border-slate-700/80 hover:bg-slate-800/75'
                    }`}
                  >
                    <IconComp
                      className={`h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 ${
                        isVoiceLive ? 'text-emerald-300' : item.colorClass
                      }`}
                    />
                    {showLabels && (
                      <span className="truncate text-[11px] font-medium text-slate-100">
                        {item.label}
                      </span>
                    )}
                    {item.id === 'voz' && unreadNotifications > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-md bg-rose-500 px-1 font-mono text-[8.5px] font-bold text-white tabular-nums">
                        {unreadNotifications}
                      </span>
                    )}
                  </button>
                </div>
              );
            })}

            <button
              type="button"
              onClick={() => setShowLabels((v) => !v)}
              title={showLabels ? 'Mostrar solo iconos' : 'Mostrar nombres de menús'}
              className={`mt-0.5 flex h-6 sm:h-7 w-full items-center justify-center gap-1 rounded-lg border text-[10px] font-semibold cursor-pointer ${
                showLabels
                  ? 'border-cyan-400/60 bg-cyan-950/70 text-cyan-200'
                  : 'border-slate-800 bg-slate-900/90 text-slate-400 hover:text-white'
              }`}
            >
              <Tag className="h-3 w-3 shrink-0" />
              {showLabels && <span>Solo Iconos</span>}
            </button>
          </div>
        )}
      </aside>

      {/* MARGEN DERECHO: Acciones rápidas de cámara y mundo desplegables */}
      <aside
        aria-label="Acciones rápidas del mundo"
        className="pointer-events-auto flex max-h-full flex-col items-end gap-1 overflow-y-auto no-scrollbar py-0.5 shrink-0"
      >
        {!rightOpen ? (
          <button
            type="button"
            onClick={() => setRightOpen(true)}
            title="Desplegar controles de cámara y mundo"
            className="edge-icon-btn relative text-cyan-200 hover:border-cyan-400"
          >
            <SlidersHorizontal className="h-4 w-4 text-cyan-300" />
            <ChevronLeft className="absolute -left-1 bottom-0.5 h-3 w-3 rounded-full bg-slate-950 text-amber-300" />
          </button>
        ) : (
          <div className="flex flex-col items-center gap-0.5 rounded-xl border border-slate-700/45 bg-[#050b18]/92 p-1 shadow-xl">
            <button
              type="button"
              onClick={() => setRightOpen(false)}
              title="Contraer acciones rápidas"
              className="mb-0.5 flex h-6 w-8 items-center justify-center rounded-lg border-b border-slate-800/80 text-slate-300 hover:bg-slate-800/80 hover:text-white cursor-pointer"
            >
              <ChevronRight className="h-3.5 w-3.5 text-cyan-300" />
            </button>

            {cameraStyle === 'primera-persona' && (
              <button
                type="button"
                onClick={onTogglePointerLock}
                title="Fijar ojo libre para mirar cielo y suelo [L]"
                className={`flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                  isPointerLocked
                    ? 'border-amber-300 bg-amber-500 text-slate-950'
                    : 'border-slate-800/80 bg-[#070f21]/92 text-amber-300 hover:border-amber-400/70'
                }`}
              >
                <Crosshair className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </button>
            )}

            <button
              type="button"
              onClick={onToggleGravity}
              title={
                gravityEnabled
                  ? 'Gravedad activa en terreno [G] (clic para desactivar)'
                  : 'Gravedad desactivada [G] (clic para activar)'
              }
              className={`flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                gravityEnabled
                  ? 'border-emerald-400/75 bg-emerald-950/85 text-emerald-300'
                  : 'border-slate-800/80 bg-[#070f21]/92 text-slate-400 hover:border-slate-600 hover:text-white'
              }`}
            >
              <Anchor className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </button>

            <button
              type="button"
              onClick={onFocusCapital}
              title="Centrar cámara en Mi Capital"
              className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl border border-slate-800/80 bg-[#070f21]/92 text-amber-300 hover:border-amber-400/70 hover:bg-slate-800/90 cursor-pointer"
            >
              <Crown className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </button>

            <button
              type="button"
              onClick={onSpawnTroop}
              title="Desplegar nueva tropa aliada"
              className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl border border-slate-800/80 bg-[#070f21]/92 text-emerald-300 hover:border-emerald-400/70 hover:bg-slate-800/90 cursor-pointer"
            >
              <UserPlus className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </button>

            <button
              type="button"
              onClick={onCycleSky}
              title="Cambiar atmósfera / cielo del globo"
              className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl border border-slate-800/80 bg-[#070f21]/92 text-amber-200 hover:border-amber-400/70 hover:bg-slate-800/90 cursor-pointer"
            >
              {isNightSky ? (
                <Moon className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-indigo-300" />
              ) : (
                <Sun className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-amber-300" />
              )}
            </button>

            <button
              type="button"
              onClick={onZoomIn}
              title="Acercar cámara"
              className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl border border-slate-800/80 bg-[#070f21]/92 text-cyan-200 hover:border-cyan-400/70 hover:bg-slate-800/90 cursor-pointer"
            >
              <ZoomIn className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </button>

            <button
              type="button"
              onClick={onZoomOut}
              title="Alejar cámara"
              className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl border border-slate-800/80 bg-[#070f21]/92 text-cyan-200 hover:border-cyan-400/70 hover:bg-slate-800/90 cursor-pointer"
            >
              <ZoomOut className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </button>
          </div>
        )}
      </aside>
    </>
  );
}

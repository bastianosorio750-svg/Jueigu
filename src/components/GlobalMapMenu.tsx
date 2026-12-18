import { useEffect, useRef, useState } from 'react';
import {
  BrainCircuit,
  ChevronDown,
  Globe2,
  RefreshCw,
  Swords,
  Trophy,
} from 'lucide-react';
import { ROOM_METADATA, RoomId } from '../types/lab';
import { playLabTone } from '../utils/audio';

const NODE_COUNT_OPTIONS = [0, 250, 1000] as const;

export function GlobalMapMenu({
  initialNodeCount,
  onChangeInitialNodeCount,
  onOpenStadiums,
  onRegenerateGlobalMap,
  audioEnabled,
}: {
  activeRoom?: RoomId;
  initialNodeCount: number;
  onChangeInitialNodeCount: (count: number) => void;
  onSelectRoom?: (roomId: RoomId) => void;
  onOpenStadiums?: () => void;
  onRegenerateGlobalMap: () => void;
  audioEnabled: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLElement>(null);

  const globalMeta = ROOM_METADATA['mapa-global'];

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node) &&
        isOpen
      ) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleToggle = () => {
    const next = !isOpen;
    setIsOpen(next);
    playLabTone(audioEnabled, next ? 700 : 480, 0.06, 'triangle', 0.025);
  };

  return (
    <nav
      ref={containerRef}
      aria-label="Configuración de Piara: Dimensión Única"
      className="relative z-40 w-fit"
    >
      <button
        type="button"
        onClick={handleToggle}
        aria-expanded={isOpen}
        aria-controls="global-map-dropdown-panel"
        className="flex items-center gap-1.5 rounded-lg border border-cyan-500/60 bg-[#082034] px-2 py-1 font-mono text-[11px] font-semibold tracking-wide text-cyan-100 transition-colors hover:bg-[#0c2c46] sm:px-2.5 sm:text-xs cursor-pointer"
      >
        <Globe2 className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
        <span className="whitespace-nowrap sm:hidden">Dimensión</span>
        <span className="hidden whitespace-nowrap sm:inline">Dimensión Única</span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-cyan-400 transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div
          id="global-map-dropdown-panel"
          role="menu"
          className="sci-scroll fixed top-11 left-3 z-50 max-h-[82dvh] w-[400px] max-w-[calc(100vw-1.5rem)] overflow-y-auto rounded-xl border border-slate-700/90 bg-[#060c1a] p-4 shadow-2xl font-sans"
        >
          <div className="mb-3 rounded-lg border border-cyan-500/35 bg-[#091628] p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-xs font-bold text-cyan-200">
                Piara: Dimensión Única · 100k × 100k
              </span>
              <span className="font-mono text-[10px] font-bold text-cyan-300">
                {globalMeta.code}
              </span>
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
              Una sola dimensión sin salas alternas: para obtener recursos científicos, conocimiento, fama y los 50 Dones del Vacío debes combatir y vencer dentro de los 40 Estadios.
            </p>
          </div>

          <div className="mb-3 flex flex-col gap-1.5">
            <div className="flex items-start gap-2 rounded border border-slate-800 bg-[#0a1324] px-2.5 py-2 text-[11px]">
              <Swords className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" />
              <div>
                <div className="font-bold text-rose-200">
                  40 Estadios de Combate por Recursos y Premios
                </div>
                <div className="text-slate-400">
                  Coliseos 3D integrados en el mapa. Gana duelos frente a sus Guardianes para cobrar botín y desbloquear Dones.
                </div>
              </div>
            </div>
            <div className="flex items-start gap-2 rounded border border-slate-800 bg-[#0a1324] px-2.5 py-2 text-[11px]">
              <Trophy className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
              <div>
                <div className="font-bold text-amber-200">
                  100 Tecnologías, Reinos N² y Bancos
                </div>
                <div className="text-slate-400">
                  Invierte recursos ganados en Estadios en la Matriz de Síntesis, Mercado, Armería y Delegación Real de Reinos.
                </div>
              </div>
            </div>
            <div className="flex items-start gap-2 rounded border border-slate-800 bg-[#0a1324] px-2.5 py-2 text-[11px]">
              <BrainCircuit className="mt-0.5 h-3.5 w-3.5 shrink-0 text-violet-400" />
              <div>
                <div className="font-bold text-violet-200">
                  Personalidad, Razonamiento y Pensamientos
                </div>
                <div className="text-slate-400">
                  Cada nodo razona, aprende del entorno y revela sus pensamientos ocultos (💭) al dialogar.
                </div>
              </div>
            </div>
          </div>

          <div className="mb-3 rounded-lg border border-slate-800 bg-[#0b1224] p-2.5">
            <div className="mb-1.5 flex items-center justify-between text-[10px]">
              <span className="font-semibold text-slate-300">
                Simulación inicial del mapa:
              </span>
              <span className="font-bold text-cyan-300 tabular-nums">
                {initialNodeCount === 0
                  ? 'Vacío (0)'
                  : `${initialNodeCount.toLocaleString('es-ES')} reinos IA`}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {NODE_COUNT_OPTIONS.map((cnt) => {
                const selected = initialNodeCount === cnt;
                return (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => {
                      onChangeInitialNodeCount(cnt);
                      playLabTone(audioEnabled, 600, 0.05, 'sine', 0.02);
                    }}
                    className={`rounded border px-2 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                      selected
                        ? 'border-cyan-400 bg-cyan-950/70 text-cyan-100'
                        : 'border-slate-700 bg-[#070d1c] text-slate-300 hover:border-cyan-500/50'
                    }`}
                  >
                    {cnt === 0 ? 'Vacío (0)' : `${cnt} reinos`}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            {onOpenStadiums && (
              <button
                type="button"
                onClick={() => {
                  onOpenStadiums();
                  setIsOpen(false);
                }}
                className="flex w-full items-center justify-center gap-2 rounded-md border border-rose-400/80 bg-rose-900/70 px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-rose-800 cursor-pointer"
              >
                <Swords className="h-3.5 w-3.5" />
                <span>Abrir Estadios de Combate</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                onRegenerateGlobalMap();
                setIsOpen(false);
              }}
              className="flex w-full items-center justify-center gap-2 rounded-md border border-amber-500/60 bg-amber-950/55 px-3 py-1.5 text-[11px] font-semibold text-amber-200 transition-colors hover:bg-amber-900/65 cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>
                {initialNodeCount === 0
                  ? 'Reiniciar mapa en blanco (0 reinos)'
                  : `Reiniciar simulación (${initialNodeCount.toLocaleString('es-ES')} reinos)`}
              </span>
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}

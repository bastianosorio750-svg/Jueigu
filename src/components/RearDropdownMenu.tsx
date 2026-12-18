import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Pause, Play, RotateCcw } from 'lucide-react';
import {
  EXPERIMENT_ROOM_IDS,
  ROOM_METADATA,
  RoomId,
  STADIUM_ROOM_IDS,
} from '../types/lab';
import { playLabTone } from '../utils/audio';

interface RearDropdownMenuProps {
  activeRoom: RoomId;
  onSelectRoom: (roomId: RoomId) => void;
  isPaused: boolean;
  onTogglePause: () => void;
  onResetRoom: () => void;
  showVectors: boolean;
  onToggleVectors: (val: boolean) => void;
  audioEnabled: boolean;
  onToggleAudio: (val: boolean) => void;
}

export function RearDropdownMenu({
  activeRoom,
  onSelectRoom,
  isPaused,
  onTogglePause,
  onResetRoom,
  showVectors,
  onToggleVectors,
  audioEnabled,
  onToggleAudio,
}: RearDropdownMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [expExpanded, setExpExpanded] = useState(true);
  const [estExpanded, setEstExpanded] = useState(false);
  const containerRef = useRef<HTMLElement>(null);

  const activeMeta = ROOM_METADATA[activeRoom];
  const isStadiumActive = activeMeta.group === 'estadio';

  useEffect(() => {
    if (isStadiumActive) {
      setEstExpanded(true);
    } else {
      setExpExpanded(true);
    }
  }, [isStadiumActive]);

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

  const handleToggleMenu = () => {
    const next = !isOpen;
    setIsOpen(next);
    playLabTone(audioEnabled, next ? 620 : 410, 0.06, 'triangle', 0.025);
  };

  const handleNavigate = (roomId: RoomId) => {
    onSelectRoom(roomId);
    setIsOpen(false);
  };

  const groupBadge =
    activeMeta.group === 'estadio'
      ? `Salas · Estadio ${activeMeta.num}/05`
      : activeMeta.group === 'exp'
        ? `Salas · Exp. ${activeMeta.num}/04`
        : 'Salas y Estadios';

  return (
    <nav
      ref={containerRef}
      aria-label="Menú principal de salas y estadios"
      className="relative z-40 w-fit"
    >
      <button
        type="button"
        onClick={handleToggleMenu}
        aria-expanded={isOpen}
        aria-controls="rear-dropdown-panel"
        className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold tracking-wide transition-colors cursor-pointer ${
          activeMeta.group === 'exp' || activeMeta.group === 'estadio'
            ? 'border-cyan-400/75 bg-[#0b1b36] text-cyan-200 hover:bg-[#10254a]'
            : 'border-cyan-500/40 bg-[#081326] text-cyan-300 hover:bg-[#0e1e3a]'
        }`}
      >
        <span
          className={`h-2 w-2 rounded-full shrink-0 ${
            isPaused ? 'bg-amber-400' : 'bg-emerald-400'
          }`}
          aria-hidden="true"
        />
        <span className="whitespace-nowrap">{groupBadge}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-cyan-400 transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div
          id="rear-dropdown-panel"
          role="menu"
          className="sci-scroll absolute top-[calc(100%+6px)] left-0 max-h-[82dvh] w-[390px] max-w-[calc(100vw-1.5rem)] overflow-y-auto rounded-xl border border-cyan-500/50 bg-[#060c1b] p-4 shadow-2xl"
        >
          {/* Submenú 1: Experimentación */}
          <div className="mb-2.5 overflow-hidden rounded-lg border border-slate-800 bg-[#0a1326]">
            <button
              type="button"
              aria-expanded={expExpanded}
              onClick={() => {
                const next = !expExpanded;
                setExpExpanded(next);
                playLabTone(audioEnabled, next ? 540 : 420, 0.05, 'sine', 0.02);
              }}
              className="flex w-full items-center justify-between bg-[#0f1c36] px-3.5 py-2.5 text-left font-mono text-xs font-semibold text-slate-100 transition-colors hover:bg-[#152647] cursor-pointer"
            >
              <span className="flex items-center gap-2.5">
                <span className="h-2 w-2 rounded-full bg-cyan-400" aria-hidden="true" />
                <span>Experimentación</span>
              </span>
              <span className="flex items-center gap-2 text-[11px] font-normal text-slate-400">
                <span>4 salas</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-cyan-400 transition-transform duration-200 ${
                    expExpanded ? 'rotate-180' : ''
                  }`}
                />
              </span>
            </button>

            {expExpanded && (
              <div className="flex flex-col gap-1.5 p-2">
                {EXPERIMENT_ROOM_IDS.map((roomId) => {
                  const meta = ROOM_METADATA[roomId];
                  const isAct = activeRoom === roomId;
                  return (
                    <a
                      key={roomId}
                      href={meta.hash}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavigate(roomId);
                      }}
                      className={`flex items-center justify-between rounded-md border px-3 py-2 font-mono transition-colors ${
                        isAct
                          ? 'border-cyan-400/70 bg-cyan-950/50 text-white'
                          : 'border-slate-800/80 bg-[#070f20] text-slate-300 hover:border-cyan-500/40 hover:bg-slate-800/60'
                      }`}
                    >
                      <div className="min-w-0 pr-2">
                        <div className="truncate text-xs font-semibold text-slate-100">
                          {meta.shortTitle}
                        </div>
                        <div className="truncate text-[11px] text-slate-400">
                          {meta.description}
                        </div>
                      </div>
                      <span
                        className={`shrink-0 text-[11px] font-semibold ${
                          isAct ? 'text-emerald-400' : 'text-cyan-400'
                        }`}
                      >
                        {isAct ? 'Activa' : 'Abrir'}
                      </span>
                    </a>
                  );
                })}
              </div>
            )}
          </div>

          {/* Submenú 2: Estadios (5 salas vacías) */}
          <div className="mb-3 overflow-hidden rounded-lg border border-slate-800 bg-[#0a1326]">
            <button
              type="button"
              aria-expanded={estExpanded}
              onClick={() => {
                const next = !estExpanded;
                setEstExpanded(next);
                playLabTone(audioEnabled, next ? 540 : 420, 0.05, 'sine', 0.02);
              }}
              className="flex w-full items-center justify-between bg-[#0f1c36] px-3.5 py-2.5 text-left font-mono text-xs font-semibold text-slate-100 transition-colors hover:bg-[#152647] cursor-pointer"
            >
              <span className="flex items-center gap-2.5">
                <span className="h-2 w-2 rounded-full bg-amber-400" aria-hidden="true" />
                <span>Estadios</span>
              </span>
              <span className="flex items-center gap-2 text-[11px] font-normal text-slate-400">
                <span>5 vacías</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-amber-400 transition-transform duration-200 ${
                    estExpanded ? 'rotate-180' : ''
                  }`}
                />
              </span>
            </button>

            {estExpanded && (
              <div className="flex flex-col gap-1.5 p-2">
                {STADIUM_ROOM_IDS.map((roomId) => {
                  const meta = ROOM_METADATA[roomId];
                  const isAct = activeRoom === roomId;
                  return (
                    <a
                      key={roomId}
                      href={meta.hash}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavigate(roomId);
                      }}
                      className={`flex items-center justify-between rounded-md border px-3 py-2 font-mono transition-colors ${
                        isAct
                          ? 'border-amber-400/70 bg-amber-950/35 text-white'
                          : 'border-slate-800/80 bg-[#070f20] text-slate-300 hover:border-amber-500/40 hover:bg-slate-800/60'
                      }`}
                    >
                      <div className="min-w-0 pr-2">
                        <div className="truncate text-xs font-semibold text-slate-100">
                          {meta.shortTitle}
                        </div>
                        <div className="truncate text-[11px] text-slate-400">
                          {meta.description}
                        </div>
                      </div>
                      <span
                        className={`shrink-0 text-[11px] font-semibold ${
                          isAct ? 'text-emerald-400' : 'text-amber-400'
                        }`}
                      >
                        {isAct ? 'Activa' : 'Vacía'}
                      </span>
                    </a>
                  );
                })}
              </div>
            )}
          </div>

          {/* Control Global de Simulación */}
          <div className="border-t border-slate-800 pt-3">
            <div className="mb-2 text-[11px] font-semibold tracking-wide text-slate-400">
              Control Global de Simulación
            </div>
            <div className="flex flex-col gap-1.5">
              <button
                type="button"
                onClick={() => {
                  onTogglePause();
                  setIsOpen(false);
                }}
                className="flex w-full items-center justify-between rounded-md border border-slate-800 bg-[#0a1326] px-3 py-2 font-mono text-xs text-slate-200 transition-colors hover:border-cyan-500/50 hover:bg-slate-800/70 cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  {isPaused ? (
                    <Play className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Pause className="h-3.5 w-3.5 text-amber-400" />
                  )}
                  <span>{isPaused ? 'Reanudar Física' : 'Pausar Física'}</span>
                </span>
                <span
                  className={
                    isPaused
                      ? 'text-amber-400 font-semibold'
                      : 'text-emerald-400 font-semibold'
                  }
                >
                  {isPaused ? 'Pausada' : 'Activa'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onResetRoom();
                  setIsOpen(false);
                }}
                className="flex w-full items-center justify-between rounded-md border border-slate-800 bg-[#0a1326] px-3 py-2 font-mono text-xs text-slate-200 transition-colors hover:border-cyan-500/50 hover:bg-slate-800/70 cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <RotateCcw className="h-3.5 w-3.5 text-cyan-400" />
                  <span>Reiniciar Habitación Actual</span>
                </span>
                <span className="text-slate-400">Reset</span>
              </button>
            </div>
          </div>

          {/* Instrumentación */}
          <div className="mt-3 border-t border-slate-800 pt-3">
            <div className="mb-2 text-[11px] font-semibold tracking-wide text-slate-400">
              Instrumentación
            </div>
            <label className="flex cursor-pointer items-center justify-between py-1.5 font-mono text-xs text-slate-300">
              <span>Mostrar Vectores (v / F)</span>
              <input
                type="checkbox"
                checked={showVectors}
                onChange={(e) => onToggleVectors(e.target.checked)}
                className="h-4 w-4 accent-cyan-400 cursor-pointer"
              />
            </label>
            <label className="flex cursor-pointer items-center justify-between py-1.5 font-mono text-xs text-slate-300">
              <span>Audio de Colisiones y Eventos</span>
              <input
                type="checkbox"
                checked={audioEnabled}
                onChange={(e) => onToggleAudio(e.target.checked)}
                className="h-4 w-4 accent-cyan-400 cursor-pointer"
              />
            </label>
          </div>
        </div>
      )}
    </nav>
  );
}

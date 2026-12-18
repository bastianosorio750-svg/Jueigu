import { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  Compass,
  FlaskConical,
  Hammer,
  Trees,
} from 'lucide-react';
import {
  OPEN_WORLD_ROOM_IDS,
  ROOM_METADATA,
  RoomId,
} from '../types/lab';
import {
  INITIAL_NODE_FOOD,
  INITIAL_NODE_WOOD,
  MAIN_STRUCTURE_SPECS,
  NodeProfessionKey,
  PROFESSION_CATALOG,
} from '../utils/techTree';
import { playLabTone } from '../utils/audio';

interface NewWorldMenuProps {
  activeRoom: RoomId;
  onSelectRoom: (roomId: RoomId) => void;
  defaultProfession: NodeProfessionKey;
  onChangeDefaultProfession: (prof: NodeProfessionKey) => void;
  onOpenTechTree: () => void;
  onOpenLore: () => void;
  audioEnabled: boolean;
}

export function NewWorldMenu({
  activeRoom,
  onSelectRoom,
  defaultProfession,
  onChangeDefaultProfession,
  onOpenTechTree,
  onOpenLore,
  audioEnabled,
}: NewWorldMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [mapsExpanded, setMapsExpanded] = useState(true);
  const [rolesExpanded, setRolesExpanded] = useState(true);
  const containerRef = useRef<HTMLElement>(null);

  const activeMeta = ROOM_METADATA[activeRoom];
  const isWorldActive = activeMeta.group === 'mundo';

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
    playLabTone(audioEnabled, next ? 660 : 440, 0.06, 'triangle', 0.025);
  };

  return (
    <nav
      ref={containerRef}
      aria-label="Nuevo menú de mundos 3D sin barreras y oficios"
      className="relative z-40 w-fit"
    >
      <button
        type="button"
        onClick={handleToggleMenu}
        aria-expanded={isOpen}
        aria-controls="new-world-dropdown-panel"
        className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold tracking-wide transition-colors cursor-pointer ${
          isWorldActive
            ? 'border-emerald-400/75 bg-[#09241e] text-emerald-100 hover:bg-[#0d322a]'
            : 'border-emerald-500/45 bg-[#081722] text-emerald-300 hover:bg-[#0f2431]'
        }`}
      >
        <Compass className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
        <span className="whitespace-nowrap">
          {isWorldActive
            ? `Mundo 3D · ${activeMeta.shortTitle}`
            : 'Mundo 3D y Oficios'}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-emerald-400 transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div
          id="new-world-dropdown-panel"
          role="menu"
          className="sci-scroll absolute top-[calc(100%+6px)] left-0 max-h-[82dvh] w-[420px] max-w-[calc(100vw-1.5rem)] overflow-y-auto rounded-xl border border-emerald-500/50 bg-[#060f19] p-4 shadow-2xl"
        >
          {/* Submenú 1: Mapas 3D Amplios Sin Barreras */}
          <div className="mb-2.5 overflow-hidden rounded-lg border border-slate-800 bg-[#0a1326]">
            <button
              type="button"
              aria-expanded={mapsExpanded}
              onClick={() => {
                setMapsExpanded((v) => !v);
                playLabTone(audioEnabled, 540, 0.05, 'sine', 0.02);
              }}
              className="flex w-full items-center justify-between bg-[#0e2030] px-3.5 py-2.5 text-left font-mono text-xs font-semibold text-slate-100 transition-colors hover:bg-[#142c42] cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Trees className="h-3.5 w-3.5 text-emerald-400" />
                <span>Submenú 1 · Mapas 3D Sin Barreras</span>
              </span>
              <span className="flex items-center gap-2 text-[11px] font-normal text-slate-400">
                <span>2 mapas</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-emerald-400 transition-transform duration-200 ${
                    mapsExpanded ? 'rotate-180' : ''
                  }`}
                />
              </span>
            </button>

            {mapsExpanded && (
              <div className="flex flex-col gap-1.5 p-2">
                <p className="px-1 text-[10px] font-mono text-slate-400">
                  Terrenos abiertos sin muros perimetrales, con árboles de madera o fruta y minas ocultas por descubrir.
                </p>
                {OPEN_WORLD_ROOM_IDS.map((roomId) => {
                  const meta = ROOM_METADATA[roomId];
                  const isAct = activeRoom === roomId;
                  return (
                    <a
                      key={roomId}
                      href={meta.hash}
                      onClick={(e) => {
                        e.preventDefault();
                        onSelectRoom(roomId);
                        setIsOpen(false);
                      }}
                      className={`flex items-center justify-between rounded-md border px-3 py-2 font-mono transition-colors ${
                        isAct
                          ? 'border-emerald-400/75 bg-emerald-950/45 text-white'
                          : 'border-slate-800/80 bg-[#070f20] text-slate-300 hover:border-emerald-500/45 hover:bg-slate-800/60'
                      }`}
                    >
                      <div className="min-w-0 pr-2">
                        <div className="truncate text-xs font-semibold text-slate-100">
                          {meta.shortTitle} ({meta.dimensions})
                        </div>
                        <div className="truncate text-[10px] text-slate-400">
                          {meta.description}
                        </div>
                      </div>
                      <span
                        className={`shrink-0 text-[11px] font-semibold ${
                          isAct ? 'text-emerald-300' : 'text-cyan-300'
                        }`}
                      >
                        {isAct ? 'Activo' : 'Explorar'}
                      </span>
                    </a>
                  );
                })}
              </div>
            )}
          </div>

          {/* Submenú 2: Oficios de Nodos, Estructuras Principales y Tecnología */}
          <div className="overflow-hidden rounded-lg border border-slate-800 bg-[#0a1326]">
            <button
              type="button"
              aria-expanded={rolesExpanded}
              onClick={() => {
                setRolesExpanded((v) => !v);
                playLabTone(audioEnabled, 520, 0.05, 'sine', 0.02);
              }}
              className="flex w-full items-center justify-between bg-[#111c33] px-3.5 py-2.5 text-left font-mono text-xs font-semibold text-slate-100 transition-colors hover:bg-[#192848] cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Hammer className="h-3.5 w-3.5 text-amber-400" />
                <span>Submenú 2 · Oficios, Estructuras y Ciencia</span>
              </span>
              <ChevronDown
                className={`h-3.5 w-3.5 text-amber-400 transition-transform duration-200 ${
                  rolesExpanded ? 'rotate-180' : ''
                }`}
              />
            </button>

            {rolesExpanded && (
              <div className="flex flex-col gap-2.5 p-2.5 font-mono">
                {/* Selector de Oficio Inicial para Nuevos Nodos */}
                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between text-[10px] text-slate-300">
                    <span className="font-semibold text-amber-300">
                      Oficio por defecto al crear nodo:
                    </span>
                    <span className="text-emerald-300 tabular-nums">
                      +{INITIAL_NODE_FOOD} Alim. · +{INITIAL_NODE_WOOD} Mad.
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-1">
                    {PROFESSION_CATALOG.map((prof) => {
                      const active = defaultProfession === prof.key;
                      return (
                        <button
                          key={prof.key}
                          type="button"
                          onClick={() => onChangeDefaultProfession(prof.key)}
                          title={prof.roleRule}
                          className={`rounded border px-2 py-1 text-left text-[10px] transition-colors cursor-pointer ${
                            active
                              ? 'font-bold text-white'
                              : 'border-slate-800 bg-[#070f20] text-slate-300 hover:border-slate-600'
                          }`}
                          style={
                            active
                              ? {
                                  borderColor: prof.accentCss,
                                  backgroundColor: `${prof.accentCss}24`,
                                }
                              : undefined
                          }
                        >
                          <div className="truncate">{prof.label}</div>
                        </button>
                      );
                    })}
                  </div>
                  <div className="rounded border border-slate-800 bg-[#050b18] px-2 py-1 text-[10px] text-slate-300">
                    <strong className="text-cyan-300">Regla:</strong>{' '}
                    {
                      PROFESSION_CATALOG.find((p) => p.key === defaultProfession)
                        ?.roleRule
                    }
                  </div>
                </div>

                {/* Las 3 Estructuras Construibles + Red Bancaria Inmutable */}
                <div className="flex flex-col gap-1 border-t border-slate-800 pt-2">
                  <div className="text-[10px] font-semibold text-cyan-300">
                    Estructuras Construibles (50 Alimento + 100 Madera):
                  </div>
                  <div className="flex flex-col gap-1">
                    {MAIN_STRUCTURE_SPECS.map((st) => (
                      <div
                        key={st.kind}
                        className="rounded border border-slate-800/90 bg-[#050b18] px-2 py-1 text-[10px]"
                      >
                        <div className="flex items-center justify-between font-bold">
                          <span style={{ color: st.accentCss }}>{st.label}</span>
                          <span className="text-slate-400 tabular-nums">
                            {st.baseFoodCost} alim · {st.baseWoodCost} mad
                          </span>
                        </div>
                        <div className="text-slate-400">{st.effectSummary}</div>
                      </div>
                    ))}
                  </div>
                  <div className="rounded border border-amber-500/35 bg-amber-950/20 px-2 py-1 text-[10px] text-amber-200">
                    <strong>Bancos, Estructuras y Sucursales (Munddi · Paz · Fe):</strong>{' '}
                    Sedes del mundo; <strong>no pueden ser creadas por nodos ni jugadores</strong>.
                  </div>
                </div>

                {/* Accesos directos: Tecnologías de los Bancos + Historia Proyecto Piara */}
                <div className="flex flex-col gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onOpenTechTree();
                      setIsOpen(false);
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-md border border-violet-400/75 bg-violet-950/60 px-3 py-2 text-xs font-bold text-violet-100 hover:bg-violet-900/70 cursor-pointer"
                  >
                    <FlaskConical className="h-3.5 w-3.5 text-violet-300" />
                    <span>Tecnologías de los Bancos (Árbol)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onOpenLore();
                      setIsOpen(false);
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-md border border-amber-400/75 bg-amber-950/55 px-3 py-2 text-xs font-bold text-amber-100 hover:bg-amber-900/65 cursor-pointer"
                  >
                    <BookOpen className="h-3.5 w-3.5 text-amber-300" />
                    <span>Historia y Lore · Proyecto Piara</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

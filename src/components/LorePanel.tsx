import { BookOpen, Copy, Landmark, Layers, Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import {
  AETER_BANKS,
  PIARA_CONVERGENCE_CHRONICLES,
} from '../utils/aeterChronicles';
import { PIARA_LORE_SECTIONS } from '../utils/diplomacyLore';
import { BANK_CATALOG } from '../utils/techTree';
import { GameCodexModal } from './GameCodexModal';

interface LorePanelProps {
  onClose?: () => void;
  compact?: boolean;
}

export function LorePanel({ onClose, compact = false }: LorePanelProps) {
  const [isCodexOpen, setIsCodexOpen] = useState(false);

  return (
    <div className="flex flex-col gap-4 font-sans text-slate-200">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5">
          <BookOpen className="h-5 w-5 text-amber-400 shrink-0" />
          <div>
            <h2 className="text-base font-bold text-slate-100">
              Piara Eterno: La Convergencia Dimensional · Canon Beta
            </h2>
            <p className="font-mono text-xs text-slate-400">
              100,014 Fragmentos, los Cinco Bancos del Aéter, Los Ecos Libres (6.ª Fuerza) y Cartografía 1–50
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsCodexOpen(true)}
            className="flex items-center gap-1.5 rounded-md border border-cyan-500/50 bg-cyan-950/75 px-3 py-1.5 font-mono text-xs font-semibold text-cyan-200 hover:border-cyan-400 cursor-pointer whitespace-nowrap shrink-0 shadow-sm"
          >
            <Copy className="h-3.5 w-3.5 text-cyan-400" />
            <span>Códice y Copiar Manual</span>
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar historia"
              className="flex items-center gap-1.5 rounded-md border border-slate-700 bg-[#0b152a] px-3 py-1.5 font-mono text-xs font-semibold text-slate-200 hover:border-amber-400 cursor-pointer whitespace-nowrap shrink-0"
            >
              <X className="h-3.5 w-3.5" />
              <span>Cerrar</span>
            </button>
          )}
        </div>
      </div>

      {isCodexOpen && <GameCodexModal onClose={() => setIsCodexOpen(false)} />}

      {/* Crónicas Fundacionales · La Gran Convergencia y El Pacto de los Ecos */}
      <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 lg:grid-cols-3">
        {PIARA_CONVERGENCE_CHRONICLES.map((ch) => (
          <div
            key={ch.id}
            className="rounded-lg border border-slate-800 bg-[#061022] p-3"
          >
            <div
              className="mb-1 flex items-center gap-1.5 text-xs font-bold"
              style={{ color: ch.accentCss }}
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span>{ch.title}</span>
            </div>
            <p className="text-[11px] leading-relaxed text-slate-300">
              {ch.text}
            </p>
          </div>
        ))}
      </div>

      {/* Sexta Fuerza Destacada: Los Ecos Libres */}
      <div className="rounded-lg border border-emerald-500/45 bg-[#061616] p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
            <Sparkles className="h-4 w-4 text-emerald-400 shrink-0" />
            <span>Sexta Fuerza · Los Ecos Libres (El Pacto de los Ecos)</span>
          </div>
          <span className="font-mono text-[10px] font-semibold text-teal-200">
            Fundadores: Eco (Aura 7) &amp; Kieran
          </span>
        </div>
        <p className="mt-1.5 text-[11px] leading-relaxed text-slate-200">
          Nacida tras la negativa de Eco a someterse a un único Banco y el cruce de Kieran sobre el puente hacia la libre voluntad, esta coalición descentralizada reúne a ciudadanos y Conquistadores bajo el principio de cooperación, consenso y autodeterminación sobre el mapa de 40,000 cuadros.
        </p>
      </div>

      {/* Los Cinco Bancos del Aéter (Líderes, Poderes y Filosofías) */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
        {AETER_BANKS.map((ab) => (
          <div
            key={ab.key}
            className="flex flex-col justify-between gap-1.5 rounded-lg border border-slate-800 bg-[#070e1e] p-2.5"
            style={{ borderTopWidth: 2, borderTopColor: ab.colorCss }}
          >
            <div>
              <div
                className="flex items-center gap-1.5 text-xs font-bold"
                style={{ color: ab.colorCss }}
              >
                <Landmark className="h-3.5 w-3.5 shrink-0" />
                <span>{ab.fullName}</span>
              </div>
              <p className="mt-1 text-[10px] leading-snug text-slate-300">
                {ab.desc}
              </p>
            </div>
            <div className="border-t border-slate-800/80 pt-1.5 text-[10px] space-y-0.5">
              <div>
                <span className="text-slate-400">Poder: </span>
                <span className="font-semibold" style={{ color: ab.colorCss }}>
                  {ab.poder}
                </span>
              </div>
              <div>
                <span className="text-slate-400">Líder: </span>
                <span className="text-slate-200">{ab.lider}</span>
              </div>
              <div className="text-emerald-300 font-semibold">
                {ab.bonusLabel}
              </div>
              <div className="italic text-slate-400">&ldquo;{ab.filosofia}&rdquo;</div>
            </div>
          </div>
        ))}
      </div>

      {/* Tres Potencias Bancarias Físicas del Mapa */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {BANK_CATALOG.map((bank) => (
          <div
            key={bank.id}
            className="flex flex-col gap-1.5 rounded-lg border border-slate-800 bg-[#081022] p-3"
          >
            <div className="flex items-center gap-2 text-sm font-bold" style={{ color: bank.accentCss }}>
              <Landmark className="h-4 w-4 shrink-0" />
              <span>{bank.name} (Red Territorial 3×)</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              <strong className="text-slate-100">Naturaleza:</strong> {bank.nature}
            </p>
            <p className="text-xs text-slate-400 leading-relaxed">
              <strong className="text-slate-200">Filosofía:</strong> {bank.philosophy}
            </p>
          </div>
        ))}
      </div>

      {/* Capítulos del Lore */}
      <div
        className={`flex flex-col gap-3 ${
          compact ? 'max-h-80 overflow-y-auto pr-1' : ''
        }`}
      >
        {PIARA_LORE_SECTIONS.map((sec) => (
          <article
            key={sec.id}
            className="flex flex-col gap-2 rounded-lg border border-slate-800 bg-[#050b18] p-3.5"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-800/80 pb-1.5">
              <h3
                className="text-sm font-bold"
                style={{ color: sec.accentCss }}
              >
                {sec.title}
              </h3>
              <span className="font-mono text-[11px] text-slate-400">
                {sec.subtitle}
              </span>
            </div>

            {sec.paragraphs.map((p, idx) => (
              <p
                key={idx}
                className="text-xs leading-relaxed text-slate-300"
              >
                {p}
              </p>
            ))}

            {sec.bullets && (
              <div className="mt-1 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {sec.bullets.map((b) => (
                  <div
                    key={b.heading}
                    className="rounded border border-slate-800/90 bg-[#081022] p-2.5"
                  >
                    <div className="mb-1 flex items-center gap-1.5 text-xs font-bold text-slate-100">
                      <Layers className="h-3 w-3 text-cyan-400 shrink-0" />
                      <span>{b.heading}</span>
                    </div>
                    <p className="text-[11px] leading-relaxed text-slate-300">
                      {b.text}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}

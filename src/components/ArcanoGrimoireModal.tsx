import { useMemo, useState } from 'react';
import { BookOpen, Eye, Search, Shield, Sparkles, Swords, X } from 'lucide-react';
import { STADIUM_CARDS_50, StadiumArcanoCard50 } from '../utils/stadiumCards50';

interface ArcanoGrimoireModalProps {
  isOpen: boolean;
  initialCardNumber?: number | null;
  onClose: () => void;
}

type CardFilterTab = 'todas' | 'normales' | 'legendarias' | 'divinas' | 'fusion';

export function ArcanoGrimoireModal({
  isOpen,
  initialCardNumber = null,
  onClose,
}: ArcanoGrimoireModalProps) {
  const [filter, setFilter] = useState<CardFilterTab>('todas');
  const [query, setQuery] = useState('');
  const [previewCard, setPreviewCard] = useState<StadiumArcanoCard50 | null>(() =>
    initialCardNumber
      ? STADIUM_CARDS_50.find((c) => c.number === initialCardNumber) ?? null
      : null
  );

  const filteredCards = useMemo(() => {
    const q = query.trim().toLowerCase();
    return STADIUM_CARDS_50.filter((c) => {
      if (filter === 'normales' && c.rarity !== 'normal') return false;
      if (filter === 'legendarias' && c.rarity !== 'legend') return false;
      if (filter === 'divinas' && c.rarity !== 'divine') return false;
      if (filter === 'fusion' && !c.bandRule.toUpperCase().includes('FUSIÓN')) {
        return false;
      }
      if (!q) return true;
      return (
        String(c.number) === q ||
        c.title.toLowerCase().includes(q) ||
        c.gladiatorClass.toLowerCase().includes(q) ||
        c.ability1Title.toLowerCase().includes(q) ||
        c.ability2Title.toLowerCase().includes(q)
      );
    });
  }, [filter, query]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/82 p-0 sm:p-4 font-sans backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Grimorio del Estadio de los 50"
      onClick={onClose}
    >
      <div
        className="mobile-sheet-surface animate-mobile-sheet flex max-h-[90dvh] w-full max-w-full sm:max-w-[min(56rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-t-2xl sm:rounded-xl border border-amber-400/45 bg-[#070b17] text-slate-100 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="aeter-gold-hairline h-[1.5px] w-full shrink-0" />

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-[#090f20] px-4 py-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <BookOpen className="h-4 w-4 shrink-0 text-amber-300" />
            <div className="min-w-0">
              <h2 className="font-display text-sm font-bold text-amber-100 truncate">
                Grimorio Oficial · Estadio de los 50 Arcanos
              </h2>
              <p className="font-mono text-[10px] text-slate-400 tabular-nums truncate">
                {filteredCards.length} de {STADIUM_CARDS_50.length} cartas · Normales, Espejo, Hermandad, Buscador y Fusión 1–6
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar grimorio"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-slate-700 bg-[#0b1326] text-slate-300 hover:border-amber-400/70 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 bg-[#050914] px-3 py-2">
          <div className="flex flex-wrap items-center gap-1">
            {(
              [
                ['todas', 'Todas (50)'],
                ['normales', 'Normales'],
                ['legendarias', 'Legendarias · Espejo'],
                ['divinas', 'Divinas'],
                ['fusion', 'Fusión 1–6'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setFilter(id)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  filter === id
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="relative flex-1 min-w-[180px] max-w-[260px]">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar carta, # o clase..."
              className="w-full rounded-lg border border-slate-700 bg-[#081024] py-1 pl-8 pr-2.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-400/70 focus:outline-none"
            />
          </div>
        </div>

        {/* Cards Grid */}
        <div className="sci-scroll flex-1 overflow-y-auto p-3">
          {filteredCards.length === 0 ? (
            <div className="rounded-xl border border-slate-800 bg-[#050a16] p-6 text-center text-xs text-slate-400">
              No hay arcanos que coincidan con «{query}».
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredCards.map((card) => {
                const isDiv = card.rarity === 'divine';
                const isLeg = card.rarity === 'legend';
                return (
                  <div
                    key={card.number}
                    style={{
                      borderColor: isDiv
                        ? '#facc15'
                        : isLeg
                          ? '#c084fc'
                          : `${card.palette.g}66`,
                      backgroundColor: card.palette.d,
                    }}
                    className="flex flex-col justify-between rounded-xl border p-2.5 shadow-lg transition-transform hover:-translate-y-0.5"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="font-mono text-[10px] font-bold tabular-nums"
                          style={{ color: card.palette.g }}
                        >
                          ARCANO #{String(card.number).padStart(2, '0')} · {card.gladiatorClass}
                        </span>
                        <span className="rounded bg-black/45 px-1.5 py-0.5 font-mono text-[9px] font-bold text-slate-200 uppercase">
                          {card.tag ?? (isDiv ? 'Divina' : isLeg ? 'Espejo' : 'Normal')}
                        </span>
                      </div>

                      <h3 className="mt-1 font-display text-sm font-bold text-white truncate">
                        {card.title}
                      </h3>

                      <div className="mt-1.5 grid grid-cols-4 gap-1 rounded-lg bg-black/40 p-1.5 font-mono text-[10px] tabular-nums">
                        <div className="text-emerald-300">HP {card.life}</div>
                        <div className="text-rose-300 flex items-center gap-0.5">
                          <Swords className="h-2.5 w-2.5 shrink-0" />
                          {card.strength}
                        </div>
                        <div className="text-cyan-300 flex items-center gap-0.5">
                          <Shield className="h-2.5 w-2.5 shrink-0" />
                          {card.defense}
                        </div>
                        <div className="text-amber-300">★{card.favor}</div>
                      </div>

                      <div className="mt-2 space-y-1 text-[10.5px] leading-snug text-slate-200">
                        <div>
                          <span className="font-bold text-amber-200">{card.ability1Title}: </span>
                          <span className="text-slate-300">{card.ability1Desc}</span>
                        </div>
                        <div>
                          <span className="font-bold text-cyan-200">{card.ability2Title}: </span>
                          <span className="text-slate-300">{card.ability2Desc}</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-white/10 pt-2">
                      <span className="font-mono text-[9.5px] text-slate-300 truncate">
                        <Sparkles className="mr-1 inline h-3 w-3 text-amber-300" />
                        {card.bandRule}
                      </span>
                      <button
                        type="button"
                        onClick={() => setPreviewCard(card)}
                        className="flex shrink-0 items-center gap-1 rounded-lg border border-cyan-400/60 bg-cyan-950/80 px-2.5 py-1 text-[10px] font-bold text-cyan-100 hover:bg-cyan-900 whitespace-nowrap cursor-pointer"
                      >
                        <Eye className="h-3 w-3" /> Abrir Carta
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Live Official HTML Card Viewer */}
        {previewCard && (
          <div
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/85 p-3 backdrop-blur-sm"
            onClick={() => setPreviewCard(null)}
          >
            <div
              className="relative flex h-[min(88dvh,690px)] w-full max-w-[470px] flex-col overflow-hidden rounded-2xl border border-amber-400/60 bg-[#070b14] shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-white/10 px-3 py-2">
                <div className="min-w-0">
                  <div className="truncate font-display text-xs font-bold text-amber-200">
                    #{previewCard.number} · {previewCard.title}
                  </div>
                  <div className="truncate font-mono text-[10px] text-slate-400">
                    {previewCard.gladiatorClass} · {previewCard.bandRule}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewCard(null)}
                  className="rounded-lg bg-white/10 p-1 text-slate-200 hover:bg-white/20 cursor-pointer"
                  aria-label="Cerrar vista de carta"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <iframe
                title={`${previewCard.number} ${previewCard.title}`}
                src={previewCard.htmlPath}
                className="h-full w-full border-0 bg-[#0a0806]"
                sandbox="allow-scripts allow-same-origin"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

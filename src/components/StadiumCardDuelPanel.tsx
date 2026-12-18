import { useEffect, useState } from 'react';
import {
  Bot,
  Clock,
  Eye,
  Flame,
  Layers,
  Play,
  Shield,
  Sparkles,
  Swords,
  X,
  Zap,
} from 'lucide-react';
import {
  CardDuelState,
  DuelCard,
  DuelCardSuit,
  getDuelPhaseLabel,
} from '../utils/stadiumCardDuel';

interface StadiumCardDuelPanelProps {
  stadiumName: string;
  challengeMode: '1v1' | 'grupo';
  opponentKind: 'guardian' | 'rival';
  championName: string;
  allyRosterNames: string[];
  guardianName: string;
  enemyRosterNames: string[];
  duel: CardDuelState;
  combatCameraMode: 'primera-persona' | 'sobre-combatiente';
  tacticalOrder?: 'equilibrada' | 'ofensiva' | 'defensiva' | 'cuantica';
  activeBet?: {
    backedName: string;
    stake: number;
    currency: 'auQ' | 'paz';
    odds: number;
    potentialPayout: number;
  } | null;
  onToggleCameraMode: () => void;
  onPlayCard: (cardUid: string) => void;
  onEndPlayerTurn: () => void;
  onToggleAutoPlay: () => void;
  onRetreat: () => void;
}

function playCardTone(suit: DuelCardSuit) {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = suit === 'cuantica' ? 'triangle' : suit === 'defensiva' ? 'sine' : 'sawtooth';
    const baseFreq =
      suit === 'ofensiva' ? 240 : suit === 'defensiva' ? 330 : suit === 'cuantica' ? 460 : 390;
    osc.frequency.setValueAtTime(baseFreq, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.35, ctx.currentTime + 0.09);
    gain.gain.setValueAtTime(0.035, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.15);
    window.setTimeout(() => {
      ctx.close().catch(() => undefined);
    }, 200);
  } catch {
    // Audio optional
  }
}

function getSuitVisuals(suit: DuelCardSuit): {
  label: string;
  borderCls: string;
  surfaceCls: string;
  titleCls: string;
  costCls: string;
} {
  if (suit === 'ofensiva') {
    return {
      label: 'Ataque',
      borderCls: 'border-rose-400/70',
      surfaceCls: 'bg-[#190a10]',
      titleCls: 'text-rose-200',
      costCls: 'bg-rose-500 text-slate-950',
    };
  }
  if (suit === 'defensiva') {
    return {
      label: 'Defensa',
      borderCls: 'border-emerald-400/70',
      surfaceCls: 'bg-[#071912]',
      titleCls: 'text-emerald-200',
      costCls: 'bg-emerald-400 text-slate-950',
    };
  }
  if (suit === 'cuantica') {
    return {
      label: 'Cuántica',
      borderCls: 'border-cyan-400/70',
      surfaceCls: 'bg-[#071524]',
      titleCls: 'text-cyan-200',
      costCls: 'bg-cyan-400 text-slate-950',
    };
  }
  return {
    label: 'Táctica',
    borderCls: 'border-amber-400/70',
    surfaceCls: 'bg-[#1a1306]',
    titleCls: 'text-amber-200',
    costCls: 'bg-amber-400 text-slate-950',
  };
}

function SuitIcon({ suit }: { suit: DuelCardSuit }) {
  if (suit === 'ofensiva') return <Swords className="h-3 w-3 text-rose-300 shrink-0" />;
  if (suit === 'defensiva') return <Shield className="h-3 w-3 text-emerald-300 shrink-0" />;
  if (suit === 'cuantica') return <Zap className="h-3 w-3 text-cyan-300 shrink-0" />;
  return <Sparkles className="h-3 w-3 text-amber-300 shrink-0" />;
}

function formatCardHeadlineStat(card: DuelCard): string {
  const parts: string[] = [];
  if (card.damage) {
    parts.push(`${card.damage}${card.hits && card.hits > 1 ? `×${card.hits}` : ''} Daño`);
  }
  if (card.shield) parts.push(`+${card.shield} Esc.`);
  if (card.heal) parts.push(`+${card.heal} HP`);
  if (card.gainAeter) parts.push(`+${card.gainAeter} Aé`);
  if (card.drawCards) parts.push(`+${card.drawCards} Cart.`);
  return parts.slice(0, 2).join(' · ') || 'Efecto';
}

export function StadiumCardDuelPanel({
  stadiumName,
  challengeMode,
  opponentKind,
  championName,
  allyRosterNames,
  guardianName,
  enemyRosterNames,
  duel,
  combatCameraMode,
  tacticalOrder,
  activeBet,
  onToggleCameraMode,
  onPlayCard,
  onEndPlayerTurn,
  onToggleAutoPlay,
  onRetreat,
}: StadiumCardDuelPanelProps) {
  const [elapsedSec, setElapsedSec] = useState(0);
  const [previewCardHtml, setPreviewCardHtml] = useState<{
    title: string;
    subtitle: string;
    path: string;
  } | null>(null);

  useEffect(() => {
    const updateClock = () => {
      setElapsedSec(Math.max(0, Math.floor((Date.now() - duel.startedAtMs) / 1000)));
    };
    updateClock();
    const t = window.setInterval(updateClock, 1000);
    return () => window.clearInterval(t);
  }, [duel.startedAtMs]);

  const mins = String(Math.floor(elapsedSec / 60)).padStart(2, '0');
  const secs = String(elapsedSec % 60).padStart(2, '0');
  const phaseMeta = getDuelPhaseLabel(duel.round);
  const isPlayerTurn = duel.phase === 'player-turn';

  return (
    <section
      aria-label="Duelo de Cartas en Estadio"
      className="pointer-events-auto sci-scroll max-h-[52dvh] sm:max-h-[64dvh] w-full max-w-[780px] overflow-y-auto rounded-2xl border border-amber-400/50 bg-[#050b16]/94 p-2 sm:p-3 font-sans text-slate-100 shadow-2xl"
    >
      {/* Top Duel Header */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-slate-800 pb-1.5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 font-display text-[11px] sm:text-xs font-bold text-amber-100">
            <Swords className="h-3.5 w-3.5 shrink-0 text-amber-300" />
            <span className="truncate">{stadiumName}</span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span className="text-cyan-200 whitespace-nowrap">
              {challengeMode === 'grupo'
                ? `${allyRosterNames.length}v${enemyRosterNames.length}`
                : '1v1'}
            </span>
            {tacticalOrder && tacticalOrder !== 'equilibrada' && (
              <span className="rounded bg-amber-500/20 px-1.5 py-0.5 font-mono text-[9.5px] font-bold text-amber-200 uppercase">
                Mando: {tacticalOrder}
              </span>
            )}
            {activeBet && (
              <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 font-mono text-[9.5px] font-bold text-emerald-200 tabular-nums">
                Apuesta {activeBet.stake} {activeBet.currency === 'auQ' ? 'Au-Q' : 'Paz'} → {activeBet.backedName} ({activeBet.odds.toFixed(2)}×)
              </span>
            )}
          </div>
          <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10px] text-slate-400">
            <span className="font-mono font-semibold text-amber-300 tabular-nums">
              R{duel.round}
            </span>
            <span aria-hidden="true">·</span>
            <span>{phaseMeta.title}</span>
            {phaseMeta.momentumBonusPct > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-rose-300 tabular-nums">
                  +{phaseMeta.momentumBonusPct}% Daño
                </span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-0.5 font-mono text-slate-300 tabular-nums">
              <Clock className="h-2.5 w-2.5 text-cyan-300" />
              {mins}:{secs}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={onToggleAutoPlay}
            className={`flex items-center gap-1 rounded-lg border px-2 py-1 text-[10px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              duel.autoPlayEnabled
                ? 'border-emerald-400 bg-emerald-950/85 text-emerald-100'
                : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-emerald-400/60 hover:text-white'
            }`}
            title="Activa o desactiva la resolución automática de tu turno"
          >
            <Bot className="h-3 w-3" />
            <span>{duel.autoPlayEnabled ? 'Auto' : 'Manual'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleCameraMode}
            className="flex items-center gap-1 rounded-lg border border-cyan-500/60 bg-cyan-950/70 px-2 py-1 text-[10px] font-semibold text-cyan-100 hover:bg-cyan-900 whitespace-nowrap cursor-pointer"
          >
            <Eye className="h-3 w-3" />
            <span>
              {combatCameraMode === 'primera-persona'
                ? '1ª Pers.'
                : 'Sobre Luchador'}
            </span>
          </button>

          <button
            type="button"
            onClick={onRetreat}
            className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-[10px] font-semibold text-slate-300 hover:border-rose-400 hover:text-white whitespace-nowrap cursor-pointer"
          >
            Retirarse
          </button>
        </div>
      </div>

      {/* Combatants Health, Shield & Enemy Intent Row */}
      <div className="mt-1.5 grid grid-cols-2 gap-1.5">
        {/* Ally Card Fighter */}
        <div className="rounded-xl border border-cyan-500/35 bg-[#061121] p-1.5 sm:p-2">
          <div className="flex items-center justify-between gap-1 text-[10.5px] font-semibold">
            <span className="truncate text-cyan-100">{championName}</span>
            <div className="flex items-center gap-1 font-mono tabular-nums shrink-0">
              {duel.ally.shield > 0 && (
                <span className="text-emerald-300">+{duel.ally.shield}E</span>
              )}
              <span className="text-cyan-200">
                {duel.ally.hp}/{duel.ally.maxHp}
              </span>
            </div>
          </div>
          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full bg-cyan-400 transition-all"
              style={{
                width: `${Math.max(0, (duel.ally.hp / Math.max(1, duel.ally.maxHp)) * 100)}%`,
              }}
            />
          </div>
          <div className="mt-1 flex items-center justify-between gap-1 text-[9.5px] text-slate-400">
            <span className="truncate flex items-center gap-1">
              {duel.ally.arcanoCard ? (
                <button
                  type="button"
                  onClick={() =>
                    setPreviewCardHtml({
                      title: `#${duel.ally.arcanoCard!.number} ${duel.ally.arcanoCard!.title}`,
                      subtitle: duel.ally.arcanoCard!.gladiatorClass,
                      path: duel.ally.arcanoCard!.htmlPath,
                    })
                  }
                  className="text-amber-300 hover:underline font-semibold truncate cursor-pointer"
                >
                  #{duel.ally.arcanoCard.number} {duel.ally.arcanoCard.title}
                </button>
              ) : (
                allyRosterNames.join(' · ')
              )}
            </span>
            <div className="flex items-center gap-1.5 font-mono tabular-nums shrink-0">
              {duel.ally.favor > 0 && (
                <span className="text-amber-300">★{duel.ally.favor}</span>
              )}
              {duel.ally.atkBuffTurns > 0 && (
                <span className="text-amber-300">+25%({duel.ally.atkBuffTurns})</span>
              )}
              {duel.ally.reflectDamage > 0 && (
                <span className="text-emerald-300">Ref.{duel.ally.reflectDamage}</span>
              )}
              {duel.ally.burnStacks > 0 && (
                <span className="text-rose-300">Q.{duel.ally.burnStacks}</span>
              )}
            </div>
          </div>
        </div>

        {/* Opponent / Guardian */}
        <div className="rounded-xl border border-rose-500/35 bg-[#160810] p-1.5 sm:p-2">
          <div className="flex items-center justify-between gap-1 text-[10.5px] font-semibold">
            <span className="truncate text-rose-100">
              {guardianName}
              <span className="hidden sm:inline ml-1 text-[9.5px] font-normal text-rose-300/80">
                ({opponentKind === 'rival' ? 'Rival' : 'Guardián'})
              </span>
            </span>
            <div className="flex items-center gap-1 font-mono tabular-nums shrink-0">
              {duel.enemy.shield > 0 && (
                <span className="text-emerald-300">+{duel.enemy.shield}E</span>
              )}
              <span className="text-rose-200">
                {duel.enemy.hp}/{duel.enemy.maxHp}
              </span>
            </div>
          </div>
          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full bg-rose-500 transition-all"
              style={{
                width: `${Math.max(0, (duel.enemy.hp / Math.max(1, duel.enemy.maxHp)) * 100)}%`,
              }}
            />
          </div>
          <div className="mt-1 flex items-center justify-between gap-1 text-[9.5px] text-slate-300">
            <span className="truncate text-rose-200/90 flex items-center gap-1">
              {duel.enemy.arcanoCard && (
                <button
                  type="button"
                  onClick={() =>
                    setPreviewCardHtml({
                      title: `#${duel.enemy.arcanoCard!.number} ${duel.enemy.arcanoCard!.title}`,
                      subtitle: duel.enemy.arcanoCard!.gladiatorClass,
                      path: duel.enemy.arcanoCard!.htmlPath,
                    })
                  }
                  className="text-rose-300 hover:underline font-semibold shrink-0 cursor-pointer"
                >
                  #{duel.enemy.arcanoCard.number}
                </button>
              )}
              <span className="truncate">
                {duel.enemyIntent.length > 0
                  ? duel.enemyIntent
                      .map((c) => `${c.name}${c.damage ? `(${c.damage})` : c.shield ? `(+${c.shield}E)` : ''}`)
                      .join(' + ')
                  : 'Recargando'}
              </span>
            </span>
            <div className="flex items-center gap-1 font-mono tabular-nums shrink-0">
              {duel.enemy.favor > 0 && (
                <span className="text-amber-300">★{duel.enemy.favor}</span>
              )}
              {duel.enemy.burnStacks > 0 && (
                <span className="inline-flex items-center gap-0.5 text-amber-300">
                  <Flame className="h-2.5 w-2.5" />
                  {duel.enemy.burnStacks}
                </span>
              )}
              {duel.enemy.vulnerableTurns > 0 && (
                <span className="text-cyan-300">V({duel.enemy.vulnerableTurns})</span>
              )}
              {duel.enemy.weakenTurns > 0 && (
                <span className="text-emerald-300">D({duel.enemy.weakenTurns})</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Turn Banner & Last Played Chronicle */}
      <div className="mt-1.5 flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-[#040812] px-2.5 py-1 text-[10px]">
        <div className="min-w-0 flex-1 truncate text-slate-200">
          {duel.logEntries[0]?.text ?? 'Elige cartas para atacar o defender.'}
        </div>
        <div className="flex items-center gap-2 font-mono text-[10px] shrink-0 tabular-nums">
          <span className="text-cyan-300 font-bold">
            Aé {duel.ally.aeter}/{duel.ally.maxAeter}
          </span>
          <span className="inline-flex items-center gap-1 text-slate-400">
            <Layers className="h-2.5 w-2.5" />
            {duel.ally.deck.length}/{duel.ally.discard.length}
          </span>
        </div>
      </div>

      {/* Player Card Hand */}
      <div className="mt-1.5 flex flex-col gap-1.5">
        <div className="no-scrollbar flex items-stretch gap-1.5 overflow-x-auto pb-0.5">
          {duel.ally.hand.length === 0 ? (
            <div className="w-full rounded-xl border border-slate-800 bg-[#040914] py-3 text-center text-[11px] text-slate-400">
              Sin cartas en mano. Finaliza turno para robar 5 cartas.
            </div>
          ) : (
            duel.ally.hand.map((card, idx) => {
              const visuals = getSuitVisuals(card.suit);
              const playable = isPlayerTurn && card.cost <= duel.ally.aeter;
              const isDivine = card.rarity === 'divine';
              const isLegend = card.rarity === 'legend';
              const customStyle = card.palette
                ? {
                    borderColor: isDivine
                      ? '#facc15'
                      : isLegend
                        ? '#c084fc'
                        : `${card.palette.g}99`,
                    backgroundColor: card.palette.d,
                  }
                : undefined;
              return (
                <div
                  key={card.uid}
                  style={customStyle}
                  className={`group flex min-w-[122px] max-w-[144px] sm:min-w-[138px] sm:max-w-[158px] shrink-0 flex-col justify-between rounded-xl border p-1.5 sm:p-2 text-left transition-transform duration-150 ${
                    card.palette ? '' : `${visuals.borderCls} ${visuals.surfaceCls}`
                  } ${
                    playable
                      ? 'hover:-translate-y-0.5 shadow-lg'
                      : 'opacity-45'
                  }`}
                >
                  <button
                    type="button"
                    disabled={!playable}
                    onClick={() => {
                      playCardTone(card.suit);
                      onPlayCard(card.uid);
                    }}
                    className={`flex flex-1 flex-col justify-between text-left ${
                      playable ? 'cursor-pointer' : 'cursor-not-allowed'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1">
                        <span className="inline-flex items-center gap-1 text-[9px] font-semibold text-slate-300 truncate">
                          <SuitIcon suit={card.suit} />
                          <span className="truncate">
                            {card.tag
                              ? card.tag
                              : isDivine
                                ? 'DIVINA'
                                : isLegend
                                  ? 'LEGEND.'
                                  : visuals.label}
                          </span>
                        </span>
                        <span
                          className={`flex h-4 min-w-4 shrink-0 items-center justify-center rounded px-1 font-mono text-[10px] font-bold tabular-nums ${visuals.costCls}`}
                        >
                          {card.cost}
                        </span>
                      </div>

                      <div
                        className={`mt-1 font-display text-[10.5px] font-bold leading-tight ${
                          isDivine
                            ? 'text-yellow-200'
                            : isLegend
                              ? 'text-violet-200'
                              : visuals.titleCls
                        }`}
                      >
                        {card.name}
                      </div>
                      {card.gladiatorClass && (
                        <div className="text-[8.5px] font-mono text-slate-300/80 truncate">
                          {card.gladiatorClass}
                        </div>
                      )}
                      <div className="mt-0.5 font-mono text-[10px] font-semibold text-white tabular-nums">
                        {formatCardHeadlineStat(card)}
                      </div>
                      <p className="mt-0.5 line-clamp-2 text-[9px] leading-tight text-slate-300">
                        {card.summary}
                      </p>
                    </div>
                  </button>

                  <div className="mt-1 flex items-center justify-between border-t border-white/10 pt-0.5 text-[9px] text-slate-400 font-mono">
                    <span>
                      [{idx + 1}]
                      {card.favor ? <span className="ml-1 text-amber-300">★{card.favor}</span> : null}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {card.htmlPath && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setPreviewCardHtml({
                              title: card.name,
                              subtitle: card.gladiatorClass ?? visuals.label,
                              path: card.htmlPath!,
                            });
                          }}
                          className="text-cyan-300 hover:underline cursor-pointer"
                          title="Ver carta oficial del Estadio de los 50"
                        >
                          Ver
                        </button>
                      )}
                      <span className={playable ? 'text-amber-300 font-semibold' : ''}>
                        {playable ? 'Jugar' : isPlayerTurn ? 'Sin Aé' : 'Espera'}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Turn Execution Footer */}
        <div className="flex items-center justify-between gap-2">
          <div className="text-[10.5px] text-slate-300 truncate">
            {isPlayerTurn ? (
              <span>
                Tu turno · Clic o <span className="font-mono text-amber-300">[1–{Math.max(1, duel.ally.hand.length)}]</span>
              </span>
            ) : duel.phase === 'enemy-turn' ? (
              <span className="font-semibold text-rose-300">
                Turno de {guardianName}...
              </span>
            ) : (
              <span className="font-semibold text-amber-300">Duelo concluido</span>
            )}
          </div>

          <button
            type="button"
            disabled={!isPlayerTurn}
            onClick={onEndPlayerTurn}
            className="flex items-center gap-1 rounded-xl border border-amber-400/80 bg-amber-400 px-3 py-1.5 text-[11px] font-bold text-slate-950 hover:bg-amber-300 disabled:border-slate-700 disabled:bg-slate-800 disabled:text-slate-500 whitespace-nowrap transition-colors cursor-pointer disabled:cursor-not-allowed shrink-0"
          >
            <Play className="h-3 w-3" />
            <span>Fin Turno</span>
          </button>
        </div>
      </div>

      {previewCardHtml && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm"
          onClick={() => setPreviewCardHtml(null)}
        >
          <div
            className="relative flex h-[min(86dvh,680px)] w-full max-w-[460px] flex-col overflow-hidden rounded-2xl border border-amber-400/50 bg-[#070b14] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-3 py-2">
              <div className="min-w-0">
                <div className="truncate font-display text-xs font-bold text-amber-200">
                  {previewCardHtml.title}
                </div>
                <div className="truncate font-mono text-[10px] text-slate-400">
                  {previewCardHtml.subtitle} · Carta Oficial Estadio de los 50
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewCardHtml(null)}
                className="rounded-lg bg-white/10 p-1 text-slate-200 hover:bg-white/20 cursor-pointer"
                aria-label="Cerrar carta"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <iframe
              title={previewCardHtml.title}
              src={previewCardHtml.path}
              className="h-full w-full border-0 bg-[#0a0806]"
              sandbox="allow-scripts allow-same-origin"
            />
          </div>
        </div>
      )}
    </section>
  );
}

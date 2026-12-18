import { useMemo, useState } from 'react';
import {
  BookOpen,
  Coins,
  Eye,
  Flame,
  Shield,
  Sparkles,
  Store,
  Swords,
  Trophy,
  UserPlus,
  X,
  Zap,
} from 'lucide-react';
import {
  DimensionStadiumSpec,
  NodeBattleLoadout,
  SCIENTIFIC_WEAPONS,
} from '../utils/quantumTech100';
import {
  NodeProfessionKey,
  getProfessionSpec,
} from '../utils/techTree';
import { getNpcPersonalityFromCard } from '../utils/stadiumCards50';
import { ArcanoGrimoireModal } from './ArcanoGrimoireModal';

export interface ChallengeNodeOption {
  id: string;
  name: string;
  cardNumber: number;
  profession: NodeProfessionKey;
  kingdomName: string | null;
  isPlayerOwned: boolean;
  weaponLevel: number;
  hp: number;
  maxHp: number;
  combatWins: number;
  auQBalance: number;
  isAlive: boolean;
  battleLoadout?: NodeBattleLoadout;
}

export type GladiatorTacticalOrder =
  | 'equilibrada'
  | 'ofensiva'
  | 'defensiva'
  | 'cuantica';

export interface StadiumBetSlip {
  backedSide: 'ally' | 'enemy';
  backedName: string;
  currency: 'auQ' | 'paz';
  stake: number;
  odds: number;
  potentialPayout: number;
}

interface StadiumChallengeModalProps {
  isOpen: boolean;
  stadiums: DimensionStadiumSpec[];
  initialStadiumId: string;
  initialChallengerId: string;
  initialTargetId?: string;
  initialInsideStadium: boolean;
  characters: ChallengeNodeOption[];
  pazCoins: number;
  auQ: number;
  unlimitedEconomy?: boolean;
  onQuickCreatePlayerNode?: () => void;
  onMintPazCoins: (coinsCount: number) => void;
  onBuyWeaponForGladiator: (
    nodeId: string,
    tier: number,
    insideStadiumDoublePrice: boolean
  ) => void;
  onEnterSpectator: (params: {
    stadiumId: string;
    challengerId: string;
    targetId: string;
    tacticalOrder: GladiatorTacticalOrder;
    bet: StadiumBetSlip | null;
  }) => void;
  onEnterCombatant: (params: {
    stadiumId: string;
    challengerId: string;
    targetId: string;
    mode: '1v1' | 'grupo';
    squadSize: 2 | 3 | 4;
    tacticalOrder: GladiatorTacticalOrder;
    bet: StadiumBetSlip | null;
  }) => void;
  onClose: () => void;
}

const ENTRY_FEE_COINS = 10;
const COIN_VALUE_AUQ = 100;

export function getWeaponBaseCoinPrice(tier: number): number {
  return Math.max(2, tier * 2);
}

const ORDER_SPECS: {
  id: GladiatorTacticalOrder;
  label: string;
  bonus: string;
}[] = [
  { id: 'equilibrada', label: 'Equilibrada', bonus: 'Ritmo estándar' },
  { id: 'ofensiva', label: 'Ofensiva', bonus: '+22% ATK' },
  { id: 'defensiva', label: 'Guardia', bonus: '+25% Def / +HP' },
  { id: 'cuantica', label: 'Cuántica', bonus: '+Crítico / Aéter' },
];

export function StadiumChallengeModal({
  isOpen,
  stadiums,
  initialStadiumId,
  initialChallengerId,
  initialTargetId,
  initialInsideStadium,
  characters,
  pazCoins,
  auQ,
  unlimitedEconomy = false,
  onQuickCreatePlayerNode,
  onMintPazCoins,
  onBuyWeaponForGladiator,
  onEnterSpectator,
  onEnterCombatant,
  onClose,
}: StadiumChallengeModalProps) {
  const [activeTab, setActiveTab] = useState<'arena-mando' | 'apuestas' | 'armeria'>(
    'arena-mando'
  );
  const [stadiumId, setStadiumId] = useState<string>(
    initialStadiumId || stadiums[0]?.id || ''
  );
  const [challengerFilter, setChallengerFilter] = useState<'todos' | 'mios' | 'npc'>(
    'todos'
  );
  const [challengerId, setChallengerId] = useState<string>(initialChallengerId);
  const [targetId, setTargetId] = useState<string>(initialTargetId || 'GUARDIAN');
  const [combatMode, setCombatMode] = useState<'1v1' | 'grupo'>('1v1');
  const [squadSize, setSquadSize] = useState<2 | 3 | 4>(3);
  const [tacticalOrder, setTacticalOrder] =
    useState<GladiatorTacticalOrder>('equilibrada');
  const [armoryLocation, setArmoryLocation] = useState<'exterior' | 'estadio'>(
    initialInsideStadium ? 'estadio' : 'exterior'
  );

  // Betting state
  const [betSide, setBetSide] = useState<'none' | 'ally' | 'enemy'>('ally');
  const [betCurrency, setBetCurrency] = useState<'auQ' | 'paz'>('auQ');
  const [betStakeAuQ, setBetStakeAuQ] = useState<number>(500);
  const [betStakePaz, setBetStakePaz] = useState<number>(10);
  const [grimoireCardModal, setGrimoireCardModal] = useState<{
    open: boolean;
    cardNumber: number | null;
  }>({ open: false, cardNumber: null });

  const aliveNodes = useMemo(
    () => characters.filter((c) => c.isAlive),
    [characters]
  );

  const sortedGladiators = useMemo(() => {
    const filtered = aliveNodes.filter((c) => {
      if (challengerFilter === 'mios') return c.isPlayerOwned;
      if (challengerFilter === 'npc') return !c.isPlayerOwned;
      return true;
    });
    const list = filtered.length > 0 ? filtered : aliveNodes;
    return [...list].sort((a, b) => {
      if (a.isPlayerOwned !== b.isPlayerOwned) return a.isPlayerOwned ? -1 : 1;
      const aw = a.profession === 'guerrero' ? 1 : 0;
      const bw = b.profession === 'guerrero' ? 1 : 0;
      if (aw !== bw) return bw - aw;
      return b.combatWins - a.combatWins || b.weaponLevel - a.weaponLevel;
    });
  }, [aliveNodes, challengerFilter]);

  const selectedChallenger = useMemo(() => {
    return (
      aliveNodes.find((c) => c.id === challengerId) ??
      sortedGladiators[0] ??
      null
    );
  }, [aliveNodes, sortedGladiators, challengerId]);

  const selectedStadium = useMemo(
    () => stadiums.find((s) => s.id === stadiumId) ?? stadiums[0],
    [stadiums, stadiumId]
  );

  const availableTargets = useMemo(
    () =>
      aliveNodes
        .filter((c) => c.id !== selectedChallenger?.id)
        .sort((a, b) => {
          if (a.isPlayerOwned !== b.isPlayerOwned) return a.isPlayerOwned ? 1 : -1;
          const aw = a.profession === 'guerrero' ? 1 : 0;
          const bw = b.profession === 'guerrero' ? 1 : 0;
          if (aw !== bw) return bw - aw;
          return b.combatWins - a.combatWins;
        }),
    [aliveNodes, selectedChallenger]
  );

  const selectedTargetNode = useMemo(
    () =>
      targetId === 'GUARDIAN'
        ? null
        : availableTargets.find((t) => t.id === targetId) ?? null,
    [availableTargets, targetId]
  );

  if (!isOpen || !selectedStadium) return null;

  const hasEntryCoins = pazCoins >= ENTRY_FEE_COINS;
  const preferredTier = selectedChallenger?.battleLoadout?.weaponTier ?? 1;
  const effectiveWeaponTier = Math.max(
    selectedChallenger?.weaponLevel ?? 0,
    preferredTier
  );
  const priceMultiplier = armoryLocation === 'estadio' ? 2 : 1;

  // Compute dynamic odds between Luchador A & Luchador B
  const allyName = selectedChallenger
    ? `${selectedChallenger.name} #${selectedChallenger.cardNumber}`
    : 'Adalid del Núcleo';
  const enemyName = selectedTargetNode
    ? `${selectedTargetNode.name} #${selectedTargetNode.cardNumber}`
    : selectedStadium.guardianName;

  const powerA =
    (selectedChallenger?.maxHp ?? 180) +
    effectiveWeaponTier * 48 +
    (selectedChallenger?.combatWins ?? 0) * 26 +
    (tacticalOrder === 'ofensiva' || tacticalOrder === 'cuantica' ? 35 : 20);
  const powerB = selectedTargetNode
    ? selectedTargetNode.maxHp +
      selectedTargetNode.weaponLevel * 48 +
      selectedTargetNode.combatWins * 26
    : selectedStadium.guardianHp + selectedStadium.tier * 55;
  const probA = Math.max(0.2, Math.min(0.8, powerA / Math.max(1, powerA + powerB)));
  const probB = 1 - probA;
  const oddsA = Number(Math.max(1.25, Math.min(3.6, 0.94 / probA)).toFixed(2));
  const oddsB = Number(Math.max(1.25, Math.min(3.6, 0.94 / probB)).toFixed(2));

  const activeStake = betCurrency === 'auQ' ? betStakeAuQ : betStakePaz;
  const canAffordBet =
    betSide === 'none' ||
    (betCurrency === 'auQ'
      ? unlimitedEconomy || auQ >= activeStake
      : unlimitedEconomy || pazCoins >= activeStake + ENTRY_FEE_COINS);

  const builtBetSlip: StadiumBetSlip | null =
    betSide === 'none'
      ? null
      : {
          backedSide: betSide,
          backedName: betSide === 'ally' ? allyName : enemyName,
          currency: betCurrency,
          stake: activeStake,
          odds: betSide === 'ally' ? oddsA : oddsB,
          potentialPayout: Math.round(
            activeStake * (betSide === 'ally' ? oddsA : oddsB)
          ),
        };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 p-0 sm:p-3 font-sans"
      role="dialog"
      aria-modal="true"
      aria-label="Reto al Estadio"
    >
      <div className="mobile-sheet-surface animate-mobile-sheet flex max-h-[90dvh] w-full max-w-full sm:max-w-[min(45rem,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-t-2xl sm:rounded-xl border-t sm:border border-rose-500/45 bg-[#070b17] text-slate-100 shadow-2xl">
        <div className="flex sm:hidden justify-center bg-[#090f20] pt-1.5 pb-0.5">
          <span className="h-1 w-9 rounded-sm bg-slate-600/80" aria-hidden="true" />
        </div>
        <div className="aeter-gold-hairline h-[1.5px] w-full shrink-0" />

        {/* Compact Header */}
        <div className="flex items-center justify-between gap-2 border-b border-slate-800/85 bg-[#080e1d] px-3 py-2">
          <div className="flex items-center gap-2 min-w-0">
            <Swords className="h-4 w-4 text-rose-400 shrink-0" />
            <div className="min-w-0">
              <h2 className="font-display text-xs sm:text-[13px] font-bold tracking-wide text-white truncate">
                Estadios · Mando & Apuestas
              </h2>
              <p className="font-mono text-[10px] text-slate-400 tabular-nums truncate">
                Entrada {ENTRY_FEE_COINS} Paz · Premio base +{selectedStadium.rewards.auQ} Au-Q
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setGrimoireCardModal({ open: true, cardNumber: null })}
              className="flex items-center gap-1 rounded-lg border border-amber-400/50 bg-amber-950/50 px-2 py-1 text-[10px] font-bold text-amber-200 hover:bg-amber-900/70 whitespace-nowrap cursor-pointer"
              title="Explorar las 50 Cartas Oficiales del Estadio"
            >
              <BookOpen className="h-3 w-3 shrink-0" />
              <span className="hidden sm:inline">50 Arcanos</span>
            </button>
            <div className="flex items-center gap-1.5 rounded-lg border border-amber-500/35 bg-[#120d04] px-2 py-1 font-mono text-[10px] font-bold text-amber-200 tabular-nums">
              <Coins className="h-3 w-3 text-amber-400 shrink-0" />
              <span>{unlimitedEconomy ? '∞' : pazCoins} Paz</span>
              <span className="h-3 w-px bg-amber-500/30" aria-hidden="true" />
              <span className="text-amber-300">
                {unlimitedEconomy ? '∞' : Math.round(auQ).toLocaleString('es-ES')} Au-Q
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar modal"
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-700/80 bg-[#0b1326] text-slate-300 hover:border-rose-400/70 hover:text-white cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Segmented Compact Tabs */}
        <div className="grid grid-cols-3 border-b border-slate-800/85 bg-[#050914] text-[11px] font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab('arena-mando')}
            className={`relative px-2 py-2 transition-colors cursor-pointer ${
              activeTab === 'arena-mando'
                ? 'bg-rose-500/14 text-rose-100'
                : 'text-slate-400 hover:bg-slate-900/60 hover:text-slate-100'
            }`}
          >
            <span>1. Arena & Mando</span>
            {activeTab === 'arena-mando' && (
              <span className="absolute inset-x-0 bottom-0 h-0.5 bg-rose-400" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('apuestas')}
            className={`relative flex items-center justify-center gap-1 border-x border-slate-800/70 px-2 py-2 transition-colors cursor-pointer ${
              activeTab === 'apuestas'
                ? 'bg-amber-500/16 text-amber-200 font-bold'
                : 'text-slate-400 hover:bg-slate-900/60 hover:text-amber-100'
            }`}
          >
            <Trophy className="h-3 w-3 shrink-0" />
            <span className="tabular-nums">
              2. Apuestas {builtBetSlip ? `(${builtBetSlip.odds.toFixed(1)}×)` : ''}
            </span>
            {activeTab === 'apuestas' && (
              <span className="absolute inset-x-0 bottom-0 h-0.5 bg-amber-400" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('armeria')}
            className={`relative px-2 py-2 transition-colors cursor-pointer ${
              activeTab === 'armeria'
                ? 'bg-emerald-500/16 text-emerald-200'
                : 'text-slate-400 hover:bg-slate-900/60 hover:text-emerald-100'
            }`}
          >
            <span>3. Armería</span>
            {activeTab === 'armeria' && (
              <span className="absolute inset-x-0 bottom-0 h-0.5 bg-emerald-400" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Scrollable Tab Body */}
        <div className="sci-scroll flex-1 space-y-2.5 overflow-y-auto p-3 text-xs">
          {activeTab === 'arena-mando' && (
            <>
              {/* Compact Stadium Horizontal Strip */}
              <div>
                <div className="mb-1 flex items-center justify-between text-[10.5px] font-bold text-cyan-300">
                  <span>Estadio ({stadiums.length} arenas)</span>
                  <span className="font-mono text-amber-300 tabular-nums">
                    Nv.{selectedStadium.tier} · +{selectedStadium.rewards.auQ} Au-Q
                  </span>
                </div>
                <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
                  {stadiums.map((st) => {
                    const active = st.id === selectedStadium.id;
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => setStadiumId(st.id)}
                        className={`min-w-[144px] shrink-0 rounded-xl border p-2 text-left transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#0e1b38]'
                            : 'border-slate-800 bg-[#050a16] hover:border-slate-600'
                        }`}
                        style={active ? { borderColor: st.accentCss } : undefined}
                      >
                        <div
                          className="text-[11px] font-bold truncate"
                          style={{ color: st.accentCss }}
                        >
                          {st.name}
                        </div>
                        <div className="mt-0.5 font-mono text-[9.5px] text-slate-400 tabular-nums">
                          Nv.{st.tier} · HP {st.guardianHp} · +{st.rewards.auQ} Au-Q
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Comandar Gladiador A vs Rival B */}
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {/* Luchador A (Comandado) */}
                <div className="rounded-xl border border-cyan-500/35 bg-[#050d1c] p-2.5 space-y-1.5">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[10.5px] font-bold text-cyan-300">
                      Comandar Gladiador A
                    </span>
                    <div className="flex gap-1 text-[9.5px]">
                      {(['todos', 'mios', 'npc'] as const).map((f) => (
                        <button
                          key={f}
                          type="button"
                          onClick={() => setChallengerFilter(f)}
                          className={`rounded px-1.5 py-0.5 font-semibold capitalize cursor-pointer ${
                            challengerFilter === f
                              ? 'bg-cyan-500 text-slate-950'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {f === 'todos' ? 'Todos' : f === 'mios' ? 'Míos' : 'NPC'}
                        </button>
                      ))}
                    </div>
                  </div>

                  {sortedGladiators.length === 0 ? (
                    <div className="space-y-1.5 rounded border border-amber-500/40 bg-amber-950/30 p-2 text-[10px] text-amber-100">
                      <p>No hay gladiadores vivos en este filtro.</p>
                      {onQuickCreatePlayerNode && (
                        <button
                          type="button"
                          onClick={onQuickCreatePlayerNode}
                          className="flex w-full items-center justify-center gap-1 rounded bg-emerald-700 px-2 py-1 font-bold text-white cursor-pointer"
                        >
                          <UserPlus className="h-3 w-3" /> Crear Gladiador
                        </button>
                      )}
                    </div>
                  ) : (
                    <>
                      <select
                        value={selectedChallenger?.id ?? ''}
                        onChange={(e) => setChallengerId(e.target.value)}
                        className="w-full rounded-lg border border-slate-700 bg-[#0a1326] px-2 py-1.5 text-[11px] text-slate-100"
                      >
                        {sortedGladiators.slice(0, 40).map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.isPlayerOwned ? '[Mío] ' : '[NPC] '}
                            {c.name} #{c.cardNumber} · {getProfessionSpec(c.profession).shortLabel} · {Math.round(c.auQBalance)} Au-Q ({c.combatWins} vic.)
                          </option>
                        ))}
                      </select>

                      {selectedChallenger && (() => {
                        const arcano = getNpcPersonalityFromCard(selectedChallenger.cardNumber);
                        return (
                          <>
                            <div className="flex flex-wrap items-center justify-between gap-1 rounded-lg border border-slate-800 bg-[#040914] px-2 py-1 font-mono text-[10px] tabular-nums">
                              <span className="text-emerald-300">
                                HP {selectedChallenger.hp}/{selectedChallenger.maxHp}
                              </span>
                              <span className="text-amber-300 font-bold">
                                Saldo: {Math.round(selectedChallenger.auQBalance).toLocaleString('es-ES')} Au-Q
                              </span>
                              <span className="text-cyan-300">
                                T{effectiveWeaponTier} · {selectedChallenger.combatWins}V
                              </span>
                            </div>
                            <div className="flex items-center justify-between gap-1.5 rounded-lg border border-white/10 bg-black/35 px-2 py-1 text-[10px]">
                              <div className="min-w-0 truncate">
                                <span className="font-bold" style={{ color: arcano.accentHex }}>
                                  {arcano.archetypeTitle}
                                </span>
                                <span className="text-slate-400"> · {arcano.gladiatorClass} · {arcano.donTitle}</span>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  setGrimoireCardModal({
                                    open: true,
                                    cardNumber: selectedChallenger.cardNumber,
                                  })
                                }
                                className="shrink-0 text-cyan-300 hover:underline font-mono whitespace-nowrap cursor-pointer"
                              >
                                Ver #{selectedChallenger.cardNumber}
                              </button>
                            </div>
                          </>
                        );
                      })()}
                    </>
                  )}
                </div>

                {/* Luchador B (Rival / Guardián) */}
                <div className="rounded-xl border border-rose-500/35 bg-[#120710] p-2.5 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10.5px] font-bold text-rose-300">
                      Luchador B / Rival
                    </span>
                    <span className="font-mono text-[9.5px] text-slate-400">
                      {selectedTargetNode
                        ? `Saldo: ${Math.round(selectedTargetNode.auQBalance)} Au-Q`
                        : `Guardián Nv.${selectedStadium.tier}`}
                    </span>
                  </div>
                  <select
                    value={targetId}
                    onChange={(e) => setTargetId(e.target.value)}
                    className="w-full rounded-lg border border-rose-700/60 bg-[#1a0916] px-2 py-1.5 text-[11px] text-slate-100"
                  >
                    <option value="GUARDIAN">
                      Guardián: {selectedStadium.guardianName} (HP {selectedStadium.guardianHp})
                    </option>
                    {availableTargets.slice(0, 36).map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.isPlayerOwned ? '[Mío] ' : '[NPC] '}
                        {t.name} #{t.cardNumber} · HP {t.hp} · {Math.round(t.auQBalance)} Au-Q
                      </option>
                    ))}
                  </select>

                  <div className="grid grid-cols-2 gap-1 text-[10px]">
                    <button
                      type="button"
                      onClick={() => setCombatMode('1v1')}
                      className={`rounded-lg border px-2 py-1 font-bold cursor-pointer ${
                        combatMode === '1v1'
                          ? 'border-cyan-400 bg-cyan-950/75 text-cyan-100'
                          : 'border-slate-800 bg-[#091226] text-slate-400'
                      }`}
                    >
                      Duelo 1v1
                    </button>
                    <button
                      type="button"
                      onClick={() => setCombatMode('grupo')}
                      className={`rounded-lg border px-2 py-1 font-bold cursor-pointer ${
                        combatMode === 'grupo'
                          ? 'border-amber-400 bg-amber-950/75 text-amber-100'
                          : 'border-slate-800 bg-[#091226] text-slate-400'
                      }`}
                    >
                      Escuadra ({squadSize}v{squadSize})
                    </button>
                  </div>
                  {combatMode === 'grupo' && (
                    <div className="flex items-center justify-end gap-1 text-[10px]">
                      {([2, 3, 4] as const).map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => setSquadSize(sz)}
                          className={`rounded px-2 py-0.5 font-mono font-bold cursor-pointer ${
                            squadSize === sz
                              ? 'bg-amber-500 text-slate-950'
                              : 'bg-slate-900 text-slate-400'
                          }`}
                        >
                          {sz}v{sz}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Tactical Command Stance */}
              <div className="rounded-xl border border-slate-800 bg-[#050b18] p-2">
                <div className="mb-1.5 flex items-center justify-between text-[10.5px]">
                  <span className="font-bold text-amber-200">
                    Orden Táctica para {selectedChallenger?.name ?? 'Luchador A'}
                  </span>
                  <span className="text-slate-400">Aplicable en Combate y Espectador</span>
                </div>
                <div className="grid grid-cols-2 gap-1 sm:grid-cols-4">
                  {ORDER_SPECS.map((ord) => {
                    const active = tacticalOrder === ord.id;
                    return (
                      <button
                        key={ord.id}
                        type="button"
                        onClick={() => setTacticalOrder(ord.id)}
                        className={`flex flex-col items-start rounded-lg border px-2 py-1 text-left transition-colors cursor-pointer ${
                          active
                            ? 'border-amber-400 bg-amber-950/60 text-amber-100'
                            : 'border-slate-800 bg-[#081022] text-slate-300 hover:border-slate-600'
                        }`}
                      >
                        <span className="flex items-center gap-1 text-[10.5px] font-bold">
                          {ord.id === 'ofensiva' && <Flame className="h-3 w-3 text-rose-400" />}
                          {ord.id === 'defensiva' && <Shield className="h-3 w-3 text-emerald-400" />}
                          {ord.id === 'cuantica' && <Zap className="h-3 w-3 text-cyan-400" />}
                          {ord.id === 'equilibrada' && <Sparkles className="h-3 w-3 text-amber-300" />}
                          {ord.label}
                        </span>
                        <span className="text-[9.5px] text-slate-400">{ord.bonus}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {activeTab === 'apuestas' && (
            <div className="space-y-2.5">
              <div className="rounded-xl border border-amber-400/35 bg-[#120d04] p-2.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold text-amber-200">
                    Boleto de Apuesta del Estadio
                  </span>
                  <span className="font-mono text-[10px] text-emerald-300">
                    El ganador además recibe premio y sale fuera con su nuevo saldo
                  </span>
                </div>

                {/* Pick fighter to back */}
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <button
                    type="button"
                    onClick={() => setBetSide('ally')}
                    className={`rounded-xl border p-2 text-left transition-colors cursor-pointer ${
                      betSide === 'ally'
                        ? 'border-cyan-400 bg-cyan-950/75 text-white'
                        : 'border-slate-800 bg-[#071022] text-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10.5px] font-bold">
                      <span className="truncate text-cyan-200">{allyName}</span>
                      <span className="font-mono text-amber-300">{oddsA.toFixed(2)}×</span>
                    </div>
                    <div className="mt-0.5 font-mono text-[9.5px] text-slate-400 tabular-nums">
                      Saldo actual: {Math.round(selectedChallenger?.auQBalance ?? 150)} Au-Q
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setBetSide('enemy')}
                    className={`rounded-xl border p-2 text-left transition-colors cursor-pointer ${
                      betSide === 'enemy'
                        ? 'border-rose-400 bg-rose-950/75 text-white'
                        : 'border-slate-800 bg-[#071022] text-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10.5px] font-bold">
                      <span className="truncate text-rose-200">{enemyName}</span>
                      <span className="font-mono text-amber-300">{oddsB.toFixed(2)}×</span>
                    </div>
                    <div className="mt-0.5 font-mono text-[9.5px] text-slate-400 tabular-nums">
                      {selectedTargetNode
                        ? `Saldo actual: ${Math.round(selectedTargetNode.auQBalance)} Au-Q`
                        : `Guardián Nv.${selectedStadium.tier}`}
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setBetSide('none')}
                    className={`rounded-xl border p-2 text-left transition-colors cursor-pointer ${
                      betSide === 'none'
                        ? 'border-slate-400 bg-slate-800 text-white'
                        : 'border-slate-800 bg-[#071022] text-slate-400'
                    }`}
                  >
                    <div className="text-[10.5px] font-bold">Sin Apuesta</div>
                    <div className="mt-0.5 text-[9.5px]">Solo duelo / observación</div>
                  </button>
                </div>

                {/* Stake & Currency */}
                {betSide !== 'none' && (
                  <div className="mt-2.5 space-y-2 border-t border-amber-500/20 pt-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex gap-1 text-[10.5px]">
                        <button
                          type="button"
                          onClick={() => setBetCurrency('auQ')}
                          className={`rounded-lg px-2.5 py-1 font-bold cursor-pointer ${
                            betCurrency === 'auQ'
                              ? 'bg-amber-400 text-slate-950'
                              : 'bg-slate-900 text-slate-300'
                          }`}
                        >
                          Apostar Au-Q
                        </button>
                        <button
                          type="button"
                          onClick={() => setBetCurrency('paz')}
                          className={`rounded-lg px-2.5 py-1 font-bold cursor-pointer ${
                            betCurrency === 'paz'
                              ? 'bg-cyan-400 text-slate-950'
                              : 'bg-slate-900 text-slate-300'
                          }`}
                        >
                          Apostar Mon. Paz
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-1 font-mono text-[10.5px] tabular-nums">
                        {(betCurrency === 'auQ' ? [100, 500, 1500, 5000] : [5, 15, 30, 50]).map(
                          (amt) => (
                            <button
                              key={amt}
                              type="button"
                              onClick={() =>
                                betCurrency === 'auQ'
                                  ? setBetStakeAuQ(amt)
                                  : setBetStakePaz(amt)
                              }
                              className={`rounded-lg border px-2 py-1 font-bold cursor-pointer ${
                                activeStake === amt
                                  ? 'border-amber-400 bg-amber-900/75 text-white'
                                  : 'border-slate-700 bg-slate-900 text-slate-300'
                              }`}
                            >
                              {amt.toLocaleString('es-ES')}
                            </button>
                          )
                        )}
                      </div>
                    </div>

                    {builtBetSlip && (
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-500/40 bg-emerald-950/35 px-2.5 py-1.5 font-mono text-[10.5px] tabular-nums">
                        <span className="text-slate-200">
                          Apuestas <strong className="text-amber-300">{builtBetSlip.stake} {builtBetSlip.currency === 'auQ' ? 'Au-Q' : 'Paz'}</strong> a{' '}
                          <strong className="text-cyan-200">{builtBetSlip.backedName}</strong>
                        </span>
                        <span className="font-bold text-emerald-300">
                          Premio potencial: +{builtBetSlip.potentialPayout.toLocaleString('es-ES')} {builtBetSlip.currency === 'auQ' ? 'Au-Q' : 'Paz'} ({builtBetSlip.odds.toFixed(2)}×)
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'armeria' && (
            <div className="space-y-2.5">
              {/* Banco Paz Minting Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/35 bg-[#130e04] px-2.5 py-2">
                <div className="text-[10.5px] text-amber-100">
                  <strong className="text-amber-300">Acuñar Banco Paz:</strong> 1 Moneda = 100 Au-Q
                </div>
                <div className="flex items-center gap-1.5 font-mono">
                  <button
                    type="button"
                    disabled={auQ < COIN_VALUE_AUQ}
                    onClick={() => onMintPazCoins(1)}
                    className="rounded-lg border border-amber-400/70 bg-amber-900/70 px-2 py-1 text-[10px] font-bold text-white hover:bg-amber-800 disabled:opacity-40 cursor-pointer"
                  >
                    +1 Paz
                  </button>
                  <button
                    type="button"
                    disabled={auQ < COIN_VALUE_AUQ * 10}
                    onClick={() => onMintPazCoins(10)}
                    className="rounded-lg border border-amber-400/70 bg-amber-900/70 px-2 py-1 text-[10px] font-bold text-white hover:bg-amber-800 disabled:opacity-40 cursor-pointer"
                  >
                    +10 Paz
                  </button>
                </div>
              </div>

              {selectedChallenger && (
                <div className="rounded-xl border border-slate-800 bg-[#050b18] p-2.5">
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
                    <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-300">
                      <Store className="h-3.5 w-3.5" />
                      Equipar a {selectedChallenger.name}
                    </span>
                    <div className="flex gap-1 text-[10px]">
                      <button
                        type="button"
                        onClick={() => setArmoryLocation('exterior')}
                        className={`rounded-lg border px-2 py-0.5 font-bold cursor-pointer ${
                          armoryLocation === 'exterior'
                            ? 'border-emerald-400 bg-emerald-950/75 text-emerald-100'
                            : 'border-slate-700 bg-slate-900 text-slate-400'
                        }`}
                      >
                        Exterior (1×)
                      </button>
                      <button
                        type="button"
                        onClick={() => setArmoryLocation('estadio')}
                        className={`rounded-lg border px-2 py-0.5 font-bold cursor-pointer ${
                          armoryLocation === 'estadio'
                            ? 'border-rose-400 bg-rose-950/75 text-rose-100'
                            : 'border-slate-700 bg-slate-900 text-slate-400'
                        }`}
                      >
                        Estadio (2×)
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-5">
                    {SCIENTIFIC_WEAPONS.slice(0, 5).map((w) => {
                      const coinCost = getWeaponBaseCoinPrice(w.tier) * priceMultiplier;
                      const equipped = selectedChallenger.weaponLevel >= w.tier;
                      const canAfford = pazCoins >= coinCost;
                      return (
                        <button
                          key={w.tier}
                          type="button"
                          disabled={equipped || !canAfford}
                          onClick={() =>
                            onBuyWeaponForGladiator(
                              selectedChallenger.id,
                              w.tier,
                              armoryLocation === 'estadio'
                            )
                          }
                          className={`flex flex-col justify-between rounded-lg border p-2 text-left transition-colors ${
                            equipped
                              ? 'border-emerald-500/60 bg-emerald-950/40 text-emerald-200'
                              : canAfford
                                ? 'border-slate-700 bg-[#0a1326] text-slate-200 hover:border-amber-400 cursor-pointer'
                                : 'border-slate-800 bg-[#050811] text-slate-500 cursor-not-allowed'
                          }`}
                        >
                          <div>
                            <div className="text-[10px] font-bold">
                              T{w.tier} · {w.name}
                            </div>
                            <div className="font-mono text-[9px] text-slate-400 tabular-nums">
                              +{w.bonusDamage} ATK
                            </div>
                          </div>
                          <div className="mt-1 font-mono text-[9.5px] font-bold tabular-nums">
                            {equipped ? 'Equipada' : `${coinCost} Paz (${priceMultiplier}×)`}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sticky Compact Footer Actions */}
        <div className="grid grid-cols-1 gap-1.5 border-t border-slate-800 bg-[#050914] p-2.5 sm:grid-cols-2 pb-[max(0.6rem,env(safe-area-inset-bottom))]">
          <button
            type="button"
            disabled={!hasEntryCoins || !canAffordBet}
            onClick={() => {
              onEnterSpectator({
                stadiumId: selectedStadium.id,
                challengerId: selectedChallenger?.id ?? '',
                targetId,
                tacticalOrder,
                bet: builtBetSlip,
              });
            }}
            className="flex items-center justify-between gap-2 rounded-xl border border-cyan-400/70 bg-cyan-950/80 px-3 py-2 text-left text-cyan-100 hover:bg-cyan-900/80 disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
          >
            <div className="flex items-center gap-2 min-w-0">
              <Eye className="h-4 w-4 text-cyan-300 shrink-0" />
              <div className="min-w-0">
                <div className="text-[11px] font-bold truncate">
                  Espectador + Comandar & Apostar
                </div>
                <div className="text-[9.5px] text-cyan-200/80 truncate">
                  Gradas 1ª pers. · Da órdenes en vivo y cobra tu apuesta
                </div>
              </div>
            </div>
            <span className="font-mono text-[10px] font-bold shrink-0 tabular-nums">
              {ENTRY_FEE_COINS} Paz
            </span>
          </button>

          <button
            type="button"
            disabled={!hasEntryCoins || !selectedChallenger || !canAffordBet}
            onClick={() => {
              if (!selectedChallenger) return;
              onEnterCombatant({
                stadiumId: selectedStadium.id,
                challengerId: selectedChallenger.id,
                targetId,
                mode: combatMode,
                squadSize,
                tacticalOrder,
                bet: builtBetSlip,
              });
            }}
            className="flex items-center justify-between gap-2 rounded-xl border border-rose-400/75 bg-rose-950/85 px-3 py-2 text-left text-rose-100 hover:bg-rose-900/85 disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
          >
            <div className="flex items-center gap-2 min-w-0">
              <Swords className="h-4 w-4 text-rose-300 shrink-0" />
              <div className="min-w-0">
                <div className="text-[11px] font-bold truncate">
                  Combatir ({combatMode === 'grupo' ? `${squadSize}v${squadSize}` : '1v1'}) · Cartas
                </div>
                <div className="text-[9.5px] text-rose-200/80 truncate">
                  Comandas a {selectedChallenger?.name ?? 'Luchador'} · Ganador sale fuera
                </div>
              </div>
            </div>
            <span className="font-mono text-[10px] font-bold shrink-0 tabular-nums">
              {ENTRY_FEE_COINS} Paz
            </span>
          </button>
        </div>
      </div>

      {grimoireCardModal.open && (
        <ArcanoGrimoireModal
          isOpen={grimoireCardModal.open}
          initialCardNumber={grimoireCardModal.cardNumber}
          onClose={() => setGrimoireCardModal({ open: false, cardNumber: null })}
        />
      )}
    </div>
  );
}

import { useState } from 'react';
import {
  ArrowRightLeft,
  CheckCircle2,
  Compass,
  Cpu,
  FlaskConical,
  Landmark,
  Lock,
  PackageCheck,
  Pickaxe,
  Shield,
  Sparkles,
  Store,
  Swords,
  TrendingDown,
  TrendingUp,
  X,
  Zap,
} from 'lucide-react';
import {
  ARMOR_TIERS,
  BANK_PURCHASABLE_NODES,
  BankPurchasableNodeSpec,
  DON_50_CATALOG,
  GATHER_FOCUS_OPTIONS,
  GatherFocusKey,
  QuantumComputedBonuses,
  RESOURCE_SPECS,
  SCIENTIFIC_WEAPONS,
  SPECIAL_DON_ABILITIES,
  ScientificResourceKey,
  ScientificResources,
  SpecialDonAbilitySpec,
  TECH_100_CATALOG,
  TECH_LINES,
  Tech100Spec,
  TechLevelsMap,
  TechLineId,
} from '../utils/quantumTech100';
import {
  AETER_BANKS,
  AeterBankInfluenceMap,
  AeterBankKey,
  computeAeterBankBonuses,
} from '../utils/aeterChronicles';
import {
  INSTITUTIONAL_BANK_SPECS,
  InstitutionalBankKind,
  getBankSpec,
} from '../utils/techTree';
import {
  DynamicMarketState,
  DynamicMarketTransaction,
  NpcArtisanItemId,
  NpcArtisanListing,
  recomputeMarketPrice,
} from '../utils/dynamicMarket';

export type StructureHubTab =
  | 'nucleo'
  | 'mercado'
  | 'armeria'
  | 'recoleccion'
  | 'dones'
  | 'bancos';

export interface GlobalEconomicNetworkStats {
  totalEmbassies: number;
  munddiEmbassies: number;
  pazEmbassies: number;
  feEmbassies: number;
  totalBankNodes: number;
  bankLiquidity3xAuQ: number;
  activeTraders: number;
  activeKingdoms: number;
  structuresBuilt: number;
  tollGoldCollected: number;
  marketDayTick: number;
  pazCoinAuQRate: number;
}

interface SynthesisMatrixModalProps {
  initialTab: StructureHubTab;
  focusedBankKind?: InstitutionalBankKind | null;
  focusedBankCoords?: { x: number; z: number } | null;
  economicNetwork?: GlobalEconomicNetworkStats;
  resources: ScientificResources;
  unlimitedEconomy?: boolean;
  pazCoins: number;
  techLevels: TechLevelsMap;
  bonuses: QuantumComputedBonuses;
  collectedDonIds: string[];
  spentDonCount: number;
  unlockedSpecialSkillIds: string[];
  bankHostileToPlayer: boolean;
  primaryFocus: GatherFocusKey;
  secondaryFocus: GatherFocusKey | null;
  craftedWeaponTier: number;
  marketDayTick: number;
  bankLandmarks: { id: string; kind: InstitutionalBankKind; x: number; z: number }[];
  donLocations: { id: string; index: number; name: string; collected: boolean; x: number; z: number }[];
  aeterInfluence?: AeterBankInfluenceMap;
  onVoteAeterBank?: (key: AeterBankKey) => void;
  onSacredRitual?: () => void;
  onClose: () => void;
  onUnlockTechLevel: (tech: Tech100Spec) => void;
  onUnlockSpecialSkill: (skill: SpecialDonAbilitySpec) => void;
  onBuyBankNode: (spec: BankPurchasableNodeSpec) => void;
  onAttackBankEconomy: () => void;
  onSetPrimaryFocus: (focus: GatherFocusKey) => void;
  onSetSecondaryFocus: (focus: GatherFocusKey | null) => void;
  onMarketTrade: (
    fromKey: ScientificResourceKey,
    toKey: ScientificResourceKey,
    amountFrom: number
  ) => void;
  onCraftWeapon: (tier: number) => void;
  onTriggerActiveSkill: (
    skill: 'carga-subita' | 'colisionador' | 'forja-instantanea' | 'vision-tactica' | 'reparar-ng'
  ) => void;
  onConsultBank: (kind: InstitutionalBankKind) => void;
  onTeleportTo: (x: number, z: number) => void;
  onOpenStadiums: () => void;
  dynamicMarket?: DynamicMarketState;
  autoSellUserSurplus?: boolean;
  marketTransactions?: DynamicMarketTransaction[];
  npcArtisanListings?: NpcArtisanListing[];
  onToggleAutoSellSurplus?: () => void;
  onListUserMarketOffer?: (key: ScientificResourceKey, qty: number) => void;
  onTradeNpcArtisanItem?: (
    nodeId: string,
    itemId: NpcArtisanItemId,
    action: 'comprar' | 'vender'
  ) => void;
  roadMarketActive?: boolean;
  trafficCurrencyBalance?: number;
  roadFunctionalCount?: number;
  roadLinksCount?: number;
  onOpenRoadConstructionMarket?: () => void;
  donesBalance?: number;
  hasTourismDiploma?: boolean;
  onBuyBancoPazDiploma?: () => void;
}

export function SynthesisMatrixModal({
  initialTab,
  focusedBankKind,
  focusedBankCoords,
  economicNetwork,
  resources,
  unlimitedEconomy = false,
  pazCoins,
  techLevels,
  bonuses,
  collectedDonIds,
  spentDonCount,
  unlockedSpecialSkillIds,
  bankHostileToPlayer,
  primaryFocus,
  secondaryFocus,
  craftedWeaponTier,
  marketDayTick,
  bankLandmarks,
  donLocations,
  aeterInfluence,
  onVoteAeterBank,
  onSacredRitual,
  onClose,
  onUnlockTechLevel,
  onUnlockSpecialSkill,
  onBuyBankNode,
  onAttackBankEconomy,
  onSetPrimaryFocus,
  onSetSecondaryFocus,
  onMarketTrade,
  onCraftWeapon,
  onTriggerActiveSkill,
  onConsultBank,
  onTeleportTo,
  onOpenStadiums,
  dynamicMarket,
  autoSellUserSurplus = true,
  marketTransactions = [],
  npcArtisanListings = [],
  onToggleAutoSellSurplus,
  onListUserMarketOffer,
  onTradeNpcArtisanItem,
  roadMarketActive = false,
  trafficCurrencyBalance = 0,
  roadFunctionalCount = 0,
  roadLinksCount = 0,
  onOpenRoadConstructionMarket,
  donesBalance = 0,
  hasTourismDiploma = false,
  onBuyBancoPazDiploma,
}: SynthesisMatrixModalProps) {
  const [tab, setTab] = useState<StructureHubTab>(initialTab);
  const [activeEmbassyQuery, setActiveEmbassyQuery] =
    useState<InstitutionalBankKind | null>(focusedBankKind ?? null);
  const [selectedLineId, setSelectedLineId] = useState<TechLineId>(
    'linea-1-recoleccion'
  );
  const [tradeFrom, setTradeFrom] = useState<ScientificResourceKey>('auQ');
  const [tradeTo, setTradeTo] = useState<ScientificResourceKey>('cry');
  const [tradeAmount, setTradeAmount] = useState<number>(60);
  const [tasteSearch, setTasteSearch] = useState<string>('');

  const selectedLine =
    TECH_LINES.find((l) => l.id === selectedLineId) ?? TECH_LINES[0];
  const lineTechs = TECH_100_CATALOG.filter((t) => t.lineId === selectedLine.id);
  const currentLineLevel = techLevels[selectedLine.id] ?? 0;

  const armorSpec = ARMOR_TIERS[Math.min(10, bonuses.armorTier)];

  const canAffordTech = (t: Tech100Spec) =>
    resources.auQ >= t.cost.auQ &&
    resources.cry >= t.cost.cry &&
    resources.dia >= t.cost.dia &&
    resources.ori >= t.cost.ori &&
    resources.eo >= t.cost.eo &&
    resources.ng >= t.cost.ng &&
    resources.conoc >= t.cost.conoc;

  const getDynamicMarketPrice = (key: ScientificResourceKey, dayOffset = 0) => {
    const liveEntry = dynamicMarket?.[key];
    if (liveEntry) {
      if (dayOffset === 0) return liveEntry.currentPrice;
      return recomputeMarketPrice(liveEntry, marketDayTick + dayOffset);
    }
    const spec = RESOURCE_SPECS.find((r) => r.key === key) ?? RESOURCE_SPECS[0];
    const wave =
      1 +
      0.16 *
        Math.sin((marketDayTick + dayOffset) * 0.8 + key.charCodeAt(0) * 0.7);
    return Number((spec.baseMarketPrice * wave).toFixed(2));
  };

  const priceFrom = getDynamicMarketPrice(tradeFrom);
  const priceTo = getDynamicMarketPrice(tradeTo);
  const netExchangeEstimate =
    tradeFrom === tradeTo
      ? 0
      : Math.floor(
          ((tradeAmount * priceFrom) / Math.max(0.2, priceTo)) *
            (1 - bonuses.marketFeeRate)
        );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Centro Funcional de Estructuras · Piara Dimensión"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#020611]/90 p-0 sm:p-5"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="mobile-sheet-surface animate-mobile-sheet flex max-h-[92dvh] sm:max-h-[94dvh] w-full max-w-full sm:max-w-[min(72rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-t-3xl sm:rounded-2xl border-t sm:border border-cyan-500/45 bg-[#050a16] pb-[max(0.5rem,env(safe-area-inset-bottom))] font-mono text-slate-100 shadow-2xl"
      >
        <div className="flex sm:hidden justify-center bg-[#070f21] pt-2 pb-1">
          <span className="h-1 w-11 rounded-full bg-slate-600/85" aria-hidden="true" />
        </div>
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-[#070f21] px-4 py-3">
          <div className="flex items-center gap-2.5">
            <Cpu className="h-5 w-5 text-cyan-400 shrink-0" />
            <div>
              <h2 className="text-sm font-bold tracking-tight text-white">
                Centro Funcional de Estructuras · Piara: Dimensión
              </h2>
              <p className="text-[11px] text-slate-400">
                Matriz de Síntesis (100 Tecnologías), 50 Dones del Vacío, Mercado, Armería y Red Bancaria
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <span className="font-bold text-cyan-300 tabular-nums">
              {bonuses.totalUnlockedTech}/100 Tech
            </span>
            <span className="text-slate-600">|</span>
            <span className="font-bold text-amber-300 tabular-nums">
              {collectedDonIds.length}/50 Dones
            </span>
            <span className="text-slate-600">|</span>
            <span className="font-bold text-violet-300 tabular-nums">
              {unlimitedEconomy ? '∞ Conoc.' : `${Math.floor(resources.conoc)} Conoc.`}
            </span>
            {unlimitedEconomy && (
              <>
                <span className="text-slate-600">|</span>
                <span className="font-bold text-emerald-300">
                  Arcas Jugador: ∞ Llenas
                </span>
              </>
            )}
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenStadiums();
              }}
              className="ml-1 flex min-h-[36px] items-center gap-1 rounded-xl border border-rose-500/70 bg-rose-950/75 px-2.5 py-1 text-xs font-bold text-rose-100 hover:bg-rose-900 cursor-pointer"
            >
              <Swords className="h-3.5 w-3.5 text-rose-300" />
              <span>Estadios</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="ml-1 flex min-h-[36px] items-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-3 py-1 text-xs text-slate-300 hover:border-cyan-400 hover:text-white cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              <span>Cerrar</span>
            </button>
          </div>
        </div>

        {/* Scientific Resources Strip */}
        <div className="grid grid-cols-3 gap-1.5 border-b border-slate-800/80 bg-[#040812] px-4 py-2 sm:grid-cols-5 lg:grid-cols-10 text-[10px]">
          {RESOURCE_SPECS.map((res) => (
            <div
              key={res.key}
              className="flex items-center justify-between rounded border border-slate-800/90 bg-[#081020] px-2 py-1"
            >
              <span className="font-semibold" style={{ color: res.colorCss }}>
                {res.shortLabel}
              </span>
              <span className="font-bold text-slate-100 tabular-nums">
                {unlimitedEconomy ? '∞' : Math.floor(resources[res.key])}
              </span>
            </div>
          ))}
          <div className="flex items-center justify-between rounded border border-pink-500/40 bg-[#13081a] px-2 py-1">
            <span className="font-semibold text-pink-300">Fama</span>
            <span className="font-bold text-pink-100 tabular-nums">
              {unlimitedEconomy ? '∞' : Math.floor(resources.fama)}
            </span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-1 border-b border-slate-800 bg-[#060d1d] px-4 py-2 text-[11px]">
          {(
            [
              ['nucleo', 'Núcleo · 100 Tecnologías', FlaskConical],
              ['mercado', 'Mercado Global · Red Económica', Store],
              ['armeria', 'Armería y Blindaje 3D', Swords],
              ['recoleccion', 'Recolección Pura', Pickaxe],
              ['dones', `50 Dones (${collectedDonIds.length}/50)`, Sparkles],
              ['bancos', 'Bancos, Embajadas y Sucursales', Landmark],
            ] as const
          ).map(([id, label, Icon]) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'border-cyan-400 bg-cyan-950/75 text-white'
                    : 'border-slate-800 bg-[#081124] text-slate-300 hover:border-slate-600'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        {/* Main Content */}
        <div className="sci-scroll flex-1 overflow-y-auto p-4">
          {tab === 'nucleo' && (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              {/* Left column: 10 Lines overview */}
              <div className="flex flex-col gap-1.5 lg:col-span-4">
                <div className="mb-1 flex items-center justify-between text-xs font-bold text-cyan-300">
                  <span>10 Líneas Científicas</span>
                  <span className="text-[10px] text-slate-400">
                    Niveles I–X
                  </span>
                </div>
                {TECH_LINES.map((line) => {
                  const lv = techLevels[line.id] ?? 0;
                  const active = selectedLineId === line.id;
                  return (
                    <button
                      key={line.id}
                      type="button"
                      onClick={() => setSelectedLineId(line.id)}
                      className={`flex flex-col gap-1 rounded-lg border p-2 text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#0b172e]'
                          : 'border-slate-800 bg-[#070d1c] hover:border-slate-600'
                      }`}
                      style={
                        active ? { borderColor: line.accentCss } : undefined
                      }
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span
                          className="font-bold truncate"
                          style={{ color: line.accentCss }}
                        >
                          L{line.lineNumber}. {line.name}
                        </span>
                        <span className="shrink-0 font-bold text-slate-100 tabular-nums">
                          {lv}/10
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                        <div
                          className="h-full transition-all"
                          style={{
                            width: `${lv * 10}%`,
                            backgroundColor: line.accentCss,
                          }}
                        />
                      </div>
                      <div className="text-[10px] text-slate-400 truncate">
                        {line.summary}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Right column: Selected Line Levels I..X */}
              <div className="flex flex-col gap-3 lg:col-span-8">
                <div className="rounded-lg border border-slate-800 bg-[#070f21] p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div
                        className="text-xs font-bold"
                        style={{ color: selectedLine.accentCss }}
                      >
                        Línea {selectedLine.lineNumber} · {selectedLine.name} (
                        {selectedLine.domainLabel})
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-300">
                        {selectedLine.summary}
                      </p>
                    </div>
                    <div className="text-right text-xs font-bold text-emerald-300 tabular-nums">
                      Nivel Actual: {currentLineLevel} / 10
                    </div>
                  </div>

                  {/* Cumulative Live Bonuses Strip */}
                  <div className="mt-2.5 grid grid-cols-2 gap-1.5 sm:grid-cols-4 text-[10px]">
                    <div className="rounded border border-slate-800 bg-[#040812] px-2 py-1">
                      <span className="text-slate-400">Cosecha: </span>
                      <strong className="text-amber-300 tabular-nums">
                        +{Math.round((bonuses.gatherMul - 1) * 100)}%
                      </strong>
                    </div>
                    <div className="rounded border border-slate-800 bg-[#040812] px-2 py-1">
                      <span className="text-slate-400">Velocidad: </span>
                      <strong className="text-cyan-300 tabular-nums">
                        +{Math.round((bonuses.speedMul - 1) * 100)}%
                      </strong>
                    </div>
                    <div className="rounded border border-slate-800 bg-[#040812] px-2 py-1">
                      <span className="text-slate-400">Daño: </span>
                      <strong className="text-rose-300 tabular-nums">
                        +{Math.round((bonuses.attackMul - 1) * 100)}%
                      </strong>
                    </div>
                    <div className="rounded border border-slate-800 bg-[#040812] px-2 py-1">
                      <span className="text-slate-400">Blindaje: </span>
                      <strong className="text-emerald-300 tabular-nums">
                        {armorSpec.name}
                      </strong>
                    </div>
                  </div>
                </div>

                {/* 10 Progressive Tiers I..X */}
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {lineTechs.map((tech) => {
                    const unlocked = tech.level <= currentLineLevel;
                    const isNext = tech.level === currentLineLevel + 1;
                    const affordable = isNext && canAffordTech(tech);
                    return (
                      <div
                        key={tech.id}
                        className={`flex flex-col justify-between gap-2 rounded-lg border p-2.5 ${
                          unlocked
                            ? 'border-emerald-500/65 bg-emerald-950/25'
                            : isNext
                              ? 'border-amber-400/75 bg-[#0a1428]'
                              : 'border-slate-800 bg-[#060b18] opacity-75'
                        }`}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div className="text-xs font-bold text-slate-100">
                              <span
                                className="mr-1.5"
                                style={{ color: selectedLine.accentCss }}
                              >
                                {tech.roman}.
                              </span>
                              {tech.name}
                            </div>
                            {unlocked ? (
                              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                            ) : !isNext ? (
                              <Lock className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                            ) : null}
                          </div>
                          <p className="mt-1 text-[11px] leading-snug text-slate-300">
                            {tech.effect}
                          </p>
                        </div>

                        {!unlocked && (
                          <div className="flex flex-col gap-1.5 border-t border-slate-800/80 pt-1.5">
                            <div className="flex flex-wrap gap-x-2.5 gap-y-0.5 text-[10px] tabular-nums">
                              <span className={resources.conoc >= tech.cost.conoc ? 'text-violet-300' : 'text-rose-400'}>
                                {tech.cost.conoc} Conoc
                              </span>
                              <span className={resources.auQ >= tech.cost.auQ ? 'text-amber-300' : 'text-rose-400'}>
                                {tech.cost.auQ} Au-Q
                              </span>
                              <span className={resources.cry >= tech.cost.cry ? 'text-cyan-300' : 'text-rose-400'}>
                                {tech.cost.cry} Cry
                              </span>
                              {tech.cost.eo > 0 && (
                                <span className={resources.eo >= tech.cost.eo ? 'text-purple-300' : 'text-rose-400'}>
                                  {tech.cost.eo} Eo
                                </span>
                              )}
                              {tech.cost.dia > 0 && (
                                <span className={resources.dia >= tech.cost.dia ? 'text-blue-300' : 'text-rose-400'}>
                                  {tech.cost.dia} Dia
                                </span>
                              )}
                              {tech.cost.ori > 0 && (
                                <span className={resources.ori >= tech.cost.ori ? 'text-teal-300' : 'text-rose-400'}>
                                  {tech.cost.ori} Ori
                                </span>
                              )}
                              {tech.cost.ng > 0 && (
                                <span className={resources.ng >= tech.cost.ng ? 'text-pink-300' : 'text-rose-400'}>
                                  {tech.cost.ng} Ng
                                </span>
                              )}
                            </div>

                            {isNext ? (
                              <button
                                type="button"
                                disabled={!affordable}
                                onClick={() => onUnlockTechLevel(tech)}
                                className={`w-full rounded border px-2.5 py-1 text-[11px] font-bold transition-colors ${
                                  affordable
                                    ? 'border-cyan-400 bg-cyan-900/75 text-white hover:bg-cyan-800 cursor-pointer'
                                    : 'border-slate-700 bg-slate-900 text-slate-400 cursor-not-allowed'
                                }`}
                              >
                                {affordable
                                  ? `Sintetizar Nivel ${tech.roman}`
                                  : 'Recursos insuficientes'}
                              </button>
                            ) : (
                              <div className="text-[10px] text-slate-500">
                                Requiere Nivel anterior ({ROMAN_PREV(tech.level)})
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {tab === 'mercado' && (() => {
            const munddiCount =
              economicNetwork?.munddiEmbassies ??
              bankLandmarks.filter((b) => b.kind === 'embajada-munddi').length;
            const pazCount =
              economicNetwork?.pazEmbassies ??
              bankLandmarks.filter((b) => b.kind === 'embajada-paz').length;
            const feCount =
              economicNetwork?.feEmbassies ??
              bankLandmarks.filter((b) => b.kind === 'embajada-fe').length;
            const totalEmbassies =
              economicNetwork?.totalEmbassies ??
              munddiCount + pazCount + feCount;
            const liquidityAuQ =
              economicNetwork?.bankLiquidity3xAuQ ?? 3_000_000;
            const totalBankNodes =
              economicNetwork?.totalBankNodes ?? bankLandmarks.length;
            const activeTraders = economicNetwork?.activeTraders ?? 0;
            const activeKingdoms = economicNetwork?.activeKingdoms ?? 1;
            const structuresBuilt = economicNetwork?.structuresBuilt ?? 0;
            const tollGoldCollected = economicNetwork?.tollGoldCollected ?? 0;
            const inspectedKind = activeEmbassyQuery ?? focusedBankKind ?? null;
            const inspectedSpec = inspectedKind
              ? INSTITUTIONAL_BANK_SPECS.find((s) => s.kind === inspectedKind) ?? null
              : null;

            return (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              {/* Mercado Vial de Materiales de Construcción (Activado por Carreteras + Moneda de Tráfico) */}
              {onOpenRoadConstructionMarket && (
                <div
                  className={`rounded-lg border p-3.5 lg:col-span-12 ${
                    roadMarketActive
                      ? 'border-emerald-400/65 bg-[#061816]'
                      : 'border-amber-400/55 bg-[#151006]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                        <span
                          className={
                            roadMarketActive ? 'text-emerald-300' : 'text-amber-300'
                          }
                        >
                          🛣 Mercado Vial de Materiales de Construcción
                        </span>
                        <span
                          className={`rounded border px-1.5 py-0.5 text-[9px] font-bold ${
                            roadMarketActive
                              ? 'border-emerald-400/70 bg-emerald-950 text-emerald-200'
                              : 'border-amber-400/70 bg-amber-950 text-amber-200'
                          }`}
                        >
                          {roadMarketActive
                            ? `ACTIVO · ${roadFunctionalCount} vías · ${roadLinksCount} enlaces`
                            : 'BLOQUEADO · Conecta carretera a un Mercado'}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[10px] text-slate-300">
                        Compra Madera, Minerales, Cry, Oricalco, Diamante, Energía Oscura y Kits de Obra usando tu saldo generado por tráfico:{' '}
                        <strong className="text-amber-300 tabular-nums">
                          {trafficCurrencyBalance.toLocaleString('es-ES')} Au-Q de tráfico
                        </strong>
                        .
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenRoadConstructionMarket();
                      }}
                      className={`rounded-lg border px-3 py-1.5 text-[11px] font-bold cursor-pointer ${
                        roadMarketActive
                          ? 'border-emerald-400 bg-emerald-700 text-white hover:bg-emerald-600'
                          : 'border-amber-400/80 bg-amber-900/80 text-amber-100 hover:bg-amber-800'
                      }`}
                    >
                      {roadMarketActive
                        ? '🧱 Comprar Materiales (Tráfico)'
                        : '🔍 Ver Requisitos de Conexión'}
                    </button>
                  </div>
                </div>
              )}

              {/* Red Económica Global · Terminal Interactiva de Embajadas */}
              <div className="rounded-lg border border-amber-500/45 bg-[#091122] p-3.5 lg:col-span-12">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Landmark className="h-4 w-4 text-amber-300 shrink-0" />
                    <div>
                      <div className="text-xs font-bold text-amber-200">
                        Red Económica Global · Embajadas de Munddi, Paz y Fe
                      </div>
                      <div className="text-[10px] text-slate-400">
                        Estructuras diplomático-financieras con columnata clásica generadas cada 500–700 cuadros para consultar el Mercado Global en vivo.
                      </div>
                    </div>
                  </div>
                  {inspectedSpec && (
                    <div className="flex items-center gap-2 rounded border border-amber-400/50 bg-[#141008] px-2.5 py-1 text-[10px]">
                      <span
                        className="font-bold"
                        style={{ color: inspectedSpec.accentCss }}
                      >
                        Terminal Activa: {inspectedSpec.label}
                      </span>
                      {focusedBankCoords && (
                        <span className="text-slate-300 tabular-nums">
                          ({focusedBankCoords.x}, {focusedBankCoords.z})
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 text-[11px]">
                  <div className="rounded border border-slate-800 bg-[#040812] p-2">
                    <div className="text-[10px] text-slate-400">
                      Embajadas en Red (500–700c)
                    </div>
                    <div className="mt-0.5 text-sm font-bold text-amber-300 tabular-nums">
                      {totalEmbassies} activas
                    </div>
                    <div className="text-[10px] text-slate-300 tabular-nums">
                      Munddi {munddiCount} · Paz {pazCount} · Fe {feCount}
                    </div>
                  </div>

                  <div className="rounded border border-slate-800 bg-[#040812] p-2">
                    <div className="text-[10px] text-slate-400">
                      Liquidez Bancaria Global (3×)
                    </div>
                    <div className="mt-0.5 text-sm font-bold text-emerald-300 tabular-nums">
                      {liquidityAuQ.toLocaleString()} Au-Q
                    </div>
                    <div className="text-[10px] text-slate-300 tabular-nums">
                      {totalBankNodes} sedes · 1 Paz = {economicNetwork?.pazCoinAuQRate ?? 100} Au-Q
                    </div>
                  </div>

                  <div className="rounded border border-slate-800 bg-[#040812] p-2">
                    <div className="text-[10px] text-slate-400">
                      Infraestructura & Peajes
                    </div>
                    <div className="mt-0.5 text-sm font-bold text-cyan-300 tabular-nums">
                      +{tollGoldCollected.toLocaleString()} Au-Q
                    </div>
                    <div className="text-[10px] text-slate-300 tabular-nums">
                      {structuresBuilt} obras · {activeKingdoms} reinos en mapa
                    </div>
                  </div>

                  <div className="rounded border border-slate-800 bg-[#040812] p-2">
                    <div className="text-[10px] text-slate-400">
                      Tráfico Mercantil & Comisión
                    </div>
                    <div className="mt-0.5 text-sm font-bold text-violet-300 tabular-nums">
                      {activeTraders} comerciantes
                    </div>
                    <div className="text-[10px] text-slate-300 tabular-nums">
                      Comisión {Math.round(bonuses.marketFeeRate * 100)}% · Ciclo #{marketDayTick + 1}
                    </div>
                  </div>
                </div>

                <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[10px]">
                  {(
                    [
                      ['embajada-munddi', 'Consultar Embajada Munddi'],
                      ['embajada-paz', 'Consultar Embajada Paz'],
                      ['embajada-fe', 'Consultar Embajada Fe'],
                    ] as const
                  ).map(([kind, btnLabel]) => {
                    const spec = INSTITUTIONAL_BANK_SPECS.find(
                      (s) => s.kind === kind
                    );
                    const lm = bankLandmarks.find((b) => b.kind === kind);
                    if (!spec) return null;
                    return (
                      <div key={kind} className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveEmbassyQuery(kind);
                            onConsultBank(kind);
                          }}
                          className="rounded border px-2.5 py-1 font-bold transition-colors cursor-pointer bg-[#060d1c] hover:bg-[#0e1a33]"
                          style={{
                            borderColor: `${spec.accentCss}88`,
                            color: spec.accentCss,
                          }}
                        >
                          {btnLabel}
                        </button>
                        {lm && (
                          <button
                            type="button"
                            onClick={() => {
                              onTeleportTo(lm.x, lm.z);
                              onClose();
                            }}
                            title={`Volar a ${spec.label} (${lm.x}, ${lm.z})`}
                            className="rounded border border-slate-700 bg-slate-900 px-1.5 py-1 text-slate-300 hover:border-cyan-400 hover:text-white cursor-pointer tabular-nums"
                          >
                            Ir ({lm.x},{lm.z})
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-lg border border-slate-800 bg-[#070f21] p-3.5 lg:col-span-6">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-300">
                    Intercambio Estandarizado de Recursos
                  </span>
                  <span className="text-[10px] text-slate-400 tabular-nums">
                    Comisión actual: {Math.round(bonuses.marketFeeRate * 100)}%
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[10px] text-slate-400">
                      Entregar recurso:
                    </label>
                    <select
                      value={tradeFrom}
                      onChange={(e) =>
                        setTradeFrom(e.target.value as ScientificResourceKey)
                      }
                      className="w-full rounded border border-slate-700 bg-[#040812] px-2.5 py-1.5 text-xs text-slate-100"
                    >
                      {RESOURCE_SPECS.map((r) => (
                        <option key={r.key} value={r.key}>
                          {r.label} ({Math.floor(resources[r.key])})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-[10px] text-slate-400">
                      Recibir recurso:
                    </label>
                    <select
                      value={tradeTo}
                      onChange={(e) =>
                        setTradeTo(e.target.value as ScientificResourceKey)
                      }
                      className="w-full rounded border border-slate-700 bg-[#040812] px-2.5 py-1.5 text-xs text-slate-100"
                    >
                      {RESOURCE_SPECS.map((r) => (
                        <option key={r.key} value={r.key}>
                          {r.label} ({Math.floor(resources[r.key])})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="mt-3 flex items-center gap-2">
                  <input
                    type="number"
                    min={10}
                    max={Math.max(10, Math.floor(resources[tradeFrom]))}
                    step={10}
                    value={tradeAmount}
                    onChange={(e) =>
                      setTradeAmount(Math.max(10, Number(e.target.value) || 10))
                    }
                    className="w-28 rounded border border-slate-700 bg-[#040812] px-2.5 py-1.5 text-xs text-white tabular-nums"
                  />
                  <ArrowRightLeft className="h-4 w-4 text-emerald-400 shrink-0" />
                  <div className="flex-1 rounded border border-slate-800 bg-[#040812] px-2.5 py-1.5 text-xs text-emerald-300 tabular-nums">
                    Recibes aprox. +{netExchangeEstimate}{' '}
                    {RESOURCE_SPECS.find((r) => r.key === tradeTo)?.shortLabel}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={
                    tradeFrom === tradeTo ||
                    resources[tradeFrom] < tradeAmount ||
                    netExchangeEstimate <= 0
                  }
                  onClick={() => onMarketTrade(tradeFrom, tradeTo, tradeAmount)}
                  className="mt-3 w-full rounded border border-emerald-400/75 bg-emerald-900/65 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-800 disabled:border-slate-700 disabled:bg-slate-900 disabled:text-slate-500 cursor-pointer disabled:cursor-not-allowed"
                >
                  Ejecutar Contrato de Mercado (+Fama)
                </button>
              </div>

              <div className="rounded-lg border border-slate-800 bg-[#070f21] p-3.5 lg:col-span-6">
                <div className="mb-2 flex items-center justify-between text-xs font-bold text-amber-300">
                  <span>Índice Dinámico (Oferta vs Demanda)</span>
                  <span className="text-[10px] text-slate-400">
                    {techLevels['linea-10-comercio'] >= 5
                      ? 'Pronóstico 7d Activo'
                      : 'Precios en vivo por S/D'}
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 text-[11px]">
                  {RESOURCE_SPECS.filter((r) => r.key !== 'auQ').map((r) => {
                    const entry = dynamicMarket?.[r.key];
                    const now = getDynamicMarketPrice(r.key, 0);
                    const next7 = getDynamicMarketPrice(r.key, 7);
                    const delta = Number((next7 - now).toFixed(2));
                    const prev = entry?.prevPrice ?? now;
                    const liveDiffPct =
                      prev > 0 ? Number((((now - prev) / prev) * 100).toFixed(1)) : 0;
                    return (
                      <div
                        key={r.key}
                        className="flex items-center justify-between rounded border border-slate-800 bg-[#040812] px-2.5 py-1.5"
                      >
                        <span style={{ color: r.colorCss }} className="font-semibold">
                          {r.label}
                        </span>
                        <div className="flex items-center gap-1.5 tabular-nums">
                          <span className="font-bold text-slate-100">{now} Au-Q</span>
                          {liveDiffPct !== 0 && (
                            <span
                              className={`flex items-center text-[10px] font-bold ${
                                liveDiffPct > 0 ? 'text-emerald-400' : 'text-rose-400'
                              }`}
                            >
                              {liveDiffPct > 0 ? (
                                <TrendingUp className="mr-0.5 h-3 w-3" />
                              ) : (
                                <TrendingDown className="mr-0.5 h-3 w-3" />
                              )}
                              {liveDiffPct > 0 ? `+${liveDiffPct}%` : `${liveDiffPct}%`}
                            </span>
                          )}
                          {techLevels['linea-10-comercio'] >= 5 && (
                            <span
                              className={
                                delta >= 0 ? 'text-cyan-300 text-[10px]' : 'text-amber-300 text-[10px]'
                              }
                            >
                              7d:{delta >= 0 ? `+${delta}` : delta}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Oferta del Usuario & Demanda de Reinos Vecinos */}
              {dynamicMarket && (
                <div className="rounded-lg border border-cyan-500/40 bg-[#071022] p-3.5 lg:col-span-12">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
                    <div>
                      <div className="flex items-center gap-1.5 text-xs font-bold text-cyan-200">
                        <PackageCheck className="h-4 w-4 text-emerald-400 shrink-0" />
                        <span>
                          Oferta Generada por Tu Reino &amp; Comercio Automático de Reinos Vecinos
                        </span>
                      </div>
                      <p className="mt-0.5 text-[10px] text-slate-400">
                        Los nodos de reinos vecinos compran tus recursos listados (elevando demanda y precio) y venden sus propios excedentes al mercado global (aumentando oferta y bajando precios).
                      </p>
                    </div>
                    {onToggleAutoSellSurplus && (
                      <button
                        type="button"
                        onClick={onToggleAutoSellSurplus}
                        className={`rounded-md border px-2.5 py-1 text-[10px] font-bold whitespace-nowrap cursor-pointer transition-colors ${
                          autoSellUserSurplus
                            ? 'border-emerald-400/80 bg-emerald-950/80 text-emerald-200 hover:bg-emerald-900'
                            : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-cyan-400'
                        }`}
                      >
                        {autoSellUserSurplus
                          ? 'Auto-Oferta Producción: ACTIVA'
                          : 'Auto-Oferta Producción: MANUAL'}
                      </button>
                    )}
                  </div>

                  <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4 text-[10px]">
                    {RESOURCE_SPECS.filter((r) => r.key !== 'auQ').map((r) => {
                      const m = dynamicMarket[r.key];
                      const ratioBase = m.supply + m.demand;
                      const demandShare =
                        ratioBase > 0 ? Math.round((m.demand / ratioBase) * 100) : 50;
                      const priceRatioPct = Math.round(
                        ((m.currentPrice - m.basePrice) / m.basePrice) * 100
                      );
                      return (
                        <div
                          key={r.key}
                          className="flex flex-col justify-between gap-1.5 rounded-lg border border-slate-800 bg-[#040812] p-2.5"
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span
                              className="font-bold truncate"
                              style={{ color: r.colorCss }}
                            >
                              {r.label}
                            </span>
                            <span
                              className={`font-bold tabular-nums ${
                                priceRatioPct >= 0
                                  ? 'text-emerald-300'
                                  : 'text-rose-300'
                              }`}
                            >
                              {m.currentPrice} Au-Q ({priceRatioPct >= 0 ? `+${priceRatioPct}%` : `${priceRatioPct}%`})
                            </span>
                          </div>

                          <div className="flex items-center justify-between text-slate-400 tabular-nums">
                            <span>Oferta: {Math.round(m.supply)}</span>
                            <span>Demanda: {Math.round(m.demand)}</span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-emerald-950/70">
                            <div
                              className="h-full bg-amber-400 transition-all"
                              style={{ width: `${Math.max(8, Math.min(92, demandShare))}%` }}
                              title={`Presión de demanda: ${demandShare}%`}
                            />
                          </div>

                          <div className="flex items-center justify-between text-slate-300 tabular-nums">
                            <span>
                              En venta (tuyo):{' '}
                              <strong className="text-cyan-300">
                                {Math.floor(m.userOfferedStock)}
                              </strong>
                            </span>
                            <span>
                              Vecinos: +{m.npcBoughtTotal} / -{m.npcSoldTotal}
                            </span>
                          </div>

                          {onListUserMarketOffer && (
                            <button
                              type="button"
                              disabled={resources[r.key] < 25}
                              onClick={() => onListUserMarketOffer(r.key, 25)}
                              className="mt-0.5 w-full rounded border border-cyan-500/60 bg-cyan-950/70 px-2 py-1 font-bold text-cyan-100 hover:bg-cyan-900 disabled:border-slate-800 disabled:bg-slate-900 disabled:text-slate-500 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
                            >
                              +25 {r.shortLabel} a Venta Vecinos
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Escaparate de Gustos, Preferencias y Artículos Propios de los NPCs */}
              <div className="rounded-lg border border-violet-500/40 bg-[#080d1d] p-3.5 lg:col-span-7">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
                  <div>
                    <div className="text-xs font-bold text-violet-200">
                      Artículos Propios, Preferencias y Gustos de NPCs
                    </div>
                    <div className="text-[10px] text-slate-400">
                      Cada nodo comercia artículos según su oficio, recurso preferido y gustos personales.
                    </div>
                  </div>
                  <input
                    type="text"
                    value={tasteSearch}
                    onChange={(e) => setTasteSearch(e.target.value)}
                    placeholder="Filtrar gusto, artículo o reino..."
                    className="w-48 rounded border border-slate-700 bg-[#040812] px-2 py-1 text-[10px] text-slate-100"
                  />
                </div>

                {npcArtisanListings.length === 0 ? (
                  <p className="mt-3 text-[11px] text-slate-400">
                    Aún no hay NPCs activos en el mapa. Pulsa &quot;Iniciar · Nodos y Reinos&quot; o crea nodos para ver sus artículos y gustos comerciales.
                  </p>
                ) : (
                  <div className="sci-scroll mt-2.5 grid max-h-[290px] grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2 text-[10px]">
                    {npcArtisanListings
                      .filter((listing) => {
                        const q = tasteSearch.trim().toLowerCase();
                        if (!q) return true;
                        return (
                          listing.nodeName.toLowerCase().includes(q) ||
                          listing.kingdomName.toLowerCase().includes(q) ||
                          listing.item.name.toLowerCase().includes(q) ||
                          listing.tastes.some((t) => t.toLowerCase().includes(q))
                        );
                      })
                      .slice(0, 18)
                      .map((listing) => (
                        <div
                          key={`${listing.nodeId}-${listing.item.id}`}
                          className="flex flex-col justify-between gap-1.5 rounded-lg border border-slate-800 bg-[#050914] p-2.5"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-1">
                              <span
                                className="font-bold truncate"
                                style={{ color: listing.item.accentCss }}
                              >
                                {listing.item.name} (×{listing.qty})
                              </span>
                              <span className="shrink-0 font-bold text-amber-300 tabular-nums">
                                {listing.dynamicPriceAuQ} Au-Q
                              </span>
                            </div>
                            <div className="mt-0.5 flex items-center justify-between gap-1 text-slate-300">
                              <span className="truncate font-semibold">
                                {listing.nodeName} ·{' '}
                                <span style={{ color: listing.accentCss }}>
                                  {listing.kingdomName}
                                </span>
                              </span>
                              <span className="shrink-0 text-cyan-300 uppercase">
                                Pref: {listing.preferredResource}
                              </span>
                            </div>
                            <div className="mt-1 flex flex-wrap gap-1">
                              {listing.tastes.map((taste) => (
                                <span
                                  key={taste}
                                  className="rounded border border-violet-500/35 bg-violet-950/45 px-1.5 py-0.5 text-[9px] text-violet-200"
                                >
                                  {taste}
                                </span>
                              ))}
                            </div>
                          </div>

                          {onTradeNpcArtisanItem && (
                            <div className="mt-1 flex gap-1.5">
                              <button
                                type="button"
                                disabled={resources.auQ < listing.dynamicPriceAuQ}
                                onClick={() =>
                                  onTradeNpcArtisanItem(
                                    listing.nodeId,
                                    listing.item.id,
                                    'comprar'
                                  )
                                }
                                className="flex-1 rounded border border-emerald-500/65 bg-emerald-950/70 px-2 py-1 font-bold text-emerald-100 hover:bg-emerald-900 disabled:opacity-45 cursor-pointer whitespace-nowrap"
                              >
                                Comprar ({listing.dynamicPriceAuQ} Au-Q)
                              </button>
                              <button
                                type="button"
                                disabled={resources[listing.preferredResource] < 15}
                                onClick={() =>
                                  onTradeNpcArtisanItem(
                                    listing.nodeId,
                                    listing.item.id,
                                    'vender'
                                  )
                                }
                                className="flex-1 rounded border border-amber-500/65 bg-amber-950/70 px-2 py-1 font-bold text-amber-100 hover:bg-amber-900 disabled:opacity-45 cursor-pointer whitespace-nowrap"
                              >
                                Vender 15 {listing.preferredResource.toUpperCase()}
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                  </div>
                )}
              </div>

              {/* Libro de Transacciones Automáticas en Vivo */}
              <div className="rounded-lg border border-slate-800 bg-[#070f21] p-3.5 lg:col-span-5">
                <div className="mb-2 flex items-center justify-between text-xs font-bold text-emerald-300">
                  <span>Flujo en Vivo del Mercado Dinámico</span>
                  <span className="text-[10px] text-slate-400 tabular-nums">
                    {marketTransactions.length} mov. recientes
                  </span>
                </div>
                {marketTransactions.length === 0 ? (
                  <p className="text-[11px] text-slate-400">
                    Las compras y ventas automáticas de reinos vecinos y trueques entre NPCs aparecerán aquí en tiempo real.
                  </p>
                ) : (
                  <div className="sci-scroll flex max-h-[290px] flex-col gap-1.5 overflow-y-auto text-[10px]">
                    {marketTransactions.slice(0, 25).map((tx) => {
                      const isBuy = tx.kind === 'compra-reino' || tx.kind === 'contrato-usuario';
                      const isBarter = tx.kind === 'trueque-npc';
                      return (
                        <div
                          key={tx.id}
                          className="rounded border border-slate-800 bg-[#040812] p-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`font-bold ${
                                isBuy
                                  ? 'text-emerald-300'
                                  : isBarter
                                    ? 'text-violet-300'
                                    : 'text-amber-300'
                              }`}
                            >
                              {tx.actorName} ({tx.kingdomName})
                            </span>
                            <span className="text-slate-500 tabular-nums">
                              {tx.ts}
                            </span>
                          </div>
                          <div className="mt-0.5 flex items-center justify-between gap-2 text-slate-200 tabular-nums">
                            <span>
                              {tx.qty}× {tx.itemOrResourceLabel}
                            </span>
                            <span className="font-bold text-amber-300">
                              {tx.totalAuQ > 0 ? `+${tx.totalAuQ} Au-Q` : 'Trueque'}
                            </span>
                          </div>
                          <div className="mt-0.5 flex items-center justify-between text-[9px] text-slate-400">
                            <span>
                              {tx.buyerTaste ? `Gusto: ${tx.buyerTaste}` : 'Red Económica'}
                            </span>
                            <span className="text-cyan-300">{tx.impactLabel}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
            );
          })()}

          {tab === 'armeria' && (
            <div className="flex flex-col gap-4">
              {/* Active Combat/Armor Status & Active Skills */}
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <div className="rounded-lg border border-emerald-500/40 bg-[#07111e] p-3">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                      <Shield className="h-4 w-4" />
                      <span>Evolución de Blindaje 3D (Línea 5)</span>
                    </span>
                    <span className="text-xs font-bold text-white tabular-nums">
                      Nv. {bonuses.armorTier}/10
                    </span>
                  </div>
                  <div
                    className="mt-1.5 text-sm font-bold"
                    style={{ color: armorSpec.accentCss }}
                  >
                    {armorSpec.name}
                  </div>
                  <p className="mt-1 text-[11px] text-slate-300">
                    Multiplicador HP actual: ×{bonuses.hpMul.toFixed(2)}. Las placas y malla fractal Planck se reflejan en tiempo real sobre las unidades 3D del mapa.
                  </p>
                </div>

                <div className="rounded-lg border border-rose-500/40 bg-[#150814] p-3">
                  <div className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-rose-300">
                    <Zap className="h-4 w-4" />
                    <span>Habilidades Activas Desbloqueadas</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 text-[10px]">
                    <button
                      type="button"
                      disabled={!bonuses.cargaSubitaUnlocked}
                      onClick={() => onTriggerActiveSkill('carga-subita')}
                      className="rounded border border-cyan-400/70 bg-cyan-950/60 px-2.5 py-1 font-bold text-cyan-100 disabled:border-slate-700 disabled:bg-slate-900 disabled:text-slate-500 cursor-pointer disabled:cursor-not-allowed"
                    >
                      Carga Súbita (L2·VII)
                    </button>
                    <button
                      type="button"
                      disabled={!bonuses.colisionadorUnlocked}
                      onClick={() => onTriggerActiveSkill('colisionador')}
                      className="rounded border border-rose-400/70 bg-rose-950/60 px-2.5 py-1 font-bold text-rose-100 disabled:border-slate-700 disabled:bg-slate-900 disabled:text-slate-500 cursor-pointer disabled:cursor-not-allowed"
                    >
                      Colisionador Hadrones (L3·IX)
                    </button>
                    <button
                      type="button"
                      disabled={!bonuses.forjaInstantaneaUnlocked}
                      onClick={() => onTriggerActiveSkill('forja-instantanea')}
                      className="rounded border border-amber-400/70 bg-amber-950/60 px-2.5 py-1 font-bold text-amber-100 disabled:border-slate-700 disabled:bg-slate-900 disabled:text-slate-500 cursor-pointer disabled:cursor-not-allowed"
                    >
                      Forja Instantánea (L8·VII)
                    </button>
                    <button
                      type="button"
                      disabled={techLevels['linea-8-produccion'] < 5 || resources.ng < 15}
                      onClick={() => onTriggerActiveSkill('reparar-ng')}
                      className="rounded border border-pink-400/70 bg-pink-950/60 px-2.5 py-1 font-bold text-pink-100 disabled:border-slate-700 disabled:bg-slate-900 disabled:text-slate-500 cursor-pointer disabled:cursor-not-allowed"
                    >
                      Reparar HP con Ng (L8·V)
                    </button>
                  </div>
                </div>
              </div>

              {/* 10 Scientific Weapons from Linea 4 */}
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
                {SCIENTIFIC_WEAPONS.map((wp) => {
                  const unlocked = bonuses.weaponTier >= wp.tier;
                  const equipped = craftedWeaponTier >= wp.tier;
                  const canCraft =
                    unlocked &&
                    resources.ori >= wp.craftCostOri &&
                    resources.eo >= wp.craftCostEo;
                  return (
                    <div
                      key={wp.tier}
                      className={`flex flex-col justify-between gap-2 rounded-lg border p-2.5 text-[11px] ${
                        equipped
                          ? 'border-amber-400 bg-amber-950/25'
                          : unlocked
                            ? 'border-slate-700 bg-[#081022]'
                            : 'border-slate-800 bg-[#050a15] opacity-65'
                      }`}
                    >
                      <div>
                        <div className="text-[10px] text-slate-400">
                          Nivel {wp.tier} · Línea 4
                        </div>
                        <div
                          className="font-bold leading-tight"
                          style={{ color: wp.accentCss }}
                        >
                          {wp.name}
                        </div>
                        <div className="mt-1 text-rose-300 font-bold tabular-nums">
                          +{wp.bonusDamage} Daño
                        </div>
                      </div>

                      <div>
                        <div className="mb-1 text-[10px] text-slate-400 tabular-nums">
                          {wp.craftCostOri} Ori · {wp.craftCostEo} Eo
                        </div>
                        <button
                          type="button"
                          disabled={!canCraft || equipped}
                          onClick={() => onCraftWeapon(wp.tier)}
                          className="w-full rounded border border-orange-400/70 bg-orange-950/60 px-2 py-1 text-[10px] font-bold text-orange-100 hover:bg-orange-900 disabled:border-slate-700 disabled:bg-slate-900 disabled:text-slate-500 cursor-pointer disabled:cursor-not-allowed"
                        >
                          {equipped
                            ? 'Equipado en Guerreros'
                            : unlocked
                              ? 'Forjar y Equipar'
                              : `Requiere L4 Nv.${wp.tier}`}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'recoleccion' && (
            <div className="flex flex-col gap-4">
              <div className="rounded-lg border border-lime-500/40 bg-[#071316] p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold text-lime-300">
                      Enfoque de Recolección Cuántica
                    </div>
                    <p className="text-[11px] text-slate-300">
                      Orienta el acopio de tus nodos y estaciones de Recolección Pura. Línea 6 Nv. VII desbloquea un Enfoque secundario simultáneo.
                    </p>
                  </div>
                  {bonuses.tacticalVisionUnlocked && (
                    <button
                      type="button"
                      onClick={() => onTriggerActiveSkill('vision-tactica')}
                      className="rounded border border-cyan-400 bg-cyan-950/70 px-2.5 py-1 text-[11px] font-bold text-cyan-200 cursor-pointer"
                    >
                      Modo Visión Táctica Activo
                    </button>
                  )}
                </div>

                <div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                  {GATHER_FOCUS_OPTIONS.map((opt) => {
                    const isPrim = primaryFocus === opt.key;
                    const isSec = secondaryFocus === opt.key;
                    return (
                      <div
                        key={opt.key}
                        className={`flex flex-col gap-1 rounded border p-2 text-[11px] ${
                          isPrim || isSec
                            ? 'border-lime-400 bg-lime-950/30'
                            : 'border-slate-800 bg-[#050b14]'
                        }`}
                      >
                        <span className="font-bold" style={{ color: opt.accentCss }}>
                          {opt.label}
                        </span>
                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() => onSetPrimaryFocus(opt.key)}
                            className={`flex-1 rounded border px-1.5 py-0.5 text-[10px] cursor-pointer ${
                              isPrim
                                ? 'border-lime-300 bg-lime-700 text-white font-bold'
                                : 'border-slate-700 bg-slate-900 text-slate-300'
                            }`}
                          >
                            {isPrim ? '1° Activo' : 'Fijar 1°'}
                          </button>
                          {bonuses.dualFocusUnlocked && opt.key !== primaryFocus && (
                            <button
                              type="button"
                              onClick={() =>
                                onSetSecondaryFocus(isSec ? null : opt.key)
                              }
                              className={`rounded border px-1.5 py-0.5 text-[10px] cursor-pointer ${
                                isSec
                                  ? 'border-cyan-300 bg-cyan-700 text-white font-bold'
                                  : 'border-slate-700 bg-slate-900 text-slate-300'
                              }`}
                            >
                              {isSec ? '2°' : '+2°'}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {tab === 'dones' && (() => {
            const availableDones = Math.max(0, collectedDonIds.length - spentDonCount);
            return (
              <div className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/40 bg-[#0b1020] p-3 text-xs">
                  <div>
                    <span className="font-bold text-amber-300">
                      50 Dones del Vacío ({collectedDonIds.length}/50 recolectados · {availableDones} disponibles para canjear)
                    </span>
                    <p className="text-[11px] text-slate-400">
                      Los Dones están repartidos al azar por todo el mapa y también se ganan en los 5 Estadios. Úsalos para comprar Habilidades Especiales.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenStadiums();
                    }}
                    className="flex items-center gap-1.5 rounded border border-rose-400/75 bg-rose-950/70 px-3 py-1.5 text-[11px] font-bold text-rose-100 hover:bg-rose-900 cursor-pointer"
                  >
                    <Swords className="h-3.5 w-3.5" />
                    <span>Luchar en Estadios</span>
                  </button>
                </div>

                {/* Habilidades Especiales compradas con Dones recolectados */}
                <div className="rounded-lg border border-violet-500/45 bg-[#0c081c] p-3">
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-violet-300">
                      Habilidades Especiales (Compra exclusiva con Dones recolectados)
                    </span>
                    <span className="font-bold text-amber-300 tabular-nums">
                      Dones disponibles: {availableDones}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 text-[11px]">
                    {SPECIAL_DON_ABILITIES.map((sk) => {
                      const unlocked = unlockedSpecialSkillIds.includes(sk.id);
                      const canBuy = !unlocked && availableDones >= sk.donCost;
                      return (
                        <div
                          key={sk.id}
                          className={`flex flex-col justify-between gap-2 rounded-lg border p-2.5 ${
                            unlocked
                              ? 'border-emerald-400/70 bg-emerald-950/25'
                              : 'border-slate-800 bg-[#060916]'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-1">
                              <span className="font-bold" style={{ color: sk.accentCss }}>
                                {sk.name}
                              </span>
                              <span className="text-[10px] font-bold text-amber-300 tabular-nums">
                                {sk.donCost} Dones
                              </span>
                            </div>
                            <p className="mt-1 text-[10px] text-slate-300 leading-snug">
                              {sk.effectSummary}
                            </p>
                          </div>
                          <button
                            type="button"
                            disabled={unlocked || !canBuy}
                            onClick={() => onUnlockSpecialSkill(sk)}
                            className={`rounded border px-2 py-1 text-[10px] font-bold ${
                              unlocked
                                ? 'border-emerald-500/50 bg-emerald-900/40 text-emerald-200 cursor-default'
                                : canBuy
                                  ? 'border-violet-400 bg-violet-900/70 text-white hover:bg-violet-800 cursor-pointer'
                                  : 'border-slate-800 bg-slate-900 text-slate-500 cursor-not-allowed'
                            }`}
                          >
                            {unlocked
                              ? 'Habilidad Activa'
                              : canBuy
                                ? `Comprar (${sk.donCost} Dones)`
                                : `Requiere ${sk.donCost} Dones`}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-3 text-[11px]">
                  {DON_50_CATALOG.map((don) => {
                    const collected = collectedDonIds.includes(don.id);
                    const loc = donLocations.find((d) => d.id === don.id);
                    return (
                      <div
                        key={don.id}
                        className={`flex flex-col justify-between gap-1 rounded-lg border p-2 ${
                          collected
                            ? 'border-emerald-500/60 bg-emerald-950/20'
                            : 'border-slate-800 bg-[#060b18]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-1.5">
                          <span
                            className="font-bold leading-tight"
                            style={{ color: don.colorCss }}
                          >
                            {don.index}. {don.name}
                          </span>
                          <span
                            className={`shrink-0 text-[9px] font-bold ${
                              collected ? 'text-emerald-300' : 'text-slate-500'
                            }`}
                          >
                            {collected ? 'RECOLECTADO' : don.categoryLabel}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-300 leading-snug">
                          {don.effectSummary}
                        </p>
                        {!collected && bonuses.revealAllDonesUnlocked && loc && (
                          <button
                            type="button"
                            onClick={() => {
                              onTeleportTo(loc.x, loc.z);
                              onClose();
                            }}
                            className="mt-1 flex items-center justify-center gap-1 rounded border border-cyan-500/50 bg-cyan-950/60 px-2 py-0.5 text-[10px] font-bold text-cyan-200 hover:bg-cyan-900 cursor-pointer"
                          >
                            <Compass className="h-3 w-3" />
                            <span>Ir ({Math.round(loc.x)}, {Math.round(loc.z)})</span>
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}

          {tab === 'bancos' && (
            <div className="flex flex-col gap-3">
              <div className="rounded-lg border border-amber-500/45 bg-[#120d06] p-3 text-[11px]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-amber-300">
                    Bancos Munddi, Paz y Fe · Economía Triple (3×) · Pacto de No Agresión
                  </span>
                  <span className="font-bold text-emerald-300 tabular-nums">
                    Arcas Bancarias: 3× tu economía (3,000,000+ Au-Q)
                  </span>
                </div>
                <p className="mt-1 text-slate-300">
                  Los Bancos Centrales, Estructuras y Sucursales no pueden ser construidos. Los bancos solo combaten entre sí dentro de los Estadios y nunca atacan jugadores, salvo que atentes directamente contra su poder económico.
                </p>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded border border-rose-500/35 bg-[#19090d] px-2.5 py-2">
                  <span className="text-[10px] text-rose-200">
                    {bankHostileToPlayer
                      ? '⚠ Estado Hostil: Atentaste contra la banca. Escuadras Ejecutoras Nivel 10 en persecución.'
                      : 'Estado Diplomático: Paz Bancaria activa (no atacan jugadores).'}
                  </span>
                  <button
                    type="button"
                    disabled={bankHostileToPlayer}
                    onClick={onAttackBankEconomy}
                    className="rounded border border-rose-500/80 bg-rose-950 px-2.5 py-1 text-[10px] font-bold text-rose-100 hover:bg-rose-900 disabled:border-slate-700 disabled:bg-slate-900 disabled:text-slate-500 cursor-pointer disabled:cursor-not-allowed"
                  >
                    {bankHostileToPlayer
                      ? 'Represalia Bancaria Activa'
                      : 'Atentar contra Poder Económico del Banco'}
                  </button>
                </div>
              </div>

              {/* Concilio e Influencia de los Cinco Bancos del Aéter (Piara Eterno) */}
              {aeterInfluence && (() => {
                const aeterBonuses = computeAeterBankBonuses(aeterInfluence);
                const dominantSpec = AETER_BANKS.find(
                  (b) => b.key === aeterBonuses.dominantBank
                );
                return (
                  <div className="rounded-lg border border-cyan-500/45 bg-[#071124] p-3">
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div>
                        <span className="font-bold text-cyan-300">
                          Concilio de los Cinco Bancos del Aéter · Influencia y Bonos Activos
                        </span>
                        <div className="text-[10px] text-slate-400">
                          {dominantSpec
                            ? `Banco Dominante actual: ${dominantSpec.fullName} (${dominantSpec.poder})`
                            : 'Vota o ejecuta Rituales Sagrados para inclinar la balanza entre los Cinco Bancos.'}
                        </div>
                      </div>
                      {onSacredRitual && (
                        <button
                          type="button"
                          onClick={onSacredRitual}
                          className="flex items-center gap-1 rounded border border-violet-400/75 bg-violet-950/75 px-2.5 py-1 text-[10px] font-bold text-violet-100 hover:bg-violet-900 cursor-pointer"
                        >
                          <Sparkles className="h-3 w-3 text-amber-300" />
                          <span>Ritual Sagrado (+28 Influencia)</span>
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5 text-[10px]">
                      {AETER_BANKS.map((ab) => {
                        const stat = aeterInfluence[ab.key] ?? { value: 0, votes: 0 };
                        const pct = Math.min(100, Math.round((stat.value / 300) * 100));
                        const isDom = aeterBonuses.dominantBank === ab.key;
                        return (
                          <div
                            key={ab.key}
                            className={`flex flex-col justify-between gap-1.5 rounded-lg border p-2.5 ${
                              isDom
                                ? 'border-amber-400/80 bg-[#0d1629]'
                                : 'border-slate-800 bg-[#050a16]'
                            }`}
                            style={{ borderTopWidth: 2, borderTopColor: ab.colorCss }}
                          >
                            <div>
                              <div className="flex items-center justify-between gap-1">
                                <span className="font-bold" style={{ color: ab.colorCss }}>
                                  {ab.fullName}
                                </span>
                                {isDom && (
                                  <span className="text-[9px] font-bold text-amber-300">
                                    DOMINANTE
                                  </span>
                                )}
                              </div>
                              <div className="mt-0.5 text-[9px] text-slate-400">
                                {ab.poder} · {ab.lider}
                              </div>
                              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded bg-slate-900">
                                <div
                                  className="h-full transition-all"
                                  style={{
                                    width: `${pct}%`,
                                    backgroundColor: ab.colorCss,
                                  }}
                                />
                              </div>
                              <div className="mt-1 flex justify-between text-[9px] text-slate-300 tabular-nums">
                                <span>{stat.value} pts</span>
                                <span>{stat.votes} votos</span>
                              </div>
                              <div className="mt-1 text-[9px] font-semibold text-emerald-300">
                                {ab.bonusLabel}
                              </div>
                            </div>
                            {onVoteAeterBank && (
                              <button
                                type="button"
                                onClick={() => onVoteAeterBank(ab.key)}
                                className="w-full rounded border border-cyan-500/60 bg-cyan-950/60 px-2 py-1 text-[10px] font-bold text-cyan-100 hover:bg-cyan-900 cursor-pointer"
                              >
                                Votar (+20 pts)
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              {/* Diploma Oficial de Turismo Flotante · Banco Paz (100 Dones) */}
              {onBuyBancoPazDiploma && (
                <div className="rounded-lg border border-amber-400/60 bg-[#120e07] p-3 text-[11px]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="font-bold text-amber-300">
                        Banco Paz · Diploma Oficial de Turismo para Ciudades Flotantes
                      </div>
                      <p className="mt-0.5 text-[10px] text-slate-300">
                        Certifica tu Ciudad Flotante para cobrar entrada turística con boletos a visitantes que quieran admirar su Dimensión Miniatura.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] font-bold text-violet-300 tabular-nums">
                        Tus Dones: {donesBalance.toLocaleString('es-ES')}
                      </span>
                      {hasTourismDiploma ? (
                        <span className="rounded-md border border-emerald-400/70 bg-emerald-950/85 px-2.5 py-1 text-[10px] font-bold text-emerald-200">
                          ✓ Diploma Adquirido
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={donesBalance < 100 || bankHostileToPlayer}
                          onClick={onBuyBancoPazDiploma}
                          className="rounded-lg border border-amber-400/85 bg-amber-500 px-3 py-1.5 text-[10px] font-bold text-slate-950 hover:bg-amber-400 disabled:border-slate-700 disabled:bg-slate-900 disabled:text-slate-500 cursor-pointer disabled:cursor-not-allowed"
                        >
                          {bankHostileToPlayer
                            ? 'Bloqueado por Represalia'
                            : 'Comprar Diploma (100 Dones)'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Comprar Nodos de Élite a los Bancos */}
              <div className="rounded-lg border border-cyan-500/45 bg-[#061124] p-3">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-cyan-300">
                    Comprar Nodos Especiales al Banco (Costo Elevado · Se unen a tu Reino)
                  </span>
                  <span className="font-bold text-amber-300 tabular-nums">
                    Tu saldo: {unlimitedEconomy ? '∞' : pazCoins} Monedas Banco Paz
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 text-[11px]">
                  {BANK_PURCHASABLE_NODES.map((bn) => {
                    const canAfford = unlimitedEconomy || pazCoins >= bn.coinCost;
                    return (
                      <div
                        key={bn.id}
                        className="flex flex-col justify-between gap-2 rounded-lg border border-slate-800 bg-[#050a16] p-2.5"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-bold" style={{ color: bn.accentCss }}>
                              {bn.name} (#{bn.cardNumber})
                            </span>
                            <span className="text-[10px] font-bold text-amber-300 tabular-nums">
                              {bn.coinCost} Mon. Paz
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-400">
                            {bn.bankLabel} · {bn.title} · HP {bn.maxHp} · ATQ {bn.attackPower} · Arma T{bn.weaponLevel}
                          </div>
                          <div className="mt-1 text-[10px] font-semibold text-emerald-300">
                            Habilidad: {bn.predeterminedSkill}
                          </div>
                          <p className="mt-0.5 text-[10px] text-slate-300">
                            {bn.description}
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={!canAfford || bankHostileToPlayer}
                          onClick={() => onBuyBankNode(bn)}
                          className="rounded border border-amber-400/75 bg-amber-950/75 px-2.5 py-1.5 text-[10px] font-bold text-amber-100 hover:bg-amber-900 disabled:border-slate-700 disabled:bg-slate-900 disabled:text-slate-500 cursor-pointer disabled:cursor-not-allowed"
                        >
                          {bankHostileToPlayer
                            ? 'Bloqueado por Represalia'
                            : `Contratar Nodo (${bn.coinCost} Mon. Paz)`}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {INSTITUTIONAL_BANK_SPECS.map((spec) => {
                  const bank = getBankSpec(spec.bankId);
                  const matchingLandmarks = bankLandmarks.filter(
                    (b) => b.kind === spec.kind
                  );
                  const lm = matchingLandmarks[0];
                  const isFocused = focusedBankKind === spec.kind;
                  const isEmbassy = spec.tier === 'embajada-banco';
                  return (
                    <div
                      key={spec.kind}
                      className={`flex flex-col justify-between gap-2 rounded-lg border p-3 text-[11px] ${
                        isFocused
                          ? 'border-amber-400 bg-amber-950/20'
                          : isEmbassy
                            ? 'border-cyan-500/45 bg-[#081226]'
                            : 'border-slate-800 bg-[#070d1c]'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-1">
                          <span
                            className="font-bold"
                            style={{ color: spec.accentCss }}
                          >
                            {spec.label}
                          </span>
                          <span className="text-[9px] font-bold text-amber-300 tabular-nums">
                            {matchingLandmarks.length > 0
                              ? `${matchingLandmarks.length} EN MAPA · 3×`
                              : 'ARCAS 3×'}
                          </span>
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {spec.tierLabel} · {bank.name} · No construible
                        </div>
                        <p className="mt-1 text-[10px] text-slate-300 leading-snug">
                          {spec.effectSummary}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveEmbassyQuery(spec.kind);
                            onConsultBank(spec.kind);
                            if (isEmbassy) setTab('mercado');
                          }}
                          className={`flex-1 rounded border px-2 py-1 text-[10px] font-bold cursor-pointer ${
                            isEmbassy
                              ? 'border-amber-400/75 bg-amber-950/70 text-amber-100 hover:bg-amber-900'
                              : 'border-violet-500/60 bg-violet-950/60 text-violet-200 hover:bg-violet-900'
                          }`}
                        >
                          {isEmbassy
                            ? 'Consultar Mercado Global'
                            : 'Consultar Estrategia'}
                        </button>
                        {lm && (
                          <button
                            type="button"
                            onClick={() => {
                              onTeleportTo(lm.x, lm.z);
                              onClose();
                            }}
                            className="rounded border border-cyan-500/60 bg-cyan-950/60 px-2 py-1 text-[10px] font-bold text-cyan-200 hover:bg-cyan-900 cursor-pointer"
                          >
                            Ir ({lm.x}, {lm.z})
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ROMAN_PREV(level: number): string {
  const map = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
  return map[Math.max(1, level - 1)] ?? 'I';
}

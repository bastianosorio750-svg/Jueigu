import { useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Coins,
  Globe,
  Hammer,
  Landmark,
  Link2,
  Lock,
  PackagePlus,
  ShieldAlert,
  ShoppingBag,
  Sparkles,
  Store,
  Truck,
  X,
} from 'lucide-react';
import {
  RESOURCE_SPECS,
  ScientificResourceKey,
  ScientificResources,
} from '../utils/quantumTech100';
import { formatResourceCostText } from '../utils/roadsAndVehicles';

export type ConstructionMarketCategory =
  | 'basicos'
  | 'avanzados'
  | 'kits';

export interface ConstructionMarketItemSpec {
  id: string;
  name: string;
  category: ConstructionMarketCategory;
  description: string;
  usageTag: string;
  accentCss: string;
  costTrafficAuQ: number;
  yields: Partial<ScientificResources>;
}

export const CONSTRUCTION_MARKET_CATALOG: ConstructionMarketItemSpec[] = [
  {
    id: 'mat-madera',
    name: 'Madera Estructural',
    category: 'basicos',
    description:
      'Tablones y vigas tratadas para trazar carreteras, empalizadas Nv.1 y reparaciones de obra.',
    usageTag: 'Carreteras · Murallas Nv.1 · Reparación',
    accentCss: '#a3e635',
    costTrafficAuQ: 14,
    yields: { madera: 25 },
  },
  {
    id: 'mat-minerales',
    name: 'Minerales de Cantera',
    category: 'basicos',
    description:
      'Bloques de piedra y acero laminado para fortificar murallas Nv.2 y calzadas imperiales.',
    usageTag: 'Murallas Nv.2 · Vías · Reparación',
    accentCss: '#cbd5e1',
    costTrafficAuQ: 18,
    yields: { minerales: 25 },
  },
  {
    id: 'mat-cry',
    name: 'Cristal Crystalline (Cry)',
    category: 'avanzados',
    description:
      'Cristales conductores para bastiones Nv.3, autopistas de alta velocidad y deslizadores.',
    usageTag: 'Bastiones Nv.3 · Autopistas Cry',
    accentCss: '#22d3ee',
    costTrafficAuQ: 26,
    yields: { cry: 12 },
  },
  {
    id: 'mat-ori',
    name: 'Oricalco Programable (Ori)',
    category: 'avanzados',
    description:
      'Aleación áurea de alta resistencia para ciudadelas Nv.4 y corredores blindados.',
    usageTag: 'Ciudadelas Nv.4 · Corredores Ori',
    accentCss: '#facc15',
    costTrafficAuQ: 34,
    yields: { ori: 8 },
  },
  {
    id: 'mat-dia',
    name: 'Diamante de Datos (Dia)',
    category: 'avanzados',
    description:
      'Núcleos diamantinos de máxima dureza para murallas y autopistas cuánticas Nv.5.',
    usageTag: 'Fortificación Máxima Nv.5',
    accentCss: '#60a5fa',
    costTrafficAuQ: 42,
    yields: { dia: 5 },
  },
  {
    id: 'mat-eo',
    name: 'Energía Oscura (Eo)',
    category: 'avanzados',
    description:
      'Catalizador energético para flotas mercantiles Nómadas y estructuras avanzadas.',
    usageTag: 'Flotas Nómadas · Tecnología Vial',
    accentCss: '#c084fc',
    costTrafficAuQ: 22,
    yields: { eo: 10 },
  },
  {
    id: 'kit-reparacion',
    name: 'Kit Reparación de Muralla y Bordes',
    category: 'kits',
    description:
      'Lote exacto de madera y mineral listo para sellar murallas o reparar bordes de carreteras.',
    usageTag: '1× Reparación Completa',
    accentCss: '#38bdf8',
    costTrafficAuQ: 18,
    yields: { madera: 15, minerales: 15 },
  },
  {
    id: 'kit-carretera',
    name: 'Kit Trazado Vial (100 m)',
    category: 'kits',
    description:
      'Suministro combinado para pavimentar tramos curvos o rectos trazados con el dedo.',
    usageTag: 'Construcción de Carreteras',
    accentCss: '#fbbf24',
    costTrafficAuQ: 30,
    yields: { madera: 30, minerales: 25 },
  },
  {
    id: 'kit-bastion',
    name: 'Kit Fortificación de Bastión',
    category: 'kits',
    description:
      'Paquete pesado de minerales, Cry y Oricalco para elevar murallas y vías de nivel superior.',
    usageTag: 'Fortificación Acelerada',
    accentCss: '#34d399',
    costTrafficAuQ: 68,
    yields: { minerales: 60, cry: 20, ori: 10 },
  },
];

export interface RoadMarketPurchaseEntry {
  id: string;
  ts: string;
  itemName: string;
  gainText: string;
  costAuQ: number;
}

interface RoadConstructionMarketModalProps {
  isOpen: boolean;
  isNetworkActive: boolean;
  roadStats: {
    roadsCount: number;
    functionalRoadsCount: number;
    inactiveRoadsCount: number;
    linksCount: number;
    connectedKingdoms: number;
    connectedNodes: number;
    totalPasses: number;
    roadLengthMeters: number;
    lastTollEvent: string | null;
  };
  trafficCurrencyBalance: number;
  trafficCurrencyTotal: number;
  trafficCurrencySpent: number;
  resources: ScientificResources;
  purchaseHistory: RoadMarketPurchaseEntry[];
  onPurchase: (item: ConstructionMarketItemSpec, multiplier: number) => void;
  onBuildMarketHere: () => void;
  onBuildRoadHere: () => void;
  onConnectRoadToNearest: () => void;
  onClose: () => void;
}

export function computeRoadLogisticsDiscountPct(
  functionalRoadsCount: number,
  connectedKingdoms: number
): number {
  return Math.min(25, functionalRoadsCount * 2 + connectedKingdoms * 3);
}

export function computeRoadMaterialCost(
  item: ConstructionMarketItemSpec,
  multiplier: number,
  discountPct: number
): number {
  return Math.max(
    1,
    Math.round(item.costTrafficAuQ * multiplier * (1 - discountPct / 100))
  );
}

export function RoadConstructionMarketModal({
  isOpen,
  isNetworkActive,
  roadStats,
  trafficCurrencyBalance,
  trafficCurrencyTotal,
  trafficCurrencySpent,
  resources,
  purchaseHistory,
  onPurchase,
  onBuildMarketHere,
  onBuildRoadHere,
  onConnectRoadToNearest,
  onClose,
}: RoadConstructionMarketModalProps) {
  const [activeTab, setActiveTab] = useState<'materiales' | 'comercio' | 'bancos' | 'historial'>('materiales');
  const [multiplier, setMultiplier] = useState<1 | 3 | 5 | 10 | 25>(1);
  const [category, setCategory] = useState<'all' | ConstructionMarketCategory>(
    'all'
  );

  if (!isOpen) return null;

  const discountPct = isNetworkActive
    ? computeRoadLogisticsDiscountPct(
        roadStats.functionalRoadsCount,
        roadStats.connectedKingdoms
      )
    : 0;

  const filteredItems = CONSTRUCTION_MARKET_CATALOG.filter((item) =>
    category === 'all' ? true : item.category === category
  );

  const multiplyYields = (
    yields: Partial<ScientificResources>,
    mult: number
  ): Partial<ScientificResources> => {
    const out: Partial<ScientificResources> = {};
    (Object.keys(yields) as (keyof ScientificResources)[]).forEach((k) => {
      const v = yields[k];
      if (typeof v === 'number' && v > 0) out[k] = v * mult;
    });
    return out;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#020611]/90 p-0 sm:p-4 font-sans">
      <div className="mobile-sheet-surface animate-mobile-sheet flex max-h-[92dvh] sm:max-h-[94dvh] w-full max-w-full sm:max-w-[min(64rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-t-3xl sm:rounded-2xl border-t sm:border border-emerald-400/60 bg-[#050b16] pb-[max(0.5rem,env(safe-area-inset-bottom))] text-slate-100 shadow-2xl">
        <div className="flex sm:hidden justify-center bg-[#071224] pt-2 pb-1">
          <span className="h-1 w-11 rounded-full bg-slate-600/85" aria-hidden="true" />
        </div>
        {/* Header Ultrafluido */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-[#071224] px-4 py-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-400/65 bg-emerald-950/90 text-emerald-300 shadow-lg shadow-emerald-950/50">
              <Store className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-base font-bold text-white tracking-wide">
                  Centro de Mercado y Comercio Global
                </h2>
                {isNetworkActive ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/70 bg-emerald-950/90 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300 shadow-sm">
                    <CheckCircle2 className="h-3 w-3" />
                    RED VIAL ACTIVA
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/70 bg-amber-950/90 px-2.5 py-0.5 text-[10px] font-bold text-amber-300 shadow-sm">
                    <Lock className="h-3 w-3" />
                    SIN CONEXIÓN A MERCADO
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-400">
                Gestión avanzada de la economía del reino, tráfico de peajes, suministros viales y embajadas globales.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar Mercado"
            className="flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-emerald-400 hover:text-white cursor-pointer transition-colors shadow-sm"
          >
            <X className="h-4 w-4" />
            <span>Cerrar</span>
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-1 border-b border-slate-800 bg-[#040914] px-4 py-2">
          {(
            [
              ['materiales', '🧱 Materiales de Construcción & Kits', PackagePlus],
              ['comercio', '🌐 Rutas, Peajes & Caravanas', Truck],
              ['bancos', '🏛 Bancos y Embajadas', Landmark],
              ['historial', '📜 Historial y Auditoría', ShoppingBag],
            ] as const
          ).map(([tabId, label, Icon]) => (
            <button
              key={tabId}
              type="button"
              onClick={() => setActiveTab(tabId)}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                activeTab === tabId
                  ? 'border border-emerald-400/60 bg-emerald-950/90 text-emerald-200 shadow-md'
                  : 'border border-transparent bg-slate-900/80 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="sci-scroll flex-1 overflow-y-auto p-4 space-y-4 bg-[#050b16]">
          {/* Activation Banner when disconnected */}
          {!isNetworkActive && (
            <div className="rounded-xl border border-amber-400/65 bg-[#191206] p-3.5 text-xs shadow-lg">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <ShieldAlert className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-amber-200 text-sm">
                      ⚠ Red Vial sin Conexión Funcional al Mercado
                    </div>
                    <p className="mt-0.5 text-xs text-slate-300">
                      Para comprar materiales con tu moneda de tráfico, las carreteras de tu reino deben conectar con un <strong className="text-emerald-300">+ Mercado</strong> en el mapa o enlazarse a la red global.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 text-xs">
                  <button
                    type="button"
                    onClick={onBuildMarketHere}
                    className="flex items-center gap-1.5 rounded-lg border border-emerald-400/80 bg-emerald-900/90 px-3 py-2 font-bold text-white hover:bg-emerald-800 cursor-pointer shadow"
                  >
                    <Store className="h-4 w-4" />
                    <span>+ Construir Mercado Aquí</span>
                  </button>
                  <button
                    type="button"
                    onClick={onBuildRoadHere}
                    className="flex items-center gap-1.5 rounded-lg border border-amber-400/80 bg-amber-900/90 px-3 py-2 font-bold text-amber-100 hover:bg-amber-800 cursor-pointer shadow"
                  >
                    <Hammer className="h-4 w-4" />
                    <span>+ Trazar Carretera</span>
                  </button>
                  <button
                    type="button"
                    onClick={onConnectRoadToNearest}
                    className="flex items-center gap-1.5 rounded-lg border border-cyan-400/80 bg-cyan-950/90 px-3 py-2 font-bold text-cyan-100 hover:bg-cyan-900 cursor-pointer shadow"
                  >
                    <Link2 className="h-4 w-4" />
                    <span>Enlazar Red Vial</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Traffic Currency Hero Strip (Always visible across tabs for economic control) */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs">
            <div className="rounded-xl border border-emerald-500/45 bg-[#061816] p-3 shadow-inner">
              <div className="flex items-center gap-1.5 text-[11px] text-emerald-300 font-semibold">
                <Coins className="h-4 w-4" />
                <span>Saldo de Tráfico (Au-Q)</span>
              </div>
              <div className="mt-1.5 text-lg font-extrabold text-white tabular-nums">
                {trafficCurrencyBalance.toLocaleString('es-ES')} Au-Q
              </div>
              <div className="text-[10px] text-emerald-200/80">
                Generado por peajes viales
              </div>
            </div>

            <div className="rounded-xl border border-amber-500/40 bg-[#141006] p-3 shadow-inner">
              <div className="flex items-center gap-1.5 text-[11px] text-amber-300 font-semibold">
                <Truck className="h-4 w-4" />
                <span>Recaudación Histórica</span>
              </div>
              <div className="mt-1.5 text-lg font-extrabold text-amber-200 tabular-nums">
                +{trafficCurrencyTotal.toLocaleString('es-ES')} Au-Q
              </div>
              <div className="text-[10px] text-slate-400 tabular-nums">
                {roadStats.totalPasses} pasos · Gastado: {trafficCurrencySpent} Au-Q
              </div>
            </div>

            <div className="rounded-xl border border-cyan-500/40 bg-[#061224] p-3 shadow-inner">
              <div className="flex items-center gap-1.5 text-[11px] text-cyan-300 font-semibold">
                <Globe className="h-4 w-4" />
                <span>Red Vial Conectada</span>
              </div>
              <div className="mt-1.5 text-lg font-extrabold text-white tabular-nums">
                {roadStats.functionalRoadsCount} vías activas
              </div>
              <div className="text-[10px] text-slate-400 tabular-nums">
                {roadStats.linksCount} enlaces · {roadStats.roadLengthMeters} m total
              </div>
            </div>

            <div className="rounded-xl border border-violet-500/40 bg-[#10091e] p-3 shadow-inner">
              <div className="flex items-center gap-1.5 text-[11px] text-violet-300 font-semibold">
                <Sparkles className="h-4 w-4" />
                <span>Descuento Logístico</span>
              </div>
              <div className="mt-1.5 text-lg font-extrabold text-violet-200 tabular-nums">
                -{discountPct}% coste
              </div>
              <div className="text-[10px] text-slate-400 tabular-nums">
                {roadStats.connectedKingdoms} reinos · {roadStats.connectedNodes} nodos
              </div>
            </div>
          </div>

          {roadStats.lastTollEvent && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/35 bg-[#0e0c05] px-3.5 py-2 text-xs text-amber-200 shadow">
              <span className="flex items-center gap-1.5">
                <Coins className="h-4 w-4 text-amber-300 shrink-0" />
                <span><strong>Último cobro de peaje:</strong> {roadStats.lastTollEvent}</span>
              </span>
              <span className="text-slate-400 text-[11px]">
                Las carreteras fortificadas generan mayores peajes automáticos.
              </span>
            </div>
          )}

          {/* TAB 1: Materiales de Construcción */}
          {activeTab === 'materiales' && (
            <div className="space-y-4">
              {/* Controls: Category Filter + Quantity Multiplier */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#070f20] p-3 shadow">
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      ['all', 'Todos los Materiales'],
                      ['basicos', 'Básicos (Mad/Min)'],
                      ['avanzados', 'Avanzados (Cry/Ori/Dia/Eo)'],
                      ['kits', 'Kits de Obra'],
                    ] as const
                  ).map(([catId, label]) => (
                    <button
                      key={catId}
                      type="button"
                      onClick={() => setCategory(catId)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer transition-colors ${
                        category === catId
                          ? 'bg-emerald-600 text-white shadow'
                          : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1.5 text-xs">
                  <span className="text-slate-400 font-semibold mr-1">Lote:</span>
                  {([1, 3, 5, 10, 25] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMultiplier(m)}
                      className={`rounded-lg border px-2.5 py-1 font-bold cursor-pointer tabular-nums transition-all ${
                        multiplier === m
                          ? 'border-cyan-400 bg-cyan-800 text-white shadow'
                          : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-cyan-500'
                      }`}
                    >
                      ×{m}
                    </button>
                  ))}
                </div>
              </div>

              {/* Material Cards Grid */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {filteredItems.map((item) => {
                  const totalCost = computeRoadMaterialCost(
                    item,
                    multiplier,
                    discountPct
                  );
                  const totalYields = multiplyYields(item.yields, multiplier);
                  const yieldText = formatResourceCostText(totalYields);
                  const canAfford =
                    isNetworkActive && trafficCurrencyBalance >= totalCost;

                  const stockSummary = (
                    Object.keys(item.yields) as ScientificResourceKey[]
                  )
                    .map((k) => {
                      const spec = RESOURCE_SPECS.find((r) => r.key === k);
                      return `${spec?.shortLabel ?? k}: ${Math.floor(resources[k] ?? 0)}`;
                    })
                    .join(' · ');

                  return (
                    <div
                      key={item.id}
                      className="flex flex-col justify-between gap-3 rounded-xl border border-slate-800 bg-[#081122] p-4 shadow-lg hover:border-slate-700 transition-all"
                      style={{
                        borderTopWidth: 4,
                        borderTopColor: item.accentCss,
                      }}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div
                            className="text-sm font-bold tracking-wide"
                            style={{ color: item.accentCss }}
                          >
                            {item.name}
                          </div>
                          <span className="shrink-0 rounded-lg border border-slate-700 bg-[#040914] px-2 py-1 text-xs font-bold text-amber-300 tabular-nums shadow-sm">
                            {totalCost} Au-Q
                          </span>
                        </div>
                        <div className="mt-1 text-xs font-semibold text-cyan-300">
                          {item.usageTag}
                        </div>
                        <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">
                          {item.description}
                        </p>
                      </div>

                      <div className="space-y-2 border-t border-slate-800 pt-3">
                        <div className="flex items-center justify-between text-[11px] text-slate-400 tabular-nums">
                          <span>Reserva en Reino:</span>
                          <span className="font-semibold text-slate-200">
                            {stockSummary}
                          </span>
                        </div>
                        <button
                          type="button"
                          disabled={!canAfford}
                          onClick={() => onPurchase(item, multiplier)}
                          className={`flex w-full items-center justify-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-bold transition-all shadow-md ${
                            canAfford
                              ? 'border-emerald-400/80 bg-emerald-800 text-white hover:bg-emerald-700 cursor-pointer hover:scale-[1.01]'
                              : 'border-slate-700 bg-slate-900/85 text-slate-500 cursor-not-allowed'
                          }`}
                        >
                          <PackagePlus className="h-4 w-4" />
                          <span>
                            {!isNetworkActive
                              ? 'Requiere Conexión a Mercado'
                              : trafficCurrencyBalance < totalCost
                                ? `Faltan ${totalCost - trafficCurrencyBalance} Au-Q`
                                : `Comprar +${yieldText} (${totalCost} Au-Q)`}
                          </span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: Comercio Global & Caravanas */}
          {activeTab === 'comercio' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-cyan-500/40 bg-[#061224] p-4 shadow-lg">
                <div className="flex items-center gap-2 text-sm font-bold text-cyan-200">
                  <Globe className="h-5 w-5 text-cyan-300" />
                  <span>Red de Caravanas Mercantiles y Rutas Transfronterizas</span>
                </div>
                <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">
                  Las caravanas transportan excedentes de recursos entre los mercados conectados de tu reino y las ciudades aliadas. Cuantas más carreteras pavimentes y fortifiques, mayor será la velocidad y el rendimiento económico global.
                </p>

                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
                  <div className="rounded-lg border border-slate-700 bg-[#040812] p-3">
                    <div className="text-slate-400">Caravanas en Tránsito</div>
                    <div className="mt-1 text-base font-bold text-emerald-300 tabular-nums">
                      {roadStats.functionalRoadsCount > 0 ? roadStats.functionalRoadsCount * 2 + 3 : 1} activas
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">Velocidad media: 48 km/h (Vías blindadas)</div>
                  </div>

                  <div className="rounded-lg border border-slate-700 bg-[#040812] p-3">
                    <div className="text-slate-400">Aranceles y Peajes</div>
                    <div className="mt-1 text-base font-bold text-amber-300 tabular-nums">
                      12% por transacción
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">Ingresos automáticos cada 60 segundos</div>
                  </div>

                  <div className="rounded-lg border border-slate-700 bg-[#040812] p-3">
                    <div className="text-slate-400">Eficiencia Logística Global</div>
                    <div className="mt-1 text-base font-bold text-cyan-300 tabular-nums">
                      {85 + discountPct}% óptima
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">Bajo impacto de piratería aeter</div>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#081122] p-4 shadow">
                <div className="text-xs font-bold text-white mb-2">Fluctuación de Demanda en Mercados Vecinos</div>
                <div className="space-y-2 text-xs">
                  {[
                    ['Madera Estructural', 'Alta Demanda en Bastión del Sur', '+18% Valor', '#a3e635'],
                    ['Minerales de Cantera', 'Demanda Estable en Colina Aeter', 'Base', '#cbd5e1'],
                    ['Cristal Crystalline', 'Escasez Crítica en Sede Central', '+35% Valor', '#22d3ee'],
                    ['Oricalco Programable', 'Demanda Exponencial en Puerta Norte', '+25% Valor', '#facc15'],
                  ].map(([mat, status, trend, color], i) => (
                    <div key={i} className="flex items-center justify-between rounded-lg border border-slate-800/80 bg-[#040914] px-3 py-2">
                      <div className="flex items-center gap-2">
                        <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />
                        <div>
                          <strong className="text-white">{mat}</strong>
                          <div className="text-[10px] text-slate-400">{status}</div>
                        </div>
                      </div>
                      <span className="font-bold text-emerald-300 tabular-nums">{trend}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Bancos y Embajadas */}
          {activeTab === 'bancos' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-amber-500/40 bg-[#120e06] p-4 shadow-lg">
                <div className="flex items-center gap-2 text-sm font-bold text-amber-200">
                  <Landmark className="h-5 w-5 text-amber-300" />
                  <span>Sedes Financieras · Munddi, Paz y Fe</span>
                </div>
                <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">
                  Las instituciones bancarias globales regulan la liquidez de la moneda y los permisos comerciales diplomáticos en todo el territorio.
                </p>

                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
                  <div className="rounded-lg border border-amber-500/30 bg-[#080604] p-3">
                    <div className="font-bold text-amber-300">Banco Munddi</div>
                    <div className="mt-1 text-sm font-extrabold text-white">3,000,000 Au-Q</div>
                    <div className="text-[10px] text-slate-400 mt-1">Reserva central de metales y créditos.</div>
                  </div>

                  <div className="rounded-lg border border-cyan-500/30 bg-[#04080e] p-3">
                    <div className="font-bold text-cyan-300">Banco Paz</div>
                    <div className="mt-1 text-sm font-extrabold text-white">1 Paz = 100 Au-Q</div>
                    <div className="text-[10px] text-slate-400 mt-1">Emisor del diploma para reinos flotantes turísticos.</div>
                  </div>

                  <div className="rounded-lg border border-purple-500/30 bg-[#0a040e] p-3">
                    <div className="font-bold text-purple-300">Banco Fe</div>
                    <div className="mt-1 text-sm font-extrabold text-white">1,500,000 Fe-Credits</div>
                    <div className="text-[10px] text-slate-400 mt-1">Financiamiento de santuarios y murallas cuánticas.</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: Historial y Auditoría */}
          {activeTab === 'historial' && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-cyan-300">
                <ShoppingBag className="h-4 w-4" />
                <span>Registro Oficial de Transacciones y Suministros Viales</span>
              </div>

              {purchaseHistory.length === 0 ? (
                <div className="rounded-xl border border-slate-800 bg-[#070e1d] p-8 text-center text-xs text-slate-400">
                  No se han registrado compras en el mercado vial todavía. Utiliza tu saldo de tráfico para adquirir materiales.
                </div>
              ) : (
                <div className="sci-scroll flex max-h-96 flex-col gap-2 overflow-y-auto text-xs">
                  {purchaseHistory.map((p) => (
                    <div
                      key={p.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-[#040914] p-3 tabular-nums shadow"
                    >
                      <span className="text-slate-300">
                        <span className="text-slate-500 font-mono">[{p.ts}]</span>{' '}
                        <strong className="text-white">{p.itemName}</strong> ·{' '}
                        <span className="text-emerald-300 font-bold">
                          +{p.gainText}
                        </span>
                      </span>
                      <span className="font-extrabold text-amber-300">
                        -{p.costAuQ} Au-Q Tráfico
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

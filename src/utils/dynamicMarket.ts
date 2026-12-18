import {
  RESOURCE_SPECS,
  ScientificResourceKey,
} from './quantumTech100';
import { CharacterPersonalityKey } from './stadium3d';
import { NodeProfessionKey } from './techTree';

export type TradableResourceKey = Exclude<ScientificResourceKey, 'auQ'>;

export type NpcArtisanItemId =
  | 'brujula-astral'
  | 'elixir-vital'
  | 'plano-arco'
  | 'prisma-resonante'
  | 'sello-caravana'
  | 'daga-oricalco'
  | 'codice-datos'
  | 'vial-nanogel'
  | 'relicario-lito'
  | 'estandarte-pacto'
  | 'lente-cristal'
  | 'lingote-aleacion';

export interface NpcArtisanItemSpec {
  id: NpcArtisanItemId;
  name: string;
  resourceKey: TradableResourceKey;
  basePriceAuQ: number;
  accentCss: string;
  matchingTastes: string[];
  makerProfessions: string[];
  description: string;
}

export const EXPANDED_NPC_TASTES: string[] = [
  'Geometría de arcos',
  'Astronomía nocturna',
  'Acústica del coliseo',
  'Jardines y césped',
  'Estructuras luminosas',
  'Caminos y comercios',
  'Vistas panorámicas',
  'Arquitectura clásica',
  'Forja rúnica',
  'Alquimia herbal',
  'Numismática y trueque',
  'Cartografía estelar',
  'Tallado en piedra',
  'Heráldica de reinos',
  'Archivo cifrado',
  'Sanación bio-cuántica',
];

export const NPC_ARTISAN_ITEMS: NpcArtisanItemSpec[] = [
  {
    id: 'brujula-astral',
    name: 'Brújula Astral',
    resourceKey: 'cry',
    basePriceAuQ: 22,
    accentCss: '#22d3ee',
    matchingTastes: [
      'Astronomía nocturna',
      'Cartografía estelar',
      'Vistas panorámicas',
    ],
    makerProfessions: ['explorador', 'recolector-dones'],
    description: 'Calibrador de rutas estelares tallado en Cristal Crystalline.',
  },
  {
    id: 'elixir-vital',
    name: 'Elixir Sintético Dorado',
    resourceKey: 'alimento',
    basePriceAuQ: 15,
    accentCss: '#4ade80',
    matchingTastes: [
      'Jardines y césped',
      'Alquimia herbal',
      'Sanación bio-cuántica',
    ],
    makerProfessions: ['sanador', 'lenador'],
    description: 'Infusión nutritiva apreciada por exploradores y sanadores.',
  },
  {
    id: 'plano-arco',
    name: 'Plano de Bóveda Áurea',
    resourceKey: 'madera',
    basePriceAuQ: 19,
    accentCss: '#a3e635',
    matchingTastes: [
      'Geometría de arcos',
      'Arquitectura clásica',
      'Vistas panorámicas',
    ],
    makerProfessions: ['constructor'],
    description: 'Esquema arquitectónico para puentes, mercados y ciudadelas.',
  },
  {
    id: 'prisma-resonante',
    name: 'Prisma Resonante del Aéter',
    resourceKey: 'eo',
    basePriceAuQ: 28,
    accentCss: '#a855f7',
    matchingTastes: [
      'Acústica del coliseo',
      'Estructuras luminosas',
      'Astronomía nocturna',
    ],
    makerProfessions: ['erudito', 'cientifico'],
    description: 'Cristal armónico que amplifica energía oscura en estadios.',
  },
  {
    id: 'sello-caravana',
    name: 'Sello de Caravana Real',
    resourceKey: 'cry',
    basePriceAuQ: 24,
    accentCss: '#fbbf24',
    matchingTastes: [
      'Caminos y comercios',
      'Numismática y trueque',
      'Heráldica de reinos',
    ],
    makerProfessions: ['comerciante'],
    description: 'Credencial mercantil que reduce fricción entre reinos.',
  },
  {
    id: 'daga-oricalco',
    name: 'Daga de Oricalco Forjada',
    resourceKey: 'ori',
    basePriceAuQ: 36,
    accentCss: '#2dd4bf',
    matchingTastes: [
      'Forja rúnica',
      'Heráldica de reinos',
      'Acústica del coliseo',
    ],
    makerProfessions: ['guerrero', 'herrero'],
    description: 'Hoja ligera grabada con runas de arena y metal programable.',
  },
  {
    id: 'codice-datos',
    name: 'Códice Cuántico Sellado',
    resourceKey: 'dia',
    basePriceAuQ: 32,
    accentCss: '#60a5fa',
    matchingTastes: [
      'Archivo cifrado',
      'Cartografía estelar',
      'Vistas panorámicas',
    ],
    makerProfessions: ['erudito', 'cientifico'],
    description: 'Compendio de memorias históricas y fórmulas del Núcleo.',
  },
  {
    id: 'vial-nanogel',
    name: 'Ampolla de Nanogel Vivo',
    resourceKey: 'ng',
    basePriceAuQ: 38,
    accentCss: '#f472b6',
    matchingTastes: [
      'Sanación bio-cuántica',
      'Alquimia herbal',
      'Estructuras luminosas',
    ],
    makerProfessions: ['sanador', 'cientifico'],
    description: 'Catalizador regenerativo altamente cotizado en fronteras.',
  },
  {
    id: 'relicario-lito',
    name: 'Relicario de Piedra Antigua',
    resourceKey: 'minerales',
    basePriceAuQ: 18,
    accentCss: '#94a3b8',
    matchingTastes: [
      'Tallado en piedra',
      'Arquitectura clásica',
      'Geometría de arcos',
    ],
    makerProfessions: ['minero', 'constructor'],
    description: 'Tallado artesanal en mineral denso de vetas profundas.',
  },
  {
    id: 'estandarte-pacto',
    name: 'Estandarte Tejido de Ecos',
    resourceKey: 'madera',
    basePriceAuQ: 21,
    accentCss: '#fb7185',
    matchingTastes: [
      'Heráldica de reinos',
      'Caminos y comercios',
      'Numismática y trueque',
    ],
    makerProfessions: ['diplomatico', 'comerciante'],
    description: 'Emblema ceremonial que simboliza intercambio pacífico.',
  },
  {
    id: 'lente-cristal',
    name: 'Lente Crystalline de Precisión',
    resourceKey: 'cry',
    basePriceAuQ: 26,
    accentCss: '#38bdf8',
    matchingTastes: [
      'Astronomía nocturna',
      'Archivo cifrado',
      'Geometría de arcos',
    ],
    makerProfessions: ['erudito', 'explorador'],
    description: 'Óptica pura pulida para observatorios y cartógrafos.',
  },
  {
    id: 'lingote-aleacion',
    name: 'Lingote de Aleación Estelar',
    resourceKey: 'minerales',
    basePriceAuQ: 25,
    accentCss: '#cbd5e1',
    matchingTastes: [
      'Forja rúnica',
      'Tallado en piedra',
      'Numismática y trueque',
    ],
    makerProfessions: ['minero', 'herrero'],
    description: 'Barra refinada ideal para trueque con herreros vecinos.',
  },
];

export function getNpcArtisanItemSpec(
  id: NpcArtisanItemId
): NpcArtisanItemSpec {
  return (
    NPC_ARTISAN_ITEMS.find((it) => it.id === id) ?? NPC_ARTISAN_ITEMS[0]
  );
}

export function pickNpcTastesAndGoods(
  personalityKey: CharacterPersonalityKey,
  profession: NodeProfessionKey,
  preferredResource: ScientificResourceKey,
  seed: number
): {
  tastes: string[];
  favoriteItemId: NpcArtisanItemId;
  inventoryItems: { itemId: NpcArtisanItemId; qty: number }[];
} {
  const poolLen = EXPANDED_NPC_TASTES.length;
  const baseIdx = Math.abs(Math.floor(seed * 73.1)) % poolLen;
  const personalityBias =
    personalityKey === 'arquitecto'
      ? 0
      : personalityKey === 'explorador'
        ? 11
        : personalityKey === 'sociable'
          ? 5
          : 8;

  const t1 = EXPANDED_NPC_TASTES[(baseIdx + personalityBias) % poolLen];
  const t2 = EXPANDED_NPC_TASTES[(baseIdx + 5) % poolLen];
  const t3 = EXPANDED_NPC_TASTES[(baseIdx + 10) % poolLen];
  const tastes = Array.from(new Set([t1, t2, t3]));

  const matchingByMaker = NPC_ARTISAN_ITEMS.filter((it) =>
    it.makerProfessions.includes(profession)
  );
  const makerItem =
    matchingByMaker[Math.abs(Math.floor(seed * 17)) % Math.max(1, matchingByMaker.length)] ??
    NPC_ARTISAN_ITEMS[Math.abs(Math.floor(seed * 13)) % NPC_ARTISAN_ITEMS.length];

  const matchingByTasteOrRes =
    NPC_ARTISAN_ITEMS.find(
      (it) =>
        it.resourceKey === preferredResource ||
        it.matchingTastes.some((t) => tastes.includes(t))
    ) ?? makerItem;

  const secondaryIdx =
    (NPC_ARTISAN_ITEMS.findIndex((x) => x.id === makerItem.id) + 3) %
    NPC_ARTISAN_ITEMS.length;
  const secondaryItem = NPC_ARTISAN_ITEMS[secondaryIdx];

  const inventoryItems: { itemId: NpcArtisanItemId; qty: number }[] = [
    { itemId: makerItem.id, qty: 2 + (Math.abs(Math.floor(seed * 7)) % 3) },
  ];
  if (secondaryItem.id !== makerItem.id) {
    inventoryItems.push({ itemId: secondaryItem.id, qty: 1 + (Math.abs(Math.floor(seed * 3)) % 2) });
  }

  return {
    tastes,
    favoriteItemId: matchingByTasteOrRes.id,
    inventoryItems,
  };
}

export interface ResourceMarketEntry {
  key: ScientificResourceKey;
  basePrice: number;
  currentPrice: number;
  prevPrice: number;
  supply: number;
  demand: number;
  userOfferedStock: number;
  npcBoughtTotal: number;
  npcSoldTotal: number;
}

export type DynamicMarketState = Record<
  ScientificResourceKey,
  ResourceMarketEntry
>;

export function recomputeMarketPrice(
  entry: ResourceMarketEntry,
  marketDayTick: number
): number {
  if (entry.key === 'auQ') return 1;
  const pressure = (entry.demand + 48) / (entry.supply + 48);
  const macroWave =
    1 + 0.06 * Math.sin(marketDayTick * 0.45 + entry.key.charCodeAt(0) * 0.7);
  const raw = entry.basePrice * Math.pow(pressure, 0.78) * macroWave;
  const clamped = Math.max(
    entry.basePrice * 0.45,
    Math.min(entry.basePrice * 2.95, raw)
  );
  return Number(clamped.toFixed(2));
}

export function createInitialDynamicMarket(): DynamicMarketState {
  const initial = {} as DynamicMarketState;
  for (const spec of RESOURCE_SPECS) {
    const supply = spec.key === 'auQ' ? 500 : 180;
    const demand = spec.key === 'auQ' ? 500 : 185;
    const entry: ResourceMarketEntry = {
      key: spec.key,
      basePrice: spec.baseMarketPrice,
      currentPrice: spec.baseMarketPrice,
      prevPrice: spec.baseMarketPrice,
      supply,
      demand,
      userOfferedStock: spec.key === 'auQ' ? 0 : 35,
      npcBoughtTotal: 0,
      npcSoldTotal: 0,
    };
    entry.currentPrice = recomputeMarketPrice(entry, 1);
    entry.prevPrice = entry.currentPrice;
    initial[spec.key] = entry;
  }
  return initial;
}

export interface DynamicMarketTransaction {
  id: string;
  ts: string;
  kind:
    | 'compra-reino'
    | 'venta-reino'
    | 'trueque-npc'
    | 'produccion-usuario'
    | 'contrato-usuario';
  actorName: string;
  kingdomName: string;
  itemOrResourceLabel: string;
  qty: number;
  unitPriceAuQ: number;
  totalAuQ: number;
  buyerTaste?: string;
  impactLabel: string;
}

export interface NpcArtisanListing {
  nodeId: string;
  nodeName: string;
  kingdomName: string;
  accentCss: string;
  profession: NodeProfessionKey;
  tastes: string[];
  preferredResource: ScientificResourceKey;
  item: NpcArtisanItemSpec;
  qty: number;
  dynamicPriceAuQ: number;
}

export type ScientificResourceKey =
  | 'auQ'
  | 'alimento'
  | 'eo'
  | 'cry'
  | 'dia'
  | 'ori'
  | 'ng'
  | 'madera'
  | 'minerales';

export interface ScientificResources {
  auQ: number; // Oro Cuántico
  alimento: number; // Alimento Sintético
  eo: number; // Energía Oscura
  cry: number; // Cristal Crystalline
  dia: number; // Diamante de Datos
  ori: number; // Oricalco Programable
  ng: number; // Nanogeles de Memoria
  madera: number; // Madera forestal
  minerales: number; // Minerales de mina
  conoc: number; // Conocimiento Cuántico
  fama: number; // Fama y Prestigio
  armasForjadas: number;
}

export const INITIAL_SCIENTIFIC_RESOURCES: ScientificResources = {
  auQ: 40,
  alimento: 50,
  eo: 10,
  cry: 10,
  dia: 0,
  ori: 0,
  ng: 0,
  madera: 100,
  minerales: 15,
  conoc: 1,
  fama: 0,
  armasForjadas: 0,
};

export const PLAYER_UNLIMITED_RESOURCES: ScientificResources = {
  auQ: 999999,
  alimento: 999999,
  eo: 999999,
  cry: 999999,
  dia: 999999,
  ori: 999999,
  ng: 999999,
  madera: 999999,
  minerales: 999999,
  conoc: 999999,
  fama: 999999,
  armasForjadas: 0,
};

export const PLAYER_UNLIMITED_PAZ_COINS = 999999;

export const LIMITED_STARTING_RESOURCES: ScientificResources = {
  auQ: 360,
  alimento: 280,
  eo: 45,
  cry: 40,
  dia: 15,
  ori: 15,
  ng: 12,
  madera: 380,
  minerales: 220,
  conoc: 18,
  fama: 10,
  armasForjadas: 0,
};

export const LIMITED_INITIAL_PAZ_COINS = 12;
export const LIMITED_INITIAL_DONES = 300;

export const BASE_RESOURCE_STORAGE_CAPS: ScientificResources = {
  auQ: 1400,
  alimento: 900,
  eo: 450,
  cry: 450,
  dia: 300,
  ori: 300,
  ng: 300,
  madera: 1200,
  minerales: 950,
  conoc: 750,
  fama: 1200,
  armasForjadas: 999,
};

export interface StorageCapModifiers {
  gatherHubsCount?: number;
  marketsCount?: number;
  wallFortLevel?: number;
  wallExpansionTier?: number;
}

export function computeResourceStorageCaps(
  mods: StorageCapModifiers = {}
): ScientificResources {
  const gatherHubs = Math.max(0, mods.gatherHubsCount ?? 0);
  const markets = Math.max(0, mods.marketsCount ?? 0);
  const fortLv = Math.max(0, mods.wallFortLevel ?? 0);
  const expTier = Math.max(0, mods.wallExpansionTier ?? 0);

  const generalMul =
    1 + gatherHubs * 0.45 + markets * 0.15 + fortLv * 0.22 + expTier * 0.5;
  const commerceMul =
    1 + markets * 0.4 + gatherHubs * 0.2 + fortLv * 0.22 + expTier * 0.5;

  return {
    auQ: Math.round(BASE_RESOURCE_STORAGE_CAPS.auQ * commerceMul),
    alimento: Math.round(BASE_RESOURCE_STORAGE_CAPS.alimento * generalMul),
    eo: Math.round(BASE_RESOURCE_STORAGE_CAPS.eo * generalMul),
    cry: Math.round(BASE_RESOURCE_STORAGE_CAPS.cry * generalMul),
    dia: Math.round(BASE_RESOURCE_STORAGE_CAPS.dia * generalMul),
    ori: Math.round(BASE_RESOURCE_STORAGE_CAPS.ori * generalMul),
    ng: Math.round(BASE_RESOURCE_STORAGE_CAPS.ng * generalMul),
    madera: Math.round(BASE_RESOURCE_STORAGE_CAPS.madera * generalMul),
    minerales: Math.round(BASE_RESOURCE_STORAGE_CAPS.minerales * generalMul),
    conoc: Math.round(BASE_RESOURCE_STORAGE_CAPS.conoc * generalMul),
    fama: Math.round(BASE_RESOURCE_STORAGE_CAPS.fama * commerceMul),
    armasForjadas: BASE_RESOURCE_STORAGE_CAPS.armasForjadas,
  };
}

export interface ResourceVisualSpec {
  key: ScientificResourceKey;
  shortLabel: string;
  label: string;
  colorCss: string;
  colorHex: number;
  baseMarketPrice: number; // In Au-Q units
}

export const RESOURCE_SPECS: ResourceVisualSpec[] = [
  {
    key: 'auQ',
    shortLabel: 'Au-Q',
    label: 'Oro Cuántico',
    colorCss: '#fbbf24',
    colorHex: 0xfbbf24,
    baseMarketPrice: 1,
  },
  {
    key: 'alimento',
    shortLabel: 'Alim',
    label: 'Alimento Sintético',
    colorCss: '#4ade80',
    colorHex: 0x4ade80,
    baseMarketPrice: 1.2,
  },
  {
    key: 'eo',
    shortLabel: 'Eo',
    label: 'Energía Oscura',
    colorCss: '#a855f7',
    colorHex: 0xa855f7,
    baseMarketPrice: 2.1,
  },
  {
    key: 'cry',
    shortLabel: 'Cry',
    label: 'Cristal Crystalline',
    colorCss: '#22d3ee',
    colorHex: 0x22d3ee,
    baseMarketPrice: 2.4,
  },
  {
    key: 'dia',
    shortLabel: 'Dia',
    label: 'Diamante de Datos',
    colorCss: '#60a5fa',
    colorHex: 0x60a5fa,
    baseMarketPrice: 3.4,
  },
  {
    key: 'ori',
    shortLabel: 'Ori',
    label: 'Oricalco Programable',
    colorCss: '#2dd4bf',
    colorHex: 0x2dd4bf,
    baseMarketPrice: 3.8,
  },
  {
    key: 'ng',
    shortLabel: 'Ng',
    label: 'Nanogeles de Memoria',
    colorCss: '#f472b6',
    colorHex: 0xf472b6,
    baseMarketPrice: 4.2,
  },
  {
    key: 'madera',
    shortLabel: 'Mad',
    label: 'Madera',
    colorCss: '#a3e635',
    colorHex: 0x84cc16,
    baseMarketPrice: 1.1,
  },
  {
    key: 'minerales',
    shortLabel: 'Min',
    label: 'Minerales',
    colorCss: '#94a3b8',
    colorHex: 0x94a3b8,
    baseMarketPrice: 1.7,
  },
];

export type GatherFocusKey =
  | 'equilibrado'
  | 'auQ'
  | 'alimento'
  | 'eo'
  | 'cry'
  | 'dia'
  | 'ori'
  | 'ng';

export const GATHER_FOCUS_OPTIONS: {
  key: GatherFocusKey;
  label: string;
  accentCss: string;
}[] = [
  { key: 'equilibrado', label: 'Equilibrado', accentCss: '#38bdf8' },
  { key: 'auQ', label: 'Oro Cuántico (Au-Q)', accentCss: '#fbbf24' },
  { key: 'alimento', label: 'Alimento Sintético', accentCss: '#4ade80' },
  { key: 'eo', label: 'Energía Oscura (Eo)', accentCss: '#a855f7' },
  { key: 'cry', label: 'Cristal Crystalline', accentCss: '#22d3ee' },
  { key: 'dia', label: 'Diamante de Datos', accentCss: '#60a5fa' },
  { key: 'ori', label: 'Oricalco Programable', accentCss: '#2dd4bf' },
  { key: 'ng', label: 'Nanogeles (Ng)', accentCss: '#f472b6' },
];

// ============================================================================
// 50 DONES DEL VACÍO (HALLAZGOS PERMANENTES EN LA MATRIZ)
// ============================================================================

export type DonVoidCategory =
  | 'cuantico'
  | 'economia'
  | 'combate'
  | 'blindaje'
  | 'conocimiento';

export interface DonVoidSpec {
  index: number; // 1..50
  id: string;
  name: string;
  category: DonVoidCategory;
  categoryLabel: string;
  colorHex: number;
  colorCss: string;
  effectSummary: string;
  bonusType:
    | 'cooldown'
    | 'gather'
    | 'speed'
    | 'attack'
    | 'armor'
    | 'knowledge'
    | 'fame'
    | 'all';
  bonusValue: number;
}

const DON_50_RAW: Array<{
  name: string;
  category: DonVoidCategory;
  effect: string;
  bonusType: DonVoidSpec['bonusType'];
  bonusValue: number;
}> = [
  {
    name: 'Acelerador de Partículas TAU',
    category: 'cuantico',
    effect: '+12% velocidad de recarga de habilidades activas y respuesta de campo.',
    bonusType: 'cooldown',
    bonusValue: 0.12,
  },
  {
    name: 'Núcleo de Resonancia Bariónica',
    category: 'economia',
    effect: '+6% extracción de Oro Cuántico y estabilidad de bóveda.',
    bonusType: 'gather',
    bonusValue: 0.06,
  },
  {
    name: 'Lente de Difracción Estelar',
    category: 'conocimiento',
    effect: '+15% radio de descubrimiento de minas, árboles y dones.',
    bonusType: 'knowledge',
    bonusValue: 0.1,
  },
  {
    name: 'Condensador de Flujo Cero',
    category: 'economia',
    effect: '+7% generación de Energía Oscura en nodos y estructuras.',
    bonusType: 'gather',
    bonusValue: 0.07,
  },
  {
    name: 'Filamento de Titanio Orbital',
    category: 'blindaje',
    effect: '+6% puntos de vida máximos y dureza estructural.',
    bonusType: 'armor',
    bonusValue: 0.06,
  },
  {
    name: 'Oscilador Armónico de Piara',
    category: 'cuantico',
    effect: '+5% velocidad de desplazamiento táctico de todas las unidades.',
    bonusType: 'speed',
    bonusValue: 0.05,
  },
  {
    name: 'Catalizador Enzimático Verde',
    category: 'economia',
    effect: '+8% producción de Alimento Sintético y frutos.',
    bonusType: 'gather',
    bonusValue: 0.08,
  },
  {
    name: 'Prisma de Crystalline Puro',
    category: 'economia',
    effect: '+7% extracción de Cristal Crystalline.',
    bonusType: 'gather',
    bonusValue: 0.07,
  },
  {
    name: 'Diapasón Cinético de Impacto',
    category: 'combate',
    effect: '+7% daño físico de guerreros y torres.',
    bonusType: 'attack',
    bonusValue: 0.07,
  },
  {
    name: 'Códice de Cartografía Subespacial',
    category: 'conocimiento',
    effect: '+12% obtención de Conocimiento Cuántico en diálogos y bancos.',
    bonusType: 'knowledge',
    bonusValue: 0.12,
  },
  {
    name: 'Matriz de Diamante Binario',
    category: 'economia',
    effect: '+8% generación de Diamante de Datos.',
    bonusType: 'gather',
    bonusValue: 0.08,
  },
  {
    name: 'Anillo de Levitación Magnética',
    category: 'cuantico',
    effect: '+6% movilidad en rutas y reducción de fatiga.',
    bonusType: 'speed',
    bonusValue: 0.06,
  },
  {
    name: 'Crisol de Oricalco Antiguo',
    category: 'economia',
    effect: '+8% refinado de Oricalco Programable.',
    bonusType: 'gather',
    bonusValue: 0.08,
  },
  {
    name: 'Celda de Nanogel Criogénico',
    category: 'economia',
    effect: '+8% síntesis de Nanogeles de Memoria.',
    bonusType: 'gather',
    bonusValue: 0.08,
  },
  {
    name: 'Escudo Deflector de Muones',
    category: 'blindaje',
    effect: '+8% absorción de daño en combate cercano.',
    bonusType: 'armor',
    bonusValue: 0.08,
  },
  {
    name: 'Brújula de Singularidad Norte',
    category: 'conocimiento',
    effect: '+10% velocidad de exploración en sectores lejanos.',
    bonusType: 'speed',
    bonusValue: 0.06,
  },
  {
    name: 'Inyector de Plasma Frío',
    category: 'combate',
    effect: '+8% penetración de armadura en ataques armados.',
    bonusType: 'attack',
    bonusValue: 0.08,
  },
  {
    name: 'Archivo de las Tres Potencias',
    category: 'conocimiento',
    effect: '+14% generación de Fama diplomática en tratados.',
    bonusType: 'fame',
    bonusValue: 0.14,
  },
  {
    name: 'Piedra Angular del Tablero',
    category: 'blindaje',
    effect: '+10% resistencia de muros y estructuras construidas.',
    bonusType: 'armor',
    bonusValue: 0.08,
  },
  {
    name: 'Sello de Liquidez Munddi',
    category: 'economia',
    effect: '+9% rendimiento en intercambios de Mercado.',
    bonusType: 'fame',
    bonusValue: 0.1,
  },
  {
    name: 'Astrolabio de Frecuencias',
    category: 'conocimiento',
    effect: '+10% ganancia de aprendizaje al conversar entre nodos.',
    bonusType: 'knowledge',
    bonusValue: 0.1,
  },
  {
    name: 'Bobina Tesla de Vacío',
    category: 'combate',
    effect: '+9% daño energético y alcance de tiro.',
    bonusType: 'attack',
    bonusValue: 0.09,
  },
  {
    name: 'Malla Hexagonal de Grafeno',
    category: 'blindaje',
    effect: '+9% blindaje ligero sin pérdida de velocidad.',
    bonusType: 'armor',
    bonusValue: 0.09,
  },
  {
    name: 'Giroscopio de Fase Rápida',
    category: 'cuantico',
    effect: '+8% agilidad y probabilidad de evasión.',
    bonusType: 'speed',
    bonusValue: 0.08,
  },
  {
    name: 'Reactor de Microfusión',
    category: 'economia',
    effect: '+10% producción energética general.',
    bonusType: 'gather',
    bonusValue: 0.1,
  },
  {
    name: 'Cincel Cuántico de Forja',
    category: 'combate',
    effect: '-10% coste al forjar armas científicas en Armería.',
    bonusType: 'attack',
    bonusValue: 0.07,
  },
  {
    name: 'Báscula del Equilibrio Paz',
    category: 'blindaje',
    effect: '+10% regeneración pasiva de nodos aliados.',
    bonusType: 'armor',
    bonusValue: 0.08,
  },
  {
    name: 'Llama de Convicción Fe',
    category: 'combate',
    effect: '+10% daño crítico en duelos decisivos.',
    bonusType: 'attack',
    bonusValue: 0.1,
  },
  {
    name: 'Condensador de Cronones',
    category: 'cuantico',
    effect: '+12% velocidad de construcción y producción.',
    bonusType: 'cooldown',
    bonusValue: 0.12,
  },
  {
    name: 'Cristal de Memoria Histórica',
    category: 'conocimiento',
    effect: '+12% Conocimiento generado al inspeccionar Bancos.',
    bonusType: 'knowledge',
    bonusValue: 0.12,
  },
  {
    name: 'Turbinas de Flujo laminar',
    category: 'cuantico',
    effect: '+7% velocidad global en mapa abierto.',
    bonusType: 'speed',
    bonusValue: 0.07,
  },
  {
    name: 'Estabilizador Molecular Ng-X',
    category: 'blindaje',
    effect: '+10% eficacia de reparación con Nanogeles.',
    bonusType: 'armor',
    bonusValue: 0.1,
  },
  {
    name: 'Emisor de Ondas Sónicas',
    category: 'combate',
    effect: '+10% potencia contra escudos y defensas rivales.',
    bonusType: 'attack',
    bonusValue: 0.1,
  },
  {
    name: 'Espejo de Datos Fractales',
    category: 'conocimiento',
    effect: '+14% eficiencia de escáner táctico.',
    bonusType: 'knowledge',
    bonusValue: 0.14,
  },
  {
    name: 'Relicario de Oro Cuántico',
    category: 'economia',
    effect: '+12% acumulación de Oro Cuántico y reservas.',
    bonusType: 'gather',
    bonusValue: 0.12,
  },
  {
    name: 'Yunque de Gravedad Comprimida',
    category: 'combate',
    effect: '+11% potencia de armas pesadas.',
    bonusType: 'attack',
    bonusValue: 0.11,
  },
  {
    name: 'Cúpula de Silencio Táctico',
    category: 'blindaje',
    effect: '+11% resistencia a desconexión y control.',
    bonusType: 'armor',
    bonusValue: 0.11,
  },
  {
    name: 'Vector de Impulso Taquiónico',
    category: 'cuantico',
    effect: '+9% velocidad de reacción en combate.',
    bonusType: 'speed',
    bonusValue: 0.09,
  },
  {
    name: 'Semilla Biosintética Eterna',
    category: 'economia',
    effect: '+12% rendimiento en árboles frutales y madereros.',
    bonusType: 'gather',
    bonusValue: 0.12,
  },
  {
    name: 'Corona de Cartas Maestras',
    category: 'conocimiento',
    effect: '+15% prestigio y peso diplomático en Reinos.',
    bonusType: 'fame',
    bonusValue: 0.15,
  },
  {
    name: 'Núcleo de Antimateria Dócil',
    category: 'combate',
    effect: '+12% potencia ofensiva total.',
    bonusType: 'attack',
    bonusValue: 0.12,
  },
  {
    name: 'Tejido de Planck Primordial',
    category: 'blindaje',
    effect: '+14% integridad física y resistencia al impacto.',
    bonusType: 'armor',
    bonusValue: 0.14,
  },
  {
    name: 'Sincronizador de Realidades',
    category: 'cuantico',
    effect: '+10% cadencia de disparo y velocidad de maniobra.',
    bonusType: 'speed',
    bonusValue: 0.1,
  },
  {
    name: 'Bóveda Portátil de Síntesis',
    category: 'economia',
    effect: '+12% rendimiento global de todos los recolectores.',
    bonusType: 'gather',
    bonusValue: 0.12,
  },
  {
    name: 'Ojo de la Matriz Central',
    category: 'conocimiento',
    effect: '+16% radio de visión e inteligencia predictiva.',
    bonusType: 'knowledge',
    bonusValue: 0.16,
  },
  {
    name: 'Lanza de Fotones Coherentes',
    category: 'combate',
    effect: '+14% daño perforante de largo alcance.',
    bonusType: 'attack',
    bonusValue: 0.14,
  },
  {
    name: 'Égida de Singularidad Pura',
    category: 'blindaje',
    effect: '+15% resistencia de aura y blindaje.',
    bonusType: 'armor',
    bonusValue: 0.15,
  },
  {
    name: 'Cámara de Resonancia Infinita',
    category: 'cuantico',
    effect: '+15% velocidad de investigación y síntesis.',
    bonusType: 'cooldown',
    bonusValue: 0.15,
  },
  {
    name: 'Estandarte del Primer Reino',
    category: 'conocimiento',
    effect: '+20% cohesión de Reino y Fama internacional.',
    bonusType: 'fame',
    bonusValue: 0.2,
  },
  {
    name: 'Corazón de la Matriz',
    category: 'cuantico',
    effect: 'Maestría Suprema: +25% a recolección, ataque, velocidad y blindaje.',
    bonusType: 'all',
    bonusValue: 0.25,
  },
];

const CATEGORY_STYLE: Record<
  DonVoidCategory,
  { label: string; colorHex: number; colorCss: string }
> = {
  cuantico: { label: 'Cuántico', colorHex: 0x22d3ee, colorCss: '#22d3ee' },
  economia: { label: 'Economía', colorHex: 0xfbbf24, colorCss: '#fbbf24' },
  combate: { label: 'Combate', colorHex: 0xf43f5e, colorCss: '#fb7185' },
  blindaje: { label: 'Blindaje', colorHex: 0x34d399, colorCss: '#34d399' },
  conocimiento: { label: 'Ciencia', colorHex: 0xc084fc, colorCss: '#c084fc' },
};

export const DON_50_CATALOG: DonVoidSpec[] = DON_50_RAW.map((raw, i) => {
  const st = CATEGORY_STYLE[raw.category];
  return {
    index: i + 1,
    id: `don-vacio-${i + 1}`,
    name: raw.name,
    category: raw.category,
    categoryLabel: st.label,
    colorHex: st.colorHex,
    colorCss: st.colorCss,
    effectSummary: raw.effect,
    bonusType: raw.bonusType,
    bonusValue: raw.bonusValue,
  };
});

// ============================================================================
// 100 TECNOLOGÍAS PROGRESIVAS (10 LÍNEAS × NIVELES I A X)
// ============================================================================

export type TechLineId =
  | 'linea-1-recoleccion'
  | 'linea-2-velocidad'
  | 'linea-3-fuerza'
  | 'linea-4-armamento'
  | 'linea-5-blindaje'
  | 'linea-6-estudios'
  | 'linea-7-eficiencia'
  | 'linea-8-produccion'
  | 'linea-9-fortaleza'
  | 'linea-10-comercio';

export interface TechLineMeta {
  id: TechLineId;
  lineNumber: number;
  name: string;
  domainLabel: string;
  accentCss: string;
  accentHex: number;
  summary: string;
}

export const TECH_LINES: TechLineMeta[] = [
  {
    id: 'linea-1-recoleccion',
    lineNumber: 1,
    name: 'Recolección Cuántica',
    domainLabel: 'Economía',
    accentCss: '#fbbf24',
    accentHex: 0xfbbf24,
    summary: 'Escala la producción de Au-Q, Alimento, Eo, Cry, Dia, Ori y Ng.',
  },
  {
    id: 'linea-2-velocidad',
    lineNumber: 2,
    name: 'Velocidad y Movilidad Táctica',
    domainLabel: 'Movilidad',
    accentCss: '#22d3ee',
    accentHex: 0x22d3ee,
    summary: 'Servomotores, propulsores y habilidad Carga Súbita.',
  },
  {
    id: 'linea-3-fuerza',
    lineNumber: 3,
    name: 'Fuerza y Potencia de Ataque',
    domainLabel: 'Ofensiva',
    accentCss: '#fb7185',
    accentHex: 0xfb7185,
    summary: 'Balística, plasma, penetración y Colisionador de Hadrones Táctico.',
  },
  {
    id: 'linea-4-armamento',
    lineNumber: 4,
    name: 'Armamento Ofensivo Avanzado',
    domainLabel: 'Armería',
    accentCss: '#f97316',
    accentHex: 0xf97316,
    summary: 'Desbloquea armas científicas desde Cañón de Grafeno al Disruptor de Matriz.',
  },
  {
    id: 'linea-5-blindaje',
    lineNumber: 5,
    name: 'Blindaje y Materiales Endurecidos',
    domainLabel: 'Defensa 3D',
    accentCss: '#34d399',
    accentHex: 0x34d399,
    summary: 'Evolución visual y física desde Acero Vanguardia al Material Divergente de Planck.',
  },
  {
    id: 'linea-6-estudios',
    lineNumber: 6,
    name: 'Estudios Avanzados y Conocimiento Cuántico',
    domainLabel: 'Ciencia',
    accentCss: '#c084fc',
    accentHex: 0xc084fc,
    summary: 'Dones ocultos, Dualidad de Enfoque y Modo Visión Táctica.',
  },
  {
    id: 'linea-7-eficiencia',
    lineNumber: 7,
    name: 'Eficiencia de Recursos y Sostenibilidad',
    domainLabel: 'Sostenibilidad',
    accentCss: '#a3e635',
    accentHex: 0xa3e635,
    summary: 'Reciclaje de chatarra, reducción de costes y economía circular.',
  },
  {
    id: 'linea-8-produccion',
    lineNumber: 8,
    name: 'Velocidad de Producción y Construcción',
    domainLabel: 'Ingeniería',
    accentCss: '#38bdf8',
    accentHex: 0x38bdf8,
    summary: 'Drones, Nanogeles de reparación, Forja Instantánea y Clon de Bóveda.',
  },
  {
    id: 'linea-9-fortaleza',
    lineNumber: 9,
    name: 'Fortaleza de Auras y Resistencia',
    domainLabel: 'Supervivencia',
    accentCss: '#60a5fa',
    accentHex: 0x60a5fa,
    summary: 'Cohesión de reino, Protocolo Fénix, Reclusión Cuántica e Inmortalidad.',
  },
  {
    id: 'linea-10-comercio',
    lineNumber: 10,
    name: 'Comercio, Diplomacia y Fama',
    domainLabel: 'Comercio',
    accentCss: '#f472b6',
    accentHex: 0xf472b6,
    summary: 'Comisiones reducidas, Contratos 7d, Embajada, Emporio del Vacío y Fama.',
  },
];

export const ROMAN_LEVELS = [
  'I',
  'II',
  'III',
  'IV',
  'V',
  'VI',
  'VII',
  'VIII',
  'IX',
  'X',
] as const;

export interface Tech100Cost {
  auQ: number;
  cry: number;
  dia: number;
  ori: number;
  eo: number;
  ng: number;
  conoc: number;
}

export interface Tech100Spec {
  id: string;
  lineId: TechLineId;
  lineNumber: number;
  level: number; // 1..10
  roman: string;
  name: string;
  effect: string;
  cost: Tech100Cost;
}

const TECH_100_DEFINITIONS: Record<
  TechLineId,
  Array<{ name: string; effect: string }>
> = {
  'linea-1-recoleccion': [
    { name: 'Optimizador de Flujo Básico', effect: '+3% producción de Oro Cuántico' },
    { name: 'Sincronizador de Ciclos de Cultivo', effect: '+5% producción de Alimento Sintético' },
    { name: 'Red de Extracción de Vacío', effect: '+6% producción de Energía Oscura' },
    { name: 'Microrreflectores de Cristal', effect: '+7% producción de Cristal Crystalline' },
    { name: 'Colector de Diamante Fractal', effect: '+8% producción de Diamante de Datos' },
    { name: 'Aleación Autorreplicante de Oricalco', effect: '+9% producción de Oricalco Programable' },
    { name: 'Fermentador de Nanogeles Avanzado', effect: '+10% producción de Nanogeles de Memoria' },
    { name: 'Matriz de Recuperación de Pérdidas', effect: 'Reduce el coste de mantenimiento de unidades en 12%' },
    { name: 'Sinfonía de Extracción Unificada', effect: '+15% a todos los recursos en Enfoque Equilibrado' },
    { name: 'Singularidad Cosechadora Omega', effect: '+20% a la producción de todos los recursos primarios' },
  ],
  'linea-2-velocidad': [
    { name: 'Servomotores de Precisión', effect: '+4% velocidad de movimiento de Peones Cosechadores' },
    { name: 'Impulsores Iónicos de Maniobra', effect: '+5% velocidad de todas las unidades ligeras' },
    { name: 'Reducción de Masa Inercial', effect: '+6% velocidad general y reduce penalización por terreno' },
    { name: 'Circuitos de Respuesta Sináptica', effect: '+7% velocidad de unidades pesadas y guerreros' },
    { name: 'Aceleradores de Positrón', effect: '+8% velocidad de desplazamiento en el tablero' },
    { name: 'Transmisión Superconductora', effect: '+10% velocidad de ataque y cadencia' },
    { name: 'Propulsores de Impulso Corto', effect: 'Habilita Carga Súbita (+40% velocidad durante 6s)' },
    { name: 'Sinapsis Relativista', effect: '+12% velocidad de reacción y +10% esquiva' },
    { name: 'Corredores de Flujo Taquiónico', effect: '+15% velocidad aliada dentro del Reino' },
    { name: 'Propulsión de Curvatura Local', effect: '+20% velocidad total de todas las unidades' },
  ],
  'linea-3-fuerza': [
    { name: 'Calibración Balística Inicial', effect: '+5% daño físico en ataques' },
    { name: 'Núcleos de Impacto Cinético', effect: '+7% penetración de blindaje' },
    { name: 'Amplificadores de Pulso', effect: '+9% potencia de armas energéticas' },
    { name: 'Sobrecarga de Condensadores', effect: '+11% daño crítico y +5% probabilidad crítica' },
    { name: 'Matrices de Enfoque Láser', effect: '+13% alcance efectivo y precisión' },
    { name: 'Cargas de Antimateria Ligera', effect: '+15% daño contra estructuras y muros' },
    { name: 'Resonancia Destructiva', effect: 'Cada impacto reduce un 10% la armadura rival' },
    { name: 'Fisión Dirigida Táctica', effect: '+18% potencia ofensiva total' },
    { name: 'Colisionador de Hadrones Táctico', effect: 'Habilidad activa de descarga táctica de alto impacto' },
    { name: 'Singularidad Balística Suprema', effect: '+25% daño global y perforación de escudos' },
  ],
  'linea-4-armamento': [
    { name: 'Cañón de Grafeno Mk-I', effect: 'Desbloquea arma ligera de alta velocidad en Armería' },
    { name: 'Rifle "Centella" de Inducción', effect: 'Rifle electromagnético de ráfaga rápida' },
    { name: 'Torreta Gamma Orbital', effect: 'Sistema de artillería defensiva Gamma para estructuras' },
    { name: 'Lanzador Enjambre Quimera', effect: 'Microproyectiles guiados de dispersión táctica' },
    { name: 'Cañón de Plasma PPT-7', effect: 'Arma térmica de alto poder contra armaduras' },
    { name: 'Lanzamisiles de Microsingularidad', effect: 'Proyectiles gravitacionales de área' },
    { name: 'Guadaña Sónica de Alta Frecuencia', effect: 'Arma cuerpo a cuerpo sónica de corte continuo' },
    { name: 'Proyector Escudo-Ariete MK-III', effect: 'Escudo cinético ofensivo de vanguardia' },
    { name: 'Cañón de Singularidad Enana', effect: 'Cañón pesado de colapso gravitacional' },
    { name: 'Disruptor de Matriz Cuántica', effect: 'Arma definitiva capaz de anular campos y defensas' },
  ],
  'linea-5-blindaje': [
    { name: 'Acero Vanguardia', effect: '+8% HP máximo · Acabado metálico Vanguardia' },
    { name: 'Acero del Vacío', effect: '+10% HP y -5% daño recibido' },
    { name: 'Oricalco Estructural', effect: '+12% HP · Refuerzo visible de Oricalco áureo' },
    { name: 'Oricalco Reforzado', effect: '+14% HP y -8% daño cinético' },
    { name: 'Malla de Grafeno Puro', effect: '+16% HP · Retícula hexagonal de grafeno 3D' },
    { name: 'Compuesto Diamante-Crystalline', effect: '+18% HP · Facetas cristalinas protectoras' },
    { name: 'Nanocapas de Autoreparación', effect: '+20% HP y regeneración pasiva continua' },
    { name: 'Blindaje de Fase Desincronizada', effect: '+22% HP y +12% evasión de golpes' },
    { name: 'Caparazón de Singularidad', effect: '+25% HP y aura gravitacional defensiva' },
    { name: 'Material Divergente de Planck', effect: '+35% HP, inmunidad parcial a críticos y malla Planck 3D' },
  ],
  'linea-6-estudios': [
    { name: 'Método Científico Unificado', effect: '+10% Conocimiento generado' },
    { name: 'Sensores de Espectro Dones', effect: '+35% radio de detección de minas y dones' },
    { name: 'Criptografía de Cartas #1–50', effect: '+15% aprendizaje al dialogar entre nodos' },
    { name: 'Simulación Predictiva de Rutas', effect: 'Optimiza rutas hacia los depósitos más ricos' },
    { name: 'Escáner Subespacial Profundo', effect: 'Revela todos los Dones del Vacío sin recoger en el minimapa' },
    { name: 'Laboratorio de Síntesis Acelerada', effect: '-15% costo en Conocimiento de investigaciones' },
    { name: 'Dualidad de Enfoque Cuántico', effect: 'Permite activar 2 Enfoques de recolección simultáneos' },
    { name: 'Modo Visión Táctica', effect: 'Habilita visor táctico en tiempo real sobre sectores' },
    { name: 'Teoría de Campo Unificada', effect: '+25% potencia de todos los Dones recolectados' },
    { name: 'Omnisciencia de la Matriz', effect: '+40% Conocimiento global y visibilidad total' },
  ],
  'linea-7-eficiencia': [
    { name: 'Reciclaje de Escoria Mineral', effect: '+10% aprovechamiento en minería' },
    { name: 'Logística Cero-Fricción', effect: '+12% capacidad de carga por nodo' },
    { name: 'Sintetizador Hidropónico Cerrado', effect: '-15% consumo de alimento en misiones' },
    { name: 'Condensadores Ambientales', effect: '-12% gasto de Energía Oscura' },
    { name: 'Arquitectura Modular Ligera', effect: '-15% coste de construcción de estructuras' },
    { name: 'Reprocesamiento de Chatarra Bélica', effect: 'Recupera 25% recursos tras cada combate' },
    { name: 'Almacenamiento Criogénico Ng', effect: '+20% rendimiento de reservas científicas' },
    { name: 'Economía Circular de Reino', effect: '-20% coste de mantenimiento de murallas de Reino' },
    { name: 'Conversión Masa-Energía Segura', effect: 'Reduce fricción de conversión en Mercado' },
    { name: 'Autosuficiencia Perpetua', effect: '-30% coste total en creación de obras y armas' },
  ],
  'linea-8-produccion': [
    { name: 'Ensamblaje Asistido por Drones', effect: '+12% velocidad de construcción' },
    { name: 'Moldes de Hormigón Cuántico', effect: '+15% rapidez al levantar cordones de muros' },
    { name: 'Forja Térmica Continua', effect: '+18% cadencia de forjado en Armería' },
    { name: 'Protocolo de Despliegue Rápido', effect: '-25% tiempo de recuperación de nodos caídos' },
    { name: 'Impresión Molecular con Nanogeles', effect: 'Permite reparar estructuras y HP usando Ng' },
    { name: 'Líneas de Montaje Paralelas', effect: '+25% velocidad de acopio y procesado' },
    { name: 'Forja Instantánea', effect: 'Habilidad activa: forja arma sin espera en Armería' },
    { name: 'Clon de Bóveda', effect: 'Resguarda el 100% de recursos clave frente a pérdidas' },
    { name: 'Nanoconstructores Autónomos', effect: '+35% velocidad de expansión de Reinos' },
    { name: 'Génesis Estructural Inmediata', effect: '+50% velocidad global de producción y obra' },
  ],
  'linea-9-fortaleza': [
    { name: 'Anclaje Neural Básico', effect: '+10% resistencia a desconexión y retroceso' },
    { name: 'Aura de Cohesión de Grupo', effect: '+8% defensa para aliados cercanos' },
    { name: 'Blindaje Psiónico de Bóveda', effect: '+15% firmeza moral en diálogos diplomáticos' },
    { name: 'Estabilizadores de Campo Local', effect: '+15% recuperación de aura tras combate' },
    { name: 'Estandarte de Resistencia Bancaria', effect: '+20% defensa de guarnición en Reino' },
    { name: 'Sincronía de Enjambre Aliado', effect: '+12% poder cuando hay ≥3 aliados en sector' },
    { name: 'Protocolo Fénix', effect: 'Reactiva nodos caídos con 45% HP y pulso protector' },
    { name: 'Reclusión Cuántica', effect: '-25% daño recibido dentro del cordón de muros del Reino' },
    { name: 'Égida de Soberanía', effect: '+40% resistencia del cordón de muros' },
    { name: 'Inmortalidad de la Matriz', effect: 'Regeneración continua y resiliencia suprema del aura' },
  ],
  'linea-10-comercio': [
    { name: 'Estandarización de Pesos y Cartas', effect: '+10% ganancia en operaciones de Mercado' },
    { name: 'Tratado de Libre Tránsito', effect: '+15% velocidad de comerciantes y caravanas' },
    { name: 'Reducción de Aranceles Bancarios', effect: 'Reduce comisión de Mercado en un 40%' },
    { name: 'Oratoria y Persuasión de Cartas', effect: '+1 afinidad base en todos los diálogos' },
    { name: 'Contratos a Futuro (7 días)', effect: 'Habilita predicción de precios 7d y contratos premium' },
    { name: 'Diplomacia de Alto Nivel', effect: 'Acelera la formación de alianzas y Reinos' },
    { name: 'Embajada de Piara', effect: 'Desbloquea rango Embajada: +Fama/min y revela aliados' },
    { name: 'Rutas Comerciales Transfronterizas', effect: '+30% flujo de recursos entre Bancos y Reinos' },
    { name: 'Emporio del Vacío', effect: '+40% generación de Fama y descuentos en Mercado' },
    { name: 'Hegemonía Económica Global', effect: '+50% Fama total y cero comisión bancaria' },
  ],
};

function computeTechCost(lineNumber: number, level: number): Tech100Cost {
  const scale = level * level * 8;
  return {
    auQ: Math.round(20 + level * 18 + scale * 0.4),
    cry: Math.round(10 + level * 12 + (lineNumber <= 5 ? scale * 0.25 : scale * 0.15)),
    dia: level >= 3 ? Math.round((level - 2) * 14 + scale * 0.18) : 0,
    ori: level >= 4 ? Math.round((level - 3) * 12 + scale * 0.16) : 0,
    eo: level >= 2 ? Math.round((level - 1) * 11 + scale * 0.2) : 0,
    ng: level >= 5 ? Math.round((level - 4) * 10 + scale * 0.14) : 0,
    conoc: Math.max(1, Math.ceil(level * 0.8)),
  };
}

export const TECH_100_CATALOG: Tech100Spec[] = TECH_LINES.flatMap((line) => {
  const defs = TECH_100_DEFINITIONS[line.id];
  return defs.map((def, idx) => {
    const level = idx + 1;
    return {
      id: `${line.id}-${level}`,
      lineId: line.id,
      lineNumber: line.lineNumber,
      level,
      roman: ROMAN_LEVELS[idx],
      name: def.name,
      effect: def.effect,
      cost: computeTechCost(line.lineNumber, level),
    };
  });
});

export type TechLevelsMap = Record<TechLineId, number>;

export const INITIAL_TECH_LEVELS: TechLevelsMap = {
  'linea-1-recoleccion': 0,
  'linea-2-velocidad': 0,
  'linea-3-fuerza': 0,
  'linea-4-armamento': 0,
  'linea-5-blindaje': 0,
  'linea-6-estudios': 0,
  'linea-7-eficiencia': 0,
  'linea-8-produccion': 0,
  'linea-9-fortaleza': 0,
  'linea-10-comercio': 0,
};

export interface ScientificWeaponSpec {
  tier: number; // 1..10 corresponding to Linea 4 level
  name: string;
  bonusDamage: number;
  craftCostOri: number;
  craftCostEo: number;
  accentCss: string;
}

export const SCIENTIFIC_WEAPONS: ScientificWeaponSpec[] = [
  { tier: 1, name: 'Cañón de Grafeno Mk-I', bonusDamage: 6, craftCostOri: 12, craftCostEo: 14, accentCss: '#94a3b8' },
  { tier: 2, name: 'Rifle "Centella"', bonusDamage: 10, craftCostOri: 16, craftCostEo: 18, accentCss: '#38bdf8' },
  { tier: 3, name: 'Torreta Gamma', bonusDamage: 15, craftCostOri: 22, craftCostEo: 24, accentCss: '#4ade80' },
  { tier: 4, name: 'Enjambre Quimera', bonusDamage: 20, craftCostOri: 28, craftCostEo: 30, accentCss: '#fbbf24' },
  { tier: 5, name: 'Plasma PPT-7', bonusDamage: 26, craftCostOri: 35, craftCostEo: 38, accentCss: '#f97316' },
  { tier: 6, name: 'Microsingularidad', bonusDamage: 33, craftCostOri: 42, craftCostEo: 45, accentCss: '#c084fc' },
  { tier: 7, name: 'Guadaña Sónica', bonusDamage: 41, craftCostOri: 50, craftCostEo: 52, accentCss: '#22d3ee' },
  { tier: 8, name: 'Escudo-Ariete MK-III', bonusDamage: 50, craftCostOri: 60, craftCostEo: 60, accentCss: '#60a5fa' },
  { tier: 9, name: 'Singularidad Enana', bonusDamage: 62, craftCostOri: 72, craftCostEo: 75, accentCss: '#fb7185' },
  { tier: 10, name: 'Disruptor de Matriz', bonusDamage: 78, craftCostOri: 90, craftCostEo: 95, accentCss: '#f43f5e' },
];

export interface ArmorTierVisualSpec {
  tier: number; // 0..10
  name: string;
  hpBonusMul: number;
  colorHex: number;
  emissiveHex: number;
  emissiveIntensity: number;
  accentCss: string;
}

export const ARMOR_TIERS: ArmorTierVisualSpec[] = [
  { tier: 0, name: 'Estándar', hpBonusMul: 1.0, colorHex: 0x334155, emissiveHex: 0x000000, emissiveIntensity: 0, accentCss: '#94a3b8' },
  { tier: 1, name: 'Acero Vanguardia', hpBonusMul: 1.08, colorHex: 0x64748b, emissiveHex: 0x0ea5e9, emissiveIntensity: 0.12, accentCss: '#cbd5e1' },
  { tier: 2, name: 'Acero del Vacío', hpBonusMul: 1.18, colorHex: 0x475569, emissiveHex: 0x38bdf8, emissiveIntensity: 0.22, accentCss: '#7dd3fc' },
  { tier: 3, name: 'Oricalco', hpBonusMul: 1.3, colorHex: 0x14b8a6, emissiveHex: 0x2dd4bf, emissiveIntensity: 0.34, accentCss: '#2dd4bf' },
  { tier: 4, name: 'Oricalco Reforzado', hpBonusMul: 1.44, colorHex: 0x0d9488, emissiveHex: 0xfbbf24, emissiveIntensity: 0.42, accentCss: '#34d399' },
  { tier: 5, name: 'Malla de Grafeno', hpBonusMul: 1.6, colorHex: 0x1e293b, emissiveHex: 0x22d3ee, emissiveIntensity: 0.55, accentCss: '#22d3ee' },
  { tier: 6, name: 'Diamante-Crystalline', hpBonusMul: 1.78, colorHex: 0x38bdf8, emissiveHex: 0x60a5fa, emissiveIntensity: 0.68, accentCss: '#60a5fa' },
  { tier: 7, name: 'Nanocapas Autorep.', hpBonusMul: 1.98, colorHex: 0xa855f7, emissiveHex: 0xc084fc, emissiveIntensity: 0.8, accentCss: '#c084fc' },
  { tier: 8, name: 'Fase Desincronizada', hpBonusMul: 2.2, colorHex: 0x6366f1, emissiveHex: 0x818cf8, emissiveIntensity: 0.95, accentCss: '#818cf8' },
  { tier: 9, name: 'Caparazón Singularidad', hpBonusMul: 2.45, colorHex: 0xf43f5e, emissiveHex: 0xfb7185, emissiveIntensity: 1.15, accentCss: '#fb7185' },
  { tier: 10, name: 'Material Divergente Planck', hpBonusMul: 2.8, colorHex: 0xfef08a, emissiveHex: 0x22d3ee, emissiveIntensity: 1.45, accentCss: '#fef08a' },
];

export interface QuantumComputedBonuses {
  totalUnlockedTech: number;
  gatherMul: number;
  speedMul: number;
  attackMul: number;
  hpMul: number;
  armorTier: number;
  weaponTier: number;
  discoveryRadiusMul: number;
  knowledgeMul: number;
  structureCostMul: number;
  buildSpeedMul: number;
  marketFeeRate: number;
  fameMul: number;
  diplomacyBonus: number;
  wallDefenseMul: number;
  dualFocusUnlocked: boolean;
  revealAllDonesUnlocked: boolean;
  tacticalVisionUnlocked: boolean;
  cargaSubitaUnlocked: boolean;
  colisionadorUnlocked: boolean;
  forjaInstantaneaUnlocked: boolean;
  protocoloFenixUnlocked: boolean;
  reclusionCuanticaUnlocked: boolean;
  embajadaUnlocked: boolean;
  clonBovedaUnlocked: boolean;
}

export function computeQuantumBonuses(
  levels: TechLevelsMap,
  collectedDonIds: string[],
  focus: GatherFocusKey,
  unlockedSpecialSkillIds: string[] = []
): QuantumComputedBonuses {
  let donGather = 0;
  let donSpeed = 0;
  let donAttack = 0;
  let donArmor = 0;
  let donKnow = 0;
  let donFame = 0;
  let donAll = 0;

  for (const id of collectedDonIds) {
    const don = DON_50_CATALOG.find((d) => d.id === id);
    if (!don) continue;
    if (don.bonusType === 'gather') donGather += don.bonusValue;
    else if (don.bonusType === 'speed') donSpeed += don.bonusValue;
    else if (don.bonusType === 'attack') donAttack += don.bonusValue;
    else if (don.bonusType === 'armor') donArmor += don.bonusValue;
    else if (don.bonusType === 'knowledge') donKnow += don.bonusValue;
    else if (don.bonusType === 'fame') donFame += don.bonusValue;
    else if (don.bonusType === 'all') donAll += don.bonusValue;
  }

  let skillAttack = 0;
  let skillHp = 0;
  let skillSpeed = 0;
  let skillGather = 0;
  for (const skId of unlockedSpecialSkillIds) {
    if (skId === 'furia-cuantica') skillAttack += 0.35;
    else if (skId === 'escudo-egida') skillHp += 0.4;
    else if (skId === 'vanguardia-critica') skillAttack += 0.28;
    else if (skId === 'soberania-dimensional') {
      skillSpeed += 0.25;
      skillGather += 0.5;
    } else if (skId === 'sintonizador-regenerativo') {
      skillHp += 0.22;
    }
  }

  const l1 = levels['linea-1-recoleccion'];
  const l2 = levels['linea-2-velocidad'];
  const l3 = levels['linea-3-fuerza'];
  const l4 = levels['linea-4-armamento'];
  const l5 = levels['linea-5-blindaje'];
  const l6 = levels['linea-6-estudios'];
  const l7 = levels['linea-7-eficiencia'];
  const l8 = levels['linea-8-produccion'];
  const l9 = levels['linea-9-fortaleza'];
  const l10 = levels['linea-10-comercio'];

  const donPotency = l6 >= 9 ? 1.25 : 1.0;
  const balancedBonus = l1 >= 9 && focus === 'equilibrado' ? 0.15 : 0;
  const omegaBonus = l1 >= 10 ? 0.2 : 0;

  const totalUnlockedTech = l1 + l2 + l3 + l4 + l5 + l6 + l7 + l8 + l9 + l10;
  const gatherMul =
    1 + l1 * 0.06 + balancedBonus + omegaBonus + (donGather + donAll) * donPotency + skillGather;
  const speedMul = 1 + l2 * 0.065 + (donSpeed + donAll) * donPotency + skillSpeed;
  const attackMul = 1 + l3 * 0.08 + l4 * 0.04 + (donAttack + donAll) * donPotency + skillAttack;
  const armorSpec = ARMOR_TIERS[Math.min(10, l5)];
  const hpMul = armorSpec.hpBonusMul + (donArmor + donAll) * donPotency + skillHp;

  return {
    totalUnlockedTech,
    gatherMul,
    speedMul,
    attackMul,
    hpMul,
    armorTier: l5,
    weaponTier: l4,
    discoveryRadiusMul: 1 + (l6 >= 2 ? 0.35 : 0) + (l6 >= 10 ? 0.6 : 0) + donKnow * 0.4,
    knowledgeMul: 1 + l6 * 0.08 + (l6 >= 10 ? 0.4 : 0) + donKnow * donPotency,
    structureCostMul: Math.max(0.55, 1 - l7 * 0.045),
    buildSpeedMul: 1 + l8 * 0.1 + (l8 >= 10 ? 0.5 : 0),
    marketFeeRate: l10 >= 10 ? 0 : Math.max(0.02, 0.12 - l10 * 0.011),
    fameMul: 1 + l10 * 0.1 + (donFame + donAll) * donPotency,
    diplomacyBonus: (l10 >= 4 ? 1 : 0) + (l10 >= 6 ? 1 : 0),
    wallDefenseMul: 1 + l9 * 0.08 + (l9 >= 9 ? 0.4 : 0),
    dualFocusUnlocked: l6 >= 7,
    revealAllDonesUnlocked: l6 >= 5,
    tacticalVisionUnlocked: l6 >= 8,
    cargaSubitaUnlocked: l2 >= 7,
    colisionadorUnlocked: l3 >= 9,
    forjaInstantaneaUnlocked: l8 >= 7,
    protocoloFenixUnlocked: l9 >= 7,
    reclusionCuanticaUnlocked: l9 >= 8,
    embajadaUnlocked: l10 >= 7,
    clonBovedaUnlocked: l8 >= 8,
  };
}

export type DimensionStadiumStyle =
  | 'moderno'
  | 'romano'
  | 'futurista'
  | 'anfiteatro'
  | 'supremo';

export interface DimensionStadiumSpec {
  id: string;
  tier: number; // 1..5
  name: string;
  subtitle: string;
  style: DimensionStadiumStyle;
  x: number;
  z: number;
  accentHex: number;
  accentCss: string;
  guardianName: string;
  guardianTitle: string;
  guardianHp: number;
  guardianAtk: number;
  rewards: {
    auQ: number;
    alimento: number;
    eo: number;
    cry: number;
    dia: number;
    ori: number;
    ng: number;
    madera: number;
    minerales: number;
    conoc: number;
    fama: number;
  };
}

export const STADIUM_ARENAS_CATALOG: DimensionStadiumSpec[] = [
  {
    id: 'estadio-arena-1',
    tier: 1,
    name: 'Estadio 01 · Arena del Flujo',
    subtitle: 'Combate básico · Alimento, Madera, Minerales y Au-Q',
    style: 'moderno',
    x: -210,
    z: 165,
    accentHex: 0x38bdf8,
    accentCss: '#38bdf8',
    guardianName: 'Centinela Alfa',
    guardianTitle: 'Guardián de Primer Circuito',
    guardianHp: 140,
    guardianAtk: 14,
    rewards: {
      auQ: 55,
      alimento: 65,
      eo: 18,
      cry: 18,
      dia: 6,
      ori: 6,
      ng: 4,
      madera: 75,
      minerales: 35,
      conoc: 3,
      fama: 25,
    },
  },
  {
    id: 'estadio-arena-2',
    tier: 2,
    name: 'Estadio 02 · Coliseo de Oricalco',
    subtitle: 'Combate medio · Cristal, Oricalco, Minerales y Au-Q',
    style: 'romano',
    x: 220,
    z: 165,
    accentHex: 0xfbbf24,
    accentCss: '#fbbf24',
    guardianName: 'Pretoriano Oricalco',
    guardianTitle: 'Campeón del Travertino',
    guardianHp: 215,
    guardianAtk: 20,
    rewards: {
      auQ: 75,
      alimento: 40,
      eo: 30,
      cry: 52,
      dia: 18,
      ori: 46,
      ng: 14,
      madera: 45,
      minerales: 60,
      conoc: 4,
      fama: 36,
    },
  },
  {
    id: 'estadio-arena-3',
    tier: 3,
    name: 'Estadio 03 · Coliseo Cuántico',
    subtitle: 'Combate táctico · Energía Oscura, Diamante y Cristal',
    style: 'futurista',
    x: -245,
    z: -215,
    accentHex: 0x22d3ee,
    accentCss: '#22d3ee',
    guardianName: 'Ejecutor Taquiónico',
    guardianTitle: 'Maestro de Titanio y Pulso',
    guardianHp: 295,
    guardianAtk: 26,
    rewards: {
      auQ: 95,
      alimento: 45,
      eo: 68,
      cry: 58,
      dia: 62,
      ori: 34,
      ng: 28,
      madera: 40,
      minerales: 45,
      conoc: 6,
      fama: 52,
    },
  },
  {
    id: 'estadio-arena-4',
    tier: 4,
    name: 'Estadio 04 · Anfiteatro del Vacío',
    subtitle: 'Combate avanzado · Nanogeles, Diamante y Oricalco',
    style: 'anfiteatro',
    x: 245,
    z: -215,
    accentHex: 0xc084fc,
    accentCss: '#c084fc',
    guardianName: 'Arconte del Vacío',
    guardianTitle: 'Custodio de Dones Antiguos',
    guardianHp: 390,
    guardianAtk: 33,
    rewards: {
      auQ: 125,
      alimento: 55,
      eo: 72,
      cry: 65,
      dia: 78,
      ori: 74,
      ng: 76,
      madera: 50,
      minerales: 55,
      conoc: 8,
      fama: 72,
    },
  },
  {
    id: 'estadio-arena-5',
    tier: 5,
    name: 'Estadio 05 · Gran Arena Suprema',
    subtitle: 'Élite · Botín masivo de los 9 recursos + Premio Supremo',
    style: 'supremo',
    x: 0,
    z: 335,
    accentHex: 0xf43f5e,
    accentCss: '#fb7185',
    guardianName: 'Campeón Divergente Omega',
    guardianTitle: 'Soberano de Planck',
    guardianHp: 520,
    guardianAtk: 42,
    rewards: {
      auQ: 185,
      alimento: 110,
      eo: 95,
      cry: 95,
      dia: 92,
      ori: 92,
      ng: 88,
      madera: 100,
      minerales: 95,
      conoc: 12,
      fama: 115,
    },
  },
];

// ============================================================================
// HABILIDADES ESPECIALES (COMPRADAS CON DONES DEL VACÍO RECOLECTADOS)
// ============================================================================

export interface SpecialDonAbilitySpec {
  id: string;
  name: string;
  donCost: number;
  accentCss: string;
  effectSummary: string;
}

export const SPECIAL_DON_ABILITIES: SpecialDonAbilitySpec[] = [
  {
    id: 'furia-cuantica',
    name: 'Furia Cuántica de Élite',
    donCost: 2,
    accentCss: '#fb7185',
    effectSummary: '+35% Ataque ofensivo permanente para todos los nodos de tu Reino y duelos en Estadios.',
  },
  {
    id: 'escudo-egida',
    name: 'Égida de Planck',
    donCost: 2,
    accentCss: '#38bdf8',
    effectSummary: '+40% HP máximo para tu Reino y reducción pasiva de daño en arena.',
  },
  {
    id: 'sintonizador-regenerativo',
    name: 'Sintonizador Regenerativo',
    donCost: 3,
    accentCss: '#4ade80',
    effectSummary: '+22% HP máximo y regeneración activa de salud en combate autónomo y Estadios.',
  },
  {
    id: 'vanguardia-critica',
    name: 'Vanguardia Crítica Omega',
    donCost: 4,
    accentCss: '#fbbf24',
    effectSummary: '+28% Ataque base y probabilidad de impacto crítico ×1.75 en Estadios.',
  },
  {
    id: 'soberania-dimensional',
    name: 'Soberanía Dimensional',
    donCost: 5,
    accentCss: '#c084fc',
    effectSummary: '+25% Velocidad de despliegue y +50% rendimiento en capturas y botín.',
  },
];

// ============================================================================
// NODOS DE ÉLITE EN VENTA POR LOS BANCOS (MUNDDI, PAZ, FE) — COSTO ELEVADO
// ============================================================================

export interface BankPurchasableNodeSpec {
  id: string;
  bankId: 'banco-munddi' | 'banco-paz' | 'banco-fe';
  bankLabel: string;
  name: string;
  title: string;
  profession: 'guerrero' | 'erudito' | 'herrero' | 'constructor';
  cardNumber: number;
  weaponLevel: number;
  maxHp: number;
  attackPower: number;
  coinCost: number;
  accentCss: string;
  predeterminedSkill: string;
  description: string;
}

export const BANK_PURCHASABLE_NODES: BankPurchasableNodeSpec[] = [
  {
    id: 'bank-node-munddi-titan',
    bankId: 'banco-munddi',
    bankLabel: 'Banco Munddi',
    name: 'Executor Munddi Aureo',
    title: 'Gladiador Mercantil de Bóveda',
    profession: 'guerrero',
    cardNumber: 46,
    weaponLevel: 5,
    maxHp: 390,
    attackPower: 42,
    coinCost: 480,
    accentCss: '#fbbf24',
    predeterminedSkill: 'Impacto Áureo + Doble Acopio Táctico',
    description: 'Viene armado con Cañón de Plasma T5, carta Élite #46 y gran poder ofensivo.',
  },
  {
    id: 'bank-node-paz-custodio',
    bankId: 'banco-paz',
    bankLabel: 'Banco Paz',
    name: 'Custodio Paz Soberano',
    title: 'Campeón Incorruptible de Arena',
    profession: 'guerrero',
    cardNumber: 48,
    weaponLevel: 6,
    maxHp: 460,
    attackPower: 48,
    coinCost: 680,
    accentCss: '#22d3ee',
    predeterminedSkill: 'Escudo de Acuñación Paz + Contraataque Inmortal',
    description: 'Guerrero supremo del Banco Paz con arma T6, resistencia superior y maestría en Estadios.',
  },
  {
    id: 'bank-node-fe-arconte',
    bankId: 'banco-fe',
    bankLabel: 'Banco Fe',
    name: 'Arconte Fe Singularidad',
    title: 'Vanguardia Cuántica Suprema',
    profession: 'guerrero',
    cardNumber: 50,
    weaponLevel: 8,
    maxHp: 580,
    attackPower: 64,
    coinCost: 1150,
    accentCss: '#c084fc',
    predeterminedSkill: 'Golpe Taquiónico + Regeneración de Vacío',
    description: 'Unidad legendaria de Banco Fe (Carta #50, Arma T8). Costo máximo para dominar cualquier Estadio.',
  },
  {
    id: 'bank-node-munddi-sabio',
    bankId: 'banco-munddi',
    bankLabel: 'Banco Munddi',
    name: 'Estratega Munddi Crystalline',
    title: 'Explorador de Dones y Reliquias',
    profession: 'erudito',
    cardNumber: 44,
    weaponLevel: 4,
    maxHp: 310,
    attackPower: 32,
    coinCost: 390,
    accentCss: '#34d399',
    predeterminedSkill: 'Rastreo Reliquia + Sabiduría de Síntesis',
    description: 'Especialista armado con Lanza Láser T4 que localiza Dones y Reliquias a alta velocidad.',
  },
];

// ============================================================================
// SELECCIÓN AUTOMÁTICA DE EQUIPO DE BATALLA POR PREFERENCIAS DEL NODO
// ============================================================================

export type BattleCombatStyle = 'ofensivo' | 'defensivo' | 'veloz' | 'tactico';

export interface NodeBattleLoadout {
  style: BattleCombatStyle;
  styleLabel: string;
  weaponTier: number;
  weaponName: string;
  weaponBonusDamage: number;
  armorKitLabel: string;
  armorMitBonus: number;
  attackCadenceSec: number;
  critChance: number;
  preferenceReason: string;
}

export function selectPreferredBattleLoadout(params: {
  profession: string;
  personalityKey: string;
  preferredResource: ScientificResourceKey;
  weaponLevel: number;
  armorTier: number;
  donesCollected?: number;
}): NodeBattleLoadout {
  const { profession, personalityKey, preferredResource, weaponLevel, armorTier } =
    params;

  let style: BattleCombatStyle = 'tactico';
  if (profession === 'guerrero' || personalityKey === 'estratega') {
    style = personalityKey === 'arquitecto' ? 'defensivo' : 'ofensivo';
  } else if (
    personalityKey === 'explorador' ||
    profession === 'recolector-dones' ||
    profession === 'lenador'
  ) {
    style = 'veloz';
  } else if (
    personalityKey === 'arquitecto' ||
    profession === 'constructor' ||
    profession === 'minero' ||
    profession === 'herrero'
  ) {
    style = 'defensivo';
  }

  const baseTierByProf =
    profession === 'guerrero'
      ? 4
      : profession === 'herrero' || profession === 'erudito'
        ? 3
        : 2;

  const resourceTierBias =
    preferredResource === 'ori' || preferredResource === 'ng'
      ? 2
      : preferredResource === 'dia' || preferredResource === 'eo'
        ? 1
        : 0;

  // Deterministic preference weapon tier (within 1..10, at least what the node already owns)
  const chosenTier = Math.max(
    1,
    Math.min(10, Math.max(weaponLevel, baseTierByProf + resourceTierBias))
  );
  const wSpec =
    SCIENTIFIC_WEAPONS.find((w) => w.tier === chosenTier) ??
    SCIENTIFIC_WEAPONS[0];

  const armorSpec =
    ARMOR_TIERS.find((a) => a.tier === Math.min(10, Math.max(armorTier, chosenTier - 1))) ??
    ARMOR_TIERS[1];

  const styleMap: Record<
    BattleCombatStyle,
    {
      label: string;
      kitSuffix: string;
      mit: number;
      cadence: number;
      crit: number;
    }
  > = {
    ofensivo: {
      label: 'Asalto Ofensivo',
      kitSuffix: 'Núcleo de Impacto',
      mit: 0.06,
      cadence: 1.0,
      crit: 0.24,
    },
    defensivo: {
      label: 'Bastión Defensivo',
      kitSuffix: 'Égida Reforzada',
      mit: 0.2,
      cadence: 1.25,
      crit: 0.12,
    },
    veloz: {
      label: 'Incursión Veloz',
      kitSuffix: 'Malla Ligera',
      mit: 0.1,
      cadence: 0.78,
      crit: 0.28,
    },
    tactico: {
      label: 'Precisión Táctica',
      kitSuffix: 'Matriz Adaptativa',
      mit: 0.14,
      cadence: 1.08,
      crit: 0.2,
    },
  };

  const sMeta = styleMap[style];
  const resSpec = RESOURCE_SPECS.find((r) => r.key === preferredResource);

  return {
    style,
    styleLabel: sMeta.label,
    weaponTier: wSpec.tier,
    weaponName: wSpec.name,
    weaponBonusDamage: wSpec.bonusDamage,
    armorKitLabel: `${armorSpec.name} · ${sMeta.kitSuffix}`,
    armorMitBonus: sMeta.mit + armorSpec.tier * 0.025,
    attackCadenceSec: sMeta.cadence,
    critChance: sMeta.crit,
    preferenceReason: `Prefiere ${wSpec.name} (T${wSpec.tier}) por afinidad a ${resSpec?.shortLabel ?? preferredResource.toUpperCase()} y perfil ${personalityKey}.`,
  };
}




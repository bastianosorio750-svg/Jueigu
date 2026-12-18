export type NodeProfessionKey =
  | 'recolector-dones'
  | 'constructor'
  | 'guerrero'
  | 'herrero'
  | 'lenador'
  | 'minero'
  | 'comerciante'
  | 'erudito';

export interface ProfessionSpec {
  key: NodeProfessionKey;
  label: string;
  shortLabel: string;
  roleRule: string;
  accentHex: number;
  accentCss: string;
}

export const INITIAL_NODE_FOOD = 50;
export const INITIAL_NODE_WOOD = 100;

export const PROFESSION_CATALOG: ProfessionSpec[] = [
  {
    key: 'recolector-dones',
    label: 'Recolector de Dones',
    shortLabel: 'Rec. Dones',
    roleRule: 'Solo busca y recolecta dones luminosos en el mapa.',
    accentHex: 0xfde047,
    accentCss: '#fde047',
  },
  {
    key: 'constructor',
    label: 'Constructor',
    shortLabel: 'Constructor',
    roleRule:
      'Construye Mercado, Equipo y Mejoras de Armas, Recolección Pura y obras (no puede crear Bancos ni sucursales).',
    accentHex: 0x38bdf8,
    accentCss: '#38bdf8',
  },
  {
    key: 'guerrero',
    label: 'Guerrero',
    shortLabel: 'Guerrero',
    roleRule: 'Único oficio capaz de equipar armas, mejorarlas y combatir enemigos.',
    accentHex: 0xf43f5e,
    accentCss: '#fb7185',
  },
  {
    key: 'herrero',
    label: 'Herrero',
    shortLabel: 'Herrero',
    roleRule: 'Forja y mejora armas usando los minerales y madera recolectados.',
    accentHex: 0xf97316,
    accentCss: '#fb923c',
  },
  {
    key: 'lenador',
    label: 'Leñador Forestal',
    shortLabel: 'Leñador',
    roleRule: 'Descubre y corta árboles para obtener madera o fruta.',
    accentHex: 0x22c55e,
    accentCss: '#4ade80',
  },
  {
    key: 'minero',
    label: 'Minero',
    shortLabel: 'Minero',
    roleRule: 'Encuentra minas ocultas y extrae minerales metálicos.',
    accentHex: 0x94a3b8,
    accentCss: '#cbd5e1',
  },
  {
    key: 'comerciante',
    label: 'Comerciante',
    shortLabel: 'Comerciante',
    roleRule: 'Opera Mercados, estandariza rutas y fomenta alianzas comerciales.',
    accentHex: 0x10b981,
    accentCss: '#34d399',
  },
  {
    key: 'erudito',
    label: 'Erudito Científico',
    shortLabel: 'Erudito',
    roleRule: 'Investiga tecnologías de los Bancos y descifra cartas 1–50.',
    accentHex: 0xc084fc,
    accentCss: '#c084fc',
  },
];

export function getProfessionSpec(key: NodeProfessionKey): ProfessionSpec {
  return (
    PROFESSION_CATALOG.find((p) => p.key === key) ?? PROFESSION_CATALOG[0]
  );
}

// =========================================================================
// LAS TRES POTENCIAS BANCARIAS (LORE DE PROYECTO PIARA)
// =========================================================================
export type BankId = 'banco-munddi' | 'banco-paz' | 'banco-fe';

export interface BankSpec {
  id: BankId;
  name: string;
  nature: string;
  philosophy: string;
  accentCss: string;
  accentHex: number;
  passiveSummary: string;
}

export const BANK_CATALOG: BankSpec[] = [
  {
    id: 'banco-munddi',
    name: 'Banco Munddi',
    nature: 'El coloso global, pragmatismo a gran escala y expansión transfronteriza.',
    philosophy:
      'Controla rutas principales, estandariza el valor de los recursos y unifica mercados bajo control centralizado.',
    accentCss: '#22d3ee',
    accentHex: 0x22d3ee,
    passiveSummary: 'Rutas, Logística de Mercado y Descubrimiento del mapa.',
  },
  {
    id: 'banco-paz',
    name: 'Banco Paz',
    nature: 'Los custodios del equilibrio, la retaguardia y la estabilidad sostenible.',
    philosophy:
      'Financia proyectos defensivos, consolidación de asentamientos y pactos de no agresión para resistir crisis.',
    accentCss: '#34d399',
    accentHex: 0x34d399,
    passiveSummary: 'Cimientos, Ahorro Constructivo y Regeneración Sostenible.',
  },
  {
    id: 'banco-fe',
    name: 'Banco Fe',
    nature: 'El motor ideológico, crédito moral y especulación por convicción.',
    philosophy:
      'Respalda operaciones de alto riesgo y cartas de potencial impredecible donde la fe sostiene la economía.',
    accentCss: '#fbbf24',
    accentHex: 0xfbbf24,
    passiveSummary: 'Forja Táctica, Poder de Guerreros y Doctrina Maestra.',
  },
];

export function getBankSpec(bankId: BankId): BankSpec {
  return BANK_CATALOG.find((b) => b.id === bankId) ?? BANK_CATALOG[0];
}

// Cartografía Numérica del 1 al 50 (Proyecto Piara)
export interface CardTierInfo {
  tierName: string;
  rangeLabel: string;
  description: string;
  accentCss: string;
}

export function getCardTierInfo(cardNumber: number): CardTierInfo {
  if (cardNumber <= 10) {
    return {
      tierName: 'Los Cimientos',
      rangeLabel: '1–10',
      description:
        'Base obrera e infraestructura primaria; resiliencia pura sobre el terreno.',
      accentCss: '#94a3b8',
    };
  }
  if (cardNumber <= 25) {
    return {
      tierName: 'Mandos y Especialistas',
      rangeLabel: '11–25',
      description:
        'Capataces, ingenieros de ruta, estrategas de campo y negociadores.',
      accentCss: '#38bdf8',
    };
  }
  return {
    tierName: 'Altas Esferas y Maestras',
    rangeLabel: '26–50',
    description:
      'Soberanos de los bancos y arquitectos que reescriben leyes económicas y vetos.',
    accentCss: '#fbbf24',
  };
}

// =========================================================================
// ESTRUCTURAS PRINCIPALES CONSTRUIBLES POR NODOS Y JUGADORES
// =========================================================================
export type MainStructureKind =
  | 'mercado'
  | 'equipo-mejoras-armas'
  | 'recoleccion-pura';

export interface MainStructureSpec {
  kind: MainStructureKind;
  label: string;
  baseFoodCost: number;
  baseWoodCost: number;
  accentCss: string;
  effectSummary: string;
}

export const MAIN_STRUCTURE_SPECS: MainStructureSpec[] = [
  {
    kind: 'mercado',
    label: 'Mercado',
    baseFoodCost: 50,
    baseWoodCost: 100,
    accentCss: '#34d399',
    effectSummary:
      'Estandariza el intercambio comercial, genera alimento y madera y fortalece rutas aliadas.',
  },
  {
    kind: 'equipo-mejoras-armas',
    label: 'Equipo y Mejoras de Armas',
    baseFoodCost: 50,
    baseWoodCost: 100,
    accentCss: '#fb7185',
    effectSummary:
      'Habilita forja avanzada de armas con minerales, subida de nivel bélico y equipamiento de Guerreros.',
  },
  {
    kind: 'recoleccion-pura',
    label: 'Recolección Pura',
    baseFoodCost: 50,
    baseWoodCost: 100,
    accentCss: '#a3e635',
    effectSummary:
      'Centro de acopio puro: +35% rendimiento en tala de árboles, cosecha frutal, minería y recolección de dones.',
  },
];

// =========================================================================
// ESTRUCTURAS INSTITUCIONALES BANCARIAS (NO CONSTRUIBLES POR NODOS NI JUGADORES)
// =========================================================================
export type InstitutionalBankTier =
  | 'banco'
  | 'estructura-banco'
  | 'sucursal'
  | 'embajada-banco';

export type InstitutionalBankKind =
  | 'banco-central-munddi'
  | 'banco-central-paz'
  | 'banco-central-fe'
  | 'estructura-boveda-munddi'
  | 'estructura-custodia-paz'
  | 'estructura-credito-fe'
  | 'sucursal-munddi'
  | 'sucursal-paz'
  | 'sucursal-fe'
  | 'embajada-munddi'
  | 'embajada-paz'
  | 'embajada-fe';

export interface InstitutionalBankSpec {
  kind: InstitutionalBankKind;
  tier: InstitutionalBankTier;
  tierLabel: string;
  bankId: BankId;
  label: string;
  shortLabel: string;
  accentCss: string;
  accentHex: number;
  creatableByNodesOrPlayers: false;
  effectSummary: string;
}

export const INSTITUTIONAL_BANK_SPECS: InstitutionalBankSpec[] = [
  {
    kind: 'banco-central-munddi',
    tier: 'banco',
    tierLabel: 'Banco Central',
    bankId: 'banco-munddi',
    label: 'Banco Central Munddi',
    shortLabel: 'Banco Munddi',
    accentCss: '#22d3ee',
    accentHex: 0x22d3ee,
    creatableByNodesOrPlayers: false,
    effectSummary:
      'Sede soberana del Banco Munddi. Controla las rutas globales de recursos y estandariza los mercados.',
  },
  {
    kind: 'banco-central-paz',
    tier: 'banco',
    tierLabel: 'Banco Central',
    bankId: 'banco-paz',
    label: 'Banco Central Paz',
    shortLabel: 'Banco Paz',
    accentCss: '#34d399',
    accentHex: 0x34d399,
    creatableByNodesOrPlayers: false,
    effectSummary:
      'Sede soberana del Banco Paz. Custodia la estabilidad, los pactos de no agresión y la retaguardia.',
  },
  {
    kind: 'banco-central-fe',
    tier: 'banco',
    tierLabel: 'Banco Central',
    bankId: 'banco-fe',
    label: 'Banco Central Fe',
    shortLabel: 'Banco Fe',
    accentCss: '#fbbf24',
    accentHex: 0xfbbf24,
    creatableByNodesOrPlayers: false,
    effectSummary:
      'Sede soberana del Banco Fe. Respalda el crédito moral, las cartas maestras y operaciones de alto riesgo.',
  },
  {
    kind: 'embajada-munddi',
    tier: 'embajada-banco',
    tierLabel: 'Embajada Bancaria',
    bankId: 'banco-munddi',
    label: 'Embajada Banco Munddi',
    shortLabel: 'Emb. Munddi',
    accentCss: '#22d3ee',
    accentHex: 0x22d3ee,
    creatableByNodesOrPlayers: false,
    effectSummary:
      'Embajada diplomática y comercial del Banco Munddi. Permite consultar el mercado global, rutas activas y liquidez de la red económica.',
  },
  {
    kind: 'embajada-paz',
    tier: 'embajada-banco',
    tierLabel: 'Embajada Bancaria',
    bankId: 'banco-paz',
    label: 'Embajada Banco Paz',
    shortLabel: 'Emb. Paz',
    accentCss: '#34d399',
    accentHex: 0x34d399,
    creatableByNodesOrPlayers: false,
    effectSummary:
      'Embajada diplomática de Banco Paz. Expone datos de estabilidad, reservas de Monedas Paz y tratados del mercado global.',
  },
  {
    kind: 'embajada-fe',
    tier: 'embajada-banco',
    tierLabel: 'Embajada Bancaria',
    bankId: 'banco-fe',
    label: 'Embajada Banco Fe',
    shortLabel: 'Emb. Fe',
    accentCss: '#fbbf24',
    accentHex: 0xfbbf24,
    creatableByNodesOrPlayers: false,
    effectSummary:
      'Embajada diplomática de Banco Fe. Reporta índices especulativos, primas globales y flujo de crédito de la red económica.',
  },
  {
    kind: 'estructura-boveda-munddi',
    tier: 'estructura-banco',
    tierLabel: 'Estructura de Banco',
    bankId: 'banco-munddi',
    label: 'Bóveda Logística Munddi',
    shortLabel: 'Bóveda Munddi',
    accentCss: '#06b6d4',
    accentHex: 0x06b6d4,
    creatableByNodesOrPlayers: false,
    effectSummary:
      'Estructura blindada de reserva y compensación aduanera del Banco Munddi. Inmutable en el terreno.',
  },
  {
    kind: 'estructura-custodia-paz',
    tier: 'estructura-banco',
    tierLabel: 'Estructura de Banco',
    bankId: 'banco-paz',
    label: 'Bastión de Custodia Paz',
    shortLabel: 'Custodia Paz',
    accentCss: '#10b981',
    accentHex: 0x10b981,
    creatableByNodesOrPlayers: false,
    effectSummary:
      'Estructura archivística y defensiva del Banco Paz para resguardo de tratados y estabilidad territorial.',
  },
  {
    kind: 'estructura-credito-fe',
    tier: 'estructura-banco',
    tierLabel: 'Estructura de Banco',
    bankId: 'banco-fe',
    label: 'Torre de Crédito Fe',
    shortLabel: 'Torre Fe',
    accentCss: '#f59e0b',
    accentHex: 0xf59e0b,
    creatableByNodesOrPlayers: false,
    effectSummary:
      'Estructura de emisión fiduciaria y evaluación de cartas 26–50 perteneciente al Banco Fe.',
  },
  {
    kind: 'sucursal-munddi',
    tier: 'sucursal',
    tierLabel: 'Sucursal Bancaria',
    bankId: 'banco-munddi',
    label: 'Sucursal Banco Munddi',
    shortLabel: 'Suc. Munddi',
    accentCss: '#38bdf8',
    accentHex: 0x38bdf8,
    creatableByNodesOrPlayers: false,
    effectSummary:
      'Oficina regional del Banco Munddi que enlaza rutas locales con la red comercial central.',
  },
  {
    kind: 'sucursal-paz',
    tier: 'sucursal',
    tierLabel: 'Sucursal Bancaria',
    bankId: 'banco-paz',
    label: 'Sucursal Banco Paz',
    shortLabel: 'Suc. Paz',
    accentCss: '#4ade80',
    accentHex: 0x4ade80,
    creatableByNodesOrPlayers: false,
    effectSummary:
      'Oficina regional del Banco Paz que asiste acuerdos pacíficos y consolidación de nodos.',
  },
  {
    kind: 'sucursal-fe',
    tier: 'sucursal',
    tierLabel: 'Sucursal Bancaria',
    bankId: 'banco-fe',
    label: 'Sucursal Banco Fe',
    shortLabel: 'Suc. Fe',
    accentCss: '#fcd34d',
    accentHex: 0xfcd34d,
    creatableByNodesOrPlayers: false,
    effectSummary:
      'Oficina regional del Banco Fe que otorga respaldo ideológico y crédito táctico a los nodos.',
  },
];

export function getInstitutionalBankSpec(
  kind: InstitutionalBankKind
): InstitutionalBankSpec {
  return (
    INSTITUTIONAL_BANK_SPECS.find((s) => s.kind === kind) ??
    INSTITUTIONAL_BANK_SPECS[0]
  );
}

export function isInstitutionalBankKind(
  kind: string
): kind is InstitutionalBankKind {
  return INSTITUTIONAL_BANK_SPECS.some((s) => s.kind === kind);
}

// =========================================================================
// TECNOLOGÍAS DE LOS BANCOS (ÁRBOL DE TECNOLOGÍA VISUAL)
// =========================================================================
export type TechAdvanceId =
  | 'cartografia-campo'
  | 'logistica-mercado'
  | 'botanica-intensiva'
  | 'arquitectura-eficiente'
  | 'pacto-estabilidad'
  | 'herramientas-acero'
  | 'forja-avanzada'
  | 'ingenieria-maestra';

export interface TechNodeSpec {
  id: TechAdvanceId;
  bankId: BankId;
  tier: 1 | 2 | 3;
  row: 0 | 1 | 2;
  title: string;
  branchLabel: string;
  costKnowledge: number;
  requires: TechAdvanceId[];
  effectSummary: string;
  accentCss: string;
}

export const TECH_TREE_CATALOG: TechNodeSpec[] = [
  // Row 0: Banco Munddi (Rutas, Descubrimiento & Mercado)
  {
    id: 'cartografia-campo',
    bankId: 'banco-munddi',
    tier: 1,
    row: 0,
    title: 'Cartografía de Rutas',
    branchLabel: 'Banco Munddi',
    costKnowledge: 1,
    requires: [],
    effectSummary: '+60% radio para descubrir árboles, minas y dones ocultos.',
    accentCss: '#22d3ee',
  },
  {
    id: 'logistica-mercado',
    bankId: 'banco-munddi',
    tier: 2,
    row: 0,
    title: 'Logística de Mercado',
    branchLabel: 'Banco Munddi',
    costKnowledge: 2,
    requires: ['cartografia-campo'],
    effectSummary: '+50% rendimiento en Mercados y +25% eficiencia de recolección.',
    accentCss: '#06b6d4',
  },
  {
    id: 'botanica-intensiva',
    bankId: 'banco-munddi',
    tier: 3,
    row: 0,
    title: 'Red Global de Suministro',
    branchLabel: 'Banco Munddi',
    costKnowledge: 3,
    requires: ['logistica-mercado'],
    effectSummary: '+60% madera/fruta por árbol y regeneración 2× en recursos.',
    accentCss: '#38bdf8',
  },

  // Row 1: Banco Paz (Equilibrio, Ahorro Constructivo & Pactos)
  {
    id: 'arquitectura-eficiente',
    bankId: 'banco-paz',
    tier: 1,
    row: 1,
    title: 'Cimientos Sostenibles',
    branchLabel: 'Banco Paz',
    costKnowledge: 1,
    requires: [],
    effectSummary: '-25% costo de estructuras y +25% rapidez de construcción.',
    accentCss: '#34d399',
  },
  {
    id: 'pacto-estabilidad',
    bankId: 'banco-paz',
    tier: 2,
    row: 1,
    title: 'Pacto de No Agresión',
    branchLabel: 'Banco Paz',
    costKnowledge: 2,
    requires: ['arquitectura-eficiente'],
    effectSummary: 'Mejora la diplomacia entre nodos (+alianzas) y +30% defensa.',
    accentCss: '#10b981',
  },

  // Row 2: Banco Fe (Convicción, Forja y Altas Esferas)
  {
    id: 'herramientas-acero',
    bankId: 'banco-fe',
    tier: 1,
    row: 2,
    title: 'Temple de Convicción',
    branchLabel: 'Banco Fe',
    costKnowledge: 1,
    requires: [],
    effectSummary: '+35% eficiencia al talar árboles, cosechar fruta y minar.',
    accentCss: '#fbbf24',
  },
  {
    id: 'forja-avanzada',
    bankId: 'banco-fe',
    tier: 2,
    row: 2,
    title: 'Forja de Alto Riesgo',
    branchLabel: 'Banco Fe',
    costKnowledge: 2,
    requires: ['herramientas-acero'],
    effectSummary: '-35% mineral al forjar armas y +30% poder en Guerreros.',
    accentCss: '#fb923c',
  },
  {
    id: 'ingenieria-maestra',
    bankId: 'banco-fe',
    tier: 3,
    row: 2,
    title: 'Cartas Maestras (26–50)',
    branchLabel: 'Banco Fe',
    costKnowledge: 3,
    requires: ['forja-avanzada', 'pacto-estabilidad'],
    effectSummary: '+50% combate en Guerreros y +45% eficiencia global en obras.',
    accentCss: '#c084fc',
  },
];

export interface TechBonuses {
  gatherEfficiencyMul: number;
  forestBonusMul: number;
  discoveryRadiusMul: number;
  forgingCostMul: number;
  structureCostMul: number;
  marketBonusMul: number;
  combatPowerMul: number;
  buildSpeedMul: number;
  regrowthSpeedMul: number;
  diplomacyAffinityBonus: number;
}

export function computeTechBonuses(
  unlocked: TechAdvanceId[],
  weaponUpgradeLevel = 0
): TechBonuses {
  const has = (id: TechAdvanceId) => unlocked.includes(id);
  const gatherEfficiencyMul =
    1 + (has('herramientas-acero') ? 0.35 : 0) + (has('logistica-mercado') ? 0.25 : 0);
  const forestBonusMul = has('botanica-intensiva') ? 1.6 : 1.0;
  const discoveryRadiusMul = has('cartografia-campo') ? 1.6 : 1.0;
  const forgingCostMul = has('forja-avanzada') ? 0.65 : 1.0;
  const structureCostMul = has('arquitectura-eficiente') ? 0.75 : 1.0;
  const marketBonusMul = has('logistica-mercado') ? 1.5 : 1.0;
  const combatPowerMul =
    1 +
    (has('forja-avanzada') ? 0.3 : 0) +
    (has('ingenieria-maestra') ? 0.5 : 0) +
    weaponUpgradeLevel * 0.25;
  const buildSpeedMul =
    1 + (has('arquitectura-eficiente') ? 0.25 : 0) + (has('ingenieria-maestra') ? 0.45 : 0);
  const regrowthSpeedMul = has('botanica-intensiva') ? 2.0 : 1.0;
  const diplomacyAffinityBonus = has('pacto-estabilidad') ? 1 : 0;

  return {
    gatherEfficiencyMul,
    forestBonusMul,
    discoveryRadiusMul,
    forgingCostMul,
    structureCostMul,
    marketBonusMul,
    combatPowerMul,
    buildSpeedMul,
    regrowthSpeedMul,
    diplomacyAffinityBonus,
  };
}

import { NodeProfessionKey } from './techTree';
import {
  StadiumArcanoCard50,
  getStadiumCard50,
  getNpcPersonalityFromCard,
} from './stadiumCards50';

export type DuelCardSuit = 'ofensiva' | 'defensiva' | 'cuantica' | 'tactica';

export const DIVINE_GIFTS_6 = [
  { id: 'relampago', label: 'Relámpago', summary: 'Rayo divino directo que ignora escudo.' },
  { id: 'arena-viva', label: 'Arena Viva', summary: 'La arena te sana y alza barrera.' },
  { id: 'escudo-solar', label: 'Escudo Solar', summary: 'Protección áurea con reflejo de daño.' },
  { id: 'eco', label: 'Eco', summary: 'Robas carta adicional y ganas +1 Aéter.' },
  { id: 'vinculo', label: 'Vínculo', summary: '+25% poder de ataque por 2 turnos.' },
  { id: 'destino', label: 'Destino', summary: 'Debilita y deja vulnerable al rival.' },
] as const;

export interface DuelCard {
  uid: string;
  templateId: string;
  name: string;
  suit: DuelCardSuit;
  cost: number;
  damage?: number;
  pierceShield?: boolean;
  breakShieldRatio?: number;
  hits?: number;
  shield?: number;
  heal?: number;
  drawCards?: number;
  gainAeter?: number;
  applyBurn?: number;
  applyVulnerableTurns?: number;
  applyWeakenTurns?: number;
  applyAtkBuffTurns?: number;
  applyReflect?: number;
  cleanse?: boolean;
  lifestealRatio?: number;
  executeBonus?: boolean;
  summary: string;
  // Estadio de los 50 official Arcano card metadata
  arcanoNumber?: number;
  arcanoTitle?: string;
  gladiatorClass?: string;
  rarity?: 'normal' | 'legend' | 'divine';
  tag?: string;
  turnsPerRound?: number;
  favor?: number;
  bandRule?: string;
  ability1Title?: string;
  ability2Title?: string;
  palette?: { c1: string; c2: string; g: string; d: string };
  htmlPath?: string;
  isEspejo?: boolean;
  isHermandad?: boolean;
  isDivinoGift?: boolean;
  isFusion16?: boolean;
}

export interface DuelCombatantState {
  hp: number;
  maxHp: number;
  shield: number;
  aeter: number;
  maxAeter: number;
  atkBase: number;
  burnStacks: number;
  vulnerableTurns: number;
  weakenTurns: number;
  atkBuffTurns: number;
  reflectDamage: number;
  favor: number;
  arcanoCard?: StadiumArcanoCard50;
  deck: DuelCard[];
  hand: DuelCard[];
  discard: DuelCard[];
  playedThisTurn: number;
}

export interface CardDuelLogEntry {
  id: string;
  round: number;
  actor: 'ally' | 'enemy' | 'system';
  text: string;
}

export interface CardDuelState {
  round: number;
  phase: 'player-turn' | 'enemy-turn' | 'finished';
  startedAtMs: number;
  cardsPlayedTotal: number;
  ally: DuelCombatantState;
  enemy: DuelCombatantState;
  enemyIntent: DuelCard[];
  lastAllyCard: DuelCard | null;
  lastEnemyCard: DuelCard | null;
  autoPlayEnabled: boolean;
  logEntries: CardDuelLogEntry[];
}

interface CardTemplate {
  id: string;
  name: string;
  suit: DuelCardSuit;
  cost: number;
  atkMul?: number;
  flatDmg?: number;
  pierceShield?: boolean;
  breakShieldRatio?: number;
  hits?: number;
  shieldMul?: number;
  flatShield?: number;
  healMul?: number;
  flatHeal?: number;
  drawCards?: number;
  gainAeter?: number;
  applyBurn?: number;
  applyVulnerableTurns?: number;
  applyWeakenTurns?: number;
  applyAtkBuffTurns?: number;
  applyReflect?: number;
  cleanse?: boolean;
  lifestealRatio?: number;
  executeBonus?: boolean;
  summary: string;
}

const CARD_TEMPLATES: Record<string, CardTemplate> = {
  corte_dimensional: {
    id: 'corte_dimensional',
    name: 'Corte Dimensional',
    suit: 'ofensiva',
    cost: 1,
    atkMul: 1.05,
    flatDmg: 10,
    summary: 'Ataque rápido de apertura sin enfriamiento.',
  },
  embate_campeon: {
    id: 'embate_campeon',
    name: 'Embate del Campeón',
    suit: 'ofensiva',
    cost: 2,
    atkMul: 1.65,
    flatDmg: 24,
    summary: 'Golpe contundente de alto impacto directo.',
  },
  descarga_cientifica: {
    id: 'descarga_cientifica',
    name: 'Descarga Científica',
    suit: 'ofensiva',
    cost: 2,
    atkMul: 1.35,
    flatDmg: 18,
    pierceShield: true,
    summary: 'Ignora el escudo rival e impacta directo a su HP.',
  },
  asalto_escuadra: {
    id: 'asalto_escuadra',
    name: 'Asalto Coordinado',
    suit: 'ofensiva',
    cost: 3,
    atkMul: 0.95,
    flatDmg: 12,
    hits: 2,
    summary: 'Doble impacto consecutivo en un mismo turno.',
  },
  rompebastion: {
    id: 'rompebastion',
    name: 'Rompebastión',
    suit: 'ofensiva',
    cost: 2,
    atkMul: 1.25,
    flatDmg: 16,
    breakShieldRatio: 0.65,
    summary: 'Fractura 65% del escudo enemigo antes de golpear.',
  },
  ejecucion_real: {
    id: 'ejecucion_real',
    name: 'Ejecución Soberana',
    suit: 'ofensiva',
    cost: 3,
    atkMul: 1.85,
    flatDmg: 30,
    executeBonus: true,
    summary: '+45% daño adicional si el rival tiene <45% HP o sin escudo.',
  },
  guardia_cuantica: {
    id: 'guardia_cuantica',
    name: 'Guardia Cuántica',
    suit: 'defensiva',
    cost: 1,
    shieldMul: 1.15,
    flatShield: 22,
    summary: 'Erige una barrera defensiva eficiente.',
  },
  muro_aeter: {
    id: 'muro_aeter',
    name: 'Muro de Aéter',
    suit: 'defensiva',
    cost: 2,
    shieldMul: 1.55,
    flatShield: 36,
    applyReflect: 18,
    summary: 'Escudo sólido que devuelve 18 de daño al atacante.',
  },
  contraataque_dinamico: {
    id: 'contraataque_dinamico',
    name: 'Contraataque Táctico',
    suit: 'defensiva',
    cost: 2,
    atkMul: 0.95,
    flatDmg: 12,
    shieldMul: 1.1,
    flatShield: 24,
    summary: 'Otorga escudo y ejecuta un golpe de respuesta.',
  },
  bastion_inexpugnable: {
    id: 'bastion_inexpugnable',
    name: 'Bastión Inexpugnable',
    suit: 'defensiva',
    cost: 3,
    shieldMul: 2.1,
    flatShield: 52,
    applyWeakenTurns: 1,
    summary: 'Blindaje masivo y debilita el próximo ataque enemigo (-25%).',
  },
  pulso_vacio: {
    id: 'pulso_vacio',
    name: 'Pulso del Vacío',
    suit: 'cuantica',
    cost: 2,
    atkMul: 1.2,
    flatDmg: 16,
    applyBurn: 14,
    summary: 'Inflige daño y deja Sobrecarga Térmica (+14 daño por turno).',
  },
  sifon_aeter: {
    id: 'sifon_aeter',
    name: 'Sifón de Aéter',
    suit: 'cuantica',
    cost: 1,
    atkMul: 0.7,
    flatDmg: 10,
    gainAeter: 1,
    drawCards: 1,
    summary: 'Drena energía: daño ligero, +1 Aéter y roba 1 carta.',
  },
  flujo_temporal: {
    id: 'flujo_temporal',
    name: 'Flujo Temporal',
    suit: 'cuantica',
    cost: 1,
    gainAeter: 2,
    drawCards: 2,
    summary: 'Acelera la mano: +2 Aéter en este turno y roba 2 cartas.',
  },
  colapsar_escudo: {
    id: 'colapsar_escudo',
    name: 'Colapso Gravitatorio',
    suit: 'cuantica',
    cost: 2,
    atkMul: 1.05,
    flatDmg: 14,
    breakShieldRatio: 0.5,
    applyVulnerableTurns: 2,
    summary: 'Reduce escudo a la mitad y aplica Vulnerable (+25% daño, 2 turnos).',
  },
  relampago_hadrones: {
    id: 'relampago_hadrones',
    name: 'Relámpago de Hadrones',
    suit: 'cuantica',
    cost: 4,
    atkMul: 2.45,
    flatDmg: 45,
    applyWeakenTurns: 2,
    summary: 'Impacto supremo de estadio; debilita al rival 2 turnos.',
  },
  nanogel_regenerativo: {
    id: 'nanogel_regenerativo',
    name: 'Nanogel Regenerativo',
    suit: 'tactica',
    cost: 2,
    healMul: 1.35,
    flatHeal: 36,
    cleanse: true,
    summary: 'Restaura salud del combatiente y purifica quemaduras.',
  },
  arenga_nucleo: {
    id: 'arenga_nucleo',
    name: 'Arenga del Núcleo',
    suit: 'tactica',
    cost: 1,
    applyAtkBuffTurns: 2,
    drawCards: 1,
    summary: '+25% poder de ataque por 2 turnos y roba 1 carta.',
  },
  sintonia_estadio: {
    id: 'sintonia_estadio',
    name: 'Sintonía de Arena',
    suit: 'tactica',
    cost: 2,
    healMul: 0.9,
    flatHeal: 22,
    shieldMul: 0.95,
    flatShield: 24,
    drawCards: 1,
    summary: 'Equilibrio perfecto: cura HP, genera escudo y roba 1 carta.',
  },
  tributo_reliquia: {
    id: 'tributo_reliquia',
    name: 'Tributo de Reliquia',
    suit: 'tactica',
    cost: 3,
    atkMul: 1.75,
    flatDmg: 28,
    lifestealRatio: 0.45,
    summary: 'Ataque de reliquia que absorbe 45% del daño como HP.',
  },
};

function shuffleCards<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function instantiateCard(
  templateId: string,
  atkBase: number,
  weaponTier: number,
  uidPrefix: string,
  index: number
): DuelCard {
  const tpl = CARD_TEMPLATES[templateId] ?? CARD_TEMPLATES.corte_dimensional;
  const tierFactor = 1 + Math.max(0, weaponTier) * 0.04;
  const dmg =
    typeof tpl.atkMul === 'number'
      ? Math.max(
          8,
          Math.round((atkBase * tpl.atkMul + (tpl.flatDmg ?? 0)) * tierFactor)
        )
      : undefined;
  const sh =
    typeof tpl.shieldMul === 'number'
      ? Math.max(
          10,
          Math.round((atkBase * tpl.shieldMul + (tpl.flatShield ?? 0)) * tierFactor)
        )
      : undefined;
  const heal =
    typeof tpl.healMul === 'number'
      ? Math.max(
          14,
          Math.round((atkBase * tpl.healMul + (tpl.flatHeal ?? 0)) * tierFactor)
        )
      : undefined;

  return {
    uid: `${uidPrefix}-${tpl.id}-${index}-${Math.random().toString(36).slice(2, 6)}`,
    templateId: tpl.id,
    name: tpl.name,
    suit: tpl.suit,
    cost: tpl.cost,
    damage: dmg,
    pierceShield: tpl.pierceShield,
    breakShieldRatio: tpl.breakShieldRatio,
    hits: tpl.hits,
    shield: sh,
    heal,
    drawCards: tpl.drawCards,
    gainAeter: tpl.gainAeter,
    applyBurn: tpl.applyBurn,
    applyVulnerableTurns: tpl.applyVulnerableTurns,
    applyWeakenTurns: tpl.applyWeakenTurns,
    applyAtkBuffTurns: tpl.applyAtkBuffTurns,
    applyReflect: tpl.applyReflect,
    cleanse: tpl.cleanse,
    lifestealRatio: tpl.lifestealRatio,
    executeBonus: tpl.executeBonus,
    summary: tpl.summary,
  };
}

function pickArcanoSuit(card: StadiumArcanoCard50): DuelCardSuit {
  if (card.rarity === 'divine') return 'cuantica';
  if (card.tag === 'ESPEJO' || card.root === 5 || card.root === 7) return 'cuantica';
  if (card.root === 2 || card.root === 4 || card.root === 6) return 'defensiva';
  if (card.root === 9 || card.tag === 'COMODÍN') return 'tactica';
  return 'ofensiva';
}

export function instantiateArcanoCard(
  cardNumber: number,
  atkBase: number,
  weaponTier: number,
  uidPrefix: string,
  index: number
): DuelCard {
  const c = getStadiumCard50(cardNumber);
  const tierFactor = 1 + Math.max(0, weaponTier) * 0.04;
  const isEspejo = c.tag === 'ESPEJO' || c.turnsPerRound >= 2;
  const isHermandad = c.number === 27 || c.tag === 'COMODÍN';
  const isDivinoGift = c.number === 7 || (c.rarity === 'divine' && /buscador/i.test(c.title));
  const isFusion16 = c.number >= 1 && c.number <= 6;

  // Map card power band smoothly into balanced duel damage/shield/heal
  const normStr = Math.min(50, Math.max(1, c.strength));
  const cost =
    c.rarity === 'divine'
      ? 3
      : c.rarity === 'legend' || isEspejo
        ? 2
        : normStr >= 32
          ? 3
          : normStr >= 15
            ? 2
            : 1;

  const baseRawDmg = (atkBase * (0.72 + normStr * 0.022) + normStr * 0.85 + c.defense * 0.6) * tierFactor;
  // Espejo exact rule: ×2 turnos por ronda · −40% de daño por ataque (0.6× per hit)
  const damage = isEspejo
    ? Math.max(9, Math.round(baseRawDmg * 0.6))
    : isFusion16
      ? Math.max(10, Math.round(baseRawDmg * 1.15))
      : isHermandad
        ? Math.max(12, Math.round(baseRawDmg * 0.85))
        : Math.max(10, Math.round(baseRawDmg));

  const suit = pickArcanoSuit(c);
  const shield =
    suit === 'defensiva' || c.root === 2 || c.root === 4 || c.root === 6 || isHermandad
      ? Math.max(14, Math.round((c.defense * 3.2 + atkBase * 0.55) * tierFactor))
      : undefined;
  const heal =
    c.root === 9 || isHermandad || isDivinoGift
      ? Math.max(16, Math.round((c.life * 0.55 + c.defense * 1.2) * tierFactor))
      : undefined;

  const abilitySummary = isEspejo
    ? `ESPEJO ×2 golpes (−40% c/u). ${c.ability1Desc}`
    : isHermandad
      ? `COMODÍN (11–29, máx. 50) +${c.favor} Favor. ${c.ability1Desc}`
      : isDivinoGift
        ? `Despierta 1 de 6 Dones Divinos al azar. ${c.ability1Desc}`
        : isFusion16
          ? `FUSIÓN 1–6 (+15% fuerza). ${c.ability1Desc}`
          : `${c.ability1Desc}`;

  return {
    uid: `${uidPrefix}-arc${c.number}-${index}-${Math.random().toString(36).slice(2, 6)}`,
    templateId: `arcano_${c.number}`,
    name: `#${c.number} ${c.title}`,
    suit,
    cost,
    damage: isDivinoGift ? Math.round(damage * 0.8) : damage,
    hits: isEspejo ? 2 : 1,
    shield,
    heal,
    pierceShield: c.rarity === 'divine' || c.root === 8,
    breakShieldRatio: c.root === 4 ? 0.45 : undefined,
    applyBurn: c.root === 3 || c.root === 1 ? Math.max(6, Math.round(normStr * 0.35)) : undefined,
    applyVulnerableTurns: c.root === 7 || c.root === 8 ? 2 : undefined,
    applyWeakenTurns: c.root === 4 || c.root === 2 ? 1 : undefined,
    applyAtkBuffTurns: c.root === 1 || isHermandad ? 2 : undefined,
    applyReflect: c.root === 6 ? Math.max(12, c.defense * 2) : undefined,
    gainAeter: c.root === 5 || isDivinoGift ? 1 : undefined,
    drawCards: c.root === 5 || isHermandad ? 1 : undefined,
    cleanse: c.root === 9,
    lifestealRatio: c.root === 9 ? 0.3 : undefined,
    executeBonus: c.root === 8 || c.rarity === 'legend',
    summary: abilitySummary,
    arcanoNumber: c.number,
    arcanoTitle: c.title,
    gladiatorClass: c.gladiatorClass,
    rarity: c.rarity,
    tag: c.tag,
    turnsPerRound: c.turnsPerRound,
    favor: c.favor,
    bandRule: c.bandRule,
    ability1Title: c.ability1Title,
    ability2Title: c.ability2Title,
    palette: c.palette,
    htmlPath: c.htmlPath,
    isEspejo,
    isHermandad,
    isDivinoGift,
    isFusion16,
  };
}

function buildSignatureArcanoNumbers(
  leadCardNumber: number,
  profession: NodeProfessionKey,
  stadiumTier: number
): number[] {
  const safeLead = Math.max(1, Math.min(50, Math.round(leadCardNumber || 1)));
  const lead = getStadiumCard50(safeLead);
  const picks: number[] = [safeLead, safeLead];

  // Include a Fusion 1–6 card for root synergy
  const fusionPartner = ((lead.root - 1) % 6) + 1;
  picks.push(fusionPartner);

  // Include a Legend Espejo card (11, 22, 33, 44) based on tier
  const espejoPool = [11, 22, 33, 44];
  picks.push(espejoPool[Math.min(espejoPool.length - 1, Math.max(0, stadiumTier - 1))]);

  // Include profession-aligned arcanos from the 50-card universe
  if (profession === 'guerrero' || profession === 'herrero') {
    picks.push(8, 17, 26, 35);
  } else if (profession === 'erudito' || profession === 'constructor') {
    picks.push(7, 16, 25, 44);
  } else if (profession === 'comerciante' || profession === 'recolector-dones') {
    picks.push(27, 20, 29, 38);
  } else {
    picks.push(4, 13, 31, 40);
  }

  // Always offer Hermandad wildcard or Buscador Divino on higher arenas
  if (stadiumTier >= 2) picks.push(27);
  if (stadiumTier >= 3) picks.push(7, 33);

  // Deduplicate keeping two copies of lead
  const uniqueRest = Array.from(new Set(picks.slice(2))).filter((n) => n !== safeLead);
  return [safeLead, safeLead, ...uniqueRest.slice(0, 8)];
}

export function getArenaCardSummary(cardNumber: number) {
  const card = getStadiumCard50(cardNumber);
  const personality = getNpcPersonalityFromCard(cardNumber);
  return { card, personality };
}

function buildDeckTemplateList(
  profession: NodeProfessionKey,
  isSquad: boolean,
  tier: number
): string[] {
  const base: string[] = [
    'corte_dimensional',
    'embate_campeon',
    'guardia_cuantica',
    'muro_aeter',
    'contraataque_dinamico',
    'pulso_vacio',
    'sifon_aeter',
    'flujo_temporal',
    'nanogel_regenerativo',
    'arenga_nucleo',
    'sintonia_estadio',
    'rompebastion',
    'colapsar_escudo',
    'descarga_cientifica',
  ];

  if (profession === 'guerrero' || profession === 'herrero') {
    base.push('embate_campeon', 'ejecucion_real', 'bastion_inexpugnable');
  } else if (profession === 'erudito' || profession === 'constructor') {
    base.push('descarga_cientifica', 'pulso_vacio', 'relampago_hadrones');
  } else {
    base.push('sifon_aeter', 'tributo_reliquia', 'contraataque_dinamico');
  }

  if (isSquad) {
    base.push('asalto_escuadra', 'arenga_nucleo');
  } else if (tier >= 3) {
    base.push('relampago_hadrones', 'ejecucion_real');
  }

  return base;
}

function drawFromDeck(
  combatant: DuelCombatantState,
  count: number,
  maxHand = 7
): DuelCombatantState {
  let deck = [...combatant.deck];
  let discard = [...combatant.discard];
  const hand = [...combatant.hand];

  for (let i = 0; i < count; i += 1) {
    if (hand.length >= maxHand) break;
    if (deck.length === 0 && discard.length > 0) {
      deck = shuffleCards(discard);
      discard = [];
    }
    const nextCard = deck.shift();
    if (!nextCard) break;
    hand.push(nextCard);
  }

  return { ...combatant, deck, discard, hand };
}

function selectEnemyIntentCards(
  enemy: DuelCombatantState,
  round: number
): DuelCard[] {
  const usable = enemy.hand.filter((c) => c.cost <= enemy.aeter);
  if (usable.length === 0) return [];
  const chosen: DuelCard[] = [];
  let budget = enemy.aeter;
  const sorted = [...usable].sort((a, b) => {
    const score = (c: DuelCard) => {
      if (enemy.hp < enemy.maxHp * 0.45 && (c.heal || c.shield)) return 100 + c.cost * 10;
      if (round % 3 === 0 && c.suit === 'cuantica') return 80 + c.cost * 8;
      return (c.damage ?? 0) + (c.shield ?? 0) * 0.8 + c.cost * 12;
    };
    return score(b) - score(a);
  });

  for (const card of sorted) {
    if (chosen.length >= 3) break;
    if (card.cost <= budget) {
      chosen.push(card);
      budget -= card.cost;
    }
  }
  return chosen;
}

export function createInitialCardDuelState(params: {
  allyMaxHp: number;
  allyAtk: number;
  enemyMaxHp: number;
  enemyAtk: number;
  allyProfession: NodeProfessionKey;
  weaponTier: number;
  stadiumTier: number;
  isSquad: boolean;
  championName: string;
  enemyName: string;
  allyCardNumber?: number;
  enemyCardNumber?: number;
}): CardDuelState {
  const allyArcanoNum = params.allyCardNumber ?? Math.min(50, Math.max(1, params.stadiumTier * 7));
  const enemyArcanoNum = params.enemyCardNumber ?? Math.min(50, Math.max(1, params.stadiumTier * 11));
  const allyArcano = getStadiumCard50(allyArcanoNum);
  const enemyArcano = getStadiumCard50(enemyArcanoNum);

  const extendedAllyHp = Math.max(520, Math.round(params.allyMaxHp * 2.65 + allyArcano.life * 1.4));
  const extendedEnemyHp = Math.max(560, Math.round(params.enemyMaxHp * 2.65 + enemyArcano.life * 1.4));

  const allyTemplates = buildDeckTemplateList(
    params.allyProfession,
    params.isSquad,
    params.stadiumTier
  );
  const enemyTemplates = buildDeckTemplateList(
    'guerrero',
    params.isSquad,
    params.stadiumTier
  );

  const allyArcanoCards = buildSignatureArcanoNumbers(
    allyArcanoNum,
    params.allyProfession,
    params.stadiumTier
  ).map((num, idx) =>
    instantiateArcanoCard(num, params.allyAtk, params.weaponTier, 'ally', idx)
  );
  const enemyArcanoCards = buildSignatureArcanoNumbers(
    enemyArcanoNum,
    'guerrero',
    params.stadiumTier
  ).map((num, idx) =>
    instantiateArcanoCard(num, params.enemyAtk, params.stadiumTier, 'enemy', idx)
  );

  const allyDeck = shuffleCards([
    ...allyArcanoCards,
    ...allyTemplates.map((tid, idx) =>
      instantiateCard(tid, params.allyAtk, params.weaponTier, 'ally', idx)
    ),
  ]);
  const enemyDeck = shuffleCards([
    ...enemyArcanoCards,
    ...enemyTemplates.map((tid, idx) =>
      instantiateCard(tid, params.enemyAtk, params.stadiumTier, 'enemy', idx)
    ),
  ]);

  const startMaxAeter = params.isSquad ? 4 : 3;

  let allyState: DuelCombatantState = {
    hp: extendedAllyHp,
    maxHp: extendedAllyHp,
    shield: allyArcano.defense * 3,
    aeter: startMaxAeter,
    maxAeter: startMaxAeter,
    atkBase: params.allyAtk,
    burnStacks: 0,
    vulnerableTurns: 0,
    weakenTurns: 0,
    atkBuffTurns: 0,
    reflectDamage: 0,
    favor: allyArcano.favor,
    arcanoCard: allyArcano,
    deck: allyDeck,
    hand: [],
    discard: [],
    playedThisTurn: 0,
  };
  allyState = drawFromDeck(allyState, 5);

  let enemyState: DuelCombatantState = {
    hp: extendedEnemyHp,
    maxHp: extendedEnemyHp,
    shield: enemyArcano.defense * 3,
    aeter: startMaxAeter,
    maxAeter: startMaxAeter,
    atkBase: params.enemyAtk,
    burnStacks: 0,
    vulnerableTurns: 0,
    weakenTurns: 0,
    atkBuffTurns: 0,
    reflectDamage: 0,
    favor: enemyArcano.favor,
    arcanoCard: enemyArcano,
    deck: enemyDeck,
    hand: [],
    discard: [],
    playedThisTurn: 0,
  };
  enemyState = drawFromDeck(enemyState, 5);

  const enemyIntent = selectEnemyIntentCards(enemyState, 1);

  return {
    round: 1,
    phase: 'player-turn',
    startedAtMs: Date.now(),
    cardsPlayedTotal: 0,
    ally: allyState,
    enemy: enemyState,
    enemyIntent,
    lastAllyCard: null,
    lastEnemyCard: null,
    autoPlayEnabled: false,
    logEntries: [
      {
        id: `log-init-${Date.now()}`,
        round: 1,
        actor: 'system',
        text: `Estadio de los 50: ${params.championName} [${allyArcano.title} · ${allyArcano.gladiatorClass}] vs ${params.enemyName} [${enemyArcano.title} · ${enemyArcano.gladiatorClass}].`,
      },
    ],
  };
}

export function getDuelPhaseLabel(round: number): {
  title: string;
  momentumBonusPct: number;
} {
  if (round <= 4) {
    return { title: 'Fase I · Apertura Estratégica', momentumBonusPct: 0 };
  }
  if (round <= 8) {
    return { title: 'Fase II · Escalada Táctica', momentumBonusPct: 15 };
  }
  if (round <= 12) {
    return { title: 'Fase III · Dominio del Coliseo', momentumBonusPct: 30 };
  }
  return { title: 'Fase IV · Clímax Soberano', momentumBonusPct: 50 };
}

export function resolveCardPlay(params: {
  duel: CardDuelState;
  actor: 'ally' | 'enemy';
  cardUid: string;
  actorName: string;
  targetName: string;
}): {
  nextDuel: CardDuelState;
  dealtDamage: number;
  summaryLine: string;
} {
  const { duel, actor, cardUid, actorName, targetName } = params;
  const source = actor === 'ally' ? { ...duel.ally } : { ...duel.enemy };
  const target = actor === 'ally' ? { ...duel.enemy } : { ...duel.ally };

  const cardIdx = source.hand.findIndex((c) => c.uid === cardUid);
  if (cardIdx < 0) {
    return { nextDuel: duel, dealtDamage: 0, summaryLine: '' };
  }
  const card = source.hand[cardIdx];
  if (card.cost > source.aeter) {
    return { nextDuel: duel, dealtDamage: 0, summaryLine: '' };
  }

  source.aeter -= card.cost;
  source.hand = source.hand.filter((c) => c.uid !== cardUid);
  source.discard = [...source.discard, card];
  source.playedThisTurn += 1;

  const phaseMeta = getDuelPhaseLabel(duel.round);
  const momentumMul = 1 + phaseMeta.momentumBonusPct / 100;
  const atkBuffMul = source.atkBuffTurns > 0 ? 1.25 : 1.0;
  const weakenMul = source.weakenTurns > 0 ? 0.75 : 1.0;
  const vulnMul = target.vulnerableTurns > 0 ? 1.25 : 1.0;

  let totalHpDamage = 0;
  const notes: string[] = [];

  if (card.breakShieldRatio && target.shield > 0) {
    const broken = Math.ceil(target.shield * card.breakShieldRatio);
    target.shield = Math.max(0, target.shield - broken);
    notes.push(`-${broken} escudo rival`);
  }

  if (typeof card.damage === 'number' && card.damage > 0) {
    const hits = card.hits ?? 1;
    let execMul = 1.0;
    if (
      card.executeBonus &&
      (target.hp < target.maxHp * 0.45 || target.shield <= 0)
    ) {
      execMul = 1.45;
      notes.push('Ejecución +45%');
    }

    for (let h = 0; h < hits; h += 1) {
      const raw = Math.max(
        4,
        Math.round(card.damage * momentumMul * atkBuffMul * weakenMul * vulnMul * execMul)
      );
      if (card.pierceShield) {
        target.hp = Math.max(0, target.hp - raw);
        totalHpDamage += raw;
      } else {
        const absorbed = Math.min(target.shield, raw);
        target.shield -= absorbed;
        const leftover = raw - absorbed;
        target.hp = Math.max(0, target.hp - leftover);
        totalHpDamage += leftover;
        if (absorbed > 0 && leftover === 0) {
          notes.push(`absorbido (${absorbed})`);
        }
      }
    }

    if (target.reflectDamage > 0 && totalHpDamage > 0) {
      const reflected = Math.min(source.hp, target.reflectDamage);
      source.hp = Math.max(0, source.hp - reflected);
      notes.push(`reflejo -${reflected} HP`);
    }
  }

  if (typeof card.shield === 'number' && card.shield > 0) {
    source.shield += card.shield;
    notes.push(`+${card.shield} escudo`);
  }

  if (typeof card.heal === 'number' && card.heal > 0) {
    const healed = Math.min(source.maxHp - source.hp, card.heal);
    source.hp += healed;
    if (healed > 0) notes.push(`+${healed} HP`);
  }

  if (card.lifestealRatio && totalHpDamage > 0) {
    const drained = Math.min(
      source.maxHp - source.hp,
      Math.round(totalHpDamage * card.lifestealRatio)
    );
    source.hp += drained;
    if (drained > 0) notes.push(`+${drained} robo vida`);
  }

  if (card.cleanse && source.burnStacks > 0) {
    source.burnStacks = 0;
    notes.push('purificado');
  }

  if (card.applyBurn) {
    target.burnStacks += card.applyBurn;
    notes.push(`+${card.applyBurn} sobrecarga`);
  }

  if (card.applyVulnerableTurns) {
    target.vulnerableTurns = Math.max(
      target.vulnerableTurns,
      card.applyVulnerableTurns
    );
    notes.push('vulnerable');
  }

  if (card.applyWeakenTurns) {
    target.weakenTurns = Math.max(target.weakenTurns, card.applyWeakenTurns);
    notes.push('debilitado');
  }

  if (card.applyAtkBuffTurns) {
    source.atkBuffTurns = Math.max(source.atkBuffTurns, card.applyAtkBuffTurns);
    notes.push('+25% ATK');
  }

  if (card.applyReflect) {
    source.reflectDamage = Math.max(source.reflectDamage, card.applyReflect);
  }

  if (card.gainAeter) {
    source.aeter = Math.min(10, source.aeter + card.gainAeter);
    notes.push(`+${card.gainAeter} Aéter`);
  }

  // Favor del Estadio (cards 1–50)
  if (card.favor && card.favor > 0) {
    source.favor = (source.favor ?? 0) + card.favor;
    notes.push(`+${card.favor} Favor`);
  }

  // Official Estadio de los 50 special rules
  if (card.isEspejo) {
    notes.push('Espejo ×2 (−40% c/u)');
  }
  if (card.isFusion16) {
    notes.push('Fusión 1–6');
  }
  if (card.isHermandad) {
    const partner = source.hand.find(
      (c) => c.arcanoNumber && c.arcanoNumber >= 11 && c.arcanoNumber <= 29
    );
    const combinedCap = partner ? Math.min(50, 27 + (partner.arcanoNumber ?? 0)) : 27;
    const bonusShield = combinedCap >= 40 ? 34 : 20;
    source.shield += bonusShield;
    source.favor = (source.favor ?? 0) + 15;
    notes.push(
      partner
        ? `Hermandad+${partner.arcanoNumber}=${combinedCap} (+${bonusShield}E)`
        : `Comodín (+${bonusShield}E)`
    );
  }

  let updatedSource = source;
  if (card.isDivinoGift) {
    const gift = DIVINE_GIFTS_6[Math.floor(Math.random() * DIVINE_GIFTS_6.length)];
    if (gift.id === 'relampago') {
      const bolt = Math.max(24, Math.round(source.atkBase * 1.1));
      target.hp = Math.max(0, target.hp - bolt);
      totalHpDamage += bolt;
      notes.push(`Don Divino: Relámpago (-${bolt} directo)`);
    } else if (gift.id === 'arena-viva') {
      const healAmt = Math.min(updatedSource.maxHp - updatedSource.hp, 48);
      updatedSource.hp += healAmt;
      updatedSource.shield += 28;
      notes.push(`Don Divino: Arena Viva (+${healAmt}HP/+28E)`);
    } else if (gift.id === 'escudo-solar') {
      updatedSource.shield += 44;
      updatedSource.reflectDamage = Math.max(updatedSource.reflectDamage, 22);
      notes.push('Don Divino: Escudo Solar (+44E/Ref.22)');
    } else if (gift.id === 'eco') {
      updatedSource.aeter = Math.min(10, updatedSource.aeter + 1);
      updatedSource = drawFromDeck(updatedSource, 1);
      notes.push('Don Divino: Eco (+1Aé/+1C)');
    } else if (gift.id === 'vinculo') {
      updatedSource.atkBuffTurns = Math.max(updatedSource.atkBuffTurns, 2);
      notes.push('Don Divino: Vínculo (+25% ATK)');
    } else {
      target.weakenTurns = Math.max(target.weakenTurns, 2);
      target.vulnerableTurns = Math.max(target.vulnerableTurns, 2);
      notes.push('Don Divino: Destino (Deb.+Vuln.)');
    }
  }

  if (card.drawCards && card.drawCards > 0) {
    updatedSource = drawFromDeck(updatedSource, card.drawCards);
    notes.push(`+${card.drawCards} carta${card.drawCards > 1 ? 's' : ''}`);
  }

  const dmgPart = totalHpDamage > 0 ? `-${totalHpDamage} HP a ${targetName}` : '';
  const tail = [dmgPart, ...notes].filter(Boolean).join(' · ');
  const summaryLine = `${actorName} jugó [${card.name}]${tail ? `: ${tail}` : ''}.`;

  const logEntry: CardDuelLogEntry = {
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    round: duel.round,
    actor,
    text: summaryLine,
  };

  const nextAlly = actor === 'ally' ? updatedSource : target;
  const nextEnemy = actor === 'ally' ? target : updatedSource;

  const isDone = nextAlly.hp <= 0 || nextEnemy.hp <= 0;

  return {
    dealtDamage: totalHpDamage,
    summaryLine,
    nextDuel: {
      ...duel,
      phase: isDone ? 'finished' : duel.phase,
      cardsPlayedTotal: duel.cardsPlayedTotal + 1,
      ally: nextAlly,
      enemy: nextEnemy,
      enemyIntent:
        actor === 'enemy'
          ? duel.enemyIntent.filter((c) => c.uid !== cardUid)
          : duel.enemyIntent,
      lastAllyCard: actor === 'ally' ? card : duel.lastAllyCard,
      lastEnemyCard: actor === 'enemy' ? card : duel.lastEnemyCard,
      logEntries: [logEntry, ...duel.logEntries].slice(0, 18),
    },
  };
}

export function endPlayerTurnToEnemy(duel: CardDuelState): CardDuelState {
  if (duel.phase !== 'player-turn') return duel;
  let nextEnemy = { ...duel.enemy };
  let enemyDotMsg = '';
  if (nextEnemy.burnStacks > 0) {
    const dot = nextEnemy.burnStacks;
    nextEnemy.hp = Math.max(0, nextEnemy.hp - dot);
    nextEnemy.burnStacks = Math.max(0, Math.floor(nextEnemy.burnStacks * 0.65));
    enemyDotMsg = `Sobrecarga térmica inflige -${dot} HP al rival.`;
  }

  const nextLog = enemyDotMsg
    ? [
        {
          id: `log-dot-e-${Date.now()}`,
          round: duel.round,
          actor: 'system' as const,
          text: enemyDotMsg,
        },
        ...duel.logEntries,
      ].slice(0, 18)
    : duel.logEntries;

  if (nextEnemy.hp <= 0) {
    return {
      ...duel,
      phase: 'finished',
      enemy: nextEnemy,
      logEntries: nextLog,
    };
  }

  // Refresh enemy Aéter and draw cards if enemy hand ran short
  const nextMaxAeter = Math.min(8, nextEnemy.maxAeter + (duel.round % 2 === 0 ? 1 : 0));
  nextEnemy.aeter = nextMaxAeter;
  nextEnemy.maxAeter = nextMaxAeter;
  nextEnemy.reflectDamage = 0;
  nextEnemy.playedThisTurn = 0;
  const intent =
    duel.enemyIntent.length > 0
      ? duel.enemyIntent
      : selectEnemyIntentCards(nextEnemy, duel.round);

  return {
    ...duel,
    phase: 'enemy-turn',
    enemy: nextEnemy,
    enemyIntent: intent,
    logEntries: nextLog,
  };
}

export function advanceToNextPlayerRound(
  duel: CardDuelState,
  isSquad: boolean
): CardDuelState {
  if (duel.ally.hp <= 0 || duel.enemy.hp <= 0) {
    return { ...duel, phase: 'finished' };
  }

  const nextRound = duel.round + 1;
  const maxCap = isSquad ? 9 : 8;
  const nextMaxAeter = Math.min(maxCap, duel.ally.maxAeter + 1);

  let nextAlly: DuelCombatantState = {
    ...duel.ally,
    discard: [...duel.ally.discard, ...duel.ally.hand],
    hand: [],
    aeter: nextMaxAeter,
    maxAeter: nextMaxAeter,
    shield: Math.floor(duel.ally.shield * 0.35),
    reflectDamage: 0,
    vulnerableTurns: Math.max(0, duel.ally.vulnerableTurns - 1),
    weakenTurns: Math.max(0, duel.ally.weakenTurns - 1),
    atkBuffTurns: Math.max(0, duel.ally.atkBuffTurns - 1),
    playedThisTurn: 0,
  };

  let burnNote = '';
  if (nextAlly.burnStacks > 0) {
    const dot = nextAlly.burnStacks;
    nextAlly.hp = Math.max(0, nextAlly.hp - dot);
    nextAlly.burnStacks = Math.max(0, Math.floor(nextAlly.burnStacks * 0.65));
    burnNote = `Sobrecarga inflige -${dot} HP a tu combatiente.`;
  }

  if (nextAlly.hp <= 0) {
    return {
      ...duel,
      round: nextRound,
      phase: 'finished',
      ally: nextAlly,
      logEntries: burnNote
        ? [
            {
              id: `log-dot-a-${Date.now()}`,
              round: nextRound,
              actor: 'system' as const,
              text: burnNote,
            },
            ...duel.logEntries,
          ].slice(0, 18)
        : duel.logEntries,
    };
  }

  nextAlly = drawFromDeck(nextAlly, 5);

  let nextEnemy: DuelCombatantState = {
    ...duel.enemy,
    discard: [...duel.enemy.discard, ...duel.enemy.hand],
    hand: [],
    aeter: nextMaxAeter,
    maxAeter: nextMaxAeter,
    shield: Math.floor(duel.enemy.shield * 0.35),
    vulnerableTurns: Math.max(0, duel.enemy.vulnerableTurns - 1),
    weakenTurns: Math.max(0, duel.enemy.weakenTurns - 1),
    atkBuffTurns: Math.max(0, duel.enemy.atkBuffTurns - 1),
    playedThisTurn: 0,
  };
  nextEnemy = drawFromDeck(nextEnemy, 5);
  const nextIntent = selectEnemyIntentCards(nextEnemy, nextRound);

  const roundLog: CardDuelLogEntry = {
    id: `log-rnd-${nextRound}-${Date.now()}`,
    round: nextRound,
    actor: 'system',
    text: `Ronda ${nextRound} (${getDuelPhaseLabel(nextRound).title}) · ${nextMaxAeter} Aéter disponible.${burnNote ? ` ${burnNote}` : ''}`,
  };

  return {
    ...duel,
    round: nextRound,
    phase: 'player-turn',
    ally: nextAlly,
    enemy: nextEnemy,
    enemyIntent: nextIntent,
    logEntries: [roundLog, ...duel.logEntries].slice(0, 18),
  };
}

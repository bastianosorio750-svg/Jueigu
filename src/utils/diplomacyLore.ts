import {
  BankId,
  NodeProfessionKey,
  getBankSpec,
  getCardTierInfo,
  getProfessionSpec,
} from './techTree';

export type DiplomacyVerdict = 'aliado' | 'enemigo';

export interface NodeDiplomacyInput {
  id: string;
  name: string;
  profession: NodeProfessionKey;
  personalityKey: string;
  bankId: BankId;
  cardNumber: number;
  tastes: string[];
  practicalSkills: string[];
}

export interface FreeDialogueOutcome {
  verdict: DiplomacyVerdict;
  lineA: string;
  lineB: string;
  innerThoughtA: string;
  innerThoughtB: string;
  reason: string;
}

export function assignCardNumber(seed: number, profession: NodeProfessionKey): number {
  const frac = seed - Math.floor(seed);
  if (profession === 'erudito' || profession === 'comerciante') {
    return 26 + Math.floor(frac * 25); // 26..50 Altas Esferas
  }
  if (
    profession === 'constructor' ||
    profession === 'herrero' ||
    profession === 'guerrero'
  ) {
    return 11 + Math.floor(frac * 15); // 11..25 Mandos y Especialistas
  }
  return 1 + Math.floor(frac * 10); // 1..10 Los Cimientos
}

export function assignBankId(
  seed: number,
  profession: NodeProfessionKey
): BankId {
  if (profession === 'comerciante' || profession === 'recolector-dones') {
    return seed % 1 < 0.7 ? 'banco-munddi' : 'banco-paz';
  }
  if (profession === 'constructor' || profession === 'lenador' || profession === 'minero') {
    return seed % 1 < 0.65 ? 'banco-paz' : 'banco-munddi';
  }
  return seed % 1 < 0.72 ? 'banco-fe' : 'banco-paz';
}

export function evaluateFreeDialogue(
  a: NodeDiplomacyInput,
  b: NodeDiplomacyInput,
  affinityBonus = 0
): FreeDialogueOutcome {
  const bankA = getBankSpec(a.bankId);
  const bankB = getBankSpec(b.bankId);
  const tierA = getCardTierInfo(a.cardNumber);
  const tierB = getCardTierInfo(b.cardNumber);
  const profA = getProfessionSpec(a.profession);
  const profB = getProfessionSpec(b.profession);

  let score = affinityBonus;
  const reasons: string[] = [];

  if (a.bankId === b.bankId) {
    score += 2;
    reasons.push(`Mismo respaldo (${bankA.name})`);
  } else if (
    (a.bankId === 'banco-munddi' && b.bankId === 'banco-paz') ||
    (a.bankId === 'banco-paz' && b.bankId === 'banco-munddi')
  ) {
    score += 1;
    reasons.push('Rutas Munddi y estabilidad de Banco Paz compatibles');
  } else if (
    (a.bankId === 'banco-fe' && b.bankId === 'banco-munddi') ||
    (a.bankId === 'banco-munddi' && b.bankId === 'banco-fe')
  ) {
    score -= 2;
    reasons.push('Tensión entre riesgo de Banco Fe y control de Banco Munddi');
  } else {
    score -= 1;
    reasons.push('Choque ideológico entre Banco Paz y Banco Fe');
  }

  // Complementary professions
  const pairSet = new Set([a.profession, b.profession]);
  if (
    (pairSet.has('herrero') && pairSet.has('guerrero')) ||
    (pairSet.has('lenador') && pairSet.has('constructor')) ||
    (pairSet.has('minero') && pairSet.has('herrero')) ||
    (pairSet.has('comerciante') && pairSet.has('recolector-dones'))
  ) {
    score += 2;
    reasons.push(`Sinergia directa (${profA.shortLabel} ↔ ${profB.shortLabel})`);
  } else if (a.profession === 'guerrero' && b.profession === 'guerrero' && a.bankId !== b.bankId) {
    score -= 2;
    reasons.push('Rivalidad armada entre facciones');
  }

  // Personality evaluation
  if (
    a.personalityKey === 'pacifico' ||
    b.personalityKey === 'pacifico' ||
    a.personalityKey === 'sociable' ||
    b.personalityKey === 'sociable'
  ) {
    score += 1;
  }
  if (Math.abs(a.cardNumber - b.cardNumber) > 22 && a.bankId !== b.bankId) {
    score -= 1;
    reasons.push(`Brecha de jerarquía (#${a.cardNumber} vs #${b.cardNumber})`);
  }

  const verdict: DiplomacyVerdict = score >= 1 ? 'aliado' : 'enemigo';
  const skillA = a.practicalSkills[0] ?? profA.shortLabel;
  const skillB = b.practicalSkills[0] ?? profB.shortLabel;
  const tasteB = b.tastes[0] ?? tierB.tierName;
  const reason = reasons[0] ?? `${bankA.name} vs ${bankB.name}`;

  if (verdict === 'aliado') {
    const innerThoughtA =
      a.cardNumber >= b.cardNumber
        ? `Su oficio de ${profB.shortLabel} refuerza mi carta #${a.cardNumber}; conviene mantenerlo cerca sin ceder el liderazgo.`
        : `Carta #${b.cardNumber} tiene peso en ${bankB.name}; si cooperamos ahora sumaré ${skillB} a mi favor.`;
    const innerThoughtB =
      a.bankId === b.bankId
        ? `Misma bandera de ${bankB.name}: puedo compartir datos, aunque competiremos por las mejores vetas y dones.`
        : `Aunque pactemos hoy, vigilaré cómo mueve sus recursos ${a.name} en el tablero.`;

    return {
      verdict,
      reason,
      lineA: `Carta #${a.cardNumber} (${bankA.name}): "Nuestros intereses coinciden; te ofrezco ${skillA}. Aliémonos."`,
      lineB: `Carta #${b.cardNumber} (${bankB.name}): "Acepto el pacto. Comparto mi aprecio por ${tasteB}."`,
      innerThoughtA,
      innerThoughtB,
    };
  }

  const innerThoughtA =
    a.profession === 'guerrero'
      ? `Mido su guardia (${tierB.tierName}); en cuanto termine este cruce puedo atacarlo y tomar sus dones.`
      : `Si ${b.name} controla esta zona para ${bankB.name}, me dejará sin recursos; mejor marcar distancia o buscar arma.`;
  const innerThoughtB =
    b.cardNumber > a.cardNumber
      ? `Una carta #${a.cardNumber} no debería frenar mi expansión en ${bankB.name}; pronto lo expulsaré del sector.`
      : `Sabe demasiado de nuestras rutas (${tierA.tierName}); es rival directo y deberé defenderme o atacar primero.`;

  return {
    verdict,
    reason,
    lineA: `Carta #${a.cardNumber} (${bankA.name}): "No confío en la estrategia de ${bankB.name} ni en tu carta #${b.cardNumber}."`,
    lineB: `Carta #${b.cardNumber} (${bankB.name}): "Nuestros bancos disputan el mismo tablero; te considero potencial enemigo."`,
    innerThoughtA,
    innerThoughtB,
  };
}

export interface PiaraLoreSection {
  id: string;
  title: string;
  subtitle: string;
  accentCss: string;
  paragraphs: string[];
  bullets?: { heading: string; text: string }[];
}

export const PIARA_LORE_SECTIONS: PiaraLoreSection[] = [
  {
    id: 'eje-central',
    title: '1. El Eje Central: La Filosofía y el Territorio',
    subtitle: 'Escasez, arquitectura de recursos y memoria en un mismo tablero',
    accentCss: '#22d3ee',
    paragraphs: [
      'El Proyecto Piara no es solo un juego de estrategia, economía o cartas: es un sistema vivo, un tapiz de tensiones donde la supervivencia, el cálculo frío y la memoria colindan en un mismo tablero.',
      'Nace de la necesidad de ordenar el caos en estructuras lógicas, táctiles y profundamente mecánicas, donde cada decisión tiene un peso real sobre el terreno y las fichas. El mundo se sostiene sobre un principio de escasez y arquitectura de recursos; no hay margen para el azar caprichoso.',
    ],
    bullets: [
      {
        heading: 'El Espacio y la Red',
        text: 'El tablero funciona como una retícula tridimensional y táctica donde la expansión no es solo territorial, sino logística. Las rutas, los muros y los puntos de control determinan quién domina el flujo de bienes.',
      },
      {
        heading: 'La Dualidad del Sistema',
        text: 'Por un lado está la crudeza material de la construcción, el peso de los paneles, la resistencia de las estructuras y el esfuerzo sostenido; por el otro, la abstracción matemática del diseño, los contadores, las jerarquías numéricas y la diplomacia de los bancos.',
      },
    ],
  },
  {
    id: 'tres-bancos',
    title: '2. Las Tres Potencias Bancarias (El Motor Económico)',
    subtitle: 'El flujo de poder que sostiene el mundo',
    accentCss: '#fbbf24',
    paragraphs: [
      'Ninguna facción sobrevive sin engranar con el sistema financiero que sostiene el mundo. El flujo de poder se divide y disputa entre tres grandes entidades, cada una con su propia mentalidad, estrategia y tecnologías:',
    ],
    bullets: [
      {
        heading: 'Banco Mundi (Red Territorial Munddi)',
        text: 'Naturaleza: El coloso global, el pragmatismo a gran escala y la expansión transfronteriza. Filosofía: Controla las rutas principales, estandariza el valor de los recursos y busca la unificación de los mercados y datos bajo el Computador Central.',
      },
      {
        heading: 'Banco Paz',
        text: 'Naturaleza: Los custodios del equilibrio, la retaguardia y la estabilidad sostenible. Filosofía: Financia proyectos defensivos, consolidación de asentamientos y pactos de no agresión. Creen que el verdadero poder reside en aguantar los ciclos de crisis sin colapsar.',
      },
      {
        heading: 'Banco Fe',
        text: 'Naturaleza: El motor ideológico, el crédito moral y la especulación basada en la convicción y la influencia invisible. Filosofía: Respaldan operaciones de alto riesgo y cartas de potencial impredecible. Donde los números fríos no cuadran, la fe en un líder o en un proyecto sostiene la economía.',
      },
    ],
  },
  {
    id: 'cartas-1-50',
    title: '3. El Sistema de Cartas y Cartografía Numérica (1 al 50)',
    subtitle: 'Jerarquía de arquetipos y roles en la sociedad',
    accentCss: '#c084fc',
    paragraphs: [
      'El alma operativa de Proyecto Piara se expresa a través de su baraja numerada y sus perfiles de personajes/fichas del 1 al 50, donde cada número no es solo una jerarquía de fuerza, sino un arquetipo con un rol específico dentro de la estructura social, económica o militar:',
    ],
    bullets: [
      {
        heading: 'Los Cimientos (1 al 10)',
        text: 'La base obrera, la infraestructura primaria, los peones que cargan con el peso físico del mundo. Representan la resiliencia pura, la fatiga del trabajo constante y la base sobre la que se construye cualquier estrategia.',
      },
      {
        heading: 'Los Mandos y Especialistas (11 al 25)',
        text: 'Capataces, ingenieros de ruta, estrategas de campo y negociadores de media distancia. Son quienes traducen la directriz de arriba en movimiento real sobre el tablero.',
      },
      {
        heading: 'Las Altas Esferas y Cartas Maestras (26 al 50)',
        text: 'Los soberanos de los bancos, los arquitectos de las grandes leyes económicas y las piezas de cambio de juego absoluto. Poseen habilidades que alteran las reglas de las casillas, reescriben los costes de construcción o imponen vetos diplomáticos.',
      },
    ],
  },
  {
    id: 'dinamicas-estrategia',
    title: '4. Dinámicas de Partida y Estrategia',
    subtitle: 'Lectura milimétrica del tablero y resistencia a las crisis',
    accentCss: '#34d399',
    paragraphs: [
      'Cada nodo en el mundo conversa libremente para descubrir con quién aliarse y quién representa un potencial enemigo según su Banco, su carta numérica (1–50) y su oficio.',
    ],
    bullets: [
      {
        heading: 'El Ritmo',
        text: 'Las partidas exigen una lectura milimétrica del tablero. Un movimiento en falso en la gestión de recursos colapsa la cadena de suministro, obligando a renegociar con los bancos o a sacrificar cartas de la baraja numerada.',
      },
      {
        heading: 'La Tensión',
        text: 'La victoria no se alcanza solo acumulando puntos, sino construyendo un sistema autosostenible que resista las crisis cíclicas impuestas por las fichas de los rivales y las fluctuaciones de los bancos.',
      },
    ],
  },
  {
    id: 'pacto-ecos-libres',
    title: '5. El Pacto de los Ecos y Los Ecos Libres (6.ª Fuerza)',
    subtitle: 'Eco (Aura 7), Kieran y el equilibrio entre poder y libertad',
    accentCss: '#2dd4bf',
    paragraphs: [
      'Tras el despertar de Eco bajo el Árbol Primordial de Serenidad y el cruce del puente por Kieran en Mundi, los habitantes comprendieron que las 5 Potencias Bancarias no tenían el monopolio del futuro.',
      'Bajo El Pacto de los Ecos, tu Reino puede alinearse con Los Ecos Libres (cooperación autónoma y consenso ciudadano) o jurar doctrina ante uno de los Cinco Bancos del Aéter mientras expande carreteras, embajadas y tratados diplomáticos.',
    ],
    bullets: [
      {
        heading: 'Consenso sin Tiranía',
        text: 'Los Ecos Libres integran nodos independientes, rutas de peaje compartidas y acuerdos de paz voluntarios a lo largo de los 40,000 cuadros.',
      },
      {
        heading: 'El Código Fuente',
        text: 'Los 50 Dones del Vacío y las 100 Tecnologías reconstruyen pieza a pieza la armonía perdida de los 100,014 fragmentos de Piara.',
      },
    ],
  },
];

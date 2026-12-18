export type AeterBankKey = 'paz' | 'fe' | 'mundi' | 'serenidad' | 'logos';

export type ConquerorAlignmentId = AeterBankKey | 'ecos-libres';

export interface AlignmentDoctrineSpec {
  id: ConquerorAlignmentId;
  name: string;
  subtitle: string;
  leaderLabel: string;
  colorCss: string;
  doctrineSummary: string;
  bonusesLabel: string;
  speedMul: number;
  attackMul: number;
  defenseMul: number;
  resourceMul: number;
  diplomacyBonus: number;
}

export const CONQUEROR_ALIGNMENTS: AlignmentDoctrineSpec[] = [
  {
    id: 'ecos-libres',
    name: 'Los Ecos Libres (6.ª Fuerza)',
    subtitle: 'El Pacto de los Ecos · Libre Albedrío',
    leaderLabel: 'Eco (Aura 7) & Kieran',
    colorCss: '#34d399',
    doctrineSummary:
      'Coalición descentralizada nacida tras el Pacto de los Ecos. Rechaza la tutela única de los Cinco Bancos: los nodos eligen su destino por consenso libre.',
    bonusesLabel: '+12% Velocidad · +15% Diplomacia · +10% Acopio · +8% Combate',
    speedMul: 1.12,
    attackMul: 1.08,
    defenseMul: 1.08,
    resourceMul: 1.1,
    diplomacyBonus: 1,
  },
  {
    id: 'paz',
    name: 'Doctrina del Banco de la Paz',
    subtitle: 'Torre de Mármol · Orden Absoluto',
    leaderLabel: 'Gobernador Eterno',
    colorCss: '#b0b0c8',
    doctrineSummary:
      'Estructura jerárquica de nueve niveles donde cada ley protege las murallas y fortalece el blindaje defensivo.',
    bonusesLabel: '+22% Defensa en Estadios · +8% Estabilidad Diplomática',
    speedMul: 1.0,
    attackMul: 1.02,
    defenseMul: 1.22,
    resourceMul: 1.05,
    diplomacyBonus: 1,
  },
  {
    id: 'fe',
    name: 'Doctrina del Banco de la Fe',
    subtitle: 'Llama Eterna · Fe Desconfiada',
    leaderLabel: 'Veridian Primero',
    colorCss: '#c070e0',
    doctrineSummary:
      'Convicción absoluta que canaliza la voluntad del Aéter en poder ofensivo devastador dentro de los 40 Estadios.',
    bonusesLabel: '+24% Ataque en Estadios · Golpes de convicción',
    speedMul: 1.04,
    attackMul: 1.24,
    defenseMul: 1.0,
    resourceMul: 1.02,
    diplomacyBonus: 0,
  },
  {
    id: 'mundi',
    name: 'Doctrina de Banco Mundi',
    subtitle: 'Fractal Infinito · Verdad Datos',
    leaderLabel: 'Computador Central',
    colorCss: '#00e5ff',
    doctrineSummary:
      'Optimización logística en los 40,000 cuadros. Maximiza la velocidad de tránsito y la eficiencia de rutas y peajes.',
    bonusesLabel: '+22% Velocidad Global · +10% Cristal y Conocimiento',
    speedMul: 1.22,
    attackMul: 1.04,
    defenseMul: 1.04,
    resourceMul: 1.1,
    diplomacyBonus: 0,
  },
  {
    id: 'serenidad',
    name: 'Doctrina del Banco Serenidad',
    subtitle: 'Árbol Primordial · Aceptación',
    leaderLabel: 'Callista Guardiana',
    colorCss: '#66d988',
    doctrineSummary:
      'Sintonía con el Árbol Primordial que multiplica la regeneración de vitalidad y la armonía diplomática entre reinos.',
    bonusesLabel: '+18% Defensa y Vitalidad · +15% Acopio Sostenible',
    speedMul: 1.06,
    attackMul: 1.04,
    defenseMul: 1.18,
    resourceMul: 1.15,
    diplomacyBonus: 2,
  },
  {
    id: 'logos',
    name: 'Doctrina del Banco de Logos',
    subtitle: 'Símbolo Oscilante · Paradoja Infinita',
    leaderLabel: 'Supremo Lógico',
    colorCss: '#9966dd',
    doctrineSummary:
      'Comprende la naturaleza paradójica del Código Fuente, acelerando la extracción de minerales exóticos y tecnología.',
    bonusesLabel: '+25% Producción de Recursos · +10% Ataque Táctico',
    speedMul: 1.05,
    attackMul: 1.1,
    defenseMul: 1.05,
    resourceMul: 1.25,
    diplomacyBonus: 0,
  },
];

export function getAlignmentDoctrine(
  id: ConquerorAlignmentId
): AlignmentDoctrineSpec {
  return (
    CONQUEROR_ALIGNMENTS.find((a) => a.id === id) ?? CONQUEROR_ALIGNMENTS[0]
  );
}

export interface AeterBankSpec {
  key: AeterBankKey;
  shortCode: string;
  fullName: string;
  colorCss: string;
  colorHex: number;
  desc: string;
  poder: string;
  bonusLabel: string;
  lider: string;
  filosofia: string;
}

export type AeterBankInfluenceMap = Record<
  AeterBankKey,
  { value: number; votes: number }
>;

export const INITIAL_AETER_BANK_INFLUENCE: AeterBankInfluenceMap = {
  paz: { value: 0, votes: 0 },
  fe: { value: 0, votes: 0 },
  mundi: { value: 0, votes: 0 },
  serenidad: { value: 0, votes: 0 },
  logos: { value: 0, votes: 0 },
};

export const AETER_BANKS: AeterBankSpec[] = [
  {
    key: 'paz',
    shortCode: 'PAZ',
    fullName: 'Banco de la Paz',
    colorCss: '#b0b0c8',
    colorHex: 0xb0b0c8,
    desc: 'Torre de nueve niveles en mármol blanco y plata. El Orden perfecto como base de la paz y la continuidad.',
    poder: 'Orden Absoluto',
    bonusLabel: '+20% Defensa imperial y reducción de daño',
    lider: 'Gobernador Eterno',
    filosofia: 'Sin Orden no hay Paz. Sin Paz no hay futuro.',
  },
  {
    key: 'fe',
    shortCode: 'FE',
    fullName: 'Banco de la Fe',
    colorCss: '#c070e0',
    colorHex: 0xc070e0,
    desc: 'Llama eterna violeta que arde sin combustible. La fe en lo incognoscible como fuerza creadora.',
    poder: 'Fe Desconfiada',
    bonusLabel: '+25% Poder ofensivo de nodos y gladiadores',
    lider: 'Veridian Primero',
    filosofia: 'Creer es crear. Dudar es morir.',
  },
  {
    key: 'mundi',
    shortCode: 'MUNDI',
    fullName: 'Banco Mundi',
    colorCss: '#00e5ff',
    colorHex: 0x00e5ff,
    desc: 'Fractal azul infinito que custodia el Código Fuente fragmentado. Todo dato es poder y mapa.',
    poder: 'Verdad Datos',
    bonusLabel: '+15% Velocidad de conquista y rutas del mapa',
    lider: 'Computador Central',
    filosofia: 'Datos = Verdad = Dominio.',
  },
  {
    key: 'serenidad',
    shortCode: 'SER',
    fullName: 'Banco Serenidad',
    colorCss: '#66d988',
    colorHex: 0x66d988,
    desc: 'Custodio del Árbol Primordial anterior a la Convergencia. La aceptación del flujo es el poder más alto.',
    poder: 'Aceptación',
    bonusLabel: '+30% Regeneración de Aura y vitalidad',
    lider: 'Callista Guardiana',
    filosofia: 'Rendirse conscientemente es ganar eternamente.',
  },
  {
    key: 'logos',
    shortCode: 'LOGOS',
    fullName: 'Banco de Logos',
    colorCss: '#9966dd',
    colorHex: 0x9966dd,
    desc: 'Símbolo oscilante entre dos estados imposibles. La contradicción es la llave de la realidad profunda.',
    poder: 'Paradoja Infinita',
    bonusLabel: '+20% Producción de Cristal y recursos científicos',
    lider: 'Supremo Lógico',
    filosofia: 'La contradicción revela. La paradoja libera.',
  },
];

export interface AeterBankBonuses {
  dominantBank: AeterBankKey | null;
  defenseMul: number;
  attackMul: number;
  speedMul: number;
  regenMul: number;
  resourceMul: number;
}

export function computeAeterBankBonuses(
  influence: AeterBankInfluenceMap
): AeterBankBonuses {
  let dominantBank: AeterBankKey | null = null;
  let maxVal = 0;
  for (const b of AETER_BANKS) {
    const val = influence[b.key]?.value ?? 0;
    if (val > maxVal) {
      maxVal = val;
      dominantBank = b.key;
    }
  }

  const pazPct = Math.min(1, (influence.paz?.value ?? 0) / 160);
  const fePct = Math.min(1, (influence.fe?.value ?? 0) / 160);
  const mundiPct = Math.min(1, (influence.mundi?.value ?? 0) / 160);
  const serPct = Math.min(1, (influence.serenidad?.value ?? 0) / 160);
  const logosPct = Math.min(1, (influence.logos?.value ?? 0) / 160);

  return {
    dominantBank,
    defenseMul: 1 + pazPct * 0.14 + (dominantBank === 'paz' ? 0.08 : 0),
    attackMul: 1 + fePct * 0.16 + (dominantBank === 'fe' ? 0.1 : 0),
    speedMul: 1 + mundiPct * 0.12 + (dominantBank === 'mundi' ? 0.08 : 0),
    regenMul: 1 + serPct * 0.2 + (dominantBank === 'serenidad' ? 0.12 : 0),
    resourceMul: 1 + logosPct * 0.14 + (dominantBank === 'logos' ? 0.08 : 0),
  };
}

export interface AeterChronicleInput {
  playerNodesCount: number;
  playerStructuresCount: number;
  sectorsVisited: number;
  ritualsCount: number;
  bankInfluence: AeterBankInfluenceMap;
  stadiumWins: number;
  donesCollected: number;
  conquerorLevel: number;
  builtStructureKinds: string[];
  alignmentId?: ConquerorAlignmentId;
  diplomaticPeaceCount?: number;
}

export interface AeterChronicleSpec {
  id: string;
  name: string;
  desc: string;
  story: string;
  reward: {
    exp: number;
    conoc: number;
    fama: number;
    cry: number;
  };
  check: (s: AeterChronicleInput) => boolean;
}

export const AETER_CHRONICLES: AeterChronicleSpec[] = [
  {
    id: 'capital',
    name: 'La Capital Eterna',
    desc: 'Establece tu presencia inicial en el Núcleo del Aéter.',
    story:
      'En el centro del Aéter, tu Capital brilla junto al Árbol Primordial como el último faro de un mundo roto en 100,014 fragmentos.',
    reward: { exp: 25, conoc: 40, fama: 15, cry: 60 },
    check: (s) => s.sectorsVisited >= 1,
  },
  {
    id: 'primer-paso',
    name: 'El Primer Paso',
    desc: 'Incorpora tu primer nodo o funda tu primera obra en Mi Reino.',
    story:
      'Cuando tu estandarte ondeó por primera vez sobre tierras nuevas, el Aéter contuvo el aliento. Un Conquistador había nacido.',
    reward: { exp: 50, conoc: 80, fama: 35, cry: 100 },
    check: (s) => s.playerNodesCount >= 1 || s.playerStructuresCount >= 1,
  },
  {
    id: 'caminante-aeter',
    name: 'Caminante del Aéter',
    desc: 'Recorre 15 cuadros o sectores distintos del mapa global.',
    story:
      'Tus pasos han trazado nuevas rutas entre los fragmentos. El mapa del Aéter se reescribe con cada desplazamiento tuyo.',
    reward: { exp: 60, conoc: 90, fama: 40, cry: 120 },
    check: (s) => s.sectorsVisited >= 15,
  },
  {
    id: 'cinco-tierras',
    name: 'Señor de Cinco Tierras',
    desc: 'Alcanza 5 estructuras y nodos combinados en tu Reino.',
    story:
      'Cinco estandartes bajo cinco cielos distintos. Los Cinco Bancos pronuncian tu nombre en sus concilios. Tu leyenda crece.',
    reward: { exp: 75, conoc: 120, fama: 60, cry: 160 },
    check: (s) => s.playerNodesCount + s.playerStructuresCount >= 5,
  },
  {
    id: 'diez-tierras',
    name: 'Experto Conquistador',
    desc: 'Expande tu Reino hasta 10 nodos y obras activas.',
    story:
      'Tu imperio se extiende como una red viva sobre los fragmentos de Piara. Los Cinco Bancos ya no pueden ignorarte.',
    reward: { exp: 120, conoc: 220, fama: 110, cry: 280 },
    check: (s) => s.playerNodesCount + s.playerStructuresCount >= 10,
  },
  {
    id: 'eco-ritual',
    name: 'Eco del Ritual',
    desc: 'Ejecuta tu primer Ritual Sagrado del Aéter o invocación.',
    story:
      'La energía fluyó a través de ti hacia los Bancos. Por un instante sentiste la voluntad colectiva de Piara entera.',
    reward: { exp: 45, conoc: 70, fama: 45, cry: 90 },
    check: (s) => s.ritualsCount >= 1,
  },
  {
    id: 'el-despertar-de-eco',
    name: 'El Despertar de Eco (Aura 7)',
    desc: 'Ejecuta 3 Rituales Sagrados o acumula 100 pts totales de influencia.',
    story:
      'Como Eco al manifestar el Aura 7 de Convergencia, demostraste que no todos los Conquistadores aceptan las reglas sin cuestionarlas.',
    reward: { exp: 95, conoc: 170, fama: 110, cry: 220 },
    check: (s) =>
      s.ritualsCount >= 3 ||
      Object.values(s.bankInfluence).reduce((a, b) => a + (b?.value ?? 0), 0) >=
        100,
  },
  {
    id: 'maestro-ritual',
    name: 'Maestro del Ritual',
    desc: 'Completa 5 Rituales Sagrados del Aéter.',
    story:
      'Tu conexión con el Aéter se ha profundizado más allá de lo ordinario. Los oráculos del Consejo te llaman "Eco Viviente".',
    reward: { exp: 110, conoc: 180, fama: 100, cry: 240 },
    check: (s) => s.ritualsCount >= 5,
  },
  {
    id: 'el-puente-de-kieran',
    name: 'El Puente de Kieran',
    desc: 'Firma 1 Tratado de Paz diplomático o enlaza una Carretera con tu Reino.',
    story:
      'Tal como Kieran fue el primer ciudadano en cruzar el puente hacia la libre elección, tus rutas y pactos unen fragmentos distantes.',
    reward: { exp: 85, conoc: 140, fama: 95, cry: 190 },
    check: (s) =>
      (s.diplomaticPeaceCount ?? 0) >= 1 ||
      s.builtStructureKinds.includes('carretera'),
  },
  {
    id: 'pacto-de-los-ecos',
    name: 'El Pacto de los Ecos',
    desc: 'Sella tu doctrina bajo Los Ecos Libres o reúne 3 votos en el Concilio.',
    story:
      'El poder no desapareció: se distribuyó entre ciudadanos que aprendieron a cooperar y elegir con libertad.',
    reward: { exp: 105, conoc: 200, fama: 130, cry: 260 },
    check: (s) =>
      (s.alignmentId === 'ecos-libres' && s.playerNodesCount >= 1) ||
      Object.values(s.bankInfluence).reduce((a, b) => a + (b?.votes ?? 0), 0) >= 3,
  },
  {
    id: 'votante-bancos',
    name: 'Votante de los Bancos',
    desc: 'Emite un voto de influencia a favor de cualquiera de los Cinco Bancos.',
    story:
      'Tu voto resonó en el Aéter, sumándose al coro eterno que decide el destino de las cinco potencias.',
    reward: { exp: 50, conoc: 80, fama: 40, cry: 100 },
    check: (s) => Object.values(s.bankInfluence).some((b) => b.votes > 0),
  },
  {
    id: 'equilibrio-cinco',
    name: 'Equilibrio de los Cinco',
    desc: 'Influye en los cinco Bancos (Paz, Fe, Mundi, Serenidad y Logos).',
    story:
      'Paz, Fe, Mundi, Serenidad y Logos. Todos reconocen tu firma. Eres el único nexo que sostiene su equilibrio.',
    reward: { exp: 200, conoc: 320, fama: 180, cry: 400 },
    check: (s) =>
      AETER_BANKS.every((b) => (s.bankInfluence[b.key]?.votes ?? 0) > 0),
  },
  {
    id: 'campeon-estadio',
    name: 'Campeón del Coliseo',
    desc: 'Obtén tu primera victoria en uno de los 40 Estadios de Combate.',
    story:
      'Bajo los pilares de mármol del Estadio, tu gladiador se alzó victorioso ante la mirada de los Bancos.',
    reward: { exp: 95, conoc: 140, fama: 120, cry: 200 },
    check: (s) => s.stadiumWins >= 1,
  },
  {
    id: 'coleccionista-dones',
    name: 'Custodio de Dones',
    desc: 'Recolecta al menos 5 Dones del Vacío en el mundo.',
    story:
      'Cada Don brilla con fragmentos del Código Fuente anterior a la Gran Convergencia.',
    reward: { exp: 100, conoc: 160, fama: 90, cry: 220 },
    check: (s) => s.donesCollected >= 5,
  },
  {
    id: 'vigia-arbol-primordial',
    name: 'Vigía del Árbol Primordial',
    desc: 'Recolecta 10 Dones del Vacío y alcanza el Nivel 6 de Conquistador.',
    story:
      'Bajo las raíces anteriores a la Convergencia, escuchaste la memoria intacta de Piara antes de dividirse en cielos múltiples.',
    reward: { exp: 150, conoc: 290, fama: 210, cry: 360 },
    check: (s) => s.donesCollected >= 10 && s.conquerorLevel >= 6,
  },
  {
    id: 'ascension-5',
    name: 'Ascensión',
    desc: 'Alcanza el Nivel 5 de Conquistador.',
    story:
      'Tu transformación es evidente. Ya no eres el mismo Conquistador que llegó al Aéter fragmentado. Algo mayor habita en ti.',
    reward: { exp: 0, conoc: 260, fama: 150, cry: 320 },
    check: (s) => s.conquerorLevel >= 5,
  },
  {
    id: 'iluminado-10',
    name: 'Iluminado del Aéter',
    desc: 'Alcanza el Nivel 10 de Conquistador.',
    story:
      'Pocos Conquistadores han llegado tan lejos. Los registros eternos de los Cinco Bancos y de Los Ecos Libres graban tu nombre en oro.',
    reward: { exp: 0, conoc: 500, fama: 350, cry: 650 },
    check: (s) => s.conquerorLevel >= 10,
  },
  {
    id: 'arquitecto-imperial',
    name: 'Arquitecto Imperial',
    desc: 'Construye Mercado, Armería, Recolección Pura y Embajada en tu Reino.',
    story:
      'Tus ingenieros han levantado maravillas inquebrantables. Tus murallas y embajadas desafían al tiempo.',
    reward: { exp: 130, conoc: 240, fama: 140, cry: 300 },
    check: (s) =>
      ['mercado', 'equipo-mejoras-armas', 'recoleccion-pura', 'embajada'].every(
        (k) => s.builtStructureKinds.includes(k)
      ),
  },
];

export interface AeterWorldEventSpec {
  id: string;
  title: string;
  body: string;
  accentCss: string;
  rewardConoc: number;
  rewardCry: number;
  rewardFama: number;
  bonusProdTurns: number;
  preferredBank?: AeterBankKey;
}

export const AETER_WORLD_EVENTS: AeterWorldEventSpec[] = [
  {
    id: 'aurora-dimensional',
    title: 'Aurora Dimensional',
    body: 'Una Aurora de Convergencia ilumina tus dominios: producción científica duplicada temporalmente y +120 Cristal.',
    accentCss: '#22d3ee',
    rewardConoc: 60,
    rewardCry: 120,
    rewardFama: 35,
    bonusProdTurns: 3,
  },
  {
    id: 'mensaje-banco',
    title: 'Enviado de los Bancos',
    body: 'Un emisario de la Red Bancaria entrega un tributo de +140 Conocimiento y refuerza la influencia de Banco Mundi.',
    accentCss: '#fbbf24',
    rewardConoc: 140,
    rewardCry: 90,
    rewardFama: 50,
    bonusProdTurns: 0,
    preferredBank: 'mundi',
  },
  {
    id: 'veta-cristal',
    title: 'Veta de Cristal del Aéter',
    body: 'Tus exploradores descubren un afloramiento puro de Cristal Dimensional: +180 Cristal y +80 Conocimiento.',
    accentCss: '#34d399',
    rewardConoc: 80,
    rewardCry: 180,
    rewardFama: 25,
    bonusProdTurns: 0,
    preferredBank: 'logos',
  },
  {
    id: 'eco-ancestral',
    title: 'Eco Ancestral de Piara',
    body: 'Un Eco de antes de la Convergencia susurra sabiduría olvidada: +110 Conocimiento y fortalece el Banco de la Fe.',
    accentCss: '#c084fc',
    rewardConoc: 110,
    rewardCry: 100,
    rewardFama: 60,
    bonusProdTurns: 0,
    preferredBank: 'fe',
  },
  {
    id: 'brisa-serenidad',
    title: 'Resonancia de Serenidad',
    body: 'Una onda de calma atraviesa los 40,000 cuadros, sanando a las guarniciones y elevando el Banco Serenidad.',
    accentCss: '#66d988',
    rewardConoc: 75,
    rewardCry: 110,
    rewardFama: 45,
    bonusProdTurns: 1,
    preferredBank: 'serenidad',
  },
  {
    id: 'susurro-arbol-primordial',
    title: 'Susurro del Árbol Primordial',
    body: 'Las raíces del Árbol Primordial laten junto al Núcleo: +150 Conocimiento y +130 Cristal para los Ecos que protegen la armonía.',
    accentCss: '#4ade80',
    rewardConoc: 150,
    rewardCry: 130,
    rewardFama: 70,
    bonusProdTurns: 2,
    preferredBank: 'serenidad',
  },
  {
    id: 'asamblea-ecos-libres',
    title: 'Asamblea de los Ecos Libres',
    body: 'Ciudadanos y Conquistadores renuevan el Pacto de los Ecos bajo el estandarte de Eco y Kieran: +125 Conocimiento y +95 Fama.',
    accentCss: '#2dd4bf',
    rewardConoc: 125,
    rewardCry: 140,
    rewardFama: 95,
    bonusProdTurns: 1,
  },
];

export interface PiaraConvergenceChapter {
  id: string;
  title: string;
  accentCss: string;
  text: string;
}

export const PIARA_CONVERGENCE_CHRONICLES: PiaraConvergenceChapter[] = [
  {
    id: 'gran-convergencia',
    title: 'La Gran Convergencia (100,014 Fragmentos)',
    accentCss: '#00e5ff',
    text: 'Hace treinta mil años, el Banco Mundi intentó acceder al Código Fuente —el conjunto de instrucciones que rigen toda la realidad—. El experimento salió mal: una ola de energía dimensional destrozó el planeta Piara en exactamente 100,014 fragmentos flotantes, cada uno con su propio cielo y leyes físicas locales.',
  },
  {
    id: 'cinco-bancos-ideas',
    title: 'Los Cinco Bancos que Sobrevivieron como Ideas',
    accentCss: '#c084fc',
    text: 'Solo cinco instituciones sobrevivieron intactas a la Convergencia porque no existían en piedra, sino en ideas: Paz (Orden Absoluto), Fe (Fe Desconfiada), Mundi (Verdad Datos), Serenidad (Aceptación) y Logos (Paradoja Infinita). Se replicaron en cada fragmento disputándose la lealtad de los Conquistadores.',
  },
  {
    id: 'eco-y-kieran',
    title: 'Eco (Aura 7) y el Primer Discípulo Kieran',
    accentCss: '#34d399',
    text: 'Cuando el joven Conquistador Eco despertó el Aura 7 de Convergencia, demostró que el sistema no era sagrado. Kieran, habitante de Mundi, fue el primero en cruzar el puente hacia él y demostrar que la esperanza de elegir libremente era más poderosa que el miedo de los Bancos.',
  },
  {
    id: 'ecos-libres-sexto-poder',
    title: 'Los Ecos Libres · La Sexta Fuerza',
    accentCss: '#2dd4bf',
    text: 'De la unión de Eco, Kieran y miles de ciudadanos nació la sexta fuerza del Aéter: Los Ecos Libres. Sin banco ni torre única, coordinaron rutas, intercambio de recursos y defensa comunitaria mediante consenso y libre albedrío.',
  },
  {
    id: 'el-pacto-y-el-conquistador',
    title: 'El Pacto de los Ecos y Tu Reinado',
    accentCss: '#fbbf24',
    text: 'Hoy los Cinco Bancos y Los Ecos Libres coexisten bajo El Pacto de los Ecos. En esta Dimensión Única alzas nodos propios, trazas carreteras con peaje, combates en los 40 Estadios y decides qué doctrina guía tu Reino.',
  },
];

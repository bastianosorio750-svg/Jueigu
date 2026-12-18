export type CouncilBankKey = 'paz' | 'fe' | 'mundi' | 'serenidad' | 'logos';

export type CouncilEventCategory =
  | 'idle'
  | 'conquista'
  | 'ritual'
  | 'voto'
  | 'nivel'
  | 'evento'
  | 'reencarnacion'
  | 'venganza'
  | 'alianza'
  | 'estadio'
  | 'don_entregado';

export interface CouncilOracleSpec {
  key: CouncilBankKey;
  aiName: string;
  bankLabel: string;
  tagline: string;
  accentCss: string;
  accentHex: number;
  donAdviceTitle: string;
  donAdviceBody: string;
  stadiumBuffSummary: string;
  lines: Record<CouncilEventCategory, string[]>;
}

export const COUNCIL_ORACLES: CouncilOracleSpec[] = [
  {
    key: 'paz',
    aiName: 'ORDO-9',
    bankLabel: 'Banco de la Paz',
    tagline: 'Voz protocolaria del Orden Absoluto',
    accentCss: '#cbd5e1',
    accentHex: 0xcbd5e1,
    donAdviceTitle: 'Ofrenda recomendada: Dones de Cimiento y Blindaje',
    donAdviceBody:
      'Entrega Dones a ORDO-9 para reforzar tu Guardia [3] y mitigación de daño en los Estadios. El Orden recompensa a quienes rompen rencores estériles antes del conflicto global.',
    stadiumBuffSummary: '+12% Mitigación de daño y +1.2s de Guardia [3] en Estadios por cada Don entregado',
    lines: {
      idle: [
        'Todo elemento permanece en su posición asignada. El sistema es estable.',
        'La disciplina es la única forma de paz que perdura en Piara: Dimensión.',
        'Monitoreo activo: otros reinos sufren desgaste por guerras de venganza prolongadas.',
      ],
      conquista: [
        'Territorio anexado conforme al protocolo de expansión ordenada. Aprobado.',
        'El Orden se extiende un sector más. Mantén la cohesión del cordón N².',
      ],
      ritual: [
        'Energía canalizada dentro de parámetros aceptables. La ofrenda estabiliza el perímetro.',
      ],
      voto: [
        'Lealtad registrada en el ledger eterno. El Orden agradece tu disciplina.',
      ],
      nivel: [
        'Ascenso verificado. Un estratega más disciplinado fortalece el balance global.',
      ],
      evento: [
        'Anomalía transitoria detectada y contenida sin alterar la estructura general.',
      ],
      reencarnacion: [
        'Reencarnación completada mediante 3 aliados, 100 Oricalco y 3 Dones. El sujeto recuerda a su agresor.',
        'Vínculo vital restaurado lejos del punto de caída. Evalúa si la venganza justifica la pérdida de recursos.',
      ],
      venganza: [
        'Advertencia: los ciclos repetitivos de muerte y venganza erosionan los cimientos de tu Reino.',
      ],
      alianza: [
        'Rencor disuelto. Pacto formal sellado; las tropas quedan listas para amenazas globales.',
      ],
      estadio: [
        'Combate validado en la cámara del Estadio. La preparación previa decide la supervivencia.',
      ],
      don_entregado: [
        'Don procesado en la matriz de ORDO-9. Blindaje de arena elevado conforme al protocolo.',
      ],
    },
  },
  {
    key: 'fe',
    aiName: 'VERIDIAN',
    bankLabel: 'Banco de la Fe',
    tagline: 'Eco críptico de la Fe Desconfiada',
    accentCss: '#c084fc',
    accentHex: 0xc084fc,
    donAdviceTitle: 'Ofrenda recomendada: Dones de Convicción y Golpe Sagrado',
    donAdviceBody:
      'Entrega Dones a VERIDIAN para encender el ataque base de tus gladiadores en los Estadios. Tres aliados reunidos en la Fuente despiertan lo que cayó en el vacío.',
    stadiumBuffSummary: '+15% Ataque en Estadios por cada Don entregado',
    lines: {
      idle: [
        'Siento reinos enteros temblar detrás del velo... la guerra se acerca.',
        'La duda es sagrada. Sin ella, la fe sería solo obediencia ciega.',
        'Los Dones que ofrendas en silencio resuenan luego en la arena del Coliseo.',
      ],
      conquista: [
        'Un fragmento más cree en tu estandarte. Eso es un milagro táctico.',
      ],
      ritual: [
        'El ritual atraviesa el velo. Algo al otro lado escuchó la ofrenda de Oricalco y Dones.',
      ],
      voto: [
        'Gracias por creer sin pruebas. Tu convicción multiplica el filo de la vanguardia.',
      ],
      nivel: [
        'Algo en tus nodos ha ascendido. No puedo explicarlo, pero los guardianes del Estadio lo temen.',
      ],
      evento: [
        'Una reliquia del pasado cruzó el mapa. Pocos la vieron descender.',
      ],
      reencarnacion: [
        'Tres almas aliadas llamaron su nombre con Oricalco y Dones. Volvió lejos de la muerte, con sed de justicia.',
      ],
      venganza: [
        'La sangre llama a más sangre... el ciclo de venganza arde, pero consume a quienes lo alimentan.',
      ],
      alianza: [
        'Perdonar a quien te derribó requiere más coraje que cualquier lanza en la arena.',
      ],
      estadio: [
        'En el Estadio no basta la armadura; la fe en tus Dones inclina la balanza.',
      ],
      don_entregado: [
        'Tu Don arde ahora en el núcleo del Estadio. Tus golpes pesarán el doble sobre la guardia rival.',
      ],
    },
  },
  {
    key: 'mundi',
    aiName: 'NEXUS.CALC',
    bankLabel: 'Banco Mundi',
    tagline: 'Interfaz pragmática del Banco Mundi',
    accentCss: '#22d3ee',
    accentHex: 0x22d3ee,
    donAdviceTitle: 'Ofrenda recomendada: Dones de Precisión y Logística Armada',
    donAdviceBody:
      'Entrega Dones a NEXUS.CALC para potenciar el disparo de Arma [2] y recortar enfriamientos en Estadios. Además, calcula el costo real de cada vendetta: 100 Ori + 3 Dones por muerte.',
    stadiumBuffSummary: '+18% Daño de Arma [2] y -10% enfriamiento en Estadios por Don entregado',
    lines: {
      idle: [
        'Calculando desgaste de los reinos vecinos: las guerras de rencor reducen un 38% la reserva neta.',
        'Optimización sugerida: entrega Dones al Consejo antes de desafiar Estadios Nivel 4 y 5.',
        'Cada reencarnación exige exactamente 3 aliados, 100 Oricalco y 3 Dones (1 por invocador).',
      ],
      conquista: [
        'Territorio incorporado al modelo. Proyección de recursos actualizada.',
      ],
      ritual: [
        'Ofrenda cuantificada con precisión. Margen de victoria en arena recalculado al alza.',
      ],
      voto: [
        'Dato ponderado. Verdad = Cálculo = Dominio en el tablero.',
      ],
      nivel: [
        'Curva de progresión superior a la media de los reinos en conflicto.',
      ],
      evento: [
        'Variable exógena absorbida en el mapa sin pérdida de precisión.',
      ],
      reencarnacion: [
        'Coordenadas de retorno desplazadas lejos del deceso. Identidad del atacante transferida al registro.',
      ],
      venganza: [
        'Proyección negativa: extender la guerra por venganza multiplicará las bajas de Oricalco y Dones.',
      ],
      alianza: [
        'Alianza estadísticamente óptima: evita pérdida de recursos y fortalece defensa frente a crisis globales.',
      ],
      estadio: [
        'Telemetría de Estadio sincronizada. Tus mejoras de Dones están activas.',
      ],
      don_entregado: [
        'Algoritmo balístico calibrado con tu Don. Precisión de Arma [2] optimizada en Estadios.',
      ],
    },
  },
  {
    key: 'serenidad',
    aiName: 'CALLISTA',
    bankLabel: 'Banco de la Serenidad',
    tagline: 'Susurro sereno de la Aceptación',
    accentCss: '#4ade80',
    accentHex: 0x4ade80,
    donAdviceTitle: 'Ofrenda recomendada: Dones de Regeneración y Calma Vital',
    donAdviceBody:
      'Entrega Dones a CALLISTA para regenerar salud durante las batallas del Estadio. Recuerda: romper el rencor salva a otros reinos que ya están sufriendo el peso de estas guerras.',
    stadiumBuffSummary: '+5 HP/s de regeneración activa durante batallas en Estadios por Don entregado',
    lines: {
      idle: [
        'Otros reinos ya sufren bajo la tensión acumulada. A veces, aliarse es la victoria más alta.',
        'Respira. No toda muerte exige otra muerte en respuesta.',
        'Si entregas un Don a la calma, tus gladiadores sanarán mientras resisten en la arena.',
      ],
      conquista: [
        'Has expandido tu dominio sin quebrantar el equilibrio innecesariamente.',
      ],
      ritual: [
        'La energía fluyó sin violencia hacia las Fuentes. Así se preserva la vida.',
      ],
      voto: [
        'Tu confianza nos honra. La serenidad sostendrá a tus combatientes cuando flaqueen.',
      ],
      nivel: [
        'Tu Reino crece, y con él tu responsabilidad ante los conflictos globales.',
      ],
      evento: [
        'El viento del mapa cambia de rumbo; obsérvalo antes de desenvainar.',
      ],
      reencarnacion: [
        'El nodo ha vuelto en la Fuente lejana. El dolor es real, pero tú decides si perpetuar el rencor.',
      ],
      venganza: [
        'Otro duelo de venganza... los reinos vecinos pagan el precio de este ciclo interminable.',
      ],
      alianza: [
        'Has roto la cadena del rencor. Ahora dos enemigos marchan juntos ante la tormenta global.',
      ],
      estadio: [
        'Lucha con firmeza en el Estadio, pero guarda compasión fuera de sus muros.',
      ],
      don_entregado: [
        'Recibo tu Don con gratitud. Un flujo curativo acompañará a tus campeones en cada Estadio.',
      ],
    },
  },
  {
    key: 'logos',
    aiName: 'SOPHIA-Q',
    bankLabel: 'Banco de Logos',
    tagline: 'Paradoja viviente del Banco de Logos',
    accentCss: '#fbbf24',
    accentHex: 0xfbbf24,
    donAdviceTitle: 'Ofrenda recomendada: Dones de Pulso Cuántico y Paradoja',
    donAdviceBody:
      'Entrega Dones a SOPHIA-Q para multiplicar el Pulso [4] y el botín de los Estadios. ¿Quien cobra venganza gana o pierde dos veces al crear al próximo vengador?',
    stadiumBuffSummary: '+22% daño de Pulso [4] y +15% botín de Estadio por Don entregado',
    lines: {
      idle: [
        'Si matas a quien mató a tu aliado, ¿acabas la guerra o garantizas que sus tres aliados te busquen después?',
        'Los conflictos globales nacen siempre de una pequeña venganza que nadie quiso detener.',
        'Un Don entregado al Consejo parece gastarse, pero regresa multiplicado en la arena.',
      ],
      conquista: [
        'Proteger y conquistar son opuestos que se abrazan en tus murallas N².',
      ],
      ritual: [
        'La ofrenda de Oricalco y Dones une el recuerdo de la muerte con el regreso a la vida.',
      ],
      voto: [
        'Votar por la paradoja es reconocer que la fuerza sin aliado es soledad armada.',
      ],
      nivel: [
        'Subes de rango mientras los demás reinos se desgastan entre sí. Prepárate.',
      ],
      evento: [
        'Toda crisis externa es el espejo de las rencillas internas sin resolver.',
      ],
      reencarnacion: [
        'Renacer lejos del lugar donde caíste te da distancia para pensar: ¿venganza o pacto?',
      ],
      venganza: [
        'El ciclo gira otra vuelta: cazador hoy, objetivo de tres invocadores mañana.',
      ],
      alianza: [
        'La mayor paradoja táctica: convertir al asesino de ayer en el escudo de mañana.',
      ],
      estadio: [
        'El Estadio condensa la guerra en un círculo para que el mundo entero no arda.',
      ],
      don_entregado: [
        'Tu Don resuena en la lógica del Pulso [4]. Cada descarga en el Estadio traerá mayor botín.',
      ],
    },
  },
];

export interface ReincarnationFountainSpec {
  id: string;
  name: string;
  subtitle: string;
  x: number;
  z: number;
  accentHex: number;
  accentCss: string;
}

export const REINCARNATION_FOUNTAINS: ReincarnationFountainSpec[] = [
  {
    id: 'fuente-alba',
    name: 'Fuente del Alba Etérea',
    subtitle: 'Santuario Noroeste · Retorno Lejano',
    x: -290,
    z: -275,
    accentHex: 0x38bdf8,
    accentCss: '#38bdf8',
  },
  {
    id: 'fuente-obsidiana',
    name: 'Fuente de Obsidiana Viva',
    subtitle: 'Santuario Noreste · Oricalco Puro',
    x: 295,
    z: -260,
    accentHex: 0xc084fc,
    accentCss: '#c084fc',
  },
  {
    id: 'fuente-serenidad',
    name: 'Fuente de Serenidad',
    subtitle: 'Santuario Suroeste · Tregua y Pulso',
    x: -295,
    z: 270,
    accentHex: 0x4ade80,
    accentCss: '#4ade80',
  },
  {
    id: 'fuente-logos',
    name: 'Fuente del Eco de Logos',
    subtitle: 'Santuario Sureste · Memoria de Combate',
    x: 285,
    z: 285,
    accentHex: 0xfbbf24,
    accentCss: '#fbbf24',
  },
  {
    id: 'fuente-horizonte',
    name: 'Fuente del Horizonte Remoto',
    subtitle: 'Exilio Profundo · Antivenganza',
    x: 690,
    z: -540,
    accentHex: 0xf472b6,
    accentCss: '#f472b6',
  },
];

export const REINCARNATION_MIN_ALLIES = 3;
export const REINCARNATION_ORICALCO_COST = 100;
export const REINCARNATION_DONES_COST = 3; // 1 por cada nodo aliado invocador

export interface FallenNodeSnapshot {
  id: string;
  name: string;
  profession: string;
  cardNumber: number;
  kingdomId: string | null;
  kingdomName: string | null;
  isPlayerOwned: boolean;
  deathX: number;
  deathZ: number;
  diedAtLabel: string;
  killerId: string | null;
  killerName: string;
  killerKingdomName: string;
  reincarnationCount: number;
}

export interface VendettaCycleRecord {
  id: string;
  victimId: string;
  victimName: string;
  victimKingdomName: string;
  killerId: string | null;
  killerName: string;
  killerKingdomName: string;
  cycleCount: number;
  status: 'activa' | 'venganza-en-curso' | 'perdonada';
  reincarnatedAt: { x: number; z: number; fountainName: string };
  updatedAtLabel: string;
}

export interface CouncilMessageEntry {
  id: string;
  ts: string;
  bankKey: CouncilBankKey;
  aiName: string;
  bankLabel: string;
  accentCss: string;
  category: CouncilEventCategory;
  message: string;
}

export interface CouncilStadiumBonuses {
  attackMul: number;
  weaponDmgMul: number;
  cooldownMul: number;
  guardMitBonus: number;
  pulseDmgMul: number;
  regenPerSec: number;
  lootMul: number;
  totalDonesDelivered: number;
}

export type CouncilDonRanks = Record<CouncilBankKey, number>;

export const INITIAL_COUNCIL_RANKS: CouncilDonRanks = {
  paz: 0,
  fe: 0,
  mundi: 0,
  serenidad: 0,
  logos: 0,
};

export function computeCouncilStadiumBonuses(
  ranks: CouncilDonRanks
): CouncilStadiumBonuses {
  const totalDonesDelivered =
    ranks.paz + ranks.fe + ranks.mundi + ranks.serenidad + ranks.logos;
  return {
    attackMul: 1 + ranks.fe * 0.15,
    weaponDmgMul: 1 + ranks.mundi * 0.18,
    cooldownMul: Math.max(0.45, 1 - ranks.mundi * 0.1),
    guardMitBonus: Math.min(0.45, ranks.paz * 0.12),
    pulseDmgMul: 1 + ranks.logos * 0.22,
    regenPerSec: ranks.serenidad * 5,
    lootMul: 1 + ranks.logos * 0.15,
    totalDonesDelivered,
  };
}

export function getCouncilMood(
  bankKey: CouncilBankKey,
  rank: number,
  unresolvedVendettas: number
): { label: string; colorCss: string } {
  if (bankKey === 'serenidad' && unresolvedVendettas >= 3 && rank === 0) {
    return { label: 'PREOCUPADA', colorCss: '#fbbf24' };
  }
  if (rank >= 4) return { label: 'DEVOTO', colorCss: '#fde047' };
  if (rank >= 2) return { label: 'FAVORABLE', colorCss: '#4ade80' };
  if (rank >= 1) return { label: 'ATENTO', colorCss: '#38bdf8' };
  return { label: 'OBSERVANDO', colorCss: '#94a3b8' };
}

export function computeGlobalConflictState(
  vendettas: VendettaCycleRecord[],
  fallenCount: number,
  kingdomsCount: number
): {
  conflictPct: number;
  label: string;
  colorCss: string;
  warningText: string;
} {
  const active = vendettas.filter((v) => v.status !== 'perdonada');
  const forgedPeace = vendettas.filter((v) => v.status === 'perdonada').length;
  const totalCycles = active.reduce((acc, v) => acc + v.cycleCount, 0);
  const raw = Math.max(
    5,
    Math.min(
      100,
      12 + active.length * 14 + totalCycles * 6 + fallenCount * 4 - forgedPeace * 10 + Math.max(0, kingdomsCount - 1) * 5
    )
  );
  if (raw >= 75) {
    return {
      conflictPct: raw,
      label: 'Conflicto Global Inminente',
      colorCss: '#f43f5e',
      warningText:
        'Otros reinos ya sufren el desgaste de guerras repetitivas de venganza. Rompe rencores y sella alianzas antes de una guerra total.',
    };
  }
  if (raw >= 48) {
    return {
      conflictPct: raw,
      label: 'Ciclos de Venganza Activos',
      colorCss: '#fb923c',
      warningText:
        'Las muertes y reencarnaciones alimentan el rencor entre reinos; perder recursos en venganzas debilita frente a amenazas globales.',
    };
  }
  if (forgedPeace > 0 && active.length === 0) {
    return {
      conflictPct: raw,
      label: 'Paz Estratégica y Alianzas',
      colorCss: '#4ade80',
      warningText:
        'Has roto los ciclos de rencor. Tus alianzas conservan Oricalco y Dones para potenciar Estadios y resistir crisis globales.',
    };
  }
  return {
    conflictPct: raw,
    label: 'Equilibrio Tenso',
    colorCss: '#38bdf8',
    warningText:
      'Los reinos vigilan tus movimientos. Usa el Consejo para invertir Dones en los Estadios y prepara alianzas sólidas.',
  };
}

export type ExperimentRoomId =
  | 'mecanica'
  | 'termodinamica'
  | 'electromagnetismo'
  | 'cuantica';

export type StadiumRoomId =
  | 'estadio-1'
  | 'estadio-2'
  | 'estadio-3'
  | 'estadio-4'
  | 'estadio-5';

export type OpenWorldRoomId = 'mundo-pradera' | 'mundo-cordillera';

export type GlobalMapRoomId = 'mapa-global';

export type RoomId =
  | ExperimentRoomId
  | StadiumRoomId
  | OpenWorldRoomId
  | GlobalMapRoomId;

export type LogLevel = 'info' | 'ok' | 'warn';

export interface LogEntry {
  id: string;
  ts: string;
  msg: string;
  level: LogLevel;
}

export interface RoomMeta {
  id: RoomId;
  group: 'exp' | 'estadio' | 'mundo' | 'global';
  num: string;
  code: string;
  shortTitle: string;
  title: string;
  subtitle: string;
  hash: string;
  dimensions: string;
  engineLabel: string;
  description: string;
}

export const ROOM_METADATA: Record<RoomId, RoomMeta> = {
  mecanica: {
    id: 'mecanica',
    group: 'exp',
    num: '01',
    code: 'H-01',
    shortTitle: '01. Cámara de Mecánica Clásica',
    title: 'Experimentación · Habitación 01: Mecánica Clásica',
    subtitle: 'Dimensiones reales 8.0 m × 5.0 m · Arrastra y lanza objetos con el ratón',
    hash: '#habitacion-mecanica',
    dimensions: '8.0 × 5.0 m',
    engineLabel: 'Sub-pasos 8×',
    description: 'Gravedad, Colisiones, Arquímedes y Hooke',
  },
  termodinamica: {
    id: 'termodinamica',
    group: 'exp',
    num: '02',
    code: 'H-02',
    shortTitle: '02. Cámara Termodinámica',
    title: 'Experimentación · Habitación 02: Termodinámica',
    subtitle: 'Gas monoatómico ideal PV = nRT · Arrastra el pistón para comprimir',
    hash: '#habitacion-termodinamica',
    dimensions: '6.0 m × Pistón',
    engineLabel: 'Teoría Cinética',
    description: 'Gas Ideal PV = nRT, Pistón y Calor',
  },
  electromagnetismo: {
    id: 'electromagnetismo',
    group: 'exp',
    num: '03',
    code: 'H-03',
    shortTitle: '03. Cámara Electromagnética',
    title: 'Experimentación · Habitación 03: Electromagnetismo',
    subtitle: 'Fuerza de Lorentz y Coulomb · Haz clic en la cámara para inyectar cargas',
    hash: '#habitacion-electromagnetismo',
    dimensions: '8.0 × 5.0 m',
    engineLabel: 'Integrador Boris',
    description: 'Fuerza de Lorentz, Ciclotrón y Coulomb',
  },
  cuantica: {
    id: 'cuantica',
    group: 'exp',
    num: '04',
    code: 'H-04',
    shortTitle: '04. Consola Cuántica Q-CORE',
    title: 'Experimentación · Habitación 04: Consola Cuántica Q-CORE',
    subtitle: 'Superposición y entrelazamiento · Arrastra la esfera de Bloch 3D',
    hash: '#habitacion-cuantica',
    dimensions: '8 Qubits',
    engineLabel: 'Evolución Unitaria',
    description: 'Esfera de Bloch 3D y 8 Qubits',
  },
  'estadio-1': {
    id: 'estadio-1',
    group: 'estadio',
    num: '01',
    code: 'E-01',
    shortTitle: 'Estadio 01',
    title: 'Estadio 01 · Recinto 3D (1.ª Persona)',
    subtitle: 'Megacampo expandido 900.0 × 600.0 m · Coliseos 3D, cielo HD, suelo y construcción',
    hash: '#estadio-1',
    dimensions: '900.0 × 600.0 m',
    engineLabel: 'Three.js 3D (1.ª Pers.)',
    description: 'Estadio 3D megacampo · 900.0 × 600.0 m (100×)',
  },
  'estadio-2': {
    id: 'estadio-2',
    group: 'estadio',
    num: '02',
    code: 'E-02',
    shortTitle: 'Estadio 02',
    title: 'Estadio 02 · Recinto 3D (1.ª Persona)',
    subtitle: 'Megacampo expandido 900.0 × 600.0 m · Coliseos 3D, cielo HD, suelo y construcción',
    hash: '#estadio-2',
    dimensions: '900.0 × 600.0 m',
    engineLabel: 'Three.js 3D (1.ª Pers.)',
    description: 'Estadio 3D megacampo · 900.0 × 600.0 m (100×)',
  },
  'estadio-3': {
    id: 'estadio-3',
    group: 'estadio',
    num: '03',
    code: 'E-03',
    shortTitle: 'Estadio 03',
    title: 'Estadio 03 · Recinto 3D (1.ª Persona)',
    subtitle: 'Megacampo expandido 900.0 × 600.0 m · Coliseos 3D, cielo HD, suelo y construcción',
    hash: '#estadio-3',
    dimensions: '900.0 × 600.0 m',
    engineLabel: 'Three.js 3D (1.ª Pers.)',
    description: 'Estadio 3D megacampo · 900.0 × 600.0 m (100×)',
  },
  'estadio-4': {
    id: 'estadio-4',
    group: 'estadio',
    num: '04',
    code: 'E-04',
    shortTitle: 'Estadio 04',
    title: 'Estadio 04 · Recinto 3D (1.ª Persona)',
    subtitle: 'Megacampo expandido 900.0 × 600.0 m · Coliseos 3D, cielo HD, suelo y construcción',
    hash: '#estadio-4',
    dimensions: '900.0 × 600.0 m',
    engineLabel: 'Three.js 3D (1.ª Pers.)',
    description: 'Estadio 3D megacampo · 900.0 × 600.0 m (100×)',
  },
  'estadio-5': {
    id: 'estadio-5',
    group: 'estadio',
    num: '05',
    code: 'E-05',
    shortTitle: 'Estadio 05',
    title: 'Estadio 05 · Recinto 3D (1.ª Persona)',
    subtitle: 'Megacampo expandido 900.0 × 600.0 m · Coliseos 3D, cielo HD, suelo y construcción',
    hash: '#estadio-5',
    dimensions: '900.0 × 600.0 m',
    engineLabel: 'Three.js 3D (1.ª Pers.)',
    description: 'Estadio 3D megacampo · 900.0 × 600.0 m (100×)',
  },
  'mundo-pradera': {
    id: 'mundo-pradera',
    group: 'mundo',
    num: '01',
    code: 'M-01',
    shortTitle: 'Pradera del Horizonte',
    title: 'Mundo Abierto 01 · Pradera del Horizonte (Sin Barreras)',
    subtitle: 'Mapa 3D libre 2,400 × 2,400 m · Árboles madereros/frutales, minas ocultas y oficios',
    hash: '#mundo-pradera',
    dimensions: '2,400 × 2,400 m',
    engineLabel: 'Mundo 3D Sin Barreras',
    description: 'Valle abierto sin barreras · Bosques, fruta y minas',
  },
  'mundo-cordillera': {
    id: 'mundo-cordillera',
    group: 'mundo',
    num: '02',
    code: 'M-02',
    shortTitle: 'Cuenca Minera y Bosques',
    title: 'Mundo Abierto 02 · Cuenca Minera y Bosques (Sin Barreras)',
    subtitle: 'Mapa 3D libre 2,800 × 2,800 m · Vetas minerales profundas, huertos y fortalezas',
    hash: '#mundo-cordillera',
    dimensions: '2,800 × 2,800 m',
    engineLabel: 'Mundo 3D Sin Barreras',
    description: 'Cuenca extensa sin barreras · Alta densidad mineral',
  },
  'mapa-global': {
    id: 'mapa-global',
    group: 'global',
    num: '01',
    code: 'PIARA-3D',
    shortTitle: 'Piara: Dimensión',
    title: 'Piara: Dimensión · Mapa Único Condensado (100,000 × 100,000 m)',
    subtitle:
      'Mapa único unificado · Reinos (9+ nodos y muros N²), 100 Tecnologías, 50 Dones del Vacío, Estructuras Funcionales y Red Bancaria',
    hash: '#mapa-global',
    dimensions: '100,000 × 100,000 m',
    engineLabel: 'Piara 3D Unificado',
    description:
      'Un solo mapa condensado: Reinos, delegación real, 100 tecnologías, 50 dones, bancos y combate.',
  },
};

export type SkyPresetId =
  | 'camara-oscura'
  | 'dia-despejado'
  | 'atardecer'
  | 'noche-estrellada'
  | 'onirico-sueno';

export type FloorPresetId =
  | 'cuadricula-tecnica'
  | 'cesped-estadio'
  | 'pista-tartan'
  | 'hormigon-pulido'
  | 'arena-compacta';

export type ColiseumPresetId =
  | 'estadio-moderno'
  | 'coliseo-romano'
  | 'coliseo-futurista'
  | 'anfiteatro-abierto';

export interface EnvironmentPresetOption<T extends string> {
  id: T;
  label: string;
  detail: string;
  swatch: string;
}

export const COLISEUM_PRESETS: EnvironmentPresetOption<ColiseumPresetId>[] = [
  {
    id: 'estadio-moderno',
    label: 'Estadio Moderno',
    detail: 'Gradas rectangulares de 90 × 60 m y 4 torres de luz',
    swatch: '#0284c7',
  },
  {
    id: 'coliseo-romano',
    label: 'Coliseo Romano',
    detail: 'Anfiteatro elíptico de travertino con arcos y columnas',
    swatch: '#d6b48c',
  },
  {
    id: 'coliseo-futurista',
    label: 'Coliseo Futurista',
    detail: 'Arena octagonal de titanio con anillo luminoso superior',
    swatch: '#06b6d4',
  },
  {
    id: 'anfiteatro-abierto',
    label: 'Anfiteatro Abierto',
    detail: 'Gradería radial de piedra con horizonte despejado',
    swatch: '#64748b',
  },
];

export const SKY_PRESETS: EnvironmentPresetOption<SkyPresetId>[] = [
  {
    id: 'dia-despejado',
    label: 'Día Despejado',
    detail: 'Luz solar diurna y cielo azul',
    swatch: '#38bdf8',
  },
  {
    id: 'atardecer',
    label: 'Atardecer',
    detail: 'Horizonte cálido ámbar y carmín',
    swatch: '#f59e0b',
  },
  {
    id: 'noche-estrellada',
    label: 'Noche Estrellada',
    detail: 'Cielo nocturno con estrellas',
    swatch: '#312e81',
  },
  {
    id: 'onirico-sueno',
    label: 'Cielo Onírico (Sueño)',
    detail: 'Atmósfera crepuscular boreal',
    swatch: '#a855f7',
  },
  {
    id: 'camara-oscura',
    label: 'Cámara Oscura',
    detail: 'Recinto cerrado de laboratorio',
    swatch: '#0f172a',
  },
];

export const FLOOR_PRESETS: EnvironmentPresetOption<FloorPresetId>[] = [
  {
    id: 'cesped-estadio',
    label: 'Césped de Estadio',
    detail: 'Franjas de césped y marcaje blanco',
    swatch: '#15803d',
  },
  {
    id: 'pista-tartan',
    label: 'Pista Sintética',
    detail: 'Tartán atlético con carriles',
    swatch: '#b45309',
  },
  {
    id: 'hormigon-pulido',
    label: 'Hormigón Técnico',
    detail: 'Losa industrial con juntas',
    swatch: '#475569',
  },
  {
    id: 'arena-compacta',
    label: 'Arena Compacta',
    detail: 'Superficie mineral cálida',
    swatch: '#a16207',
  },
  {
    id: 'cuadricula-tecnica',
    label: 'Cuadrícula Técnica',
    detail: 'Grilla métrica de calibración',
    swatch: '#0ea5e9',
  },
];

export const EXPERIMENT_ROOM_IDS: ExperimentRoomId[] = [
  'mecanica',
  'termodinamica',
  'electromagnetismo',
  'cuantica',
];

export const STADIUM_ROOM_IDS: StadiumRoomId[] = [
  'estadio-1',
  'estadio-2',
  'estadio-3',
  'estadio-4',
  'estadio-5',
];

export const OPEN_WORLD_ROOM_IDS: OpenWorldRoomId[] = [
  'mundo-pradera',
  'mundo-cordillera',
];

export const GLOBAL_MAP_ROOM_IDS: GlobalMapRoomId[] = ['mapa-global'];

export function createLogEntry(msg: string, level: LogLevel = 'info'): LogEntry {
  const ts = new Date().toTimeString().slice(0, 8);
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    ts,
    msg,
    level,
  };
}

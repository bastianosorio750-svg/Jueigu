import {
  AETER_BANKS,
  AETER_CHRONICLES,
  AETER_WORLD_EVENTS,
  CONQUEROR_ALIGNMENTS,
  PIARA_CONVERGENCE_CHRONICLES,
} from './aeterChronicles';
import {
  COUNCIL_ORACLES,
  REINCARNATION_DONES_COST,
  REINCARNATION_FOUNTAINS,
  REINCARNATION_MIN_ALLIES,
  REINCARNATION_ORICALCO_COST,
} from './consejoReincarnation';
import { EXPANDED_NPC_TASTES, NPC_ARTISAN_ITEMS } from './dynamicMarket';
import {
  BANCO_PAZ_DIPLOMA_DONES_COST,
  FLOATING_CITY_DONES_COST,
  FLOATING_CITY_MAX_TICKET_AUQ,
  FLOATING_CITY_MIN_TICKET_AUQ,
  FLOATING_CITY_RESOURCE_COST,
  MINIATURE_ITEM_CATALOG,
  MINIATURE_ROOM_THEMES,
  PLAYER_INITIAL_DONES_TREASURY,
} from './floatingCities';
import {
  INITIAL_WALLET_POCKETS,
  KINGDOM_ACHIEVEMENTS,
  WALLET_PURPOSE_OPTIONS,
} from './kingdomAchievements';
import { QUANTUM_QUALITY_MODES } from './quantumProcessor';
import {
  ARMOR_TIERS,
  BANK_PURCHASABLE_NODES,
  BASE_RESOURCE_STORAGE_CAPS,
  DON_50_CATALOG,
  DimensionStadiumSpec,
  GATHER_FOCUS_OPTIONS,
  INITIAL_SCIENTIFIC_RESOURCES,
  LIMITED_INITIAL_DONES,
  LIMITED_INITIAL_PAZ_COINS,
  LIMITED_STARTING_RESOURCES,
  RESOURCE_SPECS,
  SCIENTIFIC_WEAPONS,
  SPECIAL_DON_ABILITIES,
  STADIUM_ARENAS_CATALOG,
  TECH_100_CATALOG,
  TECH_LINES,
} from './quantumTech100';
import {
  ROAD_FORTIFICATION_TIERS,
  VEHICLE_FACTIONS,
  WALL_FORTIFICATION_TIERS,
  formatResourceCostText,
} from './roadsAndVehicles';
import { PERSONALITY_CATALOG, PRACTICAL_SKILLS_POOL } from './stadium3d';
import {
  BANK_CATALOG,
  INITIAL_NODE_FOOD,
  INITIAL_NODE_WOOD,
  INSTITUTIONAL_BANK_SPECS,
  MAIN_STRUCTURE_SPECS,
  PROFESSION_CATALOG,
  TECH_TREE_CATALOG,
  getCardTierInfo,
} from './techTree';
import {
  COLISEUM_PRESETS,
  FLOOR_PRESETS,
  ROOM_METADATA,
  SKY_PRESETS,
} from '../types/lab';

export interface CodexSection {
  id: string;
  number: string;
  title: string;
  content: string;
}

const UNIFIED_MENUS_SPEC: {
  id: string;
  label: string;
  summary: string;
  subs: { id: string; label: string; detail: string }[];
}[] = [
  {
    id: 'inicio',
    label: '1) INICIO',
    summary: 'Panel general del Reino, estado de ciudadanos RTS, pensamientos autónomos y clasificación global.',
    subs: [
      { id: 'resumen', label: 'Resumen', detail: 'Telemetría de coordenadas (X, Z), altitud de cámara, elevación del suelo, Dones, Monedas Paz, Au-Q de tráfico, peajes acumulados, hitos soberanos y accesos directos.' },
      { id: 'unidades', label: 'Unidades y Nodos', detail: 'Lista filtrable de nodos propios y externos con oficio, carta #1–50, HP, arma equipada, seguimiento de cámara 3D, renombrado y orden de extracción a Capital.' },
      { id: 'pensamientos', label: 'Pensamientos', detail: 'Monitoreo en tiempo real del flujo cognitivo, diálogo libre entre cartas y aprendizaje práctico de cada ciudadano autónomo.' },
      { id: 'competencia', label: 'Ranking', detail: 'Clasificación mundial por puntuación global, combate, dones, construcción, economía y ciencia entre Reinos e instituciones.' },
    ],
  },
  {
    id: 'reino',
    label: '2) MI REINO',
    summary: 'Administración soberana de Capital, tropas, fortificación táctica, ciudad aérea, flota y doctrina.',
    subs: [
      { id: 'capital', label: 'Capital y Nodos', detail: 'Funda o reubica Capital J1/J2, recluta tropas por oficio (individual o por lotes), auto-ordena el reino y consulta capacidades.' },
      { id: 'militares', label: 'Militares y Guardia', detail: 'Asigna roles de Guardia (Patrulla de Muros, Escolta de Capital, Centinela de Puerta o Reserva), despliega y ordena tropas RTS.' },
      { id: 'muros-obras', label: 'Muros Inteligentes y Obras', detail: 'Fortifica/repara el cordón de muralla N², construye estructuras principales (Mercado, Armería, Recolección Pura), activa el trazado táctil con 1 dedo de Muros Inteligentes (trazar-muro) y gestiona planos.' },
      { id: 'ciudad-flotante', label: 'Ciudad Flotante', detail: 'Adquiere y posiciona una Ciudadela Flotante en el cielo, obtén Diploma de Turismo en Banco Paz, fija boleto en Au-Q, edita su habitación miniatura 3D y recibe visitantes.' },
      { id: 'vehiculos', label: 'Flota y Facciones', detail: 'Despliega vehículos logísticos de las 5 facciones (Caravana Munddi, Expreso Paz, Convoy Fe, Deslizador Aerocuántico, Flota Nómada) sobre carreteras.' },
      { id: 'doctrina', label: 'Doctrina y Pacto', detail: 'Elige la alineación ideológica de tu Reino entre Los Ecos Libres (6.ª Fuerza) o cualquiera de los 5 Bancos del Aéter.' },
      { id: 'logros', label: 'Logros', detail: 'Seguimiento de los 6 Logros Soberanos del Reino con recompensas en Au-Q y Conocimiento Cuántico.' },
    ],
  },
  {
    id: 'economia',
    label: '3) ECONOMÍA',
    summary: 'Tesorería por bolsillos, mercados globales, red de carreteras con peaje y sedes bancarias.',
    subs: [
      { id: 'cartera', label: 'Cartera y Diplomacia', detail: 'Distribuye Au-Q en 4 bolsillos personalizables con porcentajes de reparto automático, cambia su propósito (8 destinos) y ejecuta inversiones directas.' },
      { id: 'mercados', label: 'Mercados y Contratos', detail: 'Consulta precios dinámicos en tiempo real de los 9 recursos, abre el Mercado Dinámico / Artesanal, Mercado Vial de Materiales y despacha Contratos Comerciales.' },
      { id: 'carreteras', label: 'Carreteras y Peajes', detail: 'Traza rutas curvas inteligentes (trazar-carretera), conecta vías a Reinos o Mercados, fija política de peajes/escoltas, fortifica calzadas (Nv.0–5) y repara bordes.' },
      { id: 'bancos', label: 'Sedes y Bancos', detail: 'Inspecciona las 12 sedes institucionales (Bancos Centrales, Bóvedas, Sucursales y Embajadas) y los 5 Bancos del Aéter.' },
    ],
  },
  {
    id: 'mundo',
    label: '4) MUNDO',
    summary: 'Geopolítica del globo, cartografía de los 40,000 cuadros, crónicas históricas y ciclo de reencarnación.',
    subs: [
      { id: 'reinos', label: 'Reinos Externos', detail: 'Lista paginada y buscable de todos los Reinos IA, generación de coaliciones autónomas, formación de reinos y tratados diplomáticos (Paz / Neutral / Hostil).' },
      { id: 'atlas', label: 'Atlas de Cuadros', detail: 'Visualización del mapa de 200 × 200 cuadros (40,000 sectores de 500 × 500 m) con teletransporte directo a cualquier cuadrante.' },
      { id: 'cronicas', label: 'Crónicas del Aéter', detail: 'Los 18 capítulos desbloqueables del Conquistador, 7 Eventos Mundiales del Aéter y Rituales Sagrados.' },
      { id: 'reencarnacion', label: 'Reencarnación y Consejo', detail: 'Acceso directo a las 5 Fuentes de la Reencarnación, registro de Rencor/Vendettas y Concilio de los 5 Oráculos IA.' },
    ],
  },
  {
    id: 'estadios',
    label: '5) ESTADIOS',
    summary: 'Combate dimensional en los 40 coliseos distribuidos por el globo terráqueo.',
    subs: [
      { id: 'arenas', label: 'Arenas (40)', detail: 'Buscador y selector de los 40 Estadios (5 Coliseos Principales + 35 Estadios Sectoriales), teletransporte a puerta y lanzamiento de retos.' },
      { id: 'gladiadores', label: 'Crear Gladiadores', detail: 'Forja e incorpora gladiadores personalizados eligiendo nombre, género, oficio y nivel de arma inicial.' },
      { id: 'escuadra', label: 'Escuadra (4v4)', detail: 'Configura formaciones de hasta 4 combatientes propios para duelos grupales (2v2, 3v3, 4v4) contra Guardianes o Rivales del mapa.' },
      { id: 'espectador', label: 'Espectador', detail: 'Entra por la Puerta de Dimensión en modo espectador inmune sobre las gradas para presenciar combates en vivo.' },
    ],
  },
  {
    id: 'ia-voz',
    label: '6) IA & VOZ',
    summary: 'Asistencia proactiva, multijugador local por voz y dirección estratégica del mundo.',
    subs: [
      { id: 'guia-live', label: 'Guía IA Proactiva', detail: 'Feed de notificaciones de recursos, noticias tácticas y comandos inteligentes con redirección automática a menús y coordenadas.' },
      { id: 'voz-duelo', label: 'Voz Live y Duelo 2J', detail: 'Conexión por voz/texto en tiempo real (Gemini Live) y Duelo Local por turnos J1 (Mi Reino) vs J2 (Coalición) en el mismo dispositivo.' },
      { id: 'director', label: 'Director IA', detail: 'Orquestador mundial que analiza el estado global, emite directivas diplomáticas/económicas y ajusta el pulso de amenazas.' },
    ],
  },
  {
    id: 'sistema',
    label: '7) SISTEMA',
    summary: 'Documentación integral, lore, persistencia local, configuración gráfica y registro técnico.',
    subs: [
      { id: 'codice', label: 'Códice Copiable', detail: 'Visor del códice completo del juego en texto plano copiable y descargable en archivo CODICE_PIARA_ETERNO.txt.' },
      { id: 'lore', label: 'Lore', detail: 'Archivo canónico de La Gran Convergencia, los 100,014 fragmentos, Eco (Aura 7), Kieran y El Pacto de los Ecos.' },
      { id: 'partidas', label: 'Partidas y Reinicio', detail: '3 ranuras independientes en localStorage, exportación/importación en archivo JSON y reinicio seguro en 2 pasos.' },
      { id: 'mapa-vista', label: 'Mapa, Vista y Cielo', detail: 'Tamaño dinámico de mapa (Pequeño 30k, Estándar 100k o Personalizado 10k–300k), estilos de cámara, 5 cielos PBR, 3 modos Q-CORE, velocidad, pausa, minimapa y reproductor.' },
      { id: 'bitacora', label: 'Bitácora', detail: 'Registro cronológico completo de eventos del mundo, combates, construcciones y transacciones.' },
    ],
  },
];

const CONSTRUCTION_MARKET_ITEMS = [
  { id: 'mat-madera', name: 'Madera Estructural', cat: 'Básicos', costAuQ: 14, yields: '+25 Madera', usage: 'Carreteras · Murallas Nv.1 · Reparación' },
  { id: 'mat-minerales', name: 'Minerales de Cantera', cat: 'Básicos', costAuQ: 18, yields: '+25 Minerales', usage: 'Murallas Nv.2 · Vías · Reparación' },
  { id: 'mat-cry', name: 'Cristal Crystalline (Cry)', cat: 'Avanzados', costAuQ: 26, yields: '+12 Cry', usage: 'Bastiones Nv.3 · Autopistas Cry' },
  { id: 'mat-ori', name: 'Oricalco Programable (Ori)', cat: 'Avanzados', costAuQ: 34, yields: '+8 Ori', usage: 'Ciudadelas Nv.4 · Corredores Ori' },
  { id: 'mat-dia', name: 'Diamante de Datos (Dia)', cat: 'Avanzados', costAuQ: 42, yields: '+5 Dia', usage: 'Fortificación Máxima Nv.5' },
  { id: 'mat-eo', name: 'Energía Oscura (Eo)', cat: 'Avanzados', costAuQ: 22, yields: '+10 Eo', usage: 'Flotas Nómadas · Tecnología Vial' },
  { id: 'kit-reparacion', name: 'Kit Reparación de Muralla y Bordes', cat: 'Kits', costAuQ: 18, yields: '+15 Madera, +15 Minerales', usage: '1× Reparación Completa' },
  { id: 'kit-carretera', name: 'Kit Trazado Vial (100 m)', cat: 'Kits', costAuQ: 30, yields: '+30 Madera, +25 Minerales', usage: 'Construcción de Carreteras' },
  { id: 'kit-bastion', name: 'Kit Fortificación de Bastión', cat: 'Kits', costAuQ: 68, yields: '+60 Minerales, +20 Cry, +10 Ori', usage: 'Fortificación Acelerada' },
];

const SOUNDTRACK_LIST = [
  { id: 'track-1', title: 'Beneath the Willow’s Reach', artist: 'Aethelgard OST', file: 'beneath_the_willow_s_reach_9336513e.mp3' },
  { id: 'track-2', title: 'The Blade at First Light', artist: 'Aethelgard OST', file: 'the_blade_at_first_light_4718947f.mp3' },
  { id: 'track-3', title: 'A Vow Kept Long', artist: 'Aethelgard OST', file: 'a_vow_kept_long_306cab5a.mp3' },
  { id: 'track-4', title: 'The Mountain Wake', artist: 'Aethelgard OST', file: 'the_mountain_wake_e0d66b0d.mp3' },
  { id: 'track-5', title: 'Petals Upon the Blade', artist: 'Aethelgard OST', file: 'petals_upon_the_blade_b5b0df50.mp3' },
  { id: 'track-6', title: 'Blade of the High Pass', artist: 'Aethelgard OST', file: 'blade_of_the_high_pass_9f83ce7e.mp3' },
  { id: 'track-7', title: 'Breath of the Hidden Blade', artist: 'Aethelgard OST', file: 'breath_of_the_hidden_blade_ad1e3319.mp3' },
  { id: 'track-8', title: 'A Morning for Her', artist: 'Aethelgard OST', file: 'a_morning_for_her_000fa50f.mp3' },
];

function computeFull40Stadiums(): DimensionStadiumSpec[] {
  const WORLD_SIZE = 100000;
  const WORLD_HALF = WORLD_SIZE / 2;
  const MAP_QUAD_SIZE = 500;
  const MAP_QUADS_PER_AXIS = WORLD_SIZE / MAP_QUAD_SIZE;
  const MAP_TOTAL_QUADS = MAP_QUADS_PER_AXIS * MAP_QUADS_PER_AXIS; // 40,000
  const result: DimensionStadiumSpec[] = [...STADIUM_ARENAS_CATALOG];
  const styles: DimensionStadiumSpec['style'][] = [
    'romano',
    'moderno',
    'futurista',
    'anfiteatro',
    'supremo',
  ];
  const accents: { hex: number; css: string }[] = [
    { hex: 0x38bdf8, css: '#38bdf8' },
    { hex: 0xfbbf24, css: '#fbbf24' },
    { hex: 0x2dd4bf, css: '#2dd4bf' },
    { hex: 0xc084fc, css: '#c084fc' },
    { hex: 0xf43f5e, css: '#fb7185' },
  ];
  const totalRequired = Math.floor(MAP_TOTAL_QUADS / 1000); // 40 Estadios
  for (let i = STADIUM_ARENAS_CATALOG.length; i < totalRequired; i += 1) {
    const idx = i + 1;
    const seq = i - STADIUM_ARENAS_CATALOG.length;
    const goldenAng = idx * 2.399963 + 0.31;
    const dist =
      seq < 4
        ? 850 + seq * 340
        : seq < 14
          ? 2400 + (seq - 4) * 1450
          : 17500 + (seq - 14) * 1350;
    const rawX = Math.cos(goldenAng) * dist;
    const rawZ = Math.sin(goldenAng) * dist;
    const clampedX = Math.max(
      -WORLD_HALF + 900,
      Math.min(WORLD_HALF - 900, Math.round(rawX / 50) * 50)
    );
    const clampedZ = Math.max(
      -WORLD_HALF + 900,
      Math.min(WORLD_HALF - 900, Math.round(rawZ / 50) * 50)
    );
    const tier = ((i % 5) + 1) as 1 | 2 | 3 | 4 | 5;
    const accent = accents[i % accents.length];
    const baseSpec = STADIUM_ARENAS_CATALOG[tier - 1];
    result.push({
      id: `estadio-sector-${idx}`,
      tier,
      name: `Estadio ${String(idx).padStart(2, '0')} · Sector ${Math.round(clampedX / 1000)},${Math.round(clampedZ / 1000)}`,
      subtitle: `Coliseo Regional Cuadro ${idx * 1000} · Nivel ${tier}`,
      style: styles[i % styles.length],
      x: clampedX,
      z: clampedZ,
      accentHex: accent.hex,
      accentCss: accent.css,
      guardianName: `Custodio Sectorial ${idx}`,
      guardianTitle: baseSpec.guardianTitle,
      guardianHp: baseSpec.guardianHp + (seq % 3) * 35,
      guardianAtk: baseSpec.guardianAtk + (seq % 3) * 4,
      rewards: { ...baseSpec.rewards },
    });
  }
  return result;
}

export function buildCodexSections(): CodexSection[] {
  const full40Stadiums = computeFull40Stadiums();
  const lines: CodexSection[] = [];

  // -------------------------------------------------------------------------
  // 01. IDENTIDAD, LORE CANÓNICO Y POTENCIAS BANCARIAS
  // -------------------------------------------------------------------------
  {
    const s: string[] = [];
    s.push('PIARA ETERNO: LA CONVERGENCIA DIMENSIONAL');
    s.push('Tipo: Simulación Estratégica 3D en Globo Terráqueo, RTS, Economía, Estadios y Voz IA');
    s.push('Escenario Principal: Mapa Único Condensado (100,000 × 100,000 m · 40,000 cuadros de 500 × 500 m)');
    s.push('');
    s.push('--- CRÓNICAS CANÓNICAS DE LA CONVERGENCIA ---');
    for (const ch of PIARA_CONVERGENCE_CHRONICLES) {
      s.push(`* ${ch.title}:`);
      s.push(`  ${ch.text}`);
    }
    s.push('');
    s.push('--- LOS CINCO BANCOS SUPREMOS DEL AÉTER (IDEAS IMPERECEDERAS) ---');
    AETER_BANKS.forEach((b, i) => {
      s.push(`${i + 1}. ${b.fullName} [${b.shortCode}]`);
      s.push(`   Líder: ${b.lider} | Poder: ${b.poder} | Filosofía: "${b.filosofia}"`);
      s.push(`   Bonificación: ${b.bonusLabel}`);
      s.push(`   Descripción: ${b.desc}`);
    });
    s.push('');
    s.push('--- LAS TRES POTENCIAS BANCARIAS DE PROYECTO PIARA (RESPALDO DE UNIDADES) ---');
    BANK_CATALOG.forEach((b, i) => {
      s.push(`${i + 1}. ${b.name} (${b.id})`);
      s.push(`   Naturaleza: ${b.nature}`);
      s.push(`   Filosofía: ${b.philosophy}`);
      s.push(`   Pasivas: ${b.passiveSummary}`);
    });
    s.push('');
    s.push('--- LA SEXTA FUERZA: LOS ECOS LIBRES ---');
    s.push('Fundadores: Eco (portador del Aura 7) y Kieran (primer habitante de Mundi en cruzar el puente).');
    s.push('Principio: Consenso horizontal, libre albedrío de los nodos, rutas abiertas y rechazo al monopolio bancario.');

    lines.push({
      id: 'lore-identidad',
      number: '01',
      title: 'IDENTIDAD, LORE CANÓNICO Y POTENCIAS DEL AÉTER',
      content: s.join('\n'),
    });
  }

  // -------------------------------------------------------------------------
  // 02. TODOS LOS MENÚS, SUBMENÚS, HUD Y MODALES DEL JUEGO
  // -------------------------------------------------------------------------
  {
    const s: string[] = [];
    s.push('--- CENTRO DE MANDO UNIFICADO [M] o [Tab] ---');
    s.push('Arquitectura Obsidian-Gold limpia sobre el viewport 3D. Incluye barra superior de Búsqueda/Redirección Proactiva por IA (escribe qué buscas y te lleva al submenú exacto) y telemetría esencial.');
    s.push('');
    for (const cat of UNIFIED_MENUS_SPEC) {
      s.push(`[${cat.label}] — ${cat.summary}`);
      for (const sub of cat.subs) {
        s.push(`  • ${sub.label} (${cat.id} -> ${sub.id}): ${sub.detail}`);
      }
      s.push('');
    }
    s.push('--- HUD EN PANTALLA Y BARRAS CONTEXTUALES ---');
    s.push('• Barra Superior Izquierda: Botón "Centro de Mando [M]", indicador rápido y botón ocultar/mostrar HUD [H].');
    s.push('• Barra Superior Derecha: Indicador compacto de turno J1/J2 (en Duelo Local), alertas de reinos IA y botón "Ir al Reino".');
    s.push('• Barra Inferior Izquierda (Responsiva): Reproductor Musical Aethelgard OST (minimizable, lista de 8 pistas, volumen, silencio, bucle de pista y botón de apagado).');
    s.push('• Barra Inferior Derecha: Minimapa Táctico del Globo Terráqueo (opcional en Sistema -> Mapa, Vista y Cielo; clic para teletransportar; muestra Estadios ◎, Fuentes ◈, Reliquias ◆ y Reinos ▢) + Controles rápidos de Cámara (Orbital / Cenital / Inmersiva), Reino J1, Gravedad [G] y Zoom 16m.');
    s.push('• Barra Inferior Central Contextual (Mutuamente Excluyente):');
    s.push('  1) Modo Combate en Estadio: Barras de HP de Campeón/Escuadra y Guardián, estilo automático elegido y botones [1] Apoyo, [2] Descarga, [3] Guardia, [4] Pulso, cambio de cámara (1ª Persona / Sobre Combatiente) y Retirarse.');
    s.push('  2) Modo Espectador: Estado inmune en gradas, marcadores en vivo y botón "Salir por Puerta de Dimensión".');
    s.push('  3) Estructura Seleccionada: Coordenadas, rotación, botón "Agarrar y Mover", "Rotar 45°", "Abrir Función", "Fortificar", "Reparar", "Conectar Reino/Nodo" y "Materiales (Tráfico)".');
    s.push('  4) Barra de Tropa RTS Seleccionada: Conteo de tropas seleccionadas, "Avanzar", "Extraer" y limpiar selección.');
    s.push('  5) Barra de Puerta de Dimensión Cercana: Aparece al aproximarse a un Estadio para entrar como Espectador o Combatiente.');
    s.push('  6) Barra Flotante Semitransparente de Inspección en 1ª Persona: Aparece automáticamente al apuntar con el centro de la vista ("ojo") en modo Inmersivo y desaparece al apartar la vista. Si el objetivo es una estructura, muestra sus botones funcionales y acceso rápido [F].');
    s.push('');
    s.push('--- MODALES FUNCIONALES ESPECIALIZADOS ---');
    s.push('• Hub Estructural / Matriz de Síntesis (SynthesisMatrixModal) — 6 Pestañas:');
    s.push('  1. Núcleo 100 Techs (10 líneas científicas × Niveles I–X)');
    s.push('  2. Mercado (conversión y red económica)');
    s.push('  3. Armería (forja de armas científicas T1–T10 y evolución visual de blindaje 3D T0–T10)');
    s.push('  4. Recolección (8 Enfoques de extracción y Dualidad de Enfoque)');
    s.push('  5. Dones 50 (catálogo de los 50 Dones del Vacío y 5 Habilidades Especiales)');
    s.push('  6. Bancos (compra de 4 nodos élite bancarios, votación en los 5 Bancos del Aéter, Rituales y ataque económico)');
    s.push('• Modal Reto al Estadio (StadiumChallengeModal): Selector de Estadio, Campeón/Escuadra 4v4, Guardián vs Rival, Modo Espectador o Combatiente y compra exterior de armas en herreros/comerciantes.');
    s.push('• Modal Fuentes y Consejo de Reencarnación (ReincarnationCouncilModal) — 3 Pestañas: Fuentes (5 santuarios), Rencor y Venganza (romper rencores o vengar aliados) y Consejo (5 Oráculos IA con ofrendas de Dones).');
    s.push('• Modal Mercado Vial de Materiales (RoadConstructionMarketModal): Compra de materiales y kits usando Au-Q generado por peajes y tráfico comercial.');
    s.push('• Modal Habitación Miniatura (MiniatureFloatingRoomModal): Editor de interiores 3D en cuadrícula -5..+5 con 3 temas visuales, 10 piezas miniatura y 3 presets rápidos.');
    s.push('• Centro de Voz Gemini Live (GeminiLiveVoiceHub): Interfaz de comandos por voz/texto y arbitraje por turnos J1/J2.');

    lines.push({
      id: 'menus-hud-modales',
      number: '02',
      title: 'MENÚS, SUBMENÚS [M], HUD Y MODALES INTERACTIVOS',
      content: s.join('\n'),
    });
  }

  // -------------------------------------------------------------------------
  // 03. CONTROLES, CÁMARAS, OJO EN 1ª PERSONA, GRAVEDAD Y MODOS TÁCTILES
  // -------------------------------------------------------------------------
  {
    const s: string[] = [];
    s.push('--- ATAJOS DE TECLADO ---');
    s.push('• [M] o [Tab]: Abrir / cerrar el Centro de Mando Unificado.');
    s.push('• [H]: Ocultar / mostrar toda la interfaz HUD para vista cinematográfica limpia.');
    s.push('• [G]: Activar / desactivar Gravedad realista sobre el relieve sólido (en modo Gravedad, las pendientes reducen o impulsan la velocidad y el terreno nunca se atraviesa).');
    s.push('• [Espacio]: Saltar en modo Gravedad o ascender suavemente en vuelo libre.');
    s.push('• [W / A / S / D] o Flechas: Desplazar cámara / caminar sobre el globo en dirección de la mirada.');
    s.push('• [Q / E]: Descender / ascender altitud (con límite estricto de suelo sólido que impide atravesar la primera capa del terreno).');
    s.push('• [Shift]: Acelerador de velocidad de desplazamiento.');
    s.push('• [L]: Activar / desactivar Bloqueo de Cursor ("Ojo Libre") en 1ª Persona para mirar 360° y apuntar de -89° (suelo bajo tus pies) hasta +89° (cielo y cenit).');
    s.push('• [F]: Ejecutar directamente la función principal de la estructura que estás mirando en 1ª Persona.');
    s.push('• [1], [2], [3], [4] (en combate de Estadio): [1] Apoyo, [2] Descarga de Arma, [3] Guardia, [4] Pulso Especial.');
    s.push('• [Esc]: Cerrar menús, limpiar selección de tropas RTS, cancelar trazado de obra o liberar cursor.');
    s.push('');
    s.push('--- LOS 3 ESTILOS DE CÁMARA Y ZOOM POR RAYO VISUAL ---');
    s.push('1. Táctica Orbital (tactica-orbital): Vista angular estratégica sobre el globo con órbita y desplazamiento libre.');
    s.push('2. Cenital de Edición (cenital-edicion): Cámara casi vertical orientada a trazar carreteras/muros, editar obras y gestionar cuadrículas.');
    s.push('3. 1ª Persona Inmersiva / Ojo (primera-persona):');
    s.push('   - Inclinación vertical completa de -89° (suelo) a +89° (cielo, nubes volumétricas, sol/luna y auroras).');
    s.push('   - Arrastre táctil o de ratón libre en la escena para orientar la mirada, además de Modo Ojo Libre [L].');
    s.push('   - Zoom inteligente por Rayo Visual: la rueda del ratón o pellizco táctil acerca/aleja exactamente en la dirección 3D hacia donde apunta el ojo (cielo o suelo), con colisión física infranqueable contra la primera capa sólida del terreno.');
    s.push('');
    s.push('--- INSPECCIÓN EN 1ª PERSONA (DETECCIÓN DE MIRADA) ---');
    s.push('Categorías detectadas automáticamente en la barra semitransparente:');
    s.push('• Bóveda Celeste (Disco Solar, Astro Lunar o Cielo/Cenit con rumbo cardinal e inclinación en grados).');
    s.push('• Estructuras Soberanas y Funcionales: Núcleo Central [F], Procesador Cuántico Q-CORE [F], Capital J1/J2 [F / Fortificar / +Tropa], Bancos y Embajadas [F], 40 Estadios [F], 5 Fuentes [F], Ciudades Flotantes [F], Mercados, Armerías, Recolección Pura, Carreteras Trazadas [Fortificar / Reparar / Conectar / Materiales] y Muros Inteligentes.');
    s.push('• Unidades del Mundo (Tropa Aliada / Unidad NPC con HP, oficio, reino, arma y pensamiento actual).');
    s.push('• Recursos, Biomas y Mundo: Dones del Vacío, Reliquias Legendarias, Árboles (Madera/Fruta), Minas, Depósitos Científicos de Recursos, Reinos Externos, Océano Perimetral y Terreno Continental (con Bioma, Altitud en metros y Pendiente en %).');
    s.push('');
    s.push('--- LOS 6 MODOS DE ACCIÓN TÁCTIL / RATÓN (TouchActionMode) ---');
    s.push('1. rts: Selección directa de unidades, estructuras y orden de desplazamiento con clic.');
    s.push('2. caja-rts: Arrastre rectangular (Marquee) para seleccionar múltiples tropas aliadas a la vez.');
    s.push('3. agarrar-obra: Agarra y reubica estructuras propias sobre el terreno y permite rotarlas 45°.');
    s.push('4. trazar-carretera: Traza calzadas curvas continuas con 1 dedo o ratón; se suavizan y reparan bordes automáticamente.');
    s.push('5. trazar-muro: Traza Muros Inteligentes con 1 dedo o ratón; encaja automáticamente a <=14 m de murallas existentes, con previsualización y confirmación.');
    s.push('6. rotar: Modo dedicado de rotación de obras.');

    lines.push({
      id: 'controles-camara-ojo',
      number: '03',
      title: 'CONTROLES, CÁMARAS, OJO EN 1ª PERSONA Y MODOS TÁCTILES',
      content: s.join('\n'),
    });
  }

  // -------------------------------------------------------------------------
  // 04. UNIDADES, 8 OFICIOS, PERSONALIDADES, ACCIONES Y CARTOGRAFÍA 1-50
  // -------------------------------------------------------------------------
  {
    const s: string[] = [];
    s.push(`Inventario inicial de cada nodo: ${INITIAL_NODE_FOOD} Alimento · ${INITIAL_NODE_WOOD} Madera.`);
    s.push('Géneros disponibles: Masculino y Femenino (nombres independientes y renombrables en Inicio -> Unidades).');
    s.push('');
    s.push('--- LOS 8 OFICIOS DE UNIDADES ---');
    PROFESSION_CATALOG.forEach((p, idx) => {
      s.push(`${idx + 1}. ${p.label} (${p.shortLabel} · clave: ${p.key})`);
      s.push(`   Regla de rol: ${p.roleRule}`);
    });
    s.push('');
    s.push('--- LAS 4 PERSONALIDADES AUTÓNOMAS ---');
    for (const pers of PERSONALITY_CATALOG) {
      s.push(`• ${pers.maleLabel} / ${pers.femaleLabel} (${pers.key}): ${pers.description}`);
      s.push(`  Velocidad base: ×${pers.walkSpeedMul} | Pesos decisión (Construir ${pers.buildBias} / Social ${pers.socialBias} / Explorar ${pers.exploreBias}) | Preferencias obra: Muro ${pers.preferredKindWeights.muro}, Puerta ${pers.preferredKindWeights.puerta}, Techo ${pers.preferredKindWeights.techo}`);
      s.push(`  Habilidades prácticas asociadas: ${PRACTICAL_SKILLS_POOL[pers.key].join(', ')}`);
    }
    s.push('');
    s.push('--- ESTADOS DE ACCIÓN DE UNIDAD ---');
    s.push('caminando | construyendo | conversando | explorando | recolectando | atacando');
    s.push('');
    s.push('--- CARTOGRAFÍA NUMÉRICA (CARTAS #1 A #50) ---');
    for (const sampleCard of [1, 15, 40]) {
      const tier = getCardTierInfo(sampleCard);
      s.push(`• Rango ${tier.rangeLabel}: ${tier.tierName} — ${tier.description}`);
    }
    s.push('Asignación natural: Peones/Leñadores/Mineros (#1–10), Constructores/Herreros/Guerreros (#11–25), Eruditos/Comerciantes (#26–50).');
    s.push('');
    s.push('--- UNIDADES ÉLITE EN VENTA POR BANCOS (MONEDAS PAZ) ---');
    for (const bn of BANK_PURCHASABLE_NODES) {
      s.push(`• ${bn.name} — "${bn.title}" (${bn.bankLabel})`);
      s.push(`  Oficio: ${bn.profession} | Carta #${bn.cardNumber} | Arma T${bn.weaponLevel} | HP ${bn.maxHp} | Ataque ${bn.attackPower} | Costo: ${bn.coinCost} Monedas Paz`);
      s.push(`  Habilidad predeterminada: ${bn.predeterminedSkill}`);
      s.push(`  Detalle: ${bn.description}`);
    }

    lines.push({
      id: 'unidades-oficios-cartas',
      number: '04',
      title: 'UNIDADES, 8 OFICIOS, PERSONALIDADES Y CARTOGRAFÍA 1–50',
      content: s.join('\n'),
    });
  }

  // -------------------------------------------------------------------------
  // 05. ARMERÍA CIENTÍFICA, BLINDAJES 3D, HABILIDADES ESPECIALES Y 40 ESTADIOS
  // -------------------------------------------------------------------------
  {
    const s: string[] = [];
    s.push('--- ARMAS CIENTÍFICAS FORJABLES (TIERS 1 A 10 · LÍNEA 4) ---');
    for (const w of SCIENTIFIC_WEAPONS) {
      s.push(`• Tier ${w.tier}: ${w.name} (+${w.bonusDamage} Daño base) | Costo de forja: ${w.craftCostOri} Oricalco + ${w.craftCostEo} Energía Oscura`);
    }
    s.push('');
    s.push('--- EVOLUCIÓN DE BLINDAJE FÍSICO Y VISUAL 3D (TIERS 0 A 10 · LÍNEA 5) ---');
    for (const a of ARMOR_TIERS) {
      s.push(`• Tier ${a.tier}: ${a.name} | Multiplicador HP: ×${a.hpBonusMul.toFixed(2)}`);
    }
    s.push('');
    s.push('--- HABILIDADES ESPECIALES (CANJEADAS CON DONES DEL VACÍO) ---');
    for (const sk of SPECIAL_DON_ABILITIES) {
      s.push(`• ${sk.name} (Costo: ${sk.donCost} Dones) — ${sk.effectSummary}`);
    }
    s.push('');
    s.push('--- ESTILOS DE COMBATE AUTOMÁTICO EN ESTADIOS ---');
    s.push('• Asalto Ofensivo: Mitigación +6%, cadencia 1.00s, crítico 24% (Guerreros/Estrategas).');
    s.push('• Bastión Defensivo: Mitigación +20%, cadencia 1.25s, crítico 12% (Arquitectos/Constructores/Mineros/Herreros).');
    s.push('• Incursión Veloz: Mitigación +10%, cadencia 0.78s, crítico 28% (Exploradores/Rec. Dones/Leñadores).');
    s.push('• Precisión Táctica: Mitigación +14%, cadencia 1.08s, crítico 20% (Equilibrado).');
    s.push('');
    s.push(`--- LOS ${full40Stadiums.length} ESTADIOS DIMENSIONALES (1 CADA 1,000 CUADROS) ---`);
    for (const st of full40Stadiums) {
      s.push(
        `• ${st.name} [${st.id}] | Tier ${st.tier} (${st.style}) | Pos (${st.x}, ${st.z}) | Guardián: ${st.guardianName} ("${st.guardianTitle}", HP ${st.guardianHp}, ATK ${st.guardianAtk}) | Botín: ${st.rewards.auQ} Au-Q, ${st.rewards.alimento} Alim, ${st.rewards.eo} Eo, ${st.rewards.cry} Cry, ${st.rewards.dia} Dia, ${st.rewards.ori} Ori, ${st.rewards.ng} Ng, ${st.rewards.madera} Mad, ${st.rewards.minerales} Min, +${st.rewards.conoc} Conoc, +${st.rewards.fama} Fama`
      );
    }

    lines.push({
      id: 'combate-estadios',
      number: '05',
      title: 'ARMERÍA, BLINDAJES 3D, HABILIDADES ESPECIALES Y 40 ESTADIOS',
      content: s.join('\n'),
    });
  }

  // -------------------------------------------------------------------------
  // 06. LOS 50 DONES DEL VACÍO, 100 TECNOLOGÍAS Y 8 TECNOLOGÍAS BANCARIAS
  // -------------------------------------------------------------------------
  {
    const s: string[] = [];
    s.push('--- LOS 50 DONES DEL VACÍO RECOLECTABLES ---');
    for (const don of DON_50_CATALOG) {
      s.push(`#${String(don.index).padStart(2, '0')} · ${don.name} [${don.categoryLabel}] — ${don.effectSummary}`);
    }
    s.push('');
    s.push('--- LAS 100 TECNOLOGÍAS PROGRESIVAS (10 LÍNEAS × NIVELES I A X) ---');
    for (const line of TECH_LINES) {
      s.push('');
      s.push(`LÍNEA ${line.lineNumber}: ${line.name.toUpperCase()} (${line.domainLabel}) — ${line.summary}`);
      const techs = TECH_100_CATALOG.filter((t) => t.lineId === line.id);
      for (const t of techs) {
        const c = t.cost;
        s.push(
          `  ${t.roman}. ${t.name}: ${t.effect} | Costo: ${c.auQ} Au-Q, ${c.cry} Cry, ${c.eo} Eo, ${c.dia} Dia, ${c.ori} Ori, ${c.ng} Ng, ${c.conoc} Conoc`
        );
      }
    }
    s.push('');
    s.push('--- ÁRBOL DE TECNOLOGÍA DE LOS 3 BANCOS (8 TECNOLOGÍAS CLÁSICAS) ---');
    for (const node of TECH_TREE_CATALOG) {
      const reqText = node.requires.length > 0 ? node.requires.join(', ') : 'Ninguno';
      s.push(`• [${node.branchLabel} · Tier ${node.tier}] ${node.title} (${node.costKnowledge} Conoc) | Req: ${reqText} — ${node.effectSummary}`);
    }

    lines.push({
      id: 'dones-y-tecnologias',
      number: '06',
      title: '50 DONES DEL VACÍO Y 108 TECNOLOGÍAS (MATRIZ 100 + ÁRBOL 8)',
      content: s.join('\n'),
    });
  }

  // -------------------------------------------------------------------------
  // 07. ESTRUCTURAS, 12 SEDES BANCARIAS, MUROS/CARRETERAS, VEHÍCULOS Y CIUDAD FLOTANTE
  // -------------------------------------------------------------------------
  {
    const s: string[] = [];
    s.push('--- ESTRUCTURAS PRINCIPALES CONSTRUIBLES (NODO / JUGADOR) ---');
    for (const st of MAIN_STRUCTURE_SPECS) {
      s.push(`• ${st.label} (${st.kind}) | Costo base: ${st.baseFoodCost} Alimento + ${st.baseWoodCost} Madera | Función: ${st.effectSummary}`);
    }
    s.push('');
    s.push('--- LAS 12 ESTRUCTURAS INSTITUCIONALES BANCARIAS (NO CONSTRUIBLES POR JUGADOR) ---');
    for (const ib of INSTITUTIONAL_BANK_SPECS) {
      s.push(`• ${ib.label} [${ib.tierLabel} · ${ib.bankId}] — ${ib.effectSummary}`);
    }
    s.push('');
    s.push('--- NIVELES DE FORTIFICACIÓN DE MURALLAS Y MUROS INTELIGENTES (NV.0–5) ---');
    for (const w of WALL_FORTIFICATION_TIERS) {
      s.push(`• Nv.${w.level} ${w.name}: +${w.defenseBonusPct}% Defensa | Costo base: ${formatResourceCostText(w.cost)} | ${w.description}`);
    }
    s.push('');
    s.push('--- NIVELES DE FORTIFICACIÓN DE CARRETERAS INTELIGENTES (NV.0–5) ---');
    for (const r of ROAD_FORTIFICATION_TIERS) {
      s.push(`• Nv.${r.level} ${r.name}: +${r.speedBonus} m/s Vel | Peaje ×${r.tollMultiplier} | +${r.defenseBonusPct}% Def | Costo base: ${formatResourceCostText(r.cost)} | ${r.description}`);
    }
    s.push('');
    s.push('--- MERCADO VIAL DE MATERIALES (CON AU-Q DE TRÁFICO) ---');
    for (const item of CONSTRUCTION_MARKET_ITEMS) {
      s.push(`• ${item.name} [${item.cat}] — Costo: ${item.costAuQ} Au-Q Tráfico -> Rinde: ${item.yields} (${item.usage})`);
    }
    s.push('');
    s.push('--- LAS 5 FACCIONES DE VEHÍCULOS LOGÍSTICOS ---');
    for (const vf of VEHICLE_FACTIONS) {
      s.push(`• ${vf.name} (${vf.id}): Vel. fuera de vía ${vf.baseSpeed} m/s | Capacidad ${vf.cargoCapacity} u. | Dimensión ${vf.chassisLength}×${vf.chassisWidth} m | Costo: ${formatResourceCostText(vf.cost)}`);
      s.push(`  ${vf.description}`);
    }
    s.push('');
    s.push('--- CIUDAD FLOTANTE DE AÉTER Y HABITACIÓN MINIATURA 3D ---');
    s.push(`• Costo de Ciudad Flotante: ${FLOATING_CITY_DONES_COST.toLocaleString('es-ES')} Dones + ${FLOATING_CITY_RESOURCE_COST.toLocaleString('es-ES')} de cada uno de los 9 recursos primarios (Tesorería inicial de Dones del jugador: ${PLAYER_INITIAL_DONES_TREASURY.toLocaleString('es-ES')}).`);
    s.push(`• Turismo y Boletos: Requiere Diploma de Turismo en Banco Paz (${BANCO_PAZ_DIPLOMA_DONES_COST} Dones). Rango de boleto: ${FLOATING_CITY_MIN_TICKET_AUQ} a ${FLOATING_CITY_MAX_TICKET_AUQ} Au-Q.`);
    s.push(`• Temas de Habitación Miniatura: ${MINIATURE_ROOM_THEMES.map((t) => t.label).join(' | ')}.`);
    s.push('• Presets de Habitación: Ciudadela Mini (ciudadela-mini), Jardín de Recursos (jardin-recursos) y Limpiar.');
    s.push('• Las 10 Piezas Miniatura Colocables (Cuadrícula -5..+5):');
    for (const mi of MINIATURE_ITEM_CATALOG) {
      s.push(`  - ${mi.label} (${mi.category}): ${mi.description}`);
    }

    lines.push({
      id: 'estructuras-vias-flota-ciudad',
      number: '07',
      title: 'ESTRUCTURAS, 12 SEDES BANCARIAS, VÍAS, MUROS, VEHÍCULOS Y CIUDAD FLOTANTE',
      content: s.join('\n'),
    });
  }

  // -------------------------------------------------------------------------
  // 08. RECURSOS CIENTÍFICOS, ENFOQUES, CARTERA Y MERCADO DINÁMICO
  // -------------------------------------------------------------------------
  {
    const s: string[] = [];
    s.push('--- LOS 9 RECURSOS PRIMARIOS + CONOCIMIENTO + FAMA ---');
    for (const r of RESOURCE_SPECS) {
      s.push(`• ${r.label} (${r.shortLabel} · clave ${r.key}): Precio base mercado ${r.baseMarketPrice} Au-Q | Capacidad base bóveda ${BASE_RESOURCE_STORAGE_CAPS[r.key]} | Inicial estándar ${INITIAL_SCIENTIFIC_RESOURCES[r.key]} (Modo limitado ${LIMITED_STARTING_RESOURCES[r.key]})`);
    }
    s.push(`• Conocimiento Cuántico (conoc): Base almacén ${BASE_RESOURCE_STORAGE_CAPS.conoc} (desbloquea tecnologías).`);
    s.push(`• Fama y Prestigio (fama): Base almacén ${BASE_RESOURCE_STORAGE_CAPS.fama}.`);
    s.push(`• Monedas Paz (divisa institucional bancaria): Inicial limitado ${LIMITED_INITIAL_PAZ_COINS}, Dones iniciales limitados ${LIMITED_INITIAL_DONES}.`);
    s.push('  Fórmula de ampliación de bóvedas: cada Centro de Recolección Pura, Mercado, Nivel de Muralla y Expansión N² incrementa los topes máximos de almacenamiento.');
    s.push('');
    s.push('--- LOS 8 ENFOQUES DE RECOLECCIÓN CIENTÍFICA ---');
    s.push(GATHER_FOCUS_OPTIONS.map((g) => `• ${g.label} (${g.key})`).join('\n'));
    s.push('Nota: Línea 6 Nivel VII ("Dualidad de Enfoque Cuántico") permite activar 2 Enfoques simultáneos.');
    s.push('');
    s.push('--- CARTERA ESTRATÉGICA (4 BOLSILLOS Y 8 PROPÓSITOS DE INVERSIÓN) ---');
    s.push('Bolsillos iniciales:');
    for (const pk of INITIAL_WALLET_POCKETS) {
      s.push(`• ${pk.label} (${pk.splitPct}% reparto automático · saldo inicial ${pk.balanceAuQ} Au-Q · propósito inicial: ${pk.purpose})`);
    }
    s.push('Los 8 propósitos ejecutables:');
    for (const wp of WALLET_PURPOSE_OPTIONS) {
      s.push(`• ${wp.label} (${wp.actionLabel}): ${wp.effectDesc}`);
    }
    s.push('');
    s.push('--- MERCADO DINÁMICO Y LOS 12 OBJETOS ARTESANALES DE NPC ---');
    s.push('Los precios fluctúan según presión de oferta/demanda + ondas macro entre 0.45× y 2.95× del precio base (Au-Q siempre = 1).');
    s.push(`Gustos personales de NPC (${EXPANDED_NPC_TASTES.length}): ${EXPANDED_NPC_TASTES.join(', ')}.`);
    for (const it of NPC_ARTISAN_ITEMS) {
      s.push(`• ${it.name} (${it.id}) | Recurso: ${it.resourceKey} | Base ${it.basePriceAuQ} Au-Q | Fabricantes: ${it.makerProfessions.join(', ')} | Gustos afines: ${it.matchingTastes.join(', ')}`);
      s.push(`  ${it.description}`);
    }

    lines.push({
      id: 'recursos-cartera-mercado',
      number: '08',
      title: 'RECURSOS CIENTÍFICOS, ENFOQUES, CARTERA Y MERCADO ARTESANAL',
      content: s.join('\n'),
    });
  }

  // -------------------------------------------------------------------------
  // 09. GEOGRAFÍA DEL GLOBO TERRÁQUEO, BIOMAS, REINOS IA Y DIPLOMACIA
  // -------------------------------------------------------------------------
  {
    const s: string[] = [];
    s.push('--- GEOGRAFÍA DEL GLOBO TERRÁQUEO Y FÍSICA DE SUELO SÓLIDO ---');
    s.push('• Meseta del Núcleo Central: Planicie nivelada en (0, 0) hasta radio 150 m (transición orgánica hasta 340 m) para garantizar obras alineadas al suelo.');
    s.push('• Continentes Secos y Relieve Multi-Octava: Cadenas montañosas, valles verdes, bosques frondosos en cuencas húmedas, mesetas rocosas y acantilados.');
    s.push('• Océano Perimetral Minimalista: El interior continental permanece seco y sólido; el agua oceánica únicamente rodea el borde exterior del mapa (94.5% a 99.2% del radio del mundo) para delimitar el globo.');
    s.push('• Suelo Sólido Infranqueable: Muestreo espacial de superficie (getSolidSurfaceCeiling en radio 4.2 m) que impide en todo momento que la cámara o su frustum atraviesen la primera capa del terreno.');
    s.push('• Gravedad y Pendientes [G]: En modo gravedad activada, la inclinación real del terreno (pendiente %) frena los ascensos pronunciados e impulsa los descensos.');
    s.push('• Los 6 Biomas del Globo: Océano (oceano), Costa (costa), Pradera (pradera), Bosque (bosque), Meseta (meseta) y Montaña Alpina (montana).');
    s.push('• Tamaños de Mapa Dinámicos (Sistema -> Mapa, Vista y Cielo): Pequeño (30,000 m), Estándar (100,000 m · 40,000 cuadros) y Personalizado (10,000 a 300,000 m).');
    s.push('');
    s.push('--- REINOS IA Y DIPLOMACIA DE CARTAS ---');
    s.push('• Reinos Autónomos: Los nodos que acumulan afinidad consolidan Reinos con Cúpula Capital, muralla defensiva N² y expansión territorial.');
    s.push('• Diálogo Libre entre Cartas #1–50: Al encontrarse dos nodos comparan su Banco (Munddi, Paz, Fe), sinergia de oficios (Herrero↔Guerrero, Leñador↔Constructor, Minero↔Herrero, Comerciante↔Rec. Dones), personalidad y diferencia de jerarquía para emitir veredicto Aliado o Enemigo y pensamientos internos.');
    s.push('• Tratados del Jugador: Puedes fijar postura diplomática Paz / Neutral / Hostil hacia cada Reino Externo desde Mundo -> Reinos Externos.');

    lines.push({
      id: 'geografia-reinos-diplomacia',
      number: '09',
      title: 'GEOGRAFÍA DEL GLOBO TERRÁQUEO, FÍSICA SÓLIDA, REINOS IA Y DIPLOMACIA',
      content: s.join('\n'),
    });
  }

  // -------------------------------------------------------------------------
  // 10. DOCTRINAS, REENCARNACIÓN (5 ORÁCULOS Y 5 FUENTES), CRÓNICAS, EVENTOS Y LOGROS
  // -------------------------------------------------------------------------
  {
    const s: string[] = [];
    s.push('--- LAS 6 DOCTRINAS DE ALINEACIÓN DEL CONQUISTADOR ---');
    for (const al of CONQUEROR_ALIGNMENTS) {
      s.push(`• ${al.name} — ${al.subtitle} (Líder: ${al.leaderLabel})`);
      s.push(`  Bonos: ${al.bonusesLabel}`);
      s.push(`  ${al.doctrineSummary}`);
    }
    s.push('');
    s.push('--- SISTEMA DE REENCARNACIÓN, RENCOR Y CONSEJO DE LOS 5 ORÁCULOS IA ---');
    s.push(`Reglas del Ritual de Retorno: Requiere mínimo ${REINCARNATION_MIN_ALLIES} aliados vivos, ${REINCARNATION_ORICALCO_COST} Oricalco y ${REINCARNATION_DONES_COST} Dones (1 por aliado invocador).`);
    s.push('Ciclo de Vendetta: Los caídos reencarnados en santuarios lejanos generan registros de Rencor; el jugador puede Perseguir Venganza o Romper el Rencor mediante pacto de paz para evitar el Conflicto Global.');
    s.push('Las 5 Fuentes de la Reencarnación:');
    for (const ft of REINCARNATION_FOUNTAINS) {
      s.push(`• ${ft.name} (${ft.id}) — ${ft.subtitle} | Coordenadas (${ft.x}, ${ft.z})`);
    }
    s.push('Los 5 Oráculos del Consejo (Ofrendas de Dones potencian los Estadios):');
    for (const oc of COUNCIL_ORACLES) {
      s.push(`• ${oc.aiName} [${oc.bankLabel}] — ${oc.tagline}`);
      s.push(`  ${oc.donAdviceTitle}: ${oc.donAdviceBody}`);
      s.push(`  Bono acumulado en Estadio: ${oc.stadiumBuffSummary}`);
    }
    s.push('');
    s.push('--- LAS 18 CRÓNICAS DESBLOQUEABLES DEL AÉTER ---');
    for (const cr of AETER_CHRONICLES) {
      s.push(`• ${cr.name} (${cr.id}): ${cr.desc} | Recompensa: +${cr.reward.exp} EXP, +${cr.reward.conoc} Conoc, +${cr.reward.fama} Fama, +${cr.reward.cry} Cry`);
      s.push(`  Relato: ${cr.story}`);
    }
    s.push('');
    s.push('--- LOS 7 EVENTOS MUNDIALES DEL AÉTER ---');
    for (const ev of AETER_WORLD_EVENTS) {
      s.push(`• ${ev.title} (${ev.id}): ${ev.body} | Recompensa: +${ev.rewardConoc} Conoc, +${ev.rewardCry} Cry, +${ev.rewardFama} Fama${ev.bonusProdTurns > 0 ? `, +${ev.bonusProdTurns} turnos prod.` : ''}`);
    }
    s.push('');
    s.push('--- LOS 6 LOGROS SOBERANOS DEL REINO ---');
    for (const ac of KINGDOM_ACHIEVEMENTS) {
      s.push(`• ${ac.title} (${ac.id}): ${ac.description} | Recompensa: +${ac.rewardAuQ} Au-Q, +${ac.rewardConoc} Conoc`);
    }

    lines.push({
      id: 'doctrinas-reencarnacion-cronicas',
      number: '10',
      title: 'DOCTRINAS, REENCARNACIÓN, ORÁCULOS IA, CRÓNICAS, EVENTOS Y LOGROS',
      content: s.join('\n'),
    });
  }

  // -------------------------------------------------------------------------
  // 11. SISTEMA: CIELOS, Q-CORE, BANDA SONORA, GUARDADO, SALAS Y DUELO 2J
  // -------------------------------------------------------------------------
  {
    const s: string[] = [];
    s.push('--- LOS 5 PRESETS DE CIELO ATMOSFÉRICO (SHADER PBR VOLUMÉTRICO) ---');
    for (const sky of SKY_PRESETS) {
      s.push(`• ${sky.label} (${sky.id}): ${sky.detail}`);
    }
    s.push('');
    s.push('--- PRESETS DE SUELO Y ESTILO DE COLISEOS ---');
    s.push('Suelos: ' + FLOOR_PRESETS.map((f) => `${f.label} (${f.detail})`).join(' | '));
    s.push('Coliseos: ' + COLISEUM_PRESETS.map((c) => `${c.label} (${c.detail})`).join(' | '));
    s.push('');
    s.push('--- LOS 3 MODOS DEL PROCESADOR CUÁNTICO (Q-CORE) ---');
    for (const qm of QUANTUM_QUALITY_MODES) {
      s.push(`• ${qm.label} (${qm.shortLabel}): ${qm.description}`);
    }
    s.push('');
    s.push('--- BANDA SONORA ORIGINAL (8 PISTAS INTEGRALES EN EL REPRODUCTOR) ---');
    SOUNDTRACK_LIST.forEach((tr, i) => {
      s.push(`${i + 1}. ${tr.title} — ${tr.artist} (/assets/aistudio/${tr.file})`);
    });
    s.push('');
    s.push('--- PERSISTENCIA, GUARDADO EN 3 RANURAS Y REINICIO ---');
    s.push('• 3 Ranuras locales independientes con conteo de ciudadanos, reinos, obras, carreteras, muros y recursos.');
    s.push('• Exportación e importación completa mediante archivos .json portátiles.');
    s.push('• Reinicio seguro de partida en 2 pasos de confirmación sin alertas intrusivas.');
    s.push('');
    s.push('--- MULTIJUGADOR LOCAL POR TURNOS (J1 VS J2) Y VOZ GEMINI LIVE ---');
    s.push('• Jugador 1 (Mi Reino) y Jugador 2 (Coalición) comparten dispositivo alternando el control activo de voz/texto y órdenes tácticas.');
    s.push('• La IA reconoce qué jugador está en turno para construir obras, fortificar muros, mover tropas o ceder el turno.');
    s.push('');
    s.push('--- REGISTRO DE SALAS Y ENTORNOS DEL MOTOR ---');
    for (const rm of Object.values(ROOM_METADATA)) {
      s.push(`• [${rm.code}] ${rm.shortTitle} (${rm.dimensions} · ${rm.engineLabel}): ${rm.description}`);
    }

    lines.push({
      id: 'sistema-motor-ost-guardado',
      number: '11',
      title: 'SISTEMA: CIELOS, MOTOR Q-CORE, BANDA SONORA, GUARDADO Y DUELO 2J',
      content: s.join('\n'),
    });
  }

  return lines;
}

export function buildFullGameCodexText(): string {
  const sections = buildCodexSections();
  const divider = '================================================================================';
  const header = [
    divider,
    'CÓDICE COMPLETO OFICIAL · PIARA ETERNO: LA CONVERGENCIA DIMENSIONAL',
    'Documento Maestro Integral en Texto Plano Copiable (.TXT)',
    `Secciones: ${sections.length} | Cobertura: Menús [M], HUD, Controles, Cámara/Ojo 1ª Persona,`,
    'Unidades (8 Oficios), Personalidades, Cartas 1–50, 50 Dones, 108 Tecnologías,',
    '40 Estadios, 12 Sedes Bancarias, 5 Fuentes, 5 Oráculos, Estructuras, Vías/Muros,',
    'Vehículos, Ciudad Flotante, Recursos, Mercado, Geografía del Globo, Lore y Sistema.',
    divider,
    '',
    'ÍNDICE DE SECCIONES:',
    ...sections.map((sec) => `  ${sec.number}. ${sec.title}`),
    '',
  ].join('\n');

  const body = sections
    .map((sec) => [divider, `${sec.number}. ${sec.title}`, divider, sec.content, ''].join('\n'))
    .join('\n');

  return `${header}\n${body}`.trimEnd() + '\n';
}

export const FULL_GAME_CODEX_TEXT = buildFullGameCodexText();

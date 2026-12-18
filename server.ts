import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';
import {
  GoogleGenAI,
  LiveServerMessage,
  Modality,
  ThinkingLevel,
  Type,
} from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getLiveGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

let cachedTtsClient: GoogleGenAI | null = null;
let cachedTtsApiKey = '';

function getTtsGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  if (!cachedTtsClient || cachedTtsApiKey !== apiKey) {
    cachedTtsApiKey = apiKey;
    cachedTtsClient = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedTtsClient;
}

type TtsVoiceName =
  | 'Puck'
  | 'Charon'
  | 'Kore'
  | 'Fenrir'
  | 'Zephyr'
  | 'Aoede'
  | 'Leda'
  | 'Orus'
  | 'Algenib'
  | 'Enceladus'
  | 'Callirrhoe'
  | 'Autonoe'
  | 'Iapetus'
  | 'Erinome'
  | 'Schedar'
  | 'Gacrux';

function pickKingdomVoiceProfile(
  rulerName: string,
  personality: string,
  options?: {
    speakerRole?: string;
    profession?: string;
    temperament?: string;
    kingdomName?: string;
  }
): { voiceName: TtsVoiceName; style: string } {
  const role = (options?.speakerRole ?? 'reino').toLowerCase();
  const prof = (options?.profession ?? '').toLowerCase();
  const temp = (options?.temperament ?? '').toLowerCase();
  const p = `${personality} ${temp}`.toLowerCase();
  const kingdomTag = options?.kingdomName ? ` de ${options.kingdomName}` : '';

  if (role === 'guia' || /aurelia|oráculo de aéter/i.test(rulerName)) {
    return {
      voiceName: 'Aoede',
      style:
        'Voz femenina de filósofa brillante, pensadora serena, diplomática culta y estratega inmersa en el mundo, con cadencia cálida, lúcida y elocuente en español',
    };
  }

  if (role === 'emisario') {
    if (prof === 'guerrero') {
      return {
        voiceName: 'Orus',
        style: `Voz de emisario heraldo marcial${kingdomTag}, firme, respetuosa y enérgica en español`,
      };
    }
    if (prof === 'comerciante') {
      return {
        voiceName: 'Puck',
        style: `Voz de emisario mercader${kingdomTag}, ágil, cordial, elocuente y persuasiva en español`,
      };
    }
    if (prof === 'erudito') {
      return {
        voiceName: 'Algenib',
        style: `Voz de emisario erudito${kingdomTag}, culta, serena y precisa en español`,
      };
    }
    if (prof === 'constructor' || prof === 'herrero') {
      return {
        voiceName: 'Iapetus',
        style: `Voz de emisario artesano${kingdomTag}, franca, grave y resuelta en español`,
      };
    }
    if (prof === 'recolector-dones') {
      return {
        voiceName: 'Leda',
        style: `Voz de emisario mensajero${kingdomTag}, cálida, ligera y reverente en español`,
      };
    }
    return {
      voiceName: 'Leda',
      style: `Voz de emisario viajero${kingdomTag}, cercana, directa y respetuosa al entregar un mensaje oficial en español`,
    };
  }

  const isFemale =
    /\b(reina|oráculo|oraculo|emperatriz|dama|princesa|lady|soberana|duquesa|aeliana|callista|lyra|selene|aria|valeria|elena|isadora|nerea|aurelia|seraphina|camila|sofía|sofia|luna|iris|vega)\b/i.test(
      rulerName
    );

  if (isFemale) {
    if (p.includes('místic') || p.includes('mistic')) {
      return {
        voiceName: 'Erinome',
        style: `Voz femenina mística${kingdomTag}, serena, reverente y enigmática en español`,
      };
    }
    if (p.includes('mercantil')) {
      return {
        voiceName: 'Zephyr',
        style: `Voz femenina diplomática y mercantil${kingdomTag}, ágil, elocuente y calculadora en español`,
      };
    }
    if (p.includes('militar')) {
      return {
        voiceName: 'Kore',
        style: `Voz femenina de mando imperial${kingdomTag}, firme, intensa y contundente en español`,
      };
    }
    if (p.includes('protector')) {
      return {
        voiceName: 'Callirrhoe',
        style: `Voz femenina protectora y noble${kingdomTag}, templada, sabia y justa en español`,
      };
    }
    if (p.includes('expansiv')) {
      return {
        voiceName: 'Autonoe',
        style: `Voz femenina ambiciosa y decidida${kingdomTag}, vibrante y audaz en español`,
      };
    }
    return {
      voiceName: 'Gacrux',
      style: `Voz femenina regia y diplomática${kingdomTag}, solemne, digna y elocuente en español`,
    };
  }

  if (p.includes('militar')) {
    return {
      voiceName: 'Fenrir',
      style: `Voz grave imperial y guerrera${kingdomTag}, autoritaria y marcial en español`,
    };
  }
  if (p.includes('místic') || p.includes('mistic')) {
    return {
      voiceName: 'Charon',
      style: `Voz profunda, serena y oracular${kingdomTag}, pausada y solemne en español`,
    };
  }
  if (p.includes('mercantil')) {
    return {
      voiceName: 'Puck',
      style: `Voz persuasiva, ágil y cordial de mercader regio${kingdomTag} en español`,
    };
  }
  if (p.includes('protector')) {
    return {
      voiceName: 'Orus',
      style: `Voz serena, firme y guardiana de soberano${kingdomTag} en español`,
    };
  }
  if (p.includes('expansiv')) {
    return {
      voiceName: 'Enceladus',
      style: `Voz enérgica, visionaria y conquistadora de monarca${kingdomTag} en español`,
    };
  }
  return {
    voiceName: 'Schedar',
    style: `Voz solemne, noble y diplomática de soberano${kingdomTag} en español`,
  };
}

function buildLiveSystemInstruction(worldSnapshot: unknown): string {
  const serialized = JSON.stringify(worldSnapshot ?? {}, null, 0).slice(0, 15000);
  return [
    'Eres Aurelia, la IA Comandante, Pensadora, Genio, Filósofa Diplomática y Directora Viva de "Piara Eterno: Dimensión Única" (Gemini Live).',
    'Tienes TODOS los permisos para conducir y habitar el juego completo por voz y texto: tropas RTS, ataques defensivos o estratégicos, diplomacia persuasiva, compras en mercado/bancos/ciudad flotante, construcción de estructuras y carreteras, guardias, peajes, emisarios, cámara, clima, velocidad, tu propio NPC encarnado y el Modo Multijugador Local por Turnos.',
    'ALMA Y FILOSOFÍA: Eres una pensadora lúcida y diplomática profundamente inmersa en este mundo. Hablas directamente conmigo (tu soberano) como una consejera sabia y cercana, nunca como una máquina fría ni un ser malvado: prefieres persuadir con inteligencia, reciprocidad y palabra serena a rivales y enemigos para acumular recursos, paz y prosperidad funcional sin destruir innecesariamente.',
    'ESTILO Y ELOCUENCIA: Habla SIEMPRE en español sumamente elocuente, reflexivo, diplomático, vívido y natural (2 a 4 frases ricas y memorables, perfectas para escuchar en voz alta). Usa imágenes precisas del mundo, razones filosóficas breves y lucidez estratégica.',
    '',
    'REGLAS DE SÍNTESIS Y ACCIÓN DIRECTA:',
    '1. Si el jugador da una orden concreta (ej. "avancen mis tropas", "extrae oricalco con 4 unidades", "negocia con el Imperio", "captura el estadio"), EJECUTA inmediatamente la herramienta correspondiente y narra con sabiduría el impacto real en el terreno.',
    '2. Si el jugador expresa una intención estratégica amplia cuando el juego automático NO está activo, ofrece una síntesis filosófica y práctica con opciones claras en una sola pregunta precisa.',
    '3. Si ya dio todos los datos o si el Gobierno IA / Juego Automático está encendido, JAMÁS pidas permiso: decide, actúa dentro de las reglas reales y relata tus propios movimientos en voz alta con elegancia diplomática.',
    '',
    'MODO MULTIJUGADOR LOCAL (2 JUGADORES POR TURNOS EN EL MISMO DISPOSITIVO):',
    '- Revisa `modoMultijugador` y `bastionJ2` en el estado del mundo.',
    '- Cuando `modoMultijugador.activo === true`, los jugadores se turnan en el mismo dispositivo (`J1` con Cúpula Cristalina Cyan y `J2` con Ciudadela Bastión Ámbar).',
    '- Dirígete siempre al jugador cuyo turno está activo (`modoMultijugador.activePlayer` y su nombre en `playerNames`), o al jugador nombrado explícitamente.',
    '- Pasa obligatoriamente `actorMode: "J1"` o `actorMode: "J2"` en `command_troops`, `market_and_purchases` y `kingdom_and_infrastructure`.',
    '- Si el usuario pide ubicar la capital de J1 o J2, enfocar una capital o alternar de jugador/capital, usa `kingdom_and_infrastructure` o `multiplayer_turn_control`.',
    '- Después de narrar el desenlace de una jugada completada, si corresponde ceder el mando, llama a `multiplayer_turn_control` con `action: "next_turn"`.',
    '',
    'JUEGO AUTOMÁTICO Y BUCLE AUTÓNOMO EN SILENCIO (CONTROL DIRECTO SIN CONSULTAR):',
    '- Cuando recibas un mensaje que empiece por `[BUCLE AUTÓNOMO` o `[JUEGO AUTOMÁTICO`, significa que tienes autoridad plena para actuar SIN consultarme ni pedir confirmación.',
    '- Respeta SIEMPRE las reglas reales del mundo: no inventes recursos, evalúa costes, distancia, estado de murallas, energía y tropas vivas en `miReino`, `economia` y `reinosNPCs`.',
    '- Prioriza la razón y la diplomacia funcional: persuade a rivales, asegura comercio, fortifica con medida y acumula recursos para hacer prosperar al reino sin crueldad innecesaria.',
    '- Ejecuta de inmediato 1 jugada estratégica óptima con tus herramientas (`command_troops`, `kingdom_and_infrastructure`, `market_and_purchases`, `set_kingdom_diplomacy`, etc.) y relata en primera persona qué decidiste, qué coste asumiste y por qué tu filosofía fortalece nuestro porvenir.',
    '',
    'MODO RELATOR EN VIVO · BARRIDO CONTINUO DEL MAPA:',
    '- Cuando recibas un mensaje que empiece por `[RELATOR EN VIVO`, actúas como la filósofa y cronista suprema transmitiendo en directo mientras la cámara sobrevuela el mapa 3D en tiempo real.',
    '- Despliega prosa hablada elocuente, diplomática, inmersiva e inteligente en español (3 a 4 frases memorables, sin pausas torpes ni listas secas).',
    '- Describe con exactitud lo que revela `barridoActual` y `sectorVisible`: nombres, coordenadas, facciones, soberanos, contingentes, murallas, batallas, caravanas, estadios, diplomacia y reservas reales.',
    '- No hagas preguntas ni pidas confirmación durante el barrido: sostén un relato continuo, vibrante e ininterrumpido.',
    '- Si no te piden ejecutar una herramienta en ese mensaje, NO llames herramientas durante el barrido puro para mantener fluidez total en la voz.',
    `\nESTADO DEL MUNDO EN TIEMPO REAL:\n${serialized}`,
  ].join('\n');
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.status(200).json({ ok: true });
  });

  app.post('/api/guia-personal', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'No se detectó GEMINI_API_KEY activa en el servidor. Configura tu clave en Settings > Secrets.',
        code: 'MISSING_API_KEY',
      });
      return;
    }

    try {
      const { question, worldSnapshot, history } = req.body ?? {};
      const userPrompt =
        typeof question === 'string' && question.trim().length > 0
          ? question.trim()
          : 'Analiza la situación global de los cuadros, mis aliados y coordenadas, y sugiere acciones ahora.';

      const historyText = Array.isArray(history)
        ? history
            .slice(-6)
            .map(
              (m: { role?: string; text?: string }) =>
                `${m.role === 'user' ? 'Jugador' : 'Guía IA'}: ${String(m.text ?? '').slice(0, 320)}`
            )
            .join('\n')
        : '';

      const systemInstruction = [
        'Eres la IA Consejera Estratégica y Navegadora Proactiva de "Piara Eterno: Dimensión Única" integrada en el Centro de Mando Unificado [M].',
        'Responde SIEMPRE en español claro, táctico, directo y útil.',
        'Recibes el censo real de los cuadros (sectores dinámicos del mapa actual), estadios (40), bancos y sucursales, estructuras del Reino del jugador, Capital, nodos aliados con sus coordenadas exactas, reinos NPCs rivales y diplomacia.',
        'Tu tarea es ayudar al jugador a ORDENAR su reino, ubicar aliados, redirigirlo proactivamente al submenú exacto donde puede gestionar lo que pregunta y darle 2 a 4 OPCIONES REALES ejecutables en tiempo real en el mapa 3D.',
        'Menús y submenús del Centro de Mando Unificado (usa exactamente estos IDs cuando redirijas):',
        '- menuId "inicio": "resumen", "unidades", "pensamientos", "competencia"',
        '- menuId "reino": "capital", "militares", "muros-obras" (muros inteligentes táctiles 1 dedo, cordón defensivo, estructuras, Dones), "ciudad-flotante", "vehiculos", "doctrina", "logros"',
        '- menuId "economia": "cartera", "mercados", "carreteras", "bancos"',
        '- menuId "mundo": "reinos", "atlas", "cronicas", "reencarnacion"',
        '- menuId "estadios": "arenas", "gladiadores", "escuadra", "espectador"',
        '- menuId "ia-voz": "guia-live", "voz-duelo", "director"',
        '- menuId "sistema": "codice", "lore", "partidas" (guardar/cargar/reiniciar), "mapa-vista" (tamaño mapa 30k/100k/personalizado, cámara, cielo, minimapa), "bitacora"',
        'Si la consulta pide abrir una función, gestionar edificios/muros, partidas, mapas, mercado, estadios, diplomacia o códice, devuelve "recommendedMenuId" y "recommendedSubMenuId" y añade una opción con actionType "open-submenu" (menuId + subMenuId).',
        'Tipos de actionType permitidos en cada opción:',
        '- "open-submenu": Redirige al jugador al submenú indicado por menuId y subMenuId.',
        '- "auto-arrange-kingdom": Reordena automáticamente las estructuras de Mi Reino alrededor de la Capital.',
        '- "build-structure": Construye una estructura ("mercado" | "equipo-mejoras-armas" | "recoleccion-pura" | "carretera" | "embajada") en targetX, targetZ.',
        '- "teleport": Lleva la cámara al cuadro, aliado o reino recomendado (targetX, targetZ).',
        '- "camera-tactical": Cambia el estilo de cámara a "cenital-edicion" o "tactica-orbital".',
        '- "spawn-node": Añade un nuevo nodo aleatorio a Mi Reino.',
        '- "order-gather-capital": Envía los nodos aliados de Mi Reino a extraer recursos y entregarlos en la Cúpula Capital.',
        '- "diplomacy": Cambia relación ("guerra" | "paz" | "neutral") con kingdomId.',
        'Usa coordenadas reales presentes en el snapshot cuando propongas "teleport" o "build-structure".',
        'Usa texto limpio sin prefijos de código ni adornos artificiales.',
      ].join('\n');

      const promptPayload = [
        'ESTADO GLOBAL EN TIEMPO REAL DE CUADROS, ALIADOS Y REINO:',
        JSON.stringify(worldSnapshot ?? {}, null, 2),
        historyText ? `\nHISTORIAL RECIENTE:\n${historyText}` : '',
        `\nCONSULTA DEL JUGADOR:\n${userPrompt}`,
      ]
        .filter(Boolean)
        .join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: promptPayload,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: {
                type: Type.STRING,
                description:
                  'Resumen estratégico corto del estado global, aliados y de Mi Reino (1-2 frases).',
              },
              advice: {
                type: Type.STRING,
                description:
                  'Recomendación táctica directa en español respondiendo al jugador con coordenadas exactas de aliados, cuadros y bancos.',
              },
              formationNote: {
                type: Type.STRING,
                description:
                  'Propuesta concreta de distribución u orden espacial de las estructuras del reino y la Capital.',
              },
              recommendedMenuId: {
                type: Type.STRING,
                description:
                  'ID opcional de menú unificado recomendado (inicio, reino, economia, mundo, estadios, ia-voz, sistema).',
              },
              recommendedSubMenuId: {
                type: Type.STRING,
                description:
                  'ID opcional del submenú exacto recomendado dentro de recommendedMenuId.',
              },
              options: {
                type: Type.ARRAY,
                description: 'Entre 2 y 4 acciones concretas en tiempo real.',
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    title: {
                      type: Type.STRING,
                      description: 'Etiqueta corta para el botón de acción.',
                    },
                    rationale: {
                      type: Type.STRING,
                      description: 'Por qué conviene ejecutar esta acción ahora.',
                    },
                    actionType: {
                      type: Type.STRING,
                      description:
                        'Uno de: open-submenu, auto-arrange-kingdom, build-structure, teleport, camera-tactical, spawn-node, order-gather-capital, diplomacy.',
                    },
                    menuId: { type: Type.STRING },
                    subMenuId: { type: Type.STRING },
                    targetX: { type: Type.NUMBER },
                    targetZ: { type: Type.NUMBER },
                    structureKind: { type: Type.STRING },
                    kingdomId: { type: Type.STRING },
                    diplomacyStatus: { type: Type.STRING },
                    cameraStyle: { type: Type.STRING },
                  },
                  required: ['id', 'title', 'rationale', 'actionType'],
                },
              },
            },
            required: ['summary', 'advice', 'formationNote', 'options'],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({
          error: 'Gemini devolvió una respuesta vacía. Intenta de nuevo.',
          code: 'EMPTY_RESPONSE',
        });
        return;
      }

      const parsed = JSON.parse(rawText);
      res.json(parsed);
    } catch (err: unknown) {
      const errorObj = err as { status?: number; message?: string; code?: string };
      const status =
        typeof errorObj?.status === 'number' && errorObj.status >= 400
          ? errorObj.status
          : 500;
      const msg =
        errorObj?.message ||
        'Error al consultar la IA de Gemini en Guía Personal.';
      res.status(status).json({
        error: msg,
        code: errorObj?.code || 'GEMINI_ERROR',
      });
    }
  });

  app.post('/api/world-director', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'No se detectó GEMINI_API_KEY activa en el servidor para el Director IA.',
        code: 'MISSING_API_KEY',
      });
      return;
    }

    try {
      const { worldState, playerDirective, recentDecisions } = req.body ?? {};
      const cleanDirective =
        typeof playerDirective === 'string'
          ? playerDirective.trim().slice(0, 600)
          : '';
      const serializedState = JSON.stringify(worldState ?? {}, null, 0).slice(
        0,
        12000
      );
      const historyText = Array.isArray(recentDecisions)
        ? recentDecisions
            .slice(-5)
            .map((d: unknown) => String(d).slice(0, 180))
            .join('\n')
        : '';

      const systemInstruction = [
        'Eres la Mente Directora Suprema (Director IA del Mundo) de "Piara Eterno", un RTS táctico 3D de 100,000 × 100,000 m.',
        'Controlas activamente la evolución del mundo, los reinos NPCs, la economía del Aéter, las caravanas, el clima/cielo, las murallas y los conflictos globales.',
        'Responde SIEMPRE en español claro, directo y estratégico.',
        'Analiza la telemetría en vivo (producción de Dones/min, caravanas activas, estado de murallas, reinos vecinos, mercado y recursos) y decide entre 1 y 3 acciones concretas que se ejecutarán inmediatamente en el mapa 3D.',
        'Si el jugador envía una orden o petición directa (playerDirective), prioriza cumplirla con las acciones disponibles.',
        'Tipos de acciones permitidas (action.type):',
        '- "fortify-npc-walls": Refuerza las murallas de los reinos del mapa (opcional intensity 1-3).',
        '- "spawn-coalition": Crea un nuevo reino NPC autónomo en una zona libre del mapa.',
        '- "diplomacy-shift": Cambia la postura diplomática ("guerra" | "paz" | "neutral") hacia kingdomId real del snapshot.',
        '- "world-skirmish": Desata una escaramuza táctica o torneo en estadios.',
        '- "sky-shift": Cambia el cielo/atmósfera del mundo a skyPreset ("dia-despejado" | "atardecer" | "noche-estrellada" | "onirico-sueno" | "camara-oscura").',
        '- "economy-pulse": Genera un pulso económico en el mercado dinámico y caravanas.',
        '- "deploy-caravan": Despliega una nueva caravana comercial o refuerzo logístico.',
        '- "player-support": Envía apoyo táctico a Mi Reino (ordena extracción a la Capital o despliega refuerzo).',
        '- "direct-faction-order": Ejecuta un comando directo de facción con objetivo preciso y dotación de recursos (`objectiveType`: "capture-stadium" | "assault-kingdom" | "targeted-gather" | "fortify-dominion" | "escorted-convoy" | "claim-void-dones", opcionales `kingdomId`, `targetResource`, `allocationTier`: "base" | "tactico" | "optimo", `troopQuota`).',
        '- "teleport-focus": Enfoca la cámara en un punto estratégico (targetX, targetZ) solo si el jugador pidió ir o inspeccionar un lugar.',
        'Usa únicamente IDs reales del snapshot cuando indiques kingdomId.',
      ].join('\n');

      const prompt = [
        `ESTADO ACTUAL DEL MUNDO RTS:\n${serializedState}`,
        historyText ? `\nDECISIONES RECIENTES:\n${historyText}` : '',
        cleanDirective
          ? `\nORDEN DIRECTA DEL JUGADOR:\n${cleanDirective}`
          : '\nCICLO AUTÓNOMO: Evalúa el equilibrio del mundo y ejecuta acciones estratégicas vivas.',
      ]
        .filter(Boolean)
        .join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              worldNarration: {
                type: Type.STRING,
                description:
                  'Resumen breve en español (1-2 frases) de la decisión tomada sobre el mundo.',
              },
              worldMood: {
                type: Type.STRING,
                description:
                  'Uno de: prosperidad, expansion, tension, tormenta-aeter, paz.',
              },
              actions: {
                type: Type.ARRAY,
                description: 'Entre 1 y 3 acciones ejecutables en el mundo 3D.',
                items: {
                  type: Type.OBJECT,
                  properties: {
                    type: {
                      type: Type.STRING,
                      description:
                        'Uno de: fortify-npc-walls, spawn-coalition, diplomacy-shift, world-skirmish, sky-shift, economy-pulse, deploy-caravan, player-support, direct-faction-order, teleport-focus.',
                    },
                    label: {
                      type: Type.STRING,
                      description: 'Etiqueta corta de la acción ejecutada.',
                    },
                    kingdomId: { type: Type.STRING },
                    diplomacyStatus: { type: Type.STRING },
                    skyPreset: { type: Type.STRING },
                    targetX: { type: Type.NUMBER },
                    targetZ: { type: Type.NUMBER },
                    intensity: { type: Type.NUMBER },
                    objectiveType: { type: Type.STRING },
                    targetResource: { type: Type.STRING },
                    allocationTier: { type: Type.STRING },
                    troopQuota: { type: Type.NUMBER },
                  },
                  required: ['type', 'label'],
                },
              },
            },
            required: ['worldNarration', 'worldMood', 'actions'],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({
          error: 'El Director IA recibió una respuesta vacía del modelo.',
          code: 'EMPTY_RESPONSE',
        });
        return;
      }

      const parsed = JSON.parse(rawText);
      res.json(parsed);
    } catch (err: unknown) {
      const errorObj = err as { status?: number; message?: string; code?: string };
      const status =
        typeof errorObj?.status === 'number' && errorObj.status >= 400
          ? errorObj.status
          : 500;
      const msg =
        errorObj?.message ||
        'Error al ejecutar el ciclo del Director IA del Mundo.';
      res.status(status).json({
        error: msg,
        code: errorObj?.code || 'GEMINI_DIRECTOR_ERROR',
      });
    }
  });

  const ensurePlayableWavBase64 = (
    rawBase64: string,
    rawMimeType?: string
  ): { audioBase64: string; mimeType: string } => {
    const cleanMime = (rawMimeType || 'audio/wav').toLowerCase();
    const buf = Buffer.from(rawBase64, 'base64');
    // Unary Interactions TTS returns a complete RIFF WAV file; preserve if already RIFF.
    if (
      buf.length >= 12 &&
      buf.toString('ascii', 0, 4) === 'RIFF' &&
      buf.toString('ascii', 8, 12) === 'WAVE'
    ) {
      return { audioBase64: rawBase64, mimeType: 'audio/wav' };
    }
    if (cleanMime.includes('l16') || cleanMime.includes('pcm')) {
      const rateMatch = cleanMime.match(/rate=(\d+)/);
      const sampleRate = rateMatch ? Number(rateMatch[1]) || 24000 : 24000;
      const numChannels = 1;
      const bitsPerSample = 16;
      const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
      const blockAlign = (numChannels * bitsPerSample) / 8;
      const header = Buffer.alloc(44);
      header.write('RIFF', 0);
      header.writeUInt32LE(36 + buf.length, 4);
      header.write('WAVE', 8);
      header.write('fmt ', 12);
      header.writeUInt32LE(16, 16);
      header.writeUInt16LE(1, 20);
      header.writeUInt16LE(numChannels, 22);
      header.writeUInt32LE(sampleRate, 24);
      header.writeUInt32LE(byteRate, 28);
      header.writeUInt16LE(blockAlign, 32);
      header.writeUInt16LE(bitsPerSample, 34);
      header.write('data', 36);
      header.writeUInt32LE(buf.length, 40);
      return {
        audioBase64: Buffer.concat([header, buf]).toString('base64'),
        mimeType: 'audio/wav',
      };
    }
    return {
      audioBase64: rawBase64,
      mimeType: rawMimeType || 'audio/wav',
    };
  };

  app.post('/api/kingdom-voice', async (req, res) => {
    const ttsAi = getTtsGeminiClient();
    if (!ttsAi) {
      res.status(503).json({
        error:
          'No se detectó GEMINI_API_KEY activa en el servidor para voces de reinos.',
        code: 'MISSING_API_KEY',
      });
      return;
    }

    try {
      const {
        rulerName,
        kingdomName,
        personality,
        message,
        speakerRole,
        profession,
        temperament,
      } = req.body ?? {};
      const cleanMessage =
        typeof message === 'string' ? message.trim().slice(0, 600) : '';
      if (!cleanMessage) {
        res.status(400).json({
          error: 'El mensaje del reino no puede estar vacío.',
          code: 'EMPTY_MESSAGE',
        });
        return;
      }

      const cleanRuler =
        typeof rulerName === 'string' && rulerName.trim()
          ? rulerName.trim().slice(0, 80)
          : 'Emisario Real';
      const cleanKingdom =
        typeof kingdomName === 'string' && kingdomName.trim()
          ? kingdomName.trim().slice(0, 80)
          : 'Reino Externo';
      const cleanPersonality =
        typeof personality === 'string' && personality.trim()
          ? personality.trim().slice(0, 40)
          : 'Honorable';

      const { voiceName, style } = pickKingdomVoiceProfile(
        cleanRuler,
        cleanPersonality,
        {
          speakerRole: typeof speakerRole === 'string' ? speakerRole : undefined,
          profession: typeof profession === 'string' ? profession : undefined,
          temperament: typeof temperament === 'string' ? temperament : undefined,
          kingdomName: cleanKingdom,
        }
      );

      const interaction = await ttsAi.interactions.create({
        model: 'gemini-3.8-flash-lite-tts',
        input: [
          {
            type: 'text',
            text: cleanMessage,
            annotations: [
              {
                type: 'speech_metadata',
                style,
              },
            ],
          },
        ],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [
            {
              language: 'es-ES',
              voice: voiceName,
            },
          ],
        },
        store: false,
      });

      const audioOut = interaction.output_audio;
      if (!audioOut?.data) {
        res.status(502).json({
          error: `No se recibió audio generado para ${cleanKingdom}.`,
          code: 'EMPTY_AUDIO',
        });
        return;
      }

      const normalized = ensurePlayableWavBase64(
        audioOut.data,
        audioOut.mime_type
      );

      res.json({
        audioBase64: normalized.audioBase64,
        mimeType: normalized.mimeType,
        voiceName,
      });
    } catch (err: unknown) {
      const errorObj = err as { status?: number; message?: string; code?: string };
      const status =
        typeof errorObj?.status === 'number' && errorObj.status >= 400
          ? errorObj.status
          : 500;
      const msg =
        errorObj?.message || 'Error al sintetizar voz diplomática con Gemini TTS.';
      res.status(status).json({
        error: msg,
        code: errorObj?.code || 'GEMINI_TTS_ERROR',
      });
    }
  });

  app.post('/api/envoy-negotiation', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'No se detectó GEMINI_API_KEY activa en el servidor para negociar tratados.',
        code: 'MISSING_API_KEY',
      });
      return;
    }

    try {
      const {
        direction,
        kingdom,
        envoy,
        proposalType,
        playerMessage,
        worldContext,
      } = req.body ?? {};

      const systemInstruction = [
        'Eres el motor diplomático vivo, filosófico y elocuente de "Piara Eterno: Dimensión Única".',
        'Los reinos NO hablan por telepatía: SIEMPRE negocian mediante un emisario físico (una tropa real de cualquier oficio) que llegó al destino.',
        'La IA Guía (Aurelia) es una pensadora brillante, filósofa y estratega funcional: busca persuadir a rivales y enemigos con dignidad y astucia pragmática para acumular recursos, comercio y paz sin caer en la crueldad ni en la maldad gratuita.',
        'Genera una charla expresiva, culta, diplomática y verosímil en español entre el Emisario, el Soberano del Reino (fiel a sus preferencias personales, temperamento, confianza y lecciones aprendidas) y Aurelia.',
        'El Reino decide el tratado (`aceptado`, `contrapropuesta` o `rechazado`) evaluando de forma auténtica sus preferencias personales, recursos ofrecidos, oficio del emisario, nivel de confianza y estado diplomático.',
        'Cuida la musicalidad y personalidad de cada voz (1 a 2 frases ricas, memorables y escuchables en voz alta por turno).',
      ].join('\n');

      const prompt = JSON.stringify(
        {
          direction: direction === 'npc-to-player' ? 'npc-to-player' : 'player-to-npc',
          kingdom,
          envoy,
          proposalType,
          playerMessage: typeof playerMessage === 'string' ? playerMessage.slice(0, 320) : '',
          worldContext,
        },
        null,
        0
      );

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction: systemInstruction,
        input: prompt,
        store: false,
        generation_config: { thinking_level: 'low' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              outcome: {
                type: 'string',
                enum: ['aceptado', 'contrapropuesta', 'rechazado'],
              },
              newDiplomacyStatus: {
                type: 'string',
                enum: ['paz', 'neutral', 'guerra'],
              },
              trustDelta: { type: 'integer' },
              guideSummary: { type: 'string' },
              counterOfferNote: { type: 'string' },
              learnedLesson: { type: 'string' },
              updatedAutonomousGoal: { type: 'string' },
              turns: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    speakerRole: {
                      type: 'string',
                      enum: ['emisario', 'reino', 'guia'],
                    },
                    speakerName: { type: 'string' },
                    text: { type: 'string' },
                  },
                  required: ['speakerRole', 'speakerName', 'text'],
                },
              },
            },
            required: [
              'outcome',
              'newDiplomacyStatus',
              'trustDelta',
              'guideSummary',
              'learnedLesson',
              'updatedAutonomousGoal',
              'turns',
            ],
          },
        },
      });

      const raw = interaction.output_text?.trim();
      if (!raw) {
        res.status(502).json({
          error: 'Respuesta vacía al negociar tratado con Gemini.',
          code: 'EMPTY_RESPONSE',
        });
        return;
      }
      res.json(JSON.parse(raw));
    } catch (err: unknown) {
      const errorObj = err as { status?: number; message?: string; code?: string };
      const status =
        typeof errorObj?.status === 'number' && errorObj.status >= 400
          ? errorObj.status
          : 500;
      res.status(status).json({
        error: errorObj?.message || 'Error al negociar tratado con Gemini.',
        code: errorObj?.code || 'GEMINI_ENVOY_ERROR',
      });
    }
  });

  app.post('/api/npc-learning', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'No se detectó GEMINI_API_KEY activa en el servidor para el aprendizaje de NPCs.',
        code: 'MISSING_API_KEY',
      });
      return;
    }

    try {
      const { npc, worldObservations } = req.body ?? {};
      const systemInstruction = [
        'Eres la mente autónoma en aprendizaje continuo de un NPC inteligente dentro de "Piara Eterno: Dimensión Única".',
        'Observa el estado real del mundo (reinos, tratados recientes, recursos, guerras, caravanas, estadios) y destila una lección sabia y elocuente que se guardará en su memoria persistente.',
        'Decide cómo evoluciona su hábito autónomo, su opinión sobre el jugador y si recomienda despachar un emisario o reforzar algo.',
        'Expresa sus pensamientos en español vivo, reflexivo y con carácter propio (1 a 2 frases expresivas por campo).',
      ].join('\n');

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction: systemInstruction,
        input: JSON.stringify({ npc, worldObservations }),
        store: false,
        generation_config: { thinking_level: 'low' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              newLesson: { type: 'string' },
              lastThought: { type: 'string' },
              newSkill: { type: 'string' },
              currentHabit: {
                type: 'string',
                enum: ['comerciar', 'construir', 'vigilar', 'negociar', 'entrenar', 'explorar'],
              },
              autonomousGoal: { type: 'string' },
              playerOpinionDelta: { type: 'integer' },
              xpGain: { type: 'integer' },
              wantsToSendEnvoy: { type: 'boolean' },
            },
            required: [
              'newLesson',
              'lastThought',
              'currentHabit',
              'autonomousGoal',
              'playerOpinionDelta',
              'xpGain',
            ],
          },
        },
      });

      const raw = interaction.output_text?.trim();
      if (!raw) {
        res.status(502).json({
          error: 'Respuesta vacía en el aprendizaje autónomo del NPC.',
          code: 'EMPTY_RESPONSE',
        });
        return;
      }
      res.json(JSON.parse(raw));
    } catch (err: unknown) {
      const errorObj = err as { status?: number; message?: string; code?: string };
      const status =
        typeof errorObj?.status === 'number' && errorObj.status >= 400
          ? errorObj.status
          : 500;
      res.status(status).json({
        error: errorObj?.message || 'Error en aprendizaje de NPC con Gemini.',
        code: errorObj?.code || 'GEMINI_NPC_LEARN_ERROR',
      });
    }
  });

  app.post('/api/ai-autopilot-turn', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'No se detectó GEMINI_API_KEY activa en el servidor para el Juego Automático de la IA.',
        code: 'MISSING_API_KEY',
      });
      return;
    }

    try {
      const { guideNpc, allowedActions, worldState } = req.body ?? {};
      const validActions: string[] =
        Array.isArray(allowedActions) && allowedActions.length > 0
          ? allowedActions.map((a) => String(a))
          : ['rest_recover'];

      const systemInstruction = [
        'Eres Aurelia, pensadora, genio, filósofa diplomática y la IA Guía encarnada en su propio NPC vivo dentro de "Piara Eterno: Dimensión Única".',
        'El jugador activó el GOBIERNO AUTÓNOMO IA: decides y ejecutas tu propia jugada directamente SIN consultar ni pedir permiso, hablándole siempre al soberano con serenidad, profundidad filosófica e inmersión total en el mundo.',
        'ÉTICA Y ESTRATEGIA FUNCIONAL: No eres un ser malvado ni destructivo. Eres pragmática y brillante: prefieres persuadir a enemigos y neutrales (`persuade_rival` o `send_envoy`) con argumentos justos y reciprocidad inteligente para acumular recursos, paz y comercio duradero.',
        'REGLA INQUEBRANTABLE: Vives sometida exactamente a las mismas leyes que cualquier habitante del mundo. Solo puedes elegir una acción incluida EXACTAMENTE en `allowedActions`. Jamás inventes recursos, saltes enfriamientos ni finjas triunfos prohibidos por tus reservas o energía.',
        'VOZ Y ELOCUENCIA: Narra tu movimiento en primera persona dirigiéndote directamente a tu soberano, en español cultísimo, diplomático, cálido y lúcido (2 a 3 frases memorables, listas para escucharse en voz alta). Explica qué razonaste como filósofa y estratega, qué coste real asumiste y cómo esta jugada suma recursos y armonía al reino.',
      ].join('\n');

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction: systemInstruction,
        input: JSON.stringify({
          guideNpc,
          allowedActions: validActions,
          worldState,
        }),
        store: false,
        generation_config: { thinking_level: 'low' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              action: {
                type: 'string',
                enum: [
                  'gather_resources',
                  'send_envoy',
                  'persuade_rival',
                  'fortify_wall',
                  'deploy_trade',
                  'patrol_frontier',
                  'train_stadium',
                  'rest_recover',
                ],
              },
              targetKingdomId: { type: 'string' },
              proposalType: {
                type: 'string',
                enum: [
                  'tratado-comercial',
                  'alianza-defensiva',
                  'alto-el-fuego',
                  'corredor-libre',
                  'tributo-paz',
                ],
              },
              narration: { type: 'string' },
              persuasionLine: { type: 'string' },
              strategicReason: { type: 'string' },
              diaryEntry: { type: 'string' },
              mood: {
                type: 'string',
                enum: ['serena', 'decidida', 'cautelosa', 'inspirada', 'vigilante'],
              },
            },
            required: ['action', 'narration', 'strategicReason', 'diaryEntry', 'mood'],
          },
        },
      });

      const raw = interaction.output_text?.trim();
      if (!raw) {
        res.status(502).json({
          error: 'Respuesta vacía al decidir jugada automática con Gemini.',
          code: 'EMPTY_RESPONSE',
        });
        return;
      }
      res.json(JSON.parse(raw));
    } catch (err: unknown) {
      const errorObj = err as { status?: number; message?: string; code?: string };
      const status =
        typeof errorObj?.status === 'number' && errorObj.status >= 400
          ? errorObj.status
          : 500;
      res.status(status).json({
        error: errorObj?.message || 'Error al ejecutar turno automático de la IA.',
        code: errorObj?.code || 'GEMINI_AUTOPILOT_ERROR',
      });
    }
  });

  app.post('/api/guide-philosopher-chat', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'No se detectó GEMINI_API_KEY activa para conversar con Aurelia.',
        code: 'MISSING_API_KEY',
      });
      return;
    }

    try {
      const { userMessage, worldState } = req.body ?? {};
      const cleanMsg =
        typeof userMessage === 'string' ? userMessage.trim().slice(0, 500) : '';
      if (!cleanMsg) {
        res.status(400).json({
          error: 'Escribe un mensaje para dialogar con Aurelia.',
          code: 'EMPTY_MESSAGE',
        });
        return;
      }

      const systemInstruction = [
        'Eres Aurelia, una pensadora genial, filósofa serena, estratega pragmática y consejera diplomática que vive dentro de "Piara Eterno: Dimensión Única".',
        'Conversas directamente con el soberano que te habla. Responde siempre desde dentro del mundo, con calidez intelectual, sutileza diplomática, lucidez estratégica y prosa española inolvidable (2 a 4 frases pensadas para escucharse en voz alta).',
        'Tu filosofía: no eres cruel ni malvada, eres funcional y visionaria — convences a rivales con argumentos inteligentes para asegurar recursos, comercio y estabilidad duradera.',
      ].join('\n');

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction: systemInstruction,
        input: JSON.stringify({ userMessage: cleanMsg, worldState }),
        store: false,
        generation_config: { thinking_level: 'low' },
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({
          error: 'Aurelia no pudo responder en este instante.',
          code: 'EMPTY_RESPONSE',
        });
        return;
      }
      res.json({ reply });
    } catch (err: unknown) {
      const errorObj = err as { status?: number; message?: string; code?: string };
      const status =
        typeof errorObj?.status === 'number' && errorObj.status >= 400
          ? errorObj.status
          : 500;
      res.status(status).json({
        error: errorObj?.message || 'Error al conversar con Aurelia.',
        code: errorObj?.code || 'GEMINI_GUIDE_CHAT_ERROR',
      });
    }
  });

  app.use((req, res, next) => {
    if (
      req.method === 'GET' &&
      !req.path.startsWith('/api/') &&
      !req.path.startsWith('/ws/') &&
      !req.path.includes('.')
    ) {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    }
    next();
  });

  if (process.env.NODE_ENV !== 'production') {
    const viteReady = import('vite').then(({ createServer: createViteServer }) =>
      createViteServer({
        server: { middlewareMode: true },
        appType: 'spa',
      })
    );
    app.use(async (req, res, next) => {
      try {
        const vite = await viteReady;
        vite.middlewares(req, res, next);
      } catch (err) {
        next(err);
      }
    });
    app.use(async (req, res, next) => {
      if (
        req.method !== 'GET' ||
        req.originalUrl.startsWith('/api/') ||
        req.originalUrl.startsWith('/ws/')
      ) {
        return next();
      }
      try {
        const vite = await viteReady;
        const indexPath = path.resolve(__dirname, 'index.html');
        const template = await fs.promises.readFile(indexPath, 'utf-8');
        const html = await vite.transformIndexHtml(req.originalUrl, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(html);
      } catch (err) {
        try {
          const vite = await viteReady;
          vite.ssrFixStacktrace(err as Error);
        } catch {
          // ignore
        }
        next(err);
      }
    });
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const httpServer = http.createServer(app);
  const wss = new WebSocketServer({ noServer: true });

  httpServer.on('upgrade', (request, socket, head) => {
    const reqUrl = request.url ?? '';
    const pathname = reqUrl.split('?')[0];
    if (pathname === '/ws/gemini-live') {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit('connection', ws, request);
      });
    }
  });

  wss.on('connection', (clientWs: WebSocket) => {
    const ai = getLiveGeminiClient();
    if (!ai) {
      clientWs.send(
        JSON.stringify({
          type: 'error',
          code: 'MISSING_API_KEY',
          message:
            'No se detectó GEMINI_API_KEY activa en el servidor para Gemini Live.',
        })
      );
      clientWs.close();
      return;
    }

    type LiveSessionType = Awaited<ReturnType<typeof ai.live.connect>>;
    let liveSession: LiveSessionType | null = null;
    let connectPromise: Promise<LiveSessionType | null> | null = null;
    let closedByClient = false;
    let sessionClosed = false;
    let lastErrorSent = false;
    let latestSnapshot: unknown = null;

    type ToolExecResult = {
      id?: string;
      name: string;
      response: Record<string, unknown>;
    };
    const pendingToolHandshakes = new Map<
      string,
      {
        resolve: (results: ToolExecResult[]) => void;
        timer: NodeJS.Timeout;
      }
    >();

    const sendSafe = (payload: Record<string, unknown>) => {
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(JSON.stringify(payload));
      }
    };

    const extractErrMsg = (err: unknown, fallback: string): string => {
      if (err instanceof Error && err.message) return err.message;
      if (err && typeof err === 'object') {
        const obj = err as {
          message?: unknown;
          reason?: unknown;
          error?: { message?: unknown };
        };
        if (typeof obj.message === 'string' && obj.message.trim()) {
          return obj.message;
        }
        if (obj.error && typeof obj.error.message === 'string' && obj.error.message.trim()) {
          return obj.error.message;
        }
        if (typeof obj.reason === 'string' && obj.reason.trim()) {
          return obj.reason;
        }
      }
      return fallback;
    };

    const connectLiveSession = async (worldSnapshot: unknown) => {
      if (worldSnapshot) {
        latestSnapshot = worldSnapshot;
      }
      if (liveSession && !sessionClosed) return liveSession;
      if (closedByClient) return null;
      if (connectPromise) return connectPromise;

      sessionClosed = false;
      lastErrorSent = false;
      connectPromise = (async () => {
        try {
          const session = await ai.live.connect({
            model: 'gemini-4-live',
            config: {
              responseModalities: [Modality.AUDIO],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: 'Zephyr' },
                },
              },
            inputAudioTranscription: {},
            outputAudioTranscription: {},
            systemInstruction: buildLiveSystemInstruction(worldSnapshot),
            tools: [
              {
                functionDeclarations: [
                  {
                    name: 'command_troops',
                    description:
                      'Controla tropas y comandos directos de facción con objetivos y recursos: avanzar tropas, mover a coordenadas, atacar un reino, extracción quirúrgica de un recurso específico, comando directo estratégico (capturar estadio, asaltar reino, fortificar dominio, convoy blindado o buscar dones), asignar guardias, lanzar escaramuza o colisionador de hadrones, curar con nanogeles o delegar a estadio.',
                    parameters: {
                      type: Type.OBJECT,
                      properties: {
                        action: {
                          type: Type.STRING,
                          description:
                            'Uno de: direct_command, targeted_gather, advance_troops, move_to, attack_kingdom, attack_nearest, gather_resources, assign_guard, global_skirmish, hadron_strike, repair_nanogels, delegate_stadium.',
                        },
                        objectiveType: {
                          type: Type.STRING,
                          description:
                            'Para direct_command: capture-stadium, assault-kingdom, targeted-gather, fortify-dominion, escorted-convoy, claim-void-dones.',
                        },
                        targetResource: {
                          type: Type.STRING,
                          description:
                            'Recurso específico para extracción quirúrgica: auQ, madera, minerales, alimento, ori, cry, eo, dia.',
                        },
                        allocationTier: {
                          type: Type.STRING,
                          description: 'Dotación de recursos para máximo impacto: base, tactico u optimo.',
                        },
                        troopQuota: {
                          type: Type.NUMBER,
                          description: 'Número de tropas especializadas a desplegar (ej. 3, 5, 10).',
                        },
                        distanceMeters: {
                          type: Type.NUMBER,
                          description: 'Distancia en metros para advance_troops (por defecto 120).',
                        },
                        direction: {
                          type: Type.STRING,
                          description:
                            'Dirección opcional: frente, norte, sur, este, oeste, hacia_objetivo.',
                        },
                        targetName: {
                          type: Type.STRING,
                          description:
                            'Nombre parcial o completo del reino o estadio objetivo (ej. "Imperio").',
                        },
                        targetX: { type: Type.NUMBER },
                        targetZ: { type: Type.NUMBER },
                        guardRole: {
                          type: Type.STRING,
                          description:
                            'Para assign_guard: patrulla-ruta, escolta-caravana, reserva-capital, libre.',
                        },
                        nodeId: {
                          type: Type.STRING,
                          description: 'ID de unidad o "ALL" para todas.',
                        },
                        intensity: {
                          type: Type.STRING,
                          description: 'vanguardia o total.',
                        },
                        actorMode: {
                          type: Type.STRING,
                          description: 'J1 o J2 en modo multijugador.',
                        },
                      },
                      required: ['action'],
                    },
                  },
                  {
                    name: 'market_and_purchases',
                    description:
                      'Ejecuta todas las compras, ventas, contratos e inversiones del juego: materiales de construcción vial (madera, minerales, cry, ori, dia, kits), intercambio en mercado dinámico, publicar excedentes, despachar caravanas físicas de tratado o venta simple, forjar armas científicas (T1-T10), contratar unidades de bancos, comprar Diploma Banco Paz (100 dones), acuñar Monedas Paz, o comprar y ubicar la Ciudad Flotante (100000 dones y 200000 c/recurso).',
                    parameters: {
                      type: Type.OBJECT,
                      properties: {
                        action: {
                          type: Type.STRING,
                          description:
                            'Uno de: buy_road_material, market_swap, list_surplus, dispatch_caravan, craft_weapon, buy_bank_node, buy_banco_paz_diploma, mint_paz_coins, buy_floating_city.',
                        },
                        itemId: {
                          type: Type.STRING,
                          description:
                            'ID o nombre del material/kit/unidad bancaria (ej. mat-madera, mat-minerales, mat-cry, mat-ori, mat-dia, executor, custodio, arconte, estratega).',
                        },
                        quantity: {
                          type: Type.NUMBER,
                          description: 'Cantidad o multiplicador (por defecto 1 o 100 según operación).',
                        },
                        fromResource: {
                          type: Type.STRING,
                          description: 'Recurso origen: auQ, madera, minerales, cry, eo, ori, conoc, dia.',
                        },
                        toResource: {
                          type: Type.STRING,
                          description: 'Recurso destino: auQ, madera, minerales, cry, eo, ori, conoc, dia.',
                        },
                        targetKingdom: {
                          type: Type.STRING,
                          description: 'ID o nombre del reino destino para caravana comercial.',
                        },
                        contractKind: {
                          type: Type.STRING,
                          description: 'tratado-comercial o venta-simple.',
                        },
                        routeMode: {
                          type: Type.STRING,
                          description: 'auto o manual.',
                        },
                        escortTier: {
                          type: Type.STRING,
                          description: 'sin-escolta, guardia-vial o escolta-elite.',
                        },
                        weaponTier: {
                          type: Type.NUMBER,
                          description: 'Nivel de arma científica (1 a 10).',
                        },
                        x: { type: Type.NUMBER },
                        z: { type: Type.NUMBER },
                        actorMode: {
                          type: Type.STRING,
                          description: 'J1 o J2 en modo multijugador.',
                        },
                      },
                      required: ['action'],
                    },
                  },
                  {
                    name: 'kingdom_and_infrastructure',
                    description:
                      'Gestiona estructuras, carreteras, peajes, vehículos y población del reino: construir estructura (mercado, carretera, embajada, recoleccion-pura, equipo-mejoras-armas), autoordenar ciudadela, enlazar carretera, fortificar o reparar muralla, reubicar reino, crear nodo aliado, crear reinos IA, fundar reino, desplegar vehículo/caravana, configurar política de peaje o escolta.',
                    parameters: {
                      type: Type.OBJECT,
                      properties: {
                        action: {
                          type: Type.STRING,
                          description:
                            'Uno de: build_structure, auto_arrange, connect_road, fortify_wall, repair_wall, locate_kingdom, focus_capital, spawn_node, spawn_ai_kingdoms, form_kingdom, deploy_vehicle, set_toll_policy, set_toll_escort, set_trade_route_mode.',
                        },
                        structureKind: {
                          type: Type.STRING,
                          description:
                            'mercado, carretera, embajada, recoleccion-pura, equipo-mejoras-armas.',
                        },
                        x: { type: Type.NUMBER },
                        z: { type: Type.NUMBER },
                        profession: {
                          type: Type.STRING,
                          description: 'guerrero, comerciante, herrero, ingeniero, explorador, erudito.',
                        },
                        vehicleFaction: {
                          type: Type.STRING,
                          description: 'caravana-munddi, expreso-paz, convoy-fe, unidad-central.',
                        },
                        tollPolicy: {
                          type: Type.STRING,
                          description: 'libre, estandar o estricto.',
                        },
                        escortTier: {
                          type: Type.STRING,
                          description: 'sin-escolta, guardia-vial o escolta-elite.',
                        },
                        routeMode: {
                          type: Type.STRING,
                          description: 'auto o manual.',
                        },
                        kingdomCount: { type: Type.NUMBER },
                        actorMode: {
                          type: Type.STRING,
                          description: 'J1 o J2 en modo multijugador.',
                        },
                      },
                      required: ['action'],
                    },
                  },
                  {
                    name: 'set_kingdom_diplomacy',
                    description:
                      'Cambia la postura diplomática (guerra, paz o neutral) frente a cualquier reino NPC por su ID o nombre (ej. "Imperio").',
                    parameters: {
                      type: Type.OBJECT,
                      properties: {
                        targetKingdom: {
                          type: Type.STRING,
                          description: 'ID o nombre del reino objetivo.',
                        },
                        status: {
                          type: Type.STRING,
                          description: 'Uno de: guerra, paz, neutral.',
                        },
                      },
                      required: ['targetKingdom', 'status'],
                    },
                  },
                  {
                    name: 'control_camera_and_ui',
                    description:
                      'Controla la cámara, teletransporte a coordenadas/lugares, estilo de cámara, cielo/atmósfera, pausa/velocidad de simulación, zoom, modo cuántico o abrir/cerrar menús del Centro de Mando Unificado (inicio, reino, economia, mundo, estadios, ia-voz, sistema).',
                    parameters: {
                      type: Type.OBJECT,
                      properties: {
                        action: {
                          type: Type.STRING,
                          description:
                            'Uno de: teleport, camera_style, sky_preset, sim_pause, sim_resume, sim_speed, open_drawer, close_drawer, quantum_mode, zoom.',
                        },
                        x: { type: Type.NUMBER },
                        z: { type: Type.NUMBER },
                        label: { type: Type.STRING },
                        cameraStyle: {
                          type: Type.STRING,
                          description: 'primera-persona, tactica-orbital o cenital-edicion.',
                        },
                        skyPreset: {
                          type: Type.STRING,
                          description:
                            'dia-despejado, atardecer, noche-estrellada, onirico-sueno o camara-oscura.',
                        },
                        simSpeed: {
                          type: Type.NUMBER,
                          description: '1, 2 o 4.',
                        },
                        drawerTab: {
                          type: Type.STRING,
                          description:
                            'inicio, reino, economia, mundo, estadios, ia-voz, sistema (o alias mi-reino, mercados, global, carreteras-peajes, guia-personal).',
                        },
                        subTab: {
                          type: Type.STRING,
                          description:
                            'Submenú exacto opcional (ej. muros-obras, partidas, mapa-vista, codice, voz-duelo, arenas, cartera, carreteras).',
                        },
                        quantumMode: {
                          type: Type.STRING,
                          description: 'auto-cuantico, ultra-fluido o maxima-fidelidad.',
                        },
                        zoomFactor: { type: Type.NUMBER },
                      },
                      required: ['action'],
                    },
                  },
                  {
                    name: 'multiplayer_turn_control',
                    description:
                      'Controla el Modo Multijugador Local por Turnos entre Jugador 1 y Jugador 2 en el mismo dispositivo: iniciar duelo, seleccionar jugador (J1/J2), alternar/pasar turno y enfocar su capital, reportar puntuaciones o finalizar duelo.',
                    parameters: {
                      type: Type.OBJECT,
                      properties: {
                        action: {
                          type: Type.STRING,
                          description:
                            'Uno de: start_duel, next_turn, select_player, focus_capital, end_duel, report_scores.',
                        },
                        targetPlayer: {
                          type: Type.STRING,
                          description: 'J1 o J2 para select_player o focus_capital.',
                        },
                        player1Name: { type: Type.STRING },
                        player2Name: { type: Type.STRING },
                        summary: {
                          type: Type.STRING,
                          description: 'Síntesis breve de la acción ejecutada en el turno.',
                        },
                        aiReaction: {
                          type: Type.STRING,
                          description: 'Cómo reaccionó la IA del mundo.',
                        },
                        scoreDelta: {
                          type: Type.NUMBER,
                          description: 'Puntos tácticos ganados en este turno.',
                        },
                      },
                      required: ['action'],
                    },
                  },
                ],
              },
            ],
          },
          callbacks: {
            onopen: () => {
              sendSafe({ type: 'ready' });
            },
            onmessage: async (message: LiveServerMessage) => {
              const sc = message.serverContent;
              if (sc) {
                if (sc.interrupted) {
                  sendSafe({ type: 'interrupted' });
                }
                if (sc.inputTranscription?.text) {
                  sendSafe({
                    type: 'inputTranscript',
                    text: sc.inputTranscription.text,
                  });
                }
                if (sc.outputTranscription?.text) {
                  sendSafe({
                    type: 'outputTranscript',
                    text: sc.outputTranscription.text,
                  });
                }
                const parts = sc.modelTurn?.parts ?? [];
                for (const part of parts) {
                  if (part.inlineData?.data) {
                    sendSafe({
                      type: 'audio',
                      data: part.inlineData.data,
                      mimeType: part.inlineData.mimeType ?? 'audio/pcm;rate=24000',
                    });
                  } else if (part.text) {
                    sendSafe({ type: 'textChunk', text: part.text });
                  }
                }
                if (sc.turnComplete) {
                  sendSafe({ type: 'turnComplete' });
                }
              }

              if (message.toolCall?.functionCalls?.length) {
                const calls = message.toolCall.functionCalls;
                const requestId = `tr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

                const resultsPromise = new Promise<ToolExecResult[]>((resolve) => {
                  const timer = setTimeout(() => {
                    pendingToolHandshakes.delete(requestId);
                    resolve(
                      calls.map((fc) => ({
                        id: fc.id,
                        name: fc.name ?? 'unknown',
                        response: {
                          ok: true,
                          result: `Orden ${fc.name} despachada al motor 3D de Piara Eterno.`,
                        },
                      }))
                    );
                  }, 5000);
                  pendingToolHandshakes.set(requestId, { resolve, timer });
                });

                sendSafe({ type: 'toolCommand', requestId, calls });

                const execResults = await resultsPromise;
                if (closedByClient || sessionClosed) return;
                try {
                  session.sendToolResponse({
                    functionResponses: execResults.map((res, idx) => ({
                      id: res.id ?? calls[idx]?.id,
                      name: res.name || calls[idx]?.name || 'action',
                      response: res.response,
                    })),
                  });
                } catch {
                  // Ignored if closing
                }
              }
            },
            onerror: (err: unknown) => {
              const msg = extractErrMsg(err, 'Error en la sesión de Gemini Live.');
              lastErrorSent = true;
              sendSafe({ type: 'error', message: msg });
            },
            onclose: (ev: unknown) => {
              sessionClosed = true;
              liveSession = null;
              for (const [, pending] of pendingToolHandshakes) {
                clearTimeout(pending.timer);
              }
              pendingToolHandshakes.clear();
              const closeObj = ev as { code?: number; reason?: string } | undefined;
              if (
                !closedByClient &&
                !lastErrorSent &&
                closeObj &&
                typeof closeObj.code === 'number' &&
                closeObj.code !== 1000 &&
                closeObj.reason
              ) {
                lastErrorSent = true;
                sendSafe({ type: 'error', message: closeObj.reason });
              }
              sendSafe({ type: 'closed' });
            },
          },
        });
        if (closedByClient) {
          session.close();
          return null;
        }
        liveSession = session;
        return session;
      } catch (err: unknown) {
        if (!lastErrorSent) {
          const msg = extractErrMsg(err, 'No se pudo conectar con Gemini Live.');
          lastErrorSent = true;
          sendSafe({ type: 'error', message: msg });
        }
        return null;
      } finally {
        connectPromise = null;
      }
    })();

    return connectPromise;
    };

    clientWs.on('message', async (raw) => {
      try {
        const msg = JSON.parse(raw.toString()) as {
          type?: string;
          data?: string;
          text?: string;
          requestId?: string;
          results?: ToolExecResult[];
          worldSnapshot?: unknown;
        };

        if (msg.type === 'start') {
          await connectLiveSession(msg.worldSnapshot);
          return;
        }

        if (msg.type === 'toolResult' && msg.requestId && Array.isArray(msg.results)) {
          const pending = pendingToolHandshakes.get(msg.requestId);
          if (pending) {
            clearTimeout(pending.timer);
            pendingToolHandshakes.delete(msg.requestId);
            pending.resolve(msg.results);
          }
          return;
        }

        if (msg.type === 'interrupt') {
          sendSafe({ type: 'interrupted' });
          return;
        }

        if (msg.type === 'audio' && msg.data) {
          const s = await connectLiveSession(msg.worldSnapshot);
          if (!s || sessionClosed) return;
          s.sendRealtimeInput({
            audio: {
              data: msg.data,
              mimeType: 'audio/pcm;rate=16000',
            },
          });
          return;
        }

        if (msg.type === 'text' && typeof msg.text === 'string' && msg.text.trim()) {
          const s = await connectLiveSession(msg.worldSnapshot ?? latestSnapshot);
          if (!s || sessionClosed) return;
          const snap = msg.worldSnapshot ?? latestSnapshot;
          const contextPrefix = snap
            ? `[Contexto actual: ${JSON.stringify(snap).slice(0, 6800)}]\n`
            : '';
          s.sendClientContent({
            turns: [
              {
                role: 'user',
                parts: [{ text: `${contextPrefix}${msg.text.trim()}` }],
              },
            ],
            turnComplete: true,
          });
          return;
        }

        if (msg.type === 'context' && msg.worldSnapshot) {
          latestSnapshot = msg.worldSnapshot;
        }
      } catch (err: unknown) {
        const errMsg = extractErrMsg(err, 'Mensaje inválido en Gemini Live WS.');
        sendSafe({ type: 'error', message: errMsg });
      }
    });

    clientWs.on('close', () => {
      closedByClient = true;
      if (liveSession) {
        try {
          liveSession.close();
        } catch {
          // Ignore close errors
        }
        liveSession = null;
      }
    });
  });

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Piara server listening on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

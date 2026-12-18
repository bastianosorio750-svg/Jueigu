import { useEffect, useRef, useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  Bell,
  BrainCircuit,
  Coins,
  Compass,
  Crosshair,
  Crown,
  Hammer,
  Landmark,
  LayoutGrid,
  Loader2,
  MapPin,
  Mic,
  MicOff,
  Newspaper,
  PhoneOff,
  Pickaxe,
  Radio,
  Send,
  Square,
  Swords,
  Trash2,
  UserPlus,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ResourceDeltaNotification } from '../utils/kingdomAchievements';
import { getProfessionSpec, NodeProfessionKey } from '../utils/techTree';
import { SharedGeminiLiveController } from '../hooks/useGeminiLiveSession';

export interface QuadOccupancyEntry {
  quadKey: string;
  col: number;
  row: number;
  centerX: number;
  centerZ: number;
  distanceFromCam: number;
  quadrantLabel: string;
  stadiumCount: number;
  bankCount: number;
  playerStructureCount: number;
  kingdomCount: number;
  relicCount: number;
  donCount: number;
  resourceCount: number;
  nodeCount: number;
  highlights: string[];
}

export interface GlobalQuadAtlasSnapshot {
  totalQuads: number;
  quadSizeMeters: number;
  stadiumTotal: number;
  bankBranchTotal: number;
  activeQuadsCount: number;
  playerKingdomName: string | null;
  playerStructures: {
    id: string;
    kind: string;
    x: number;
    z: number;
  }[];
  playerNodesCount: number;
  externalKingdoms: {
    id: string;
    name: string;
    kingName: string;
    members: number;
    x: number;
    z: number;
    diplomacyStatus: string;
  }[];
  unclaimedDonesCount: number;
  unclaimedRelicsCount: number;
  cameraPos: { x: number; y: number; z: number };
  cameraStyle: string;
  skyPreset: string;
  topQuads: QuadOccupancyEntry[];
}

export interface GeminiPersonalOption {
  id: string;
  title: string;
  rationale: string;
  actionType:
    | 'open-submenu'
    | 'auto-arrange-kingdom'
    | 'build-structure'
    | 'teleport'
    | 'camera-tactical'
    | 'spawn-node'
    | 'order-gather-capital'
    | 'diplomacy'
    | string;
  menuId?: string;
  subMenuId?: string;
  targetX?: number;
  targetZ?: number;
  structureKind?: string;
  kingdomId?: string;
  diplomacyStatus?: string;
  cameraStyle?: string;
}

export interface GeminiGuideReply {
  summary: string;
  advice: string;
  formationNote: string;
  recommendedMenuId?: string;
  recommendedSubMenuId?: string;
  options: GeminiPersonalOption[];
}

export interface GuideAllySummary {
  id: string;
  name: string;
  cardNumber: number;
  profession: NodeProfessionKey;
  kingdomRank: string;
  x: number;
  z: number;
  hp: number;
  maxHp: number;
  isAlive: boolean;
  action: string;
  cargoTotal: number;
  weaponLevel: number;
  weaponName: string;
  innerThought: string;
  accentCss: string;
}

export interface GuideNewsEntry {
  id: string;
  ts: string;
  category: 'aeter' | 'consejo' | 'estadio' | 'mercado' | 'reino';
  title: string;
  body: string;
  accentCss: string;
  coords?: { x: number; z: number };
}

export interface PlayerKingdomGuideSummary {
  name: string;
  kingName: string;
  centerX: number;
  centerZ: number;
  hasCapital: boolean;
  deliveriesCount: number;
  deliveredTotal: number;
  lastDeliveredText: string | null;
}

export type GuideSubTab = 'live' | 'notificaciones' | 'coordenadas' | 'cuadros';

interface GuiaPersonalPanelProps {
  atlas: GlobalQuadAtlasSnapshot;
  notifications: ResourceDeltaNotification[];
  newsItems: GuideNewsEntry[];
  alliedNodes: GuideAllySummary[];
  playerKingdomInfo: PlayerKingdomGuideSummary | null;
  unreadCount: number;
  initialSubTab?: GuideSubTab;
  onMarkNotificationsRead: () => void;
  onClearNotifications: () => void;
  onTeleportTo: (x: number, z: number, height?: number) => void;
  onFollowNode: (nodeId: string, x: number, z: number) => void;
  onOrderGatherToCapital: (nodeId?: string) => void;
  onSpawnPlayerNode: (profession?: string) => void;
  onExecuteDiplomacy: (
    kingdomId: string,
    status: 'guerra' | 'paz' | 'neutral'
  ) => void;
  onExecuteOption: (opt: GeminiPersonalOption) => void;
  onAutoArrangeKingdom: () => void;
  onSwitchCameraTactical: () => void;
  onNavigateSubMenu?: (menuId: string, subMenuId?: string, note?: string) => void;
  sharedLive?: SharedGeminiLiveController;
}

type QuadFilter = 'todos' | 'estadios' | 'bancos' | 'reino' | 'reliquias';
type FeedFilter = 'todo' | 'recursos' | 'noticias' | 'consejo';

interface LiveTranscriptItem {
  id: string;
  role: 'user' | 'model' | 'tool';
  text: string;
  ts: string;
}

const QUICK_PROMPTS = [
  '¿Dónde están mis aliados y mi Capital ahora mismo?',
  'Ordena las estructuras de Mi Reino y envía aliados a extraer hacia la Capital',
  '¿Qué estadios, bancos y recursos tengo más cerca de mis coordenadas?',
  'Dame opciones estratégicas para expandir y defender Mi Reino',
];

function createAudioContextSafe(preferredRate: number): AudioContext {
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  try {
    return new Ctor({ sampleRate: preferredRate });
  } catch {
    return new Ctor();
  }
}

function resampleFloat32(
  input: Float32Array,
  fromRate: number,
  toRate: number
): Float32Array {
  if (!fromRate || fromRate === toRate || input.length === 0) {
    return input;
  }
  const ratio = fromRate / toRate;
  const outLength = Math.max(1, Math.round(input.length / ratio));
  const out = new Float32Array(outLength);
  for (let i = 0; i < outLength; i += 1) {
    const srcIdx = i * ratio;
    const i0 = Math.floor(srcIdx);
    const i1 = Math.min(input.length - 1, i0 + 1);
    const frac = srcIdx - i0;
    out[i] = input[i0] * (1 - frac) + input[i1] * frac;
  }
  return out;
}

function float32ToInt16Base64(float32: Float32Array): string {
  const int16 = new Int16Array(float32.length);
  for (let i = 0; i < float32.length; i += 1) {
    const clamped = Math.max(-1, Math.min(1, float32[i]));
    int16[i] = clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff;
  }
  const bytes = new Uint8Array(int16.buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function base64ToFloat32Audio(base64: string): Float32Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  const int16 = new Int16Array(
    bytes.buffer,
    bytes.byteOffset,
    Math.floor(bytes.byteLength / 2)
  );
  const float32 = new Float32Array(int16.length);
  for (let i = 0; i < int16.length; i += 1) {
    float32[i] = int16[i] / 32768;
  }
  return float32;
}

export function GuiaPersonalPanel({
  atlas,
  notifications,
  newsItems,
  alliedNodes,
  playerKingdomInfo,
  unreadCount,
  initialSubTab = 'live',
  onMarkNotificationsRead,
  onClearNotifications,
  onTeleportTo,
  onFollowNode,
  onOrderGatherToCapital,
  onSpawnPlayerNode,
  onExecuteDiplomacy,
  onExecuteOption,
  onAutoArrangeKingdom,
  onSwitchCameraTactical,
  onNavigateSubMenu,
  sharedLive,
}: GuiaPersonalPanelProps) {
  const [subTab, setSubTab] = useState<GuideSubTab>(initialSubTab);
  const [feedFilter, setFeedFilter] = useState<FeedFilter>('todo');
  const [quadFilter, setQuadFilter] = useState<QuadFilter>('todos');
  const [externalKingdomSearch, setExternalKingdomSearch] = useState<string>('');
  const [question, setQuestion] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [reply, setReply] = useState<GeminiGuideReply | null>(null);
  const [history, setHistory] = useState<
    { role: 'user' | 'model'; text: string }[]
  >([]);

  // Gemini Live Conversational State (Voice + Text WS Bridge)
  const [liveStatus, setLiveStatus] = useState<
    'desconectado' | 'conectando' | 'conectado'
  >('desconectado');
  const [micActive, setMicActive] = useState<boolean>(false);
  const [micMuted, setMicMuted] = useState<boolean>(false);
  const [isAiSpeaking, setIsAiSpeaking] = useState<boolean>(false);
  const [liveError, setLiveError] = useState<string | null>(null);
  const [liveInput, setLiveInput] = useState<string>('');
  const [liveTranscripts, setLiveTranscripts] = useState<
    LiveTranscriptItem[]
  >([]);

  // Refs for real-time audio processing & WS callbacks
  const wsRef = useRef<WebSocket | null>(null);
  const micMutedRef = useRef<boolean>(false);
  micMutedRef.current = micMuted;
  const captureCtxRef = useRef<AudioContext | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const scriptNodeRef = useRef<ScriptProcessorNode | null>(null);
  const playbackCtxRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  const callbacksRef = useRef({
    onTeleportTo,
    onAutoArrangeKingdom,
    onOrderGatherToCapital,
    onSpawnPlayerNode,
    onExecuteDiplomacy,
  });
  callbacksRef.current = {
    onTeleportTo,
    onAutoArrangeKingdom,
    onOrderGatherToCapital,
    onSpawnPlayerNode,
    onExecuteDiplomacy,
  };

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  useEffect(() => {
    if (subTab === 'notificaciones' && unreadCount > 0) {
      onMarkNotificationsRead();
    }
  }, [subTab, unreadCount, onMarkNotificationsRead]);

  const buildWorldSnapshot = () => ({
    totalCuadrosMapa: atlas.totalQuads,
    tamanoCuadroMetros: atlas.quadSizeMeters,
    estadiosTotales: atlas.stadiumTotal,
    bancosYSucursalesTotales: atlas.bankBranchTotal,
    donesLibres: atlas.unclaimedDonesCount,
    reliquiasLibres: atlas.unclaimedRelicsCount,
    camara: atlas.cameraPos,
    estiloCamara: atlas.cameraStyle,
    cieloActual: atlas.skyPreset,
    miReino: {
      nombre: playerKingdomInfo?.name ?? atlas.playerKingdomName ?? 'Sin fundar',
      monarca: playerKingdomInfo?.kingName ?? 'Soberano',
      capitalCoords: playerKingdomInfo
        ? { x: playerKingdomInfo.centerX, z: playerKingdomInfo.centerZ }
        : null,
      capitalActiva: playerKingdomInfo?.hasCapital ?? false,
      entregasCapital: playerKingdomInfo?.deliveriesCount ?? 0,
      recursosEntregados: playerKingdomInfo?.deliveredTotal ?? 0,
      nodosPropios: alliedNodes.length,
      aliadosDetalle: alliedNodes.slice(0, 16).map((a) => ({
        id: a.id,
        nombre: a.name,
        carta: a.cardNumber,
        profesion: a.profession,
        rango: a.kingdomRank,
        x: a.x,
        z: a.z,
        hp: `${a.hp}/${a.maxHp}`,
        estado: a.action,
        carga: a.cargoTotal,
      })),
      estructurasPropios: atlas.playerStructures,
    },
    reinosNPCs: atlas.externalKingdoms,
    notificacionesRecientes: notifications.slice(0, 6).map((n) => ({
      tipo: n.kind,
      titulo: n.title,
      cambio: n.deltaText,
    })),
    cuadrosDestacados: atlas.topQuads.slice(0, 14).map((q) => ({
      cuadro: q.quadKey,
      centroX: q.centerX,
      centroZ: q.centerZ,
      zona: q.quadrantLabel,
      distancia: q.distanceFromCam,
      estadios: q.stadiumCount,
      bancosYSucursales: q.bankCount,
      reliquias: q.relicCount,
      dones: q.donCount,
      recursos: q.resourceCount,
      detalle: q.highlights.slice(0, 3),
    })),
  });

  const snapshotRef = useRef(buildWorldSnapshot);
  snapshotRef.current = buildWorldSnapshot;

  const stopPlaybackQueue = () => {
    for (const src of activeSourcesRef.current) {
      try {
        src.stop();
      } catch {
        // Ignore already stopped buffer sources
      }
    }
    activeSourcesRef.current.clear();
    if (playbackCtxRef.current) {
      nextStartTimeRef.current = playbackCtxRef.current.currentTime;
    } else {
      nextStartTimeRef.current = 0;
    }
    setIsAiSpeaking(false);
  };

  const enqueuePcmAudio = (base64Data: string) => {
    if (!playbackCtxRef.current) {
      playbackCtxRef.current = createAudioContextSafe(24000);
    }
    const ctx = playbackCtxRef.current;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    const float32 = base64ToFloat32Audio(base64Data);
    if (float32.length === 0) return;
    const buffer = ctx.createBuffer(1, float32.length, 24000);
    buffer.getChannelData(0).set(float32);

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);

    const now = ctx.currentTime;
    const startAt = Math.max(now + 0.02, nextStartTimeRef.current);
    source.start(startAt);
    nextStartTimeRef.current = startAt + buffer.duration;

    activeSourcesRef.current.add(source);
    setIsAiSpeaking(true);
    source.onended = () => {
      activeSourcesRef.current.delete(source);
      if (activeSourcesRef.current.size === 0) {
        setIsAiSpeaking(false);
      }
    };
  };

  const stopMicrophoneCapture = () => {
    if (scriptNodeRef.current) {
      try {
        scriptNodeRef.current.disconnect();
      } catch {
        // Ignore
      }
      scriptNodeRef.current.onaudioprocess = null;
      scriptNodeRef.current = null;
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((t) => t.stop());
      micStreamRef.current = null;
    }
    if (captureCtxRef.current) {
      void captureCtxRef.current.close().catch(() => undefined);
      captureCtxRef.current = null;
    }
    setMicActive(false);
  };

  const disconnectLiveSession = () => {
    stopMicrophoneCapture();
    stopPlaybackQueue();
    if (wsRef.current) {
      try {
        wsRef.current.close();
      } catch {
        // Ignore
      }
      wsRef.current = null;
    }
    setLiveStatus('desconectado');
  };

  useEffect(() => {
    return () => {
      disconnectLiveSession();
      if (playbackCtxRef.current) {
        void playbackCtxRef.current.close().catch(() => undefined);
        playbackCtxRef.current = null;
      }
    };
  }, []);

  const appendLiveTranscript = (
    role: 'user' | 'model' | 'tool',
    text: string,
    appendToLastSameRole = false
  ) => {
    const clean = text.trim();
    if (!clean) return;
    const ts = new Date().toTimeString().slice(0, 8);
    setLiveTranscripts((prev) => {
      if (
        appendToLastSameRole &&
        prev.length > 0 &&
        prev[prev.length - 1].role === role
      ) {
        const updated = [...prev];
        updated[updated.length - 1] = {
          ...updated[updated.length - 1],
          text: `${updated[updated.length - 1].text} ${clean}`.trim(),
        };
        return updated.slice(-40);
      }
      return [
        ...prev,
        {
          id: `lt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          role,
          text: clean,
          ts,
        },
      ].slice(-40);
    });
  };

  const handleServerToolCalls = (
    calls: { name?: string; args?: Record<string, unknown> }[]
  ) => {
    const cb = callbacksRef.current;
    for (const fc of calls) {
      const name = fc.name ?? '';
      const args = fc.args ?? {};
      if (name === 'teleport_camera') {
        const x = Number(args.x ?? 0);
        const z = Number(args.z ?? 0);
        const lbl = String(args.label ?? `${x}, ${z}`);
        cb.onTeleportTo(x, z, 36);
        appendLiveTranscript('tool', `Teletransporte ejecutado hacia ${lbl} (${x}, ${z}).`);
      } else if (name === 'auto_arrange_kingdom') {
        cb.onAutoArrangeKingdom();
        appendLiveTranscript('tool', 'Estructuras de Mi Reino ordenadas alrededor de la Capital.');
      } else if (name === 'order_allies_gather_capital') {
        const nodeId = typeof args.nodeId === 'string' ? args.nodeId : undefined;
        cb.onOrderGatherToCapital(nodeId);
        appendLiveTranscript('tool', 'Aliados enviados a extraer recursos y entregarlos en la Capital.');
      } else if (name === 'spawn_kingdom_node') {
        const prof =
          typeof args.profession === 'string' ? args.profession : undefined;
        cb.onSpawnPlayerNode(prof);
        appendLiveTranscript('tool', 'Nuevo nodo aliado incorporado a Mi Reino.');
      } else if (name === 'set_kingdom_diplomacy') {
        const kid = String(args.kingdomId ?? '');
        const st = String(args.status ?? 'neutral') as 'guerra' | 'paz' | 'neutral';
        if (kid) {
          cb.onExecuteDiplomacy(kid, st);
          appendLiveTranscript('tool', `Diplomacia actualizada (${kid} → ${st}).`);
        }
      }
    }
  };

  const openLiveWebSocket = async (): Promise<WebSocket | null> => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      return wsRef.current;
    }
    if (wsRef.current && wsRef.current.readyState === WebSocket.CONNECTING) {
      return new Promise((resolve) => {
        const timer = window.setInterval(() => {
          if (!wsRef.current || wsRef.current.readyState === WebSocket.CLOSED) {
            window.clearInterval(timer);
            resolve(null);
          } else if (wsRef.current.readyState === WebSocket.OPEN) {
            window.clearInterval(timer);
            resolve(wsRef.current);
          }
        }, 60);
      });
    }

    setLiveError(null);
    setLiveStatus('conectando');

    return new Promise((resolve) => {
      const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${proto}//${window.location.host}/ws/gemini-live`);
      wsRef.current = ws;

      let settled = false;
      ws.onopen = () => {
        ws.send(
          JSON.stringify({
            type: 'start',
            worldSnapshot: snapshotRef.current(),
          })
        );
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(String(event.data)) as {
            type?: string;
            data?: string;
            text?: string;
            message?: string;
            calls?: { name?: string; args?: Record<string, unknown> }[];
          };

          if (msg.type === 'ready') {
            setLiveStatus('conectado');
            if (!settled) {
              settled = true;
              resolve(ws);
            }
          } else if (msg.type === 'audio' && msg.data) {
            enqueuePcmAudio(msg.data);
          } else if (msg.type === 'interrupted') {
            stopPlaybackQueue();
          } else if (msg.type === 'inputTranscript' && msg.text) {
            appendLiveTranscript('user', msg.text, true);
          } else if (msg.type === 'outputTranscript' && msg.text) {
            appendLiveTranscript('model', msg.text, true);
          } else if (msg.type === 'textChunk' && msg.text) {
            appendLiveTranscript('model', msg.text, true);
          } else if (msg.type === 'toolCommand' && Array.isArray(msg.calls)) {
            handleServerToolCalls(msg.calls);
          } else if (msg.type === 'error') {
            setLiveError(msg.message || 'Error en conexión Gemini Live.');
            setLiveStatus('desconectado');
            if (!settled) {
              settled = true;
              resolve(null);
            }
          } else if (msg.type === 'closed') {
            setLiveStatus('desconectado');
          }
        } catch {
          // Ignore malformed frame
        }
      };

      ws.onerror = () => {
        setLiveError('No se pudo abrir el canal WebSocket hacia Gemini Live.');
        setLiveStatus('desconectado');
        if (!settled) {
          settled = true;
          resolve(null);
        }
      };

      ws.onclose = () => {
        wsRef.current = null;
        stopMicrophoneCapture();
        setLiveStatus('desconectado');
        if (!settled) {
          settled = true;
          resolve(null);
        }
      };
    });
  };

  const startLiveVoiceConversation = async () => {
    if (sharedLive) {
      await sharedLive.startVoice();
      return;
    }
    if (liveStatus === 'conectando') return;
    setLiveError(null);

    if (!playbackCtxRef.current) {
      playbackCtxRef.current = createAudioContextSafe(24000);
    }
    if (playbackCtxRef.current.state === 'suspended') {
      await playbackCtxRef.current.resume();
    }

    const ws = await openLiveWebSocket();
    if (!ws) return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      micStreamRef.current = stream;

      const captureCtx = createAudioContextSafe(16000);
      if (captureCtx.state === 'suspended') {
        await captureCtx.resume();
      }
      captureCtxRef.current = captureCtx;
      const source = captureCtx.createMediaStreamSource(stream);
      const processor = captureCtx.createScriptProcessor(4096, 1, 1);
      const muteGain = captureCtx.createGain();
      muteGain.gain.value = 0;
      scriptNodeRef.current = processor;

      processor.onaudioprocess = (e) => {
        if (micMutedRef.current) return;
        const activeWs = wsRef.current;
        if (!activeWs || activeWs.readyState !== WebSocket.OPEN) return;
        const rawPcm = e.inputBuffer.getChannelData(0);
        const pcm16k = resampleFloat32(rawPcm, captureCtx.sampleRate, 16000);
        const b64 = float32ToInt16Base64(pcm16k);
        activeWs.send(JSON.stringify({ type: 'audio', data: b64 }));
      };

      source.connect(processor);
      processor.connect(muteGain);
      muteGain.connect(captureCtx.destination);
      setMicActive(true);
      setMicMuted(false);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Permiso de micrófono denegado o no disponible. Puedes escribir directamente abajo.';
      setLiveError(msg);
      setMicActive(false);
    }
  };

  const sendLiveTextPrompt = async (customText?: string) => {
    const text = (customText ?? liveInput).trim();
    if (!text) return;
    if (!customText) setLiveInput('');

    if (sharedLive) {
      const sent = await sharedLive.sendText(text);
      if (!sent) {
        await askGeminiStructured(text);
      }
      return;
    }

    if (!playbackCtxRef.current) {
      playbackCtxRef.current = createAudioContextSafe(24000);
    }
    if (playbackCtxRef.current.state === 'suspended') {
      void playbackCtxRef.current.resume();
    }

    const ws = await openLiveWebSocket();
    if (!ws || ws.readyState !== WebSocket.OPEN) {
      // Fallback automatic consultation via HTTP JSON route if Live WS unavailable
      await askGeminiStructured(text);
      return;
    }

    appendLiveTranscript('user', text, false);
    ws.send(
      JSON.stringify({
        type: 'text',
        text,
        worldSnapshot: snapshotRef.current(),
      })
    );
  };

  const effectiveLiveStatus = sharedLive ? sharedLive.liveStatus : liveStatus;
  const effectiveMicActive = sharedLive ? sharedLive.micActive : micActive;
  const effectiveMicMuted = sharedLive ? sharedLive.micMuted : micMuted;
  const effectiveIsAiSpeaking = sharedLive ? sharedLive.isAiSpeaking : isAiSpeaking;
  const effectiveLiveError = sharedLive ? sharedLive.liveError : liveError;
  const effectiveLiveTranscripts = sharedLive
    ? sharedLive.liveTranscripts
    : liveTranscripts;
  const handleToggleLiveMute = () => {
    if (sharedLive) {
      sharedLive.toggleMute();
    } else {
      setMicMuted((m) => !m);
    }
  };
  const handleStopUserSpeaking = () => {
    if (sharedLive) {
      sharedLive.stopUserSpeaking();
    } else {
      stopMicrophoneCapture();
      setMicMuted(false);
    }
  };
  const handleStopAiSpeaking = () => {
    if (sharedLive) {
      sharedLive.stopAiSpeaking();
    } else {
      stopPlaybackQueue();
    }
  };
  const handleDisconnectLive = () => {
    if (sharedLive) {
      sharedLive.disconnect();
    } else {
      disconnectLiveSession();
    }
  };

  const askGeminiStructured = async (customPrompt?: string) => {
    const promptText = (customPrompt ?? question).trim();
    if (!promptText || loading) return;

    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/guia-personal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: promptText,
          worldSnapshot: snapshotRef.current(),
          history,
        }),
      });

      const data = (await res.json()) as GeminiGuideReply & { error?: string };
      if (!res.ok) {
        throw new Error(data?.error || `Error ${res.status} del servidor.`);
      }

      setReply(data);
      setHistory((prev) =>
        [
          ...prev,
          { role: 'user' as const, text: promptText },
          { role: 'model' as const, text: data.advice },
        ].slice(-8)
      );
      if (!customPrompt) setQuestion('');

      if (data.recommendedMenuId && onNavigateSubMenu && data.recommendedMenuId !== 'ia-voz') {
        onNavigateSubMenu(
          data.recommendedMenuId,
          data.recommendedSubMenuId,
          data.advice || data.summary
        );
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'No se pudo conectar con la IA de Gemini.';
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  const filteredQuads = atlas.topQuads.filter((q) => {
    if (quadFilter === 'estadios') return q.stadiumCount > 0;
    if (quadFilter === 'bancos') return q.bankCount > 0;
    if (quadFilter === 'reino') return q.playerStructureCount > 0 || q.kingdomCount > 0;
    if (quadFilter === 'reliquias') return q.relicCount > 0 || q.donCount > 0;
    return true;
  });

  const combinedFeed = [
    ...notifications.map((n) => ({
      id: n.id,
      ts: new Date(n.createdAt).toTimeString().slice(0, 8),
      sortAt: n.createdAt,
      kind: 'recurso' as const,
      deltaKind: n.kind,
      title: n.title,
      body: n.deltaText,
      detail: n.detail,
      accentCss:
        n.kind === 'positivo'
          ? '#34d399'
          : n.kind === 'negativo'
            ? '#fb7185'
            : '#22d3ee',
      coords: undefined as { x: number; z: number } | undefined,
      category: 'recurso' as const,
    })),
    ...newsItems.map((item, idx) => ({
      id: item.id,
      ts: item.ts,
      sortAt: Date.now() - idx * 500,
      kind: item.category === 'consejo' ? ('consejo' as const) : ('noticia' as const),
      deltaKind: 'mixto' as const,
      title: item.title,
      body: item.body,
      detail: undefined as string | undefined,
      accentCss: item.accentCss,
      coords: item.coords,
      category: item.category,
    })),
  ].filter((entry) => {
    if (feedFilter === 'recursos') return entry.kind === 'recurso';
    if (feedFilter === 'noticias') return entry.kind === 'noticia';
    if (feedFilter === 'consejo') return entry.kind === 'consejo';
    return true;
  });

  return (
    <div className="flex flex-col gap-4 text-xs text-slate-200">
      {/* Submenú de la Guía: Underline Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto border-b border-slate-800/90 pb-px sci-scroll">
        {(
          [
            ['live', 'Gemini Live', Radio],
            ['notificaciones', `Notificaciones (${notifications.length + newsItems.length})`, Bell],
            ['coordenadas', `Coordenadas y Aliados (${alliedNodes.length})`, Compass],
            ['cuadros', 'Atlas de Cuadros', LayoutGrid],
          ] as const
        ).map(([id, label, Icon]) => {
          const active = subTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setSubTab(id)}
              className={`flex shrink-0 items-center gap-1.5 border-b-2 px-3 py-2 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'border-cyan-400 text-cyan-200'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span>{label}</span>
              {id === 'notificaciones' && unreadCount > 0 && (
                <span className="rounded bg-rose-600/90 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* SUBMENÚ 1: GEMINI LIVE CONVERSACIONAL (VOZ EN TIEMPO REAL + CHAT + ACCIONES) */}
      {subTab === 'live' && (
        <div className="flex flex-col gap-5">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Volume2 className="h-4 w-4 text-cyan-400 shrink-0" />
                <h3 className="font-display text-sm font-bold text-cyan-200">
                  Guía Conversacional · Gemini Live
                </h3>
              </div>
              <span
                className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                  effectiveLiveStatus === 'conectado'
                    ? 'border-emerald-500/45 bg-emerald-950/60 text-emerald-200'
                    : effectiveLiveStatus === 'conectando'
                      ? 'border-amber-500/45 bg-amber-950/60 text-amber-200'
                      : 'border-slate-700 bg-slate-900/80 text-slate-300'
                }`}
              >
                <span>
                  {effectiveLiveStatus === 'conectado'
                    ? effectiveMicActive
                      ? effectiveMicMuted
                        ? 'Conectado · Mic silenciado'
                        : 'En vivo · Escuchando'
                      : 'En vivo · Texto y audio'
                    : effectiveLiveStatus === 'conectando'
                      ? 'Conectando...'
                      : 'Listo para conectar'}
                </span>
              </span>
            </div>

            <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">
              Conversa por voz o texto en tiempo real sobre coordenadas, aliados, tropas, compras, ataques o Duelo 2J, y ejecuta cualquier orden en el mapa.
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              {effectiveLiveStatus !== 'conectado' || !effectiveMicActive ? (
                <button
                  type="button"
                  disabled={effectiveLiveStatus === 'conectando'}
                  onClick={startLiveVoiceConversation}
                  className="flex items-center gap-1.5 rounded-lg border border-emerald-400/75 bg-emerald-800/85 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer whitespace-nowrap"
                >
                  {effectiveLiveStatus === 'conectando' ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Mic className="h-3.5 w-3.5" />
                  )}
                  <span>Hablar con Gemini Live</span>
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handleStopUserSpeaking}
                    title="Detener captura de micrófono (parar de hablar)"
                    className="flex items-center gap-1.5 rounded-lg border border-rose-400/80 bg-rose-900/90 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-800 cursor-pointer whitespace-nowrap"
                  >
                    <Square className="h-3.5 w-3.5 fill-current" />
                    <span>Parar de hablar</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleLiveMute}
                    className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap ${
                      effectiveMicMuted
                        ? 'border-amber-400/80 bg-amber-950/80 text-amber-100'
                        : 'border-cyan-400/80 bg-cyan-900/80 text-white'
                    }`}
                  >
                    {effectiveMicMuted ? (
                      <MicOff className="h-3.5 w-3.5" />
                    ) : (
                      <Mic className="h-3.5 w-3.5" />
                    )}
                    <span>{effectiveMicMuted ? 'Reactivar mic' : 'Silenciar'}</span>
                  </button>
                </>
              )}

              {effectiveIsAiSpeaking && (
                <button
                  type="button"
                  onClick={handleStopAiSpeaking}
                  title="Interrumpir y silenciar la voz actual de Gemini Live"
                  className="flex items-center gap-1.5 rounded-lg border border-amber-400/85 bg-amber-800/90 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700 cursor-pointer whitespace-nowrap"
                >
                  <VolumeX className="h-3.5 w-3.5" />
                  <span>Callar IA</span>
                </button>
              )}

              {effectiveLiveStatus === 'conectado' && (
                <button
                  type="button"
                  onClick={handleDisconnectLive}
                  className="flex items-center gap-1.5 rounded-lg border border-rose-500/60 bg-rose-950/70 px-2.5 py-1.5 text-[11px] font-semibold text-rose-100 hover:bg-rose-900 cursor-pointer whitespace-nowrap"
                >
                  <PhoneOff className="h-3.5 w-3.5" />
                  <span>Finalizar sesión</span>
                </button>
              )}
            </div>

            {effectiveLiveError && (
              <div className="mt-2.5 rounded-lg border border-rose-500/50 bg-rose-950/50 px-3 py-2 text-[11px] text-rose-200">
                {effectiveLiveError}
              </div>
            )}

            {/* Prompts rápidos */}
            <div className="mt-3 flex flex-wrap gap-1.5">
              {QUICK_PROMPTS.map((qp) => (
                <button
                  key={qp}
                  type="button"
                  onClick={() => sendLiveTextPrompt(qp)}
                  className="rounded-md border border-slate-700/90 bg-[#0a1324] px-2.5 py-1 text-left text-[11px] text-slate-300 hover:border-cyan-400/70 hover:text-white cursor-pointer"
                >
                  {qp}
                </button>
              ))}
            </div>

            {/* Transcripción / Chat en Vivo */}
            <div className="sci-scroll mt-3 flex max-h-[200px] flex-col gap-2 overflow-y-auto rounded-xl border border-slate-800 bg-[#050914] p-3">
              {effectiveLiveTranscripts.length === 0 ? (
                <div className="py-4 text-center text-[11px] text-slate-400">
                  Inicia el micrófono o escribe una consulta abajo para conversar en vivo.
                </div>
              ) : (
                effectiveLiveTranscripts.map((item) => (
                  <div
                    key={item.id}
                    className={`rounded-lg px-3 py-2 text-[11px] ${
                      item.role === 'user'
                        ? 'ml-6 border border-cyan-500/35 bg-cyan-950/45 text-cyan-100'
                        : item.role === 'tool'
                          ? 'border border-emerald-500/35 bg-emerald-950/40 font-medium text-emerald-200'
                          : 'mr-6 border border-slate-800 bg-[#0b1426] text-slate-100'
                    }`}
                  >
                    <div className="mb-1 flex items-center justify-between text-[10px] text-slate-400">
                      <span className="font-semibold">
                        {item.role === 'user'
                          ? 'Tú'
                          : item.role === 'tool'
                            ? 'Acción en Mapa'
                            : 'Gemini Live'}
                      </span>
                      <span className="font-mono tabular-nums">{item.ts}</span>
                    </div>
                    <div className="leading-relaxed">{item.text}</div>
                  </div>
                ))
              )}
            </div>

            {/* Input de chat Live */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendLiveTextPrompt();
              }}
              className="mt-2.5 flex items-center gap-2"
            >
              <input
                type="text"
                value={liveInput}
                onChange={(e) => setLiveInput(e.target.value)}
                placeholder="Pregunta sobre coordenadas, aliados o acciones..."
                className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-[#050a14] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!liveInput.trim()}
                className="flex items-center gap-1.5 rounded-lg border border-cyan-400/75 bg-cyan-800/90 px-3.5 py-2 text-xs font-semibold text-white hover:bg-cyan-700 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Enviar</span>
              </button>
            </form>
          </div>

          {/* Consultor Táctico Estructurado (Botones ejecutables en tiempo real) */}
          <div className="border-t border-slate-800/80 pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BrainCircuit className="h-4 w-4 text-amber-400 shrink-0" />
                <h4 className="font-display text-xs font-bold text-amber-200">
                  Plan Táctico Instantáneo
                </h4>
              </div>
              <button
                type="button"
                disabled={loading}
                onClick={() =>
                  askGeminiStructured(
                    question.trim() ||
                      'Analiza mis coordenadas, mis aliados y sugiere 3 acciones concretas para mejorar Mi Reino ahora.'
                  )
                }
                className="flex items-center gap-1.5 rounded-lg border border-amber-400/70 bg-amber-950/75 px-3 py-1.5 text-[11px] font-semibold text-amber-100 hover:bg-amber-900 disabled:opacity-50 cursor-pointer"
              >
                {loading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <BrainCircuit className="h-3.5 w-3.5" />
                )}
                <span>Generar opciones</span>
              </button>
            </div>

            {errorMsg && (
              <div className="mt-2.5 rounded-lg border border-rose-500/50 bg-rose-950/50 px-3 py-2 text-[11px] text-rose-200">
                {errorMsg}
              </div>
            )}

            {reply && (
              <div className="mt-3 flex flex-col gap-2.5 text-xs">
                <div className="font-semibold text-amber-200">{reply.summary}</div>
                <div className="leading-relaxed text-slate-300">{reply.advice}</div>
                {reply.recommendedMenuId && onNavigateSubMenu && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-400/35 bg-[#120e07] px-3 py-2 text-[11px] text-amber-100">
                    <span>
                      Destino sugerido:{' '}
                      <strong className="text-amber-300">
                        {reply.recommendedMenuId}
                        {reply.recommendedSubMenuId ? ` → ${reply.recommendedSubMenuId}` : ''}
                      </strong>
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onNavigateSubMenu(
                          reply.recommendedMenuId!,
                          reply.recommendedSubMenuId,
                          reply.advice || reply.summary
                        )
                      }
                      className="rounded-md border border-amber-400/70 bg-amber-800/80 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-amber-700 cursor-pointer"
                    >
                      Ir al submenú
                    </button>
                  </div>
                )}
                {reply.formationNote && (
                  <div className="rounded-lg border border-slate-800 bg-[#050a15] px-3 py-2 text-[11px] text-emerald-200">
                    <span className="font-semibold">Orden sugerido:</span>{' '}
                    {reply.formationNote}
                  </div>
                )}

                {reply.options && reply.options.length > 0 && (
                  <div className="divide-y divide-slate-800/80 rounded-xl border border-slate-800 bg-[#050a15]">
                    {reply.options.map((opt, idx) => (
                      <div
                        key={opt.id || `opt-${idx}`}
                        className="flex flex-wrap items-center justify-between gap-2.5 px-3 py-2.5"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="font-semibold text-slate-100">{opt.title}</div>
                          <div className="mt-0.5 text-[11px] text-slate-400">
                            {opt.rationale}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            if (opt.actionType === 'open-submenu' && opt.menuId && onNavigateSubMenu) {
                              onNavigateSubMenu(opt.menuId, opt.subMenuId, opt.rationale);
                              return;
                            }
                            onExecuteOption(opt);
                          }}
                          className="flex items-center gap-1.5 rounded-lg border border-emerald-400/70 bg-emerald-900/80 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-800 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {opt.actionType === 'open-submenu' && (
                            <Compass className="h-3.5 w-3.5 text-amber-300" />
                          )}
                          {opt.actionType === 'teleport' && (
                            <Compass className="h-3.5 w-3.5" />
                          )}
                          {opt.actionType === 'spawn-node' && (
                            <UserPlus className="h-3.5 w-3.5" />
                          )}
                          {opt.actionType === 'diplomacy' && (
                            <Swords className="h-3.5 w-3.5" />
                          )}
                          {opt.actionType === 'order-gather-capital' && (
                            <Pickaxe className="h-3.5 w-3.5" />
                          )}
                          {opt.actionType !== 'open-submenu' &&
                            opt.actionType !== 'teleport' &&
                            opt.actionType !== 'spawn-node' &&
                            opt.actionType !== 'diplomacy' &&
                            opt.actionType !== 'order-gather-capital' && (
                              <Hammer className="h-3.5 w-3.5" />
                            )}
                          <span>{opt.actionType === 'open-submenu' ? 'Abrir' : 'Ejecutar'}</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUBMENÚ 2: TODAS LAS NOTIFICACIONES Y NOTICIAS DEL MUNDO */}
      {subTab === 'notificaciones' && (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Newspaper className="h-4 w-4 text-amber-400 shrink-0" />
              <h3 className="font-display text-sm font-bold text-amber-200">
                Notificaciones y Noticias
              </h3>
              <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                ({combinedFeed.length})
              </span>
            </div>
            <button
              type="button"
              onClick={onClearNotifications}
              className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/80 px-2.5 py-1 text-[11px] text-slate-300 hover:border-rose-400 hover:text-rose-200 cursor-pointer"
            >
              <Trash2 className="h-3 w-3" />
              <span>Limpiar</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['todo', 'Todo'],
                ['recursos', `Recursos (${notifications.length})`],
                ['noticias', 'Noticias y Aéter'],
                ['consejo', 'Consejo 5 IAs'],
              ] as [FeedFilter, string][]
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setFeedFilter(k)}
                className={`rounded-md border px-2.5 py-1 text-[11px] font-medium cursor-pointer ${
                  feedFilter === k
                    ? 'border-cyan-400/70 bg-cyan-900/70 text-white'
                    : 'border-slate-800 bg-[#080f1f] text-slate-400 hover:text-slate-200'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          <div className="sci-scroll max-h-[360px] overflow-y-auto rounded-xl border border-slate-800 bg-[#050a14] divide-y divide-slate-800/75">
            {combinedFeed.length === 0 ? (
              <div className="p-5 text-center text-[11px] leading-relaxed text-slate-400">
                No hay notificaciones ni noticias registradas todavía. Las variaciones de recursos, peajes, comercios y crónicas aparecerán aquí sin cubrir el mapa.
              </div>
            ) : (
              combinedFeed.map((item) => {
                const isPos = item.kind === 'recurso' && item.deltaKind === 'positivo';
                const isNeg = item.kind === 'recurso' && item.deltaKind === 'negativo';
                return (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-3 px-3.5 py-2.5 text-[11px]"
                  >
                    <div className="flex min-w-0 items-start gap-2.5">
                      {item.kind === 'recurso' ? (
                        isPos ? (
                          <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                        ) : isNeg ? (
                          <ArrowDownRight className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                        ) : (
                          <Coins className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
                        )
                      ) : (
                        <Bell
                          className="mt-0.5 h-4 w-4 shrink-0"
                          style={{ color: item.accentCss }}
                        />
                      )}
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className="font-semibold"
                            style={{ color: item.accentCss }}
                          >
                            {item.title}
                          </span>
                          <span className="font-mono text-[10px] text-slate-500 tabular-nums">
                            {item.ts}
                          </span>
                        </div>
                        <div
                          className={`mt-0.5 leading-snug ${
                            isPos
                              ? 'font-mono font-semibold text-emerald-300 tabular-nums'
                              : isNeg
                                ? 'font-mono font-semibold text-rose-300 tabular-nums'
                                : 'text-slate-200'
                          }`}
                        >
                          {item.body}
                        </div>
                        {item.detail && (
                          <div className="mt-0.5 text-[11px] text-slate-400">
                            {item.detail}
                          </div>
                        )}
                      </div>
                    </div>
                    {item.coords && (
                      <button
                        type="button"
                        onClick={() =>
                          onTeleportTo(item.coords!.x, item.coords!.z, 36)
                        }
                        className="shrink-0 rounded-md border border-cyan-500/50 bg-cyan-950/70 px-2.5 py-1 text-[11px] font-semibold text-cyan-200 hover:bg-cyan-900 cursor-pointer"
                      >
                        Ir
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* SUBMENÚ 3: COORDENADAS Y ALIADOS */}
      {subTab === 'coordenadas' && (
        <div className="flex flex-col gap-5">
          {/* Coordenadas Cámara & Capital */}
          <div className="grid grid-cols-1 divide-y divide-slate-800 rounded-xl border border-slate-800 bg-[#050a14] sm:grid-cols-2 sm:divide-x sm:divide-y-0">
            <div className="p-3.5 text-[11px]">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-xs font-bold text-cyan-200">
                  Tu Cámara Actual
                </span>
                <button
                  type="button"
                  onClick={() => onTeleportTo(0, 0, 32)}
                  className="rounded-md border border-cyan-500/50 bg-cyan-950/75 px-2 py-0.5 text-[11px] font-semibold text-cyan-100 hover:bg-cyan-900 cursor-pointer"
                >
                  Ir a Núcleo
                </button>
              </div>
              <div className="mt-1.5 font-mono text-xs font-bold text-white tabular-nums">
                X: {atlas.cameraPos.x} · Y: {atlas.cameraPos.y} · Z: {atlas.cameraPos.z}
              </div>
              <div className="mt-1 text-[11px] text-slate-400">
                Cielo: {atlas.skyPreset} · Vista: {atlas.cameraStyle}
              </div>
            </div>

            <div className="p-3.5 text-[11px]">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-xs font-bold text-emerald-200">
                  Capital de Mi Reino
                </span>
                {playerKingdomInfo && (
                  <button
                    type="button"
                    onClick={() =>
                      onTeleportTo(
                        playerKingdomInfo.centerX,
                        playerKingdomInfo.centerZ,
                        28
                      )
                    }
                    className="rounded-md border border-emerald-400/60 bg-emerald-950/75 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-100 hover:bg-emerald-900 tabular-nums cursor-pointer"
                  >
                    ({playerKingdomInfo.centerX}, {playerKingdomInfo.centerZ})
                  </button>
                )}
              </div>
              {playerKingdomInfo ? (
                <>
                  <div className="mt-1.5 font-semibold text-white">
                    {playerKingdomInfo.name} · Rey {playerKingdomInfo.kingName}
                  </div>
                  <div className="mt-1 font-mono text-[11px] text-slate-300 tabular-nums">
                    Entregas: {playerKingdomInfo.deliveriesCount} · +{playerKingdomInfo.deliveredTotal} recursos
                  </div>
                </>
              ) : (
                <div className="mt-1.5 text-[11px] text-slate-400">
                  Aún no ubicaste Mi Reino. Usa &ldquo;Ubicar Mi Reino&rdquo; para fundar la Capital.
                </div>
              )}
            </div>
          </div>

          {/* Lista de Aliados Controlables */}
          <div className="border-t border-slate-800/80 pt-4">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-emerald-400 shrink-0" />
                <h4 className="font-display text-xs font-bold text-emerald-200">
                  Mis Nodos Aliados ({alliedNodes.length})
                </h4>
              </div>
              <div className="flex flex-wrap gap-1.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => onOrderGatherToCapital()}
                  className="flex items-center gap-1 rounded-md border border-cyan-500/50 bg-cyan-950/75 px-2.5 py-1 font-semibold text-cyan-100 hover:bg-cyan-900 cursor-pointer"
                >
                  <Pickaxe className="h-3 w-3" />
                  <span>Extraer a Capital</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSpawnPlayerNode()}
                  className="flex items-center gap-1 rounded-md border border-emerald-500/50 bg-emerald-950/75 px-2.5 py-1 font-semibold text-emerald-100 hover:bg-emerald-900 cursor-pointer"
                >
                  <UserPlus className="h-3 w-3" />
                  <span>Reclutar aliado</span>
                </button>
              </div>
            </div>

            {alliedNodes.length === 0 ? (
              <div className="rounded-xl border border-slate-800 bg-[#050a14] p-4 text-center text-[11px] text-slate-400">
                No tienes nodos aliados todavía. Recluta uno aquí o desde la barra superior.
              </div>
            ) : (
              <div className="sci-scroll max-h-[210px] overflow-y-auto rounded-xl border border-slate-800 bg-[#050a14] divide-y divide-slate-800/75">
                {alliedNodes.map((ally) => (
                  <div
                    key={ally.id}
                    className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-[11px]"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5 font-semibold">
                        <span style={{ color: ally.accentCss }}>
                          {ally.name} #{ally.cardNumber}
                        </span>
                        <span className="text-slate-400 font-mono tabular-nums">
                          · {getProfessionSpec(ally.profession).shortLabel} · HP {ally.hp}/{ally.maxHp}
                        </span>
                      </div>
                      <div className="mt-0.5 truncate font-mono text-[10px] text-slate-400 tabular-nums">
                        ({ally.x}, {ally.z}) · {ally.action} · Carga: {ally.cargoTotal} · Arma Nv.{ally.weaponLevel}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onFollowNode(ally.id, ally.x, ally.z)}
                        className="flex items-center gap-1 rounded-md border border-cyan-500/50 bg-cyan-950/75 px-2 py-1 text-[11px] font-semibold text-cyan-100 hover:bg-cyan-900 cursor-pointer"
                      >
                        <Crosshair className="h-3 w-3" />
                        <span>Seguir</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onOrderGatherToCapital(ally.id)}
                        className="rounded-md border border-emerald-500/50 bg-emerald-950/75 px-2 py-1 text-[11px] font-semibold text-emerald-100 hover:bg-emerald-900 cursor-pointer"
                      >
                        Capital
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Reinos NPCs externos */}
          {atlas.externalKingdoms.length > 0 && (() => {
            const q = externalKingdomSearch.trim().toLowerCase();
            const filteredEks = q
              ? atlas.externalKingdoms.filter(
                  (ek) =>
                    ek.name.toLowerCase().includes(q) ||
                    ek.kingName.toLowerCase().includes(q) ||
                    ek.diplomacyStatus.toLowerCase().includes(q)
                )
              : atlas.externalKingdoms;
            const visibleEks = filteredEks.slice(0, 40);
            return (
              <div className="border-t border-slate-800/80 pt-4">
                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Crown className="h-4 w-4 text-amber-300 shrink-0" />
                    <h4 className="font-display text-xs font-bold text-amber-200">
                      Reinos NPCs ({atlas.externalKingdoms.length.toLocaleString('es-ES')})
                    </h4>
                  </div>
                  <input
                    type="text"
                    value={externalKingdomSearch}
                    onChange={(e) => setExternalKingdomSearch(e.target.value)}
                    placeholder="Buscar reino o rey..."
                    className="w-44 rounded-lg border border-slate-700 bg-[#050a14] px-2.5 py-1 text-[11px] text-slate-200 focus:border-amber-400 focus:outline-none"
                  />
                </div>
                <div className="sci-scroll max-h-[175px] overflow-y-auto rounded-xl border border-slate-800 bg-[#050a14] divide-y divide-slate-800/75">
                  {visibleEks.map((ek) => (
                    <div
                      key={ek.id}
                      className="flex items-center justify-between gap-2 px-3 py-2 text-[11px]"
                    >
                      <div className="min-w-0 truncate">
                        <strong className="text-amber-200">{ek.name}</strong>{' '}
                        <span className="text-slate-400">· Rey {ek.kingName}</span>{' '}
                        <span className="font-mono text-[10px] text-slate-400 tabular-nums">
                          · {ek.members} nodos · ({ek.x}, {ek.z})
                        </span>{' '}
                        <span className="font-mono text-[10px] uppercase text-cyan-300">
                          · {ek.diplomacyStatus}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onTeleportTo(ek.x, ek.z, 28)}
                        className="shrink-0 rounded-md border border-cyan-500/50 bg-cyan-950/75 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-100 hover:bg-cyan-900 cursor-pointer"
                      >
                        Ir
                      </button>
                    </div>
                  ))}
                  {filteredEks.length > visibleEks.length && (
                    <div className="py-2 text-center text-[11px] text-slate-400">
                      Mostrando los {visibleEks.length} más cercanos de{' '}
                      {filteredEks.length.toLocaleString('es-ES')} reinos. Usa el buscador para filtrar.
                    </div>
                  )}
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* SUBMENÚ 4: ATLAS GLOBAL DE LOS 40,000 CUADROS */}
      {subTab === 'cuadros' && (
        <div className="flex flex-col gap-5">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <LayoutGrid className="h-4 w-4 text-amber-400 shrink-0" />
                <h3 className="font-display text-sm font-bold text-amber-200">
                  Censo Global de Cuadros
                </h3>
              </div>
              <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                {atlas.totalQuads.toLocaleString('es-ES')} cuadros · {atlas.quadSizeMeters}m c/u
              </span>
            </div>

            <div className="mt-3 grid grid-cols-2 divide-y divide-slate-800 rounded-xl border border-slate-800 bg-[#050a14] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
              <div className="px-3 py-2.5">
                <div className="text-[11px] text-slate-400">Estadios</div>
                <div className="mt-0.5 font-mono text-xs font-bold text-rose-300 tabular-nums">
                  {atlas.stadiumTotal} activos
                </div>
              </div>
              <div className="px-3 py-2.5">
                <div className="text-[11px] text-slate-400">Bancos / Sedes</div>
                <div className="mt-0.5 font-mono text-xs font-bold text-cyan-300 tabular-nums">
                  {atlas.bankBranchTotal} sedes
                </div>
              </div>
              <div className="px-3 py-2.5">
                <div className="text-[11px] text-slate-400">Mi Reino</div>
                <div className="mt-0.5 font-mono text-xs font-bold text-emerald-300 tabular-nums">
                  {atlas.playerStructures.length} obras · {atlas.playerNodesCount} n.
                </div>
              </div>
              <div className="px-3 py-2.5">
                <div className="text-[11px] text-slate-400">Dones / Reliquias</div>
                <div className="mt-0.5 font-mono text-xs font-bold text-amber-300 tabular-nums">
                  {atlas.unclaimedDonesCount} D · {atlas.unclaimedRelicsCount} R
                </div>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onAutoArrangeKingdom}
                className="flex items-center gap-1.5 rounded-lg border border-emerald-500/60 bg-emerald-950/75 px-3 py-1.5 text-[11px] font-semibold text-emerald-100 hover:bg-emerald-900 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Hammer className="h-3.5 w-3.5" />
                <span>Ordenar obras de Mi Reino</span>
              </button>
              <button
                type="button"
                onClick={onSwitchCameraTactical}
                className="flex items-center gap-1.5 rounded-lg border border-cyan-500/60 bg-cyan-950/75 px-3 py-1.5 text-[11px] font-semibold text-cyan-100 hover:bg-cyan-900 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Crosshair className="h-3.5 w-3.5" />
                <span>Cámara cenital</span>
              </button>
            </div>
          </div>

          <div className="border-t border-slate-800/80 pt-4">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-display text-xs font-bold text-slate-100">
                Cuadros Destacados ({filteredQuads.length})
              </h4>
              <div className="flex flex-wrap gap-1">
                {(
                  [
                    ['todos', 'Todos'],
                    ['estadios', 'Estadios'],
                    ['bancos', 'Bancos'],
                    ['reino', 'Mi Reino'],
                    ['reliquias', 'Dones/Rel'],
                  ] as [QuadFilter, string][]
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setQuadFilter(k)}
                    className={`rounded-md border px-2 py-0.5 text-[11px] font-medium cursor-pointer ${
                      quadFilter === k
                        ? 'border-cyan-400/70 bg-cyan-900/70 text-white'
                        : 'border-slate-800 bg-[#080f1f] text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <div className="sci-scroll max-h-[240px] overflow-y-auto rounded-xl border border-slate-800 bg-[#050a14] divide-y divide-slate-800/75">
              {filteredQuads.slice(0, 40).map((q) => (
                <div
                  key={q.quadKey}
                  className="flex items-center justify-between gap-2.5 px-3 py-2 text-[11px]"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5 font-semibold text-slate-100">
                      <MapPin className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                      <span>Cuadro {q.quadKey}</span>
                      <span className="text-slate-600">·</span>
                      <span className="text-cyan-300">{q.quadrantLabel}</span>
                      <span className="text-slate-600">·</span>
                      <span className="font-mono text-[10px] text-slate-400 tabular-nums">
                        ({q.centerX}, {q.centerZ}) · {q.distanceFromCam}m
                      </span>
                    </div>
                    <div className="mt-0.5 truncate text-[11px] text-slate-400">
                      {q.stadiumCount > 0 ? `Estadios: ${q.stadiumCount} · ` : ''}
                      {q.bankCount > 0 ? `Bancos/Suc: ${q.bankCount} · ` : ''}
                      {q.playerStructureCount > 0
                        ? `Obras Reales: ${q.playerStructureCount} · `
                        : ''}
                      {q.relicCount > 0 ? `Reliquias: ${q.relicCount} · ` : ''}
                      {q.donCount > 0 ? `Dones: ${q.donCount} · ` : ''}
                      Recursos: {q.resourceCount}
                      {q.highlights.length > 0 ? ` · ${q.highlights[0]}` : ''}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onTeleportTo(q.centerX, q.centerZ, 44)}
                    className="flex items-center gap-1 rounded-md border border-cyan-500/50 bg-cyan-950/75 px-2.5 py-1 text-[11px] font-semibold text-cyan-100 hover:bg-cyan-900 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Landmark className="h-3 w-3 hidden sm:inline" />
                    <span>Ir</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

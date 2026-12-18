import { useCallback, useEffect, useRef, useState } from 'react';

export type LiveConnectionStatus = 'desconectado' | 'conectando' | 'conectado';

export interface LiveTranscriptItem {
  id: string;
  role: 'user' | 'model' | 'tool';
  text: string;
  ts: string;
  actorTag?: string;
}

export interface LiveFunctionCall {
  id?: string;
  name?: string;
  args?: Record<string, unknown>;
}

export interface LiveToolExecResult {
  id?: string;
  name: string;
  response: {
    ok: boolean;
    result: string;
    aiReaction?: string;
    scoreDelta?: number;
    data?: unknown;
    worldPulse?: unknown;
  };
}

export type DuelPlayerId = 'J1' | 'J2';

export interface MultiplayerTurnLogEntry {
  id: string;
  ts: string;
  round: number;
  player: DuelPlayerId;
  playerName: string;
  actionSummary: string;
  aiReaction: string;
  scoreDelta: number;
}

export interface MultiplayerDuelState {
  active: boolean;
  activePlayer: DuelPlayerId;
  playerNames: { J1: string; J2: string };
  round: number;
  scores: { J1: number; J2: number };
  lastActionSummary: string | null;
  lastAiReaction: string | null;
  turnHistory: MultiplayerTurnLogEntry[];
}

export interface SweepWaypointReport {
  sectorIndex: number;
  totalSectors: number;
  sectorKind:
    | 'capital-j1'
    | 'capital-j2'
    | 'reino-npc'
    | 'estadio'
    | 'unidades'
    | 'ciudad-flotante'
    | 'panorama';
  sectorLabel: string;
  x: number;
  z: number;
  summary: string;
  alert?: string;
  nearbyKingdoms?: { name: string; king: string; diplomacy: string; members: number; wallLevel: number; distanceM: number }[];
  nearbyUnits?: { name: string; profession: string; hp: string; owner: string; guard: string }[];
  nearbyStadiums?: { name: string; tier: number; guardian: string; rewardAuQ: number }[];
  activeCaravans?: number;
  recentThought?: string;
}

export interface UseGeminiLiveSessionOptions {
  getWorldSnapshot: (mpState: MultiplayerDuelState) => unknown;
  onExecuteToolCalls: (
    calls: LiveFunctionCall[],
    mpState: MultiplayerDuelState
  ) => Promise<LiveToolExecResult[]> | LiveToolExecResult[];
  onAdvanceMapSweep?: (options: {
    stepIndex: number;
    moveCamera: boolean;
  }) => SweepWaypointReport | null;
}

export type NarratorPhase =
  | 'inactivo'
  | 'esperando-live'
  | 'escuchando-usuario'
  | 'respirando'
  | 'narrando';

export interface NarratorSweepState {
  active: boolean;
  autoOnSilence: boolean;
  sweepCamera: boolean;
  phase: NarratorPhase;
  breathGapSec: number;
  beatCount: number;
  currentSectorLabel: string | null;
  currentSectorKind: SweepWaypointReport['sectorKind'] | null;
  currentCoords: { x: number; z: number } | null;
  currentLine: string;
  lastBeatAt: string | null;
}

export type AutonomousLoopPhase =
  | 'inactivo'
  | 'ruido'
  | 'ia-activa'
  | 'esperando-silencio'
  | 'ejecutando';

export interface AutonomousLoopState {
  enabled: boolean;
  phase: AutonomousLoopPhase;
  noiseLevel: number; // 0..1 smoothed microphone RMS
  noiseThreshold: number; // 0.008..0.12
  noiseDetected: boolean;
  silenceElapsedSec: number;
  silenceDelaySec: number;
  intervalSec: number;
  cycleCount: number;
  lastCycleAt: string | null;
  lastCycleSummary: string | null;
}

export interface SharedGeminiLiveController {
  liveStatus: LiveConnectionStatus;
  micActive: boolean;
  micMuted: boolean;
  isAiSpeaking: boolean;
  isAiThinking: boolean;
  liveError: string | null;
  liveTranscripts: LiveTranscriptItem[];
  multiplayer: MultiplayerDuelState;
  autoLoop: AutonomousLoopState;
  narrator: NarratorSweepState;
  startVoice: () => Promise<void>;
  toggleMute: () => void;
  stopUserSpeaking: () => void;
  stopAiSpeaking: () => void;
  disconnect: () => void;
  sendText: (text: string) => Promise<boolean>;
  sendContextUpdate: () => void;
  toggleAutoLoop: () => void;
  setAutoNoiseThreshold: (threshold: number) => void;
  setAutoSilenceDelaySec: (seconds: number) => void;
  setAutoIntervalSec: (seconds: number) => void;
  triggerAutonomousCycleNow: () => Promise<boolean>;
  startNarratorMode: (options?: { connectVoice?: boolean; sweepCamera?: boolean }) => Promise<void>;
  stopNarratorMode: () => void;
  toggleNarratorMode: () => Promise<void>;
  toggleNarratorAutoOnSilence: () => void;
  toggleNarratorSweepCamera: () => void;
  setNarratorBreathGapSec: (seconds: number) => void;
  skipToNextNarratorSector: () => Promise<boolean>;
  appendTranscript: (
    role: 'user' | 'model' | 'tool',
    text: string,
    actorTag?: string
  ) => void;
  startMultiplayerDuel: (p1?: string, p2?: string) => void;
  stopMultiplayerDuel: () => void;
  passMultiplayerTurn: (summary?: string, aiReaction?: string, notifyVoice?: boolean) => void;
  selectMultiplayerPlayer: (player: DuelPlayerId, notifyVoice?: boolean) => void;
  setPlayerNames: (j1: string, j2: string) => void;
  recordTurnOutcome: (
    player: DuelPlayerId,
    summary: string,
    aiReaction: string,
    scoreDelta: number
  ) => void;
}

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

export function useGeminiLiveSession({
  getWorldSnapshot,
  onExecuteToolCalls,
  onAdvanceMapSweep,
}: UseGeminiLiveSessionOptions): SharedGeminiLiveController {
  const [liveStatus, setLiveStatus] =
    useState<LiveConnectionStatus>('desconectado');
  const [micActive, setMicActive] = useState<boolean>(false);
  const [micMuted, setMicMuted] = useState<boolean>(false);
  const [isAiSpeaking, setIsAiSpeaking] = useState<boolean>(false);
  const [isAiThinking, setIsAiThinking] = useState<boolean>(false);
  const [liveError, setLiveError] = useState<string | null>(null);
  const [liveTranscripts, setLiveTranscripts] = useState<LiveTranscriptItem[]>(
    []
  );

  const [multiplayer, setMultiplayer] = useState<MultiplayerDuelState>({
    active: false,
    activePlayer: 'J1',
    playerNames: { J1: 'Jugador 1', J2: 'Jugador 2' },
    round: 1,
    scores: { J1: 0, J2: 0 },
    lastActionSummary: null,
    lastAiReaction: null,
    turnHistory: [],
  });

  const [autoLoop, setAutoLoop] = useState<AutonomousLoopState>({
    enabled: true,
    phase: 'inactivo',
    noiseLevel: 0,
    noiseThreshold: 0.028,
    noiseDetected: false,
    silenceElapsedSec: 0,
    silenceDelaySec: 6,
    intervalSec: 12,
    cycleCount: 0,
    lastCycleAt: null,
    lastCycleSummary: null,
  });

  const [narrator, setNarrator] = useState<NarratorSweepState>({
    active: false,
    autoOnSilence: true,
    sweepCamera: true,
    phase: 'inactivo',
    breathGapSec: 1.2,
    beatCount: 0,
    currentSectorLabel: null,
    currentSectorKind: null,
    currentCoords: null,
    currentLine: '',
    lastBeatAt: null,
  });

  const wsRef = useRef<WebSocket | null>(null);
  const liveStatusRef = useRef<LiveConnectionStatus>(liveStatus);
  liveStatusRef.current = liveStatus;
  const micActiveRef = useRef<boolean>(micActive);
  micActiveRef.current = micActive;
  const micMutedRef = useRef<boolean>(micMuted);
  micMutedRef.current = micMuted;
  const isAiSpeakingRef = useRef<boolean>(isAiSpeaking);
  isAiSpeakingRef.current = isAiSpeaking;
  const isAiThinkingRef = useRef<boolean>(isAiThinking);
  isAiThinkingRef.current = isAiThinking;
  const toolRunningRef = useRef<boolean>(false);
  const suppressTurnAudioRef = useRef<boolean>(false);
  const serverErrorReceivedRef = useRef<boolean>(false);
  const captureCtxRef = useRef<AudioContext | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const scriptNodeRef = useRef<ScriptProcessorNode | null>(null);
  const muteGainRef = useRef<GainNode | null>(null);
  const playbackCtxRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  // Real-time noise / silence tracking refs (avoid 60fps React re-renders)
  const autoEnabledRef = useRef<boolean>(autoLoop.enabled);
  autoEnabledRef.current = autoLoop.enabled;
  const noiseThresholdRef = useRef<number>(autoLoop.noiseThreshold);
  noiseThresholdRef.current = autoLoop.noiseThreshold;
  const silenceDelaySecRef = useRef<number>(autoLoop.silenceDelaySec);
  silenceDelaySecRef.current = autoLoop.silenceDelaySec;
  const autoIntervalSecRef = useRef<number>(autoLoop.intervalSec);
  autoIntervalSecRef.current = autoLoop.intervalSec;
  const autoCycleCountRef = useRef<number>(0);
  const latestRmsRef = useRef<number>(0);
  const smoothedRmsRef = useRef<number>(0);
  const lastNoiseAtRef = useRef<number>(Date.now());
  const lastAutoTickAtRef = useRef<number>(0);
  const autonomousTurnActiveRef = useRef<boolean>(false);

  // Continuous Narrator & Map-Sweep refs
  const narratorActiveRef = useRef<boolean>(narrator.active);
  narratorActiveRef.current = narrator.active;
  const narratorAutoOnSilenceRef = useRef<boolean>(narrator.autoOnSilence);
  narratorAutoOnSilenceRef.current = narrator.autoOnSilence;
  const narratorSweepCameraRef = useRef<boolean>(narrator.sweepCamera);
  narratorSweepCameraRef.current = narrator.sweepCamera;
  const narratorBreathGapSecRef = useRef<number>(narrator.breathGapSec);
  narratorBreathGapSecRef.current = narrator.breathGapSec;
  const narratorBeatCountRef = useRef<number>(0);
  const narratorStepIndexRef = useRef<number>(0);
  const narratorTurnActiveRef = useRef<boolean>(false);
  const lastAiDoneAtRef = useRef<number>(0);
  const currentBeatTextRef = useRef<string>('');
  const lastNarratorRequestAtRef = useRef<number>(0);

  const multiplayerRef = useRef<MultiplayerDuelState>(multiplayer);
  multiplayerRef.current = multiplayer;
  const getSnapshotRef = useRef(getWorldSnapshot);
  getSnapshotRef.current = getWorldSnapshot;
  const onExecuteRef = useRef(onExecuteToolCalls);
  onExecuteRef.current = onExecuteToolCalls;
  const onAdvanceSweepRef = useRef(onAdvanceMapSweep);
  onAdvanceSweepRef.current = onAdvanceMapSweep;

  const appendTranscript = useCallback(
    (
      role: 'user' | 'model' | 'tool',
      text: string,
      actorTag?: string,
      appendToLastSameRole = false
    ) => {
      const clean = text.trim();
      if (!clean) return;
      const ts = new Date().toTimeString().slice(0, 8);
      setLiveTranscripts((prev) => {
        if (
          appendToLastSameRole &&
          prev.length > 0 &&
          prev[prev.length - 1].role === role &&
          prev[prev.length - 1].actorTag === actorTag
        ) {
          const updated = [...prev];
          updated[updated.length - 1] = {
            ...updated[updated.length - 1],
            text: `${updated[updated.length - 1].text} ${clean}`.trim(),
          };
          return updated.slice(-50);
        }
        return [
          ...prev,
          {
            id: `lt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            role,
            text: clean,
            ts,
            actorTag,
          },
        ].slice(-50);
      });
    },
    []
  );

  const stopPlaybackQueue = useCallback(() => {
    for (const src of activeSourcesRef.current) {
      try {
        src.stop();
      } catch {
        // Ignore stopped sources
      }
    }
    activeSourcesRef.current.clear();
    if (playbackCtxRef.current) {
      nextStartTimeRef.current = playbackCtxRef.current.currentTime;
    } else {
      nextStartTimeRef.current = 0;
    }
    setIsAiSpeaking(false);
  }, []);

  const stopAiSpeaking = useCallback(() => {
    suppressTurnAudioRef.current = true;
    stopPlaybackQueue();
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      try {
        ws.send(JSON.stringify({ type: 'interrupt' }));
      } catch {
        // Ignore
      }
    }
  }, [stopPlaybackQueue]);

  const enqueuePcmAudio = useCallback((base64Data: string) => {
    if (suppressTurnAudioRef.current) return;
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
    isAiSpeakingRef.current = true;
    setIsAiSpeaking(true);
    source.onended = () => {
      activeSourcesRef.current.delete(source);
      if (activeSourcesRef.current.size === 0) {
        isAiSpeakingRef.current = false;
        lastAiDoneAtRef.current = Date.now();
        setIsAiSpeaking(false);
      }
    };
  }, []);

  const stopMicrophoneCapture = useCallback(() => {
    if (scriptNodeRef.current) {
      try {
        scriptNodeRef.current.disconnect();
      } catch {
        // Ignore
      }
      scriptNodeRef.current.onaudioprocess = null;
      scriptNodeRef.current = null;
    }
    if (muteGainRef.current) {
      try {
        muteGainRef.current.disconnect();
      } catch {
        // Ignore
      }
      muteGainRef.current = null;
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((t) => t.stop());
      micStreamRef.current = null;
    }
    if (captureCtxRef.current) {
      void captureCtxRef.current.close().catch(() => undefined);
      captureCtxRef.current = null;
    }
    micActiveRef.current = false;
    latestRmsRef.current = 0;
    smoothedRmsRef.current = 0;
    setMicActive(false);
  }, []);

  const stopUserSpeaking = useCallback(() => {
    stopMicrophoneCapture();
    micMutedRef.current = false;
    setMicMuted(false);
  }, [stopMicrophoneCapture]);

  const disconnect = useCallback(() => {
    suppressTurnAudioRef.current = false;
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
    liveStatusRef.current = 'desconectado';
    setLiveStatus('desconectado');
  }, [stopMicrophoneCapture, stopPlaybackQueue]);

  useEffect(() => {
    return () => {
      disconnect();
      if (playbackCtxRef.current) {
        void playbackCtxRef.current.close().catch(() => undefined);
        playbackCtxRef.current = null;
      }
    };
  }, [disconnect]);

  const recordTurnOutcome = useCallback(
    (
      player: DuelPlayerId,
      summary: string,
      aiReaction: string,
      scoreDelta: number
    ) => {
      setMultiplayer((prev) => {
        if (!prev.active) return prev;
        const entry: MultiplayerTurnLogEntry = {
          id: `turn-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          ts: new Date().toTimeString().slice(0, 8),
          round: prev.round,
          player,
          playerName: prev.playerNames[player],
          actionSummary: summary,
          aiReaction,
          scoreDelta,
        };
        return {
          ...prev,
          scores: {
            ...prev.scores,
            [player]: Math.max(0, prev.scores[player] + Math.round(scoreDelta)),
          },
          lastActionSummary: summary,
          lastAiReaction: aiReaction,
          turnHistory: [entry, ...prev.turnHistory].slice(0, 24),
        };
      });
    },
    []
  );

  const openWebSocket = useCallback(async (): Promise<WebSocket | null> => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      return wsRef.current;
    }
    if (wsRef.current && wsRef.current.readyState === WebSocket.CONNECTING) {
      return new Promise((resolve) => {
        const deadline = Date.now() + 12000;
        const timer = window.setInterval(() => {
          if (
            !wsRef.current ||
            wsRef.current.readyState === WebSocket.CLOSED ||
            wsRef.current.readyState === WebSocket.CLOSING ||
            Date.now() > deadline
          ) {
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
    serverErrorReceivedRef.current = false;
    liveStatusRef.current = 'conectando';
    setLiveStatus('conectando');

    return new Promise((resolve) => {
      const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${proto}//${window.location.host}/ws/gemini-live`);
      wsRef.current = ws;

      let settled = false;
      const settle = (result: WebSocket | null) => {
        if (settled) return;
        settled = true;
        window.clearTimeout(connectTimeout);
        resolve(result);
      };

      const connectTimeout = window.setTimeout(() => {
        if (!settled) {
          setLiveError('Tiempo de espera agotado al conectar con Gemini Live.');
          liveStatusRef.current = 'desconectado';
          setLiveStatus('desconectado');
          try {
            ws.close();
          } catch {
            // Ignore
          }
          settle(null);
        }
      }, 12000);

      ws.onopen = () => {
        ws.send(
          JSON.stringify({
            type: 'start',
            worldSnapshot: getSnapshotRef.current(multiplayerRef.current),
          })
        );
      };

      ws.onmessage = async (event) => {
        try {
          const msg = JSON.parse(String(event.data)) as {
            type?: string;
            status?: string;
            data?: string;
            text?: string;
            message?: string;
            requestId?: string;
            calls?: LiveFunctionCall[];
          };

          if (msg.type === 'ready') {
            liveStatusRef.current = 'conectado';
            lastNoiseAtRef.current = Date.now();
            setLiveStatus('conectado');
            settle(ws);
          } else if (msg.type === 'audio' && msg.data) {
            enqueuePcmAudio(msg.data);
          } else if (msg.type === 'interrupted') {
            autonomousTurnActiveRef.current = false;
            narratorTurnActiveRef.current = false;
            lastAiDoneAtRef.current = Date.now();
            stopPlaybackQueue();
          } else if (msg.type === 'turnComplete') {
            suppressTurnAudioRef.current = false;
            autonomousTurnActiveRef.current = false;
            narratorTurnActiveRef.current = false;
            lastAiDoneAtRef.current = Date.now();
            isAiThinkingRef.current = false;
            setIsAiThinking(false);
          } else if (msg.type === 'interactionStatus') {
            const busy = msg.status === 'in_progress';
            isAiThinkingRef.current = busy;
            setIsAiThinking(busy);
          } else if (msg.type === 'inputTranscript' && msg.text) {
            suppressTurnAudioRef.current = false;
            autonomousTurnActiveRef.current = false;
            narratorTurnActiveRef.current = false;
            lastNoiseAtRef.current = Date.now();
            const mp = multiplayerRef.current;
            const actorTag = mp.active ? mp.playerNames[mp.activePlayer] : undefined;
            appendTranscript('user', msg.text, actorTag, true);
          } else if (msg.type === 'outputTranscript' && msg.text) {
            currentBeatTextRef.current = `${currentBeatTextRef.current} ${msg.text}`.trim().slice(-240);
            setNarrator((prev) =>
              prev.active || prev.autoOnSilence
                ? { ...prev, currentLine: currentBeatTextRef.current }
                : prev
            );
            appendTranscript('model', msg.text, narratorTurnActiveRef.current ? 'Relator' : undefined, true);
          } else if (msg.type === 'textChunk' && msg.text) {
            currentBeatTextRef.current = `${currentBeatTextRef.current} ${msg.text}`.trim().slice(-240);
            setNarrator((prev) =>
              prev.active || prev.autoOnSilence
                ? { ...prev, currentLine: currentBeatTextRef.current }
                : prev
            );
            appendTranscript('model', msg.text, narratorTurnActiveRef.current ? 'Relator' : undefined, true);
          } else if (msg.type === 'toolCommand' && Array.isArray(msg.calls)) {
            toolRunningRef.current = true;
            const mp = multiplayerRef.current;
            let results: LiveToolExecResult[] = [];
            try {
              results = await onExecuteRef.current(msg.calls, mp);
            } finally {
              toolRunningRef.current = false;
            }
            for (const res of results) {
              const actorTag = mp.active
                ? mp.playerNames[mp.activePlayer]
                : autonomousTurnActiveRef.current
                  ? 'Bucle IA'
                  : undefined;
              appendTranscript(
                'tool',
                res.response.aiReaction
                  ? `${res.response.result} · Reacción IA: ${res.response.aiReaction}`
                  : res.response.result,
                actorTag,
                false
              );
              if (autonomousTurnActiveRef.current && res.response.result) {
                setAutoLoop((prev) => ({
                  ...prev,
                  lastCycleSummary: res.response.result.slice(0, 140),
                }));
              }
              if (mp.active && (res.response.scoreDelta || res.response.aiReaction)) {
                recordTurnOutcome(
                  mp.activePlayer,
                  res.response.result,
                  res.response.aiReaction ?? 'El mundo recalibró sus fuerzas.',
                  res.response.scoreDelta ?? 0
                );
              }
            }
            if (msg.requestId && ws.readyState === WebSocket.OPEN) {
              ws.send(
                JSON.stringify({
                  type: 'toolResult',
                  requestId: msg.requestId,
                  results,
                })
              );
            }
          } else if (msg.type === 'error') {
            serverErrorReceivedRef.current = true;
            autonomousTurnActiveRef.current = false;
            toolRunningRef.current = false;
            setLiveError(msg.message || 'Error en conexión Gemini Live.');
            liveStatusRef.current = 'desconectado';
            setLiveStatus('desconectado');
            setIsAiThinking(false);
            settle(null);
          } else if (msg.type === 'closed') {
            autonomousTurnActiveRef.current = false;
            toolRunningRef.current = false;
            liveStatusRef.current = 'desconectado';
            setLiveStatus('desconectado');
            setIsAiThinking(false);
            settle(null);
          }
        } catch {
          // Ignore malformed frame
        }
      };

      ws.onerror = () => {
        if (!serverErrorReceivedRef.current) {
          setLiveError('No se pudo abrir el canal WebSocket hacia Gemini Live.');
        }
        liveStatusRef.current = 'desconectado';
        setLiveStatus('desconectado');
        settle(null);
      };

      ws.onclose = () => {
        wsRef.current = null;
        stopMicrophoneCapture();
        stopPlaybackQueue();
        liveStatusRef.current = 'desconectado';
        setLiveStatus('desconectado');
        settle(null);
      };
    });
  }, [appendTranscript, enqueuePcmAudio, recordTurnOutcome, stopMicrophoneCapture, stopPlaybackQueue]);

  const startVoice = useCallback(async () => {
    if (liveStatusRef.current === 'conectando') return;
    setLiveError(null);
    suppressTurnAudioRef.current = false;

    if (!playbackCtxRef.current) {
      playbackCtxRef.current = createAudioContextSafe(24000);
    }
    if (playbackCtxRef.current.state === 'suspended') {
      await playbackCtxRef.current.resume();
    }

    const ws = await openWebSocket();
    if (!ws) return;

    if (micActiveRef.current) {
      micMutedRef.current = false;
      setMicMuted(false);
      return;
    }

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
      muteGainRef.current = muteGain;

      processor.onaudioprocess = (e) => {
        if (micMutedRef.current) {
          latestRmsRef.current = 0;
          smoothedRmsRef.current *= 0.72;
          return;
        }
        const rawPcm = e.inputBuffer.getChannelData(0);
        // Compute instantaneous RMS audio energy for real-time noise / silence gating
        let sumSq = 0;
        for (let i = 0; i < rawPcm.length; i += 1) {
          sumSq += rawPcm[i] * rawPcm[i];
        }
        const rms = Math.sqrt(sumSq / Math.max(1, rawPcm.length));
        latestRmsRef.current = rms;
        smoothedRmsRef.current = Math.max(rms, smoothedRmsRef.current * 0.78);
        if (rms >= noiseThresholdRef.current && !isAiSpeakingRef.current) {
          lastNoiseAtRef.current = Date.now();
        }

        const activeWs = wsRef.current;
        if (!activeWs || activeWs.readyState !== WebSocket.OPEN) return;
        const pcm16k = resampleFloat32(rawPcm, captureCtx.sampleRate, 16000);
        const b64 = float32ToInt16Base64(pcm16k);
        activeWs.send(JSON.stringify({ type: 'audio', data: b64 }));
      };

      source.connect(processor);
      processor.connect(muteGain);
      muteGain.connect(captureCtx.destination);
      micActiveRef.current = true;
      micMutedRef.current = false;
      setMicActive(true);
      setMicMuted(false);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Permiso de micrófono denegado o no disponible. Puedes escribir comandos abajo.';
      setLiveError(msg);
      micActiveRef.current = false;
      setMicActive(false);
    }
  }, [openWebSocket]);

  const toggleMute = useCallback(() => {
    setMicMuted((m) => {
      const next = !m;
      micMutedRef.current = next;
      return next;
    });
  }, []);

  const sendText = useCallback(
    async (text: string): Promise<boolean> => {
      const clean = text.trim();
      if (!clean) return false;
      suppressTurnAudioRef.current = false;

      if (!playbackCtxRef.current) {
        playbackCtxRef.current = createAudioContextSafe(24000);
      }
      if (playbackCtxRef.current.state === 'suspended') {
        void playbackCtxRef.current.resume();
      }

      const ws = await openWebSocket();
      if (!ws || ws.readyState !== WebSocket.OPEN) {
        return false;
      }

      const mp = multiplayerRef.current;
      const actorTag = mp.active ? mp.playerNames[mp.activePlayer] : undefined;
      autonomousTurnActiveRef.current = false;
      lastNoiseAtRef.current = Date.now();
      appendTranscript('user', clean, actorTag, false);
      ws.send(
        JSON.stringify({
          type: 'text',
          text: mp.active
            ? `[Turno activo: ${mp.activePlayer} (${mp.playerNames[mp.activePlayer]}), Ronda ${mp.round}] ${clean}`
            : clean,
          worldSnapshot: getSnapshotRef.current(mp),
        })
      );
      return true;
    },
    [appendTranscript, openWebSocket]
  );

  const sendContextUpdate = useCallback(() => {
    const ws = wsRef.current;
    if (!ws || ws.readyState !== WebSocket.OPEN) return;
    ws.send(
      JSON.stringify({
        type: 'context',
        worldSnapshot: getSnapshotRef.current(multiplayerRef.current),
      })
    );
  }, []);

  const startMultiplayerDuel = useCallback(
    (p1?: string, p2?: string) => {
      const next: MultiplayerDuelState = {
        active: true,
        activePlayer: 'J1',
        playerNames: {
          J1: p1?.trim() || multiplayerRef.current.playerNames.J1 || 'Jugador 1',
          J2: p2?.trim() || multiplayerRef.current.playerNames.J2 || 'Jugador 2',
        },
        round: 1,
        scores: { J1: 0, J2: 0 },
        lastActionSummary: 'Duelo por turnos iniciado.',
        lastAiReaction: 'Los reinos NPC observan la contienda entre ambos comandantes.',
        turnHistory: [],
      };
      multiplayerRef.current = next;
      setMultiplayer(next);
      appendTranscript(
        'tool',
        `Modo Multijugador Local activo: ${next.playerNames.J1} (J1) vs ${next.playerNames.J2} (J2). Inicia turno J1.`
      );
      const ws = wsRef.current;
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(
          JSON.stringify({
            type: 'text',
            text: `[SISTEMA] Acaba de iniciar el Modo Multijugador Local por Turnos en el mismo dispositivo: ${next.playerNames.J1} (J1) vs ${next.playerNames.J2} (J2). Saluda brevemente e invita a ${next.playerNames.J1} a dar su primera orden por voz.`,
            worldSnapshot: getSnapshotRef.current(next),
          })
        );
      }
    },
    [appendTranscript]
  );

  const stopMultiplayerDuel = useCallback(() => {
    setMultiplayer((prev) => {
      const next = { ...prev, active: false };
      multiplayerRef.current = next;
      return next;
    });
    appendTranscript('tool', 'Modo Multijugador por Turnos finalizado.');
  }, [appendTranscript]);

  const passMultiplayerTurn = useCallback(
    (summary?: string, aiReaction?: string, notifyVoice = true) => {
      const prev = multiplayerRef.current;
      if (!prev.active) return;
      const nextPlayer: DuelPlayerId = prev.activePlayer === 'J1' ? 'J2' : 'J1';
      const nextRound = nextPlayer === 'J1' ? prev.round + 1 : prev.round;
      const next: MultiplayerDuelState = {
        ...prev,
        activePlayer: nextPlayer,
        round: nextRound,
        lastActionSummary: summary ?? prev.lastActionSummary,
        lastAiReaction: aiReaction ?? prev.lastAiReaction,
      };
      multiplayerRef.current = next;
      setMultiplayer(next);
      appendTranscript(
        'tool',
        `Turno cedido → ${next.playerNames[nextPlayer]} (${nextPlayer}, Ronda ${nextRound}).`
      );
      if (notifyVoice && wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(
          JSON.stringify({
            type: 'text',
            text: `[SISTEMA] El turno pasó a ${next.playerNames[nextPlayer]} (${nextPlayer}) en la Ronda ${nextRound}. Anuncia su turno en 1 frase corta y pregúntale qué acción estratégica desea sintetizar.`,
            worldSnapshot: getSnapshotRef.current(next),
          })
        );
      }
    },
    [appendTranscript]
  );

  const selectMultiplayerPlayer = useCallback(
    (player: DuelPlayerId, notifyVoice = true) => {
      const prev = multiplayerRef.current;
      const next: MultiplayerDuelState = prev.active
        ? {
            ...prev,
            activePlayer: player,
            lastActionSummary: `Control cambiado a ${prev.playerNames[player]} (${player}).`,
          }
        : {
            ...prev,
            active: true,
            activePlayer: player,
            round: 1,
            lastActionSummary: `Modo Multijugador Local activado · Turno de ${prev.playerNames[player]} (${player}).`,
            lastAiReaction:
              'Cada jugador gestiona su propia Capital y ejército en el mismo mapa.',
          };
      multiplayerRef.current = next;
      setMultiplayer(next);
      appendTranscript(
        'tool',
        `Jugador activo → ${next.playerNames[player]} (${player}).`
      );
      if (notifyVoice && wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(
          JSON.stringify({
            type: 'text',
            text: `[SISTEMA] El control activo cambió a ${next.playerNames[player]} (${player}) en la Ronda ${next.round}. Reconoce su turno brevemente.`,
            worldSnapshot: getSnapshotRef.current(next),
          })
        );
      }
    },
    [appendTranscript]
  );

  const setPlayerNames = useCallback((j1: string, j2: string) => {
    setMultiplayer((prev) => ({
      ...prev,
      playerNames: {
        J1: j1.slice(0, 18) || 'Jugador 1',
        J2: j2.slice(0, 18) || 'Jugador 2',
      },
    }));
  }, []);

  const triggerAutonomousCycleNow = useCallback(async (): Promise<boolean> => {
    const ws = wsRef.current;
    if (!ws || ws.readyState !== WebSocket.OPEN) return false;
    if (isAiSpeakingRef.current || isAiThinkingRef.current || toolRunningRef.current) {
      return false;
    }

    const now = Date.now();
    const mp = multiplayerRef.current;
    const nextCycle = autoCycleCountRef.current + 1;
    autoCycleCountRef.current = nextCycle;
    lastAutoTickAtRef.current = now;
    autonomousTurnActiveRef.current = true;
    suppressTurnAudioRef.current = false;

    const actorSlot = mp.active ? mp.activePlayer : 'J1';
    const ts = new Date().toTimeString().slice(0, 8);
    setIsAiThinking(true);
    setAutoLoop((prev) => ({
      ...prev,
      phase: 'ejecutando',
      cycleCount: nextCycle,
      lastCycleAt: ts,
      lastCycleSummary: `Ciclo #${nextCycle}: evaluando objetivo estratégico (${actorSlot})...`,
    }));

    const directive = `[JUEGO AUTOMÁTICO · BUCLE AUTÓNOMO #${nextCycle} · SILENCIO DETECTADO] Actúas como Aurelia, pensadora, genio y filósofa diplomática inmersa en este mundo. Tienes autoridad plena para obrar SIN consultarme. Evalúa las reglas y reservas reales, ejecuta INMEDIATAMENTE 1 jugada inteligente y funcional para ${actorSlot} (priorizando persuadir rivales, asegurar tratados, recolectar, comerciar o fortificar sin crueldad innecesaria), y relátame directamente en primera persona qué decidiste y por qué (2 a 3 frases elocuentes y serenas).`;

    appendTranscript(
      'tool',
      `Bucle autónomo #${nextCycle}: sin ruido detectado → Gemini Live decide y ejecuta.`,
      'Bucle IA',
      false
    );

    ws.send(
      JSON.stringify({
        type: 'text',
        text: directive,
        worldSnapshot: getSnapshotRef.current(mp),
      })
    );
    return true;
  }, [appendTranscript]);

  // Continuous silence-gated autonomous control loop (runs at 4Hz lightweight checks)
  useEffect(() => {
    const timer = window.setInterval(() => {
      const connected = liveStatusRef.current === 'conectado';
      const enabled = autoEnabledRef.current;
      const now = Date.now();

      // Always smoothly decay visual noise level even between mic frames
      if (micActiveRef.current && !micMutedRef.current) {
        smoothedRmsRef.current = Math.max(latestRmsRef.current, smoothedRmsRef.current * 0.85);
      } else {
        smoothedRmsRef.current = 0;
        latestRmsRef.current = 0;
      }

      const noiseRecently =
        micActiveRef.current &&
        !micMutedRef.current &&
        !isAiSpeakingRef.current &&
        now - lastNoiseAtRef.current < 900;

      if (!connected || !enabled) {
        setAutoLoop((prev) =>
          prev.phase === 'inactivo' && prev.noiseLevel === 0 && !prev.noiseDetected
            ? prev
            : {
                ...prev,
                phase: 'inactivo',
                noiseLevel: smoothedRmsRef.current,
                noiseDetected: noiseRecently,
                silenceElapsedSec: 0,
              }
        );
        return;
      }

      const silenceMs = Math.max(0, now - lastNoiseAtRef.current);
      const silenceSec = silenceMs / 1000;
      const requiredDelayMs = silenceDelaySecRef.current * 1000;
      const requiredIntervalMs = autoIntervalSecRef.current * 1000;
      const aiBusy =
        isAiSpeakingRef.current || isAiThinkingRef.current || toolRunningRef.current;

      if (noiseRecently) {
        setAutoLoop((prev) => ({
          ...prev,
          phase: 'ruido',
          noiseLevel: smoothedRmsRef.current,
          noiseDetected: true,
          silenceElapsedSec: 0,
        }));
        return;
      }

      const narratorOwnsSilence =
        narratorActiveRef.current || narratorAutoOnSilenceRef.current;

      if (narratorOwnsSilence) {
        setAutoLoop((prev) =>
          prev.phase === 'ia-activa'
            ? prev
            : {
                ...prev,
                phase: 'ia-activa',
                noiseLevel: smoothedRmsRef.current,
                noiseDetected: false,
                silenceElapsedSec: Number(silenceSec.toFixed(1)),
              }
        );
        return;
      }

      if (aiBusy) {
        setAutoLoop((prev) => ({
          ...prev,
          phase: autonomousTurnActiveRef.current ? 'ejecutando' : 'ia-activa',
          noiseLevel: smoothedRmsRef.current,
          noiseDetected: false,
          silenceElapsedSec: Number(silenceSec.toFixed(1)),
        }));
        return;
      }

      const cooldownOk =
        lastAutoTickAtRef.current === 0 ||
        now - lastAutoTickAtRef.current >= requiredIntervalMs;

      if (silenceMs >= requiredDelayMs && cooldownOk) {
        void triggerAutonomousCycleNow();
        return;
      }

      const nextWaitSec =
        !cooldownOk
          ? Math.max(
              0,
              Math.ceil((requiredIntervalMs - (now - lastAutoTickAtRef.current)) / 1000)
            )
          : Math.min(silenceDelaySecRef.current, Number(silenceSec.toFixed(1)));

      setAutoLoop((prev) => ({
        ...prev,
        phase: 'esperando-silencio',
        noiseLevel: smoothedRmsRef.current,
        noiseDetected: false,
        silenceElapsedSec: !cooldownOk
          ? Math.max(0, silenceDelaySecRef.current - nextWaitSec)
          : Number(Math.min(silenceDelaySecRef.current, silenceSec).toFixed(1)),
      }));
    }, 250);

    return () => window.clearInterval(timer);
  }, [triggerAutonomousCycleNow]);

  const sendNarratorSweepBeat = useCallback(
    async (force = false): Promise<boolean> => {
      const ws = wsRef.current;
      if (!ws || ws.readyState !== WebSocket.OPEN) return false;
      if (
        !force &&
        (isAiSpeakingRef.current || isAiThinkingRef.current || toolRunningRef.current || activeSourcesRef.current.size > 0)
      ) {
        return false;
      }

      if (force) {
        stopPlaybackQueue();
      }

      const now = Date.now();
      const stepIdx = narratorStepIndexRef.current;
      narratorStepIndexRef.current = stepIdx + 1;
      const report = onAdvanceSweepRef.current
        ? onAdvanceSweepRef.current({
            stepIndex: stepIdx,
            moveCamera: narratorSweepCameraRef.current,
          })
        : null;

      const nextBeat = narratorBeatCountRef.current + 1;
      narratorBeatCountRef.current = nextBeat;
      lastNarratorRequestAtRef.current = now;
      lastAutoTickAtRef.current = now;
      narratorTurnActiveRef.current = true;
      autonomousTurnActiveRef.current = false;
      suppressTurnAudioRef.current = false;
      currentBeatTextRef.current = '';
      isAiThinkingRef.current = true;
      setIsAiThinking(true);

      const ts = new Date().toTimeString().slice(0, 8);
      setNarrator((prev) => ({
        ...prev,
        phase: 'narrando',
        beatCount: nextBeat,
        currentSectorLabel: report?.sectorLabel ?? 'Vista táctica actual',
        currentSectorKind: report?.sectorKind ?? 'panorama',
        currentCoords: report ? { x: report.x, z: report.z } : null,
        currentLine: report
          ? `Enfocando ${report.sectorLabel} (${report.x}, ${report.z})...`
          : 'Analizando lo que se ve en pantalla...',
        lastBeatAt: ts,
      }));

      const mp = multiplayerRef.current;
      const baseSnap = getSnapshotRef.current(mp);
      const mergedSnapshot =
        baseSnap && typeof baseSnap === 'object'
          ? {
              ...(baseSnap as Record<string, unknown>),
              barridoActual: report ?? {
                sectorLabel: 'Vista actual del jugador',
                sectorKind: 'panorama',
              },
            }
          : { barridoActual: report };

      const sectorPrompt = report
        ? `[RELATOR EN VIVO · BARRIDO #${nextBeat} · Sector ${report.sectorIndex + 1}/${report.totalSectors}: ${report.sectorLabel} en (${report.x}, ${report.z})] ${
            narratorSweepCameraRef.current
              ? 'La cámara acaba de sobrevolar y enfocar este punto en tiempo real.'
              : 'El jugador mantiene cámara libre y observa este sector ahora.'
          } Resumen vivo: ${report.summary}${report.alert ? ` ALERTA: ${report.alert}` : ''} Relata con notable elocuencia, cadencia cinematográfica, imágenes vivas y precisión táctica lo que se abre ante nuestros ojos en 3 a 4 frases memorables en español (sin preguntas ni herramientas, narración continua e ininterrumpida).`
        : `[RELATOR EN VIVO · BARRIDO #${nextBeat}] Relata como pensadora, filósofa y diplomática inmersa en el mundo el pulso real del mapa en 3 a 4 frases elocuentes y serenas en español (sin preguntas ni herramientas).`;

      appendTranscript(
        'tool',
        `Barrido #${nextBeat}: ${report?.sectorLabel ?? 'Panorama actual'} (${report ? `${report.x}, ${report.z}` : 'cámara actual'})`,
        'Relator',
        false
      );

      ws.send(
        JSON.stringify({
          type: 'text',
          text: sectorPrompt,
          worldSnapshot: mergedSnapshot,
        })
      );
      return true;
    },
    [appendTranscript, stopPlaybackQueue]
  );

  // Continuous gapless Narrator & Map-Sweep orchestrator (checks at 5Hz for crisp breath gaps)
  useEffect(() => {
    const timer = window.setInterval(() => {
      const connected = liveStatusRef.current === 'conectado';
      const wantsNarrate =
        narratorActiveRef.current || (narratorAutoOnSilenceRef.current && connected);
      const now = Date.now();

      if (!wantsNarrate) {
        setNarrator((prev) =>
          prev.phase === 'inactivo' ? prev : { ...prev, phase: 'inactivo' }
        );
        return;
      }

      if (!connected) {
        setNarrator((prev) =>
          prev.phase === 'esperando-live' ? prev : { ...prev, phase: 'esperando-live' }
        );
        return;
      }

      const noiseRecently =
        micActiveRef.current &&
        !micMutedRef.current &&
        !isAiSpeakingRef.current &&
        now - lastNoiseAtRef.current < 1100;

      if (noiseRecently) {
        setNarrator((prev) =>
          prev.phase === 'escuchando-usuario'
            ? prev
            : { ...prev, phase: 'escuchando-usuario' }
        );
        return;
      }

      // If AI is actively speaking or generating or audio buffer is still draining, stay in 'narrando'
      const aiBusy =
        isAiSpeakingRef.current ||
        isAiThinkingRef.current ||
        toolRunningRef.current ||
        activeSourcesRef.current.size > 0;

      if (aiBusy) {
        setNarrator((prev) =>
          prev.phase === 'narrando' ? prev : { ...prev, phase: 'narrando' }
        );
        return;
      }

      // When Narrator Mode is explicitly active: keep near-zero dead air (only breathGapSec)
      // When only passive autoOnSilence is active: wait silenceDelaySec after last speech/noise
      const breathMs = Math.max(400, narratorBreathGapSecRef.current * 1000);
      const silenceMs = Math.max(0, now - lastNoiseAtRef.current);
      const sinceDoneMs =
        lastAiDoneAtRef.current > 0 ? Math.max(0, now - lastAiDoneAtRef.current) : breathMs;
      const sinceReqMs =
        lastNarratorRequestAtRef.current > 0
          ? Math.max(0, now - lastNarratorRequestAtRef.current)
          : breathMs + 2500;

      const userQuietEnough = narratorActiveRef.current
        ? silenceMs >= Math.max(1200, breathMs)
        : silenceMs >= Math.max(2500, silenceDelaySecRef.current * 1000);

      // Guard against re-firing instantaneously before server responds
      const safetyFloorOk = sinceReqMs >= 2200;

      if (userQuietEnough && sinceDoneMs >= breathMs && safetyFloorOk) {
        void sendNarratorSweepBeat(false);
        return;
      }

      setNarrator((prev) =>
        prev.phase === 'respirando' ? prev : { ...prev, phase: 'respirando' }
      );
    }, 200);

    return () => window.clearInterval(timer);
  }, [sendNarratorSweepBeat]);

  const startNarratorMode = useCallback(
    async (options?: { connectVoice?: boolean; sweepCamera?: boolean }) => {
      if (typeof options?.sweepCamera === 'boolean') {
        narratorSweepCameraRef.current = options.sweepCamera;
      }
      narratorActiveRef.current = true;
      lastAiDoneAtRef.current = 0;
      lastNarratorRequestAtRef.current = 0;
      setNarrator((prev) => ({
        ...prev,
        active: true,
        sweepCamera: options?.sweepCamera ?? prev.sweepCamera,
        phase: liveStatusRef.current === 'conectado' ? 'respirando' : 'esperando-live',
        currentLine: 'Iniciando barrido continuo del mapa en tiempo real...',
      }));

      const shouldConnect = options?.connectVoice ?? true;
      if (!playbackCtxRef.current) {
        playbackCtxRef.current = createAudioContextSafe(24000);
      }
      if (playbackCtxRef.current.state === 'suspended') {
        void playbackCtxRef.current.resume();
      }

      if (liveStatusRef.current !== 'conectado' && shouldConnect) {
        const ws = await openWebSocket();
        if (!ws) return;
      }
      if (liveStatusRef.current === 'conectado') {
        void sendNarratorSweepBeat(true);
      }
    },
    [openWebSocket, sendNarratorSweepBeat]
  );

  const stopNarratorMode = useCallback(() => {
    narratorActiveRef.current = false;
    narratorTurnActiveRef.current = false;
    setNarrator((prev) => ({
      ...prev,
      active: false,
      phase: prev.autoOnSilence && liveStatusRef.current === 'conectado' ? 'respirando' : 'inactivo',
    }));
  }, []);

  const toggleNarratorMode = useCallback(async () => {
    if (narratorActiveRef.current) {
      stopNarratorMode();
    } else {
      await startNarratorMode({ connectVoice: true });
    }
  }, [startNarratorMode, stopNarratorMode]);

  const toggleNarratorAutoOnSilence = useCallback(() => {
    setNarrator((prev) => {
      const next = !prev.autoOnSilence;
      narratorAutoOnSilenceRef.current = next;
      return { ...prev, autoOnSilence: next };
    });
  }, []);

  const toggleNarratorSweepCamera = useCallback(() => {
    setNarrator((prev) => {
      const next = !prev.sweepCamera;
      narratorSweepCameraRef.current = next;
      return { ...prev, sweepCamera: next };
    });
  }, []);

  const setNarratorBreathGapSec = useCallback((seconds: number) => {
    const clamped = Math.max(0.5, Math.min(4.0, Number(seconds) || 1.2));
    narratorBreathGapSecRef.current = clamped;
    setNarrator((prev) => ({ ...prev, breathGapSec: clamped }));
  }, []);

  const skipToNextNarratorSector = useCallback(async (): Promise<boolean> => {
    if (liveStatusRef.current !== 'conectado') {
      await startNarratorMode({ connectVoice: true });
      return true;
    }
    return sendNarratorSweepBeat(true);
  }, [sendNarratorSweepBeat, startNarratorMode]);

  const toggleAutoLoop = useCallback(() => {
    setAutoLoop((prev) => {
      const nextEnabled = !prev.enabled;
      autoEnabledRef.current = nextEnabled;
      if (nextEnabled) {
        lastNoiseAtRef.current = Date.now();
      }
      return {
        ...prev,
        enabled: nextEnabled,
        phase: nextEnabled && liveStatusRef.current === 'conectado' ? 'esperando-silencio' : 'inactivo',
        silenceElapsedSec: 0,
      };
    });
  }, []);

  const setAutoNoiseThreshold = useCallback((threshold: number) => {
    const clamped = Math.max(0.008, Math.min(0.12, Number(threshold) || 0.028));
    noiseThresholdRef.current = clamped;
    setAutoLoop((prev) => ({ ...prev, noiseThreshold: clamped }));
  }, []);

  const setAutoSilenceDelaySec = useCallback((seconds: number) => {
    const clamped = Math.max(3, Math.min(30, Math.round(seconds)));
    silenceDelaySecRef.current = clamped;
    setAutoLoop((prev) => ({ ...prev, silenceDelaySec: clamped }));
  }, []);

  const setAutoIntervalSec = useCallback((seconds: number) => {
    const clamped = Math.max(6, Math.min(60, Math.round(seconds)));
    autoIntervalSecRef.current = clamped;
    setAutoLoop((prev) => ({ ...prev, intervalSec: clamped }));
  }, []);

  return {
    liveStatus,
    micActive,
    micMuted,
    isAiSpeaking,
    isAiThinking,
    liveError,
    liveTranscripts,
    multiplayer,
    autoLoop,
    narrator,
    startVoice,
    toggleMute,
    stopUserSpeaking,
    stopAiSpeaking,
    disconnect,
    sendText,
    sendContextUpdate,
    toggleAutoLoop,
    setAutoNoiseThreshold,
    setAutoSilenceDelaySec,
    setAutoIntervalSec,
    triggerAutonomousCycleNow,
    startNarratorMode,
    stopNarratorMode,
    toggleNarratorMode,
    toggleNarratorAutoOnSilence,
    toggleNarratorSweepCamera,
    setNarratorBreathGapSec,
    skipToNextNarratorSector,
    appendTranscript: (role, text, actorTag) =>
      appendTranscript(role, text, actorTag, false),
    startMultiplayerDuel,
    stopMultiplayerDuel,
    passMultiplayerTurn,
    selectMultiplayerPlayer,
    setPlayerNames,
    recordTurnOutcome,
  };
}

import { useState } from 'react';
import {
  Activity,
  ArrowRightLeft,
  Compass,
  Loader2,
  Mic,
  MicOff,
  Pause,
  PhoneOff,
  Play,
  Radio,
  Send,
  SkipForward,
  SlidersHorizontal,
  Square,
  Swords,
  Users,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import { SharedGeminiLiveController } from '../hooks/useGeminiLiveSession';

interface CapitalCoordsSummary {
  x: number;
  z: number;
  name?: string;
}

interface GeminiLiveVoiceHubProps {
  live: SharedGeminiLiveController;
  panelOpen: boolean;
  onClosePanel: () => void;
  onOpenPanel: () => void;
  j1Capital?: CapitalCoordsSummary | null;
  j2Capital?: CapitalCoordsSummary | null;
  onStartPlacingCapital?: (slot: 'J1' | 'J2') => void;
  onAutoLocateCapital?: (slot: 'J1' | 'J2') => void;
  onFocusCapital?: (slot: 'J1' | 'J2') => void;
  onSelectPlayerAndCapital?: (slot: 'J1' | 'J2') => void;
  onTogglePlayerAndCapital?: () => void;
}

const VOICE_COMMAND_SUGGESTIONS = [
  'Ubica las capitales de Jugador 1 y Jugador 2 y centra la cámara en cada una',
  'Llévame al Estadio 1, crea un gladiador guerrero y entra a combatir',
  'Especializa todos mis nodos en constructores y levanta una muralla aquí',
  'Investiga la siguiente tecnología, haz un ritual sagrado y enfoca Ori',
  'Fortifica la carretera, compra madera y despacha caravana con escolta',
  'Cambia al turno de Jugador 2, enfoca su capital y despliega su flota',
];

export function GeminiLiveVoiceHub({
  live,
  panelOpen,
  onClosePanel,
  onOpenPanel,
  j1Capital,
  j2Capital,
  onStartPlacingCapital,
  onAutoLocateCapital,
  onFocusCapital,
  onSelectPlayerAndCapital,
  onTogglePlayerAndCapital,
}: GeminiLiveVoiceHubProps) {
  const [textInput, setTextInput] = useState('');
  const [autoSettingsOpen, setAutoSettingsOpen] = useState(false);
  const [p1Draft, setP1Draft] = useState(live.multiplayer.playerNames.J1);
  const [p2Draft, setP2Draft] = useState(live.multiplayer.playerNames.J2);

  const mp = live.multiplayer;
  const auto = live.autoLoop;
  const narr = live.narrator;
  const noisePct = Math.min(100, Math.round((auto.noiseLevel / 0.12) * 100));
  const thresholdPct = Math.min(100, Math.round((auto.noiseThreshold / 0.12) * 100));
  const silenceDisplay = Math.min(
    auto.silenceDelaySec,
    Math.floor(auto.silenceElapsedSec)
  );
  const autoPhaseLabel =
    auto.phase === 'ejecutando'
      ? `Auto · Ejecutando #${auto.cycleCount}`
      : auto.phase === 'ruido'
        ? 'Auto · Ruido (pausado)'
        : auto.phase === 'ia-activa'
          ? 'Auto · IA activa'
          : auto.phase === 'esperando-silencio'
            ? `Auto · Silencio ${silenceDisplay}/${auto.silenceDelaySec}s`
            : auto.enabled
              ? 'Auto · Esperando Live'
              : 'Auto · Pausado';
  const autoPhaseToneClass =
    auto.phase === 'ejecutando'
      ? 'border-cyan-400/75 bg-cyan-950/75 text-cyan-100'
      : auto.phase === 'ruido'
        ? 'border-amber-400/70 bg-amber-950/75 text-amber-100'
        : auto.phase === 'esperando-silencio'
          ? 'border-emerald-500/60 bg-emerald-950/70 text-emerald-100'
          : 'border-slate-700 bg-slate-900/80 text-slate-300';

  const narrPhaseLabel =
    narr.phase === 'narrando'
      ? `Relatando #${narr.beatCount}`
      : narr.phase === 'escuchando-usuario'
        ? 'Escuchándote'
        : narr.phase === 'respirando'
          ? `Siguiente (${narr.breathGapSec.toFixed(1)}s)`
          : narr.phase === 'esperando-live'
            ? 'Conectando Live'
            : 'Inactivo';

  const selectPlayer = (slot: 'J1' | 'J2') => {
    if (onSelectPlayerAndCapital) {
      onSelectPlayerAndCapital(slot);
    } else {
      live.selectMultiplayerPlayer(slot);
    }
  };

  const togglePlayerAndCapital = () => {
    if (onTogglePlayerAndCapital) {
      onTogglePlayerAndCapital();
    } else {
      live.passMultiplayerTurn();
    }
  };

  // Compact active turn / live narrator broadcast strip when panel is closed
  if (!panelOpen) {
    if (!mp.active && !live.micActive && live.liveStatus !== 'conectado' && !narr.active) {
      return null;
    }
    const activeCap = mp.activePlayer === 'J2' ? j2Capital : j1Capital;
    return (
      <div className="pointer-events-auto mx-auto flex max-w-[min(760px,calc(100vw-1rem))] flex-col items-center gap-1">
        <div className="aeter-panel flex max-w-full flex-wrap items-center justify-center gap-1.5 rounded-xl border border-amber-400/35 bg-[#050810]/96 px-2.5 py-1 text-xs text-slate-100 shadow-xl">
          <button
            type="button"
            onClick={onOpenPanel}
            className="flex items-center gap-1.5 font-semibold text-cyan-200 hover:text-white cursor-pointer whitespace-nowrap"
          >
            <Radio className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
            <span>
              {mp.active
                ? `Turno ${mp.activePlayer}: ${mp.playerNames[mp.activePlayer]} · R${mp.round}`
                : live.micMuted
                  ? 'Voz Live (Silenciado)'
                  : 'Voz Live Activa'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => void live.toggleNarratorMode()}
            title={
              narr.active
                ? 'Detener narración y barrido continuo del mapa'
                : 'Iniciar narración continua con barrido del mapa en tiempo real'
            }
            className={`flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10.5px] font-semibold cursor-pointer whitespace-nowrap ${
              narr.active
                ? 'border-cyan-400/80 bg-cyan-500/25 text-cyan-100 hover:bg-cyan-500/35'
                : 'border-slate-700 bg-slate-900/85 text-slate-200 hover:border-cyan-400/60 hover:text-white'
            }`}
          >
            <Volume2 className="h-3 w-3 shrink-0" />
            <span>{narr.active ? `Relator ON · ${narrPhaseLabel}` : 'Relator'}</span>
          </button>

          {narr.active && (
            <>
              <button
                type="button"
                onClick={live.toggleNarratorSweepCamera}
                title="Alternar cámara automática o cámara libre durante el relato"
                className={`flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10.5px] font-semibold cursor-pointer whitespace-nowrap ${
                  narr.sweepCamera
                    ? 'border-amber-400/65 bg-amber-950/75 text-amber-100'
                    : 'border-slate-700 bg-slate-900/85 text-slate-300'
                }`}
              >
                <Compass className="h-3 w-3 shrink-0" />
                <span>{narr.sweepCamera ? 'Cámara Auto' : 'Cámara Libre'}</span>
              </button>
              <button
                type="button"
                onClick={() => void live.skipToNextNarratorSector()}
                title="Saltar inmediatamente al siguiente sector del mapa"
                className="flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900/85 px-2 py-0.5 text-[10.5px] font-semibold text-slate-200 hover:border-cyan-400 cursor-pointer whitespace-nowrap"
              >
                <SkipForward className="h-3 w-3 shrink-0" />
                <span>Siguiente</span>
              </button>
            </>
          )}

          {live.liveStatus === 'conectado' && !narr.active && (
            <button
              type="button"
              onClick={onOpenPanel}
              title="Abrir calibración del bucle autónomo por silencio"
              className={`flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10.5px] font-semibold tabular-nums cursor-pointer whitespace-nowrap hover:brightness-110 ${autoPhaseToneClass}`}
            >
              <Activity className="h-3 w-3 shrink-0" />
              <span>{autoPhaseLabel}</span>
            </button>
          )}

        {mp.active && (
          <>
            <span className="text-slate-600" aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => selectPlayer('J1')}
              className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-bold cursor-pointer whitespace-nowrap ${
                mp.activePlayer === 'J1'
                  ? 'border-cyan-400 bg-cyan-900/85 text-cyan-100'
                  : 'border-slate-700 bg-slate-900/80 text-slate-300 hover:border-cyan-400/60'
              }`}
            >
              J1 · {mp.scores.J1}
            </button>
            <button
              type="button"
              onClick={() => selectPlayer('J2')}
              className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-bold cursor-pointer whitespace-nowrap ${
                mp.activePlayer === 'J2'
                  ? 'border-amber-400 bg-amber-900/85 text-amber-100'
                  : 'border-slate-700 bg-slate-900/80 text-slate-300 hover:border-amber-400/60'
              }`}
            >
              J2 · {mp.scores.J2}
            </button>
            <button
              type="button"
              onClick={togglePlayerAndCapital}
              title="Alternar jugador activo y enfocar su Capital"
              className="flex items-center gap-1 rounded-md border border-amber-400/70 bg-amber-900/70 px-2.5 py-1 text-[11px] font-semibold text-amber-100 hover:bg-amber-800 cursor-pointer whitespace-nowrap"
            >
              <ArrowRightLeft className="h-3 w-3" />
              <span>Alternar J1↔J2</span>
            </button>
            {onStartPlacingCapital && (
              <button
                type="button"
                onClick={() => onStartPlacingCapital(mp.activePlayer)}
                className="rounded-md border border-cyan-500/60 bg-cyan-950/75 px-2 py-1 text-[11px] font-semibold text-cyan-100 hover:bg-cyan-900 cursor-pointer whitespace-nowrap"
              >
                Ubicar Cap. {mp.activePlayer}
              </button>
            )}
            {onFocusCapital && activeCap && (
              <button
                type="button"
                onClick={() => onFocusCapital(mp.activePlayer)}
                className="rounded-md border border-emerald-500/60 bg-emerald-950/75 px-2 py-1 text-[11px] font-semibold text-emerald-100 hover:bg-emerald-900 cursor-pointer whitespace-nowrap"
              >
                Ir Cap. {mp.activePlayer}
              </button>
            )}
          </>
        )}

        {live.micActive && (
          <>
            <button
              type="button"
              onClick={live.toggleMute}
              className={`flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-semibold cursor-pointer whitespace-nowrap ${
                live.micMuted
                  ? 'border-amber-400/70 bg-amber-950/80 text-amber-100'
                  : 'border-cyan-400/70 bg-cyan-900/80 text-white'
              }`}
            >
              {live.micMuted ? (
                <MicOff className="h-3 w-3" />
              ) : (
                <Mic className="h-3 w-3" />
              )}
              <span>{live.micMuted ? 'Activar' : 'Silenciar'}</span>
            </button>
            <button
              type="button"
              onClick={live.stopUserSpeaking}
              title="Detener micrófono y parar de hablar"
              className="flex items-center gap-1 rounded-md border border-rose-500/70 bg-rose-950/85 px-2 py-1 text-[11px] font-semibold text-rose-100 hover:bg-rose-900 cursor-pointer whitespace-nowrap"
            >
              <Square className="h-3 w-3 fill-current" />
              <span>Parar de hablar</span>
            </button>
          </>
        )}

        {live.isAiSpeaking && (
          <button
            type="button"
            onClick={live.stopAiSpeaking}
            title="Interrumpir y silenciar la voz actual de Gemini Live"
            className="flex items-center gap-1 rounded-md border border-amber-400/80 bg-amber-900/85 px-2 py-1 text-[10.5px] font-semibold text-amber-100 hover:bg-amber-800 cursor-pointer whitespace-nowrap"
          >
            <VolumeX className="h-3 w-3" />
            <span>Callar IA</span>
          </button>
        )}
        </div>

        {(narr.active || (narr.autoOnSilence && live.liveStatus === 'conectado')) &&
          (narr.currentSectorLabel || narr.currentLine) && (
            <div className="aeter-panel flex w-full items-center gap-2 rounded-lg border border-cyan-500/35 bg-[#040914]/95 px-3 py-1 text-[11px] text-slate-100 shadow-lg">
              <span className="shrink-0 font-mono text-[10px] font-bold text-cyan-300 tabular-nums">
                {narr.currentSectorLabel ?? 'Barrido en vivo'}
                {narr.currentCoords ? ` (${narr.currentCoords.x}, ${narr.currentCoords.z})` : ''}
              </span>
              <span className="h-3 w-px bg-slate-700 shrink-0" aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate text-slate-200">
                {narr.currentLine || 'Observando el mapa en tiempo real...'}
              </span>
            </div>
          )}
      </div>
    );
  }

  return (
    <aside
      aria-label="Centro de Control por Voz Gemini Live y Duelo 2 Jugadores"
      className="aeter-panel pointer-events-auto flex max-h-full w-[min(460px,calc(100vw-1rem))] flex-col overflow-hidden rounded-2xl border border-amber-400/35 bg-[#050810]/97 text-xs text-slate-100 shadow-2xl"
    >
      {/* Cabecera */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-800 px-3.5 py-2.5 sm:px-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Radio className="h-4 w-4 text-cyan-400 shrink-0" />
            <h3 className="font-display text-sm font-bold text-white truncate">
              Comando de Voz Gemini Live
            </h3>
          </div>
          <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-400">
            <span>
              {live.isAiSpeaking
                ? 'IA hablando ahora...'
                : live.isAiThinking
                  ? 'Analizando estrategia y predicciones...'
                  : live.liveStatus === 'conectado'
                    ? live.micActive
                      ? live.micMuted
                        ? 'Conectado · Micrófono silenciado'
                        : 'En vivo · Escuchando órdenes'
                      : 'Conectado · Texto y voz'
                    : live.liveStatus === 'conectando'
                      ? 'Conectando...'
                      : 'Modo local disponible'}
            </span>
            <span aria-hidden="true">·</span>
            <span>Control total del mapa</span>
          </div>
        </div>

        <button
          type="button"
          onClick={onClosePanel}
          aria-label="Cerrar panel de voz"
          className="rounded-lg border border-slate-700/80 bg-slate-900/80 p-1.5 text-slate-300 hover:border-cyan-400 hover:text-white cursor-pointer shrink-0"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="sci-scroll flex-1 overflow-y-auto px-3.5 py-3 sm:px-4">
        {/* Controles de Voz */}
        <div className="flex flex-wrap items-center gap-2">
        {live.liveStatus !== 'conectado' || !live.micActive ? (
          <button
            type="button"
            disabled={live.liveStatus === 'conectando'}
            onClick={() => void live.startVoice()}
            className="flex items-center gap-1.5 rounded-lg border border-emerald-400/80 bg-emerald-800/90 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer whitespace-nowrap"
          >
            {live.liveStatus === 'conectando' ? (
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
              onClick={live.stopUserSpeaking}
              title="Detener captura de micrófono (parar de hablar)"
              className="flex items-center gap-1.5 rounded-lg border border-rose-400/80 bg-rose-900/90 px-3 py-2 text-xs font-semibold text-white hover:bg-rose-800 cursor-pointer whitespace-nowrap"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
              <span>Parar de hablar</span>
            </button>
            <button
              type="button"
              onClick={live.toggleMute}
              className={`flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold cursor-pointer whitespace-nowrap ${
                live.micMuted
                  ? 'border-amber-400/80 bg-amber-950/85 text-amber-100'
                  : 'border-cyan-400/80 bg-cyan-900/85 text-white'
              }`}
            >
              {live.micMuted ? (
                <MicOff className="h-3.5 w-3.5" />
              ) : (
                <Mic className="h-3.5 w-3.5" />
              )}
              <span>{live.micMuted ? 'Reactivar mic' : 'Silenciar'}</span>
            </button>
          </>
        )}

        {live.isAiSpeaking && (
          <button
            type="button"
            onClick={live.stopAiSpeaking}
            title="Interrumpir la voz de la IA inmediatamente"
            className="flex items-center gap-1.5 rounded-lg border border-amber-400/85 bg-amber-800/90 px-3 py-2 text-xs font-semibold text-white hover:bg-amber-700 cursor-pointer whitespace-nowrap"
          >
            <VolumeX className="h-3.5 w-3.5" />
            <span>Callar IA</span>
          </button>
        )}

        {live.liveStatus === 'conectado' && (
          <button
            type="button"
            onClick={live.disconnect}
            className="flex items-center gap-1.5 rounded-lg border border-rose-500/60 bg-rose-950/75 px-3 py-2 text-[11px] font-semibold text-rose-100 hover:bg-rose-900 cursor-pointer whitespace-nowrap"
          >
            <PhoneOff className="h-3.5 w-3.5" />
            <span>Finalizar</span>
          </button>
        )}
      </div>

      {live.liveError && (
        <div className="mt-2.5 rounded-lg border border-rose-500/50 bg-rose-950/50 px-3 py-2 text-[11px] text-rose-200">
          {live.liveError}
        </div>
      )}

      {/* Relator en Vivo · Barrido Continuo del Mapa */}
      <div className="mt-3 rounded-xl border border-amber-400/35 bg-[#090d1a] p-2.5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <Volume2
                className={`h-3.5 w-3.5 shrink-0 ${
                  narr.active ? 'text-cyan-300' : 'text-amber-300'
                }`}
              />
              <span className="font-display text-xs font-bold text-amber-100">
                Relator en Vivo · Barrido del Mapa
              </span>
            </div>
            <div className="mt-0.5 text-[10px] text-slate-400 tabular-nums">
              {narrPhaseLabel}
              {narr.currentSectorLabel ? ` · ${narr.currentSectorLabel}` : ''}
              {narr.currentCoords ? ` (${narr.currentCoords.x}, ${narr.currentCoords.z})` : ''}
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => void live.skipToNextNarratorSector()}
              title="Avanzar de inmediato al siguiente sector del mapa"
              className="flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900/85 px-2 py-1 text-[10px] font-semibold text-slate-200 hover:border-cyan-400/70 hover:text-white cursor-pointer whitespace-nowrap"
            >
              <SkipForward className="h-3 w-3" />
              <span>Siguiente</span>
            </button>
            <button
              type="button"
              onClick={() => void live.toggleNarratorMode()}
              className={`flex items-center gap-1 rounded-md border px-2.5 py-1 text-[10px] font-bold cursor-pointer whitespace-nowrap ${
                narr.active
                  ? 'border-rose-400/75 bg-rose-900/80 text-rose-100 hover:bg-rose-800'
                  : 'border-cyan-400/80 bg-cyan-600 text-white hover:bg-cyan-500'
              }`}
            >
              {narr.active ? (
                <>
                  <Square className="h-3 w-3 fill-current" />
                  <span>Detener Relator</span>
                </>
              ) : (
                <>
                  <Play className="h-3 w-3 fill-current" />
                  <span>Iniciar Relator</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-1.5 border-t border-slate-800/80 pt-1.5 text-[10px]">
          <div className="flex flex-wrap items-center gap-1">
            <button
              type="button"
              onClick={live.toggleNarratorSweepCamera}
              className={`rounded-md border px-2 py-0.5 font-semibold cursor-pointer ${
                narr.sweepCamera
                  ? 'border-amber-400/65 bg-amber-950/70 text-amber-100'
                  : 'border-slate-700 bg-slate-900/80 text-slate-400'
              }`}
            >
              {narr.sweepCamera ? 'Barrido Cámara: Auto' : 'Barrido Cámara: Libre'}
            </button>
            <button
              type="button"
              onClick={live.toggleNarratorAutoOnSilence}
              className={`rounded-md border px-2 py-0.5 font-semibold cursor-pointer ${
                narr.autoOnSilence
                  ? 'border-emerald-400/60 bg-emerald-950/65 text-emerald-100'
                  : 'border-slate-700 bg-slate-900/80 text-slate-400'
              }`}
            >
              {narr.autoOnSilence ? 'Auto al callar: Sí' : 'Auto al callar: No'}
            </button>
          </div>

          <div className="flex items-center gap-1 font-mono tabular-nums">
            <span className="text-slate-400">Pausa:</span>
            {[0.6, 1.2, 2.2].map((gap) => (
              <button
                key={gap}
                type="button"
                onClick={() => live.setNarratorBreathGapSec(gap)}
                className={`rounded border px-1.5 py-0.5 cursor-pointer ${
                  Math.abs(narr.breathGapSec - gap) < 0.15
                    ? 'border-cyan-400 bg-cyan-900/80 text-white font-bold'
                    : 'border-slate-700 bg-slate-900 text-slate-400 hover:border-cyan-400/60'
                }`}
              >
                {gap}s
              </button>
            ))}
          </div>
        </div>

        {narr.currentLine && (
          <div className="rounded-lg border border-cyan-500/25 bg-[#040812] px-2.5 py-1.5 text-[10.5px] leading-snug text-cyan-100/95">
            {narr.currentLine}
          </div>
        )}
      </div>

      {/* Bucle Autónomo controlado por Gemini Live cuando no detecta ruido */}
      <div className="mt-2.5 rounded-xl border border-cyan-500/30 bg-[#050a14] p-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <Activity
                className={`h-3.5 w-3.5 shrink-0 ${
                  auto.phase === 'ruido'
                    ? 'text-amber-400'
                    : auto.phase === 'ejecutando'
                      ? 'text-cyan-300'
                      : auto.enabled && live.liveStatus === 'conectado'
                        ? 'text-emerald-400'
                        : 'text-slate-400'
                }`}
              />
              <span className="font-display text-xs font-bold text-slate-100">
                Bucle Autónomo por Silencio
              </span>
            </div>
            <div className="mt-0.5 text-[10px] text-slate-400 tabular-nums">
              {autoPhaseLabel}
              {auto.cycleCount > 0 && (
                <span>
                  {' · '}Ciclos: <strong className="text-slate-200">{auto.cycleCount}</strong>
                </span>
              )}
              {auto.lastCycleAt && <span> · {auto.lastCycleAt}</span>}
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setAutoSettingsOpen((prev) => !prev)}
              aria-expanded={autoSettingsOpen}
              title="Calibrar sensibilidad, espera e intervalo"
              className={`flex items-center gap-1 rounded-md border px-2 py-1 text-[10px] font-semibold cursor-pointer whitespace-nowrap ${
                autoSettingsOpen
                  ? 'border-cyan-400/80 bg-cyan-950/80 text-cyan-100'
                  : 'border-slate-700 bg-slate-900/80 text-slate-300 hover:border-cyan-400/60 hover:text-white'
              }`}
            >
              <SlidersHorizontal className="h-3 w-3" />
              <span>Ajustes</span>
            </button>
            <button
              type="button"
              onClick={live.toggleAutoLoop}
              className={`flex items-center gap-1 rounded-md border px-2.5 py-1 text-[10px] font-semibold cursor-pointer whitespace-nowrap ${
                auto.enabled
                  ? 'border-emerald-400/75 bg-emerald-900/75 text-emerald-100 hover:bg-emerald-800'
                  : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-emerald-400/60 hover:text-white'
              }`}
            >
              {auto.enabled ? (
                <>
                  <Pause className="h-3 w-3" />
                  <span>Activo</span>
                </>
              ) : (
                <>
                  <Play className="h-3 w-3" />
                  <span>Pausado</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Medidor RMS en vivo con marca del umbral de ruido */}
        <div className="mt-2">
          <div className="mb-1 flex items-center justify-between text-[10px] text-slate-400 tabular-nums">
            <span>
              {auto.noiseDetected
                ? 'Ruido detectado · Bucle en espera'
                : live.micActive && !live.micMuted
                  ? 'Ambiente silencioso'
                  : live.liveStatus === 'conectado'
                    ? 'Sin entrada de micrófono (silencio)'
                    : 'Conecta Gemini Live para iniciar'}
            </span>
            <span>
              RMS {auto.noiseLevel.toFixed(3)} / Umbral {auto.noiseThreshold.toFixed(3)}
            </span>
          </div>
          <div className="relative h-2 w-full overflow-hidden rounded-full bg-slate-900 ring-1 ring-slate-800">
            <div
              className={`h-full transition-[width,background-color] duration-150 ${
                auto.noiseDetected
                  ? 'bg-amber-400'
                  : auto.phase === 'ejecutando'
                    ? 'bg-cyan-400'
                    : 'bg-emerald-400'
              }`}
              style={{ width: `${noisePct}%` }}
            />
            <div
              aria-hidden="true"
              title="Umbral de ruido"
              className="pointer-events-none absolute inset-y-0 w-0.5 bg-white/90"
              style={{ left: `${thresholdPct}%` }}
            />
          </div>
        </div>

        {auto.lastCycleSummary && (
          <div className="mt-2 truncate rounded-md border border-slate-800/90 bg-[#040812] px-2 py-1 text-[10px] text-cyan-200/95">
            <span className="font-semibold text-cyan-400">Última orden:</span>{' '}
            {auto.lastCycleSummary}
          </div>
        )}

        {autoSettingsOpen && (
          <div className="mt-2.5 space-y-2 border-t border-slate-800 pt-2.5 text-[10px]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-300">Espera de silencio</span>
              <div className="flex items-center gap-1">
                {[4, 6, 10, 15].map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => live.setAutoSilenceDelaySec(sec)}
                    className={`rounded border px-1.5 py-0.5 font-mono tabular-nums cursor-pointer ${
                      auto.silenceDelaySec === sec
                        ? 'border-cyan-400 bg-cyan-900/80 text-white'
                        : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-cyan-400/60'
                    }`}
                  >
                    {sec}s
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-300">Intervalo entre ciclos</span>
              <div className="flex items-center gap-1">
                {[8, 12, 20, 30].map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => live.setAutoIntervalSec(sec)}
                    className={`rounded border px-1.5 py-0.5 font-mono tabular-nums cursor-pointer ${
                      auto.intervalSec === sec
                        ? 'border-cyan-400 bg-cyan-900/80 text-white'
                        : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-cyan-400/60'
                    }`}
                  >
                    {sec}s
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between text-slate-300 tabular-nums">
                <span>Sensibilidad al ruido (umbral)</span>
                <span className="font-mono text-cyan-300">
                  {auto.noiseThreshold.toFixed(3)}
                </span>
              </div>
              <input
                type="range"
                min={0.008}
                max={0.1}
                step={0.002}
                value={auto.noiseThreshold}
                onChange={(e) => live.setAutoNoiseThreshold(Number(e.target.value))}
                className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-800 accent-cyan-400"
              />
            </div>

            <div className="flex justify-end pt-0.5">
              <button
                type="button"
                disabled={
                  live.liveStatus !== 'conectado' ||
                  live.isAiSpeaking ||
                  live.isAiThinking
                }
                onClick={() => void live.triggerAutonomousCycleNow()}
                className="flex items-center gap-1 rounded-md border border-cyan-400/80 bg-cyan-900/85 px-2.5 py-1 text-[10px] font-semibold text-white hover:bg-cyan-800 disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
              >
                <Zap className="h-3 w-3" />
                <span>Ejecutar ciclo ahora</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Sección Multijugador Local por Turnos (2 Jugadores en el mismo dispositivo) */}
      <div className="mt-3.5 border-t border-slate-800 pt-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-amber-300 shrink-0" />
            <span className="font-display text-xs font-bold text-amber-200">
              Multijugador Local · 2 Jugadores y Capitales
            </span>
          </div>
          {!mp.active ? (
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  live.setPlayerNames(p1Draft, p2Draft);
                  live.startMultiplayerDuel(p1Draft, p2Draft);
                }}
                className="flex items-center gap-1.5 rounded-lg border border-cyan-400/75 bg-cyan-900/85 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-cyan-800 cursor-pointer whitespace-nowrap"
              >
                <Users className="h-3.5 w-3.5" />
                <span>Iniciar 2J Local</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  live.setPlayerNames(p1Draft, p2Draft);
                  live.startMultiplayerDuel(p1Draft, p2Draft);
                  if (live.liveStatus === 'desconectado') {
                    void live.startVoice();
                  }
                }}
                className="flex items-center gap-1.5 rounded-lg border border-amber-400/75 bg-amber-800/85 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-amber-700 cursor-pointer whitespace-nowrap"
              >
                <Swords className="h-3.5 w-3.5" />
                <span>2J + Voz Live</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={live.stopMultiplayerDuel}
              className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:border-rose-400 hover:text-rose-200 cursor-pointer whitespace-nowrap"
            >
              Terminar 2J
            </button>
          )}
        </div>

        {!mp.active ? (
          <div className="mt-2.5 space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={p1Draft}
                onChange={(e) => setP1Draft(e.target.value)}
                placeholder="Jugador 1 (Cúpula Cyan)"
                className="rounded-lg border border-cyan-500/45 bg-[#050a14] px-2.5 py-1.5 text-[11px] text-cyan-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
              />
              <input
                type="text"
                value={p2Draft}
                onChange={(e) => setP2Draft(e.target.value)}
                placeholder="Jugador 2 (Ciudadela Ámbar)"
                className="rounded-lg border border-amber-500/45 bg-[#050a14] px-2.5 py-1.5 text-[11px] text-amber-100 placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
              />
            </div>
            <p className="text-[10px] text-slate-400">
              Inicia 2J Local para ubicar dos capitales distintas: Cúpula Cristalina (J1 Cyan) y Ciudadela Bastión Solar (J2 Ámbar).
            </p>
          </div>
        ) : (
          <div className="mt-2.5 space-y-2.5">
            <div className="grid grid-cols-2 gap-2">
              {([
                ['J1', 'Cúpula Cristalina Cyan', j1Capital],
                ['J2', 'Ciudadela Bastión Ámbar', j2Capital],
              ] as const).map(([slot, archLabel, cap]) => {
                const isSelected = mp.activePlayer === slot;
                const isJ2 = slot === 'J2';
                return (
                  <div
                    key={slot}
                    className={`rounded-xl border p-2.5 transition-colors ${
                      isSelected
                        ? isJ2
                          ? 'border-amber-400/90 bg-amber-950/60'
                          : 'border-cyan-400/90 bg-cyan-950/60'
                        : 'border-slate-800 bg-[#050a14]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => selectPlayer(slot)}
                      className="w-full text-left cursor-pointer"
                    >
                      <div className="flex items-center justify-between text-[10px] text-slate-400">
                        <span className={isJ2 ? 'text-amber-300 font-semibold' : 'text-cyan-300 font-semibold'}>
                          {slot === 'J1' ? 'Jugador 1' : 'Jugador 2'}
                        </span>
                        <span className={`font-mono tabular-nums ${isJ2 ? 'text-amber-300' : 'text-cyan-300'}`}>
                          {mp.scores[slot]} pts
                        </span>
                      </div>
                      <div className="mt-0.5 font-semibold text-white truncate">
                        {mp.playerNames[slot]}
                      </div>
                      <div className="text-[10px] text-slate-400 truncate">
                        {archLabel}
                      </div>
                      <div className="mt-0.5 font-mono text-[10px] text-slate-300 tabular-nums">
                        {cap ? `Cap (${cap.x}, ${cap.z})` : 'Capital sin ubicar'}
                      </div>
                    </button>

                    <div className="mt-2 flex flex-wrap gap-1">
                      {onStartPlacingCapital && (
                        <button
                          type="button"
                          onClick={() => onStartPlacingCapital(slot)}
                          className={`rounded border px-2 py-0.5 text-[10px] font-semibold cursor-pointer ${
                            isJ2
                              ? 'border-amber-400/70 bg-amber-900/70 text-amber-100 hover:bg-amber-800'
                              : 'border-cyan-400/70 bg-cyan-900/70 text-cyan-100 hover:bg-cyan-800'
                          }`}
                        >
                          Ubicar
                        </button>
                      )}
                      {onAutoLocateCapital && (
                        <button
                          type="button"
                          onClick={() => onAutoLocateCapital(slot)}
                          className="rounded border border-emerald-500/60 bg-emerald-950/75 px-2 py-0.5 text-[10px] font-semibold text-emerald-200 hover:bg-emerald-900 cursor-pointer"
                        >
                          Auto
                        </button>
                      )}
                      {onFocusCapital && cap && (
                        <button
                          type="button"
                          onClick={() => onFocusCapital(slot)}
                          className="rounded border border-slate-600 bg-slate-900 px-2 py-0.5 text-[10px] font-semibold text-slate-200 hover:border-cyan-400 cursor-pointer"
                        >
                          Ir
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="text-slate-300">
                Turno de{' '}
                <strong className={mp.activePlayer === 'J2' ? 'text-amber-300' : 'text-cyan-300'}>
                  {mp.playerNames[mp.activePlayer]} ({mp.activePlayer})
                </strong>
                <span aria-hidden="true"> · </span>
                <span className="font-mono tabular-nums text-cyan-300">
                  Ronda {mp.round}
                </span>
              </span>
              <button
                type="button"
                onClick={togglePlayerAndCapital}
                className="flex items-center gap-1.5 rounded-lg border border-amber-400/75 bg-amber-800/85 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-amber-700 cursor-pointer whitespace-nowrap"
              >
                <ArrowRightLeft className="h-3.5 w-3.5" />
                <span>Alternar Jugador y Capital</span>
              </button>
            </div>

            {(mp.lastActionSummary || mp.lastAiReaction) && (
              <div className="rounded-xl border border-slate-800 bg-[#050a14] px-3 py-2 text-[11px] space-y-1">
                {mp.lastActionSummary && (
                  <div className="text-slate-200 leading-snug">
                    <span className="font-semibold text-cyan-300">Síntesis:</span>{' '}
                    {mp.lastActionSummary}
                  </div>
                )}
                {mp.lastAiReaction && (
                  <div className="text-amber-200/95 leading-snug">
                    <span className="font-semibold text-amber-300">Reacción IA:</span>{' '}
                    {mp.lastAiReaction}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Sugerencias rápidas de voz / Q&A */}
      <div className="mt-3 border-t border-slate-800 pt-3">
        <div className="mb-1.5 text-[11px] font-medium text-slate-400">
          Comandos rápidos de prueba (voz o toque)
        </div>
        <div className="flex flex-wrap gap-1.5">
          {VOICE_COMMAND_SUGGESTIONS.map((cmd) => (
            <button
              key={cmd}
              type="button"
              onClick={() => void live.sendText(cmd)}
              className="rounded-md border border-slate-700/85 bg-[#0a1324] px-2 py-1 text-left text-[10px] text-slate-300 hover:border-cyan-400/70 hover:text-white cursor-pointer"
            >
              {cmd}
            </button>
          ))}
        </div>
      </div>

      {/* Historial de Transcripción y Respuestas */}
      <div className="sci-scroll mt-3 flex max-h-[165px] flex-col gap-1.5 overflow-y-auto rounded-xl border border-slate-800 bg-[#040812] p-2.5">
        {live.liveTranscripts.length === 0 ? (
          <div className="py-3 text-center text-[11px] text-slate-400">
            Pulsa "Hablar con Gemini Live" o envía un comando para controlar tropas, mercado, ataques y turnos.
          </div>
        ) : (
          live.liveTranscripts.map((item) => (
            <div
              key={item.id}
              className={`rounded-lg px-2.5 py-1.5 text-[11px] ${
                item.role === 'user'
                  ? 'ml-4 border border-cyan-500/35 bg-cyan-950/45 text-cyan-100'
                  : item.role === 'tool'
                    ? 'border border-emerald-500/35 bg-emerald-950/40 text-emerald-200'
                    : 'mr-4 border border-slate-800 bg-[#0b1426] text-slate-100'
              }`}
            >
              <div className="mb-0.5 flex items-center justify-between text-[10px] text-slate-400">
                <span className="font-semibold">
                  {item.role === 'user'
                    ? item.actorTag ?? 'Comandante'
                    : item.role === 'tool'
                      ? item.actorTag
                        ? `Motor 3D (${item.actorTag})`
                        : 'Motor 3D'
                      : 'Gemini Live'}
                </span>
                <span className="font-mono tabular-nums">{item.ts}</span>
              </div>
              <div className="leading-snug">{item.text}</div>
            </div>
          ))
        )}
      </div>

      {/* Entrada de texto */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const clean = textInput.trim();
          if (!clean) return;
          setTextInput('');
          void live.sendText(clean);
        }}
        className="mt-2.5 flex items-center gap-2"
      >
        <input
          type="text"
          value={textInput}
          onChange={(e) => setTextInput(e.target.value)}
          placeholder={
            mp.active
              ? `Orden para ${mp.playerNames[mp.activePlayer]}...`
              : 'Di o escribe cualquier orden (atacar, comprar, mover)...'
          }
          className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-[#050a14] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
        />
        <button
          type="submit"
          disabled={!textInput.trim()}
          className="flex items-center gap-1.5 rounded-lg border border-cyan-400/75 bg-cyan-800/90 px-3 py-2 text-xs font-semibold text-white hover:bg-cyan-700 disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0"
        >
          <Send className="h-3.5 w-3.5" />
          <span>Enviar</span>
        </button>
      </form>
      </div>
    </aside>
  );
}

import { useState, useRef, useEffect } from 'react';
import {
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Volume2,
  VolumeX,
  Music,
  Disc,
  ChevronUp,
  ChevronDown,
  Power,
  SlidersHorizontal,
  Repeat,
} from 'lucide-react';

export interface SongTrack {
  id: string;
  title: string;
  artist: string;
  url: string;
}

const SONG_PLAYLIST: SongTrack[] = [
  { id: 'track-1', title: 'Beneath the Willow’s Reach', artist: 'Aethelgard OST', url: '/assets/aistudio/beneath_the_willow_s_reach_9336513e.mp3' },
  { id: 'track-2', title: 'The Blade at First Light', artist: 'Aethelgard OST', url: '/assets/aistudio/the_blade_at_first_light_4718947f.mp3' },
  { id: 'track-3', title: 'A Vow Kept Long', artist: 'Aethelgard OST', url: '/assets/aistudio/a_vow_kept_long_306cab5a.mp3' },
  { id: 'track-4', title: 'The Mountain Wake', artist: 'Aethelgard OST', url: '/assets/aistudio/the_mountain_wake_e0d66b0d.mp3' },
  { id: 'track-5', title: 'Petals Upon the Blade', artist: 'Aethelgard OST', url: '/assets/aistudio/petals_upon_the_blade_b5b0df50.mp3' },
  { id: 'track-6', title: 'Blade of the High Pass', artist: 'Aethelgard OST', url: '/assets/aistudio/blade_of_the_high_pass_9f83ce7e.mp3' },
  { id: 'track-7', title: 'Breath of the Hidden Blade', artist: 'Aethelgard OST', url: '/assets/aistudio/breath_of_the_hidden_blade_ad1e3319.mp3' },
  { id: 'track-8', title: 'A Morning for Her', artist: 'Aethelgard OST', url: '/assets/aistudio/a_morning_for_her_000fa50f.mp3' },
];

export interface MusicPlayerWidgetProps {
  visible?: boolean;
  inlineDock?: boolean;
  onPowerOff?: () => void;
}

export function MusicPlayerWidget({
  visible = true,
  inlineDock = false,
  onPowerOff,
}: MusicPlayerWidgetProps) {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTrackIndex, setCurrentTrackIndex] = useState<number>(0);
  const [volume, setVolume] = useState<number>(0.65);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [loopSingleTrack, setLoopSingleTrack] = useState<boolean>(false);
  const [minimized, setMinimized] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 1024 : true
  );
  const [showPlaylist, setShowPlaylist] = useState<boolean>(false);
  const [showConfig, setShowConfig] = useState<boolean>(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const currentTrack = SONG_PLAYLIST[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (!visible && audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  }, [visible]);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current
        .play()
        .then(() => {
          setIsPlaying(true);
        })
        .catch(() => {
          setIsPlaying(false);
        });
    }
  };

  const handleNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % SONG_PLAYLIST.length);
    setIsPlaying(true);
    setTimeout(() => {
      audioRef.current?.play().catch(() => {});
    }, 120);
  };

  const handlePrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + SONG_PLAYLIST.length) % SONG_PLAYLIST.length);
    setIsPlaying(true);
    setTimeout(() => {
      audioRef.current?.play().catch(() => {});
    }, 120);
  };

  const handleSelectTrack = (idx: number) => {
    setCurrentTrackIndex(idx);
    setIsPlaying(true);
    setShowPlaylist(false);
    setTimeout(() => {
      audioRef.current?.play().catch(() => {});
    }, 120);
  };

  const handlePowerOff = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsPlaying(false);
    setShowConfig(false);
    setShowPlaylist(false);
    onPowerOff?.();
  };

  if (!visible) {
    return null;
  }

  return (
    <div
      className={
        inlineDock
          ? 'pointer-events-auto flex flex-col gap-1.5 font-sans'
          : 'pointer-events-auto fixed bottom-3 left-3 z-30 flex flex-col gap-1.5 font-sans'
      }
    >
      <audio
        ref={audioRef}
        src={currentTrack.url}
        loop={loopSingleTrack}
        onEnded={() => {
          if (!loopSingleTrack) {
            handleNext();
          }
        }}
      />

      <div
        className={`aeter-panel sci-scroll relative overflow-y-auto rounded-xl border border-amber-400/35 bg-[#060c18]/95 text-slate-200 shadow-2xl ${
          minimized
            ? 'w-fit max-w-[min(210px,52vw)] px-2 py-1.5'
            : 'max-h-[52dvh] w-[min(258px,calc(100vw-1rem))] p-2.5'
        }`}
      >
        <div className="aeter-gold-hairline pointer-events-none absolute inset-x-0 top-0 h-[1.5px]" />
        <div
          className={`flex items-center justify-between gap-1.5 text-xs ${
            minimized ? '' : 'border-b border-slate-800/90 pb-1.5'
          }`}
        >
          <button
            type="button"
            onClick={togglePlay}
            className="flex min-w-0 items-center gap-1.5 font-semibold text-amber-100 hover:text-white cursor-pointer"
            title={isPlaying ? 'Pausar música' : 'Reproducir música'}
          >
            <Music
              className={`h-3.5 w-3.5 shrink-0 ${
                isPlaying ? 'text-emerald-400' : 'text-amber-300'
              }`}
            />
            <span className="truncate max-w-[88px] sm:max-w-[104px] text-[11px]">{currentTrack.title}</span>
          </button>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={togglePlay}
              className="rounded border border-slate-700 bg-slate-900 p-1 text-cyan-200 hover:border-cyan-400 cursor-pointer"
              title={isPlaying ? 'Pausar' : 'Reproducir'}
              aria-label={isPlaying ? 'Pausar' : 'Reproducir'}
            >
              {isPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            </button>
            {!minimized && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setShowPlaylist((p) => !p);
                    setShowConfig(false);
                  }}
                  className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums cursor-pointer transition-colors ${
                    showPlaylist
                      ? 'bg-amber-500/20 text-amber-200'
                      : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                  }`}
                  title="Lista de 8 canciones"
                >
                  {currentTrackIndex + 1}/8
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowConfig((c) => !c);
                    setShowPlaylist(false);
                  }}
                  className={`rounded border p-1 cursor-pointer ${
                    showConfig
                      ? 'border-amber-400/70 bg-amber-950/70 text-amber-200'
                      : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                  }`}
                  title="Configuración de audio"
                  aria-label="Configuración de audio"
                >
                  <SlidersHorizontal className="h-3 w-3" />
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => setMinimized((m) => !m)}
              className="rounded border border-slate-700 bg-slate-900 p-1 text-slate-300 hover:border-slate-500 cursor-pointer"
              title={minimized ? 'Expandir reproductor' : 'Minimizar reproductor'}
              aria-label={minimized ? 'Expandir reproductor' : 'Minimizar reproductor'}
            >
              {minimized ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
            </button>
            {onPowerOff && !minimized && (
              <button
                type="button"
                onClick={handlePowerOff}
                className="rounded border border-rose-500/40 bg-rose-950/60 p-1 text-rose-300 hover:bg-rose-900 cursor-pointer"
                title="Apagar reproductor"
                aria-label="Apagar reproductor"
              >
                <Power className="h-3 w-3" />
              </button>
            )}
          </div>
        </div>

        {!minimized && (
          <div className="mt-2 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handlePrev}
                  className="rounded-lg border border-slate-700 bg-slate-900 p-1.5 text-slate-300 hover:border-cyan-400/60 hover:text-cyan-200 cursor-pointer"
                  title="Canción anterior"
                >
                  <SkipBack className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={togglePlay}
                  className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold shadow cursor-pointer ${
                    isPlaying
                      ? 'border border-amber-400/70 bg-amber-500 text-slate-950 hover:bg-amber-400'
                      : 'border border-cyan-400/70 bg-cyan-600 text-white hover:bg-cyan-500'
                  }`}
                  title={isPlaying ? 'Pausar' : 'Reproducir'}
                >
                  {isPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                  <span>{isPlaying ? 'Pausa' : 'Sonar'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="rounded-lg border border-slate-700 bg-slate-900 p-1.5 text-slate-300 hover:border-cyan-400/60 hover:text-cyan-200 cursor-pointer"
                  title="Siguiente canción"
                >
                  <SkipForward className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="text-right text-[10px] text-slate-400 leading-tight">
                <div className="font-semibold text-slate-300">
                  {isPlaying ? 'En reproducción' : 'En pausa'}
                </div>
                <div>{loopSingleTrack ? '1 pista' : 'Continua'}</div>
              </div>
            </div>

            <div className="flex items-center gap-2 border-t border-slate-800/80 pt-1.5">
              <button
                type="button"
                onClick={() => setIsMuted((m) => !m)}
                className="text-slate-400 hover:text-white cursor-pointer"
                title={isMuted ? 'Activar sonido' : 'Silenciar'}
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="h-3.5 w-3.5 text-rose-400" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5 text-cyan-300" />
                )}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={isMuted ? 0 : volume}
                onChange={(e) => {
                  setVolume(parseFloat(e.target.value));
                  if (isMuted) setIsMuted(false);
                }}
                className="h-1 w-full cursor-pointer rounded bg-slate-800 accent-amber-400"
              />
              <span className="font-mono text-[10px] text-slate-400 tabular-nums">
                {Math.round((isMuted ? 0 : volume) * 100)}%
              </span>
            </div>
          </div>
        )}

        {showConfig && !minimized && (
          <div className="mt-2 space-y-2 rounded-lg border border-amber-400/30 bg-[#040914] p-2 text-[11px]">
            <div className="font-bold text-amber-200">Audio de Fondo</div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setLoopSingleTrack((v) => !v)}
                className={`flex items-center justify-center gap-1 rounded border py-1 font-semibold cursor-pointer ${
                  loopSingleTrack
                    ? 'border-cyan-400/70 bg-cyan-950/70 text-cyan-200'
                    : 'border-slate-700 bg-slate-900 text-slate-300'
                }`}
              >
                <Repeat className="h-3 w-3" />
                <span>{loopSingleTrack ? 'Repetir 1' : 'Lista'}</span>
              </button>
              <button
                type="button"
                onClick={() => setIsMuted((m) => !m)}
                className={`flex items-center justify-center gap-1 rounded border py-1 font-semibold cursor-pointer ${
                  isMuted
                    ? 'border-rose-500/60 bg-rose-950/60 text-rose-200'
                    : 'border-slate-700 bg-slate-900 text-slate-300'
                }`}
              >
                {isMuted ? <VolumeX className="h-3 w-3" /> : <Volume2 className="h-3 w-3" />}
                <span>{isMuted ? 'Silenciado' : 'Silenciar'}</span>
              </button>
            </div>
            <button
              type="button"
              onClick={handlePowerOff}
              className="flex w-full items-center justify-center gap-1 rounded border border-rose-500/60 bg-rose-950/75 py-1 font-bold text-rose-200 hover:bg-rose-900 cursor-pointer"
            >
              <Power className="h-3 w-3" />
              <span>Apagar Música (Sistema → Mapa y Vista)</span>
            </button>
          </div>
        )}

        {showPlaylist && !minimized && (
          <div className="sci-scroll mt-2 max-h-36 space-y-1 overflow-y-auto rounded-lg border border-slate-700 bg-slate-950/95 p-1.5 text-[11px]">
            {SONG_PLAYLIST.map((song, idx) => (
              <button
                key={song.id}
                type="button"
                onClick={() => handleSelectTrack(idx)}
                className={`flex w-full items-center justify-between rounded px-2 py-1 text-left transition-colors cursor-pointer ${
                  idx === currentTrackIndex
                    ? 'border border-amber-400/50 bg-amber-950/50 font-semibold text-amber-200'
                    : 'text-slate-300 hover:bg-slate-900'
                }`}
              >
                <span className="flex items-center gap-1.5 truncate">
                  <Disc
                    className={`h-3 w-3 shrink-0 ${
                      idx === currentTrackIndex && isPlaying ? 'text-emerald-400' : 'text-slate-500'
                    }`}
                  />
                  <span className="truncate">{song.title}</span>
                </span>
                <span className="font-mono text-[10px] text-slate-500">#{idx + 1}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

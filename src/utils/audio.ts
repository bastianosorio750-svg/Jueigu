let sharedAudioCtx: AudioContext | null = null;

function ensureAudioContext(): AudioContext | null {
  try {
    if (!sharedAudioCtx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!Ctx) return null;
      sharedAudioCtx = new Ctx();
    }
    if (sharedAudioCtx.state === 'suspended') {
      void sharedAudioCtx.resume();
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

export function playLabTone(
  enabled: boolean,
  freq = 440,
  dur = 0.06,
  type: OscillatorType = 'sine',
  vol = 0.03
): void {
  if (!enabled) return;
  try {
    const ctx = ensureAudioContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  } catch {
    // Ignore audio context restrictions before user gesture
  }
}

function playChordSequence(
  notes: { freq: number; delay: number; dur: number; type?: OscillatorType; vol?: number }[]
): void {
  try {
    const ctx = ensureAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    for (const n of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = n.type ?? 'triangle';
      osc.frequency.setValueAtTime(n.freq, now + n.delay);
      const peak = n.vol ?? 0.028;
      gain.gain.setValueAtTime(0.0001, now + n.delay);
      gain.gain.linearRampToValueAtTime(peak, now + n.delay + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + n.delay + n.dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + n.delay);
      osc.stop(now + n.delay + n.dur + 0.02);
    }
  } catch {
    // Ignore before user interaction
  }
}

/** Acorde suave para persuasión filosófica exitosa de Aurelia */
export function playSfxPersuasionChime(): void {
  playChordSequence([
    { freq: 392.0, delay: 0, dur: 0.24, type: 'sine', vol: 0.024 },
    { freq: 493.88, delay: 0.09, dur: 0.26, type: 'sine', vol: 0.024 },
    { freq: 587.33, delay: 0.18, dur: 0.34, type: 'triangle', vol: 0.022 },
  ]);
}

/** Campana diplomática cálida al firmar tratados o eventos de paz */
export function playSfxTreatyBell(): void {
  playChordSequence([
    { freq: 523.25, delay: 0, dur: 0.28, type: 'sine', vol: 0.022 },
    { freq: 659.25, delay: 0.11, dur: 0.36, type: 'sine', vol: 0.02 },
  ]);
}

/** Fanfarria noble al ganar un duelo en el Estadio */
export function playSfxArenaFanfare(): void {
  playChordSequence([
    { freq: 440.0, delay: 0, dur: 0.16, type: 'triangle', vol: 0.03 },
    { freq: 554.37, delay: 0.1, dur: 0.18, type: 'triangle', vol: 0.03 },
    { freq: 659.25, delay: 0.2, dur: 0.22, type: 'triangle', vol: 0.03 },
    { freq: 880.0, delay: 0.32, dur: 0.42, type: 'sine', vol: 0.028 },
  ]);
}

/** Brillo cuántico al activar Fusión, Espejo, Hermandad o Buscador Divino */
export function playSfxCardCombo(): void {
  playChordSequence([
    { freq: 587.33, delay: 0, dur: 0.14, type: 'sine', vol: 0.025 },
    { freq: 880.0, delay: 0.07, dur: 0.22, type: 'triangle', vol: 0.024 },
  ]);
}

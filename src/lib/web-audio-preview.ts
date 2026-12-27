import type { Release } from '@/types/release';

export interface AudioPreviewState {
  playing: boolean;
  progress: number;
  levels: number[];
  energy: number;
}

type Listener = (state: AudioPreviewState) => void;

const PRESET_SCALES: Record<NonNullable<Release['previewPreset']>, number[]> = {
  noir: [174.61, 207.65, 261.63, 311.13, 349.23, 415.3], // F minor
  glass: [155.56, 185.0, 233.08, 277.18, 311.13, 369.99], // Eb minor
  lotus: [138.59, 164.81, 207.65, 246.94, 277.18, 329.63], // C# minor
  rain: [146.83, 174.61, 220.0, 261.63, 293.66, 349.23], // D minor
  solar: [110.0, 130.81, 164.81, 196.0, 220.0, 261.63], // A minor
  monolith: [196.0, 233.08, 293.66, 349.23, 392.0, 466.16], // G minor
};

const LOOP_SECONDS = 24;
const BAR_COUNT = 32;

function createIdleLevels(): number[] {
  return Array.from({ length: BAR_COUNT }, (_, i) => 0.16 + ((i * 7) % 5) * 0.045);
}

export class AmbientPreviewPlayer {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private freqBins: Uint8Array<ArrayBuffer> | null = null;
  private padOscs: OscillatorNode[] = [];
  private arpTimer: number | null = null;
  private rafId: number | null = null;
  private playing = false;
  private startTime = 0;
  private pausedElapsed = 0;
  private preset: NonNullable<Release['previewPreset']> = 'noir';
  private bpm = 72;
  private listeners = new Set<Listener>();
  private levels = createIdleLevels();
  private energy = 0;

  configure(preset: Release['previewPreset'] = 'noir', bpm = 72): void {
    const changed = this.preset !== preset || this.bpm !== Math.max(54, Math.min(130, bpm || 72));
    this.preset = preset;
    this.bpm = Math.max(54, Math.min(130, bpm || 72));
    if (changed && this.playing) {
      this.stop();
      this.play();
    }
  }

  private lastEmitMs = 0;

  isPlaying(): boolean {
    return this.playing;
  }

  getSnapshot(): AudioPreviewState {
    return {
      playing: this.playing,
      progress: Math.min(1, this.pausedElapsed / LOOP_SECONDS),
      levels: this.levels,
      energy: this.energy,
    };
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener({
      playing: this.playing,
      progress: Math.min(1, this.pausedElapsed / LOOP_SECONDS),
      levels: this.levels,
      energy: this.energy,
    });
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(progress: number): void {
    const payload: AudioPreviewState = {
      playing: this.playing,
      progress,
      levels: this.levels.slice(),
      energy: this.energy,
    };
    this.listeners.forEach((l) => l(payload));
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  toggle(): void {
    if (this.playing) {
      this.pause();
    } else {
      this.play();
    }
  }

  play(): void {
    if (this.playing) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const scale = PRESET_SCALES[this.preset] || PRESET_SCALES.noir;
    const now = ctx.currentTime;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(0.24, now + 0.8);

    const analyser = ctx.createAnalyser();
    analyser.fftSize = 64; // 32 frequency bins
    analyser.smoothingTimeConstant = 0.78;
    const freqBins = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(this.preset === 'glass' ? 1480 : 940, now);
    filter.Q.setValueAtTime(1.6, now);

    filter.connect(analyser);
    analyser.connect(master);
    master.connect(ctx.destination);

    this.masterGain = master;
    this.analyser = analyser;
    this.freqBins = freqBins;

    // Warm dual-detuned ambient drone pad
    const droneFreqs = [scale[0] * 0.5, scale[0], scale[2]];
    this.padOscs = droneFreqs.flatMap((freq, idx) => {
      const o1 = ctx.createOscillator();
      const o2 = ctx.createOscillator();
      o1.type = idx === 0 ? 'sine' : 'triangle';
      o2.type = 'sine';
      o1.frequency.setValueAtTime(freq, now);
      o2.frequency.setValueAtTime(freq * 1.004, now);

      const g = ctx.createGain();
      g.gain.setValueAtTime(idx === 0 ? 0.36 : 0.14, now);

      o1.connect(g);
      o2.connect(g);
      g.connect(filter);
      o1.start(now);
      o2.start(now);
      return [o1, o2];
    });

    // Shimmering BPM-synced arpeggio note trigger
    const stepMs = Math.round((60 / this.bpm) * 1000 * 1.5);
    let step = 0;
    const triggerNote = () => {
      if (!this.ctx || !this.playing) return;
      const t = this.ctx.currentTime;
      const noteFreq = scale[(step * 2 + (step % 3)) % scale.length] * (step % 4 === 0 ? 2 : 1);
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = this.preset === 'glass' || this.preset === 'lotus' ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(noteFreq, t);
      env.gain.setValueAtTime(0.0001, t);
      env.gain.exponentialRampToValueAtTime(0.095, t + 0.06);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 2.1);
      osc.connect(env);
      env.connect(filter);
      osc.start(t);
      osc.stop(t + 2.2);
      step += 1;
    };

    this.playing = true;
    this.startTime = performance.now() - this.pausedElapsed * 1000;
    triggerNote();
    this.arpTimer = window.setInterval(triggerNote, stepMs);

    const tick = () => {
      if (!this.playing) return;
      const elapsedSec = (performance.now() - this.startTime) / 1000;
      if (elapsedSec >= LOOP_SECONDS) {
        this.pausedElapsed = 0;
        this.startTime = performance.now();
      } else {
        this.pausedElapsed = elapsedSec;
      }

      const progress = Math.min(1, this.pausedElapsed / LOOP_SECONDS);

      let sum = 0;
      if (this.analyser && this.freqBins) {
        this.analyser.getByteFrequencyData(this.freqBins);
        const len = this.freqBins.length;
        const nextLevels = new Array<number>(BAR_COUNT);
        for (let i = 0; i < BAR_COUNT; i += 1) {
          // Sample low-to-mid frequencies where ambient synth energy lives
          const binIdx = Math.min(len - 1, Math.floor((i / BAR_COUNT) * Math.min(len, 22)));
          const fftNorm = this.freqBins[binIdx] / 255;
          const harmonicMotion =
            0.12 +
            Math.abs(Math.sin(elapsedSec * 2.1 + i * 0.34)) * 0.14 +
            Math.cos(elapsedSec * 1.4 - i * 0.22) * 0.08;
          const blended = Math.max(0.14, Math.min(1, fftNorm * 0.85 + harmonicMotion));
          nextLevels[i] = blended;
          sum += blended;
        }
        this.levels = nextLevels;
        this.energy = Math.max(0, Math.min(1, sum / BAR_COUNT));
      }

      const nowMs = performance.now();
      if (nowMs - this.lastEmitMs >= 50) {
        this.lastEmitMs = nowMs;
        this.emit(progress);
      }
    };
    tick();
    this.rafId = window.setInterval(tick, 50);
  }

  pause(): void {
    if (!this.playing) return;
    this.playing = false;
    if (this.arpTimer !== null) {
      window.clearInterval(this.arpTimer);
      this.arpTimer = null;
    }
    if (this.rafId !== null) {
      window.clearInterval(this.rafId);
      this.rafId = null;
    }
    const ctx = this.ctx;
    const master = this.masterGain;
    const oscs = this.padOscs;
    this.padOscs = [];
    this.masterGain = null;
    this.analyser = null;
    this.freqBins = null;

    if (ctx && master) {
      const now = ctx.currentTime;
      try {
        master.gain.cancelScheduledValues(now);
        master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now);
        master.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);
      } catch {
        // Ignore ramp errors during teardown
      }
      window.setTimeout(() => {
        oscs.forEach((o) => {
          try {
            o.stop();
            o.disconnect();
          } catch {
            // Already stopped
          }
        });
        try {
          master.disconnect();
        } catch {
          // Already disconnected
        }
      }, 360);
    }

    this.levels = createIdleLevels();
    this.energy = 0;
    this.emit(Math.min(1, this.pausedElapsed / LOOP_SECONDS));
  }

  stop(): void {
    this.pause();
    this.pausedElapsed = 0;
    this.emit(0);
  }

  dispose(): void {
    this.stop();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
    this.listeners.clear();
  }
}

/* Shared singleton controller for inline dashboard track previews */
let sharedPlayer: AmbientPreviewPlayer | null = null;

export function getDashboardAudioPlayer(): AmbientPreviewPlayer {
  if (!sharedPlayer) {
    sharedPlayer = new AmbientPreviewPlayer();
  }
  return sharedPlayer;
}

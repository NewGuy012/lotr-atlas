import type { BattleSoundCue } from "../data/types.ts";

export type WonderSoundCue =
  | "confirm"
  | "beacon-finish"
  | "oathbreakers-start"
  | "oathbreakers-complete"
  | "eagle-launch"
  | "eagle-blocked"
  | "barad-dur-gaze"
  | "numenor-chime"
  | "book-open"
  | "page-turn"
  | "storybook-finish"
  | "tavern-bell"
  | "bear-rumble"
  | "stone-crack"
  | "ent-rumble"
  | "mirkwood-wink"
  | "drums-deep"
  | "sea-sail"
  | "oliphaunt-horn"
  | "frost-gale"
  | "bloom-chime"
  | "horse-gallop"
  | "blade-glint"
  | BattleSoundCue;

interface SoundParamLike {
  value: number;
  setValueAtTime(value: number, startTime: number): unknown;
  exponentialRampToValueAtTime(value: number, endTime: number): unknown;
  setTargetAtTime(
    target: number,
    startTime: number,
    timeConstant: number,
  ): unknown;
  cancelScheduledValues(cancelTime: number): unknown;
}

export interface SoundContextLike<TNode = AudioNode, TBuffer = AudioBuffer> {
  readonly state: AudioContextState;
  readonly currentTime: number;
  readonly sampleRate: number;
  readonly destination: TNode;
  resume(): Promise<void>;
  suspend?(): Promise<void>;
  close(): Promise<void>;
  createGain(): TNode & { gain: SoundParamLike; connect(dest: TNode): unknown };
  createBiquadFilter(): TNode & {
    type: BiquadFilterType;
    frequency: SoundParamLike;
    Q: SoundParamLike;
    connect(dest: TNode): unknown;
  };
  createOscillator(): TNode & {
    type: OscillatorType;
    frequency: SoundParamLike;
    connect(dest: TNode): unknown;
    start(when?: number): void;
    stop(when?: number): void;
  };
  createBuffer(
    channels: number,
    length: number,
    sampleRate: number,
  ): TBuffer & {
    getChannelData(channel: number): Float32Array;
  };
  createBufferSource(): TNode & {
    buffer: TBuffer | null;
    connect(dest: TNode): unknown;
    start(when?: number): void;
    stop(when?: number): void;
  };
}

type ToneStep = readonly [
  freq: number,
  durationSec: number,
  type: OscillatorType,
  volume: number,
  delaySec?: number,
  endFreq?: number,
];

type NoiseSpec = readonly [
  freq: number,
  q: number,
  durationSec: number,
  volume: number,
  delaySec?: number,
  endFreq?: number,
];

const MASTER_GAIN_LEVEL = 0.38;
const BEACON_SCALE = [
  293.66, 329.63, 369.99, 392.0, 440.0, 493.88, 587.33,
] as const;

const HORN_VOICES: Readonly<Record<string, readonly ToneStep[]>> = {
  "horn-gondor": [
    [146.83, 0.55, "sawtooth", 0.075, 0, 148],
    [146.83, 0.55, "triangle", 0.12, 0],
    [220.0, 1.25, "triangle", 0.15, 0.16],
    [220.0, 1.25, "sawtooth", 0.06, 0.16],
  ],
  "horn-helm": [
    [110.0, 0.9, "sawtooth", 0.07, 0],
    [164.81, 1.1, "triangle", 0.14, 0.14],
    [220.0, 1.35, "triangle", 0.12, 0.3],
    [164.81, 0.9, "sine", 0.05, 0.62],
  ],
  "horn-rohirrim": [
    [146.83, 0.42, "triangle", 0.12, 0],
    [220.0, 0.5, "triangle", 0.14, 0.13],
    [293.66, 1.15, "triangle", 0.16, 0.27],
    [293.66, 1.15, "sawtooth", 0.055, 0.27],
  ],
  "horn-mark": [
    [329.63, 0.45, "triangle", 0.12, 0],
    [493.88, 0.95, "triangle", 0.13, 0.14],
    [493.88, 0.95, "sine", 0.06, 0.14],
  ],
  "horn-buckland": [
    [392.0, 0.24, "triangle", 0.12, 0],
    [293.66, 0.24, "triangle", 0.11, 0.15],
    [392.0, 0.68, "triangle", 0.13, 0.3],
  ],
};

const CUE_SPECS: Readonly<
  Record<WonderSoundCue, { tones: readonly ToneStep[]; noise?: NoiseSpec }>
> = {
  confirm: {
    tones: [
      [587.33, 0.28, "sine", 0.09, 0],
      [880.0, 0.42, "triangle", 0.07, 0.07],
    ],
  },
  // Offset 0.24s so the final beacon chime (#7) resolves into the horn instead of colliding.
  "beacon-finish": {
    tones: [
      [220.0, 0.85, "sawtooth", 0.055, 0.24],
      [329.63, 1.0, "triangle", 0.12, 0.36],
      [440.0, 1.25, "triangle", 0.13, 0.5],
    ],
  },
  "oathbreakers-start": {
    tones: [
      [110.0, 1.15, "triangle", 0.11, 0],
      [130.81, 1.1, "sine", 0.08, 0.12],
      [164.81, 1.2, "sine", 0.07, 0.24],
    ],
    noise: [420, 1.6, 0.85, 0.08, 0, 260],
  },
  "oathbreakers-complete": {
    tones: [
      [146.83, 0.9, "triangle", 0.1, 0],
      [220.0, 1.0, "triangle", 0.1, 0.12],
      [293.66, 1.1, "sine", 0.11, 0.24],
      [369.99, 1.25, "sine", 0.08, 0.36],
    ],
  },
  "eagle-launch": {
    tones: [
      [659.25, 0.48, "sine", 0.075, 0.04, 880],
      [880.0, 0.65, "sine", 0.065, 0.16],
    ],
    noise: [480, 1.3, 0.52, 0.075, 0, 960],
  },
  "eagle-blocked": {
    tones: [
      [98.0, 0.5, "sawtooth", 0.06, 0, 73.42],
      [110.0, 0.42, "triangle", 0.09, 0, 82.41],
    ],
    noise: [240, 1.0, 0.36, 0.1, 0],
  },
  "barad-dur-gaze": {
    tones: [
      [65.41, 0.95, "sawtooth", 0.075, 0],
      [98.0, 0.95, "triangle", 0.08, 0.06],
    ],
    noise: [180, 0.9, 0.72, 0.11, 0],
  },
  "numenor-chime": {
    tones: [
      [523.25, 0.95, "sine", 0.08, 0],
      [659.25, 0.9, "sine", 0.06, 0.11],
      [783.99, 1.15, "triangle", 0.055, 0.24],
    ],
  },
  "book-open": {
    tones: [
      [293.66, 0.55, "triangle", 0.075, 0],
      [440.0, 0.65, "sine", 0.07, 0.08],
      [587.33, 0.85, "sine", 0.055, 0.16],
    ],
    noise: [980, 1.4, 0.16, 0.035, 0, 520],
  },
  "page-turn": {
    tones: [[392.0, 0.18, "sine", 0.028, 0.02, 440.0]],
    noise: [1550, 1.6, 0.16, 0.055, 0, 680],
  },
  "storybook-finish": {
    tones: [
      [392.0, 0.7, "sine", 0.07, 0],
      [493.88, 0.85, "sine", 0.065, 0.09],
      [587.33, 1.0, "triangle", 0.06, 0.18],
      [783.99, 1.25, "sine", 0.055, 0.28],
    ],
  },
  "tavern-bell": {
    tones: [
      [783.99, 0.36, "triangle", 0.09, 0],
      [1046.5, 0.52, "sine", 0.08, 0.13],
    ],
  },
  "bear-rumble": {
    tones: [
      [82.41, 0.72, "sawtooth", 0.06, 0, 65.41],
      [110.0, 0.68, "triangle", 0.1, 0.05, 87.31],
    ],
    noise: [210, 1.2, 0.45, 0.09, 0, 140],
  },
  "stone-crack": {
    tones: [
      [146.83, 0.28, "triangle", 0.1, 0.02, 73.42],
      [98.0, 0.42, "sine", 0.09, 0.06, 61.74],
    ],
    noise: [1350, 2.2, 0.16, 0.14, 0, 420],
  },
  "ent-rumble": {
    tones: [
      [73.42, 1.15, "triangle", 0.11, 0, 82.41],
      [110.0, 1.1, "sine", 0.09, 0.12],
      [146.83, 0.95, "sine", 0.055, 0.24],
    ],
  },
  "mirkwood-wink": {
    tones: [
      [880.0, 0.2, "sine", 0.07, 0],
      [739.99, 0.18, "sine", 0.055, 0.09],
      [587.33, 0.16, "triangle", 0.04, 0.18],
    ],
  },
  "drums-deep": {
    tones: [
      [73.42, 0.32, "sine", 0.14, 0, 51.91],
      [73.42, 0.32, "sine", 0.14, 0.26, 51.91],
      [65.41, 0.58, "sine", 0.16, 0.52, 43.65],
    ],
    noise: [160, 1.4, 0.24, 0.1, 0.52, 90],
  },
  "battle-horn": {
    tones: [
      [146.83, 0.35, "triangle", 0.11, 0],
      [220.0, 0.72, "triangle", 0.13, 0.1],
      [220.0, 0.72, "sawtooth", 0.045, 0.1],
    ],
  },
  "battle-horn-gondor": {
    tones: HORN_VOICES["horn-gondor"]!,
  },
  "battle-horn-rohan": {
    tones: HORN_VOICES["horn-rohirrim"]!,
  },
  "battle-horn-helm": {
    tones: HORN_VOICES["horn-helm"]!,
    noise: [190, 1.0, 0.55, 0.06, 0.1, 120],
  },
  "battle-horn-dwarf": {
    tones: [
      [110.0, 0.45, "sawtooth", 0.075, 0],
      [110.0, 0.45, "triangle", 0.12, 0],
      [164.81, 0.95, "triangle", 0.14, 0.18],
      [220.0, 0.75, "triangle", 0.09, 0.36],
    ],
  },
  "battle-horn-elf": {
    tones: [
      [392.0, 0.55, "sine", 0.08, 0],
      [493.88, 0.65, "triangle", 0.075, 0.1],
      [587.33, 0.9, "sine", 0.07, 0.22],
      [783.99, 0.7, "sine", 0.04, 0.34],
    ],
  },
  "battle-drums": {
    tones: [
      [73.42, 0.28, "sine", 0.14, 0, 49.0],
      [73.42, 0.28, "sine", 0.14, 0.22, 49.0],
      [65.41, 0.52, "sine", 0.15, 0.44, 41.2],
    ],
    noise: [155, 1.4, 0.26, 0.1, 0.44, 88],
  },
  "battle-landmark": {
    tones: [
      [196.0, 0.32, "triangle", 0.1, 0],
      [293.66, 0.48, "triangle", 0.11, 0.08],
      [392.0, 0.62, "sine", 0.09, 0.18],
    ],
    noise: [420, 1.2, 0.4, 0.1, 0.02, 180],
  },
  "battle-clash": {
    tones: [[1174.66, 0.09, "triangle", 0.035, 0, 740]],
    noise: [2400, 3.2, 0.08, 0.065, 0, 1200],
  },
  "battle-shield": {
    tones: [
      [196.0, 0.14, "square", 0.05, 0, 146.83],
      [293.66, 0.28, "triangle", 0.08, 0.04, 220.0],
    ],
    noise: [1200, 1.8, 0.12, 0.08, 0, 620],
  },
  "battle-volley": {
    tones: [[523.25, 0.24, "sine", 0.04, 0.02, 261.63]],
    noise: [1480, 1.2, 0.34, 0.09, 0, 540],
  },
  "battle-heal": {
    tones: [
      [440.0, 0.55, "sine", 0.08, 0],
      [554.37, 0.65, "sine", 0.065, 0.08],
      [659.25, 0.8, "triangle", 0.06, 0.16],
    ],
  },
  "battle-dread": {
    tones: [
      [87.31, 0.75, "sawtooth", 0.06, 0, 69.3],
      [92.5, 0.75, "triangle", 0.09, 0.05, 73.42],
    ],
    noise: [240, 1.2, 0.52, 0.09, 0, 140],
  },
  "battle-breach": {
    tones: [
      [98.0, 0.55, "sawtooth", 0.09, 0, 49.0],
      [65.41, 0.78, "sine", 0.15, 0.04, 41.2],
    ],
    noise: [320, 0.9, 0.65, 0.14, 0, 110],
  },
  "battle-flood": {
    tones: [[110.0, 0.9, "sine", 0.08, 0.05, 73.42]],
    noise: [740, 0.85, 0.95, 0.12, 0, 260],
  },
  "battle-victory": {
    tones: [
      [293.66, 0.35, "triangle", 0.1, 0],
      [369.99, 0.35, "triangle", 0.1, 0.12],
      [440.0, 0.45, "triangle", 0.11, 0.24],
      [587.33, 0.95, "triangle", 0.12, 0.38],
    ],
  },
  "battle-defeat": {
    tones: [
      [220.0, 0.55, "triangle", 0.09, 0],
      [196.0, 0.55, "triangle", 0.08, 0.22],
      [164.81, 0.9, "sine", 0.09, 0.44, 146.83],
    ],
  },
  "battle-hero": {
    tones: [
      [329.63, 0.24, "triangle", 0.09, 0],
      [493.88, 0.46, "triangle", 0.1, 0.06],
      [659.25, 0.52, "sine", 0.07, 0.12],
    ],
  },
  "battle-roar": {
    tones: [
      [98.0, 0.58, "sawtooth", 0.07, 0, 58.27],
      [73.42, 0.68, "triangle", 0.1, 0.04, 49.0],
    ],
    noise: [280, 1.1, 0.48, 0.1, 0, 120],
  },
  "battle-bridge": {
    tones: [
      [130.81, 0.35, "triangle", 0.1, 0, 65.41],
      [73.42, 0.85, "sine", 0.14, 0.06, 41.2],
    ],
    noise: [680, 1.3, 0.72, 0.13, 0.02, 130],
  },
  "battle-ghost": {
    tones: [
      [293.66, 0.7, "sine", 0.07, 0, 349.23],
      [440.0, 0.75, "sine", 0.06, 0.1, 415.3],
    ],
    noise: [560, 1.8, 0.58, 0.07, 0, 320],
  },
  "sea-sail": {
    tones: [
      [392.0, 0.55, "sine", 0.06, 0.04],
      [587.33, 0.72, "triangle", 0.045, 0.12],
    ],
    noise: [620, 0.9, 0.72, 0.075, 0, 310],
  },
  "oliphaunt-horn": {
    tones: [
      [73.42, 0.85, "sawtooth", 0.085, 0, 61.74],
      [110.0, 0.65, "triangle", 0.12, 0.04, 130.81],
      [146.83, 0.72, "sawtooth", 0.06, 0.14, 110.0],
    ],
    noise: [170, 1.3, 0.52, 0.11, 0, 95],
  },
  "frost-gale": {
    tones: [
      [783.99, 0.45, "sine", 0.045, 0.05, 987.77],
      [1174.66, 0.55, "sine", 0.035, 0.14],
    ],
    noise: [1650, 1.2, 0.82, 0.085, 0, 620],
  },
  "bloom-chime": {
    tones: [
      [392.0, 0.45, "sine", 0.07, 0],
      [493.88, 0.52, "triangle", 0.065, 0.08],
      [587.33, 0.68, "sine", 0.06, 0.16],
      [783.99, 0.85, "sine", 0.045, 0.25],
    ],
  },
  "horse-gallop": {
    tones: [
      [196.0, 0.12, "triangle", 0.08, 0, 146.83],
      [220.0, 0.12, "triangle", 0.085, 0.12, 164.81],
      [293.66, 0.22, "triangle", 0.095, 0.24, 220.0],
    ],
    noise: [920, 1.1, 0.42, 0.075, 0, 480],
  },
  "blade-glint": {
    tones: [
      [1046.5, 0.42, "sine", 0.07, 0],
      [1567.98, 0.58, "triangle", 0.045, 0.04],
    ],
    noise: [2100, 2.4, 0.14, 0.06, 0, 1400],
  },
};

function createBrowserAudioContext(): SoundContextLike | null {
  if (typeof window === "undefined") return null;
  const win = window as Window & { webkitAudioContext?: typeof AudioContext };
  const AudioCtor = window.AudioContext ?? win.webkitAudioContext;
  if (!AudioCtor) return null;
  try {
    return new AudioCtor();
  } catch {
    return null;
  }
}

/** Opt-in Web Audio API synthesizer for Middle-earth Wonder sound effects. */
export class AtlasSoundEngine<TNode = AudioNode, TBuffer = AudioBuffer> {
  private readonly createContext: () => SoundContextLike<TNode, TBuffer> | null;
  private ctx: SoundContextLike<TNode, TBuffer> | null = null;
  private masterGain: (TNode & { gain: SoundParamLike }) | null = null;
  private bus: TNode | null = null;
  private noiseBuffer: TBuffer | null = null;
  private enabled = false;
  private suspendTimerId: ReturnType<typeof setTimeout> | null = null;

  public constructor(
    createContext?: () => SoundContextLike<TNode, TBuffer> | null,
  ) {
    this.createContext =
      createContext ??
      (createBrowserAudioContext as () => SoundContextLike<
        TNode,
        TBuffer
      > | null);
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  private clearSuspendTimer(): void {
    if (this.suspendTimerId !== null) {
      clearTimeout(this.suspendTimerId);
      this.suspendTimerId = null;
    }
  }

  public setEnabled(next: boolean): void {
    this.clearSuspendTimer();
    this.enabled = next;
    if (!next) {
      const ctx = this.ctx;
      if (ctx && this.masterGain) {
        const now = ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(0, now, 0.04);
        if (typeof ctx.suspend === "function" && ctx.state !== "closed") {
          this.suspendTimerId = setTimeout(() => {
            this.suspendTimerId = null;
            if (!this.enabled && this.ctx === ctx && ctx.state === "running") {
              void ctx.suspend?.().catch(() => {});
            }
          }, 180);
        }
      }
      return;
    }

    const ctx = this.ensureActive(0);
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(MASTER_GAIN_LEVEL, now, 0.03);
  }

  public play(cue: WonderSoundCue): void {
    if (!Object.hasOwn(CUE_SPECS, cue)) return;
    if (!this.ensureActive()) return;
    const spec = CUE_SPECS[cue];
    if (spec.noise) this.scheduleNoise(...spec.noise);
    for (const tone of spec.tones) this.scheduleTone(...tone);
  }

  public playBeacon(index: number): void {
    if (!this.ensureActive()) return;
    const safeIndex = Number.isFinite(index) ? Math.trunc(index) : 0;
    const clamped = Math.max(0, Math.min(BEACON_SCALE.length - 1, safeIndex));
    const freq = BEACON_SCALE[clamped] ?? 440;
    this.scheduleNoise(880 + clamped * 90, 1.1, 0.22, 0.085);
    this.scheduleTone(freq, 0.72, "triangle", 0.13);
    this.scheduleTone(freq * 2, 0.45, "sine", 0.035, 0.03);
  }

  public playHorn(hornId: string): void {
    if (!this.ensureActive()) return;
    const steps = Object.hasOwn(HORN_VOICES, hornId)
      ? HORN_VOICES[hornId]!
      : HORN_VOICES["horn-gondor"]!;
    for (const tone of steps) this.scheduleTone(...tone);
  }

  public dispose(): void {
    this.clearSuspendTimer();
    this.enabled = false;
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
      this.masterGain = null;
      this.bus = null;
      this.noiseBuffer = null;
    }
  }

  private ensureActive(
    initialGain = MASTER_GAIN_LEVEL,
  ): SoundContextLike<TNode, TBuffer> | null {
    if (!this.enabled) return null;
    if (this.ctx) {
      if (this.ctx.state !== "closed") {
        if (this.ctx.state === "suspended")
          void this.ctx.resume().catch(() => {});
        return this.ctx;
      }
      this.ctx = null;
      this.masterGain = null;
      this.bus = null;
      this.noiseBuffer = null;
    }

    let ctx: SoundContextLike<TNode, TBuffer> | null;
    try {
      ctx = this.createContext();
    } catch {
      return null;
    }
    if (!ctx) return null;

    try {
      const master = ctx.createGain();
      master.gain.value = initialGain;
      master.connect(ctx.destination);

      const warmFilter = ctx.createBiquadFilter();
      warmFilter.type = "lowpass";
      warmFilter.frequency.value = 2800;
      warmFilter.Q.value = 0.7;
      warmFilter.connect(master);

      const buffer = ctx.createBuffer(
        1,
        Math.max(1, Math.round(ctx.sampleRate * 1.2)),
        ctx.sampleRate,
      );
      const samples = buffer.getChannelData(0);
      for (let i = 0; i < samples.length; i++) {
        samples[i] = Math.random() * 2 - 1;
      }

      this.ctx = ctx;
      this.masterGain = master;
      this.bus = warmFilter;
      this.noiseBuffer = buffer;
      if (ctx.state === "suspended") void ctx.resume().catch(() => {});
      return ctx;
    } catch {
      void ctx.close().catch(() => {});
      return null;
    }
  }

  private scheduleTone(
    freq: number,
    durationSec: number,
    type: OscillatorType,
    volume: number,
    delaySec = 0,
    endFreq?: number,
  ): void {
    if (!this.ctx || !this.bus) return;
    const start = this.ctx.currentTime + delaySec;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, endFreq),
        start + durationSec,
      );
    }

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(
      Math.max(0.0005, volume),
      start + Math.min(0.045, durationSec * 0.25),
    );
    gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);

    osc.connect(gain);
    gain.connect(this.bus);
    osc.start(start);
    osc.stop(start + durationSec + 0.04);
  }

  private scheduleNoise(
    freq: number,
    q: number,
    durationSec: number,
    volume: number,
    delaySec = 0,
    endFreq?: number,
  ): void {
    if (!this.ctx || !this.bus || !this.noiseBuffer) return;
    const start = this.ctx.currentTime + delaySec;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(freq, start);
    filter.Q.value = q;
    if (endFreq !== undefined) {
      filter.frequency.exponentialRampToValueAtTime(
        Math.max(40, endFreq),
        start + durationSec,
      );
    }

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(
      Math.max(0.0005, volume),
      start + Math.min(0.04, durationSec * 0.25),
    );
    gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.bus);
    src.start(start);
    src.stop(start + durationSec + 0.04);
  }
}

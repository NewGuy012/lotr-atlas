import type { MapLens, Point, SoundEffectKind } from "../data/types.ts";

interface AmbientZoneWeights {
  shire: number;
  elven: number;
  cavern: number;
  mordor: number;
}

const ZONE_CENTERS = {
  shire: { x: 440, y: 344 },
  rivendell: { x: 725, y: 332 },
  lothlorien: { x: 842, y: 446 },
  havens: { x: 278, y: 342 },
  moria: { x: 774, y: 424 },
  mordor: { x: 1185, y: 736 },
} as const;

function proximity(pt: Point, anchor: Point, radius: number): number {
  const d = Math.hypot(pt.x - anchor.x, pt.y - anchor.y);
  return Math.max(0, 1 - d / radius);
}

export function computeZoneWeights(center: Point): AmbientZoneWeights {
  const shire = Math.max(0.2, proximity(center, ZONE_CENTERS.shire, 260));
  const elven = Math.max(
    proximity(center, ZONE_CENTERS.rivendell, 210),
    proximity(center, ZONE_CENTERS.lothlorien, 180),
    proximity(center, ZONE_CENTERS.havens, 180),
  );
  const cavern = proximity(center, ZONE_CENTERS.moria, 165);
  const mordor = proximity(center, ZONE_CENTERS.mordor, 280);
  return { shire, elven, cavern, mordor };
}

/**
 * Pure Web Audio API soundscape & foley synthesizer.
 * Requires zero external audio assets (strictly CSP-compliant) and stays completely
 * inert until explicitly enabled by the user.
 */
export class MiddleEarthAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private windGain: GainNode | null = null;
  private windFilter: BiquadFilterNode | null = null;
  private droneGain: GainNode | null = null;
  private rumbleGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private chimeTimer: number | null = null;
  private enabled = false;
  private lastCenter: Point = { x: 800, y: 550 };
  private lastLens: MapLens = "parchment";

  public isEnabled(): boolean {
    return this.enabled;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    const AudioCtor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return null;

    if (!this.ctx) {
      const ctx = new AudioCtor();
      this.ctx = ctx;

      const master = ctx.createGain();
      master.gain.value = 0;
      master.connect(ctx.destination);
      this.masterGain = master;

      // Shared 2-second white noise buffer for parchment & wind beds
      const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buf;

      // Soft wind bed
      const windSrc = ctx.createBufferSource();
      windSrc.buffer = buf;
      windSrc.loop = true;
      const windFilter = ctx.createBiquadFilter();
      windFilter.type = "bandpass";
      windFilter.frequency.value = 420;
      windFilter.Q.value = 1.4;
      const windGain = ctx.createGain();
      windGain.gain.value = 0.04;
      windSrc.connect(windFilter);
      windFilter.connect(windGain);
      windGain.connect(master);
      windSrc.start();
      this.windFilter = windFilter;
      this.windGain = windGain;

      // Deep Moria/wraith cavern drone (D2 = 73.42 Hz)
      const droneOsc = ctx.createOscillator();
      droneOsc.type = "triangle";
      droneOsc.frequency.value = 73.42;
      const droneFilter = ctx.createBiquadFilter();
      droneFilter.type = "lowpass";
      droneFilter.frequency.value = 180;
      const droneGain = ctx.createGain();
      droneGain.gain.value = 0.01;
      droneOsc.connect(droneFilter);
      droneFilter.connect(droneGain);
      droneGain.connect(master);
      droneOsc.start();
      this.droneGain = droneGain;

      // Mordor volcanic sub-rumble (D1 = 36.71 Hz)
      const rumbleOsc = ctx.createOscillator();
      rumbleOsc.type = "sawtooth";
      rumbleOsc.frequency.value = 38;
      const rumbleFilter = ctx.createBiquadFilter();
      rumbleFilter.type = "lowpass";
      rumbleFilter.frequency.value = 95;
      const rumbleGain = ctx.createGain();
      rumbleGain.gain.value = 0;
      rumbleOsc.connect(rumbleFilter);
      rumbleFilter.connect(rumbleGain);
      rumbleGain.connect(master);
      rumbleOsc.start();
      this.rumbleGain = rumbleGain;
    }

    return this.ctx;
  }

  public async setEnabled(next: boolean): Promise<void> {
    this.enabled = next;
    if (typeof window === "undefined") return;

    if (!next) {
      if (this.chimeTimer !== null) {
        window.clearInterval(this.chimeTimer);
        this.chimeTimer = null;
      }
      if (this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(0, now, 0.12);
      }
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    if (ctx.state === "suspended") {
      try {
        await ctx.resume();
      } catch {
        // Ignore autoplay restrictions if not inside gesture
      }
    }

    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(0.35, now, 0.25);
    this.updateEnvironment(this.lastCenter, this.lastLens);

    if (this.chimeTimer === null) {
      this.chimeTimer = window.setInterval(() => {
        if (!this.enabled) return;
        this.playAmbientMotif();
      }, 3600);
    }
  }

  public updateEnvironment(center: Point, lens: MapLens): void {
    this.lastCenter = center;
    this.lastLens = lens;
    if (!this.enabled || !this.ctx || !this.windGain || !this.windFilter || !this.droneGain || !this.rumbleGain) {
      return;
    }

    const now = this.ctx.currentTime;
    const weights = computeZoneWeights(center);

    const ringMod = lens === "ring" ? 0.16 : 0;
    const moonMod = lens === "moon" ? 0.04 : 0;

    this.windGain.gain.setTargetAtTime(
      0.03 + weights.shire * 0.03 + weights.elven * 0.02 + ringMod * 0.35,
      now,
      0.45,
    );
    this.windFilter.frequency.setTargetAtTime(
      lens === "ring" ? 680 : lens === "moon" ? 520 : 380 + weights.elven * 140,
      now,
      0.45,
    );
    this.droneGain.gain.setTargetAtTime(
      0.012 + weights.cavern * 0.09 + moonMod + ringMod * 0.65,
      now,
      0.45,
    );
    this.rumbleGain.gain.setTargetAtTime(
      weights.mordor * 0.09 + (lens === "ring" ? 0.05 : 0),
      now,
      0.45,
    );
  }

  private playTone(
    freq: number,
    durationSec: number,
    type: OscillatorType,
    volume: number,
    delaySec = 0,
  ): void {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const start = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.001, volume), start + 0.035);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(start);
    osc.stop(start + durationSec + 0.05);
  }

  private playNoiseBurst(freq: number, q: number, durationSec: number, volume: number): void {
    if (!this.enabled || !this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = freq;
    filter.Q.value = q;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(now);
    src.stop(now + durationSec + 0.04);
  }

  private playAmbientMotif(): void {
    if (!this.enabled || !this.ctx) return;
    const w = computeZoneWeights(this.lastCenter);
    if (this.lastLens === "ring") {
      // Diminished eerie harmonic
      this.playTone(293.66, 2.4, "sine", 0.045, 0);
      this.playTone(415.3, 2.2, "sine", 0.03, 0.35);
      return;
    }
    if (w.elven > 0.3 || this.lastLens === "moon") {
      // Silver D-Dorian harp shimmer
      const notes = [587.33, 659.25, 698.46, 880, 1046.5];
      const pick = notes[Math.floor(Math.random() * notes.length)]!;
      this.playTone(pick, 2.2, "sine", 0.055, 0);
      this.playTone(pick * 1.5, 1.8, "sine", 0.025, 0.25);
    } else if (w.mordor > 0.35) {
      this.playTone(110, 2.0, "triangle", 0.05, 0);
    } else {
      // Gentle Shire pastoral pentatonic
      const notes = [293.66, 329.63, 392.0, 440.0, 587.33];
      const pick = notes[Math.floor(Math.random() * notes.length)]!;
      this.playTone(pick, 1.8, "triangle", 0.045, 0);
    }
  }

  public playSfx(kind: SoundEffectKind, index = 0): void {
    if (!this.enabled) return;
    switch (kind) {
      case "parchment":
        this.playNoiseBurst(1250, 1.8, 0.11, 0.09);
        break;
      case "beacon": {
        const scale = [293.66, 329.63, 349.23, 392.0, 440.0, 523.25, 587.33];
        const freq = scale[Math.max(0, Math.min(scale.length - 1, index))] ?? 440;
        this.playNoiseBurst(750, 0.9, 0.26, 0.12);
        this.playTone(freq, 0.85, "triangle", 0.14);
        break;
      }
      case "rohan-horn":
        this.playTone(220, 1.15, "sawtooth", 0.065, 0);
        this.playTone(329.63, 1.3, "triangle", 0.14, 0.12);
        this.playTone(440, 1.5, "triangle", 0.14, 0.28);
        break;
      case "volcano":
        this.playNoiseBurst(160, 0.7, 1.2, 0.25);
        this.playTone(55, 1.1, "sawtooth", 0.12, 0);
        break;
      case "ship":
        this.playTone(392, 1.4, "sine", 0.09, 0);
        this.playTone(587.33, 1.6, "sine", 0.07, 0.18);
        this.playTone(783.99, 1.8, "sine", 0.05, 0.36);
        break;
      case "eagles":
        this.playTone(659.25, 0.6, "sine", 0.08, 0);
        this.playTone(880, 0.9, "sine", 0.08, 0.16);
        break;
      case "compass":
        this.playTone(523.25, 0.28, "triangle", 0.09, 0);
        this.playTone(659.25, 0.35, "triangle", 0.09, 0.09);
        break;
      case "smoke":
        this.playTone(440, 0.35, "sine", 0.05, 0);
        break;
      case "durin-open":
        [293.66, 369.99, 440, 587.33, 739.99, 880].forEach((f, i) =>
          this.playTone(f, 1.2, "sine", 0.09, i * 0.1),
        );
        break;
      case "riddle-correct":
        this.playTone(440, 0.4, "triangle", 0.11, 0);
        this.playTone(554.37, 0.55, "triangle", 0.11, 0.11);
        break;
      case "riddle-wrong":
        this.playTone(196, 0.35, "sawtooth", 0.06, 0);
        this.playTone(174.61, 0.45, "sawtooth", 0.06, 0.12);
        break;
      case "quest-choice":
        this.playNoiseBurst(900, 1.5, 0.09, 0.08);
        this.playTone(392, 0.45, "triangle", 0.08, 0);
        break;
      case "ending-victory":
        [293.66, 369.99, 440, 587.33].forEach((f, i) =>
          this.playTone(f, 1.5, "triangle", 0.11, i * 0.14),
        );
        break;
      case "ending-shadow":
        [146.83, 138.59, 110].forEach((f, i) =>
          this.playTone(f, 1.4, "sawtooth", 0.07, i * 0.2),
        );
        break;
      case "tactic-phase":
        this.playNoiseBurst(520, 1.2, 0.14, 0.1);
        this.playTone(196, 0.48, "triangle", 0.1, 0);
        this.playTone(293.66, 0.55, "triangle", 0.09, 0.08);
        break;
      case "palantir-gaze":
        this.playTone(392.0, 1.35, "sine", 0.08, 0);
        this.playTone(587.33, 1.45, "sine", 0.06, 0.14);
        this.playTone(783.99, 1.6, "sine", 0.04, 0.28);
        break;
      case "palantir-eye":
        this.playNoiseBurst(260, 0.9, 0.85, 0.18);
        this.playTone(110, 1.1, "sawtooth", 0.09, 0);
        this.playTone(155.56, 1.25, "sawtooth", 0.07, 0.08);
        break;
      case "morgul-beam":
        this.playNoiseBurst(340, 2.2, 0.95, 0.14);
        this.playTone(146.83, 1.4, "sine", 0.09, 0);
        this.playTone(219.0, 1.5, "triangle", 0.07, 0.14);
        break;
      case "mallorn-leaves":
        [587.33, 659.25, 783.99, 880, 1046.5].forEach((f, i) =>
          this.playTone(f, 1.1, "sine", 0.06, i * 0.09),
        );
        break;
      case "ent-flood":
        this.playNoiseBurst(290, 0.65, 1.4, 0.2);
        this.playTone(65.41, 1.3, "triangle", 0.11, 0);
        this.playTone(98.0, 1.1, "triangle", 0.07, 0.12);
        break;
      case "smaug-smoke":
        this.playNoiseBurst(220, 0.8, 1.05, 0.19);
        this.playTone(73.42, 1.2, "sawtooth", 0.09, 0);
        this.playTone(110.0, 1.0, "sawtooth", 0.06, 0.15);
        break;
      case "battle-order":
        this.playNoiseBurst(420, 1.4, 0.08, 0.075);
        this.playTone(146.83, 0.16, "triangle", 0.09, 0);
        break;
      case "sword-clash":
        this.playNoiseBurst(2100, 1.9, 0.09, 0.055);
        this.playTone(880, 0.09, "triangle", 0.04, 0);
        break;
      case "bow-volley":
        this.playNoiseBurst(1650, 2.4, 0.12, 0.045);
        break;
      case "gate-impact":
        this.playNoiseBurst(140, 0.75, 0.22, 0.14);
        this.playTone(65.41, 0.25, "sawtooth", 0.085, 0);
        break;
    }
  }

  public dispose(): void {
    if (typeof window !== "undefined" && this.chimeTimer !== null) {
      window.clearInterval(this.chimeTimer);
      this.chimeTimer = null;
    }
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}

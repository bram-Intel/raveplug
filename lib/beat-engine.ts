"use client";

/**
 * Rave Plug Original Afrobeats / Amapiano Log-Drum Pulse Engine (114 BPM)
 * - 100% original procedural Web Audio API synthesis (royalty-free, zero audio downloads)
 * - Always provides a tight 114 BPM Afrobeats visual beat clock while muted
 * - When enabled, plays an authentic Lagos Afro-rave groove:
 *   warm Afro kick, 3-3-2 wooden rimshot/clave, swinging shekere shakers,
 *   syncopated Amapiano log-drum bassline, and lush Dm9 electric-piano stabs.
 */

export interface BeatEnergy {
  /** Low-end kick + log-drum punch (0..1) */
  bass: number;
  /** Mid-range rimshot + chord bounce (0..1) */
  mid: number;
  /** High-end shaker shimmer (0..1) */
  high: number;
  /** Current quarter-note beat phase (0..1) */
  phase: number;
  /** Current 16th-note step in 2-bar loop (0..31) */
  step: number;
  /** Whether real Web Audio sound is playing */
  audioActive: boolean;
}

const BPM = 114;
const BEAT_SEC = 60 / BPM;
const STEP_SEC = BEAT_SEC / 4; // 16th note
const LOOP_STEPS = 32; // 2-bar Afrobeats phrase

class RaveAfroBeatEngine {
  private ctx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private freqData: Uint8Array | null = null;
  private isPlaying = false;
  private schedulerTimer: number | null = null;
  private nextNoteTime = 0;
  private currentStep = 0;
  private listeners = new Set<(playing: boolean) => void>();

  public subscribe(fn: (playing: boolean) => void): () => void {
    this.listeners.add(fn);
    fn(this.isPlaying);
    return () => this.listeners.delete(fn);
  }

  private emit() {
    this.listeners.forEach((fn) => fn(this.isPlaying));
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }

  public async toggleAudio(): Promise<boolean> {
    if (this.isPlaying) {
      this.stopAudio();
      return false;
    }
    await this.startAudio();
    return this.isPlaying;
  }

  public async startAudio(): Promise<void> {
    if (typeof window === "undefined") return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();

      // Pre-generate shared noise buffer for shakers & woody rim clicks (zero GC per step)
      const bufLen = Math.floor(this.ctx.sampleRate * 0.12);
      this.noiseBuffer = this.ctx.createBuffer(1, bufLen, this.ctx.sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufLen; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 128;
      this.analyser.smoothingTimeConstant = 0.72;
      this.freqData = new Uint8Array(this.analyser.frequencyBinCount);

      // Gentle master limiter/compressor feel via soft gain
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.28;
      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
    }

    if (this.ctx.state === "suspended") {
      await this.ctx.resume();
    }

    if (this.isPlaying) return;
    this.isPlaying = true;
    this.currentStep = 0;
    this.nextNoteTime = this.ctx.currentTime + 0.04;

    this.schedulerTimer = window.setInterval(() => this.schedule(), 25);
    this.emit();
  }

  public stopAudio(): void {
    if (this.schedulerTimer !== null) {
      window.clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    this.isPlaying = false;
    if (this.ctx && this.ctx.state === "running") {
      void this.ctx.suspend();
    }
    this.emit();
  }

  private schedule() {
    if (!this.ctx || !this.masterGain) return;
    while (this.nextNoteTime < this.ctx.currentTime + 0.12) {
      // Subtle Afrobeats pocket swing on odd 16th-note subdivisions
      const swingOffset = this.currentStep % 2 === 1 ? 0.015 : 0;
      this.triggerStep(this.currentStep, this.nextNoteTime + swingOffset);
      this.nextNoteTime += STEP_SEC;
      this.currentStep = (this.currentStep + 1) % LOOP_STEPS;
    }
  }

  private triggerStep(step: number, time: number) {
    if (!this.ctx || !this.masterGain) return;
    const localStep = step % 16;

    // 1. Warm Afro-Rave Kick (4-on-the-floor + syncopated ghost pickup)
    if (localStep % 4 === 0 || step === 14 || step === 30) {
      const isGhost = step === 14 || step === 30;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(isGhost ? 115 : 138, time);
      osc.frequency.exponentialRampToValueAtTime(44, time + 0.095);

      gain.gain.setValueAtTime(isGhost ? 0.45 : 0.9, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + (isGhost ? 0.14 : 0.24));

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(time);
      osc.stop(time + 0.26);
    }

    // 2. Classic Nigerian Afrobeats Wooden Rimshot / Clave (3-3-2 bounce)
    if (
      localStep === 3 ||
      localStep === 6 ||
      localStep === 11 ||
      localStep === 14
    ) {
      // Woody pitched knock
      const osc = this.ctx.createOscillator();
      const oscGain = this.ctx.createGain();
      osc.type = "triangle";
      const accent = localStep === 3 || localStep === 11;
      osc.frequency.setValueAtTime(accent ? 760 : 620, time);
      osc.frequency.exponentialRampToValueAtTime(290, time + 0.032);

      oscGain.gain.setValueAtTime(accent ? 0.26 : 0.18, time);
      oscGain.gain.exponentialRampToValueAtTime(0.001, time + 0.048);

      osc.connect(oscGain);
      oscGain.connect(this.masterGain);
      osc.start(time);
      osc.stop(time + 0.055);

      // Crisp stick transient click
      if (this.noiseBuffer) {
        const noise = this.ctx.createBufferSource();
        noise.buffer = this.noiseBuffer;
        const bp = this.ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.setValueAtTime(2200, time);
        bp.Q.value = 3.2;

        const nGain = this.ctx.createGain();
        nGain.gain.setValueAtTime(accent ? 0.22 : 0.13, time);
        nGain.gain.exponentialRampToValueAtTime(0.001, time + 0.032);

        noise.connect(bp);
        bp.connect(nGain);
        nGain.connect(this.masterGain);
        noise.start(time);
        noise.stop(time + 0.04);
      }
    }

    // 3. Continuous Lagos Shekere / Cabasa Shaker Pocket
    if (this.noiseBuffer) {
      const shakerPattern = [0.06, 0.03, 0.11, 0.045];
      const amp = shakerPattern[localStep % 4];
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;

      const hp = this.ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.setValueAtTime(6200, time);

      const bp = this.ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(localStep % 4 === 2 ? 9200 : 7600, time);
      bp.Q.value = 1.4;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(amp, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.045);

      noise.connect(hp);
      hp.connect(bp);
      bp.connect(gain);
      gain.connect(this.masterGain);
      noise.start(time);
      noise.stop(time + 0.05);
    }

    // 4. Signature Amapiano / Afro-Rave Log-Drum Bassline (D minor pentatonic)
    const logDrumNotes: Record<number, { f: number; dur: number; vel: number }> = {
      0: { f: 73.42, dur: 0.22, vel: 0.55 }, // D2
      6: { f: 73.42, dur: 0.18, vel: 0.48 }, // D2
      10: { f: 87.31, dur: 0.18, vel: 0.58 }, // F2
      13: { f: 98.0, dur: 0.14, vel: 0.52 }, // G2
      15: { f: 87.31, dur: 0.14, vel: 0.44 }, // F2
      16: { f: 58.27, dur: 0.24, vel: 0.56 }, // Bb1
      22: { f: 65.41, dur: 0.18, vel: 0.5 }, // C2
      26: { f: 73.42, dur: 0.16, vel: 0.6 }, // D2
      28: { f: 98.0, dur: 0.13, vel: 0.54 }, // G2
      30: { f: 87.31, dur: 0.14, vel: 0.58 }, // F2
      31: { f: 65.41, dur: 0.12, vel: 0.46 }, // C2
    };
    const logHit = logDrumNotes[step];
    if (logHit) {
      // Sub body
      const body = this.ctx.createOscillator();
      const bodyGain = this.ctx.createGain();
      body.type = "sine";
      body.frequency.setValueAtTime(logHit.f * 2.1, time);
      body.frequency.exponentialRampToValueAtTime(logHit.f, time + 0.042);

      bodyGain.gain.setValueAtTime(logHit.vel, time);
      bodyGain.gain.exponentialRampToValueAtTime(0.001, time + logHit.dur);

      body.connect(bodyGain);
      bodyGain.connect(this.masterGain);
      body.start(time);
      body.stop(time + logHit.dur + 0.02);

      // Woody overtone knock (gives the iconic hollow log-drum timbre)
      const knock = this.ctx.createOscillator();
      const knockFilter = this.ctx.createBiquadFilter();
      const knockGain = this.ctx.createGain();
      knock.type = "triangle";
      knock.frequency.setValueAtTime(logHit.f * 4.0, time);
      knock.frequency.exponentialRampToValueAtTime(logHit.f * 1.5, time + 0.035);

      knockFilter.type = "lowpass";
      knockFilter.frequency.setValueAtTime(680, time);

      knockGain.gain.setValueAtTime(logHit.vel * 0.45, time);
      knockGain.gain.exponentialRampToValueAtTime(0.001, time + 0.075);

      knock.connect(knockFilter);
      knockFilter.connect(knockGain);
      knockGain.connect(this.masterGain);
      knock.start(time);
      knock.stop(time + 0.085);
    }

    // 5. Lush Warm Afrobeats Electric-Piano / Rhodes Chord Stabs (Dm9 -> Bbmaj7 -> Gm7 -> Am7)
    const chords: Record<number, number[]> = {
      0: [293.66, 349.23, 440.0, 523.25], // Dm7
      6: [293.66, 349.23, 440.0, 523.25], // Dm7 offbeat bounce
      16: [233.08, 293.66, 349.23, 440.0], // Bbmaj7
      22: [261.63, 329.63, 392.0, 493.88], // Cmaj7
      28: [220.0, 261.63, 329.63, 392.0], // Am7 turnaround
    };
    const chord = chords[step];
    if (chord) {
      chord.forEach((freq) => {
        if (!this.ctx || !this.masterGain) return;
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, time);

        filter.type = "lowpass";
        filter.frequency.setValueAtTime(1150, time);
        filter.frequency.exponentialRampToValueAtTime(380, time + 0.36);

        gain.gain.setValueAtTime(0.042, time);
        gain.gain.exponentialRampToValueAtTime(0.0008, time + 0.42);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);
        osc.start(time);
        osc.stop(time + 0.45);
      });
    }
  }

  public getBeatEnergy(nowMs: number = performance.now()): BeatEnergy {
    const sec = nowMs / 1000;
    const beatPos = sec / BEAT_SEC;
    const phase = beatPos - Math.floor(beatPos);
    const step = Math.floor((sec / STEP_SEC) % LOOP_STEPS);
    const localStep = step % 16;

    // Visual Afrobeats bounce envelope (kick + 3-3-2 rimshot syncopation + shaker pulse)
    const simBass = Math.pow(1 - phase, 3.0);
    const isRimStep =
      localStep === 3 || localStep === 6 || localStep === 11 || localStep === 14;
    const simMid = isRimStep
      ? 0.82
      : 0.3 + 0.45 * Math.pow(Math.abs(Math.sin(beatPos * Math.PI * 1.5)), 2);
    const offbeatPhase = (phase + 0.5) % 1;
    const simHigh = Math.pow(1 - offbeatPhase, 3.6);

    if (this.isPlaying && this.analyser && this.freqData) {
      this.analyser.getByteFrequencyData(this.freqData);
      let bassSum = 0;
      let midSum = 0;
      let highSum = 0;
      for (let i = 0; i < 6; i++) bassSum += this.freqData[i];
      for (let i = 6; i < 24; i++) midSum += this.freqData[i];
      for (let i = 24; i < 52; i++) highSum += this.freqData[i];

      const realBass = Math.min(1, bassSum / (6 * 210));
      const realMid = Math.min(1, midSum / (18 * 155));
      const realHigh = Math.min(1, highSum / (28 * 130));

      return {
        bass: Math.max(realBass, simBass * 0.4),
        mid: Math.max(realMid, simMid * 0.35),
        high: Math.max(realHigh, simHigh * 0.35),
        phase,
        step,
        audioActive: true,
      };
    }

    return {
      bass: simBass,
      mid: simMid,
      high: simHigh,
      phase,
      step,
      audioActive: false,
    };
  }
}

export const beatEngine = new RaveAfroBeatEngine();

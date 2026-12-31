import { INTRO_CONFIG } from "./introConfig";

export type IntroSoundKey = keyof typeof INTRO_CONFIG.audioUrls;

/**
 * Self-contained cinematic Web Audio API sound engine.
 * - Preloads optional custom MP3/WAV files from `/intro/audio/*`.
 * - Synthesizes crisp, authentic theatre foley automatically for any missing file.
 * - Handles browser autoplay restrictions gracefully: returns `false` when blocked
 *   so the UI can show "Tap for sound" and join playback seamlessly mid-timeline.
 */
export class IntroAudioEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private buffers: Partial<Record<IntroSoundKey, AudioBuffer>> = {};
  private muted = false;
  private unlocked = false;
  private destroyed = false;

  async init(): Promise<boolean> {
    if (typeof window === "undefined" || this.destroyed) return false;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return false;

      this.ctx = new AudioCtx();
      this.noiseBuffer = this.createNoiseBuffer(this.ctx, 1.4);

      // Fire-and-forget optional audio file loads so startup never blocks
      void this.preloadOptionalBuffers();

      if (this.ctx.state === "suspended") {
        await Promise.race([
          this.ctx.resume().catch(() => {}),
          new Promise<void>((r) => window.setTimeout(r, 180)),
        ]);
      }

      this.unlocked = this.ctx.state === "running";
      return this.unlocked;
    } catch {
      this.unlocked = false;
      return false;
    }
  }

  async unlockAndResume(): Promise<boolean> {
    if (!this.ctx || this.destroyed) {
      return this.init();
    }
    try {
      if (this.ctx.state === "suspended") {
        await this.ctx.resume();
      }
      this.muted = false;
      this.unlocked = this.ctx.state === "running";
      return this.unlocked;
    } catch {
      return false;
    }
  }

  isRunning(): boolean {
    return !this.muted && this.unlocked && this.ctx?.state === "running";
  }

  private async preloadOptionalBuffers(): Promise<void> {
    if (!this.ctx || !INTRO_CONFIG.useCustomAudio) return;
    const entries = Object.entries(INTRO_CONFIG.audioUrls) as [IntroSoundKey, string][];
    await Promise.all(
      entries.map(async ([key, url]) => {
        try {
          const res = await fetch(url, { cache: "force-cache" });
          if (!res.ok) return;
          const arr = await res.arrayBuffer();
          if (this.destroyed || !this.ctx) return;
          const decoded = await this.ctx.decodeAudioData(arr);
          if (!this.destroyed) {
            this.buffers[key] = decoded;
          }
        } catch {
          // Silently use synthesized Web Audio fallback when `/intro/audio/*.mp3` isn't provided
        }
      })
    );
  }

  private createNoiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  private playBuffer(key: IntroSoundKey, volume = 0.55, playbackRate = 1): boolean {
    if (!this.ctx || !this.isRunning()) return false;
    const buf = this.buffers[key];
    if (!buf) return false;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = playbackRate;
    const gain = this.ctx.createGain();
    gain.gain.value = volume;
    src.connect(gain);
    gain.connect(this.ctx.destination);
    src.start();
    return true;
  }

  /** Scene 1: Sweeping metallic Fruit-Ninja gold blade slash */
  playSlash(): void {
    if (!this.ctx || !this.isRunning()) return;
    if (this.playBuffer("slash", 0.55)) return;

    const now = this.ctx.currentTime;
    // Air slice whoosh
    if (this.noiseBuffer) {
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(620, now);
      filter.frequency.exponentialRampToValueAtTime(3400, now + 0.16);
      filter.frequency.exponentialRampToValueAtTime(380, now + 0.52);
      filter.Q.value = 1.6;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.32, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.56);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      noise.start(now);
      noise.stop(now + 0.6);
    }

    // Metallic blade glint harmonic
    const osc = this.ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(1650, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.34);
    const oGain = this.ctx.createGain();
    oGain.gain.setValueAtTime(0.001, now);
    oGain.gain.linearRampToValueAtTime(0.11, now + 0.04);
    oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
    osc.connect(oGain);
    oGain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.38);
  }

  /** Scene 2: Heavy cinematic bass thud when the search bar slams into dead center */
  playImpact(): void {
    if (!this.ctx || !this.isRunning()) return;
    const now = this.ctx.currentTime;
    const sub = this.ctx.createOscillator();
    sub.type = "sine";
    sub.frequency.setValueAtTime(125, now);
    sub.frequency.exponentialRampToValueAtTime(38, now + 0.34);
    const sg = this.ctx.createGain();
    sg.gain.setValueAtTime(0.001, now);
    sg.gain.linearRampToValueAtTime(0.36, now + 0.015);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
    sub.connect(sg);
    sg.connect(this.ctx.destination);
    sub.start(now);
    sub.stop(now + 0.45);

    if (this.noiseBuffer) {
      const n = this.ctx.createBufferSource();
      n.buffer = this.noiseBuffer;
      const lp = this.ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(480, now);
      lp.frequency.exponentialRampToValueAtTime(120, now + 0.24);
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.22, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      n.connect(lp);
      lp.connect(ng);
      ng.connect(this.ctx.destination);
      n.start(now);
      n.stop(now + 0.3);
    }
  }

  /** Scene 3: Realistic two-stage mechanical keyboard press + bottom-out click */
  playKey(charIndex = 0): void {
    if (!this.ctx || !this.isRunning()) return;
    const rate = 0.92 + ((charIndex * 37) % 15) * 0.011;
    if (this.playBuffer("key", 0.42, rate)) return;

    const now = this.ctx.currentTime;
    const jitter = ((charIndex * 43) % 11) - 5;

    // 1. Keycap plastic click transient (bandpass burst)
    if (this.noiseBuffer) {
      const n1 = this.ctx.createBufferSource();
      n1.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 3100 + jitter * 120;
      bp.Q.value = 2.6;
      const g1 = this.ctx.createGain();
      g1.gain.setValueAtTime(0.2, now);
      g1.gain.exponentialRampToValueAtTime(0.001, now + 0.024);
      n1.connect(bp);
      bp.connect(g1);
      g1.connect(this.ctx.destination);
      n1.start(now);
      n1.stop(now + 0.03);

      // 2. Subtle switch release tick ~28ms later for genuine mechanical feel
      const n2 = this.ctx.createBufferSource();
      n2.buffer = this.noiseBuffer;
      const hp = this.ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 2100 + jitter * 80;
      const g2 = this.ctx.createGain();
      g2.gain.setValueAtTime(0.085, now + 0.026);
      g2.gain.exponentialRampToValueAtTime(0.001, now + 0.048);
      n2.connect(hp);
      hp.connect(g2);
      g2.connect(this.ctx.destination);
      n2.start(now + 0.026);
      n2.stop(now + 0.055);
    }

    // 3. Desk/housing resonant low thock
    const body = this.ctx.createOscillator();
    body.type = "triangle";
    const base = 165 + jitter * 7;
    body.frequency.setValueAtTime(base * 1.9, now);
    body.frequency.exponentialRampToValueAtTime(base * 0.52, now + 0.04);
    const bg = this.ctx.createGain();
    bg.gain.setValueAtTime(0.18, now);
    bg.gain.exponentialRampToValueAtTime(0.001, now + 0.052);
    body.connect(bg);
    bg.connect(this.ctx.destination);
    body.start(now);
    body.stop(now + 0.058);
  }

  /** Scene 4: Deeper Enter press click + subtle golden sparkle chime */
  playEnter(): void {
    if (!this.ctx || !this.isRunning()) return;
    if (this.playBuffer("enter", 0.55)) return;

    const now = this.ctx.currentTime;
    // Key press thud
    const thud = this.ctx.createOscillator();
    thud.type = "sine";
    thud.frequency.setValueAtTime(190, now);
    thud.frequency.exponentialRampToValueAtTime(58, now + 0.11);
    const tg = this.ctx.createGain();
    tg.gain.setValueAtTime(0.28, now);
    tg.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    thud.connect(tg);
    tg.connect(this.ctx.destination);
    thud.start(now);
    thud.stop(now + 0.14);

    // Subtle warm flash bell
    const chime = this.ctx.createOscillator();
    chime.type = "sine";
    chime.frequency.setValueAtTime(1046.5, now + 0.02);
    const cg = this.ctx.createGain();
    cg.gain.setValueAtTime(0.001, now + 0.02);
    cg.gain.linearRampToValueAtTime(0.11, now + 0.045);
    cg.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
    chime.connect(cg);
    cg.connect(this.ctx.destination);
    chime.start(now + 0.02);
    chime.stop(now + 0.44);
  }

  /** Scene 6: Classic 35mm cinema countdown leader beep (3 -> 2 -> 1) */
  playBeep(freq = 980): void {
    if (!this.ctx || !this.isRunning()) return;
    if (this.playBuffer("beep", 0.38, freq / 980)) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.13, now + 0.012);
    g.gain.setValueAtTime(0.12, now + 0.11);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  /** Scene 7: Vintage camera/projector shutter "tuk" synced to every photo change */
  playShutter(intensity = 1): void {
    if (!this.ctx || !this.isRunning()) return;
    const clamped = Math.max(0.35, Math.min(1.25, intensity));
    if (this.playBuffer("shutter", 0.34 * clamped, 0.92 + clamped * 0.12)) return;

    const now = this.ctx.currentTime;
    // Wooden projector gate body "tuk"
    const body = this.ctx.createOscillator();
    body.type = "triangle";
    body.frequency.setValueAtTime(220 * (0.9 + clamped * 0.08), now);
    body.frequency.exponentialRampToValueAtTime(72, now + 0.055);
    const bg = this.ctx.createGain();
    bg.gain.setValueAtTime(0.18 * clamped, now);
    bg.gain.exponentialRampToValueAtTime(0.001, now + 0.068);
    body.connect(bg);
    bg.connect(this.ctx.destination);
    body.start(now);
    body.stop(now + 0.075);

    // Crisp mechanical shutter click
    if (this.noiseBuffer) {
      const n = this.ctx.createBufferSource();
      n.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 1850;
      bp.Q.value = 2.2;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.15 * clamped, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.032);
      n.connect(bp);
      bp.connect(ng);
      ng.connect(this.ctx.destination);
      n.start(now);
      n.stop(now + 0.038);
    }
  }

  /** Scene 9 / 11: Soft velvet theatre curtain whoosh */
  playCurtain(): void {
    if (!this.ctx || !this.isRunning()) return;
    if (this.playBuffer("curtain", 0.42)) return;
    if (!this.noiseBuffer) return;

    const now = this.ctx.currentTime;
    const n = this.ctx.createBufferSource();
    n.buffer = this.noiseBuffer;
    const lp = this.ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(260, now);
    lp.frequency.linearRampToValueAtTime(760, now + 0.28);
    lp.frequency.exponentialRampToValueAtTime(180, now + 0.72);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.22, now + 0.16);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.78);
    n.connect(lp);
    lp.connect(g);
    g.connect(this.ctx.destination);
    n.start(now);
    n.stop(now + 0.82);
  }

  /** Subtle warm swelling chord for "The Legacy Returns..." & title reveal */
  playLegacyChord(): void {
    if (!this.ctx || !this.isRunning()) return;
    const now = this.ctx.currentTime;
    const freqs = [220, 277.18, 329.63, 440];
    freqs.forEach((f, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      osc.type = idx % 2 === 0 ? "triangle" : "sine";
      osc.frequency.setValueAtTime(f, now);
      const lp = this.ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 920;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.032, now + 0.45);
      g.gain.exponentialRampToValueAtTime(0.001, now + 1.9);
      osc.connect(lp);
      lp.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 1.95);
    });
  }

  dispose(): void {
    this.destroyed = true;
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}

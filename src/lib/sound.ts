"use client";

let audioCtx: AudioContext | null = null;
let doomsdayAudio: HTMLAudioElement | null = null;
let doomsdayPrimed = false;
let doomsdayMissing = false;
let doomsdayPlaying = false;

const DOOMSDAY_SRC = "/assets/doomsday-clock.mp3";

function getDoomsdayAudio(): HTMLAudioElement | null {
  if (typeof window === "undefined" || doomsdayMissing) return null;
  if (!doomsdayAudio) {
    doomsdayAudio = new window.Audio(DOOMSDAY_SRC);
    doomsdayAudio.loop = true;
    doomsdayAudio.preload = "auto";
    doomsdayAudio.volume = 0.72;
    doomsdayAudio.addEventListener("error", () => {
      doomsdayMissing = true;
      doomsdayPlaying = false;
    });
  }
  return doomsdayAudio;
}

function getContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioContextClass =
    window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === "suspended") {
    void audioCtx.resume();
  }
  return audioCtx;
}

/**
 * Plays a gentle synthesized bronze temple bell shimmer + soft parchment rustle
 * purely via Web Audio API — zero external MP3 downloads, off by default.
 */
export function playScrollOpenChime(): void {
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  // Soft parchment whoosh (bandpass filtered noise envelope)
  const duration = 0.72;
  const bufferSize = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(1100, now);
  filter.frequency.exponentialRampToValueAtTime(420, now + duration);
  filter.Q.value = 1.6;

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.001, now);
  noiseGain.gain.linearRampToValueAtTime(0.055, now + 0.14);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  noise.connect(filter).connect(noiseGain).connect(ctx.destination);
  noise.start(now);

  // Subtle Coastal temple bell overtones (D5 + A5 + F#6 gentle harmonic ring)
  const partials = [
    { freq: 587.33, peak: 0.06, decay: 2.2 },
    { freq: 880.0, peak: 0.025, decay: 1.5 },
    { freq: 1479.98, peak: 0.015, decay: 0.9 },
  ];

  for (const p of partials) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(p.freq, now + 0.06);
    gain.gain.setValueAtTime(0.0001, now + 0.06);
    gain.gain.linearRampToValueAtTime(p.peak, now + 0.09);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06 + p.decay);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now + 0.06);
    osc.stop(now + 0.08 + p.decay);
  }
}

/**
 * Synchronously unlocks the shared persistent Web Audio context inside a user gesture
 * so later timers (like the Doomsday second-by-second clock tick) play automatically.
 */
export function unlockSharedAudio(): void {
  getContext();
  // Prime the singleton Doomsday MP3 element inside the user gesture so iOS/Android Safari
  // allows programmatic playback right when the Coming Soon countdown timer appears.
  const el = getDoomsdayAudio();
  if (el && !doomsdayPrimed && !doomsdayPlaying) {
    doomsdayPrimed = true;
    const prevVol = el.volume;
    el.muted = true;
    void el
      .play()
      .then(() => {
        if (!doomsdayPlaying) {
          el.pause();
          el.currentTime = 0;
        }
      })
      .catch(() => {
        doomsdayPrimed = false;
      })
      .finally(() => {
        el.muted = false;
        el.volume = prevVol;
      });
  }
}

export async function startDoomsdayLoop(): Promise<boolean> {
  const el = getDoomsdayAudio();
  if (!el || doomsdayMissing) return false;
  doomsdayPlaying = true;
  el.loop = true;
  el.muted = false;
  el.volume = 0.72;
  try {
    await el.play();
    return true;
  } catch {
    doomsdayPlaying = false;
    return false;
  }
}

export function stopDoomsdayLoop(): void {
  doomsdayPlaying = false;
  if (doomsdayAudio) {
    doomsdayAudio.pause();
  }
}

export function isDoomsdayAudioMissing(): boolean {
  return doomsdayMissing;
}

export function isSharedAudioRunning(): boolean {
  return (
    doomsdayPlaying ||
    (audioCtx !== null && audioCtx.state === "running")
  );
}

/**
 * Heavy cinematic chronometer clock tick-tock (Avengers: Doomsday countdown style).
 * Alternates slightly between even ("tick") and odd ("tock") seconds with a subtle
 * resonant metallic escapement click and faint deep sub-pulse.
 */
export function playDoomsdayTick(second: number): void {
  if (!audioCtx || audioCtx.state !== "running") return;
  const ctx = audioCtx;
  const now = ctx.currentTime;
  const isEven = second % 2 === 0;

  // 1. Sharp metallic watch/escapement tick transient
  const clickOsc = ctx.createOscillator();
  clickOsc.type = "triangle";
  const fStart = isEven ? 3450 : 2720;
  clickOsc.frequency.setValueAtTime(fStart, now);
  clickOsc.frequency.exponentialRampToValueAtTime(isEven ? 780 : 620, now + 0.022);
  const clickGain = ctx.createGain();
  clickGain.gain.setValueAtTime(0.001, now);
  clickGain.gain.linearRampToValueAtTime(isEven ? 0.14 : 0.115, now + 0.002);
  clickGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.036);
  clickOsc.connect(clickGain).connect(ctx.destination);
  clickOsc.start(now);
  clickOsc.stop(now + 0.04);

  // 2. Crisp micro mechanical rattle burst
  const len = Math.floor(ctx.sampleRate * 0.018);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  }
  const n = ctx.createBufferSource();
  n.buffer = buf;
  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = isEven ? 4200 : 3300;
  bp.Q.value = 3.2;
  const ng = ctx.createGain();
  ng.gain.setValueAtTime(0.11, now);
  ng.gain.exponentialRampToValueAtTime(0.001, now + 0.018);
  n.connect(bp).connect(ng).connect(ctx.destination);
  n.start(now);
  n.stop(now + 0.02);

  // 3. Subtle ominous Doomsday low resonance pulse
  const sub = ctx.createOscillator();
  sub.type = "sine";
  sub.frequency.setValueAtTime(isEven ? 74 : 66, now);
  sub.frequency.exponentialRampToValueAtTime(42, now + 0.14);
  const sg = ctx.createGain();
  sg.gain.setValueAtTime(0.001, now);
  sg.gain.linearRampToValueAtTime(0.055, now + 0.008);
  sg.gain.exponentialRampToValueAtTime(0.0008, now + 0.16);
  sub.connect(sg).connect(ctx.destination);
  sub.start(now);
  sub.stop(now + 0.18);
}

/** Light wax-seal tap click */
export function playSealTap(): void {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(190, now);
  osc.frequency.exponentialRampToValueAtTime(75, now + 0.09);
  gain.gain.setValueAtTime(0.09, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.12);
}

"use client";

let audioCtx: AudioContext | null = null;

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

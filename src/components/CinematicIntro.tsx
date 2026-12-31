"use client";

import React, { useEffect, useRef, useState } from "react";
import { VolumeX, FastForward, Keyboard, Play } from "lucide-react";
import {
  INTRO_CONFIG,
  PHOTO_REEL_CUES,
  getTypedLength,
} from "@/lib/introConfig";
import { IntroAudioEngine } from "@/lib/introAudio";
import { unlockSharedAudio } from "@/lib/sound";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  color: string;
  phase: number;
  bokeh: boolean;
}

const GOLD_PALETTE = ["#FFF7DB", "#FFE4A6", "#F2B65A", "#DE9540", "#C97524"];

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function easeOutCubic(p: number): number {
  const c = clamp01(p);
  return 1 - Math.pow(1 - c, 3);
}

function easeInOutCubic(p: number): number {
  const c = clamp01(p);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function easeOutQuart(p: number): number {
  const c = clamp01(p);
  return 1 - Math.pow(1 - c, 4);
}

/**
 * Ultra-smooth, pre-decoded 21s movie-theatre intro matching the website's exact
 * maroon & gold Coastal Karnataka palette and storyboard:
 * - Holds cleanly on a velvet frame until ALL plates & photos finish decoding (zero stutter / jump at t=0!)
 * - Mounts all 5 photo reel <img> layers simultaneously (toggles opacity only — zero src-swap flicker!)
 * - Shows a REAL vintage rectangular 35mm cinema photo frame during Scene 7 (not a circle!)
 * - Smoothly glides a full-width golden curved 35mm film strip scroll during Scene 8
 * - Hands off seamlessly via closing/opening red velvet curtains onto the existing sealed scroll.
 */
export function CinematicIntro({
  onRevealBehind,
  onComplete,
}: {
  onRevealBehind: () => void;
  onComplete: () => void;
}) {
  const [assetsReady, setAssetsReady] = useState(false);
  const [started, setStarted] = useState(false);
  const [typedLen, setTypedLen] = useState(0);
  const [countdownDigit, setCountdownDigit] = useState<number>(3);
  const [activePhotoIdx, setActivePhotoIdx] = useState<number>(0);
  const [audioBlocked, setAudioBlocked] = useState(false);
  const [soundReady, setSoundReady] = useState(false);
  const [maroonBgBroken, setMaroonBgBroken] = useState(false);
  const [projectorBroken, setProjectorBroken] = useState(false);
  const [screenTexBroken, setScreenTexBroken] = useState(false);
  const [cinemaHallBroken, setCinemaHallBroken] = useState(false);
  const [seatsBroken, setSeatsBroken] = useState(false);
  const [photoUrls, setPhotoUrls] = useState<string[]>(() =>
    INTRO_CONFIG.photos.map((p) => p.fallbackSrc)
  );
  const [isMobile, setIsMobile] = useState(false);
  const [reducedFadeOut, setReducedFadeOut] = useState(false);

  // Refs for zero-re-render 60fps animation
  const stageOpacityRef = useRef<HTMLDivElement | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const maroonBgRef = useRef<HTMLDivElement | null>(null);
  const orbitalRingsRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const searchLayerRef = useRef<HTMLDivElement | null>(null);
  const searchBarRef = useRef<HTMLDivElement | null>(null);
  const searchTrailRef = useRef<HTMLDivElement | null>(null);
  const waveformRowRef = useRef<HTMLDivElement | null>(null);
  const enterKeycapRef = useRef<HTMLDivElement | null>(null);
  const enterBtnRef = useRef<HTMLDivElement | null>(null);
  const enterBurstRaysRef = useRef<HTMLDivElement | null>(null);
  const cursorPtrRef = useRef<HTMLDivElement | null>(null);
  const enterFlashRef = useRef<HTMLDivElement | null>(null);
  const enterRippleRef = useRef<HTMLDivElement | null>(null);

  const projectorLayerRef = useRef<HTMLDivElement | null>(null);
  const projectorBodyRef = useRef<HTMLDivElement | null>(null);
  const lensFlareRef = useRef<HTMLDivElement | null>(null);
  const beamRef = useRef<HTMLDivElement | null>(null);
  const mobileBeamRef = useRef<HTMLDivElement | null>(null);
  const screenWrapRef = useRef<HTMLDivElement | null>(null);
  const screenFlickerRef = useRef<HTMLDivElement | null>(null);
  const filmScratchRef = useRef<HTMLDivElement | null>(null);
  const crosshairHRef = useRef<HTMLDivElement | null>(null);
  const crosshairVRef = useRef<HTMLDivElement | null>(null);
  const countdownRingRef = useRef<HTMLDivElement | null>(null);
  const countdownDigitRef = useRef<HTMLDivElement | null>(null);
  const countdownSweepRef = useRef<SVGCircleElement | null>(null);
  const reelFrameRef = useRef<HTMLDivElement | null>(null);
  const reelFlashRef = useRef<HTMLDivElement | null>(null);
  const expandPhotoRef = useRef<HTMLDivElement | null>(null);

  const theatreLayerRef = useRef<HTMLDivElement | null>(null);
  const spotlightRef = useRef<HTMLDivElement | null>(null);
  const legacyGroupRef = useRef<HTMLDivElement | null>(null);
  const legacySheenRef = useRef<HTMLHeadingElement | null>(null);

  const curtainLeftRef = useRef<HTMLDivElement | null>(null);
  const curtainRightRef = useRef<HTMLDivElement | null>(null);
  const curtainSeamGlowRef = useRef<HTMLDivElement | null>(null);

  const audioRef = useRef<IntroAudioEngine | null>(null);
  const onRevealBehindRef = useRef(onRevealBehind);
  const onCompleteRef = useRef(onComplete);
  const doneRef = useRef(false);
  const revealedBehindRef = useRef(false);

  useEffect(() => {
    onRevealBehindRef.current = onRevealBehind;
    onCompleteRef.current = onComplete;
  }, [onRevealBehind, onComplete]);

  // Phase 0: Preload & GPU-decode EVERY artwork plate + all 5 photos BEFORE starting t = 0.0!
  // Eliminates initial cold-load frame drops and "sudden jump into the center" completely.
  useEffect(() => {
    let cancelled = false;

    const decodeUrl = (src: string): Promise<boolean> =>
      new Promise((resolve) => {
        const img = new window.Image();
        img.decoding = "async";
        img.onload = () => {
          if (typeof img.decode === "function") {
            img.decode().catch(() => {}).finally(() => resolve(true));
          } else {
            resolve(true);
          }
        };
        img.onerror = () => resolve(false);
        img.src = src;
      });

    const loadPhotoWithFallback = async (idx: number): Promise<string> => {
      const item = INTRO_CONFIG.photos[idx];
      const okCustom = await decodeUrl(item.src);
      if (okCustom) return item.src;
      await decodeUrl(item.fallbackSrc);
      return item.fallbackSrc;
    };

    const plates = [
      INTRO_CONFIG.assets.maroonBackdrop,
      INTRO_CONFIG.assets.projector,
      INTRO_CONFIG.assets.filmScreen,
      INTRO_CONFIG.assets.cinemaHall,
      INTRO_CONFIG.assets.theatreSeats,
    ];

    const safety = window.setTimeout(() => {
      if (!cancelled) setAssetsReady(true);
    }, 2400);

    Promise.all([
      ...plates.map((src) => decodeUrl(src)),
      Promise.all(INTRO_CONFIG.photos.map((_, idx) => loadPhotoWithFallback(idx))).then(
        (resolved) => {
          if (!cancelled) setPhotoUrls(resolved);
        }
      ),
    ]).then(() => {
      window.clearTimeout(safety);
      if (!cancelled) setAssetsReady(true);
    });

    return () => {
      cancelled = true;
      window.clearTimeout(safety);
    };
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const finishIntro = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    if (!revealedBehindRef.current) {
      revealedBehindRef.current = true;
      onRevealBehindRef.current();
    }
    try {
      window.sessionStorage.setItem(INTRO_CONFIG.sessionKey, "1");
    } catch {
      // ignore storage errors
    }
    audioRef.current?.dispose();
    audioRef.current = null;
    onCompleteRef.current();
  };

  // Auto-skip immediately on prefers-reduced-motion once ready (no tap needed)
  useEffect(() => {
    if (!assetsReady || started) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setReducedFadeOut(true);
      const timer = window.setTimeout(() => finishIntro(), 420);
      return () => window.clearTimeout(timer);
    }
  }, [assetsReady, started]);

  // Starts the intro + unlocks Web Audio API synchronously inside the user's tap/click gesture
  // so 100% of browsers (iOS Safari, Android Chrome, Desktop) play every sound effect cleanly!
  const handleStartWithSound = () => {
    if (!assetsReady || started || doneRef.current) return;
    unlockSharedAudio();
    if (!audioRef.current) {
      audioRef.current = new IntroAudioEngine();
    }
    void audioRef.current.unlockAndResume().then((ok) => {
      if (doneRef.current) return;
      setSoundReady(ok);
      setAudioBlocked(!ok);
    });
    setStarted(true);
  };

  // Main continuous 18s movie-trailer engine — starts right after user taps to begin!
  useEffect(() => {
    if (!assetsReady || !started) return;

    const createdHere = !audioRef.current;
    const audio = audioRef.current ?? new IntroAudioEngine();
    audioRef.current = audio;

    if (createdHere) {
      void audio.init().then((ok) => {
        if (doneRef.current) return;
        setSoundReady(ok);
        setAudioBlocked(!ok);
      });
    }

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d") ?? null;
    let cw = window.innerWidth;
    let ch = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resizeCanvas = () => {
      if (!canvas || !ctx) return;
      cw = window.innerWidth;
      ch = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
      canvas.style.width = `${cw}px`;
      canvas.style.height = `${ch}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    // Lightweight fast particle pools (zero per-frame gradient allocations -> buttery 60fps!)
    let particles: Particle[] = [];
    let particlesSpawned = false;
    let expandOriginMeasured = false;
    let expandShiftX = 0;
    let expandShiftY = 0;
    let expandScaleX = 0.45;
    let expandScaleY = 0.45;

    const motes = Array.from({ length: cw < 768 ? 16 : 28 }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: 0.006 + Math.random() * 0.012,
      vy: (Math.random() - 0.5) * 0.006,
      r: 0.9 + Math.random() * 1.7,
      phase: Math.random() * Math.PI * 2,
    }));

    const spawnDisperseParticles = () => {
      const rect = searchBarRef.current?.getBoundingClientRect();
      const bx = rect ? rect.left : cw * 0.25;
      const by = rect ? rect.top : ch * 0.45;
      const bw = rect ? rect.width : cw * 0.5;
      const bh = rect ? rect.height : 64;
      const count = cw < 768 ? 140 : 240;

      particles = [];
      for (let i = 0; i < count; i++) {
        const edgeRoll = Math.random();
        let px: number;
        let py: number;
        if (edgeRoll < 0.48) {
          const side = Math.floor(Math.random() * 4);
          px =
            side === 2
              ? bx
              : side === 3
                ? bx + bw
                : bx + Math.random() * bw;
          py =
            side === 0
              ? by
              : side === 1
                ? by + bh
                : by + Math.random() * bh;
        } else {
          px = bx + bw * 0.14 + Math.random() * (bw * 0.72);
          py = by + bh * 0.18 + Math.random() * (bh * 0.64);
        }

        const cx = bx + bw * 0.5;
        const cy = by + bh * 0.5;
        const angle = Math.atan2(py - cy, px - cx) + (Math.random() - 0.5) * 0.85;
        const speed = 50 + Math.random() * 230;

        particles.push({
          x: px,
          y: py,
          vx: Math.cos(angle) * speed + 55 + Math.random() * 70,
          vy: Math.sin(angle) * speed - 18 + (Math.random() - 0.5) * 28,
          size: Math.random() < 0.18 ? 3.2 + Math.random() * 3.2 : 1.2 + Math.random() * 2.2,
          alpha: 0.72 + Math.random() * 0.28,
          life: 0,
          maxLife: 0.82 + Math.random() * 0.65,
          color: GOLD_PALETTE[Math.floor(Math.random() * GOLD_PALETTE.length)],
          phase: Math.random() * Math.PI * 2,
          bokeh: Math.random() < 0.18,
        });
      }
    };

    let introSweepSounded = false;
    let slamSounded = false;
    let slamSparksSpawned = false;
    let lastTyped = 0;
    let enterSounded = false;
    let countdownFired = [false, false, false];
    let lastCueIdx = -1;
    let legacyChordPlayed = false;
    let curtainCloseSounded = false;
    let curtainOpenSounded = false;

    const { scenes, countdownCues, totalDurationS } = INTRO_CONFIG;
    // Start smoothly after two paint ticks so initial frame 0 is fully warmed
    let startTs = 0;
    let prevTs = 0;
    let rafId = 0;
    let elapsed = 0;

    const frame = (now: number) => {
      if (doneRef.current) return;
      if (startTs === 0) {
        startTs = now;
        prevTs = now;
      }
      // Smooth clamped dt prevents teleporting on any browser hiccup
      const dt = Math.min(0.033, Math.max(0.001, (now - prevTs) / 1000));
      prevTs = now;
      elapsed += dt;
      const t = elapsed;

      if (ctx) {
        ctx.clearRect(0, 0, cw, ch);
      }

      // Gentle master velvet fade-in at very start (0 -> 0.45s) + damped camera shake on search-bar impact!
      if (stageOpacityRef.current) {
        stageOpacityRef.current.style.opacity = `${easeOutCubic(Math.min(1, t / 0.45)).toFixed(3)}`;
        let sx = 0;
        let sy = 0;
        // Impact shake when search bar slams from LEFT -> CENTER (~1.02s - 1.44s)
        const slamAt = scenes.searchBar.start - 0.06 + 0.48;
        if (t >= slamAt && t < slamAt + 0.42) {
          const sp = (t - slamAt) / 0.42;
          const decay = (1 - sp) * (1 - sp);
          const amp = (cw < 768 ? 9 : 13) * decay;
          sx = Math.sin(t * 92) * amp;
          sy = Math.cos(t * 78) * amp * 0.72;
        } else if (t >= scenes.enter.start + 0.16 && t < scenes.enter.start + 0.44) {
          // Subtle punch shake on Enter click
          const sp = (t - (scenes.enter.start + 0.16)) / 0.28;
          const decay = (1 - sp) * (1 - sp);
          const amp = 5 * decay;
          sx = Math.sin(t * 88) * amp;
          sy = Math.cos(t * 74) * amp * 0.65;
        }
        stageOpacityRef.current.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`;
      }

      // ================= BACKDROP TONE (Original Coastal Karnataka maroon plate) =================
      if (maroonBgRef.current) {
        if (t < scenes.projector.start + 0.45) {
          const bgOp =
            t < scenes.disperse.start
              ? 0.9 - clamp01((t - 0.85) / 0.7) * 0.28
              : 0.62 * (1 - easeInOutCubic(clamp01((t - scenes.disperse.start) / 1.45)));
          maroonBgRef.current.style.opacity = `${Math.max(0, bgOp).toFixed(3)}`;
          maroonBgRef.current.style.transform = `scale(${(1 + t * 0.008).toFixed(3)})`;
        } else {
          maroonBgRef.current.style.opacity = "0";
        }
      }

      // ================= 1. ATMOSPHERIC OPENING & ORBITAL GOLD RINGS (no logo!) =================
      if (t >= 0.08 && !introSweepSounded) {
        introSweepSounded = true;
        audio.playSlash();
      }

      if (orbitalRingsRef.current) {
        if (t < scenes.projector.start + 0.35) {
          const rIn = easeOutCubic(t / 0.7);
          const rOut =
            t < scenes.disperse.start + 0.3
              ? 1
              : clamp01(1 - (t - (scenes.disperse.start + 0.3)) / 0.95);
          orbitalRingsRef.current.style.opacity = `${(rIn * rOut * 0.92).toFixed(3)}`;
          orbitalRingsRef.current.style.transform = `rotate(${(t * 14).toFixed(1)}deg) scale(${(
            1.14 -
            0.14 * easeOutCubic(Math.min(1, t / 1.4))
          ).toFixed(3)})`;
        } else {
          orbitalRingsRef.current.style.opacity = "0";
        }
      }

      // ================= 2-4. SEARCH BAR SLAMS LEFT -> CENTER, SHAKES, TYPES, ENTERS =================
      const showSearch = t >= scenes.searchBar.start - 0.06 && t < scenes.disperse.start + 0.55;
      if (searchLayerRef.current) {
        if (showSearch) {
          searchLayerRef.current.style.visibility = "visible";
          const flyStart = scenes.searchBar.start - 0.06;
          const flyDur = 0.48; // flies briskly from off-screen LEFT to center, landing at t ~ 1.42s
          const flyP = clamp01((t - flyStart) / flyDur);
          const flyEase = easeOutQuart(flyP);
          const disperseFade =
            t < scenes.disperse.start
              ? 1
              : clamp01(1 - easeInOutCubic((t - scenes.disperse.start) / 0.44));

          // Slide cleanly from -120vw (left edge) -> 0 (dead center) with tiny overshoot brake
          const txPct = flyP < 1 ? (1 - flyEase) * -125 : 0;
          const scaleX = flyP < 1 ? 1.08 - 0.08 * flyEase : 1 + (1 - disperseFade) * 0.04;
          const scaleY = flyP < 1 ? 0.94 + 0.06 * flyEase : 1 + (1 - disperseFade) * 0.06;
          searchLayerRef.current.style.opacity = `${disperseFade.toFixed(3)}`;

          if (searchBarRef.current) {
            searchBarRef.current.style.transform = `translate3d(${txPct.toFixed(2)}%, 0, 0) scale(${scaleX.toFixed(3)}, ${scaleY.toFixed(3)})`;
          }
          if (searchTrailRef.current) {
            const trailOp = flyP < 0.98 ? Math.sin(flyP * Math.PI) * 0.85 : 0;
            searchTrailRef.current.style.opacity = `${trailOp.toFixed(3)}`;
          }

          // Bass impact boom + golden spark burst RIGHT as bar locks into center!
          const slamAt = flyStart + flyDur;
          if (t >= slamAt && !slamSounded) {
            slamSounded = true;
            audio.playImpact();
          }
          if (t >= slamAt && !slamSparksSpawned) {
            slamSparksSpawned = true;
            const rect = searchBarRef.current?.getBoundingClientRect();
            const rEdgeX = rect ? rect.right : cw * 0.72;
            const rMidY = rect ? rect.top + rect.height / 2 : ch * 0.48;
            for (let i = 0; i < (cw < 768 ? 22 : 36); i++) {
              const ang = (Math.random() - 0.5) * 2.2;
              const spd = 80 + Math.random() * 240;
              particles.push({
                x: rEdgeX - Math.random() * 32,
                y: rMidY + (Math.random() - 0.5) * 34,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd,
                size: 1.4 + Math.random() * 2.4,
                alpha: 0.95,
                life: 0,
                maxLife: 0.36 + Math.random() * 0.32,
                color: GOLD_PALETTE[Math.floor(Math.random() * GOLD_PALETTE.length)],
                phase: Math.random() * Math.PI * 2,
                bokeh: Math.random() < 0.2,
              });
            }
          }
        } else {
          searchLayerRef.current.style.visibility = "hidden";
          searchLayerRef.current.style.opacity = "0";
        }
      }

      const nextTyped = getTypedLength(t);
      if (nextTyped !== lastTyped) {
        const chChar = INTRO_CONFIG.searchText[nextTyped - 1];
        if (nextTyped > lastTyped && chChar && chChar !== " ") {
          audio.playKey(nextTyped);
        }
        lastTyped = nextTyped;
        setTypedLen(nextTyped);
      }

      if (waveformRowRef.current) {
        const wfIn = t >= scenes.typing.start ? clamp01((t - scenes.typing.start) / 0.25) : 0;
        const wfOut =
          t < scenes.typing.end + 0.05
            ? 1
            : clamp01(1 - (t - (scenes.typing.end + 0.05)) / 0.25);
        waveformRowRef.current.style.opacity = `${(wfIn * wfOut).toFixed(3)}`;
      }

      if (enterKeycapRef.current) {
        const kcIn =
          t >= scenes.typing.end - 0.12
            ? easeOutCubic((t - (scenes.typing.end - 0.12)) / 0.28)
            : 0;
        const kcOut =
          t < scenes.disperse.start
            ? 1
            : clamp01(1 - (t - scenes.disperse.start) / 0.28);
        const pressed = t >= scenes.enter.start + 0.14 && t < scenes.enter.start + 0.34;
        enterKeycapRef.current.style.opacity = `${(kcIn * kcOut).toFixed(3)}`;
        enterKeycapRef.current.style.transform = `translate3d(0, ${(
          (1 - kcIn) * 14 +
          (pressed ? 4 : 0)
        ).toFixed(1)}px, 0) scale(${pressed ? 0.94 : 1})`;
      }

      if (t >= scenes.enter.start + 0.16 && !enterSounded) {
        enterSounded = true;
        audio.playEnter();
      }
      if (enterBtnRef.current) {
        const pressed = t >= scenes.enter.start + 0.14 && t < scenes.enter.start + 0.34;
        enterBtnRef.current.style.transform = pressed ? "scale(0.86)" : "scale(1)";
        enterBtnRef.current.style.filter = pressed ? "brightness(1.4)" : "brightness(1)";
      }
      if (enterBurstRaysRef.current) {
        if (t >= scenes.enter.start + 0.15 && t < scenes.enter.start + 0.56) {
          const bp = (t - (scenes.enter.start + 0.15)) / 0.41;
          enterBurstRaysRef.current.style.opacity = `${Math.sin(clamp01(bp) * Math.PI).toFixed(3)}`;
          enterBurstRaysRef.current.style.transform = `scale(${(0.7 + bp * 0.55).toFixed(3)})`;
        } else {
          enterBurstRaysRef.current.style.opacity = "0";
        }
      }
      if (cursorPtrRef.current) {
        if (t >= scenes.typing.end - 0.15 && t < scenes.disperse.start + 0.12) {
          const gp = easeOutCubic((t - (scenes.typing.end - 0.15)) / 0.32);
          const dip = t >= scenes.enter.start + 0.14 && t < scenes.enter.start + 0.3 ? 0.85 : 1;
          const out = clamp01(1 - (t - (scenes.disperse.start - 0.04)) / 0.16);
          cursorPtrRef.current.style.opacity = `${(gp * out).toFixed(3)}`;
          cursorPtrRef.current.style.transform = `translate3d(${((1 - gp) * 34).toFixed(1)}px, ${(
            (1 - gp) * 28
          ).toFixed(1)}px, 0) scale(${dip})`;
        } else {
          cursorPtrRef.current.style.opacity = "0";
        }
      }
      if (enterRippleRef.current) {
        if (t >= scenes.enter.start + 0.16 && t < scenes.disperse.start + 0.25) {
          const rp = easeOutCubic((t - (scenes.enter.start + 0.16)) / 0.54);
          enterRippleRef.current.style.opacity = `${(clamp01(1 - rp) * 0.72).toFixed(3)}`;
          enterRippleRef.current.style.transform = `scale(${(0.8 + rp * 0.45).toFixed(3)})`;
        } else {
          enterRippleRef.current.style.opacity = "0";
        }
      }
      if (enterFlashRef.current) {
        if (t >= scenes.enter.start + 0.15 && t < scenes.enter.start + 0.58) {
          const fp = (t - (scenes.enter.start + 0.15)) / 0.43;
          enterFlashRef.current.style.opacity = `${(Math.sin(clamp01(fp) * Math.PI) * 0.3).toFixed(3)}`;
        } else {
          enterFlashRef.current.style.opacity = "0";
        }
      }

      // ================= 5. GOLDEN BOKEH DISPERSION (zero radialGradient alloc per frame!) =================
      if (t >= scenes.disperse.start && !particlesSpawned) {
        particlesSpawned = true;
        spawnDisperseParticles();
      }

      if (ctx) {
        particles = particles.filter((p) => {
          p.life += dt;
          if (p.life >= p.maxLife) return false;
          p.x += (p.vx + Math.sin(t * 6.5 + p.phase) * 14) * dt;
          p.y += (p.vy + Math.cos(t * 5.2 + p.phase) * 12) * dt;
          p.vx *= 0.968;
          p.vy *= 0.972;
          const fade = clamp01(1 - p.life / p.maxLife);
          const twinkle = 0.68 + 0.32 * Math.sin(t * 14 + p.phase);
          const a = p.alpha * fade * twinkle;
          if (p.bokeh) {
            ctx.globalAlpha = a * 0.28;
            ctx.fillStyle = "#F2B65A";
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * 2.1, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = a * 0.85;
            ctx.fillStyle = "#FFF4D2";
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * 0.85, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.globalAlpha = a;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * (0.4 + 0.6 * fade), 0, Math.PI * 2);
            ctx.fill();
          }
          return true;
        });

        if (t >= scenes.projector.start - 0.2 && t < scenes.exit.closeEnd) {
          const dustAlpha = t < scenes.legacy.start ? 0.38 : 0.24;
          ctx.fillStyle = "#FFE5A8";
          for (const m of motes) {
            m.x = (m.x + m.vx * dt) % 1;
            m.y = (m.y + m.vy * dt + 1) % 1;
            ctx.globalAlpha = dustAlpha * (0.4 + 0.6 * Math.sin(t * 2.2 + m.phase));
            ctx.beginPath();
            ctx.arc(m.x * cw, m.y * ch, m.r, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.globalAlpha = 1;
      }

      // ================= 6 & 7. REALISTIC 90s PROJECTOR & 35mm SCREEN =================
      const projStart = scenes.projector.start - 0.32;
      const projEnd = scenes.photoReel.end + 0.2;
      if (projectorLayerRef.current) {
        if (t >= projStart && t < projEnd) {
          projectorLayerRef.current.style.visibility = "visible";
          const enterP = easeOutCubic((t - projStart) / 0.78);
          const expandP =
            t < scenes.photoReel.expandStart
              ? 0
              : easeInOutCubic(
                  (t - scenes.photoReel.expandStart) /
                    (scenes.photoReel.end - scenes.photoReel.expandStart)
                );

          const stageOp = enterP * (1 - clamp01((t - (scenes.photoReel.end - 0.32)) / 0.32));
          projectorLayerRef.current.style.opacity = `${stageOp.toFixed(3)}`;

          if (projectorBodyRef.current) {
            projectorBodyRef.current.style.opacity = `${(1 - clamp01(expandP * 1.45)).toFixed(3)}`;
            projectorBodyRef.current.style.transform = `translate3d(${((1 - enterP) * -28).toFixed(
              1
            )}px, 0, 0) scale(${(0.95 + 0.05 * enterP).toFixed(3)})`;
          }

          // Volumetric light cone stays visible strictly across the dark air gap between lens & angled screen!
          const flicker = 0.88 + 0.07 * Math.sin(t * 28) + 0.05 * Math.cos(t * 47);
          const beamOp = (enterP * flicker * (1 - clamp01(expandP * 1.6))).toFixed(3);
          if (beamRef.current) beamRef.current.style.opacity = beamOp;
          if (mobileBeamRef.current) mobileBeamRef.current.style.opacity = beamOp;
          if (lensFlareRef.current) {
            lensFlareRef.current.style.opacity = beamOp;
            lensFlareRef.current.style.transform = `translate(-50%, -50%) scale(${(
              0.92 +
              0.14 * flicker
            ).toFixed(3)})`;
          }

          if (screenWrapRef.current) {
            const jx = Math.sin(t * 19) * 0.25 * (1 - expandP);
            const jy = Math.cos(t * 27) * 0.3 * (1 - expandP);
            const isWide = cw >= 768;
            // Real 3D cinema screen angled toward the projector beam — flattens to 0° right as photo expands!
            const rot = isWide
              ? `perspective(1200px) rotateY(${(-18 * (1 - expandP)).toFixed(2)}deg)`
              : `perspective(900px) rotateX(${(9 * (1 - expandP)).toFixed(2)}deg)`;
            screenWrapRef.current.style.transform = `${rot} translate3d(${jx.toFixed(2)}px, ${jy.toFixed(
              2
            )}px, 0) scale(${(0.96 + 0.04 * enterP).toFixed(3)})`;
          }

          if (screenFlickerRef.current) {
            screenFlickerRef.current.style.opacity = `${(0.04 + (1 - flicker) * 0.22).toFixed(3)}`;
          }

          if (filmScratchRef.current) {
            const scratchOn = Math.sin(t * 3.8) > 0.4;
            filmScratchRef.current.style.opacity = scratchOn ? "0.2" : "0";
            filmScratchRef.current.style.transform = `translate3d(${(
              (Math.sin(t * 15) * 0.5 + 0.5) * 280
            ).toFixed(0)}px, 0, 0)`;
          }
        } else {
          projectorLayerRef.current.style.visibility = "hidden";
          projectorLayerRef.current.style.opacity = "0";
        }
      }

      // Countdown leader circle (5.0 -> 8.0s), then smoothly cross-fades OUT for real rectangular photo reel!
      const cdOut =
        t < scenes.photoReel.start - 0.16
          ? 1
          : clamp01(1 - (t - (scenes.photoReel.start - 0.16)) / 0.26);
      const cdIn =
        t >= scenes.projector.start ? clamp01((t - scenes.projector.start) / 0.35) : 0;
      const cdOp = cdIn * cdOut;
      if (countdownRingRef.current) {
        countdownRingRef.current.style.opacity = `${cdOp.toFixed(3)}`;
      }
      if (crosshairHRef.current) crosshairHRef.current.style.opacity = `${(cdOp * 0.55).toFixed(3)}`;
      if (crosshairVRef.current) crosshairVRef.current.style.opacity = `${(cdOp * 0.55).toFixed(3)}`;

      if (t >= scenes.projector.start && t < scenes.photoReel.start + 0.1) {
        let activeIdx = 0;
        countdownCues.forEach((cue, i) => {
          if (t >= cue.at) activeIdx = i;
          if (t >= cue.at && !countdownFired[i]) {
            countdownFired[i] = true;
            setCountdownDigit(cue.digit);
            audio.playBeep(cue.freq);
          }
        });
        const cue = countdownCues[activeIdx];
        const segP = clamp01((t - cue.at) / 0.87);
        if (countdownSweepRef.current) {
          const circ = 2 * Math.PI * 46;
          countdownSweepRef.current.style.strokeDashoffset = `${(circ * (1 - segP)).toFixed(2)}`;
        }
        if (countdownDigitRef.current) {
          const popScale = t < cue.at ? 0.78 : 1 + Math.max(0, 1 - segP * 4) * 0.12;
          countdownDigitRef.current.style.transform = `scale(${popScale.toFixed(3)})`;
        }
      }

      // REAL RECTANGULAR 35mm PHOTO REEL (8.0 - 12.45s, zero circular crop, zero src-swap flicker!)
      if (reelFrameRef.current) {
        const rfIn =
          t >= scenes.photoReel.start - 0.12
            ? easeOutCubic((t - (scenes.photoReel.start - 0.12)) / 0.3)
            : 0;
        const rfOut =
          t < scenes.photoReel.expandStart + 0.08
            ? 1
            : clamp01(1 - (t - (scenes.photoReel.expandStart + 0.08)) / 0.2);
        reelFrameRef.current.style.opacity = `${(rfIn * rfOut).toFixed(3)}`;
      }
      if (t >= scenes.photoReel.start && t < scenes.photoReel.end) {
        let cueIdx = 0;
        for (let i = 0; i < PHOTO_REEL_CUES.length; i++) {
          if (t >= PHOTO_REEL_CUES[i].at) cueIdx = i;
        }
        if (cueIdx !== lastCueIdx) {
          lastCueIdx = cueIdx;
          const cue = PHOTO_REEL_CUES[cueIdx];
          setActivePhotoIdx(cue.photoIndex);
          audio.playShutter(cue.intensity);
        }
        if (reelFlashRef.current) {
          const since = t - PHOTO_REEL_CUES[Math.max(0, cueIdx)].at;
          reelFlashRef.current.style.opacity =
            since < 0.06 ? `${((1 - since / 0.06) * 0.26).toFixed(3)}` : "0";
        }
      }

      // Expand the final RECTANGULAR photo (#5) smoothly from screen bounds straight into theatre auditorium!
      if (expandPhotoRef.current) {
        if (t >= scenes.photoReel.expandStart && t < scenes.legacy.start + 0.55) {
          if (!expandOriginMeasured && reelFrameRef.current) {
            expandOriginMeasured = true;
            const r = reelFrameRef.current.getBoundingClientRect();
            expandShiftX = r.left + r.width / 2 - cw / 2;
            expandShiftY = r.top + r.height / 2 - ch / 2;
            expandScaleX = Math.max(0.2, r.width / cw);
            expandScaleY = Math.max(0.2, r.height / ch);
          }
          const ep = easeInOutCubic(
            (t - scenes.photoReel.expandStart) /
              (scenes.photoReel.end - scenes.photoReel.expandStart)
          );
          const fadeOut =
            t < scenes.legacy.start
              ? 1
              : clamp01(1 - (t - scenes.legacy.start) / 0.52);
          const sx = expandScaleX + (1 - expandScaleX) * ep;
          const sy = expandScaleY + (1 - expandScaleY) * ep;
          expandPhotoRef.current.style.visibility = "visible";
          expandPhotoRef.current.style.opacity = `${(clamp01(ep * 6) * fadeOut).toFixed(3)}`;
          expandPhotoRef.current.style.transform = `translate3d(${(
            expandShiftX *
            (1 - ep)
          ).toFixed(1)}px, ${(expandShiftY * (1 - ep)).toFixed(1)}px, 0) scale(${sx.toFixed(
            3
          )}, ${sy.toFixed(3)})`;
        } else {
          expandPhotoRef.current.style.visibility = "hidden";
          expandPhotoRef.current.style.opacity = "0";
        }
      }

      // ================= 8-9. THEATRE STAGE, LEGACY & CURTAINS =================
      const showTheatre = t >= scenes.legacy.start - 0.25;
      if (theatreLayerRef.current) {
        if (showTheatre) {
          theatreLayerRef.current.style.visibility = "visible";
          const thIn = easeOutCubic(clamp01((t - (scenes.legacy.start - 0.25)) / 0.58));
          theatreLayerRef.current.style.opacity = revealedBehindRef.current ? "0" : `${thIn.toFixed(3)}`;
        } else {
          theatreLayerRef.current.style.visibility = "hidden";
          theatreLayerRef.current.style.opacity = "0";
        }
      }

      if (t >= scenes.legacy.start && !legacyChordPlayed) {
        legacyChordPlayed = true;
        audio.playLegacyChord();
      }

      if (spotlightRef.current && showTheatre) {
        spotlightRef.current.style.opacity = revealedBehindRef.current
          ? "0"
          : `${(0.84 + 0.16 * Math.sin(t * 2.2)).toFixed(3)}`;
      }

      // Scene 9: Dramatic dolly-zoom "The Legacy Returns..." -> straight into curtain close!
      if (legacyGroupRef.current) {
        if (t >= scenes.legacy.start && t < scenes.exit.closeEnd + 0.04) {
          const lpIn = easeOutCubic((t - scenes.legacy.start) / 0.62);
          const lpOut =
            t < scenes.exit.start
              ? 1
              : clamp01(1 - (t - scenes.exit.start) / 0.42);
          const dollyP = clamp01(
            (t - scenes.legacy.start) / (scenes.exit.closeEnd - scenes.legacy.start)
          );
          legacyGroupRef.current.style.opacity = `${(lpIn * lpOut).toFixed(3)}`;
          legacyGroupRef.current.style.transform = `translate3d(0, ${(
            (1 - lpIn) * 18
          ).toFixed(2)}px, 0) scale(${(0.95 + dollyP * 0.09).toFixed(3)})`;
          if (legacySheenRef.current) {
            const shP = clamp01((t - (scenes.legacy.start + 0.35)) / 1.35);
            legacySheenRef.current.style.backgroundPosition = `${(125 - shP * 150).toFixed(1)}% 50%`;
          }
        } else {
          legacyGroupRef.current.style.opacity = "0";
        }
      }

      if (t >= scenes.exit.start && !curtainCloseSounded) {
        curtainCloseSounded = true;
        audio.playCurtain();
      }
      if (t >= scenes.exit.openStart && !curtainOpenSounded) {
        curtainOpenSounded = true;
        audio.playCurtain();
      }
      if (t >= scenes.exit.closeEnd + 0.03 && !revealedBehindRef.current) {
        revealedBehindRef.current = true;
        if (backdropRef.current) backdropRef.current.style.opacity = "0";
        onRevealBehindRef.current();
      }

      if (curtainLeftRef.current && curtainRightRef.current) {
        if (t < scenes.legacy.start - 0.35) {
          curtainLeftRef.current.style.opacity = "0";
          curtainRightRef.current.style.opacity = "0";
          curtainLeftRef.current.style.transform = "translate3d(-104%, 0, 0)";
          curtainRightRef.current.style.transform = "translate3d(104%, 0, 0)";
        } else if (t < scenes.exit.start) {
          const restPct = cw < 768 ? 90 : 78;
          const fP = easeOutCubic((t - (scenes.legacy.start - 0.35)) / 0.72);
          const pct = 104 - fP * (104 - restPct);
          curtainLeftRef.current.style.opacity = "1";
          curtainRightRef.current.style.opacity = "1";
          curtainLeftRef.current.style.transform = `translate3d(-${pct.toFixed(2)}%, 0, 0)`;
          curtainRightRef.current.style.transform = `translate3d(${pct.toFixed(2)}%, 0, 0)`;
        } else if (t < scenes.exit.closeEnd) {
          const restPct = cw < 768 ? 90 : 78;
          const cP = easeInOutCubic(
            (t - scenes.exit.start) / (scenes.exit.closeEnd - scenes.exit.start)
          );
          const pct = restPct * (1 - cP);
          curtainLeftRef.current.style.transform = `translate3d(-${pct.toFixed(2)}%, 0, 0)`;
          curtainRightRef.current.style.transform = `translate3d(${pct.toFixed(2)}%, 0, 0)`;
        } else if (t < scenes.exit.openStart) {
          curtainLeftRef.current.style.transform = "translate3d(0%, 0, 0)";
          curtainRightRef.current.style.transform = "translate3d(0%, 0, 0)";
        } else {
          const oP = easeInOutCubic(
            (t - scenes.exit.openStart) / (scenes.exit.end - scenes.exit.openStart)
          );
          const pct = oP * 108;
          curtainLeftRef.current.style.transform = `translate3d(-${pct.toFixed(2)}%, 0, 0)`;
          curtainRightRef.current.style.transform = `translate3d(${pct.toFixed(2)}%, 0, 0)`;
        }
      }

      if (curtainSeamGlowRef.current) {
        const seamOp =
          t >= scenes.exit.closeEnd - 0.14 && t < scenes.exit.openStart + 0.18
            ? 0.52
            : 0;
        curtainSeamGlowRef.current.style.opacity = `${seamOp}`;
      }

      if (t >= totalDurationS) {
        finishIntro();
        return;
      }

      rafId = window.requestAnimationFrame(frame);
    };

    // Wait 2 paint frames so all decoded DOM textures settle before frame 1 ticks
    const rafWarm1 = window.requestAnimationFrame(() => {
      rafId = window.requestAnimationFrame(frame);
    });

    return () => {
      window.cancelAnimationFrame(rafWarm1);
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resizeCanvas);
      audio.dispose();
    };
  }, [assetsReady, started]);

  const handleToggleAudio = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    const ok = await audio.unlockAndResume();
    if (ok) {
      setSoundReady(true);
      setAudioBlocked(false);
    }
  };

  const typedText = INTRO_CONFIG.searchText.slice(0, typedLen);

  return (
    <div
      role="dialog"
      aria-label="Hackotsava 2027 Cinematic Theatre Intro"
      className={`fixed inset-0 z-[70] overflow-hidden select-none transition-opacity duration-500 ${
        reducedFadeOut ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      {/* Solid deep royal-maroon backdrop (fades transparent behind closed curtains at 20.21s) */}
      <div
        ref={backdropRef}
        aria-hidden="true"
        className="absolute inset-0 transition-opacity duration-100"
        style={{
          background:
            "radial-gradient(ellipse 76% 68% at 50% 48%, #731B16 0%, #440C0C 50%, #240506 100%)",
        }}
      >
        <div
          ref={maroonBgRef}
          className="absolute inset-0 will-change-transform"
          style={{ opacity: started ? 0 : 0.96 }}
        >
          {!maroonBgBroken && (
            <img
              src={INTRO_CONFIG.assets.maroonBackdrop}
              alt=""
              onError={() => setMaroonBgBroken(true)}
              className="w-full h-full object-cover object-center brightness-[1.18] saturate-[1.14] contrast-[1.04] select-none"
            />
          )}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_66%_62%_at_50%_46%,rgba(104,24,18,0.1)_0%,rgba(38,6,7,0.32)_68%,rgba(22,4,5,0.56)_100%)]" />
        </div>
        <div className="absolute inset-0 paper-grain-overlay opacity-40" />
      </div>

      {/* Tiny warm pulsing ring shown ONLY during brief initial asset pre-decode (<0.5s warm, ~1s cold) */}
      {!assetsReady && (
        <div aria-hidden="true" className="absolute inset-0 z-50 flex items-center justify-center pointer-events-none">
          <span className="h-10 w-10 rounded-full border-2 border-[#F2B65A]/25 border-t-[#FFE4A6] animate-spin" />
        </div>
      )}

      {/* Clean, normal royal rounded pill button matching Skip intro & site aesthetic (no sound text) */}
      {assetsReady && !started && (
        <div
          role="button"
          tabIndex={0}
          onClick={handleStartWithSound}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleStartWithSound();
            }
          }}
          aria-label="Click to begin"
          className="group absolute inset-0 z-50 flex flex-col items-center justify-center px-6 text-center cursor-pointer focus-visible:outline-none"
        >
          {/* Ambient softly rotating golden compass rings */}
          <svg
            viewBox="0 0 600 600"
            aria-hidden="true"
            className="pointer-events-none absolute w-[min(115vw,660px)] h-[min(115vw,660px)] opacity-55 animate-ring-spin"
            fill="none"
          >
            <circle cx="300" cy="300" r="248" stroke="#F2B65A" strokeWidth="1.2" strokeDasharray="110 42 180 42" opacity="0.6" />
            <circle cx="300" cy="300" r="192" stroke="#FFE4A6" strokeWidth="1" strokeDasharray="64 36" opacity="0.45" />
          </svg>

          <span className="relative z-10 inline-flex min-h-[54px] sm:min-h-[60px] items-center justify-center gap-3 rounded-full border-[1.5px] border-[#FFF6D6] bg-gradient-to-b from-[#FFF1C2] via-[#F4B95E] to-[#DA8E36] px-8 sm:px-11 py-3 sm:py-3.5 text-[1.05rem] sm:text-[1.22rem] font-extrabold tracking-[0.02em] text-[#2B0705] shadow-[0_0_38px_rgba(242,178,78,0.48),0_12px_28px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,252,235,0.9)] transition-[transform,filter,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04] group-hover:brightness-[1.05] group-hover:shadow-[0_0_48px_rgba(255,198,96,0.68),0_14px_30px_rgba(0,0,0,0.58)] group-active:scale-[0.98]">
            <Play className="w-4 h-4 sm:w-[18px] sm:h-[18px] fill-[#2B0705] text-[#2B0705] shrink-0" />
            <span className="sm:hidden">Tap to Begin</span>
            <span className="hidden sm:inline">Click to Begin</span>
          </span>
        </div>
      )}

      {/* Master scene layer fading in smoothly from frame 0 once user taps to begin */}
      <div ref={stageOpacityRef} style={{ opacity: 0 }} className="absolute inset-0">
        {/* Sweeping concentric golden orbital lens rings */}
        <div
          ref={orbitalRingsRef}
          aria-hidden="true"
          style={{ opacity: 0 }}
          className="pointer-events-none absolute inset-0 flex items-center justify-center z-10 will-change-transform"
        >
          <svg
            viewBox="0 0 800 800"
            className="w-[min(125vw,920px)] h-[min(125vw,920px)]"
            fill="none"
          >
            <defs>
              <linearGradient id="orbGold" x1="0" y1="0" x2="800" y2="800" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFE8AE" stopOpacity="0.65" />
                <stop offset="35%" stopColor="#F2B65A" stopOpacity="0.12" />
                <stop offset="68%" stopColor="#FFE8AE" stopOpacity="0.58" />
                <stop offset="100%" stopColor="#C97524" stopOpacity="0.08" />
              </linearGradient>
            </defs>
            <circle cx="400" cy="400" r="345" stroke="url(#orbGold)" strokeWidth="1.8" opacity="0.55" />
            <circle cx="400" cy="400" r="270" stroke="url(#orbGold)" strokeWidth="2.4" strokeDasharray="360 190 220 140" opacity="0.72" />
            <circle cx="400" cy="400" r="196" stroke="url(#orbGold)" strokeWidth="1.6" strokeDasharray="180 90 280 70" opacity="0.62" />
          </svg>
        </div>

        {/* Full-viewport GPU bokeh particle & dust canvas */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20"
        />

        {/* ================= SCENES 2-4: SEARCH BAR, WAVEFORM, 3D ENTER KEYCAP ================= */}
        <div
          ref={searchLayerRef}
          style={{ visibility: "hidden", opacity: 0 }}
          className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center px-5 pb-14"
        >
          <div className="relative flex flex-col items-center w-full max-w-[600px]">
            <div
              ref={enterRippleRef}
              aria-hidden="true"
              style={{ opacity: 0 }}
              className="pointer-events-none absolute top-0 inset-x-0 h-[58px] sm:h-[70px] rounded-full border-2 border-[#FFE0A3]"
            />

            <div
              ref={searchBarRef}
              className="relative w-full h-[52px] xs:h-[58px] sm:h-[70px] rounded-full border-[2px] border-[#FFE0A3] bg-[linear-gradient(180deg,rgba(62,14,12,0.9)_0%,rgba(34,6,6,0.92)_100%)] flex items-center pl-3.5 pr-1.5 xs:pl-5 xs:pr-2.5 sm:pl-7 sm:pr-3 shadow-[0_0_28px_rgba(242,182,90,0.52),0_0_68px_rgba(222,126,38,0.24),inset_0_0_18px_rgba(255,212,130,0.16)] will-change-transform"
            >
              {/* Luminous golden comet speed-trail streaking LEFT behind the flying bar */}
              <div
                ref={searchTrailRef}
                aria-hidden="true"
                style={{ opacity: 0 }}
                className="pointer-events-none absolute right-[85%] top-1/2 -translate-y-1/2 w-[72vw] max-w-[680px] h-[72%] bg-[linear-gradient(270deg,rgba(255,222,140,0.68)_0%,rgba(242,168,62,0.24)_45%,transparent_100%)] blur-[8px] rounded-full"
              />
              <svg
                viewBox="0 0 24 24"
                className="w-5 h-5 sm:w-6 sm:h-6 text-[#FFE4A6] shrink-0 mr-3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <line x1="16.5" y1="16.5" x2="21" y2="21" />
              </svg>

              <div className="flex-1 flex items-center min-w-0 font-sans font-bold text-[clamp(0.95rem,4.4vw,1.78rem)] tracking-[0.02em] text-[#FFF4DA] whitespace-nowrap overflow-hidden">
                <span>{typedText}</span>
                <span
                  aria-hidden="true"
                  className="inline-block ml-1 h-[1.12em] w-[2.5px] bg-[#FFE4A6] shadow-[0_0_8px_#FFE0A3] animate-pulse"
                />
              </div>

              <div className="relative shrink-0 ml-2">
                <div
                  ref={enterBurstRaysRef}
                  aria-hidden="true"
                  style={{ opacity: 0 }}
                  className="pointer-events-none absolute -inset-3"
                >
                  <svg viewBox="0 0 80 80" className="w-full h-full" fill="none" stroke="#FFE8A8" strokeWidth="2.5" strokeLinecap="round">
                    <line x1="40" y1="2" x2="40" y2="12" />
                    <line x1="66" y1="14" x2="58" y2="22" />
                    <line x1="78" y1="40" x2="68" y2="40" />
                    <line x1="14" y1="14" x2="22" y2="22" />
                  </svg>
                </div>
                <div
                  ref={enterBtnRef}
                  className="flex items-center justify-center h-10 w-12 sm:h-12 sm:w-14 rounded-full border-[1.5px] border-[#FFE4A6] bg-gradient-to-b from-[#8A1F16] to-[#4D0A09] text-[#FFF0CE] shadow-[0_4px_12px_rgba(0,0,0,0.48),inset_0_1px_0_rgba(255,244,210,0.52)] will-change-transform"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="w-5 h-5 sm:w-6 sm:h-6"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <polyline points="9 10 4 15 9 20" />
                    <path d="M20 4v7a4 4 0 0 1-4 4H4" />
                  </svg>
                </div>

                <div
                  ref={cursorPtrRef}
                  style={{ opacity: 0 }}
                  aria-hidden="true"
                  className="absolute right-[-10px] bottom-[-18px] w-7 h-7 sm:w-8 sm:h-8 drop-shadow-[0_4px_8px_rgba(0,0,0,0.82)]"
                >
                  <svg viewBox="0 0 24 24" fill="#FFF3D8" stroke="#3B0D08" strokeWidth="1.4">
                    <path d="M4 2 L20 12 L12.5 13.5 L15.5 21 L12.2 22 L9.2 14.5 L4 18.5 Z" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="relative mt-5 h-12 flex items-center justify-center">
              <div
                ref={waveformRowRef}
                style={{ opacity: 0 }}
                aria-hidden="true"
                className="flex items-center gap-3"
              >
                <Keyboard className="w-6 h-6 text-[#FFE0A3]/90" strokeWidth={1.8} />
                <div className="flex items-center gap-1.5 h-6">
                  {[0.38, 0.85, 0.52, 1, 0.68, 0.88, 0.42, 0.72, 0.35].map((h, i) => (
                    <span
                      key={i}
                      className="block w-1 rounded-full bg-gradient-to-t from-[#E59E44] to-[#FFF0BE] animate-pulse"
                      style={{
                        height: `${Math.round(h * 22)}px`,
                        animationDelay: `${i * 80}ms`,
                        animationDuration: "460ms",
                      }}
                    />
                  ))}
                </div>
              </div>

              <div
                ref={enterKeycapRef}
                style={{ opacity: 0 }}
                aria-hidden="true"
                className="absolute inset-0 flex items-center justify-center will-change-transform"
              >
                <div className="px-6 py-1.5 rounded-[10px] border-2 border-[#FFF1C4] bg-gradient-to-b from-[#FFE6A8] via-[#E5A752] to-[#A96220] text-[#3B0A07] font-sans text-sm sm:text-base font-extrabold tracking-wide shadow-[0_6px_0_#6B3510,0_10px_24px_rgba(242,172,72,0.55),inset_0_1px_0_rgba(255,252,238,0.85)]">
                  Enter
                </div>
              </div>
            </div>
          </div>
        </div>

        <div
          ref={enterFlashRef}
          aria-hidden="true"
          style={{ opacity: 0 }}
          className="pointer-events-none absolute inset-0 z-30 bg-[radial-gradient(circle_at_50%_46%,#FFF0C6_0%,rgba(242,162,62,0.28)_38%,transparent_72%)]"
        />

        {/* ================= SCENES 6 & 7: REAL 90s PROJECTOR -> ANGLED 3D CINEMA SCREEN ================= */}
        <div
          ref={projectorLayerRef}
          style={{ visibility: "hidden", opacity: 0 }}
          className="pointer-events-none absolute inset-0 z-30 flex flex-col md:flex-row items-center justify-center gap-4 sm:gap-6 md:gap-[5vw] lg:gap-[8vw] px-4 sm:px-8 pb-[max(3.75rem,calc(env(safe-area-inset-bottom)+3rem))] pt-[max(1.25rem,env(safe-area-inset-top))] overflow-hidden bg-[radial-gradient(ellipse_92%_66%_at_50%_46%,#631712_0%,#34090A_56%,#170304_100%)]"
        >
          {/* Desktop/Tablet bespoke full-bleed royal vintage screening hall */}
          {!cinemaHallBroken && (
            <img
              src={INTRO_CONFIG.assets.cinemaHall}
              alt=""
              aria-hidden="true"
              onError={() => setCinemaHallBroken(true)}
              className="hidden md:block pointer-events-none absolute inset-0 w-full h-full object-cover object-center brightness-[1.46] saturate-[1.18] contrast-[1.04] select-none"
            />
          )}

          {/* Mobile responsive royal theatre room: crisp un-cropped ceiling cornice + side pilasters + soft floor glow */}
          <div aria-hidden="true" className="md:hidden pointer-events-none absolute inset-0 overflow-hidden">
            {!cinemaHallBroken && (
              <div
                className="absolute inset-x-0 top-0 w-full overflow-hidden"
                style={{
                  maskImage: "linear-gradient(to bottom, black 0%, black 58%, transparent 100%)",
                  WebkitMaskImage: "linear-gradient(to bottom, black 0%, black 58%, transparent 100%)",
                }}
              >
                <img
                  src={INTRO_CONFIG.assets.cinemaHall}
                  alt=""
                  onError={() => setCinemaHallBroken(true)}
                  className="w-full h-auto max-h-[16dvh] object-cover object-top brightness-[1.4] saturate-[1.16] select-none"
                />
              </div>
            )}
            {/* Subtle ornate gold wall moldings framing the mobile screening hall symmetrically */}
            <div className="absolute inset-y-0 left-2.5 w-px bg-gradient-to-b from-[#D99B48]/45 via-[#C48236]/22 to-[#6E3614]/10" />
            <div className="absolute inset-y-0 left-4 w-px bg-gradient-to-b from-[#FFE0A3]/20 via-[#C48236]/10 to-transparent" />
            <div className="absolute inset-y-0 right-2.5 w-px bg-gradient-to-b from-[#D99B48]/45 via-[#C48236]/22 to-[#6E3614]/10" />
            <div className="absolute inset-y-0 right-4 w-px bg-gradient-to-b from-[#FFE0A3]/20 via-[#C48236]/10 to-transparent" />
            {/* Warm subtle stage floor horizon glow grounded cleanly above bottom controls */}
            <div className="absolute inset-x-0 bottom-[10dvh] h-28 bg-[radial-gradient(ellipse_78%_55%_at_50%_68%,rgba(232,158,64,0.16)_0%,transparent_76%)]" />
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_78%_70%_at_50%_48%,rgba(84,18,14,0.06)_0%,rgba(34,6,6,0.22)_70%,rgba(18,3,4,0.44)_100%)]"
          />

          {/* Mobile-only centered overhead cinema booth lamp + silky conic volumetric light (zero sharp polygon seams!) */}
          <div
            ref={mobileBeamRef}
            aria-hidden="true"
            className="md:hidden pointer-events-none fixed inset-x-0 top-0 z-10 flex flex-col items-center overflow-hidden"
            style={{ height: "58dvh", opacity: 0 }}
          >
            {/* Glowing tungsten projection aperture jewel centered at top theatre arch */}
            <div className="relative z-20 mt-[max(0.5rem,env(safe-area-inset-top))] flex items-center justify-center">
              <span className="block h-2.5 w-10 rounded-full bg-gradient-to-b from-[#6B3818] via-[#D89A48] to-[#52240D] border border-[#FFE4A6]/70 shadow-[0_0_24px_rgba(255,212,126,0.92)]" />
              <span
                className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-28 w-28 rounded-full"
                style={{
                  background:
                    "radial-gradient(circle, rgba(255,250,224,0.92) 0%, rgba(255,204,110,0.42) 32%, rgba(242,158,52,0.12) 60%, transparent 100%)",
                  mixBlendMode: "screen",
                }}
              />
            </div>

            {/* Single continuous feathered volumetric beam fan — bright center melting seamlessly into darkness */}
            <div
              className="pointer-events-none absolute inset-x-0 top-3 h-full"
              style={{
                background:
                  "conic-gradient(from 0deg at 50% 0%, transparent 136deg, rgba(242,172,78,0.08) 149deg, rgba(255,218,140,0.28) 166deg, rgba(255,244,206,0.52) 180deg, rgba(255,218,140,0.28) 194deg, rgba(242,172,78,0.08) 211deg, transparent 224deg)",
                maskImage: "linear-gradient(to bottom, black 0%, black 64%, transparent 100%)",
                WebkitMaskImage: "linear-gradient(to bottom, black 0%, black 64%, transparent 100%)",
                filter: "blur(8px)",
                mixBlendMode: "screen",
              }}
            />
          </div>

          {/* Desktop/Tablet Vintage 90s Dual-Reel Projector facing angled screen across dark theatre air gap */}
          <div
            ref={projectorBodyRef}
            className="hidden md:block relative z-10 shrink-0 md:w-[min(27vw,350px,46dvh)] will-change-transform"
          >
            <div className="relative aspect-square w-full">
              {!projectorBroken ? (
                <img
                  src={INTRO_CONFIG.assets.projector}
                  alt=""
                  onError={() => setProjectorBroken(true)}
                  className="w-full h-full object-contain select-none"
                  style={{
                    maskImage:
                      "radial-gradient(ellipse 48% 48% at 50% 50%, black 60%, transparent 96%)",
                    WebkitMaskImage:
                      "radial-gradient(ellipse 48% 48% at 50% 50%, black 60%, transparent 96%)",
                  }}
                />
              ) : (
                <FallbackProjectorSvg />
              )}

              {/* Warm golden flare right inside the brass lens aperture */}
              <div
                ref={lensFlareRef}
                aria-hidden="true"
                className="absolute left-[81.5%] top-[62.5%] w-16 h-16 rounded-full"
                style={{
                  background:
                    "radial-gradient(circle, rgba(255,248,216,0.96) 0%, rgba(255,198,92,0.58) 38%, rgba(242,148,42,0.14) 68%, transparent 100%)",
                  mixBlendMode: "screen",
                }}
              />

              {/* Realistic volumetric projection beam sweeping ACROSS open dark air gap onto the angled screen face! */}
              <div
                ref={beamRef}
                aria-hidden="true"
                className="pointer-events-none absolute left-[81%] top-[62.5%] w-[24vw] max-w-[360px] h-[54vh] max-h-[500px] -translate-y-1/2 origin-left"
                style={{
                  background:
                    "linear-gradient(90deg, rgba(255,232,168,0.68) 0%, rgba(242,184,84,0.34) 44%, rgba(242,162,62,0.12) 82%, transparent 100%)",
                  clipPath: "polygon(0% 47%, 100% 2%, 100% 94%, 0% 53%)",
                  filter: "blur(9px)",
                  mixBlendMode: "screen",
                }}
              />
            </div>
          </div>

          {/* REAL ANGLED 3D MOVIE-THEATRE PROJECTION SCREEN (velvet-black bezel, brass trim, wall bounce, floor glow — NO side sprockets!) */}
          <div className="relative z-20 mt-14 md:mt-0 w-full max-w-[min(92vw,372px)] sm:max-w-[460px] md:max-w-[min(50vw,680px,calc(68dvh*16/9))] md:w-full">
            {/* Warm ambient projection bounce illuminating the dark maroon theatre wall behind the screen */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-x-10 -inset-y-8 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,204,116,0.22)_0%,rgba(222,126,38,0.08)_46%,transparent_76%)] blur-[18px]"
            />

            {/* Soft stage floor light reflection directly below the cinema screen */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-10 left-[8%] right-[8%] h-8 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(242,178,78,0.26)_0%,transparent_72%)] blur-[10px]"
            />

            <div
              ref={screenWrapRef}
              className="relative w-full aspect-[16/9] rounded-[10px] p-[6px] sm:p-[9px] bg-gradient-to-b from-[#4F2612] via-[#2B1007] to-[#1A0704] border border-[#C98E4A]/70 shadow-[0_28px_72px_rgba(0,0,0,0.92),inset_0_1px_0_rgba(255,232,178,0.38)] will-change-transform"
              style={{
                transformOrigin: isMobile ? "50% 0%" : "0% 50%",
              }}
            >
              {/* Inner matte cinema screen canvas (velvet black masking border) */}
              <div className="relative w-full h-full rounded-[4px] overflow-hidden border-[3px] border-[#0E0403] bg-[#E8CE9E] shadow-[inset_0_0_24px_rgba(24,8,3,0.48)]">
                {/* Warm tungsten-lit matte theatre screen texture */}
                {!screenTexBroken ? (
                  <img
                    src={INTRO_CONFIG.assets.filmScreen}
                    alt=""
                    onError={() => setScreenTexBroken(true)}
                    className="absolute inset-0 w-full h-full object-cover scale-[1.24] select-none"
                  />
                ) : (
                  <div className="absolute inset-0 bg-[radial-gradient(ellipse_72%_72%_at_50%_50%,#F6E3BC_0%,#D2A268_56%,#4A210D_100%)]" />
                )}

                <div
                  ref={screenFlickerRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[#1B0703]"
                  style={{ opacity: 0.05 }}
                />
                <div
                  ref={filmScratchRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-[22%] w-[1px] bg-[#2D1107]"
                  style={{ opacity: 0 }}
                />

                {/* Soft tungsten projector glow washing softly across the angled screen face */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_85%_80%_at_28%_50%,rgba(255,238,196,0.2)_0%,transparent_66%)]"
                />

                {/* Classic leader crosshairs strictly for 3-2-1 countdown */}
                <div
                  ref={crosshairHRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-[1.5px] bg-[#2E1108]"
                  style={{ opacity: 0.55 }}
                />
                <div
                  ref={crosshairVRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-[1.5px] bg-[#2E1108]"
                  style={{ opacity: 0.55 }}
                />

                {/* Centered 3-2-1 Countdown Leader Double-Ring Reticle */}
                <div
                  ref={countdownRingRef}
                  className="absolute inset-0 flex items-center justify-center"
                >
                  <svg
                    viewBox="0 0 120 120"
                    className="w-[46%] md:w-[44%] max-w-[260px] aspect-square"
                    aria-hidden="true"
                  >
                    <circle cx="60" cy="60" r="54" fill="none" stroke="#2D1008" strokeWidth="1.5" opacity="0.65" />
                    <circle cx="60" cy="60" r="46" fill="none" stroke="#2D1008" strokeWidth="2.1" opacity="0.85" />
                    <circle
                      ref={countdownSweepRef}
                      cx="60"
                      cy="60"
                      r="46"
                      fill="none"
                      stroke="#230A04"
                      strokeWidth="3.8"
                      strokeDasharray={`${2 * Math.PI * 46}`}
                      strokeDashoffset={`${2 * Math.PI * 46}`}
                      transform="rotate(-90 60 60)"
                      opacity="0.72"
                    />
                  </svg>
                  <div
                    ref={countdownDigitRef}
                    className="absolute font-sans font-extrabold text-[#240B06] leading-none will-change-transform drop-shadow-[0_1px_0_rgba(255,240,206,0.45)]"
                    style={{ fontSize: isMobile ? "4.1rem" : "clamp(4.4rem, 8.8vw, 7.6rem)" }}
                  >
                    {countdownDigit}
                  </div>
                </div>

                {/* MINIMAL VINTAGE-FRAMED ARCHIVAL PHOTO centered on the warm weathered cinema screen */}
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-2.5 sm:p-5 md:p-6">
                  <div
                    ref={reelFrameRef}
                    style={{ opacity: 0 }}
                    className="relative w-[78%] sm:w-[70%] md:w-[64%] h-[78%] sm:h-[74%] p-[5px] sm:p-[8px] md:p-[9px] rounded-[4px] bg-[linear-gradient(145deg,#FAECD0_0%,#EBD1A0_55%,#D4AD72_100%)] border-[2px] border-[#5E3518] shadow-[0_14px_34px_rgba(24,8,2,0.58),0_2px_0_rgba(255,244,218,0.55),inset_0_0_0_1px_rgba(94,53,24,0.45)]"
                  >
                    {/* Ornate antique-gold vintage corner photo-mount brackets */}
                    <span aria-hidden="true" className="pointer-events-none absolute -top-[2px] -left-[2px] w-3.5 h-3.5 sm:w-4 sm:h-4 border-t-[2.5px] border-l-[2.5px] border-[#D99B47]" />
                    <span aria-hidden="true" className="pointer-events-none absolute -top-[2px] -right-[2px] w-3.5 h-3.5 sm:w-4 sm:h-4 border-t-[2.5px] border-r-[2.5px] border-[#D99B47]" />
                    <span aria-hidden="true" className="pointer-events-none absolute -bottom-[2px] -left-[2px] w-3.5 h-3.5 sm:w-4 sm:h-4 border-b-[2.5px] border-l-[2.5px] border-[#D99B47]" />
                    <span aria-hidden="true" className="pointer-events-none absolute -bottom-[2px] -right-[2px] w-3.5 h-3.5 sm:w-4 sm:h-4 border-b-[2.5px] border-r-[2.5px] border-[#D99B47]" />

                    {/* Inner double-hairline recessed vintage photograph window (all 5 imgs pre-mounted!) */}
                    <div className="relative w-full h-full overflow-hidden rounded-[2px] border-[1.5px] border-[#4A2610] bg-[#1A0604] shadow-[inset_0_0_16px_rgba(0,0,0,0.55)]">
                      {photoUrls.map((url, idx) => (
                        <img
                          key={`reel-layer-${idx}`}
                          src={url}
                          alt={INTRO_CONFIG.photos[idx]?.alt ?? "Event photo"}
                          style={{ opacity: idx === activePhotoIdx ? 1 : 0 }}
                          className="absolute inset-0 w-full h-full object-cover brightness-[0.98] contrast-[1.06] sepia-[0.14]"
                        />
                      ))}
                      {/* Subtle archival edge vignette + projected warmth */}
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_54%,rgba(28,10,4,0.44)_100%)]"
                      />
                      {/* Brief mechanical shutter flash dip */}
                      <div
                        ref={reelFlashRef}
                        style={{ opacity: 0 }}
                        className="absolute inset-0 bg-[#FFF0D2]"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Expanding final RECTANGULAR photo (#5) zooming cleanly from exact film-gate bounds */}
        <div
          ref={expandPhotoRef}
          aria-hidden="true"
          style={{ visibility: "hidden", opacity: 0 }}
          className="pointer-events-none fixed inset-0 z-30 overflow-hidden will-change-transform rounded-[6px]"
        >
          <img
            src={photoUrls[4]}
            alt=""
            className="w-full h-full object-cover sepia-[0.06] contrast-[1.04]"
          />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(56,14,10,0.22)_0%,rgba(22,4,5,0.78)_100%)]" />
        </div>

        {/* ================= SCENES 8-9: GRAND THEATRE LEGACY & CURTAINS ================= */}
        <div
          ref={theatreLayerRef}
          style={{ visibility: "hidden", opacity: 0 }}
          className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_92%_68%_at_50%_40%,#5E1410_0%,#2C0607_58%,#140203_100%)] pb-14"
        >
          {!seatsBroken ? (
            <>
              {/* Desktop/Tablet full-bleed auditorium plate */}
              <img
                src={INTRO_CONFIG.assets.theatreSeats}
                alt=""
                onError={() => setSeatsBroken(true)}
                className="hidden md:block absolute inset-0 w-full h-full object-cover object-bottom brightness-[1.24] saturate-[1.16] select-none"
              />
              {/* Mobile Goldilocks-scaled theatre stage & velvet seats (rich & proportioned — no tiny crumbs, no giant zoom!) */}
              <div
                aria-hidden="true"
                className="md:hidden absolute inset-x-0 bottom-0 h-[66dvh] w-full overflow-hidden"
                style={{
                  maskImage:
                    "linear-gradient(to top, black 0%, black 58%, transparent 100%)",
                  WebkitMaskImage:
                    "linear-gradient(to top, black 0%, black 58%, transparent 100%)",
                }}
              >
                <img
                  src={INTRO_CONFIG.assets.theatreSeats}
                  alt=""
                  onError={() => setSeatsBroken(true)}
                  className="w-full h-full object-cover object-bottom brightness-[1.2] saturate-[1.16] select-none"
                />
              </div>

              {/* Subtle royal golden arched theatre proscenium cornice across top on mobile */}
              <svg
                viewBox="0 0 400 88"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="md:hidden pointer-events-none absolute inset-x-0 top-0 h-[11dvh] max-h-[96px] w-full opacity-85"
                fill="none"
              >
                <defs>
                  <linearGradient id="mobProscenium" x1="0" y1="0" x2="0" y2="88" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#1B0304" />
                    <stop offset="72%" stopColor="#4A0A0B" />
                    <stop offset="100%" stopColor="#320506" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path d="M0,0 H400 V34 Q200,88 0,34 Z" fill="url(#mobProscenium)" />
                <path d="M0,34 Q200,88 400,34" stroke="#E5B060" strokeWidth="1.8" opacity="0.68" />
                <path d="M0,28 Q200,80 400,28" stroke="#FFE4A6" strokeWidth="0.7" opacity="0.4" />
              </svg>
            </>
          ) : (
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[radial-gradient(ellipse_78%_55%_at_50%_74%,#701C12_0%,#2E0708_55%,#140203_100%)]"
            />
          )}

          {/* Soft wide theatre stage wash + warm center halo behind title */}
          <div
            ref={spotlightRef}
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-[82vh]"
            style={{
              background:
                "radial-gradient(ellipse 76% 52% at 50% 42%, rgba(255,214,132,0.24) 0%, rgba(242,158,56,0.1) 46%, transparent 76%)",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[110vw] md:w-[68vw] max-w-[780px] h-[62vh] opacity-25"
            style={{
              background:
                "radial-gradient(ellipse 52% 85% at 50% 0%, rgba(255,228,154,0.6) 0%, rgba(242,168,62,0.12) 55%, transparent 100%)",
              filter: "blur(24px)",
            }}
          />

          <div
            ref={legacyGroupRef}
            style={{ opacity: 0 }}
            className="relative z-10 flex flex-col items-center text-center max-w-[90vw] px-4 sm:px-6 -mt-6 md:-mt-16 will-change-transform"
          >
            <h2
              ref={legacySheenRef}
              className="font-crest italic font-bold text-[clamp(2.05rem,9.4vw,5.6rem)] leading-[1.16] px-2 py-1 text-balance"
              style={{
                backgroundImage:
                  "linear-gradient(110deg, #C67E2B 0%, #F4C874 28%, #FFF8DC 44%, #FFFFFF 50%, #FFF8DC 56%, #F4C874 72%, #C67E2B 100%)",
                backgroundSize: "240% 100%",
                backgroundPosition: "125% 50%",
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                color: "transparent",
                filter: "drop-shadow(0 6px 30px rgba(245, 174, 72, 0.44))",
              }}
            >
              {INTRO_CONFIG.legacyLine}
            </h2>
            <div className="mt-4 flex items-center justify-center gap-3.5" aria-hidden="true">
              <span className="h-px w-20 sm:w-36 bg-gradient-to-r from-transparent to-[#F2B65A]" />
              <span className="h-2.5 w-2.5 rotate-45 border border-[#FFE4A6] bg-[#5C0607] shadow-[0_0_12px_rgba(255,204,116,0.75)]" />
              <span className="h-px w-20 sm:w-36 bg-gradient-to-l from-transparent to-[#F2B65A]" />
            </div>
          </div>
        </div>
      </div>

      {/* ================= SCENE 9/11: DEEP VELVET RED THEATRE CURTAINS ================= */}
      <div
        ref={curtainLeftRef}
        aria-hidden="true"
        style={{ opacity: 0, transform: "translate3d(-104%, 0, 0)" }}
        className="pointer-events-none fixed inset-y-0 left-0 z-40 w-[52vw] will-change-transform"
      >
        <div
          className="w-full h-full relative"
          style={{
            backgroundImage:
              "repeating-linear-gradient(90deg, #2D0405 0%, #6D0D0F 5%, #9B1618 10%, #5B0A0C 16%, #240304 20%)",
            boxShadow: "inset -22px 0 42px rgba(0,0,0,0.72), 10px 0 32px rgba(0,0,0,0.78)",
          }}
        >
          <div className="absolute inset-y-0 right-0 w-[5px] sm:w-[7px] bg-gradient-to-b from-[#B4702B] via-[#FFE2A2] to-[#8C4918] opacity-90" />
        </div>
      </div>

      <div
        ref={curtainRightRef}
        aria-hidden="true"
        style={{ opacity: 0, transform: "translate3d(104%, 0, 0)" }}
        className="pointer-events-none fixed inset-y-0 right-0 z-40 w-[52vw] will-change-transform"
      >
        <div
          className="w-full h-full relative"
          style={{
            backgroundImage:
              "repeating-linear-gradient(90deg, #240304 0%, #5B0A0C 5%, #9B1618 11%, #6D0D0F 16%, #2D0405 20%)",
            boxShadow: "inset 22px 0 42px rgba(0,0,0,0.72), -10px 0 32px rgba(0,0,0,0.78)",
          }}
        >
          <div className="absolute inset-y-0 left-0 w-[5px] sm:w-[7px] bg-gradient-to-b from-[#B4702B] via-[#FFE2A2] to-[#8C4918] opacity-90" />
        </div>
      </div>

      <div
        ref={curtainSeamGlowRef}
        aria-hidden="true"
        style={{ opacity: 0 }}
        className="pointer-events-none fixed inset-y-0 left-1/2 -translate-x-1/2 z-50 w-10 bg-[radial-gradient(ellipse_at_center,rgba(255,224,148,0.5)_0%,transparent_72%)] transition-opacity duration-200"
      />

      {/* ================= SAFE UTILITY CONTROLS ================= */}
      <div className="fixed inset-x-0 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-[60] flex items-center justify-between pl-[max(1.25rem,env(safe-area-inset-left))] pr-[max(1.25rem,env(safe-area-inset-right))] sm:px-8 pointer-events-none">
        <div>
          {started && audioBlocked && !soundReady && (
            <button
              type="button"
              onClick={handleToggleAudio}
              className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-[#F2C379]/75 bg-[#310708]/95 px-3.5 py-2 text-[11px] sm:text-xs font-extrabold tracking-wide text-[#FFE8B8] shadow-[0_6px_18px_rgba(0,0,0,0.62)] sm:backdrop-blur-sm hover:border-[#FFE7AD] hover:bg-[#5C0607] transition-colors cursor-pointer"
            >
              <VolumeX className="w-3.5 h-3.5 text-[#F2B65A]" />
              <span>Tap for sound</span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={finishIntro}
          className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-[#DEA975]/55 bg-[#260506]/95 px-4 py-2 text-[11px] sm:text-xs font-bold tracking-wide text-[#FBE9CA] shadow-[0_6px_18px_rgba(0,0,0,0.6)] sm:backdrop-blur-sm hover:border-[#FFE4A6] hover:bg-[#5C0607] hover:text-white transition-colors cursor-pointer"
        >
          <span>Skip intro</span>
          <FastForward className="w-3.5 h-3.5 text-[#F2B65A]" />
        </button>
      </div>
    </div>
  );
}

function FallbackProjectorSvg() {
  return (
    <svg viewBox="0 0 280 280" className="w-full h-full" fill="none" aria-hidden="true">
      <circle cx="88" cy="84" r="46" stroke="#EAB464" strokeWidth="5" fill="#2A0B07" />
      <circle cx="88" cy="84" r="14" stroke="#F2C87A" strokeWidth="3" fill="#4A170D" />
      <circle cx="176" cy="70" r="52" stroke="#EAB464" strokeWidth="5" fill="#2A0B07" />
      <circle cx="176" cy="70" r="16" stroke="#F2C87A" strokeWidth="3" fill="#4A170D" />
      <rect x="66" y="132" width="128" height="86" rx="10" fill="#4A1D0E" stroke="#EAB464" strokeWidth="3" />
      <rect x="194" y="154" width="48" height="40" rx="4" fill="#6E3514" stroke="#FFE0A3" strokeWidth="2.5" />
      <ellipse cx="242" cy="174" rx="7" ry="18" fill="#FFE8A8" opacity="0.85" />
      <rect x="54" y="218" width="152" height="14" rx="4" fill="#2E0F06" stroke="#C98A3E" strokeWidth="2" />
    </svg>
  );
}

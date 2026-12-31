"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Bell,
  ChevronLeft,
  ChevronRight,
  Code2,
  Rocket,
  Trophy,
  Users,
  X,
} from "lucide-react";
import { GLIMPSE_ASSETS, GLIMPSE_PHOTOS, type GlimpsePhoto } from "@/lib/glimpseConfig";
import { GoldFlourish } from "./OrnamentalSvg";
import { ScrollRoller } from "./ScrollRoller";

const GLIMPSE_CARDS = [
  { Icon: Code2, line1: "Exciting", line2: "Challenges" },
  { Icon: Users, line1: "Build", line2: "with Peers" },
  { Icon: Trophy, line1: "Win", line2: "Prizes" },
  { Icon: Rocket, line1: "Create", line2: "Real Impact" },
] as const;

// Cosine-curved vintage film strip math matched to the exact 1600 x 900 reference wave
const FILM_X_START = 186;
const FILM_X_END = 1414;
const FILM_HEIGHT = 144;
const FILM_PAD_Y = 18;

function filmTopY(x: number): number {
  return 434 + 19 * Math.cos((2 * Math.PI * (x - 800)) / 720);
}

function filmSlopeDeg(x: number): number {
  const dy =
    -19 * ((2 * Math.PI) / 720) * Math.sin((2 * Math.PI * (x - 800)) / 720);
  return (Math.atan(dy) * 180) / Math.PI;
}

function buildBandPath(
  x0: number,
  x1: number,
  topOffset: number,
  botOffset: number,
  steps = 48
): string {
  const topPts: string[] = [];
  const botPts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const x = x0 + ((x1 - x0) * i) / steps;
    const yt = filmTopY(x) + topOffset;
    const yb = filmTopY(x) + botOffset;
    topPts.push(`${i === 0 ? "M" : "L"}${x.toFixed(1)},${yt.toFixed(1)}`);
    botPts.unshift(`L${x.toFixed(1)},${yb.toFixed(1)}`);
  }
  return `${topPts.join(" ")} ${botPts.join(" ")} Z`;
}

function buildWaveStroke(x0: number, x1: number, yOffset: number, steps = 56): string {
  const pts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const x = x0 + ((x1 - x0) * i) / steps;
    const y = filmTopY(x) + yOffset;
    pts.push(`${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return pts.join(" ");
}

export interface GlimpseViewProps {
  onBack: () => void;
  onOpenNotify: () => void;
  loadedMap: Record<string, boolean>;
  scrollContentRef: React.RefObject<HTMLDivElement | null>;
  leftRollerRef: React.RefObject<HTMLDivElement | null>;
  rightRollerRef: React.RefObject<HTMLDivElement | null>;
  desktopSheetRef: React.RefObject<HTMLDivElement | null>;
  mobileSheetRef: React.RefObject<HTMLDivElement | null>;
  topRollerRef: React.RefObject<HTMLDivElement | null>;
  bottomRollerRef: React.RefObject<HTMLDivElement | null>;
  isDesktop: boolean;
}

/**
 * Full-screen 1600x900 proportional "Coming Soon — Past Editions Glimpse" view
 * matching the reference composition closely while keeping all text real HTML/SVG,
 * fonts unified to Almendra + Nunito Sans, and mobile film strip swipeable.
 */
export function GlimpseView({
  onBack,
  onOpenNotify,
  loadedMap,
  scrollContentRef,
  leftRollerRef,
  rightRollerRef,
  desktopSheetRef,
  mobileSheetRef,
  topRollerRef,
  bottomRollerRef,
  isDesktop,
}: GlimpseViewProps) {
  const [bgError, setBgError] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const [templeSketchOk, setTempleSketchOk] = useState(true);
  const [lighthouseSketchOk, setLighthouseSketchOk] = useState(true);
  const [brokenIds, setBrokenIds] = useState<Record<string, boolean>>({});
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [mobileIndex, setMobileIndex] = useState(0);

  const reelGroupRef = useRef<SVGGElement | null>(null);
  const reelPausedRef = useRef(false);
  const mobileCarouselPausedRef = useRef(false);
  const mobileResumeTimerRef = useRef<number | null>(null);
  const carouselTouchXRef = useRef<number | null>(null);
  const lightboxOpenRef = useRef(false);
  const touchStartXRef = useRef<number | null>(null);

  useEffect(() => {
    lightboxOpenRef.current = lightboxIndex !== null;
  }, [lightboxIndex]);

  const markBroken = (id: string) => {
    setBrokenIds((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  };

  // Precompute exact curved film strip gate, infinite reel cycle geometry, and angled sprocket holes
  const filmGeom = useMemo(() => {
    const outerBand = buildBandPath(FILM_X_START, FILM_X_END, 0, FILM_HEIGHT, 64);
    const innerEdgeTop = buildWaveStroke(FILM_X_START, FILM_X_END, 2.5, 64);
    const innerEdgeBot = buildWaveStroke(FILM_X_START, FILM_X_END, FILM_HEIGHT - 2.5, 64);
    const trackEdgeTop = buildWaveStroke(FILM_X_START, FILM_X_END, FILM_PAD_Y - 1, 64);
    const trackEdgeBot = buildWaveStroke(FILM_X_START, FILM_X_END, FILM_HEIGHT - FILM_PAD_Y + 1, 64);
    const aperturePath = buildBandPath(
      FILM_X_START,
      FILM_X_END,
      FILM_PAD_Y,
      FILM_HEIGHT - FILM_PAD_Y,
      64
    );

    const slotW = 216;
    const gap = 12;
    const stride = slotW + gap;
    const cycleW = GLIMPSE_PHOTOS.length * stride;
    const copies = Math.max(2, Math.ceil(1500 / cycleW) + 1);
    const frameY = 433;
    const frameH = 146;

    const reelFrames: {
      photo: GlimpsePhoto;
      logicalIdx: number;
      x: number;
      w: number;
      key: string;
    }[] = [];
    for (let c = 0; c < copies; c++) {
      GLIMPSE_PHOTOS.forEach((photo, idx) => {
        reelFrames.push({
          photo,
          logicalIdx: idx,
          x: FILM_X_START + c * cycleW + idx * stride,
          w: slotW,
          key: `reel-${c}-${photo.id}`,
        });
      });
    }

    // Angled square sprocket holes along top and bottom borders
    const holes: { x: number; y: number; rot: number; key: string }[] = [];
    for (let x = FILM_X_START + 18; x <= FILM_X_END - 18; x += 26) {
      const rot = filmSlopeDeg(x);
      holes.push({ x, y: filmTopY(x) + 10, rot, key: `t-${x}` });
      holes.push({ x, y: filmTopY(x) + FILM_HEIGHT - 10, rot, key: `b-${x}` });
    }

    return {
      outerBand,
      innerEdgeTop,
      innerEdgeBot,
      trackEdgeTop,
      trackEdgeBot,
      aperturePath,
      reelFrames,
      cycleW,
      gap,
      frameY,
      frameH,
      holes,
    };
  }, []);

  // Desktop 60fps infinite curved film-strip reel (smooth hover pause, zero React re-renders!)
  useEffect(() => {
    if (!isDesktop) return;
    const g = reelGroupRef.current;
    if (!g) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      g.setAttribute("transform", "translate(0 0)");
      return;
    }

    let rafId = 0;
    let last = performance.now();
    let offset = 0;
    let speed = 36; // px/sec (~31.7s per 5-photo cycle)
    const BASE_SPEED = 36;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const targetSpeed =
        reelPausedRef.current || lightboxOpenRef.current ? 0 : BASE_SPEED;
      speed += (targetSpeed - speed) * Math.min(1, dt * 6);
      offset -= speed * dt;
      if (offset <= -filmGeom.cycleW) {
        offset += filmGeom.cycleW;
      }
      g.setAttribute("transform", `translate(${offset.toFixed(2)} 0)`);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isDesktop, filmGeom.cycleW]);

  // Mobile/Tablet infinite auto-advancing 3-card perspective carousel (pauses cleanly on touch/lightbox)
  useEffect(() => {
    if (isDesktop) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const id = window.setInterval(() => {
      if (mobileCarouselPausedRef.current || lightboxOpenRef.current) return;
      setMobileIndex((prev) => (prev + 1) % GLIMPSE_PHOTOS.length);
    }, 3600);

    return () => {
      window.clearInterval(id);
      if (mobileResumeTimerRef.current) window.clearTimeout(mobileResumeTimerRef.current);
    };
  }, [isDesktop]);

  // Keyboard navigation while lightbox is open
  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIndex(null);
      if (e.key === "ArrowRight") {
        setLightboxIndex((prev) =>
          prev === null ? 0 : (prev + 1) % GLIMPSE_PHOTOS.length
        );
      }
      if (e.key === "ArrowLeft") {
        setLightboxIndex((prev) =>
          prev === null
            ? 0
            : (prev - 1 + GLIMPSE_PHOTOS.length) % GLIMPSE_PHOTOS.length
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIndex]);

  const pauseMobileCarousel = () => {
    mobileCarouselPausedRef.current = true;
    if (mobileResumeTimerRef.current) {
      window.clearTimeout(mobileResumeTimerRef.current);
      mobileResumeTimerRef.current = null;
    }
  };

  const scheduleResumeMobileCarousel = () => {
    if (mobileResumeTimerRef.current) window.clearTimeout(mobileResumeTimerRef.current);
    mobileResumeTimerRef.current = window.setTimeout(() => {
      mobileCarouselPausedRef.current = false;
    }, 2400);
  };

  const stepMobileCarousel = (delta: number) => {
    pauseMobileCarousel();
    setMobileIndex(
      (prev) => (prev + delta + GLIMPSE_PHOTOS.length) % GLIMPSE_PHOTOS.length
    );
    scheduleResumeMobileCarousel();
  };

  const prevMobileIdx = (mobileIndex - 1 + GLIMPSE_PHOTOS.length) % GLIMPSE_PHOTOS.length;
  const nextMobileIdx = (mobileIndex + 1) % GLIMPSE_PHOTOS.length;

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden bg-[#2E0708] select-none"
      role="region"
      aria-label="Hackotsava 2027 — A Glimpse of Past Editions"
    >
      {/* Full-bleed atmospheric Coastal Karnataka backdrop */}
      <GlimpseBackdrop bgError={bgError} onBgError={() => setBgError(true)} />

      {/* Deep oxblood-maroon outer veil matching reference mobile frame tone & density */}
      <div
        aria-hidden="true"
        className="lg:hidden pointer-events-none fixed inset-0 z-[5] bg-[linear-gradient(180deg,rgba(46,6,7,0.48)_0%,rgba(46,6,7,0.72)_48%,rgba(28,4,5,0.92)_100%)]"
      />

      {/* Subtle floating top utility controls (Back to Coming Soon Scroll + Notify Me) */}
      <div
        data-g-reveal="controls"
        className="pointer-events-none fixed inset-x-0 top-0 z-[60] flex items-center justify-between pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] pt-[max(0.625rem,env(safe-area-inset-top))] pb-2 sm:px-5 sm:pt-[max(0.75rem,env(safe-area-inset-top))]"
      >
        <button
          type="button"
          onClick={onBack}
          className="pointer-events-auto inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[#EAB874]/55 bg-[#2F0607]/90 sm:bg-[#2F0607]/80 px-3.5 py-1.5 text-[11px] sm:text-xs font-bold tracking-wide text-[#FBE9CA] sm:backdrop-blur-sm hover:border-[#FFE4A4] hover:bg-[#5C0607] hover:text-white transition-[background-color,border-color,color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back</span>
        </button>

        <button
          type="button"
          onClick={onOpenNotify}
          className="pointer-events-auto btn-notify-gold inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] sm:text-xs font-extrabold tracking-wide cursor-pointer"
        >
          <Bell className="w-3.5 h-3.5" strokeWidth={2.3} />
          <span>Notify Me</span>
        </button>
      </div>

      {/* ================= DESKTOP 1600 x 900 PROPORTIONAL STAGE (>= 1024px) ================= */}
      {isDesktop ? (
        <div
          ref={scrollContentRef}
          style={{ opacity: 0 }}
          className="relative z-10 w-full h-full flex items-center justify-center overflow-hidden"
        >
          {/* Proportional 16:9 canvas scaling mathematically 1:1 from split-screen laptops up to 1600x900 & 4K */}
          <div
            className="glimpse-canvas relative shrink-0"
            style={{
              width: "min(100vw, calc(100dvh * 16 / 9))",
              height: "min(100dvh, calc(100vw * 9 / 16))",
            }}
          >
            {/* Unified SVG layer for arch frame, gliding gold birds, faint backdrop wave shine */}
            <svg
              viewBox="0 0 1600 900"
              className="pointer-events-none absolute inset-0 w-full h-full overflow-visible"
              fill="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="gArchBorder" x1="215" y1="0" x2="1385" y2="300" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#9A531C" />
                  <stop offset="22%" stopColor="#F2B65A" />
                  <stop offset="50%" stopColor="#FFE4A6" />
                  <stop offset="78%" stopColor="#F2B65A" />
                  <stop offset="100%" stopColor="#9A531C" />
                </linearGradient>
                <linearGradient id="gArchFill" x1="800" y1="20" x2="800" y2="340" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#5C110F" stopOpacity="0.9" />
                  <stop offset="55%" stopColor="#42090B" stopOpacity="0.88" />
                  <stop offset="100%" stopColor="#2B0506" stopOpacity="0.82" />
                </linearGradient>
              </defs>

              {/* Authentic scalloped temple-arch header frame curving seamlessly behind both tilted rollers */}
              <path
                d="M222,344 C264,296 306,276 336,262 C356,226 388,184 446,174 C462,172 470,164 476,158 C518,146 556,130 590,104 C600,96 608,88 618,84 C676,40 738,20 800,18 C862,20 924,40 982,84 C992,88 1000,96 1010,104 C1044,130 1082,146 1124,158 C1130,164 1138,172 1154,174 C1212,184 1244,226 1264,262 C1294,276 1336,296 1378,344 Z"
                fill="url(#gArchFill)"
                stroke="#2A0405"
                strokeWidth="12"
                strokeLinejoin="round"
              />
              <path
                d="M222,344 C264,296 306,276 336,262 C356,226 388,184 446,174 C462,172 470,164 476,158 C518,146 556,130 590,104 C600,96 608,88 618,84 C676,40 738,20 800,18 C862,20 924,40 982,84 C992,88 1000,96 1010,104 C1044,130 1082,146 1124,158 C1130,164 1138,172 1154,174 C1212,184 1244,226 1264,262 C1294,276 1336,296 1378,344"
                stroke="url(#gArchBorder)"
                strokeWidth="6.8"
                strokeLinejoin="round"
              />
              <path
                d="M242,338 C280,298 318,282 350,270 C368,236 398,196 454,188 C470,186 478,178 486,172 C526,160 562,144 596,118 C606,110 614,102 624,98 C680,56 740,38 800,36 C860,38 920,56 976,98 C986,102 994,110 1004,118 C1038,144 1074,160 1114,172 C1122,178 1130,186 1146,188 C1202,196 1232,236 1250,270 C1282,282 1320,298 1358,338"
                stroke="#FFE0A3"
                strokeWidth="1.6"
                opacity="0.76"
                strokeLinejoin="round"
              />

              {/* Small gold gliding birds framing both sides of the header */}
              <g className="animate-bird-float-l">
                <GoldBird x={148} y={142} s={1.1} />
                <GoldBird x={228} y={196} s={0.82} />
              </g>
              <g className="animate-bird-float-r">
                <GoldBird x={1326} y={118} s={0.85} flip />
                <GoldBird x={1418} y={168} s={1.25} flip />
                <GoldBird x={1354} y={208} s={0.78} flip />
              </g>
            </svg>

            {/* ================= CIRCULAR LOGO (flex-centered wrapper — zero GSAP transform conflict!) ================= */}
            <div
              className="pointer-events-none absolute inset-x-0 z-40 flex justify-center"
              style={{ top: "0.4%" }}
            >
              <div
                data-g-reveal="logo"
                className="rounded-full p-[0.34%] bg-gradient-to-b from-[#FFE6AA] via-[#E5A34E] to-[#8C4918] shadow-[0_10px_28px_rgba(12,2,2,0.75),0_0_28px_rgba(255,168,62,0.45)]"
                style={{ width: "8.8%", aspectRatio: "1 / 1" }}
              >
                <div className="w-full h-full rounded-full overflow-hidden border-[2px] border-[#4A0A0B] bg-[#F7EAD2]">
                  {!logoError ? (
                    <img
                      src={GLIMPSE_ASSETS.logo}
                      alt="Hackotsava 2027 crest logo"
                      onError={() => setLogoError(true)}
                      className="w-full h-full object-cover scale-[1.08]"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-[#5C0607] text-[#F7DFB3] font-crest font-bold text-xs">
                      <span>HACK</span>
                      <span className="text-[#F2B65A]">2027</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* ================= HEADER TEXT (zero clipping on H descender or kicker top) ================= */}
            <div
              data-g-reveal="header"
              className="absolute inset-x-0 z-30 flex items-center justify-center gap-[1%]"
              style={{ top: "16.8%" }}
            >
              <span className="inline-flex items-center">
                <span className="h-[1px] w-[4.5vw] max-w-[68px] bg-gradient-to-r from-transparent to-[#F2B65A]" />
                <span className="ml-1 h-1.5 w-1.5 rotate-45 border border-[#FFE0A3]" />
              </span>
              <p
                className="font-sans font-extrabold uppercase tracking-[0.22em] text-[#FCE4BE] leading-[1.25] whitespace-nowrap"
                style={{ fontSize: "clamp(9px, 0.98cqw, 15.5px)" }}
              >
                A National Level Hackathon
              </p>
              <span className="inline-flex items-center">
                <span className="mr-1 h-1.5 w-1.5 rotate-45 border border-[#FFE0A3]" />
                <span className="h-[1px] w-[4.5vw] max-w-[68px] bg-gradient-to-l from-transparent to-[#F2B65A]" />
              </span>
            </div>

            <div
              data-g-reveal="header"
              className="absolute inset-x-0 z-30 flex justify-center overflow-visible"
              style={{ top: "19.2%" }}
            >
              <h1
                className="font-display leading-[1.28] tracking-[0.015em] px-2 pt-0.5 pb-1.5 bg-gradient-to-b from-[#FFF3C8] via-[#F2B65A] to-[#C9812F] bg-clip-text text-transparent whitespace-nowrap"
                style={{
                  fontSize: "clamp(24px, 3.85cqw, 62px)",
                  filter: "drop-shadow(0 4px 10px rgba(18, 2, 2, 0.85))",
                }}
              >
                <span className="inline-block">H</span>
                <span className="font-crest font-bold tracking-[0.035em] text-[0.78em] align-[0.04em]">
                  ACKOTSAVA
                </span>{" "}
                <span className="text-[0.88em]">2027</span>
              </h1>
            </div>

            <div
              data-g-reveal="header"
              className="absolute inset-x-0 z-30 flex items-center justify-center gap-[1%]"
              style={{ top: "28.0%" }}
            >
              <span className="h-[1px] w-[4vw] max-w-[60px] bg-gradient-to-r from-transparent to-[#F2B65A]/80" />
              <p
                className="font-crest italic font-bold text-[#FBEAD0] leading-[1.35] tracking-[0.03em] whitespace-nowrap drop-shadow-[0_2px_6px_rgba(18,2,2,0.88)]"
                style={{ fontSize: "clamp(10px, 1.32cqw, 21px)" }}
              >
                Imagine • Create • Celebrate
              </p>
              <span className="h-[1px] w-[4vw] max-w-[60px] bg-gradient-to-l from-transparent to-[#F2B65A]/80" />
            </div>

            {/* ================= CENTRE: CURVED WAVY OPEN PARCHMENT SCROLL (unrolls outward!) ================= */}
            <div className="absolute inset-0 z-20 pointer-events-none">
              <div
                ref={desktopSheetRef}
                className="relative w-full h-full pointer-events-auto"
                style={{ clipPath: "inset(0px 50% 0px 50%)" }}
              >
                <svg
                  viewBox="0 0 1600 900"
                  className="w-full h-full overflow-visible"
                  fill="none"
                  aria-label="Curved parchment scroll displaying 5 past edition memories"
                >
                  <defs>
                    <linearGradient id="gParchmentFill" x1="200" y1="300" x2="1400" y2="660" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#D69A59" />
                      <stop offset="14%" stopColor="#F2CA8B" />
                      <stop offset="50%" stopColor="#FAE6BC" />
                      <stop offset="86%" stopColor="#F0C480" />
                      <stop offset="100%" stopColor="#CE8D4E" />
                    </linearGradient>
                    <linearGradient id="gFilmGold" x1="188" y1="440" x2="1412" y2="610" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#8A4D18" />
                      <stop offset="16%" stopColor="#E6B25E" />
                      <stop offset="50%" stopColor="#FFDFA0" />
                      <stop offset="84%" stopColor="#DF9F48" />
                      <stop offset="100%" stopColor="#834514" />
                    </linearGradient>
                    <linearGradient id="gWarmPhotoTint" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#8A4816" stopOpacity="0.14" />
                      <stop offset="50%" stopColor="#F2B65A" stopOpacity="0.1" />
                      <stop offset="100%" stopColor="#3B1606" stopOpacity="0.22" />
                    </linearGradient>
                    <linearGradient id="gLeftPaperShade" x1="168" y1="0" x2="290" y2="0" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#5C280B" stopOpacity="0.58" />
                      <stop offset="100%" stopColor="#6A3312" stopOpacity="0" />
                    </linearGradient>
                    <linearGradient id="gRightPaperShade" x1="1432" y1="0" x2="1310" y2="0" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#5C280B" stopOpacity="0.58" />
                      <stop offset="100%" stopColor="#6A3312" stopOpacity="0" />
                    </linearGradient>
                    <pattern id="gParchmentTex" width="420" height="420" patternUnits="userSpaceOnUse">
                      <image href={GLIMPSE_ASSETS.parchment} width="420" height="420" opacity="0.42" preserveAspectRatio="xMidYMid slice" />
                    </pattern>
                    <filter id="gScrollGlow" x="-10%" y="-20%" width="120%" height="140%">
                      <feDropShadow dx="0" dy="12" stdDeviation="16" floodColor="#150201" floodOpacity="0.72" />
                      <feDropShadow dx="0" dy="0" stdDeviation="9" floodColor="#FF9A2E" floodOpacity="0.65" />
                    </filter>
                    <filter id="gEdgeFlare" x="-30%" y="-30%" width="160%" height="160%">
                      <feGaussianBlur stdDeviation="16" />
                    </filter>
                    <clipPath id="gScrollBodyClip">
                      <path d="M234,332 C358,292 480,286 604,324 C732,356 868,356 996,324 C1120,286 1242,292 1366,332 L1430,628 C1292,676 1126,668 972,652 C858,640 742,640 628,652 C474,668 308,676 170,628 Z" />
                    </clipPath>
                    <clipPath id="gFilmApertureClip">
                      <path d={filmGeom.aperturePath} />
                    </clipPath>
                  </defs>

                  {/* Rich glowing orange rim light halos along curved scroll edges & tilted cylinders */}
                  <ellipse cx="210" cy="634" rx="130" ry="26" fill="#FF9A2E" opacity="0.82" filter="url(#gEdgeFlare)" />
                  <ellipse cx="1390" cy="634" rx="130" ry="26" fill="#FF9A2E" opacity="0.82" filter="url(#gEdgeFlare)" />
                  <ellipse cx="238" cy="528" rx="68" ry="96" fill="#FF9A2E" opacity="0.54" filter="url(#gEdgeFlare)" />
                  <ellipse cx="1362" cy="528" rx="68" ry="96" fill="#FF9A2E" opacity="0.54" filter="url(#gEdgeFlare)" />
                  <ellipse cx="330" cy="306" rx="125" ry="15" fill="#FFA845" opacity="0.52" filter="url(#gEdgeFlare)" />
                  <ellipse cx="1270" cy="306" rx="125" ry="15" fill="#FFA845" opacity="0.52" filter="url(#gEdgeFlare)" />

                  {/* Open wavy parchment sheet — extra bottom center depth so lower caption floats freely! */}
                  <path
                    d="M234,332 C358,292 480,286 604,324 C732,356 868,356 996,324 C1120,286 1242,292 1366,332 L1430,628 C1292,676 1126,668 972,652 C858,640 742,640 628,652 C474,668 308,676 170,628 Z"
                    fill="url(#gParchmentFill)"
                    stroke="#D68C32"
                    strokeWidth="3.8"
                    filter="url(#gScrollGlow)"
                  />

                  {/* Layered real cotton paper grain + soft rolled cylinder shadows */}
                  <g clipPath="url(#gScrollBodyClip)">
                    <rect x="150" y="275" width="1300" height="440" fill="url(#gParchmentTex)" />
                    <rect x="160" y="280" width="130" height="430" fill="url(#gLeftPaperShade)" />
                    <rect x="1310" y="280" width="130" height="430" fill="url(#gRightPaperShade)" />
                    <SepiaWaveCorners />
                  </g>

                  {/* ================= "A Glimpse of Past Editions" with laurel branches ================= */}
                  <g transform="translate(800 398)">
                    <LaurelBranch x={-198} y={0} />
                    <text
                      x="0"
                      y="8"
                      textAnchor="middle"
                      fill="#5B0C0E"
                      fontFamily="var(--font-almendra), Georgia, serif"
                      fontWeight="700"
                      fontStyle="italic"
                      fontSize="31"
                      letterSpacing="0.6"
                    >
                      A Glimpse of Past Editions
                    </text>
                    <LaurelBranch x={198} y={0} flip />
                  </g>

                  {/* ================= CURVED WAVY 5-PHOTO FILM STRIP (y=430 -> 620) ================= */}
                  <g>
                    {/* Subtle dark drop shadow beneath film ribbon */}
                    <path d={filmGeom.outerBand} fill="#46200A" opacity="0.22" transform="translate(0 7)" />
                    {/* Main gold film strip ribbon */}
                    <path d={filmGeom.outerBand} fill="url(#gFilmGold)" stroke="#703B11" strokeWidth="2.4" />
                    <path d={filmGeom.innerEdgeTop} stroke="#FFF0CA" strokeWidth="1.4" opacity="0.78" />
                    <path d={filmGeom.innerEdgeBot} stroke="#6B3710" strokeWidth="1.4" opacity="0.75" />
                    <path d={filmGeom.trackEdgeTop} stroke="#69340F" strokeWidth="1.8" opacity="0.72" />
                    <path d={filmGeom.trackEdgeBot} stroke="#69340F" strokeWidth="1.8" opacity="0.72" />

                    {/* Square sprocket holes rotated smoothly along the exact cosine tangent */}
                    {filmGeom.holes.map((h) => (
                      <rect
                        key={h.key}
                        x={h.x - 6}
                        y={h.y - 4.5}
                        width="12"
                        height="9"
                        rx="1.8"
                        fill="#4F280D"
                        opacity="0.78"
                        stroke="#FBE3B4"
                        strokeWidth="0.65"
                        transform={`rotate(${h.rot.toFixed(2)} ${h.x.toFixed(1)} ${h.y.toFixed(1)})`}
                      />
                    ))}

                    {/* Infinite smooth cinema reel gliding behind the stationary curved golden gate */}
                    <g
                      clipPath="url(#gFilmApertureClip)"
                      onMouseEnter={() => {
                        reelPausedRef.current = true;
                      }}
                      onMouseLeave={() => {
                        reelPausedRef.current = false;
                      }}
                    >
                      <rect
                        x={FILM_X_START - 4}
                        y={filmGeom.frameY - 4}
                        width={FILM_X_END - FILM_X_START + 8}
                        height={filmGeom.frameH + 8}
                        fill="#3A1809"
                      />
                      <g ref={reelGroupRef}>
                        {filmGeom.reelFrames.map((frame) => {
                          const failed = brokenIds[frame.photo.id];
                          const ok = loadedMap[frame.photo.id] !== false && !failed;
                          return (
                            <g
                              key={frame.key}
                              role="button"
                              tabIndex={0}
                              aria-label={`View photo: ${frame.photo.caption}`}
                              onClick={() => setLightboxIndex(frame.logicalIdx)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter" || e.key === " ") {
                                  e.preventDefault();
                                  setLightboxIndex(frame.logicalIdx);
                                }
                              }}
                              className="cursor-pointer outline-none"
                            >
                              <title>{frame.photo.caption} — Click to zoom</title>
                              {ok ? (
                                <image
                                  href={frame.photo.src}
                                  x={frame.x}
                                  y={filmGeom.frameY}
                                  width={frame.w}
                                  height={filmGeom.frameH}
                                  preserveAspectRatio="xMidYMid slice"
                                  onError={() => markBroken(frame.photo.id)}
                                />
                              ) : (
                                <g>
                                  <rect
                                    x={frame.x}
                                    y={filmGeom.frameY}
                                    width={frame.w}
                                    height={filmGeom.frameH}
                                    fill="#4D210E"
                                  />
                                  <text
                                    x={frame.x + frame.w / 2}
                                    y={filmGeom.frameY + filmGeom.frameH / 2 + 5}
                                    textAnchor="middle"
                                    fill="#F6DDB0"
                                    fontFamily="var(--font-nunito), sans-serif"
                                    fontSize="14"
                                    fontWeight="700"
                                  >
                                    {frame.photo.fallbackLabel}
                                  </text>
                                </g>
                              )}
                              {/* Subtle warm cinematic glaze unifying all frames with the golden scroll */}
                              <rect
                                x={frame.x}
                                y={filmGeom.frameY}
                                width={frame.w}
                                height={filmGeom.frameH}
                                fill="url(#gWarmPhotoTint)"
                                style={{ pointerEvents: "none" }}
                              />
                              {/* Cream-gold inner divider bar separating moving film frames */}
                              <rect
                                x={frame.x + frame.w}
                                y={filmGeom.frameY - 2}
                                width={filmGeom.gap}
                                height={filmGeom.frameH + 4}
                                fill="#D8983C"
                                stroke="#FBE5B7"
                                strokeWidth="1.4"
                                style={{ pointerEvents: "none" }}
                              />
                            </g>
                          );
                        })}
                      </g>
                    </g>
                    {/* Crisp stationary top & bottom rim highlight framing the moving film gate */}
                    <path d={filmGeom.trackEdgeTop} stroke="#FBE5B7" strokeWidth="1.5" fill="none" opacity="0.86" style={{ pointerEvents: "none" }} />
                    <path d={filmGeom.trackEdgeBot} stroke="#FBE5B7" strokeWidth="1.5" fill="none" opacity="0.86" style={{ pointerEvents: "none" }} />
                  </g>

                  {/* ================= "Ideas • Teams • Innovation • Hackotsava" (centered in bottom ribbon!) ================= */}
                  <g transform="translate(800 618)">
                    <path d="M-344,-1 C-322,-1 -312,-6 -296,-1 C-312,4 -322,-1 -344,-1 Z" fill="#8C5320" opacity="0.82" />
                    <path d="M-290,-1 L-280,-5 L-270,-1 L-280,3 Z" fill="none" stroke="#8C5320" strokeWidth="1.2" opacity="0.78" />
                    <text
                      x="0"
                      y="7"
                      textAnchor="middle"
                      fill="#4A1A0E"
                      fontFamily="var(--font-almendra), Georgia, serif"
                      fontWeight="700"
                      fontStyle="italic"
                      fontSize="23"
                      letterSpacing="2"
                    >
                      Ideas • Teams • Innovation • Hackotsava
                    </text>
                    <path d="M270,-1 L280,-5 L290,-1 L280,3 Z" fill="none" stroke="#8C5320" strokeWidth="1.2" opacity="0.78" />
                    <path d="M344,-1 C322,-1 312,-6 296,-1 C312,4 322,-1 344,-1 Z" fill="#8C5320" opacity="0.82" />
                  </g>
                </svg>

                {/* HTML Sepia Ink Etchings seated strictly INSIDE the parchment paper (zero bleed over upper edge or film strip!) */}
                {templeSketchOk && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute mix-blend-multiply overflow-hidden"
                    style={{ left: "14.6%", top: "32.0%", width: "15.8%", height: "14.6%" }}
                  >
                    <img
                      src={GLIMPSE_ASSETS.templeSketch}
                      alt=""
                      onError={() => setTempleSketchOk(false)}
                      className="w-full h-full object-contain object-bottom opacity-[0.86]"
                      style={{
                        filter: "sepia(0.35) brightness(1.09) contrast(1.45) saturate(0.85)",
                        maskImage: "radial-gradient(ellipse 48% 48% at 50% 56%, black 50%, transparent 94%)",
                        WebkitMaskImage: "radial-gradient(ellipse 48% 48% at 50% 56%, black 50%, transparent 94%)",
                      }}
                    />
                  </div>
                )}

                {lighthouseSketchOk && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute mix-blend-multiply overflow-hidden"
                    style={{ right: "15.0%", top: "31.6%", width: "12.8%", height: "14.6%" }}
                  >
                    <img
                      src={GLIMPSE_ASSETS.lighthouseSketch}
                      alt=""
                      onError={() => setLighthouseSketchOk(false)}
                      className="w-full h-full object-contain object-bottom opacity-[0.84]"
                      style={{
                        filter: "sepia(0.35) brightness(1.09) contrast(1.45) saturate(0.85)",
                        maskImage: "radial-gradient(ellipse 46% 48% at 50% 56%, black 48%, transparent 94%)",
                        WebkitMaskImage: "radial-gradient(ellipse 46% 48% at 50% 56%, black 48%, transparent 94%)",
                      }}
                    />
                  </div>
                )}
              </div>

              {/* Twin Perspective-Tilted 3D Rolled Cylinders (exact +11.4deg / -11.4deg reference geometry!) */}
              <div
                ref={leftRollerRef}
                aria-hidden="true"
                className="absolute z-30 will-change-transform"
                style={{
                  left: "8.4%",
                  top: "22.2%",
                  width: "6.0%",
                  height: "55%",
                  transformOrigin: "50% 50%",
                }}
              >
                <div className="relative w-full h-full rotate-[11.4deg] scale-x-[1.12]">
                  <span
                    className="pointer-events-none absolute -inset-x-7 inset-y-4 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,154,46,0.52)_0%,transparent_72%)]"
                  />
                  <ScrollRoller position="left" orientation="vertical" className="!w-full !h-full" />
                </div>
              </div>

              <div
                ref={rightRollerRef}
                aria-hidden="true"
                className="absolute z-30 will-change-transform"
                style={{
                  right: "8.4%",
                  top: "22.2%",
                  width: "6.0%",
                  height: "55%",
                  transformOrigin: "50% 50%",
                }}
              >
                <div className="relative w-full h-full -rotate-[11.4deg] scale-x-[1.12]">
                  <span
                    className="pointer-events-none absolute -inset-x-7 inset-y-4 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,154,46,0.52)_0%,transparent_72%)]"
                  />
                  <ScrollRoller position="right" orientation="vertical" className="!w-full !h-full" />
                </div>
              </div>
            </div>

            {/* ================= "COMING SOON" PLAQUE (flex-centered wrapper — zero GSAP transform conflict!) ================= */}
            <div
              className="pointer-events-none absolute inset-x-0 z-40 flex justify-center"
              style={{ top: "32.4%", height: "8.2%" }}
            >
              <div
                data-g-reveal="plaque"
                className="relative h-full flex items-center justify-center animate-plaque-glow"
                style={{ width: "35.2%" }}
              >
                <svg viewBox="0 0 560 78" preserveAspectRatio="none" className="absolute inset-0 w-full h-full drop-shadow-[0_12px_24px_rgba(22,3,2,0.78)]" aria-hidden="true">
                  <defs>
                    <linearGradient id="gPlaqueBg" x1="0" y1="0" x2="0" y2="78" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#7C1110" />
                      <stop offset="50%" stopColor="#4F0607" />
                      <stop offset="100%" stopColor="#2C0203" />
                    </linearGradient>
                    <linearGradient id="gPlaqueRim" x1="0" y1="0" x2="560" y2="78" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#A65E20" />
                      <stop offset="28%" stopColor="#FFE0A3" />
                      <stop offset="50%" stopColor="#FFF4D0" />
                      <stop offset="72%" stopColor="#F2B65A" />
                      <stop offset="100%" stopColor="#9B551D" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M42,8 H518 C524,22 538,31 554,39 C538,47 524,56 518,70 H42 C36,56 22,47 6,39 C22,31 36,22 42,8 Z"
                    fill="url(#gPlaqueBg)"
                    stroke="url(#gPlaqueRim)"
                    strokeWidth="4.2"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M48,14 H512 C518,26 530,33 542,39 C530,45 518,52 512,64 H48 C42,52 30,45 18,39 C30,33 42,26 48,14 Z"
                    fill="none"
                    stroke="#FFE0A3"
                    strokeWidth="1.2"
                    opacity="0.7"
                  />
                </svg>
                <div className="relative z-10 flex items-center gap-[5%]">
                  <PlaqueStar />
                  <span
                    className="font-crest font-bold uppercase text-[#FFE8B8] leading-[1.15] tracking-[0.2em] whitespace-nowrap"
                    style={{
                      fontSize: "clamp(15px, 2.55cqw, 41px)",
                      textShadow: "0 2px 6px rgba(18,2,2,0.85), 0 0 18px rgba(255,176,72,0.35)",
                    }}
                  >
                    COMING SOON
                  </span>
                  <PlaqueStar />
                </div>
              </div>
            </div>

            {/* ================= LOWER SECTION (rich dark contrast above waves!) ================= */}
            <div
              data-g-reveal="lower"
              className="absolute inset-x-0 z-30 flex items-center justify-center gap-[1.2%]"
              style={{ top: "73.8%" }}
            >
              <span className="inline-flex items-center">
                <span className="h-[1px] w-[7.5vw] max-w-[115px] bg-gradient-to-r from-transparent to-[#F2B65A]" />
                <span className="ml-1 h-1.5 w-1.5 rotate-45 border border-[#FFE0A3]" />
              </span>
              <p
                className="font-crest italic font-bold text-[#FFF0D6] leading-[1.2] whitespace-nowrap drop-shadow-[0_3px_10px_rgba(12,2,2,0.92)]"
                style={{ fontSize: "clamp(14px, 2.15cqw, 35px)" }}
              >
                The Next Chapter is on its Way!
              </p>
              <span className="inline-flex items-center">
                <span className="mr-1 h-1.5 w-1.5 rotate-45 border border-[#FFE0A3]" />
                <span className="h-[1px] w-[7.5vw] max-w-[115px] bg-gradient-to-l from-transparent to-[#F2B65A]" />
              </span>
            </div>

            <p
              data-g-reveal="lower"
              className="absolute inset-x-0 z-30 text-center font-sans font-semibold text-[#F6DFC0] leading-[1.3] tracking-[0.04em] drop-shadow-[0_2px_8px_rgba(12,2,2,0.96)]"
              style={{ top: "79.4%", fontSize: "clamp(10px, 1.18cqw, 19px)" }}
            >
              Bigger Challenges • More Innovators • A Grander Experience
            </p>

            {/* 4 equal notched-corner dark-maroon cards (flex-centered — zero transform conflict!) */}
            <div
              className="absolute inset-x-0 z-30 flex justify-center"
              style={{ top: "83.6%", height: "11.2%" }}
            >
              <div
                className="grid grid-cols-4 h-full"
                style={{ width: "49.6%", gap: "3.4%" }}
              >
                {GLIMPSE_CARDS.map((card) => (
                  <NotchedGlimpseCard key={card.line1} {...card} />
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* ================= MOBILE & TABLET PORTRAIT SCALLOPED TEMPLE-ARCH LAYOUT (< 1024px) ================= */
        <div
          ref={scrollContentRef}
          style={{ opacity: 0 }}
          className="relative z-10 w-full h-full overflow-y-auto overflow-x-hidden thin-scroll pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] pt-[max(3.5rem,calc(env(safe-area-inset-top)+3rem))] pb-[max(0.875rem,env(safe-area-inset-bottom))] flex flex-col items-center"
        >
          {/* SVG clipPath for portrait scalloped temple arch */}
          <svg width="0" height="0" className="absolute" aria-hidden="true">
            <defs>
              <clipPath id="mPortraitArchClip" clipPathUnits="objectBoundingBox">
                <path d="M 0,0.095 C 0.015,0.068 0.08,0.064 0.14,0.061 C 0.21,0.056 0.245,0.028 0.315,0.022 C 0.365,0.018 0.415,0.004 0.50,0.004 C 0.585,0.004 0.635,0.018 0.685,0.022 C 0.755,0.028 0.79,0.056 0.86,0.061 C 0.92,0.064 0.985,0.068 1,0.095 L 1,1 L 0,1 Z" />
              </clipPath>
            </defs>
          </svg>

          <div className="relative w-full max-w-[440px] flex flex-col items-center mt-3">
            {/* Slim top scroll roller used strictly during unroll/close animation */}
            <div ref={topRollerRef} aria-hidden="true" className="pointer-events-none relative z-40 w-[104%] -mb-5 will-change-transform opacity-0">
              <ScrollRoller position="top" orientation="horizontal" className="scale-y-[0.7]" />
            </div>

            {/* Sleek symmetrical antique-gold filigree corner sprigs flanking upper arch shoulders */}
            <svg viewBox="0 0 64 44" aria-hidden="true" className="pointer-events-none absolute left-1 top-6 w-11 h-8 z-20 opacity-90" fill="none">
              <path d="M4,34 C14,20 26,18 40,16 C32,24 22,28 4,34 Z" fill="#E6B260" fillOpacity="0.22" stroke="#F4CA82" strokeWidth="1.6" strokeLinejoin="round" />
              <path d="M12,18 C16,8 28,4 38,8 C28,12 20,16 12,18 Z" fill="#E6B260" fillOpacity="0.18" stroke="#F4CA82" strokeWidth="1.4" strokeLinejoin="round" />
              <circle cx="44" cy="14" r="2" fill="#FFE6AC" />
            </svg>
            <svg viewBox="0 0 64 44" aria-hidden="true" className="pointer-events-none absolute right-1 top-6 w-11 h-8 z-20 opacity-90 -scale-x-100" fill="none">
              <path d="M4,34 C14,20 26,18 40,16 C32,24 22,28 4,34 Z" fill="#E6B260" fillOpacity="0.22" stroke="#F4CA82" strokeWidth="1.6" strokeLinejoin="round" />
              <path d="M12,18 C16,8 28,4 38,8 C28,12 20,16 12,18 Z" fill="#E6B260" fillOpacity="0.18" stroke="#F4CA82" strokeWidth="1.4" strokeLinejoin="round" />
              <circle cx="44" cy="14" r="2" fill="#FFE6AC" />
            </svg>

            {/* Protruding circular Hackotsava crest logo (flex-centered wrapper — zero GSAP transform conflict!) */}
            <div className="pointer-events-none absolute inset-x-0 -top-8 z-30 flex justify-center">
              <div data-g-reveal="logo" className="h-[76px] w-[76px] xs:h-[82px] xs:w-[82px] rounded-full p-[3px] bg-gradient-to-b from-[#FFE6AA] via-[#E5A34E] to-[#8C4918] shadow-[0_10px_24px_rgba(12,2,2,0.72)]">
                <div className="w-full h-full rounded-full overflow-hidden border-[2.5px] border-[#520607] bg-[#F7EAD2]">
                  {!logoError ? (
                    <img
                      src={GLIMPSE_ASSETS.logo}
                      alt="Hackotsava 2027 crest logo"
                      onError={() => setLogoError(true)}
                      className="w-full h-full object-cover scale-[1.08]"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-[#5C0607] text-[#F7DFB3] font-crest font-bold text-xs">
                      <span>HACK</span>
                      <span className="text-[#F2B65A]">2027</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Grand tall cream scalloped temple-arch sheet (parchment background clipped; tilted scroll rollers protrude proudly outside gold border!) */}
            <div
              ref={mobileSheetRef}
              style={{ clipPath: "inset(50% 0px 50% 0px)" }}
              className="relative z-20 w-full rounded-b-[18px] shadow-[0_20px_48px_rgba(10,1,1,0.82)] overflow-visible"
            >
              {/* Clipped parchment + painted Coastal Karnataka sunset ocean background layer */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden rounded-b-[18px] bg-[#F6DFB5]"
                style={{
                  clipPath: "url(#mPortraitArchClip)",
                  WebkitClipPath: "url(#mPortraitArchClip)",
                }}
              >
                {/* Warm rich toasted honey-apricot parchment base matching reference color tone & density */}
                <div
                  className="absolute inset-0 bg-[linear-gradient(180deg,#E7BE82_0%,#F5DCAC_26%,#F2CC8F_60%,#E4B36F_100%)]"
                />
                <div
                  className="absolute inset-0 opacity-[0.3]"
                  style={{
                    backgroundImage: `url('${GLIMPSE_ASSETS.parchment}')`,
                    backgroundSize: "340px 340px",
                  }}
                />
                <div
                  className="absolute inset-0 shadow-[inset_0_0_38px_rgba(138,72,22,0.28)]"
                />

                {/* Full painted Coastal Karnataka temple + sun + boats + lighthouse + vivid curling blue waves */}
                <div
                  className="absolute inset-x-0 bottom-0 w-full"
                  style={{
                    maskImage: "linear-gradient(to top, black 0%, black 66%, transparent 100%)",
                    WebkitMaskImage: "linear-gradient(to top, black 0%, black 66%, transparent 100%)",
                  }}
                >
                  <img
                    src="/assets/coming-soon-backdrop.jpg"
                    alt=""
                    className="w-full h-[196px] xs:h-[214px] object-cover object-bottom select-none brightness-[0.97] saturate-[1.16]"
                  />
                </div>
              </div>

              {/* Double-beveled antique gold border tracing the portrait temple-arch (sits behind tilted scroll rollers!) */}
              <svg
                viewBox="0 0 400 840"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 w-full h-full z-10"
                fill="none"
              >
                <defs>
                  <linearGradient id="mArchGoldLine" x1="0" y1="0" x2="400" y2="840" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#944E1E" />
                    <stop offset="22%" stopColor="#F5CA80" />
                    <stop offset="50%" stopColor="#FFE9B5" />
                    <stop offset="78%" stopColor="#D89246" />
                    <stop offset="100%" stopColor="#7A3C16" />
                  </linearGradient>
                </defs>
                <path
                  d="M 2,80 C 6,57 32,54 56,51 C 84,47 98,24 126,19 C 146,15 166,3.5 200,3.5 C 234,3.5 254,15 274,19 C 302,24 316,47 344,51 C 368,54 394,57 398,80 L 398,836 Q 398,838 394,838 L 6,838 Q 2,838 2,836 Z"
                  stroke="#421808"
                  strokeWidth="6"
                  strokeLinejoin="round"
                />
                <path
                  d="M 2,80 C 6,57 32,54 56,51 C 84,47 98,24 126,19 C 146,15 166,3.5 200,3.5 C 234,3.5 254,15 274,19 C 302,24 316,47 344,51 C 368,54 394,57 398,80 L 398,836 Q 398,838 394,838 L 6,838 Q 2,838 2,836 Z"
                  stroke="url(#mArchGoldLine)"
                  strokeWidth="3.2"
                  strokeLinejoin="round"
                />
              </svg>

              {/* Unclipped content column so tilted carved scroll rollers sit proudly over the gold frame! */}
              <div className="relative z-20 flex flex-col items-center text-center pt-12 pb-[140px] xs:pb-[156px] px-3">
                  {/* Kicker */}
                  <div data-g-reveal="header" className="flex items-center justify-center gap-1.5">
                    <span className="h-px w-6 bg-gradient-to-r from-transparent to-[#A96D33]" />
                    <span className="h-1.5 w-1.5 rotate-45 border border-[#A96D33]" />
                    <p className="text-[9.5px] xs:text-[10px] font-sans font-extrabold uppercase tracking-[0.17em] text-[#45140C] leading-[1.35]">
                      A National Level Hackathon
                    </p>
                    <span className="h-1.5 w-1.5 rotate-45 border border-[#A96D33]" />
                    <span className="h-px w-6 bg-gradient-to-l from-transparent to-[#A96D33]" />
                  </div>

                  {/* Title stack (exact original fonts + rich deep crimson & gold rim shadow!) */}
                  <h1
                    className="mt-0.5 font-display text-[2.15rem] xs:text-[2.42rem] leading-[1.18] tracking-[0.015em] px-1 text-[#4D0607]"
                    style={{
                      textShadow: "0 1px 0 #F5CF87, 0 2.5px 0 #A86424, 0 4px 10px rgba(62, 14, 4, 0.28)",
                    }}
                  >
                    <span className="inline-block">H</span>
                    <span className="font-crest font-bold tracking-[0.045em] text-[0.76em] align-[0.05em]">
                      ACKOTSAVA
                    </span>
                  </h1>

                  <div className="-mt-1.5 flex items-center justify-center gap-2">
                    <GoldFlourish className="w-11 xs:w-14 h-3.5" />
                    <span
                      className="font-display text-[1.82rem] xs:text-[2.08rem] leading-[1.16] px-1 text-[#4D0607]"
                      style={{
                        textShadow: "0 1px 0 #F5CF87, 0 2.5px 0 #A86424, 0 4px 10px rgba(62, 14, 4, 0.28)",
                      }}
                    >
                      2027
                    </span>
                    <GoldFlourish flip className="w-11 xs:w-14 h-3.5" />
                  </div>

                  <p className="mt-0.5 font-crest italic font-bold text-[12.5px] xs:text-[13.5px] leading-[1.35] text-[#3B110B]">
                    Imagine • Create • Celebrate
                  </p>

                  {/* Wide sculpted maroon & gold notched COMING SOON plaque matching reference proportion */}
                  <div data-g-reveal="plaque" className="relative mt-2 inline-flex items-center justify-center px-6 xs:px-8 sm:px-10 py-2 animate-plaque-glow">
                    <svg viewBox="0 0 380 64" preserveAspectRatio="none" className="absolute inset-0 w-full h-full drop-shadow-[0_8px_16px_rgba(44,6,6,0.52)]" aria-hidden="true">
                      <defs>
                        <linearGradient id="mPlaqueBg" x1="0" y1="0" x2="0" y2="64" gradientUnits="userSpaceOnUse">
                          <stop offset="0%" stopColor="#841311" />
                          <stop offset="50%" stopColor="#520506" />
                          <stop offset="100%" stopColor="#2F0203" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M32,7 H348 C354,18 365,25 375,32 C365,39 354,46 348,57 H32 C26,46 15,39 5,32 C15,25 26,18 32,7 Z"
                        fill="url(#mPlaqueBg)"
                        stroke="#F2B65A"
                        strokeWidth="3.2"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M37,12 H343 C348,21 356,27 364,32 C356,37 348,43 343,52 H37 C32,43 24,37 16,32 C24,27 32,21 37,12 Z"
                        fill="none"
                        stroke="#FFE2A8"
                        strokeWidth="1"
                        opacity="0.7"
                      />
                    </svg>
                    <div className="relative z-10 flex items-center gap-2.5 xs:gap-3.5">
                      <PlaqueStar />
                      <span className="font-crest font-bold uppercase text-[0.94rem] xs:text-[1.12rem] sm:text-[1.28rem] tracking-[0.14em] xs:tracking-[0.18em] leading-[1.2] text-[#FFF3D8] whitespace-nowrap drop-shadow-[0_2px_4px_rgba(20,2,2,0.82)]">
                        COMING SOON
                      </span>
                      <PlaqueStar />
                    </div>
                  </div>

                  {/* ======= INNER CURVED WAVY SCROLL WITH DESKTOP-MATCHED TILTED CARVED ROLLERS & 3D CAROUSEL ======= */}
                  <div
                    className="relative mt-2.5 -mx-3 w-[calc(100%+24px)] h-[232px] xs:h-[244px] flex items-center justify-center"
                    onMouseEnter={pauseMobileCarousel}
                    onMouseLeave={scheduleResumeMobileCarousel}
                    onTouchStart={(e) => {
                      pauseMobileCarousel();
                      carouselTouchXRef.current = e.touches[0]?.clientX ?? null;
                    }}
                    onTouchEnd={(e) => {
                      const startX = carouselTouchXRef.current;
                      carouselTouchXRef.current = null;
                      if (startX !== null) {
                        const dx = startX - (e.changedTouches[0]?.clientX ?? startX);
                        if (dx > 36) stepMobileCarousel(1);
                        else if (dx < -36) stepMobileCarousel(-1);
                        else scheduleResumeMobileCarousel();
                      } else {
                        scheduleResumeMobileCarousel();
                      }
                    }}
                  >
                    {/* SVG S-curved wavy honey-gold parchment sheet (edges slanted parallel to tilted rollers!) */}
                    <svg
                      viewBox="0 0 420 246"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 w-full h-full z-10 drop-shadow-[0_10px_22px_rgba(62,24,6,0.34)]"
                      fill="none"
                    >
                      <defs>
                        <linearGradient id="mWaveParchment" x1="0" y1="0" x2="420" y2="246" gradientUnits="userSpaceOnUse">
                          <stop offset="0%" stopColor="#D79953" />
                          <stop offset="14%" stopColor="#F2CA89" />
                          <stop offset="50%" stopColor="#FAE6BD" />
                          <stop offset="86%" stopColor="#EBBF79" />
                          <stop offset="100%" stopColor="#CB883E" />
                        </linearGradient>
                        <linearGradient id="mWaveShadeL" x1="6" y1="0" x2="62" y2="0" gradientUnits="userSpaceOnUse">
                          <stop offset="0%" stopColor="#5C280B" stopOpacity="0.48" />
                          <stop offset="100%" stopColor="#5C280B" stopOpacity="0" />
                        </linearGradient>
                        <linearGradient id="mWaveShadeR" x1="414" y1="0" x2="358" y2="0" gradientUnits="userSpaceOnUse">
                          <stop offset="0%" stopColor="#5C280B" stopOpacity="0.48" />
                          <stop offset="100%" stopColor="#5C280B" stopOpacity="0" />
                        </linearGradient>
                        <pattern id="mWaveTex" width="180" height="180" patternUnits="userSpaceOnUse">
                          <image href={GLIMPSE_ASSETS.parchment} width="180" height="180" opacity="0.4" preserveAspectRatio="xMidYMid slice" />
                        </pattern>
                        <clipPath id="mWaveBodyClip">
                          <path d="M 22,20 C 96,4 156,12 210,16 C 264,12 324,4 398,20 L 414,226 C 330,244 264,234 210,226 C 156,234 90,244 6,226 Z" />
                        </clipPath>
                      </defs>
                      <path
                        d="M 22,20 C 96,4 156,12 210,16 C 264,12 324,4 398,20 L 414,226 C 330,244 264,234 210,226 C 156,234 90,244 6,226 Z"
                        fill="url(#mWaveParchment)"
                        stroke="#C67E2B"
                        strokeWidth="2.4"
                      />
                      <g clipPath="url(#mWaveBodyClip)">
                        <rect x="0" y="0" width="420" height="246" fill="url(#mWaveTex)" />
                        <rect x="0" y="0" width="66" height="246" fill="url(#mWaveShadeL)" />
                        <rect x="354" y="0" width="66" height="246" fill="url(#mWaveShadeR)" />
                      </g>
                    </svg>

                    {/* Content floating cleanly inside the curved wavy parchment sheet */}
                    <div className="relative z-20 flex flex-col items-center justify-center w-full px-8 pt-2 pb-1">
                      {/* Laurel-flanked heading */}
                      <div className="relative flex items-center justify-center gap-1.5 mb-2">
                        <svg viewBox="0 0 28 52" className="w-3.5 h-5 shrink-0" aria-hidden="true">
                          <LaurelBranch x={20} y={32} />
                        </svg>
                        <p className="font-crest italic font-bold text-[15px] xs:text-[16.5px] leading-[1.25] text-[#5B0C0E] whitespace-nowrap">
                          A Glimpse of Past Editions
                        </p>
                        <svg viewBox="0 0 28 52" className="w-3.5 h-5 shrink-0 -scale-x-100" aria-hidden="true">
                          <LaurelBranch x={20} y={32} />
                        </svg>
                      </div>

                      {/* 3-Card True 3D Perspective Carousel: Angled left peek + Hero center + Angled right peek! */}
                      <div className="relative h-[122px] xs:h-[132px] w-full flex items-center justify-center">
                        {/* Left angled peek card */}
                        <button
                          type="button"
                          onClick={() => stepMobileCarousel(-1)}
                          aria-label={`Previous photo: ${GLIMPSE_PHOTOS[prevMobileIdx].caption}`}
                          style={{
                            transform:
                              "translate(-96%, -50%) perspective(480px) rotateY(22deg) skewY(-2deg) scale(0.86)",
                          }}
                          className="absolute left-1/2 top-1/2 w-[42%] aspect-[4/3] rounded-[11px] overflow-hidden border-[2px] border-[#F0BD68] shadow-[0_8px_18px_rgba(40,12,4,0.45)] opacity-95 transition-[transform,opacity] duration-300 ease-out cursor-pointer"
                        >
                          <CarouselPhotoImg
                            photo={GLIMPSE_PHOTOS[prevMobileIdx]}
                            broken={!!brokenIds[GLIMPSE_PHOTOS[prevMobileIdx].id]}
                            onBroken={() => markBroken(GLIMPSE_PHOTOS[prevMobileIdx].id)}
                          />
                        </button>

                        {/* Center hero photo (tap to open full-size Lightbox!) */}
                        <button
                          type="button"
                          onClick={() => setLightboxIndex(mobileIndex)}
                          aria-label={`Open full view: ${GLIMPSE_PHOTOS[mobileIndex].caption}`}
                          className="relative z-20 w-[68%] xs:w-[70%] aspect-[3/2] rounded-[12px] overflow-hidden border-[2.5px] border-[#F8CD78] shadow-[0_12px_26px_rgba(46,12,4,0.52),0_0_18px_rgba(255,190,88,0.45)] transition-[transform,opacity] duration-300 ease-out cursor-pointer"
                        >
                          <CarouselPhotoImg
                            photo={GLIMPSE_PHOTOS[mobileIndex]}
                            broken={!!brokenIds[GLIMPSE_PHOTOS[mobileIndex].id]}
                            onBroken={() => markBroken(GLIMPSE_PHOTOS[mobileIndex].id)}
                          />
                        </button>

                        {/* Right angled peek card */}
                        <button
                          type="button"
                          onClick={() => stepMobileCarousel(1)}
                          aria-label={`Next photo: ${GLIMPSE_PHOTOS[nextMobileIdx].caption}`}
                          style={{
                            transform:
                              "translate(-4%, -50%) perspective(480px) rotateY(-22deg) skewY(2deg) scale(0.86)",
                          }}
                          className="absolute left-1/2 top-1/2 w-[42%] aspect-[4/3] rounded-[11px] overflow-hidden border-[2px] border-[#F0BD68] shadow-[0_8px_18px_rgba(40,12,4,0.45)] opacity-95 transition-[transform,opacity] duration-300 ease-out cursor-pointer"
                        >
                          <CarouselPhotoImg
                            photo={GLIMPSE_PHOTOS[nextMobileIdx]}
                            broken={!!brokenIds[GLIMPSE_PHOTOS[nextMobileIdx].id]}
                            onBroken={() => markBroken(GLIMPSE_PHOTOS[nextMobileIdx].id)}
                          />
                        </button>
                      </div>

                      {/* Round cream-gold < > arrows spread under angled peeking card edges flanking pill dots */}
                      <div className="mt-2.5 flex items-center justify-center gap-8 xs:gap-10">
                        <button
                          type="button"
                          onClick={() => stepMobileCarousel(-1)}
                          aria-label="Previous photo"
                          className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#CFA063] bg-[#FBF0DA] text-[#5B140C] shadow-[0_2px_6px_rgba(64,24,8,0.22)] hover:bg-[#FFF8E8] active:scale-95 transition cursor-pointer"
                        >
                          <ChevronLeft className="w-4 h-4" strokeWidth={2.5} />
                        </button>

                        <div className="flex items-center gap-1.5">
                          {GLIMPSE_PHOTOS.map((p, idx) => (
                            <button
                              key={`dot-${p.id}`}
                              type="button"
                              onClick={() => {
                                pauseMobileCarousel();
                                setMobileIndex(idx);
                                scheduleResumeMobileCarousel();
                              }}
                              aria-label={`Show photo ${idx + 1}: ${p.caption}`}
                              className={`h-1.5 rounded-full transition-[width,background-color] duration-300 cursor-pointer ${
                                idx === mobileIndex
                                  ? "w-6 bg-[#5B0C0E]"
                                  : "w-1.5 bg-[#C89452]/55"
                              }`}
                            />
                          ))}
                        </div>

                        <button
                          type="button"
                          onClick={() => stepMobileCarousel(1)}
                          aria-label="Next photo"
                          className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#CFA063] bg-[#FBF0DA] text-[#5B140C] shadow-[0_2px_6px_rgba(64,24,8,0.22)] hover:bg-[#FFF8E8] active:scale-95 transition cursor-pointer"
                        >
                          <ChevronRight className="w-4 h-4" strokeWidth={2.5} />
                        </button>
                      </div>
                    </div>

                    {/* Exact Desktop-Matched Left Tilted Carved 3D ScrollRoller (+8.5deg) */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute left-[-10px] xs:left-[-14px] sm:left-[-16px] top-1/2 -translate-y-1/2 z-30 h-[400px] flex items-center justify-center"
                      style={{
                        transform: "translateY(-50%) rotate(8.5deg) scale(0.56)",
                        transformOrigin: "center center",
                      }}
                    >
                      <ScrollRoller position="left" orientation="vertical" />
                    </div>

                    {/* Exact Desktop-Matched Right Tilted Carved 3D ScrollRoller (-8.5deg) */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute right-[-10px] xs:right-[-14px] sm:right-[-16px] top-1/2 -translate-y-1/2 z-30 h-[400px] flex items-center justify-center"
                      style={{
                        transform: "translateY(-50%) rotate(-8.5deg) scale(0.56)",
                        transformOrigin: "center center",
                      }}
                    >
                      <ScrollRoller position="right" orientation="vertical" />
                    </div>
                  </div>

                  {/* Lower Section inside cream arch above painted coastal temple & waves */}
                  <p data-g-reveal="lower" className="mt-2.5 font-crest italic font-bold text-[1.22rem] xs:text-[1.35rem] leading-[1.25] text-[#4A0A0B]">
                    The Next Chapter is on its Way!
                  </p>

                  <div className="my-1 flex items-center justify-center gap-1.5 w-3/4" aria-hidden="true">
                    <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#C88E4A]" />
                    <span className="h-1.5 w-1.5 rotate-45 border border-[#C88E4A]" />
                    <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#C88E4A]" />
                  </div>

                  <p data-g-reveal="lower" className="font-sans font-bold text-[10px] xs:text-[11px] leading-[1.35] text-[#4A2316]">
                    Bigger Challenges • More Innovators • A Grander Experience
                  </p>

                  {/* Single Horizontal 4-Card Row on >=390px phones; graceful 2x2 grid on ultra-narrow <390px screens */}
                  <div className="mt-2.5 grid grid-cols-2 xs:grid-cols-4 gap-1.5 w-full">
                    {GLIMPSE_CARDS.map(({ Icon, line1, line2 }) => (
                      <div
                        key={`mc-${line1}`}
                        data-g-reveal="card"
                        className="flex flex-col items-center justify-center rounded-[12px] border border-[#A96D33]/75 bg-[#F4D9AD]/65 px-1 py-1.5 shadow-[inset_0_1px_0_rgba(255,244,218,0.62)]"
                      >
                        <Icon className="w-[18px] h-[18px] text-[#4D0A0B]" strokeWidth={2.35} />
                        <p className="mt-0.5 font-sans font-extrabold text-[8.8px] xs:text-[9.5px] leading-[1.22] text-[#2F0C08]">
                          <span className="block">{line1}</span>
                          <span className="block">{line2}</span>
                        </p>
                      </div>
                    ))}
                  </div>
              </div>
            </div>

            {/* Slim bottom scroll roller used strictly during unroll/close animation */}
            <div ref={bottomRollerRef} aria-hidden="true" className="pointer-events-none relative z-40 w-[104%] -mt-5 will-change-transform opacity-0">
              <ScrollRoller position="bottom" orientation="horizontal" className="scale-y-[0.7]" />
            </div>
          </div>
        </div>
      )}

      {/* ================= CLICK-TO-ZOOM PHOTO LIGHTBOX (pauses reel, supports keyboard & swipe!) ================= */}
      {lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Photo preview: ${GLIMPSE_PHOTOS[lightboxIndex].caption}`}
          onClick={() => setLightboxIndex(null)}
          onTouchStart={(e) => {
            touchStartXRef.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (touchStartXRef.current === null) return;
            const dx = touchStartXRef.current - (e.changedTouches[0]?.clientX ?? touchStartXRef.current);
            touchStartXRef.current = null;
            if (dx > 40) {
              setLightboxIndex((prev) =>
                prev === null ? 0 : (prev + 1) % GLIMPSE_PHOTOS.length
              );
            } else if (dx < -40) {
              setLightboxIndex((prev) =>
                prev === null
                  ? 0
                  : (prev - 1 + GLIMPSE_PHOTOS.length) % GLIMPSE_PHOTOS.length
              );
            }
          }}
          className="animate-modal-backdrop fixed inset-0 z-[80] flex items-center justify-center p-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:p-6 bg-[#1C0405]/95 sm:bg-[#1C0405]/90 sm:backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-modal-card relative w-full max-w-3xl rounded-2xl border-2 border-[#EAB668] bg-gradient-to-b from-[#490C0D] to-[#240405] p-3 sm:p-4 shadow-[0_24px_60px_rgba(0,0,0,0.85),0_0_40px_rgba(255,154,46,0.22)]"
          >
            {/* Close button */}
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label="Close photo preview"
              className="absolute right-3 top-3 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#F2C379]/70 bg-[#2E0607]/90 text-[#FFE8BC] hover:bg-[#6D1311] hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Photo display */}
            <div className="relative flex items-center justify-center overflow-hidden rounded-xl border border-[#C9812F]/60 bg-[#1A0404] min-h-[220px] max-h-[68dvh]">
              {!brokenIds[GLIMPSE_PHOTOS[lightboxIndex].id] ? (
                <img
                  src={GLIMPSE_PHOTOS[lightboxIndex].src}
                  alt={GLIMPSE_PHOTOS[lightboxIndex].alt}
                  className="max-h-[66dvh] w-auto max-w-full object-contain"
                />
              ) : (
                <p className="py-16 px-6 text-center text-sm font-bold text-[#F6DDB0]">
                  {GLIMPSE_PHOTOS[lightboxIndex].fallbackLabel}
                </p>
              )}

              {/* Prev / Next arrows */}
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex(
                    (lightboxIndex - 1 + GLIMPSE_PHOTOS.length) % GLIMPSE_PHOTOS.length
                  )
                }
                aria-label="Previous photo"
                className="absolute left-2.5 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#F2C379]/65 bg-[#2A0506]/90 sm:bg-[#2A0506]/80 text-[#FFE8BC] sm:backdrop-blur-sm hover:bg-[#6B1210] transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex((lightboxIndex + 1) % GLIMPSE_PHOTOS.length)
                }
                aria-label="Next photo"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#F2C379]/65 bg-[#2A0506]/90 sm:bg-[#2A0506]/80 text-[#FFE8BC] sm:backdrop-blur-sm hover:bg-[#6B1210] transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            {/* Caption & counter */}
            <div className="mt-3 flex items-center justify-between gap-3 px-1">
              <p className="font-crest italic font-bold text-lg sm:text-xl leading-[1.3] text-[#FFF0D6]">
                {GLIMPSE_PHOTOS[lightboxIndex].caption}
              </p>
              <span className="shrink-0 rounded-full border border-[#E6B36D]/50 bg-[#2E0607]/85 px-3 py-1 font-sans text-[11px] font-extrabold tracking-widest text-[#F4C878] tabular-nums">
                {lightboxIndex + 1} / {GLIMPSE_PHOTOS.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function CarouselPhotoImg({
  photo,
  broken,
  onBroken,
}: {
  photo: GlimpsePhoto;
  broken: boolean;
  onBroken: () => void;
}) {
  return (
    <div className="relative w-full h-full bg-[#3B180A]">
      {!broken ? (
        <img
          src={photo.src}
          alt={photo.alt}
          onError={onBroken}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center px-2 text-center text-[10px] font-bold text-[#F6DDB0]">
          {photo.fallbackLabel}
        </div>
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(59,26,8,0.1)_0%,rgba(242,182,90,0.05)_50%,rgba(46,16,4,0.2)_100%)]"
      />
    </div>
  );
}

/** Translucent ticket-notched dark-burgundy & crisp gold feature card matching reference bottom row */
function NotchedGlimpseCard({
  Icon,
  line1,
  line2,
}: {
  Icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  line1: string;
  line2: string;
}) {
  return (
    <div data-g-reveal="card" className="group relative flex flex-col items-center justify-center w-full h-full text-center px-3 py-2.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1">
      <svg
        viewBox="0 0 178 90"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 w-full h-full drop-shadow-[0_6px_14px_rgba(12,2,2,0.55)]"
        aria-hidden="true"
      >
        {/* Translucent warm burgundy glass fill with smooth rounded concave ticket-notched gold corners */}
        <path
          d="M17,2 H161 Q161,16 175,16 V74 Q161,74 161,88 H17 Q17,74 3,74 V16 Q17,16 17,2 Z"
          fill="rgba(48, 7, 8, 0.54)"
          stroke="#F5C46C"
          strokeWidth="2.1"
          strokeLinejoin="round"
          className="transition-colors duration-300 group-hover:stroke-[#FFE4A6] group-hover:fill-[rgba(86,14,14,0.68)]"
        />
        <path
          d="M20,5 H158 Q159,18 172,18 V72 Q159,72 158,85 H20 Q19,72 6,72 V18 Q19,18 20,5 Z"
          fill="none"
          stroke="#FFE4A6"
          strokeWidth="0.65"
          opacity="0.34"
        />
      </svg>
      <div className="relative z-10 flex flex-col items-center justify-center">
        <Icon
          className="w-[22px] h-[22px] lg:w-[26px] lg:h-[26px] text-[#FFE4A6] drop-shadow-[0_0_10px_rgba(255,190,88,0.62)]"
          strokeWidth={2.2}
        />
        <p className="mt-1 font-sans font-bold text-[#FFF2DA] leading-[1.24] text-[clamp(9.5px,0.92cqw,14px)] drop-shadow-[0_1px_4px_rgba(12,2,2,0.85)]">
          <span className="block">{line1}</span>
          <span className="block">{line2}</span>
        </p>
      </div>
    </div>
  );
}

/**
 * Full-bleed atmospheric Coastal Karnataka backdrop.
 * Uses bespoke painted `/assets/glimpse-backdrop.jpg` when present, plus a rich
 * layered SVG/CSS sunset/temple/lighthouse/waves fallback so the page always looks complete!
 */
function GlimpseBackdrop({
  bgError,
  onBgError,
}: {
  bgError: boolean;
  onBgError: () => void;
}) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 74% 58% at 50% 45%, #731B15 0%, #52100F 46%, #3A0A0C 84%, #220405 100%)",
        }}
      />

      {!bgError ? (
        <img
          src={GLIMPSE_ASSETS.backdrop}
          alt=""
          onError={onBgError}
          className="absolute inset-0 w-full h-full object-cover object-center brightness-[0.98] contrast-[1.12] saturate-[1.2]"
        />
      ) : (
        <FallbackCoastalBackdrop />
      )}

      {/* Subtle royal-crimson edge vignette only — keeps painted waves, foam, temple, lighthouse & orange sun vivid! */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 76% 68% at 50% 54%, transparent 45%, rgba(36,4,6,0.34) 84%, rgba(20,2,3,0.56) 100%)",
        }}
      />

      {/* Subtle warm pulsing orange sun horizon aura aligned with painted sun (desktop only; mobile arch covers horizon) */}
      <div
        className="hidden lg:block animate-sun-glow absolute right-[17%] bottom-[8%] w-[24vw] max-w-[340px] aspect-square rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(255,188,76,0.52) 0%, rgba(255,134,34,0.18) 48%, transparent 74%)",
          mixBlendMode: "screen",
        }}
      />

      {/* Whisper-soft specular crest highlight drifting over the painted waves (desktop only) */}
      <svg
        viewBox="0 0 1600 140"
        preserveAspectRatio="none"
        className="hidden lg:block animate-wave-tide absolute inset-x-0 bottom-0 w-full h-[14vh] min-h-[84px] opacity-20"
        fill="none"
      >
        <path
          d="M0,92 C120,42 210,118 350,86 C510,50 650,120 820,96 C990,72 1140,122 1280,82 C1390,50 1490,34 1600,76"
          stroke="#EAF7FA"
          strokeWidth="2.2"
          opacity="0.65"
        />
      </svg>
    </div>
  );
}

/** Crisp layered fallback scenery if `/assets/glimpse-backdrop.jpg` hasn't been copied yet */
function FallbackCoastalBackdrop() {
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full" fill="none">
      <defs>
        <radialGradient id="fbSun" cx="85%" cy="84%" r="16%">
          <stop offset="0%" stopColor="#FFE08C" />
          <stop offset="40%" stopColor="#FF9A2E" stopOpacity="0.82" />
          <stop offset="100%" stopColor="#FF6B1A" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="fbSea" x1="0" y1="740" x2="0" y2="900" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1D5C72" />
          <stop offset="100%" stopColor="#0C2936" />
        </linearGradient>
      </defs>
      {/* Top dark corner clouds */}
      <path d="M0,0 H420 C360,46 310,36 250,62 C180,92 100,66 0,118 Z" fill="#2A0507" opacity="0.72" />
      <path d="M1600,0 H1180 C1240,48 1300,32 1365,64 C1435,96 1515,62 1600,124 Z" fill="#2A0507" opacity="0.72" />
      {/* Setting sun glow */}
      <circle cx="1370" cy="770" r="180" fill="url(#fbSun)" />
      <circle cx="1370" cy="770" r="46" fill="#FFBE55" opacity="0.92" />
      {/* Temple silhouette bottom-left */}
      <g fill="#42120B" stroke="#D98B45" strokeWidth="1.2" opacity="0.88">
        <path d="M40,785 L125,745 L210,785 Z" />
        <path d="M62,756 L125,722 L188,756 Z" />
        <rect x="65" y="785" width="120" height="65" />
      </g>
      {/* Lighthouse silhouette far-right */}
      <g fill="#3E110A" stroke="#E0944D" strokeWidth="1.2" opacity="0.9">
        <polygon points="1518,620 1554,620 1568,755 1504,755" />
        <rect x="1522" y="596" width="28" height="24" fill="#FFCF7C" opacity="0.75" />
      </g>
      {/* Sweeping blue ocean waves with white foam crests */}
      <path
        d="M0,765 C140,715 245,830 410,835 C620,842 980,845 1210,825 C1355,810 1445,675 1600,720 L1600,900 L0,900 Z"
        fill="url(#fbSea)"
      />
      <path
        d="M0,765 C140,715 245,830 410,835 M1210,825 C1355,810 1445,675 1600,720"
        stroke="#F1FAFC"
        strokeWidth="6"
        strokeLinecap="round"
        opacity="0.82"
      />
    </svg>
  );
}

function GoldBird({ x, y, s = 1, flip = false }: { x: number; y: number; s?: number; flip?: boolean }) {
  return (
    <path
      d="M-18,2 C-11,-7 -4,-5 0,2 C4,-5 11,-7 18,2 C11,-1 5,0 0,6 C-5,0 -11,-1 -18,2 Z"
      fill="#F6CA7D"
      opacity="0.82"
      transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}
    />
  );
}

function PlaqueStar() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 lg:w-6 lg:h-6 text-[#F2B65A] shrink-0" fill="currentColor" aria-hidden="true">
      <path d="M12,2 L14.8,9.2 L22,12 L14.8,14.8 L12,22 L9.2,14.8 L2,12 L9.2,9.2 Z" opacity="0.9" />
    </svg>
  );
}

function LaurelBranch({ x, y, flip = false }: { x: number; y: number; flip?: boolean }) {
  return (
    <g
      transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}
      fill="#8A551C"
      opacity="0.88"
    >
      <path d="M0,18 C-14,4 -16,-14 -4,-28" fill="none" stroke="#6E3F14" strokeWidth="2.2" strokeLinecap="round" />
      <ellipse cx="-8" cy="10" rx="7" ry="3.2" transform="rotate(-35 -8 10)" />
      <ellipse cx="-14" cy="-2" rx="7.5" ry="3.2" transform="rotate(-12 -14 -2)" />
      <ellipse cx="-12" cy="-15" rx="7" ry="3" transform="rotate(14 -12 -15)" />
      <ellipse cx="-4" cy="-26" rx="6" ry="2.8" transform="rotate(38 -4 -26)" />
      <ellipse cx="4" cy="4" rx="6.5" ry="2.8" transform="rotate(28 4 4)" />
      <ellipse cx="-2" cy="-8" rx="6.5" ry="2.8" transform="rotate(42 -2 -8)" />
    </g>
  );
}

function SepiaWaveCorners() {
  return (
    <g stroke="#7A461E" strokeWidth="1.3" fill="none" opacity="0.32">
      <path d="M196,635 C228,616 254,648 286,626 C312,608 338,632 362,616" />
      <path d="M1238,616 C1262,632 1288,608 1314,626 C1346,648 1372,616 1404,635" />
    </g>
  );
}

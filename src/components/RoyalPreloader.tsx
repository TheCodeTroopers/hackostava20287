"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import {
  Code2,
  Cpu,
  Landmark,
  Lightbulb,
  Rocket,
  Trophy,
  Users,
} from "lucide-react";
import { GoldFlourish } from "./OrnamentalSvg";

// Wide commanding polar arc mirroring the reference proportions cleanly
const ORBIT_RING_PX = 196;
const ORBIT_TILES = [
  { Icon: Code2, angleDeg: -144, tiltDeg: -14, threshold: 10 },
  { Icon: Cpu, angleDeg: 176, tiltDeg: -8, threshold: 26 },
  { Icon: Users, angleDeg: 146, tiltDeg: 6, threshold: 42 },
  { Icon: Lightbulb, angleDeg: -36, tiltDeg: 14, threshold: 56 },
  { Icon: Rocket, angleDeg: 4, tiltDeg: 8, threshold: 70 },
  { Icon: Trophy, angleDeg: 34, tiltDeg: -6, threshold: 84 },
] as const;

const MILESTONES = [
  { Icon: Landmark, line1: "Preparing", line2: "The Venue", threshold: 0 },
  { Icon: Users, line1: "Gathering", line2: "Innovators", threshold: 28 },
  { Icon: Code2, line1: "Setting Up", line2: "Challenges", threshold: 56 },
  { Icon: Rocket, line1: "Crafting", line2: "The Experience", threshold: 84 },
] as const;

/**
 * Full-bleed royal loading screen with composed ~1.2s entrance reveal,
 * exact reference font styling & molten-gold gradient typography,
 * proportional polar-aligned astrolabe ring + 6 amber tiles, and full
 * responsiveness from 360px phones through 1280x720 laptops to 4K monitors.
 */
export function RoyalPreloader({
  progress,
  ready,
  onComplete,
}: {
  progress: number;
  ready: boolean;
  onComplete: () => void;
}) {
  const [displayPct, setDisplayPct] = useState(0);
  const [logoError, setLogoError] = useState(false);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const veilRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const barFillRef = useRef<HTMLDivElement | null>(null);
  const sparkRef = useRef<HTMLSpanElement | null>(null);
  const railFillRef = useRef<HTMLDivElement | null>(null);
  const exitingRef = useRef(false);
  const progressStartedRef = useRef(false);
  const startTimeRef = useRef<number>(0);

  const progressRef = useRef(progress);
  const readyRef = useRef(ready);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);
  useEffect(() => {
    readyRef.current = ready;
  }, [ready]);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      onCompleteRef.current();
      return;
    }

    let rafId = 0;
    let current = 0;
    let lastPct = -1;
    // Honest readiness-driven pacing: swift ~1.45s minimum when fast/cached, waits seamlessly until 100% decoded on 4G
    const MIN_PROGRESS_MS = 1450;

    const startProgressLoop = () => {
      if (progressStartedRef.current) return;
      progressStartedRef.current = true;
      startTimeRef.current = performance.now();

      const tick = (now: number) => {
        const elapsed = now - startTimeRef.current;
        const timeCap = Math.min(1, elapsed / MIN_PROGRESS_MS);
        const target = readyRef.current
          ? timeCap
          : Math.min(timeCap, Math.max(0.08, progressRef.current * 0.94));

        current += (target - current) * 0.14;
        if (target >= 1 && current > 0.988) current = 1;

        const pct = Math.min(100, Math.round(current * 100));
        if (pct !== lastPct) {
          lastPct = pct;
          setDisplayPct(pct);
        }

        if (barFillRef.current) {
          barFillRef.current.style.width = `${current * 100}%`;
        }
        if (sparkRef.current) {
          sparkRef.current.style.left = `${current * 100}%`;
          sparkRef.current.style.opacity = current > 0.02 ? "1" : "0";
        }
        if (railFillRef.current) {
          railFillRef.current.style.transform = `scaleX(${current})`;
        }

        if (current >= 1 && readyRef.current && !exitingRef.current) {
          exitingRef.current = true;
          const tl = gsap.timeline({
            onComplete: () => onCompleteRef.current(),
          });
          tl.to(
            contentRef.current,
            {
              opacity: 0,
              scale: 1.03,
              y: -12,
              duration: 0.48,
              ease: "power2.inOut",
            },
            0.2,
          ).to(
            rootRef.current,
            { opacity: 0, duration: 0.46, ease: "power2.out" },
            0.36,
          );
          return;
        }

        rafId = window.requestAnimationFrame(tick);
      };

      rafId = window.requestAnimationFrame(tick);
    };

    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(rootRef);
      const tl = gsap.timeline({
        defaults: { clearProps: "willChange" },
        onComplete: () => startProgressLoop(),
      });

      gsap.set(q("[data-in='crest']"), { scale: 0.72, opacity: 0 });
      gsap.set(q("[data-in='ring']"), { scale: 0.86, opacity: 0 });
      gsap.set(q("[data-in='zenith']"), { y: 18, opacity: 0 });
      gsap.set(q("[data-in='tile']"), { scale: 0.35, opacity: 0 });
      gsap.set(q("[data-in='kicker']"), { y: 10, opacity: 0 });
      gsap.set(q("[data-in='title']"), { y: 20, scale: 0.96, opacity: 0 });
      gsap.set(q("[data-in='flourish-l']"), {
        clipPath: "inset(0% 0% 0% 100%)",
        opacity: 0,
      });
      gsap.set(q("[data-in='flourish-r']"), {
        clipPath: "inset(0% 100% 0% 0%)",
        opacity: 0,
      });
      gsap.set(q("[data-in='tagline']"), { y: 10, opacity: 0 });
      gsap.set(q("[data-in='rule']"), { scaleX: 0, opacity: 0 });
      gsap.set(q("[data-in='bar-group']"), { y: 14, opacity: 0 });
      gsap.set(q("[data-in='milestone']"), { y: 12, opacity: 0 });

      if (veilRef.current) {
        tl.to(
          veilRef.current,
          { opacity: 0, duration: 0.65, ease: "power2.out" },
          0.05,
        );
      }

      tl.to(
        q("[data-in='crest']"),
        { scale: 1, opacity: 1, duration: 0.68, ease: "back.out(1.45)" },
        0.16,
      )
        .to(
          q("[data-in='ring']"),
          { scale: 1, opacity: 1, duration: 0.72, ease: "power3.out" },
          0.24,
        )
        .to(
          q("[data-in='zenith']"),
          { y: 0, opacity: 1, duration: 0.52, ease: "power2.out" },
          0.42,
        );

      tl.to(
        q("[data-in='tile']"),
        {
          scale: 1,
          opacity: 1,
          duration: 0.46,
          stagger: 0.055,
          ease: "back.out(1.65)",
        },
        0.38,
      );

      tl.to(
        q("[data-in='kicker']"),
        { y: 0, opacity: 1, duration: 0.42, ease: "power2.out" },
        0.5,
      )
        .to(
          q("[data-in='title']"),
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.62,
            ease: "power3.out",
          },
          0.56,
        )
        .to(
          q("[data-in='flourish-l']"),
          {
            clipPath: "inset(0% 0% 0% 0%)",
            opacity: 1,
            duration: 0.52,
            ease: "power2.out",
            clearProps: "clipPath",
          },
          0.74,
        )
        .to(
          q("[data-in='flourish-r']"),
          {
            clipPath: "inset(0% 0% 0% 0%)",
            opacity: 1,
            duration: 0.52,
            ease: "power2.out",
            clearProps: "clipPath",
          },
          0.74,
        )
        .to(
          q("[data-in='tagline']"),
          { y: 0, opacity: 1, duration: 0.44, ease: "power2.out" },
          0.8,
        )
        .to(
          q("[data-in='rule']"),
          { scaleX: 1, opacity: 1, duration: 0.48, ease: "power3.out" },
          0.88,
        );

      tl.to(
        q("[data-in='bar-group']"),
        { y: 0, opacity: 1, duration: 0.48, ease: "power2.out" },
        0.92,
      ).to(
        q("[data-in='milestone']"),
        { y: 0, opacity: 1, duration: 0.42, stagger: 0.06, ease: "power2.out" },
        1.0,
      );

      tl.call(() => startProgressLoop(), undefined, 1.12);
    }, rootRef);

    return () => {
      ctx.revert();
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      ref={rootRef}
      role="status"
      aria-live="polite"
      aria-label={`Loading Hackotsava 2027: ${displayPct}%`}
      className="fixed inset-0 z-[60] flex flex-col items-center justify-center px-4 py-4 text-center overflow-hidden bg-[#220404]/25"
    >
      {/* Opening dark velvet curtain dissolves smoothly on mount */}
      <div
        ref={veilRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-20 bg-[#1B0303]"
      />

      {/* Responsive wrapper scales gracefully on short laptop viewports (e.g. 1280x720 / 1366x768) */}
      <div
        ref={contentRef}
        className="relative z-10 w-full max-w-[860px] flex flex-col items-center will-change-transform [@media(max-height:740px)]:sm:scale-[0.88] [@media(max-height:640px)]:sm:scale-[0.78]"
      >
        {/* ================= CREST EMBLEM + ASTROLABE + 6 GLOWING TILES (proportional on tablet & desktop) ================= */}
        <div className="relative flex items-center justify-center h-[196px] w-[196px] sm:h-[246px] sm:w-[246px] lg:h-[272px] lg:w-[272px] sm:scale-[0.84] md:scale-[0.9] lg:scale-[0.96] xl:scale-100 transition-transform">
          {/* Outer long-dash SVG astrolabe & zenith diamond spire */}
          <div className="hidden sm:flex pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 items-center justify-center w-[452px] h-[452px]">
            <svg
              data-in="ring"
              viewBox="0 0 460 460"
              aria-hidden="true"
              className="w-full h-full will-change-transform"
              fill="none"
              style={{ opacity: 0 }}
            >
              <circle
                cx="230"
                cy="230"
                r="199.5"
                stroke="#ECA85E"
                strokeWidth="1.4"
                strokeDasharray="24 9 6 9"
                opacity="0.65"
              />
              <circle
                cx="230"
                cy="230"
                r="134"
                stroke="#ECA85E"
                strokeWidth="1"
                strokeDasharray="6 7"
                opacity="0.5"
              />
              <g
                data-in="zenith"
                stroke="#F8BE72"
                fill="none"
                style={{ opacity: 0 }}
              >
                <path
                  d="M222 92 L230 74 L238 92"
                  strokeWidth="1.7"
                  opacity="0.96"
                />
                <polygon
                  points="230,52 235,61 230,70 225,61"
                  strokeWidth="1.3"
                  opacity="0.88"
                />
                <polygon
                  points="230,30 235,39 230,48 225,39"
                  strokeWidth="1.2"
                  opacity="0.78"
                />
              </g>
            </svg>
          </div>

          {/* Centered inner rotating dashed guide ring */}
          <div
            data-in="ring"
            aria-hidden="true"
            style={{ opacity: 0 }}
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            <span className="block h-[176px] w-[176px] sm:h-[246px] sm:w-[246px] rounded-full border border-dashed border-[#EAB06C]/35 animate-ring-spin" />
          </div>

          {/* 6 Warm Glowing Amber-Gold Square Icon Tiles placed on r = 196px */}
          {ORBIT_TILES.map(({ Icon, angleDeg, tiltDeg, threshold }) => {
            const rad = (angleDeg * Math.PI) / 180;
            const x = Math.round(Math.cos(rad) * ORBIT_RING_PX);
            const y = Math.round(Math.sin(rad) * ORBIT_RING_PX);
            const active = displayPct >= threshold;

            return (
              <div
                key={angleDeg}
                aria-hidden="true"
                style={{
                  left: "50%",
                  top: "50%",
                  transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) rotate(${tiltDeg}deg)`,
                }}
                className="hidden sm:block absolute"
              >
                <div
                  data-in="tile"
                  style={{ opacity: 0 }}
                  className={`flex h-[54px] w-[54px] items-center justify-center rounded-[14px] border-[1.5px] transition-[transform,border-color,background-color,box-shadow] duration-300 ${
                    active
                      ? "border-[#FFD082] bg-[#661910] text-[#FFF3D4] shadow-[0_0_24px_rgba(255,172,72,0.74),inset_0_0_14px_rgba(255,190,96,0.3)] scale-105"
                      : "border-[#F0A458]/80 bg-[#4A110C]/90 text-[#FFE2B2] shadow-[0_0_16px_rgba(240,148,62,0.4),inset_0_0_10px_rgba(240,152,64,0.18)]"
                  }`}
                >
                  <Icon className="w-6 h-6" strokeWidth={1.85} />
                </div>
              </div>
            );
          })}

          {/* Commanding Central Crest Emblem ringed with molten amber glow */}
          <div
            data-in="crest"
            style={{ opacity: 0 }}
            className="relative z-10 h-[146px] w-[146px] sm:h-[208px] sm:w-[208px] lg:h-[222px] lg:w-[222px] rounded-full p-[4.5px] bg-gradient-to-b from-[#FFEBB8] via-[#EFA44F] to-[#9E5020] shadow-[0_0_54px_rgba(255,166,64,0.58),0_0_108px_rgba(230,124,42,0.28),0_18px_40px_rgba(15,2,2,0.78)] will-change-transform"
          >
            <div className="w-full h-full rounded-full overflow-hidden bg-[#F7EAD2] border-[2.5px] border-[#4A0B0A]">
              {!logoError ? (
                <img
                  src="/assets/logo.png"
                  alt="Hackotsava 2027"
                  onError={() => setLogoError(true)}
                  className="w-full h-full object-cover scale-[1.08]"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-[#5C0607] text-[#F7DFB3]">
                  <span className="font-display text-5xl">H</span>
                  <span className="text-xs font-bold tracking-widest text-[#DEA975]">
                    2027
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ================= EXACT REFERENCE KICKER (arrow left, diamond right) ================= */}
        <div
          data-in="kicker"
          style={{ opacity: 0 }}
          className="mt-2 sm:mt-1 flex items-center justify-center gap-2.5 sm:gap-3"
        >
          <span
            aria-hidden="true"
            className="hidden xs:inline-flex items-center"
          >
            <span className="h-px w-8 sm:w-16 lg:w-20 bg-gradient-to-r from-transparent to-[#E8AD6C]" />
            <span className="ml-0.5 text-[10px] leading-none text-[#F0BA78]">
              ›
            </span>
          </span>
          <p className="text-[10px] xs:text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.22em] sm:tracking-[0.26em] text-[#FCE3BA]">
            A National Level Hackathon
          </p>
          <span
            aria-hidden="true"
            className="hidden xs:inline-flex items-center"
          >
            <span className="mr-1 h-1.5 w-1.5 rotate-45 border border-[#E8AD6C]" />
            <span className="h-px w-8 sm:w-16 lg:w-20 bg-gradient-to-l from-transparent to-[#E8AD6C]" />
          </span>
        </div>

        {/* ================= MOLTEN-GOLD GRADIENT DISPLAY LOCKUP ================= */}
        <div className="mt-1 flex items-center justify-center gap-1.5 sm:gap-4 max-w-full">
          <div data-in="flourish-l" style={{ opacity: 0 }}>
            <GoldFlourish className="hidden xs:block w-7 sm:w-16 lg:w-24 h-5" />
          </div>
          <div className="overflow-visible px-1 py-1 -my-1 sm:-my-1.5">
            <h1
              data-in="title"
              style={{
                opacity: 0,
                filter: "drop-shadow(0 4px 18px rgba(245, 168, 72, 0.28))",
              }}
              className="font-display text-[1.68rem] xs:text-[1.82rem] sm:text-[3.05rem] md:text-[3.35rem] lg:text-[4.15rem] leading-[1.28] sm:leading-[1.22] px-2 py-1 bg-gradient-to-b from-[#FFF4CC] via-[#F4C776] to-[#CC843A] bg-clip-text text-transparent whitespace-nowrap"
            >
              <span className="inline-block">H</span>
              <span className="font-crest font-bold tracking-[0.035em] text-[0.78em] align-[0.04em]">
                ACKOTSAVA
              </span>{" "}
              <span className="text-[0.88em]">2027</span>
            </h1>
          </div>
          <div data-in="flourish-r" style={{ opacity: 0 }}>
            <GoldFlourish
              flip
              className="hidden xs:block w-7 sm:w-16 lg:w-24 h-5"
            />
          </div>
        </div>

        <p
          data-in="tagline"
          style={{ opacity: 0 }}
          className="mt-0.5 font-crest italic text-sm xs:text-base sm:text-xl leading-[1.42] px-1 font-bold text-[#FBE8C8] tracking-[0.02em] drop-shadow-[0_1px_6px_rgba(18,2,2,0.8)]"
        >
          Build • Solve • Innovate for Real Impact
        </p>

        {/* Delicate diamond rule */}
        <div
          data-in="rule"
          style={{ opacity: 0, transformOrigin: "center center" }}
          className="mt-3 flex items-center justify-center gap-2"
          aria-hidden="true"
        >
          <span className="h-px w-14 sm:w-28 bg-gradient-to-r from-transparent to-[#E8AD6C]" />
          <span className="h-2 w-2 rotate-45 border border-[#F2C67E]" />
          <span className="h-px w-14 sm:w-28 bg-gradient-to-l from-transparent to-[#E8AD6C]" />
        </div>

        {/* ================= DEAD-CENTER MOLTEN PROGRESS BAR ================= */}
        <div
          data-in="bar-group"
          style={{ opacity: 0 }}
          className="w-full flex flex-col items-center px-2"
        >
          <p className="mt-3.5 text-sm sm:text-base font-semibold tracking-[0.04em] text-[#FCEAD0]">
            Loading the Experience…
          </p>

          <div className="relative mt-2.5 w-full max-w-[300px] xs:max-w-[340px] sm:max-w-[540px] lg:max-w-[580px] flex items-center justify-center">
            <div className="relative w-full h-3 sm:h-4 rounded-full border-[1.5px] border-[#F0B162] bg-[#2D0807]/85 shadow-[inset_0_2px_6px_rgba(10,1,1,0.8),0_0_20px_rgba(245,156,64,0.3)] overflow-visible">
              <div className="absolute inset-0 rounded-full overflow-hidden">
                <div
                  ref={barFillRef}
                  className="relative h-full rounded-full bg-gradient-to-r from-[#B85F22] via-[#F29E42] to-[#FFEAA8] shadow-[0_0_18px_rgba(255,204,116,0.82)]"
                  style={{ width: "0%" }}
                >
                  {/* Delicate shimmering dust speckles inside molten fill */}
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 opacity-45"
                    style={{
                      backgroundImage:
                        "radial-gradient(circle, rgba(255,250,224,0.9) 0.8px, transparent 1.2px)",
                      backgroundSize: "18px 8px",
                    }}
                  />
                </div>
              </div>
              <span
                ref={sparkRef}
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-4 w-4 sm:h-5 sm:w-5 rounded-full bg-[#FFF7DA] shadow-[0_0_16px_6px_rgba(255,198,98,0.92),0_0_32px_10px_rgba(242,138,48,0.52)]"
                style={{ left: "0%", opacity: 0 }}
              />
            </div>

            <span className="hidden sm:block absolute left-[calc(100%+18px)] top-1/2 -translate-y-1/2 font-sans text-base font-bold tabular-nums text-[#FCEAD0] whitespace-nowrap">
              {displayPct}%
            </span>
          </div>

          <span className="sm:hidden mt-2 font-sans text-xs font-bold tabular-nums text-[#FCEAD0]">
            {displayPct}%
          </span>
        </div>

        {/* ================= 4-STEP HORIZONTAL MILESTONE STEPPER ================= */}
        <div className="relative mt-5 w-full max-w-[330px] xs:max-w-[370px] sm:max-w-[540px] lg:max-w-[580px]">
          <div
            data-in="bar-group"
            aria-hidden="true"
            style={{ opacity: 0 }}
            className="absolute left-[12.5%] right-[12.5%] top-[18px] sm:top-[22px] -translate-y-1/2 h-[1.5px] bg-[#D69454]/35"
          >
            <div
              ref={railFillRef}
              className="h-full w-full bg-gradient-to-r from-[#E6AC65] to-[#FFE4A4]"
              style={{ transformOrigin: "left center", transform: "scaleX(0)" }}
            />
          </div>

          <div className="relative grid grid-cols-4">
            {MILESTONES.map(({ Icon, line1, line2, threshold }) => {
              const active = displayPct >= threshold;
              return (
                <div
                  key={line2}
                  data-in="milestone"
                  style={{ opacity: 0 }}
                  className="flex flex-col items-center text-center px-0.5"
                >
                  <div
                    className={`flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-full border transition-[border-color,background-color,color] duration-300 ${
                      active
                        ? "border-[#FFE4A4] bg-[#6E1C11] text-[#FFF3D4] shadow-[0_0_20px_rgba(255,180,82,0.78),inset_0_0_10px_rgba(255,214,132,0.38)]"
                        : "border-[#D99554]/60 bg-[#3B0B09]/90 text-[#EAC598]/85"
                    }`}
                  >
                    <Icon className="w-4 h-4 sm:w-5 sm:h-5" strokeWidth={1.9} />
                  </div>
                  <p
                    className={`mt-1.5 sm:mt-2 text-[9.5px] xs:text-[10px] sm:text-[11px] font-semibold leading-[1.38] sm:leading-[1.32] transition-colors duration-300 ${
                      active ? "text-[#FCEAD0]" : "text-[#E6C59C]/80"
                    }`}
                  >
                    <span className="block">{line1}</span>
                    <span className="block">{line2}</span>
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

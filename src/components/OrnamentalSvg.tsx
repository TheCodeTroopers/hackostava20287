import React from "react";

/** Curved antique-gold calligraphic flourish flanking "2027" — mirrors mockup exactly */
export function GoldFlourish({ flip = false, className = "" }: { flip?: boolean; className?: string }) {
  return (
    <svg
      viewBox="0 0 120 26"
      fill="none"
      aria-hidden="true"
      className={`select-none ${flip ? "-scale-x-100" : ""} ${className}`}
    >
      <path
        d="M116 12.5C94 12.5 82 4.5 64 4.5C47 4.5 40 16 25 18.5C15 20 8 15.5 9.5 10C10.8 5.5 16.5 4.8 18.8 8.3C20.6 11 18.5 14.3 15.2 13.8"
        stroke="url(#goldFlourishGrad)"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M116 13.5C98 15 84 21.5 68 20.5C57 19.8 49 14.5 39 14.5"
        stroke="url(#goldFlourishGrad)"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.72"
      />
      <circle cx="116" cy="12.5" r="2.2" fill="#DEA975" />
      <defs>
        <linearGradient id="goldFlourishGrad" x1="116" y1="12" x2="8" y2="12" gradientUnits="userSpaceOnUse">
          <stop stopColor="#C88B4B" />
          <stop offset="0.55" stopColor="#E4B47B" />
          <stop offset="1" stopColor="#B87A3F" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/** Delicate hand-drawn divider ornament between sections */
export function SectionDivider({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
      <span className="h-px w-16 sm:w-28 bg-gradient-to-r from-transparent to-[#C99156]/70" />
      <svg viewBox="0 0 36 18" className="w-8 h-4 text-[#A96D34]" fill="currentColor">
        <path d="M18 1.5C20.2 5.2 22.8 7.6 27 9C22.8 10.4 20.2 12.8 18 16.5C15.8 12.8 13.2 10.4 9 9C13.2 7.6 15.8 5.2 18 1.5Z" />
        <circle cx="3.5" cy="9" r="1.5" opacity="0.65" />
        <circle cx="32.5" cy="9" r="1.5" opacity="0.65" />
      </svg>
      <span className="h-px w-16 sm:w-28 bg-gradient-to-l from-transparent to-[#C99156]/70" />
    </div>
  );
}

/** Subtle ink seabird silhouette with flapping wings for coastal hero motion */
export function FlyingBird({ className = "", delay = "0s", scale = 1 }: { className?: string; delay?: string; scale?: number }) {
  return (
    <div
      className={`pointer-events-none select-none ${className}`}
      style={{ animationDelay: delay, transform: `scale(${scale})` }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 34 14"
        fill="none"
        className="w-7 h-3 text-[#5A301F]/70 animate-wing-flap"
        style={{ animationDelay: delay }}
      >
        <path
          d="M2 10C6.5 3.5 11.5 3.5 17 9.5C22.5 3.5 27.5 3.5 32 10"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

/** Custom hand-inked challenge card icons matching the mockup exact silhouette & palette */
export function ChallengeIcon({ type }: { type: "weather" | "rural" | "career" }) {
  if (type === "weather") {
    return (
      <svg viewBox="0 0 64 64" fill="none" className="w-12 h-12 sm:w-14 sm:h-14 shrink-0" aria-hidden="true">
        <path
          d="M19 42C13 42 8.5 37.6 8.5 32.1C8.5 27.3 12 23.2 16.8 22.4C18.5 16.3 24 12 30.6 12C38.6 12 45 18.2 45.3 26.1C50.4 26.6 54.5 30.8 54.5 36C54.5 41.5 50 42 44.5 42"
          stroke="#1D5970"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M34 32L25.5 44H32L29.5 54L40 40H33.5L34 32Z"
          stroke="#1D5970"
          strokeWidth="2.8"
          strokeLinejoin="round"
          fill="#DDECF0"
        />
      </svg>
    );
  }
  if (type === "rural") {
    return (
      <svg viewBox="0 0 64 64" fill="none" className="w-12 h-12 sm:w-14 sm:h-14 shrink-0" aria-hidden="true">
        <path
          d="M31.5 52V33"
          stroke="#3E6E1F"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M31.5 37C21 37 14 29 14 19.5C24.5 19.5 31.5 26 31.5 37Z"
          stroke="#3E6E1F"
          strokeWidth="3"
          strokeLinejoin="round"
          fill="#E5EFC8"
        />
        <path
          d="M31.5 33C31.5 21 39.5 14 51 14C51 25.5 43.5 33 31.5 33Z"
          stroke="#3E6E1F"
          strokeWidth="3"
          strokeLinejoin="round"
          fill="#DCE9BA"
        />
        <path d="M22.5 26.5C26 29.5 28.5 32.5 31.5 36.5" stroke="#3E6E1F" strokeWidth="2" strokeLinecap="round" />
        <path d="M43.5 21C39.5 24 35.5 27.5 31.5 33" stroke="#3E6E1F" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 64" fill="none" className="w-12 h-12 sm:w-14 sm:h-14 shrink-0" aria-hidden="true">
      <rect
        x="10"
        y="21"
        width="44"
        height="31"
        rx="4.5"
        stroke="#5D4279"
        strokeWidth="3.1"
        fill="#ECE5F4"
      />
      <path
        d="M23 21V16.5C23 14.3 24.8 12.5 27 12.5H37C39.2 12.5 41 14.3 41 16.5V21"
        stroke="#5D4279"
        strokeWidth="3.1"
        strokeLinecap="round"
      />
      <path d="M10 34H54" stroke="#5D4279" strokeWidth="2.8" />
      <rect x="27.5" y="30" width="9" height="8" rx="1.8" stroke="#5D4279" strokeWidth="2.6" fill="#FBF4E8" />
    </svg>
  );
}

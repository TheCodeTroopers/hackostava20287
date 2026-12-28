"use client";

import React, { useState } from "react";

// Deterministic drifting festival gold motes (zero SSR/hydration mismatch)
const AMBIENT_EMBERS = [
  { left: "11%", top: "68%", size: 3, dur: "11s", delay: "0s", ex: "22px" },
  { left: "19%", top: "52%", size: 2.5, dur: "13s", delay: "2.4s", ex: "-14px" },
  { left: "27%", top: "78%", size: 3.5, dur: "10s", delay: "4.1s", ex: "18px" },
  { left: "34%", top: "30%", size: 2, dur: "14s", delay: "1.2s", ex: "16px" },
  { left: "44%", top: "24%", size: 2.5, dur: "12s", delay: "5.5s", ex: "-12px" },
  { left: "58%", top: "22%", size: 2, dur: "15s", delay: "3.0s", ex: "14px" },
  { left: "69%", top: "36%", size: 2.5, dur: "11.5s", delay: "0.8s", ex: "-18px" },
  { left: "78%", top: "74%", size: 3, dur: "12.5s", delay: "4.7s", ex: "-20px" },
  { left: "86%", top: "56%", size: 2.5, dur: "13.5s", delay: "1.8s", ex: "-12px" },
  { left: "92%", top: "70%", size: 3, dur: "10.5s", delay: "6.2s", ex: "-16px" },
];

/**
 * Definitive glowing crimson-maroon coastal etching backdrop.
 * - Desktop/Tablet (`>= 768px`): full-bleed `/assets/maroon-backdrop.jpg` plate.
 * - Mobile (`< 768px`): ONE clean full-width bottom coastal etching (1 temple, 1 lighthouse,
 *   both curling waves side-by-side — zero duplicate layers!) melting upward into the glowing crimson sky.
 */
export function MaroonEtchingBackdrop({
  showCompass = true,
  paused = false,
}: {
  showCompass?: boolean;
  paused?: boolean;
}) {
  const [imgError, setImgError] = useState(false);
  const playState: React.CSSProperties["animationPlayState"] = paused ? "paused" : "running";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Rich glowing royal crimson base */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 72% 64% at 50% 42%, #721c15 0%, #4b0f0c 46%, #2b0706 82%, #1d0303 100%)",
        }}
      />

      {/* Desktop/Landscape full-bleed hand-etched plate (>= 1024px) */}
      {!imgError && (
        <img
          src="/assets/maroon-backdrop.jpg"
          alt=""
          loading="eager"
          decoding="async"
          onError={() => setImgError(true)}
          className="hidden lg:block absolute inset-0 w-full h-full object-cover object-center select-none"
        />
      )}

      {/* Mobile & Portrait Tablet (< 1024px) single-instance bottom coastal etching (1 temple, 1 lighthouse, both waves!) */}
      {!imgError && (
        <div
          className="lg:hidden absolute inset-x-0 bottom-0 w-full overflow-hidden select-none"
          style={{
            maskImage: "linear-gradient(to top, black 0%, black 70%, transparent 100%)",
            WebkitMaskImage: "linear-gradient(to top, black 0%, black 70%, transparent 100%)",
          }}
        >
          <img
            src="/assets/maroon-backdrop.jpg"
            alt=""
            loading="eager"
            decoding="async"
            className="w-full h-auto block object-bottom select-none"
          />
        </div>
      )}

      {/* Subtle breathing warm glow radiating from the etched lighthouse lantern (desktop landscape) */}
      {!imgError && (
        <div
          className="animate-beacon hidden lg:block absolute right-[11.8%] top-[35.5%] w-[24vw] h-[14vh] will-change-transform"
          style={{
            animationPlayState: playState,
            mixBlendMode: "screen",
            background:
              "linear-gradient(270deg, rgba(255,204,132,0.5) 0%, rgba(232,162,98,0.14) 48%, transparent 100%)",
            clipPath: "polygon(100% 46%, 100% 54%, 0% 10%, 0% 90%)",
            filter: "blur(6px)",
          }}
        />
      )}

      {/* Crisp geometric celestial compass shown behind the sealed scroll (hidden during RoyalPreloader) */}
      <svg
        viewBox="0 0 1200 720"
        preserveAspectRatio="xMidYMid slice"
        className={`absolute inset-0 w-full h-full transition-opacity duration-700 ${
          showCompass ? "opacity-45" : "opacity-0"
        }`}
        fill="none"
        style={{
          maskImage: "linear-gradient(to bottom, black 0%, black 44%, transparent 62%)",
          WebkitMaskImage: "linear-gradient(to bottom, black 0%, black 44%, transparent 62%)",
        }}
      >
        <g stroke="#EAA46A" strokeLinecap="round" strokeLinejoin="round">
          <g className="animate-compass-spin" style={{ animationPlayState: playState }}>
            <circle cx="600" cy="360" r="245" strokeWidth="1" strokeDasharray="2.5 5.5" opacity="0.65" />
            {[-64, -52, -26, -14, 14, 26, 52, 64, 118, 152, 208, 242, 296, 326].map((deg) => (
              <line
                key={deg}
                x1="600"
                y1="130"
                x2="600"
                y2="139"
                transform={`rotate(${deg} 600 360)`}
                strokeWidth="0.9"
                opacity="0.55"
              />
            ))}
          </g>
          <circle cx="600" cy="360" r="228" strokeWidth="1.2" opacity="0.82" />
          <circle cx="600" cy="360" r="210" strokeWidth="0.85" opacity="0.52" />
          <circle cx="600" cy="360" r="193" strokeWidth="1.1" opacity="0.7" />
          <line x1="600" y1="126" x2="600" y2="190" strokeWidth="1.2" />
          <polygon points="600,118 594,136 600,132 606,136" fill="#EAA46A" fillOpacity="0.48" stroke="#EAA46A" strokeWidth="0.8" />
          <polygon points="600,98 605,105 600,112 595,105" fill="none" stroke="#F1BC84" strokeWidth="1" />
        </g>
      </svg>

      {/* Subtle floating warm-gold festival embers (halved on mobile for smooth 60fps compositing) */}
      <div className="absolute inset-0 overflow-hidden">
        {AMBIENT_EMBERS.map((e, i) => (
          <span
            key={i}
            className={`animate-ember absolute rounded-full bg-[#F5C78E] will-change-transform ${
              i % 2 === 1 ? "hidden sm:block" : "block"
            }`}
            style={
              {
                animationPlayState: playState,
                left: e.left,
                top: e.top,
                width: `${e.size}px`,
                height: `${e.size}px`,
                boxShadow: "0 0 8px rgba(245, 199, 142, 0.78)",
                "--edur": e.dur,
                "--edelay": e.delay,
                "--ex": e.ex,
              } as React.CSSProperties
            }
          />
        ))}
      </div>
    </div>
  );
}

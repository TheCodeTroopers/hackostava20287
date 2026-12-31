import React from "react";
import { Code2, Rocket, Trophy, Users } from "lucide-react";

/**
 * Exact normalized lush scalloped ogee temple-arch geometry matching the original reference frame:
 * flat top corner shoulders (framing the painted teal-gold lotus spandrels) sweeping smoothly
 * through wide symmetrical ogee bays into the grand central cupola dome around the crest logo,
 * and a full wave-hugging bottom edge keeping both curling ocean wave corners 100% unclipped.
 */
export const ROYAL_ARCH_PATH_D =
  "M 0,0.088 " +
  "L 0.125,0.088 C 0.185,0.088 0.225,0.036 0.305,0.036 C 0.352,0.036 0.382,0.012 0.435,0.008 " +
  "L 0.565,0.008 C 0.618,0.012 0.648,0.036 0.695,0.036 C 0.775,0.036 0.815,0.088 0.875,0.088 L 1,0.088 " +
  "L 1,0.946 " +
  "C 0.94,0.962 0.86,0.966 0.77,0.968 C 0.66,0.97 0.57,0.972 0.50,0.988 " +
  "C 0.43,0.972 0.34,0.97 0.23,0.968 C 0.14,0.966 0.06,0.962 0,0.946 Z";

// Outer sculpted bevel path scaled to 1000x600 SVG viewBox
const FRAME_STROKE_D =
  "M 0,52.8 " +
  "L 125,52.8 C 185,52.8 225,21.6 305,21.6 C 352,21.6 382,7.2 435,4.8 " +
  "L 565,4.8 C 618,7.2 648,21.6 695,21.6 C 775,21.6 815,52.8 875,52.8 L 1000,52.8 " +
  "L 1000,567.6 " +
  "C 940,577.2 860,579.6 770,580.8 C 660,582 570,583.2 500,592.8 " +
  "C 430,583.2 340,582 230,580.8 C 140,579.6 60,577.2 0,567.6 Z";

// Offset inner gold hairline tracing parallel inside the primary arch molding
const FRAME_INNER_D =
  "M 14,65 " +
  "L 130,65 C 190,65 230,33.5 309,33.5 C 356,33.5 386,19.5 439,17 " +
  "L 561,17 C 614,19.5 644,33.5 691,33.5 C 770,33.5 810,65 870,65 L 986,65 " +
  "L 986,556 " +
  "C 930,565 855,567.5 768,569 C 660,570.5 572,572 500,581 " +
  "C 428,572 340,570.5 232,569 C 145,567.5 70,565 14,556 Z";

/** Double-beveled carved gold frame molding tracing the exact scalloped ogee temple arch */
export function RoyalArchBorderSvg() {
  return (
    <svg
      viewBox="0 0 1000 600"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full z-20 drop-shadow-[0_14px_30px_rgba(12,2,2,0.58)]"
      fill="none"
    >
      <defs>
        <linearGradient id="royalFrameGold" x1="0" y1="0" x2="1000" y2="600" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#944E1E" />
          <stop offset="22%" stopColor="#F5CA80" />
          <stop offset="50%" stopColor="#FFE9B5" />
          <stop offset="78%" stopColor="#D89246" />
          <stop offset="100%" stopColor="#7A3C16" />
        </linearGradient>
      </defs>
      {/* Outer dark espresso carved bevel */}
      <path d={FRAME_STROKE_D} stroke="#3B1406" strokeWidth="16" strokeLinejoin="round" />
      {/* Primary sculpted antique-gold molding */}
      <path d={FRAME_STROKE_D} stroke="url(#royalFrameGold)" strokeWidth="9.5" strokeLinejoin="round" />
      {/* Bright sunlit outer ridge highlight */}
      <path d={FRAME_STROKE_D} stroke="#FFF4D4" strokeWidth="1.9" strokeLinejoin="round" opacity="0.88" />
      {/* Parallel inner recessed hairline gold trim matching reference frame */}
      <path d={FRAME_INNER_D} stroke="#C88234" strokeWidth="2.4" strokeLinejoin="round" opacity="0.72" />
      <path d={FRAME_INNER_D} stroke="#FFE9B5" strokeWidth="0.9" strokeLinejoin="round" opacity="0.6" />
    </svg>
  );
}

/** Lush concave deep-crimson royal silk valance curving gracefully UNDER the top-left lotus spandrel */
export function RoyalSilkCornerLeft() {
  return (
    <svg
      viewBox="0 0 220 148"
      aria-hidden="true"
      data-reveal="silk"
      className="pointer-events-none absolute top-[9.2%] left-[0.4%] w-[132px] md:w-[158px] lg:w-[210px] h-auto z-20 drop-shadow-[0_12px_18px_rgba(32,6,6,0.52)] will-change-transform"
      fill="none"
    >
      <defs>
        <linearGradient id="silkDrape" x1="0" y1="0" x2="210" y2="128" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#350405" />
          <stop offset="38%" stopColor="#8E1414" />
          <stop offset="72%" stopColor="#5E090A" />
          <stop offset="100%" stopColor="#260203" />
        </linearGradient>
      </defs>
      {/* Sweeping curved gathered velvet valance */}
      <path
        d="M0 32 C42 20 82 6 122 0 H212 C152 24 94 58 46 108 C26 128 12 140 0 146 Z"
        fill="url(#silkDrape)"
      />
      <path d="M10 64 C48 42 92 22 142 0" stroke="#240203" strokeWidth="6" opacity="0.58" />
      <path d="M22 92 C66 64 114 36 168 0" stroke="#BA3228" strokeWidth="3.2" opacity="0.42" />
      <path d="M36 112 C82 78 134 42 192 0" stroke="#2A0304" strokeWidth="4" opacity="0.45" />
      {/* Double gold braided border trim along bottom curve */}
      <path
        d="M212 0 C152 24 94 58 46 108 C26 128 12 140 0 146"
        stroke="#F4C776"
        strokeWidth="3"
      />
      <path
        d="M204 0 C144 24 86 58 40 104 C20 124 8 134 0 139"
        stroke="#FFF0C4"
        strokeWidth="0.9"
        opacity="0.7"
      />
    </svg>
  );
}

/** Iconic top-right hanging swallowtail maroon ribbon pennant tucked cleanly LEFT of the floral corner spandrel */
export function RoyalCodePennantRight() {
  return (
    <svg
      viewBox="0 0 110 175"
      aria-hidden="true"
      data-reveal="pennant"
      style={{ transformOrigin: "50% 0%" }}
      className="pointer-events-none absolute top-[6.8%] right-[10.8%] lg:right-[11.8%] w-[56px] md:w-[64px] lg:w-[86px] h-auto z-30 drop-shadow-[0_12px_18px_rgba(32,5,5,0.55)] will-change-transform"
      fill="none"
    >
      <defs>
        <linearGradient id="pennantBg" x1="55" y1="0" x2="55" y2="170" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#841413" />
          <stop offset="55%" stopColor="#520607" />
          <stop offset="100%" stopColor="#320304" />
        </linearGradient>
        <linearGradient id="pennantGold" x1="10" y1="0" x2="100" y2="160" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFE8AE" />
          <stop offset="50%" stopColor="#E0A358" />
          <stop offset="100%" stopColor="#A6652A" />
        </linearGradient>
      </defs>
      <rect x="8" y="0" width="94" height="10" rx="5" fill="#A6221B" stroke="#EFC07A" strokeWidth="1.6" />
      <path
        d="M14 6 H96 V164 L55 136 L14 164 Z"
        fill="url(#pennantBg)"
        stroke="url(#pennantGold)"
        strokeWidth="3.4"
        strokeLinejoin="round"
      />
      <path
        d="M21 12 H89 V150 L55 127 L21 150 Z"
        stroke="#EFC07A"
        strokeWidth="1.2"
        opacity="0.68"
      />
      <g stroke="url(#pennantGold)" strokeLinecap="round" fill="none">
        <path d="M55 106 C32 104 22 86 26 64 C29 48 40 42 46 40" strokeWidth="1.9" opacity="0.92" />
        <path d="M55 106 C78 104 88 86 84 64 C81 48 70 42 64 40" strokeWidth="1.9" opacity="0.92" />
        <path d="M27 72L22 68M30 58L25 54M33 85L27 84M83 72L88 68M80 58L85 54M77 85L83 84" strokeWidth="1.7" />
        <path d="M44 63 L35 72 L44 81" strokeWidth="3.2" strokeLinejoin="round" />
        <path d="M66 63 L75 72 L66 81" strokeWidth="3.2" strokeLinejoin="round" />
        <line x1="59" y1="58" x2="51" y2="86" strokeWidth="3" />
      </g>
    </svg>
  );
}

/**
 * Commanding bold sculpted maroon & gold heraldic plaque reading "COMING SOON"
 * matched to the tall regal proportions, wing brackets, and diamond peaks of the reference.
 */
export function ComingSoonBanner({ compact = false }: { compact?: boolean }) {
  return (
    <div
      data-reveal="banner"
      className={`relative inline-flex items-center justify-center will-change-transform ${
        compact
          ? "px-5 xs:px-7 py-2.5 xs:py-3"
          : "px-9 lg:px-[clamp(2.8rem,4.2vw,4.1rem)] py-2 lg:py-[clamp(0.45rem,1.05dvh,0.78rem)]"
      }`}
    >
      {/* Subtle animated metallic gold sheen clipped strictly to the sculpted plaque silhouette */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden z-20"
        style={{
          clipPath:
            "polygon(9.1% 12.5%, 44.3% 12.5%, 50% 2.1%, 55.7% 12.5%, 90.9% 12.5%, 99.1% 50%, 90.9% 87.5%, 55.7% 87.5%, 50% 97.9%, 44.3% 87.5%, 9.1% 87.5%, 0.9% 50%)",
        }}
      >
        <span className="block absolute inset-y-0 -left-1/2 w-1/3 bg-gradient-to-r from-transparent via-[#FFE8B5]/30 to-transparent skew-x-[-22deg] animate-plaque-sheen" />
      </span>

      {/* Sculpted scalloped plaque with thick gold bevel & top/bottom royal diamond peaks */}
      <svg
        viewBox="0 0 460 96"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="absolute inset-0 w-full h-full drop-shadow-[0_14px_24px_rgba(44,6,6,0.52)]"
      >
        <defs>
          <linearGradient id="csPlaqueBig" x1="0" y1="0" x2="0" y2="96" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#881412" />
            <stop offset="48%" stopColor="#540506" />
            <stop offset="100%" stopColor="#310203" />
          </linearGradient>
          <linearGradient id="csGoldRim" x1="0" y1="0" x2="460" y2="96" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#C47B32" />
            <stop offset="28%" stopColor="#FFE19E" />
            <stop offset="50%" stopColor="#FFF2C8" />
            <stop offset="72%" stopColor="#E6AA5C" />
            <stop offset="100%" stopColor="#9E5620" />
          </linearGradient>
        </defs>
        <path
          d="M42 12 H204 L230 2 L256 12 H418 C428 29 442 38 456 48 C442 58 428 67 418 84 H256 L230 94 L204 84 H42 C32 67 18 58 4 48 C18 38 32 29 42 12 Z"
          fill="url(#csPlaqueBig)"
          stroke="url(#csGoldRim)"
          strokeWidth="4.4"
          strokeLinejoin="round"
        />
        <path
          d="M47 18 H207 L230 9 L253 18 H413 C422 33 433 40 444 48 C433 56 422 63 413 78 H253 L230 87 L207 78 H47 C38 63 27 56 16 48 C27 40 38 33 47 18 Z"
          fill="none"
          stroke="#F8DAA0"
          strokeWidth="1.35"
          opacity="0.68"
        />
        <polygon points="230,4 236,9 230,14 224,9" fill="#FFE8AD" />
        <polygon points="230,82 236,87 230,92 224,87" fill="#FFE8AD" />
      </svg>

      <div className={`relative z-10 flex items-center ${compact ? "gap-2 xs:gap-3" : "gap-3 lg:gap-5"}`}>
        <LotusStar large={!compact} />
        <span
          className={`font-crest font-bold uppercase text-[#FFF3D8] whitespace-nowrap drop-shadow-[0_2px_4px_rgba(20,2,2,0.82)] ${
            compact
              ? "text-[0.88rem] xs:text-[1.08rem] tracking-[0.13em] xs:tracking-[0.18em] leading-[1.28]"
              : "text-[clamp(1.24rem,min(2.1vw,3.1dvh),2.15rem)] tracking-[0.18em] lg:tracking-[0.2em] leading-[1.18]"
          }`}
        >
          COMING SOON
        </span>
        <LotusStar large={!compact} />
      </div>
    </div>
  );
}

function LotusStar({ large = false }: { large?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`${large ? "w-[clamp(16px,2.4dvh,24px)] h-[clamp(16px,2.4dvh,24px)]" : "w-3.5 h-3.5 xs:w-4 xs:h-4"} text-[#F2C379] shrink-0`}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M12 2 C13.5 7 15.2 9.2 21 12 C15.2 14.8 13.5 17 12 22 C10.5 17 8.8 14.8 3 12 C8.8 9.2 10.5 7 12 2 Z"
        stroke="currentColor"
        strokeWidth="1.6"
        fill="currentColor"
        fillOpacity="0.3"
      />
      <path
        d="M6 6 L12 10 L18 6 L14 12 L18 18 L12 14 L6 18 L10 12 Z"
        fill="currentColor"
        fillOpacity="0.35"
      />
      <circle cx="12" cy="12" r="1.8" fill="currentColor" />
    </svg>
  );
}

const FEATURE_TILES = [
  { Icon: Code2, line1: "Problem", line2: "Challenges" },
  { Icon: Users, line1: "Team", line2: "Innovation" },
  { Icon: Trophy, line1: "Exciting", line2: "Prizes" },
  { Icon: Rocket, line1: "Real-World", line2: "Impact" },
] as const;

/** 4 warm translucent honey-vellum feature preview tiles blending organically into the painted parchment */
export function ComingSoonFeatureTiles({ compact = false }: { compact?: boolean }) {
  return (
    <div
      style={{ perspective: "900px" }}
      className={`grid grid-cols-2 sm:grid-cols-4 items-stretch w-full ${
        compact
          ? "gap-1.5 xs:gap-2 max-w-[296px]"
          : "gap-2 lg:gap-3.5 max-w-[clamp(440px,46vw,590px)]"
      }`}
    >
      {FEATURE_TILES.map(({ Icon, line1, line2 }) => (
        <div
          key={line1}
          data-reveal="feature-tile"
          className={`flex h-full flex-col items-center justify-center text-center rounded-[13px] lg:rounded-[14px] border border-[#BA8142]/75 bg-[#F8E5C1]/85 sm:bg-[#F8E5C1]/80 sm:backdrop-blur-[1px] shadow-[0_4px_12px_-6px_rgba(64,26,10,0.22),inset_0_1px_0_rgba(255,246,222,0.7)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 ${
            compact
              ? "px-1.5 xs:px-2 py-2 xs:py-2.5"
              : "px-2.5 lg:px-3 py-[clamp(0.36rem,0.9dvh,0.625rem)]"
          }`}
        >
          <Icon
            className={`text-[#60090A] ${
              compact ? "w-4 h-4 xs:w-5 xs:h-5" : "w-[clamp(17px,2.6dvh,24px)] h-[clamp(17px,2.6dvh,24px)]"
            }`}
            strokeWidth={2.35}
          />
          <p
            className={`mt-1 font-extrabold leading-[1.24] text-[#3B110B] ${
              compact ? "text-[10px] xs:text-[10.5px]" : "text-[clamp(10px,1.45dvh,12px)]"
            }`}
          >
            <span className="block">{line1}</span>
            <span className="block">{line2}</span>
          </p>
        </div>
      ))}
    </div>
  );
}

/** Sculpted 3D antique-gold 8-point compass rosette anchoring dead bottom-center apex */
export function RoyalCompassMedallion() {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-[-16px] lg:bottom-[clamp(-22px,-2.8dvh,-16px)] z-30 flex justify-center">
      <svg
        viewBox="0 0 64 64"
        aria-hidden="true"
        data-reveal="medallion"
        className="w-11 h-11 md:w-12 md:h-12 lg:w-[clamp(48px,7dvh,64px)] lg:h-[clamp(48px,7dvh,64px)] drop-shadow-[0_8px_16px_rgba(18,3,3,0.75)] will-change-transform"
        fill="none"
      >
        <defs>
          <radialGradient id="medGold" cx="38%" cy="32%" r="65%">
            <stop offset="0%" stopColor="#FFF2CB" />
            <stop offset="48%" stopColor="#E5A655" />
            <stop offset="86%" stopColor="#9E5E24" />
            <stop offset="100%" stopColor="#5C2B0D" />
          </radialGradient>
        </defs>
        <circle cx="32" cy="32" r="26" fill="url(#medGold)" stroke="#471C0B" strokeWidth="2.4" />
        <circle cx="32" cy="32" r="20" stroke="#FFF2CE" strokeWidth="1" opacity="0.68" />
        <path
          d="M32 8 L37 25 L54 32 L37 39 L32 56 L27 39 L10 32 L27 25 Z"
          fill="#FFE8B0"
          stroke="#733915"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        <path
          d="M15 15 L32 27 L49 15 L37 32 L49 49 L32 37 L15 49 L27 32 Z"
          fill="#D69447"
          stroke="#6B3312"
          strokeWidth="1"
          strokeLinejoin="round"
        />
        <circle cx="32" cy="32" r="4.5" fill="#733915" stroke="#FFE9B5" strokeWidth="1.2" />
      </svg>
    </div>
  );
}

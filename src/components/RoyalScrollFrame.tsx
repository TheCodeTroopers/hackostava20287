import React from "react";
import { Code2, Rocket, Trophy, Users } from "lucide-react";

/**
 * Exact normalized scalloped temple-arch geometry matching the reference Coming Soon frame:
 * flat corner shoulders with floral spandrels rising through twin curved side bays into the
 * grand central cupola dome around the crest logo, and a dramatic wave-hugging bottom edge
 * sweeping cleanly down to the pointed central rosette apex.
 */
export const ROYAL_ARCH_PATH_D =
  "M 0,0.095 " +
  "L 0.155,0.095 C 0.20,0.095 0.222,0.056 0.278,0.054 C 0.326,0.052 0.354,0.072 0.382,0.052 C 0.412,0.014 0.456,0.008 0.50,0.008 " +
  "C 0.544,0.008 0.588,0.014 0.618,0.052 C 0.646,0.072 0.674,0.052 0.722,0.054 C 0.778,0.056 0.80,0.095 0.845,0.095 L 1,0.095 " +
  "L 1,0.895 " +
  "C 0.96,0.922 0.925,0.948 0.865,0.955 C 0.805,0.962 0.768,0.945 0.72,0.958 C 0.64,0.978 0.56,0.966 0.50,0.992 " +
  "C 0.44,0.966 0.36,0.978 0.28,0.958 C 0.232,0.945 0.195,0.962 0.135,0.955 C 0.075,0.948 0.04,0.922 0,0.895 Z";

// Same curve scaled to 1000x600 SVG viewBox for razor-sharp beveled antique-gold molded stroke
const FRAME_STROKE_D =
  "M 0,57 " +
  "L 155,57 C 200,57 222,33.6 278,32.4 C 326,31.2 354,43.2 382,31.2 C 412,8.4 456,4.8 500,4.8 " +
  "C 544,4.8 588,8.4 618,31.2 C 646,43.2 674,31.2 722,32.4 C 778,33.6 800,57 845,57 L 1000,57 " +
  "L 1000,537 " +
  "C 960,553.2 925,568.8 865,573 C 805,577.2 768,567 720,574.8 C 640,586.8 560,579.6 500,595.2 " +
  "C 440,579.6 360,586.8 280,574.8 C 232,567 195,577.2 135,573 C 75,568.8 40,553.2 0,537 Z";

/** Double-beveled carved gold frame molding tracing the exact scalloped arch */
export function RoyalArchBorderSvg() {
  return (
    <svg
      viewBox="0 0 1000 600"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full z-20 drop-shadow-[0_14px_30px_rgba(12,2,2,0.62)]"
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
      {/* Outer dark sepia bevel */}
      <path d={FRAME_STROKE_D} stroke="#421808" strokeWidth="15" strokeLinejoin="round" />
      {/* Carved antique-gold primary molding */}
      <path d={FRAME_STROKE_D} stroke="url(#royalFrameGold)" strokeWidth="9" strokeLinejoin="round" />
      {/* Warm sunlit inner specular highlight */}
      <path d={FRAME_STROKE_D} stroke="#FFF3D2" strokeWidth="1.8" strokeLinejoin="round" opacity="0.8" />
    </svg>
  );
}

/** Draped deep-maroon royal silk valance curving gracefully BELOW the top-left teal-gold lotus spandrel */
export function RoyalSilkCornerLeft() {
  return (
    <svg
      viewBox="0 0 215 135"
      aria-hidden="true"
      data-reveal="silk"
      className="pointer-events-none absolute top-[11.5%] left-[0.8%] w-[132px] md:w-[152px] lg:w-[205px] h-auto z-20 drop-shadow-[0_10px_16px_rgba(32,6,6,0.5)] will-change-transform"
      fill="none"
      style={{
        clipPath: "polygon(36% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 42%)",
      }}
    >
      <defs>
        <linearGradient id="silkDrape" x1="0" y1="0" x2="195" y2="115" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#320405" />
          <stop offset="40%" stopColor="#861212" />
          <stop offset="76%" stopColor="#58080A" />
          <stop offset="100%" stopColor="#260203" />
        </linearGradient>
      </defs>
      <path
        d="M0 44 C32 30 62 12 88 0 H196 C146 22 92 52 52 90 C28 112 12 126 0 134 Z"
        fill="url(#silkDrape)"
      />
      <path d="M18 68 C48 48 82 26 118 0" stroke="#280304" strokeWidth="6" opacity="0.55" />
      <path d="M36 90 C70 64 108 38 148 0" stroke="#B02C24" strokeWidth="3.5" opacity="0.38" />
      <path
        d="M196 0 C146 22 92 52 52 90 C28 112 12 126 0 134"
        stroke="#F0BE74"
        strokeWidth="2.8"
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
      className="pointer-events-none absolute top-[8.8%] right-[9.2%] lg:right-[11.8%] w-[56px] md:w-[62px] lg:w-[86px] h-auto z-30 drop-shadow-[0_12px_18px_rgba(32,5,5,0.55)] will-change-transform"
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
        compact ? "px-6 xs:px-8 py-3" : "px-12 lg:px-[4.5rem] py-3.5 lg:py-[1.15rem]"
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

      <div className={`relative z-10 flex items-center ${compact ? "gap-2.5 xs:gap-3.5" : "gap-3.5 sm:gap-5"}`}>
        <LotusStar large={!compact} />
        <span
          className={`font-crest font-bold uppercase text-[#FFF3D8] whitespace-nowrap drop-shadow-[0_2px_4px_rgba(20,2,2,0.82)] ${
            compact
              ? "text-[1rem] xs:text-[1.125rem] tracking-[0.15em] xs:tracking-[0.18em] leading-[1.28]"
              : "text-[1.75rem] lg:text-[2.45rem] tracking-[0.2em] leading-[1.2]"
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
      className={`${large ? "w-6 h-6" : "w-4 h-4"} text-[#F2C379] shrink-0`}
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
      className={`grid grid-cols-2 sm:grid-cols-4 w-full ${
        compact ? "gap-2 max-w-[300px]" : "gap-2.5 lg:gap-3.5 max-w-[495px] lg:max-w-[535px]"
      }`}
    >
      {FEATURE_TILES.map(({ Icon, line1, line2 }) => (
        <div
          key={line1}
          data-reveal="feature-tile"
          className={`flex flex-col items-center justify-center text-center rounded-[14px] border border-[#BA8142]/75 bg-[#F8E5C1]/70 backdrop-blur-[1px] shadow-[0_4px_12px_-6px_rgba(64,26,10,0.22),inset_0_1px_0_rgba(255,246,222,0.7)] transition-transform duration-300 hover:-translate-y-1 will-change-transform ${
            compact ? "px-2 py-2.5" : "px-2.5 py-2.5 lg:py-3"
          }`}
        >
          <Icon
            className={`text-[#60090A] ${compact ? "w-5 h-5" : "w-6 h-6 lg:w-[26px] lg:h-[26px]"}`}
            strokeWidth={2.35}
          />
          <p
            className={`mt-1.5 font-extrabold leading-[1.34] sm:leading-[1.26] text-[#3B110B] ${
              compact ? "text-[10.5px]" : "text-[11.5px] lg:text-[12.5px]"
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

/** Sculpted 3D antique-gold 8-point compass rosette anchoring bottom-center apex */
export function RoyalCompassMedallion() {
  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden="true"
      data-reveal="medallion"
      className="pointer-events-none absolute bottom-[-16px] lg:bottom-[-22px] left-1/2 -translate-x-1/2 w-12 h-12 lg:w-16 lg:h-16 z-30 drop-shadow-[0_8px_16px_rgba(18,3,3,0.75)] will-change-transform"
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
  );
}

import React from "react";

/**
 * Thick, grand 3D cylindrical parchment scroll roller engraved with subtle
 * dark-sepia Coastal Karnataka motifs (matching the initial sealed scroll!)
 * and bold turned antique-brass & dark-walnut finial end caps.
 * 100% transparent background — ZERO maroon box edges at any DPR.
 */
export function ScrollRoller({
  position = "top",
  orientation = "horizontal",
  className = "",
}: {
  position?: "top" | "bottom" | "left" | "right";
  orientation?: "horizontal" | "vertical";
  className?: string;
}) {
  if (orientation === "vertical") {
    const isLeft = position === "left";
    return (
      <div
        aria-hidden="true"
        className={`relative flex flex-col items-center justify-center h-full select-none pointer-events-none ${className}`}
      >
        <VerticalFinialCap end="top" idPrefix={`v-${position}-t`} />

        {/* Thick carved parchment cylinder (matching initial rolled scroll) */}
        <div
          className="relative flex-1 w-[52px] lg:w-[60px] xl:w-[66px] overflow-hidden"
          style={{
            backgroundImage: `
              linear-gradient(
                90deg,
                #2a1207 0%,
                #6e4222 8%,
                #b88855 20%,
                #ebd1aa 35%,
                #fbf0da 48%,
                #e8cba0 62%,
                #b27e4c 78%,
                #5c3318 92%,
                #220e05 100%
              ),
              url('/assets/parchment-texture.jpg')
            `,
            backgroundBlendMode: "multiply",
            backgroundSize: "100% 100%, 260px 260px",
            boxShadow: isLeft
              ? "18px 0 36px -4px rgba(10, 2, 2, 0.85), -4px 0 18px rgba(10, 2, 2, 0.45), inset 2px 0 5px rgba(255, 246, 226, 0.42), inset -4px 0 9px rgba(34, 13, 5, 0.65)"
              : "-18px 0 36px -4px rgba(10, 2, 2, 0.85), 4px 0 18px rgba(10, 2, 2, 0.45), inset -2px 0 5px rgba(255, 246, 226, 0.42), inset 4px 0 9px rgba(34, 13, 5, 0.65)",
          }}
        >
          {/* Repeating hand-inked sepia Coastal Karnataka relief carvings */}
          <VerticalCarvedMotif idPrefix={`vm-${position}`} />

          {/* Ornate brass collar bands top & bottom */}
          <div className="absolute inset-x-0 top-0 h-[10px] bg-gradient-to-b from-[#3d1d09] via-[#d7a461] to-[#6b3c17] shadow-sm" />
          <div className="absolute inset-x-0 bottom-0 h-[10px] bg-gradient-to-t from-[#3d1d09] via-[#d7a461] to-[#6b3c17] shadow-sm" />

          {/* Triangle border carving bands just inside collars (mirrors initial scroll!) */}
          <div
            className="absolute inset-x-0 top-[10px] h-[9px] opacity-60"
            style={{
              backgroundImage:
                "repeating-linear-gradient(90deg, #5d3015 0px, #5d3015 2px, transparent 2px, transparent 8px)",
            }}
          />
          <div
            className="absolute inset-x-0 bottom-[10px] h-[9px] opacity-60"
            style={{
              backgroundImage:
                "repeating-linear-gradient(90deg, #5d3015 0px, #5d3015 2px, transparent 2px, transparent 8px)",
            }}
          />

          {/* Rolled parchment layer seam lip touching sheet */}
          <div
            className={`absolute inset-y-0 w-[2.5px] bg-gradient-to-b from-transparent via-[#fff6e3]/75 to-transparent ${
              isLeft ? "right-[6px]" : "left-[6px]"
            }`}
          />
          <div
            className={`absolute inset-y-0 w-[1.5px] bg-[#46210c]/65 ${
              isLeft ? "right-[3px]" : "left-[3px]"
            }`}
          />
        </div>

        <VerticalFinialCap end="bottom" idPrefix={`v-${position}-b`} />
      </div>
    );
  }

  const isTop = position === "top";
  return (
    <div
      aria-hidden="true"
      className={`relative flex items-center justify-center w-full select-none pointer-events-none ${className}`}
    >
      <HorizontalFinialCap side="left" idPrefix={`h-${position}-l`} />

      {/* Thick carved horizontal parchment cylinder (mobile portrait scroll) */}
      <div
        className="relative flex-1 h-[44px] sm:h-[52px] overflow-hidden"
        style={{
          backgroundImage: `
            linear-gradient(
              180deg,
              #2a1207 0%,
              #6e4222 8%,
              #b88855 20%,
              #ebd1aa 35%,
              #fbf0da 48%,
              #e8cba0 62%,
              #b27e4c 78%,
              #5c3318 92%,
              #220e05 100%
            ),
            url('/assets/parchment-texture.jpg')
          `,
          backgroundBlendMode: "multiply",
          backgroundSize: "100% 100%, 260px 260px",
          boxShadow: isTop
            ? "0 16px 32px -4px rgba(10, 2, 2, 0.85), inset 0 2px 5px rgba(255, 246, 226, 0.42), inset 0 -4px 8px rgba(34, 13, 5, 0.65)"
            : "0 -8px 20px rgba(10,2,2,0.35), 0 18px 34px -4px rgba(10, 2, 2, 0.88), inset 0 3px 6px rgba(255, 246, 226, 0.4), inset 0 -5px 9px rgba(34, 13, 5, 0.7)",
        }}
      >
        <HorizontalCarvedMotif idPrefix={`hm-${position}`} />
        <div className="absolute inset-y-0 left-0 w-[9px] bg-gradient-to-r from-[#3d1d09] via-[#d7a461] to-[#6b3c17]" />
        <div className="absolute inset-y-0 right-0 w-[9px] bg-gradient-to-l from-[#3d1d09] via-[#d7a461] to-[#6b3c17]" />
        <div
          className={`absolute inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#fff6e3]/75 to-transparent ${
            isTop ? "bottom-[6px]" : "top-[6px]"
          }`}
        />
        <div
          className={`absolute inset-x-0 h-[1.5px] bg-[#46210c]/60 ${
            isTop ? "bottom-[3px]" : "top-[3px]"
          }`}
        />
      </div>

      <HorizontalFinialCap side="right" idPrefix={`h-${position}-r`} />
    </div>
  );
}

/** Delicate sepia-brown coastal wave & floral relief engravings mirroring scroll-closed.jpg */
function VerticalCarvedMotif({ idPrefix }: { idPrefix: string }) {
  return (
    <svg className="absolute inset-0 w-full h-full opacity-[0.42] mix-blend-multiply" preserveAspectRatio="none">
      <defs>
        <pattern id={`${idPrefix}-pat`} width="64" height="120" patternUnits="userSpaceOnUse">
          {/* Vertical border hairlines */}
          <line x1="6" y1="0" x2="6" y2="120" stroke="#5A2F15" strokeWidth="1.2" />
          <line x1="58" y1="0" x2="58" y2="120" stroke="#5A2F15" strokeWidth="1.2" />
          {/* Curling coastal wave scrolls */}
          <path
            d="M12 18C26 8 38 28 52 18M12 36C28 24 38 48 52 34"
            fill="none"
            stroke="#5D3116"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
          {/* Stylized temple diamond medallion */}
          <path
            d="M32 48L44 62L32 76L20 62Z"
            fill="none"
            stroke="#5A2F15"
            strokeWidth="1.4"
          />
          <path
            d="M32 54L38 62L32 70L26 62Z"
            fill="#7A4421"
            opacity="0.35"
          />
          {/* Palm/wave flourishes */}
          <path
            d="M14 92C24 80 40 80 50 92M16 106C28 96 36 116 50 104"
            fill="none"
            stroke="#5D3116"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          <circle cx="32" cy="10" r="2.1" fill="#5A2F15" />
          <circle cx="32" cy="112" r="2.1" fill="#5A2F15" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${idPrefix}-pat)`} />
    </svg>
  );
}

function HorizontalCarvedMotif({ idPrefix }: { idPrefix: string }) {
  return (
    <svg className="absolute inset-0 w-full h-full opacity-[0.42] mix-blend-multiply" preserveAspectRatio="none">
      <defs>
        <pattern id={`${idPrefix}-pat`} width="110" height="52" patternUnits="userSpaceOnUse">
          <line x1="0" y1="6" x2="110" y2="6" stroke="#5A2F15" strokeWidth="1.1" />
          <line x1="0" y1="46" x2="110" y2="46" stroke="#5A2F15" strokeWidth="1.1" />
          <path
            d="M10 26C22 14 34 38 46 26C58 14 70 38 82 26C94 14 102 32 110 26"
            fill="none"
            stroke="#5D3116"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          <path d="M55 15L66 26L55 37L44 26Z" fill="none" stroke="#5A2F15" strokeWidth="1.25" />
          <circle cx="55" cy="26" r="2.3" fill="#7A4421" opacity="0.5" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${idPrefix}-pat)`} />
    </svg>
  );
}

function HorizontalFinialCap({ side, idPrefix }: { side: "left" | "right"; idPrefix: string }) {
  const isRight = side === "right";
  return (
    <svg
      viewBox="0 0 54 68"
      className={`shrink-0 h-[56px] sm:h-[66px] w-auto drop-shadow-[0_10px_16px_rgba(8,2,2,0.82)] ${
        isRight ? "-scale-x-100 -ml-[3px]" : "-mr-[3px]"
      }`}
      fill="none"
    >
      <defs>
        <linearGradient id={`${idPrefix}-brass`} x1="0" y1="0" x2="0" y2="68" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2A1205" />
          <stop offset="16%" stopColor="#9C652D" />
          <stop offset="34%" stopColor="#F4CE8F" />
          <stop offset="48%" stopColor="#FFE9BD" />
          <stop offset="68%" stopColor="#B87A3A" />
          <stop offset="86%" stopColor="#633513" />
          <stop offset="100%" stopColor="#220D04" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-walnut`} x1="0" y1="0" x2="0" y2="68" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1C0903" />
          <stop offset="32%" stopColor="#6B3817" />
          <stop offset="48%" stopColor="#9B5E2E" />
          <stop offset="72%" stopColor="#4A230D" />
          <stop offset="100%" stopColor="#160703" />
        </linearGradient>
      </defs>
      <rect x="40" y="3" width="14" height="62" rx="3.5" fill={`url(#${idPrefix}-brass)`} stroke="#281105" strokeWidth="1" />
      <rect x="34" y="7" width="7" height="54" rx="2" fill={`url(#${idPrefix}-walnut)`} />
      <path
        d="M34 13C26 13 24 20 19 20C15 20 14 12 10 12C7 12 5.5 20 5.5 34C5.5 48 7 56 10 56C14 56 15 48 19 48C24 48 26 55 34 55V13Z"
        fill={`url(#${idPrefix}-brass)`}
        stroke="#281105"
        strokeWidth="0.95"
      />
      <ellipse cx="4.5" cy="34" rx="4" ry="7" fill={`url(#${idPrefix}-brass)`} stroke="#281105" strokeWidth="0.9" />
    </svg>
  );
}

function VerticalFinialCap({ end, idPrefix }: { end: "top" | "bottom"; idPrefix: string }) {
  const isBottom = end === "bottom";
  return (
    <svg
      viewBox="0 0 74 56"
      className={`shrink-0 w-[68px] lg:w-[78px] xl:w-[86px] h-auto drop-shadow-[0_12px_18px_rgba(8,2,2,0.85)] ${
        isBottom ? "-scale-y-100 -mt-[3px]" : "-mb-[3px]"
      }`}
      fill="none"
    >
      <defs>
        <linearGradient id={`${idPrefix}-brass`} x1="0" y1="0" x2="74" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2A1205" />
          <stop offset="16%" stopColor="#9C652D" />
          <stop offset="34%" stopColor="#F4CE8F" />
          <stop offset="48%" stopColor="#FFE9BD" />
          <stop offset="68%" stopColor="#B87A3A" />
          <stop offset="86%" stopColor="#633513" />
          <stop offset="100%" stopColor="#220D04" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-walnut`} x1="0" y1="0" x2="74" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1C0903" />
          <stop offset="32%" stopColor="#6B3817" />
          <stop offset="48%" stopColor="#9B5E2E" />
          <stop offset="72%" stopColor="#4A230D" />
          <stop offset="100%" stopColor="#160703" />
        </linearGradient>
      </defs>
      {/* Bold inner brass collar wider than parchment cylinder */}
      <rect x="4" y="40" width="66" height="16" rx="4" fill={`url(#${idPrefix}-brass)`} stroke="#281105" strokeWidth="1" />
      <rect x="9" y="34" width="56" height="7" rx="2" fill={`url(#${idPrefix}-walnut)`} />
      {/* Sculpted carved brass urn crown */}
      <path
        d="M15 34C15 26 22 23 22 19C22 15 14 14 14 10C14 7 22 5.5 37 5.5C52 5.5 60 7 60 10C60 14 52 15 52 19C52 23 59 26 59 34H15Z"
        fill={`url(#${idPrefix}-brass)`}
        stroke="#281105"
        strokeWidth="0.95"
      />
      <ellipse cx="37" cy="4.8" rx="7.5" ry="4.2" fill={`url(#${idPrefix}-brass)`} stroke="#281105" strokeWidth="0.9" />
    </svg>
  );
}

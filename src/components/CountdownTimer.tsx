"use client";

import React, { useEffect, useState } from "react";
import { Calendar, Clock, Hourglass, Zap } from "lucide-react";
import { EVENT_CONFIG } from "@/lib/eventConfig";

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isLive: boolean;
}

function computeTimeLeft(targetIso: string): TimeLeft {
  const diff = new Date(targetIso).getTime() - Date.now();
  if (diff <= 0 || Number.isNaN(diff)) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isLive: true };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds, isLive: false };
}

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

export function CountdownTimer({
  compact = false,
  variant = "parchment",
  className = "",
}: {
  compact?: boolean;
  variant?: "parchment" | "royal";
  className?: string;
}) {
  const [time, setTime] = useState<TimeLeft | null>(null);

  useEffect(() => {
    setTime(computeTimeLeft(EVENT_CONFIG.targetIso));
    const id = window.setInterval(() => {
      setTime(computeTimeLeft(EVENT_CONFIG.targetIso));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  if (time?.isLive) {
    return (
      <div
        role="status"
        aria-live="polite"
        className={`inline-flex items-center gap-2 rounded-full border-2 border-[#E6B26B] bg-[#5C0607] px-6 py-2 text-[#FBEDD6] font-bold tracking-wide shadow-button ${className}`}
      >
        <span className="h-2.5 w-2.5 rounded-full bg-[#F2CA85] animate-pulse" aria-hidden="true" />
        <span>Hackothsava is live</span>
      </div>
    );
  }

  const units = [
    { label: "DAYS", value: time ? pad(time.days) : "--", Icon: Calendar },
    { label: "HOURS", value: time ? pad(time.hours) : "--", Icon: Clock },
    { label: "MINUTES", value: time ? pad(time.minutes) : "--", Icon: Hourglass },
    { label: "SECONDS", value: time ? pad(time.seconds) : "--", Icon: Zap },
  ];

  // Signature ornate maroon & antique-gold royal crest badges matching the reference design!
  if (variant === "royal") {
    return (
      <div
        role="timer"
        aria-label="Countdown to Hackothsava 2027"
        style={{ perspective: "900px" }}
        className={`flex items-center justify-center ${compact ? "gap-1.5" : "gap-2 sm:gap-3 lg:gap-3.5"} ${className}`}
      >
        {units.map((unit, idx) => {
          const { Icon } = unit;
          return (
            <React.Fragment key={unit.label}>
              <div
                data-reveal="countdown-badge"
                className={`relative flex flex-col items-center will-change-transform ${compact ? "pt-2.5" : "pt-3"}`}
              >
                {/* Circular antique-gold & maroon crown icon tab */}
                <div
                  aria-hidden="true"
                  className={`absolute top-0 z-20 flex items-center justify-center rounded-full border-[1.5px] border-[#F0C782] bg-gradient-to-b from-[#7B1412] to-[#4A0607] text-[#F9E3B8] shadow-[0_3px_8px_rgba(32,4,4,0.45)] ${
                    compact ? "h-6 w-6" : "h-7 w-7 lg:h-8 lg:w-8"
                  }`}
                >
                  <Icon className={compact ? "w-3 h-3" : "w-3.5 h-3.5 lg:w-4 lg:h-4"} strokeWidth={2.2} />
                </div>

                {/* Sculpted octagonal/scalloped maroon plaque with double gold border */}
                <div
                  className={`relative flex flex-col items-center justify-center border-2 border-[#E6B36D] bg-gradient-to-b from-[#6B100F] via-[#530708] to-[#3A0405] shadow-[0_10px_22px_-6px_rgba(38,5,5,0.58),inset_0_1px_0_rgba(255,224,168,0.35)] ${
                    compact
                      ? "w-[62px] xs:w-[68px] h-[64px] rounded-[14px] pt-2.5"
                      : "w-[78px] lg:w-[92px] h-[78px] lg:h-[88px] rounded-[18px] pt-3"
                  }`}
                >
                  {/* Delicate inner hairline gold trim */}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-[3px] border border-[#E6B36D]/45 ${
                      compact ? "rounded-[10px]" : "rounded-[14px]"
                    }`}
                  />
                  <span
                    className={`font-crest font-bold tabular-nums leading-none text-[#FFF2D9] drop-shadow-[0_2px_4px_rgba(24,2,2,0.75)] ${
                      compact ? "text-xl xs:text-[1.45rem]" : "text-[1.9rem] lg:text-[2.3rem]"
                    }`}
                  >
                    {unit.value}
                  </span>
                  <span
                    className={`mt-1 uppercase font-extrabold tracking-[0.14em] text-[#E6BA7A] ${
                      compact ? "text-[7px]" : "text-[9px] lg:text-[9.5px]"
                    }`}
                  >
                    {unit.label}
                  </span>
                </div>
              </div>

              {idx < units.length - 1 && (
                <div
                  aria-hidden="true"
                  data-reveal="countdown-dot"
                  className={`flex items-center will-change-transform ${compact ? "pt-2.5" : "pt-3"}`}
                >
                  <span className="h-[5px] w-[5px] rotate-45 bg-[#D49752] shadow-[0_0_6px_rgba(230,179,109,0.55)]" />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    );
  }

  // Classic warm parchment card variant for the homepage hero below
  return (
    <div
      role="timer"
      aria-label="Countdown to Hackothsava 2027"
      className={`flex items-center justify-center ${compact ? "gap-1.5 sm:gap-2.5" : "gap-2.5 sm:gap-4"} ${className}`}
    >
      {units.map((unit, idx) => (
        <React.Fragment key={unit.label}>
          <div
            className={`flex flex-col items-center justify-center rounded-xl border border-[#C68D51]/55 bg-[#FFF8EB]/78 backdrop-blur-[2px] shadow-[0_4px_14px_-6px_rgba(59,16,16,0.22),inset_0_1px_0_rgba(255,255,255,0.75)] ${
              compact ? "min-w-[50px] sm:min-w-[60px] px-2 py-1.5" : "min-w-[64px] sm:min-w-[76px] px-3 py-2"
            }`}
          >
            <span
              className={`font-crest font-bold tabular-nums leading-none text-[#4F0809] ${
                compact ? "text-lg sm:text-xl" : "text-2xl sm:text-3xl"
              }`}
            >
              {unit.value}
            </span>
            <span
              className={`mt-1 uppercase font-bold tracking-[0.14em] text-[#7A4B2E] ${
                compact ? "text-[9px]" : "text-[10px]"
              }`}
            >
              {unit.label === "MINUTES" ? "MINS" : unit.label === "SECONDS" ? "SECS" : unit.label}
            </span>
          </div>
          {idx < units.length - 1 && (
            <span
              aria-hidden="true"
              className={`font-crest font-bold text-[#B57D45]/80 -mt-3 ${
                compact ? "text-sm sm:text-base" : "text-lg sm:text-xl"
              }`}
            >
              :
            </span>
          )}
        </React.Fragment>
      ))}
    </div>
  );
}

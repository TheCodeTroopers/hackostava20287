"use client";

import React, { useEffect, useRef, useState } from "react";
import { Calendar, Clock, Hourglass, Volume2, VolumeX, Zap } from "lucide-react";
import { EVENT_CONFIG } from "@/lib/eventConfig";
import {
  isDoomsdayAudioMissing,
  isSharedAudioRunning,
  playDoomsdayTick,
  startDoomsdayLoop,
  stopDoomsdayLoop,
  unlockSharedAudio,
} from "@/lib/sound";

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
  enableTickSound = false,
  className = "",
}: {
  compact?: boolean;
  variant?: "parchment" | "royal";
  enableTickSound?: boolean;
  className?: string;
}) {
  const [time, setTime] = useState<TimeLeft | null>(null);
  const [tickPulse, setTickPulse] = useState(false);
  const [tickMuted, setTickMuted] = useState(false);
  const [audioActive, setAudioActive] = useState(false);

  const lastSecRef = useRef<number | null>(null);
  const tickMutedRef = useRef(false);
  const enableTickRef = useRef(enableTickSound);

  useEffect(() => {
    tickMutedRef.current = tickMuted;
    enableTickRef.current = enableTickSound;
  }, [tickMuted, enableTickSound]);

  useEffect(() => {
    let cancelled = false;

    if (enableTickSound && !tickMuted) {
      void startDoomsdayLoop().then((ok) => {
        if (!cancelled) setAudioActive(ok || isSharedAudioRunning());
      });
    } else if (!enableTickSound || tickMuted) {
      stopDoomsdayLoop();
    }

    const step = () => {
      const next = computeTimeLeft(EVENT_CONFIG.targetIso);
      setTime(next);

      if (next.isLive) {
        stopDoomsdayLoop();
        return;
      }

      if (lastSecRef.current !== next.seconds) {
        lastSecRef.current = next.seconds;
        setTickPulse(true);
        window.setTimeout(() => setTickPulse(false), 160);

        // Synthesized tick fallback strictly if `/assets/doomsday-clock.mp3` fails to load
        if (
          enableTickRef.current &&
          !tickMutedRef.current &&
          isDoomsdayAudioMissing() &&
          isSharedAudioRunning()
        ) {
          playDoomsdayTick(next.seconds);
        }
      }
      setAudioActive(isSharedAudioRunning());
    };

    step();
    const id = window.setInterval(step, 1000);
    return () => {
      cancelled = true;
      window.clearInterval(id);
      if (enableTickSound) stopDoomsdayLoop();
    };
  }, [enableTickSound, tickMuted]);

  const handleToggleTick = () => {
    if (!tickMuted && audioActive) {
      setTickMuted(true);
      stopDoomsdayLoop();
      return;
    }
    unlockSharedAudio();
    setTickMuted(false);
    void startDoomsdayLoop().then((ok) => {
      setAudioActive(ok || isSharedAudioRunning());
      if (!ok && isDoomsdayAudioMissing() && time && !time.isLive) {
        playDoomsdayTick(time.seconds);
      }
    });
  };

  if (time?.isLive) {
    return (
      <div
        role="status"
        aria-live="polite"
        className={`inline-flex items-center gap-2 rounded-full border-2 border-[#E6B26B] bg-[#5C0607] px-6 py-2 text-[#FBEDD6] font-bold tracking-wide shadow-button ${className}`}
      >
        <span className="h-2.5 w-2.5 rounded-full bg-[#F2CA85] animate-pulse" aria-hidden="true" />
        <span>It&apos;s Time</span>
      </div>
    );
  }

  const units = [
    { label: "DAYS", value: time ? pad(time.days) : "--", Icon: Calendar },
    { label: "HOURS", value: time ? pad(time.hours) : "--", Icon: Clock },
    { label: "MINUTES", value: time ? pad(time.minutes) : "--", Icon: Hourglass },
    { label: "SECONDS", value: time ? pad(time.seconds) : "--", Icon: Zap },
  ];

  // Compact royal maroon & antique-gold Doomsday countdown plaques (zero date text!)
  if (variant === "royal") {
    return (
      <div
        role="timer"
        aria-label="Countdown timer"
        className={`relative inline-flex items-center justify-center max-w-full ${
          compact ? "gap-[3px] xs:gap-1.5" : "gap-1.5 md:gap-2.5 lg:gap-3"
        } ${className}`}
      >
        {units.map((unit, idx) => {
          const { Icon } = unit;
          const isSec = unit.label === "SECONDS";
          return (
            <React.Fragment key={unit.label}>
              <div
                data-reveal="countdown-badge"
                className={`relative flex flex-col items-center ${compact ? "pt-2" : "pt-2.5"}`}
              >
                {/* Small crown icon tab */}
                <div
                  aria-hidden="true"
                  className={`absolute top-0 z-20 flex items-center justify-center rounded-full border-[1.5px] border-[#F0C782] bg-gradient-to-b from-[#7B1412] to-[#4A0607] text-[#F9E3B8] shadow-[0_3px_8px_rgba(32,4,4,0.45)] ${
                    compact ? "h-4 w-4 xs:h-5 xs:w-5" : "h-5 w-5 md:h-6 md:w-6 lg:h-[clamp(22px,3.2dvh,28px)] lg:w-[clamp(22px,3.2dvh,28px)]"
                  }`}
                >
                  <Icon className={compact ? "w-2 h-2 xs:w-2.5 xs:h-2.5" : "w-2.5 h-2.5 md:w-3 md:h-3 lg:w-3.5 lg:h-3.5"} strokeWidth={2.2} />
                </div>

                {/* Sculpted maroon plaque with double gold border + crisp Doomsday tick pulse on seconds */}
                <div
                  className={`relative flex flex-col items-center justify-center border-[1.5px] bg-gradient-to-b from-[#6B100F] via-[#530708] to-[#3A0405] transition-transform duration-150 ${
                    isSec && tickPulse
                      ? "border-[#FFF1C4] scale-[1.06] shadow-[0_0_22px_rgba(255,204,116,0.68),inset_0_1px_0_rgba(255,244,210,0.55)]"
                      : "border-[#E6B36D] shadow-[0_8px_18px_-6px_rgba(38,5,5,0.55),inset_0_1px_0_rgba(255,224,168,0.35)]"
                  } ${
                    compact
                      ? "w-[46px] xs:w-[56px] sm:w-[62px] h-[48px] xs:h-[54px] rounded-[11px] xs:rounded-[12px] pt-2"
                      : "w-[clamp(62px,5.8vw,82px)] h-[clamp(52px,7.8dvh,68px)] rounded-[13px] lg:rounded-[14px] pt-2"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-[2.5px] border border-[#E6B36D]/40 ${
                      compact ? "rounded-[8px] xs:rounded-[9px]" : "rounded-[10px] lg:rounded-[11px]"
                    }`}
                  />
                  <span
                    className={`font-crest font-bold tabular-nums leading-none text-[#FFF2D9] drop-shadow-[0_2px_4px_rgba(24,2,2,0.75)] ${
                      compact ? "text-[1.05rem] xs:text-[1.24rem]" : "text-[clamp(1.24rem,2.4dvh,1.85rem)]"
                    }`}
                  >
                    {unit.value}
                  </span>
                  <span
                    className={`mt-0.5 uppercase font-extrabold tracking-[0.1em] xs:tracking-[0.12em] text-[#E6BA7A] ${
                      compact ? "text-[6px] xs:text-[6.5px]" : "text-[clamp(7px,1.05dvh,8.5px)]"
                    }`}
                  >
                    {unit.label === "MINUTES" ? "MINS" : unit.label === "SECONDS" ? "SECS" : unit.label}
                  </span>
                </div>
              </div>

              {idx < units.length - 1 && (
                <div
                  aria-hidden="true"
                  className={`flex flex-col items-center justify-center gap-1 ${compact ? "pt-2" : "pt-2.5"}`}
                >
                  <span className="h-[3px] w-[3px] xs:h-[4px] xs:w-[4px] rounded-full bg-[#B86E2A]" />
                  <span className="h-[3px] w-[3px] xs:h-[4px] xs:w-[4px] rounded-full bg-[#B86E2A]" />
                </div>
              )}
            </React.Fragment>
          );
        })}

        {/* Quiet tiny speaker icon to mute/unmute the Doomsday tick anytime */}
        {enableTickSound && (
          <button
            type="button"
            onClick={handleToggleTick}
            aria-label={tickMuted || !audioActive ? "Unmute countdown tick" : "Mute countdown tick"}
            title={tickMuted || !audioActive ? "Enable tick sound" : "Mute tick sound"}
            className={`inline-flex items-center justify-center rounded-full border border-[#C68D51]/70 bg-[#5C0607]/85 text-[#FFE4A6] hover:bg-[#7A1212] transition-colors cursor-pointer shrink-0 ${
              compact ? "ml-0.5 xs:ml-1 h-5 w-5 xs:h-6 xs:w-6 mt-2" : "ml-1 h-7 w-7 mt-2.5"
            }`}
          >
            {tickMuted || !audioActive ? (
              <VolumeX className={compact ? "w-2.5 h-2.5 xs:w-3 xs:h-3" : "w-3.5 h-3.5"} />
            ) : (
              <Volume2 className={compact ? "w-2.5 h-2.5 xs:w-3 xs:h-3" : "w-3.5 h-3.5"} />
            )}
          </button>
        )}
      </div>
    );
  }

  // Classic warm parchment card variant for the homepage hero below
  return (
    <div
      role="timer"
      aria-label="Countdown timer"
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

"use client";

import React, { useState } from "react";
import {
  ArrowUpRight,
  Calendar,
  MapPin,
  Menu,
  X,
  RotateCcw,
} from "lucide-react";
import { CHALLENGES, EVENT_CONFIG, NAV_LINKS } from "@/lib/eventConfig";
import { ChallengeIcon, FlyingBird, GoldFlourish } from "./OrnamentalSvg";
import { CountdownTimer } from "./CountdownTimer";

export function HeroSection({
  activeNav,
  onSelectNav,
  onOpenNotify,
  onReplayScroll,
  onSelectChallenge,
}: {
  activeNav: string;
  onSelectNav: (id: string) => void;
  onOpenNotify: () => void;
  onReplayScroll: () => void;
  onSelectChallenge: (id: string) => void;
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const [waveError, setWaveError] = useState(false);

  const jumpTo = (id: string) => {
    setMobileMenuOpen(false);
    onSelectNav(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <section
      id="home"
      className="relative w-full overflow-hidden parchment-surface"
    >
      {/* Subtle full-page cold-press paper grain texture overlay */}
      <div
        className="pointer-events-none absolute inset-0 paper-grain-overlay opacity-75 z-0"
        aria-hidden="true"
      />

      {/* Panoramic Coastal Karnataka watercolor hero illustration matching mockup ditto */}
      <div
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        aria-hidden="true"
      >
        <img
          src="/assets/hero-backdrop.jpg"
          alt=""
          className="hero-backdrop-blend w-full h-full object-cover object-bottom opacity-95 lg:opacity-100 select-none"
        />
        {/* Soft readability mist over center band on mobile & tablet screens */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_62%_78%_at_50%_40%,rgba(249,237,216,0.74)_0%,rgba(247,234,210,0.34)_58%,transparent_90%)] lg:bg-[radial-gradient(ellipse_44%_72%_at_50%_40%,rgba(249,237,216,0.48)_0%,rgba(247,234,210,0.1)_65%,transparent_100%)]" />

        {/* Animated warm golden sunset halo pulse */}
        <div className="animate-sun-glow hidden sm:block absolute right-[17%] bottom-[38%] h-44 w-44 rounded-full bg-[radial-gradient(circle,rgba(255,222,140,0.52)_0%,rgba(242,175,92,0.16)_52%,transparent_75%)]" />

        {/* Drifting ink seabirds soaring across sky */}
        <FlyingBird
          className="hidden md:block absolute left-[18%] top-[18%] animate-bird-glide"
          delay="0s"
          scale={0.95}
        />
        <FlyingBird
          className="hidden md:block absolute left-[35%] top-[24%] animate-bird-glide"
          delay="6.5s"
          scale={0.78}
        />
        <FlyingBird
          className="hidden lg:block absolute left-[52%] top-[15%] animate-bird-glide"
          delay="12s"
          scale={0.85}
        />

        {/* Subtle animated horizon wave shimmer on right side */}
        <div className="hidden lg:block animate-wave-drift absolute right-0 bottom-[16%] w-[36%] h-14 opacity-25 bg-[repeating-radial-gradient(ellipse_at_50%_100%,transparent_0px,transparent_12px,rgba(255,248,234,0.6)_13px,transparent_15px)]" />
      </div>

      {/* ================= HEADER NAVBAR ================= */}
      <header className="relative z-30 w-full max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-14 pt-4 sm:pt-5">
        <div className="flex items-center justify-between gap-4">
          {/* Official circular crest emblem */}
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              jumpTo("home");
            }}
            className="group flex items-center gap-2.5 shrink-0"
            aria-label="Hackotsava 2027 Home"
          >
            <div className="h-14 w-14 sm:h-16 sm:w-16 flex items-center justify-center transition-transform duration-300 group-hover:scale-105">
              {!logoError ? (
                <img
                  src="/assets/logo.png"
                  alt="Hackotsava 2027 Logo"
                  onError={() => setLogoError(true)}
                  className="w-full h-full object-contain mix-blend-multiply brightness-[1.12] contrast-[1.1] select-none"
                  style={{
                    maskImage:
                      "radial-gradient(ellipse 52% 48% at 50% 50%, black 78%, transparent 100%)",
                    WebkitMaskImage:
                      "radial-gradient(ellipse 52% 48% at 50% 50%, black 78%, transparent 100%)",
                  }}
                />
              ) : (
                <div className="w-12 h-12 rounded-full flex flex-col items-center justify-center bg-[#5C0607] text-[#FBEDD6] font-crest font-bold text-[9px] leading-tight">
                  <span>HACK</span>
                  <span className="text-[#DEA975]">2027</span>
                </div>
              )}
            </div>
          </a>

          {/* Center desktop navigation matching mockup links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-8 xl:gap-10"
          >
            {NAV_LINKS.map((item) => {
              const isActive = activeNav === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    jumpTo(item.id);
                  }}
                  className={`relative py-1 text-[15px] font-bold tracking-[0.015em] transition-colors ${
                    isActive
                      ? "text-[#4D0708]"
                      : "text-[#3B1912]/85 hover:text-[#5C0607]"
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-0.5 h-[2.5px] rounded-full bg-[#5C0607]"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={onReplayScroll}
              title="Replay scroll invitation"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#C99156]/55 bg-[#FFF6E6]/70 px-3 py-1.5 text-xs font-bold text-[#6E3D22] backdrop-blur-sm hover:border-[#5C0607] hover:text-[#4D0708] transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">Scroll Intro</span>
            </button>

            <button
              type="button"
              onClick={onOpenNotify}
              className="btn-maroon hidden sm:inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-bold tracking-wide"
            >
              <span>Register Now</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={
                mobileMenuOpen
                  ? "Close navigation menu"
                  : "Open navigation menu"
              }
              aria-expanded={mobileMenuOpen}
              className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#C99156]/60 bg-[#FFF7E8]/85 text-[#3B1010] shadow-sm backdrop-blur-sm"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden mt-3 rounded-2xl border border-[#C99156]/65 parchment-surface p-4 shadow-scroll">
            <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    jumpTo(item.id);
                  }}
                  className={`rounded-xl px-4 py-2.5 text-sm font-bold transition-colors ${
                    activeNav === item.id
                      ? "bg-[#5C0607] text-[#FBEDD6]"
                      : "text-[#3B1010] hover:bg-[#DEA975]/20"
                  }`}
                >
                  {item.label}
                </a>
              ))}
              <div className="mt-2 pt-2 border-t border-[#C99156]/35 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenNotify();
                  }}
                  className="btn-maroon flex-1 inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-bold"
                >
                  <span>Register Now</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onReplayScroll();
                  }}
                  className="btn-parchment-outline inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-bold"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Replay</span>
                </button>
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* ================= CENTERED HERO HEADLINE & CTAs ================= */}
      <div className="relative z-20 max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-14 pt-6 sm:pt-10 lg:pt-8 pb-16 sm:pb-24 lg:pb-28">
        <div className="flex flex-col items-center text-center max-w-2xl mx-auto">
          <p className="text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.22em] text-[#5C2B1A] drop-shadow-[0_1px_0_rgba(255,248,234,0.85)]">
            {EVENT_CONFIG.kicker}
          </p>

          {/* Exact monumental HACKOTSAVA 2027 lockup mirroring mockup */}
          <h1 className="mt-2 font-display text-[3rem] xs:text-[3.5rem] sm:text-[4.65rem] lg:text-[5.2rem] leading-[0.95] text-[#4E0708] drop-shadow-[0_2px_0_rgba(255,248,234,0.85)]">
            <span className="inline-block">H</span>
            <span className="font-crest font-bold tracking-[0.04em] text-[0.76em] align-[0.06em]">
              ACKOTSAVA
            </span>
          </h1>

          <div className="mt-1 flex items-center justify-center gap-2 sm:gap-4">
            <GoldFlourish className="w-16 sm:w-28 lg:w-32 h-6" />
            <span className="font-display text-[2.6rem] xs:text-[3rem] sm:text-[3.8rem] lg:text-[4.15rem] leading-none text-[#4E0708] drop-shadow-[0_2px_0_rgba(255,248,234,0.85)]">
              2027
            </span>
            <GoldFlourish flip className="w-16 sm:w-28 lg:w-32 h-6" />
          </div>

          <p className="mt-3 text-base sm:text-xl font-bold text-[#3A140F] tracking-[0.01em] drop-shadow-[0_1px_0_rgba(255,248,234,0.9)]">
            {EVENT_CONFIG.tagline}
          </p>

          {/* Metadata Row: Date | Venue */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm sm:text-base font-bold text-[#3B1010]">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#FFF7E8]/55 px-3 py-1 backdrop-blur-[2px]">
              <Calendar className="w-4 h-4 sm:w-5 sm:h-5 text-[#5C0607]" />
              {EVENT_CONFIG.dateLabel}
            </span>
            <span
              className="hidden sm:inline text-[#A67040]"
              aria-hidden="true"
            >
              |
            </span>
            <span className="inline-flex items-center gap-2 rounded-full bg-[#FFF7E8]/55 px-3 py-1 backdrop-blur-[2px]">
              <MapPin className="w-4 h-4 sm:w-5 sm:h-5 text-[#5C0607]" />
              {EVENT_CONFIG.venue}
            </span>
          </div>

          {/* Primary + Secondary CTAs matching mockup */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={onOpenNotify}
              className="btn-maroon inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm sm:text-base font-bold tracking-wide"
            >
              <span>Register Now</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => jumpTo("challenges")}
              className="btn-parchment-outline inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm sm:text-base font-bold tracking-wide"
            >
              <span>Explore Challenges</span>
            </button>
          </div>

          {/* Subtle countdown badge below CTAs */}
          <div className="mt-5">
            <CountdownTimer compact />
          </div>
        </div>

        {/* ================= THREE ILLUSTRATED TEASER CARDS MATCHING MOCKUP ================= */}
        <div className="relative z-30 mt-12 sm:mt-16 lg:mt-20 grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 max-w-[1200px] mx-auto">
          {CHALLENGES.map((card) => (
            <button
              key={card.id}
              type="button"
              onClick={() => {
                onSelectChallenge(card.id);
                jumpTo("challenges");
              }}
              style={{ borderColor: card.borderColor }}
              className="group relative text-left overflow-hidden rounded-[22px] border-[1.5px] bg-[#FCF4E6]/92 shadow-card backdrop-blur-[3px] px-5 py-4 sm:px-6 sm:py-5 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_18px_36px_-12px_rgba(59,16,16,0.24)] focus-visible:outline-[#5C0607]"
            >
              {/* Bespoke watercolor accent strip painted across bottom edge */}
              <img
                src={card.bgImage}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 w-full h-full object-cover object-bottom opacity-85 transition-transform duration-500 group-hover:scale-[1.04]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#FCF4E6]/78 via-[#FCF4E6]/52 to-transparent"
              />

              <div className="relative z-10 flex items-start gap-3.5 sm:gap-4">
                <div className="mt-0.5 transition-transform duration-300 group-hover:scale-105">
                  <ChallengeIcon type={card.iconType} />
                </div>
                <div className="min-w-0">
                  <h2 className="text-[17px] sm:text-lg font-extrabold leading-snug text-[#2E110E] group-hover:text-[#5C0607] transition-colors">
                    {card.title}
                  </h2>
                  <p className="mt-1 text-xs sm:text-[13px] font-semibold leading-relaxed text-[#4C2A1F]">
                    {card.shortDesc}
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* ================= BOTTOM CURLING TEAL WAVE BORDER ================= */}
      <div
        className="relative z-10 w-full -mt-12 sm:-mt-16 lg:-mt-20 pointer-events-none overflow-hidden"
        aria-hidden="true"
      >
        {!waveError ? (
          <img
            src="/assets/wave-border.jpg"
            alt=""
            onError={() => setWaveError(true)}
            className="w-full h-24 sm:h-36 lg:h-48 object-cover object-bottom mix-blend-multiply opacity-95 select-none"
            style={{
              maskImage:
                "linear-gradient(to bottom, transparent 0%, black 32%, black 100%)",
              WebkitMaskImage:
                "linear-gradient(to bottom, transparent 0%, black 32%, black 100%)",
            }}
          />
        ) : (
          <svg
            viewBox="0 0 1440 120"
            preserveAspectRatio="none"
            className="w-full h-16 sm:h-24 block"
          >
            <path
              d="M0,74 C120,28 240,108 360,64 C480,22 600,100 720,58 C840,18 960,102 1080,62 C1200,22 1320,96 1440,56 L1440,120 L0,120 Z"
              fill="#1E5466"
            />
            <path
              d="M0,88 C140,48 260,114 410,78 C560,44 650,110 790,74 C930,38 1100,112 1260,72 C1350,52 1400,66 1440,78 L1440,120 L0,120 Z"
              fill="#0F3847"
            />
            <path
              d="M0,74 C120,28 240,108 360,64 C480,22 600,100 720,58 C840,18 960,102 1080,62 C1200,22 1320,96 1440,56"
              fill="none"
              stroke="#DEA975"
              strokeWidth="3"
            />
          </svg>
        )}
      </div>
    </section>
  );
}

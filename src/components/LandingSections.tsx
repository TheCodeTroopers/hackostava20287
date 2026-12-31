"use client";

import React, { useState } from "react";
import {
  ArrowUpRight,
  ChevronDown,
  Clock,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
  Share2,
  Sparkles,
  Users,
  Award,
} from "lucide-react";
import {
  CHALLENGES,
  EVENT_CONFIG,
  FAQS,
  SPONSORS,
  TIMELINE_STEPS,
} from "@/lib/eventConfig";
import { ChallengeIcon, GoldFlourish, SectionDivider } from "./OrnamentalSvg";

export function LandingSections({
  highlightedChallenge,
  onOpenNotify,
  onReplayScroll,
}: {
  highlightedChallenge: string | null;
  onOpenNotify: () => void;
  onReplayScroll: () => void;
}) {
  const [openFaq, setOpenFaq] = useState<number>(0);

  const handleShare = () => {
    const url = typeof window !== "undefined" ? window.location.origin : EVENT_CONFIG.siteUrl;
    const text = `Join us at Hackotsava 2027 (Jan 22 – 24, 2027 · SMVITM, Udupi). Unseal the scroll: ${url}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="relative parchment-surface overflow-hidden">
      <div className="pointer-events-none absolute inset-0 paper-grain-overlay opacity-75" aria-hidden="true" />

      {/* ================= ABOUT SECTION ================= */}
      <section
        id="about"
        className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 lg:px-12 py-16 sm:py-24 scroll-mt-12"
      >
        <div className="text-center max-w-3xl mx-auto">
          <p className="text-xs font-extrabold uppercase tracking-[0.24em] text-[#8A3D05]">
            Coastal Karnataka&apos;s Flagship Build Utsava
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-5xl text-[#4D0708]">
            Where Heritage Meets Code
          </h2>
          <SectionDivider className="my-5" />
          <p className="text-base sm:text-lg leading-relaxed text-[#4C2A1F]">
            Hosted in the temple town and coastal innovation corridor of Udupi,{" "}
            <strong className="font-extrabold text-[#3B1010]">{EVENT_CONFIG.name}</strong> brings together
            student builders, researchers, and designers from across India for a 36-hour sprint
            solving grounded regional and national challenges.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-5">
          {[
            {
              icon: Clock,
              value: "36 Hours",
              label: "Non-stop Building",
              desc: "Mentor check-ins, midnight chai, and live hardware/cloud support.",
            },
            {
              icon: Users,
              value: "Teams of 2–4",
              label: "National Cohort",
              desc: "Open to UG and PG innovators from recognized institutions across India.",
            },
            {
              icon: Award,
              value: "Real Impact",
              label: "Three Focused Tracks",
              desc: "Climate resilience, rural market intelligence, and student opportunity access.",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-[#C99156]/55 bg-[#FFF8EB]/72 p-6 text-center shadow-card backdrop-blur-[2px]"
            >
              <div className="mx-auto mb-3 inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#5C0607]/10 border border-[#C99156]/45 text-[#5C0607]">
                <stat.icon className="w-5 h-5" />
              </div>
              <p className="font-crest text-3xl font-bold text-[#4D0708]">{stat.value}</p>
              <p className="mt-0.5 text-sm font-extrabold uppercase tracking-[0.12em] text-[#8A3D05]">
                {stat.label}
              </p>
              <p className="mt-2 text-sm text-[#5A3528] leading-relaxed">{stat.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ================= CHALLENGES DEEP DIVE ================= */}
      <section
        id="challenges"
        className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 lg:px-12 py-16 sm:py-20 scroll-mt-12"
      >
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs font-extrabold uppercase tracking-[0.24em] text-[#8A3D05]">
            2027 Problem Tracks
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-5xl text-[#4D0708]">
            Explore Challenges
          </h2>
          <SectionDivider className="my-5" />
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {CHALLENGES.map((track) => {
            const isSelected = highlightedChallenge === track.id;
            return (
              <article
                key={track.id}
                style={{ borderColor: isSelected ? "#5C0607" : track.borderColor }}
                className={`relative overflow-hidden rounded-[24px] border-2 bg-[#FCF4E6]/92 p-6 sm:p-7 shadow-card transition-all duration-300 ${
                  isSelected ? "ring-4 ring-[#DEA975]/45 -translate-y-1" : "hover:-translate-y-1"
                }`}
              >
                <img
                  src={track.bgImage}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 w-full h-full object-cover object-bottom opacity-70"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#FCF4E6]/88 via-[#FCF4E6]/68 to-transparent"
                />

                <div className="relative z-10 flex flex-col h-full">
                  <div className="flex items-center justify-between gap-3">
                    <ChallengeIcon type={track.iconType} />
                    <span
                      className="rounded-full border px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.12em] bg-[#FFF8EB]/85"
                      style={{ color: track.accent, borderColor: track.borderColor }}
                    >
                      {track.tag}
                    </span>
                  </div>

                  <h3 className="mt-4 font-crest text-2xl font-bold text-[#36120E]">
                    {track.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#4C2A1F] flex-1">
                    {track.fullDesc}
                  </p>

                  <button
                    type="button"
                    onClick={onOpenNotify}
                    className="mt-5 inline-flex items-center gap-1.5 text-sm font-extrabold text-[#5C0607] hover:text-[#8A3D05] transition-colors self-start"
                  >
                    <span>Get full dossier on Jan 1</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* ================= TIMELINE ================= */}
      <section
        id="timeline"
        className="relative z-10 max-w-4xl mx-auto px-5 sm:px-8 lg:px-12 py-16 sm:py-20 scroll-mt-12"
      >
        <div className="text-center">
          <p className="text-xs font-extrabold uppercase tracking-[0.24em] text-[#8A3D05]">
            Road to Bantakal
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-5xl text-[#4D0708]">
            Event Timeline
          </h2>
          <SectionDivider className="my-5" />
        </div>

        <ol className="relative mt-10 space-y-6 before:absolute before:left-[18px] sm:before:left-1/2 before:top-2 before:bottom-2 before:w-[2px] before:bg-gradient-to-b before:from-[#DEA975]/30 before:via-[#A96D34]/75 before:to-[#5C0607]/60">
          {TIMELINE_STEPS.map((step, idx) => {
            const isLeft = idx % 2 === 0;
            return (
              <li
                key={step.title}
                className="relative pl-12 sm:pl-0 sm:grid sm:grid-cols-2 sm:gap-10 items-center"
              >
                <span
                  aria-hidden="true"
                  className="absolute left-[10px] sm:left-1/2 sm:-translate-x-1/2 top-3 h-4 w-4 rounded-full bg-[#5C0607] ring-4 ring-[#F7EAD2] border border-[#DEA975]"
                />
                <div
                  className={`rounded-2xl border border-[#C99156]/55 bg-[#FFF8EB]/80 p-5 shadow-card ${
                    isLeft ? "sm:col-start-1 sm:text-right" : "sm:col-start-2"
                  }`}
                >
                  <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#8A3D05]">
                    {step.date}
                  </p>
                  <h3 className="mt-1 font-crest text-xl font-bold text-[#3B1010]">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#553226]">
                    {step.description}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {/* ================= SPONSORS ================= */}
      <section
        id="sponsors"
        className="relative z-10 max-w-5xl mx-auto px-5 sm:px-8 lg:px-12 py-14 sm:py-20 scroll-mt-12"
      >
        <div className="text-center">
          <p className="text-xs font-extrabold uppercase tracking-[0.24em] text-[#8A3D05]">
            Patrons & Ecosystem
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-5xl text-[#4D0708]">
            Sponsors & Hosts
          </h2>
          <SectionDivider className="my-5" />
        </div>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {SPONSORS.map((item) => (
            <div
              key={item.tier}
              className="rounded-2xl border border-[#C99156]/50 bg-[#FFF8EB]/72 p-5 text-center shadow-card"
            >
              <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#8A3D05]">
                {item.tier}
              </p>
              <p className="mt-2 font-crest text-xl font-bold text-[#3B1010]">
                {item.name}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#5F3A2E]">
                {item.role}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ================= FAQ ================= */}
      <section
        id="faq"
        className="relative z-10 max-w-3xl mx-auto px-5 sm:px-8 py-14 sm:py-20 scroll-mt-12"
      >
        <div className="text-center">
          <p className="text-xs font-extrabold uppercase tracking-[0.24em] text-[#8A3D05]">
            Need to Know
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-5xl text-[#4D0708]">
            Frequently Asked
          </h2>
          <SectionDivider className="my-5" />
        </div>

        <div className="mt-8 space-y-3">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={faq.q}
                className="rounded-2xl border border-[#C99156]/55 bg-[#FFF8EB]/82 shadow-card overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left font-bold text-sm sm:text-base text-[#3B1010] hover:text-[#5C0607] transition-colors"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-5 h-5 shrink-0 text-[#8A3D05] transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-sm leading-relaxed text-[#553226] border-t border-[#C99156]/25 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ================= FINAL MAROON FOOTER BAND ================= */}
      <footer className="relative z-10 maroon-stage text-[#FBEDD6] border-t border-[#DEA975]/35">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 lg:px-12 py-12 sm:py-16">
          <div className="flex flex-col items-center text-center">
            <div className="flex items-center gap-3">
              <GoldFlourish className="w-14 sm:w-20 h-4" />
              <Sparkles className="w-4 h-4 text-[#DEA975]" />
              <GoldFlourish flip className="w-14 sm:w-20 h-4" />
            </div>

            <h2 className="mt-3 font-display text-3xl sm:text-4xl text-[#FBEDD6]">
              Hackotsava 2027
            </h2>
            <p className="mt-1.5 text-sm text-[#E6CBA3]/85">
              {EVENT_CONFIG.venueFull}
            </p>
            <p className="mt-1 text-xs font-bold uppercase tracking-[0.2em] text-[#DEA975]">
              {EVENT_CONFIG.registrationOpenLabel}
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onOpenNotify}
                className="inline-flex items-center gap-2 rounded-full bg-[#DEA975] px-6 py-2.5 text-sm font-extrabold text-[#3B1010] hover:bg-[#F0C994] transition-colors"
              >
                <span>Notify Me</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-2 rounded-full border border-[#DEA975]/45 px-5 py-2.5 text-sm font-bold text-[#FBEDD6] hover:bg-[#5C0607] transition-colors"
              >
                <Share2 className="w-4 h-4" />
                <span>Share Invitation</span>
              </button>
              <button
                type="button"
                onClick={onReplayScroll}
                className="inline-flex items-center gap-2 rounded-full border border-[#DEA975]/35 px-5 py-2.5 text-sm font-bold text-[#E6CBA3] hover:border-[#DEA975] hover:text-white transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Replay Scroll Intro</span>
              </button>
            </div>

            <div className="mt-8 pt-6 border-t border-[#DEA975]/20 w-full flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-[#E6CBA3]/80">
              <a
                href={`mailto:${EVENT_CONFIG.contactEmail}`}
                className="inline-flex items-center gap-1.5 hover:text-[#DEA975]"
              >
                <Mail className="w-3.5 h-3.5" />
                {EVENT_CONFIG.contactEmail}
              </a>
              <a
                href={`tel:${EVENT_CONFIG.contactPhone.replace(/\s+/g, "")}`}
                className="inline-flex items-center gap-1.5 hover:text-[#DEA975]"
              >
                <Phone className="w-3.5 h-3.5" />
                {EVENT_CONFIG.contactPhone}
              </a>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" />
                {EVENT_CONFIG.venue}
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

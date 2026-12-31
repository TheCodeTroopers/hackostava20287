"use client";

import React, { useEffect, useState } from "react";
import { COMING_SOON_ONLY, EVENT_CONFIG } from "@/lib/eventConfig";
import { ExperienceStage, ScrollExperience } from "./ScrollExperience";
import { HeroSection } from "./HeroSection";
import { LandingSections } from "./LandingSections";
import { NotifyModal } from "./NotifyModal";

export function HackotsavaApp() {
  const [stage, setStage] = useState<ExperienceStage>("sealed");
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [notifyOpen, setNotifyOpen] = useState(false);
  const [activeNav, setActiveNav] = useState("home");
  const [guestName, setGuestName] = useState<string | null>(null);
  const [highlightedChallenge, setHighlightedChallenge] = useState<string | null>(null);

  // Read personalization ?team=... and returning visitor state on client safely
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const rawTeam = params.get("team") || params.get("name");
    if (rawTeam) {
      const cleaned = rawTeam.trim().slice(0, 42);
      if (cleaned) setGuestName(cleaned);
    }

    const forceOpen = params.get("open") === "1";
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    try {
      const savedSound = window.localStorage.getItem(EVENT_CONFIG.storageKeySound);
      if (savedSound === "1") setSoundEnabled(true);

      // Always land on the sealed scroll (State 1) so visitors experience breaking the seal;
      // honor ?open=1 or prefers-reduced-motion to skip straight to the opened invitation.
      if (forceOpen || prefersReduced) {
        setStage("invitation");
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  // Keep active navbar underline synced as visitor scrolls the homepage
  useEffect(() => {
    if (stage !== "done") return;
    const sectionIds = ["home", "about", "challenges", "timeline", "sponsors", "faq"];
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveNav(visible[0].target.id);
        }
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: [0.1, 0.35, 0.65] }
    );
    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [stage]);

  const handleToggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(EVENT_CONFIG.storageKeySound, next ? "1" : "0");
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const handleReplayScroll = () => {
    window.scrollTo({ top: 0, behavior: "auto" });
    setStage("sealed");
  };

  return (
    <main className="relative min-h-[100dvh] w-full overflow-x-clip">
      {/* Full homepage code preserved intact — unlinked while COMING_SOON_ONLY is true */}
      {!COMING_SOON_ONLY && (
        <>
          <HeroSection
            activeNav={activeNav}
            onSelectNav={setActiveNav}
            onOpenNotify={() => setNotifyOpen(true)}
            onReplayScroll={handleReplayScroll}
            onSelectChallenge={(id) => setHighlightedChallenge(id)}
          />

          <LandingSections
            highlightedChallenge={highlightedChallenge}
            onOpenNotify={() => setNotifyOpen(true)}
            onReplayScroll={handleReplayScroll}
          />
        </>
      )}

      {/* States 1–3 interactive scroll & royal Coming Soon showcase */}
      <ScrollExperience
        stage={stage}
        setStage={setStage}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        guestName={guestName}
        comingSoonOnly={COMING_SOON_ONLY}
        onOpenNotify={() => setNotifyOpen(true)}
        onComplete={() => setActiveNav("home")}
      />

      <NotifyModal
        open={notifyOpen}
        onClose={() => setNotifyOpen(false)}
        guestName={guestName}
      />
    </main>
  );
}

"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import {
  Bell,
  ChevronDown,
  Share2,
  Sparkles,
} from "lucide-react";
import { EVENT_CONFIG } from "@/lib/eventConfig";
import { playScrollOpenChime, playSealTap } from "@/lib/sound";
import { GoldFlourish } from "./OrnamentalSvg";
import { ScrollRoller } from "./ScrollRoller";
import { MaroonEtchingBackdrop } from "./MaroonEtchingBackdrop";
import { RoyalPreloader } from "./RoyalPreloader";
import {
  ComingSoonBanner,
  ComingSoonFeatureTiles,
  ROYAL_ARCH_PATH_D,
  RoyalArchBorderSvg,
  RoyalCodePennantRight,
  RoyalCompassMedallion,
  RoyalSilkCornerLeft,
} from "./RoyalScrollFrame";

export type ExperienceStage = "sealed" | "unrolling" | "invitation" | "entering" | "done";

// Only preload the exact artwork files actively rendered on the current device
const CORE_PRELOAD_ASSETS = [
  "/assets/maroon-backdrop.jpg",
  "/assets/scroll-closed.jpg",
  "/assets/wax-seal-embossed.jpg",
  "/assets/parchment-texture.jpg",
  "/assets/logo.jpg",
];

// Hype-building teaser storyline (no track or duration spoilers — pure Coming Soon anticipation!)
const STORY_CHAPTERS = [
  {
    eyebrow: "Chapter I · The Coast Awakens",
    line1: "Where temple bells meet the Arabian Sea,",
    line2: "a legend is quietly stirring on Udupi's shore.",
    hint: "Scroll gently to continue the story",
  },
  {
    eyebrow: "Chapter II · Something Extraordinary",
    line1: "Bold minds. Untamed ideas. Real-world impact.",
    line2: "The countdown has begun — dare to be first?",
    hint: "Scroll once more to unveil what's coming",
  },
] as const;

const BURST_PETALS = [
  { dx: "-145px", dy: "-85px", rot: "-240deg", dur: "1.25s", color: "#DEA975", size: 7, round: true },
  { dx: "138px", dy: "-92px", rot: "260deg", dur: "1.35s", color: "#F2C98A", size: 8, round: false },
  { dx: "-168px", dy: "40px", rot: "-310deg", dur: "1.45s", color: "#D47A2A", size: 9, round: false },
  { dx: "162px", dy: "55px", rot: "300deg", dur: "1.4s", color: "#E8B46D", size: 6, round: true },
  { dx: "-92px", dy: "-140px", rot: "-190deg", dur: "1.2s", color: "#F7DCAA", size: 6, round: true },
  { dx: "96px", dy: "-135px", rot: "220deg", dur: "1.3s", color: "#C95A22", size: 8, round: false },
  { dx: "-120px", dy: "152px", rot: "-340deg", dur: "1.55s", color: "#DEA975", size: 9, round: false },
  { dx: "118px", dy: "160px", rot: "350deg", dur: "1.5s", color: "#F0C994", size: 7, round: true },
  { dx: "-48px", dy: "184px", rot: "-260deg", dur: "1.6s", color: "#D98A3C", size: 8, round: false },
  { dx: "56px", dy: "178px", rot: "275deg", dur: "1.55s", color: "#E5B982", size: 6, round: true },
  { dx: "-192px", dy: "-20px", rot: "-290deg", dur: "1.4s", color: "#F2D29B", size: 7, round: false },
  { dx: "186px", dy: "-15px", rot: "295deg", dur: "1.45s", color: "#CC6E2B", size: 8, round: false },
  { dx: "-35px", dy: "-154px", rot: "-180deg", dur: "1.15s", color: "#FBE5B7", size: 5, round: true },
  { dx: "42px", dy: "-158px", rot: "200deg", dur: "1.25s", color: "#DEA975", size: 6, round: true },
  { dx: "-82px", dy: "102px", rot: "-210deg", dur: "1.35s", color: "#E8A254", size: 7, round: false },
  { dx: "88px", dy: "110px", rot: "235deg", dur: "1.38s", color: "#F2C98A", size: 5, round: true },
];

export function ScrollExperience({
  stage,
  setStage,
  soundEnabled,
  onToggleSound,
  guestName,
  comingSoonOnly = true,
  onOpenNotify,
  onComplete,
}: {
  stage: ExperienceStage;
  setStage: (next: ExperienceStage) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  guestName: string | null;
  comingSoonOnly?: boolean;
  onOpenNotify: () => void;
  onComplete: () => void;
}) {
  const [assetsReady, setAssetsReady] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);
  const [preloaderDone, setPreloaderDone] = useState(false);
  const [showPetals, setShowPetals] = useState(false);
  const [logoFallback, setLogoFallback] = useState(false);
  const [csBgFallback, setCsBgFallback] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const [hasDropped, setHasDropped] = useState(false);

  // Story chapter state inside the opened scroll:
  // 0 = Chapter I quill writing, 1 = Chapter II quill writing, 2 = Full official invitation
  const [storyStep, setStoryStep] = useState<0 | 1 | 2>(0);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const sealedWrapRef = useRef<HTMLDivElement | null>(null);
  const dropShadowRef = useRef<HTMLDivElement | null>(null);
  const sealPromptRef = useRef<HTMLDivElement | null>(null);
  const sealLeftRef = useRef<HTMLDivElement | null>(null);
  const sealRightRef = useRef<HTMLDivElement | null>(null);
  const sealBtnRef = useRef<HTMLButtonElement | null>(null);

  // Mobile vertical scroll refs
  const mobileUnrollRef = useRef<HTMLDivElement | null>(null);
  const topRollerRef = useRef<HTMLDivElement | null>(null);
  const bottomRollerRef = useRef<HTMLDivElement | null>(null);
  const mobileSheetRef = useRef<HTMLDivElement | null>(null);

  // Desktop horizontal scroll refs
  const desktopUnrollRef = useRef<HTMLDivElement | null>(null);
  const leftRollerRef = useRef<HTMLDivElement | null>(null);
  const rightRollerRef = useRef<HTMLDivElement | null>(null);
  const desktopSheetRef = useRef<HTMLDivElement | null>(null);

  // Live quill writing overlay refs
  const storyOverlayRef = useRef<HTMLDivElement | null>(null);
  const storyMetaRef = useRef<HTMLDivElement | null>(null);
  const storyHintRef = useRef<HTMLDivElement | null>(null);
  const storyStageBoxRef = useRef<HTMLDivElement | null>(null);
  const quillRef = useRef<HTMLDivElement | null>(null);
  const inviteContentRef = useRef<HTMLDivElement | null>(null);

  const curlLayerRef = useRef<HTMLDivElement | null>(null);
  const curlCylinderRef = useRef<HTMLDivElement | null>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const dropTlRef = useRef<gsap.core.Timeline | null>(null);
  const quillTlRef = useRef<gsap.core.Timeline | null>(null);
  const decodedCacheRef = useRef<HTMLImageElement[]>([]);
  const wheelLockRef = useRef(false);
  const touchStartYRef = useRef<number | null>(null);

  // Responsive check: horizontal scroll on desktop (>= 768px), vertical on mobile
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Real production asset loader: downloads, retries once on transient failure, decodes into GPU memory,
  // and retains strong references in decodedCacheRef so Chrome/Safari never evict bitmaps mid-animation!
  useEffect(() => {
    let cancelled = false;
    const deviceBg = window.matchMedia("(min-width: 768px)").matches
      ? "/assets/coming-soon-backdrop.jpg"
      : "/assets/invitation-parchment.jpg";

    const assetsToLoad = [...CORE_PRELOAD_ASSETS, deviceBg];
    if (!comingSoonOnly) {
      assetsToLoad.push("/assets/hero-backdrop.jpg", "/assets/wave-border.jpg");
    }

    let completed = 0;
    const total = assetsToLoad.length + 1; // +1 for webfonts

    const bump = () => {
      completed += 1;
      if (!cancelled) setLoadProgress(Math.min(1, completed / total));
    };

    const loadWithRetry = (src: string, attempt = 0): Promise<void> =>
      new Promise<void>((resolve) => {
        const img = new window.Image();
        img.decoding = "sync";
        img.onload = () => {
          decodedCacheRef.current.push(img);
          if (typeof img.decode === "function") {
            img.decode().catch(() => {}).finally(() => {
              bump();
              resolve();
            });
          } else {
            bump();
            resolve();
          }
        };
        img.onerror = () => {
          if (attempt < 1 && !cancelled) {
            window.setTimeout(() => {
              loadWithRetry(src, attempt + 1).then(resolve);
            }, 350);
          } else {
            bump();
            resolve();
          }
        };
        img.src = attempt === 0 ? src : `${src}?retry=${attempt}`;
      });

    // Generous 12s safety unlock for very slow mobile connections
    const safety = window.setTimeout(() => {
      if (!cancelled) {
        setLoadProgress(1);
        setAssetsReady(true);
      }
    }, 12000);

    const imageLoads = assetsToLoad.map((src) => loadWithRetry(src));

    const fontsLoad = (
      typeof document !== "undefined" && document.fonts
        ? document.fonts.ready.catch(() => {})
        : Promise.resolve()
    ).then(bump);

    Promise.all([...imageLoads, fontsLoad]).then(() => {
      window.clearTimeout(safety);
      if (!cancelled) {
        setLoadProgress(1);
        setAssetsReady(true);
      }
    });

    return () => {
      cancelled = true;
      window.clearTimeout(safety);
    };
  }, [comingSoonOnly]);

  // Lock BOTH html & body scrollbars while overlay is active
  useEffect(() => {
    if (stage === "done") {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
      return;
    }
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    };
  }, [stage]);

  // Cleanup active GSAP timelines on unmount
  useEffect(() => {
    return () => {
      timelineRef.current?.kill();
      dropTlRef.current?.kill();
      quillTlRef.current?.kill();
    };
  }, []);

  // Weighted physical scroll drop-in fires ONLY AFTER RoyalPreloader finishes dissolving!
  // CRITICAL: do NOT revert sealedWrapRef back to opacity:0 when stage transitions
  // from "sealed" -> "unrolling", otherwise the scroll vanishes before rotating 90°!
  useEffect(() => {
    if (stage !== "sealed" || !preloaderDone || hasDropped) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      setHasDropped(true);
      if (sealedWrapRef.current) gsap.set(sealedWrapRef.current, { opacity: 1, y: 0, rotation: 0, scale: 1 });
      if (dropShadowRef.current) gsap.set(dropShadowRef.current, { opacity: 0.72, scaleX: 1, scaleY: 1 });
      if (sealPromptRef.current) gsap.set(sealPromptRef.current, { opacity: 1, y: 0 });
      return;
    }

    dropTlRef.current?.kill();
    const tl = gsap.timeline({ onComplete: () => setHasDropped(true) });
    dropTlRef.current = tl;

    gsap.set(sealedWrapRef.current, { y: "-72vh", scale: 0.88, rotation: -5, opacity: 1 });
    gsap.set(dropShadowRef.current, { opacity: 0, scaleX: 0.45, scaleY: 0.4 });
    gsap.set(sealPromptRef.current, { opacity: 0, y: 14 });

    tl.to(
      sealedWrapRef.current,
      { y: "14px", scale: 1.025, rotation: 1.6, duration: 0.72, ease: "power3.in" },
      0.12
    )
      .to(
        dropShadowRef.current,
        { opacity: 0.88, scaleX: 1.08, scaleY: 1.05, duration: 0.72, ease: "power3.in" },
        0.12
      )
      .to(sealedWrapRef.current, {
        y: "-10px",
        scale: 0.99,
        rotation: -0.9,
        duration: 0.24,
        ease: "power2.out",
      })
      .to(dropShadowRef.current, { opacity: 0.62, scaleX: 0.94, duration: 0.24, ease: "power2.out" }, "<")
      .to(sealedWrapRef.current, {
        y: "0px",
        scale: 1,
        rotation: 0,
        duration: 0.36,
        ease: "elastic.out(1, 0.55)",
      })
      .to(dropShadowRef.current, { opacity: 0.78, scaleX: 1, duration: 0.36, ease: "power2.out" }, "<")
      .to(sealPromptRef.current, { opacity: 1, y: 0, duration: 0.55, ease: "power2.out" }, "-=0.22");
  }, [stage, preloaderDone, hasDropped]);

  // Live "written on the spot" letter-by-letter quill calligraphy animation!
  useEffect(() => {
    if (stage !== "invitation") return;
    quillTlRef.current?.kill();

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (storyStep === 2) {
      if (prefersReduced) {
        if (inviteContentRef.current) gsap.set(inviteContentRef.current, { opacity: 1 });
        gsap.set("[data-reveal]", { opacity: 1, x: 0, y: 0, scale: 1, scaleX: 1, scaleY: 1, rotation: 0, rotationX: 0, clipPath: "none" });
        return;
      }

      // Signature modern theatrical GSAP reveal choreography (~2.0s) — each piece has unique physical motion!
      const ctx = gsap.context(() => {
        const tl = gsap.timeline({ defaults: { clearProps: "willChange" } });

        const crown = rootRef.current?.querySelector("[data-reveal='crown']");
        const crownGlow = rootRef.current?.querySelector("[data-reveal='crown-glow']");
        const pennant = rootRef.current?.querySelector("[data-reveal='pennant']");
        const silk = rootRef.current?.querySelector("[data-reveal='silk']");
        const medallion = rootRef.current?.querySelector("[data-reveal='medallion']");
        const kicker = rootRef.current?.querySelector("[data-reveal='kicker']");
        const kickerLines = rootRef.current?.querySelectorAll("[data-reveal='kicker-line']");
        const title = rootRef.current?.querySelector("[data-reveal='title']");
        const year = rootRef.current?.querySelector("[data-reveal='year']");
        const flourishL = rootRef.current?.querySelectorAll("[data-reveal='flourish-l']");
        const flourishR = rootRef.current?.querySelectorAll("[data-reveal='flourish-r']");
        const tagline = rootRef.current?.querySelector("[data-reveal='tagline']");
        const banner = rootRef.current?.querySelector("[data-reveal='banner']");
        const announce = rootRef.current?.querySelector("[data-reveal='announce']");
        const subtitle = rootRef.current?.querySelector("[data-reveal='subtitle']");
        const featureTiles = rootRef.current?.querySelectorAll("[data-reveal='feature-tile']");
        const outerActions = rootRef.current?.querySelectorAll("[data-reveal='actions'] > button");

        if (inviteContentRef.current) gsap.set(inviteContentRef.current, { opacity: 1 });

        // 1. Crown crest stamps down into the cupola dome with gold halo ring flash
        if (crown) {
          const isCrownCentered = crown.classList.contains("-translate-x-1/2");
          tl.fromTo(
            crown,
            { ...(isCrownCentered ? { xPercent: -50 } : {}), y: -48, scale: 0.62, opacity: 0 },
            { ...(isCrownCentered ? { xPercent: -50 } : {}), y: 0, scale: 1, opacity: 1, duration: 0.62, ease: "back.out(1.75)" },
            0.0
          );
        }
        if (crownGlow) {
          tl.fromTo(
            crownGlow,
            { scale: 0.65, opacity: 0.85 },
            { scale: 1.9, opacity: 0, duration: 0.85, ease: "power2.out" },
            0.22
          );
        }

        // 2. Top-left silk drape sweeps open + top-right </> pennant unfurls & sways like heavy cloth
        if (silk) {
          tl.fromTo(
            silk,
            { clipPath: "inset(0% 100% 100% 0%)", opacity: 0 },
            { clipPath: "inset(0% 0% 0% 0%)", opacity: 1, duration: 0.65, ease: "power3.out" },
            0.08
          );
        }
        if (pennant) {
          tl.fromTo(
            pennant,
            { scaleY: 0, rotation: -6, opacity: 0 },
            { scaleY: 1, rotation: 0, opacity: 1, duration: 0.68, ease: "power3.out" },
            0.12
          )
            .to(pennant, { rotation: 3.2, duration: 0.28, ease: "sine.inOut" }, 0.72)
            .to(pennant, { rotation: -1.4, duration: 0.26, ease: "sine.inOut" }, 1.0)
            .to(pennant, { rotation: 0, duration: 0.24, ease: "sine.out" }, 1.26);
        }

        // 3. Bottom compass medallion spins & locks in place dead-center
        if (medallion) {
          tl.fromTo(
            medallion,
            { xPercent: -50, rotation: -180, scale: 0.25, opacity: 0 },
            { xPercent: -50, rotation: 0, scale: 1, opacity: 1, duration: 0.72, ease: "back.out(1.6)" },
            0.14
          );
        }

        // 4. Editorial typography: kicker hairlines draw out -> masked title rises -> 2027 stamps & flourishes draw outward
        if (kicker) {
          tl.fromTo(
            kicker,
            { opacity: 0, y: 10 },
            { opacity: 1, y: 0, duration: 0.42, ease: "power2.out" },
            0.22
          );
        }
        if (kickerLines?.length) {
          tl.fromTo(
            kickerLines,
            { scaleX: 0 },
            { scaleX: 1, duration: 0.55, ease: "power3.out" },
            0.28
          );
        }
        if (title) {
          tl.fromTo(
            title,
            { clipPath: "inset(0% 0% 100% 0%)", y: 26, scale: 0.96, opacity: 0 },
            { clipPath: "inset(0% 0% 0% 0%)", y: 0, scale: 1, opacity: 1, duration: 0.68, ease: "power4.out" },
            0.3
          );
        }
        if (year) {
          tl.fromTo(
            year,
            { scale: 1.28, opacity: 0, y: 6 },
            { scale: 1, opacity: 1, y: 0, duration: 0.48, ease: "power3.out" },
            0.48
          );
        }
        if (flourishL?.length) {
          tl.fromTo(
            flourishL,
            { clipPath: "inset(0% 0% 0% 100%)", opacity: 0 },
            { clipPath: "inset(0% 0% 0% 0%)", opacity: 1, duration: 0.58, ease: "power2.out" },
            0.54
          );
        }
        if (flourishR?.length) {
          tl.fromTo(
            flourishR,
            { clipPath: "inset(0% 100% 0% 0%)", opacity: 0 },
            { clipPath: "inset(0% 0% 0% 0%)", opacity: 1, duration: 0.58, ease: "power2.out" },
            0.54
          );
        }
        if (tagline) {
          tl.fromTo(
            tagline,
            { opacity: 0, y: 12 },
            { opacity: 1, y: 0, duration: 0.48, ease: "power2.out" },
            0.66
          );
        }

        // 5. Pointed COMING SOON royal plaque unrolls horizontally from center
        if (banner) {
          tl.fromTo(
            banner,
            { clipPath: "inset(0% 50% 0% 50%)", scaleX: 0.88, opacity: 0 },
            { clipPath: "inset(0% 0% 0% 0%)", scaleX: 1, opacity: 1, duration: 0.58, ease: "power3.out" },
            0.78
          );
        }

        // 6. Announcement headline, subtitle & 4 cream feature tiles cascade in with crisp 3D lift!
        if (announce) {
          tl.fromTo(
            announce,
            { opacity: 0, y: 14 },
            { opacity: 1, y: 0, duration: 0.46, ease: "power2.out" },
            0.98
          );
        }
        if (subtitle) {
          tl.fromTo(
            subtitle,
            { opacity: 0, y: 10 },
            { opacity: 1, y: 0, duration: 0.42, ease: "power2.out" },
            1.1
          );
        }
        if (featureTiles?.length) {
          tl.fromTo(
            featureTiles,
            { rotationX: -48, y: 18, scale: 0.88, opacity: 0 },
            {
              rotationX: 0,
              y: 0,
              scale: 1,
              opacity: 1,
              duration: 0.54,
              stagger: 0.085,
              ease: "back.out(1.45)",
            },
            1.22
          );
        }
        if (outerActions?.length) {
          tl.fromTo(
            outerActions,
            { opacity: 0, y: 10 },
            { opacity: 1, y: 0, duration: 0.4, stagger: 0.06, ease: "power2.out" },
            1.58
          );
        }
      }, rootRef);
      return () => ctx.revert();
    }

    const stageBox = storyStageBoxRef.current;
    const quill = quillRef.current;
    if (!stageBox) return;

    const line1Chars = Array.from(stageBox.querySelectorAll<HTMLElement>("[data-qline='1']"));
    const line2Chars = Array.from(stageBox.querySelectorAll<HTMLElement>("[data-qline='2']"));

    if (prefersReduced) {
      gsap.set([storyMetaRef.current, storyHintRef.current], { opacity: 1, y: 0 });
      gsap.set([...line1Chars, ...line2Chars], { opacity: 1, y: 0, scale: 1, rotation: 0, clipPath: "inset(0% 0% 0% 0%)" });
      if (quill) gsap.set(quill, { opacity: 0 });
      return;
    }

    const ctx = gsap.context(() => {
      const boxRect = stageBox.getBoundingClientRect();

      gsap.set(storyMetaRef.current, { opacity: 0, y: -8 });
      gsap.set(storyHintRef.current, { opacity: 0, y: 8 });
      gsap.set([...line1Chars, ...line2Chars], {
        opacity: 0,
        y: 5,
        scale: 0.78,
        rotation: -6,
        clipPath: "inset(0% 100% 0% 0%)",
      });

      const tl = gsap.timeline();
      quillTlRef.current = tl;

      tl.to(storyMetaRef.current, { opacity: 1, y: 0, duration: 0.42, ease: "power2.out" }, 0);

      // Helper to move quill tip directly onto each character right as its ink stroke lands
      const getLocalPos = (el: HTMLElement) => {
        const r = el.getBoundingClientRect();
        return {
          x: r.left - boxRect.left + r.width * 0.75,
          y: r.top - boxRect.top + r.height * 0.76,
        };
      };

      const firstChar = line1Chars[0];
      if (quill && firstChar) {
        const startPos = getLocalPos(firstChar);
        gsap.set(quill, { x: startPos.x - 18, y: startPos.y - 26, opacity: 0, rotation: -18 });
        tl.to(
          quill,
          { x: startPos.x - 6, y: startPos.y, opacity: 1, rotation: -10, duration: 0.28, ease: "power2.out" },
          0.18
        );
      }

      // Write Line 1 letter by letter with natural calligraphy nib cadence
      let cursorTime = 0.44;
      line1Chars.forEach((charEl, idx) => {
        const ch = charEl.textContent || "";
        const stepDur = ch === " " ? 0.022 : ch === "," || ch === "." ? 0.085 : 0.044;

        tl.to(
          charEl,
          {
            opacity: 1,
            y: 0,
            scale: 1,
            rotation: 0,
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 0.16,
            ease: "power2.out",
          },
          cursorTime
        );

        if (quill && ch !== " ") {
          const p = getLocalPos(charEl);
          tl.to(
            quill,
            {
              x: p.x,
              y: p.y + (idx % 2 === 0 ? -1.5 : 1.5),
              rotation: idx % 3 === 0 ? -14 : idx % 3 === 1 ? -8 : -11,
              duration: stepDur,
              ease: "none",
            },
            cursorTime
          );
        }

        cursorTime += stepDur;
      });

      // Lift quill gracefully between Line 1 and Line 2
      cursorTime += 0.2;
      const firstLine2 = line2Chars[0];
      if (quill && firstLine2) {
        const start2 = getLocalPos(firstLine2);
        tl.to(quill, { y: "-=18", rotation: -22, duration: 0.12, ease: "power1.out" }, cursorTime - 0.18);
        tl.to(
          quill,
          { x: start2.x - 6, y: start2.y, rotation: -10, duration: 0.26, ease: "power2.inOut" },
          cursorTime - 0.06
        );
        cursorTime += 0.22;
      }

      // Write Line 2 live on the spot
      line2Chars.forEach((charEl, idx) => {
        const ch = charEl.textContent || "";
        const stepDur = ch === " " ? 0.018 : ch === "·" || ch === "." ? 0.07 : 0.035;

        tl.to(
          charEl,
          {
            opacity: 1,
            y: 0,
            scale: 1,
            rotation: 0,
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 0.14,
            ease: "power2.out",
          },
          cursorTime
        );

        if (quill && ch !== " ") {
          const p = getLocalPos(charEl);
          tl.to(
            quill,
            {
              x: p.x,
              y: p.y + (idx % 2 === 0 ? -1.2 : 1.2),
              rotation: idx % 3 === 0 ? -13 : idx % 3 === 1 ? -7 : -10,
              duration: stepDur,
              ease: "none",
            },
            cursorTime
          );
        }

        cursorTime += stepDur;
      });

      // Lift quill softly off parchment & fade out + reveal quiet scroll cue
      if (quill) {
        tl.to(
          quill,
          { x: "+=26", y: "-=34", rotation: -28, opacity: 0, duration: 0.48, ease: "power2.in" },
          cursorTime + 0.08
        );
      }
      tl.to(
        storyHintRef.current,
        { opacity: 1, y: 0, duration: 0.45, ease: "power2.out" },
        cursorTime - 0.12
      );
    }, rootRef);

    return () => ctx.revert();
  }, [stage, storyStep]);

  // Keep open scroll unlocked (clipPath: none!) so protruding crown crest & bottom medallion never clip
  useEffect(() => {
    if (stage !== "invitation") return;
    if (isDesktop && desktopSheetRef.current) {
      desktopSheetRef.current.style.clipPath = "none";
      if (leftRollerRef.current) leftRollerRef.current.style.transform = "translate3d(0px, 0px, 0px)";
      if (rightRollerRef.current) rightRollerRef.current.style.transform = "translate3d(0px, 0px, 0px)";
    } else if (!isDesktop && mobileSheetRef.current) {
      mobileSheetRef.current.style.clipPath = "none";
      if (topRollerRef.current) topRollerRef.current.style.transform = "translate3d(0px, 0px, 0px)";
      if (bottomRollerRef.current) bottomRollerRef.current.style.transform = "translate3d(0px, 0px, 0px)";
    }
  }, [stage, isDesktop]);

  // Seamless physical choreography:
  // 1) Wax seal pops off & cracks down with petals
  // 2) Closed scroll stays visible, lifts & ROTATES 90° smoothly to standing vertical (Desktop!)
  // 3) Crossfades seamlessly into matching twin thick carved poles at exact same center position
  // 4) Poles slide apart with locked exact px clip-path unroll!
  const handleUnseal = useCallback(() => {
    if (stage !== "sealed" || !assetsReady || !hasDropped) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (soundEnabled) playSealTap();

    try {
      window.localStorage.setItem(EVENT_CONFIG.storageKeyVisited, "1");
    } catch {
      // ignore storage errors
    }

    if (prefersReduced) {
      setStoryStep(2);
      setStage("invitation");
      return;
    }

    dropTlRef.current?.kill();
    setStoryStep(0);
    setShowPetals(false);
    setStage("unrolling");

    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        const useDesktop = window.matchMedia("(min-width: 768px)").matches;
        const sheet = useDesktop ? desktopSheetRef.current : mobileSheetRef.current;
        const unrollWrap = useDesktop ? desktopUnrollRef.current : mobileUnrollRef.current;
        const rollerA = useDesktop ? leftRollerRef.current : topRollerRef.current;
        const rollerB = useDesktop ? rightRollerRef.current : bottomRollerRef.current;

        if (!sheet || !unrollWrap || !rollerA || !rollerB) {
          setStage("invitation");
          return;
        }

        const halfSpan = useDesktop
          ? Math.max(sheet.offsetWidth / 2, 220)
          : Math.max(sheet.offsetHeight / 2, 180);

        const applyProgress = (p: number) => {
          const inset = Math.max(0, halfSpan * (1 - p));
          if (useDesktop) {
            rollerA.style.transform = `translate3d(${inset}px, 0px, 0px)`;
            rollerB.style.transform = `translate3d(${-inset}px, 0px, 0px)`;
            sheet.style.clipPath = `inset(0px ${inset}px 0px ${inset}px)`;
          } else {
            rollerA.style.transform = `translate3d(0px, ${inset}px, 0px)`;
            rollerB.style.transform = `translate3d(0px, ${-inset}px, 0px)`;
            sheet.style.clipPath = `inset(${inset}px 0px ${inset}px 0px)`;
          }
        };

        applyProgress(0);
        unrollWrap.style.opacity = "0";
        rollerA.style.opacity = "1";
        rollerB.style.opacity = "1";

        const proxy = { p: 0 };
        const tl = gsap.timeline({
          onComplete: () => {
            applyProgress(1);
            sheet.style.clipPath = "none";
            setStage("invitation");
          },
        });
        timelineRef.current = tl;

        // 1. Seal presses inward slightly (0.00 -> 0.16s)
        if (sealBtnRef.current) {
          tl.fromTo(
            sealBtnRef.current,
            { xPercent: -50, yPercent: -50, scale: 1 },
            { xPercent: -50, yPercent: -50, scale: 0.89, duration: 0.16, ease: "power2.in" },
            0
          );
        }

        // Release petals & chime as wax pops off
        tl.call(() => {
          setShowPetals(true);
          if (soundEnabled) playScrollOpenChime();
        }, undefined, 0.16);

        // 2. Wax seal pops OUT toward camera, cracks cleanly down the middle & tumbles down!
        if (sealLeftRef.current) {
          tl.to(
            sealLeftRef.current,
            { x: -18, y: -22, scale: 1.16, rotation: -12, duration: 0.16, ease: "power2.out" },
            0.16
          ).to(
            sealLeftRef.current,
            { x: -92, y: 230, scale: 0.9, rotation: -48, opacity: 0, duration: 0.44, ease: "power2.in" },
            0.32
          );
        }
        if (sealRightRef.current) {
          tl.to(
            sealRightRef.current,
            { x: 18, y: -20, scale: 1.16, rotation: 14, duration: 0.16, ease: "power2.out" },
            0.16
          ).to(
            sealRightRef.current,
            { x: 96, y: 245, scale: 0.9, rotation: 52, opacity: 0, duration: 0.46, ease: "power2.in" },
            0.32
          );
        }
        if (sealPromptRef.current) {
          tl.to(sealPromptRef.current, { opacity: 0, y: 12, duration: 0.2 }, 0.16);
        }
        if (dropShadowRef.current) {
          tl.to(dropShadowRef.current, { opacity: 0, scaleX: 0.5, duration: 0.34, ease: "power2.out" }, 0.38);
        }

        if (useDesktop) {
          // 3. Scroll stays FULLY VISIBLE, lifts up slightly & physically ROTATES 90° to standing vertical!
          if (sealedWrapRef.current) {
            tl.to(
              sealedWrapRef.current,
              {
                rotation: 90,
                scale: 1.06,
                duration: 0.68,
                ease: "power3.inOut",
              },
              0.42
            );
          }

          // 4. Seamless velvet crossfade AT exact vertical 90° angle directly into the twin thick vertical poles!
          tl.to(unrollWrap, { opacity: 1, duration: 0.22, ease: "power1.inOut" }, 1.02);
          if (sealedWrapRef.current) {
            tl.to(sealedWrapRef.current, { opacity: 0, duration: 0.22, ease: "power1.inOut" }, 1.02);
          }

          // 5. Twin vertical poles slide smoothly apart left & right unveiling the painted panorama!
          tl.to(
            proxy,
            {
              p: 1,
              duration: 1.28,
              ease: "power3.inOut",
              onUpdate: () => applyProgress(proxy.p),
            },
            1.14
          );
        } else {
          // Mobile: scroll stays horizontal, subtle lift -> crossfades straight into twin thick horizontal poles -> opens vertically
          if (sealedWrapRef.current) {
            tl.to(
              sealedWrapRef.current,
              { scale: 1.06, duration: 0.3, ease: "power2.out" },
              0.4
            );
          }
          tl.to(unrollWrap, { opacity: 1, duration: 0.22, ease: "power1.inOut" }, 0.62);
          if (sealedWrapRef.current) {
            tl.to(sealedWrapRef.current, { opacity: 0, duration: 0.22, ease: "power1.inOut" }, 0.62);
          }
          tl.to(
            proxy,
            {
              p: 1,
              duration: 1.25,
              ease: "power3.inOut",
              onUpdate: () => applyProgress(proxy.p),
            },
            0.76
          );
        }
      });
    });
  }, [stage, assetsReady, hasDropped, soundEnabled, setStage]);

  // State 4: Seamless horizontal scroll-curl reveal mirroring Frame 4 of the mockup
  const handleEnterSite = useCallback(() => {
    if (stage === "entering" || stage === "done") return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    try {
      window.localStorage.setItem(EVENT_CONFIG.storageKeyVisited, "1");
    } catch {
      // ignore storage errors
    }

    if (prefersReduced) {
      setStage("done");
      onComplete();
      return;
    }

    if (soundEnabled) playScrollOpenChime();

    setStage("entering");

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          setStage("done");
          onComplete();
        },
      });
      timelineRef.current = tl;

      if (curlCylinderRef.current && curlLayerRef.current) {
        const vw = window.innerWidth;
        const cylW = curlCylinderRef.current.offsetWidth || 112;
        gsap.set(curlCylinderRef.current, { opacity: 1, x: vw });
        tl.to(curlCylinderRef.current, { x: -cylW - 24, duration: 1.15, ease: "power3.inOut" }, 0);
        tl.to(curlLayerRef.current, { clipPath: "inset(0% 100% 0% 0%)", duration: 1.15, ease: "power3.inOut" }, 0);
      } else {
        tl.to(rootRef.current, { opacity: 0, duration: 0.65, ease: "power2.inOut" });
      }
    }, rootRef);

    return () => ctx.revert();
  }, [stage, soundEnabled, setStage, onComplete]);

  // Smooth scroll-driven ink-lift exit -> next live-written chapter
  const transitionToStoryStep = useCallback(
    (target: 0 | 1 | 2, direction: "down" | "up" = "down") => {
      if (stage !== "invitation" || wheelLockRef.current || target === storyStep) return;
      wheelLockRef.current = true;
      quillTlRef.current?.kill();

      const prefersReduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (prefersReduced || storyStep === 2) {
        setStoryStep(target);
        window.setTimeout(() => {
          wheelLockRef.current = false;
        }, 380);
        return;
      }

      const driftY = direction === "down" ? -18 : 18;
      const targets = [storyMetaRef.current, storyStageBoxRef.current, storyHintRef.current].filter(Boolean);

      if (quillRef.current) gsap.to(quillRef.current, { opacity: 0, duration: 0.16 });
      gsap.to(targets, {
        opacity: 0,
        y: driftY,
        duration: 0.34,
        stagger: 0.03,
        ease: "power2.in",
        onComplete: () => {
          // Reset container position cleanly for next chapter before mounting
          gsap.set(targets, { y: 0, opacity: 1 });
          setStoryStep(target);
          window.setTimeout(() => {
            wheelLockRef.current = false;
          }, 420);
        },
      });
    },
    [stage, storyStep]
  );

  const advanceStory = useCallback(() => {
    if (stage !== "invitation" || wheelLockRef.current) return;
    if (storyStep === 0) {
      if (soundEnabled) playSealTap();
      transitionToStoryStep(1, "down");
    } else if (storyStep === 1) {
      if (soundEnabled) playScrollOpenChime();
      transitionToStoryStep(2, "down");
    } else if (!comingSoonOnly) {
      wheelLockRef.current = true;
      window.setTimeout(() => {
        wheelLockRef.current = false;
      }, 650);
      handleEnterSite();
    }
  }, [stage, storyStep, soundEnabled, comingSoonOnly, transitionToStoryStep, handleEnterSite]);

  const retreatStory = useCallback(() => {
    if (stage !== "invitation" || wheelLockRef.current || storyStep === 0) return;
    transitionToStoryStep(storyStep === 2 ? 1 : 0, "up");
  }, [stage, storyStep, transitionToStoryStep]);

  useEffect(() => {
    if (stage !== "invitation") return;
    const onWheel = (e: WheelEvent) => {
      if (e.deltaY > 18) advanceStory();
      else if (e.deltaY < -18) retreatStory();
    };
    const onTouchStart = (e: TouchEvent) => {
      touchStartYRef.current = e.touches[0]?.clientY ?? null;
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (touchStartYRef.current === null) return;
      const delta = touchStartYRef.current - (e.changedTouches[0]?.clientY ?? touchStartYRef.current);
      touchStartYRef.current = null;
      if (delta > 34) advanceStory();
      else if (delta < -34) retreatStory();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown" || e.key === "PageDown") advanceStory();
      if (e.key === "ArrowUp" || e.key === "PageUp") retreatStory();
    };

    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKey);
    };
  }, [stage, advanceStory, retreatStory]);

  const handleShare = () => {
    const url = typeof window !== "undefined" ? window.location.origin : EVENT_CONFIG.siteUrl;
    const text = `You are cordially invited to Hackothsava 2027 (Jan 22 – 24, 2027 at SMVITM, Udupi)! Unseal the invitation: ${url}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  };

  if (stage === "done") return null;

  const isUnrollingOrLater = stage === "unrolling" || stage === "invitation" || stage === "entering";

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-40 overflow-hidden select-none"
      role="region"
      aria-label="Hackothsava 2027 Scroll Invitation"
    >
      {/* Exact organic scalloped molten-wax clipPath & temple-arch royal scroll clipPath */}
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <clipPath id="waxSealOrganicClip" clipPathUnits="objectBoundingBox">
            <path d="M0.50,0.105 C0.56,0.105 0.61,0.145 0.69,0.165 C0.75,0.18 0.80,0.235 0.835,0.31 C0.86,0.365 0.902,0.425 0.902,0.50 C0.902,0.575 0.865,0.64 0.835,0.695 C0.795,0.765 0.72,0.82 0.65,0.845 C0.59,0.865 0.555,0.895 0.495,0.895 C0.435,0.895 0.39,0.87 0.33,0.845 C0.255,0.815 0.20,0.755 0.165,0.675 C0.14,0.615 0.10,0.565 0.10,0.495 C0.10,0.425 0.14,0.365 0.168,0.305 C0.20,0.235 0.255,0.185 0.335,0.16 C0.40,0.14 0.44,0.105 0.50,0.105 Z" />
          </clipPath>
          <clipPath id="royalArchClip" clipPathUnits="objectBoundingBox">
            <path d={ROYAL_ARCH_PATH_D} />
          </clipPath>
        </defs>
      </svg>

      {/* Main velvety maroon stage */}
      <div
        ref={curlLayerRef}
        style={{ clipPath: "inset(0% 0% 0% 0%)" }}
        className="absolute inset-0 maroon-stage overflow-hidden"
      >
        <div className="absolute inset-0 paper-grain-overlay opacity-45" aria-hidden="true" />
        {/* Crisp antique-gold Coastal Karnataka pen-and-ink etching backdrop */}
        <MaroonEtchingBackdrop showCompass={preloaderDone || stage !== "sealed"} />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[72vh] w-[88vw] max-w-5xl rounded-full bg-[radial-gradient(circle,rgba(222,169,117,0.1)_0%,rgba(138,61,5,0.03)_46%,transparent_72%)]"
        />

        {/* Clean top bar removed for now per user request — pure uninterrupted scroll stage */}

        {/* Gold dust & marigold petals burst on wax seal pop */}
        {showPetals && (
          <div
            aria-hidden="true"
            className="pointer-events-none fixed left-1/2 top-1/2 z-50 -translate-x-1/2 -translate-y-1/2"
          >
            {BURST_PETALS.map((p, i) => (
              <span
                key={i}
                className={`block absolute animate-petal ${p.round ? "rounded-full" : "rounded-[60%_10%_60%_10%]"}`}
                style={
                  {
                    width: `${p.size}px`,
                    height: `${p.round ? p.size : Math.round(p.size * 1.45)}px`,
                    backgroundColor: p.color,
                    boxShadow: "0 0 8px rgba(242,201,138,0.65)",
                    "--dx": p.dx,
                    "--dy": p.dy,
                    "--rot": p.rot,
                    "--dur": p.dur,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
        )}

        {/* Editorial Royal Loading Curtain — tracks real decode progress, then dissolves straight into the falling scroll! */}
        {stage === "sealed" && !preloaderDone && (
          <RoyalPreloader
            progress={loadProgress}
            ready={assetsReady}
            onComplete={() => setPreloaderDone(true)}
          />
        )}

        {/* ================= STATE 1: SEALED SCROLL (falls in, scales boldly on phones, rotates 90° vertically on desktop!) ================= */}
        {(stage === "sealed" || stage === "unrolling") && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center px-2 sm:px-4 overflow-hidden pointer-events-none">
            <div className="relative w-full max-w-[780px] flex flex-col items-center">
              <div
                ref={sealedWrapRef}
                style={{ opacity: hasDropped ? 1 : 0, transformOrigin: "50% 47%" }}
                className="relative w-full flex justify-center will-change-transform"
              >
                {/* Wider inner frame on mobile (~136% width -> fills ~92% phone screen cleanly because scroll sits inside middle 66% of 16:9 image!) */}
                <div className="relative w-[134%] sm:w-full shrink-0 aspect-[16/9] flex items-center justify-center">
                  <img
                    src="/assets/scroll-closed.jpg"
                    alt="Rolled parchment invitation scroll tied with a golden cord"
                    className="w-full h-full object-contain select-none pointer-events-none brightness-[1.09] contrast-[1.07] saturate-[1.08]"
                    style={{
                      maskImage:
                        "radial-gradient(ellipse 66% 64% at 50% 50%, black 40%, transparent 80%)",
                      WebkitMaskImage:
                        "radial-gradient(ellipse 66% 64% at 50% 50%, black 40%, transparent 80%)",
                    }}
                  />

                  <button
                    ref={sealBtnRef}
                    type="button"
                    onClick={handleUnseal}
                    disabled={!assetsReady || !hasDropped || stage !== "sealed"}
                    aria-label="Break wax seal and open Hackothsava 2027 invitation scroll"
                    className={`pointer-events-auto group absolute left-1/2 top-[47%] w-[28.5%] sm:w-[26.5%] aspect-square rounded-full focus-visible:outline-[#F2D8B3] cursor-pointer ${
                      stage === "sealed" && hasDropped ? "animate-seal-pulse" : ""
                    }`}
                    style={{ transform: "translate(-50%, -50%)" }}
                  >
                    <div
                      ref={sealLeftRef}
                      className="absolute inset-0 transition-transform duration-200 group-hover:scale-[1.03]"
                      style={{
                        clipPath:
                          stage === "unrolling"
                            ? "polygon(0% 0%, 53% 0%, 46% 24%, 55% 47%, 44% 72%, 52% 100%, 0% 100%)"
                            : "inset(0 49.2% 0 0)",
                      }}
                    >
                      <SealSurface />
                    </div>

                    <div
                      ref={sealRightRef}
                      className="absolute inset-0 transition-transform duration-200 group-hover:scale-[1.03]"
                      style={{
                        clipPath:
                          stage === "unrolling"
                            ? "polygon(52% 0%, 100% 0%, 100% 100%, 51% 100%, 43% 72%, 54% 47%, 45% 24%)"
                            : "inset(0 0 0 49.2%)",
                      }}
                    >
                      <SealSurface />
                    </div>
                  </button>
                </div>
              </div>

              <div
                ref={dropShadowRef}
                aria-hidden="true"
                style={{ opacity: hasDropped ? 0.78 : 0 }}
                className="pointer-events-none -mt-10 sm:-mt-16 h-6 w-[74%] sm:w-[56%] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(10,1,1,0.78)_0%,rgba(10,1,1,0.34)_45%,transparent_75%)] blur-[6px]"
              />
            </div>

            <div
              ref={sealPromptRef}
              style={{ opacity: hasDropped ? 1 : 0 }}
              className="mt-10 sm:mt-10 flex flex-col items-center gap-1.5 text-center pointer-events-auto"
            >
              <p className="text-[11px] uppercase tracking-[0.28em] text-[#DEA975]/90 font-bold">
                {guestName ? `For ${guestName}` : "Hackothsava 2027"}
              </p>
              <div className="flex items-center justify-center gap-2.5 sm:gap-3">
                <span aria-hidden="true" className="inline-flex items-center">
                  <span className="h-px w-7 sm:w-10 bg-gradient-to-r from-transparent to-[#DEA975]/75" />
                  <span className="h-1.5 w-1.5 rotate-45 bg-[#DEA975]/90 ml-1" />
                </span>
                <button
                  type="button"
                  onClick={handleUnseal}
                  disabled={!assetsReady || !hasDropped || stage !== "sealed"}
                  className="animate-tap-hint inline-flex items-center gap-2 rounded-full px-2 sm:px-3 py-1 text-xl sm:text-xl font-brush tracking-wide text-[#FBEDD6] hover:text-[#DEA975] transition-colors disabled:opacity-60"
                >
                  <span>Tap the wax seal to open</span>
                </button>
                <span aria-hidden="true" className="inline-flex items-center">
                  <span className="h-1.5 w-1.5 rotate-45 bg-[#DEA975]/90 mr-1" />
                  <span className="h-px w-7 sm:w-10 bg-gradient-to-l from-transparent to-[#DEA975]/75" />
                </span>
              </div>
              <p className="hidden sm:block text-[11px] text-[#E6CBA3]/65">
                Press Enter or Space to unseal
              </p>
            </div>
          </div>
        )}

        {/* ================= STATES 2 & 3: SCALLOPED ROYAL TEMPLE-ARCH DESKTOP SCROLL (>= 768px) ================= */}
        {isUnrollingOrLater && isDesktop && (
          <div className="absolute inset-0 z-20 flex items-center justify-center px-4 pt-14 pb-20 sm:px-6 lg:px-10">
            <div
              ref={desktopUnrollRef}
              style={{ opacity: stage === "unrolling" ? 0 : 1 }}
              className="relative flex items-stretch justify-center w-full max-w-[1220px] h-[min(74dvh,610px)] md:h-[min(70dvh,555px)] lg:h-[min(75dvh,610px)]"
            >
              {/* Thick carved Left vertical pole */}
              <div
                ref={leftRollerRef}
                aria-hidden="true"
                className="relative z-40 -mr-[14px] shrink-0 h-[106%] self-center will-change-transform"
                style={{ filter: "saturate(1.18) brightness(1.02)" }}
              >
                <ScrollRoller position="left" orientation="vertical" />
              </div>

              {/* Scalloped arch container (outer holds border, crown crest & medallion; inner clips paper!) */}
              <div
                ref={desktopSheetRef}
                style={{ clipPath: stage === "unrolling" ? "inset(0px 50% 0px 50%)" : "none" }}
                className="relative z-20 flex-1 overflow-visible"
              >
                {/* Inner clipped warm honey-parchment painting matching exact scalloped arch geometry */}
                <div
                  className="relative w-full h-full overflow-hidden bg-[#F7E5C4]"
                  style={{
                    clipPath: "url(#royalArchClip)",
                    WebkitClipPath: "url(#royalArchClip)",
                  }}
                >
                  {/* Seamless warm sunlit honey-parchment ceiling filling upper arch cupola behind crest */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-[16%] bg-[linear-gradient(180deg,#F1D2A0_0%,#F6DFBA_100%)]"
                  />

                  {/* New bespoke warm-toned coastal artwork with corner lotus spandrels & full-width curling teal waves */}
                  <img
                    src={csBgFallback ? "/assets/hero-backdrop.jpg" : "/assets/coming-soon-backdrop.jpg"}
                    alt=""
                    aria-hidden="true"
                    onError={() => setCsBgFallback(true)}
                    className="absolute inset-x-0 top-[9.2%] bottom-0 w-full h-[90.8%] object-cover object-bottom select-none pointer-events-none"
                    style={{ filter: "saturate(1.12) contrast(1.05) brightness(0.97) sepia(0.06)" }}
                  />

                  {/* Whisper-soft honey lift only (keeps rich sunlit reference tone instead of chalky white!) */}
                  <div
                    aria-hidden="true"
                    className={`absolute inset-0 transition-opacity duration-500 ${
                      storyStep < 2
                        ? "bg-[radial-gradient(ellipse_62%_95%_at_50%_46%,rgba(248,228,192,0.82)_0%,rgba(245,220,178,0.58)_58%,rgba(245,220,178,0.16)_100%)]"
                        : "bg-[radial-gradient(ellipse_44%_62%_at_50%_38%,rgba(249,231,196,0.22)_0%,transparent_80%)]"
                    }`}
                  />

                  {/* Top-left draped deep-maroon silk corner */}
                  {storyStep === 2 && <RoyalSilkCornerLeft />}

                  {stage === "invitation" && storyStep !== 2 && (
                    <div
                      ref={storyOverlayRef}
                      className="relative z-20 h-full w-full flex flex-col items-center justify-center text-center px-12 py-12"
                    >
                      <StoryBrushOverlay
                        step={storyStep}
                        metaRef={storyMetaRef}
                        hintRef={storyHintRef}
                        stageBoxRef={storyStageBoxRef}
                        quillRef={quillRef}
                        onSelectStep={(s) =>
                          transitionToStoryStep(s, s > storyStep ? "down" : "up")
                        }
                        wide
                      />
                    </div>
                  )}

                  {stage === "invitation" && storyStep === 2 && (
                    <div
                      ref={inviteContentRef}
                      className="relative z-20 h-full w-full flex flex-col items-center justify-center text-center px-6 pt-16 pb-12 md:px-8 md:pt-[70px] lg:px-10 lg:pt-[78px] lg:pb-16"
                    >
                      <InvitationContent
                        guestName={guestName}
                        logoFallback={logoFallback}
                        onLogoError={() => setLogoFallback(true)}
                        wide
                      />
                    </div>
                  )}
                </div>

                {/* Double-beveled carved gold border tracing the exact scalloped arch */}
                <RoyalArchBorderSvg />

                {/* Hanging swallowtail maroon ribbon pennant with gold </> laurel wreath */}
                {storyStep === 2 && <RoyalCodePennantRight />}

                {/* Protruding top-center circular Hackothsava crest crown medallion — lifted cleanly ABOVE kicker text! */}
                {storyStep === 2 && (
                  <div
                    data-reveal="crown"
                    className="pointer-events-none absolute -top-11 md:-top-12 lg:-top-14 left-1/2 -translate-x-1/2 z-30 will-change-transform"
                  >
                    <span
                      aria-hidden="true"
                      data-reveal="crown-glow"
                      className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(255,222,148,0.85)_0%,rgba(232,172,96,0.35)_52%,transparent_76%)] opacity-0"
                    />
                    <div className="relative h-[86px] w-[86px] md:h-[94px] md:w-[94px] lg:h-[108px] lg:w-[108px] rounded-full overflow-hidden ring-[3.5px] ring-[#EFC072] border-[3px] border-[#520607] bg-[#F7EAD2] shadow-[0_12px_26px_rgba(20,3,3,0.62)]">
                      {!logoFallback ? (
                        <img
                          src="/assets/logo.jpg"
                          alt="Hackothsava 2027 crest logo"
                          onError={() => setLogoFallback(true)}
                          className="w-full h-full object-cover scale-[1.08]"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-[#5C0607] text-[#FBEDD6] font-crest font-bold text-xs">
                          <span>HACK</span>
                          <span className="text-[#DEA975]">2027</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Bottom-center sculpted antique-gold 8-point compass rosette medallion */}
                <RoyalCompassMedallion />

                {/* Highlighted gold Notify Me CTA + quiet Share link tucked cleanly below the scroll (Story & Reseal removed!) */}
                {storyStep === 2 && (
                  <div
                    data-reveal="actions"
                    className="absolute -bottom-[54px] lg:-bottom-[58px] left-1/2 -translate-x-1/2 z-30 flex items-center gap-3 whitespace-nowrap"
                  >
                    <button
                      type="button"
                      onClick={onOpenNotify}
                      className="btn-notify-gold inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs lg:text-sm font-extrabold tracking-wide cursor-pointer"
                    >
                      <Bell className="w-4 h-4" strokeWidth={2.4} />
                      <span>Notify Me for Updates</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleShare}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#DEA975]/45 bg-[#360808]/80 px-3.5 py-2 text-xs font-bold text-[#F5DDB8] backdrop-blur-sm hover:border-[#F2CA82] hover:bg-[#5C0607] hover:text-white transition-colors"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>Share</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Thick carved Right vertical pole */}
              <div
                ref={rightRollerRef}
                aria-hidden="true"
                className="relative z-40 -ml-[14px] shrink-0 h-[106%] self-center will-change-transform"
                style={{ filter: "saturate(1.18) brightness(1.02)" }}
              >
                <ScrollRoller position="right" orientation="vertical" />
              </div>
            </div>
          </div>
        )}

        {/* ================= STATES 2 & 3: FULLY RESPONSIVE VERTICAL MOBILE SCROLL (< 768px) ================= */}
        {isUnrollingOrLater && !isDesktop && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center px-3 py-4 overflow-hidden">
            <div
              ref={mobileUnrollRef}
              style={{ opacity: stage === "unrolling" ? 0 : 1 }}
              className="relative w-[min(90vw,410px)] flex flex-col items-center justify-center"
            >
              <div
                ref={topRollerRef}
                aria-hidden="true"
                className="relative z-30 w-[109%] -mb-[10px] will-change-transform"
              >
                <ScrollRoller position="top" orientation="horizontal" />
              </div>

              <div
                ref={mobileSheetRef}
                style={{ clipPath: stage === "unrolling" ? "inset(50% 0px 50% 0px)" : "none" }}
                className="relative z-20 w-full min-h-[min(64dvh,520px)] max-h-[calc(100dvh-190px)] rounded-[2px] overflow-x-hidden overflow-y-auto overscroll-contain shadow-parchment border-x-2 border-[#B8834B]/70 bg-[#F7E5C4] flex flex-col justify-center"
              >
                <img
                  src="/assets/invitation-parchment.jpg"
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full object-cover object-bottom select-none pointer-events-none"
                />
                <div
                  aria-hidden="true"
                  className={`absolute inset-0 transition-opacity duration-500 ${
                    storyStep < 2
                      ? "bg-[radial-gradient(ellipse_92%_74%_at_50%_40%,rgba(249,235,208,0.88)_0%,rgba(246,227,194,0.52)_75%,transparent_100%)]"
                      : "bg-[radial-gradient(ellipse_88%_68%_at_50%_38%,rgba(250,234,202,0.72)_0%,rgba(247,228,194,0.22)_74%,transparent_100%)]"
                  }`}
                />

                {stage === "invitation" && storyStep !== 2 && (
                  <div
                    ref={storyOverlayRef}
                    className="relative z-20 flex flex-col items-center justify-center text-center px-5 pt-10 pb-24"
                  >
                    <StoryBrushOverlay
                      step={storyStep}
                      metaRef={storyMetaRef}
                      hintRef={storyHintRef}
                      stageBoxRef={storyStageBoxRef}
                      quillRef={quillRef}
                      onSelectStep={(s) =>
                        transitionToStoryStep(s, s > storyStep ? "down" : "up")
                      }
                      wide={false}
                    />
                  </div>
                )}

                {stage === "invitation" && storyStep === 2 && (
                  <div
                    ref={inviteContentRef}
                    className="relative z-20 flex flex-col items-center text-center px-4 pt-5 pb-24 xs:pb-28"
                  >
                    <InvitationContent
                      guestName={guestName}
                      logoFallback={logoFallback}
                      onLogoError={() => setLogoFallback(true)}
                      wide={false}
                    />
                  </div>
                )}
              </div>

              <div
                ref={bottomRollerRef}
                aria-hidden="true"
                className="relative z-30 w-[109%] -mt-[10px] will-change-transform"
              >
                <ScrollRoller position="bottom" orientation="horizontal" />
              </div>
            </div>

            {/* Mobile highlighted gold Notify Me + Share bar cleanly below bottom scroll roller */}
            {stage === "invitation" && storyStep === 2 && (
              <div
                data-reveal="actions"
                className="relative z-30 mt-3.5 flex items-center justify-center gap-2.5 px-2"
              >
                <button
                  type="button"
                  onClick={onOpenNotify}
                  className="btn-notify-gold inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-extrabold tracking-wide cursor-pointer"
                >
                  <Bell className="w-3.5 h-3.5" strokeWidth={2.4} />
                  <span>Notify Me</span>
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#DEA975]/45 bg-[#360808]/85 px-3.5 py-2 text-xs font-bold text-[#F5DDB8] backdrop-blur-sm"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Share</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* State 4 Vertical Scroll-Curl Cylinder sweeping right -> left */}
      <div
        ref={curlCylinderRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-y-0 left-0 z-50 w-16 sm:w-28 curl-cylinder opacity-0 will-change-transform"
      >
        <div className="h-full w-full paper-grain-overlay opacity-80" />
        <div className="absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-[#593319]/60 to-transparent" />
        <div className="absolute inset-y-0 right-0 w-2 bg-gradient-to-l from-[#3D1D0B]/70 to-transparent" />
      </div>
    </div>
  );
}

/** Splits text safely by words -> individual character spans so words never split mid-line */
function BrushWriteLine({
  text,
  lineNum,
  className,
}: {
  text: string;
  lineNum: "1" | "2";
  className: string;
}) {
  const words = text.split(" ");
  return (
    <p className={className} aria-label={text}>
      {words.map((word, wIdx) => (
        <span key={`${lineNum}-w-${wIdx}`} className="inline-flex whitespace-nowrap">
          {Array.from(word).map((ch, cIdx) => (
            <span
              key={`${lineNum}-${wIdx}-${cIdx}`}
              data-qline={lineNum}
              aria-hidden="true"
              className="inline-block will-change-transform"
            >
              {ch}
            </span>
          ))}
          {wIdx < words.length - 1 && (
            <span data-qline={lineNum} aria-hidden="true" className="inline-block w-[0.28em]">
              {" "}
            </span>
          )}
        </span>
      ))}
    </p>
  );
}

/** Live feather-quill nib riding along the exact character currently being written */
function WritingQuillIcon() {
  return (
    <div className="relative -translate-x-[3px] -translate-y-[36px]">
      {/* Tiny wet amber-gold ink glow right at the writing tip */}
      <span
        aria-hidden="true"
        className="block absolute left-[1px] bottom-[-2px] h-2.5 w-2.5 rounded-full bg-[#E5A952] blur-[3px] opacity-85"
      />
      <svg
        viewBox="0 0 42 42"
        className="w-9 h-9 sm:w-10 sm:h-10 drop-shadow-[0_6px_10px_rgba(38,14,6,0.38)]"
        fill="none"
        aria-hidden="true"
      >
        {/* Golden feather plume */}
        <path
          d="M36 4C27 5 18 11 12 20C9.5 23.8 8.5 27.5 8 30.5L11.5 31C14.5 30.5 18.2 29.5 22 27C31 21 37 12 36 4Z"
          fill="url(#quillFeather)"
          stroke="#4A210D"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
        {/* Central rachis shaft */}
        <path
          d="M33 7C24 14 15 24 6 36"
          stroke="#5A2811"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        {/* Metallic antique-gold writing nib */}
        <path
          d="M8.5 29.5L3 39L12.5 33.5L10.5 31.5L8.5 29.5Z"
          fill="#C98E43"
          stroke="#3D1708"
          strokeWidth="1"
          strokeLinejoin="round"
        />
        <circle cx="3.2" cy="38.8" r="1.3" fill="#4D0708" />
        <defs>
          <linearGradient id="quillFeather" x1="36" y1="4" x2="8" y2="31" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFF5DF" />
            <stop offset="45%" stopColor="#E6B97A" />
            <stop offset="100%" stopColor="#9A5328" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

/** Pure scroll-driven storytelling view with live on-the-spot quill writing */
function StoryBrushOverlay({
  step,
  metaRef,
  hintRef,
  stageBoxRef,
  quillRef,
  onSelectStep,
  wide,
}: {
  step: 0 | 1;
  metaRef: React.RefObject<HTMLDivElement | null>;
  hintRef: React.RefObject<HTMLDivElement | null>;
  stageBoxRef: React.RefObject<HTMLDivElement | null>;
  quillRef: React.RefObject<HTMLDivElement | null>;
  onSelectStep: (step: 0 | 1 | 2) => void;
  wide: boolean;
}) {
  const chapter = STORY_CHAPTERS[step];
  return (
    <div className="flex flex-col items-center max-w-3xl">
      <div ref={metaRef} className="flex flex-col items-center">
        <p className="text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.28em] text-[#8A3D05] mb-3.5">
          {chapter.eyebrow}
        </p>

        <div className="flex items-center justify-center gap-3 mb-5">
          <GoldFlourish className={wide ? "w-16 h-4" : "w-10 h-3"} />
          <Sparkles className="w-4 h-4 text-[#B57D45]" />
          <GoldFlourish flip className={wide ? "w-16 h-4" : "w-10 h-3"} />
        </div>
      </div>

      {/* Live writing stage where the quill coordinates track every character */}
      <div ref={stageBoxRef} className="relative flex flex-col items-center">
        {/* Animated floating quill nib */}
        <div
          ref={quillRef}
          aria-hidden="true"
          style={{ opacity: 0 }}
          className="pointer-events-none absolute top-0 left-0 z-30 will-change-transform"
        >
          <WritingQuillIcon />
        </div>

        <BrushWriteLine
          key={`c-${step}-l1`}
          text={chapter.line1}
          lineNum="1"
          className={`font-brush text-[#4D0708] leading-[1.3] text-balance drop-shadow-[0_1px_0_rgba(255,248,234,0.85)] ${
            wide ? "text-[2.1rem] lg:text-[2.6rem] max-w-2xl" : "text-[1.6rem] xs:text-[1.8rem]"
          }`}
        />

        <BrushWriteLine
          key={`c-${step}-l2`}
          text={chapter.line2}
          lineNum="2"
          className={`mt-4 font-brush text-[#205364] leading-[1.35] text-balance ${
            wide ? "text-[1.4rem] lg:text-[1.78rem] max-w-2xl" : "text-[1.12rem] xs:text-[1.28rem]"
          }`}
        />
      </div>

      {/* Quiet minimal progress indicators & scroll cue */}
      <div ref={hintRef} className="flex flex-col items-center">
        <div className="mt-8 flex items-center gap-2.5">
          {([0, 1, 2] as const).map((idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => onSelectStep(idx)}
              aria-label={idx < 2 ? `Story chapter ${idx + 1}` : "Reveal official invitation"}
              className={`h-2 rounded-full transition-all duration-300 ${
                idx === step
                  ? "w-8 bg-[#5C0607]"
                  : "w-2 bg-[#B57D45]/45 hover:bg-[#8A3D05]"
              }`}
            />
          ))}
        </div>

        <div className="mt-6 flex flex-col items-center gap-2 text-[#6F3E21]/85" aria-live="polite">
          <div className="relative h-8 w-5 rounded-full border-[1.5px] border-[#8A3D05]/55 flex items-start justify-center pt-1.5">
            <span className="h-1.5 w-1 rounded-full bg-[#5C0607] animate-scroll-bounce" />
          </div>
          <div className="flex items-center gap-1 text-xs font-bold tracking-[0.08em]">
            <span>{chapter.hint}</span>
            <ChevronDown className="w-3.5 h-3.5 animate-scroll-bounce" />
          </div>
        </div>
      </div>
    </div>
  );
}

function InvitationContent({
  guestName,
  logoFallback,
  onLogoError,
  wide,
}: {
  guestName: string | null;
  logoFallback: boolean;
  onLogoError: () => void;
  wide: boolean;
}) {
  return (
    <>
      {/* Crest emblem shown inline ONLY on mobile portrait (desktop renders protruding crown crest above arch!) */}
      {!wide && (
        <div data-reveal="crown" className="relative mb-1.5 will-change-transform">
          <div className="relative h-14 w-14 rounded-full overflow-hidden ring-2 ring-[#E8B46D] border-2 border-[#520607] bg-[#F7EAD2] shadow-md">
            {!logoFallback ? (
              <img
                src="/assets/logo.jpg"
                alt="Hackothsava 2027 crest logo"
                onError={onLogoError}
                className="w-full h-full object-cover scale-[1.08]"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-[#5C0607] text-[#FBEDD6] font-crest font-bold text-[10px]">
                <span>HACK</span>
                <span className="text-[#DEA975]">2027</span>
              </div>
            )}
          </div>
        </div>
      )}

      {guestName && (
        <p className={`font-brush text-[#8A3D05] mb-0.5 ${wide ? "text-base" : "text-sm"}`}>
          Dear {guestName},
        </p>
      )}

      {/* Gold diamond ruled kicker: ◆ A NATIONAL LEVEL HACKATHON ◆ */}
      <div data-reveal="kicker" className={`flex items-center justify-center gap-2.5 ${wide ? "mt-1" : ""}`}>
        <span aria-hidden="true" data-reveal="kicker-line" style={{ transformOrigin: "right center" }} className="hidden sm:inline-flex items-center">
          <span className="h-px w-8 lg:w-14 bg-gradient-to-r from-transparent to-[#C88E4A]" />
          <span className="h-1.5 w-1.5 rotate-45 border border-[#C88E4A] bg-[#F7EAD2] ml-1" />
        </span>
        <p
          className={`font-extrabold uppercase text-[#4B1A12] ${
            wide ? "text-[10px] md:text-[10.5px] lg:text-[13px] tracking-[0.18em] lg:tracking-[0.22em]" : "text-[9px] xs:text-[9.5px] tracking-[0.16em]"
          }`}
        >
          {EVENT_CONFIG.kicker}
        </p>
        <span aria-hidden="true" data-reveal="kicker-line" style={{ transformOrigin: "left center" }} className="hidden sm:inline-flex items-center">
          <span className="h-1.5 w-1.5 rotate-45 border border-[#C88E4A] bg-[#F7EAD2] mr-1" />
          <span className="h-px w-8 lg:w-14 bg-gradient-to-l from-transparent to-[#C88E4A]" />
        </span>
      </div>

      {/* Monumental HACKOTHSAVA 2027 display lockup with side swashes */}
      <div className="mt-0.5">
        <div className="flex items-center justify-center gap-2 lg:gap-3 overflow-hidden">
          {wide && (
            <div data-reveal="flourish-l" className="hidden lg:block will-change-transform opacity-85">
              <GoldFlourish className="w-16 h-4" />
            </div>
          )}
          <h1
            data-reveal="title"
            className={`font-display leading-[0.92] tracking-[0.015em] text-[#550809] will-change-transform ${
              wide ? "text-[2.5rem] md:text-[2.85rem] lg:text-[4.35rem]" : "text-[2.05rem] xs:text-[2.3rem]"
            }`}
            style={{
              textShadow: "0 1px 0 #F4CE86, 0 2px 0 #B67432, 0 4px 10px rgba(72, 18, 6, 0.25)",
            }}
          >
            <span className="inline-block">H</span>
            <span className="font-crest font-bold tracking-[0.055em] text-[0.76em] align-[0.05em]">
              ACKOTHSAVA
            </span>
          </h1>
          {wide && (
            <div data-reveal="flourish-r" className="hidden lg:block will-change-transform opacity-85">
              <GoldFlourish flip className="w-16 h-4" />
            </div>
          )}
        </div>
        <div className="-mt-1 flex items-center justify-center gap-2 lg:gap-3">
          <div data-reveal="flourish-l" className="will-change-transform">
            <GoldFlourish className={wide ? "w-16 lg:w-28 h-5" : "w-10 h-4"} />
          </div>
          <span
            data-reveal="year"
            className={`font-display leading-none text-[#550809] will-change-transform ${
              wide ? "text-[2.05rem] md:text-[2.3rem] lg:text-[3.4rem]" : "text-[1.75rem] xs:text-[2rem]"
            }`}
            style={{
              textShadow: "0 1px 0 #F4CE86, 0 2px 0 #B67432, 0 4px 10px rgba(72, 18, 6, 0.25)",
            }}
          >
            2027
          </span>
          <div data-reveal="flourish-r" className="will-change-transform">
            <GoldFlourish flip className={wide ? "w-16 lg:w-28 h-5" : "w-10 h-4"} />
          </div>
        </div>
      </div>

      {/* Italic tagline: Build • Solve • Innovate for Real Impact */}
      <p
        data-reveal="tagline"
        className={`font-crest italic font-bold text-[#3D140E] ${
          wide ? "mt-1.5 text-base lg:text-[1.28rem]" : "mt-1 text-xs"
        }`}
      >
        {EVENT_CONFIG.tagline}
      </p>

      {/* LARGE sculpted maroon & gold COMING SOON heraldic plaque */}
      <div className={wide ? "mt-3.5 lg:mt-4" : "mt-2.5"}>
        <ComingSoonBanner compact={!wide} />
      </div>

      {/* Clean Coming Soon announcement headline & warm subtitle */}
      <div className={`flex flex-col items-center ${wide ? "mt-2.5 lg:mt-4" : "mt-2"}`}>
        <p
          data-reveal="announce"
          className={`font-extrabold text-[#36100B] leading-snug text-balance ${
            wide ? "text-sm md:text-[0.95rem] lg:text-[1.25rem]" : "text-xs xs:text-[13px] max-w-[270px]"
          }`}
        >
          The official website for Hackothsava 2027 is on its way!
        </p>
        <p
          data-reveal="subtitle"
          className={`font-semibold text-[#5B3222] leading-relaxed ${
            wide ? "mt-0.5 text-xs md:text-[0.82rem] lg:text-[0.98rem]" : "mt-0.5 text-[11px]"
          }`}
        >
          Stay tuned for updates, registration, challenges, and more.
        </p>
      </div>

      {/* 4 warm frosted parchment feature preview tiles matching reference exactly */}
      <div className={`w-full flex justify-center ${wide ? "mt-4 lg:mt-5" : "mt-3"}`}>
        <ComingSoonFeatureTiles compact={!wide} />
      </div>
    </>
  );
}

function SealSurface() {
  return (
    <div className="relative w-full h-full">
      <img
        src="/assets/wax-seal-embossed.jpg"
        alt=""
        className="w-full h-full object-cover select-none pointer-events-none"
        style={{
          clipPath: "url(#waxSealOrganicClip)",
          WebkitClipPath: "url(#waxSealOrganicClip)",
        }}
      />
    </div>
  );
}

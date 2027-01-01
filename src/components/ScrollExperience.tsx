"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import {
  ArrowRight,
  Bell,
  ChevronDown,
  ChevronUp,
  Film,
  IdCard,
  Share2,
  Sparkles,
} from "lucide-react";
import { EVENT_CONFIG } from "@/lib/eventConfig";
import { GLIMPSE_ASSETS, GLIMPSE_PHOTOS } from "@/lib/glimpseConfig";
import { INTRO_CONFIG } from "@/lib/introConfig";
import {
  playScrollOpenChime,
  playSealTap,
  unlockSharedAudio,
} from "@/lib/sound";
import { GoldFlourish } from "./OrnamentalSvg";
import { ScrollRoller } from "./ScrollRoller";
import { MaroonEtchingBackdrop } from "./MaroonEtchingBackdrop";
import { CinematicIntro } from "./CinematicIntro";
import { CountdownTimer } from "./CountdownTimer";
import { GlimpseView } from "./GlimpseView";
import {
  ComingSoonBanner,
  ComingSoonFeatureTiles,
  ROYAL_ARCH_PATH_D,
  RoyalArchBorderSvg,
  RoyalCodePennantRight,
  RoyalCompassMedallion,
  RoyalSilkCornerLeft,
} from "./RoyalScrollFrame";

export type ExperienceStage =
  | "sealed"
  | "unrolling"
  | "invitation"
  | "entering"
  | "done";

// Only preload the exact artwork files actively rendered on the current device
const CORE_PRELOAD_ASSETS = [
  "/assets/maroon-backdrop.jpg",
  "/assets/scroll-closed.jpg",
  "/assets/wax-seal-embossed.jpg",
  "/assets/parchment-texture.jpg",
  "/assets/logo.png",
  "/assets/smvitm-logo.png",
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
  {
    dx: "-145px",
    dy: "-85px",
    rot: "-240deg",
    dur: "1.25s",
    color: "#DEA975",
    size: 7,
    round: true,
  },
  {
    dx: "138px",
    dy: "-92px",
    rot: "260deg",
    dur: "1.35s",
    color: "#F2C98A",
    size: 8,
    round: false,
  },
  {
    dx: "-168px",
    dy: "40px",
    rot: "-310deg",
    dur: "1.45s",
    color: "#D47A2A",
    size: 9,
    round: false,
  },
  {
    dx: "162px",
    dy: "55px",
    rot: "300deg",
    dur: "1.4s",
    color: "#E8B46D",
    size: 6,
    round: true,
  },
  {
    dx: "-92px",
    dy: "-140px",
    rot: "-190deg",
    dur: "1.2s",
    color: "#F7DCAA",
    size: 6,
    round: true,
  },
  {
    dx: "96px",
    dy: "-135px",
    rot: "220deg",
    dur: "1.3s",
    color: "#C95A22",
    size: 8,
    round: false,
  },
  {
    dx: "-120px",
    dy: "152px",
    rot: "-340deg",
    dur: "1.55s",
    color: "#DEA975",
    size: 9,
    round: false,
  },
  {
    dx: "118px",
    dy: "160px",
    rot: "350deg",
    dur: "1.5s",
    color: "#F0C994",
    size: 7,
    round: true,
  },
  {
    dx: "-48px",
    dy: "184px",
    rot: "-260deg",
    dur: "1.6s",
    color: "#D98A3C",
    size: 8,
    round: false,
  },
  {
    dx: "56px",
    dy: "178px",
    rot: "275deg",
    dur: "1.55s",
    color: "#E5B982",
    size: 6,
    round: true,
  },
  {
    dx: "-192px",
    dy: "-20px",
    rot: "-290deg",
    dur: "1.4s",
    color: "#F2D29B",
    size: 7,
    round: false,
  },
  {
    dx: "186px",
    dy: "-15px",
    rot: "295deg",
    dur: "1.45s",
    color: "#CC6E2B",
    size: 8,
    round: false,
  },
  {
    dx: "-35px",
    dy: "-154px",
    rot: "-180deg",
    dur: "1.15s",
    color: "#FBE5B7",
    size: 5,
    round: true,
  },
  {
    dx: "42px",
    dy: "-158px",
    rot: "200deg",
    dur: "1.25s",
    color: "#DEA975",
    size: 6,
    round: true,
  },
  {
    dx: "-82px",
    dy: "102px",
    rot: "-210deg",
    dur: "1.35s",
    color: "#E8A254",
    size: 7,
    round: false,
  },
  {
    dx: "88px",
    dy: "110px",
    rot: "235deg",
    dur: "1.38s",
    color: "#F2C98A",
    size: 5,
    round: true,
  },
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
  const [, setLoadProgress] = useState(0);
  const [introResolved, setIntroResolved] = useState(false);
  const [showIntro, setShowIntro] = useState(false);
  const [preloaderDone, setPreloaderDone] = useState(false);
  const [showPetals, setShowPetals] = useState(false);
  const [logoFallback, setLogoFallback] = useState(false);
  const [csBgFallback, setCsBgFallback] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const [isWideGlimpse, setIsWideGlimpse] = useState(false);
  const [hasDropped, setHasDropped] = useState(false);
  const [glimpseState, setGlimpseState] = useState<
    "idle" | "closing" | "loading" | "open" | "returning"
  >("idle");
  const [glimpseLoadedMap, setGlimpseLoadedMap] = useState<
    Record<string, boolean>
  >({});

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

  // Glimpse view scroll & transition refs
  const glimpseContentRef = useRef<HTMLDivElement | null>(null);
  const glimpseLeftRollerRef = useRef<HTMLDivElement | null>(null);
  const glimpseRightRollerRef = useRef<HTMLDivElement | null>(null);
  const glimpseDesktopSheetRef = useRef<HTMLDivElement | null>(null);
  const glimpseMobileSheetRef = useRef<HTMLDivElement | null>(null);
  const glimpseTopRollerRef = useRef<HTMLDivElement | null>(null);
  const glimpseBottomRollerRef = useRef<HTMLDivElement | null>(null);
  const glimpseTlRef = useRef<gsap.core.Timeline | null>(null);
  const glimpsePreloadedRef = useRef<Promise<void> | null>(null);

  const curlLayerRef = useRef<HTMLDivElement | null>(null);
  const curlCylinderRef = useRef<HTMLDivElement | null>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const dropTlRef = useRef<gsap.core.Timeline | null>(null);
  const quillTlRef = useRef<gsap.core.Timeline | null>(null);
  const decodedCacheRef = useRef<HTMLImageElement[]>([]);
  const wheelLockRef = useRef(false);
  const touchStartYRef = useRef<number | null>(null);

  // Play the 21s Cinematic Theatre Intro once per browser session (use ?intro=1 to replay)
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const forceIntro = params.get("intro") === "1";
      const forceOpen = params.get("open") === "1";
      const seen =
        window.sessionStorage.getItem(INTRO_CONFIG.sessionKey) === "1";
      if (!forceIntro && (seen || forceOpen)) {
        setShowIntro(false);
        setPreloaderDone(true);
      } else {
        setShowIntro(true);
      }
    } catch {
      setShowIntro(false);
      setPreloaderDone(true);
    } finally {
      setIntroResolved(true);
    }
  }, []);

  // Responsive checks: horizontal Coming Soon scroll (>= 768px & >= 520px tall so rotated phones stay readable!)
  // & 16:9 Glimpse canvas (>= 1024px)
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px) and (min-height: 520px)");
    const mqWide = window.matchMedia("(min-width: 1024px)");
    const sync = () => {
      setIsDesktop(mq.matches);
      setIsWideGlimpse(mqWide.matches);
    };
    sync();
    mq.addEventListener("change", sync);
    mqWide.addEventListener("change", sync);
    return () => {
      mq.removeEventListener("change", sync);
      mqWide.removeEventListener("change", sync);
    };
  }, []);

  // Real production asset loader: preloads & GPU-decodes ALL artwork (Sealed, Chapters, Coming Soon,
  // Glimpse backdrop, sepia etchings, AND all 5 film-strip photos!) right during RoyalPreloader so
  // clicking Glimpse later opens instantaneously with zero lag or missing images on any device.
  useEffect(() => {
    let cancelled = false;
    const localAssets = [
      ...CORE_PRELOAD_ASSETS,
      "/assets/coming-soon-backdrop.jpg",
      "/assets/invitation-parchment.jpg",
      GLIMPSE_ASSETS.backdrop,
      GLIMPSE_ASSETS.templeSketch,
      GLIMPSE_ASSETS.lighthouseSketch,
    ];
    if (!comingSoonOnly) {
      localAssets.push(
        "/assets/hero-backdrop.jpg",
        "/assets/wave-border.jpg",
        "/assets/card-weather.jpg",
        "/assets/card-rural.jpg",
        "/assets/card-career.jpg",
      );
    }

    const total = localAssets.length + GLIMPSE_PHOTOS.length + 1; // +1 for webfonts
    let completed = 0;

    const bump = () => {
      completed += 1;
      if (!cancelled) setLoadProgress(Math.min(1, completed / total));
    };

    const loadWithRetry = (
      src: string,
      photoId?: string,
      attempt = 0,
    ): Promise<void> =>
      new Promise<void>((resolve) => {
        const img = new window.Image();
        img.decoding = "async";
        img.onload = () => {
          decodedCacheRef.current.push(img);
          if (photoId && !cancelled) {
            setGlimpseLoadedMap((prev) => ({ ...prev, [photoId]: true }));
          }
          if (typeof img.decode === "function") {
            img
              .decode()
              .catch(() => {})
              .finally(() => {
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
              loadWithRetry(src, photoId, attempt + 1).then(resolve);
            }, 350);
          } else {
            if (photoId && !cancelled) {
              setGlimpseLoadedMap((prev) => ({ ...prev, [photoId]: false }));
            }
            bump();
            resolve();
          }
        };
        img.src =
          attempt === 0 || src.startsWith("http")
            ? src
            : `${src}?retry=${attempt}`;
      });

    // Generous 14s safety unlock for very slow mobile networks
    const safety = window.setTimeout(() => {
      if (!cancelled) {
        setLoadProgress(1);
        setAssetsReady(true);
      }
    }, 14000);

    const imageLoads = [
      ...localAssets.map((src) => loadWithRetry(src)),
      ...GLIMPSE_PHOTOS.map((item) => loadWithRetry(item.src, item.id)),
    ];

    const fontsLoad = (
      typeof document !== "undefined" && document.fonts
        ? document.fonts.ready.catch(() => {})
        : Promise.resolve()
    ).then(bump);

    const allDone = Promise.all([...imageLoads, fontsLoad]).then(() => {
      window.clearTimeout(safety);
      if (!cancelled) {
        setLoadProgress(1);
        setAssetsReady(true);
      }
    });

    // Mark Glimpse assets as already preloading/loaded via the initial loading screen
    glimpsePreloadedRef.current = allDone;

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
      glimpseTlRef.current?.kill();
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
      if (sealedWrapRef.current)
        gsap.set(sealedWrapRef.current, {
          opacity: 1,
          y: 0,
          rotation: 0,
          scale: 1,
        });
      if (dropShadowRef.current)
        gsap.set(dropShadowRef.current, {
          opacity: 0.72,
          scaleX: 1,
          scaleY: 1,
        });
      if (sealPromptRef.current)
        gsap.set(sealPromptRef.current, { opacity: 1, y: 0 });
      return;
    }

    dropTlRef.current?.kill();
    const tl = gsap.timeline({ onComplete: () => setHasDropped(true) });
    dropTlRef.current = tl;

    gsap.set(sealedWrapRef.current, {
      y: "-72vh",
      scale: 0.88,
      rotation: -5,
      opacity: 1,
    });
    gsap.set(dropShadowRef.current, { opacity: 0, scaleX: 0.45, scaleY: 0.4 });
    gsap.set(sealPromptRef.current, { opacity: 0, y: 14 });

    tl.to(
      sealedWrapRef.current,
      {
        y: "14px",
        scale: 1.025,
        rotation: 1.6,
        duration: 0.72,
        ease: "power3.in",
      },
      0.12,
    )
      .to(
        dropShadowRef.current,
        {
          opacity: 0.88,
          scaleX: 1.08,
          scaleY: 1.05,
          duration: 0.72,
          ease: "power3.in",
        },
        0.12,
      )
      .to(sealedWrapRef.current, {
        y: "-10px",
        scale: 0.99,
        rotation: -0.9,
        duration: 0.24,
        ease: "power2.out",
      })
      .to(
        dropShadowRef.current,
        { opacity: 0.62, scaleX: 0.94, duration: 0.24, ease: "power2.out" },
        "<",
      )
      .to(sealedWrapRef.current, {
        y: "0px",
        scale: 1,
        rotation: 0,
        duration: 0.36,
        ease: "elastic.out(1, 0.55)",
      })
      .to(
        dropShadowRef.current,
        { opacity: 0.78, scaleX: 1, duration: 0.36, ease: "power2.out" },
        "<",
      )
      .to(
        sealPromptRef.current,
        { opacity: 1, y: 0, duration: 0.55, ease: "power2.out" },
        "-=0.22",
      );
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
        if (inviteContentRef.current)
          gsap.set(inviteContentRef.current, { opacity: 1 });
        gsap.set("[data-reveal]", {
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          scaleX: 1,
          scaleY: 1,
          rotation: 0,
          rotationX: 0,
          clipPath: "none",
        });
        return;
      }

      // Signature modern theatrical GSAP reveal choreography (~2.0s) — each piece has unique physical motion!
      const ctx = gsap.context(() => {
        const tl = gsap.timeline({ defaults: { clearProps: "willChange" } });

        const crown = rootRef.current?.querySelector("[data-reveal='crown']");
        const crownGlow = rootRef.current?.querySelector(
          "[data-reveal='crown-glow']",
        );
        const pennant = rootRef.current?.querySelector(
          "[data-reveal='pennant']",
        );
        const silk = rootRef.current?.querySelector("[data-reveal='silk']");
        const medallion = rootRef.current?.querySelector(
          "[data-reveal='medallion']",
        );
        const kicker = rootRef.current?.querySelector("[data-reveal='kicker']");
        const kickerLines = rootRef.current?.querySelectorAll(
          "[data-reveal='kicker-line']",
        );
        const title = rootRef.current?.querySelector("[data-reveal='title']");
        const year = rootRef.current?.querySelector("[data-reveal='year']");
        const flourishL = rootRef.current?.querySelectorAll(
          "[data-reveal='flourish-l']",
        );
        const flourishR = rootRef.current?.querySelectorAll(
          "[data-reveal='flourish-r']",
        );
        const tagline = rootRef.current?.querySelector(
          "[data-reveal='tagline']",
        );
        const banner = rootRef.current?.querySelector("[data-reveal='banner']");
        const countdownBadges = rootRef.current?.querySelectorAll(
          "[data-reveal='countdown-badge']",
        );
        const announce = rootRef.current?.querySelector(
          "[data-reveal='announce']",
        );
        const subtitle = rootRef.current?.querySelector(
          "[data-reveal='subtitle']",
        );
        const featureTiles = rootRef.current?.querySelectorAll(
          "[data-reveal='feature-tile']",
        );
        const outerActions = rootRef.current?.querySelectorAll(
          "[data-reveal='actions'] > button",
        );

        if (inviteContentRef.current)
          gsap.set(inviteContentRef.current, { opacity: 1 });

        // 1. Crown crest stamps straight down into dead-center cupola dome (no xPercent collision!)
        if (crown) {
          tl.fromTo(
            crown,
            { y: -48, scale: 0.62, opacity: 0 },
            {
              y: 0,
              scale: 1,
              opacity: 1,
              duration: 0.62,
              ease: "back.out(1.75)",
            },
            0.0,
          );
        }
        if (crownGlow) {
          tl.fromTo(
            crownGlow,
            { scale: 0.65, opacity: 0.85 },
            { scale: 1.9, opacity: 0, duration: 0.85, ease: "power2.out" },
            0.22,
          );
        }

        // 2. Top-left silk drape sweeps open + top-right </> pennant unfurls & sways like heavy cloth
        if (silk) {
          tl.fromTo(
            silk,
            { clipPath: "inset(0% 100% 100% 0%)", opacity: 0 },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              opacity: 1,
              duration: 0.65,
              ease: "power3.out",
            },
            0.08,
          );
        }
        if (pennant) {
          tl.fromTo(
            pennant,
            { scaleY: 0, rotation: -6, opacity: 0 },
            {
              scaleY: 1,
              rotation: 0,
              opacity: 1,
              duration: 0.68,
              ease: "power3.out",
            },
            0.12,
          )
            .to(
              pennant,
              { rotation: 3.2, duration: 0.28, ease: "sine.inOut" },
              0.72,
            )
            .to(
              pennant,
              { rotation: -1.4, duration: 0.26, ease: "sine.inOut" },
              1.0,
            )
            .to(
              pennant,
              { rotation: 0, duration: 0.24, ease: "sine.out" },
              1.26,
            );
        }

        // 3. Bottom compass medallion spins & locks in place dead-center (flex-centered wrapper!)
        if (medallion) {
          tl.fromTo(
            medallion,
            { rotation: -180, scale: 0.25, opacity: 0 },
            {
              rotation: 0,
              scale: 1,
              opacity: 1,
              duration: 0.72,
              ease: "back.out(1.6)",
            },
            0.14,
          );
        }

        // 4. Editorial typography: kicker hairlines draw out -> masked title rises -> 2027 stamps & flourishes draw outward
        if (kicker) {
          tl.fromTo(
            kicker,
            { opacity: 0, y: 10 },
            { opacity: 1, y: 0, duration: 0.42, ease: "power2.out" },
            0.22,
          );
        }
        if (kickerLines?.length) {
          tl.fromTo(
            kickerLines,
            { scaleX: 0 },
            { scaleX: 1, duration: 0.55, ease: "power3.out" },
            0.28,
          );
        }
        if (title) {
          tl.fromTo(
            title,
            {
              clipPath: "inset(-22% -14% 100% -14%)",
              y: 26,
              scale: 0.96,
              opacity: 0,
            },
            {
              clipPath: "inset(-22% -14% -22% -14%)",
              y: 0,
              scale: 1,
              opacity: 1,
              duration: 0.68,
              ease: "power4.out",
              clearProps: "clipPath,willChange",
            },
            0.3,
          );
        }
        if (year) {
          tl.fromTo(
            year,
            { scale: 1.28, opacity: 0, y: 6 },
            { scale: 1, opacity: 1, y: 0, duration: 0.48, ease: "power3.out" },
            0.48,
          );
        }
        if (flourishL?.length) {
          tl.fromTo(
            flourishL,
            { clipPath: "inset(0% 0% 0% 100%)", opacity: 0 },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              opacity: 1,
              duration: 0.58,
              ease: "power2.out",
              clearProps: "clipPath,willChange",
            },
            0.54,
          );
        }
        if (flourishR?.length) {
          tl.fromTo(
            flourishR,
            { clipPath: "inset(0% 100% 0% 0%)", opacity: 0 },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              opacity: 1,
              duration: 0.58,
              ease: "power2.out",
              clearProps: "clipPath,willChange",
            },
            0.54,
          );
        }
        if (tagline) {
          tl.fromTo(
            tagline,
            { opacity: 0, y: 12 },
            { opacity: 1, y: 0, duration: 0.48, ease: "power2.out" },
            0.66,
          );
        }

        // 5. Pointed COMING SOON royal plaque unrolls horizontally from center
        if (banner) {
          tl.fromTo(
            banner,
            { clipPath: "inset(0% 50% 0% 50%)", scaleX: 0.88, opacity: 0 },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              scaleX: 1,
              opacity: 1,
              duration: 0.58,
              ease: "power3.out",
              clearProps: "clipPath,willChange",
            },
            0.78,
          );
        }

        // 5b. Doomsday-style ticking countdown plaques snap in crisp sequence
        if (countdownBadges?.length) {
          tl.fromTo(
            countdownBadges,
            { y: 12, scale: 0.9, opacity: 0 },
            {
              y: 0,
              scale: 1,
              opacity: 1,
              duration: 0.42,
              stagger: 0.06,
              ease: "back.out(1.45)",
            },
            0.92,
          );
        }

        // 6. Announcement headline, subtitle & 4 cream feature tiles cascade in with crisp 3D lift!
        if (announce) {
          tl.fromTo(
            announce,
            { opacity: 0, y: 14 },
            { opacity: 1, y: 0, duration: 0.46, ease: "power2.out" },
            0.98,
          );
        }
        if (subtitle) {
          tl.fromTo(
            subtitle,
            { opacity: 0, y: 10 },
            { opacity: 1, y: 0, duration: 0.42, ease: "power2.out" },
            1.1,
          );
        }
        if (featureTiles?.length) {
          const isMobileTiles =
            !window.matchMedia("(min-width: 768px)").matches;
          tl.fromTo(
            featureTiles,
            isMobileTiles
              ? { y: 14, scale: 0.92, opacity: 0 }
              : { rotationX: -48, y: 18, scale: 0.88, opacity: 0 },
            {
              ...(isMobileTiles ? {} : { rotationX: 0 }),
              y: 0,
              scale: 1,
              opacity: 1,
              duration: isMobileTiles ? 0.42 : 0.54,
              stagger: 0.065,
              ease: "back.out(1.4)",
            },
            isMobileTiles ? 1.12 : 1.22,
          );
        }
        if (outerActions?.length) {
          tl.fromTo(
            outerActions,
            { opacity: 0, y: 10 },
            {
              opacity: 1,
              y: 0,
              duration: 0.4,
              stagger: 0.06,
              ease: "power2.out",
            },
            1.58,
          );
        }
      }, rootRef);
      return () => ctx.revert();
    }

    const stageBox = storyStageBoxRef.current;
    const quill = quillRef.current;
    if (!stageBox) return;

    const line1Chars = Array.from(
      stageBox.querySelectorAll<HTMLElement>("[data-qline='1']"),
    );
    const line2Chars = Array.from(
      stageBox.querySelectorAll<HTMLElement>("[data-qline='2']"),
    );

    if (prefersReduced) {
      gsap.set([storyMetaRef.current, storyHintRef.current], {
        opacity: 1,
        y: 0,
      });
      gsap.set([...line1Chars, ...line2Chars], {
        opacity: 1,
        y: 0,
        scale: 1,
        rotation: 0,
        clipPath: "none",
      });
      if (quill) gsap.set(quill, { opacity: 0 });
      return;
    }

    const ctx = gsap.context(() => {
      // Batch-read all character rects BEFORE any GSAP writes to eliminate forced layout thrashing!
      const boxRect = stageBox.getBoundingClientRect();
      const measureChar = (el: HTMLElement) => {
        const r = el.getBoundingClientRect();
        return {
          x: r.left - boxRect.left + r.width * 0.75,
          y: r.top - boxRect.top + r.height * 0.76,
        };
      };
      const line1Positions = line1Chars.map(measureChar);
      const line2Positions = line2Chars.map(measureChar);

      gsap.set(storyMetaRef.current, { opacity: 0, y: -8 });
      gsap.set(storyHintRef.current, { opacity: 0, y: 8 });
      gsap.set([...line1Chars, ...line2Chars], {
        opacity: 0,
        y: 4,
        scale: 0.84,
        rotation: -4,
      });

      const tl = gsap.timeline();
      quillTlRef.current = tl;

      tl.to(
        storyMetaRef.current,
        { opacity: 1, y: 0, duration: 0.42, ease: "power2.out" },
        0,
      );

      const startPos = line1Positions[0];
      if (quill && startPos) {
        gsap.set(quill, {
          x: startPos.x - 18,
          y: startPos.y - 26,
          opacity: 0,
          rotation: -18,
        });
        tl.to(
          quill,
          {
            x: startPos.x - 6,
            y: startPos.y,
            opacity: 1,
            rotation: -10,
            duration: 0.28,
            ease: "power2.out",
          },
          0.18,
        );
      }

      // Write Line 1 letter by letter (GPU-only transform + opacity, zero per-char clipPath!)
      let cursorTime = 0.44;
      line1Chars.forEach((charEl, idx) => {
        const ch = charEl.textContent || "";
        const stepDur =
          ch === " " ? 0.022 : ch === "," || ch === "." ? 0.085 : 0.044;

        tl.to(
          charEl,
          {
            opacity: 1,
            y: 0,
            scale: 1,
            rotation: 0,
            duration: 0.16,
            ease: "power2.out",
          },
          cursorTime,
        );

        if (quill && ch !== " ") {
          const p = line1Positions[idx];
          tl.to(
            quill,
            {
              x: p.x,
              y: p.y + (idx % 2 === 0 ? -1.5 : 1.5),
              rotation: idx % 3 === 0 ? -14 : idx % 3 === 1 ? -8 : -11,
              duration: stepDur,
              ease: "none",
            },
            cursorTime,
          );
        }

        cursorTime += stepDur;
      });

      // Lift quill gracefully between Line 1 and Line 2
      cursorTime += 0.2;
      const start2 = line2Positions[0];
      if (quill && start2) {
        tl.to(
          quill,
          { y: "-=18", rotation: -22, duration: 0.12, ease: "power1.out" },
          cursorTime - 0.18,
        );
        tl.to(
          quill,
          {
            x: start2.x - 6,
            y: start2.y,
            rotation: -10,
            duration: 0.26,
            ease: "power2.inOut",
          },
          cursorTime - 0.06,
        );
        cursorTime += 0.22;
      }

      // Write Line 2 live on the spot
      line2Chars.forEach((charEl, idx) => {
        const ch = charEl.textContent || "";
        const stepDur =
          ch === " " ? 0.018 : ch === "·" || ch === "." ? 0.07 : 0.035;

        tl.to(
          charEl,
          {
            opacity: 1,
            y: 0,
            scale: 1,
            rotation: 0,
            duration: 0.14,
            ease: "power2.out",
          },
          cursorTime,
        );

        if (quill && ch !== " ") {
          const p = line2Positions[idx];
          tl.to(
            quill,
            {
              x: p.x,
              y: p.y + (idx % 2 === 0 ? -1.2 : 1.2),
              rotation: idx % 3 === 0 ? -13 : idx % 3 === 1 ? -7 : -10,
              duration: stepDur,
              ease: "none",
            },
            cursorTime,
          );
        }

        cursorTime += stepDur;
      });

      // Lift quill softly off parchment & fade out + reveal quiet scroll cue
      if (quill) {
        tl.to(
          quill,
          {
            x: "+=26",
            y: "-=34",
            rotation: -28,
            opacity: 0,
            duration: 0.48,
            ease: "power2.in",
          },
          cursorTime + 0.08,
        );
      }
      tl.to(
        storyHintRef.current,
        { opacity: 1, y: 0, duration: 0.45, ease: "power2.out" },
        cursorTime - 0.12,
      );
    }, rootRef);

    return () => ctx.revert();
  }, [stage, storyStep]);

  // Keep open scroll unlocked (clipPath: none!) so protruding crown crest & bottom medallion never clip
  useEffect(() => {
    if (stage !== "invitation") return;
    if (isDesktop && desktopSheetRef.current) {
      desktopSheetRef.current.style.clipPath = "none";
      if (leftRollerRef.current)
        leftRollerRef.current.style.transform = "translate3d(0px, 0px, 0px)";
      if (rightRollerRef.current)
        rightRollerRef.current.style.transform = "translate3d(0px, 0px, 0px)";
    } else if (!isDesktop && mobileSheetRef.current) {
      mobileSheetRef.current.style.clipPath = "none";
      if (topRollerRef.current)
        topRollerRef.current.style.transform = "translate3d(0px, 0px, 0px)";
      if (bottomRollerRef.current)
        bottomRollerRef.current.style.transform = "translate3d(0px, 0px, 0px)";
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

    unlockSharedAudio();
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
        const useDesktop = window.matchMedia(
          "(min-width: 768px) and (min-height: 520px)",
        ).matches;
        const sheet = useDesktop
          ? desktopSheetRef.current
          : mobileSheetRef.current;
        const unrollWrap = useDesktop
          ? desktopUnrollRef.current
          : mobileUnrollRef.current;
        const rollerA = useDesktop
          ? leftRollerRef.current
          : topRollerRef.current;
        const rollerB = useDesktop
          ? rightRollerRef.current
          : bottomRollerRef.current;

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
            {
              xPercent: -50,
              yPercent: -50,
              scale: 0.89,
              duration: 0.16,
              ease: "power2.in",
            },
            0,
          );
        }

        // Release petals & chime as wax pops off
        tl.call(
          () => {
            setShowPetals(true);
            if (soundEnabled) playScrollOpenChime();
          },
          undefined,
          0.16,
        );

        // 2. Wax seal pops OUT toward camera, cracks cleanly down the middle & tumbles down!
        if (sealLeftRef.current) {
          tl.to(
            sealLeftRef.current,
            {
              x: -18,
              y: -22,
              scale: 1.16,
              rotation: -12,
              duration: 0.16,
              ease: "power2.out",
            },
            0.16,
          ).to(
            sealLeftRef.current,
            {
              x: -92,
              y: 230,
              scale: 0.9,
              rotation: -48,
              opacity: 0,
              duration: 0.44,
              ease: "power2.in",
            },
            0.32,
          );
        }
        if (sealRightRef.current) {
          tl.to(
            sealRightRef.current,
            {
              x: 18,
              y: -20,
              scale: 1.16,
              rotation: 14,
              duration: 0.16,
              ease: "power2.out",
            },
            0.16,
          ).to(
            sealRightRef.current,
            {
              x: 96,
              y: 245,
              scale: 0.9,
              rotation: 52,
              opacity: 0,
              duration: 0.46,
              ease: "power2.in",
            },
            0.32,
          );
        }
        if (sealPromptRef.current) {
          tl.to(
            sealPromptRef.current,
            { opacity: 0, y: 12, duration: 0.2 },
            0.16,
          );
        }
        if (dropShadowRef.current) {
          tl.to(
            dropShadowRef.current,
            { opacity: 0, scaleX: 0.5, duration: 0.34, ease: "power2.out" },
            0.38,
          );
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
              0.42,
            );
          }

          // 4. Seamless velvet crossfade AT exact vertical 90° angle directly into the twin thick vertical poles!
          tl.to(
            unrollWrap,
            { opacity: 1, duration: 0.22, ease: "power1.inOut" },
            1.02,
          );
          if (sealedWrapRef.current) {
            tl.to(
              sealedWrapRef.current,
              { opacity: 0, duration: 0.22, ease: "power1.inOut" },
              1.02,
            );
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
            1.14,
          );
        } else {
          // Mobile: scroll stays horizontal, subtle lift -> crossfades straight into twin thick horizontal poles -> opens vertically
          if (sealedWrapRef.current) {
            tl.to(
              sealedWrapRef.current,
              { scale: 1.06, duration: 0.3, ease: "power2.out" },
              0.4,
            );
          }
          tl.to(
            unrollWrap,
            { opacity: 1, duration: 0.22, ease: "power1.inOut" },
            0.62,
          );
          if (sealedWrapRef.current) {
            tl.to(
              sealedWrapRef.current,
              { opacity: 0, duration: 0.22, ease: "power1.inOut" },
              0.62,
            );
          }
          tl.to(
            proxy,
            {
              p: 1,
              duration: 1.25,
              ease: "power3.inOut",
              onUpdate: () => applyProgress(proxy.p),
            },
            0.76,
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
        tl.to(
          curlCylinderRef.current,
          { x: -cylW - 24, duration: 1.15, ease: "power3.inOut" },
          0,
        );
        tl.to(
          curlLayerRef.current,
          {
            clipPath: "inset(0% 100% 0% 0%)",
            duration: 1.15,
            ease: "power3.inOut",
          },
          0,
        );
      } else {
        tl.to(rootRef.current, {
          opacity: 0,
          duration: 0.65,
          ease: "power2.inOut",
        });
      }
    }, rootRef);

    return () => ctx.revert();
  }, [stage, soundEnabled, setStage, onComplete]);

  // Smooth scroll-driven ink-lift exit -> next live-written chapter
  const transitionToStoryStep = useCallback(
    (target: 0 | 1 | 2, direction: "down" | "up" = "down") => {
      if (
        stage !== "invitation" ||
        wheelLockRef.current ||
        target === storyStep
      )
        return;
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
      const targets = [
        storyMetaRef.current,
        storyStageBoxRef.current,
        storyHintRef.current,
      ].filter(Boolean);

      if (quillRef.current)
        gsap.to(quillRef.current, { opacity: 0, duration: 0.16 });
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
    [stage, storyStep],
  );

  const advanceStory = useCallback(() => {
    if (
      stage !== "invitation" ||
      wheelLockRef.current ||
      glimpseState !== "idle"
    )
      return;
    if (storyStep === 0) {
      unlockSharedAudio();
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
  }, [
    stage,
    storyStep,
    glimpseState,
    soundEnabled,
    comingSoonOnly,
    transitionToStoryStep,
    handleEnterSite,
  ]);

  const retreatStory = useCallback(() => {
    if (
      stage !== "invitation" ||
      wheelLockRef.current ||
      storyStep === 0 ||
      glimpseState !== "idle"
    )
      return;
    transitionToStoryStep(storyStep === 2 ? 1 : 0, "up");
  }, [stage, storyStep, glimpseState, transitionToStoryStep]);

  // Preload & decode Glimpse backdrop + all 5 film-strip photos once (cached strongly in memory)
  const preloadGlimpseAssets = useCallback((): Promise<void> => {
    if (glimpsePreloadedRef.current) return glimpsePreloadedRef.current;

    const loadImg = (src: string, photoId?: string): Promise<void> =>
      new Promise<void>((resolve) => {
        const img = new window.Image();
        img.decoding = "async";
        img.onload = () => {
          decodedCacheRef.current.push(img);
          if (photoId) {
            setGlimpseLoadedMap((prev) => ({ ...prev, [photoId]: true }));
          }
          if (typeof img.decode === "function") {
            img
              .decode()
              .catch(() => {})
              .finally(() => resolve());
          } else {
            resolve();
          }
        };
        img.onerror = () => {
          if (photoId) {
            setGlimpseLoadedMap((prev) => ({ ...prev, [photoId]: false }));
          }
          resolve();
        };
        img.src = src;
      });

    const p = Promise.race([
      Promise.all([
        loadImg(GLIMPSE_ASSETS.backdrop),
        loadImg("/assets/coming-soon-backdrop.jpg"),
        loadImg(GLIMPSE_ASSETS.parchment),
        loadImg(GLIMPSE_ASSETS.logo),
        loadImg(GLIMPSE_ASSETS.templeSketch),
        loadImg(GLIMPSE_ASSETS.lighthouseSketch),
        ...GLIMPSE_PHOTOS.map((item) => loadImg(item.src, item.id)),
      ]).then(() => undefined),
      new Promise<void>((resolve) => window.setTimeout(resolve, 7000)),
    ]);

    glimpsePreloadedRef.current = p;
    return p;
  }, []);

  // Roll Coming Soon scroll SHUT -> wait for Glimpse assets -> unroll Glimpse scroll OPEN!
  const handleOpenGlimpse = useCallback(() => {
    if (stage !== "invitation" || storyStep !== 2 || glimpseState !== "idle")
      return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    unlockSharedAudio();
    if (soundEnabled) playSealTap();
    const preloadPromise = preloadGlimpseAssets();

    if (prefersReduced) {
      preloadPromise.then(() => {
        setGlimpseState("open");
        window.requestAnimationFrame(() => {
          if (glimpseContentRef.current)
            gsap.set(glimpseContentRef.current, { opacity: 1 });
          if (glimpseDesktopSheetRef.current)
            glimpseDesktopSheetRef.current.style.clipPath = "none";
          if (glimpseMobileSheetRef.current)
            glimpseMobileSheetRef.current.style.clipPath = "none";
        });
      });
      return;
    }

    glimpseTlRef.current?.kill();
    setGlimpseState("closing");

    const useDesktop = window.matchMedia(
      "(min-width: 768px) and (min-height: 520px)",
    ).matches;
    const sheet = useDesktop ? desktopSheetRef.current : mobileSheetRef.current;
    const rollerA = useDesktop ? leftRollerRef.current : topRollerRef.current;
    const rollerB = useDesktop
      ? rightRollerRef.current
      : bottomRollerRef.current;
    const outerParts = Array.from(
      rootRef.current?.querySelectorAll<HTMLElement>(
        "[data-reveal='crown'], [data-reveal='medallion'], [data-reveal='actions']",
      ) || [],
    );

    const finishCloseAndOpenGlimpse = () => {
      setGlimpseState("loading");
      const closedAt = performance.now();

      preloadPromise.then(() => {
        const waitMs = Math.max(0, 120 - (performance.now() - closedAt));
        window.setTimeout(() => {
          if (soundEnabled) playScrollOpenChime();
          setGlimpseState("open");

          window.requestAnimationFrame(() => {
            window.requestAnimationFrame(() => {
              const wideGlimpse = window.matchMedia(
                "(min-width: 1024px)",
              ).matches;
              const gContent = glimpseContentRef.current;
              const gSheet = wideGlimpse
                ? glimpseDesktopSheetRef.current
                : glimpseMobileSheetRef.current;
              const gRollerA = wideGlimpse
                ? glimpseLeftRollerRef.current
                : glimpseTopRollerRef.current;
              const gRollerB = wideGlimpse
                ? glimpseRightRollerRef.current
                : glimpseBottomRollerRef.current;

              if (!gContent || !gSheet || !gRollerA || !gRollerB) return;

              gsap.set(gContent, { opacity: 0 });
              gSheet.style.willChange = "clip-path";
              const openTl = gsap.timeline({
                onComplete: () => {
                  gSheet.style.clipPath = "none";
                  gSheet.style.willChange = "auto";
                  gRollerA.style.transform = "translate3d(0px, 0px, 0px)";
                  gRollerB.style.transform = "translate3d(0px, 0px, 0px)";
                },
              });
              glimpseTlRef.current = openTl;

              // Helper for buttery GPU-only staggered entrance overlapping the scroll unroll
              const addGlimpseStagger = (
                tl: gsap.core.Timeline,
                baseTime: number,
              ) => {
                const scopeEl = rootRef.current;
                if (!scopeEl) return;

                const controls = scopeEl.querySelector(
                  "[data-g-reveal='controls']",
                );
                const gLogo = scopeEl.querySelector("[data-g-reveal='logo']");
                const gHeaders = scopeEl.querySelectorAll(
                  "[data-g-reveal='header']",
                );
                const gPlaque = scopeEl.querySelector(
                  "[data-g-reveal='plaque']",
                );
                const gLower = scopeEl.querySelectorAll(
                  "[data-g-reveal='lower']",
                );
                const gCards = scopeEl.querySelectorAll(
                  "[data-g-reveal='card']",
                );

                if (controls) {
                  tl.fromTo(
                    controls,
                    { opacity: 0, y: -12 },
                    {
                      opacity: 1,
                      y: 0,
                      duration: 0.42,
                      ease: "power2.out",
                      clearProps: "transform,willChange",
                    },
                    baseTime,
                  );
                }
                if (gLogo) {
                  tl.fromTo(
                    gLogo,
                    { opacity: 0, y: -18, scale: 0.76 },
                    {
                      opacity: 1,
                      y: 0,
                      scale: 1,
                      duration: 0.56,
                      ease: "back.out(1.6)",
                      clearProps: "transform,willChange",
                    },
                    baseTime + 0.06,
                  );
                }
                if (gHeaders.length) {
                  tl.fromTo(
                    gHeaders,
                    { opacity: 0, y: 12 },
                    {
                      opacity: 1,
                      y: 0,
                      duration: 0.42,
                      stagger: 0.06,
                      ease: "power2.out",
                      clearProps: "transform,willChange",
                    },
                    baseTime + 0.14,
                  );
                }
                if (gPlaque) {
                  tl.fromTo(
                    gPlaque,
                    { opacity: 0, scaleX: 0.88, scaleY: 0.96 },
                    {
                      opacity: 1,
                      scaleX: 1,
                      scaleY: 1,
                      duration: 0.48,
                      ease: "power3.out",
                      clearProps: "transform,willChange",
                    },
                    baseTime + 0.24,
                  );
                }
                if (gLower.length) {
                  tl.fromTo(
                    gLower,
                    { opacity: 0, y: 12 },
                    {
                      opacity: 1,
                      y: 0,
                      duration: 0.4,
                      stagger: 0.06,
                      ease: "power2.out",
                      clearProps: "transform,willChange",
                    },
                    baseTime + 0.34,
                  );
                }
                if (gCards.length) {
                  tl.fromTo(
                    gCards,
                    { opacity: 0, y: 16, scale: 0.92 },
                    {
                      opacity: 1,
                      y: 0,
                      scale: 1,
                      duration: 0.44,
                      stagger: 0.06,
                      ease: "back.out(1.45)",
                      clearProps: "transform,willChange",
                    },
                    baseTime + 0.42,
                  );
                }
              };

              if (wideGlimpse) {
                const w =
                  gSheet.getBoundingClientRect().width || window.innerWidth;
                const rollerTravel = w * 0.386;
                const applyOpen = (p: number) => {
                  const tx = rollerTravel * (1 - p);
                  const clipEdge = w * (0.114 + 0.386 * (1 - p));
                  gRollerA.style.transform = `translate3d(${tx}px, 0px, 0px)`;
                  gRollerB.style.transform = `translate3d(${-tx}px, 0px, 0px)`;
                  gSheet.style.clipPath = `inset(0px ${clipEdge}px 0px ${clipEdge}px)`;
                };
                applyOpen(0);
                const proxy = { p: 0 };
                openTl
                  .to(
                    gContent,
                    { opacity: 1, duration: 0.24, ease: "power2.out" },
                    0,
                  )
                  .to(
                    proxy,
                    {
                      p: 1,
                      duration: 0.78,
                      ease: "power3.out",
                      onUpdate: () => applyOpen(proxy.p),
                    },
                    0.04,
                  );
                addGlimpseStagger(openTl, 0.24);
              } else {
                const halfH = Math.max(gSheet.offsetHeight / 2, 160);
                const applyOpenMobile = (p: number) => {
                  const inset = Math.max(0, halfH * (1 - p));
                  gRollerA.style.transform = `translate3d(0px, ${inset}px, 0px)`;
                  gRollerB.style.transform = `translate3d(0px, ${-inset}px, 0px)`;
                  gSheet.style.clipPath = `inset(${inset}px 0px ${inset}px 0px)`;
                };
                applyOpenMobile(0);
                gsap.set([gRollerA, gRollerB], { opacity: 1 });
                const proxy = { p: 0 };
                openTl
                  .to(
                    gContent,
                    { opacity: 1, duration: 0.26, ease: "power2.out" },
                    0,
                  )
                  .to(
                    proxy,
                    {
                      p: 1,
                      duration: 0.88,
                      ease: "power3.inOut",
                      onUpdate: () => applyOpenMobile(proxy.p),
                    },
                    0.06,
                  )
                  .to(
                    [gRollerA, gRollerB],
                    { opacity: 0, duration: 0.26, ease: "power2.out" },
                    0.82,
                  );
                addGlimpseStagger(openTl, 0.3);
              }
            });
          });
        }, waitMs);
      });
    };

    if (!sheet || !rollerA || !rollerB) {
      finishCloseAndOpenGlimpse();
      return;
    }

    const halfSpan = useDesktop
      ? Math.max(sheet.offsetWidth / 2, 220)
      : Math.max(sheet.offsetHeight / 2, 180);

    const applyClose = (p: number) => {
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

    const proxy = { p: 1 };
    const tl = gsap.timeline({ onComplete: finishCloseAndOpenGlimpse });
    glimpseTlRef.current = tl;

    if (inviteContentRef.current) {
      tl.to(
        inviteContentRef.current,
        { opacity: 0, duration: 0.22, ease: "power2.in" },
        0,
      );
    }
    if (outerParts.length) {
      tl.to(outerParts, { opacity: 0, duration: 0.2, ease: "power2.in" }, 0);
    }
    tl.to(
      proxy,
      {
        p: 0,
        duration: 0.72,
        ease: "power3.inOut",
        onUpdate: () => applyClose(proxy.p),
      },
      0.1,
    );
  }, [stage, storyStep, glimpseState, soundEnabled, preloadGlimpseAssets]);

  // Reverse choreography: roll Glimpse scroll SHUT -> unroll Coming Soon scroll back OPEN!
  const handleCloseGlimpse = useCallback(() => {
    if (glimpseState !== "open") return;
    unlockSharedAudio();
    if (soundEnabled) playSealTap();

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const reopenComingSoon = () => {
      setGlimpseState("returning");
      const useDesktop = window.matchMedia(
        "(min-width: 768px) and (min-height: 520px)",
      ).matches;
      const sheet = useDesktop
        ? desktopSheetRef.current
        : mobileSheetRef.current;
      const rollerA = useDesktop ? leftRollerRef.current : topRollerRef.current;
      const rollerB = useDesktop
        ? rightRollerRef.current
        : bottomRollerRef.current;
      const outerParts = Array.from(
        rootRef.current?.querySelectorAll<HTMLElement>(
          "[data-reveal='crown'], [data-reveal='medallion'], [data-reveal='actions']",
        ) || [],
      );

      if (prefersReduced || !sheet || !rollerA || !rollerB) {
        if (sheet) sheet.style.clipPath = "none";
        if (rollerA) rollerA.style.transform = "translate3d(0px, 0px, 0px)";
        if (rollerB) rollerB.style.transform = "translate3d(0px, 0px, 0px)";
        if (inviteContentRef.current)
          gsap.set(inviteContentRef.current, { opacity: 1 });
        if (outerParts.length) gsap.set(outerParts, { opacity: 1 });
        setGlimpseState("idle");
        return;
      }

      const halfSpan = useDesktop
        ? Math.max(sheet.offsetWidth / 2, 220)
        : Math.max(sheet.offsetHeight / 2, 180);

      const applyOpen = (p: number) => {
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

      const proxy = { p: 0 };
      const tl = gsap.timeline({
        onComplete: () => {
          sheet.style.clipPath = "none";
          rollerA.style.transform = "translate3d(0px, 0px, 0px)";
          rollerB.style.transform = "translate3d(0px, 0px, 0px)";
          setGlimpseState("idle");
        },
      });
      glimpseTlRef.current = tl;
      tl.to(
        proxy,
        {
          p: 1,
          duration: 0.84,
          ease: "power3.inOut",
          onUpdate: () => applyOpen(proxy.p),
        },
        0,
      );
      if (inviteContentRef.current) {
        tl.to(
          inviteContentRef.current,
          { opacity: 1, duration: 0.36, ease: "power2.out" },
          0.48,
        );
      }
      if (outerParts.length) {
        tl.to(
          outerParts,
          { opacity: 1, duration: 0.34, ease: "power2.out" },
          0.56,
        );
      }
    };

    if (prefersReduced) {
      reopenComingSoon();
      return;
    }

    glimpseTlRef.current?.kill();
    const wideGlimpse = window.matchMedia("(min-width: 1024px)").matches;
    const gContent = glimpseContentRef.current;
    const gSheet = wideGlimpse
      ? glimpseDesktopSheetRef.current
      : glimpseMobileSheetRef.current;
    const gRollerA = wideGlimpse
      ? glimpseLeftRollerRef.current
      : glimpseTopRollerRef.current;
    const gRollerB = wideGlimpse
      ? glimpseRightRollerRef.current
      : glimpseBottomRollerRef.current;

    if (!gContent || !gSheet || !gRollerA || !gRollerB) {
      reopenComingSoon();
      return;
    }

    const closeTl = gsap.timeline({ onComplete: reopenComingSoon });
    glimpseTlRef.current = closeTl;

    if (wideGlimpse) {
      const w = gSheet.getBoundingClientRect().width || window.innerWidth;
      const rollerTravel = w * 0.386;
      const applyCloseG = (p: number) => {
        const tx = rollerTravel * (1 - p);
        const clipEdge = w * (0.114 + 0.386 * (1 - p));
        gRollerA.style.transform = `translate3d(${tx}px, 0px, 0px)`;
        gRollerB.style.transform = `translate3d(${-tx}px, 0px, 0px)`;
        gSheet.style.clipPath = `inset(0px ${clipEdge}px 0px ${clipEdge}px)`;
      };
      const proxy = { p: 1 };
      closeTl
        .to(
          proxy,
          {
            p: 0,
            duration: 0.66,
            ease: "power3.inOut",
            onUpdate: () => applyCloseG(proxy.p),
          },
          0,
        )
        .to(gContent, { opacity: 0, duration: 0.24, ease: "power2.in" }, 0.46);
    } else {
      const halfH = Math.max(gSheet.offsetHeight / 2, 160);
      const applyCloseMobile = (p: number) => {
        const inset = Math.max(0, halfH * (1 - p));
        gRollerA.style.transform = `translate3d(0px, ${inset}px, 0px)`;
        gRollerB.style.transform = `translate3d(0px, ${-inset}px, 0px)`;
        gSheet.style.clipPath = `inset(${inset}px 0px ${inset}px 0px)`;
      };
      applyCloseMobile(1);
      gsap.set([gRollerA, gRollerB], { opacity: 1 });
      const proxy = { p: 1 };
      closeTl
        .to(
          proxy,
          {
            p: 0,
            duration: 0.62,
            ease: "power3.inOut",
            onUpdate: () => applyCloseMobile(proxy.p),
          },
          0,
        )
        .to(gContent, { opacity: 0, duration: 0.22, ease: "power2.in" }, 0.42);
    }
  }, [glimpseState, soundEnabled]);

  useEffect(() => {
    if (stage !== "invitation" || glimpseState !== "idle") return;
    const onWheel = (e: WheelEvent) => {
      if (e.deltaY > 18) advanceStory();
      else if (e.deltaY < -18) retreatStory();
    };
    const onTouchStart = (e: TouchEvent) => {
      touchStartYRef.current = e.touches[0]?.clientY ?? null;
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (touchStartYRef.current === null) return;
      const delta =
        touchStartYRef.current -
        (e.changedTouches[0]?.clientY ?? touchStartYRef.current);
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
  }, [stage, glimpseState, advanceStory, retreatStory]);

  const handleShare = () => {
    const url =
      typeof window !== "undefined"
        ? window.location.origin
        : EVENT_CONFIG.siteUrl;
    const text = `You are cordially invited to Hackotsava 2027 at SMVITM, Udupi! Unseal the invitation: ${url}`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer",
    );
  };

  if (stage === "done") return null;

  const isUnrollingOrLater =
    stage === "unrolling" || stage === "invitation" || stage === "entering";

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-40 overflow-hidden select-none"
      role="region"
      aria-label="Hackotsava 2027 Scroll Invitation"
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
        <div
          className="absolute inset-0 paper-grain-overlay opacity-45"
          aria-hidden="true"
        />
        {/* Crisp antique-gold Coastal Karnataka pen-and-ink etching backdrop (paused when Glimpse covers screen) */}
        <MaroonEtchingBackdrop
          showCompass={preloaderDone || stage !== "sealed"}
          paused={glimpseState === "open"}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[72vh] w-[88vw] max-w-5xl rounded-full bg-[radial-gradient(circle,rgba(222,169,117,0.1)_0%,rgba(138,61,5,0.03)_46%,transparent_72%)]"
        />

        {/* Host institution crest badge — top-left corner on tablet/desktop only (mobile renders SMVITM inline inside the scroll beside the Hackotsava crest) */}
        {preloaderDone && glimpseState !== "open" && (
          <div className="pointer-events-none hidden md:block fixed top-[max(0.875rem,env(safe-area-inset-top))] left-[max(1rem,env(safe-area-inset-left))] lg:top-[max(1rem,env(safe-area-inset-top))] lg:left-[max(1.25rem,env(safe-area-inset-left))] z-[35]">
            <div
              title="SMVITM, Udupi"
              className="pointer-events-auto flex h-[clamp(56px,6vw,78px)] w-[clamp(56px,6vw,78px)] items-center justify-center rounded-[clamp(12px,1.2vw,16px)] border-[1.5px] border-[#EAB874]/85 bg-[#FCEBC8]/95 p-[clamp(7px,0.7vw,10px)] shadow-[0_8px_22px_rgba(12,2,2,0.5),inset_0_1px_0_rgba(255,250,235,0.9)] transition-transform duration-300 hover:scale-105"
            >
              <img
                src="/assets/smvitm-logo.png"
                alt="SMVITM, Udupi"
                className="h-full w-full object-contain select-none"
              />
            </div>
          </div>
        )}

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

        {/* Dark veil for the single hydration frame before sessionStorage decides intro vs scroll */}
        {stage === "sealed" && !introResolved && (
          <div
            aria-hidden="true"
            className="fixed inset-0 z-[70] bg-[#160304]"
          />
        )}

        {/* Cinematic Movie-Theatre Intro (once per session, replaces loading screen, hands off seamlessly to sealed scroll!) */}
        {stage === "sealed" && introResolved && showIntro && (
          <CinematicIntro
            onRevealBehind={() => setPreloaderDone(true)}
            onComplete={() => {
              setPreloaderDone(true);
              setShowIntro(false);
            }}
          />
        )}

        {/* ================= STATE 1: SEALED SCROLL (falls in, scales boldly on phones, rotates 90° vertically on desktop!) ================= */}
        {(stage === "sealed" || stage === "unrolling") && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center px-2 sm:px-4 overflow-hidden pointer-events-none">
            <div className="relative w-full max-w-[780px] flex flex-col items-center">
              <div
                ref={sealedWrapRef}
                style={{
                  opacity: hasDropped ? 1 : 0,
                  transformOrigin: "50% 47%",
                }}
                className="relative w-full flex justify-center will-change-transform"
              >
                {/* Wider inner frame on mobile (~136% width -> fills ~92% phone screen cleanly because scroll sits inside middle 66% of 16:9 image!) */}
                <div
                  onClick={handleUnseal}
                  className={`relative w-[134%] sm:w-full shrink-0 aspect-[16/9] flex items-center justify-center ${
                    stage === "sealed" && assetsReady && hasDropped
                      ? "pointer-events-auto cursor-pointer"
                      : ""
                  }`}
                >
                  <img
                    src="/assets/scroll-closed.jpg"
                    alt="Rolled parchment invitation scroll tied with a golden cord"
                    className="w-full h-full object-contain select-none pointer-events-none brightness-[1.15] contrast-[1.1] saturate-[1.16]"
                    style={{
                      maskImage:
                        "radial-gradient(ellipse 66% 64% at 50% 50%, black 40%, transparent 80%)",
                      WebkitMaskImage:
                        "radial-gradient(ellipse 66% 64% at 50% 50%, black 40%, transparent 80%)",
                    }}
                  />

                  {/* Subtle expanding antique-gold ripple drawing the eye straight to the clickable red seal */}
                  {stage === "sealed" && hasDropped && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute left-1/2 top-[47%] -translate-x-1/2 -translate-y-1/2 w-[28.5%] sm:w-[26.5%] aspect-square flex items-center justify-center"
                    >
                      <span className="block w-full h-full rounded-full border border-[#F5CA82]/75 animate-seal-ripple" />
                    </div>
                  )}

                  <button
                    ref={sealBtnRef}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleUnseal();
                    }}
                    disabled={!assetsReady || !hasDropped || stage !== "sealed"}
                    aria-label="Click or tap the red seal to open the Hackotsava 2027 invitation"
                    className={`pointer-events-auto group absolute left-1/2 top-[47%] w-[28.5%] sm:w-[26.5%] aspect-square rounded-full focus-visible:outline-[#F2D8B3] cursor-pointer ${
                      stage === "sealed" && hasDropped
                        ? "animate-seal-pulse"
                        : ""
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
              className="mt-8 sm:mt-9 flex flex-col items-center gap-2 text-center pointer-events-auto"
            >
              <p className="text-[11px] uppercase tracking-[0.28em] text-[#DEA975]/90 font-bold leading-[1.35]">
                {guestName ? `For ${guestName}` : "Hackotsava 2027"}
              </p>
              <div className="flex items-center justify-center gap-2 sm:gap-3">
                <span aria-hidden="true" className="inline-flex items-center">
                  <span className="h-px w-5 xs:w-7 sm:w-10 bg-gradient-to-r from-transparent to-[#DEA975]/75" />
                  <span className="h-1.5 w-1.5 rotate-45 bg-[#DEA975]/90 ml-1" />
                </span>
                <button
                  type="button"
                  onClick={handleUnseal}
                  disabled={!assetsReady || !hasDropped || stage !== "sealed"}
                  className="animate-tap-hint inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#F0BC72]/80 bg-[#4A0B0A]/95 sm:bg-[#4A0B0A]/85 px-5 sm:px-6 py-2 text-xs sm:text-[13px] font-extrabold uppercase tracking-[0.16em] text-[#FFF1D6] leading-[1.3] shadow-[0_0_22px_rgba(232,168,78,0.28),0_8px_18px_rgba(12,2,2,0.55)] sm:backdrop-blur-[2px] hover:border-[#FFE7AD] hover:bg-[#6B1210] hover:text-white transition-[background-color,border-color,color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer disabled:opacity-60"
                >
                  <Sparkles
                    className="w-3.5 h-3.5 text-[#F4C878] shrink-0"
                    aria-hidden="true"
                  />
                  <span className="sm:hidden">Tap to Open</span>
                  <span className="hidden sm:inline">Click to Open</span>
                </button>
                <span aria-hidden="true" className="inline-flex items-center">
                  <span className="h-1.5 w-1.5 rotate-45 bg-[#DEA975]/90 mr-1" />
                  <span className="h-px w-5 xs:w-7 sm:w-10 bg-gradient-to-l from-transparent to-[#DEA975]/75" />
                </span>
              </div>
              <p className="inline-flex items-center gap-1 text-[11px] font-semibold tracking-[0.04em] leading-[1.4] text-[#F2D8B3]/85">
                <ChevronUp
                  className="w-3.5 h-3.5 text-[#EBB970] animate-scroll-bounce shrink-0"
                  aria-hidden="true"
                />
                <span className="sm:hidden">
                  Tap the red seal above to unseal
                </span>
                <span className="hidden sm:inline">
                  Click the red seal above · or press Enter
                </span>
              </p>
            </div>
          </div>
        )}

        {/* ================= STATES 2 & 3: SCALLOPED ROYAL TEMPLE-ARCH DESKTOP SCROLL (>= 768px & >= 520px tall) ================= */}
        {isUnrollingOrLater && isDesktop && (
          <div className="absolute inset-0 z-20 flex items-center justify-center px-6 pt-[clamp(52px,8dvh,76px)] pb-[clamp(72px,10.5dvh,84px)] md:px-10 lg:px-16 xl:px-24">
            <div
              ref={desktopUnrollRef}
              style={{ opacity: stage === "unrolling" ? 0 : 1 }}
              className="relative flex items-stretch justify-center w-full max-w-[1220px] h-[min(75dvh,640px)]"
            >
              {/* Thick carved Left vertical pole tucked flush against scalloped arch */}
              <div
                ref={leftRollerRef}
                aria-hidden="true"
                className="relative z-40 -mr-[18px] shrink-0 h-[104%] self-center will-change-transform"
              >
                <ScrollRoller position="left" orientation="vertical" />
              </div>

              {/* Static golden ambient aura behind scroll (NEVER on the clipPath-animated ref!) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-x-6 -inset-y-4 rounded-[36px] bg-[radial-gradient(ellipse_at_center,rgba(244,184,88,0.22)_0%,transparent_72%)]"
              />

              {/* Scalloped arch container (zero filter on clipPath-animated layer -> silky 60fps unroll/close!) */}
              <div
                ref={desktopSheetRef}
                style={{
                  clipPath:
                    stage === "unrolling" ? "inset(0px 50% 0px 50%)" : "none",
                }}
                className="relative z-20 flex-1 overflow-visible"
              >
                {/* Inner clipped radiant sunlit honey-parchment painting matching exact scalloped arch geometry */}
                <div
                  className="relative w-full h-full overflow-hidden bg-[#FCEBC8]"
                  style={{
                    clipPath: "url(#royalArchClip)",
                    WebkitClipPath: "url(#royalArchClip)",
                  }}
                >
                  {/* Seamless radiant sunlit honey-gold ceiling filling upper arch cupola behind crest */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-[16%] bg-[linear-gradient(180deg,#F5CF8B_0%,#FCE8BC_100%)]"
                  />

                  {/* Vivid warm-toned coastal artwork filling the entire arch cleanly (zero blank flat ceiling strip!) */}
                  <img
                    src={
                      csBgFallback
                        ? "/assets/hero-backdrop.jpg"
                        : "/assets/coming-soon-backdrop.jpg"
                    }
                    alt=""
                    aria-hidden="true"
                    onError={() => setCsBgFallback(true)}
                    className="absolute inset-0 w-full h-full object-cover object-bottom select-none pointer-events-none"
                    style={{
                      filter: "saturate(1.24) contrast(1.07) brightness(1.06)",
                    }}
                  />

                  {/* Crisp soft sunlit highlight (zero muddy/chalky washout!) */}
                  <div
                    aria-hidden="true"
                    className={`absolute inset-0 transition-opacity duration-500 ${
                      storyStep < 2
                        ? "bg-[radial-gradient(ellipse_62%_95%_at_50%_46%,rgba(255,239,204,0.72)_0%,rgba(250,224,174,0.44)_58%,rgba(245,216,162,0.1)_100%)]"
                        : "bg-[radial-gradient(ellipse_48%_60%_at_50%_38%,rgba(255,244,216,0.2)_0%,transparent_76%)]"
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
                          transitionToStoryStep(
                            s,
                            s > storyStep ? "down" : "up",
                          )
                        }
                        wide
                      />
                    </div>
                  )}

                  {stage === "invitation" && storyStep === 2 && (
                    <div
                      ref={inviteContentRef}
                      className="relative z-20 h-full w-full flex flex-col items-center justify-center text-center px-6 pt-[clamp(36px,6.2dvh,54px)] pb-[clamp(18px,3.6dvh,32px)] md:px-8 lg:px-10"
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

                {/* Protruding top-center circular Hackotsava crest crown medallion (flex-centered!) */}
                {storyStep === 2 && (
                  <div className="pointer-events-none absolute inset-x-0 -top-[42px] md:-top-[44px] lg:-top-[48px] z-30 flex justify-center">
                    <div
                      data-reveal="crown"
                      className="relative will-change-transform"
                    >
                      <span
                        aria-hidden="true"
                        data-reveal="crown-glow"
                        className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(255,222,148,0.85)_0%,rgba(232,172,96,0.35)_52%,transparent_76%)] opacity-0"
                      />
                      <div className="relative h-[80px] w-[80px] md:h-[86px] md:w-[86px] lg:h-[94px] lg:w-[94px] rounded-full overflow-hidden ring-[3.5px] ring-[#EFC072] border-[3px] border-[#520607] bg-[#F7EAD2] shadow-[0_12px_26px_rgba(20,3,3,0.62)]">
                        {!logoFallback ? (
                          <img
                            src="/assets/logo.png"
                            alt="Hackotsava 2027 crest logo"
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
                  </div>
                )}

                {/* Bottom-center sculpted antique-gold 8-point compass rosette medallion */}
                <RoyalCompassMedallion />

                {/* Action bar dropped cleanly BELOW the compass medallion (flex-centered — zero transform conflict!) */}
                {storyStep === 2 && (
                  <div className="pointer-events-none absolute inset-x-0 -bottom-[clamp(58px,7.8dvh,68px)] z-30 flex justify-center">
                    <div
                      data-reveal="actions"
                      className="pointer-events-auto flex items-center justify-center gap-2 lg:gap-3 whitespace-nowrap"
                    >
                    {!comingSoonOnly && (
                      <button
                        type="button"
                        onClick={handleEnterSite}
                        disabled={glimpseState !== "idle"}
                        className="btn-notify-gold inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs lg:text-sm font-extrabold tracking-wide cursor-pointer disabled:opacity-60"
                      >
                        <span>Enter Hackotsava</span>
                        <ArrowRight className="w-4 h-4" strokeWidth={2.5} />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={onOpenNotify}
                      className={
                        comingSoonOnly
                          ? "btn-notify-gold inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs lg:text-sm font-extrabold tracking-wide cursor-pointer"
                          : "inline-flex items-center gap-1.5 rounded-full border border-[#F0BC72]/75 bg-[#4C0B0A]/95 sm:bg-[#4C0B0A]/85 px-4 py-2 text-xs lg:text-sm font-bold text-[#FFE8BC] sm:backdrop-blur-sm shadow-[0_4px_14px_rgba(12,2,2,0.45)] hover:border-[#FFE7AD] hover:bg-[#6D1311] hover:text-white transition-colors cursor-pointer"
                      }
                    >
                      <Bell className="w-4 h-4" strokeWidth={2.4} />
                      <span>
                        {comingSoonOnly ? "Notify Me for Updates" : "Notify Me"}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={handleOpenGlimpse}
                      disabled={glimpseState !== "idle"}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#F0BC72]/75 bg-[#4C0B0A]/95 sm:bg-[#4C0B0A]/85 px-4 py-2 text-xs lg:text-sm font-bold text-[#FFE8BC] sm:backdrop-blur-sm shadow-[0_4px_14px_rgba(12,2,2,0.45)] hover:border-[#FFE7AD] hover:bg-[#6D1311] hover:text-white transition-colors cursor-pointer disabled:opacity-60"
                    >
                      <Film className="w-3.5 h-3.5 lg:w-4 lg:h-4 text-[#F4C878]" />
                      <span>Glimpse</span>
                    </button>
                    <Link
                      href="/id-card"
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#F0BC72]/75 bg-[#4C0B0A]/95 sm:bg-[#4C0B0A]/85 px-4 py-2 text-xs lg:text-sm font-bold text-[#FFE8BC] sm:backdrop-blur-sm shadow-[0_4px_14px_rgba(12,2,2,0.45)] hover:border-[#FFE7AD] hover:bg-[#6D1311] hover:text-white transition-colors"
                    >
                      <IdCard className="w-3.5 h-3.5 lg:w-4 lg:h-4 text-[#F4C878]" />
                      <span>ID Card</span>
                    </Link>
                    <button
                      type="button"
                      onClick={handleShare}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#DEA975]/45 bg-[#360808]/90 sm:bg-[#360808]/80 px-3.5 py-2 text-xs font-bold text-[#F5DDB8] sm:backdrop-blur-sm hover:border-[#F2CA82] hover:bg-[#5C0607] hover:text-white transition-colors"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>Share</span>
                    </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Thick carved Right vertical pole tucked flush against scalloped arch */}
              <div
                ref={rightRollerRef}
                aria-hidden="true"
                className="relative z-40 -ml-[18px] shrink-0 h-[104%] self-center will-change-transform"
              >
                <ScrollRoller position="right" orientation="vertical" />
              </div>
            </div>
          </div>
        )}

        {/* ================= STATES 2 & 3: FULLY RESPONSIVE VERTICAL MOBILE SCROLL (< 768px or short landscape) ================= */}
        {isUnrollingOrLater && !isDesktop && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center px-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] overflow-hidden">
            <div
              ref={mobileUnrollRef}
              style={{ opacity: stage === "unrolling" ? 0 : 1 }}
              className="relative w-[min(88vw,410px)] flex flex-col items-center justify-center"
            >
              <div
                ref={topRollerRef}
                aria-hidden="true"
                className="relative z-30 w-[106%] -mb-[10px] will-change-transform"
              >
                <ScrollRoller position="top" orientation="horizontal" />
              </div>

              <div
                ref={mobileSheetRef}
                style={{
                  clipPath:
                    stage === "unrolling" ? "inset(50% 0px 50% 0px)" : "none",
                }}
                className="relative z-20 w-full min-h-[min(52dvh,440px)] max-h-[calc(100dvh-146px)] rounded-[2px] overflow-x-hidden overflow-y-auto overscroll-contain thin-scroll shadow-[0_0_32px_rgba(244,184,88,0.22),0_20px_48px_rgba(12,2,2,0.72)] border-x-2 border-[#D99B52]/85 bg-[#FCEAC6] flex flex-col"
              >
                <img
                  src="/assets/invitation-parchment.jpg"
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full object-cover object-bottom select-none pointer-events-none brightness-[1.08] saturate-[1.22] contrast-[1.06]"
                />
                <div
                  aria-hidden="true"
                  className={`absolute inset-0 transition-opacity duration-500 ${
                    storyStep < 2
                      ? "bg-[radial-gradient(ellipse_92%_74%_at_50%_40%,rgba(255,238,202,0.68)_0%,rgba(250,224,174,0.34)_75%,transparent_100%)]"
                      : "bg-[radial-gradient(ellipse_88%_68%_at_50%_38%,rgba(255,240,206,0.4)_0%,rgba(250,224,174,0.12)_74%,transparent_100%)]"
                  }`}
                />

                {stage === "invitation" && storyStep !== 2 && (
                  <div
                    ref={storyOverlayRef}
                    className="relative z-20 my-auto flex flex-col items-center justify-center text-center px-5 pt-10 pb-20"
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
                    className="relative z-20 my-auto flex flex-col items-center text-center px-4 pt-6 pb-20 xs:pb-24"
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
                className="relative z-30 w-[106%] -mt-[10px] will-change-transform"
              >
                <ScrollRoller position="bottom" orientation="horizontal" />
              </div>
            </div>

            {/* Mobile action bar cleanly below bottom scroll roller */}
            {stage === "invitation" && storyStep === 2 && (
              <div
                data-reveal="actions"
                className="relative z-30 mt-3 flex flex-wrap items-center justify-center gap-2 px-1"
              >
                {!comingSoonOnly && (
                  <button
                    type="button"
                    onClick={handleEnterSite}
                    disabled={glimpseState !== "idle"}
                    className="btn-notify-gold inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[11px] xs:text-xs font-extrabold tracking-wide cursor-pointer whitespace-nowrap disabled:opacity-60"
                  >
                    <span>Enter Site</span>
                    <ArrowRight className="w-3.5 h-3.5" strokeWidth={2.5} />
                  </button>
                )}
                <button
                  type="button"
                  onClick={onOpenNotify}
                  className={
                    comingSoonOnly
                      ? "btn-notify-gold inline-flex items-center gap-1.5 rounded-full px-3.5 xs:px-4 py-2 text-[11px] xs:text-xs font-extrabold tracking-wide cursor-pointer whitespace-nowrap"
                      : "inline-flex items-center gap-1.5 rounded-full border border-[#F0BC72]/75 bg-[#4C0B0A]/95 sm:bg-[#4C0B0A]/90 px-3 xs:px-3.5 py-2 text-[11px] xs:text-xs font-bold text-[#FFE8BC] sm:backdrop-blur-sm shadow-[0_4px_12px_rgba(12,2,2,0.45)] cursor-pointer whitespace-nowrap"
                  }
                >
                  <Bell className="w-3.5 h-3.5" strokeWidth={2.4} />
                  <span>Notify Me</span>
                </button>
                <button
                  type="button"
                  onClick={handleOpenGlimpse}
                  disabled={glimpseState !== "idle"}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#F0BC72]/75 bg-[#4C0B0A]/95 sm:bg-[#4C0B0A]/90 px-3 xs:px-3.5 py-2 text-[11px] xs:text-xs font-bold text-[#FFE8BC] sm:backdrop-blur-sm shadow-[0_4px_12px_rgba(12,2,2,0.45)] cursor-pointer whitespace-nowrap disabled:opacity-60"
                >
                  <Film className="w-3.5 h-3.5 text-[#F4C878]" />
                  <span>Glimpse</span>
                </button>
                <Link
                  href="/id-card"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#F0BC72]/75 bg-[#4C0B0A]/95 sm:bg-[#4C0B0A]/90 px-3 xs:px-3.5 py-2 text-[11px] xs:text-xs font-bold text-[#FFE8BC] sm:backdrop-blur-sm shadow-[0_4px_12px_rgba(12,2,2,0.45)] whitespace-nowrap"
                >
                  <IdCard className="w-3.5 h-3.5 text-[#F4C878]" />
                  <span>ID Card</span>
                </Link>
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#DEA975]/45 bg-[#360808]/95 sm:bg-[#360808]/85 px-3 py-2 text-[11px] xs:text-xs font-bold text-[#F5DDB8] sm:backdrop-blur-sm whitespace-nowrap"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Share</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* Quiet golden status whisper displayed ONLY while scroll is closed awaiting Glimpse photos */}
        {glimpseState === "loading" && (
          <div
            role="status"
            aria-live="polite"
            className="pointer-events-none fixed left-1/2 top-[22%] sm:top-[18%] -translate-x-1/2 z-[65] flex items-center gap-2 rounded-full border border-[#F2C379]/55 bg-[#2D0506]/95 sm:bg-[#2D0506]/85 px-4 py-1.5 text-xs font-bold tracking-[0.08em] text-[#FDE9C4] sm:backdrop-blur-sm shadow-[0_6px_18px_rgba(10,1,1,0.6)]"
          >
            <span
              className="h-2 w-2 rounded-full bg-[#F5C675] animate-pulse"
              aria-hidden="true"
            />
            <span>Unrolling past editions…</span>
          </div>
        )}

        {/* Full-screen curved wavy parchment Past Editions Glimpse showcase */}
        {glimpseState === "open" && (
          <GlimpseView
            onBack={handleCloseGlimpse}
            onOpenNotify={onOpenNotify}
            loadedMap={glimpseLoadedMap}
            scrollContentRef={glimpseContentRef}
            leftRollerRef={glimpseLeftRollerRef}
            rightRollerRef={glimpseRightRollerRef}
            desktopSheetRef={glimpseDesktopSheetRef}
            mobileSheetRef={glimpseMobileSheetRef}
            topRollerRef={glimpseTopRollerRef}
            bottomRollerRef={glimpseBottomRollerRef}
            isDesktop={isWideGlimpse}
          />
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
        <span
          key={`${lineNum}-w-${wIdx}`}
          className="inline-flex whitespace-nowrap"
        >
          {Array.from(word).map((ch, cIdx) => (
            <span
              key={`${lineNum}-${wIdx}-${cIdx}`}
              data-qline={lineNum}
              aria-hidden="true"
              className="inline-block"
            >
              {ch}
            </span>
          ))}
          {wIdx < words.length - 1 && (
            <span
              data-qline={lineNum}
              aria-hidden="true"
              className="inline-block w-[0.28em]"
            >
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
          <linearGradient
            id="quillFeather"
            x1="36"
            y1="4"
            x2="8"
            y2="31"
            gradientUnits="userSpaceOnUse"
          >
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
        <p className="text-[11px] sm:text-xs font-extrabold uppercase leading-[1.4] tracking-[0.28em] text-[#8A3D05] mb-3">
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
          className={`font-brush text-[#4D0708] leading-[1.48] sm:leading-[1.4] py-0.5 text-balance drop-shadow-[0_1px_0_rgba(255,248,234,0.85)] ${
            wide
              ? "text-[2.1rem] lg:text-[2.6rem] max-w-2xl"
              : "text-[1.55rem] xs:text-[1.75rem]"
          }`}
        />

        <BrushWriteLine
          key={`c-${step}-l2`}
          text={chapter.line2}
          lineNum="2"
          className={`mt-3.5 font-brush text-[#205364] leading-[1.5] sm:leading-[1.42] py-0.5 text-balance ${
            wide
              ? "text-[1.4rem] lg:text-[1.78rem] max-w-2xl"
              : "text-[1.1rem] xs:text-[1.24rem]"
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
              aria-label={
                idx < 2
                  ? `Story chapter ${idx + 1}`
                  : "Reveal official invitation"
              }
              className={`h-2 rounded-full transition-all duration-300 ${
                idx === step
                  ? "w-8 bg-[#5C0607]"
                  : "w-2 bg-[#B57D45]/45 hover:bg-[#8A3D05]"
              }`}
            />
          ))}
        </div>

        <div
          className="mt-6 flex flex-col items-center gap-2 text-[#6F3E21]/85"
          aria-live="polite"
        >
          <div className="relative h-8 w-5 rounded-full border-[1.5px] border-[#8A3D05]/55 flex items-start justify-center pt-1.5">
            <span className="h-1.5 w-1 rounded-full bg-[#5C0607] animate-scroll-bounce" />
          </div>
          <div className="flex items-center gap-1 text-xs font-bold leading-[1.4] tracking-[0.08em]">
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
      {/* Crest emblem + SMVITM host logo shown side-by-side inline ONLY on mobile portrait (desktop renders protruding crown crest above arch + top-left SMVITM badge!) */}
      {!wide && (
        <div
          data-reveal="crown"
          className="relative mb-2 flex items-center justify-center gap-3.5 will-change-transform"
        >
          <img
            src="/assets/smvitm-logo.png"
            alt="SMVITM, Udupi"
            className="h-14 w-14 object-contain select-none"
          />
          <span
            aria-hidden="true"
            className="h-9 w-px bg-gradient-to-b from-transparent via-[#C88E4A] to-transparent"
          />
          <div className="relative h-14 w-14 rounded-full overflow-hidden ring-2 ring-[#E8B46D] border-2 border-[#520607] bg-[#F7EAD2] shadow-md">
            {!logoFallback ? (
              <img
                src="/assets/logo.png"
                alt="Hackotsava 2027 crest logo"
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
        <p
          className={`font-brush text-[#8A3D05] mb-0.5 ${wide ? "text-base" : "text-sm"}`}
        >
          Dear {guestName},
        </p>
      )}

      {/* Gold diamond ruled kicker: ◆ A NATIONAL LEVEL HACKATHON ◆ */}
      <div
        data-reveal="kicker"
        className={`flex items-center justify-center gap-2.5 ${wide ? "mt-1" : ""}`}
      >
        <span
          aria-hidden="true"
          data-reveal="kicker-line"
          style={{ transformOrigin: "right center" }}
          className="hidden sm:inline-flex items-center"
        >
          <span className="h-px w-8 lg:w-14 bg-gradient-to-r from-transparent to-[#C88E4A]" />
          <span className="h-1.5 w-1.5 rotate-45 border border-[#C88E4A] bg-[#F7EAD2] ml-1" />
        </span>
        <p
          className={`font-extrabold uppercase leading-[1.4] text-[#4B1A12] ${
            wide
              ? "text-[10px] md:text-[10.5px] lg:text-[13px] tracking-[0.18em] lg:tracking-[0.22em]"
              : "text-[9.5px] xs:text-[10px] tracking-[0.15em]"
          }`}
        >
          {EVENT_CONFIG.kicker}
        </p>
        <span
          aria-hidden="true"
          data-reveal="kicker-line"
          style={{ transformOrigin: "left center" }}
          className="hidden sm:inline-flex items-center"
        >
          <span className="h-1.5 w-1.5 rotate-45 border border-[#C88E4A] bg-[#F7EAD2] mr-1" />
          <span className="h-px w-8 lg:w-14 bg-gradient-to-l from-transparent to-[#C88E4A]" />
        </span>
      </div>

      {/* Monumental HACKOTSAVA 2027 display lockup with side swashes */}
      <div className="mt-0">
        <div className="flex items-center justify-center gap-2 lg:gap-3 overflow-visible px-2 py-0 sm:-my-1">
          {wide && (
            <div
              data-reveal="flourish-l"
              className="hidden lg:block will-change-transform opacity-85"
            >
              <GoldFlourish className="w-16 h-4" />
            </div>
          )}
          <h1
            data-reveal="title"
            className={`font-display leading-[1.15] sm:leading-[1.08] tracking-[0.015em] px-1.5 text-[#550809] will-change-transform ${
              wide
                ? "text-[clamp(2.2rem,min(4.2vw,6.8dvh),3.95rem)]"
                : "text-[1.78rem] xs:text-[2.2rem]"
            }`}
            style={{
              textShadow:
                "0 1px 0 #F4CE86, 0 2px 0 #B67432, 0 4px 10px rgba(72, 18, 6, 0.25)",
            }}
          >
            <span className="inline-block">H</span>
            <span className="font-crest font-bold tracking-[0.055em] text-[0.76em] align-[0.05em]">
              ACKOTSAVA
            </span>
          </h1>
          {wide && (
            <div
              data-reveal="flourish-r"
              className="hidden lg:block will-change-transform opacity-85"
            >
              <GoldFlourish flip className="w-16 h-4" />
            </div>
          )}
        </div>
        <div className="-mt-0.5 sm:-mt-1 flex items-center justify-center gap-2 lg:gap-3 overflow-visible">
          <div data-reveal="flourish-l" className="will-change-transform">
            <GoldFlourish className={wide ? "w-16 lg:w-28 h-4" : "w-10 h-4"} />
          </div>
          <span
            data-reveal="year"
            className={`font-display leading-[1.1] px-1 text-[#550809] will-change-transform ${
              wide
                ? "text-[clamp(1.75rem,min(3.2vw,5.2dvh),2.95rem)]"
                : "text-[1.58rem] xs:text-[1.95rem]"
            }`}
            style={{
              textShadow:
                "0 1px 0 #F4CE86, 0 2px 0 #B67432, 0 4px 10px rgba(72, 18, 6, 0.25)",
            }}
          >
            2027
          </span>
          <div data-reveal="flourish-r" className="will-change-transform">
            <GoldFlourish
              flip
              className={wide ? "w-16 lg:w-28 h-4" : "w-10 h-4"}
            />
          </div>
        </div>
      </div>

      {/* Italic tagline: Imagine • Create • Celebrate */}
      <p
        data-reveal="tagline"
        className={`font-crest italic font-bold leading-[1.28] px-1 text-[#3D140E] ${
          wide
            ? "mt-0.5 text-[clamp(13.5px,2.1dvh,1.2rem)]"
            : "mt-1 text-xs xs:text-[13px]"
        }`}
      >
        {EVENT_CONFIG.tagline}
      </p>

      {/* LARGE sculpted maroon & gold COMING SOON heraldic plaque */}
      <div className={wide ? "mt-[clamp(4px,1.1dvh,10px)]" : "mt-2"}>
        <ComingSoonBanner compact={!wide} />
      </div>

      {/* Live Doomsday-style numeric countdown timer (no dates shown, tick-tick-tick audio!) */}
      <div className={wide ? "mt-[clamp(5px,1.2dvh,10px)]" : "mt-2.5"}>
        <CountdownTimer variant="royal" compact={!wide} enableTickSound />
      </div>

      {/* Clean Coming Soon announcement headline & warm subtitle */}
      <div
        className={`flex flex-col items-center ${wide ? "mt-[clamp(5px,1.1dvh,10px)]" : "mt-2"}`}
      >
        <p
          data-reveal="announce"
          className={`font-extrabold text-[#36100B] leading-tight text-balance ${
            wide
              ? "text-[clamp(12px,min(1.3vw,1.95dvh),1.1rem)]"
              : "text-[11.5px] xs:text-[13px] max-w-[270px]"
          }`}
        >
          The official website for Hackotsava 2027 is on its way!
        </p>
        <p
          data-reveal="subtitle"
          className={`font-semibold text-[#5B3222] leading-snug ${
            wide
              ? "mt-0.5 text-[clamp(10.5px,min(1.1vw,1.65dvh),0.92rem)]"
              : "mt-0.5 text-[10px] xs:text-[10.5px]"
          }`}
        >
          Stay tuned for updates, registration, challenges, and more.
        </p>
      </div>

      {/* 4 warm frosted parchment feature preview tiles matching reference exactly */}
      <div
        className={`w-full flex justify-center ${wide ? "mt-[clamp(6px,1.3dvh,12px)]" : "mt-2.5"}`}
      >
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

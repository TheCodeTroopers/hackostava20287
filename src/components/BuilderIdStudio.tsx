"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import gsap from "gsap";
import {
  ArrowRight,
  Barcode,
  Bell,
  Box,
  Building2,
  Check,
  Code2,
  Copy,
  Download,
  Film,
  Linkedin,
  Loader2,
  MapPin,
  Menu,
  RefreshCw,
  RotateCw,
  Sparkles,
  UploadCloud,
  User,
  Users,
  X,
} from "lucide-react";
import {
  BADGE_FINISHES,
  BADGE_ROLES,
  BADGE_SKINS,
  BADGE_SKIN_LIST,
  BUILDER_ID_STORAGE_KEY,
  CITY_SUGGESTIONS,
  buildLinkedInPostText,
  generateBuilderId,
  type BadgeAnimationMode,
  type BadgeFinish,
  type BadgeOrientation,
  type BadgeSkinId,
  type BuilderProfile,
} from "@/lib/builderIdConfig";
import {
  encodeAnimatedBadgeGif,
  renderBadgeBack,
  renderBadgeFront,
  renderCombinedSheet,
  renderStrapDataUrl,
  triggerBlobDownload,
  triggerCanvasDownload,
} from "@/lib/badgeRenderer";
import { NotifyModal } from "./NotifyModal";

// Load WebGL Three.js Lanyard strictly on the client
const Lanyard = dynamic(() => import("./Lanyard"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center">
      <div className="flex flex-col items-center gap-2.5 text-[#F5B718]/80">
        <Loader2 className="h-6 w-6 animate-spin" />
        <span className="text-[11px] font-bold uppercase tracking-[0.18em]">
          Loading 3D Badge…
        </span>
      </div>
    </div>
  ),
});

type BadgeViewMode = "both" | "front" | "back";

const INITIAL_PROFILE: BuilderProfile = {
  name: "",
  role: "Builder (Participant)",
  college: "",
  location: "Udupi",
  photoDataUrl: null,
  photoZoom: 1.05,
  photoOffsetY: 0,
  builderId: "HTS27-000543",
};

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "About", href: "/" },
  { label: "Challenges", href: "/" },
  { label: "Timeline", href: "/" },
  { label: "Experience", href: "/" },
  { label: "Past Editions", href: "/" },
  { label: "Builder ID", href: "/id-card", active: true },
] as const;

export function BuilderIdStudio() {
  const [profile, setProfile] = useState<BuilderProfile>(INITIAL_PROFILE);
  const [skinId, setSkinId] = useState<BadgeSkinId>("coastal-maroon");
  const [orientation, setOrientation] = useState<BadgeOrientation>("portrait");
  const [finish, setFinish] = useState<BadgeFinish>("glossy");
  const [animationMode, setAnimationMode] = useState<BadgeAnimationMode>("float");
  const [badgeView, setBadgeView] = useState<BadgeViewMode>("both");
  const [flipSignal, setFlipSignal] = useState(0);

  const [frontUrl, setFrontUrl] = useState("");
  const [backUrl, setBackUrl] = useState("");
  const [strapUrl, setStrapUrl] = useState("");

  const [rendering, setRendering] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const [exportOpen, setExportOpen] = useState(false);
  const [linkedInOpen, setLinkedInOpen] = useState(false);
  const [notifyOpen, setNotifyOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [gifBusy, setGifBusy] = useState(false);
  const [gifPct, setGifPct] = useState(0);
  const [gifPreviewUrl, setGifPreviewUrl] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const frontCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const backCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const gifUrlRef = useRef<string | null>(null);
  const studioRef = useRef<HTMLDivElement | null>(null);

  // Full choreographed GSAP opening sequence + subtle living coastal motion
  useEffect(() => {
    const root = studioRef.current;
    if (!root) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "power3.out", duration: 0.72 },
        onComplete: () => {
          // Clear inline transforms on interactive elements so Tailwind hover/active scales stay crisp
          gsap.set(
            "[data-gsap='cta'], [data-gsap='swatch'], [data-gsap='anim-card'], [data-gsap='controls']",
            { clearProps: "transform,opacity" }
          );
        },
      });

      tl.from("[data-gsap='nav']", { y: -28, opacity: 0, duration: 0.5 }, 0)
        .from(
          "[data-gsap='nav-item']",
          { y: -12, opacity: 0, duration: 0.4, stagger: 0.04 },
          0.08
        )
        .from(
          "[data-gsap='art-left']",
          { x: -58, opacity: 0, duration: 0.85 },
          0.06
        )
        .from(
          "[data-gsap='art-right']",
          { x: 58, opacity: 0, duration: 0.85 },
          0.06
        )
        .from(
          "[data-gsap='hero-item']",
          { y: 22, opacity: 0, duration: 0.65, stagger: 0.07 },
          0.14
        )
        .from(
          "[data-gsap='chip']",
          { scale: 0.6, rotation: -12, opacity: 0, duration: 0.55, ease: "back.out(1.8)" },
          0.26
        )
        .from(
          "[data-gsap='badge-stage']",
          { y: -46, scale: 0.94, opacity: 0, duration: 0.88, ease: "power3.out" },
          0.2
        )
        .from(
          "[data-gsap='card-left']",
          { x: -32, y: 20, opacity: 0, duration: 0.72 },
          0.32
        )
        .from(
          "[data-gsap='card-right']",
          { x: 32, y: 20, opacity: 0, duration: 0.72 },
          0.34
        )
        .from(
          "[data-gsap='controls']",
          { y: 18, opacity: 0, duration: 0.55, ease: "back.out(1.5)" },
          0.46
        )
        .from(
          "[data-gsap='swatch']",
          { scale: 0.78, opacity: 0, duration: 0.4, stagger: 0.05, ease: "back.out(1.6)" },
          0.52
        )
        .from(
          "[data-gsap='anim-card']",
          { y: 12, scale: 0.9, opacity: 0, duration: 0.4, stagger: 0.05, ease: "back.out(1.5)" },
          0.58
        )
        .from(
          "[data-gsap='cta']",
          { y: 14, opacity: 0, duration: 0.45, stagger: 0.06 },
          0.66
        )
        .from(
          "[data-gsap='wave-left'], [data-gsap='wave-right']",
          { y: 28, opacity: 0, duration: 0.7 },
          0.52
        )
        .from(
          "[data-gsap='feature-bar']",
          { y: 24, opacity: 0, duration: 0.6 },
          0.68
        );

      // Subtle infinite ambient motion (GPU-only transform loops)
      gsap.to("[data-gsap='chip']", {
        y: -5,
        rotation: 3,
        duration: 2.6,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        delay: 0.9,
      });

      gsap.to("[data-gsap='badge-glow']", {
        scale: 1.08,
        opacity: 0.92,
        duration: 3.4,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });

      gsap.to("[data-gsap='wave-left']", {
        x: 10,
        y: -3,
        duration: 4.4,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        delay: 1.2,
      });

      gsap.to("[data-gsap='wave-right']", {
        x: -10,
        y: -3,
        duration: 4.8,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        delay: 1.2,
      });

      gsap.to("[data-gsap='btn-sheen']", {
        xPercent: 310,
        duration: 1.15,
        ease: "power2.inOut",
        repeat: -1,
        repeatDelay: 3.2,
        delay: 1.4,
      });
    }, root);

    return () => ctx.revert();
  }, []);

  // Crisp GSAP pop-in when Download or LinkedIn modal opens
  useEffect(() => {
    if (!exportOpen && !linkedInOpen) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const targets = document.querySelectorAll("[data-gsap='modal-card']");
    if (!targets.length) return;
    gsap.fromTo(
      targets,
      { scale: 0.93, y: 18, opacity: 0 },
      { scale: 1, y: 0, opacity: 1, duration: 0.34, ease: "back.out(1.4)" }
    );
  }, [exportOpen, linkedInOpen]);

  const skin = BADGE_SKINS[skinId];

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  // Show a single large interactive badge on narrow mobile screens by default
  useEffect(() => {
    if (window.innerWidth < 640) {
      setBadgeView("front");
    }
  }, []);

  // Load saved profile / assign fresh unique Builder ID on client mount
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(BUILDER_ID_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<BuilderProfile>;
        setProfile((prev) => ({
          ...prev,
          ...parsed,
          role: parsed.role || "Builder (Participant)",
          location: parsed.location || "Udupi",
          builderId:
            typeof parsed.builderId === "string" && parsed.builderId.startsWith("HTS27-")
              ? parsed.builderId
              : generateBuilderId(),
        }));
      } else {
        setProfile((prev) => ({ ...prev, builderId: generateBuilderId() }));
      }
    } catch {
      setProfile((prev) => ({ ...prev, builderId: generateBuilderId() }));
    }
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (gifUrlRef.current) URL.revokeObjectURL(gifUrlRef.current);
    };
  }, []);

  // Persist profile safely in localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(BUILDER_ID_STORAGE_KEY, JSON.stringify(profile));
    } catch {
      try {
        window.localStorage.setItem(
          BUILDER_ID_STORAGE_KEY,
          JSON.stringify({ ...profile, photoDataUrl: null })
        );
      } catch {
        // ignore quota errors
      }
    }
  }, [profile]);

  // Clear stale GIF preview if card details/skin/layout change
  useEffect(() => {
    if (gifUrlRef.current) {
      URL.revokeObjectURL(gifUrlRef.current);
      gifUrlRef.current = null;
      setGifPreviewUrl(null);
    }
  }, [profile, skinId, orientation]);

  // Render Front, Back & Strap canvases live whenever profile/skin/orientation updates
  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(() => {
      setRendering(true);
      setStrapUrl(renderStrapDataUrl(skin));
      Promise.all([
        renderBadgeFront(profile, skin, orientation),
        renderBadgeBack(profile, skin, orientation),
      ])
        .then(([f, b]) => {
          if (cancelled) return;
          frontCanvasRef.current = f;
          backCanvasRef.current = b;
          setFrontUrl(f.toDataURL("image/png"));
          setBackUrl(b.toDataURL("image/png"));
        })
        .finally(() => {
          if (!cancelled) setRendering(false);
        });
    }, 80);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [profile, skin, orientation]);

  // Close open modals on Escape
  useEffect(() => {
    if (!exportOpen && !linkedInOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setExportOpen(false);
        setLinkedInOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [exportOpen, linkedInOpen]);

  const processPhotoFile = useCallback((file: File | undefined) => {
    if (!file) return;
    setPhotoError(null);
    if (!file.type.startsWith("image/")) {
      setPhotoError("Please upload a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setPhotoError("Photo must be under 5 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : null;
      if (result) {
        setProfile((prev) => ({
          ...prev,
          photoDataUrl: result,
          photoZoom: 1.05,
          photoOffsetY: 0,
        }));
      }
    };
    reader.onerror = () => setPhotoError("Could not read image file.");
    reader.readAsDataURL(file);
  }, []);

  const handleRegenerateId = () => {
    const nextId = generateBuilderId();
    setProfile((prev) => ({ ...prev, builderId: nextId }));
    showToast(`New Pass ID assigned: ${nextId}`);
  };

  const ensureCanvases = useCallback(async () => {
    if (frontCanvasRef.current && backCanvasRef.current) {
      return { front: frontCanvasRef.current, back: backCanvasRef.current };
    }
    const [front, back] = await Promise.all([
      renderBadgeFront(profile, skin, orientation),
      renderBadgeBack(profile, skin, orientation),
    ]);
    frontCanvasRef.current = front;
    backCanvasRef.current = back;
    return { front, back };
  }, [profile, skin, orientation]);

  const safeSlug = useMemo(
    () =>
      (profile.name.trim() || "builder")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, ""),
    [profile.name]
  );

  const handleDownloadSheetPng = async () => {
    const { front, back } = await ensureCanvases();
    const sheet = await renderCombinedSheet(front, back, skin, orientation, profile);
    triggerCanvasDownload(sheet, `hackotsava-2027-id-${safeSlug}.png`);
    showToast("Downloaded high-res Front + Back PNG!");
  };

  const handleDownloadSidePng = async (side: "front" | "back") => {
    const { front, back } = await ensureCanvases();
    triggerCanvasDownload(
      side === "front" ? front : back,
      `hackotsava-2027-id-${safeSlug}-${side}.png`
    );
    showToast(`Downloaded ${side === "front" ? "Front" : "Back"} side PNG!`);
  };

  const handleDownloadGif = async () => {
    if (gifBusy) return;
    setGifBusy(true);
    setGifPct(4);
    try {
      const { front, back } = await ensureCanvases();
      const blob = await encodeAnimatedBadgeGif(
        front,
        back,
        skin,
        orientation,
        (pct) => {
          setGifPct(pct);
        },
        profile
      );
      if (gifUrlRef.current) URL.revokeObjectURL(gifUrlRef.current);
      const nextUrl = URL.createObjectURL(blob);
      gifUrlRef.current = nextUrl;
      setGifPreviewUrl(nextUrl);
      triggerBlobDownload(blob, `hackotsava-2027-id-${safeSlug}.gif`);
      showToast("Smooth 3D GIF downloaded — ready for LinkedIn!");
    } catch {
      showToast("Could not encode GIF on this browser. Try Download PNG.");
    } finally {
      window.setTimeout(() => {
        setGifBusy(false);
        setGifPct(0);
      }, 250);
    }
  };

  const linkedInText = useMemo(() => buildLinkedInPostText(profile), [profile]);

  const handleCopyCaption = async () => {
    try {
      await navigator.clipboard.writeText(linkedInText);
      setCopied(true);
      showToast("LinkedIn caption copied!");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast("Select and copy the caption below.");
    }
  };

  const handleOpenLinkedInShare = async () => {
    try {
      await navigator.clipboard.writeText(linkedInText);
      showToast("Caption copied! Paste it on LinkedIn & attach your PNG or GIF.");
    } catch {
      showToast("Attach your downloaded PNG or GIF when posting on LinkedIn.");
    }
    const shareUrl = `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(
      linkedInText
    )}`;
    window.open(shareUrl, "_blank", "noopener,noreferrer");
  };

  const handleFlipClick = () => {
    if (badgeView === "front") {
      setBadgeView("back");
    } else if (badgeView === "back") {
      setBadgeView("front");
    } else {
      setFlipSignal((v) => v + 1);
    }
  };

  const lanyardPhysics = useMemo(() => {
    if (animationMode === "float") {
      return { gravity: 0.65, damping: 0.28, elasticity: 0.55, breeze: 0.58, autoSpin: false };
    }
    if (animationMode === "rotate") {
      return { gravity: 0.8, damping: 0.34, elasticity: 0.5, breeze: 0.38, autoSpin: true };
    }
    return { gravity: 0.95, damping: 0.14, elasticity: 0.72, breeze: 0.95, autoSpin: false };
  }, [animationMode]);

  const cardSurfaceColor = skin.isDark ? "#140A29" : "#F5F3EE";
  const initials = (profile.name.trim() || "HB")
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || "")
    .join("");

  return (
    <div
      ref={studioRef}
      className="relative min-h-[100dvh] w-full overflow-x-clip bg-[#061524] text-[#F5F3EE] font-sans flex flex-col"
    >
      {/* ================= TOP OFF-WHITE NAVIGATION BAR ================= */}
      <header
        data-gsap="nav"
        className="sticky top-0 z-40 w-full bg-[#F5F3EE] text-[#0B192C] border-b border-[#E1DCD1] shadow-[0_4px_20px_rgba(0,0,0,0.22)]"
      >
        <div className="mx-auto flex max-w-[1460px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 h-14 sm:h-[58px]">
          {/* Brand Wordmark */}
          <Link data-gsap="nav-item" href="/" className="flex items-center gap-2 shrink-0 group">
            <Code2 className="h-7 w-7 text-[#061B2E] transition-transform group-hover:scale-105" strokeWidth={2.7} />
            <div className="leading-[0.9] italic font-black tracking-tight text-[#061B2E]">
              <span className="block text-[17px] sm:text-[19px]">HACKOTSAVA</span>
              <span className="block text-[13px] sm:text-[14px] tracking-normal">2027</span>
            </div>
          </Link>

          {/* Center Nav Links */}
          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-6 xl:gap-8">
            {NAV_LINKS.map((item) => {
              const isActive = "active" in item && item.active;
              return (
                <Link
                  key={item.label}
                  data-gsap="nav-item"
                  href={item.href}
                  className={`relative py-1 text-[13px] xl:text-[14px] font-bold transition-colors whitespace-nowrap ${
                    isActive
                      ? "text-[#061B2E] font-extrabold"
                      : "text-[#1E2E3E]/85 hover:text-[#061B2E]"
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-1 h-[3px] rounded-full bg-[#F5B718]"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Accent Pixels + Register / Stay Updated CTA */}
          <div className="flex items-center gap-3 shrink-0">
            <svg
              aria-hidden="true"
              className="hidden xl:block h-10 w-20 text-[#169BB5]"
              viewBox="0 0 88 42"
              fill="none"
            >
              <g transform="skewX(-18)">
                <rect x="16" y="28" width="9" height="7" fill="#0F6B85" />
                <rect x="29" y="20" width="9" height="7" fill="#189AB4" />
                <rect x="33" y="30" width="8" height="6" fill="#0F6B85" />
                <rect x="44" y="12" width="10" height="8" fill="#2BC2C6" />
                <rect x="49" y="23" width="9" height="7" fill="#189AB4" />
                <rect x="59" y="8" width="10" height="7" fill="#189AB4" />
                <rect x="64" y="18" width="8" height="6" fill="#3CD2C7" />
              </g>
            </svg>

            <button
              type="button"
              data-gsap="nav-item"
              onClick={() => setNotifyOpen(true)}
              className="inline-flex items-center gap-2 rounded-full bg-[#061B2E] hover:bg-[#0D2E4A] px-3.5 sm:px-5 py-2 sm:py-2.5 text-[11px] sm:text-[13px] font-extrabold text-[#F5F3EE] shadow-[0_6px_16px_rgba(6,27,46,0.3)] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Bell className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#F5B718]" />
              <span className="hidden xs:inline">Register / Stay Updated</span>
              <span className="xs:hidden">Stay Updated</span>
              <ArrowRight className="h-3.5 w-3.5 hidden sm:inline" />
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#061B2E]/15 bg-white text-[#061B2E] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Dropdown */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#E1DCD1] bg-[#F5F3EE] px-4 py-3 flex flex-wrap gap-2">
            {NAV_LINKS.map((item) => {
              const isActive = "active" in item && item.active;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${
                    isActive
                      ? "bg-[#F5B718] text-[#061B2E]"
                      : "bg-white border border-[#DFD8CA] text-[#1E2E3E]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        )}
      </header>

      {/* ================= MAIN MIDNIGHT-NAVY COASTAL STUDIO STAGE ================= */}
      <main className="relative flex-1 w-full overflow-hidden flex flex-col justify-between">
        {/* Seamless Coastal Karnataka Left (Yakshagana) & Right (Udupi Temple + Lighthouse) Illustrations */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden select-none">
          {/* Subtle radial navy depth */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 64% 58% at 50% 42%, #0B253E 0%, #061524 62%, #030D17 100%)",
            }}
          />

          {/* LEFT: Yakshagana performer strictly in the upper-left band above Card 1 */}
          <img
            data-gsap="art-left"
            src="/assets/studio-left-yakshagana.jpg"
            alt=""
            className="hidden lg:block absolute left-0 top-0 h-[205px] xl:h-[222px] w-auto max-w-none object-contain object-left-top opacity-95 will-change-transform"
            style={{
              mixBlendMode: "lighten",
              maskImage:
                "linear-gradient(to right, black 54%, rgba(0,0,0,0.45) 78%, transparent 98%)",
              WebkitMaskImage:
                "linear-gradient(to right, black 54%, rgba(0,0,0,0.45) 78%, transparent 98%)",
            }}
          />

          {/* RIGHT: Golden Udupi temple, cottage, palms & lighthouse strictly above Card 2 */}
          <img
            data-gsap="art-right"
            src="/assets/studio-right-coastal.jpg"
            alt=""
            className="hidden lg:block absolute right-0 top-0 h-[205px] xl:h-[228px] w-auto max-w-none object-contain object-right-top opacity-95 will-change-transform"
            style={{
              mixBlendMode: "lighten",
              maskImage:
                "linear-gradient(to left, black 62%, rgba(0,0,0,0.45) 82%, transparent 98%)",
              WebkitMaskImage:
                "linear-gradient(to left, black 62%, rgba(0,0,0,0.45) 82%, transparent 98%)",
            }}
          />

          {/* Bottom corner curling teal coastal wave accents */}
          <svg
            data-gsap="wave-left"
            className="absolute bottom-0 left-0 w-[260px] sm:w-[340px] h-auto opacity-85 will-change-transform"
            viewBox="0 0 340 120"
            fill="none"
          >
            <path
              d="M-20 125 C20 65, 90 55, 165 92 C215 114, 265 110, 325 125 Z"
              fill="#0B4F66"
            />
            <path
              d="M-15 120 C35 48, 120 44, 195 96 C150 78, 82 72, 20 122 Z"
              fill="#1791AA"
            />
            <path
              d="M15 88 C68 58, 122 60, 174 96"
              stroke="#E6F7FA"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <path
              d="M-10 105 C42 78, 95 82, 146 112"
              stroke="#3CD2C7"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </svg>
          <svg
            data-gsap="wave-right"
            className="absolute bottom-0 right-0 w-[260px] sm:w-[340px] h-auto opacity-85 will-change-transform"
            viewBox="0 0 340 120"
            fill="none"
          >
            <path
              d="M360 125 C320 65, 250 55, 175 92 C125 114, 75 110, 15 125 Z"
              fill="#0B4F66"
            />
            <path
              d="M355 120 C305 48, 220 44, 145 96 C190 78, 258 72, 320 122 Z"
              fill="#1791AA"
            />
            <path
              d="M325 88 C272 58, 218 60, 166 96"
              stroke="#E6F7FA"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <path
              d="M350 105 C298 78, 245 82, 194 112"
              stroke="#3CD2C7"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </svg>
        </div>

        {/* ================= 3-COLUMN SINGLE-SCREEN STUDIO CONTENT ================= */}
        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-7 pb-3 flex-1 flex flex-col justify-between">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(300px,30%)_1fr_minmax(268px,24%)] gap-4 xl:gap-5 items-start">
            {/* ---------- LEFT COLUMN: HERO TEXT + CARD 1 (ENTER YOUR DETAILS) ---------- */}
            <div className="order-2 lg:order-1 min-w-0">
              {/* Hero headline aligned inside top band cleanly to the right of Yakshagana */}
              <div className="hidden lg:flex flex-col justify-center h-[176px] xl:h-[192px] pl-[162px] xl:pl-[178px] pr-0">
                <div
                  data-gsap="hero-item"
                  className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#F5B718]"
                >
                  <span className="h-[2px] w-4 bg-[#F5B718]" />
                  <span>Hackotsava 2027</span>
                </div>
                <div className="mt-1 flex items-center gap-1.5">
                  <h1
                    data-gsap="hero-item"
                    className="italic font-black text-[clamp(1.65rem,2.1vw,2.15rem)] leading-[0.95] text-white tracking-tight drop-shadow-[0_4px_14px_rgba(0,0,0,0.65)]"
                  >
                    Builder ID
                    <span className="block">Generator</span>
                  </h1>
                  <div data-gsap="chip" className="shrink-0 -mt-3 will-change-transform">
                    <TechBadgeMiniSvg className="h-7 w-11" />
                  </div>
                </div>
                <p
                  data-gsap="hero-item"
                  className="mt-1.5 max-w-[225px] text-[10.5px] font-semibold leading-snug text-[#D8E5F2]/92 drop-shadow-[0_2px_6px_rgba(0,0,0,0.75)]"
                >
                  Create your personalized Hackotsava 2027 ID card and share it on LinkedIn. Be a part of the legacy!
                </p>
              </div>

              {/* Card 1: Enter Your Details */}
              <section
                data-gsap="card-left"
                aria-label="Enter Your Details"
                className="rounded-[22px] border border-[#E5DFD2] ring-1 ring-white/50 bg-[#F5F3EE] p-4 sm:p-[18px] text-[#0F1B2B] shadow-[0_24px_60px_rgba(0,0,0,0.52),0_0_0_1px_rgba(245,183,24,0.08)]"
              >
                <div className="flex items-center gap-2 mb-2.5">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#F5B718] text-xs font-black text-[#0B192C]">
                    1
                  </span>
                  <h2 className="text-[17px] font-black tracking-tight text-[#0B192C]">
                    Enter Your Details
                  </h2>
                </div>

                <div className="space-y-2">
                  {/* Full Name */}
                  <div>
                    <label
                      htmlFor="bid-name"
                      className="mb-0.5 block text-[10.5px] font-extrabold text-[#1D2D3F]"
                    >
                      Full Name <span className="text-[#B91C1C]">*</span>
                    </label>
                    <div className="relative">
                      <User className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#4B5E73]" />
                      <input
                        id="bid-name"
                        type="text"
                        maxLength={42}
                        placeholder="Enter your full name"
                        value={profile.name}
                        onChange={(e) =>
                          setProfile((prev) => ({ ...prev, name: e.target.value }))
                        }
                        className="w-full min-h-[34px] rounded-lg border border-[#C8C3B8] bg-[#FAF9F5] pl-8 pr-3 py-1.5 text-base sm:text-[12.5px] font-semibold text-[#0F1B2B] placeholder:text-[#7D8A97] focus:border-[#0B2A46] focus:outline-none focus:ring-2 focus:ring-[#F5B718]/50"
                      />
                    </div>
                  </div>

                  {/* Role / Title */}
                  <div>
                    <label
                      htmlFor="bid-role"
                      className="mb-0.5 block text-[10.5px] font-extrabold text-[#1D2D3F]"
                    >
                      Role / Title <span className="text-[#B91C1C]">*</span>
                    </label>
                    <div className="relative">
                      <Code2 className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#0B192C]" />
                      <select
                        id="bid-role"
                        value={profile.role}
                        onChange={(e) =>
                          setProfile((prev) => ({ ...prev, role: e.target.value }))
                        }
                        className="w-full min-h-[34px] rounded-lg border border-[#C8C3B8] bg-[#FAF9F5] pl-8 pr-7 py-1.5 text-base sm:text-[12.5px] font-bold text-[#0F1B2B] focus:border-[#0B2A46] focus:outline-none focus:ring-2 focus:ring-[#F5B718]/50"
                      >
                        {BADGE_ROLES.map((role) => (
                          <option key={role} value={role}>
                            {role}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* College / Organization */}
                  <div>
                    <label
                      htmlFor="bid-college"
                      className="mb-0.5 block text-[10.5px] font-extrabold text-[#1D2D3F]"
                    >
                      College / Organization
                    </label>
                    <div className="relative">
                      <Building2 className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#4B5E73]" />
                      <input
                        id="bid-college"
                        type="text"
                        maxLength={48}
                        placeholder="Enter your college or organization"
                        value={profile.college}
                        onChange={(e) =>
                          setProfile((prev) => ({ ...prev, college: e.target.value }))
                        }
                        className="w-full min-h-[34px] rounded-lg border border-[#C8C3B8] bg-[#FAF9F5] pl-8 pr-3 py-1.5 text-base sm:text-[12.5px] font-semibold text-[#0F1B2B] placeholder:text-[#7D8A97] focus:border-[#0B2A46] focus:outline-none focus:ring-2 focus:ring-[#F5B718]/50"
                      />
                    </div>
                  </div>

                  {/* City & Pass ID (Auto) side by side */}
                  <div className="grid grid-cols-1 xs:grid-cols-2 gap-2">
                    <div>
                      <label
                        htmlFor="bid-city"
                        className="mb-0.5 block text-[10.5px] font-extrabold text-[#1D2D3F]"
                      >
                        City <span className="text-[#B91C1C]">*</span>
                      </label>
                      <div className="relative">
                        <MapPin className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#0B192C]" />
                        <input
                          id="bid-city"
                          list="bid-city-options"
                          type="text"
                          maxLength={32}
                          placeholder="Udupi"
                          value={profile.location}
                          onChange={(e) =>
                            setProfile((prev) => ({ ...prev, location: e.target.value }))
                          }
                          className="w-full min-h-[34px] rounded-lg border border-[#C8C3B8] bg-[#FAF9F5] pl-7 pr-2 py-1.5 text-base sm:text-[12px] font-bold text-[#0F1B2B] focus:border-[#0B2A46] focus:outline-none focus:ring-2 focus:ring-[#F5B718]/50"
                        />
                        <datalist id="bid-city-options">
                          {CITY_SUGGESTIONS.map((city) => (
                            <option key={city} value={city} />
                          ))}
                        </datalist>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="bid-pass-id"
                        className="mb-0.5 block text-[10.5px] font-extrabold text-[#1D2D3F]"
                      >
                        Pass ID (Auto)
                      </label>
                      <div className="relative flex items-center">
                        <Barcode className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#4B5E73]" />
                        <input
                          id="bid-pass-id"
                          type="text"
                          readOnly
                          value={profile.builderId}
                          className="w-full min-h-[34px] rounded-lg border border-[#C8C3B8] bg-[#ECEAE4] pl-7 pr-7 py-1.5 font-mono text-[11px] font-bold text-[#0F1B2B]"
                        />
                        <button
                          type="button"
                          onClick={handleRegenerateId}
                          title="Generate new Pass ID"
                          aria-label="Generate new Pass ID"
                          className="absolute right-1 top-1/2 -translate-y-1/2 inline-flex h-5 w-5 items-center justify-center rounded text-[#354B60] hover:bg-[#DBD6CA] cursor-pointer"
                        >
                          <RefreshCw className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Upload Photo */}
                  <div>
                    <div className="mb-0.5 flex items-center justify-between">
                      <span className="text-[10.5px] font-extrabold text-[#1D2D3F]">
                        Upload Photo <span className="text-[#B91C1C]">*</span>
                      </span>
                      {profile.photoDataUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            setProfile((prev) => ({
                              ...prev,
                              photoDataUrl: null,
                              photoZoom: 1.05,
                              photoOffsetY: 0,
                            }))
                          }
                          className="text-[10px] font-bold text-[#B91C1C] hover:underline cursor-pointer"
                        >
                          Remove photo
                        </button>
                      )}
                    </div>
                    <div className="flex items-center gap-2.5">
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={() => fileInputRef.current?.click()}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            fileInputRef.current?.click();
                          }
                        }}
                        onDragOver={(e) => {
                          e.preventDefault();
                          setIsDragging(true);
                        }}
                        onDragLeave={() => setIsDragging(false)}
                        onDrop={(e) => {
                          e.preventDefault();
                          setIsDragging(false);
                          processPhotoFile(e.dataTransfer.files?.[0]);
                        }}
                        className={`flex-1 rounded-xl border-[1.5px] border-dashed px-2.5 py-2.5 text-center transition-colors cursor-pointer ${
                          isDragging
                            ? "border-[#061B2E] bg-[#E8EEF3]"
                            : "border-[#ACA699] bg-[#FAF9F5] hover:border-[#061B2E]"
                        }`}
                      >
                        <UploadCloud className="mx-auto h-5 w-5 text-[#1E2E3E]" />
                        <p className="mt-0.5 text-[10.5px] font-bold text-[#1D2D3F] leading-tight">
                          Drag &amp; drop or click to upload
                        </p>
                        <p className="text-[9.5px] font-semibold text-[#667380]">
                          JPG, PNG (Max 5 MB)
                        </p>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={(e) => processPhotoFile(e.target.files?.[0])}
                          className="hidden"
                        />
                      </div>

                      <div className="h-[64px] w-[64px] shrink-0 rounded-full overflow-hidden border-2 border-[#D4CEC0] bg-[#0B2239] shadow-md flex items-center justify-center">
                        {profile.photoDataUrl ? (
                          <img
                            src={profile.photoDataUrl}
                            alt="Uploaded portrait preview"
                            className="h-full w-full object-cover"
                            style={{
                              transform: `scale(${profile.photoZoom}) translateY(${profile.photoOffsetY}%)`,
                            }}
                          />
                        ) : (
                          <span className="text-base font-extrabold text-[#F5E7C6]">
                            {initials || "HB"}
                          </span>
                        )}
                      </div>
                    </div>

                    {profile.photoDataUrl && (
                      <div className="mt-1.5 grid grid-cols-2 gap-2.5 rounded-lg border border-[#DCD6C8] bg-[#FAF9F5] px-2.5 py-1">
                        <label className="text-[9.5px] font-bold text-[#334455] flex flex-col">
                          <span>Zoom ({profile.photoZoom.toFixed(2)}×)</span>
                          <input
                            type="range"
                            min={1}
                            max={2}
                            step={0.05}
                            value={profile.photoZoom}
                            onChange={(e) =>
                              setProfile((prev) => ({
                                ...prev,
                                photoZoom: Number(e.target.value),
                              }))
                            }
                            className="h-3 w-full accent-[#061B2E]"
                          />
                        </label>
                        <label className="text-[9.5px] font-bold text-[#334455] flex flex-col">
                          <span>Position Y</span>
                          <input
                            type="range"
                            min={-30}
                            max={30}
                            step={2}
                            value={profile.photoOffsetY}
                            onChange={(e) =>
                              setProfile((prev) => ({
                                ...prev,
                                photoOffsetY: Number(e.target.value),
                              }))
                            }
                            className="h-3 w-full accent-[#061B2E]"
                          />
                        </label>
                      </div>
                    )}

                    {photoError && (
                      <p role="alert" className="mt-1 text-[10.5px] font-bold text-[#B91C1C]">
                        {photoError}
                      </p>
                    )}
                  </div>
                </div>
              </section>
            </div>

            {/* ---------- CENTER COLUMN: HANGING 3D FRONT & BACK LANYARDS ---------- */}
            <div className="order-1 lg:order-2 flex flex-col items-center min-w-0">
              {/* Compact mobile hero heading */}
              <div className="lg:hidden text-center pt-4 pb-1 px-2">
                <div className="inline-flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.22em] text-[#F5B718]">
                  <span className="h-[1.5px] w-5 bg-[#F5B718]" />
                  <span>Hackotsava 2027</span>
                  <span className="h-[1.5px] w-5 bg-[#F5B718]" />
                </div>
                <h1 className="mt-1 italic font-black text-3xl sm:text-4xl text-white leading-tight">
                  Builder ID Generator
                </h1>
                <p className="mt-1 text-xs text-[#D8E5F2]/88 max-w-sm mx-auto">
                  Create your personalized Hackotsava 2027 ID card &amp; share on LinkedIn.
                </p>
              </div>

              {/* Dual OR Single Interactive 3D Hanging Lanyard Stage */}
              <div data-gsap="badge-stage" className="relative w-full will-change-transform">
                {/* Warm studio spotlight aura behind the hanging PVC cards */}
                <div
                  data-gsap="badge-glow"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-6 top-[16%] h-[68%] rounded-full bg-[radial-gradient(ellipse_62%_56%_at_50%_50%,rgba(245,183,24,0.16)_0%,rgba(24,154,180,0.1)_42%,transparent_74%)] opacity-75"
                />
                {badgeView === "both" ? (
                  <div className="flex items-stretch justify-center -space-x-10 sm:-space-x-12 lg:-space-x-16 xl:-space-x-16 w-full">
                    <div className="relative z-10 h-[380px] sm:h-[460px] lg:h-[510px] xl:h-[545px] w-[54%] shrink-0 min-w-0">
                      {frontUrl && (
                        <Lanyard
                          frontImage={frontUrl}
                          backImage={backUrl || frontUrl}
                          strapImage={strapUrl}
                          strapColor={skin.strapColor}
                          strapWidth={0.95}
                          cardColor={cardSurfaceColor}
                          metal="gold"
                          finish={finish}
                          orientation={orientation}
                          size={orientation === "portrait" ? 0.72 : 0.6}
                          strapLength={0.3}
                          gravity={lanyardPhysics.gravity}
                          damping={lanyardPhysics.damping}
                          elasticity={lanyardPhysics.elasticity}
                          breeze={lanyardPhysics.breeze}
                          autoSpin={lanyardPhysics.autoSpin}
                          flipSignal={flipSignal}
                          motionPhase={0}
                          intro={false}
                        />
                      )}
                    </div>
                    <div className="relative z-10 h-[380px] sm:h-[460px] lg:h-[510px] xl:h-[545px] w-[54%] shrink-0 min-w-0">
                      {backUrl && (
                        <Lanyard
                          frontImage={backUrl}
                          backImage={frontUrl || backUrl}
                          strapImage={strapUrl}
                          strapColor={skin.strapColor}
                          strapWidth={0.95}
                          cardColor={cardSurfaceColor}
                          metal="gold"
                          finish={finish}
                          orientation={orientation}
                          size={orientation === "portrait" ? 0.72 : 0.6}
                          strapLength={0.3}
                          gravity={lanyardPhysics.gravity}
                          damping={lanyardPhysics.damping}
                          elasticity={lanyardPhysics.elasticity}
                          breeze={lanyardPhysics.breeze}
                          autoSpin={lanyardPhysics.autoSpin}
                          flipSignal={flipSignal}
                          motionPhase={2.1}
                          intro={false}
                        />
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="relative h-[420px] sm:h-[470px] lg:h-[510px] xl:h-[545px] w-full">
                    {(badgeView === "front" ? frontUrl : backUrl) && (
                      <Lanyard
                        key={badgeView}
                        frontImage={badgeView === "front" ? frontUrl : backUrl}
                        backImage={badgeView === "front" ? backUrl || frontUrl : frontUrl || backUrl}
                        strapImage={strapUrl}
                        strapColor={skin.strapColor}
                        strapWidth={0.95}
                        cardColor={cardSurfaceColor}
                        metal="gold"
                        finish={finish}
                        orientation={orientation}
                        size={orientation === "portrait" ? 0.7 : 0.6}
                        strapLength={0.28}
                        gravity={lanyardPhysics.gravity}
                        damping={lanyardPhysics.damping}
                        elasticity={lanyardPhysics.elasticity}
                        breeze={lanyardPhysics.breeze}
                        autoSpin={lanyardPhysics.autoSpin}
                        flipSignal={flipSignal}
                        intro={false}
                      />
                    )}
                  </div>
                )}

                {rendering && (
                  <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 z-20 inline-flex items-center gap-1.5 rounded-full border border-[#F5B718]/50 bg-[#061524]/90 px-3 py-1 text-[10px] font-bold text-[#F5E7C6]">
                    <Loader2 className="h-3 w-3 animate-spin text-[#F5B718]" />
                    <span>Updating…</span>
                  </div>
                )}
              </div>

              {/* Exact Reference Toggle Pill Bar: Front Side | Back Side || Flip */}
              <div
                data-gsap="controls"
                className="-mt-3 relative z-20 flex flex-wrap items-center justify-center gap-2 px-2"
              >
                <div className="inline-flex items-center rounded-full border border-[#F5F3EE]/55 bg-[#061524]/85 p-1 backdrop-blur-sm shadow-[0_8px_24px_rgba(0,0,0,0.45)]">
                  <button
                    type="button"
                    onClick={() => setBadgeView("front")}
                    className={`rounded-full px-4 sm:px-5 py-1.5 text-xs font-extrabold transition-colors cursor-pointer ${
                      badgeView === "front" || badgeView === "both"
                        ? "bg-[#F5B718] text-[#061524]"
                        : "text-[#F5F3EE] hover:text-[#F5B718]"
                    }`}
                  >
                    Front Side
                  </button>
                  <button
                    type="button"
                    onClick={() => setBadgeView("back")}
                    className={`rounded-full px-4 sm:px-5 py-1.5 text-xs font-extrabold transition-colors cursor-pointer ${
                      badgeView === "back"
                        ? "bg-[#F5B718] text-[#061524]"
                        : "text-[#F5F3EE] hover:text-[#F5B718]"
                    }`}
                  >
                    Back Side
                  </button>
                </div>

                <span aria-hidden="true" className="hidden xs:inline-block h-5 w-px bg-[#F5F3EE]/35" />

                <button
                  type="button"
                  onClick={handleFlipClick}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#F5F3EE]/55 bg-[#061524]/85 px-4 py-1.5 text-xs font-extrabold text-[#F5F3EE] hover:border-[#F5B718] hover:text-[#F5B718] transition-colors cursor-pointer shadow-[0_8px_24px_rgba(0,0,0,0.45)]"
                >
                  <RotateCw className="h-3.5 w-3.5" />
                  <span>Flip</span>
                </button>

                {badgeView !== "both" && (
                  <button
                    type="button"
                    onClick={() => setBadgeView("both")}
                    className="hidden sm:inline-flex items-center rounded-full border border-[#F5F3EE]/35 bg-[#061524]/70 px-3 py-1.5 text-[11px] font-bold text-[#DDE8F3] hover:border-[#F5B718] hover:text-[#F5B718] transition-colors cursor-pointer"
                  >
                    View Both
                  </button>
                )}
              </div>
            </div>

            {/* ---------- RIGHT COLUMN: CARD 2 (CUSTOMIZE & DOWNLOAD) ---------- */}
            <div className="order-3 pt-0 lg:pt-[176px] xl:pt-[192px] min-w-0">
              <section
                data-gsap="card-right"
                aria-label="Customize and Download"
                className="rounded-[22px] border border-[#E5DFD2] ring-1 ring-white/50 bg-[#F5F3EE] p-4 sm:p-[18px] text-[#0F1B2B] shadow-[0_24px_60px_rgba(0,0,0,0.52),0_0_0_1px_rgba(245,183,24,0.08)]"
              >
                <div className="flex items-center gap-2 mb-3">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#F5B718] text-xs font-black text-[#0B192C]">
                    2
                  </span>
                  <h2 className="text-[16.5px] xl:text-[17.5px] font-black tracking-tight text-[#0B192C] leading-tight">
                    Customize &amp; Download
                  </h2>
                </div>

                {/* Card Theme (4 Wave Swatches matching reference!) */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[12px] font-extrabold text-[#1D2D3F]">
                      Card Theme
                    </span>
                    <span className="text-[10px] font-bold text-[#526579]">
                      {skin.name}
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {BADGE_SKIN_LIST.map((s) => {
                      const selected = s.id === skinId;
                      return (
                        <button
                          key={s.id}
                          data-gsap="swatch"
                          type="button"
                          onClick={() => setSkinId(s.id)}
                          title={s.name}
                          aria-label={`Select ${s.name} theme`}
                          className={`relative aspect-square rounded-xl overflow-hidden transition-transform cursor-pointer ${
                            selected
                              ? "ring-[2.5px] ring-[#F5B718] ring-offset-2 ring-offset-[#F5F3EE] scale-[1.03]"
                              : "border border-[#C9C3B7] opacity-90 hover:opacity-100 hover:scale-[1.03]"
                          }`}
                          style={{ background: s.swatch }}
                        >
                          <svg viewBox="0 0 60 60" className="h-full w-full" aria-hidden="true">
                            <path
                              d="M-4 40 C12 28, 28 48, 64 34 L64 64 L-4 64 Z"
                              fill={s.swatchAccent}
                              fillOpacity="0.28"
                            />
                            <path
                              d="M-4 42 C14 30, 30 48, 64 35"
                              stroke={s.swatchAccent}
                              strokeWidth="2.8"
                              fill="none"
                            />
                            <path
                              d="M-4 48 C18 37, 36 53, 64 42"
                              stroke="#FFFFFF"
                              strokeOpacity="0.6"
                              strokeWidth="1.4"
                              fill="none"
                            />
                          </svg>
                          {selected && (
                            <span className="absolute -top-0.5 -right-0.5 inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#F5B718] text-[#061524] shadow">
                              <Check className="h-2.5 w-2.5" strokeWidth={3.5} />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Animation (3 Cards: 3D Rotate, Float, Swing) */}
                <div className="mt-4">
                  <span className="mb-2 block text-[12px] font-extrabold text-[#1D2D3F]">
                    Animation
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: "rotate", label: "3D Rotate" },
                        { id: "float", label: "Float" },
                        { id: "swing", label: "Swing" },
                      ] as const
                    ).map((a) => {
                      const selected = animationMode === a.id;
                      return (
                        <button
                          key={a.id}
                          data-gsap="anim-card"
                          type="button"
                          onClick={() => setAnimationMode(a.id)}
                          className={`relative flex flex-col items-center justify-center gap-1 rounded-xl border py-2.5 px-1 transition-all cursor-pointer ${
                            selected
                              ? "border-[#061B2E] bg-[#061B2E] text-white shadow-md ring-2 ring-[#F5B718]"
                              : "border-[#C9C3B7] bg-[#FAF9F5] text-[#1D2D3F] hover:border-[#061B2E]"
                          }`}
                        >
                          {selected && (
                            <span className="absolute -top-1.5 -right-1.5 inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#F5B718] text-[#061524] shadow">
                              <Check className="h-2.5 w-2.5" strokeWidth={3.5} />
                            </span>
                          )}
                          {a.id === "rotate" && (
                            <Box className={`h-5 w-5 ${selected ? "text-[#F5B718]" : "text-[#1D2D3F]"}`} />
                          )}
                          {a.id === "float" && (
                            <Sparkles className={`h-5 w-5 ${selected ? "text-[#F5B718]" : "text-[#1D2D3F]"}`} />
                          )}
                          {a.id === "swing" && (
                            <svg
                              viewBox="0 0 24 24"
                              className={`h-5 w-5 ${selected ? "text-[#F5B718]" : "text-[#1D2D3F]"}`}
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <path d="M2 13l3-4 4 6 4-7 4 5 5-3" />
                            </svg>
                          )}
                          <span className="text-[10.5px] font-extrabold leading-none">
                            {a.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Compact Layout & Surface Finish controls */}
                <div className="mt-3.5 pt-3 border-t border-[#E0DACD] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#526579]">
                      Layout
                    </span>
                    <div className="inline-flex rounded-lg border border-[#CCC6BA] bg-[#FAF9F5] p-0.5">
                      {(["portrait", "landscape"] as const).map((o) => (
                        <button
                          key={o}
                          type="button"
                          onClick={() => setOrientation(o)}
                          className={`rounded-md px-2.5 py-0.5 text-[10px] font-extrabold capitalize transition-colors cursor-pointer ${
                            orientation === o
                              ? "bg-[#061B2E] text-white"
                              : "text-[#3B4E62] hover:text-[#061B2E]"
                          }`}
                        >
                          {o}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#526579]">
                      Finish
                    </span>
                    <div className="inline-flex rounded-lg border border-[#CCC6BA] bg-[#FAF9F5] p-0.5">
                      {BADGE_FINISHES.map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setFinish(f.id)}
                          className={`rounded-md px-2 py-0.5 text-[10px] font-extrabold transition-colors cursor-pointer ${
                            finish === f.id
                              ? "bg-[#061B2E] text-white"
                              : "text-[#3B4E62] hover:text-[#061B2E]"
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Primary Gold Download Button & LinkedIn Share Button */}
                <div className="mt-4 space-y-2.5">
                  <button
                    data-gsap="cta"
                    type="button"
                    onClick={() => setExportOpen(true)}
                    className="relative overflow-hidden w-full inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#FFD44A] via-[#F5B718] to-[#E5A00E] px-5 py-2.5 text-[14px] font-black text-[#061524] shadow-[0_8px_24px_rgba(245,183,24,0.45)] hover:brightness-[1.05] active:scale-[0.98] transition-[filter,transform] cursor-pointer"
                  >
                    <span
                      data-gsap="btn-sheen"
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-white/45 to-transparent -skew-x-[20deg]"
                    />
                    <Download className="relative z-10 h-4 w-4" strokeWidth={2.7} />
                    <span className="relative z-10">Download ID Card</span>
                  </button>

                  <button
                    data-gsap="cta"
                    type="button"
                    onClick={() => setLinkedInOpen(true)}
                    className="w-full inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border-[1.5px] border-[#0B192C]/75 bg-white hover:bg-[#EDF4FB] hover:scale-[1.01] active:scale-[0.98] px-5 py-2 text-[13.5px] font-extrabold text-[#0B192C] transition-[background-color,transform] cursor-pointer"
                  >
                    <span>Share on LinkedIn</span>
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-[#0A66C2] text-white text-[11px] font-black leading-none">
                      in
                    </span>
                  </button>
                </div>
              </section>
            </div>
          </div>

          {/* ================= BOTTOM FLOATING FEATURE PILL BAR ================= */}
          <div
            data-gsap="feature-bar"
            className="mt-3 flex justify-center px-2 pb-[max(0.35rem,env(safe-area-inset-bottom))]"
          >
            <div className="inline-flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 sm:gap-x-5 rounded-2xl sm:rounded-full border border-[#F5F3EE]/35 bg-[#051626]/85 backdrop-blur-md px-5 py-2 shadow-[0_12px_32px_rgba(0,0,0,0.45)] text-[11px] font-bold text-[#F5F3EE]">
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-4 w-4 text-[#F5B718]" />
                <span>Open for Everyone</span>
              </span>
              <span aria-hidden="true" className="hidden md:inline-block h-4 w-px bg-[#F5F3EE]/30" />
              <span className="inline-flex items-center gap-1.5">
                <Code2 className="h-4 w-4 text-[#F5B718]" />
                <span>Personalized ID</span>
              </span>
              <span aria-hidden="true" className="hidden md:inline-block h-4 w-px bg-[#F5F3EE]/30" />
              <span className="inline-flex items-center gap-1.5">
                <Box className="h-4 w-4 text-[#F5B718]" />
                <span>3D Preview</span>
              </span>
              <span aria-hidden="true" className="hidden md:inline-block h-4 w-px bg-[#F5F3EE]/30" />
              <button
                type="button"
                onClick={() => setExportOpen(true)}
                className="inline-flex items-center gap-1.5 hover:text-[#F5B718] transition-colors cursor-pointer"
              >
                <Download className="h-4 w-4 text-[#F5B718]" />
                <span>Download (PNG / GIF)</span>
              </button>
              <span aria-hidden="true" className="hidden md:inline-block h-4 w-px bg-[#F5F3EE]/30" />
              <button
                type="button"
                onClick={() => setLinkedInOpen(true)}
                className="inline-flex items-center gap-1.5 hover:text-[#F5B718] transition-colors cursor-pointer"
              >
                <Linkedin className="h-4 w-4 text-[#F5B718]" />
                <span>Share on LinkedIn</span>
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* ================= EXPORT & ANIMATED GIF MODAL ================= */}
      {exportOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Download Builder ID Card"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          onClick={() => setExportOpen(false)}
        >
          <div
            data-gsap="modal-card"
            className="relative w-full max-w-lg rounded-3xl border border-[#E5DFD2] bg-[#F5F3EE] p-6 text-[#0B192C] shadow-[0_32px_80px_rgba(0,0,0,0.65)] max-h-[90dvh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setExportOpen(false)}
              aria-label="Close download modal"
              className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#CFC8B9] bg-white text-[#0B192C] hover:bg-[#E7E2D6] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-xl font-black text-[#061B2E]">
              Download Your Builder ID
            </h3>
            <p className="mt-1 text-xs font-semibold text-[#4E6174]">
              Pass ID: <span className="font-mono font-bold text-[#061B2E]">{profile.builderId}</span> · Theme: {skin.name}
            </p>

            {/* Preview strip showing animated GIF once generated OR Front/Back cards */}
            <div className="mt-4 rounded-2xl bg-[#061524] p-4 flex items-center justify-center gap-3 min-h-[190px]">
              {gifPreviewUrl ? (
                <div className="flex flex-col items-center gap-1.5">
                  <img
                    src={gifPreviewUrl}
                    alt="Animated 3D Builder ID GIF preview"
                    className="max-h-[240px] w-auto rounded-xl border border-[#F5B718]/45 shadow-lg"
                  />
                  <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#F5B718]">
                    Live Animated GIF Preview
                  </span>
                </div>
              ) : (
                <>
                  {frontUrl && (
                    <img
                      src={frontUrl}
                      alt="Front ID preview"
                      className="max-h-[180px] w-auto rounded-lg shadow-lg"
                    />
                  )}
                  {backUrl && (
                    <img
                      src={backUrl}
                      alt="Back ID QR preview"
                      className="max-h-[180px] w-auto rounded-lg shadow-lg"
                    />
                  )}
                </>
              )}
            </div>

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleDownloadSheetPng}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#FFD44A] via-[#F5B718] to-[#E5A00E] px-5 py-2.5 text-xs font-black text-[#061524] shadow-md hover:brightness-[1.04] cursor-pointer"
              >
                <Download className="h-4 w-4" strokeWidth={2.6} />
                <span>Front + Back PNG</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadGif}
                disabled={gifBusy}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[#061B2E] px-5 py-2.5 text-xs font-extrabold text-[#F5F3EE] hover:bg-[#0D2E4A] transition-colors cursor-pointer disabled:opacity-70"
              >
                {gifBusy ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-[#F5B718]" />
                    <span>Encoding GIF ({gifPct}%)…</span>
                  </>
                ) : (
                  <>
                    <Film className="h-4 w-4 text-[#F5B718]" />
                    <span>Download 3D GIF</span>
                  </>
                )}
              </button>
            </div>

            <div className="mt-2.5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleDownloadSidePng("front")}
                className="rounded-full border border-[#C6C0B4] bg-white py-2 text-[11px] font-bold text-[#0B192C] hover:border-[#061B2E] cursor-pointer"
              >
                Front PNG only
              </button>
              <button
                type="button"
                onClick={() => handleDownloadSidePng("back")}
                className="rounded-full border border-[#C6C0B4] bg-white py-2 text-[11px] font-bold text-[#0B192C] hover:border-[#061B2E] cursor-pointer"
              >
                Back PNG (QR) only
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= LINKEDIN SHARE PREVIEW MODAL ================= */}
      {linkedInOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Share on LinkedIn"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          onClick={() => setLinkedInOpen(false)}
        >
          <div
            data-gsap="modal-card"
            className="relative w-full max-w-2xl rounded-2xl border border-gray-200 bg-white text-[#1D2226] shadow-[0_32px_80px_rgba(0,0,0,0.65)] overflow-hidden max-h-[90dvh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-200 px-5 py-3.5">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded bg-[#0A66C2] text-white font-bold text-xs">
                  in
                </span>
                <span className="text-sm font-extrabold">LinkedIn Post Preview</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyCaption}
                  className="inline-flex items-center gap-1 rounded-full border border-gray-300 px-3 py-1 text-xs font-bold text-[#0A66C2] hover:bg-blue-50 cursor-pointer"
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copied ? "Copied" : "Copy Caption"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLinkedInOpen(false)}
                  aria-label="Close LinkedIn modal"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-gray-200 text-gray-600 hover:bg-gray-100 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="p-5 grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
              <div className="sm:col-span-7 space-y-3">
                <div className="flex items-center gap-2.5">
                  <div className="h-10 w-10 rounded-full overflow-hidden bg-[#061B2E] text-[#F5B718] flex items-center justify-center font-bold text-sm shrink-0">
                    {profile.photoDataUrl ? (
                      <img src={profile.photoDataUrl} alt="" className="h-full w-full object-cover" />
                    ) : (
                      initials || "HB"
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold leading-tight truncate">
                      {profile.name.trim() || "Your Name"}
                    </p>
                    <p className="text-[11px] text-gray-500 truncate">
                      {profile.role} · {profile.college || "SMVITM, Udupi"}
                    </p>
                  </div>
                </div>
                <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-[#1D2226]">
                  {linkedInText}
                </pre>
                <button
                  type="button"
                  onClick={handleOpenLinkedInShare}
                  className="w-full inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full bg-[#0A66C2] hover:bg-[#09539E] px-5 py-2 text-xs font-extrabold text-white transition-colors cursor-pointer"
                >
                  <Linkedin className="h-4 w-4" />
                  <span>Copy Caption &amp; Open LinkedIn</span>
                </button>
              </div>

              <div className="sm:col-span-5 flex flex-col items-center">
                {(gifPreviewUrl || frontUrl) && (
                  <img
                    src={gifPreviewUrl || frontUrl}
                    alt="Builder ID preview for LinkedIn"
                    className="max-h-[260px] w-auto rounded-xl border border-gray-200 shadow-lg"
                  />
                )}
                <p className="mt-2 text-[10px] font-bold text-gray-500">
                  {gifPreviewUrl
                    ? "Attach your downloaded animated GIF"
                    : "Download PNG or GIF first, then attach"}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Register / Stay Updated Modal (reuses main site modal cleanly) */}
      <NotifyModal open={notifyOpen} onClose={() => setNotifyOpen(false)} />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-[60] rounded-full border border-[#F5B718]/75 bg-[#061524]/95 px-5 py-2 text-xs font-bold text-[#F5F3EE] shadow-[0_12px_32px_rgba(0,0,0,0.65)] whitespace-nowrap"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

/** Tiny glowing cyan code window + gold chip ornament beside "Builder ID Generator" */
function TechBadgeMiniSvg({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 74 44" fill="none" className={className} aria-hidden="true">
      <g transform="skewX(-12) translate(8,4)">
        <rect
          x="2"
          y="4"
          width="36"
          height="26"
          rx="4"
          stroke="#2BC2C6"
          strokeWidth="2.2"
          fill="rgba(16,60,82,0.55)"
        />
        <path
          d="M15 12l-5 5 5 5M25 12l5 5-5 5M22 10l-4 14"
          stroke="#E5FBFC"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect
          x="42"
          y="10"
          width="20"
          height="18"
          rx="3"
          stroke="#F5B718"
          strokeWidth="2"
          fill="rgba(245,183,24,0.12)"
        />
        <rect x="47" y="14" width="10" height="10" rx="1.5" fill="#F5B718" />
        <path
          d="M46 7v3M52 7v3M58 7v3M46 28v3M52 28v3M58 28v3"
          stroke="#F5B718"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

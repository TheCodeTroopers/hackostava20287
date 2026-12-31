"use client";

import React, { useEffect, useRef, useState } from "react";
import { X, Bell, CheckCircle2, Loader2, Share2, Mail, Calendar, User, GraduationCap } from "lucide-react";
import { EVENT_CONFIG } from "@/lib/eventConfig";
import { SectionDivider } from "./OrnamentalSvg";

export function NotifyModal({
  open,
  onClose,
  guestName,
}: {
  open: boolean;
  onClose: () => void;
  guestName?: string | null;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [college, setCollege] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  // Pre-fill personalized ?team= name if present
  useEffect(() => {
    if (open && guestName && !name) {
      setName(guestName);
    }
  }, [open, guestName, name]);

  useEffect(() => {
    if (!open) return;
    setError(null);
    window.setTimeout(() => {
      if (successMsg) closeBtnRef.current?.focus();
      else nameInputRef.current?.focus();
    }, 40);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose, successMsg]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (trimmedName.length < 2) {
      setError("Please enter your full name.");
      nameInputRef.current?.focus();
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/notify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          college: college.trim(),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        message?: string;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setError(data.error || "Could not save your details. Please try again.");
        return;
      }

      try {
        window.localStorage.setItem("hackotsava2027_notified_email", trimmedEmail);
      } catch {
        // ignore storage errors
      }
      setSuccessMsg(
        data.message || `You're on the list, ${trimmedName}! We'll email you the instant registrations open.`
      );
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const shareText = encodeURIComponent(
    `Hackotsava 2027 is coming soon to SMVITM, Udupi! Join the early-access list: ${typeof window !== "undefined" ? window.location.origin : EVENT_CONFIG.siteUrl}`
  );
  const whatsappUrl = `https://wa.me/?text=${shareText}`;

  return (
    <div
      className="animate-modal-backdrop fixed inset-0 z-[70] flex items-center justify-center p-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] bg-[#200505]/90 sm:bg-[#200505]/80 sm:backdrop-blur-sm overflow-y-auto thin-scroll"
      role="dialog"
      aria-modal="true"
      aria-labelledby="notify-modal-title"
      onClick={onClose}
    >
      <div
        className="animate-modal-card relative my-auto w-full max-w-md max-h-[calc(100dvh-2rem)] overflow-y-auto thin-scroll rounded-3xl border-2 border-[#DFA75E]/80 parchment-surface p-5 sm:p-8 shadow-scroll"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="absolute inset-0 paper-grain-overlay opacity-70 pointer-events-none" aria-hidden="true" />
        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          aria-label="Close notification form"
          className="absolute right-3.5 top-3.5 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#C99156]/60 bg-[#FFF6E6]/90 text-[#3B1010] hover:bg-[#5C0607] hover:text-[#FBEDD6] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="relative z-10">
          {successMsg ? (
            <div className="text-center py-2">
              <div className="mx-auto mb-3 inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#4D7728]/15 border border-[#4D7728]/40 text-[#3E6A1A]">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-[#8A3D05]">
                Scroll Seal Reserved
              </p>
              <h2
                id="notify-modal-title"
                className="mt-1 font-display text-3xl leading-[1.28] text-[#4D0708]"
              >
                You&apos;re on the List!
              </h2>
              <SectionDivider className="my-3.5" />
              <p className="text-sm leading-relaxed text-[#4E2A1E]">{successMsg}</p>

              <div className="mt-6 flex flex-col gap-2.5">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-maroon inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-bold tracking-wide"
                >
                  <Share2 className="w-4 h-4 text-[#F4D092]" />
                  <span>Share with Your Squad</span>
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  className="btn-parchment-outline rounded-full px-6 py-2.5 text-sm font-bold"
                >
                  Back to Scroll
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="text-center">
                <div className="mx-auto mb-2.5 inline-flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-b from-[#7B1412] to-[#4A0607] border-2 border-[#E9B86C] text-[#FFF1D0] shadow-[0_6px_16px_rgba(64,6,7,0.35)]">
                  <Bell className="w-5 h-5" />
                </div>

                <p className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-[#8A3D05]">
                  Early Access · {EVENT_CONFIG.name}
                </p>
                <h2
                  id="notify-modal-title"
                  className="mt-1 font-display text-3xl leading-[1.28] text-[#4D0708]"
                >
                  Notify Me First
                </h2>
                <SectionDivider className="my-3" />
                <p className="text-xs sm:text-sm leading-relaxed text-[#522D20]">
                  Enter your name and email to get notified the moment registrations, challenges, and the official site go live.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="mt-4 space-y-3" noValidate>
                <div>
                  <label
                    htmlFor="notify-name"
                    className="block text-xs font-extrabold uppercase tracking-[0.12em] text-[#4A1C12] mb-1"
                  >
                    Full Name <span className="text-[#8A2218]">*</span>
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8A5A35]" />
                    <input
                      ref={nameInputRef}
                      id="notify-name"
                      name="name"
                      type="text"
                      required
                      autoComplete="name"
                      placeholder="e.g. Aarav Shetty"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full min-h-[44px] rounded-xl border border-[#C68D51]/70 bg-[#FFF9ED] pl-10 pr-4 py-2.5 text-base sm:text-sm font-semibold text-[#36120E] placeholder:text-[#9C7B63]/75 focus:border-[#5C0607] focus:outline-none focus:ring-2 focus:ring-[#DEA975]/60 transition"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="notify-email"
                    className="block text-xs font-extrabold uppercase tracking-[0.12em] text-[#4A1C12] mb-1"
                  >
                    Email Address <span className="text-[#8A2218]">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8A5A35]" />
                    <input
                      id="notify-email"
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full min-h-[44px] rounded-xl border border-[#C68D51]/70 bg-[#FFF9ED] pl-10 pr-4 py-2.5 text-base sm:text-sm font-semibold text-[#36120E] placeholder:text-[#9C7B63]/75 focus:border-[#5C0607] focus:outline-none focus:ring-2 focus:ring-[#DEA975]/60 transition"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="notify-college"
                    className="block text-xs font-extrabold uppercase tracking-[0.12em] text-[#4A1C12] mb-1"
                  >
                    College / Organization <span className="text-[#8C6A52] font-semibold normal-case tracking-normal">(optional)</span>
                  </label>
                  <div className="relative">
                    <GraduationCap className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8A5A35]" />
                    <input
                      id="notify-college"
                      name="college"
                      type="text"
                      autoComplete="organization"
                      placeholder="e.g. SMVITM, Udupi"
                      value={college}
                      onChange={(e) => setCollege(e.target.value)}
                      className="w-full min-h-[44px] rounded-xl border border-[#C68D51]/70 bg-[#FFF9ED] pl-10 pr-4 py-2.5 text-base sm:text-sm font-semibold text-[#36120E] placeholder:text-[#9C7B63]/75 focus:border-[#5C0607] focus:outline-none focus:ring-2 focus:ring-[#DEA975]/60 transition"
                    />
                  </div>
                </div>

                {error && (
                  <p role="alert" className="rounded-lg border border-[#A6281F]/35 bg-[#FCEBE8] px-3 py-2 text-xs font-bold text-[#7A1610]">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-maroon mt-1 w-full inline-flex items-center justify-center gap-2 rounded-full border border-[#E8B46D]/80 px-6 py-3 text-sm font-bold tracking-wide disabled:opacity-70"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-[#F4D092]" />
                      <span>Reserving Your Spot…</span>
                    </>
                  ) : (
                    <>
                      <Bell className="w-4 h-4 text-[#F4D092]" />
                      <span>Notify Me When Live</span>
                    </>
                  )}
                </button>
              </form>

              <div className="mt-4 pt-3.5 border-t border-[#C99156]/35 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#5F3A2E]">
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <Calendar className="w-3.5 h-3.5 text-[#8A3D05]" />
                  {EVENT_CONFIG.dateLabel}
                </span>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-bold text-[#1E5466] hover:text-[#5C0607] underline underline-offset-2"
                >
                  <Share2 className="w-3 h-3" />
                  Share on WhatsApp
                </a>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

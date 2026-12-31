import { GLIMPSE_PHOTOS } from "./glimpseConfig";

export interface IntroPhotoItem {
  id: string;
  src: string;
  fallbackSrc: string;
  alt: string;
  caption: string;
}

export interface ReelCue {
  /** Time (in seconds) within the 21s timeline when the shutter changes photo */
  at: number;
  /** Photo index (0..4) shown on this shutter click */
  photoIndex: number;
  /** Optional subtle intensity multiplier for slow "tuk... tuk... tuk" ending */
  intensity: number;
}

/**
 * Single source of truth for ALL Cinematic Theatre Intro timings, copy, assets,
 * audio paths, and photo reel pacing. Adjust values here to tune the 21s sequence.
 */
export const INTRO_CONFIG = {
  /** Session flag — plays once per browser session (use ?intro=1 to force replay) */
  sessionKey: "hackotsava2027_intro_seen_v1",

  /** Total continuous runtime in seconds */
  totalDurationS: 16.0,

  /** Text typed automatically inside the glowing search bar */
  searchText: "Hackotsava 2027",

  /** Copy shown across Theatre Legacy & Title Reveal scenes */
  legacyLine: "The Legacy Returns...",
  kickerText: "A National Level Hackathon",
  titlePrefix: "H",
  titleMain: "ACKOTSAVA",
  titleYear: "2027",
  taglineText: "Imagine • Create • Celebrate",

  /** Custom illustration plates (falls back cleanly to detailed SVG if missing) */
  assets: {
    maroonBackdrop: "/assets/maroon-backdrop.jpg",
    projector: "/assets/intro-projector.jpg",
    filmScreen: "/assets/intro-film-screen.jpg",
    cinemaHall: "/assets/intro-cinema-hall.jpg",
    theatreSeats: "/assets/intro-theatre-seats.jpg",
    parchment: "/assets/parchment-texture.jpg",
    logo: "/assets/logo.png",
  },

  /** Scene timing windows (in seconds, continuous — zero hard cuts) */
  scenes: {
    /** 1. Atmospheric Coastal Karnataka etching + orbital golden rings (no logo) */
    slash: { start: 0.0, end: 0.6 },
    /** 2. Search bar slams LEFT -> CENTER with impact boom & camera shake */
    searchBar: { start: 0.6, end: 1.15 },
    /** 3. Auto-typing "Hackotsava 2027" with cursor + real mechanical key audio */
    typing: { start: 1.15, end: 2.75 },
    /** 4. Enter key presses down with click + punch shake + golden flash */
    enter: { start: 2.75, end: 3.35 },
    /** 5. Search bar & text shatter into drifting gold bokeh particles */
    disperse: { start: 3.35, end: 4.55 },
    /** 6. Vintage 90s projector beam & 3 -> 2 -> 1 leader countdown */
    projector: { start: 4.55, end: 7.55 },
    /** 7. Rectangular 35mm photo reel -> slows (tuk..tuk..tuk) -> expands straight into theatre */
    photoReel: { start: 7.55, end: 12.55, expandStart: 12.0 },
    /** 8. Red curtains, spotlight & seats — "The Legacy Returns..." */
    legacy: { start: 12.55, end: 14.65 },
    /** 9. Curtains close directly over Legacy (14.65-15.28) then open (15.34-16.0) onto sealed scroll */
    exit: { start: 14.65, closeEnd: 15.28, openStart: 15.34, end: 16.0 },
  },

  /** Countdown beep moments inside Scene 6 (4.55-7.55s) */
  countdownCues: [
    { at: 4.9, digit: 3, freq: 880 },
    { at: 5.77, digit: 2, freq: 980 },
    { at: 6.64, digit: 1, freq: 1120 },
  ] as const,

  /**
   * 5 intro photos loaded directly from the real local Hackotsava 2025 photos
   * in `GLIMPSE_PHOTOS` (indices 0..4, ending on the Winners trophy photo!).
   * Zero Unsplash demo URLs and zero missing `/intro/photos/*.jpg` 404 requests.
   */
  photos: [0, 1, 2, 3, 4].map((i): IntroPhotoItem => {
    const item = GLIMPSE_PHOTOS[i % GLIMPSE_PHOTOS.length];
    return {
      id: `intro-photo-${i + 1}`,
      src: item.src,
      fallbackSrc: item.src,
      alt: item.alt,
      caption: item.caption,
    };
  }),

  /**
   * Set to `true` only if you add custom MP3 files into `/public/intro/audio/`.
   * Keeping this `false` uses the built-in Web Audio synthesizer with zero 404 console errors.
   */
  useCustomAudio: false,

  /**
   * Optional custom audio clips placed in `/intro/audio/`.
   * Any missing file automatically synthesizes via Web Audio API.
   */
  audioUrls: {
    slash: "/intro/audio/slash.mp3",
    key: "/intro/audio/key.mp3",
    enter: "/intro/audio/enter.mp3",
    beep: "/intro/audio/beep.mp3",
    shutter: "/intro/audio/shutter.mp3",
    curtain: "/intro/audio/curtain.mp3",
  },
} as const;

/**
 * Deterministic shutter timeline for Scene 7 (7.55s - 12.0s):
 * - First 3 photos steadily one by one (0.72s each)
 * - Accelerates into rapid cinema reel flicking (0.07s - 0.14s)
 * - Decelerates into heavy dramatic "tuk... tuk... tuk..." stopping cleanly on photo #5 (index 4)
 */
export const PHOTO_REEL_CUES: ReelCue[] = [
  // Steady opening (3 clear photos)
  { at: 7.55, photoIndex: 0, intensity: 0.9 },
  { at: 8.27, photoIndex: 1, intensity: 0.9 },
  { at: 8.99, photoIndex: 2, intensity: 0.95 },

  // Ramp up to very fast flicking
  { at: 9.55, photoIndex: 3, intensity: 0.72 },
  { at: 9.77, photoIndex: 4, intensity: 0.65 },
  { at: 9.92, photoIndex: 0, intensity: 0.58 },
  { at: 10.03, photoIndex: 1, intensity: 0.54 },
  { at: 10.12, photoIndex: 2, intensity: 0.5 },
  { at: 10.2, photoIndex: 3, intensity: 0.48 },
  { at: 10.27, photoIndex: 4, intensity: 0.48 },
  { at: 10.34, photoIndex: 0, intensity: 0.5 },
  { at: 10.42, photoIndex: 1, intensity: 0.52 },
  { at: 10.51, photoIndex: 2, intensity: 0.56 },
  { at: 10.61, photoIndex: 3, intensity: 0.62 },
  { at: 10.73, photoIndex: 4, intensity: 0.68 },
  { at: 10.88, photoIndex: 0, intensity: 0.74 },

  // Dramatic slow down: tuk... tuk... tuk... landing on photo #5 (index 4)
  { at: 11.07, photoIndex: 1, intensity: 0.85 },
  { at: 11.31, photoIndex: 2, intensity: 0.95 },
  { at: 11.59, photoIndex: 3, intensity: 1.05 },
  { at: 11.89, photoIndex: 4, intensity: 1.2 },
];

/** Compute exact character count typed at timestamp `t` (linear + slight punctuation pause feel) */
export function getTypedLength(t: number): number {
  const { start, end } = INTRO_CONFIG.scenes.typing;
  if (t <= start) return 0;
  if (t >= end) return INTRO_CONFIG.searchText.length;
  const p = (t - start) / (end - start);
  return Math.min(
    INTRO_CONFIG.searchText.length,
    Math.floor(p * INTRO_CONFIG.searchText.length) + 1,
  );
}

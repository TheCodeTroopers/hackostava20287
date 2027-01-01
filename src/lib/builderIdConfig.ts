import { EVENT_CONFIG } from "./eventConfig";

export type BadgeSkinId =
  | "coastal-maroon"
  | "heritage-gold"
  | "midnight-tech"
  | "ocean-blue";

export type BadgeOrientation = "portrait" | "landscape";
export type BadgeFinish = "glossy" | "holographic" | "metallic" | "matte";
export type BadgeAnimationMode = "float" | "rotate" | "swing";

export interface BadgeSkin {
  id: BadgeSkinId;
  name: string;
  swatch: string;
  swatchAccent: string;
  cardBgTop: string;
  cardBgMid: string;
  cardBgBottom: string;
  frameOuter: string;
  frameInner: string;
  accentPrimary: string;
  accentSecondary: string;
  pillBg: string;
  pillText: string;
  titleColor: string;
  bodyColor: string;
  mutedColor: string;
  waveDark: string;
  waveLight: string;
  waveFoam: string;
  strapColor: string;
  strapInk: string;
  metal: "gold" | "silver" | "graphite";
  artOverlayAlpha: number;
  qrBg: string;
  qrFg: string;
  isDark: boolean;
  studioBg: string;
}

export const BADGE_SKINS: Record<BadgeSkinId, BadgeSkin> = {
  "coastal-maroon": {
    id: "coastal-maroon",
    name: "Classic Navy",
    swatch: "#061B2E",
    swatchAccent: "#F0C656",
    cardBgTop: "#F5F3EE",
    cardBgMid: "#F5F3EE",
    cardBgBottom: "#EFECE4",
    frameOuter: "#061B2E",
    frameInner: "#D5CEC0",
    accentPrimary: "#061B2E",
    accentSecondary: "#189AB4",
    pillBg: "#F0C656",
    pillText: "#111827",
    titleColor: "#091E33",
    bodyColor: "#111827",
    mutedColor: "#4B5563",
    waveDark: "#061B2E",
    waveLight: "#12738F",
    waveFoam: "#EDF8FA",
    strapColor: "#F4ECDC",
    strapInk: "#0B1F33",
    metal: "gold",
    artOverlayAlpha: 0.2,
    qrBg: "#F5F3EE",
    qrFg: "#0B1624",
    isDark: false,
    studioBg: "#051626",
  },
  "heritage-gold": {
    id: "heritage-gold",
    name: "Royal Maroon",
    swatch: "#5E0D12",
    swatchAccent: "#E8DDD0",
    cardBgTop: "#FBF6EE",
    cardBgMid: "#F8F0E4",
    cardBgBottom: "#F1E5D3",
    frameOuter: "#5E0D12",
    frameInner: "#D8C6B2",
    accentPrimary: "#5E0D12",
    accentSecondary: "#C88A2E",
    pillBg: "#F0C656",
    pillText: "#32070A",
    titleColor: "#42090D",
    bodyColor: "#261010",
    mutedColor: "#6B423D",
    waveDark: "#5E0D12",
    waveLight: "#9A2E34",
    waveFoam: "#F8ECE6",
    strapColor: "#F4ECDC",
    strapInk: "#42090D",
    metal: "gold",
    artOverlayAlpha: 0.22,
    qrBg: "#FBF6EE",
    qrFg: "#2C0908",
    isDark: false,
    studioBg: "#280507",
  },
  "ocean-blue": {
    id: "ocean-blue",
    name: "Ocean Teal",
    swatch: "#0E5A72",
    swatchAccent: "#56D5C9",
    cardBgTop: "#EEF6F8",
    cardBgMid: "#EAF4F7",
    cardBgBottom: "#E0EEF2",
    frameOuter: "#0A465A",
    frameInner: "#B7D3DC",
    accentPrimary: "#0A465A",
    accentSecondary: "#24A5BC",
    pillBg: "#F0C656",
    pillText: "#0B2433",
    titleColor: "#0A2538",
    bodyColor: "#0B2433",
    mutedColor: "#3F6275",
    waveDark: "#0A465A",
    waveLight: "#1F8BA6",
    waveFoam: "#F0FBFE",
    strapColor: "#F4ECDC",
    strapInk: "#0A2538",
    metal: "gold",
    artOverlayAlpha: 0.2,
    qrBg: "#EEF6F8",
    qrFg: "#0B2433",
    isDark: false,
    studioBg: "#05202B",
  },
  "midnight-tech": {
    id: "midnight-tech",
    name: "Royal Violet",
    swatch: "#2B1147",
    swatchAccent: "#C7A6F5",
    cardBgTop: "#140A29",
    cardBgMid: "#1B0E36",
    cardBgBottom: "#0F071E",
    frameOuter: "#C7A6F5",
    frameInner: "#4D2E78",
    accentPrimary: "#C7A6F5",
    accentSecondary: "#F0C656",
    pillBg: "#F0C656",
    pillText: "#1C0B33",
    titleColor: "#F8F5FF",
    bodyColor: "#EAE3F8",
    mutedColor: "#B3A1D4",
    waveDark: "#240D42",
    waveLight: "#6E3DB0",
    waveFoam: "#EFE8FF",
    strapColor: "#1B0D33",
    strapInk: "#F4ECDC",
    metal: "gold",
    artOverlayAlpha: 0.16,
    qrBg: "#FFFFFF",
    qrFg: "#140A29",
    isDark: true,
    studioBg: "#0D061A",
  },
};

export const BADGE_SKIN_LIST: BadgeSkin[] = [
  BADGE_SKINS["coastal-maroon"],
  BADGE_SKINS["heritage-gold"],
  BADGE_SKINS["ocean-blue"],
  BADGE_SKINS["midnight-tech"],
];

export const BADGE_ROLES = [
  "Builder (Participant)",
  "Builder",
  "Developer",
  "Designer",
  "AI Engineer",
  "Mentor",
  "Judge",
  "Organizer",
  "Volunteer",
  "Speaker",
] as const;

export const CITY_SUGGESTIONS = [
  "Udupi",
  "Mangaluru",
  "Bengaluru",
  "Bantakal",
  "Manipal",
  "Mysuru",
  "Hubballi",
  "Shivamogga",
  "Mumbai",
  "Hyderabad",
  "Chennai",
  "Pune",
] as const;

export const BADGE_FINISHES: { id: BadgeFinish; label: string }[] = [
  { id: "glossy", label: "Glossy" },
  { id: "holographic", label: "Holo" },
  { id: "metallic", label: "Metal" },
  { id: "matte", label: "Matte" },
];

export const BADGE_ANIMATIONS: { id: BadgeAnimationMode; label: string }[] = [
  { id: "float", label: "Float" },
  { id: "rotate", label: "Rotate" },
  { id: "swing", label: "Swing" },
];

export interface BuilderProfile {
  name: string;
  role: string;
  college: string;
  location: string;
  photoDataUrl: string | null;
  photoZoom: number;
  photoOffsetY: number;
  builderId: string;
}

export const BUILDER_ID_STORAGE_KEY = "hackotsava2027_builder_profile_v1";

/** Generates a unique public-style identifier formatted like HTS27-048291 */
export function generateBuilderId(): string {
  const bytes = new Uint32Array(1);
  if (typeof window !== "undefined" && window.crypto?.getRandomValues) {
    window.crypto.getRandomValues(bytes);
  } else {
    bytes[0] = Math.floor(Math.random() * 999999);
  }
  const num = String((bytes[0] % 900000) + 100000);
  return `HTS27-${num}`;
}

export function getOfficialSiteUrl(): string {
  return EVENT_CONFIG.siteUrl;
}

export interface PartnerItem {
  id: string;
  name: string;
  role: string;
  logoSrc?: string;
  isOpenSlot?: boolean;
}

/**
 * Single source of truth for the "Proud Partners" sponsor strip in Builder ID Studio.
 * Only add real MNC/company logos here once sponsorship is officially confirmed.
 */
export const BUILDER_PARTNERS: PartnerItem[] = [
  {
    id: "smvitm",
    name: "SMVITM, Udupi",
    role: "Host Institute",
    logoSrc: "/assets/smvitm-logo.png",
  },
  {
    id: "sode-trust",
    name: "Sode Trust",
    role: "Patron",
  },
  {
    id: "slot-title",
    name: "Title Partner",
    role: "Slot Open",
    isOpenSlot: true,
  },
  {
    id: "slot-cloud",
    name: "Cloud Partner",
    role: "Slot Open",
    isOpenSlot: true,
  },
  {
    id: "slot-ai",
    name: "AI Partner",
    role: "Slot Open",
    isOpenSlot: true,
  },
  {
    id: "slot-devtools",
    name: "DevTools Partner",
    role: "Slot Open",
    isOpenSlot: true,
  },
  {
    id: "slot-community",
    name: "Community",
    role: "Slot Open",
    isOpenSlot: true,
  },
];

export function buildLinkedInPostText(profile: BuilderProfile): string {
  const roleLabel = profile.role.trim() || "Builder";
  const orgLine = profile.college.trim()
    ? ` representing ${profile.college.trim()}`
    : "";
  return [
    `I'm part of Hackotsava 2027! 🚀`,
    ``,
    `Joining Coastal Karnataka's flagship national-level hackathon as a ${roleLabel}${orgLine} — building, solving, and innovating for real-world impact.`,
    ``,
    `Here's my official Builder ID: ${profile.builderId}`,
    `Explore & generate yours: ${EVENT_CONFIG.siteUrl}/id-card`,
    ``,
    `#Hackotsava2027 #Hackothsava2027 #Builder #Hackathon #SMVITM #Udupi #TechForImpact`,
  ].join("\n");
}

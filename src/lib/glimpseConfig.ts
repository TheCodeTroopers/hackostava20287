export interface GlimpsePhoto {
  id: string;
  src: string;
  alt: string;
  caption: string;
  fallbackLabel: string;
}

/**
 * Single source of truth for the real Hackotsava 2025 event photos shown inside
 * both the opening Cinematic Theatre Intro (first 5 items, ending on Winners!)
 * and the curved wavy Glimpse film strip / mobile carousel.
 * All paths use exact case-sensitive filenames and %20 URL-encoding so every image
 * loads reliably on localhost, Vercel, and Linux hosting (Hostinger).
 */
export const GLIMPSE_PHOTOS: GlimpsePhoto[] = [
  {
    id: "coding-sprint",
    src: "/assets/image/IMG_1086.JPG",
    alt: "Hackotsava participants coding side-by-side on laptops during the sprint",
    caption: "Hackathon Coding Sprint",
    fallbackLabel: "Coding Sprint",
  },
  {
    id: "team-brainstorm",
    src: "/assets/image/IMG_1079.JPG",
    alt: "Students brainstorming and discussing their project ideas together",
    caption: "Team Brainstorming",
    fallbackLabel: "Team Brainstorming",
  },
  {
    id: "mentor-review",
    src: "/assets/image/IMG_1084.JPG",
    alt: "Faculty and mentors reviewing a participant team's progress",
    caption: "Mentorship & Jury Reviews",
    fallbackLabel: "Mentorship",
  },
  {
    id: "coding-hall",
    src: "/assets/image/IMG_1085.JPG",
    alt: "Packed hackathon computer lab with builders focused on their screens",
    caption: "National Coding Hall",
    fallbackLabel: "Coding Hall",
  },
  {
    id: "winners-trophy",
    src: "/assets/image/WhatsApp%20Image%202026-12-31%20at%2021.30.28.jpeg",
    alt: "Hackotsava 2025 winning team lifting the trophy and prize cheque on stage",
    caption: "Hackotsava 2025 Winners",
    fallbackLabel: "Winners Trophy",
  },
  {
    id: "smvitm-guests",
    src: "/assets/image/DSC00818.JPG",
    alt: "SMVITM leadership and guests standing before the college emblem",
    caption: "SMVITM Leadership & Guests",
    fallbackLabel: "SMVITM Guests",
  },
  {
    id: "consolation-team-1",
    src: "/assets/image/WhatsApp%20Image%202026-12-31%20at%2021.31.04.jpeg",
    alt: "Hackotsava 2025 consolation prize winning team receiving their cheque on stage",
    caption: "Finalist Prize Winners",
    fallbackLabel: "Finalist Awards",
  },
  {
    id: "consolation-team-2",
    src: "/assets/image/WhatsApp%20Image%202026-12-31%20at%2021.32.11.jpeg",
    alt: "Hackotsava 2025 team celebrating with certificates and prize cheque",
    caption: "Champions & Memories",
    fallbackLabel: "Awards Ceremony",
  },
];

export const GLIMPSE_ASSETS = {
  backdrop: "/assets/glimpse-backdrop.jpg",
  parchment: "/assets/parchment-texture.jpg",
  logo: "/assets/logo.png",
  templeSketch: "/assets/glimpse-temple-sketch.jpg",
  lighthouseSketch: "/assets/glimpse-lighthouse-sketch.jpg",
} as const;

export interface GlimpsePhoto {
  id: string;
  src: string;
  alt: string;
  caption: string;
  fallbackLabel: string;
}

/**
 * Single source of truth for the 5 past-edition photos shown inside the
 * curved wavy film strip. Uses reliable Unsplash CDN photos for preview —
 * replace any URL here with real Hackotsava photos (e.g. "/assets/glimpse-1.jpg")
 * whenever you're ready!
 */
export const GLIMPSE_PHOTOS: GlimpsePhoto[] = [
  {
    id: "auditorium",
    src: "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=800&q=80",
    alt: "Auditorium filled with students facing a big stage screen",
    caption: "Grand Opening Auditorium",
    fallbackLabel: "Main Auditorium",
  },
  {
    id: "students-laptop",
    src: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80",
    alt: "Students collaborating closely around a laptop",
    caption: "Late-Night Brainstorming",
    fallbackLabel: "Team Collaboration",
  },
  {
    id: "hackathon-hall",
    src: "https://images.unsplash.com/photo-1504384764586-bb4cdc1707b0?auto=format&fit=crop&w=800&q=80",
    alt: "Participants coding together in a bustling hackathon hall",
    caption: "National Coding Sprint",
    fallbackLabel: "Coding Hall",
  },
  {
    id: "speaker-mic",
    src: "https://images.unsplash.com/photo-1679579664878-2c025e3f87b0?auto=format&fit=crop&w=800&q=80",
    alt: "Woman speaker presenting with a microphone on stage",
    caption: "Live Pitch & Demos",
    fallbackLabel: "Stage Presentation",
  },
  {
    id: "winning-team",
    src: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=800&q=80",
    alt: "Smiling college student team celebrating together",
    caption: "Champions & Memories",
    fallbackLabel: "Trophy Celebration",
  },
];

export const GLIMPSE_ASSETS = {
  backdrop: "/assets/glimpse-backdrop.jpg",
  parchment: "/assets/parchment-texture.jpg",
  logo: "/assets/logo.png",
  templeSketch: "/assets/glimpse-temple-sketch.jpg",
  lighthouseSketch: "/assets/glimpse-lighthouse-sketch.jpg",
} as const;

import type { MetadataRoute } from "next";
import { EVENT_CONFIG } from "@/lib/eventConfig";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${EVENT_CONFIG.name} — ${EVENT_CONFIG.kicker}`,
    short_name: "Hackotsava",
    description: `${EVENT_CONFIG.name} at ${EVENT_CONFIG.venue}. ${EVENT_CONFIG.tagline}.`,
    start_url: "/",
    display: "standalone",
    background_color: "#240506",
    theme_color: "#3B1010",
    icons: [
      {
        src: "/assets/logo.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}

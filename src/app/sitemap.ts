import type { MetadataRoute } from "next";
import { EVENT_CONFIG } from "@/lib/eventConfig";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: EVENT_CONFIG.siteUrl,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
  ];
}

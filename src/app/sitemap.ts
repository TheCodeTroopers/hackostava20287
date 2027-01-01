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
    {
      url: `${EVENT_CONFIG.siteUrl}/id-card`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.9,
    },
  ];
}

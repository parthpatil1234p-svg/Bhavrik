import { MetadataRoute } from "next";
import { SEED_ITEMS } from "@/lib/seed-data";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://bhavrik.in";

  const itemUrls = SEED_ITEMS.map((item) => ({
    url: `${baseUrl}/item/${item.slug}`,
    lastModified: new Date(),
    changeFrequency: "hourly" as const,
    priority: 0.8,
  }));

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "always" as const,
      priority: 1.0,
    },
    ...itemUrls,
  ];
}

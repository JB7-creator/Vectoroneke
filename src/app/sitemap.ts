import type { MetadataRoute } from "next";
import { INSIGHTS } from "@/features/insights/data";
import { SOLUTIONS } from "@/features/projects/data";
import { getSiteUrl } from "@/lib/site-config";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getSiteUrl();
  const staticRoutes = [
    "",
    "/about",
    "/what-we-solve",
    "/solutions",
    "/how-we-work",
    "/insights",
    "/business-assessment",
    "/contact",
    "/privacy",
  ];

  return [
    ...staticRoutes.map((route) => ({
      url: `${baseUrl}${route}`,
      changeFrequency: "weekly" as const,
      priority: route === "" ? 1 : route === "/business-assessment" ? 0.9 : 0.7,
    })),
    ...SOLUTIONS.map((item) => ({
      url: `${baseUrl}/solutions/${item.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...INSIGHTS.map((article) => ({
      url: `${baseUrl}/insights/${article.slug}`,
      lastModified: article.updatedAt ?? article.publishedAt,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}

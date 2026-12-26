import type { MetadataRoute } from "next";
import { getPublishedInsights } from "@/features/insights/repository";
import { getPublishedSolutions } from "@/features/projects/repository";
import { getSiteUrl } from "@/lib/site-config";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();
  const [solutions, insights] = await Promise.all([
    getPublishedSolutions(),
    getPublishedInsights(),
  ]);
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
    ...solutions.map((item) => ({
      url: `${baseUrl}/solutions/${item.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...insights.map((article) => ({
      url: `${baseUrl}/insights/${article.slug}`,
      lastModified: article.updatedAt ?? article.publishedAt,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}

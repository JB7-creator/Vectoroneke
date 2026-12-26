import "server-only";

import { INSIGHTS } from "@/features/insights/data";
import type { InsightArticle } from "@/features/insights/types";
import { isMissingRelationError } from "@/lib/supabase/errors";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { InsightRow } from "@/types/database";

function mapRowToArticle(row: InsightRow): InsightArticle {
  return {
    slug: row.slug,
    title: row.title,
    summary: row.summary,
    author: row.author_name || "Vector One Studio",
    authorRole: row.author_role || "Operating note",
    publishedAt: (row.published_at ?? row.created_at).slice(0, 10),
    updatedAt: row.updated_at ? row.updated_at.slice(0, 10) : undefined,
    category: row.category_name || "Operations",
    tags: Array.isArray(row.tags) ? row.tags : [],
    readingTime: `${row.reading_time_minutes ?? 3} min read`,
    imageSrc: row.cover_image_url || "/images/operations-whiteboard.jpg",
    imageAlt: row.cover_image_alt || row.title,
    relatedSolutionSlug: Array.isArray(row.related_solution_slugs)
      ? row.related_solution_slugs[0]
      : undefined,
    editorialNote:
      row.editorial_note ||
      "This note reflects Vector One's operational perspective, not a guaranteed outcome.",
    content: Array.isArray(row.content_blocks)
      ? row.content_blocks.map((b) => ({
          heading: b.heading,
          paragraphs: Array.isArray(b.paragraphs) ? b.paragraphs : [],
          bullets: Array.isArray(b.bullets) && b.bullets.length > 0 ? b.bullets : undefined,
        }))
      : [],
  };
}

export async function getPublishedInsights(): Promise<InsightArticle[]> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return INSIGHTS;

  const { data, error } = await supabase
    .from("insights")
    .select("*")
    .eq("publish_status", "published")
    .order("published_at", { ascending: false, nullsFirst: false });

  if (error) {
    if (isMissingRelationError(error)) return INSIGHTS;
    return INSIGHTS;
  }

  return (data ?? []).map(mapRowToArticle);
}

export async function getPublishedInsightBySlug(slug: string): Promise<InsightArticle | null> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return INSIGHTS.find((a) => a.slug === slug) ?? null;

  const { data, error } = await supabase
    .from("insights")
    .select("*")
    .eq("slug", slug)
    .eq("publish_status", "published")
    .maybeSingle();

  if (error) {
    if (isMissingRelationError(error)) {
      return INSIGHTS.find((a) => a.slug === slug) ?? null;
    }
    return null;
  }

  return data ? mapRowToArticle(data) : null;
}

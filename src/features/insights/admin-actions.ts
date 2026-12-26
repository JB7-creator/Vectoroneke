"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/admin";
import { estimateReadingTimeMinutes } from "@/lib/money";
import { slugify, splitCommaTags } from "@/lib/supabase/errors";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { InsightContentBlock, InsightPublishStatus } from "@/types/database";

const blockSchema = z.object({
  heading: z.string().trim().min(1).max(200),
  paragraphs: z.array(z.string().trim().min(1)).default([]),
  bullets: z.array(z.string().trim().min(1)).optional().default([]),
  kind: z.enum(["editorial", "factual"]).optional().default("editorial"),
  sourceNote: z.string().trim().max(500).optional().default(""),
});

const insightFormSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(3, "Title is required.").max(240),
  slug: z.string().trim().max(120).optional().default(""),
  summary: z.string().trim().min(10, "Summary is required.").max(1000),
  categoryId: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v && z.string().uuid().safeParse(v).success ? v : null)),
  categoryName: z.string().trim().min(2).max(120),
  tagsText: z.string().max(1000).optional().default(""),
  contentBlocks: z.array(blockSchema).min(1, "Add at least one content section."),
  coverMediaId: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v && z.string().uuid().safeParse(v).success ? v : null)),
  coverImageUrl: z.string().trim().max(500).optional().default(""),
  coverImageAlt: z.string().trim().max(400).optional().default(""),
  authorName: z.string().trim().min(2).max(120),
  authorRole: z.string().trim().max(120).optional().default("Operating note"),
  editorialNote: z.string().trim().max(1000).optional().default(""),
  seoTitle: z.string().trim().max(180).optional().default(""),
  seoDescription: z.string().trim().max(320).optional().default(""),
  relatedSolutionSlugsText: z.string().max(500).optional().default(""),
  relatedServiceSlugsText: z.string().max(500).optional().default(""),
  publishStatus: z.enum(["draft", "in_review", "scheduled", "published", "archived"]).default("draft"),
  scheduledFor: z.string().trim().optional().default(""),
});

export async function saveInsightAction(
  input: unknown,
): Promise<{ ok: boolean; error?: string; id?: string }> {
  const admin = await requireAdmin();
  const parsed = insightFormSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid article data." };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false, error: "Supabase is not configured." };

  const d = parsed.data;
  const slug = slugify(d.slug || d.title);
  if (!slug) return { ok: false, error: "Could not derive a valid slug." };

  const blocks: InsightContentBlock[] = d.contentBlocks;
  const readingTimeMinutes = estimateReadingTimeMinutes(blocks);

  const payload = {
    slug,
    title: d.title,
    summary: d.summary,
    category_id: d.categoryId,
    category_name: d.categoryName,
    tags: splitCommaTags(d.tagsText),
    content_blocks: blocks,
    cover_media_id: d.coverMediaId,
    cover_image_url: d.coverImageUrl || null,
    cover_image_alt: d.coverImageAlt || d.title,
    author_name: d.authorName,
    author_role: d.authorRole,
    editorial_note: d.editorialNote,
    seo_title: d.seoTitle || d.title,
    seo_description: d.seoDescription || d.summary,
    related_solution_slugs: splitCommaTags(d.relatedSolutionSlugsText),
    related_service_slugs: splitCommaTags(d.relatedServiceSlugsText),
    reading_time_minutes: readingTimeMinutes,
    publish_status: d.publishStatus,
    published_at: d.publishStatus === "published" ? new Date().toISOString() : null,
    scheduled_for: d.scheduledFor ? new Date(d.scheduledFor).toISOString() : null,
    updated_by: admin.userId,
  };

  if (d.id) {
    const { error } = await supabase.from("insights").update(payload).eq("id", d.id);
    if (error) {
      return {
        ok: false,
        error: error.code === "23505" ? "An article with this slug already exists." : "Could not update article.",
      };
    }
    revalidatePath("/admin/insights");
    revalidatePath(`/admin/insights/${d.id}`);
    revalidatePath("/insights");
    revalidatePath(`/insights/${slug}`);
    return { ok: true, id: d.id };
  }

  const { data, error } = await supabase
    .from("insights")
    .insert({ ...payload, created_by: admin.userId })
    .select("id")
    .single();
  if (error || !data) {
    return {
      ok: false,
      error: error?.code === "23505" ? "An article with this slug already exists." : "Could not create article.",
    };
  }
  revalidatePath("/admin/insights");
  revalidatePath("/insights");
  return { ok: true, id: data.id };
}

export async function setInsightPublishStatusAction(
  id: string,
  publishStatus: InsightPublishStatus,
): Promise<{ ok: boolean; error?: string }> {
  const admin = await requireAdmin();
  if (!z.string().uuid().safeParse(id).success) return { ok: false, error: "Invalid ID." };
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false, error: "Supabase is not configured." };

  const { data, error } = await supabase
    .from("insights")
    .update({
      publish_status: publishStatus,
      published_at: publishStatus === "published" ? new Date().toISOString() : undefined,
      updated_by: admin.userId,
    })
    .eq("id", id)
    .select("slug")
    .maybeSingle();

  if (error || !data) return { ok: false, error: "Could not change article status." };
  revalidatePath("/admin");
  revalidatePath("/admin/insights");
  revalidatePath(`/admin/insights/${id}`);
  revalidatePath("/insights");
  revalidatePath(`/insights/${data.slug}`);
  return { ok: true };
}

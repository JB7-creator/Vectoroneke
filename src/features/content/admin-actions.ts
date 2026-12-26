"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/admin";
import { slugify, splitLines } from "@/lib/supabase/errors";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { ContentStage, PlatformPostStatus } from "@/types/database";

const ideaSchema = z.object({
  brandIdentity: z.enum(["vector_one", "personal_creator"]),
  pillarId: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v && z.string().uuid().safeParse(v).success ? v : null)),
  topic: z.string().trim().min(2, "Topic is required.").max(240),
  audience: z.string().trim().max(240).optional().default(""),
  problemOrInterest: z.string().trim().max(2000).optional().default(""),
  researchNotes: z.string().trim().max(6000).optional().default(""),
  referenceLinksText: z.string().max(3000).optional().default(""),
  competitorExamplesText: z.string().max(3000).optional().default(""),
  sourceCitationsText: z.string().max(3000).optional().default(""),
  proposedAngle: z.string().trim().max(2000).optional().default(""),
  hookOptionsText: z.string().max(3000).optional().default(""),
  priority: z.enum(["low", "medium", "high"]).default("medium"),
});

export async function createContentIdeaAction(input: unknown) {
  const admin = await requireAdmin();
  const parsed = ideaSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid idea." };

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false, error: "Supabase not configured." };

  const d = parsed.data;
  const { error } = await supabase.from("content_ideas").insert({
    brand_identity: d.brandIdentity,
    pillar_id: d.pillarId,
    topic: d.topic,
    audience: d.audience || null,
    problem_or_interest: d.problemOrInterest,
    research_notes: d.researchNotes,
    reference_links: splitLines(d.referenceLinksText),
    competitor_examples: splitLines(d.competitorExamplesText),
    source_citations: splitLines(d.sourceCitationsText),
    proposed_angle: d.proposedAngle,
    hook_options: splitLines(d.hookOptionsText),
    priority: d.priority,
    owner_id: admin.userId,
    status: "new",
  });
  if (error) return { ok: false, error: "Could not save idea." };
  revalidatePath("/admin/content/ideas");
  return { ok: true };
}

export async function createContentPillarAction(input: {
  brandIdentity: "vector_one" | "personal_creator";
  name: string;
  description?: string;
}) {
  await requireAdmin();
  const name = input.name.trim();
  if (name.length < 2) return { ok: false, error: "Pillar name required." };
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false, error: "Supabase not configured." };

  const { error } = await supabase.from("content_pillars").insert({
    brand_identity: input.brandIdentity,
    slug: slugify(name),
    name,
    description: input.description?.trim() || null,
  });
  if (error) return { ok: false, error: error.code === "23505" ? "Pillar already exists." : "Could not add pillar." };
  revalidatePath("/admin/content/ideas");
  return { ok: true };
}

export async function promoteIdeaToProductionAction(ideaId: string) {
  const admin = await requireAdmin();
  if (!z.string().uuid().safeParse(ideaId).success) return { ok: false, error: "Invalid ID." };
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false, error: "Supabase not configured." };

  const { data: idea } = await supabase.from("content_ideas").select("*").eq("id", ideaId).maybeSingle();
  if (!idea) return { ok: false, error: "Idea not found." };

  const { error: insertErr } = await supabase.from("content_items").insert({
    idea_id: idea.id,
    brand_identity: idea.brand_identity,
    pillar_id: idea.pillar_id,
    title: idea.topic,
    stage: "script",
    hook: Array.isArray(idea.hook_options) ? (idea.hook_options[0] ?? "") : "",
    owner_id: admin.userId,
  });
  if (insertErr) return { ok: false, error: "Could not promote idea." };

  await supabase.from("content_ideas").update({ status: "promoted" }).eq("id", idea.id);
  revalidatePath("/admin/content/ideas");
  revalidatePath("/admin/content/board");
  return { ok: true };
}

const contentItemSchema = z.object({
  id: z.string().uuid().optional(),
  brandIdentity: z.enum(["vector_one", "personal_creator"]),
  pillarId: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v && z.string().uuid().safeParse(v).success ? v : null)),
  title: z.string().trim().min(2).max(240),
  stage: z
    .enum([
      "idea",
      "research",
      "script",
      "ready_to_record",
      "recorded",
      "editing",
      "review",
      "approved",
      "scheduled",
      "published",
      "repurposed",
    ])
    .default("idea"),
  format: z.string().trim().max(60).default("short_video"),
  targetDurationSeconds: z.string().trim().optional().default(""),
  hook: z.string().max(2000).optional().default(""),
  script: z.string().max(15000).optional().default(""),
  shotList: z.string().max(5000).optional().default(""),
  voiceover: z.string().max(8000).optional().default(""),
  captions: z.string().max(5000).optional().default(""),
  cta: z.string().max(1000).optional().default(""),
  editingNotes: z.string().max(5000).optional().default(""),
  approvalStatus: z.enum(["pending", "approved", "changes_requested"]).default("pending"),
  plannedPublishAt: z.string().trim().optional().default(""),
});

export async function saveContentItemAction(input: unknown) {
  const admin = await requireAdmin();
  const parsed = contentItemSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid content item." };

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false, error: "Supabase not configured." };

  const d = parsed.data;
  const dur = d.targetDurationSeconds ? Number.parseInt(d.targetDurationSeconds, 10) : null;
  const payload = {
    brand_identity: d.brandIdentity,
    pillar_id: d.pillarId,
    title: d.title,
    stage: d.stage,
    format: d.format,
    target_duration_seconds: dur && dur > 0 ? dur : null,
    hook: d.hook,
    script: d.script,
    shot_list: d.shotList,
    voiceover: d.voiceover,
    captions: d.captions,
    cta: d.cta,
    editing_notes: d.editingNotes,
    approval_status: d.approvalStatus,
    planned_publish_at: d.plannedPublishAt ? new Date(d.plannedPublishAt).toISOString() : null,
  };

  if (d.id) {
    const { error } = await supabase.from("content_items").update(payload).eq("id", d.id);
    if (error) return { ok: false, error: "Could not update item." };
  } else {
    const { error } = await supabase.from("content_items").insert({ ...payload, owner_id: admin.userId });
    if (error) return { ok: false, error: "Could not create item." };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/content/board");
  revalidatePath("/admin/content/calendar");
  return { ok: true };
}

export async function moveContentStageAction(id: string, stage: ContentStage) {
  await requireAdmin();
  if (!z.string().uuid().safeParse(id).success) return { ok: false, error: "Invalid ID." };
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false, error: "Supabase not configured." };

  const { error } = await supabase.from("content_items").update({ stage }).eq("id", id);
  if (error) return { ok: false, error: "Could not move stage." };
  revalidatePath("/admin");
  revalidatePath("/admin/content/board");
  return { ok: true };
}

const platformPostSchema = z.object({
  contentItemId: z.string().uuid(),
  brandIdentity: z.enum(["vector_one", "personal_creator"]),
  platform: z.enum(["tiktok", "instagram", "youtube_shorts", "facebook", "linkedin"]),
  accountIdentity: z.string().trim().max(160).optional().default(""),
  caption: z.string().max(4000).optional().default(""),
  hashtags: z.string().max(1000).optional().default(""),
  cta: z.string().max(500).optional().default(""),
  plannedPublishAt: z.string().trim().optional().default(""),
  actualPublishAt: z.string().trim().optional().default(""),
  publishedUrl: z
    .string()
    .trim()
    .max(500)
    .optional()
    .default("")
    .refine((v) => v === "" || /^https?:\/\//i.test(v), "Published URL must use http(s)."),
  status: z.enum(["draft", "scheduled", "published", "cancelled"]).default("draft"),
});

export async function createPlatformPostAction(input: unknown) {
  await requireAdmin();
  const parsed = platformPostSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid post." };

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false, error: "Supabase not configured." };

  const d = parsed.data;
  const { error } = await supabase.from("content_platform_posts").insert({
    content_item_id: d.contentItemId,
    brand_identity: d.brandIdentity,
    platform: d.platform,
    account_identity: d.accountIdentity,
    caption: d.caption,
    hashtags: d.hashtags,
    cta: d.cta,
    planned_publish_at: d.plannedPublishAt ? new Date(d.plannedPublishAt).toISOString() : null,
    actual_publish_at: d.actualPublishAt ? new Date(d.actualPublishAt).toISOString() : null,
    published_url: d.publishedUrl || null,
    status: d.status,
  });
  if (error) return { ok: false, error: "Could not save distribution record." };
  revalidatePath("/admin");
  revalidatePath("/admin/content/distribution");
  revalidatePath("/admin/content/calendar");
  return { ok: true };
}

export async function updatePlatformPostStatusAction(id: string, status: PlatformPostStatus, publishedUrl?: string) {
  await requireAdmin();
  if (!z.string().uuid().safeParse(id).success) return { ok: false, error: "Invalid ID." };
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false, error: "Supabase not configured." };

  const { error } = await supabase
    .from("content_platform_posts")
    .update({
      status,
      actual_publish_at: status === "published" ? new Date().toISOString() : undefined,
      published_url: publishedUrl?.trim() || undefined,
    })
    .eq("id", id);
  if (error) return { ok: false, error: "Could not update status." };
  revalidatePath("/admin/content/distribution");
  revalidatePath("/admin/content/calendar");
  return { ok: true };
}

/**
 * Parses an optional integer field preserving NULL for missing metrics vs explicit 0!
 */
function parseOptionalInt(raw: string | number | null | undefined): number | null {
  if (raw === null || raw === undefined) return null;
  const s = String(raw).trim();
  if (s === "") return null;
  const n = Number.parseInt(s, 10);
  if (!Number.isFinite(n) || n < 0) return null;
  return n;
}

export async function recordContentMetricAction(input: {
  platformPostId: string;
  sourceNote: string;
  collectedAt?: string;
  views?: string;
  reach?: string;
  likes?: string;
  comments?: string;
  shares?: string;
  saves?: string;
  watchTimeSeconds?: string;
  profileVisits?: string;
  enquiriesAttributed?: string;
}) {
  const admin = await requireAdmin();
  if (!z.string().uuid().safeParse(input.platformPostId).success) {
    return { ok: false, error: "Select a published or scheduled post." };
  }
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false, error: "Supabase not configured." };

  const { error } = await supabase.from("content_metrics").insert({
    platform_post_id: input.platformPostId,
    collected_at: input.collectedAt ? new Date(input.collectedAt).toISOString() : new Date().toISOString(),
    source_note: input.sourceNote.trim() || "Manual entry",
    views: parseOptionalInt(input.views),
    reach: parseOptionalInt(input.reach),
    likes: parseOptionalInt(input.likes),
    comments: parseOptionalInt(input.comments),
    shares: parseOptionalInt(input.shares),
    saves: parseOptionalInt(input.saves),
    watch_time_seconds: parseOptionalInt(input.watchTimeSeconds),
    profile_visits: parseOptionalInt(input.profileVisits),
    enquiries_attributed: parseOptionalInt(input.enquiriesAttributed),
    recorded_by: admin.userId,
  });
  if (error) return { ok: false, error: "Could not save metrics." };
  revalidatePath("/admin/content/performance");
  return { ok: true };
}

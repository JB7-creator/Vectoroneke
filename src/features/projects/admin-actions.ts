"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/admin";
import { slugify, splitCommaTags, splitLines } from "@/lib/supabase/errors";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { ProjectPublishStatus } from "@/types/database";

const projectFormSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(3, "Title is required.").max(200),
  slug: z.string().trim().max(120).optional().default(""),
  shortProblem: z.string().trim().min(10, "Describe the business problem.").max(1000),
  intendedContext: z.string().trim().max(1000).optional().default(""),
  problemCategory: z.string().trim().min(2).max(120),
  problemAreaSlug: z.string().trim().max(120).optional().default(""),
  solutionType: z.string().trim().min(2).max(80),
  implementationStatus: z.enum(["Concept", "Prototype", "Internal Tool", "Pilot", "Live Deployment"]),
  truthfulnessClassification: z.enum([
    "illustrative_concept",
    "internal_demonstration",
    "client_implementation",
  ]),
  statusNote: z.string().trim().max(1000).optional().default(""),
  summary: z.string().trim().max(1500).optional().default(""),
  sampleDataLabel: z.string().trim().max(300).optional().default(""),
  whoExperiencesIt: z.string().trim().max(1000).optional().default(""),
  existingSituation: z.string().trim().max(2500).optional().default(""),
  proposedApproachText: z.string().max(5000).optional().default(""),
  boundariesText: z.string().max(5000).optional().default(""),
  notYetImplementedText: z.string().max(5000).optional().default(""),
  technologiesText: z.string().max(1000).optional().default(""),
  tagsText: z.string().max(1000).optional().default(""),
  validationChecklistText: z.string().max(5000).optional().default(""),
  demoUrl: z
    .string()
    .trim()
    .max(500)
    .optional()
    .default("")
    .refine((v) => v === "" || /^https?:\/\//i.test(v), "Demo URL must start with http:// or https://."),
  coverImageUrl: z.string().trim().max(500).optional().default(""),
  coverImageAlt: z.string().trim().max(400).optional().default(""),
  coverMediaId: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v && z.string().uuid().safeParse(v).success ? v : null)),
  relatedServiceSlugsText: z.string().max(500).optional().default(""),
  relatedInsightSlugsText: z.string().max(500).optional().default(""),
  publishStatus: z.enum(["draft", "published", "archived"]).default("draft"),
});

export async function saveProjectAction(
  input: unknown,
): Promise<{ ok: boolean; error?: string; id?: string }> {
  const admin = await requireAdmin();
  const parsed = projectFormSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid project data." };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false, error: "Supabase is not configured." };

  const d = parsed.data;
  const slug = slugify(d.slug || d.title);
  if (!slug) return { ok: false, error: "Could not derive a valid URL slug." };

  const payload = {
    slug,
    title: d.title,
    short_problem: d.shortProblem,
    intended_context: d.intendedContext,
    problem_category: d.problemCategory,
    problem_area_slug: d.problemAreaSlug || slugify(d.problemCategory),
    solution_type: d.solutionType,
    implementation_status: d.implementationStatus,
    truthfulness_classification: d.truthfulnessClassification,
    status_note: d.statusNote,
    summary: d.summary || d.shortProblem,
    sample_data_label:
      d.sampleDataLabel ||
      (d.truthfulnessClassification === "client_implementation"
        ? "Approved client implementation."
        : d.truthfulnessClassification === "internal_demonstration"
          ? "Internal demonstration — no client deployment claimed."
          : "Illustrative concept — no live client data shown."),
    who_experiences_it: d.whoExperiencesIt,
    existing_situation: d.existingSituation,
    proposed_approach: splitLines(d.proposedApproachText),
    boundaries: splitLines(d.boundariesText),
    not_yet_implemented: splitLines(d.notYetImplementedText),
    technologies: splitCommaTags(d.technologiesText),
    tags: splitCommaTags(d.tagsText),
    validation_checklist: splitLines(d.validationChecklistText),
    demo_url: d.demoUrl || null,
    cover_media_id: d.coverMediaId,
    cover_image_url: d.coverImageUrl || null,
    cover_image_alt: d.coverImageAlt || d.title,
    related_service_slugs: splitCommaTags(d.relatedServiceSlugsText),
    related_insight_slugs: splitCommaTags(d.relatedInsightSlugsText),
    publish_status: d.publishStatus,
    published_at: d.publishStatus === "published" ? new Date().toISOString() : null,
    updated_by: admin.userId,
  };

  if (d.id) {
    const { error } = await supabase.from("projects").update(payload).eq("id", d.id);
    if (error) {
      return {
        ok: false,
        error: error.code === "23505" ? "A project with this slug already exists." : "Could not update project.",
      };
    }
    revalidatePath("/admin/projects");
    revalidatePath(`/admin/projects/${d.id}`);
    revalidatePath("/solutions");
    revalidatePath(`/solutions/${slug}`);
    return { ok: true, id: d.id };
  }

  const { data, error } = await supabase
    .from("projects")
    .insert({ ...payload, created_by: admin.userId })
    .select("id")
    .single();
  if (error || !data) {
    return {
      ok: false,
      error: error?.code === "23505" ? "A project with this slug already exists." : "Could not create project.",
    };
  }
  revalidatePath("/admin/projects");
  revalidatePath("/solutions");
  return { ok: true, id: data.id };
}

export async function setProjectPublishStatusAction(
  id: string,
  publishStatus: ProjectPublishStatus,
): Promise<{ ok: boolean; error?: string }> {
  const admin = await requireAdmin();
  if (!z.string().uuid().safeParse(id).success) return { ok: false, error: "Invalid ID." };
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false, error: "Supabase is not configured." };

  const { data, error } = await supabase
    .from("projects")
    .update({
      publish_status: publishStatus,
      published_at: publishStatus === "published" ? new Date().toISOString() : undefined,
      updated_by: admin.userId,
    })
    .eq("id", id)
    .select("slug")
    .maybeSingle();

  if (error || !data) return { ok: false, error: "Could not change publish status." };
  revalidatePath("/admin");
  revalidatePath("/admin/projects");
  revalidatePath(`/admin/projects/${id}`);
  revalidatePath("/solutions");
  revalidatePath(`/solutions/${data.slug}`);
  return { ok: true };
}

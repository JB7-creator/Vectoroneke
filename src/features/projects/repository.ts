import "server-only";

import { SOLUTIONS } from "@/features/projects/data";
import type { ProjectStatus, SolutionEntry } from "@/features/projects/types";
import { isMissingRelationError } from "@/lib/supabase/errors";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { ProjectRow } from "@/types/database";

function mapRowToSolutionEntry(row: ProjectRow): SolutionEntry {
  return {
    slug: row.slug,
    title: row.title,
    shortProblem: row.short_problem,
    intendedContext: row.intended_context,
    problemCategory: row.problem_category,
    problemAreaSlug: row.problem_area_slug,
    solutionType: (row.solution_type || "Web Application") as SolutionEntry["solutionType"],
    status: row.implementation_status as ProjectStatus,
    statusNote: row.status_note,
    summary: row.summary,
    sampleDataLabel: row.sample_data_label,
    whoExperiencesIt: row.who_experiences_it,
    existingSituation: row.existing_situation,
    proposedApproach: Array.isArray(row.proposed_approach) ? row.proposed_approach : [],
    boundaries: Array.isArray(row.boundaries) ? row.boundaries : [],
    notYetImplemented: Array.isArray(row.not_yet_implemented) ? row.not_yet_implemented : [],
    technologies: Array.isArray(row.technologies) ? row.technologies : [],
    validationChecklist: Array.isArray(row.validation_checklist) ? row.validation_checklist : [],
    imageSrc: row.cover_image_url ?? undefined,
    imageAlt: row.cover_image_alt ?? row.title,
  };
}

/**
 * Fetches ONLY published projects from Supabase; gracefully falls back to
 * checked-in approved entries if the CMS migration has not been applied yet.
 */
export async function getPublishedSolutions(): Promise<SolutionEntry[]> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return SOLUTIONS;

  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("publish_status", "published")
    .order("sort_order", { ascending: true })
    .order("updated_at", { ascending: false });

  if (error) {
    if (isMissingRelationError(error)) return SOLUTIONS;
    return SOLUTIONS;
  }

  return (data ?? []).map(mapRowToSolutionEntry);
}

export async function getPublishedSolutionBySlug(slug: string): Promise<SolutionEntry | null> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return SOLUTIONS.find((s) => s.slug === slug) ?? null;
  }

  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("slug", slug)
    .eq("publish_status", "published")
    .maybeSingle();

  if (error) {
    if (isMissingRelationError(error)) {
      return SOLUTIONS.find((s) => s.slug === slug) ?? null;
    }
    return null;
  }

  return data ? mapRowToSolutionEntry(data) : null;
}

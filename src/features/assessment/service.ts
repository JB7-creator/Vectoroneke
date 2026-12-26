import "server-only";

import { generateOptionalAiEnrichment } from "@/lib/ai/diagnostic-adapter";
import { sendLeadNotification } from "@/lib/email/notify";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/server";
import type { PreliminarySummary } from "@/types/database";
import type { FullAssessmentInput } from "./schemas";
import { buildPreliminarySummary, getProblemAreaLabel, SCORING_VERSION } from "./scoring";

export interface AssessmentSubmitResult {
  leadId: string;
  assessmentId: string;
  summary: PreliminarySummary;
}

export async function submitAssessment(
  input: FullAssessmentInput,
): Promise<{ ok: true; data: AssessmentSubmitResult } | { ok: false; code: "unconfigured" | "db_error"; message: string }> {
  const supabase = createServiceRoleSupabaseClient();
  if (!supabase) {
    return {
      ok: false,
      code: "unconfigured",
      message:
        "Submissions are temporarily unavailable because database credentials are not configured yet. Please email vectoroneke@gmail.com or message us on WhatsApp (+254716356483).",
    };
  }

  const baselineSummary = buildPreliminarySummary(input);
  const aiEnrichment = await generateOptionalAiEnrichment(input, baselineSummary);
  const summary: PreliminarySummary = aiEnrichment
    ? { ...baselineSummary, aiEnrichment }
    : baselineSummary;
  const sector =
    input.businessContext.sector === "Other" && input.businessContext.sectorOther
      ? input.businessContext.sectorOther
      : input.businessContext.sector;

  const { data, error } = await supabase.rpc("submit_assessment_atomic", {
    p_contact_name: input.contact.contactName,
    p_business_name: input.businessContext.businessName,
    p_email: input.contact.email || null,
    p_phone: input.contact.phone || null,
    p_sector: sector,
    p_problem_category: getProblemAreaLabel(input.problemContext.primaryArea),
    p_message: input.problemContext.currentSituation,
    p_consent_to_contact: input.contact.consentToContact,
    p_marketing_consent: input.contact.marketingConsent,
    p_business_context: {
      businessName: input.businessContext.businessName,
      sector,
      teamSize: input.businessContext.teamSize || null,
      location: input.businessContext.location || null,
      respondentRole: input.businessContext.respondentRole || null,
      preferredContactMethod: input.contact.preferredContactMethod || null,
    },
    p_problem_context: {
      primaryArea: input.problemContext.primaryArea,
      currentSituation: input.problemContext.currentSituation,
      affectedRoles: input.problemContext.affectedRoles || null,
      frequency: input.problemContext.frequency || null,
      currentTools: input.problemContext.currentTools || null,
    },
    p_impact_context: {
      consequences: input.impactContext.consequences,
      estimatedTimeLost: input.impactContext.estimatedTimeLost || null,
      knownImpact: input.impactContext.knownImpact || null,
      desiredImprovement: input.impactContext.desiredImprovement,
      urgency: input.impactContext.urgency || null,
    },
    p_preliminary_summary: summary,
    p_scoring_version: SCORING_VERSION,
  });

  if (error || !data || data.length === 0) {
    console.error("[assessment] Database RPC error:", error?.code ?? "unknown");
    return {
      ok: false,
      code: "db_error",
      message:
        "We could not save your assessment right now. Your answers are still on this screen—please try again or reach us at vectoroneke@gmail.com.",
    };
  }

  const row = data[0];
  if (!row) {
    return {
      ok: false,
      code: "db_error",
      message: "We could not confirm your submission reference. Please try again.",
    };
  }

  // Optional notification — failure never invalidates the saved submission.
  await sendLeadNotification({
    kind: "assessment",
    leadId: row.lead_id,
    contactName: input.contact.contactName,
    businessName: input.businessContext.businessName,
    problemCategory: summary.problemAreaLabel,
    summaryLabel: summary.categoryLabel,
  });

  return {
    ok: true,
    data: {
      leadId: row.lead_id,
      assessmentId: row.assessment_id,
      summary,
    },
  };
}

import type { PreliminarySummary } from "@/types/database";
import { PROBLEM_AREA_OPTIONS, type FullAssessmentInput } from "./schemas";

export const SCORING_VERSION = "v1.0.0";

const AREA_RISKS: Record<FullAssessmentInput["problemContext"]["primaryArea"], string[]> = {
  sales_follow_up: [
    "Qualified enquiries may stall or move to faster competitors when follow-up relies on memory.",
    "Leadership may lack visibility into enquiry volume and where prospects drop off.",
  ],
  customer_service: [
    "Delayed updates and repeated handoffs can erode customer trust and repeat business.",
    "Unlogged service issues make recurring root causes harder to isolate.",
  ],
  inventory: [
    "Discrepancies between recorded and physical stock can cause lost sales or emergency purchasing.",
    "Slow-moving stock may quietly tie up working capital without clear reorder signals.",
  ],
  quoting_orders: [
    "Manual quoting can slow buying decisions and introduce avoidable pricing inconsistencies.",
    "Disconnected order tracking often drives repetitive status-check calls for staff.",
  ],
  operations: [
    "Repeated manual administration consumes skilled staff time and introduces transcription errors.",
    "Work processes held in one person's memory become fragile when volume increases.",
  ],
  reporting: [
    "Delayed or inconsistent numbers can force decisions on incomplete information.",
    "Teams may spend meeting time reconciling spreadsheets rather than acting on exceptions.",
  ],
  staff_workflow: [
    "Informal handoffs and unclear approvals can turn routine tasks into multi-day bottlenecks.",
    "Owners often remain the default router for decisions that could follow simple written rules.",
  ],
  marketing_digital: [
    "Unclear positioning or awkward mobile journeys can lose interested prospects before contact.",
    "Untracked enquiry sources make it hard to tell which outreach efforts actually work.",
  ],
  integrations_data: [
    "Parallel spreadsheets and disconnected tools invite duplicated records and version confusion.",
    "Manual exports between systems create hidden weekly maintenance overhead.",
  ],
  other: [
    "Unstructured operational friction often compounds quietly during busy periods.",
    "Without clear baselines, choosing technology too early risks adding cost without fixing the cause.",
  ],
};

function truncateSentence(text: string, maxLen = 240): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1).trimEnd()}…`;
}

export function getProblemAreaLabel(
  area: FullAssessmentInput["problemContext"]["primaryArea"],
): string {
  return PROBLEM_AREA_OPTIONS.find((item) => item.value === area)?.label ?? "Operational friction";
}

/**
 * Deterministic, versioned preliminary assessment summary.
 * - Never fabricates monetary-loss figures.
 * - Missing optional inputs reduce certainty rather than silently scoring positively/negatively.
 * - Requires zero external AI calls.
 */
export function buildPreliminarySummary(input: FullAssessmentInput): PreliminarySummary {
  const { businessContext, problemContext, impactContext } = input;
  const areaLabel = getProblemAreaLabel(problemContext.primaryArea);

  // Recurrence dimension (0–3, null when missing or unsure)
  const recurrenceMap: Record<string, { score: number | null; note: string }> = {
    daily: { score: 3, note: "Reported as occurring daily." },
    weekly: { score: 2, note: "Reported as occurring multiple times per week." },
    monthly: { score: 1, note: "Reported around monthly cycles or deadlines." },
    occasional: { score: 1, note: "Reported as occasional or unpredictable." },
    unsure: { score: null, note: "Frequency not yet known—verify during discovery." },
    "": { score: null, note: "Frequency was not provided." },
  };
  const recurrence = recurrenceMap[problemContext.frequency] ?? {
    score: null,
    note: "Frequency was not provided.",
  };

  // Urgency dimension (0–3, null when missing)
  const urgencyMap: Record<string, { score: number | null; note: string }> = {
    immediate: { score: 3, note: "Marked as actively slowing the business down now." },
    near_term: { score: 2, note: "Targeted for the next 1–3 months." },
    planning: { score: 1, note: "Planning horizon of 3–6 months." },
    exploring: { score: 1, note: "Currently exploring options." },
    "": { score: null, note: "Time horizon was not provided." },
  };
  const urgency = urgencyMap[impactContext.urgency] ?? {
    score: null,
    note: "Time horizon was not provided.",
  };

  // Impact dimension — strictly qualitative presence, never invents currency amounts
  const hasEstimatedTime = impactContext.estimatedTimeLost.trim().length > 0;
  const hasKnownImpact = impactContext.knownImpact.trim().length > 0;
  const impactScore =
    hasEstimatedTime && hasKnownImpact ? 3 : hasEstimatedTime || hasKnownImpact ? 2 : 1;
  const impactNote =
    hasEstimatedTime || hasKnownImpact
      ? "Qualitative consequence and user-provided impact context recorded for review."
      : "Consequences described; measurable time or cost baseline not yet provided.";

  // Readiness dimension — how clearly the context/tools/roles are already described
  const hasTools = problemContext.currentTools.trim().length > 0;
  const hasRoles = problemContext.affectedRoles.trim().length > 0;
  const hasTeamSize = businessContext.teamSize !== "";
  const readinessSignals = [hasTools, hasRoles, hasTeamSize].filter(Boolean).length;
  const readinessScore = readinessSignals === 0 ? null : readinessSignals;
  const readinessNote =
    readinessSignals === 3
      ? "Team size, affected roles, and current tools are all outlined."
      : readinessSignals > 0
        ? "Partial workflow context supplied; additional detail helps confirm fit."
        : "Current tools, affected roles, and team size were left blank.";

  // Missing information useful before a scoped recommendation
  const missingInformation: string[] = [];
  if (!problemContext.frequency || problemContext.frequency === "unsure") {
    missingInformation.push("How frequently the issue occurs during a normal week.");
  }
  if (!hasRoles) {
    missingInformation.push("Which specific roles or staff members feel the bottleneck first.");
  }
  if (!hasTools) {
    missingInformation.push("Current tools, spreadsheets, or notebooks involved in the workflow.");
  }
  if (!hasEstimatedTime) {
    missingInformation.push("An approximate baseline of hours spent or delay duration per occurrence.");
  }
  if (!hasKnownImpact) {
    missingInformation.push("Any observed business impact (rework, delays, or missed enquiries).");
  }
  if (!impactContext.urgency) {
    missingInformation.push("Your preferred timeline for addressing this issue.");
  }

  // Certainty reflects completeness of supplied answers
  const knownDimensions = [
    recurrence.score !== null,
    urgency.score !== null,
    hasEstimatedTime || hasKnownImpact,
    readinessSignals >= 2,
  ].filter(Boolean).length;

  const certainty: PreliminarySummary["certainty"] =
    knownDimensions >= 4 ? "higher" : knownDimensions >= 2 ? "moderate" : "low";

  const certaintyNote =
    certainty === "higher"
      ? "Based on relatively complete self-reported answers. Still requires human verification before scoping."
      : certainty === "moderate"
        ? "Some helpful context is missing. Treat this classification as a starting point for discovery."
        : "Key context fields were left blank, so certainty is intentionally low pending a short conversation.";

  // Category classification
  let category: PreliminarySummary["category"] = "needs_discovery";
  let categoryLabel = "Needs discovery";
  let suggestedNextStep =
    "Schedule a short discovery conversation to trace one real example from start to finish and confirm the baseline.";

  const combinedScore = (urgency.score ?? 0) + (recurrence.score ?? 0);
  if (
    problemContext.primaryArea === "operations" ||
    problemContext.primaryArea === "integrations_data"
  ) {
    if (recurrence.score !== null && recurrence.score >= 2 && hasTools) {
      category = "possible_automation_candidate";
      categoryLabel = "Possible automation candidate (verify process first)";
      suggestedNextStep =
        "Walk through the repeatable steps together to confirm whether a clearer rule, integration, or lightweight automation is safest.";
    }
  }

  if (urgency.score === 3 && recurrence.score === 3) {
    category = "high_priority_friction";
    categoryLabel = "Potential high-priority friction";
    suggestedNextStep =
      "Prioritize a focused diagnostic review covering ownership, peak-hour handoffs, and the smallest bounded pilot worth testing.";
  } else if (
    category === "needs_discovery" &&
    combinedScore >= 3 &&
    missingInformation.length <= 3
  ) {
    category = "potential_process_bottleneck";
    categoryLabel = "Potential process bottleneck";
    suggestedNextStep =
      "Map one complete cycle of this workflow with the people involved before choosing any software or automation.";
  }

  const sectorDisplay =
    businessContext.sector === "Other" && businessContext.sectorOther
      ? businessContext.sectorOther
      : businessContext.sector;

  return {
    version: SCORING_VERSION,
    category,
    categoryLabel,
    certainty,
    certaintyNote,
    problemAreaLabel: areaLabel,
    problemRestatement: `For ${businessContext.businessName} (${sectorDisplay}), the reported friction sits under ${areaLabel}: "${truncateSentence(problemContext.currentSituation)}"`,
    potentialRisks: AREA_RISKS[problemContext.primaryArea],
    missingInformation,
    suggestedNextStep,
    dimensions: {
      urgency: { score: urgency.score, max: 3, note: urgency.note },
      recurrence: { score: recurrence.score, max: 3, note: recurrence.note },
      impact: { score: impactScore, max: 3, note: impactNote },
      readiness: { score: readinessScore, max: 3, note: readinessNote },
    },
    disclaimer:
      "This preliminary summary is generated deterministically from your submitted answers. It is not a formal audit, financial valuation, or guaranteed outcome, and requires human review before any recommendation is made.",
  };
}

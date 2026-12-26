import "server-only";

import { z } from "zod";
import type { FullAssessmentInput } from "@/features/assessment/schemas";
import type { PreliminarySummary } from "@/types/database";
import {
  getConfiguredAiProviders,
  isAiDiagnosticEnabled,
  type AiProviderConfig,
} from "./providers";

export const aiEnrichmentSchema = z.object({
  executiveNote: z.string().trim().min(12).max(520),
  refinedRisks: z.array(z.string().trim().min(8).max(240)).min(1).max(3),
  clarifyingQuestions: z.array(z.string().trim().min(8).max(220)).min(1).max(4),
  suggestedFirstStep: z.string().trim().min(12).max(320),
});

export type AiEnrichmentPayload = z.infer<typeof aiEnrichmentSchema>;

export interface AiSummaryEnrichment {
  source: "ai_assisted";
  provider: string;
  model: string;
  generatedAt: string;
  executiveNote: string;
  refinedRisks: string[];
  clarifyingQuestions: string[];
  suggestedFirstStep: string;
}

const PER_PROVIDER_TIMEOUT_MS = 5_500;
const TOTAL_AI_BUDGET_MS = 10_000;
const MIN_REMAINING_BUDGET_MS = 1_500;

/**
 * Strip markdown code fences if a provider wraps JSON output.
 */
export function extractJsonObject(raw: string): string | null {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1]!.trim() : trimmed;

  const firstBrace = candidate.indexOf("{");
  const lastBrace = candidate.lastIndexOf("}");
  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    return null;
  }

  return candidate.slice(firstBrace, lastBrace + 1);
}

/**
 * Build a PII-scrubbed prompt payload containing strictly operational context.
 * Contact name, business name, email, and phone are intentionally omitted.
 */
function buildSanitizedPrompt(input: FullAssessmentInput, baseline: PreliminarySummary): string {
  const sector =
    input.businessContext.sector === "Other" && input.businessContext.sectorOther
      ? input.businessContext.sectorOther
      : input.businessContext.sector;

  const operationalContext = {
    sector,
    teamSize: input.businessContext.teamSize || "unspecified",
    location: input.businessContext.location || "unspecified",
    respondentRole: input.businessContext.respondentRole || "unspecified",
    primaryArea: baseline.problemAreaLabel,
    currentSituation: input.problemContext.currentSituation,
    affectedRoles: input.problemContext.affectedRoles || "unspecified",
    frequency: input.problemContext.frequency || "unspecified",
    currentTools: input.problemContext.currentTools || "unspecified",
    consequences: input.impactContext.consequences,
    estimatedTimeLost: input.impactContext.estimatedTimeLost || "unspecified",
    knownImpact: input.impactContext.knownImpact || "unspecified",
    desiredImprovement: input.impactContext.desiredImprovement,
    urgency: input.impactContext.urgency || "unspecified",
    deterministicCategory: baseline.categoryLabel,
    deterministicCertainty: baseline.certainty,
  };

  return [
    "You are supporting Vector One, an operational diagnosis studio.",
    "Write a concise, practical, plain-business-language refinement based ONLY on the JSON below.",
    "Strict rules:",
    "- Never invent revenue figures, percentages, ROI, statistics, client names, or unstated facts.",
    "- Frame risks and opportunities as possibilities requiring human discovery.",
    "- Recommend simpler process fixes before software or AI whenever appropriate.",
    "- Return ONLY a raw JSON object with exact keys:",
    '  {"executiveNote": string, "refinedRisks": string[], "clarifyingQuestions": string[], "suggestedFirstStep": string}',
    "",
    JSON.stringify(operationalContext),
  ].join("\n");
}

async function callOpenAiCompatibleProvider(
  provider: AiProviderConfig,
  prompt: string,
  timeoutMs: number,
): Promise<AiEnrichmentPayload | null> {
  const url = `${provider.baseUrl}/chat/completions`;
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${provider.apiKey}`,
    ...provider.extraHeaders,
  };

  try {
    const response = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify({
        model: provider.model,
        temperature: 0.2,
        max_tokens: 900,
        messages: [
          {
            role: "system",
            content:
              "Return strictly valid JSON matching the requested schema. Do not invent business facts or monetary numbers.",
          },
          { role: "user", content: prompt },
        ],
      }),
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (!response.ok) {
      console.warn(`[ai] Provider ${provider.id} returned HTTP ${response.status}; failing over.`);
      return null;
    }

    const json = (await response.json()) as {
      choices?: Array<{
        message?: { content?: string | Array<{ text?: string }> | null };
      }>;
    };
    const rawContent = json.choices?.[0]?.message?.content;
    const content =
      typeof rawContent === "string"
        ? rawContent
        : Array.isArray(rawContent)
          ? rawContent.map((part) => part.text ?? "").join("")
          : "";
    if (content.trim().length === 0) {
      console.warn(`[ai] Provider ${provider.id} returned empty content; failing over.`);
      return null;
    }

    const extracted = extractJsonObject(content);
    if (!extracted) {
      console.warn(`[ai] Provider ${provider.id} returned non-JSON content; failing over.`);
      return null;
    }

    const parsed = aiEnrichmentSchema.safeParse(JSON.parse(extracted));
    if (!parsed.success) {
      console.warn(`[ai] Provider ${provider.id} failed schema validation; failing over.`);
      return null;
    }

    return parsed.data;
  } catch {
    // Intentionally omit error body/messages to avoid leaking payloads or credentials.
    console.warn(`[ai] Provider ${provider.id} request failed or timed out; failing over.`);
    return null;
  }
}

/**
 * Optionally enriches a deterministic preliminary summary using the configured
 * multi-provider failover chain (Groq, Gemini, OpenRouter, NVIDIA NIM, OpenCode).
 *
 * Enforces a strict total time budget so slow providers never stall assessment submission.
 * Disabled unless AI_DIAGNOSTIC_ENABLED="true".
 * Always returns null on disabled/unconfigured/failure so callers fall back cleanly
 * to the deterministic summary without failing the user submission.
 */
export async function generateOptionalAiEnrichment(
  input: FullAssessmentInput,
  baseline: PreliminarySummary,
): Promise<AiSummaryEnrichment | null> {
  if (!isAiDiagnosticEnabled()) {
    return null;
  }

  const providers = getConfiguredAiProviders();
  if (providers.length === 0) {
    return null;
  }

  const prompt = buildSanitizedPrompt(input, baseline);
  const deadline = Date.now() + TOTAL_AI_BUDGET_MS;

  for (const provider of providers) {
    const remainingMs = deadline - Date.now();
    if (remainingMs < MIN_REMAINING_BUDGET_MS) {
      console.warn("[ai] Total failover budget exhausted; returning deterministic summary.");
      break;
    }

    const timeoutMs = Math.min(PER_PROVIDER_TIMEOUT_MS, remainingMs);
    const result = await callOpenAiCompatibleProvider(provider, prompt, timeoutMs);
    if (result) {
      return {
        source: "ai_assisted",
        provider: provider.id,
        model: provider.model,
        generatedAt: new Date().toISOString(),
        ...result,
      };
    }
  }

  return null;
}

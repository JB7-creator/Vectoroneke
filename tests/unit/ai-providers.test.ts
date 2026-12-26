import { afterEach, describe, expect, it, vi } from "vitest";
import {
  aiEnrichmentSchema,
  extractJsonObject,
  generateOptionalAiEnrichment,
} from "@/lib/ai/diagnostic-adapter";
import { getAiLayerStatus, getConfiguredAiProviders } from "@/lib/ai/providers";
import { buildPreliminarySummary } from "@/features/assessment/scoring";
import type { FullAssessmentInput } from "@/features/assessment/schemas";

const sampleInput: FullAssessmentInput = {
  businessContext: {
    businessName: "Private Client Ltd",
    sector: "Retail & wholesale",
    sectorOther: "",
    teamSize: "6_15",
    location: "Nairobi",
    respondentRole: "Operations Lead",
  },
  problemContext: {
    primaryArea: "sales_follow_up",
    currentSituation: "WhatsApp enquiries sit unanswered during busy afternoons.",
    affectedRoles: "Sales desk",
    frequency: "daily",
    currentTools: "WhatsApp, Excel",
  },
  impactContext: {
    consequences: "Buyers follow up repeatedly or buy elsewhere.",
    estimatedTimeLost: "3 hours weekly",
    knownImpact: "Delayed quotes",
    desiredImprovement: "One shared queue with clear ownership.",
    urgency: "immediate",
  },
  contact: {
    contactName: "Jane Confidential",
    email: "jane@private.example",
    phone: "+254700000000",
    preferredContactMethod: "email",
    consentToContact: true,
    marketingConsent: false,
    website: "",
  },
};

const originalEnv = { ...process.env };

afterEach(() => {
  process.env = { ...originalEnv };
  vi.restoreAllMocks();
});

describe("extractJsonObject", () => {
  it("extracts JSON from markdown fences", () => {
    const raw = '```json\n{"executiveNote":"Clear summary here."}\n```';
    expect(extractJsonObject(raw)).toBe('{"executiveNote":"Clear summary here."}');
  });

  it("returns null when no JSON object exists", () => {
    expect(extractJsonObject("plain text without braces")).toBeNull();
  });
});

describe("AI provider registry", () => {
  it("stays disabled by default and never exposes API keys in status", () => {
    delete process.env.AI_DIAGNOSTIC_ENABLED;
    process.env.GROQ_API_KEY = "gsk_super_secret_test";
    const status = getAiLayerStatus();

    expect(status.enabled).toBe(false);
    expect(status.ready).toBe(false);
    const groq = status.providers.find((p) => p.id === "groq");
    expect(groq?.configured).toBe(true);
    expect(JSON.stringify(status)).not.toContain("gsk_super_secret_test");
  });

  it("respects custom AI_PROVIDER_ORDER and skips opencode without model", () => {
    process.env.AI_PROVIDER_ORDER = "opencode,groq,gemini";
    process.env.OPENCODE_API_KEY = "oc_key";
    process.env.OPENCODE_MODEL = "";
    process.env.GROQ_API_KEY = "groq_key";
    process.env.GEMINI_API_KEY = "gem_key";

    const providers = getConfiguredAiProviders();
    expect(providers.map((p) => p.id)).toEqual(["groq", "gemini"]);
  });
});

describe("generateOptionalAiEnrichment", () => {
  it("returns null without calling fetch when AI_DIAGNOSTIC_ENABLED is not true", async () => {
    delete process.env.AI_DIAGNOSTIC_ENABLED;
    process.env.GEMINI_API_KEY = "gem_key";
    const fetchSpy = vi.spyOn(globalThis, "fetch");

    const baseline = buildPreliminarySummary(sampleInput);
    const result = await generateOptionalAiEnrichment(sampleInput, baseline);

    expect(result).toBeNull();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("fails over across providers and strips PII from the outgoing request body", async () => {
    process.env.AI_DIAGNOSTIC_ENABLED = "true";
    process.env.AI_PROVIDER_ORDER = "gemini,groq";
    process.env.GEMINI_API_KEY = "gem_key";
    process.env.GROQ_API_KEY = "groq_key";

    const validPayload = aiEnrichmentSchema.parse({
      executiveNote: "Daily scattered enquiries suggest testing a shared intake log first.",
      refinedRisks: ["Unlogged afternoon requests may stall without an owner."],
      clarifyingQuestions: ["How many staff currently reply to incoming messages?"],
      suggestedFirstStep: "Track incoming enquiries for one week in one shared sheet.",
    });

    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response("rate limited", { status: 429 }))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            choices: [{ message: { content: JSON.stringify(validPayload) } }],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
      );

    const baseline = buildPreliminarySummary(sampleInput);
    const result = await generateOptionalAiEnrichment(sampleInput, baseline);

    expect(fetchSpy).toHaveBeenCalledTimes(2);
    const outgoingBody = String(fetchSpy.mock.calls[1]?.[1]?.body ?? "");
    expect(outgoingBody).not.toContain("Jane Confidential");
    expect(outgoingBody).not.toContain("jane@private.example");
    expect(outgoingBody).not.toContain("+254700000000");
    expect(outgoingBody).not.toContain("Private Client Ltd");

    expect(result).not.toBeNull();
    expect(result?.provider).toBe("groq");
    expect(result?.executiveNote).toBe(validPayload.executiveNote);
  });
});

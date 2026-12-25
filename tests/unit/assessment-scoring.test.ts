import { describe, expect, it } from "vitest";
import { buildPreliminarySummary, SCORING_VERSION } from "@/features/assessment/scoring";
import type { FullAssessmentInput } from "@/features/assessment/schemas";

const baseInput: FullAssessmentInput = {
  businessContext: {
    businessName: "Sample Hardware Ltd",
    sector: "Hardware & building materials",
    sectorOther: "",
    teamSize: "",
    location: "",
    respondentRole: "",
  },
  problemContext: {
    primaryArea: "sales_follow_up",
    currentSituation: "Enquiries come in on WhatsApp and get missed during peak counter hours.",
    affectedRoles: "",
    frequency: "",
    currentTools: "",
  },
  impactContext: {
    consequences: "Customers wait too long for replies and go elsewhere.",
    estimatedTimeLost: "",
    knownImpact: "",
    desiredImprovement: "Clear ownership and faster replies for incoming enquiries.",
    urgency: "",
  },
  contact: {
    contactName: "Test User",
    email: "owner@example.com",
    phone: "",
    preferredContactMethod: "",
    consentToContact: true,
    marketingConsent: false,
    website: "",
  },
};

describe("buildPreliminarySummary", () => {
  it("reduces certainty and lists missing details when optional fields are blank", () => {
    const summary = buildPreliminarySummary(baseInput);

    expect(summary.version).toBe(SCORING_VERSION);
    expect(summary.certainty).toBe("low");
    expect(summary.category).toBe("needs_discovery");
    expect(summary.dimensions.urgency.score).toBeNull();
    expect(summary.dimensions.recurrence.score).toBeNull();
    expect(summary.dimensions.readiness.score).toBeNull();
    expect(summary.missingInformation.length).toBeGreaterThanOrEqual(4);
    expect(summary.disclaimer).toMatch(/not a formal audit/i);
  });

  it("classifies daily immediate friction as high priority with higher certainty", () => {
    const summary = buildPreliminarySummary({
      ...baseInput,
      businessContext: {
        ...baseInput.businessContext,
        teamSize: "6_15",
        location: "Nairobi",
        respondentRole: "Operations Manager",
      },
      problemContext: {
        ...baseInput.problemContext,
        frequency: "daily",
        affectedRoles: "Sales desk and manager",
        currentTools: "WhatsApp, Excel",
      },
      impactContext: {
        ...baseInput.impactContext,
        urgency: "immediate",
        estimatedTimeLost: "6 hours per week",
        knownImpact: "Delayed quotes during busy mornings",
      },
    });

    expect(summary.certainty).toBe("higher");
    expect(summary.category).toBe("high_priority_friction");
    expect(summary.dimensions.urgency.score).toBe(3);
    expect(summary.dimensions.recurrence.score).toBe(3);
    expect(summary.dimensions.readiness.score).toBe(3);
    expect(summary.missingInformation).toHaveLength(0);
  });

  it("flags repeatable integrations work as a possible automation candidate", () => {
    const summary = buildPreliminarySummary({
      ...baseInput,
      businessContext: { ...baseInput.businessContext, teamSize: "6_15" },
      problemContext: {
        ...baseInput.problemContext,
        primaryArea: "integrations_data",
        frequency: "weekly",
        affectedRoles: "Admin clerk",
        currentTools: "QuickBooks and Excel",
      },
      impactContext: {
        ...baseInput.impactContext,
        urgency: "near_term",
      },
    });

    expect(summary.category).toBe("possible_automation_candidate");
    expect(summary.categoryLabel).toMatch(/verify process first/i);
  });

  it("uses custom sector text when sector is Other", () => {
    const summary = buildPreliminarySummary({
      ...baseInput,
      businessContext: {
        ...baseInput.businessContext,
        sector: "Other",
        sectorOther: "Solar water pumping",
      },
    });

    expect(summary.problemRestatement).toContain("Solar water pumping");
  });

  it("never fabricates currency amounts or guaranteed ROI percentages", () => {
    const summary = buildPreliminarySummary(baseInput);
    const serialized = JSON.stringify(summary);
    expect(serialized).not.toMatch(/\bKES\b|\bUSD\b|\$/);
    expect(serialized).not.toMatch(/\d+%/);
  });
});

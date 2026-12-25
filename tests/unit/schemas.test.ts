import { describe, expect, it } from "vitest";
import { fullAssessmentSchema } from "@/features/assessment/schemas";
import { contactSubmissionSchema } from "@/features/leads/schemas";

describe("contactSubmissionSchema", () => {
  it("accepts a valid submission with phone only", () => {
    const parsed = contactSubmissionSchema.safeParse({
      contactName: "Grace W.",
      businessName: "",
      email: "",
      phone: "+254716356483",
      reason: "Request a discovery conversation",
      message: "We would like to review our quoting workflow.",
      consentToContact: true,
      website: "",
    });
    expect(parsed.success).toBe(true);
  });

  it("rejects submissions missing both email and phone", () => {
    const parsed = contactSubmissionSchema.safeParse({
      contactName: "Grace W.",
      email: "",
      phone: "",
      reason: "Other",
      message: "Testing validation without contact details.",
      consentToContact: true,
    });
    expect(parsed.success).toBe(false);
  });

  it("rejects submissions without consent", () => {
    const parsed = contactSubmissionSchema.safeParse({
      contactName: "Grace W.",
      email: "grace@example.com",
      reason: "Other",
      message: "Testing validation without consent.",
      consentToContact: false,
    });
    expect(parsed.success).toBe(false);
  });
});

describe("fullAssessmentSchema", () => {
  const validPayload = {
    businessContext: {
      businessName: "Nairobi Supply Co",
      sector: "Retail & wholesale",
      sectorOther: "",
      teamSize: "6_15" as const,
      location: "Nairobi",
      respondentRole: "Director",
    },
    problemContext: {
      primaryArea: "inventory" as const,
      currentSituation:
        "Stock balances on our spreadsheet do not match what is physically on the shelf each week.",
      affectedRoles: "Storekeeper",
      frequency: "weekly" as const,
      currentTools: "Excel and paper delivery books",
    },
    impactContext: {
      consequences: "We sometimes promise items that are sold out.",
      estimatedTimeLost: "3 hours per week",
      knownImpact: "",
      desiredImprovement: "Accurate weekly counts without slowing counter sales.",
      urgency: "near_term" as const,
    },
    contact: {
      contactName: "David M.",
      email: "david@example.com",
      phone: "",
      preferredContactMethod: "email" as const,
      consentToContact: true,
      marketingConsent: false,
      website: "",
    },
  };

  it("accepts a complete valid payload", () => {
    expect(fullAssessmentSchema.safeParse(validPayload).success).toBe(true);
  });

  it("requires sectorOther when sector is Other", () => {
    const result = fullAssessmentSchema.safeParse({
      ...validPayload,
      businessContext: {
        ...validPayload.businessContext,
        sector: "Other",
        sectorOther: "",
      },
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid phone formats", () => {
    const result = fullAssessmentSchema.safeParse({
      ...validPayload,
      contact: {
        ...validPayload.contact,
        email: "",
        phone: "not-a-phone",
      },
    });
    expect(result.success).toBe(false);
  });
});

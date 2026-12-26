import { describe, expect, it, vi } from "vitest";
import { companySchema, contactSchema, convertLeadSchema, opportunitySchema } from "@/features/crm/schemas";

vi.mock("server-only", () => ({}));

describe("CRM Zod schemas", () => {
  it("validates companies and rejects bad URLs", () => {
    expect(companySchema.safeParse({ name: "Acorn Hardware" }).success).toBe(true);
    expect(companySchema.safeParse({ name: "A" }).success).toBe(false);
    expect(companySchema.safeParse({ name: "Acorn", website: "not a url" }).success).toBe(false);
  });

  it("validates contacts and email format", () => {
    expect(
      contactSchema.safeParse({ fullName: "Grace Wanjiku", email: "grace@example.com" }).success,
    ).toBe(true);
    expect(
      contactSchema.safeParse({ fullName: "Grace", email: "invalid-email" }).success,
    ).toBe(false);
  });

  it("validates opportunity probability bounds", () => {
    expect(opportunitySchema.safeParse({ title: "Discovery pilot", probability: "60" }).success).toBe(true);
    expect(opportunitySchema.safeParse({ title: "Discovery pilot", probability: "150" }).success).toBe(false);
  });

  it("validates lead conversion payload", () => {
    const valid = convertLeadSchema.safeParse({
      leadId: "11111111-1111-4111-8111-111111111111",
      companyName: "Acorn Ltd",
      createOpportunity: true,
    });
    expect(valid.success).toBe(true);
  });
});

describe("Vector PDF quotation generator", () => {
  it("produces a valid vector PDF binary starting with %PDF-", async () => {
    const { generateQuotationPdfBuffer } = await import("@/lib/pdf/quotation-pdf");
    const bytes = await generateQuotationPdfBuffer({
      quotation: {
        id: "11111111-1111-4111-8111-111111111111",
        quote_number: "V1-2026-0001",
        version: 1,
        company_id: null,
        contact_id: null,
        opportunity_id: null,
        title: "Workflow Discovery & Intake Pilot",
        executive_summary: "Structured assessment and pilot implementation scope.",
        scope_of_work: "Map incoming enquiries and configure a single protected pipeline.",
        deliverables: ["Process map", "Working intake form"],
        assumptions_and_exclusions: "Excludes third-party messaging subscription fees.",
        payment_terms: "50% deposit, 50% on delivery.",
        milestones: [{ title: "Week 1: Discovery" }],
        currency: "KES",
        subtotal_minor: 10000000,
        discount_type: "none",
        discount_value: 0,
        discount_minor: 0,
        tax_rate_bps: 1600,
        tax_minor: 1600000,
        total_minor: 11600000,
        status: "draft",
        valid_until: "2027-01-31",
        sent_at: null,
        sent_confirmed_by: null,
        created_by: null,
        updated_by: null,
        created_at: "2026-12-26T00:00:00Z",
        updated_at: "2026-12-26T00:00:00Z",
      },
      items: [
        {
          id: "22222222-2222-4222-8222-222222222222",
          quotation_id: "11111111-1111-4111-8111-111111111111",
          sort_order: 0,
          title: "Discovery & Workflow Audit",
          description: "On-site and remote process mapping.",
          quantity: 1,
          unit_label: "package",
          unit_price_minor: 10000000,
          line_total_minor: 10000000,
          created_at: "2026-12-26T00:00:00Z",
        },
      ],
      companyName: "Illustrative Sample Co.",
      contactName: "Sample Operator",
      contactEmail: "sample@example.com",
    });

    const header = new TextDecoder().decode(bytes.slice(0, 5));
    expect(header).toBe("%PDF-");
    expect(bytes.byteLength).toBeGreaterThan(1500);
  });
});

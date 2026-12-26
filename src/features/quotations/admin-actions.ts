"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/admin";
import { majorToMinor } from "@/lib/money";
import { splitLines } from "@/lib/supabase/errors";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Database, QuotationMilestone, QuotationStatus } from "@/types/database";

const itemSchema = z.object({
  title: z.string().trim().min(1, "Line item title required.").max(200),
  description: z.string().trim().max(2000).optional().default(""),
  quantity: z.coerce.number().positive("Quantity must be greater than zero."),
  unitLabel: z.string().trim().max(40).optional().default("item"),
  unitPriceMajor: z.union([z.string(), z.number()]),
});

const quotationSchema = z.object({
  id: z.string().uuid().optional(),
  companyId: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v && z.string().uuid().safeParse(v).success ? v : null)),
  contactId: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v && z.string().uuid().safeParse(v).success ? v : null)),
  opportunityId: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v && z.string().uuid().safeParse(v).success ? v : null)),
  title: z.string().trim().min(2, "Quotation title is required.").max(220),
  executiveSummary: z.string().max(6000).optional().default(""),
  scopeOfWork: z.string().max(10000).optional().default(""),
  deliverablesText: z.string().max(5000).optional().default(""),
  assumptionsAndExclusions: z.string().max(6000).optional().default(""),
  paymentTerms: z.string().max(4000).optional().default(""),
  milestonesText: z.string().max(3000).optional().default(""),
  currency: z.string().trim().length(3).default("KES"),
  discountType: z.enum(["none", "fixed", "percent"]).default("none"),
  discountValue: z.coerce.number().min(0).default(0),
  taxPercent: z.coerce.number().min(0).max(100).default(16),
  validUntil: z.string().trim().optional().default(""),
  items: z.array(itemSchema).min(1, "Add at least one line item."),
  createRevision: z.boolean().optional().default(false),
  changeSummary: z.string().trim().max(500).optional().default(""),
});

export async function saveQuotationAction(input: unknown): Promise<{
  ok: boolean;
  error?: string;
  id?: string;
  quoteNumber?: string;
  version?: number;
}> {
  await requireAdmin();
  const parsed = quotationSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid quotation input." };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false, error: "Supabase is not configured." };

  const d = parsed.data;
  const milestones: QuotationMilestone[] = splitLines(d.milestonesText).map((line) => ({
    title: line,
  }));

  const rpcItems = d.items.map((item) => ({
    title: item.title,
    description: item.description || null,
    quantity: item.quantity,
    unit_label: item.unitLabel || "item",
    unit_price_minor: majorToMinor(item.unitPriceMajor),
  }));

  const { data, error } = await supabase.rpc("save_quotation_with_items", {
    p_quotation_id: d.id ?? null,
    p_company_id: d.companyId,
    p_contact_id: d.contactId,
    p_opportunity_id: d.opportunityId,
    p_title: d.title,
    p_executive_summary: d.executiveSummary,
    p_scope_of_work: d.scopeOfWork,
    p_deliverables: splitLines(d.deliverablesText),
    p_assumptions_and_exclusions: d.assumptionsAndExclusions,
    p_payment_terms: d.paymentTerms,
    p_milestones: milestones,
    p_currency: d.currency.toUpperCase(),
    p_discount_type: d.discountType,
    p_discount_value: d.discountValue,
    p_tax_rate_bps: Math.round(d.taxPercent * 100),
    p_valid_until: d.validUntil || null,
    p_items: rpcItems,
    p_create_revision: d.createRevision,
    p_change_summary: d.changeSummary || null,
  });

  if (error || !data || data.length === 0) {
    return { ok: false, error: error?.message ?? "Could not save quotation." };
  }

  const row = data[0]!;
  revalidatePath("/admin");
  revalidatePath("/admin/quotations");
  revalidatePath(`/admin/quotations/${row.quotation_id}`);
  if (d.opportunityId) revalidatePath(`/admin/crm/opportunities/${d.opportunityId}`);

  return {
    ok: true,
    id: row.quotation_id,
    quoteNumber: row.quote_number,
    version: row.version,
  };
}

export async function updateQuotationStatusAction(
  quotationId: string,
  status: QuotationStatus,
  confirmSent = false,
): Promise<{ ok: boolean; error?: string }> {
  const admin = await requireAdmin();
  if (!z.string().uuid().safeParse(quotationId).success) {
    return { ok: false, error: "Invalid quotation ID." };
  }
  if (status === "sent" && !confirmSent) {
    return { ok: false, error: "Confirm explicitly before marking a quotation as sent." };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false, error: "Supabase is not configured." };

  const updatePayload: Database["public"]["Tables"]["quotations"]["Update"] = {
    status,
    updated_by: admin.userId,
  };
  if (status === "sent") {
    updatePayload.sent_at = new Date().toISOString();
    updatePayload.sent_confirmed_by = admin.userId;
  }

  const { error } = await supabase
    .from("quotations")
    .update(updatePayload)
    .eq("id", quotationId);

  if (error) return { ok: false, error: "Could not update quotation status." };

  revalidatePath("/admin");
  revalidatePath("/admin/quotations");
  revalidatePath(`/admin/quotations/${quotationId}`);
  return { ok: true };
}

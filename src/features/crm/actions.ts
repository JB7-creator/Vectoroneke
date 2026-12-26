"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  activitySchema,
  companySchema,
  contactSchema,
  convertLeadSchema,
  opportunitySchema,
  taskSchema,
} from "@/features/crm/schemas";
import { requireAdmin } from "@/lib/auth/admin";
import { majorToMinor } from "@/lib/money";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { LeadPriority, OpportunityStage, TaskStatus } from "@/types/database";

export interface CrmActionResult<T = undefined> {
  ok: boolean;
  error?: string;
  id?: string;
  data?: T;
}

export async function saveCompanyAction(input: unknown): Promise<CrmActionResult> {
  const admin = await requireAdmin();
  const parsed = companySchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid company input." };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false, error: "Supabase is not configured." };

  const d = parsed.data;
  const website =
    d.website && !/^https?:\/\//i.test(d.website) ? `https://${d.website}` : d.website || null;

  const payload = {
    name: d.name,
    industry: d.industry || null,
    website,
    location: d.location || null,
    business_size: d.businessSize || null,
    description: d.description || null,
    primary_contact_id: d.primaryContactId,
    notes: d.notes || null,
  };

  if (d.id) {
    const { error } = await supabase.from("companies").update(payload).eq("id", d.id);
    if (error) return { ok: false, error: error.message || "Could not update company." };
    revalidatePath("/admin/crm/companies");
    revalidatePath(`/admin/crm/companies/${d.id}`);
    return { ok: true, id: d.id };
  }

  const { data, error } = await supabase
    .from("companies")
    .insert({ ...payload, created_by: admin.userId })
    .select("id")
    .single();
  if (error || !data) {
    return { ok: false, error: error?.code === "23505" ? "A company with this name already exists." : "Could not create company." };
  }
  revalidatePath("/admin/crm/companies");
  return { ok: true, id: data.id };
}

export async function saveContactAction(input: unknown): Promise<CrmActionResult> {
  const admin = await requireAdmin();
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid contact input." };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false, error: "Supabase is not configured." };

  const d = parsed.data;
  const payload = {
    company_id: d.companyId,
    full_name: d.fullName,
    position: d.position || null,
    email: d.email ? d.email.toLowerCase() : null,
    phone: d.phone || null,
    preferred_channel: d.preferredChannel,
    consent_to_contact: d.consentToContact,
    marketing_consent: d.marketingConsent,
    notes: d.notes || null,
  };

  if (d.id) {
    const { error } = await supabase.from("contacts").update(payload).eq("id", d.id);
    if (error) return { ok: false, error: "Could not update contact." };
    revalidatePath("/admin/crm/contacts");
    revalidatePath(`/admin/crm/contacts/${d.id}`);
    if (d.companyId) revalidatePath(`/admin/crm/companies/${d.companyId}`);
    return { ok: true, id: d.id };
  }

  const { data, error } = await supabase
    .from("contacts")
    .insert({ ...payload, created_by: admin.userId })
    .select("id")
    .single();
  if (error || !data) return { ok: false, error: "Could not create contact." };
  revalidatePath("/admin/crm/contacts");
  if (d.companyId) revalidatePath(`/admin/crm/companies/${d.companyId}`);
  return { ok: true, id: data.id };
}

export async function saveOpportunityAction(input: unknown): Promise<CrmActionResult> {
  const admin = await requireAdmin();
  const parsed = opportunitySchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid opportunity input." };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false, error: "Supabase is not configured." };

  const d = parsed.data;
  const estimatedMinor = d.estimatedValueMajor ? majorToMinor(d.estimatedValueMajor) : null;
  const probability = d.probability === "" ? null : Number(d.probability);

  const payload = {
    title: d.title,
    company_id: d.companyId,
    primary_contact_id: d.primaryContactId,
    lead_id: d.leadId,
    stage: d.stage,
    estimated_value_minor: estimatedMinor,
    currency: d.currency.toUpperCase(),
    expected_close_date: d.expectedCloseDate || null,
    probability,
    source: d.source || null,
    next_action: d.nextAction || null,
    outcome_notes: d.outcomeNotes || null,
  };

  if (d.id) {
    const { error } = await supabase.from("opportunities").update(payload).eq("id", d.id);
    if (error) return { ok: false, error: "Could not update opportunity." };
    revalidatePath("/admin");
    revalidatePath("/admin/crm/opportunities");
    revalidatePath(`/admin/crm/opportunities/${d.id}`);
    return { ok: true, id: d.id };
  }

  const { data, error } = await supabase
    .from("opportunities")
    .insert({ ...payload, assigned_to: admin.userId, created_by: admin.userId })
    .select("id")
    .single();
  if (error || !data) return { ok: false, error: "Could not create opportunity." };
  revalidatePath("/admin");
  revalidatePath("/admin/crm/opportunities");
  return { ok: true, id: data.id };
}

export async function updateOpportunityStageAction(
  opportunityId: string,
  stage: OpportunityStage,
): Promise<CrmActionResult> {
  const admin = await requireAdmin();
  if (!z.string().uuid().safeParse(opportunityId).success) {
    return { ok: false, error: "Invalid opportunity ID." };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false, error: "Supabase is not configured." };

  const { data: existing } = await supabase
    .from("opportunities")
    .select("id, stage, company_id")
    .eq("id", opportunityId)
    .maybeSingle();

  if (!existing) return { ok: false, error: "Opportunity not found." };
  if (existing.stage === stage) return { ok: true, id: opportunityId };

  const { error } = await supabase.from("opportunities").update({ stage }).eq("id", opportunityId);
  if (error) return { ok: false, error: "Could not update opportunity stage." };

  await supabase.from("activities").insert({
    activity_type: "decision",
    title: `Opportunity moved to ${stage}`,
    description: `Stage updated from ${existing.stage} to ${stage}.`,
    author_id: admin.userId,
    opportunity_id: opportunityId,
    company_id: existing.company_id,
  });

  revalidatePath("/admin");
  revalidatePath("/admin/crm/opportunities");
  revalidatePath(`/admin/crm/opportunities/${opportunityId}`);
  return { ok: true, id: opportunityId };
}

export async function updateLeadPriorityAction(
  leadId: string,
  priority: LeadPriority,
): Promise<CrmActionResult> {
  await requireAdmin();
  if (!z.string().uuid().safeParse(leadId).success) return { ok: false, error: "Invalid lead ID." };
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false, error: "Supabase is not configured." };

  const { error } = await supabase.from("leads").update({ priority }).eq("id", leadId);
  if (error) return { ok: false, error: "Could not update priority." };
  revalidatePath(`/admin/leads/${leadId}`);
  revalidatePath("/admin/leads");
  return { ok: true, id: leadId };
}

export async function convertLeadToCrmAction(input: unknown): Promise<
  CrmActionResult<{
    companyId: string | null;
    contactId: string | null;
    opportunityId: string | null;
    reusedCompany: boolean;
    reusedContact: boolean;
  }>
> {
  await requireAdmin();
  const parsed = convertLeadSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid conversion input." };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false, error: "Supabase is not configured." };

  const d = parsed.data;
  const { data, error } = await supabase.rpc("convert_lead_to_crm", {
    p_lead_id: d.leadId,
    p_company_name: d.companyName || null,
    p_industry: d.industry || null,
    p_create_opportunity: d.createOpportunity,
    p_opportunity_title: d.opportunityTitle || null,
    p_estimated_value_minor: d.estimatedValueMajor ? majorToMinor(d.estimatedValueMajor) : null,
    p_currency: d.currency.toUpperCase(),
  });

  if (error || !data || data.length === 0) {
    return { ok: false, error: error?.message ?? "Could not convert lead." };
  }

  const row = data[0]!;
  revalidatePath("/admin");
  revalidatePath("/admin/leads");
  revalidatePath(`/admin/leads/${d.leadId}`);
  revalidatePath("/admin/crm/companies");
  revalidatePath("/admin/crm/contacts");
  revalidatePath("/admin/crm/opportunities");

  return {
    ok: true,
    data: {
      companyId: row.company_id,
      contactId: row.contact_id,
      opportunityId: row.opportunity_id,
      reusedCompany: row.reused_company,
      reusedContact: row.reused_contact,
    },
  };
}

export async function logActivityAction(input: unknown): Promise<CrmActionResult> {
  const admin = await requireAdmin();
  const parsed = activitySchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid activity input." };
  }

  const d = parsed.data;
  if (!d.leadId && !d.companyId && !d.contactId && !d.opportunityId) {
    return { ok: false, error: "Link this activity to at least one CRM record." };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false, error: "Supabase is not configured." };

  const { data, error } = await supabase
    .from("activities")
    .insert({
      activity_type: d.activityType,
      title: d.title,
      description: d.description || null,
      occurred_at: d.occurredAt ? new Date(d.occurredAt).toISOString() : new Date().toISOString(),
      author_id: admin.userId,
      lead_id: d.leadId,
      company_id: d.companyId,
      contact_id: d.contactId,
      opportunity_id: d.opportunityId,
    })
    .select("id")
    .single();

  if (error || !data) return { ok: false, error: "Could not log activity." };

  revalidatePath("/admin");
  revalidatePath("/admin/crm/activities");
  if (d.leadId) revalidatePath(`/admin/leads/${d.leadId}`);
  if (d.companyId) revalidatePath(`/admin/crm/companies/${d.companyId}`);
  if (d.contactId) revalidatePath(`/admin/crm/contacts/${d.contactId}`);
  if (d.opportunityId) revalidatePath(`/admin/crm/opportunities/${d.opportunityId}`);

  return { ok: true, id: data.id };
}

export async function saveTaskAction(input: unknown): Promise<CrmActionResult> {
  const admin = await requireAdmin();
  const parsed = taskSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid task input." };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false, error: "Supabase is not configured." };

  const d = parsed.data;
  const payload = {
    title: d.title,
    description: d.description || null,
    due_date: d.dueDate ? new Date(d.dueDate).toISOString() : null,
    priority: d.priority,
    status: d.status,
    completed_at: d.status === "completed" ? new Date().toISOString() : null,
    lead_id: d.leadId,
    company_id: d.companyId,
    contact_id: d.contactId,
    opportunity_id: d.opportunityId,
  };

  if (d.id) {
    const { error } = await supabase.from("tasks").update(payload).eq("id", d.id);
    if (error) return { ok: false, error: "Could not update task." };
    revalidatePath("/admin");
    revalidatePath("/admin/crm/activities");
    return { ok: true, id: d.id };
  }

  const { data, error } = await supabase
    .from("tasks")
    .insert({ ...payload, assigned_to: admin.userId, created_by: admin.userId })
    .select("id")
    .single();
  if (error || !data) return { ok: false, error: "Could not create task." };
  revalidatePath("/admin");
  revalidatePath("/admin/crm/activities");
  return { ok: true, id: data.id };
}

export async function setTaskStatusAction(taskId: string, status: TaskStatus): Promise<CrmActionResult> {
  await requireAdmin();
  if (!z.string().uuid().safeParse(taskId).success) return { ok: false, error: "Invalid task ID." };
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false, error: "Supabase is not configured." };

  const { error } = await supabase
    .from("tasks")
    .update({
      status,
      completed_at: status === "completed" ? new Date().toISOString() : null,
    })
    .eq("id", taskId);
  if (error) return { ok: false, error: "Could not update task." };
  revalidatePath("/admin");
  revalidatePath("/admin/crm/activities");
  return { ok: true, id: taskId };
}

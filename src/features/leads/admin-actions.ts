"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  addLeadNoteSchema,
  updateFollowUpSchema,
  updateLeadStatusSchema,
} from "@/features/leads/schemas";
import { requireAdmin } from "@/lib/auth/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export interface AdminActionResult {
  ok: boolean;
  error?: string;
}

export async function signOutAdmin() {
  const supabase = await createServerSupabaseClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
  redirect("/admin/login");
}

export async function updateLeadStatusAction(input: {
  leadId: string;
  status: string;
}): Promise<AdminActionResult> {
  const admin = await requireAdmin();
  const parsed = updateLeadStatusSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Invalid lead status update." };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { ok: false, error: "Supabase is not configured." };
  }

  const { data: existing, error: fetchError } = await supabase
    .from("leads")
    .select("id, status")
    .eq("id", parsed.data.leadId)
    .maybeSingle();

  if (fetchError || !existing) {
    return { ok: false, error: "Lead record not found." };
  }

  if (existing.status === parsed.data.status) {
    return { ok: true };
  }

  const { error: updateError } = await supabase
    .from("leads")
    .update({ status: parsed.data.status })
    .eq("id", parsed.data.leadId);

  if (updateError) {
    return { ok: false, error: "Could not update lead status." };
  }

  const { error: eventError } = await supabase.from("lead_status_events").insert({
    lead_id: parsed.data.leadId,
    changed_by: admin.userId,
    previous_status: existing.status,
    new_status: parsed.data.status,
  });

  if (eventError) {
    console.warn("[admin] Failed to log status event for lead", parsed.data.leadId);
  }

  revalidatePath("/admin");
  revalidatePath("/admin/leads");
  revalidatePath(`/admin/leads/${parsed.data.leadId}`);
  return { ok: true };
}

export async function updateLeadFollowUpAction(input: {
  leadId: string;
  nextFollowUpAt: string;
}): Promise<AdminActionResult> {
  await requireAdmin();
  const parsed = updateFollowUpSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Invalid follow-up date." };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { ok: false, error: "Supabase is not configured." };
  }

  const isoValue =
    parsed.data.nextFollowUpAt.length > 0
      ? new Date(parsed.data.nextFollowUpAt).toISOString()
      : null;

  const { error } = await supabase
    .from("leads")
    .update({ next_follow_up_at: isoValue })
    .eq("id", parsed.data.leadId);

  if (error) {
    return { ok: false, error: "Could not save follow-up date." };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/leads");
  revalidatePath(`/admin/leads/${parsed.data.leadId}`);
  return { ok: true };
}

export async function addLeadNoteAction(input: {
  leadId: string;
  note: string;
}): Promise<AdminActionResult> {
  const admin = await requireAdmin();
  const parsed = addLeadNoteSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid note." };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { ok: false, error: "Supabase is not configured." };
  }

  const { error } = await supabase.from("lead_notes").insert({
    lead_id: parsed.data.leadId,
    author_id: admin.userId,
    note: parsed.data.note,
  });

  if (error) {
    return { ok: false, error: "Could not save internal note." };
  }

  revalidatePath(`/admin/leads/${parsed.data.leadId}`);
  return { ok: true };
}

import "server-only";

import { sendLeadNotification } from "@/lib/email/notify";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/server";
import type { ContactSubmissionInput } from "./schemas";

export async function submitContactLead(
  input: ContactSubmissionInput,
): Promise<
  | { ok: true; data: { leadId: string } }
  | { ok: false; code: "unconfigured" | "db_error"; message: string }
> {
  const supabase = createServiceRoleSupabaseClient();
  if (!supabase) {
    return {
      ok: false,
      code: "unconfigured",
      message:
        "The form backend is not connected to Supabase yet. You can reach Vector One directly at vectoroneke@gmail.com or +254716356483.",
    };
  }

  const { data, error } = await supabase
    .from("leads")
    .insert({
      source: "contact",
      contact_name: input.contactName,
      business_name: input.businessName || null,
      email: input.email ? input.email.toLowerCase() : null,
      phone: input.phone || null,
      problem_category: input.reason,
      message: input.message,
      status: "new",
      consent_to_contact: input.consentToContact,
      marketing_consent: false,
    })
    .select("id")
    .single();

  if (error || !data) {
    console.error("[contact] Failed to insert lead:", error?.code ?? "unknown");
    return {
      ok: false,
      code: "db_error",
      message:
        "We could not save your enquiry right now. Please try again or email vectoroneke@gmail.com.",
    };
  }

  await sendLeadNotification({
    kind: "contact",
    leadId: data.id,
    contactName: input.contactName,
    businessName: input.businessName || null,
    problemCategory: input.reason,
  });

  return { ok: true, data: { leadId: data.id } };
}

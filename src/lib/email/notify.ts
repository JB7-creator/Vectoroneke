import "server-only";

import { getEmailProviderEnv } from "@/lib/env";

interface LeadNotificationPayload {
  kind: "assessment" | "contact";
  leadId: string;
  contactName: string;
  businessName?: string | null;
  problemCategory?: string | null;
  summaryLabel?: string | null;
}

/**
 * Optional email adapter (Resend-compatible REST API).
 * Fails silently with a safe log message (no PII/secrets) if unconfigured or unavailable,
 * so database persistence always determines request success.
 */
export async function sendLeadNotification(payload: LeadNotificationPayload): Promise<boolean> {
  const env = getEmailProviderEnv();
  if (!env) {
    return false;
  }

  const subject =
    payload.kind === "assessment"
      ? `[Vector One] New Business Assessment${payload.businessName ? ` — ${payload.businessName}` : ""}`
      : `[Vector One] New Contact Enquiry${payload.businessName ? ` — ${payload.businessName}` : ""}`;

  const lines = [
    `Submission type: ${payload.kind}`,
    `Lead reference: ${payload.leadId}`,
    `Contact: ${payload.contactName}`,
    payload.businessName ? `Business: ${payload.businessName}` : null,
    payload.problemCategory ? `Category: ${payload.problemCategory}` : null,
    payload.summaryLabel ? `Preliminary note: ${payload.summaryLabel}` : null,
    "",
    "Sign in to /admin/leads to review the full record securely.",
  ].filter((line): line is string => line !== null);

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: env.from,
        to: [env.to],
        subject,
        text: lines.join("\n"),
      }),
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      console.warn(`[email] Notification failed with status ${response.status} for lead ${payload.leadId}`);
      return false;
    }

    return true;
  } catch {
    console.warn(`[email] Notification request errored for lead ${payload.leadId}`);
    return false;
  }
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AdminGuardNotice } from "@/components/admin/admin-guard-notice";
import { ConvertLeadDialog } from "@/components/admin/crm/convert-lead-dialog";
import { RecordTimeline } from "@/components/admin/crm/record-timeline";
import { LeadDetailControls } from "@/components/admin/lead-detail-controls";
import { Badge } from "@/components/ui/badge";
import { LeadStatusBadge } from "@/components/ui/status-badge";
import { getOptionalAdminContext } from "@/lib/auth/admin";
import { isMissingRelationError } from "@/lib/supabase/errors";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { ActivityRow } from "@/types/database";
import { formatDateTimeNairobi } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Lead detail",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminLeadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const auth = await getOptionalAdminContext();
  if (auth.state === "unauthenticated") redirect(`/admin/login?next=/admin/leads/${id}`);
  if (auth.state === "unconfigured" || auth.state === "forbidden") {
    return <AdminGuardNotice state={auth.state} email={auth.state === "forbidden" ? auth.email : undefined} />;
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return <AdminGuardNotice state="unconfigured" />;

  const [leadRes, assessmentRes, notesRes, eventsRes, actsRes] = await Promise.all([
    supabase.from("leads").select("*").eq("id", id).maybeSingle(),
    supabase.from("assessments").select("*").eq("lead_id", id).order("created_at", { ascending: false }).limit(1),
    supabase.from("lead_notes").select("*").eq("lead_id", id).order("created_at", { ascending: false }),
    supabase.from("lead_status_events").select("*").eq("lead_id", id).order("created_at", { ascending: false }),
    supabase.from("activities").select("*").eq("lead_id", id).order("occurred_at", { ascending: false }),
  ]);

  if (leadRes.error || !leadRes.data) {
    notFound();
  }

  const lead = leadRes.data;
  const assessment = assessmentRes.data?.[0] ?? null;
  const notes = notesRes.data ?? [];
  const events = eventsRes.data ?? [];
  const crmReady = !isMissingRelationError(actsRes.error);
  const activities: ActivityRow[] = crmReady ? (actsRes.data ?? []) : [];
  const alreadyConverted = Boolean(lead.company_id || lead.contact_id || lead.opportunity_id);

  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/admin/leads"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-burgundy hover:underline underline-offset-4"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to leads
        </Link>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-serif text-4xl text-burgundy">{lead.contact_name}</h1>
            <LeadStatusBadge status={lead.status} />
            <Badge variant="neutral">{lead.source}</Badge>
            {lead.priority ? (
              <Badge variant={lead.priority === "urgent" ? "danger" : lead.priority === "high" ? "warning" : "muted"} className="capitalize">
                {lead.priority} priority
              </Badge>
            ) : null}
          </div>

          {crmReady ? (
            <ConvertLeadDialog
              leadId={lead.id}
              defaultCompanyName={lead.business_name ?? ""}
              defaultIndustry={lead.sector ?? ""}
              defaultOpportunityTitle={`${lead.business_name ?? lead.contact_name} — ${lead.problem_category ?? "Advisory"}`}
              alreadyConverted={alreadyConverted}
            />
          ) : null}
        </div>
        {lead.business_name ? (
          <p className="mt-1 text-base text-muted-foreground">{lead.business_name}</p>
        ) : null}
        {alreadyConverted ? (
          <div className="mt-3 flex flex-wrap items-center gap-3 rounded-[8px] border border-pine-ink/25 bg-pine-tint px-4 py-2.5 text-xs text-pine-ink">
            <span className="font-semibold">Converted to CRM:</span>
            {lead.company_id ? (
              <Link href={`/admin/crm/companies/${lead.company_id}`} className="underline underline-offset-2">
                View company
              </Link>
            ) : null}
            {lead.contact_id ? (
              <Link href={`/admin/crm/contacts/${lead.contact_id}`} className="underline underline-offset-2">
                View contact
              </Link>
            ) : null}
            {lead.opportunity_id ? (
              <Link href={`/admin/crm/opportunities/${lead.opportunity_id}`} className="underline underline-offset-2">
                View opportunity
              </Link>
            ) : null}
          </div>
        ) : null}
      </div>

      <div className="grid gap-10 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-8">
          <section className="rounded-[6px] border border-border bg-surface p-6">
            <h2 className="font-serif text-2xl text-burgundy">Contact &amp; consent</h2>
            <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-muted-foreground">Email</dt>
                <dd className="mt-0.5 font-medium">{lead.email ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Phone</dt>
                <dd className="mt-0.5 font-medium">{lead.phone ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Sector</dt>
                <dd className="mt-0.5">{lead.sector ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Problem / reason</dt>
                <dd className="mt-0.5">{lead.problem_category ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Consent to contact</dt>
                <dd className="mt-0.5">{lead.consent_to_contact ? "Yes" : "No"}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Marketing updates opt-in</dt>
                <dd className="mt-0.5">{lead.marketing_consent ? "Yes" : "No"}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs text-muted-foreground">Message / summary</dt>
                <dd className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
                  {lead.message ?? "—"}
                </dd>
              </div>
            </dl>
          </section>

          {assessment ? (
            <section className="space-y-6 rounded-[6px] border border-border bg-surface p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-serif text-2xl text-burgundy">Assessment details</h2>
                <span className="text-xs text-muted-foreground">
                  Scoring {assessment.scoring_version}
                </span>
              </div>

              <div className="rounded-[6px] border border-border bg-cream-deep/40 p-4 text-sm">
                <div className="flex flex-wrap gap-2">
                  <Badge variant="burgundy">{assessment.preliminary_summary.categoryLabel}</Badge>
                  <Badge variant="neutral">
                    Certainty: {assessment.preliminary_summary.certainty}
                  </Badge>
                </div>
                <p className="mt-3 leading-relaxed">
                  {assessment.preliminary_summary.problemRestatement}
                </p>
                <p className="mt-2 text-xs text-muted-foreground">
                  {assessment.preliminary_summary.suggestedNextStep}
                </p>
                {assessment.preliminary_summary.aiEnrichment ? (
                  <div className="mt-4 border-t border-border pt-3 text-xs">
                    <p className="font-semibold text-pine-ink">
                      AI-assisted note ({assessment.preliminary_summary.aiEnrichment.provider} ·{" "}
                      {assessment.preliminary_summary.aiEnrichment.model})
                    </p>
                    <p className="mt-1.5 leading-relaxed text-foreground/90">
                      {assessment.preliminary_summary.aiEnrichment.executiveNote}
                    </p>
                    <p className="mt-1.5 text-muted-foreground">
                      <strong className="font-medium text-foreground">Suggested first step: </strong>
                      {assessment.preliminary_summary.aiEnrichment.suggestedFirstStep}
                    </p>
                  </div>
                ) : null}
              </div>

              <div className="grid gap-6 sm:grid-cols-2 text-xs">
                <div>
                  <h3 className="font-semibold text-burgundy">Business context</h3>
                  <dl className="mt-2 space-y-1.5">
                    {Object.entries(assessment.business_context).map(([key, value]) => (
                      <div key={key}>
                        <dt className="text-muted-foreground">{key}</dt>
                        <dd className="font-medium text-foreground">{String(value ?? "—")}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
                <div>
                  <h3 className="font-semibold text-burgundy">Problem &amp; impact context</h3>
                  <dl className="mt-2 space-y-1.5">
                    {Object.entries({
                      ...assessment.problem_context,
                      ...assessment.impact_context,
                    }).map(([key, value]) => (
                      <div key={key}>
                        <dt className="text-muted-foreground">{key}</dt>
                        <dd className="whitespace-pre-wrap font-medium text-foreground">
                          {String(value ?? "—")}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>
            </section>
          ) : null}

          <section className="rounded-[6px] border border-border bg-surface p-6">
            <h2 className="font-serif text-2xl text-burgundy">Internal notes</h2>
            {notes.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">No internal notes recorded yet.</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {notes.map((entry) => (
                  <li key={entry.id} className="rounded-[6px] border border-border bg-cream/60 p-4">
                    <p className="whitespace-pre-wrap text-sm leading-relaxed">{entry.note}</p>
                    <p className="mt-2 text-xs text-muted-foreground">
                      {formatDateTimeNairobi(entry.created_at)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {crmReady ? (
            <RecordTimeline
              activities={activities}
              leadId={lead.id}
              companyId={lead.company_id ?? undefined}
              contactId={lead.contact_id ?? undefined}
              opportunityId={lead.opportunity_id ?? undefined}
            />
          ) : null}

          <section className="rounded-[6px] border border-border bg-surface p-6">
            <h2 className="font-serif text-2xl text-burgundy">Status history</h2>
            {events.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">No status changes recorded yet.</p>
            ) : (
              <ul className="mt-4 divide-y divide-border text-xs">
                {events.map((event) => (
                  <li key={event.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                    <span>
                      <strong>{event.previous_status}</strong> → <strong>{event.new_status}</strong>
                    </span>
                    <span className="text-muted-foreground">
                      {formatDateTimeNairobi(event.created_at)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="lg:col-span-4">
          <LeadDetailControls
            leadId={lead.id}
            initialStatus={lead.status}
            initialFollowUpAt={lead.next_follow_up_at}
          />
          <p className="mt-4 text-xs text-muted-foreground">
            Submitted {formatDateTimeNairobi(lead.created_at)}. Last updated{" "}
            {formatDateTimeNairobi(lead.updated_at)}.
          </p>
        </aside>
      </div>
    </div>
  );
}

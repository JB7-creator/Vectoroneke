import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, FileSpreadsheet } from "lucide-react";
import { AdminGuardNotice } from "@/components/admin/admin-guard-notice";
import { AdminPageHeader } from "@/components/admin/admin-primitives";
import { OpportunityForm } from "@/components/admin/crm/crm-forms";
import { RecordTimeline } from "@/components/admin/crm/record-timeline";
import { Badge } from "@/components/ui/badge";
import { getOptionalAdminContext } from "@/lib/auth/admin";
import { formatMoneyMinor } from "@/lib/money";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Opportunity detail",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminOpportunityDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const auth = await getOptionalAdminContext();
  if (auth.state === "unauthenticated") redirect(`/admin/login?next=/admin/crm/opportunities/${id}`);
  if (auth.state !== "authenticated") {
    return <AdminGuardNotice state={auth.state} email={auth.state === "forbidden" ? auth.email : undefined} />;
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return <AdminGuardNotice state="unconfigured" />;

  const [oppRes, companiesRes, contactsRes, actsRes, quotesRes] = await Promise.all([
    supabase.from("opportunities").select("*").eq("id", id).maybeSingle(),
    supabase.from("companies").select("id, name").order("name").limit(300),
    supabase.from("contacts").select("id, full_name").order("full_name").limit(300),
    supabase.from("activities").select("*").eq("opportunity_id", id).order("occurred_at", { ascending: false }),
    supabase.from("quotations").select("id, quote_number, title, status, total_minor, currency").eq("opportunity_id", id).order("updated_at", { ascending: false }),
  ]);

  if (!oppRes.data) notFound();
  const opp = oppRes.data;

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/crm/opportunities" className="inline-flex items-center gap-1.5 text-xs font-medium text-burgundy hover:underline">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to opportunities
        </Link>
        <div className="mt-3">
          <AdminPageHeader
            eyebrow={`Stage: ${opp.stage}`}
            title={opp.title}
            actions={
              <Link
                href={`/admin/quotations/new?opportunityId=${opp.id}${opp.company_id ? `&companyId=${opp.company_id}` : ""}${opp.primary_contact_id ? `&contactId=${opp.primary_contact_id}` : ""}`}
                className="inline-flex h-9 items-center gap-1.5 rounded-[7px] bg-burgundy px-3.5 text-xs font-medium text-cream hover:bg-burgundy-deep"
              >
                <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
                Create quotation
              </Link>
            }
          />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <OpportunityForm
            initial={opp}
            companies={companiesRes.data ?? []}
            contacts={contactsRes.data ?? []}
          />
          <RecordTimeline activities={actsRes.data ?? []} opportunityId={opp.id} companyId={opp.company_id ?? undefined} />
        </div>

        <aside className="space-y-5 lg:col-span-5">
          <section className="rounded-[10px] border border-border bg-surface p-5">
            <h2 className="font-serif text-xl text-burgundy">Related quotations</h2>
            {!quotesRes.data || quotesRes.data.length === 0 ? (
              <p className="mt-2 text-xs text-muted-foreground">No quotations linked to this deal yet.</p>
            ) : (
              <ul className="mt-3 divide-y divide-border text-xs">
                {quotesRes.data.map((q) => (
                  <li key={q.id} className="flex items-center justify-between gap-2 py-2.5">
                    <div>
                      <Link href={`/admin/quotations/${q.id}`} className="font-medium text-burgundy hover:underline">
                        {q.quote_number} — {q.title}
                      </Link>
                      <p className="mt-0.5 tabular-nums text-muted-foreground">
                        {formatMoneyMinor(q.total_minor, q.currency)}
                      </p>
                    </div>
                    <Badge variant="neutral" className="capitalize">{q.status.replace("_", " ")}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}

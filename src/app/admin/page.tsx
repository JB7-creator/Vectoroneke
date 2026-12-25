import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminGuardNotice } from "@/components/admin/admin-guard-notice";
import { LeadStatusBadge } from "@/components/ui/status-badge";
import { LEAD_STATUS_OPTIONS } from "@/features/leads/schemas";
import { getOptionalAdminContext } from "@/lib/auth/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { formatDateTimeNairobi } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Overview",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const auth = await getOptionalAdminContext();
  if (auth.state === "unauthenticated") redirect("/admin/login");
  if (auth.state === "unconfigured" || auth.state === "forbidden") {
    return <AdminGuardNotice state={auth.state} email={auth.state === "forbidden" ? auth.email : undefined} />;
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return <AdminGuardNotice state="unconfigured" />;

  const nowIso = new Date().toISOString();

  const [leadsRes, assessmentsCountRes, followUpsDueRes] = await Promise.all([
    supabase
      .from("leads")
      .select("id, source, contact_name, business_name, problem_category, status, next_follow_up_at, updated_at, created_at")
      .order("updated_at", { ascending: false })
      .limit(200),
    supabase.from("assessments").select("id", { count: "exact", head: true }),
    supabase
      .from("leads")
      .select("id", { count: "exact", head: true })
      .not("status", "in", "(won,lost,archived)")
      .lte("next_follow_up_at", nowIso),
  ]);

  const leads = leadsRes.data ?? [];
  const totalLeads = leads.length;
  const newCount = leads.filter((l) => l.status === "new").length;
  const assessmentsCount = assessmentsCountRes.count ?? 0;
  const followUpsDue = followUpsDueRes.count ?? 0;
  const recentLeads = leads.slice(0, 6);

  const pipelineCounts = LEAD_STATUS_OPTIONS.map((opt) => ({
    ...opt,
    count: leads.filter((l) => l.status === opt.value).length,
  }));

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
        <div>
          <p className="text-xs font-medium text-pine-ink">Internal operations</p>
          <h1 className="mt-1 font-serif text-4xl text-burgundy">Overview</h1>
        </div>
        <Link
          href="/admin/leads"
          className="text-sm font-medium text-burgundy underline decoration-pine decoration-2 underline-offset-4"
        >
          Open lead inbox
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-[6px] border border-border bg-surface p-5">
          <p className="text-xs text-muted-foreground">New enquiries</p>
          <p className="mt-2 font-serif text-4xl tabular-nums text-burgundy">{newCount}</p>
        </div>
        <div className="rounded-[6px] border border-border bg-surface p-5">
          <p className="text-xs text-muted-foreground">Assessments received</p>
          <p className="mt-2 font-serif text-4xl tabular-nums text-burgundy">{assessmentsCount}</p>
        </div>
        <div className="rounded-[6px] border border-border bg-surface p-5">
          <p className="text-xs text-muted-foreground">Follow-ups due</p>
          <p className="mt-2 font-serif text-4xl tabular-nums text-burgundy">{followUpsDue}</p>
        </div>
        <div className="rounded-[6px] border border-border bg-surface p-5">
          <p className="text-xs text-muted-foreground">Total leads (latest 200)</p>
          <p className="mt-2 font-serif text-4xl tabular-nums text-burgundy">{totalLeads}</p>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <section className="lg:col-span-8">
          <h2 className="font-serif text-2xl text-burgundy">Recently updated enquiries</h2>
          {recentLeads.length === 0 ? (
            <div className="mt-4 rounded-[6px] border border-border bg-surface p-8 text-sm text-muted-foreground">
              <p className="font-medium text-foreground">No enquiries yet.</p>
              <p className="mt-1">
                When a visitor completes the Business Assessment or Contact form, it will appear
                here automatically. No sample or fabricated leads are seeded.
              </p>
            </div>
          ) : (
            <div className="mt-4 divide-y divide-border rounded-[6px] border border-border bg-surface">
              {recentLeads.map((lead) => (
                <Link
                  key={lead.id}
                  href={`/admin/leads/${lead.id}`}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 transition-colors hover:bg-cream-deep/35"
                >
                  <div>
                    <p className="text-sm font-medium text-burgundy">
                      {lead.contact_name}
                      {lead.business_name ? ` — ${lead.business_name}` : ""}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {lead.source} · {lead.problem_category ?? "General enquiry"}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <LeadStatusBadge status={lead.status} />
                    <span className="text-xs text-muted-foreground">
                      {formatDateTimeNairobi(lead.updated_at)}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="lg:col-span-4">
          <h2 className="font-serif text-2xl text-burgundy">Pipeline snapshot</h2>
          <ul className="mt-4 divide-y divide-border rounded-[6px] border border-border bg-surface">
            {pipelineCounts.map((item) => (
              <li key={item.value} className="flex items-center justify-between px-4 py-2.5 text-sm">
                <Link
                  href={`/admin/leads?status=${item.value}`}
                  className="text-foreground hover:text-burgundy hover:underline underline-offset-4"
                >
                  {item.label}
                </Link>
                <span className="font-medium tabular-nums text-burgundy">{item.count}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

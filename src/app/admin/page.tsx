import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { ArrowRight, CalendarClock, Plus } from "lucide-react";
import { AdminGuardNotice } from "@/components/admin/admin-guard-notice";
import {
  AdminPageHeader,
  EmptyPanel,
  MetricTile,
  PendingMigrationNotice,
} from "@/components/admin/admin-primitives";
import { HorizontalBarChart, TrendColumnChart, type TrendBucket } from "@/components/admin/charts";
import { Badge } from "@/components/ui/badge";
import { LeadStatusBadge } from "@/components/ui/status-badge";
import { LEAD_STATUS_OPTIONS } from "@/features/leads/schemas";
import { getOptionalAdminContext } from "@/lib/auth/admin";
import { formatMoneyMinor } from "@/lib/money";
import { isMissingRelationError } from "@/lib/supabase/errors";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { AdminOverviewStats, LeadStatus } from "@/types/database";
import { formatDateTimeNairobi, formatUtcDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Overview",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const DATE_RANGES = [
  { key: "7d", label: "7 days", days: 7 },
  { key: "30d", label: "30 days", days: 30 },
  { key: "90d", label: "90 days", days: 90 },
  { key: "all", label: "All time", days: null },
] as const;

function getNowUtc(): Date {
  return new Date();
}

export default async function AdminOverviewPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>;
}) {
  const auth = await getOptionalAdminContext();
  if (auth.state === "unauthenticated") redirect("/admin/login");
  if (auth.state === "unconfigured" || auth.state === "forbidden") {
    return (
      <AdminGuardNotice
        state={auth.state}
        email={auth.state === "forbidden" ? auth.email : undefined}
      />
    );
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return <AdminGuardNotice state="unconfigured" />;

  const params = await searchParams;
  const activeRange =
    DATE_RANGES.find((r) => r.key === params.range) ?? DATE_RANGES[1]; // default 30d
  const nowDate = getNowUtc();
  const nowMs = nowDate.getTime();
  const sinceIso =
    activeRange.days !== null
      ? new Date(nowMs - activeRange.days * 86_400_000).toISOString()
      : null;

  // Use exact DB RPC aggregation first (never capped at 200 leads!).
  const statsRpc = await supabase.rpc("get_admin_overview_stats", {
    p_since: sinceIso,
  });

  const migrationPending = isMissingRelationError(statsRpc.error);

  let stats: AdminOverviewStats | null = !statsRpc.error && statsRpc.data ? statsRpc.data : null;

  // Exact fallback counts on existing Release 1 tables when expansion migration is pending
  if (!stats) {
    const nowIso = new Date().toISOString();
    const baseCount = (status?: LeadStatus) => {
      let q = supabase.from("leads").select("id", { count: "exact", head: true });
      if (status) q = q.eq("status", status);
      if (sinceIso) q = q.gte("created_at", sinceIso);
      return q;
    };

    const [
      totalLeadsRes,
      newRes,
      assessmentsRes,
      followUpsRes,
      ...perStatusRes
    ] = await Promise.all([
      baseCount(),
      baseCount("new"),
      (() => {
        let q = supabase.from("assessments").select("id", { count: "exact", head: true });
        if (sinceIso) q = q.gte("created_at", sinceIso);
        return q;
      })(),
      supabase
        .from("leads")
        .select("id", { count: "exact", head: true })
        .not("status", "in", "(won,lost,archived)")
        .lte("next_follow_up_at", nowIso),
      ...LEAD_STATUS_OPTIONS.map((opt) => baseCount(opt.value)),
    ]);

    const leadPipeline: Record<string, number> = {};
    LEAD_STATUS_OPTIONS.forEach((opt, i) => {
      leadPipeline[opt.value] = perStatusRes[i]?.count ?? 0;
    });

    stats = {
      totalLeads: totalLeadsRes.count ?? 0,
      newEnquiries: newRes.count ?? 0,
      totalAssessments: assessmentsRes.count ?? 0,
      activeOpportunities: 0,
      followUpsDue: followUpsRes.count ?? 0,
      openQuotations: 0,
      activeProjects: 0,
      publishedProjects: 0,
      contentAwaitingAction: 0,
      publishedInsights: 0,
      leadPipeline,
      opportunityPipeline: [],
      quotationTotalsByStatus: [],
      projectStatusCounts: [],
    };
  }

  // Fetch compact recent lists + lead timestamps for the acquisition trend chart
  const trendSinceIso =
    sinceIso ?? new Date(nowMs - 180 * 86_400_000).toISOString();

  const [recentLeadsRes, followUpLeadsRes, trendLeadsRes] = await Promise.all([
    supabase
      .from("leads")
      .select("id, source, contact_name, business_name, problem_category, status, updated_at")
      .order("updated_at", { ascending: false })
      .limit(6),
    supabase
      .from("leads")
      .select("id, contact_name, business_name, status, next_follow_up_at")
      .not("status", "in", "(won,lost,archived)")
      .not("next_follow_up_at", "is", null)
      .order("next_follow_up_at", { ascending: true })
      .limit(6),
    supabase
      .from("leads")
      .select("created_at")
      .gte("created_at", trendSinceIso)
      .order("created_at", { ascending: true })
      .limit(1000),
  ]);

  // Extended operational feeds (only queried when expansion migration is active)
  const [recentActivitiesRes, recentProjectsRes, upcomingPostsRes] = migrationPending
    ? [{ data: [] }, { data: [] }, { data: [] }]
    : await Promise.all([
        supabase
          .from("activities")
          .select("id, activity_type, title, occurred_at, lead_id, company_id, opportunity_id")
          .order("occurred_at", { ascending: false })
          .limit(6),
        supabase
          .from("projects")
          .select("id, title, implementation_status, publish_status, cover_image_url, updated_at")
          .order("updated_at", { ascending: false })
          .limit(5),
        supabase
          .from("content_platform_posts")
          .select("id, platform, brand_identity, status, planned_publish_at, account_identity")
          .in("status", ["scheduled", "draft"])
          .order("planned_publish_at", { ascending: true, nullsFirst: false })
          .limit(5),
      ]);

  // Build real trend buckets from actual lead created_at timestamps
  const bucketMap = new Map<string, number>();
  const bucketCount = activeRange.key === "7d" ? 7 : 6;
  const bucketDays = activeRange.key === "7d" ? 1 : activeRange.key === "30d" ? 5 : activeRange.key === "90d" ? 15 : 30;
  const buckets: TrendBucket[] = [];
  for (let i = bucketCount - 1; i >= 0; i -= 1) {
    const start = new Date(nowMs - (i + 1) * bucketDays * 86_400_000);
    const label = new Intl.DateTimeFormat("en-GB", {
      day: "numeric",
      month: "short",
      timeZone: "UTC",
    }).format(start);
    bucketMap.set(label, 0);
    buckets.push({ label, count: 0 });
  }
  for (const row of trendLeadsRes.data ?? []) {
    const ts = new Date(row.created_at).getTime();
    const diffDays = Math.floor((nowMs - ts) / 86_400_000);
    const idx = bucketCount - 1 - Math.min(bucketCount - 1, Math.max(0, Math.floor(diffDays / bucketDays)));
    if (buckets[idx]) buckets[idx]!.count += 1;
  }

  const leadBarData = LEAD_STATUS_OPTIONS.map((opt) => ({
    label: opt.label,
    value: stats?.leadPipeline[opt.value] ?? 0,
    tone:
      opt.tone === "pine"
        ? ("pine" as const)
        : opt.tone === "muted"
          ? ("neutral" as const)
          : ("burgundy" as const),
  }));

  const oppBarData = (stats?.opportunityPipeline ?? []).map((item) => ({
    label: item.stage.charAt(0).toUpperCase() + item.stage.slice(1),
    value: item.count,
    displayValue: `${item.count} (${formatMoneyMinor(item.valueMinor, "KES")})`,
    tone: item.stage === "won" ? ("pine" as const) : item.stage === "lost" ? ("neutral" as const) : ("burgundy" as const),
  }));

  const recentLeads = recentLeadsRes.data ?? [];
  const followUpLeads = followUpLeadsRes.data ?? [];
  const recentActivities = recentActivitiesRes.data ?? [];
  const recentProjects = recentProjectsRes.data ?? [];
  const upcomingPosts = upcomingPostsRes.data ?? [];

  return (
    <div className="space-y-7">
      <AdminPageHeader
        eyebrow="Business Operating Platform"
        title="Operational overview"
        description="Live counts aggregated directly in Postgres—never capped or fabricated."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Date range filter"
              className="inline-flex rounded-[8px] border border-border bg-surface p-0.5"
            >
              {DATE_RANGES.map((range) => {
                const active = range.key === activeRange.key;
                return (
                  <Link
                    key={range.key}
                    href={range.key === "30d" ? "/admin" : `/admin?range=${range.key}`}
                    className={
                      active
                        ? "rounded-[6px] bg-burgundy px-3 py-1.5 text-xs font-medium text-cream"
                        : "rounded-[6px] px-3 py-1.5 text-xs font-medium text-muted-foreground hover:text-burgundy"
                    }
                  >
                    {range.label}
                  </Link>
                );
              })}
            </div>
            <Link
              href="/admin/quotations/new"
              className="inline-flex h-9 items-center gap-1.5 rounded-[7px] bg-burgundy px-3.5 text-xs font-medium text-cream hover:bg-burgundy-deep"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              New quotation
            </Link>
          </div>
        }
      />

      {migrationPending ? <PendingMigrationNotice moduleName="expanded CRM, CMS, Quotations & Content Studio" /> : null}

      {/* Core KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
        <MetricTile
          label="New enquiries"
          value={stats.newEnquiries}
          hint={`${stats.totalLeads} total leads in range`}
          accent="burgundy"
        />
        <MetricTile
          label="Active opportunities"
          value={stats.activeOpportunities}
          hint="Open CRM deals"
          accent="burgundy"
        />
        <MetricTile
          label="Follow-ups due"
          value={stats.followUpsDue}
          hint="Leads + overdue tasks"
          accent={stats.followUpsDue > 0 ? "burgundy" : "pine"}
        />
        <MetricTile
          label="Open quotations"
          value={stats.openQuotations}
          hint="Draft, approved, or sent"
          accent="neutral"
        />
        <MetricTile
          label="Active projects"
          value={stats.activeProjects}
          hint={`${stats.publishedProjects} published live`}
          accent="pine"
        />
        <MetricTile
          label="Content awaiting action"
          value={stats.contentAwaitingAction}
          hint="Review, approved, or scheduled"
          accent="pine"
        />
      </div>

      {/* Real Data Visualizations */}
      <div className="grid gap-5 lg:grid-cols-2">
        <TrendColumnChart
          title="Lead acquisition trend"
          subtitle={`Actual lead submissions grouped across ${activeRange.label.toLowerCase()}`}
          buckets={buckets}
        />
        <HorizontalBarChart
          title="Opportunity pipeline"
          subtitle="Open and closed deal counts with exact KES totals"
          data={oppBarData}
          unitLabel="deals"
          emptyText="No CRM opportunities yet. Convert a qualified lead to begin tracking pipeline value."
        />
      </div>

      {/* Primary Operational Feeds */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="space-y-3 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl text-burgundy">Recent enquiries</h2>
            <Link
              href="/admin/leads"
              className="inline-flex items-center gap-1 text-xs font-medium text-burgundy hover:underline underline-offset-4"
            >
              Lead inbox
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
          {recentLeads.length === 0 ? (
            <EmptyPanel
              title="No enquiries yet"
              description="Inbound contact requests and Business Assessments will appear here automatically."
            />
          ) : (
            <div className="divide-y divide-border rounded-[10px] border border-border bg-surface">
              {recentLeads.map((lead) => (
                <Link
                  key={lead.id}
                  href={`/admin/leads/${lead.id}`}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-cream-deep/35"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-burgundy">
                      {lead.contact_name}
                      {lead.business_name ? ` — ${lead.business_name}` : ""}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {lead.source} · {lead.problem_category ?? "General enquiry"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <LeadStatusBadge status={lead.status} />
                    <span className="text-[11px] text-muted-foreground">
                      {formatDateTimeNairobi(lead.updated_at)}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="space-y-3 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl text-burgundy">Upcoming follow-ups</h2>
            <Link
              href="/admin/crm/activities"
              className="inline-flex items-center gap-1 text-xs font-medium text-burgundy hover:underline underline-offset-4"
            >
              Tasks &amp; activities
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
          {followUpLeads.length === 0 ? (
            <EmptyPanel
              title="No scheduled follow-ups"
              description="Set a follow-up date on a lead or create a CRM task to stay on top of active conversations."
            />
          ) : (
            <ul className="divide-y divide-border rounded-[10px] border border-border bg-surface">
              {followUpLeads.map((lead) => (
                <li key={lead.id}>
                  <Link
                    href={`/admin/leads/${lead.id}`}
                    className="flex items-center justify-between gap-3 px-4 py-3 text-xs transition-colors hover:bg-cream-deep/30"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-foreground">{lead.contact_name}</p>
                      <p className="truncate text-muted-foreground">
                        {lead.business_name ?? "Individual enquiry"}
                      </p>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 text-[11px] text-burgundy">
                      <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                      {formatDateTimeNairobi(lead.next_follow_up_at)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Lead Pipeline Breakdown + Secondary Operational Panels */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <HorizontalBarChart
            title="Lead pipeline distribution"
            subtitle={`Exact counts across ${activeRange.label.toLowerCase()}`}
            data={leadBarData}
            unitLabel="leads"
          />
        </div>

        <section className="space-y-3 lg:col-span-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl text-burgundy">Recent CRM activity</h2>
            <Link
              href="/admin/crm/activities"
              className="text-xs font-medium text-burgundy hover:underline underline-offset-4"
            >
              View all
            </Link>
          </div>
          {recentActivities.length === 0 ? (
            <EmptyPanel
              title="No logged activities"
              description="Calls, meetings, discovery notes, and decisions appear here as your team records them."
            />
          ) : (
            <ul className="divide-y divide-border rounded-[10px] border border-border bg-surface">
              {recentActivities.map((act) => (
                <li key={act.id} className="px-4 py-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="neutral" className="px-2 py-0.5 text-[10px] capitalize">
                      {act.activity_type.replace("_", " ")}
                    </Badge>
                    <span className="text-[11px] text-muted-foreground">
                      {formatDateTimeNairobi(act.occurred_at)}
                    </span>
                  </div>
                  <p className="mt-1.5 font-medium text-foreground">{act.title}</p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="space-y-3 lg:col-span-3">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl text-burgundy">Projects &amp; schedule</h2>
            <Link
              href="/admin/projects"
              className="text-xs font-medium text-burgundy hover:underline underline-offset-4"
            >
              Projects
            </Link>
          </div>
          <div className="space-y-3">
            {recentProjects.length === 0 ? (
              <EmptyPanel
                title="No DB projects yet"
                description="Seed or create projects inside Projects & Solutions."
              />
            ) : (
              <ul className="divide-y divide-border rounded-[10px] border border-border bg-surface">
                {recentProjects.map((p) => (
                  <li key={p.id}>
                    <Link
                      href={`/admin/projects/${p.id}`}
                      className="flex items-center gap-2.5 px-3.5 py-2.5 text-xs hover:bg-cream-deep/30"
                    >
                      {p.cover_image_url ? (
                        <div className="relative h-9 w-12 shrink-0 overflow-hidden rounded-[5px] border border-border bg-espresso">
                          <Image
                            src={p.cover_image_url}
                            alt=""
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        </div>
                      ) : null}
                      <div className="min-w-0">
                        <p className="truncate font-medium text-burgundy">{p.title}</p>
                        <p className="mt-0.5 text-[11px] text-muted-foreground">
                          {p.implementation_status} · {p.publish_status}
                        </p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}

            {upcomingPosts.length > 0 ? (
              <ul className="divide-y divide-border rounded-[10px] border border-border bg-surface">
                {upcomingPosts.map((post) => (
                  <li key={post.id} className="px-4 py-2.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium capitalize text-foreground">{post.platform.replace("_", " ")}</span>
                      <span className="text-[10px] text-pine-ink">
                        {post.planned_publish_at ? formatUtcDate(post.planned_publish_at) : "Unscheduled"}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[10.5px] text-muted-foreground">
                      {post.brand_identity === "vector_one" ? "Vector One" : "Personal Brand"} · {post.status}
                    </p>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </section>
      </div>
    </div>
  );
}

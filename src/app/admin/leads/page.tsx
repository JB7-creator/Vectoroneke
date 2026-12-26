import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminGuardNotice } from "@/components/admin/admin-guard-notice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { LeadStatusBadge } from "@/components/ui/status-badge";
import { LEAD_STATUS_OPTIONS } from "@/features/leads/schemas";
import { getOptionalAdminContext } from "@/lib/auth/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { LeadStatus } from "@/types/database";
import { formatDateTimeNairobi } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Leads",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const PAGE_SIZE = 20;

const VALID_STATUSES = new Set<string>(LEAD_STATUS_OPTIONS.map((o) => o.value));

export default async function AdminLeadsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}) {
  const auth = await getOptionalAdminContext();
  if (auth.state === "unauthenticated") redirect("/admin/login?next=/admin/leads");
  if (auth.state === "unconfigured" || auth.state === "forbidden") {
    return <AdminGuardNotice state={auth.state} email={auth.state === "forbidden" ? auth.email : undefined} />;
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return <AdminGuardNotice state="unconfigured" />;

  const params = await searchParams;
  const queryText = (params.q ?? "").trim().slice(0, 100);
  const statusFilter =
    params.status && VALID_STATUSES.has(params.status) ? (params.status as LeadStatus) : "";
  const page = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1);
  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  let query = supabase
    .from("leads")
    .select(
      "id, source, contact_name, business_name, email, phone, problem_category, status, next_follow_up_at, created_at",
      { count: "exact" },
    )
    .order("created_at", { ascending: false })
    .range(from, to);

  if (statusFilter) {
    query = query.eq("status", statusFilter);
  }

  if (queryText) {
    const safePattern = `%${queryText.replace(/[,%()]/g, "")}%`;
    query = query.or(
      `contact_name.ilike.${safePattern},business_name.ilike.${safePattern},email.ilike.${safePattern},phone.ilike.${safePattern},problem_category.ilike.${safePattern}`,
    );
  }

  const { data: leads, count, error } = await query;
  const totalPages = Math.max(1, Math.ceil((count ?? 0) / PAGE_SIZE));

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
        <div>
          <p className="text-xs font-medium text-pine-ink">Inbox</p>
          <h1 className="mt-1 font-serif text-4xl text-burgundy">Enquiries &amp; leads</h1>
        </div>
        <a
          href="/api/admin/export/leads"
          className="inline-flex h-9 items-center rounded-[7px] border border-border-strong bg-surface px-3.5 text-xs font-medium text-burgundy hover:bg-cream-deep/40"
        >
          Export CSV
        </a>
      </div>

      <form method="GET" action="/admin/leads" className="grid gap-3 sm:grid-cols-12">
        <div className="sm:col-span-6">
          <label htmlFor="leads-q" className="sr-only">
            Search enquiries
          </label>
          <Input
            id="leads-q"
            name="q"
            type="search"
            defaultValue={queryText}
            placeholder="Search name, business, email, phone, or category…"
          />
        </div>
        <div className="sm:col-span-4">
          <label htmlFor="leads-status" className="sr-only">
            Filter by status
          </label>
          <Select id="leads-status" name="status" defaultValue={statusFilter}>
            <option value="">All statuses</option>
            {LEAD_STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </Select>
        </div>
        <div className="flex gap-2 sm:col-span-2">
          <Button type="submit" className="flex-1">
            Filter
          </Button>
          {queryText || statusFilter ? (
            <Link
              href="/admin/leads"
              className="inline-flex h-11 items-center rounded-[6px] border border-border-strong px-3 text-xs font-medium text-burgundy hover:bg-surface-muted"
            >
              Clear
            </Link>
          ) : null}
        </div>
      </form>

      {error ? (
        <p className="rounded-[6px] border border-[#dfb6b6] bg-status-danger-bg p-4 text-sm text-status-danger-fg">
          Could not load leads from Supabase. Check database permissions and migration status.
        </p>
      ) : !leads || leads.length === 0 ? (
        <div className="rounded-[6px] border border-border bg-surface p-10 text-center text-sm text-muted-foreground">
          <p className="font-serif text-2xl text-burgundy">No matching enquiries.</p>
          <p className="mt-2">
            {queryText || statusFilter
              ? "Try clearing your search or status filter."
              : "Submitted assessments and contact messages will appear here automatically."}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-[6px] border border-border bg-surface">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-border bg-cream-deep/45 text-xs font-semibold text-burgundy">
              <tr>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Source</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Follow-up</th>
                <th className="px-4 py-3">Submitted</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {leads.map((lead) => (
                <tr key={lead.id} className="hover:bg-cream-deep/25">
                  <td className="px-4 py-3.5">
                    <Link
                      href={`/admin/leads/${lead.id}`}
                      className="font-medium text-burgundy hover:underline underline-offset-4"
                    >
                      {lead.contact_name}
                    </Link>
                    {lead.business_name ? (
                      <p className="text-xs text-muted-foreground">{lead.business_name}</p>
                    ) : null}
                  </td>
                  <td className="px-4 py-3.5 text-xs capitalize text-muted-foreground">
                    {lead.source}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-foreground/85">
                    {lead.problem_category ?? "—"}
                  </td>
                  <td className="px-4 py-3.5">
                    <LeadStatusBadge status={lead.status} />
                  </td>
                  <td className="px-4 py-3.5 text-xs text-muted-foreground">
                    {formatDateTimeNairobi(lead.next_follow_up_at)}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-muted-foreground">
                    {formatDateTimeNairobi(lead.created_at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 ? (
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>
            Page {page} of {totalPages} ({count ?? 0} total)
          </span>
          <div className="flex gap-2">
            {page > 1 ? (
              <Link
                href={`/admin/leads?page=${page - 1}${statusFilter ? `&status=${statusFilter}` : ""}${queryText ? `&q=${encodeURIComponent(queryText)}` : ""}`}
                className="rounded-[4px] border border-border-strong px-3 py-1.5 text-burgundy hover:bg-surface-muted"
              >
                Previous
              </Link>
            ) : null}
            {page < totalPages ? (
              <Link
                href={`/admin/leads?page=${page + 1}${statusFilter ? `&status=${statusFilter}` : ""}${queryText ? `&q=${encodeURIComponent(queryText)}` : ""}`}
                className="rounded-[4px] border border-border-strong px-3 py-1.5 text-burgundy hover:bg-surface-muted"
              >
                Next
              </Link>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}

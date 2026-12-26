import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus } from "lucide-react";
import { AdminGuardNotice } from "@/components/admin/admin-guard-notice";
import {
  AdminPageHeader,
  EmptyPanel,
  PendingMigrationNotice,
} from "@/components/admin/admin-primitives";
import { Badge } from "@/components/ui/badge";
import { getOptionalAdminContext } from "@/lib/auth/admin";
import { formatMoneyMinor } from "@/lib/money";
import { isMissingRelationError } from "@/lib/supabase/errors";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { formatUtcDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Quotations & Proposals",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminQuotationsPage() {
  const auth = await getOptionalAdminContext();
  if (auth.state === "unauthenticated") redirect("/admin/login?next=/admin/quotations");
  if (auth.state !== "authenticated") {
    return <AdminGuardNotice state={auth.state} email={auth.state === "forbidden" ? auth.email : undefined} />;
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return <AdminGuardNotice state="unconfigured" />;

  const [quotesRes, companiesRes] = await Promise.all([
    supabase.from("quotations").select("*").order("updated_at", { ascending: false }).limit(150),
    supabase.from("companies").select("id, name"),
  ]);

  const companyMap = new Map((companiesRes.data ?? []).map((c) => [c.id, c.name]));

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Commercial"
        title="Quotations & Proposals"
        description="Deterministic KES-first quotations with revision snapshots, print preview, and vector PDF download."
        actions={
          <Link
            href="/admin/quotations/new"
            className="inline-flex h-9 items-center gap-1.5 rounded-[7px] bg-burgundy px-3.5 text-xs font-medium text-cream hover:bg-burgundy-deep"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            New quotation
          </Link>
        }
      />

      {isMissingRelationError(quotesRes.error) ? (
        <PendingMigrationNotice moduleName="Quotations & Proposals" />
      ) : !quotesRes.data || quotesRes.data.length === 0 ? (
        <EmptyPanel
          title="No quotations yet"
          description="Create your first draft quotation linked to a CRM company or opportunity."
        />
      ) : (
        <div className="overflow-x-auto rounded-[10px] border border-border bg-surface">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-border bg-cream-deep/45 text-xs font-semibold text-burgundy">
              <tr>
                <th className="px-4 py-3">Number</th>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Client</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Valid until</th>
                <th className="px-4 py-3">PDF</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-xs">
              {quotesRes.data.map((q) => (
                <tr key={q.id} className="hover:bg-cream-deep/25">
                  <td className="px-4 py-3 font-mono text-[11px] font-medium text-burgundy">
                    {q.quote_number} <span className="text-muted-foreground">v{q.version}</span>
                  </td>
                  <td className="px-4 py-3">
                    <Link href={`/admin/quotations/${q.id}`} className="font-medium text-burgundy hover:underline">
                      {q.title}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {q.company_id ? (companyMap.get(q.company_id) ?? "—") : "—"}
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      variant={
                        q.status === "accepted"
                          ? "pine"
                          : q.status === "sent" || q.status === "approved_internally"
                            ? "info"
                            : q.status === "rejected" || q.status === "withdrawn"
                              ? "muted"
                              : "warning"
                      }
                      className="capitalize"
                    >
                      {q.status.replace("_", " ")}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 font-medium tabular-nums">
                    {formatMoneyMinor(q.total_minor, q.currency)}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {q.valid_until ? formatUtcDate(q.valid_until) : "—"}
                  </td>
                  <td className="px-4 py-3">
                    <a
                      href={`/api/admin/quotations/${q.id}/pdf`}
                      className="font-medium text-burgundy underline underline-offset-2"
                    >
                      Download
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

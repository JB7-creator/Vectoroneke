import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminGuardNotice } from "@/components/admin/admin-guard-notice";
import {
  AdminPageHeader,
  EmptyPanel,
  PendingMigrationNotice,
} from "@/components/admin/admin-primitives";
import { CompanyForm } from "@/components/admin/crm/crm-forms";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { getOptionalAdminContext } from "@/lib/auth/admin";
import { isMissingRelationError } from "@/lib/supabase/errors";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { formatUtcDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Companies",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminCompaniesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const auth = await getOptionalAdminContext();
  if (auth.state === "unauthenticated") redirect("/admin/login?next=/admin/crm/companies");
  if (auth.state !== "authenticated") {
    return <AdminGuardNotice state={auth.state} email={auth.state === "forbidden" ? auth.email : undefined} />;
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return <AdminGuardNotice state="unconfigured" />;

  const params = await searchParams;
  const q = (params.q ?? "").trim().slice(0, 100);

  let query = supabase
    .from("companies")
    .select("id, name, industry, location, business_size, website, updated_at")
    .order("updated_at", { ascending: false })
    .limit(100);

  if (q) {
    const safe = `%${q.replace(/[,%()]/g, "")}%`;
    query = query.or(`name.ilike.${safe},industry.ilike.${safe},location.ilike.${safe}`);
  }

  const { data: companies, error } = await query;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="CRM"
        title="Companies"
        description="Organizations connected to contacts, enquiries, opportunities, and quotations."
      />

      {isMissingRelationError(error) ? (
        <PendingMigrationNotice moduleName="CRM Companies" />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            <form method="GET" action="/admin/crm/companies" className="flex gap-2">
              <Input
                name="q"
                type="search"
                defaultValue={q}
                placeholder="Search company name, industry, or location…"
                className="h-10 max-w-sm"
              />
              <Button type="submit" size="sm" variant="outline">Search</Button>
            </form>

            {!companies || companies.length === 0 ? (
              <EmptyPanel
                title="No companies yet"
                description="Add a company using the form, or convert a qualified lead from the Leads inbox."
              />
            ) : (
              <div className="overflow-x-auto rounded-[10px] border border-border bg-surface">
                <table className="w-full min-w-[620px] text-left text-sm">
                  <thead className="border-b border-border bg-cream-deep/45 text-xs font-semibold text-burgundy">
                    <tr>
                      <th className="px-4 py-3">Company</th>
                      <th className="px-4 py-3">Industry</th>
                      <th className="px-4 py-3">Location</th>
                      <th className="px-4 py-3">Size</th>
                      <th className="px-4 py-3">Updated</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border text-xs">
                    {companies.map((c) => (
                      <tr key={c.id} className="hover:bg-cream-deep/25">
                        <td className="px-4 py-3">
                          <Link
                            href={`/admin/crm/companies/${c.id}`}
                            className="font-medium text-burgundy hover:underline"
                          >
                            {c.name}
                          </Link>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">{c.industry ?? "—"}</td>
                        <td className="px-4 py-3 text-muted-foreground">{c.location ?? "—"}</td>
                        <td className="px-4 py-3 text-muted-foreground">{c.business_size ?? "—"}</td>
                        <td className="px-4 py-3 text-muted-foreground">{formatUtcDate(c.updated_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="space-y-3 lg:col-span-4">
            <h2 className="font-serif text-xl text-burgundy">Add company</h2>
            <CompanyForm />
          </div>
        </div>
      )}
    </div>
  );
}

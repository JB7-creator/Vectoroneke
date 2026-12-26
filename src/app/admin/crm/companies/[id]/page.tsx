import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AdminGuardNotice } from "@/components/admin/admin-guard-notice";
import { AdminPageHeader } from "@/components/admin/admin-primitives";
import { CompanyForm } from "@/components/admin/crm/crm-forms";
import { RecordTimeline } from "@/components/admin/crm/record-timeline";
import { Badge } from "@/components/ui/badge";
import { getOptionalAdminContext } from "@/lib/auth/admin";
import { formatMoneyMinor } from "@/lib/money";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Company detail",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminCompanyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const auth = await getOptionalAdminContext();
  if (auth.state === "unauthenticated") redirect(`/admin/login?next=/admin/crm/companies/${id}`);
  if (auth.state !== "authenticated") {
    return <AdminGuardNotice state={auth.state} email={auth.state === "forbidden" ? auth.email : undefined} />;
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return <AdminGuardNotice state="unconfigured" />;

  const [companyRes, contactsRes, oppsRes, actsRes] = await Promise.all([
    supabase.from("companies").select("*").eq("id", id).maybeSingle(),
    supabase.from("contacts").select("id, full_name, position, email, phone").eq("company_id", id).order("full_name"),
    supabase.from("opportunities").select("id, title, stage, estimated_value_minor, currency").eq("company_id", id).order("updated_at", { ascending: false }),
    supabase.from("activities").select("*").eq("company_id", id).order("occurred_at", { ascending: false }),
  ]);

  if (!companyRes.data) notFound();

  const company = companyRes.data;
  const contacts = contactsRes.data ?? [];
  const opps = oppsRes.data ?? [];
  const activities = actsRes.data ?? [];

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/crm/companies" className="inline-flex items-center gap-1.5 text-xs font-medium text-burgundy hover:underline">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to companies
        </Link>
        <div className="mt-3">
          <AdminPageHeader
            eyebrow={company.industry ?? "Company"}
            title={company.name}
            description={company.location ?? undefined}
          />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <CompanyForm initial={company} contacts={contacts} />
          <RecordTimeline activities={activities} companyId={company.id} />
        </div>

        <aside className="space-y-5 lg:col-span-5">
          <section className="rounded-[10px] border border-border bg-surface p-5">
            <h2 className="font-serif text-xl text-burgundy">Contacts ({contacts.length})</h2>
            {contacts.length === 0 ? (
              <p className="mt-2 text-xs text-muted-foreground">No contacts linked yet.</p>
            ) : (
              <ul className="mt-3 divide-y divide-border text-xs">
                {contacts.map((c) => (
                  <li key={c.id} className="py-2.5">
                    <Link href={`/admin/crm/contacts/${c.id}`} className="font-medium text-burgundy hover:underline">
                      {c.full_name}
                    </Link>
                    {c.position ? <span className="ml-1.5 text-muted-foreground">· {c.position}</span> : null}
                    <p className="mt-0.5 text-muted-foreground">{c.email ?? c.phone ?? "—"}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-[10px] border border-border bg-surface p-5">
            <h2 className="font-serif text-xl text-burgundy">Opportunities ({opps.length})</h2>
            {opps.length === 0 ? (
              <p className="mt-2 text-xs text-muted-foreground">No opportunities linked yet.</p>
            ) : (
              <ul className="mt-3 divide-y divide-border text-xs">
                {opps.map((o) => (
                  <li key={o.id} className="flex items-center justify-between gap-2 py-2.5">
                    <Link href={`/admin/crm/opportunities/${o.id}`} className="font-medium text-burgundy hover:underline">
                      {o.title}
                    </Link>
                    <div className="flex items-center gap-2">
                      <Badge variant="neutral" className="capitalize">{o.stage}</Badge>
                      <span className="tabular-nums">{formatMoneyMinor(o.estimated_value_minor, o.currency)}</span>
                    </div>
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

import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminGuardNotice } from "@/components/admin/admin-guard-notice";
import {
  AdminPageHeader,
  EmptyPanel,
  PendingMigrationNotice,
} from "@/components/admin/admin-primitives";
import { ContactForm } from "@/components/admin/crm/crm-forms";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getOptionalAdminContext } from "@/lib/auth/admin";
import { isMissingRelationError } from "@/lib/supabase/errors";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Contacts",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminContactsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const auth = await getOptionalAdminContext();
  if (auth.state === "unauthenticated") redirect("/admin/login?next=/admin/crm/contacts");
  if (auth.state !== "authenticated") {
    return <AdminGuardNotice state={auth.state} email={auth.state === "forbidden" ? auth.email : undefined} />;
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return <AdminGuardNotice state="unconfigured" />;

  const params = await searchParams;
  const q = (params.q ?? "").trim().slice(0, 100);

  let contactsQuery = supabase
    .from("contacts")
    .select("id, full_name, position, email, phone, company_id, preferred_channel, updated_at")
    .order("updated_at", { ascending: false })
    .limit(100);

  if (q) {
    const safe = `%${q.replace(/[,%()]/g, "")}%`;
    contactsQuery = contactsQuery.or(`full_name.ilike.${safe},email.ilike.${safe},phone.ilike.${safe}`);
  }

  const [contactsRes, companiesRes] = await Promise.all([
    contactsQuery,
    supabase.from("companies").select("id, name").order("name").limit(300),
  ]);

  const companies = companiesRes.data ?? [];
  const companyMap = new Map(companies.map((c) => [c.id, c.name]));

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="CRM"
        title="Contacts"
        description="People across companies, enquiries, and opportunities with recorded communication preferences."
      />

      {isMissingRelationError(contactsRes.error) ? (
        <PendingMigrationNotice moduleName="CRM Contacts" />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            <form method="GET" action="/admin/crm/contacts" className="flex gap-2">
              <Input
                name="q"
                type="search"
                defaultValue={q}
                placeholder="Search contact name, email, or phone…"
                className="h-10 max-w-sm"
              />
              <Button type="submit" size="sm" variant="outline">Search</Button>
            </form>

            {!contactsRes.data || contactsRes.data.length === 0 ? (
              <EmptyPanel
                title="No contacts yet"
                description="Add a contact directly or convert a qualified lead from the Leads inbox."
              />
            ) : (
              <div className="overflow-x-auto rounded-[10px] border border-border bg-surface">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead className="border-b border-border bg-cream-deep/45 text-xs font-semibold text-burgundy">
                    <tr>
                      <th className="px-4 py-3">Name</th>
                      <th className="px-4 py-3">Company</th>
                      <th className="px-4 py-3">Email</th>
                      <th className="px-4 py-3">Phone</th>
                      <th className="px-4 py-3">Channel</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border text-xs">
                    {contactsRes.data.map((c) => (
                      <tr key={c.id} className="hover:bg-cream-deep/25">
                        <td className="px-4 py-3">
                          <Link href={`/admin/crm/contacts/${c.id}`} className="font-medium text-burgundy hover:underline">
                            {c.full_name}
                          </Link>
                          {c.position ? <p className="text-[11px] text-muted-foreground">{c.position}</p> : null}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {c.company_id ? (companyMap.get(c.company_id) ?? "—") : "—"}
                        </td>
                        <td className="px-4 py-3">{c.email ?? "—"}</td>
                        <td className="px-4 py-3">{c.phone ?? "—"}</td>
                        <td className="px-4 py-3 capitalize text-muted-foreground">{c.preferred_channel}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="space-y-3 lg:col-span-4">
            <h2 className="font-serif text-xl text-burgundy">Add contact</h2>
            <ContactForm companies={companies} />
          </div>
        </div>
      )}
    </div>
  );
}

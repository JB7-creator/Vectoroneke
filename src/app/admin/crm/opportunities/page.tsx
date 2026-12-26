import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus } from "lucide-react";
import { AdminGuardNotice } from "@/components/admin/admin-guard-notice";
import {
  AdminPageHeader,
  PendingMigrationNotice,
} from "@/components/admin/admin-primitives";
import { OpportunityForm } from "@/components/admin/crm/crm-forms";
import { OpportunitiesBoard, type EnrichedOpportunity } from "@/components/admin/crm/opportunities-board";
import { getOptionalAdminContext } from "@/lib/auth/admin";
import { isMissingRelationError } from "@/lib/supabase/errors";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Opportunities",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminOpportunitiesPage({
  searchParams,
}: {
  searchParams: Promise<{ create?: string }>;
}) {
  const auth = await getOptionalAdminContext();
  if (auth.state === "unauthenticated") redirect("/admin/login?next=/admin/crm/opportunities");
  if (auth.state !== "authenticated") {
    return <AdminGuardNotice state={auth.state} email={auth.state === "forbidden" ? auth.email : undefined} />;
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return <AdminGuardNotice state="unconfigured" />;

  const params = await searchParams;
  const showCreate = params.create === "1";

  const [oppsRes, companiesRes, contactsRes] = await Promise.all([
    supabase.from("opportunities").select("*").order("updated_at", { ascending: false }).limit(200),
    supabase.from("companies").select("id, name").order("name").limit(300),
    supabase.from("contacts").select("id, full_name").order("full_name").limit(300),
  ]);

  const companies = companiesRes.data ?? [];
  const contacts = contactsRes.data ?? [];
  const companyMap = new Map(companies.map((c) => [c.id, c.name]));
  const contactMap = new Map(contacts.map((c) => [c.id, c.full_name]));

  const enriched: EnrichedOpportunity[] = (oppsRes.data ?? []).map((o) => ({
    ...o,
    companyName: o.company_id ? (companyMap.get(o.company_id) ?? null) : null,
    contactName: o.primary_contact_id ? (contactMap.get(o.primary_contact_id) ?? null) : null,
  }));

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="CRM"
        title="Opportunities"
        description="Track commercial deals from qualification through diagnosis, proposal, and close."
        actions={
          <Link
            href={showCreate ? "/admin/crm/opportunities" : "/admin/crm/opportunities?create=1"}
            className="inline-flex h-9 items-center gap-1.5 rounded-[7px] bg-burgundy px-3.5 text-xs font-medium text-cream hover:bg-burgundy-deep"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            {showCreate ? "Close form" : "New opportunity"}
          </Link>
        }
      />

      {isMissingRelationError(oppsRes.error) ? (
        <PendingMigrationNotice moduleName="CRM Opportunities" />
      ) : (
        <>
          {showCreate ? (
            <OpportunityForm companies={companies} contacts={contacts} />
          ) : null}
          <OpportunitiesBoard items={enriched} />
        </>
      )}
    </div>
  );
}

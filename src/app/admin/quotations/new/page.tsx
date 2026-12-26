import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AdminGuardNotice } from "@/components/admin/admin-guard-notice";
import { AdminPageHeader } from "@/components/admin/admin-primitives";
import { QuotationEditor } from "@/components/admin/quotations/quotation-editor";
import { getOptionalAdminContext } from "@/lib/auth/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "New quotation",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminNewQuotationPage({
  searchParams,
}: {
  searchParams: Promise<{ companyId?: string; contactId?: string; opportunityId?: string }>;
}) {
  const auth = await getOptionalAdminContext();
  if (auth.state === "unauthenticated") redirect("/admin/login?next=/admin/quotations/new");
  if (auth.state !== "authenticated") {
    return <AdminGuardNotice state={auth.state} email={auth.state === "forbidden" ? auth.email : undefined} />;
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return <AdminGuardNotice state="unconfigured" />;

  const defaults = await searchParams;
  const [companiesRes, contactsRes, oppsRes] = await Promise.all([
    supabase.from("companies").select("id, name").order("name").limit(300),
    supabase.from("contacts").select("id, full_name").order("full_name").limit(300),
    supabase.from("opportunities").select("id, title").order("updated_at", { ascending: false }).limit(200),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/quotations" className="inline-flex items-center gap-1.5 text-xs font-medium text-burgundy hover:underline">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to quotations
        </Link>
        <div className="mt-3">
          <AdminPageHeader eyebrow="Commercial" title="Create quotation" />
        </div>
      </div>
      <QuotationEditor
        companies={companiesRes.data ?? []}
        contacts={contactsRes.data ?? []}
        opportunities={oppsRes.data ?? []}
        defaults={defaults}
      />
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AdminGuardNotice } from "@/components/admin/admin-guard-notice";
import { AdminPageHeader } from "@/components/admin/admin-primitives";
import { ContactForm } from "@/components/admin/crm/crm-forms";
import { RecordTimeline } from "@/components/admin/crm/record-timeline";
import { getOptionalAdminContext } from "@/lib/auth/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Contact detail",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminContactDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const auth = await getOptionalAdminContext();
  if (auth.state === "unauthenticated") redirect(`/admin/login?next=/admin/crm/contacts/${id}`);
  if (auth.state !== "authenticated") {
    return <AdminGuardNotice state={auth.state} email={auth.state === "forbidden" ? auth.email : undefined} />;
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return <AdminGuardNotice state="unconfigured" />;

  const [contactRes, companiesRes, actsRes] = await Promise.all([
    supabase.from("contacts").select("*").eq("id", id).maybeSingle(),
    supabase.from("companies").select("id, name").order("name").limit(300),
    supabase.from("activities").select("*").eq("contact_id", id).order("occurred_at", { ascending: false }),
  ]);

  if (!contactRes.data) notFound();

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/crm/contacts" className="inline-flex items-center gap-1.5 text-xs font-medium text-burgundy hover:underline">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to contacts
        </Link>
        <div className="mt-3">
          <AdminPageHeader
            eyebrow={contactRes.data.position ?? "Contact"}
            title={contactRes.data.full_name}
          />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ContactForm initial={contactRes.data} companies={companiesRes.data ?? []} />
        </div>
        <div className="lg:col-span-5">
          <RecordTimeline activities={actsRes.data ?? []} contactId={contactRes.data.id} />
        </div>
      </div>
    </div>
  );
}

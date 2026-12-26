import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AdminGuardNotice } from "@/components/admin/admin-guard-notice";
import { AdminPageHeader } from "@/components/admin/admin-primitives";
import { InsightEditor } from "@/components/admin/cms/insight-editor";
import { getOptionalAdminContext } from "@/lib/auth/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "New article",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminNewInsightPage() {
  const auth = await getOptionalAdminContext();
  if (auth.state === "unauthenticated") redirect("/admin/login?next=/admin/insights/new");
  if (auth.state !== "authenticated") {
    return <AdminGuardNotice state={auth.state} email={auth.state === "forbidden" ? auth.email : undefined} />;
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return <AdminGuardNotice state="unconfigured" />;

  const { data: categories } = await supabase.from("insight_categories").select("*").order("sort_order");

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/insights" className="inline-flex items-center gap-1.5 text-xs font-medium text-burgundy hover:underline">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to insights
        </Link>
        <div className="mt-3">
          <AdminPageHeader eyebrow="CMS" title="Create article" />
        </div>
      </div>
      <InsightEditor categories={categories ?? []} />
    </div>
  );
}

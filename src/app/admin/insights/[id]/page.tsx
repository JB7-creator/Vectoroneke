import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AdminGuardNotice } from "@/components/admin/admin-guard-notice";
import { AdminPageHeader } from "@/components/admin/admin-primitives";
import { InsightEditor } from "@/components/admin/cms/insight-editor";
import { getOptionalAdminContext } from "@/lib/auth/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Edit article",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminEditInsightPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const auth = await getOptionalAdminContext();
  if (auth.state === "unauthenticated") redirect(`/admin/login?next=/admin/insights/${id}`);
  if (auth.state !== "authenticated") {
    return <AdminGuardNotice state={auth.state} email={auth.state === "forbidden" ? auth.email : undefined} />;
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return <AdminGuardNotice state="unconfigured" />;

  const [articleRes, catsRes] = await Promise.all([
    supabase.from("insights").select("*").eq("id", id).maybeSingle(),
    supabase.from("insight_categories").select("*").order("sort_order"),
  ]);

  if (!articleRes.data) notFound();

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/insights" className="inline-flex items-center gap-1.5 text-xs font-medium text-burgundy hover:underline">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to insights
        </Link>
        <div className="mt-3">
          <AdminPageHeader eyebrow="CMS" title={articleRes.data.title} />
        </div>
      </div>
      <InsightEditor initial={articleRes.data} categories={catsRes.data ?? []} />
    </div>
  );
}

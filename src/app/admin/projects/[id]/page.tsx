import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AdminGuardNotice } from "@/components/admin/admin-guard-notice";
import { AdminPageHeader } from "@/components/admin/admin-primitives";
import { ProjectEditor } from "@/components/admin/cms/project-editor";
import { getOptionalAdminContext } from "@/lib/auth/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Edit project",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminEditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const auth = await getOptionalAdminContext();
  if (auth.state === "unauthenticated") redirect(`/admin/login?next=/admin/projects/${id}`);
  if (auth.state !== "authenticated") {
    return <AdminGuardNotice state={auth.state} email={auth.state === "forbidden" ? auth.email : undefined} />;
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return <AdminGuardNotice state="unconfigured" />;

  const [projRes, mediaRes] = await Promise.all([
    supabase.from("projects").select("*").eq("id", id).maybeSingle(),
    supabase
      .from("media_assets")
      .select("id, title, original_filename, storage_bucket, storage_path")
      .eq("visibility", "public")
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  if (!projRes.data) notFound();

  const mediaAssets = (mediaRes.data ?? []).map((m) => ({
    id: m.id,
    title: m.title,
    original_filename: m.original_filename,
    publicUrl: supabase.storage.from(m.storage_bucket).getPublicUrl(m.storage_path).data.publicUrl,
  }));

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/projects" className="inline-flex items-center gap-1.5 text-xs font-medium text-burgundy hover:underline">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to projects
        </Link>
        <div className="mt-3">
          <AdminPageHeader eyebrow="CMS" title={projRes.data.title} />
        </div>
      </div>
      <ProjectEditor initial={projRes.data} mediaAssets={mediaAssets} />
    </div>
  );
}

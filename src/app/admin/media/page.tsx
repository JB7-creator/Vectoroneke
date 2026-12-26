import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminGuardNotice } from "@/components/admin/admin-guard-notice";
import {
  AdminPageHeader,
  PendingMigrationNotice,
} from "@/components/admin/admin-primitives";
import { BuiltinAssetsGallery } from "@/components/admin/media/builtin-assets-gallery";
import { MediaLibraryClient, type EnrichedMediaAsset } from "@/components/admin/media/media-library-client";
import { getOptionalAdminContext } from "@/lib/auth/admin";
import { isMissingRelationError } from "@/lib/supabase/errors";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Media Library",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminMediaPage() {
  const auth = await getOptionalAdminContext();
  if (auth.state === "unauthenticated") redirect("/admin/login?next=/admin/media");
  if (auth.state !== "authenticated") {
    return <AdminGuardNotice state={auth.state} email={auth.state === "forbidden" ? auth.email : undefined} />;
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return <AdminGuardNotice state="unconfigured" />;

  const { data, error } = await supabase
    .from("media_assets")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(120);

  if (isMissingRelationError(error)) {
    return (
      <div className="space-y-6">
        <AdminPageHeader eyebrow="Assets" title="Media Library" />
        <PendingMigrationNotice moduleName="Media Library" />
      </div>
    );
  }

  const enriched: EnrichedMediaAsset[] = (data ?? []).map((asset) => ({
    ...asset,
    previewUrl:
      asset.visibility === "public"
        ? supabase.storage.from(asset.storage_bucket).getPublicUrl(asset.storage_path).data.publicUrl
        : null,
  }));

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Assets"
        title="Media Library"
        description="Centralized Supabase Storage manager with safe filenames, access isolation, and in-use deletion protection."
      />
      <MediaLibraryClient assets={enriched} />
      <BuiltinAssetsGallery />
    </div>
  );
}

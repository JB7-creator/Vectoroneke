import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminGuardNotice } from "@/components/admin/admin-guard-notice";
import {
  AdminPageHeader,
  PendingMigrationNotice,
} from "@/components/admin/admin-primitives";
import { DistributionManager } from "@/components/admin/content/content-studio-client";
import { getOptionalAdminContext } from "@/lib/auth/admin";
import { isMissingRelationError } from "@/lib/supabase/errors";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Distribution",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminContentDistributionPage() {
  const auth = await getOptionalAdminContext();
  if (auth.state === "unauthenticated") redirect("/admin/login?next=/admin/content/distribution");
  if (auth.state !== "authenticated") {
    return <AdminGuardNotice state={auth.state} email={auth.state === "forbidden" ? auth.email : undefined} />;
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return <AdminGuardNotice state="unconfigured" />;

  const [postsRes, itemsRes] = await Promise.all([
    supabase.from("content_platform_posts").select("*").order("updated_at", { ascending: false }).limit(150),
    supabase.from("content_items").select("id, title, brand_identity").order("updated_at", { ascending: false }).limit(150),
  ]);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Content Studio"
        title="Distribution Channels"
        description="Manage manual platform-specific versions for TikTok, Instagram, YouTube Shorts, Facebook, and LinkedIn."
      />
      {isMissingRelationError(postsRes.error) ? (
        <PendingMigrationNotice moduleName="Content Distribution" />
      ) : (
        <DistributionManager posts={postsRes.data ?? []} items={itemsRes.data ?? []} />
      )}
    </div>
  );
}

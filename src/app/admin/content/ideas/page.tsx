import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminGuardNotice } from "@/components/admin/admin-guard-notice";
import {
  AdminPageHeader,
  PendingMigrationNotice,
} from "@/components/admin/admin-primitives";
import { IdeasManager } from "@/components/admin/content/content-studio-client";
import { getOptionalAdminContext } from "@/lib/auth/admin";
import { isMissingRelationError } from "@/lib/supabase/errors";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Ideas & Research",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminContentIdeasPage() {
  const auth = await getOptionalAdminContext();
  if (auth.state === "unauthenticated") redirect("/admin/login?next=/admin/content/ideas");
  if (auth.state !== "authenticated") {
    return <AdminGuardNotice state={auth.state} email={auth.state === "forbidden" ? auth.email : undefined} />;
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return <AdminGuardNotice state="unconfigured" />;

  const [ideasRes, pillarsRes] = await Promise.all([
    supabase.from("content_ideas").select("*").order("updated_at", { ascending: false }).limit(100),
    supabase.from("content_pillars").select("*").order("brand_identity").order("sort_order"),
  ]);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Content Studio"
        title="Ideas & Research"
        description="Separate workspace for Vector One and Personal Creator Brand. Personal creator content can never publish to the Vector One public website."
      />
      {isMissingRelationError(ideasRes.error) ? (
        <PendingMigrationNotice moduleName="Content Studio" />
      ) : (
        <IdeasManager ideas={ideasRes.data ?? []} pillars={pillarsRes.data ?? []} />
      )}
    </div>
  );
}

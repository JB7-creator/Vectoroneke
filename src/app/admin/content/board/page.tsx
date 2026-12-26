import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminGuardNotice } from "@/components/admin/admin-guard-notice";
import {
  AdminPageHeader,
  PendingMigrationNotice,
} from "@/components/admin/admin-primitives";
import { ProductionKanban } from "@/components/admin/content/content-studio-client";
import { getOptionalAdminContext } from "@/lib/auth/admin";
import { isMissingRelationError } from "@/lib/supabase/errors";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Production Board",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminContentBoardPage() {
  const auth = await getOptionalAdminContext();
  if (auth.state === "unauthenticated") redirect("/admin/login?next=/admin/content/board");
  if (auth.state !== "authenticated") {
    return <AdminGuardNotice state={auth.state} email={auth.state === "forbidden" ? auth.email : undefined} />;
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return <AdminGuardNotice state="unconfigured" />;

  const [itemsRes, pillarsRes] = await Promise.all([
    supabase.from("content_items").select("*").order("updated_at", { ascending: false }).limit(200),
    supabase.from("content_pillars").select("*").order("brand_identity").order("sort_order"),
  ]);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Content Studio"
        title="Production Board"
        description="Track scripts, hooks, shot lists, approvals, and editing stages across both independent brand identities."
      />
      {isMissingRelationError(itemsRes.error) ? (
        <PendingMigrationNotice moduleName="Content Production Board" />
      ) : (
        <ProductionKanban items={itemsRes.data ?? []} pillars={pillarsRes.data ?? []} />
      )}
    </div>
  );
}

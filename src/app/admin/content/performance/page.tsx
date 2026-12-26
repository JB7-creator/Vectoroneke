import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminGuardNotice } from "@/components/admin/admin-guard-notice";
import {
  AdminPageHeader,
  PendingMigrationNotice,
} from "@/components/admin/admin-primitives";
import { HorizontalBarChart } from "@/components/admin/charts";
import { MetricEntryForm } from "@/components/admin/content/content-studio-client";
import { getOptionalAdminContext } from "@/lib/auth/admin";
import { isMissingRelationError } from "@/lib/supabase/errors";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { formatUtcDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Content Performance",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminContentPerformancePage() {
  const auth = await getOptionalAdminContext();
  if (auth.state === "unauthenticated") redirect("/admin/login?next=/admin/content/performance");
  if (auth.state !== "authenticated") {
    return <AdminGuardNotice state={auth.state} email={auth.state === "forbidden" ? auth.email : undefined} />;
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return <AdminGuardNotice state="unconfigured" />;

  const [metricsRes, postsRes, itemsRes] = await Promise.all([
    supabase.from("content_metrics").select("*").order("collected_at", { ascending: false }).limit(200),
    supabase.from("content_platform_posts").select("id, content_item_id, platform, brand_identity, status").order("updated_at", { ascending: false }).limit(150),
    supabase.from("content_items").select("id, title, format, pillar_id"),
  ]);

  if (isMissingRelationError(metricsRes.error)) {
    return (
      <div className="space-y-6">
        <AdminPageHeader eyebrow="Content Studio" title="Performance Tracking" />
        <PendingMigrationNotice moduleName="Content Performance Analytics" />
      </div>
    );
  }

  const metrics = metricsRes.data ?? [];
  const posts = postsRes.data ?? [];
  const itemMap = new Map((itemsRes.data ?? []).map((i) => [i.id, i]));
  const postMap = new Map(posts.map((p) => [p.id, p]));

  // Aggregate views strictly from recorded non-null entries (latest snapshot per post)
  const latestPerPost = new Map<string, (typeof metrics)[number]>();
  for (const m of metrics) {
    if (!latestPerPost.has(m.platform_post_id)) latestPerPost.set(m.platform_post_id, m);
  }

  const byPlatform = new Map<string, number>();
  const byBrand = new Map<string, number>();
  for (const [postId, m] of latestPerPost.entries()) {
    const post = postMap.get(postId);
    if (!post || m.views === null) continue;
    byPlatform.set(post.platform, (byPlatform.get(post.platform) ?? 0) + m.views);
    const bLabel = post.brand_identity === "vector_one" ? "Vector One" : "Personal Brand";
    byBrand.set(bLabel, (byBrand.get(bLabel) ?? 0) + m.views);
  }

  const postOptions = posts.map((p) => ({
    id: p.id,
    label: `[${p.platform.replace("_", " ")}] ${itemMap.get(p.content_item_id)?.title ?? "Post"} (${p.brand_identity === "vector_one" ? "V1" : "Personal"})`,
  }));

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Content Studio"
        title="Performance Tracking"
        description="Manual performance snapshots comparing platforms and brand identities. Missing values stay NULL—never shown as zero."
      />

      <div className="grid gap-5 lg:grid-cols-2">
        <HorizontalBarChart
          title="Recorded views by platform"
          subtitle="Latest non-null snapshot per platform post"
          unitLabel="views"
          data={Array.from(byPlatform.entries()).map(([platform, views]) => ({
            label: platform.replace("_", " "),
            value: views,
            tone: "burgundy" as const,
          }))}
          emptyText="No performance snapshots recorded yet."
        />
        <HorizontalBarChart
          title="Recorded views by brand identity"
          subtitle="Vector One vs Personal Creator Brand"
          unitLabel="views"
          data={Array.from(byBrand.entries()).map(([brand, views]) => ({
            label: brand,
            value: views,
            tone: brand === "Vector One" ? ("burgundy" as const) : ("pine" as const),
          }))}
          emptyText="No brand comparison data recorded yet."
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <MetricEntryForm posts={postOptions} />
        </div>
        <div className="lg:col-span-7 overflow-x-auto rounded-[10px] border border-border bg-surface">
          <table className="w-full min-w-[600px] text-left text-xs">
            <thead className="border-b border-border bg-cream-deep/45 font-semibold text-burgundy">
              <tr>
                <th className="px-3 py-2.5">Collected</th>
                <th className="px-3 py-2.5">Platform</th>
                <th className="px-3 py-2.5 text-right">Views</th>
                <th className="px-3 py-2.5 text-right">Likes</th>
                <th className="px-3 py-2.5 text-right">Shares</th>
                <th className="px-3 py-2.5 text-right">Enquiries</th>
                <th className="px-3 py-2.5">Source</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {metrics.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                    No snapshots recorded yet.
                  </td>
                </tr>
              ) : (
                metrics.map((m) => {
                  const post = postMap.get(m.platform_post_id);
                  return (
                    <tr key={m.id}>
                      <td className="px-3 py-2.5">{formatUtcDate(m.collected_at)}</td>
                      <td className="px-3 py-2.5 capitalize">{post?.platform.replace("_", " ") ?? "—"}</td>
                      <td className="px-3 py-2.5 text-right tabular-nums">{m.views ?? "—"}</td>
                      <td className="px-3 py-2.5 text-right tabular-nums">{m.likes ?? "—"}</td>
                      <td className="px-3 py-2.5 text-right tabular-nums">{m.shares ?? "—"}</td>
                      <td className="px-3 py-2.5 text-right tabular-nums">{m.enquiries_attributed ?? "—"}</td>
                      <td className="px-3 py-2.5 text-muted-foreground">{m.source_note}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

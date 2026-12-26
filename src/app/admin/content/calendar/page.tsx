import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminGuardNotice } from "@/components/admin/admin-guard-notice";
import {
  AdminPageHeader,
  EmptyPanel,
  PendingMigrationNotice,
} from "@/components/admin/admin-primitives";
import { Badge } from "@/components/ui/badge";
import { getOptionalAdminContext } from "@/lib/auth/admin";
import { isMissingRelationError } from "@/lib/supabase/errors";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { formatUtcDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Content Calendar",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminContentCalendarPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string; status?: string }>;
}) {
  const auth = await getOptionalAdminContext();
  if (auth.state === "unauthenticated") redirect("/admin/login?next=/admin/content/calendar");
  if (auth.state !== "authenticated") {
    return <AdminGuardNotice state={auth.state} email={auth.state === "forbidden" ? auth.email : undefined} />;
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return <AdminGuardNotice state="unconfigured" />;

  const params = await searchParams;
  const view = params.view === "month" || params.view === "week" ? params.view : "list";
  const statusFilter = params.status ?? "all";

  const [postsRes, itemsRes] = await Promise.all([
    supabase
      .from("content_platform_posts")
      .select("*")
      .order("planned_publish_at", { ascending: true, nullsFirst: false })
      .limit(200),
    supabase.from("content_items").select("id, title"),
  ]);

  if (isMissingRelationError(postsRes.error)) {
    return (
      <div className="space-y-6">
        <AdminPageHeader eyebrow="Content Studio" title="Content Calendar" />
        <PendingMigrationNotice moduleName="Content Calendar" />
      </div>
    );
  }

  const itemMap = new Map((itemsRes.data ?? []).map((i) => [i.id, i.title]));
  const allPosts = postsRes.data ?? [];
  const filtered = allPosts.filter((p) => statusFilter === "all" || p.status === statusFilter);

  const now = new Date();
  const year = now.getUTCFullYear();
  const month = now.getUTCMonth();
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const monthDays = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Content Studio"
        title="Content Calendar"
        description="Drafts, scheduled posts, and published platform records across monthly, weekly, and list views."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-[8px] border border-border bg-surface p-0.5 text-xs">
              {(["list", "week", "month"] as const).map((v) => (
                <Link
                  key={v}
                  href={`/admin/content/calendar?view=${v}${statusFilter !== "all" ? `&status=${statusFilter}` : ""}`}
                  className={
                    view === v
                      ? "rounded-[6px] bg-burgundy px-3 py-1.5 font-medium capitalize text-cream"
                      : "rounded-[6px] px-3 py-1.5 font-medium capitalize text-muted-foreground hover:text-burgundy"
                  }
                >
                  {v}
                </Link>
              ))}
            </div>
            <div className="inline-flex rounded-[8px] border border-border bg-surface p-0.5 text-xs">
              {(["all", "draft", "scheduled", "published"] as const).map((s) => (
                <Link
                  key={s}
                  href={`/admin/content/calendar?view=${view}&status=${s}`}
                  className={
                    statusFilter === s
                      ? "rounded-[6px] bg-pine-tint px-2.5 py-1.5 font-medium capitalize text-pine-ink"
                      : "rounded-[6px] px-2.5 py-1.5 capitalize text-muted-foreground hover:text-burgundy"
                  }
                >
                  {s}
                </Link>
              ))}
            </div>
          </div>
        }
      />

      {view === "month" ? (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-7">
          {monthDays.map((day) => {
            const isoPrefix = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
            const dayPosts = filtered.filter((p) => (p.planned_publish_at ?? "").startsWith(isoPrefix));
            return (
              <div key={day} className="min-h-[92px] rounded-[8px] border border-border bg-surface p-2 text-[11px]">
                <p className="font-semibold text-burgundy">{day}</p>
                <div className="mt-1 space-y-1">
                  {dayPosts.map((p) => (
                    <div key={p.id} className="truncate rounded bg-cream-deep/70 px-1.5 py-0.5 text-[10px]">
                      {p.platform.replace("_", " ")} · {itemMap.get(p.content_item_id) ?? "Post"}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : view === "week" ? (
        <div className="grid gap-3 sm:grid-cols-7">
          {Array.from({ length: 7 }, (_, i) => {
            const d = new Date(Date.UTC(year, month, now.getUTCDate() + i));
            const prefix = d.toISOString().slice(0, 10);
            const dayPosts = filtered.filter((p) => (p.planned_publish_at ?? "").startsWith(prefix));
            return (
              <div key={prefix} className="min-h-[140px] rounded-[10px] border border-border bg-surface p-3 text-xs">
                <p className="font-semibold text-burgundy">{formatUtcDate(d)}</p>
                <div className="mt-2 space-y-2">
                  {dayPosts.length === 0 ? (
                    <p className="text-[11px] text-muted-foreground">No posts</p>
                  ) : (
                    dayPosts.map((p) => (
                      <div key={p.id} className="rounded-[6px] border border-border bg-cream/60 p-2 text-[11px]">
                        <p className="font-medium capitalize text-burgundy">{p.platform.replace("_", " ")}</p>
                        <p className="truncate text-muted-foreground">{itemMap.get(p.content_item_id) ?? "Post"}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyPanel
          title="No scheduled or draft posts"
          description="Create platform-specific distribution records in Content Studio → Distribution."
        />
      ) : (
        <div className="divide-y divide-border rounded-[10px] border border-border bg-surface">
          {filtered.map((post) => (
            <div key={post.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs">
              <div>
                <p className="font-medium text-burgundy">{itemMap.get(post.content_item_id) ?? "Content item"}</p>
                <p className="text-muted-foreground capitalize">
                  {post.platform.replace("_", " ")} · {post.brand_identity === "vector_one" ? "Vector One" : "Personal Brand"}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant={post.status === "published" ? "pine" : "neutral"} className="capitalize">
                  {post.status}
                </Badge>
                <span className="text-muted-foreground">
                  {post.planned_publish_at ? formatUtcDate(post.planned_publish_at) : "Unscheduled"}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

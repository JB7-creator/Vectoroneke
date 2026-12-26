import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { Plus } from "lucide-react";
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
  title: "Insights CMS",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminInsightsPage() {
  const auth = await getOptionalAdminContext();
  if (auth.state === "unauthenticated") redirect("/admin/login?next=/admin/insights");
  if (auth.state !== "authenticated") {
    return <AdminGuardNotice state={auth.state} email={auth.state === "forbidden" ? auth.email : undefined} />;
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return <AdminGuardNotice state="unconfigured" />;

  const { data: articles, error } = await supabase
    .from("insights")
    .select("*")
    .order("updated_at", { ascending: false });

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="CMS"
        title="Knowledge & Insights"
        description="Manage public articles, categories, citations, and SEO metadata. Only published articles appear on /insights."
        actions={
          <Link
            href="/admin/insights/new"
            className="inline-flex h-9 items-center gap-1.5 rounded-[7px] bg-burgundy px-3.5 text-xs font-medium text-cream hover:bg-burgundy-deep"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            New article
          </Link>
        }
      />

      {isMissingRelationError(error) ? (
        <PendingMigrationNotice moduleName="Knowledge & Insights CMS" />
      ) : !articles || articles.length === 0 ? (
        <EmptyPanel
          title="No articles in database yet"
          description="Run the seed migration to import the 3 approved Insights articles, or create a new article now."
        />
      ) : (
        <div className="overflow-x-auto rounded-[10px] border border-border bg-surface">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-border bg-cream-deep/45 text-xs font-semibold text-burgundy">
              <tr>
                <th className="px-4 py-3">Article</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Author</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Reading time</th>
                <th className="px-4 py-3">Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-xs">
              {articles.map((a) => (
                <tr key={a.id} className="hover:bg-cream-deep/25">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {a.cover_image_url ? (
                        <div className="relative h-10 w-16 shrink-0 overflow-hidden rounded-[6px] border border-border bg-espresso">
                          <Image
                            src={a.cover_image_url}
                            alt={a.cover_image_alt || a.title}
                            fill
                            sizes="64px"
                            className="object-cover"
                          />
                        </div>
                      ) : null}
                      <div className="min-w-0">
                        <Link href={`/admin/insights/${a.id}`} className="font-medium text-burgundy hover:underline">
                          {a.title}
                        </Link>
                        <p className="mt-0.5 font-mono text-[10.5px] text-muted-foreground">/insights/{a.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{a.category_name}</td>
                  <td className="px-4 py-3 text-muted-foreground">{a.author_name}</td>
                  <td className="px-4 py-3">
                    <Badge
                      variant={
                        a.publish_status === "published"
                          ? "pine"
                          : a.publish_status === "in_review" || a.publish_status === "scheduled"
                            ? "info"
                            : a.publish_status === "archived"
                              ? "muted"
                              : "warning"
                      }
                      className="capitalize"
                    >
                      {a.publish_status.replace("_", " ")}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 tabular-nums text-muted-foreground">
                    {a.reading_time_minutes ? `${a.reading_time_minutes} min` : "—"}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{formatUtcDate(a.updated_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

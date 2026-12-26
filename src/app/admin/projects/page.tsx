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
import { ProjectStatusBadge } from "@/components/ui/status-badge";
import { getOptionalAdminContext } from "@/lib/auth/admin";
import { isMissingRelationError } from "@/lib/supabase/errors";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { formatUtcDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Projects & Solutions CMS",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminProjectsPage() {
  const auth = await getOptionalAdminContext();
  if (auth.state === "unauthenticated") redirect("/admin/login?next=/admin/projects");
  if (auth.state !== "authenticated") {
    return <AdminGuardNotice state={auth.state} email={auth.state === "forbidden" ? auth.email : undefined} />;
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return <AdminGuardNotice state="unconfigured" />;

  const { data: projects, error } = await supabase
    .from("projects")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("updated_at", { ascending: false });

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="CMS"
        title="Projects & Solutions Lab"
        description="Manage concepts, prototypes, internal demonstrations, and published client implementations. Only published rows appear on /solutions."
        actions={
          <Link
            href="/admin/projects/new"
            className="inline-flex h-9 items-center gap-1.5 rounded-[7px] bg-burgundy px-3.5 text-xs font-medium text-cream hover:bg-burgundy-deep"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            New project
          </Link>
        }
      />

      {isMissingRelationError(error) ? (
        <PendingMigrationNotice moduleName="Projects & Solutions CMS" />
      ) : !projects || projects.length === 0 ? (
        <EmptyPanel
          title="No projects in database yet"
          description="Run the idempotent CMS seed migration to import the 5 approved Solutions Lab entries, or create a new project now."
        />
      ) : (
        <div className="overflow-x-auto rounded-[10px] border border-border bg-surface">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-border bg-cream-deep/45 text-xs font-semibold text-burgundy">
              <tr>
                <th className="px-4 py-3">Project</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Classification</th>
                <th className="px-4 py-3">Publish</th>
                <th className="px-4 py-3">Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-xs">
              {projects.map((p) => (
                <tr key={p.id} className="hover:bg-cream-deep/25">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {p.cover_image_url ? (
                        <div className="relative h-10 w-16 shrink-0 overflow-hidden rounded-[6px] border border-border bg-espresso">
                          <Image
                            src={p.cover_image_url}
                            alt={p.cover_image_alt || p.title}
                            fill
                            sizes="64px"
                            className="object-cover"
                          />
                        </div>
                      ) : null}
                      <div className="min-w-0">
                        <Link href={`/admin/projects/${p.id}`} className="font-medium text-burgundy hover:underline">
                          {p.title}
                        </Link>
                        <p className="mt-0.5 font-mono text-[10.5px] text-muted-foreground">/solutions/{p.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{p.problem_category}</td>
                  <td className="px-4 py-3">
                    <ProjectStatusBadge status={p.implementation_status} />
                  </td>
                  <td className="px-4 py-3 capitalize text-muted-foreground">
                    {p.truthfulness_classification.replace(/_/g, " ")}
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      variant={
                        p.publish_status === "published"
                          ? "pine"
                          : p.publish_status === "archived"
                            ? "muted"
                            : "warning"
                      }
                      className="capitalize"
                    >
                      {p.publish_status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{formatUtcDate(p.updated_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

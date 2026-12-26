import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AdminGuardNotice } from "@/components/admin/admin-guard-notice";
import { AdminPageHeader } from "@/components/admin/admin-primitives";
import { ProjectEditor } from "@/components/admin/cms/project-editor";
import { getOptionalAdminContext } from "@/lib/auth/admin";

export const metadata: Metadata = {
  title: "New project",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminNewProjectPage() {
  const auth = await getOptionalAdminContext();
  if (auth.state === "unauthenticated") redirect("/admin/login?next=/admin/projects/new");
  if (auth.state !== "authenticated") {
    return <AdminGuardNotice state={auth.state} email={auth.state === "forbidden" ? auth.email : undefined} />;
  }

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/projects" className="inline-flex items-center gap-1.5 text-xs font-medium text-burgundy hover:underline">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to projects
        </Link>
        <div className="mt-3">
          <AdminPageHeader eyebrow="CMS" title="Create project" />
        </div>
      </div>
      <ProjectEditor />
    </div>
  );
}

import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminGuardNotice } from "@/components/admin/admin-guard-notice";
import { signOutAdmin } from "@/features/leads/admin-actions";
import { Button } from "@/components/ui/button";
import { getOptionalAdminContext } from "@/lib/auth/admin";
import { getEmailProviderEnv } from "@/lib/env";

export const metadata: Metadata = {
  title: "Account & Settings",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const auth = await getOptionalAdminContext();
  if (auth.state === "unauthenticated") redirect("/admin/login?next=/admin/settings");
  if (auth.state === "unconfigured" || auth.state === "forbidden") {
    return <AdminGuardNotice state={auth.state} email={auth.state === "forbidden" ? auth.email : undefined} />;
  }

  const emailConfigured = getEmailProviderEnv() !== null;

  return (
    <div className="max-w-2xl space-y-8">
      <div className="border-b border-border pb-6">
        <p className="text-xs font-medium text-pine-ink">Account</p>
        <h1 className="mt-1 font-serif text-4xl text-burgundy">Operator settings</h1>
      </div>

      <section className="rounded-[6px] border border-border bg-surface p-6 text-sm">
        <dl className="space-y-4">
          <div>
            <dt className="text-xs text-muted-foreground">Signed-in email</dt>
            <dd className="mt-0.5 font-medium">{auth.context.email}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Display name</dt>
            <dd className="mt-0.5">{auth.context.profile.display_name || "—"}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Role</dt>
            <dd className="mt-0.5 font-medium uppercase">{auth.context.profile.role}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Email notification adapter</dt>
            <dd className="mt-0.5">
              {emailConfigured
                ? "Configured (notifications enabled)"
                : "Not configured (submissions still saved in Supabase)"}
            </dd>
          </div>
        </dl>

        <form action={signOutAdmin} className="mt-6 border-t border-border pt-5">
          <Button type="submit" variant="outline">
            Sign out
          </Button>
        </form>
      </section>
    </div>
  );
}

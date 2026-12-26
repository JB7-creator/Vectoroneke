import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminGuardNotice } from "@/components/admin/admin-guard-notice";
import { signOutAdmin } from "@/features/leads/admin-actions";
import { Button } from "@/components/ui/button";
import { getAiLayerStatus } from "@/lib/ai/providers";
import { getOptionalAdminContext } from "@/lib/auth/admin";
import { getDeploymentReadiness } from "@/lib/env";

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

  const readiness = getDeploymentReadiness();
  const aiStatus = getAiLayerStatus();

  return (
    <div className="max-w-3xl space-y-8">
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
            <dt className="text-xs text-muted-foreground">Resolved site URL</dt>
            <dd className="mt-0.5 font-mono text-xs">
              {readiness.siteUrl}{" "}
              <span className="font-sans text-muted-foreground">
                ({readiness.customDomainConfigured ? "custom domain" : "pending custom domain"})
              </span>
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Environment</dt>
            <dd className="mt-0.5 capitalize">{readiness.vercelEnv}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Email notification adapter</dt>
            <dd className="mt-0.5">
              {readiness.emailConfigured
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

      <section className="rounded-[6px] border border-border bg-surface p-6 text-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
          <div>
            <h2 className="font-serif text-2xl text-burgundy">Optional AI diagnostic layer</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Server-only failover chain using OpenAI-compatible endpoints. Deterministic scoring
              always runs first and acts as the guaranteed fallback.
            </p>
          </div>
          <span className="rounded-full border border-border-strong bg-surface-muted px-3 py-1 text-xs font-medium text-foreground">
            {aiStatus.ready
              ? "Active"
              : aiStatus.enabled
                ? "Enabled · No keys configured"
                : "Disabled (deterministic only)"}
          </span>
        </div>

        <ul className="mt-4 divide-y divide-border">
          {aiStatus.providers.map((provider, index) => (
            <li
              key={provider.id}
              className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs"
            >
              <div className="flex items-center gap-3">
                <span className="w-5 tabular-nums text-muted-foreground">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <p className="font-medium text-foreground">{provider.label}</p>
                  <p className="text-muted-foreground">
                    {provider.model ? `Model: ${provider.model}` : "Set model env var to enable"}
                  </p>
                </div>
              </div>
              <span
                className={
                  provider.configured
                    ? "rounded-full bg-status-success-bg px-2.5 py-0.5 font-medium text-status-success-fg"
                    : "rounded-full bg-surface-muted px-2.5 py-0.5 text-muted-foreground"
                }
              >
                {provider.configured ? "Key detected" : "Not configured"}
              </span>
            </li>
          ))}
        </ul>

        <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
          Set <code>AI_DIAGNOSTIC_ENABLED=true</code> in your server environment only after
          reviewing each provider&apos;s data-retention and training policy. Contact name, business
          name, email, and phone are always stripped before optional AI enrichment.
        </p>
      </section>
    </div>
  );
}

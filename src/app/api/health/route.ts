import { NextResponse } from "next/server";
import { getAiLayerStatus } from "@/lib/ai/providers";
import { getDeploymentReadiness } from "@/lib/env";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/**
 * Secret-free operational readiness endpoint for Vercel checks and uptime monitoring.
 * Exposes zero credentials, emails, row counts, or internal database URLs.
 */
export async function GET() {
  const readiness = getDeploymentReadiness();
  const ai = getAiLayerStatus();

  let supabaseStatus: "unconfigured" | "ok" | "permission_denied" | "error" = "unconfigured";

  if (readiness.supabaseServiceConfigured) {
    const supabase = createServiceRoleSupabaseClient();
    if (supabase) {
      const { error } = await supabase.from("leads").select("id").limit(0);
      if (!error) {
        supabaseStatus = "ok";
      } else if (error.code === "42501") {
        supabaseStatus = "permission_denied";
      } else {
        supabaseStatus = "error";
      }
    }
  }

  const healthy = supabaseStatus === "ok";

  return NextResponse.json(
    {
      status: healthy ? "ok" : "degraded",
      checks: {
        supabaseConfigured: readiness.supabasePublicConfigured && readiness.supabaseServiceConfigured,
        supabaseDatabase: supabaseStatus,
        emailNotifications: readiness.emailConfigured ? "configured" : "optional_unconfigured",
        aiDiagnostic: {
          enabled: ai.enabled,
          ready: ai.ready,
          configuredProviders: ai.providers.filter((p) => p.configured).map((p) => p.id),
        },
        customDomain: readiness.customDomainConfigured,
      },
    },
    {
      status: healthy ? 200 : 503,
      headers: {
        "Cache-Control": "no-store, max-age=0",
        "X-Robots-Tag": "noindex, nofollow, noarchive",
      },
    },
  );
}

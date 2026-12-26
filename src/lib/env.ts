import { z } from "zod";
import { getSiteUrl, isCustomProductionDomainSet } from "@/lib/site-config";

const publicSupabaseSchema = z.object({
  url: z.string().url().refine((u) => u.startsWith("https://") || u.startsWith("http://localhost"), {
    message: "Supabase URL must use HTTPS.",
  }),
  publishableKey: z.string().min(10),
});

export function getPublicSupabaseEnv(): { url: string; publishableKey: string } | null {
  const parsed = publicSupabaseSchema.safeParse({
    url: process.env.NEXT_PUBLIC_SUPABASE_URL?.trim(),
    publishableKey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim(),
  });

  if (!parsed.success) {
    return null;
  }

  return parsed.data;
}

export function isSupabaseConfigured(): boolean {
  return getPublicSupabaseEnv() !== null;
}

export function getServerSupabaseServiceEnv(): {
  url: string;
  serviceRoleKey: string;
} | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!url || !serviceRoleKey) {
    return null;
  }

  const parsedUrl = z.string().url().safeParse(url);
  if (!parsedUrl.success) {
    return null;
  }

  return {
    url: parsedUrl.data,
    serviceRoleKey,
  };
}

export function getEmailProviderEnv(): {
  apiKey: string;
  from: string;
  to: string;
} | null {
  const apiKey = process.env.EMAIL_PROVIDER_API_KEY?.trim();
  const from = process.env.EMAIL_FROM?.trim();
  const to =
    process.env.LEAD_NOTIFICATION_EMAIL?.trim() ||
    process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() ||
    "vectoroneke@gmail.com";

  if (!apiKey || !from) {
    return null;
  }

  return { apiKey, from, to };
}

/**
 * Secret-free readiness snapshot for /admin/settings and deployment checks.
 * Never returns any keys, tokens, or personal emails.
 */
export function getDeploymentReadiness() {
  const siteUrl = getSiteUrl();
  const hasPublicSupabase = getPublicSupabaseEnv() !== null;
  const hasServiceSupabase = getServerSupabaseServiceEnv() !== null;
  const hasEmail = getEmailProviderEnv() !== null;

  return {
    siteUrl,
    customDomainConfigured: isCustomProductionDomainSet(),
    supabasePublicConfigured: hasPublicSupabase,
    supabaseServiceConfigured: hasServiceSupabase,
    emailConfigured: hasEmail,
    runningOnVercel: Boolean(process.env.VERCEL),
    vercelEnv: process.env.VERCEL_ENV || "local",
  };
}

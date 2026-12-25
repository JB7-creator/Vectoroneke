import { z } from "zod";

const publicSupabaseSchema = z.object({
  url: z.string().url(),
  publishableKey: z.string().min(1),
});

export function getPublicSupabaseEnv(): { url: string; publishableKey: string } | null {
  const parsed = publicSupabaseSchema.safeParse({
    url: process.env.NEXT_PUBLIC_SUPABASE_URL,
    publishableKey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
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
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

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
  const apiKey = process.env.EMAIL_PROVIDER_API_KEY;
  const from = process.env.EMAIL_FROM;
  const to =
    process.env.LEAD_NOTIFICATION_EMAIL ||
    process.env.NEXT_PUBLIC_CONTACT_EMAIL ||
    "vectoroneke@gmail.com";

  if (!apiKey || !from) {
    return null;
  }

  return { apiKey, from, to };
}

import "server-only";

import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { ProfileRow } from "@/types/database";

export interface AdminContext {
  userId: string;
  email: string;
  profile: ProfileRow;
}

export async function getOptionalAdminContext(): Promise<
  | { state: "unconfigured" }
  | { state: "unauthenticated" }
  | { state: "forbidden"; email: string }
  | { state: "authenticated"; context: AdminContext }
> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { state: "unconfigured" };
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { state: "unauthenticated" };
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, display_name, role, created_at, updated_at")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError || !profile || profile.role !== "admin") {
    return { state: "forbidden", email: user.email ?? "signed-in account" };
  }

  return {
    state: "authenticated",
    context: {
      userId: user.id,
      email: user.email ?? "",
      profile,
    },
  };
}

export async function requireAdmin(): Promise<AdminContext> {
  const result = await getOptionalAdminContext();
  if (result.state === "unauthenticated") {
    redirect("/admin/login");
  }
  if (result.state !== "authenticated") {
    throw new Error(`ADMIN_ACCESS_${result.state.toUpperCase()}`);
  }
  return result.context;
}

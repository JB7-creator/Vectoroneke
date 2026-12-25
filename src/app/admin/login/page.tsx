import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/admin/admin-login-form";
import { getOptionalAdminContext } from "@/lib/auth/admin";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next, error } = await searchParams;
  const auth = await getOptionalAdminContext();

  if (auth.state === "authenticated") {
    redirect(next && next.startsWith("/admin") ? next : "/admin");
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-5 py-16">
      <div className="rounded-[8px] border border-border-strong bg-surface p-7 sm:p-9">
        <Link href="/" className="inline-flex items-center">
          <Image
            src="/brand/vector-one-compact-dark.png"
            alt="Vector One — Business Growth & Technology"
            width={1159}
            height={282}
            unoptimized
            className="h-9 w-auto"
          />
        </Link>

        <h1 className="mt-6 font-serif text-3xl text-burgundy">Internal admin sign in</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Restricted to authorized Vector One operators.
        </p>

        {auth.state === "unconfigured" ? (
          <div className="mt-6 rounded-[6px] border border-[#d8bc8a] bg-status-warning-bg p-4 text-xs leading-relaxed text-status-warning-fg">
            <p className="font-semibold">Supabase is not connected yet.</p>
            <p className="mt-1">
              Add <code>NEXT_PUBLIC_SUPABASE_URL</code>,{" "}
              <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code>, and{" "}
              <code>SUPABASE_SERVICE_ROLE_KEY</code> to <code>.env.local</code>, apply the SQL
              migration, and promote the admin user per <code>docs/SUPABASE_SETUP.md</code>.
            </p>
          </div>
        ) : null}

        {error ? (
          <p className="mt-4 rounded-[6px] border border-[#dfb6b6] bg-status-danger-bg px-3 py-2 text-xs text-status-danger-fg">
            Sign-in callback could not be completed. Please try signing in with email and password.
          </p>
        ) : null}

        <div className="mt-6">
          <AdminLoginForm nextPath={next} />
        </div>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          <Link href="/" className="underline underline-offset-4 hover:text-burgundy">
            Return to public site
          </Link>
        </p>
      </div>
    </main>
  );
}

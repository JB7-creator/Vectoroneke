import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { signOutAdmin } from "@/features/leads/admin-actions";
import { getOptionalAdminContext } from "@/lib/auth/admin";

export const metadata: Metadata = {
  title: {
    default: "Admin",
    template: "%s | Vector One Admin",
  },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const auth = await getOptionalAdminContext();

  // Render /admin/login without chrome when unauthenticated or unconfigured
  if (auth.state === "unauthenticated") {
    return <div className="min-h-screen bg-cream">{children}</div>;
  }

  return (
    <div className="min-h-screen bg-cream text-foreground">
      <header className="border-b border-border bg-burgundy text-cream">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-4 px-5 py-3.5 md:px-10">
          <div className="flex items-center gap-6">
            <Link href="/admin" className="flex items-center gap-2.5 text-sm font-semibold">
              <Image
                src="/brand/vector-one-mark-light.png"
                alt="Vector One"
                width={274}
                height={286}
                unoptimized
                className="h-6 w-auto"
              />
              <span>Admin</span>
            </Link>
            {auth.state === "authenticated" ? (
              <nav aria-label="Admin navigation" className="flex items-center gap-5 text-sm">
                <Link href="/admin" className="text-cream/85 hover:text-cream hover:underline underline-offset-4">
                  Overview
                </Link>
                <Link href="/admin/leads" className="text-cream/85 hover:text-cream hover:underline underline-offset-4">
                  Leads
                </Link>
                <Link href="/admin/settings" className="text-cream/85 hover:text-cream hover:underline underline-offset-4">
                  Account
                </Link>
              </nav>
            ) : null}
          </div>

          <div className="flex items-center gap-4 text-xs">
            <Link href="/" className="text-cream/75 hover:text-cream hover:underline underline-offset-4">
              Public site
            </Link>
            {auth.state === "authenticated" || auth.state === "forbidden" ? (
              <form action={signOutAdmin}>
                <button
                  type="submit"
                  className="rounded-[4px] border border-cream/35 px-3 py-1.5 text-cream hover:bg-cream/10"
                >
                  Sign out
                </button>
              </form>
            ) : null}
          </div>
        </div>
      </header>

      <main id="main-content" className="mx-auto max-w-[1240px] px-5 py-10 md:px-10">
        {children}
      </main>
    </div>
  );
}

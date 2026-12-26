import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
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

  if (auth.state !== "authenticated") {
    return <div className="min-h-screen bg-cream">{children}</div>;
  }

  return (
    <AdminShell
      operatorName={auth.context.profile.display_name || "Vector One Admin"}
      operatorEmail={auth.context.email}
    >
      {children}
    </AdminShell>
  );
}

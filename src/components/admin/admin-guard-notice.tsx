import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function AdminGuardNotice({
  state,
  email,
}: {
  state: "unconfigured" | "forbidden";
  email?: string;
}) {
  if (state === "unconfigured") {
    return (
      <section className="max-w-2xl rounded-[8px] border border-[#d8bc8a] bg-status-warning-bg p-7 text-status-warning-fg">
        <h1 className="font-serif text-3xl text-burgundy">Supabase setup pending</h1>
        <p className="mt-3 text-sm leading-relaxed">
          The admin area is locked until your Supabase project credentials are added to{" "}
          <code>.env.local</code> and the Release 1 schema migration is applied. No sample or fake
          leads are displayed.
        </p>
        <p className="mt-3 text-xs leading-relaxed">
          Follow <code>docs/SUPABASE_SETUP.md</code> to connect your project and promote{" "}
          <code>billyelcie7@gmail.com</code> via <code>supabase/seed.sql</code>.
        </p>
        <div className="mt-6 flex gap-3">
          <Link href="/" className={cn(buttonVariants({ variant: "default", size: "sm" }))}>
            Return to public site
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-2xl rounded-[8px] border border-[#dfb6b6] bg-status-danger-bg p-7 text-status-danger-fg">
      <h1 className="font-serif text-3xl">Access restricted</h1>
      <p className="mt-3 text-sm leading-relaxed">
        The account <strong>{email}</strong> is signed in, but does not have the{" "}
        <code>admin</code> role required to view Vector One enquiries or assessment data.
      </p>
      <p className="mt-2 text-xs">
        If this is the designated operator account, promote it in Supabase SQL Editor following{" "}
        <code>supabase/seed.sql</code>.
      </p>
    </section>
  );
}

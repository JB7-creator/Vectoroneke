import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AdminGuardNotice } from "@/components/admin/admin-guard-notice";
import { AdminPageHeader } from "@/components/admin/admin-primitives";
import { QuotationEditor } from "@/components/admin/quotations/quotation-editor";
import { getOptionalAdminContext } from "@/lib/auth/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { formatDateTimeNairobi } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Edit quotation",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminEditQuotationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const auth = await getOptionalAdminContext();
  if (auth.state === "unauthenticated") redirect(`/admin/login?next=/admin/quotations/${id}`);
  if (auth.state !== "authenticated") {
    return <AdminGuardNotice state={auth.state} email={auth.state === "forbidden" ? auth.email : undefined} />;
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return <AdminGuardNotice state="unconfigured" />;

  const [quoteRes, itemsRes, revisionsRes, companiesRes, contactsRes, oppsRes] = await Promise.all([
    supabase.from("quotations").select("*").eq("id", id).maybeSingle(),
    supabase.from("quotation_items").select("*").eq("quotation_id", id).order("sort_order"),
    supabase.from("quotation_revisions").select("*").eq("quotation_id", id).order("version", { ascending: false }),
    supabase.from("companies").select("id, name").order("name").limit(300),
    supabase.from("contacts").select("id, full_name").order("full_name").limit(300),
    supabase.from("opportunities").select("id, title").order("updated_at", { ascending: false }).limit(200),
  ]);

  if (!quoteRes.data) notFound();

  const revisions = revisionsRes.data ?? [];

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/quotations" className="inline-flex items-center gap-1.5 text-xs font-medium text-burgundy hover:underline">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to quotations
        </Link>
        <div className="mt-3">
          <AdminPageHeader
            eyebrow={`${quoteRes.data.quote_number} · Version ${quoteRes.data.version}`}
            title={quoteRes.data.title}
          />
        </div>
      </div>

      <QuotationEditor
        initial={quoteRes.data}
        initialItems={itemsRes.data ?? []}
        companies={companiesRes.data ?? []}
        contacts={contactsRes.data ?? []}
        opportunities={oppsRes.data ?? []}
      />

      {revisions.length > 0 ? (
        <section className="rounded-[10px] border border-border bg-surface p-5">
          <h2 className="font-serif text-xl text-burgundy">Revision history</h2>
          <ul className="mt-3 divide-y divide-border text-xs">
            {revisions.map((rev) => (
              <li key={rev.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <span>
                  <strong className="font-mono text-burgundy">v{rev.version}</strong>{" "}
                  <span className="text-muted-foreground">({rev.status_at_snapshot})</span>
                  {rev.change_summary ? ` — ${rev.change_summary}` : ""}
                </span>
                <span className="text-muted-foreground">{formatDateTimeNairobi(rev.created_at)}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

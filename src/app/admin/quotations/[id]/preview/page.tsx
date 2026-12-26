import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Download } from "lucide-react";
import { AdminGuardNotice } from "@/components/admin/admin-guard-notice";
import { PrintQuotationButton } from "@/components/admin/quotations/print-button";
import { getOptionalAdminContext } from "@/lib/auth/admin";
import { formatMoneyMinor } from "@/lib/money";
import { siteConfig } from "@/lib/site-config";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Quotation preview",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminQuotationPreviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const auth = await getOptionalAdminContext();
  if (auth.state === "unauthenticated") redirect(`/admin/login?next=/admin/quotations/${id}/preview`);
  if (auth.state !== "authenticated") {
    return <AdminGuardNotice state={auth.state} email={auth.state === "forbidden" ? auth.email : undefined} />;
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return <AdminGuardNotice state="unconfigured" />;

  const [quoteRes, itemsRes] = await Promise.all([
    supabase.from("quotations").select("*").eq("id", id).maybeSingle(),
    supabase.from("quotation_items").select("*").eq("quotation_id", id).order("sort_order"),
  ]);

  if (!quoteRes.data) notFound();
  const quote = quoteRes.data;
  const items = itemsRes.data ?? [];

  const [companyRes, contactRes] = await Promise.all([
    quote.company_id ? supabase.from("companies").select("name").eq("id", quote.company_id).maybeSingle() : Promise.resolve({ data: null }),
    quote.contact_id ? supabase.from("contacts").select("full_name, email").eq("id", quote.contact_id).maybeSingle() : Promise.resolve({ data: null }),
  ]);

  return (
    <div className="mx-auto max-w-[840px] bg-white px-6 py-8 text-foreground print:max-w-none print:p-0">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4 print:hidden">
        <Link href={`/admin/quotations/${id}`} className="inline-flex items-center gap-1.5 text-xs font-medium text-burgundy hover:underline">
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to editor
        </Link>
        <div className="flex gap-2">
          <PrintQuotationButton />
          <a
            href={`/api/admin/quotations/${id}/pdf`}
            className="inline-flex h-9 items-center gap-1.5 rounded-[6px] bg-burgundy px-3.5 text-xs font-medium text-cream hover:bg-burgundy-deep"
          >
            <Download className="h-3.5 w-3.5" />
            Download PDF
          </a>
        </div>
      </div>

      <article className="space-y-8 rounded-[10px] border border-border p-8 shadow-xs print:rounded-none print:border-0 print:shadow-none">
        <header className="flex flex-wrap items-start justify-between gap-6 border-b-2 border-burgundy pb-6">
          <div>
            <Image
              src="/brand/vector-one-compact-dark.png"
              alt="Vector One"
              width={1159}
              height={282}
              unoptimized
              className="h-9 w-auto"
            />
            <p className="mt-2 text-xs text-muted-foreground">
              {siteConfig.location} · {siteConfig.contact.email} · {siteConfig.contact.phoneDisplay}
            </p>
          </div>
          <div className="text-right text-xs">
            <p className="font-mono text-base font-bold text-burgundy">
              {quote.quote_number} <span className="text-xs font-normal text-muted-foreground">v{quote.version}</span>
            </p>
            <p className="mt-1 capitalize text-muted-foreground">Status: {quote.status.replace("_", " ")}</p>
            <p className="text-muted-foreground">Issued: {quote.created_at.slice(0, 10)}</p>
            <p className="text-muted-foreground">Valid until: {quote.valid_until ?? "As agreed"}</p>
          </div>
        </header>

        <section>
          <h1 className="font-serif text-3xl text-burgundy">{quote.title}</h1>
          <div className="mt-4 grid gap-4 rounded-[8px] bg-cream/60 p-4 text-xs sm:grid-cols-2">
            <div>
              <p className="font-semibold text-burgundy uppercase">Prepared for</p>
              <p className="mt-1 font-medium">{companyRes.data?.name ?? contactRes.data?.full_name ?? "Client"}</p>
              {contactRes.data?.full_name && companyRes.data?.name ? (
                <p className="text-muted-foreground">Attn: {contactRes.data.full_name}</p>
              ) : null}
              {contactRes.data?.email ? <p className="text-muted-foreground">{contactRes.data.email}</p> : null}
            </div>
            <div>
              <p className="font-semibold text-burgundy uppercase">Currency</p>
              <p className="mt-1 font-medium">{quote.currency}</p>
            </div>
          </div>
        </section>

        {quote.executive_summary ? (
          <section>
            <h2 className="text-xs font-semibold tracking-[0.08em] text-burgundy uppercase">Executive summary</h2>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed">{quote.executive_summary}</p>
          </section>
        ) : null}

        {quote.scope_of_work ? (
          <section>
            <h2 className="text-xs font-semibold tracking-[0.08em] text-burgundy uppercase">Scope of work</h2>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed">{quote.scope_of_work}</p>
          </section>
        ) : null}

        <section>
          <h2 className="mb-3 text-xs font-semibold tracking-[0.08em] text-burgundy uppercase">Itemized pricing</h2>
          <table className="w-full text-left text-xs">
            <thead className="border-b border-burgundy bg-cream-deep/50 text-burgundy">
              <tr>
                <th className="px-3 py-2">Description</th>
                <th className="px-3 py-2 text-right">Qty</th>
                <th className="px-3 py-2 text-right">Unit price</th>
                <th className="px-3 py-2 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {items.map((item) => (
                <tr key={item.id}>
                  <td className="px-3 py-2.5">
                    <p className="font-medium">{item.title}</p>
                    {item.description ? <p className="text-muted-foreground">{item.description}</p> : null}
                  </td>
                  <td className="px-3 py-2.5 text-right tabular-nums">{item.quantity} {item.unit_label}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums">{formatMoneyMinor(item.unit_price_minor, quote.currency)}</td>
                  <td className="px-3 py-2.5 text-right font-medium tabular-nums">{formatMoneyMinor(item.line_total_minor, quote.currency)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-4 ml-auto w-full max-w-[260px] space-y-1.5 border-t border-border pt-3 text-xs">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="tabular-nums">{formatMoneyMinor(quote.subtotal_minor, quote.currency)}</span>
            </div>
            {quote.discount_minor > 0 ? (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Discount</span>
                <span className="tabular-nums">-{formatMoneyMinor(quote.discount_minor, quote.currency)}</span>
              </div>
            ) : null}
            {quote.tax_rate_bps > 0 ? (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Tax ({(quote.tax_rate_bps / 100).toFixed(2)}%)</span>
                <span className="tabular-nums">{formatMoneyMinor(quote.tax_minor, quote.currency)}</span>
              </div>
            ) : null}
            <div className="flex justify-between border-t border-burgundy pt-2 text-sm font-bold text-burgundy">
              <span>Total</span>
              <span className="tabular-nums">{formatMoneyMinor(quote.total_minor, quote.currency)}</span>
            </div>
          </div>
        </section>

        {quote.payment_terms ? (
          <section>
            <h2 className="text-xs font-semibold tracking-[0.08em] text-burgundy uppercase">Payment terms</h2>
            <p className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-muted-foreground">{quote.payment_terms}</p>
          </section>
        ) : null}

        {quote.assumptions_and_exclusions ? (
          <section>
            <h2 className="text-xs font-semibold tracking-[0.08em] text-burgundy uppercase">Assumptions &amp; exclusions</h2>
            <p className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-muted-foreground">{quote.assumptions_and_exclusions}</p>
          </section>
        ) : null}
      </article>
    </div>
  );
}

import { NextResponse } from "next/server";
import { z } from "zod";
import { getOptionalAdminContext } from "@/lib/auth/admin";
import { generateQuotationPdfBuffer } from "@/lib/pdf/quotation-pdf";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) {
    return NextResponse.json({ error: "Invalid quotation ID." }, { status: 400 });
  }

  const auth = await getOptionalAdminContext();
  if (auth.state !== "authenticated") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  }

  const [quoteRes, itemsRes] = await Promise.all([
    supabase.from("quotations").select("*").eq("id", id).maybeSingle(),
    supabase.from("quotation_items").select("*").eq("quotation_id", id).order("sort_order", { ascending: true }),
  ]);

  if (!quoteRes.data) {
    return NextResponse.json({ error: "Quotation not found" }, { status: 404 });
  }

  const quote = quoteRes.data;
  const [companyRes, contactRes] = await Promise.all([
    quote.company_id
      ? supabase.from("companies").select("name").eq("id", quote.company_id).maybeSingle()
      : Promise.resolve({ data: null }),
    quote.contact_id
      ? supabase.from("contacts").select("full_name, email").eq("id", quote.contact_id).maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  const pdfBytes = await generateQuotationPdfBuffer({
    quotation: quote,
    items: itemsRes.data ?? [],
    companyName: companyRes.data?.name ?? null,
    contactName: contactRes.data?.full_name ?? null,
    contactEmail: contactRes.data?.email ?? null,
  });

  const safeName = `${quote.quote_number}-v${quote.version}.pdf`.replace(/[^a-zA-Z0-9._-]/g, "_");

  return new NextResponse(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${safeName}"`,
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow, noarchive",
    },
  });
}

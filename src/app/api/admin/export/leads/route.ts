import { NextResponse } from "next/server";
import { getOptionalAdminContext } from "@/lib/auth/admin";
import { sanitizeCsvCell } from "@/lib/supabase/errors";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await getOptionalAdminContext();
  if (auth.state !== "authenticated") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  }

  const { data, error } = await supabase
    .from("leads")
    .select("id, source, contact_name, business_name, email, phone, sector, problem_category, status, next_follow_up_at, created_at")
    .order("created_at", { ascending: false })
    .limit(5000);

  if (error) {
    return NextResponse.json({ error: "Export failed" }, { status: 500 });
  }

  const headers = [
    "ID",
    "Source",
    "Contact Name",
    "Business Name",
    "Email",
    "Phone",
    "Sector",
    "Problem Category",
    "Status",
    "Next Follow-up",
    "Created At",
  ];

  const rows = (data ?? []).map((r) =>
    [
      r.id,
      r.source,
      r.contact_name,
      r.business_name ?? "",
      r.email ?? "",
      r.phone ?? "",
      r.sector ?? "",
      r.problem_category ?? "",
      r.status,
      r.next_follow_up_at ?? "",
      r.created_at,
    ]
      .map(sanitizeCsvCell)
      .join(","),
  );

  const csv = [headers.join(","), ...rows].join("\n");

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="vector-one-leads-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow, noarchive",
    },
  });
}

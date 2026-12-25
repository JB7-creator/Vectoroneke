import { NextResponse } from "next/server";
import { fullAssessmentSchema } from "@/features/assessment/schemas";
import { submitAssessment } from "@/features/assessment/service";
import { checkRateLimit, getClientIpKey } from "@/lib/security/rate-limit";

const MAX_BODY_BYTES = 24_000;

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return NextResponse.json(
      { error: "Submission is too large. Please shorten your responses and try again." },
      { status: 413 },
    );
  }

  const clientKey = `assessment:${getClientIpKey(request.headers)}`;
  const rate = checkRateLimit(clientKey, { limit: 6, windowMs: 10 * 60 * 1000 });
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many submissions in a short period. Please wait a few minutes and try again." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
    );
  }

  let body: unknown;
  try {
    const text = await request.text();
    if (text.length > MAX_BODY_BYTES) {
      return NextResponse.json(
        { error: "Submission is too large. Please shorten your responses." },
        { status: 413 },
      );
    }
    body = JSON.parse(text);
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = fullAssessmentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please check the highlighted fields and try again.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  // Honeypot check — silently accept without persisting spam.
  if (parsed.data.contact.website.trim().length > 0) {
    return NextResponse.json({ ok: true, accepted: true }, { status: 202 });
  }

  const result = await submitAssessment(parsed.data);
  if (!result.ok) {
    return NextResponse.json(
      { error: result.message, code: result.code },
      { status: result.code === "unconfigured" ? 503 : 500 },
    );
  }

  return NextResponse.json(
    {
      ok: true,
      referenceId: result.data.assessmentId,
      summary: result.data.summary,
    },
    { status: 201 },
  );
}

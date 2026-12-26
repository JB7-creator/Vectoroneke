# Supabase Setup & Operations Guide

Vector One uses Supabase Postgres and Supabase Auth (`@supabase/ssr`) with Row Level Security (RLS) enabled on every table containing private or business data.

## 1. Create the Supabase Project

1. Sign in to Supabase and create a project in the closest region to Nairobi (e.g., `eu-central-1` Frankfurt or `af-south-1` Cape Town if available on your plan).
2. Review current Supabase plan terms, quotas, database pausing behavior on free tier, and backup options before storing live client enquiries.

## 2. Apply Migrations

Paste and run `supabase/migrations/20261226000000_init_vector_one.sql` in **Supabase Dashboard → SQL Editor**, or push via the Supabase CLI:

```bash
pnpm dlx supabase link --project-ref <your-project-ref>
pnpm dlx supabase db push
```

## 3. Configure Environment Variables

Copy `.env.example` to `.env.local` (never commit `.env.local`) and fill in:

- `SITE_URL` — `http://localhost:3000` locally, or your live HTTPS domain in production.
- `NEXT_PUBLIC_SUPABASE_URL` — Project URL from **Project Settings → API**.
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` — Publishable (or anon) key from **Project Settings → API**.
- `SUPABASE_SERVICE_ROLE_KEY` — Service-role key from **Project Settings → API**. **Server-only.** Never prefix with `NEXT_PUBLIC_`. Used strictly inside `POST /api/assessment` and `POST /api/contact` after Zod validation, honeypot, and rate-limit checks so anonymous visitors cannot access database tables directly.

## 4. Configure Auth Redirect URLs

In **Authentication → URL Configuration**:

- **Site URL:** `http://localhost:3000` (replace with production HTTPS domain at launch)
- **Redirect URLs:**
  - `http://localhost:3000/auth/callback`
  - `https://<your-domain>/auth/callback` (when domain is connected)

Disable public self-sign-ups in **Authentication → Providers → Email** once your admin account is created so strangers cannot create unnecessary `auth.users` rows. Even if someone did, the database assigns `role = 'member'`, which grants zero access to leads, assessments, or notes.

## 5. Promote the First Admin (`billyelcie7@gmail.com`)

1. Open **Authentication → Users → Add user** and create `billyelcie7@gmail.com` with a strong password and **Auto Confirm User** enabled.
2. Run the bootstrap SQL in `supabase/seed.sql` inside the SQL Editor.
3. Verify the row shows `role = 'admin'`.
4. Sign in at `/admin/login`.

## 6. Verify RLS Security

Before launching publicly, verify all three identities:

1. **Anonymous (`anon` key):** `SELECT` on `leads`, `assessments`, `lead_notes`, `lead_status_events`, and `profiles` returns 0 rows or permission denied. Calling `submit_assessment_atomic` directly fails with permission denied.
2. **Authenticated non-admin (`role = 'member'`):** Cannot read `leads`, `assessments`, `lead_notes`, or `lead_status_events`, and cannot update own `profiles.role` to `'admin'`.
3. **Authenticated admin (`role = 'admin'`):** Can view/filter/update leads, read assessments, add notes, and record status transitions.

## 7. Data Retention, Backup & Deletion

- Archive stale enquiries by setting `status = 'archived'` rather than hard deleting during routine triage.
- For formal deletion requests under Kenya's Data Protection Act / privacy policy, locate the record by email or phone and delete from `public.leads` using a trusted SQL editor session (`assessments`, `lead_notes`, and `lead_status_events` cascade automatically).
- Export periodic CSV backups from Supabase Table Editor or schedule `pg_dump` backups before storing critical commercial pipelines.

## 8. Optional Multi-Provider AI Diagnostic Layer

Release 1 runs completely without AI keys using deterministic scoring (`src/features/assessment/scoring.ts`). When you are ready to enable optional AI-assisted summaries:

1. Review each provider's current data-retention and model-training policy before enabling.
2. Add one or more server-only keys to `.env.local` (never prefix with `NEXT_PUBLIC_`):
   - `GEMINI_API_KEY` (Google Gemini OpenAI-compatible endpoint)
   - `GROQ_API_KEY` (Groq)
   - `OPENROUTER_API_KEY` (OpenRouter)
   - `NVIDIA_API_KEY` (NVIDIA NIM)
   - `OPENCODE_API_KEY` + `OPENCODE_MODEL` (OpenCode Inference / Console)
3. Set `AI_PROVIDER_ORDER` (default: `gemini,groq,openrouter,nvidia,opencode`).
4. Explicitly set `AI_DIAGNOSTIC_ENABLED=true`.
5. Confirm provider status in `/admin/settings` (only booleans and model names are displayed — never secret keys).

Contact name, business name, email, and phone are stripped before calling any AI provider. If all providers fail or time out, submissions save normally with the deterministic summary.

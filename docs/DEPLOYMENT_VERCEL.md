# Deploying Vector One on Vercel

> [!IMPORTANT]
> Per `docs/TECHNICAL_ARCHITECTURE.md`, confirm current Vercel plan commercial-use terms before using a free Hobby plan for commercial client work. Upgrade to Vercel Pro when running live commercial operations.

## 1. Fix Supabase Table Grants (Run Once)

Before accepting live enquiries, run the forward migration in **Supabase Dashboard → SQL Editor**:

1. `supabase/migrations/20261226000000_init_vector_one.sql` *(if not already run)*
2. `supabase/migrations/20261226183500_grant_service_role_and_authenticated.sql` *(grants explicit access to `service_role` and `authenticated` while keeping `anon` completely blocked)*
3. Promote your admin user using `supabase/seed.sql` and confirm `profiles.role = 'admin'`.

## 2. Configure Vercel Environment Variables

In **Vercel Project → Settings → Environment Variables**, add these for **Production** (and Preview where desired):

### Required
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` *(Mark as Sensitive / server-only — never prefix with `NEXT_PUBLIC_`)*

### Public Contact (Optional overrides)
- `NEXT_PUBLIC_CONTACT_EMAIL=vectoroneke@gmail.com`
- `NEXT_PUBLIC_CONTACT_PHONE=+254716356483`
- `NEXT_PUBLIC_WHATSAPP_NUMBER=254716356483`

### Site URL (Before & After Custom Domain)
- **Before custom domain is attached:** leave `SITE_URL` unset on Vercel (the app automatically uses `VERCEL_PROJECT_PRODUCTION_URL` / `VERCEL_URL` over HTTPS instead of `localhost`).
- **Once your custom domain is live:** set `SITE_URL=https://yourdomain.co.ke` (replace with your real domain).

### Optional AI Diagnostic Failover Layer
Keep `AI_DIAGNOSTIC_ENABLED=false` until you have reviewed each provider's data-retention/training terms. Verified active models as of December 2026:
- `AI_PROVIDER_ORDER=groq,gemini,openrouter,nvidia,opencode`
- `GROQ_API_KEY` + `GROQ_MODEL=openai/gpt-oss-120b`
- `GEMINI_API_KEY` + `GEMINI_MODEL=gemini-3.1-flash-lite`
- `OPENROUTER_API_KEY` + `OPENROUTER_MODEL=openrouter/auto`
- `NVIDIA_API_KEY` + `NVIDIA_MODEL=...` *(set to a model enabled on your NVIDIA NIM account)*
- `OPENCODE_API_KEY` + `OPENCODE_MODEL=...` *(optional)*

### Optional Email Alerts (Resend-compatible)
- `EMAIL_PROVIDER_API_KEY`
- `EMAIL_FROM`
- `LEAD_NOTIFICATION_EMAIL=vectoroneke@gmail.com`

## 3. Update Supabase Auth Redirect URLs

In **Supabase Dashboard → Authentication → URL Configuration**:

- **Site URL:** `https://your-vercel-app.vercel.app` (swap to `https://yourdomain.co.ke` once connected)
- **Redirect URLs:**
  - `http://localhost:3000/auth/callback`
  - `https://your-vercel-app.vercel.app/auth/callback`
  - `https://yourdomain.co.ke/auth/callback` *(once domain is connected)*

Disable public self-sign-ups under **Authentication → Providers → Email** once your admin account is confirmed.

## 4. Connect Your Custom Domain

1. In **Vercel → Project → Settings → Domains**, add both `yourdomain.co.ke` and `www.yourdomain.co.ke` (redirect `www` → apex or vice versa).
2. Add the DNS records Vercel displays at your registrar (typically an `A` record for `@` and `CNAME` for `www`).
3. Wait for SSL certificate issuance (automatic HTTPS).
4. Set `SITE_URL=https://yourdomain.co.ke` in Vercel and redeploy.

## 5. Post-Deploy Smoke Test Checklist

1. Open `https://<your-domain>/api/health` — verify HTTP `200`, `"status": "ok"`, and `"supabaseDatabase": "ok"`.
   - If `"permission_denied"`, run `supabase/migrations/20261226183500_grant_service_role_and_authenticated.sql` in SQL Editor.
2. Submit one real test enquiry on `/contact` and confirm it appears in `/admin/leads`.
3. Complete `/business-assessment` on mobile and confirm the preliminary summary displays and saves in `/admin/leads`.
4. Confirm `/robots.txt` disallows `/admin/`, `/api/`, and `/auth/` and `/sitemap.xml` uses your live HTTPS domain (never `localhost`).
5. Archive or delete your smoke-test lead so the inbox starts clean.

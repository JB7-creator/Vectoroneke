-- ==============================================================================
-- Vector One — Forward Migration: Explicit Table & Schema Grants
-- ==============================================================================
-- Fixes HTTP 403 / 42501 ("permission denied for table ...") observed on
-- Supabase projects where default table privileges are restricted for
-- service_role and authenticated roles.
--
-- Security posture preserved:
--   - anon remains completely revoked from all private tables & RPCs.
--   - authenticated can access rows ONLY when RLS policies (is_admin()) permit.
--   - service_role is strictly server-side only (POST /api/assessment,
--     POST /api/contact, /api/health probe).
-- ==============================================================================

grant usage on schema public to service_role, authenticated;

-- service_role: full access for server-side ingestion & administrative scripts
grant select, insert, update, delete on table public.profiles to service_role;
grant select, insert, update, delete on table public.leads to service_role;
grant select, insert, update, delete on table public.assessments to service_role;
grant select, insert, update, delete on table public.lead_notes to service_role;
grant select, insert, update, delete on table public.lead_status_events to service_role;

-- authenticated: least privilege; every operation is still gated by RLS policies
grant select, update on table public.profiles to authenticated;
grant select, insert, update on table public.leads to authenticated;
grant select, update on table public.assessments to authenticated;
grant select, insert on table public.lead_notes to authenticated;
grant select, insert on table public.lead_status_events to authenticated;

-- Explicit revoke guarantees for anon
revoke all on table public.profiles from anon;
revoke all on table public.leads from anon;
revoke all on table public.assessments from anon;
revoke all on table public.lead_notes from anon;
revoke all on table public.lead_status_events from anon;

-- Ensure atomic submission RPC stays service_role-only
revoke all on function public.submit_assessment_atomic(
  text, text, text, text, text, text, text, boolean, boolean, jsonb, jsonb, jsonb, jsonb, text
) from public, anon, authenticated;

grant execute on function public.submit_assessment_atomic(
  text, text, text, text, text, text, text, boolean, boolean, jsonb, jsonb, jsonb, jsonb, text
) to service_role;

-- Ensure is_admin() remains callable by authenticated sessions for RLS evaluation
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated, service_role;

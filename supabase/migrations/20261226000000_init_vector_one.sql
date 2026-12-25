-- ==============================================================================
-- Vector One — Release 1 Initial Database Schema & Row Level Security
-- ==============================================================================
-- Tables:
--   public.profiles            Internal operator profiles & role assignment
--   public.leads               Inbound contact & assessment enquiries
--   public.assessments         Structured diagnostic payloads & deterministic summaries
--   public.lead_notes          Internal-only operator notes
--   public.lead_status_events  Audit trail of pipeline status transitions
--
-- Security posture:
--   - RLS is enabled on every table.
--   - Anonymous visitors and non-admin authenticated users have ZERO direct
--     SELECT/INSERT/UPDATE/DELETE access to leads, assessments, notes, or events.
--   - Public submissions flow strictly through Next.js server routes
--     (POST /api/assessment, POST /api/contact), which validate payloads with Zod,
--     apply honeypot/rate-limit checks, and invoke service-role-only writes.
--   - Public users can never set or escalate their own profiles.role.
-- ==============================================================================

create extension if not exists "pgcrypto";

-- ------------------------------------------------------------------------------
-- Utility triggers & authorization helper
-- ------------------------------------------------------------------------------

create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- ------------------------------------------------------------------------------
-- profiles
-- ------------------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default '',
  role text not null default 'member' check (role in ('admin', 'member')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

-- Automatically create a non-admin profile row whenever an auth user is created.
-- Role is hardcoded to 'member' so user metadata can never grant admin access.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, role)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''), split_part(new.email, '@', 1)),
    'member'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Check whether the calling session belongs to an explicitly promoted admin.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated, service_role;

-- Prevent non-admin role self-escalation even if a direct UPDATE is attempted.
create or replace function public.prevent_profile_role_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role then
    if current_setting('role', true) <> 'service_role' and not public.is_admin() then
      raise exception 'Only an administrator can change profile roles.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_prevent_role_escalation on public.profiles;
create trigger profiles_prevent_role_escalation
  before update on public.profiles
  for each row execute function public.prevent_profile_role_escalation();

-- ------------------------------------------------------------------------------
-- leads
-- ------------------------------------------------------------------------------

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  source text not null check (source in ('assessment', 'contact', 'manual', 'other')),
  contact_name text not null check (char_length(trim(contact_name)) between 1 and 160),
  business_name text null check (business_name is null or char_length(business_name) <= 180),
  email text null check (email is null or char_length(email) <= 254),
  phone text null check (phone is null or char_length(phone) <= 40),
  sector text null check (sector is null or char_length(sector) <= 120),
  problem_category text null check (problem_category is null or char_length(problem_category) <= 120),
  message text null check (message is null or char_length(message) <= 5000),
  status text not null default 'new' check (
    status in (
      'new',
      'reviewing',
      'contacted',
      'discovery_scheduled',
      'proposal_sent',
      'paid_pilot',
      'won',
      'lost',
      'archived'
    )
  ),
  assigned_to uuid null references public.profiles (id) on delete set null,
  next_follow_up_at timestamptz null,
  consent_to_contact boolean not null default false,
  marketing_consent boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint leads_contact_route_required check (
    (email is not null and char_length(trim(email)) > 0)
    or (phone is not null and char_length(trim(phone)) > 0)
  )
);

create index if not exists leads_status_created_idx
  on public.leads (status, created_at desc);

create index if not exists leads_created_at_idx
  on public.leads (created_at desc);

create index if not exists leads_follow_up_idx
  on public.leads (next_follow_up_at)
  where next_follow_up_at is not null;

create index if not exists leads_assigned_to_idx
  on public.leads (assigned_to)
  where assigned_to is not null;

drop trigger if exists leads_set_updated_at on public.leads;
create trigger leads_set_updated_at
  before update on public.leads
  for each row execute function public.handle_updated_at();

-- ------------------------------------------------------------------------------
-- assessments
-- ------------------------------------------------------------------------------

create table if not exists public.assessments (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads (id) on delete cascade,
  business_context jsonb not null default '{}'::jsonb,
  problem_context jsonb not null default '{}'::jsonb,
  impact_context jsonb not null default '{}'::jsonb,
  preliminary_summary jsonb not null default '{}'::jsonb,
  scoring_version text not null check (char_length(scoring_version) between 1 and 40),
  submission_status text not null default 'submitted' check (
    submission_status in ('submitted', 'reviewed', 'archived')
  ),
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists assessments_lead_id_idx
  on public.assessments (lead_id);

create index if not exists assessments_created_at_idx
  on public.assessments (created_at desc);

-- ------------------------------------------------------------------------------
-- lead_notes (internal only)
-- ------------------------------------------------------------------------------

create table if not exists public.lead_notes (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads (id) on delete cascade,
  author_id uuid not null references public.profiles (id) on delete restrict,
  note text not null check (char_length(trim(note)) between 1 and 4000),
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists lead_notes_lead_created_idx
  on public.lead_notes (lead_id, created_at desc);

-- ------------------------------------------------------------------------------
-- lead_status_events (audit trail)
-- ------------------------------------------------------------------------------

create table if not exists public.lead_status_events (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads (id) on delete cascade,
  changed_by uuid not null references public.profiles (id) on delete restrict,
  previous_status text not null check (
    previous_status in (
      'new',
      'reviewing',
      'contacted',
      'discovery_scheduled',
      'proposal_sent',
      'paid_pilot',
      'won',
      'lost',
      'archived'
    )
  ),
  new_status text not null check (
    new_status in (
      'new',
      'reviewing',
      'contacted',
      'discovery_scheduled',
      'proposal_sent',
      'paid_pilot',
      'won',
      'lost',
      'archived'
    )
  ),
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists lead_status_events_lead_created_idx
  on public.lead_status_events (lead_id, created_at desc);

-- ------------------------------------------------------------------------------
-- Atomic public assessment submission RPC (service_role ONLY)
-- ------------------------------------------------------------------------------

create or replace function public.submit_assessment_atomic(
  p_contact_name text,
  p_business_name text,
  p_email text,
  p_phone text,
  p_sector text,
  p_problem_category text,
  p_message text,
  p_consent_to_contact boolean,
  p_marketing_consent boolean,
  p_business_context jsonb,
  p_problem_context jsonb,
  p_impact_context jsonb,
  p_preliminary_summary jsonb,
  p_scoring_version text
)
returns table (lead_id uuid, assessment_id uuid)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_lead_id uuid;
  v_assessment_id uuid;
begin
  if not p_consent_to_contact then
    raise exception 'Consent to be contacted is required.';
  end if;

  insert into public.leads (
    source,
    contact_name,
    business_name,
    email,
    phone,
    sector,
    problem_category,
    message,
    status,
    consent_to_contact,
    marketing_consent
  )
  values (
    'assessment',
    trim(p_contact_name),
    nullif(trim(coalesce(p_business_name, '')), ''),
    nullif(lower(trim(coalesce(p_email, ''))), ''),
    nullif(trim(coalesce(p_phone, '')), ''),
    nullif(trim(coalesce(p_sector, '')), ''),
    nullif(trim(coalesce(p_problem_category, '')), ''),
    nullif(trim(coalesce(p_message, '')), ''),
    'new',
    p_consent_to_contact,
    coalesce(p_marketing_consent, false)
  )
  returning id into v_lead_id;

  insert into public.assessments (
    lead_id,
    business_context,
    problem_context,
    impact_context,
    preliminary_summary,
    scoring_version,
    submission_status
  )
  values (
    v_lead_id,
    coalesce(p_business_context, '{}'::jsonb),
    coalesce(p_problem_context, '{}'::jsonb),
    coalesce(p_impact_context, '{}'::jsonb),
    coalesce(p_preliminary_summary, '{}'::jsonb),
    p_scoring_version,
    'submitted'
  )
  returning id into v_assessment_id;

  return query select v_lead_id, v_assessment_id;
end;
$$;

revoke all on function public.submit_assessment_atomic(
  text, text, text, text, text, text, text, boolean, boolean, jsonb, jsonb, jsonb, jsonb, text
) from public, anon, authenticated;

grant execute on function public.submit_assessment_atomic(
  text, text, text, text, text, text, text, boolean, boolean, jsonb, jsonb, jsonb, jsonb, text
) to service_role;

-- ------------------------------------------------------------------------------
-- Row Level Security (RLS)
-- ------------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.leads enable row level security;
alter table public.assessments enable row level security;
alter table public.lead_notes enable row level security;
alter table public.lead_status_events enable row level security;

-- Revoke broad defaults from anon explicitly.
revoke all on public.profiles from anon;
revoke all on public.leads from anon;
revoke all on public.assessments from anon;
revoke all on public.lead_notes from anon;
revoke all on public.lead_status_events from anon;

-- profiles policies
create policy "profiles_select_self_or_admin"
  on public.profiles for select
  to authenticated
  using (id = auth.uid() or public.is_admin());

create policy "profiles_update_self_display_name_only"
  on public.profiles for update
  to authenticated
  using (id = auth.uid())
  with check (
    id = auth.uid()
    and role = (select p.role from public.profiles p where p.id = auth.uid())
  );

create policy "profiles_admin_update_all"
  on public.profiles for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- leads policies (admin only)
create policy "leads_admin_select"
  on public.leads for select
  to authenticated
  using (public.is_admin());

create policy "leads_admin_insert"
  on public.leads for insert
  to authenticated
  with check (public.is_admin());

create policy "leads_admin_update"
  on public.leads for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- No hard DELETE policy for authenticated clients; archive via status = 'archived'.
-- Data-deletion requests should be executed intentionally via SQL/service role.

-- assessments policies (admin only)
create policy "assessments_admin_select"
  on public.assessments for select
  to authenticated
  using (public.is_admin());

create policy "assessments_admin_update"
  on public.assessments for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- lead_notes policies (admin only)
create policy "lead_notes_admin_select"
  on public.lead_notes for select
  to authenticated
  using (public.is_admin());

create policy "lead_notes_admin_insert"
  on public.lead_notes for insert
  to authenticated
  with check (public.is_admin() and author_id = auth.uid());

-- lead_status_events policies (admin only, append-only)
create policy "lead_status_events_admin_select"
  on public.lead_status_events for select
  to authenticated
  using (public.is_admin());

create policy "lead_status_events_admin_insert"
  on public.lead_status_events for insert
  to authenticated
  with check (public.is_admin() and changed_by = auth.uid());

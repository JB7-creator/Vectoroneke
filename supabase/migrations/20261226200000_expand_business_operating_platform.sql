-- ==============================================================================
-- Vector One — Business Operating Platform Schema Expansion (Additive Migration)
-- ==============================================================================
-- Preserves all existing tables and data:
--   public.profiles, public.leads, public.assessments,
--   public.lead_notes, public.lead_status_events
--
-- Adds:
--   CRM:            companies, contacts, opportunities, activities, tasks
--                   (+ additive columns on leads: priority, company_id,
--                      contact_id, opportunity_id, converted_at)
--   Media Library:  media_assets (+ Supabase Storage bucket 'vector-one-media')
--   Projects CMS:   projects, project_media
--   Insights CMS:   insight_categories, insights
--   Quotations:     quotations, quotation_items, quotation_revisions
--   Content Studio: content_pillars, content_ideas, content_items,
--                   content_platform_posts, content_metrics
--   RPCs:           convert_lead_to_crm, save_quotation_with_items,
--                   next_quote_number, media_asset_usage_count,
--                   get_admin_overview_stats
--
-- Money convention:
--   All monetary values use BIGINT integer minor units (e.g. cents: 100 = 1.00 KES).
--   Tax rates use INTEGER basis points (e.g. 1600 = 16.00%).
--   Zero floating-point storage for commercial totals.
--
-- Rollback considerations:
--   All changes are additive. To roll back cleanly before production data is
--   entered, drop the newly created tables in reverse dependency order and
--   drop the added nullable columns on public.leads. Never drop public.leads
--   or public.assessments.
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. CRM: companies, contacts, leads extensions, opportunities, activities, tasks
-- ------------------------------------------------------------------------------

create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 1 and 180),
  industry text null check (industry is null or char_length(industry) <= 120),
  website text null check (website is null or char_length(website) <= 255),
  location text null check (location is null or char_length(location) <= 160),
  business_size text null check (business_size is null or char_length(business_size) <= 80),
  description text null check (description is null or char_length(description) <= 4000),
  primary_contact_id uuid null,
  notes text null check (notes is null or char_length(notes) <= 6000),
  created_by uuid null references public.profiles (id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create unique index if not exists companies_name_lower_uidx
  on public.companies (lower(trim(name)));

create index if not exists companies_updated_at_idx
  on public.companies (updated_at desc);

drop trigger if exists companies_set_updated_at on public.companies;
create trigger companies_set_updated_at
  before update on public.companies
  for each row execute function public.handle_updated_at();

create table if not exists public.contacts (
  id uuid primary key default gen_random_uuid(),
  company_id uuid null references public.companies (id) on delete set null,
  full_name text not null check (char_length(trim(full_name)) between 1 and 160),
  position text null check (position is null or char_length(position) <= 120),
  email text null check (email is null or char_length(email) <= 254),
  phone text null check (phone is null or char_length(phone) <= 40),
  preferred_channel text not null default 'email' check (
    preferred_channel in ('email', 'phone', 'whatsapp', 'meeting', 'other')
  ),
  consent_to_contact boolean not null default false,
  marketing_consent boolean not null default false,
  notes text null check (notes is null or char_length(notes) <= 6000),
  created_by uuid null references public.profiles (id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint contacts_route_or_name check (char_length(trim(full_name)) > 0)
);

create index if not exists contacts_company_id_idx on public.contacts (company_id);
create index if not exists contacts_email_lower_idx on public.contacts (lower(trim(email))) where email is not null;
create index if not exists contacts_phone_idx on public.contacts (phone) where phone is not null;
create index if not exists contacts_updated_at_idx on public.contacts (updated_at desc);

drop trigger if exists contacts_set_updated_at on public.contacts;
create trigger contacts_set_updated_at
  before update on public.contacts
  for each row execute function public.handle_updated_at();

-- Add deferred FK for companies.primary_contact_id -> contacts.id
do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'companies_primary_contact_fk'
  ) then
    alter table public.companies
      add constraint companies_primary_contact_fk
      foreign key (primary_contact_id) references public.contacts (id) on delete set null;
  end if;
end $$;

create table if not exists public.opportunities (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) between 1 and 200),
  company_id uuid null references public.companies (id) on delete set null,
  primary_contact_id uuid null references public.contacts (id) on delete set null,
  lead_id uuid null references public.leads (id) on delete set null,
  stage text not null default 'new' check (
    stage in ('new', 'qualification', 'discovery', 'diagnosis', 'proposal', 'negotiation', 'won', 'lost')
  ),
  estimated_value_minor bigint null check (estimated_value_minor is null or estimated_value_minor >= 0),
  currency text not null default 'KES' check (char_length(currency) = 3),
  expected_close_date date null,
  probability integer null check (probability is null or (probability >= 0 and probability <= 100)),
  source text null check (source is null or char_length(source) <= 120),
  assigned_to uuid null references public.profiles (id) on delete set null,
  next_action text null check (next_action is null or char_length(next_action) <= 500),
  outcome_notes text null check (outcome_notes is null or char_length(outcome_notes) <= 4000),
  created_by uuid null references public.profiles (id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists opportunities_stage_idx on public.opportunities (stage, updated_at desc);
create index if not exists opportunities_company_idx on public.opportunities (company_id);
create index if not exists opportunities_contact_idx on public.opportunities (primary_contact_id);
create index if not exists opportunities_lead_idx on public.opportunities (lead_id);

drop trigger if exists opportunities_set_updated_at on public.opportunities;
create trigger opportunities_set_updated_at
  before update on public.opportunities
  for each row execute function public.handle_updated_at();

-- Additive columns on existing leads table (preserves all rows!)
alter table public.leads
  add column if not exists priority text not null default 'medium'
    check (priority in ('low', 'medium', 'high', 'urgent')),
  add column if not exists company_id uuid null references public.companies (id) on delete set null,
  add column if not exists contact_id uuid null references public.contacts (id) on delete set null,
  add column if not exists opportunity_id uuid null references public.opportunities (id) on delete set null,
  add column if not exists converted_at timestamptz null;

create index if not exists leads_priority_idx on public.leads (priority);
create index if not exists leads_company_id_idx on public.leads (company_id) where company_id is not null;

create table if not exists public.activities (
  id uuid primary key default gen_random_uuid(),
  activity_type text not null check (
    activity_type in ('call', 'meeting', 'email', 'discovery', 'task', 'follow_up', 'decision', 'note')
  ),
  title text not null check (char_length(trim(title)) between 1 and 200),
  description text null check (description is null or char_length(description) <= 6000),
  occurred_at timestamptz not null default timezone('utc', now()),
  author_id uuid not null references public.profiles (id) on delete restrict,
  lead_id uuid null references public.leads (id) on delete cascade,
  company_id uuid null references public.companies (id) on delete cascade,
  contact_id uuid null references public.contacts (id) on delete cascade,
  opportunity_id uuid null references public.opportunities (id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  constraint activities_at_least_one_target check (
    lead_id is not null or company_id is not null or contact_id is not null or opportunity_id is not null
  )
);

create index if not exists activities_occurred_idx on public.activities (occurred_at desc);
create index if not exists activities_lead_idx on public.activities (lead_id, occurred_at desc) where lead_id is not null;
create index if not exists activities_company_idx on public.activities (company_id, occurred_at desc) where company_id is not null;
create index if not exists activities_contact_idx on public.activities (contact_id, occurred_at desc) where contact_id is not null;
create index if not exists activities_opportunity_idx on public.activities (opportunity_id, occurred_at desc) where opportunity_id is not null;

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) between 1 and 200),
  description text null check (description is null or char_length(description) <= 4000),
  assigned_to uuid null references public.profiles (id) on delete set null,
  due_date timestamptz null,
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high', 'urgent')),
  status text not null default 'pending' check (status in ('pending', 'in_progress', 'completed', 'cancelled')),
  completed_at timestamptz null,
  lead_id uuid null references public.leads (id) on delete set null,
  company_id uuid null references public.companies (id) on delete set null,
  contact_id uuid null references public.contacts (id) on delete set null,
  opportunity_id uuid null references public.opportunities (id) on delete set null,
  created_by uuid null references public.profiles (id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists tasks_status_due_idx on public.tasks (status, due_date asc nulls last);
create index if not exists tasks_assigned_idx on public.tasks (assigned_to) where assigned_to is not null;
create index if not exists tasks_lead_idx on public.tasks (lead_id) where lead_id is not null;
create index if not exists tasks_opportunity_idx on public.tasks (opportunity_id) where opportunity_id is not null;

drop trigger if exists tasks_set_updated_at on public.tasks;
create trigger tasks_set_updated_at
  before update on public.tasks
  for each row execute function public.handle_updated_at();

-- ------------------------------------------------------------------------------
-- 2. Media Library: media_assets
-- ------------------------------------------------------------------------------

create table if not exists public.media_assets (
  id uuid primary key default gen_random_uuid(),
  storage_bucket text not null default 'vector-one-media',
  storage_path text not null unique,
  original_filename text not null check (char_length(trim(original_filename)) between 1 and 255),
  mime_type text not null check (char_length(mime_type) between 3 and 120),
  byte_size bigint not null check (byte_size >= 0),
  width integer null check (width is null or width > 0),
  height integer null check (height is null or height > 0),
  title text null check (title is null or char_length(title) <= 180),
  alt_text text not null default '' check (char_length(alt_text) <= 500),
  asset_kind text not null default 'supporting_image' check (
    asset_kind in (
      'project_image',
      'article_cover',
      'content_video',
      'content_thumbnail',
      'brand_asset',
      'supporting_image',
      'internal_file'
    )
  ),
  visibility text not null default 'public' check (visibility in ('public', 'private')),
  metadata jsonb not null default '{}'::jsonb,
  uploaded_by uuid null references public.profiles (id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists media_assets_kind_created_idx on public.media_assets (asset_kind, created_at desc);
create index if not exists media_assets_visibility_idx on public.media_assets (visibility);

drop trigger if exists media_assets_set_updated_at on public.media_assets;
create trigger media_assets_set_updated_at
  before update on public.media_assets
  for each row execute function public.handle_updated_at();

-- ------------------------------------------------------------------------------
-- 3. Projects & Solutions Lab CMS: projects, project_media
-- ------------------------------------------------------------------------------

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title text not null check (char_length(trim(title)) between 2 and 200),
  short_problem text not null check (char_length(trim(short_problem)) between 5 and 1000),
  intended_context text not null default '',
  problem_category text not null default 'Operations',
  problem_area_slug text not null default '',
  solution_type text not null default 'Web Application',
  implementation_status text not null default 'Concept' check (
    implementation_status in ('Concept', 'Prototype', 'Internal Tool', 'Pilot', 'Live Deployment')
  ),
  truthfulness_classification text not null default 'illustrative_concept' check (
    truthfulness_classification in ('illustrative_concept', 'internal_demonstration', 'client_implementation')
  ),
  status_note text not null default '',
  summary text not null default '',
  sample_data_label text not null default 'Illustrative concept — no live client data shown.',
  who_experiences_it text not null default '',
  existing_situation text not null default '',
  proposed_approach jsonb not null default '[]'::jsonb,
  boundaries jsonb not null default '[]'::jsonb,
  not_yet_implemented jsonb not null default '[]'::jsonb,
  technologies jsonb not null default '[]'::jsonb,
  tags jsonb not null default '[]'::jsonb,
  validation_checklist jsonb not null default '[]'::jsonb,
  demo_url text null check (demo_url is null or char_length(demo_url) <= 500),
  related_service_slugs jsonb not null default '[]'::jsonb,
  related_insight_slugs jsonb not null default '[]'::jsonb,
  cover_media_id uuid null references public.media_assets (id) on delete set null,
  cover_image_url text null,
  cover_image_alt text null,
  publish_status text not null default 'draft' check (publish_status in ('draft', 'published', 'archived')),
  published_at timestamptz null,
  sort_order integer not null default 0,
  created_by uuid null references public.profiles (id) on delete set null,
  updated_by uuid null references public.profiles (id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists projects_publish_order_idx on public.projects (publish_status, sort_order asc, updated_at desc);
create index if not exists projects_category_idx on public.projects (problem_category);

drop trigger if exists projects_set_updated_at on public.projects;
create trigger projects_set_updated_at
  before update on public.projects
  for each row execute function public.handle_updated_at();

create table if not exists public.project_media (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  media_asset_id uuid null references public.media_assets (id) on delete set null,
  image_url text not null,
  caption text null check (caption is null or char_length(caption) <= 400),
  alt_text text not null default '' check (char_length(alt_text) <= 400),
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists project_media_project_idx on public.project_media (project_id, sort_order asc);

-- ------------------------------------------------------------------------------
-- 4. Knowledge & Insights CMS: insight_categories, insights
-- ------------------------------------------------------------------------------

create table if not exists public.insight_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  name text not null check (char_length(trim(name)) between 2 and 120),
  description text null check (description is null or char_length(description) <= 500),
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.insights (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title text not null check (char_length(trim(title)) between 3 and 240),
  summary text not null default '',
  category_id uuid null references public.insight_categories (id) on delete set null,
  category_name text not null default 'Operations',
  tags jsonb not null default '[]'::jsonb,
  content_blocks jsonb not null default '[]'::jsonb,
  cover_media_id uuid null references public.media_assets (id) on delete set null,
  cover_image_url text null,
  cover_image_alt text not null default '',
  author_name text not null default 'Vector One Studio',
  author_role text not null default 'Operating note',
  editorial_note text not null default '',
  seo_title text null check (seo_title is null or char_length(seo_title) <= 180),
  seo_description text null check (seo_description is null or char_length(seo_description) <= 320),
  related_solution_slugs jsonb not null default '[]'::jsonb,
  related_service_slugs jsonb not null default '[]'::jsonb,
  reading_time_minutes integer null check (reading_time_minutes is null or reading_time_minutes > 0),
  publish_status text not null default 'draft' check (
    publish_status in ('draft', 'in_review', 'scheduled', 'published', 'archived')
  ),
  published_at timestamptz null,
  scheduled_for timestamptz null,
  created_by uuid null references public.profiles (id) on delete set null,
  updated_by uuid null references public.profiles (id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists insights_publish_date_idx on public.insights (publish_status, published_at desc nulls last);
create index if not exists insights_category_idx on public.insights (category_id);

drop trigger if exists insights_set_updated_at on public.insights;
create trigger insights_set_updated_at
  before update on public.insights
  for each row execute function public.handle_updated_at();

-- ------------------------------------------------------------------------------
-- 5. Quotations & Proposals: quotations, quotation_items, quotation_revisions
-- ------------------------------------------------------------------------------

create sequence if not exists public.quotation_number_seq start with 1 increment by 1;

create or replace function public.next_quote_number()
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_seq bigint;
  v_year text;
begin
  v_seq := nextval('public.quotation_number_seq');
  v_year := to_char(timezone('utc', now()), 'YYYY');
  return 'V1-' || v_year || '-' || lpad(v_seq::text, 4, '0');
end;
$$;

revoke all on function public.next_quote_number() from public, anon;
grant execute on function public.next_quote_number() to authenticated, service_role;

create table if not exists public.quotations (
  id uuid primary key default gen_random_uuid(),
  quote_number text not null unique default public.next_quote_number(),
  version integer not null default 1 check (version >= 1),
  company_id uuid null references public.companies (id) on delete set null,
  contact_id uuid null references public.contacts (id) on delete set null,
  opportunity_id uuid null references public.opportunities (id) on delete set null,
  title text not null check (char_length(trim(title)) between 2 and 220),
  executive_summary text not null default '',
  scope_of_work text not null default '',
  deliverables jsonb not null default '[]'::jsonb,
  assumptions_and_exclusions text not null default '',
  payment_terms text not null default '',
  milestones jsonb not null default '[]'::jsonb,
  currency text not null default 'KES' check (char_length(currency) = 3),
  subtotal_minor bigint not null default 0 check (subtotal_minor >= 0),
  discount_type text not null default 'none' check (discount_type in ('none', 'fixed', 'percent')),
  discount_value numeric(12, 2) not null default 0 check (discount_value >= 0),
  discount_minor bigint not null default 0 check (discount_minor >= 0),
  tax_rate_bps integer not null default 0 check (tax_rate_bps >= 0 and tax_rate_bps <= 10000),
  tax_minor bigint not null default 0 check (tax_minor >= 0),
  total_minor bigint not null default 0 check (total_minor >= 0),
  status text not null default 'draft' check (
    status in ('draft', 'approved_internally', 'sent', 'accepted', 'rejected', 'expired', 'withdrawn')
  ),
  valid_until date null,
  sent_at timestamptz null,
  sent_confirmed_by uuid null references public.profiles (id) on delete set null,
  created_by uuid null references public.profiles (id) on delete set null,
  updated_by uuid null references public.profiles (id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists quotations_status_updated_idx on public.quotations (status, updated_at desc);
create index if not exists quotations_company_idx on public.quotations (company_id);
create index if not exists quotations_opportunity_idx on public.quotations (opportunity_id);

drop trigger if exists quotations_set_updated_at on public.quotations;
create trigger quotations_set_updated_at
  before update on public.quotations
  for each row execute function public.handle_updated_at();

create table if not exists public.quotation_items (
  id uuid primary key default gen_random_uuid(),
  quotation_id uuid not null references public.quotations (id) on delete cascade,
  sort_order integer not null default 0,
  title text not null check (char_length(trim(title)) between 1 and 200),
  description text null check (description is null or char_length(description) <= 2000),
  quantity numeric(12, 2) not null default 1 check (quantity > 0),
  unit_label text not null default 'item' check (char_length(unit_label) <= 40),
  unit_price_minor bigint not null default 0 check (unit_price_minor >= 0),
  line_total_minor bigint not null default 0 check (line_total_minor >= 0),
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists quotation_items_quotation_idx on public.quotation_items (quotation_id, sort_order asc);

create table if not exists public.quotation_revisions (
  id uuid primary key default gen_random_uuid(),
  quotation_id uuid not null references public.quotations (id) on delete cascade,
  version integer not null check (version >= 1),
  status_at_snapshot text not null,
  snapshot jsonb not null,
  change_summary text null check (change_summary is null or char_length(change_summary) <= 500),
  created_by uuid null references public.profiles (id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  unique (quotation_id, version)
);

create index if not exists quotation_revisions_quotation_idx on public.quotation_revisions (quotation_id, version desc);

-- ------------------------------------------------------------------------------
-- 6. Content Studio: strictly separated vector_one vs personal_creator
-- ------------------------------------------------------------------------------

create table if not exists public.content_pillars (
  id uuid primary key default gen_random_uuid(),
  brand_identity text not null check (brand_identity in ('vector_one', 'personal_creator')),
  slug text not null check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  name text not null check (char_length(trim(name)) between 2 and 120),
  description text null check (description is null or char_length(description) <= 500),
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  unique (brand_identity, slug)
);

create table if not exists public.content_ideas (
  id uuid primary key default gen_random_uuid(),
  brand_identity text not null check (brand_identity in ('vector_one', 'personal_creator')),
  pillar_id uuid null references public.content_pillars (id) on delete set null,
  topic text not null check (char_length(trim(topic)) between 2 and 240),
  audience text null check (audience is null or char_length(audience) <= 240),
  problem_or_interest text not null default '',
  research_notes text not null default '',
  reference_links jsonb not null default '[]'::jsonb,
  competitor_examples jsonb not null default '[]'::jsonb,
  source_citations jsonb not null default '[]'::jsonb,
  proposed_angle text not null default '',
  hook_options jsonb not null default '[]'::jsonb,
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high')),
  owner_id uuid null references public.profiles (id) on delete set null,
  status text not null default 'new' check (status in ('new', 'researching', 'promoted', 'archived')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists content_ideas_brand_status_idx on public.content_ideas (brand_identity, status, updated_at desc);

drop trigger if exists content_ideas_set_updated_at on public.content_ideas;
create trigger content_ideas_set_updated_at
  before update on public.content_ideas
  for each row execute function public.handle_updated_at();

create table if not exists public.content_items (
  id uuid primary key default gen_random_uuid(),
  idea_id uuid null references public.content_ideas (id) on delete set null,
  brand_identity text not null check (brand_identity in ('vector_one', 'personal_creator')),
  pillar_id uuid null references public.content_pillars (id) on delete set null,
  title text not null check (char_length(trim(title)) between 2 and 240),
  stage text not null default 'idea' check (
    stage in (
      'idea',
      'research',
      'script',
      'ready_to_record',
      'recorded',
      'editing',
      'review',
      'approved',
      'scheduled',
      'published',
      'repurposed'
    )
  ),
  format text not null default 'short_video' check (char_length(format) <= 60),
  target_duration_seconds integer null check (target_duration_seconds is null or target_duration_seconds > 0),
  hook text not null default '',
  script text not null default '',
  shot_list text not null default '',
  voiceover text not null default '',
  captions text not null default '',
  cta text not null default '',
  editing_notes text not null default '',
  approval_status text not null default 'pending' check (approval_status in ('pending', 'approved', 'changes_requested')),
  media_asset_ids jsonb not null default '[]'::jsonb,
  owner_id uuid null references public.profiles (id) on delete set null,
  planned_publish_at timestamptz null,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists content_items_brand_stage_idx on public.content_items (brand_identity, stage, updated_at desc);
create index if not exists content_items_planned_idx on public.content_items (planned_publish_at) where planned_publish_at is not null;

drop trigger if exists content_items_set_updated_at on public.content_items;
create trigger content_items_set_updated_at
  before update on public.content_items
  for each row execute function public.handle_updated_at();

create table if not exists public.content_platform_posts (
  id uuid primary key default gen_random_uuid(),
  content_item_id uuid not null references public.content_items (id) on delete cascade,
  brand_identity text not null check (brand_identity in ('vector_one', 'personal_creator')),
  platform text not null check (platform in ('tiktok', 'instagram', 'youtube_shorts', 'facebook', 'linkedin')),
  account_identity text not null default '',
  caption text not null default '',
  hashtags text not null default '',
  cta text not null default '',
  media_asset_ids jsonb not null default '[]'::jsonb,
  planned_publish_at timestamptz null,
  actual_publish_at timestamptz null,
  published_url text null check (published_url is null or char_length(published_url) <= 500),
  status text not null default 'draft' check (status in ('draft', 'scheduled', 'published', 'cancelled')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists content_platform_posts_item_idx on public.content_platform_posts (content_item_id);
create index if not exists content_platform_posts_schedule_idx on public.content_platform_posts (status, planned_publish_at asc nulls last);
create index if not exists content_platform_posts_brand_platform_idx on public.content_platform_posts (brand_identity, platform);

drop trigger if exists content_platform_posts_set_updated_at on public.content_platform_posts;
create trigger content_platform_posts_set_updated_at
  before update on public.content_platform_posts
  for each row execute function public.handle_updated_at();

-- NULL distinguishes missing/unreported metrics from explicit 0 values!
create table if not exists public.content_metrics (
  id uuid primary key default gen_random_uuid(),
  platform_post_id uuid not null references public.content_platform_posts (id) on delete cascade,
  collected_at timestamptz not null default timezone('utc', now()),
  source_note text not null default 'Manual entry' check (char_length(source_note) <= 240),
  views integer null check (views is null or views >= 0),
  reach integer null check (reach is null or reach >= 0),
  likes integer null check (likes is null or likes >= 0),
  comments integer null check (comments is null or comments >= 0),
  shares integer null check (shares is null or shares >= 0),
  saves integer null check (saves is null or saves >= 0),
  watch_time_seconds integer null check (watch_time_seconds is null or watch_time_seconds >= 0),
  profile_visits integer null check (profile_visits is null or profile_visits >= 0),
  enquiries_attributed integer null check (enquiries_attributed is null or enquiries_attributed >= 0),
  recorded_by uuid null references public.profiles (id) on delete set null,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists content_metrics_post_collected_idx on public.content_metrics (platform_post_id, collected_at desc);

-- ------------------------------------------------------------------------------
-- 7. Atomic RPCs: lead conversion, quotation save, media usage, overview stats
-- ------------------------------------------------------------------------------

create or replace function public.convert_lead_to_crm(
  p_lead_id uuid,
  p_company_name text,
  p_industry text,
  p_create_opportunity boolean default true,
  p_opportunity_title text default null,
  p_estimated_value_minor bigint default null,
  p_currency text default 'KES'
)
returns table (company_id uuid, contact_id uuid, opportunity_id uuid, reused_company boolean, reused_contact boolean)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_lead public.leads%rowtype;
  v_company_id uuid;
  v_contact_id uuid;
  v_opportunity_id uuid;
  v_reused_company boolean := false;
  v_reused_contact boolean := false;
  v_actor uuid;
  v_clean_company text;
begin
  if not public.is_admin() and current_setting('role', true) <> 'service_role' then
    raise exception 'Unauthorized: admin privileges required.';
  end if;

  v_actor := auth.uid();

  select * into v_lead from public.leads where id = p_lead_id for update;
  if not found then
    raise exception 'Lead not found.';
  end if;

  -- Already converted: return linked records cleanly without duplicating.
  if v_lead.contact_id is not null or v_lead.company_id is not null or v_lead.opportunity_id is not null then
    return query select v_lead.company_id, v_lead.contact_id, v_lead.opportunity_id, true, true;
    return;
  end if;

  v_clean_company := nullif(trim(coalesce(p_company_name, v_lead.business_name, '')), '');
  if v_clean_company is not null then
    select id into v_company_id
    from public.companies
    where lower(trim(name)) = lower(v_clean_company)
    limit 1;

    if v_company_id is not null then
      v_reused_company := true;
    else
      insert into public.companies (name, industry, created_by)
      values (v_clean_company, nullif(trim(coalesce(p_industry, v_lead.sector, '')), ''), v_actor)
      returning id into v_company_id;
    end if;
  end if;

  -- Deduplicate contact by email (case-insensitive) or exact phone
  if v_lead.email is not null then
    select id into v_contact_id
    from public.contacts
    where lower(trim(email)) = lower(trim(v_lead.email))
    limit 1;
  end if;

  if v_contact_id is null and v_lead.phone is not null then
    select id into v_contact_id
    from public.contacts
    where trim(phone) = trim(v_lead.phone)
    limit 1;
  end if;

  if v_contact_id is not null then
    v_reused_contact := true;
    if v_company_id is not null then
      update public.contacts
      set company_id = coalesce(company_id, v_company_id)
      where id = v_contact_id;
    end if;
  else
    insert into public.contacts (
      company_id,
      full_name,
      email,
      phone,
      consent_to_contact,
      marketing_consent,
      created_by
    )
    values (
      v_company_id,
      v_lead.contact_name,
      v_lead.email,
      v_lead.phone,
      v_lead.consent_to_contact,
      v_lead.marketing_consent,
      v_actor
    )
    returning id into v_contact_id;
  end if;

  if v_company_id is not null then
    update public.companies
    set primary_contact_id = coalesce(primary_contact_id, v_contact_id)
    where id = v_company_id;
  end if;

  if p_create_opportunity then
    insert into public.opportunities (
      title,
      company_id,
      primary_contact_id,
      lead_id,
      stage,
      estimated_value_minor,
      currency,
      source,
      assigned_to,
      created_by
    )
    values (
      coalesce(nullif(trim(coalesce(p_opportunity_title, '')), ''), coalesce(v_clean_company, v_lead.contact_name) || ' — ' || coalesce(v_lead.problem_category, 'Enquiry')),
      v_company_id,
      v_contact_id,
      v_lead.id,
      'qualification',
      p_estimated_value_minor,
      upper(coalesce(nullif(trim(p_currency), ''), 'KES')),
      v_lead.source,
      v_lead.assigned_to,
      v_actor
    )
    returning id into v_opportunity_id;
  end if;

  update public.leads
  set company_id = v_company_id,
      contact_id = v_contact_id,
      opportunity_id = v_opportunity_id,
      converted_at = timezone('utc', now()),
      status = case when status = 'new' then 'reviewing' else status end
  where id = v_lead.id;

  if v_actor is not null then
    insert into public.activities (
      activity_type,
      title,
      description,
      author_id,
      lead_id,
      company_id,
      contact_id,
      opportunity_id
    )
    values (
      'decision',
      'Lead converted to CRM records',
      'Converted lead into CRM. Reused company: ' || v_reused_company::text || ', reused contact: ' || v_reused_contact::text || '.',
      v_actor,
      v_lead.id,
      v_company_id,
      v_contact_id,
      v_opportunity_id
    );
  end if;

  return query select v_company_id, v_contact_id, v_opportunity_id, v_reused_company, v_reused_contact;
end;
$$;

revoke all on function public.convert_lead_to_crm(uuid, text, text, boolean, text, bigint, text) from public, anon;
grant execute on function public.convert_lead_to_crm(uuid, text, text, boolean, text, bigint, text) to authenticated, service_role;

create or replace function public.save_quotation_with_items(
  p_quotation_id uuid,
  p_company_id uuid,
  p_contact_id uuid,
  p_opportunity_id uuid,
  p_title text,
  p_executive_summary text,
  p_scope_of_work text,
  p_deliverables jsonb,
  p_assumptions_and_exclusions text,
  p_payment_terms text,
  p_milestones jsonb,
  p_currency text,
  p_discount_type text,
  p_discount_value numeric,
  p_tax_rate_bps integer,
  p_valid_until date,
  p_items jsonb,
  p_create_revision boolean default false,
  p_change_summary text default null
)
returns table (quotation_id uuid, quote_number text, version integer, subtotal_minor bigint, discount_minor bigint, tax_minor bigint, total_minor bigint)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
  v_quote_number text;
  v_version integer := 1;
  v_status text := 'draft';
  v_subtotal bigint := 0;
  v_discount bigint := 0;
  v_taxable bigint := 0;
  v_tax bigint := 0;
  v_total bigint := 0;
  v_item jsonb;
  v_idx integer := 0;
  v_qty numeric(12, 2);
  v_unit_price bigint;
  v_line_total bigint;
  v_actor uuid := auth.uid();
  v_snapshot jsonb;
begin
  if not public.is_admin() and current_setting('role', true) <> 'service_role' then
    raise exception 'Unauthorized: admin privileges required.';
  end if;

  -- Compute deterministic integer minor-unit subtotal first
  for v_item in select * from jsonb_array_elements(coalesce(p_items, '[]'::jsonb)) loop
    v_qty := greatest(0.01, coalesce((v_item->>'quantity')::numeric(12, 2), 1));
    v_unit_price := greatest(0, coalesce((v_item->>'unit_price_minor')::bigint, 0));
    v_line_total := round(v_qty * v_unit_price)::bigint;
    v_subtotal := v_subtotal + v_line_total;
  end loop;

  if p_discount_type = 'fixed' then
    -- p_discount_value passed as major units (e.g. KES 5000.00) -> convert to minor
    v_discount := least(v_subtotal, greatest(0, round(coalesce(p_discount_value, 0) * 100)::bigint));
  elsif p_discount_type = 'percent' then
    v_discount := least(v_subtotal, greatest(0, round(v_subtotal * least(100, greatest(0, coalesce(p_discount_value, 0))) / 100.0)::bigint));
  else
    v_discount := 0;
  end if;

  v_taxable := greatest(0, v_subtotal - v_discount);
  v_tax := round(v_taxable * greatest(0, least(10000, coalesce(p_tax_rate_bps, 0))) / 10000.0)::bigint;
  v_total := v_taxable + v_tax;

  if p_quotation_id is null then
    insert into public.quotations (
      company_id, contact_id, opportunity_id, title, executive_summary,
      scope_of_work, deliverables, assumptions_and_exclusions, payment_terms,
      milestones, currency, subtotal_minor, discount_type, discount_value,
      discount_minor, tax_rate_bps, tax_minor, total_minor, status, valid_until,
      created_by, updated_by
    )
    values (
      p_company_id, p_contact_id, p_opportunity_id, trim(p_title), coalesce(p_executive_summary, ''),
      coalesce(p_scope_of_work, ''), coalesce(p_deliverables, '[]'::jsonb), coalesce(p_assumptions_and_exclusions, ''),
      coalesce(p_payment_terms, ''), coalesce(p_milestones, '[]'::jsonb), upper(coalesce(nullif(trim(p_currency), ''), 'KES')),
      v_subtotal, coalesce(p_discount_type, 'none'), coalesce(p_discount_value, 0),
      v_discount, coalesce(p_tax_rate_bps, 0), v_tax, v_total, 'draft', p_valid_until,
      v_actor, v_actor
    )
    returning id, quotations.quote_number, quotations.version, quotations.status
    into v_id, v_quote_number, v_version, v_status;
  else
    select quotations.version, quotations.quote_number, quotations.status
    into v_version, v_quote_number, v_status
    from public.quotations
    where id = p_quotation_id
    for update;

    if not found then
      raise exception 'Quotation not found.';
    end if;

    -- Save immutable snapshot of prior version if requested OR if already sent
    if p_create_revision or v_status in ('sent', 'accepted', 'rejected') then
      select jsonb_build_object(
        'quotation', to_jsonb(q),
        'items', coalesce((select jsonb_agg(to_jsonb(qi) order by qi.sort_order) from public.quotation_items qi where qi.quotation_id = q.id), '[]'::jsonb)
      ) into v_snapshot
      from public.quotations q
      where q.id = p_quotation_id;

      insert into public.quotation_revisions (quotation_id, version, status_at_snapshot, snapshot, change_summary, created_by)
      values (p_quotation_id, v_version, v_status, v_snapshot, p_change_summary, v_actor)
      on conflict (quotation_id, version) do nothing;

      v_version := v_version + 1;
    end if;

    update public.quotations
    set company_id = p_company_id,
        contact_id = p_contact_id,
        opportunity_id = p_opportunity_id,
        title = trim(p_title),
        executive_summary = coalesce(p_executive_summary, ''),
        scope_of_work = coalesce(p_scope_of_work, ''),
        deliverables = coalesce(p_deliverables, '[]'::jsonb),
        assumptions_and_exclusions = coalesce(p_assumptions_and_exclusions, ''),
        payment_terms = coalesce(p_payment_terms, ''),
        milestones = coalesce(p_milestones, '[]'::jsonb),
        currency = upper(coalesce(nullif(trim(p_currency), ''), 'KES')),
        subtotal_minor = v_subtotal,
        discount_type = coalesce(p_discount_type, 'none'),
        discount_value = coalesce(p_discount_value, 0),
        discount_minor = v_discount,
        tax_rate_bps = coalesce(p_tax_rate_bps, 0),
        tax_minor = v_tax,
        total_minor = v_total,
        valid_until = p_valid_until,
        version = v_version,
        updated_by = v_actor
    where id = p_quotation_id
    returning id into v_id;

    delete from public.quotation_items where quotation_items.quotation_id = v_id;
  end if;

  v_idx := 0;
  for v_item in select * from jsonb_array_elements(coalesce(p_items, '[]'::jsonb)) loop
    v_qty := greatest(0.01, coalesce((v_item->>'quantity')::numeric(12, 2), 1));
    v_unit_price := greatest(0, coalesce((v_item->>'unit_price_minor')::bigint, 0));
    v_line_total := round(v_qty * v_unit_price)::bigint;

    insert into public.quotation_items (
      quotation_id, sort_order, title, description, quantity, unit_label, unit_price_minor, line_total_minor
    )
    values (
      v_id,
      v_idx,
      coalesce(nullif(trim(v_item->>'title'), ''), 'Line item'),
      nullif(trim(coalesce(v_item->>'description', '')), ''),
      v_qty,
      coalesce(nullif(trim(v_item->>'unit_label'), ''), 'item'),
      v_unit_price,
      v_line_total
    );
    v_idx := v_idx + 1;
  end loop;

  return query select v_id, v_quote_number, v_version, v_subtotal, v_discount, v_tax, v_total;
end;
$$;

revoke all on function public.save_quotation_with_items(
  uuid, uuid, uuid, uuid, text, text, text, jsonb, text, text, jsonb, text, text, numeric, integer, date, jsonb, boolean, text
) from public, anon;
grant execute on function public.save_quotation_with_items(
  uuid, uuid, uuid, uuid, text, text, text, jsonb, text, text, jsonb, text, text, numeric, integer, date, jsonb, boolean, text
) to authenticated, service_role;

create or replace function public.media_asset_usage_count(p_asset_id uuid)
returns integer
language sql
stable
security definer
set search_path = public
as $$
  select (
    (select count(*) from public.projects where cover_media_id = p_asset_id) +
    (select count(*) from public.project_media where media_asset_id = p_asset_id) +
    (select count(*) from public.insights where cover_media_id = p_asset_id) +
    (select count(*) from public.content_items where media_asset_ids ? p_asset_id::text) +
    (select count(*) from public.content_platform_posts where media_asset_ids ? p_asset_id::text)
  )::integer;
$$;

revoke all on function public.media_asset_usage_count(uuid) from public, anon;
grant execute on function public.media_asset_usage_count(uuid) to authenticated, service_role;

create or replace function public.get_admin_overview_stats(p_since timestamptz default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_result jsonb;
begin
  if not public.is_admin() and current_setting('role', true) <> 'service_role' then
    raise exception 'Unauthorized: admin privileges required.';
  end if;

  select jsonb_build_object(
    'totalLeads', (select count(*) from public.leads where p_since is null or created_at >= p_since),
    'newEnquiries', (select count(*) from public.leads where status = 'new' and (p_since is null or created_at >= p_since)),
    'totalAssessments', (select count(*) from public.assessments where p_since is null or created_at >= p_since),
    'activeOpportunities', (select count(*) from public.opportunities where stage not in ('won', 'lost')),
    'followUpsDue', (
      (select count(*) from public.leads where status not in ('won', 'lost', 'archived') and next_follow_up_at is not null and next_follow_up_at <= timezone('utc', now())) +
      (select count(*) from public.tasks where status in ('pending', 'in_progress') and due_date is not null and due_date <= timezone('utc', now()))
    ),
    'openQuotations', (select count(*) from public.quotations where status in ('draft', 'approved_internally', 'sent')),
    'activeProjects', (select count(*) from public.projects where publish_status in ('draft', 'published')),
    'publishedProjects', (select count(*) from public.projects where publish_status = 'published'),
    'contentAwaitingAction', (select count(*) from public.content_items where stage in ('review', 'approved', 'scheduled')),
    'publishedInsights', (select count(*) from public.insights where publish_status = 'published'),
    'leadPipeline', coalesce((
      select jsonb_object_agg(status, cnt)
      from (
        select status, count(*)::integer as cnt
        from public.leads
        where p_since is null or created_at >= p_since
        group by status
      ) lp
    ), '{}'::jsonb),
    'opportunityPipeline', coalesce((
      select jsonb_agg(jsonb_build_object('stage', stage, 'count', cnt, 'valueMinor', val) order by stage)
      from (
        select stage, count(*)::integer as cnt, coalesce(sum(estimated_value_minor), 0)::bigint as val
        from public.opportunities
        group by stage
      ) op
    ), '[]'::jsonb),
    'quotationTotalsByStatus', coalesce((
      select jsonb_agg(jsonb_build_object('status', status, 'count', cnt, 'totalMinor', val))
      from (
        select status, count(*)::integer as cnt, coalesce(sum(total_minor), 0)::bigint as val
        from public.quotations
        where p_since is null or created_at >= p_since
        group by status
      ) qt
    ), '[]'::jsonb),
    'projectStatusCounts', coalesce((
      select jsonb_agg(jsonb_build_object('status', implementation_status, 'count', cnt))
      from (
        select implementation_status, count(*)::integer as cnt
        from public.projects
        where publish_status <> 'archived'
        group by implementation_status
      ) ps
    ), '[]'::jsonb)
  ) into v_result;

  return v_result;
end;
$$;

revoke all on function public.get_admin_overview_stats(timestamptz) from public, anon;
grant execute on function public.get_admin_overview_stats(timestamptz) to authenticated, service_role;

-- ------------------------------------------------------------------------------
-- 8. Row Level Security & Least-Privilege Grants
-- ------------------------------------------------------------------------------

do $$
declare
  t text;
begin
  foreach t in array array[
    'companies', 'contacts', 'opportunities', 'activities', 'tasks',
    'media_assets', 'projects', 'project_media',
    'insight_categories', 'insights',
    'quotations', 'quotation_items', 'quotation_revisions',
    'content_pillars', 'content_ideas', 'content_items',
    'content_platform_posts', 'content_metrics'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on table public.%I from anon', t);
    execute format('grant select, insert, update, delete on table public.%I to service_role', t);
    execute format('grant select, insert, update, delete on table public.%I to authenticated', t);
  end loop;
end $$;

-- Strictly admin-only private operational tables
do $$
declare
  t text;
begin
  foreach t in array array[
    'companies', 'contacts', 'opportunities', 'activities', 'tasks',
    'quotations', 'quotation_items', 'quotation_revisions',
    'content_pillars', 'content_ideas', 'content_items',
    'content_platform_posts', 'content_metrics'
  ] loop
    execute format('drop policy if exists %I on public.%I', t || '_admin_all', t);
    execute format(
      'create policy %I on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())',
      t || '_admin_all',
      t
    );
  end loop;
end $$;

-- media_assets: admin manages all; public can only view metadata of explicit 'public' assets
drop policy if exists media_assets_admin_all on public.media_assets;
create policy media_assets_admin_all
  on public.media_assets for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- projects & project_media: ONLY published rows publicly readable!
grant select on table public.projects to anon;
grant select on table public.project_media to anon;

drop policy if exists projects_public_read on public.projects;
create policy projects_public_read
  on public.projects for select to anon, authenticated
  using (publish_status = 'published');

drop policy if exists projects_admin_all on public.projects;
create policy projects_admin_all
  on public.projects for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists project_media_public_read on public.project_media;
create policy project_media_public_read
  on public.project_media for select to anon, authenticated
  using (
    exists (
      select 1 from public.projects p
      where p.id = project_media.project_id
        and p.publish_status = 'published'
    )
  );

drop policy if exists project_media_admin_all on public.project_media;
create policy project_media_admin_all
  on public.project_media for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- insights & insight_categories: ONLY published insights publicly readable!
grant select on table public.insight_categories to anon;
grant select on table public.insights to anon;

drop policy if exists insight_categories_public_read on public.insight_categories;
create policy insight_categories_public_read
  on public.insight_categories for select to anon, authenticated
  using (true);

drop policy if exists insight_categories_admin_all on public.insight_categories;
create policy insight_categories_admin_all
  on public.insight_categories for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists insights_public_read on public.insights;
create policy insights_public_read
  on public.insights for select to anon, authenticated
  using (publish_status = 'published');

drop policy if exists insights_admin_all on public.insights;
create policy insights_admin_all
  on public.insights for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ------------------------------------------------------------------------------
-- 9. Supabase Storage buckets (controlled access)
-- ------------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit)
values
  ('vector-one-media', 'vector-one-media', true, 15728640),
  ('vector-one-private', 'vector-one-private', false, 26214400)
on conflict (id) do nothing;

drop policy if exists v1_media_public_read on storage.objects;
create policy v1_media_public_read
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'vector-one-media');

drop policy if exists v1_media_admin_manage on storage.objects;
create policy v1_media_admin_manage
  on storage.objects for all to authenticated
  using (bucket_id in ('vector-one-media', 'vector-one-private') and public.is_admin())
  with check (bucket_id in ('vector-one-media', 'vector-one-private') and public.is_admin());

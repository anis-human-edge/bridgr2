-- ============================================================================
-- Bridgr — Migration 001 — Canonical schema
-- ============================================================================
-- Source of truth for the data model. Every other artifact (TS types, Zod
-- schemas, RLS policies, app queries) derives from this file.
--
-- Order:
--   1. Extensions
--   2. Enums
--   3. Helper functions (auth context via Supabase Auth)
--   4. Core identity tables (users linked to auth.users, brands, creators)
--   5. Creator sub-tables (platform links, featured content)
--   6. Products
--   7. Cycles + AI audits + scores
--   8. Reactions + signals
--   9. Deals + content + affiliate
--  10. Messaging (deal-gated + Pro DM)
--  11. Subscriptions + payouts
--  12. Disputes
--  13. Manager audit trail
--  14. Events (attendees, matches)
--  15. Indexes
--  16. updated_at triggers
--  17. RLS enablement (policies live in /supabase/rls/, shipped in SPEC-004)
--
-- All monetary values are stored as integer pence (GBP). Never floats.
-- All timestamps are timestamptz, defaulted to now(), UTC assumed.
-- All primary keys are uuid, defaulted to uuid_generate_v4().
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Extensions
-- ----------------------------------------------------------------------------

create extension if not exists "uuid-ossp";
create extension if not exists "pg_trgm";

-- ----------------------------------------------------------------------------
-- 2. Enums
-- ----------------------------------------------------------------------------

create type user_role as enum ('brand', 'creator', 'manager');

create type brand_visibility as enum ('open_all', 'product_only', 'selective', 'private');
create type creator_visibility as enum ('open_all', 'open_to_brands', 'selective', 'private');
create type product_visibility as enum ('public', 'registered_creators', 'invite_only');

create type product_status as enum ('draft', 'pending', 'approved', 'paused', 'removed');
create type application_status as enum ('pending', 'approved', 'rejected');

create type cycle_stage as enum (
  'submission', 'audit', 'feedback', 'decision',
  'top10', 'event', 'results', 'archived'
);

create type reaction_type as enum (
  'like', 'score', 'comment', 'buy_intent', 'promote_intent'
);
create type reaction_sentiment as enum ('positive', 'constructive', 'concern', 'neutral');

create type signal_type as enum (
  'profile_view', 'profile_like', 'profile_save',
  'search_appearance', 'video_view'
);

create type deal_status as enum ('pending', 'active', 'completed', 'disputed', 'voided');
create type deal_initiation as enum ('event_night', 'platform_match', 'direct_message');

create type content_platform as enum ('reel', 'tiktok', 'youtube', 'blog', 'podcast', 'other');
create type content_status as enum ('pending', 'submitted', 'approved', 'rejected');

create type affiliate_event_type as enum ('click', 'conversion');

create type dispute_status as enum ('open', 'under_review', 'resolved', 'closed');
create type dispute_resolution as enum (
  'side_brand', 'side_creator', 'split',
  'adjust_commission', 'void_deal', 'confirm_terms', 'no_action'
);

create type creator_tier as enum ('new', 'active', 'recognised');

create type event_attendee_status as enum ('registered', 'confirmed', 'checked_in', 'no_show');
create type event_match_status as enum ('proposed', 'confirmed', 'rejected');

create type payout_status as enum ('pending', 'processing', 'paid', 'failed');
create type subscription_tier as enum ('free', 'pro');
create type subscription_status as enum ('active', 'past_due', 'cancelled', 'trialing');

create type manager_action_type as enum (
  'application_approved', 'application_rejected',
  'product_approved', 'product_rejected', 'product_paused',
  'score_override', 'top10_published', 'cycle_advanced',
  'dispute_resolved', 'message_flagged', 'user_suspended'
);

-- ----------------------------------------------------------------------------
-- 3. Helper functions (auth context for RLS)
-- ----------------------------------------------------------------------------

create or replace function public.current_user_id() returns uuid as $$
  select auth.uid()
$$ language sql stable security definer;

create or replace function public.current_user_role() returns user_role as $$
  select role from public.users where id = auth.uid()
$$ language sql stable security definer;

-- ----------------------------------------------------------------------------
-- 4. Core identity tables
-- ----------------------------------------------------------------------------

create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  role user_role,
  email_verified boolean not null default false,
  suspended boolean not null default false,
  suspended_reason text,
  last_login_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.brands (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.users(id) on delete restrict,
  company_name text not null,
  logo_url text,
  founder_name text,
  founder_title text,
  founder_bio text check (char_length(founder_bio) <= 1000),
  category text not null,
  website text,
  social_links jsonb not null default '{}',
  location text,
  vat_number text,
  visibility_level brand_visibility not null default 'product_only',
  application_status application_status not null default 'pending',
  application_rejection_reason text,
  reviewed_by uuid references public.users(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.creators (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.users(id) on delete restrict,
  display_name text not null,
  avatar_url text,
  bio text check (char_length(bio) <= 1000),
  strength_pitch text check (char_length(strength_pitch) <= 200),
  date_of_birth date,
  gender text,
  authority_pillar text,
  sub_niches text[] not null default '{}',
  audience_profile jsonb not null default '{}',
  technical_capabilities text[] not null default '{}',
  content_format text,
  creator_role text check (creator_role in ('ugc', 'influencer', 'hybrid')),
  content_approaches text[] not null default '{}',
  product_categories text[] not null default '{}' check (array_length(product_categories, 1) <= 3),
  collaboration_preferences jsonb not null default '{}',
  monthly_availability_hours int,
  working_notes text,
  location text,
  primary_language text,
  visibility_level creator_visibility not null default 'open_to_brands',
  application_status application_status not null default 'pending',
  application_rejection_reason text,
  reviewed_by uuid references public.users(id),
  reviewed_at timestamptz,
  stripe_account_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 5. Creator sub-tables
-- ----------------------------------------------------------------------------

create table public.platform_links (
  id uuid primary key default uuid_generate_v4(),
  creator_id uuid not null references public.creators(id) on delete cascade,
  platform text not null,
  handle text,
  url text not null,
  follower_count_range text,
  engagement_rate_pct numeric(5,2) check (engagement_rate_pct >= 0 and engagement_rate_pct <= 100),
  posting_frequency text,
  data_source text not null default 'self_reported' check (data_source in ('oauth', 'self_reported')),
  last_synced_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.featured_content (
  id uuid primary key default uuid_generate_v4(),
  creator_id uuid not null references public.creators(id) on delete cascade,
  url text not null,
  title text,
  platform content_platform,
  duration_seconds int,
  view_count int,
  like_count int,
  save_count int,
  is_pinned boolean not null default false,
  display_order int not null default 0,
  created_at timestamptz not null default now()
);

-- Enforce at most 6 featured content per creator via trigger
create or replace function public.enforce_featured_content_limit() returns trigger as $$
begin
  if (select count(*) from public.featured_content where creator_id = NEW.creator_id) >= 6 then
    raise exception 'Creator cannot have more than 6 featured content items';
  end if;
  return NEW;
end;
$$ language plpgsql;

create trigger featured_content_limit
  before insert on public.featured_content
  for each row execute function public.enforce_featured_content_limit();

-- ----------------------------------------------------------------------------
-- 6. Products
-- ----------------------------------------------------------------------------

create table public.products (
  id uuid primary key default uuid_generate_v4(),
  brand_id uuid not null references public.brands(id) on delete restrict,
  slug text not null unique,
  name text not null,
  tagline text,
  description text,
  hero_images text[] not null default '{}',
  selling_points text[] not null default '{}' check (array_length(selling_points, 1) <= 5),
  category text not null,
  subcategory text,
  retail_price_pence int not null check (retail_price_pence >= 0),
  commission_rate_pct numeric(5,2) not null check (commission_rate_pct >= 10 and commission_rate_pct <= 100),
  target_age_min int check (target_age_min >= 13 and target_age_min <= 100),
  target_age_max int check (target_age_max >= 13 and target_age_max <= 100),
  target_gender text,
  skin_concerns text[] not null default '{}',
  lifestyle_interests text[] not null default '{}',
  price_sensitivity text,
  certifications text[] not null default '{}',
  regulatory_notes text,
  buy_link text,
  channel_links jsonb not null default '{}',
  status product_status not null default 'draft',
  visibility_level product_visibility not null default 'registered_creators',
  rejection_reason text,
  reviewed_by uuid references public.users(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint age_range_valid check (target_age_min is null or target_age_max is null or target_age_min <= target_age_max)
);

-- ----------------------------------------------------------------------------
-- 7. Cycles + AI audits + scores
-- ----------------------------------------------------------------------------

create table public.cycles (
  id uuid primary key default uuid_generate_v4(),
  name text not null unique,
  stage cycle_stage not null default 'submission',
  submission_opens_at timestamptz not null,
  feedback_closes_at timestamptz not null,
  top10_locked_at timestamptz,
  top10_published_at timestamptz,
  event_date timestamptz not null,
  cycle_closes_at timestamptz not null,
  created_by uuid references public.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Enforce only one active cycle at a time (not in archived state)
create unique index cycles_single_active
  on public.cycles ((stage != 'archived'))
  where stage != 'archived';

create table public.ai_audits (
  id uuid primary key default uuid_generate_v4(),
  product_id uuid not null references public.products(id) on delete cascade,
  cycle_id uuid references public.cycles(id) on delete set null,
  triggered_by uuid references public.users(id),
  status text not null default 'pending' check (status in ('pending', 'running', 'complete', 'failed')),
  overall_score int check (overall_score >= 0 and overall_score <= 100),
  market_value_gbp_pence bigint,
  growth_rate_pct numeric(5,2),
  competitor_data jsonb not null default '{}',
  keyword_opportunities jsonb not null default '{}',
  creator_fit_by_subcategory jsonb not null default '{}',
  ai_recommendations text[] not null default '{}',
  raw_llm_output jsonb,
  run_duration_ms int,
  error_message text,
  created_at timestamptz not null default now()
);

create table public.product_cycle_scores (
  id uuid primary key default uuid_generate_v4(),
  product_id uuid not null references public.products(id) on delete cascade,
  cycle_id uuid not null references public.cycles(id) on delete cascade,
  ai_score numeric(5,2),
  engagement_score numeric(5,2),
  composite_score numeric(5,2),
  category_rank int,
  overall_rank int,
  top10_eligible boolean not null default false,
  top10_featured boolean not null default false,
  score_locked boolean not null default false,
  last_computed_at timestamptz not null default now(),
  unique (product_id, cycle_id)
);

create table public.creator_cycle_scores (
  id uuid primary key default uuid_generate_v4(),
  creator_id uuid not null references public.creators(id) on delete cascade,
  cycle_id uuid not null references public.cycles(id) on delete cascade,
  contribution_score numeric(5,2),
  relevance_score numeric(5,2),
  composite_score numeric(5,2),
  tier creator_tier not null default 'new',
  category_rank int,
  overall_rank int,
  top10_featured boolean not null default false,
  score_locked boolean not null default false,
  last_computed_at timestamptz not null default now(),
  unique (creator_id, cycle_id)
);

-- ----------------------------------------------------------------------------
-- 8. Reactions + signals
-- ----------------------------------------------------------------------------

create table public.product_reactions (
  id uuid primary key default uuid_generate_v4(),
  product_id uuid not null references public.products(id) on delete cascade,
  creator_id uuid not null references public.creators(id) on delete cascade,
  type reaction_type not null,
  score_value int check (score_value >= 1 and score_value <= 5),
  comment_text text check (char_length(comment_text) <= 2000),
  identity_opt_in boolean not null default false,
  sentiment reaction_sentiment,
  created_at timestamptz not null default now()
);

-- Likes should be unique per creator-product pair (toggle behaviour)
create unique index product_reactions_like_unique
  on public.product_reactions (product_id, creator_id)
  where type = 'like';

-- Brand viewing / liking / saving creator profiles
create table public.brand_creator_signals (
  id uuid primary key default uuid_generate_v4(),
  brand_id uuid not null references public.brands(id) on delete cascade,
  creator_id uuid not null references public.creators(id) on delete cascade,
  signal_type signal_type not null,
  search_query text,
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 9. Deals + content + affiliate
-- ----------------------------------------------------------------------------

create table public.deals (
  id uuid primary key default uuid_generate_v4(),
  cycle_id uuid references public.cycles(id) on delete set null,
  brand_id uuid not null references public.brands(id) on delete restrict,
  creator_id uuid not null references public.creators(id) on delete restrict,
  product_id uuid not null references public.products(id) on delete restrict,
  initiated_by uuid references public.users(id),
  initiation_source deal_initiation not null,
  commission_rate_pct numeric(5,2) not null check (commission_rate_pct >= 0 and commission_rate_pct <= 100),
  content_commitment jsonb not null default '{}',
  trial_products_sent boolean not null default false,
  status deal_status not null default 'pending',
  brand_confirmed_at timestamptz,
  creator_confirmed_at timestamptz,
  agreed_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.deal_content (
  id uuid primary key default uuid_generate_v4(),
  deal_id uuid not null references public.deals(id) on delete cascade,
  platform content_platform not null,
  url text,
  title text,
  submitted_at timestamptz,
  status content_status not null default 'pending',
  brand_rating int check (brand_rating >= 1 and brand_rating <= 5),
  brand_rating_notes text,
  deadline timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.affiliate_links (
  id uuid primary key default uuid_generate_v4(),
  deal_id uuid not null unique references public.deals(id) on delete cascade,
  short_code text not null unique,
  target_url text not null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.affiliate_events (
  id uuid primary key default uuid_generate_v4(),
  affiliate_link_id uuid not null references public.affiliate_links(id) on delete cascade,
  deal_id uuid not null references public.deals(id) on delete cascade,
  type affiliate_event_type not null,
  revenue_pence bigint,
  commission_pence bigint,
  platform_fee_pence bigint,
  order_id text,
  ip_hash text,
  user_agent_hash text,
  cookie_id text,
  payout_id uuid,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 10. Messaging (deal-gated + Pro DM)
-- ----------------------------------------------------------------------------

create table public.message_threads (
  id uuid primary key default uuid_generate_v4(),
  deal_id uuid references public.deals(id) on delete cascade,
  match_id uuid,
  brand_id uuid not null references public.brands(id) on delete cascade,
  creator_id uuid not null references public.creators(id) on delete cascade,
  unlock_source text not null check (unlock_source in ('deal', 'match', 'promote_intent', 'pro_dm')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.messages (
  id uuid primary key default uuid_generate_v4(),
  thread_id uuid not null references public.message_threads(id) on delete cascade,
  from_user_id uuid not null references public.users(id) on delete restrict,
  to_user_id uuid not null references public.users(id) on delete restrict,
  body text not null check (char_length(body) <= 5000),
  flagged boolean not null default false,
  flagged_reason text,
  flagged_at timestamptz,
  read_at timestamptz,
  sent_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 11. Subscriptions + payouts
-- ----------------------------------------------------------------------------

create table public.subscriptions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.users(id) on delete cascade,
  tier subscription_tier not null default 'free',
  status subscription_status not null default 'active',
  stripe_subscription_id text,
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id)
);

create table public.payouts (
  id uuid primary key default uuid_generate_v4(),
  creator_id uuid not null references public.creators(id) on delete restrict,
  period_start timestamptz not null,
  period_end timestamptz not null,
  gross_commission_pence bigint not null check (gross_commission_pence >= 0),
  platform_fee_pence bigint not null check (platform_fee_pence >= 0),
  net_payout_pence bigint not null check (net_payout_pence >= 0),
  stripe_transfer_id text,
  status payout_status not null default 'pending',
  failure_reason text,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Link affiliate events to their payout after settlement
alter table public.affiliate_events
  add constraint affiliate_events_payout_fk
  foreign key (payout_id) references public.payouts(id) on delete set null;

-- ----------------------------------------------------------------------------
-- 12. Disputes
-- ----------------------------------------------------------------------------

create table public.disputes (
  id uuid primary key default uuid_generate_v4(),
  deal_id uuid not null references public.deals(id) on delete restrict,
  raised_by uuid not null references public.users(id) on delete restrict,
  reason_code text not null,
  description text not null,
  evidence_urls text[] not null default '{}',
  status dispute_status not null default 'open',
  resolution dispute_resolution,
  resolution_notes text,
  resolved_by uuid references public.users(id),
  resolved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 13. Manager audit trail (immutable)
-- ----------------------------------------------------------------------------

create table public.manager_actions (
  id uuid primary key default uuid_generate_v4(),
  manager_id uuid not null references public.users(id) on delete restrict,
  action_type manager_action_type not null,
  target_type text not null,
  target_id uuid,
  reason text,
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now()
);

-- Prevent updates and deletes on manager_actions (append-only audit log)
create or replace function public.prevent_modify_audit_log() returns trigger as $$
begin
  raise exception 'manager_actions is append-only';
end;
$$ language plpgsql;

create trigger manager_actions_immutable_update
  before update on public.manager_actions
  for each row execute function public.prevent_modify_audit_log();

create trigger manager_actions_immutable_delete
  before delete on public.manager_actions
  for each row execute function public.prevent_modify_audit_log();

create table public.score_overrides (
  id uuid primary key default uuid_generate_v4(),
  cycle_id uuid not null references public.cycles(id) on delete restrict,
  target_type text not null check (target_type in ('product', 'creator')),
  target_id uuid not null,
  field_name text not null,
  original_score numeric(5,2),
  override_score numeric(5,2),
  reason text not null check (char_length(reason) >= 50),
  manager_id uuid not null references public.users(id) on delete restrict,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 14. Events
-- ----------------------------------------------------------------------------

create table public.event_attendees (
  id uuid primary key default uuid_generate_v4(),
  cycle_id uuid not null references public.cycles(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  status event_attendee_status not null default 'registered',
  registered_at timestamptz not null default now(),
  confirmed_at timestamptz,
  checked_in_at timestamptz,
  unique (cycle_id, user_id)
);

create table public.event_matches (
  id uuid primary key default uuid_generate_v4(),
  cycle_id uuid not null references public.cycles(id) on delete cascade,
  brand_id uuid not null references public.brands(id) on delete cascade,
  creator_id uuid not null references public.creators(id) on delete cascade,
  status event_match_status not null default 'proposed',
  created_by uuid references public.users(id),
  manager_note text,
  created_at timestamptz not null default now(),
  unique (cycle_id, brand_id, creator_id)
);

-- Backfill message_threads.match_id FK now that event_matches exists
alter table public.message_threads
  add constraint message_threads_match_fk
  foreign key (match_id) references public.event_matches(id) on delete set null;

-- ----------------------------------------------------------------------------
-- 15. Indexes
-- ----------------------------------------------------------------------------

-- Products
create index products_brand_status_idx on public.products (brand_id, status);
create index products_category_status_idx on public.products (category, status) where status = 'approved';
create index products_skin_concerns_gin on public.products using gin (skin_concerns);
create index products_certifications_gin on public.products using gin (certifications);
create index products_slug_trgm on public.products using gin (slug gin_trgm_ops);

-- Creators
create index creators_product_categories_gin on public.creators using gin (product_categories);
create index creators_sub_niches_gin on public.creators using gin (sub_niches);
create index creators_visibility_idx on public.creators (visibility_level) where application_status = 'approved';

-- Platform links
create index platform_links_creator_idx on public.platform_links (creator_id);

-- Featured content
create index featured_content_creator_order_idx on public.featured_content (creator_id, display_order);

-- Reactions
create index product_reactions_product_idx on public.product_reactions (product_id, created_at desc);
create index product_reactions_creator_idx on public.product_reactions (creator_id, created_at desc);
create index product_reactions_type_idx on public.product_reactions (product_id, type);

-- Brand-creator signals
create index brand_creator_signals_creator_idx on public.brand_creator_signals (creator_id, created_at desc);
create index brand_creator_signals_brand_idx on public.brand_creator_signals (brand_id, created_at desc);

-- AI audits
create index ai_audits_product_cycle_idx on public.ai_audits (product_id, cycle_id);

-- Scores
create index product_cycle_scores_cycle_idx on public.product_cycle_scores (cycle_id, composite_score desc);
create index creator_cycle_scores_cycle_idx on public.creator_cycle_scores (cycle_id, composite_score desc);

-- Deals
create index deals_brand_idx on public.deals (brand_id, status);
create index deals_creator_idx on public.deals (creator_id, status);
create index deals_cycle_idx on public.deals (cycle_id);

-- Messages
create index messages_thread_idx on public.messages (thread_id, sent_at desc);
create index messages_flagged_idx on public.messages (flagged_at) where flagged = true;

-- Affiliate
create index affiliate_events_deal_idx on public.affiliate_events (deal_id, created_at desc);
create index affiliate_events_payout_idx on public.affiliate_events (payout_id) where payout_id is not null;
create index affiliate_links_short_code_idx on public.affiliate_links (short_code) where active = true;

-- Payouts
create index payouts_creator_status_idx on public.payouts (creator_id, status);

-- Disputes
create index disputes_status_idx on public.disputes (status) where status != 'closed';

-- Manager actions
create index manager_actions_target_idx on public.manager_actions (target_type, target_id, created_at desc);

-- Event
create index event_attendees_cycle_status_idx on public.event_attendees (cycle_id, status);

-- ----------------------------------------------------------------------------
-- 16. updated_at triggers
-- ----------------------------------------------------------------------------

create or replace function public.set_updated_at() returns trigger as $$
begin
  NEW.updated_at = now();
  return NEW;
end;
$$ language plpgsql;

do $$
declare
  t text;
  tables text[] := array[
    'users', 'brands', 'creators', 'platform_links', 'products',
    'cycles', 'deals', 'deal_content', 'message_threads',
    'subscriptions', 'payouts', 'disputes'
  ];
begin
  foreach t in array tables loop
    execute format(
      'create trigger %I_set_updated_at before update on public.%I for each row execute function public.set_updated_at()',
      t, t
    );
  end loop;
end;
$$;

-- ----------------------------------------------------------------------------
-- 17. RLS enablement
-- ----------------------------------------------------------------------------
-- Policies are shipped in SPEC-004 under /supabase/rls/.
-- This migration enables RLS so that any table without policies fails closed.
-- Anonymous role gets zero access by default until policies are added.

alter table public.users enable row level security;
alter table public.brands enable row level security;
alter table public.creators enable row level security;
alter table public.platform_links enable row level security;
alter table public.featured_content enable row level security;
alter table public.products enable row level security;
alter table public.cycles enable row level security;
alter table public.ai_audits enable row level security;
alter table public.product_cycle_scores enable row level security;
alter table public.creator_cycle_scores enable row level security;
alter table public.product_reactions enable row level security;
alter table public.brand_creator_signals enable row level security;
alter table public.deals enable row level security;
alter table public.deal_content enable row level security;
alter table public.affiliate_links enable row level security;
alter table public.affiliate_events enable row level security;
alter table public.message_threads enable row level security;
alter table public.messages enable row level security;
alter table public.subscriptions enable row level security;
alter table public.payouts enable row level security;
alter table public.disputes enable row level security;
alter table public.manager_actions enable row level security;
alter table public.score_overrides enable row level security;
alter table public.event_attendees enable row level security;
alter table public.event_matches enable row level security;

-- ============================================================================
-- END OF MIGRATION 001
-- ============================================================================
-- Next migrations:
--   002_rls_policies.sql     — SPEC-004
--   003_seed_data.sql        — local dev seed
-- ============================================================================

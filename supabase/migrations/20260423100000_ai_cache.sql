create table public.ai_cache (
  id uuid primary key default gen_random_uuid(),
  cache_key text unique not null,
  value jsonb not null,
  created_at timestamptz default now(),
  expires_at timestamptz not null
);

create index idx_ai_cache_key on public.ai_cache (cache_key);
create index idx_ai_cache_expires on public.ai_cache (expires_at);

alter table public.ai_cache enable row level security;

create policy "ai_cache_service_only"
  on public.ai_cache
  for all
  using (false);

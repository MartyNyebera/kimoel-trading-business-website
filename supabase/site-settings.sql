-- ============================================================================
-- Site settings — editable homepage values (the "Our Projects" stats).
-- A simple key/value table so more editable values can be added later.
-- Run once in the Supabase SQL Editor.
-- ============================================================================

create table if not exists public.site_settings (
  key        text primary key,
  value      text not null default '',
  updated_at timestamptz not null default now()
);

-- Seed the three homepage stats with their current values.
insert into public.site_settings (key, value) values
  ('completed_projects', '500+'),
  ('cities_served', '50+'),
  ('years_experience', '15+')
on conflict (key) do nothing;

-- Row Level Security: everyone can read, only the admin can change.
alter table public.site_settings enable row level security;

drop policy if exists "site_settings_public_read" on public.site_settings;
create policy "site_settings_public_read"
  on public.site_settings for select
  to anon, authenticated
  using (true);

drop policy if exists "site_settings_auth_insert" on public.site_settings;
create policy "site_settings_auth_insert"
  on public.site_settings for insert
  to authenticated
  with check (true);

drop policy if exists "site_settings_auth_update" on public.site_settings;
create policy "site_settings_auth_update"
  on public.site_settings for update
  to authenticated
  using (true) with check (true);

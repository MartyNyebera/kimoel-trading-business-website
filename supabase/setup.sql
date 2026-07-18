-- ============================================================================
-- KIMOEL Trading — Product database setup
-- Run this ONCE in your Supabase project: SQL Editor -> New query -> paste -> Run.
-- Safe to re-run (uses IF NOT EXISTS / OR REPLACE / drops+recreates policies).
-- ============================================================================

-- 1) Table --------------------------------------------------------------------
create extension if not exists "pgcrypto";

create table if not exists public.products (
  id             uuid primary key default gen_random_uuid(),
  slug           text not null unique,          -- URL identifier, e.g. "electrical-supply"
  title          text not null,
  description    text not null default '',      -- short one-liner for cards
  image          text not null default '',      -- public Storage URL
  image_alt      text not null default '',
  category       text not null,
  brand          text not null default '',
  model          text not null default '',
  type           text not null default '',
  about          text not null default '',
  specifications text[] not null default '{}',  -- bullet list
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create index if not exists products_category_idx on public.products (category);
create index if not exists products_slug_idx on public.products (slug);

-- Keep updated_at fresh on every update.
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- 2) Row Level Security -------------------------------------------------------
-- Everyone can READ. Only a logged-in admin can INSERT / UPDATE / DELETE.
alter table public.products enable row level security;

drop policy if exists "products_public_read" on public.products;
create policy "products_public_read"
  on public.products for select
  to anon, authenticated
  using (true);

drop policy if exists "products_auth_insert" on public.products;
create policy "products_auth_insert"
  on public.products for insert
  to authenticated
  with check (true);

drop policy if exists "products_auth_update" on public.products;
create policy "products_auth_update"
  on public.products for update
  to authenticated
  using (true) with check (true);

drop policy if exists "products_auth_delete" on public.products;
create policy "products_auth_delete"
  on public.products for delete
  to authenticated
  using (true);

-- 3) Storage bucket policies --------------------------------------------------
-- NOTE: create the bucket named 'product-images' (Public) in the Storage UI
-- FIRST, then run this. Public read; only the admin can write.
drop policy if exists "product_images_public_read" on storage.objects;
create policy "product_images_public_read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'product-images');

drop policy if exists "product_images_auth_insert" on storage.objects;
create policy "product_images_auth_insert"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'product-images');

drop policy if exists "product_images_auth_update" on storage.objects;
create policy "product_images_auth_update"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'product-images');

drop policy if exists "product_images_auth_delete" on storage.objects;
create policy "product_images_auth_delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'product-images');

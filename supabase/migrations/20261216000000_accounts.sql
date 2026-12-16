-- Accounts for Email Designer: each signed-in user keeps their own
-- drafts, saved templates and brand kit, plus the images they upload.
--
-- Run once in the Supabase SQL editor (or with `supabase db push`).
-- Row level security is on for every table: a user can only ever read or
-- change their own rows, whatever the browser sends.

-- ───────────────────────────── drafts ─────────────────────────────
-- One row per email being worked on. `data` is the whole EmailDoc.
create table if not exists public.emails (
  user_id    uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  id         text        not null,
  name       text        not null default '',
  data       jsonb       not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

-- ───────────────────────── saved templates ─────────────────────────
-- Emails a user saved to start new ones from. `data` is a SavedTemplate.
create table if not exists public.saved_templates (
  user_id    uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  id         text        not null,
  name       text        not null default '',
  data       jsonb       not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

-- ──────────────────────────── brand kit ────────────────────────────
create table if not exists public.brand_kits (
  user_id    uuid        primary key default auth.uid() references auth.users (id) on delete cascade,
  data       jsonb       not null,
  updated_at timestamptz not null default now()
);

create index if not exists emails_recent on public.emails (user_id, updated_at desc);
create index if not exists saved_templates_recent on public.saved_templates (user_id, updated_at desc);

alter table public.emails enable row level security;
alter table public.saved_templates enable row level security;
alter table public.brand_kits enable row level security;

-- Same four rules on each table: own rows only.
do $$
declare t text;
begin
  foreach t in array array['emails', 'saved_templates', 'brand_kits'] loop
    execute format('drop policy if exists "own rows: select" on public.%I', t);
    execute format('drop policy if exists "own rows: insert" on public.%I', t);
    execute format('drop policy if exists "own rows: update" on public.%I', t);
    execute format('drop policy if exists "own rows: delete" on public.%I', t);
    execute format('create policy "own rows: select" on public.%I for select to authenticated using ((select auth.uid()) = user_id)', t);
    execute format('create policy "own rows: insert" on public.%I for insert to authenticated with check ((select auth.uid()) = user_id)', t);
    execute format('create policy "own rows: update" on public.%I for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)', t);
    execute format('create policy "own rows: delete" on public.%I for delete to authenticated using ((select auth.uid()) = user_id)', t);
  end loop;
end $$;

-- ───────────────────────────── images ─────────────────────────────
-- Uploaded photos and logos. The bucket is public because the images end
-- up in sent emails, which recipients open without signing in. Files live
-- under "<user id>/", and only that user can add or remove them.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('email-images', 'email-images', true, 10485760, array['image/png', 'image/jpeg', 'image/gif', 'image/webp', 'image/svg+xml'])
on conflict (id) do nothing;

drop policy if exists "email images: upload own" on storage.objects;
drop policy if exists "email images: delete own" on storage.objects;

create policy "email images: upload own" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'email-images' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "email images: delete own" on storage.objects
  for delete to authenticated
  using (bucket_id = 'email-images' and (storage.foldername(name))[1] = (select auth.uid())::text);

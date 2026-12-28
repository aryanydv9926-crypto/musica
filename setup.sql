-- Run once in Supabase SQL Editor
create table if not exists public.takes (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  name text not null,
  instrument text,
  seconds int,
  created_at timestamptz default now()
);
alter table public.takes add column if not exists audio_path text;
alter table public.takes enable row level security;
grant select, insert, update, delete on public.takes to authenticated;
drop policy if exists "own takes" on public.takes;
create policy "own takes" on public.takes for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Private bucket for the audio: each user can only use their own folder
insert into storage.buckets (id, name, public) values ('takes', 'takes', false)
  on conflict (id) do nothing;
drop policy if exists "own audio" on storage.objects;
create policy "own audio" on storage.objects for all to authenticated
  using (bucket_id = 'takes' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'takes' and (storage.foldername(name))[1] = auth.uid()::text);

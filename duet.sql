-- Run once in Supabase SQL Editor
-- Public bucket: anyone with a file's link can open it. Only the owner can add, list or delete.
insert into storage.buckets (id, name, public) values ('duets', 'duets', true)
  on conflict (id) do nothing;
drop policy if exists "own duets" on storage.objects;
create policy "own duets" on storage.objects for all to authenticated
  using (bucket_id = 'duets' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'duets' and (storage.foldername(name))[1] = auth.uid()::text);

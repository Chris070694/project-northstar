-- Tagebuch und Pencil-Notizen überschreiben ihre Dateien beim Speichern (upsert).
-- Dafür braucht storage.objects eine UPDATE-Regel – vorher gab es nur INSERT,
-- SELECT und DELETE, darum: "new row violates row-level security policy".
-- Nur im eigenen Ordner (<user_id>/...).
drop policy if exists "northstar media update own" on storage.objects;
create policy "northstar media update own"
  on storage.objects
  for update
  using (bucket_id = 'northstar-media' and (storage.foldername(name))[1] = (auth.uid())::text)
  with check (bucket_id = 'northstar-media' and (storage.foldername(name))[1] = (auth.uid())::text);

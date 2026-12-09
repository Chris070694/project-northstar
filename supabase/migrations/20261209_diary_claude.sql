-- Tagebuch: "An Claude schicken"
-- Nur Seiten, die Christian selbst abschickt, bekommen hier den getippten Text.
alter table public.diary_pages
  add column if not exists claude_text text,
  add column if not exists claude_shared_at timestamptz;

select pg_notify('pgrst', 'reload schema');

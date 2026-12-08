-- CPRB Tagebuch v1
-- Eine Seite pro Tag. Die Zeichnung (Striche, Texte, Bilder) liegt als JSON im
-- Bucket northstar-media unter <user_id>/diary/<tag>/, hier nur die Pfade.

create table if not exists public.diary_pages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  day date not null,
  drawing_path text,
  image_path text,
  paper_style text not null default 'lined',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists diary_pages_user_day_idx
  on public.diary_pages(user_id, day);

alter table public.diary_pages enable row level security;

drop policy if exists "Users manage their own diary pages" on public.diary_pages;
create policy "Users manage their own diary pages"
  on public.diary_pages
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Erinnerung: standardmäßig an, 18:30. Kommt nur, wenn heute noch keine Seite existiert.
alter table public.reminder_settings
  add column if not exists diary_enabled boolean not null default true,
  add column if not exists diary_time time not null default '18:30';

select pg_notify('pgrst', 'reload schema');

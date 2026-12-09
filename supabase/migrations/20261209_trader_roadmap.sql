-- Trader-Weg: Welt-Karte auf der Ziele-Seite. Eine Zeile pro Nutzer, Fortschritt als JSON.
create table if not exists public.trader_roadmap (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  state jsonb not null default '{"tasks": {}}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.trader_roadmap enable row level security;

drop policy if exists "Users manage their own trader roadmap" on public.trader_roadmap;
create policy "Users manage their own trader roadmap"
  on public.trader_roadmap
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

select pg_notify('pgrst', 'reload schema');

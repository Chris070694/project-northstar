-- Private Trader-DNA: eine Zeile pro Owner/Admin.
-- Die persoenlichen Werte stehen NICHT in dieser Datei.
-- Nach dem Einspielen importiert der Owner sie einmal in der App
-- oder per eigenem SQL, das nicht committed wird.
-- Additiv: bestehende Tabellen und Zeilen bleiben unberuehrt.

create table if not exists public.trader_dna_private (
  user_id uuid primary key references auth.users (id) on delete cascade,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.trader_dna_private is
  'Persoenliche Trader-DNA. Nur das eigene Admin-Konto darf die Zeile lesen und schreiben.';

alter table public.trader_dna_private enable row level security;
alter table public.trader_dna_private force row level security;

revoke all on public.trader_dna_private from anon;
revoke all on public.trader_dna_private from public;
grant select, insert, update, delete on public.trader_dna_private to authenticated;

drop policy if exists "Eigene private Trader-DNA" on public.trader_dna_private;
create policy "Eigene private Trader-DNA"
  on public.trader_dna_private
  for all
  to authenticated
  using (
    user_id = (select auth.uid())
    and public.is_admin()
  )
  with check (
    user_id = (select auth.uid())
    and public.is_admin()
  );

select pg_notify('pgrst', 'reload schema');

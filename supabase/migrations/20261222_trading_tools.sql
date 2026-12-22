-- Risiko-Rechner, Pre-Trade-Checkliste und Tilt-Bremse: eine Zeile pro Konto.
-- Additiv: nur eine neue Tabelle, bestehende Tabellen und Zeilen bleiben unberuehrt.
-- Ohne diese Migration speichert die App im Browser (modules/risktools.js).
--
-- Eigene Tabelle statt Spalten auf profiles: Profile darf auch der Admin lesen,
-- Kontogroesse und Risiko gehen aber nur den Nutzer selbst etwas an.

create table if not exists public.trading_tools (
  user_id uuid primary key references auth.users (id) on delete cascade,
  risk_calc jsonb not null default '{}'::jsonb,
  checklist jsonb not null default '{}'::jsonb,
  tilt jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.trading_tools is
  'Risiko-Rechner, Pre-Trade-Checkliste und Tilt-Bremse. Jeder Nutzer sieht nur seine eigene Zeile.';

alter table public.trading_tools enable row level security;

revoke all on public.trading_tools from anon;
grant select, insert, update, delete on public.trading_tools to authenticated;

drop policy if exists "Eigene Trading-Werkzeuge" on public.trading_tools;
create policy "Eigene Trading-Werkzeuge"
  on public.trading_tools
  for all
  to authenticated
  using (user_id = (select auth.uid()) and public.is_approved())
  with check (user_id = (select auth.uid()) and public.is_approved());

select pg_notify('pgrst', 'reload schema');

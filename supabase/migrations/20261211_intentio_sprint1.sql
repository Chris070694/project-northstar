-- Intentio Sprint 1. Einmal im Supabase-SQL-Editor ausführen.
-- Additiv und wiederholbar. Die App schreibt nicht selbst in die Live-Datenbank.
--
-- trades.session ist schon text (US-Cash, Pre-Market, Andere, alte Werte wie
-- London). Asia kommt nur als Option im Formular dazu. Kein Check, sonst
-- würden alte Einträge ungültig.

alter table public.trades add column if not exists method text not null default 'neutral';
alter table public.trades drop constraint if exists trades_method_check;
alter table public.trades add constraint trades_method_check
  check (method in ('tom', 'fabio', 'intentio', 'neutral'));

alter table public.trades add column if not exists intentio jsonb not null default '{}'::jsonb;

-- Wird im Cockpit gelesen, fehlte bisher als Spalte und im Formular.
alter table public.trading_settings add column if not exists max_stops_per_day int not null default 2;

alter table public.trading_settings add column if not exists intentio_stage smallint not null default 1;
alter table public.trading_settings drop constraint if exists trading_settings_intentio_stage_check;
alter table public.trading_settings add constraint trading_settings_intentio_stage_check
  check (intentio_stage in (1, 2));

alter table public.trading_settings add column if not exists intentio_risk_usd numeric not null default 50;

alter table public.trading_settings add column if not exists intentio_account text not null default '50k';
alter table public.trading_settings drop constraint if exists trading_settings_intentio_account_check;
alter table public.trading_settings add constraint trading_settings_intentio_account_check
  check (intentio_account in ('25k', '50k'));

-- Tageskarte für spätere Intentio-Felder. Das Gate im Cockpit speichert die
-- schnellen Toggles lokal, die Tabelle ist damit schon angelegt.
create table if not exists public.intentio_days (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null,
  session text not null default 'ny' check (session in ('ny', 'asia')),
  bank_holiday boolean not null default false,
  friday_news boolean not null default false,
  vix numeric,
  gate_status text check (gate_status in ('trade', 'no_trade', 'wait')),
  gate_reason text,
  levels jsonb not null default '[]'::jsonb,
  net_drift jsonb not null default '{}'::jsonb,
  gamma jsonb not null default '{}'::jsonb,
  review text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, day, session)
);

alter table public.intentio_days enable row level security;
drop policy if exists "own intentio days" on public.intentio_days;
create policy "own intentio days" on public.intentio_days
  for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

select pg_notify('pgrst', 'reload schema');

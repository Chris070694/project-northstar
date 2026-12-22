-- Trader-Typ-Test: Antworten und Zeitpunkt, eine Zeile pro Konto.
-- Additiv: nur eine neue Spalte auf trading_tools. Bestehende Zeilen bleiben.
-- Die RLS der Tabelle gilt weiter: user_id = auth.uid() und is_approved().
-- Bewusst nicht auf profiles, denn Profile darf auch der Admin lesen.
-- Ohne diese Migration speichert die App im Browser (modules/tradertype.js).

alter table public.trading_tools
  add column if not exists trader_type jsonb not null default '{}'::jsonb;

comment on column public.trading_tools.trader_type is
  'Trader-Typ-Test: Antworten und Zeitpunkt. Typ, Fallen und Regeln rechnet die App daraus.';

select pg_notify('pgrst', 'reload schema');

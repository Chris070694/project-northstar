-- Startseiten-Module pro Konto.
-- Additiv: nur eine neue Spalte auf profiles. Bestehende Zeilen bleiben.
-- Leer heisst: Vorlage aus Level und aktiven Bereichen.
-- Nach dem Ausfuehren: notify, damit PostgREST die neue Spalte kennt.

alter table public.profiles
  add column if not exists home_layout jsonb;

comment on column public.profiles.home_layout is
  'Startseite: Reihenfolge und Sichtbarkeit der Module. Leer heisst: Vorlage aus dem Level.';

select pg_notify('pgrst', 'reload schema');

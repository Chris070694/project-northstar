-- Personalisierung und 0-bis-Master-Lernpfad.
-- Additiv: nur neue Spalten auf profiles. Bestehende Zeilen bleiben.
-- Admin (Chris) startet als Profi mit allen Bereichen und ohne Onboarding.
-- Nach dem Ausfuehren: notify, damit PostgREST die neuen Spalten kennt.

alter table public.profiles
  add column if not exists experience_level text;

alter table public.profiles
  add column if not exists active_areas jsonb;

alter table public.profiles
  add column if not exists onboarding_done boolean not null default false;

alter table public.profiles
  add column if not exists learn_unlock_all boolean not null default false;

alter table public.profiles
  add column if not exists learn_path jsonb not null default '{}'::jsonb;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'profiles_experience_level_check'
      and conrelid = 'public.profiles'::regclass
  ) then
    alter table public.profiles
      add constraint profiles_experience_level_check
      check (
        experience_level is null
        or experience_level in ('anfaenger', 'fortgeschritten', 'profi')
      );
  end if;
end $$;

comment on column public.profiles.experience_level is
  'anfaenger, fortgeschritten oder profi. Leer heisst: Onboarding steht noch aus.';

comment on column public.profiles.active_areas is
  'Aktive Bereiche: trading, body, focus. Leer heisst: Vorgaben aus dem Level.';

comment on column public.profiles.onboarding_done is
  'Erst-Login-Onboarding abgeschlossen. Admin wird hier auf true gesetzt.';

comment on column public.profiles.learn_unlock_all is
  'Alle Lernstufen frei, unabhaengig vom Level.';

comment on column public.profiles.learn_path is
  'Checkpoint- und Besuchsstand des 0-bis-Master-Pfads, eine Zeile pro Nutzer.';

/* Chris / Admin: voller Zugriff, kein Onboarding, keine versteckten Tabs. */
update public.profiles
set
  experience_level = coalesce(experience_level, 'profi'),
  active_areas = coalesce(active_areas, '["trading","body","focus"]'::jsonb),
  onboarding_done = true,
  learn_unlock_all = true
where is_admin = true;

select pg_notify('pgrst', 'reload schema');

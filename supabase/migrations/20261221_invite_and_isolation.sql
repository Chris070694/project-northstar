-- Einladungen, Profile und eine Freigabe-Sperre fuer alle Nutzerdaten.
-- Additiv: nichts wird geloescht. Bestehende Zeilen von Chris bleiben.
-- Nach dem Ausfuehren: notify, damit PostgREST die neuen Tabellen kennt.

create table if not exists public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default '',
  email text not null default '',
  is_admin boolean not null default false,
  approved boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.invite_codes (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  created_by uuid references auth.users (id) on delete set null,
  note text not null default '',
  created_at timestamptz not null default now(),
  revoked_at timestamptz,
  redeemed_by uuid references auth.users (id) on delete set null,
  redeemed_at timestamptz,
  redeemed_email text not null default ''
);

create index if not exists invite_codes_created_idx
  on public.invite_codes (created_at desc);

comment on table public.profiles is
  'Freigabe und Anzeigename. approved kommt nur ueber einen gueltigen Einladungscode oder als bestehendes Konto beim Einspielen dieser Migration.';

comment on table public.invite_codes is
  'Einmal-Codes. Nur der Admin legt sie an und sieht, wer sie eingeloest hat.';

/* Bestehende Konten bleiben nutzbar. Das aelteste Konto (Chris) wird Admin.
   Spaeter angelegte Konten laufen ueber den Trigger und brauchen einen Code. */
insert into public.profiles (user_id, display_name, email, is_admin, approved)
select
  u.id,
  coalesce(
    nullif(trim(u.raw_user_meta_data ->> 'display_name'), ''),
    case when u.id = first_user.id then 'Christian' else '' end
  ),
  coalesce(u.email, ''),
  u.id = first_user.id,
  true
from auth.users u
cross join (
  select id
  from auth.users
  order by created_at asc, id asc
  limit 1
) as first_user
on conflict (user_id) do nothing;

create or replace function public.is_approved()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where user_id = (select auth.uid())
      and approved
  );
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where user_id = (select auth.uid())
      and is_admin
      and approved
  );
$$;

revoke all on function public.is_approved() from public;
revoke all on function public.is_admin() from public;
grant execute on function public.is_approved() to authenticated;
grant execute on function public.is_admin() to authenticated;

/* Anzeigename darf der Nutzer selbst aendern. Admin-Flag und Freigabe nicht. */
create or replace function public.protect_profile_flags()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'UPDATE' and not (
    public.is_admin() and (select auth.uid()) is distinct from old.user_id
  ) then
    new.is_admin := old.is_admin;
    new.approved := old.approved;
    new.user_id := old.user_id;
    new.email := old.email;
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_protect_flags on public.profiles;
create trigger profiles_protect_flags
  before update on public.profiles
  for each row execute function public.protect_profile_flags();

create or replace function public.normalize_invite_code(raw text)
returns text
language sql
immutable
as $$
  select upper(regexp_replace(coalesce(raw, ''), '[^A-Za-z0-9]', '', 'g'));
$$;

create or replace function public.make_invite_code()
returns text
language plpgsql
volatile
set search_path = public
as $$
declare
  alphabet text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  hex text := replace(gen_random_uuid()::text, '-', '');
  out text := '';
  i int;
  n int;
begin
  for i in 1..8 loop
    n := get_byte(decode(substr(hex, i * 2 - 1, 2), 'hex'), 0);
    out := out || substr(alphabet, 1 + (n % length(alphabet)), 1);
    if i = 4 then
      out := out || '-';
    end if;
  end loop;
  return out;
end;
$$;

create or replace function public.invite_status(raw_code text)
returns text
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  normalized text := public.normalize_invite_code(raw_code);
  row public.invite_codes;
begin
  if normalized = '' then
    return 'invalid';
  end if;
  select * into row
  from public.invite_codes
  where public.normalize_invite_code(invite_codes.code) = normalized
  limit 1;
  if not found or row.revoked_at is not null or row.redeemed_at is not null then
    return 'invalid';
  end if;
  return 'ok';
end;
$$;

revoke all on function public.invite_status(text) from public;
grant execute on function public.invite_status(text) to anon, authenticated;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  normalized text := public.normalize_invite_code(new.raw_user_meta_data ->> 'invite_code');
  display text := left(trim(coalesce(new.raw_user_meta_data ->> 'display_name', '')), 80);
  invite public.invite_codes;
begin
  /* Ganz leeres Projekt: das erste Konto wird Admin, ohne Code.
     Sobald ein Profil existiert (nach dieser Migration immer), gilt die Einladung. */
  if not exists (select 1 from public.profiles)
     and (select count(*) from auth.users) = 1 then
    insert into public.profiles (user_id, display_name, email, is_admin, approved)
    values (
      new.id,
      coalesce(nullif(display, ''), 'Christian'),
      coalesce(new.email, ''),
      true,
      true
    );
    return new;
  end if;

  if normalized = '' then
    raise exception 'Einladungscode fehlt';
  end if;

  select * into invite
  from public.invite_codes
  where public.normalize_invite_code(invite_codes.code) = normalized
  for update;

  if not found or invite.revoked_at is not null or invite.redeemed_at is not null then
    raise exception 'Einladungscode ist ungültig';
  end if;

  insert into public.profiles (user_id, display_name, email, is_admin, approved)
  values (new.id, display, coalesce(new.email, ''), false, true);

  update public.invite_codes
  set redeemed_by = new.id,
      redeemed_at = now(),
      redeemed_email = coalesce(new.email, '')
  where id = invite.id;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

/* Falls die Migration ein bestehendes Konto nicht erwischt hat und noch
   niemand Admin ist, wird das angemeldete Konto Admin. Sonst keine Freigabe. */
create or replace function public.ensure_profile()
returns public.profiles
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  row public.profiles;
  mail text;
  name text;
begin
  if uid is null then
    return null;
  end if;

  select * into row from public.profiles where user_id = uid;
  if found then
    return row;
  end if;

  select u.email,
         coalesce(nullif(trim(u.raw_user_meta_data ->> 'display_name'), ''), '')
    into mail, name
  from auth.users u
  where u.id = uid;

  if not exists (select 1 from public.profiles where is_admin) then
    insert into public.profiles (user_id, display_name, email, is_admin, approved)
    values (uid, coalesce(nullif(name, ''), 'Christian'), coalesce(mail, ''), true, true)
    returning * into row;
    return row;
  end if;

  return null;
end;
$$;

revoke all on function public.ensure_profile() from public;
grant execute on function public.ensure_profile() to authenticated;

create or replace function public.create_invite_code(note text default '')
returns public.invite_codes
language plpgsql
security definer
set search_path = public
as $$
declare
  row public.invite_codes;
  fresh text;
  attempt int := 0;
begin
  if not public.is_admin() then
    raise exception 'Nur der Admin darf Einladungen anlegen';
  end if;

  loop
    attempt := attempt + 1;
    fresh := public.make_invite_code();
    begin
      insert into public.invite_codes (code, created_by, note)
      values (fresh, auth.uid(), left(trim(coalesce(note, '')), 80))
      returning * into row;
      return row;
    exception
      when unique_violation then
        if attempt >= 5 then
          raise;
        end if;
    end;
  end loop;
end;
$$;

create or replace function public.revoke_invite_code(invite_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Nur der Admin darf Einladungen widerrufen';
  end if;
  update public.invite_codes
  set revoked_at = now()
  where id = invite_id
    and redeemed_at is null
    and revoked_at is null;
end;
$$;

revoke all on function public.create_invite_code(text) from public;
revoke all on function public.revoke_invite_code(uuid) from public;
grant execute on function public.create_invite_code(text) to authenticated;
grant execute on function public.revoke_invite_code(uuid) to authenticated;

alter table public.profiles enable row level security;
alter table public.invite_codes enable row level security;

drop policy if exists "Profil lesen" on public.profiles;
create policy "Profil lesen"
  on public.profiles
  for select
  to authenticated
  using (user_id = (select auth.uid()) or public.is_admin());

drop policy if exists "Profilname aendern" on public.profiles;
create policy "Profilname aendern"
  on public.profiles
  for update
  to authenticated
  using (user_id = (select auth.uid()) or public.is_admin())
  with check (user_id = (select auth.uid()) or public.is_admin());

drop policy if exists "Admin liest Einladungen" on public.invite_codes;
create policy "Admin liest Einladungen"
  on public.invite_codes
  for select
  to authenticated
  using (public.is_admin());

/* trades wurde ausserhalb der Repo-Migrationen angelegt. RLS hier nachziehen,
   falls sie noch fehlt. Eine bestehende strengere Policy bleibt zusaetzlich aktiv. */
do $$
begin
  if to_regclass('public.trades') is not null then
    execute 'alter table public.trades enable row level security';
    execute 'drop policy if exists "Users manage their own trades" on public.trades';
    execute $policy$
      create policy "Users manage their own trades"
        on public.trades
        for all
        to authenticated
        using ((select auth.uid()) = user_id)
        with check ((select auth.uid()) = user_id)
    $policy$;
  end if;
end $$;

/* Zusaetzlich zu auth.uid() = user_id: ohne freigeschaltetes Profil keine Zeile.
   RESTRICTIVE wird mit den bestehenden Policies UND-verknuepft. */
do $$
declare
  t text;
begin
  foreach t in array array[
    'daily_focus',
    'daily_tasks',
    'vision_goals',
    'notes',
    'fitness_exercises',
    'fitness_plans',
    'fitness_plan_exercises',
    'fitness_sessions',
    'fitness_session_exercises',
    'fitness_set_logs',
    'recurring_tasks',
    'recurring_task_skips',
    'reminder_settings',
    'push_subscriptions',
    'library_books',
    'trading_settings',
    'trades',
    'academy_notes',
    'calendar_events',
    'weekly_reviews',
    'hydration_settings',
    'hydration_days',
    'funded_accounts',
    'funded_phases',
    'funded_payouts',
    'gym_bag_items',
    'habits',
    'habit_entries',
    'work_entries',
    'work_targets',
    'orderflow_progress',
    'diary_pages',
    'trader_roadmap',
    'intentio_days'
  ]
  loop
    if to_regclass('public.' || t) is null then
      continue;
    end if;
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "nur freigeschaltete nutzer" on public.%I', t);
    execute format(
      'create policy "nur freigeschaltete nutzer" on public.%I as restrictive for all to authenticated using (public.is_approved()) with check (public.is_approved())',
      t
    );
  end loop;
end $$;

/* Sichten laufen mit den Rechten des Aufrufers, damit die RLS der Tabellen gilt. */
do $$
declare
  v text;
begin
  foreach v in array array['fitness_progress_v', 'fitness_session_volume_v']
  loop
    if exists (
      select 1 from pg_class c
      join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'public' and c.relname = v and c.relkind = 'v'
    ) then
      execute format('alter view public.%I set (security_invoker = true)', v);
    end if;
  end loop;
end $$;

/* northstar-media hatte in den Migrationen keinen Ordner-Schutz.
   Pfade liegen unter <user_id>/... — genau das erzwingt die Policy. */
drop policy if exists "Users read their own media" on storage.objects;
create policy "Users read their own media"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'northstar-media'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
    and public.is_approved()
  );

drop policy if exists "Users upload their own media" on storage.objects;
create policy "Users upload their own media"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'northstar-media'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
    and public.is_approved()
  );

drop policy if exists "Users update their own media" on storage.objects;
create policy "Users update their own media"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'northstar-media'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
    and public.is_approved()
  )
  with check (
    bucket_id = 'northstar-media'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
    and public.is_approved()
  );

drop policy if exists "Users delete their own media" on storage.objects;
create policy "Users delete their own media"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'northstar-media'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
    and public.is_approved()
  );

/* Bibliothek hat schon eigene Policies. Zusaetzlich: nur freigeschaltete Konten. */
drop policy if exists "Storage nur freigeschaltete Konten" on storage.objects;
create policy "Storage nur freigeschaltete Konten"
  on storage.objects
  as restrictive
  for all
  to authenticated
  using (
    bucket_id not in ('northstar-media', 'northstar-library')
    or public.is_approved()
  )
  with check (
    bucket_id not in ('northstar-media', 'northstar-library')
    or public.is_approved()
  );

select pg_notify('pgrst', 'reload schema');

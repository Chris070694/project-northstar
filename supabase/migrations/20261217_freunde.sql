/* Freunde einladen, Anzeigename, neutrale Sollzeiten, eigene Trader-DNA,
   Storage-Policies. Bestehende Zeilen von Christian bleiben unverändert.
   Neue Konten bekommen leere Sollzeiten (0 Minuten), nicht die Frühschicht. */

create table if not exists public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default '',
  is_owner boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "profiles eigene lesen" on public.profiles;
create policy "profiles eigene lesen" on public.profiles
  for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "profiles eigenen namen aendern" on public.profiles;
create policy "profiles eigenen namen aendern" on public.profiles
  for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create or replace function public.protect_profile_owner()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if tg_op = 'UPDATE' and new.is_owner is distinct from old.is_owner
     and current_user not in ('postgres', 'supabase_admin') then
    raise exception 'Der Konto-Status kann hier nicht geändert werden.';
  end if;
  new.display_name := left(btrim(coalesce(new.display_name, '')), 40);
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists protect_profile_owner on public.profiles;
create trigger protect_profile_owner
  before update on public.profiles
  for each row execute function public.protect_profile_owner();

/* Das älteste Konto ist der Besitzer (das bestehende Konto). Sein Anzeigename
   wird nur gesetzt, wenn noch keiner da ist — eine spätere Änderung bleibt. */
insert into public.profiles (user_id, display_name, is_owner)
select u.id,
       case
         when u.id = first.id then coalesce(nullif(btrim(u.raw_user_meta_data->>'display_name'), ''), 'Christian')
         else coalesce(nullif(btrim(u.raw_user_meta_data->>'display_name'), ''), '')
       end,
       u.id = first.id
from auth.users u
cross join (select id from auth.users order by created_at asc limit 1) first
on conflict (user_id) do update
set is_owner = profiles.is_owner or excluded.is_owner,
    display_name = case
      when btrim(profiles.display_name) = '' then excluded.display_name
      else profiles.display_name
    end;

create or replace function public.is_account_owner()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where user_id = auth.uid() and is_owner
  );
$$;

revoke all on function public.is_account_owner() from public;
grant execute on function public.is_account_owner() to authenticated;

create table if not exists public.invites (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (char_length(code) between 6 and 32),
  email text,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '90 days'),
  used_at timestamptz,
  used_by uuid references auth.users (id) on delete set null
);

create index if not exists invites_code_idx on public.invites (code);

alter table public.invites enable row level security;

drop policy if exists "invites besitzer lesen" on public.invites;
create policy "invites besitzer lesen" on public.invites
  for select to authenticated
  using (created_by = auth.uid() and public.is_account_owner());

drop policy if exists "invites besitzer anlegen" on public.invites;
create policy "invites besitzer anlegen" on public.invites
  for insert to authenticated
  with check (created_by = auth.uid() and public.is_account_owner());

drop policy if exists "invites unbenutzte loeschen" on public.invites;
create policy "invites unbenutzte loeschen" on public.invites
  for delete to authenticated
  using (created_by = auth.uid() and used_at is null and public.is_account_owner());

/* Blockiert signUp ohne gültigen Code. Dashboard-Einladungen (invited_at)
   und das allererste Konto einer leeren Datenbank bleiben erlaubt.
   Der anonyme Schlüssel kann das nicht umgehen: jeder Insert landet hier. */
create or replace function public.enforce_invite_signup()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  invite_code text;
  invite_row public.invites%rowtype;
begin
  if new.invited_at is not null then
    return new;
  end if;

  if (select count(*) from auth.users) = 0 then
    return new;
  end if;

  invite_code := upper(btrim(coalesce(new.raw_user_meta_data->>'invite_code', '')));
  if invite_code = '' then
    raise exception 'Einladungscode fehlt';
  end if;

  select * into invite_row
  from public.invites
  where upper(code) = invite_code
    and used_at is null
    and expires_at > now()
  for update;

  if not found then
    raise exception 'Einladungscode ungültig oder schon benutzt';
  end if;

  if invite_row.email is not null and btrim(invite_row.email) <> ''
     and lower(btrim(invite_row.email)) <> lower(btrim(coalesce(new.email, ''))) then
    raise exception 'Einladungscode gilt für eine andere E-Mail-Adresse';
  end if;

  update public.invites
  set used_at = now(), used_by = new.id
  where id = invite_row.id;

  return new;
end;
$$;

revoke all on function public.enforce_invite_signup() from public, anon, authenticated;

drop trigger if exists enforce_invite_signup on auth.users;
create trigger enforce_invite_signup
  before insert on auth.users
  for each row execute function public.enforce_invite_signup();

/* Profil und neutrale Sollzeiten für jedes neue Konto. 0 Minuten, Beginn 09:00.
   Bestehende Zeilen werden nicht überschrieben. */
create or replace function public.prepare_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  display text;
begin
  display := left(btrim(coalesce(new.raw_user_meta_data->>'display_name', '')), 40);
  insert into public.profiles (user_id, display_name, is_owner)
  values (new.id, display, false)
  on conflict (user_id) do nothing;

  insert into public.work_targets (user_id, weekday, net_minutes, start_time, break_minutes)
  select new.id, d.weekday, 0, time '09:00', 0
  from (values (0), (1), (2), (3), (4), (5), (6)) as d(weekday)
  on conflict (user_id, weekday) do nothing;

  return new;
end;
$$;

revoke all on function public.prepare_new_user() from public, anon, authenticated;

drop trigger if exists prepare_new_user on auth.users;
create trigger prepare_new_user
  after insert on auth.users
  for each row execute function public.prepare_new_user();

alter table public.work_targets alter column start_time set default time '09:00';

insert into public.work_targets (user_id, weekday, net_minutes, start_time, break_minutes)
select u.id, d.weekday, 0, time '09:00', 0
from auth.users u
cross join (values (0), (1), (2), (3), (4), (5), (6)) as d(weekday)
on conflict (user_id, weekday) do nothing;

create table if not exists public.trader_dna_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  cards_html text not null default '',
  plan_html text not null default '',
  sources_html text not null default '',
  updated_at timestamptz not null default now()
);

alter table public.trader_dna_profiles enable row level security;

drop policy if exists "trader_dna eigene zeile" on public.trader_dna_profiles;
create policy "trader_dna eigene zeile" on public.trader_dna_profiles
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

insert into public.trader_dna_profiles (user_id, cards_html, plan_html, sources_html)
select id, $dna_cards$
<article class="card tdna-section" id="tdna-fazit"><h2>Kurzfazit</h2><div class="tdna-callout"><span class="tdna-kicker">Replay-Hypothese</span><b>Hypothese für deine Replay-Testphase</b><p>Nach Toms eigenem Farbbeispiel passt dein Profil (Koralle, Grün und Türkis vorne) am ehesten zum ruhigen, geduldigen Swing-Typ, der auf Bestätigung wartet. Für dein Intraday-Setup auf NQ/MNQ heißt das: wenige, gut geplante Trades, die den Tages- und Wochenkontext mitnehmen, und als konkretes Handwerk vor allem Counter-Trades an den Rändern einer Balance. Schnelles Scalping und Ausbrüche jagen passen laut Tom eher nicht zu dir. Ob das stimmt, entscheidet dein Replay-Tracker unten.</p></div><p class="tdna-note">Belegt sind die Zahlen aus deiner Awareness-Analyse und das, was Tom im Buch und im Video sagt. Alles, was daraus für dich als Trader folgt, ist eine Ableitung und als solche gekennzeichnet.</p></article><article class="card tdna-section" id="tdna-profil"><h2>Dein Awareness-Profil (28.08.2026)</h2><p class="tdna-caption">Punkte und Anteile aus den Diagrammen auf Seite 4 und 7 deiner Bewusstseinsanalyse</p><div class="tdna-chart" role="img" aria-label="Ausdruck und Widerstand je Farbe in Punkten"><div class="tdna-chart-legend"><span>Widerstand (links)</span><span>Ausdruck (rechts)</span></div><div class="tdna-meter"><div class="tdna-meter-top"><b><i class="tdna-swatch tdna-swatch-koralle" aria-hidden="true"></i>Koralle</b><span>Widerstand −28</span><span>Ausdruck 47</span></div><div class="tdna-track" aria-hidden="true"><span class="tdna-neg" style="width:46.67%"></span><span class="tdna-pos" style="width:78.33%"></span></div></div><div class="tdna-meter"><div class="tdna-meter-top"><b><i class="tdna-swatch tdna-swatch-gruen" aria-hidden="true"></i>Grün</b><span>Widerstand −28</span><span>Ausdruck 41</span></div><div class="tdna-track" aria-hidden="true"><span class="tdna-neg" style="width:46.67%"></span><span class="tdna-pos" style="width:68.33%"></span></div></div><div class="tdna-meter"><div class="tdna-meter-top"><b><i class="tdna-swatch tdna-swatch-blau" aria-hidden="true"></i>Blau</b><span>Widerstand −49</span><span>Ausdruck 29</span></div><div class="tdna-track" aria-hidden="true"><span class="tdna-neg" style="width:81.67%"></span><span class="tdna-pos" style="width:48.33%"></span></div></div><div class="tdna-meter"><div class="tdna-meter-top"><b><i class="tdna-swatch tdna-swatch-tuerkis" aria-hidden="true"></i>Türkis</b><span>Widerstand −20</span><span>Ausdruck 28</span></div><div class="tdna-track" aria-hidden="true"><span class="tdna-neg" style="width:33.33%"></span><span class="tdna-pos" style="width:46.67%"></span></div></div><div class="tdna-meter"><div class="tdna-meter-top"><b><i class="tdna-swatch tdna-swatch-gelb" aria-hidden="true"></i>Gelb</b><span>Widerstand −18</span><span>Ausdruck 23</span></div><div class="tdna-track" aria-hidden="true"><span class="tdna-neg" style="width:30.00%"></span><span class="tdna-pos" style="width:38.33%"></span></div></div><div class="tdna-meter"><div class="tdna-meter-top"><b><i class="tdna-swatch tdna-swatch-rot" aria-hidden="true"></i>Rot</b><span>Widerstand −19</span><span>Ausdruck 23</span></div><div class="tdna-track" aria-hidden="true"><span class="tdna-neg" style="width:31.67%"></span><span class="tdna-pos" style="width:38.33%"></span></div></div><div class="tdna-meter"><div class="tdna-meter-top"><b><i class="tdna-swatch tdna-swatch-orange" aria-hidden="true"></i>Orange</b><span>Widerstand −16</span><span>Ausdruck 21</span></div><div class="tdna-track" aria-hidden="true"><span class="tdna-neg" style="width:26.67%"></span><span class="tdna-pos" style="width:35.00%"></span></div></div><div class="tdna-meter"><div class="tdna-meter-top"><b><i class="tdna-swatch tdna-swatch-lila" aria-hidden="true"></i>Lila</b><span>Widerstand −52</span><span>Ausdruck 18</span></div><div class="tdna-track" aria-hidden="true"><span class="tdna-neg" style="width:86.67%"></span><span class="tdna-pos" style="width:30.00%"></span></div></div></div><div class="tdna-colors"><article class="tdna-color tdna-emph"><header><b><i class="tdna-swatch tdna-swatch-koralle" aria-hidden="true"></i>Koralle</b><span>Anteil 20,4 %</span></header><p><span class="tdna-lbl">Bedeutung laut Bericht</span> Sein, Inspiration, Bewegung</p><dl class="tdna-kv"><div><dt>Ausdruck</dt><dd>47</dd></div><div><dt>Widerstand</dt><dd>−28</dd></div><div><dt>Umfeld</dt><dd>+19</dd></div></dl></article><article class="tdna-color"><header><b><i class="tdna-swatch tdna-swatch-gruen" aria-hidden="true"></i>Grün</b><span>Anteil 17,8 %</span></header><p><span class="tdna-lbl">Bedeutung laut Bericht</span> Empathie, Teamplayer, Harmonie</p><dl class="tdna-kv"><div><dt>Ausdruck</dt><dd>41</dd></div><div><dt>Widerstand</dt><dd>−28</dd></div><div><dt>Umfeld</dt><dd>+13</dd></div></dl></article><article class="tdna-color"><header><b><i class="tdna-swatch tdna-swatch-blau" aria-hidden="true"></i>Blau</b><span>Anteil 12,6 %</span></header><p><span class="tdna-lbl">Bedeutung laut Bericht</span> Ordnung, Struktur, Disziplin</p><dl class="tdna-kv"><div><dt>Ausdruck</dt><dd>29</dd></div><div><dt>Widerstand</dt><dd>−49</dd></div><div><dt>Umfeld</dt><dd>−20</dd></div></dl></article><article class="tdna-color"><header><b><i class="tdna-swatch tdna-swatch-tuerkis" aria-hidden="true"></i>Türkis</b><span>Anteil 12,2 %</span></header><p><span class="tdna-lbl">Bedeutung laut Bericht</span> Verbundenheit, Einfachheit, globale Verantwortung</p><dl class="tdna-kv"><div><dt>Ausdruck</dt><dd>28</dd></div><div><dt>Widerstand</dt><dd>−20</dd></div><div><dt>Umfeld</dt><dd>+8</dd></div></dl></article><article class="tdna-color"><header><b><i class="tdna-swatch tdna-swatch-gelb" aria-hidden="true"></i>Gelb</b><span>Anteil 10,0 %</span></header><p><span class="tdna-lbl">Bedeutung laut Bericht</span> Innovation, Fortschritt, Analyse</p><dl class="tdna-kv"><div><dt>Ausdruck</dt><dd>23</dd></div><div><dt>Widerstand</dt><dd>−18</dd></div><div><dt>Umfeld</dt><dd>+5</dd></div></dl></article><article class="tdna-color"><header><b><i class="tdna-swatch tdna-swatch-rot" aria-hidden="true"></i>Rot</b><span>Anteil 10,0 %</span></header><p><span class="tdna-lbl">Bedeutung laut Bericht</span> Durchsetzung, Macht, Tempo</p><dl class="tdna-kv"><div><dt>Ausdruck</dt><dd>23</dd></div><div><dt>Widerstand</dt><dd>−19</dd></div><div><dt>Umfeld</dt><dd>+4</dd></div></dl></article><article class="tdna-color"><header><b><i class="tdna-swatch tdna-swatch-orange" aria-hidden="true"></i>Orange</b><span>Anteil 9,1 %</span></header><p><span class="tdna-lbl">Bedeutung laut Bericht</span> Gewinnstreben, Erfolgsorientierung, Zielstrebigkeit</p><dl class="tdna-kv"><div><dt>Ausdruck</dt><dd>21</dd></div><div><dt>Widerstand</dt><dd>−16</dd></div><div><dt>Umfeld</dt><dd>+5</dd></div></dl></article><article class="tdna-color"><header><b><i class="tdna-swatch tdna-swatch-lila" aria-hidden="true"></i>Lila</b><span>Anteil 7,8 %</span></header><p><span class="tdna-lbl">Bedeutung laut Bericht</span> Loyalität, Tradition, Erfahrung</p><dl class="tdna-kv"><div><dt>Ausdruck</dt><dd>18</dd></div><div><dt>Widerstand</dt><dd>−52</dd></div><div><dt>Umfeld</dt><dd>−34</dd></div></dl></article></div><div class="tdna-rows"><div class="tdna-row"><small>Typ</small><b>„Der soziale Seiende“</b><p>So überschreibt der Bericht dein Profil. Koralle und Grün verbinden laut Bericht Spiritualität und Nächstenliebe; was dich besonders auszeichnet, ist deine Selbstreflexion.</p></div><div class="tdna-row"><small>Hauptfarbe</small><b>Koralle · 47 Punkte, 20,4 %</b><p>Stärkster Ausdruck. Korallene Umfelder aktivieren laut Bericht deine gesamte Energie (+19 im Umfeld-Potenzial-Indikator).</p></div><div class="tdna-row"><small>Zweitfarbe</small><b>Grün · 41 Punkte, 17,8 %</b><p>Du liebst Harmonie und Teamgeist. Im grünen Umfeld kannst du dein Potenzial laut Bericht voll leben (+13).</p></div><div class="tdna-row"><small>Widerstand</small><b>Lila · −52 Widerstand, −34 Umfeld</b><p>Stärkster Widerstand. „Das haben wir aber schon immer so gemacht“ bringt dich laut Bericht sofort auf die Palme; lilane Umfelder bremsen deinen Fortschritt.</p></div><div class="tdna-row"><small>Widerstand</small><b>Blau · −49 Widerstand, −20 Umfeld</b><p>Blaue Umfelder mit vielen Prozessen und Strukturen bremsen dich laut Bericht. Gleichzeitig ist Blau beim Ausdruck mit 29 Punkten deine drittstärkste Farbe, und der Bericht sagt, blaue Menschen schätzen dich für Pflichtbewusstsein und Zuverlässigkeit.</p></div></div><blockquote class="tdna-quote"><p>Alles was auf der positiven Seite ist, ist das, wie ihr geprägt seid und was euch ausmacht. Und alles das, was auf der negativen [Seite ist,] ist das, wogegen ihr unterbewusst Ablehnungen erzeugt.</p><cite>Tom Vorwald im Video zur Potenzialanalyse</cite></blockquote><p class="tdna-note">Tom nennt im selben Video als gesunden Bereich für den Ausdruck „unter 50, aber über 20“. Deine Werte liegen zwischen 18 (Lila) und 47 (Koralle), keiner darüber.</p></article><article class="card tdna-section" id="tdna-avatare"><h2>Die 4 Trader-Avatare im Vergleich</h2><p class="tdna-caption">Nach Toms Buch „Die Vier Trader Avatare“ (11/24). Tom betont dort, dass die Avatare nicht in Stein gemeißelt sind und Kombinationen möglich sind.</p><div class="tdna-blocks"><article class="tdna-block"><h3>Trendfolgender Breakout-Trader</h3><dl class="tdna-kv"><div><dt>Charakter laut Tom</dt><dd>Agierst mit dem Markt und der Masse, suchst Sicherheit und Bestätigung, orientierst dich an etablierten Strukturen</dd></div><div><dt>Stärken</dt><dd>Bleibt im Trend, nimmt die maximale Bewegung mit, kann sich schon vor dem Breakout positionieren</dd></div><div><dt>Schwächen / Herausforderung</dt><dd>Braucht Geduld und muss kurzfristige Zweifel überwinden</dd></div><div><dt>Markt &amp; Werkzeuge</dt><dd>Klare Situationen, in denen Angebot und Nachfrage aus dem Gleichgewicht geraten; Footprint, Market- und Volumenprofile</dd></div><div><dt>Trefferquote vs. CRV</dt><dd>Buch nennt keine Zahl; laut Toms Videos ist das CRV bei Breakouts oft klein</dd></div></dl></article><article class="tdna-block"><h3>Counter-Trader</h3><dl class="tdna-kv"><div><dt>Charakter laut Tom</dt><dd>Schwimmt gern gegen den Strom, unabhängig und eigenwillig, sucht Chancen in Übertreibungen</dd></div><div><dt>Stärken</dt><dd>Starkes analytisches Denken, Geduld, findet Einstiege, wenn die Liquidität am Ende eines Trends nachlässt</dd></div><div><dt>Schwächen / Herausforderung</dt><dd>Geduld und mentale Stärke, um den optimalen Einstieg abzuwarten</dd></div><div><dt>Markt &amp; Werkzeuge</dt><dd>Umkehrformationen, P- und B-Formationen, D-Balance; Footprint zeigt Erschöpfung von Käufern oder Verkäufern</dd></div><div><dt>Trefferquote vs. CRV</dt><dd>Hohe Chance-Risiko-Verhältnisse; laut Toms Videos meist unter 50 % Trefferquote</dd></div></dl></article><article class="tdna-block"><h3>Scalper</h3><dl class="tdna-kv"><div><dt>Charakter laut Tom</dt><dd>Aktiv, risikobewusst, liebt ständige Bewegung und schnelle Entscheidungen, braucht unmittelbares Feedback</dd></div><div><dt>Stärken</dt><dd>Hohe Energie, Kontrolle und Genauigkeit, blitzschnelle Entscheidungen</dd></div><div><dt>Schwächen / Herausforderung</dt><dd>Muss diszipliniert bleiben und das Risiko unter Kontrolle halten</dd></div><div><dt>Markt &amp; Werkzeuge</dt><dd>Sehr kurze Zeitfenster; Orderbuch und Footprint, Absorption, Speed, Spoofing</dd></div><div><dt>Trefferquote vs. CRV</dt><dd>Setzt auf hohe Trefferquoten</dd></div></dl></article><article class="tdna-block"><h3>Positions- bzw. Swing-Trader</h3><dl class="tdna-kv"><div><dt>Charakter laut Tom</dt><dd>Analytisch und strategisch, lässt sich von kurzfristigen Schwankungen nicht beirren, sieht die größere Perspektive</dd></div><div><dt>Stärken</dt><dd>Innere Ruhe und Resilienz, verbindet Trend- und Counter-Elemente, nutzt Daytrading-Setups für bessere Einstiege</dd></div><div><dt>Schwächen / Herausforderung</dt><dd>Braucht Geduld und Vertrauen in die Strategie über längere Zeiträume</dd></div><div><dt>Markt &amp; Werkzeuge</dt><dd>Längerer Horizont plus Makro; Volume-Profile-Composite und Business-Zonen im Market Profiling</dd></div><div><dt>Trefferquote vs. CRV</dt><dd>Gesetz der großen Zahlen und hohe CRV statt kurzfristiger Trefferquote</dd></div></dl></article></div><blockquote class="tdna-quote"><p>Der Schlüssel liegt in der Dualität zwischen einer klaren, erprobten Strategie mit positiven Erwartungswert und einer Strategie, die genau zu „dir“ passt.</p><cite>Tom Vorwald, „Die Vier Trader Avatare“</cite></blockquote><h3>Was Tom über Farben und Avatare sagt</h3><div class="tdna-rows"><div class="tdna-row"><small>Swing</small><b>Koralle, Grün, Türkis vorne</b><p>Sind Koralle, Grün und Türkis auf der Ausdrucksseite sehr exponiert und das schnelle Umsetzungsstarke weniger, sollte diese Person laut Tom keine schnellen Scalping- oder Breakout-Strategien handeln. Sie will Feedback vom Markt oder aus dem Team und wartet bei einem Setup auf Bestätigung.</p></div><div class="tdna-row"><small>Blau</small><b>Tagebuch und Stops</b><p>Wer kein oder kaum Blau hat oder es unterbewusst ablehnt, wird laut Tom „niemals in der Lage sein, ein vernünftiges Trading Tagebuch zu führen“ und seine Stops einzuhalten; spätestens nach dem fünften, sechsten Stop-Loss fange so jemand an zu zocken.</p></div><div class="tdna-row"><small>Breakout</small><b>Orange, Blau, Rot</b><p>Ein Breakout-Trader muss laut Tom Orange in gesundem Maß, Blau im bewussten Feld und Rot haben. Mit Grün oder Violett (Lila) als stärkster Ausprägung komme er nicht auf den Punkt in die Umsetzung.</p></div><div class="tdna-row"><small>Grün</small><b>Swing im Team</b><p>Grün ist im Trading laut Tom nicht immer zielführend, im Swing-Trading aber gut, wenn man mit anderen Analysten zusammenarbeiten möchte. Zu viel Grün erschwert die Umsetzung ohne Feedback.</p></div></div></article><article class="card tdna-section" id="tdna-passung"><h2>Deine Avatar-Passung &amp; NQ/MNQ-Playbook</h2><p class="tdna-kicker">Replay-Hypothese</p><div class="tdna-blocks"><article class="tdna-block tdna-fit-ja"><header><h3>Swing</h3><span class="tdna-fit">Wahrscheinlichster Grundtyp</span></header><dl class="tdna-kv"><div><dt>Was in deinem Profil dafür spricht</dt><dd>Koralle 47, Grün 41 und Türkis 28 sind deine drei stärksten Ausdrucksfarben, genau die Kombination, die Tom als typisches Swing-Profil zeigt; Rot (Tempo) liegt nur bei 23</dd></div><div><dt>Was dagegen spricht</dt><dd>Du lernst und handelst intraday auf NQ/MNQ, also eher Tageskontext als Positionen über Wochen</dd></div><div><dt>Passung (Hypothese)</dt><dd>Wahrscheinlichster Grundtyp</dd></div></dl></article><article class="tdna-block tdna-fit-ja"><header><h3>Counter</h3><span class="tdna-fit">Stärkstes Intraday-Handwerk dazu</span></header><dl class="tdna-kv"><div><dt>Was in deinem Profil dafür spricht</dt><dd>Geduld, Bestätigung abwarten und hohes CRV passen zum Swing-Profil; dein Widerstand gegen Lila heißt, du ordnest dich nicht der Masse unter</dd></div><div><dt>Was dagegen spricht</dt><dd>Counter braucht mentale Stärke beim Abwarten; dein Widerstand gegen Blau kann das Einhalten des Plans erschweren</dd></div><div><dt>Passung (Hypothese)</dt><dd>Stärkstes Intraday-Handwerk dazu</dd></div></dl></article><article class="tdna-block tdna-fit-nein"><header><h3>Breakout</h3><span class="tdna-fit">Eher nicht</span></header><dl class="tdna-kv"><div><dt>Was in deinem Profil dafür spricht</dt><dd>Blau ist bei dir im Ausdruck vorhanden (29)</dd></div><div><dt>Was dagegen spricht</dt><dd>Tom verlangt für Breakout Orange (bei dir 21, vorletzte Stelle) und Blau im bewussten Feld (bei dir −49 Widerstand); Koralle/Grün/Türkis vorne spricht laut Tom gegen Breakout</dd></div><div><dt>Passung (Hypothese)</dt><dd>Eher nicht</dd></div></dl></article><article class="tdna-block tdna-fit-nein"><header><h3>Scalper</h3><span class="tdna-fit">Eher nicht</span></header><dl class="tdna-kv"><div><dt>Was in deinem Profil dafür spricht</dt><dd>–</dd></div><div><dt>Was dagegen spricht</dt><dd>Tom: Scalper brauchen Kontrolle, Genauigkeit und Struktur; dein Profil will laut Tom eher Bestätigung als Tempo, und schnelle Regeldisziplin ist genau das blaue Feld, gegen das du Widerstand hast</dd></div><div><dt>Passung (Hypothese)</dt><dd>Eher nicht</dd></div></dl></article></div><p class="tdna-note">Deine Awareness-Analyse nennt selbst keinen Trader-Typ. Die Zuordnung oben stützt sich auf Toms Farbbeispiel aus dem Video und ist trotzdem eine Ableitung, keine Auswertung von TradeTheTraders.</p><h3>So übersetzt sich das auf dein DeepCharts-Setup</h3><ol class="tdna-steps"><li><span>1</span><div><b>15 Minuten Vorbereitung</b><p>NQ 30m Wochen-Profil: War die Vorwoche Balance oder Trend, steigt, fällt oder stagniert der Wochen-VPOC? NQ 30m Tages-Profil: Vortags-POC, Value Area, Tails und offene Vortags-POCs (POC „Till Interaction“).</p></div></li><li><span>2</span><div><b>Kontext festlegen</b><p>Eröffnet der NQ innerhalb der Vortags-Value-Area, ist eher ein Balance-Tag wahrscheinlich; außerhalb ist ein Trendtag möglich. Balance heißt bei Tom: oben short, unten long, zurück zum fairen Preis.</p></div></li><li><span>3</span><div><b>Idee, Beweis, Risiko</b><p>Idee aus dem Kontext, Beweis erst im NQ 5m Footprint (Tick Grouping 4): Absorption oder Erschöpfung am Level. Stop dorthin, wo die Idee widerlegt ist, an der Volumenstruktur statt an festen Punkten.</p></div></li><li><span>4</span><div><b>Auf Bestätigung warten</b><p>Passt zu deinem Profil: kein Einstieg ohne Bestätigung. Lieber den Pullback abwarten als den Ausbruch jagen; an Trendtagen höchstens ein Pullback in Trendrichtung.</p></div></li><li><span>5</span><div><b>Ausführung im MNQ</b><p>Im MNQ 5m Execution-Chart bzw. Chart DOM die Order mit vorher festgelegtem Stop und Ziel setzen und die Positionsgröße aus dem Stop-Abstand berechnen.</p></div></li><li><span>6</span><div><b>Getrennt journalen</b><p>Tom trackt Strategien getrennt. Trag jeden Replay-Trade unten im Tracker mit seinem Avatar-Stil ein.</p></div></li></ol></article><article class="card tdna-section" id="tdna-psyche"><h2>Deine Psychologie-Fallen &amp; Schutzregeln</h2><div class="tdna-blocks"><article class="tdna-block"><h3>Stop verschieben oder entfernen</h3><dl class="tdna-kv"><div><dt>Falle</dt><dd>Stop verschieben oder entfernen</dd></div><div><dt>Woher sie kommt</dt><dd>Tom: Wer Blau ablehnt, hält Stops schwer ein; dein Blau-Widerstand liegt bei −49</dd></div><div><dt>Schutzregel</dt><dd>Stop ist eine Order im Markt, sobald du drin bist, und wird nie weiter weggeschoben</dd></div></dl></article><article class="tdna-block"><h3>Nach Verlusten zocken oder Verlust zurückholen</h3><dl class="tdna-kv"><div><dt>Falle</dt><dd>Nach Verlusten zocken oder Verlust zurückholen</dd></div><div><dt>Woher sie kommt</dt><dd>Tom: spätestens nach dem fünften, sechsten Stop fängt jemand mit wenig Blau an zu zocken</dd></div><div><dt>Schutzregel</dt><dd>Tageslimit vorher festlegen; nach einem Verlust keine sofortige Gegenposition</dd></div></dl></article><article class="tdna-block"><h3>Kein oder unregelmäßiges Tagebuch</h3><dl class="tdna-kv"><div><dt>Falle</dt><dd>Kein oder unregelmäßiges Tagebuch</dd></div><div><dt>Woher sie kommt</dt><dd>Tom: ohne Blau kein vernünftiges Trading-Tagebuch</dd></div><div><dt>Schutzregel</dt><dd>Tracker unten: vier Klicks pro Trade, mehr braucht es nicht</dd></div></dl></article><article class="tdna-block"><h3>Regeln fühlen sich wie fremder Zwang an</h3><dl class="tdna-kv"><div><dt>Falle</dt><dd>Regeln fühlen sich wie fremder Zwang an</dd></div><div><dt>Woher sie kommt</dt><dd>Dein Bericht: Regeln und Prozesse bremsen dich und kosten dich Kraft</dd></div><div><dt>Schutzregel</dt><dd>So wenige Regeln wie möglich, und du formulierst sie selbst</dd></div></dl></article><article class="tdna-block"><h3>Einstieg ohne Bestätigung oder zu früh gegen den Trend</h3><dl class="tdna-kv"><div><dt>Falle</dt><dd>Einstieg ohne Bestätigung oder zu früh gegen den Trend</dd></div><div><dt>Woher sie kommt</dt><dd>Tom: Profile wie deins wollen Feedback und Bestätigung</dd></div><div><dt>Schutzregel</dt><dd>Kein Trade ohne Beweis im Footprint</dd></div></dl></article><article class="tdna-block"><h3>Breakouts oder schnelle Scalps ausprobieren, weil andere es tun</h3><dl class="tdna-kv"><div><dt>Falle</dt><dd>Breakouts oder schnelle Scalps ausprobieren, weil andere es tun</dd></div><div><dt>Woher sie kommt</dt><dd>Tom rät Profilen wie deinem von schnellen Scalping- und Breakout-Strategien ab</dd></div><div><dt>Schutzregel</dt><dd>In der Testphase nur die geplanten Stile testen und im Tracker vergleichen</dd></div></dl></article><article class="tdna-block"><h3>Gewinne zu früh mitnehmen</h3><dl class="tdna-kv"><div><dt>Falle</dt><dd>Gewinne zu früh mitnehmen</dd></div><div><dt>Woher sie kommt</dt><dd>Tom: Eingreifen in den Trade drückt das CRV</dd></div><div><dt>Schutzregel</dt><dd>Ziel steht vor dem Einstieg; Ziel erreicht heißt raus, sonst laufen lassen</dd></div></dl></article></div><h3>Toms harte Schutzregeln</h3><div class="tdna-rows"><div class="tdna-row"><small>1</small><b>Exit vor Entry</b><p>Erst Stop und Ziel festlegen, dann den Einstieg suchen. Der Stop gehört dorthin, wo die Handelsidee ungültig ist, nicht auf feste Punkte.</p></div><div class="tdna-row"><small>2</small><b>Idee + Beweis + Risiko</b><p>Eine Idee aus dem Kontext, ein Beweis durch das Setup und ein vorab definiertes Risiko. Ohne alle drei kein Trade.</p></div><div class="tdna-row"><small>3</small><b>15 Minuten Vorbereitung</b><p>Wo stehe ich, Vorwoche und Vortag lesen, Levels übertragen, Ziel, Risiko und Setup-Typ festlegen, dann warten.</p></div><div class="tdna-row"><small>4</small><b>Neutralität</b><p>Tom beschreibt als Ziel einen Zustand von Gelassenheit und innerer Neutralität. Emotion und Risikomanagement müssen laut seinem Plan zu 100 % sitzen.</p></div><div class="tdna-row"><small>5</small><b>Risiko im Griff</b><p>„Du hast immer nur eins im Griff und das ist dein Risiko.“ Positionsgröße aus Stop-Abstand und Risiko berechnen; Tom nennt Beispiele wie 0,5 % statt pauschal 1 %.</p></div></div></article>
$dna_cards$, $dna_plan$
<div id="tdna-50k" class="tdna-plan" role="region" aria-label="50K-Plan"><article class="card tdna-section" id="tdna-50k-regeln"><h2>50K-Plan</h2><p class="tdna-caption">IQ Capital 50K · Challenge-Ablauf (Tom Vorwald / Patrick Nill)</p><p class="tdna-note">Market Profile, PbD, Orderflow und Footprint.</p><h3>50K-Rahmenregeln</h3><p class="tdna-caption">IQ Capital Futures</p><div class="tdna-rules"><div class="tdna-rule"><small>Profit Target</small><b>$3.000</b></div><div class="tdna-rule"><small>Max Drawdown</small><b>$2.000 EOD Trailing</b><p>Bei Core MPL $3.000. Nur am Tagesende geprüft, Intraday darf atmen.</p></div><div class="tdna-rule"><small>Daily Loss Limit</small><b>$1.000 / $1.300</b><p>Core DLL $1.000, Flex $1.300.</p></div><div class="tdna-rule"><small>Eigenes Tages-Stopp</small><b>−$350</b><p>max. −$350 und max. 2 Trades/Tag.</p></div><div class="tdna-rule"><small>Kein Overnight</small><b>22:45 Uhr MEZ</b><p>Automatischer Zwangsclose um 22:45 Uhr MEZ (16:45 NY) → selbst spätestens 22:30 Uhr MEZ flat.</p></div><div class="tdna-rule"><small>Inaktivität</small><b>8 Tage</b><p>mind. 1 Trade alle 8 Tage.</p></div><div class="tdna-rule"><small>Funded-Phase (Core)</small><b>30 %</b><p>30-%-Consistency-Regel.</p></div></div></article><article class="card tdna-phase-card"><span class="tdna-kicker">Phase 0</span><h3>Vor dem Start</h3><p class="tdna-caption">DeepCharts-Replay</p><ul class="tdna-points"><li>Zuerst 20–30 blinde Replay-Trades mit exakter 50K-Größe (2–4 MNQ, $150–$200 Risiko/Trade) im Trader-DNA-Tracker loggen.</li><li>Erst live starten, wenn Stop, Target und max. 2 Trades/Tag ruhig sitzen.</li></ul><p class="tdna-phase-link"><button type="button" class="btn" onclick="traderDnaGo('tdna-tracker')">Im Replay-Tracker loggen</button></p></article><article class="card tdna-phase-card"><span class="tdna-kicker">Phase 1</span><h3>Täglicher Ablauf</h3><p class="tdna-caption">Zeiten in MEZ</p><ol class="tdna-slots"><li><b>Vor 15:30</b><div><strong>15 Min Vorbereitung, Pflicht</strong><ul class="tdna-points"><li>Wirtschaftskalender checken (CPI, FOMC, NFP → 5 Min vor/nach Release nicht blind rein).</li><li>Weekly-Chart (NQ 30 m) für Richtung &amp; Weekly VAH / VAL / Naked POCs.</li><li>Daily-Chart (NQ 30 m) für Vortags-VAH / VAL / POC &amp; Balance vs. Trend.</li><li>1–2 konkrete Preiszonen festlegen (kommt der Kurs nicht hin → kein Trade).</li></ul></div></li><li><b>15:30–16:00</b><div><strong>US Open</strong><p>Nur beobachten – erste Hektik rauslassen, Initial Balance und ersten Impuls abwarten.</p></div></li><li><b>16:00–21:00</b><div><strong>Trade-Fenster</strong><p>Ruhig auf dein Setup warten (max. 2 Trades/Tag).</p></div></li><li><b>22:30</b><div><strong>Spätestens flat</strong><p>Alle Positionen manuell schließen + 5 Min Journal-Eintrag in Chrova (Regeltreue &gt; PnL).</p></div></li></ol><div id="traderDnaPlanCheck" class="tdna-checklist"></div></article><article class="card tdna-phase-card"><span class="tdna-kicker">Phase 2</span><h3>Der genaue Trade-Ablauf</h3><p class="tdna-caption">Idee → Exit → Beweis → Entry</p><ol class="tdna-steps"><li><span>1</span><div><b>Idee</b><p>Kurs erreicht die vorgeplante Weekly- oder Daily-Zone und baut eine saubere PbD-Struktur (Impuls → Range/Balance auf 15m/30m).</p></div></li><li><span>2</span><div><b>Exit vor Entry</b><p>Toms goldene Regel: Stop knapp außerhalb der Zone/Range (Idee widerlegt). Take-Profit am gegenüberliegenden Range-Rand, Vortags-POC oder Impuls-Start. Nur handeln ab mind. 1:2 CRV.</p></div></li><li><span>3</span><div><b>Beweis</b><p>NQ 5 m Footprint. Auf Orderflow-Bestätigung warten: Absorption, Candle-POC dreht in Trade-Richtung, Gegenseite läuft sich fest.</p></div></li><li><span>4</span><div><b>Entry</b><p>MNQ 5 m. Kontrakte exakt nach der Stop-Größe berechnen ($150–$200 ÷ (Stop in Punkten × $2)). Order mit festem Stop &amp; Target setzen und laufen lassen („Set &amp; Forget“).</p></div></li></ol><h4>Schnelle MNQ-Sizing-Tabelle ($2/Punkt)</h4><div class="tdna-size"><div class="tdna-size-row"><span><b>15 Punkte Stop</b><small>enger 5m-Footprint</small></span><span><b>5 MNQ</b><small>$150 Risiko</small></span></div><div class="tdna-size-row"><span><b>25 Punkte Stop</b><small>normaler 15m-Swing</small></span><span><b>3–4 MNQ</b><small>$150–$200 Risiko</small></span></div><div class="tdna-size-row"><span><b>40 Punkte Stop</b><small>breiterer Swing</small></span><span><b>2 MNQ</b><small>$160 Risiko</small></span></div></div></article><article class="card tdna-phase-card"><span class="tdna-kicker">Phase 3</span><h3>Challenge-Steuerung</h3><p class="tdna-caption">$0 bis +$3.000</p><div class="tdna-modes"><article class="tdna-mode ok"><small>Normalmodus</small><b>$49.200 – $53.000</b><p>$150–$200 Risiko/Trade, max. −$350/Tag, max. 2 Trades/Tag.</p></article><article class="tdna-mode schutz"><small>Schutzmodus</small><b>unter $49.200</b><p>Risiko sofort halbieren auf $100/Trade (1–2 MNQ), bis wieder über $49.500.</p></article><article class="tdna-mode"><small>Ab +$2.000</small><b>$52.000</b><p>EOD-Drawdown-Linie friert bei $50.000 ein. Größe trotzdem nicht erhöhen, ruhig weiter bis $53.000 (netto 6–8 saubere Gewinner bei 1:2–1:3 CRV).</p></article><article class="tdna-mode stop"><small>Notbremse</small><b>Lila/Blau-Widerstand</b><p>Bei Ungeduld/Frust (Lila/Blau-Widerstand) Plattform zu und Feierabend.</p></article></div></article></div>
$dna_plan$, $dna_sources$
<article class="card tdna-section" id="tdna-quellen"><h2>Quellen</h2><ul class="tdna-sources"><li>TradeTheTraders „Bewusstseinsanalyse“ für Christian Hofstätter, Analyse vom 28.08.2026 (12 Seiten)</li><li>Tom Vorwald, „Die Vier Trader Avatare“, Ausgabe 11/24</li><li>Tom Vorwald, Video zur Potenzialanalyse und den vier Trader-Avataren (YouTube 86GeA7reEpQ)</li><li>Tom-Vorwald-Recherche-Dossier (frei verfügbare Videos, u. a. Risiko, Prozess, Journal)</li></ul></article>
$dna_sources$
from auth.users
order by created_at asc
limit 1
on conflict (user_id) do nothing;


/* Trades: im Repo fehlte die Policy. Nur die eigenen Zeilen. */
alter table public.trades enable row level security;
drop policy if exists "Users manage their own trades" on public.trades;
create policy "Users manage their own trades" on public.trades
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

/* northstar-media war privat, aber ohne Policies im Repo. Pfad beginnt mit der User-ID. */
update storage.buckets
set public = false
where id in ('northstar-media', 'northstar-library');

drop policy if exists "Users read their own media files" on storage.objects;
create policy "Users read their own media files"
  on storage.objects
  for select to authenticated
  using (
    bucket_id = 'northstar-media'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );

drop policy if exists "Users upload their own media files" on storage.objects;
create policy "Users upload their own media files"
  on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'northstar-media'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );

drop policy if exists "Users update their own media files" on storage.objects;
create policy "Users update their own media files"
  on storage.objects
  for update to authenticated
  using (
    bucket_id = 'northstar-media'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  )
  with check (
    bucket_id = 'northstar-media'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );

drop policy if exists "Users delete their own media files" on storage.objects;
create policy "Users delete their own media files"
  on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'northstar-media'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );

notify pgrst, 'reload schema';

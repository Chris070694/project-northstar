/* Trader DNA — Replay-Tracker für jeden Account, persönliche Analyse nur aus
   der eigenen Zeile in trader_dna_profiles. Die Zahlen der Bewusstseinsanalyse
   stehen nicht mehr in diesem Skript. */

const TDNA_KEY = 'chris-trader-dna-replay-v1';
const TDNA_PLAN_KEY = 'chris-trader-dna-50k-check-v1';
const TDNA_MINUS = '\u2212';
const TDNA_DASH = '\u2013';
const TDNA_AVATARS = ['Counter', 'Swing', 'Breakout', 'Scalper'];
const TDNA_PLAN_ITEMS = [
  ['kalender', 'Kalender gecheckt'],
  ['zonen', 'Weekly/Daily Zonen markiert'],
  ['trades', 'Max. 2 Trades'],
  ['flat', '22:30 flat'],
];

const TDNA_NAT = { ja: 2, teils: 1, nein: 0 };
const TDNA_REGEL = { alle: 2, klein: 1, bruch: 0 };

let traderDnaProfileHtml = '';
let traderDnaPlanHtml = '';
let traderDnaSourcesHtml = '';

function traderDnaKey(base) {
  const id = typeof currentUser !== 'undefined' && currentUser && currentUser.id;
  return id ? base + '::' + id : base;
}

function traderDnaHasProfile() {
  return Boolean(traderDnaProfileHtml);
}

function traderDnaApplyProfile(cards, plan, sources) {
  traderDnaProfileHtml = String(cards || '');
  traderDnaPlanHtml = String(plan || '');
  traderDnaSourcesHtml = String(sources || '');
}

async function loadTraderDnaProfile() {
  traderDnaApplyProfile('', '', '');
  if (typeof sb === 'undefined' || !sb || typeof currentUser === 'undefined' || !currentUser?.id) {
    return;
  }
  try {
    const { data, error } = await sb
      .from('trader_dna_profiles')
      .select('cards_html, plan_html, sources_html')
      .eq('user_id', currentUser.id)
      .maybeSingle();
    if (error || !data) return;
    traderDnaApplyProfile(data.cards_html, data.plan_html, data.sources_html);
  } catch (err) {
    /* Ohne Tabelle bleibt das Profil leer. Der Tracker funktioniert trotzdem. */
  }
}

function traderDnaJump(items) {
  return (
    '<nav id="tdnaJump" class="tdna-jump" aria-label="Abschnitte der Trader DNA">' +
    items
      .map(
        item =>
          '<button type="button" onclick="traderDnaGo(\'' +
          item[0] +
          '\')">' +
          escapeHtml(item[1]) +
          '</button>',
      )
      .join('') +
    '</nav>'
  );
}

function traderDnaEmptyHtml() {
  return traderDnaCard(
    'tdna-profil',
    'Dein Profil',
    'Nur für dich sichtbar',
    '<p class="tdna-note">Hier liegt noch keine eigene Analyse. Der Replay-Tracker darunter speichert nur deine Einträge, auf diesem Gerät.</p>',
  );
}

function traderDnaTrackerCard() {
  return traderDnaCard(
    'tdna-tracker',
    'Replay-DNA-Tracker (20' + TDNA_DASH + '30 Trades)',
    'Deine Einträge werden nur lokal in deinem Browser gespeichert.',
    '<p class="tdna-note">Trag nach jedem Replay-Trade ein, welchen Avatar-Stil du gespielt hast, wie gestresst du warst, ob es sich natürlich angefühlt hat und ob du deine Regeln gehalten hast. Die Auswertung zeigt pro Stil den DNA-Score, also wie gut sich der Stil bei dir in der Praxis anfühlt und wie regelkonform du ihn umsetzt.</p><div id="traderDnaTracker">' +
      traderDnaTrackerHtml() +
      '</div>' +
      traderDnaCallout(
        'So liest du das Ergebnis',
        'Teste Counter und Swing gezielt, und zum Vergleich auch ein paar Breakout- oder Scalp-Trades. Wenn nach 20' +
          TDNA_DASH +
          '30 Trades ein Stil klar den höheren DNA-Score hat und du ihn mit wenig Stress und ohne Regelbrüche spielst, bestätigt das die Hypothese oder widerlegt sie. Wenige Trades sind nur ein Hinweis, kein Beweis.',
        'info',
        '',
      ),
  );
}

function traderDnaShellHtml() {
  if (!traderDnaHasProfile()) {
    return (
      traderDnaJump([
        ['tdna-profil', 'Profil'],
        ['tdna-tracker', 'Tracker'],
      ]) +
      traderDnaEmptyHtml() +
      traderDnaTrackerCard()
    );
  }
  const plan = traderDnaPlanHtml.replace(
    '<div id="traderDnaPlanCheck" class="tdna-checklist"></div>',
    '<div id="traderDnaPlanCheck" class="tdna-checklist">' + traderDnaPlanCheckHtml() + '</div>',
  );
  return (
    traderDnaJump([
      ['tdna-fazit', 'Fazit'],
      ['tdna-profil', 'Profil'],
      ['tdna-avatare', 'Avatare'],
      ['tdna-passung', 'Passung'],
      ['tdna-psyche', 'Psyche'],
      ['tdna-tracker', 'Tracker'],
      ['tdna-50k', '50K-Plan'],
    ]) +
    traderDnaProfileHtml +
    traderDnaTrackerCard() +
    plan +
    traderDnaSourcesHtml
  );
}

let traderDnaTrades = [];
let traderDnaLoaded = false;
let traderDnaStorageOk = true;
let traderDnaConfirmClear = false;
let traderDnaPlanMemory = null;
let traderDnaForm = {
  avatar: 'Counter',
  stress: '2',
  nat: 'ja',
  regel: 'alle',
  erg: 'gewinn',
};

function traderDnaSign(n) {
  return n > 0 ? '+' + n : n < 0 ? TDNA_MINUS + Math.abs(n) : '0';
}

function traderDnaFmt1(n) {
  return n.toFixed(1).replace('.', ',');
}

function traderDnaPct(n, d) {
  return d === 0 ? TDNA_DASH : Math.round((n / d) * 100) + ' %';
}

function traderDnaScore(t) {
  return TDNA_NAT[t.nat] + TDNA_REGEL[t.regel] + (5 - t.stress);
}

function traderDnaIsTrade(x) {
  if (!x || typeof x !== 'object') return false;
  return (
    typeof x.id === 'number' &&
    TDNA_AVATARS.indexOf(x.avatar) !== -1 &&
    typeof x.stress === 'number' &&
    Object.prototype.hasOwnProperty.call(TDNA_NAT, x.nat) &&
    Object.prototype.hasOwnProperty.call(TDNA_REGEL, x.regel) &&
    (x.erg === 'gewinn' || x.erg === 'verlust' || x.erg === 'null')
  );
}

function traderDnaEnsureLoaded() {
  if (traderDnaLoaded) return;
  try {
    const raw = localStorage.getItem(traderDnaKey(TDNA_KEY));
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) traderDnaTrades = parsed.filter(traderDnaIsTrade);
    }
  } catch (err) {
    traderDnaStorageOk = false;
  }
  traderDnaLoaded = true;
}

function traderDnaPersist(next) {
  traderDnaTrades = next;
  try {
    localStorage.setItem(traderDnaKey(TDNA_KEY), JSON.stringify(next));
    traderDnaStorageOk = true;
  } catch (err) {
    traderDnaStorageOk = false;
  }
  traderDnaPaintTracker();
}

function traderDnaStats() {
  return TDNA_AVATARS.map(a => {
    const list = traderDnaTrades.filter(t => t.avatar === a);
    const n = list.length;
    const avg = f => (n ? list.reduce((s, t) => s + f(t), 0) / n : 0);
    return {
      a,
      n,
      dna: avg(traderDnaScore),
      stress: avg(t => t.stress),
      natJa: list.filter(t => t.nat === 'ja').length,
      regelOk: list.filter(t => t.regel === 'alle').length,
      gewinn: list.filter(t => t.erg === 'gewinn').length,
      entschieden: list.filter(t => t.erg !== 'null').length,
    };
  });
}

function traderDnaVerdict() {
  const stats = traderDnaStats();
  const ranked = stats
    .filter(s => s.n > 0)
    .slice()
    .sort((x, y) => y.dna - x.dna || y.n - x.n);
  const leader = ranked.length ? ranked[0] : null;
  const tie = leader ? ranked.filter(s => Math.abs(s.dna - leader.dna) < 0.05).length > 1 : false;
  let text = '';
  if (leader && leader.n < 3) {
    text = 'Noch zu wenig Daten: Pro Avatar-Stil mindestens 3 Trades, bevor du etwas abliest.';
  } else if (leader && tie) {
    text = 'Aktuell liegen mehrere Stile beim DNA-Score gleichauf. Weiter testen.';
  } else if (leader) {
    text =
      'Aktuell vorne: ' +
      leader.a +
      ' mit DNA-Score ' +
      traderDnaFmt1(leader.dna) +
      ' von 9 aus ' +
      leader.n +
      ' Trades.';
  }
  return { stats, ranked, leader, tie, text };
}

function traderDnaNatLabel(v) {
  return v === 'ja' ? 'Ja' : v === 'teils' ? 'Teils' : 'Nein';
}

function traderDnaRegelLabel(v) {
  return v === 'alle' ? 'Alle gehalten' : v === 'klein' ? 'Kleiner Bruch' : 'Regelbruch';
}

function traderDnaErgLabel(v) {
  return v === 'gewinn' ? 'Gewinn' : v === 'verlust' ? 'Verlust' : '\u00b10';
}

function traderDnaCard(id, heading, caption, inner) {
  return (
    '<article class="card tdna-section" id="' +
    id +
    '"><h2>' +
    escapeHtml(heading) +
    '</h2>' +
    (caption ? '<p class="tdna-caption">' + escapeHtml(caption) + '</p>' : '') +
    inner +
    '</article>'
  );
}

function traderDnaCallout(lead, body, tone, kicker) {
  return (
    '<div class="tdna-callout' +
    (tone ? ' ' + tone : '') +
    '">' +
    (kicker ? '<span class="tdna-kicker">' + escapeHtml(kicker) + '</span>' : '') +
    '<b>' +
    escapeHtml(lead) +
    '</b><p>' +
    escapeHtml(body) +
    '</p></div>'
  );
}

function traderDnaKv(pairs) {
  return (
    '<dl class="tdna-kv">' +
    pairs
      .map(
        pair =>
          '<div><dt>' + escapeHtml(pair[0]) + '</dt><dd>' + escapeHtml(pair[1]) + '</dd></div>',
      )
      .join('') +
    '</dl>'
  );
}

function traderDnaSeg(field, options) {
  return (
    '<div class="tdna-seg">' +
    options
      .map(opt => {
        const on = String(traderDnaForm[field]) === String(opt.value);
        return (
          '<button type="button" class="tdna-seg-btn' +
          (on ? ' is-on' : '') +
          '" aria-pressed="' +
          (on ? 'true' : 'false') +
          '" onclick="traderDnaSet(\'' +
          field +
          "','" +
          opt.value +
          '\')">' +
          escapeHtml(opt.label) +
          '</button>'
        );
      })
      .join('') +
    '</div>'
  );
}

function traderDnaField(label, control) {
  return (
    '<div class="tdna-field"><div class="tdna-label">' +
    escapeHtml(label) +
    '</div>' +
    control +
    '</div>'
  );
}

function traderDnaBars(verdict) {
  if (!verdict.ranked.length) return '';
  const top = verdict.leader && !verdict.tie ? verdict.leader.a : '';
  return (
    '<div class="tdna-bars">' +
    verdict.ranked
      .map(s => {
        const value = Math.round(s.dna * 10) / 10;
        const width = Math.max(0, Math.min(100, (value / 9) * 100));
        return (
          '<div class="tdna-bar' +
          (s.a === top ? ' is-top' : '') +
          '"><div class="tdna-bar-label"><span>' +
          escapeHtml(s.a + ' (' + s.n + ' Trades)') +
          '</span><b>' +
          escapeHtml(traderDnaFmt1(s.dna) + ' / 9') +
          '</b></div><div class="tdna-bar-track"><i style="width:' +
          width.toFixed(1) +
          '%"></i></div></div>'
        );
      })
      .join('') +
    '</div>'
  );
}

function traderDnaTrackerHtml() {
  const total = traderDnaTrades.length;
  const verdict = traderDnaVerdict();
  const regelBruch = traderDnaTrades.filter(t => t.regel === 'bruch').length;
  const count = traderDnaLoaded
    ? total +
      ' von 20 Trades erfasst' +
      (total >= 20 ? ' · 20 erreicht, gern bis 30 weitermachen' : '')
    : 'Lade gespeicherte Trades …';
  const clearLabel = traderDnaConfirmClear ? 'Wirklich alles löschen?' : 'Alles zurücksetzen';
  const stats = verdict.stats
    .map(
      s =>
        '<article class="tdna-stat"><small>Avatar-Stil</small><b>' +
        escapeHtml(s.a) +
        '</b>' +
        traderDnaKv([
          ['Trades', String(s.n)],
          ['DNA-Score', s.n ? traderDnaFmt1(s.dna) : TDNA_DASH],
          ['Ø Stress', s.n ? traderDnaFmt1(s.stress) : TDNA_DASH],
          ['Natürlich: Ja', s.n ? traderDnaPct(s.natJa, s.n) : TDNA_DASH],
          ['Alle Regeln', s.n ? traderDnaPct(s.regelOk, s.n) : TDNA_DASH],
          ['Trefferquote', s.entschieden ? traderDnaPct(s.gewinn, s.entschieden) : TDNA_DASH],
        ]) +
        '</article>',
    )
    .join('');
  const log = traderDnaTrades
    .map(
      (t, i) =>
        '<article class="tdna-trade"><span class="tdna-nr">' +
        (i + 1) +
        '</span>' +
        traderDnaKv([
          ['#', String(i + 1)],
          ['Stil', t.avatar],
          ['Stress', String(t.stress)],
          ['Natürlich', traderDnaNatLabel(t.nat)],
          ['Regeln', traderDnaRegelLabel(t.regel)],
          ['Ergebnis', traderDnaErgLabel(t.erg)],
          ['Score', String(traderDnaScore(t))],
        ]) +
        '<button type="button" class="btn tdna-del" onclick="traderDnaRemove(' +
        t.id +
        ')">Löschen</button></article>',
    )
    .join('');
  let ergebnis = '';
  if (total > 0) {
    ergebnis =
      (verdict.text ? '<p class="tdna-verdict">' + escapeHtml(verdict.text) + '</p>' : '') +
      traderDnaBars(verdict) +
      '<div class="tdna-stats">' +
      stats +
      '</div><p class="tdna-note">Regelbrüche insgesamt: ' +
      regelBruch +
      ' von ' +
      total +
      ' Trades. DNA-Score pro Trade = natürlich (Ja 2, Teils 1, Nein 0) + Regel-Treue (alle 2, kleiner Bruch 1, Regelbruch 0) + (5 ' +
      TDNA_MINUS +
      ' Stress), also 0 bis 9 Punkte. Das Ergebnis fließt bewusst nicht ein: Nach Toms Rechnung braucht es rund 300 Trades, bis Trefferquote und Verlustserien belastbar sind.</p>' +
      (log ? '<div class="tdna-log">' + log + '</div>' : '');
  }
  const warn = traderDnaStorageOk
    ? ''
    : '<p class="tdna-warn">Der Browser lässt hier kein lokales Speichern zu. Deine Einträge bleiben nur erhalten, solange diese Seite offen ist.</p>';
  return (
    '<div class="tdna-fields">' +
    traderDnaField(
      'Getesteter Avatar-Stil',
      traderDnaSeg(
        'avatar',
        TDNA_AVATARS.map(a => ({ value: a, label: a })),
      ),
    ) +
    traderDnaField(
      'Stress-Level (1 = ganz ruhig, 5 = sehr angespannt)',
      traderDnaSeg(
        'stress',
        ['1', '2', '3', '4', '5'].map(n => ({ value: n, label: n })),
      ),
    ) +
    traderDnaField(
      'Hat sich natürlich angefühlt?',
      traderDnaSeg('nat', [
        { value: 'ja', label: 'Ja' },
        { value: 'teils', label: 'Teils' },
        { value: 'nein', label: 'Nein' },
      ]),
    ) +
    traderDnaField(
      'Regel-Treue',
      traderDnaSeg('regel', [
        { value: 'alle', label: 'Alle gehalten' },
        { value: 'klein', label: 'Kleiner Bruch' },
        { value: 'bruch', label: 'Regelbruch' },
      ]),
    ) +
    traderDnaField(
      'Ergebnis (optional, für dich)',
      traderDnaSeg('erg', [
        { value: 'gewinn', label: 'Gewinn' },
        { value: 'verlust', label: 'Verlust' },
        { value: 'null', label: '\u00b10' },
      ]),
    ) +
    '</div><div class="tdna-actions"><button type="button" class="btn primary" onclick="traderDnaAdd()">Trade ' +
    (total + 1) +
    ' speichern</button><button type="button" class="btn" onclick="traderDnaUndo()"' +
    (total === 0 ? ' disabled' : '') +
    '>Letzten löschen</button><button type="button" class="btn' +
    (traderDnaConfirmClear ? ' danger' : '') +
    '" onclick="traderDnaClear()"' +
    (total === 0 ? ' disabled' : '') +
    '>' +
    escapeHtml(clearLabel) +
    '</button><span class="tdna-count">' +
    escapeHtml(count) +
    '</span></div>' +
    warn +
    ergebnis
  );
}

function traderDnaToday() {
  const d = new Date();
  const p = n => String(n).padStart(2, '0');
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
}

function traderDnaPlanBlank(ok) {
  return { date: traderDnaToday(), checks: {}, ok: ok !== false };
}

function traderDnaPlanRead() {
  let raw = null;
  try {
    raw = localStorage.getItem(traderDnaKey(TDNA_PLAN_KEY));
  } catch (err) {
    return traderDnaPlanBlank(false);
  }
  if (!raw) return traderDnaPlanBlank(true);
  let parsed = null;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    return traderDnaPlanBlank(true);
  }
  const today = traderDnaToday();
  if (!parsed || parsed.date !== today || !parsed.checks || typeof parsed.checks !== 'object') {
    return traderDnaPlanBlank(true);
  }
  const checks = {};
  TDNA_PLAN_ITEMS.forEach(item => {
    checks[item[0]] = parsed.checks[item[0]] === true;
  });
  return { date: today, checks, ok: true };
}

function traderDnaPlanView() {
  const today = traderDnaToday();
  if (traderDnaPlanMemory && traderDnaPlanMemory.date === today) return traderDnaPlanMemory;
  traderDnaPlanMemory = null;
  return traderDnaPlanRead();
}

function traderDnaPlanCheckHtml() {
  const state = traderDnaPlanView();
  const done = TDNA_PLAN_ITEMS.filter(item => state.checks[item[0]]).length;
  const buttons = TDNA_PLAN_ITEMS.map(item => {
    const on = Boolean(state.checks[item[0]]);
    return (
      '<button type="button" class="tdna-check' +
      (on ? ' is-on' : '') +
      '" aria-pressed="' +
      (on ? 'true' : 'false') +
      '" onclick="traderDnaPlanToggle(\'' +
      item[0] +
      '\')"><span class="tdna-check-mark" aria-hidden="true"></span><span>' +
      escapeHtml(item[1]) +
      '</span></button>'
    );
  }).join('');
  const warn = state.ok
    ? ''
    : '<p class="tdna-warn">Die Checkliste bleibt in dieser Sitzung, Speichern ist gerade nicht möglich.</p>';
  const fertig =
    done === TDNA_PLAN_ITEMS.length
      ? '<p class="tdna-check-done">Phase 1 für heute sitzt.</p>'
      : '';
  return (
    '<div class="tdna-check-head"><b>Heute abhaken</b><span>' +
    done +
    ' von ' +
    TDNA_PLAN_ITEMS.length +
    '</span></div><div class="tdna-checks">' +
    buttons +
    '</div>' +
    fertig +
    warn +
    '<p class="tdna-note">Gilt nur für heute auf diesem Gerät und setzt sich morgen zurück.</p>'
  );
}

function traderDnaPaintPlan() {
  const box = $('#traderDnaPlanCheck');
  if (!box) return;
  box.innerHTML = traderDnaPlanCheckHtml();
}

function traderDnaPlanToggle(id) {
  if (!TDNA_PLAN_ITEMS.some(item => item[0] === id)) return;
  const state = traderDnaPlanView();
  const checks = {};
  TDNA_PLAN_ITEMS.forEach(item => {
    checks[item[0]] = Boolean(state.checks[item[0]]);
  });
  checks[id] = !checks[id];
  const next = { date: traderDnaToday(), checks, ok: true };
  try {
    localStorage.setItem(
      traderDnaKey(TDNA_PLAN_KEY),
      JSON.stringify({ date: next.date, checks: next.checks }),
    );
    traderDnaPlanMemory = null;
  } catch (err) {
    next.ok = false;
    traderDnaPlanMemory = next;
  }
  traderDnaPaintPlan();
}

function traderDnaPaintTracker() {
  const box = $('#traderDnaTracker');
  if (!box) return;
  box.innerHTML = traderDnaTrackerHtml();
}

function renderTraderDna() {
  traderDnaEnsureLoaded();
  const root = $('#traderDnaRoot');
  if (!root) return;
  if (typeof document !== 'undefined' && document.body && document.querySelectorAll) {
    document.querySelectorAll('.tdna-jump').forEach(bar => {
      if (!root.contains(bar)) bar.remove();
    });
  }
  root.innerHTML = traderDnaShellHtml();
  traderDnaPaintPlan();
  traderDnaOnPage(traderDnaCurrentPage());
}

function traderDnaCurrentPage() {
  try {
    return new URLSearchParams(location.search).get('page') || 'today';
  } catch (err) {
    return 'today';
  }
}

/* Auf dem Handy liegt die Leiste am body, sonst fängt die Seiten-Animation
   position:fixed ein und die Sprungziele rutschen ans Seitenende. */
function traderDnaOnPage(id) {
  if (typeof document === 'undefined' || !document.body || !document.getElementById) return;
  const bar = document.getElementById('tdnaJump');
  if (!bar) return;
  const mobile = typeof matchMedia === 'function' && matchMedia('(max-width: 800px)').matches;
  if (mobile) {
    if (bar.parentElement !== document.body) document.body.appendChild(bar);
    bar.classList.toggle('hide', id !== 'traderdna');
  } else if (bar.classList.contains('hide')) {
    bar.classList.remove('hide');
  }
}

function traderDnaGo(id) {
  const el = document.getElementById(id);
  if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function traderDnaSet(field, value) {
  if (!Object.prototype.hasOwnProperty.call(traderDnaForm, field)) return;
  traderDnaForm[field] = value;
  traderDnaPaintTracker();
}

function traderDnaAdd() {
  const t = {
    id: Date.now(),
    avatar: traderDnaForm.avatar,
    stress: Number(traderDnaForm.stress),
    nat: traderDnaForm.nat,
    regel: traderDnaForm.regel,
    erg: traderDnaForm.erg,
  };
  if (!traderDnaIsTrade(t)) return;
  traderDnaConfirmClear = false;
  traderDnaPersist(traderDnaTrades.concat(t));
}

function traderDnaUndo() {
  if (!traderDnaTrades.length) return;
  traderDnaConfirmClear = false;
  traderDnaPersist(traderDnaTrades.slice(0, -1));
}

function traderDnaRemove(id) {
  traderDnaConfirmClear = false;
  traderDnaPersist(traderDnaTrades.filter(t => t.id !== id));
}

function traderDnaList() {
  return traderDnaTrades.slice();
}

function traderDnaClear() {
  if (!traderDnaTrades.length) return;
  if (!traderDnaConfirmClear) {
    traderDnaConfirmClear = true;
    traderDnaPaintTracker();
    return;
  }
  traderDnaConfirmClear = false;
  traderDnaPersist([]);
}

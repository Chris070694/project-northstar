/* Risiko-Rechner, Pre-Trade-Checkliste und Tilt-Bremse: Rechnung, Serien-Erkennung,
   Speicher pro Konto und Fallback ohne Migration. Laeuft gegen den echten Code. */

const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

const lies = file => fs.readFileSync(file, 'utf8');
const index = lies('index.html');
const sw = lies('sw.js');
const core = lies('modules/core.js');
const trading = lies('modules/trading.js');
const layoutJs = lies('modules/homelayout.js');
const prefs = lies('modules/prefs.js');
const tools = lies('modules/risktools.js');
const backup = lies('modules/backup.js');
const migration = lies('supabase/migrations/20261222_trading_tools.sql');

/* ---------- Umgebung ---------- */

function laden({ userId = 'anna', speicher = {}, tabelle = null, fehler = null } = {}) {
  const geschrieben = [];
  const sb = {
    from(name) {
      assert.strictEqual(name, 'trading_tools');
      const abfrage = {
        select: () => abfrage,
        eq(spalte, wert) {
          abfrage.filter = [spalte, wert];
          return abfrage;
        },
        maybeSingle: async () => {
          assert.deepStrictEqual(abfrage.filter, ['user_id', userId], 'liest nur eigene Zeile');
          return { data: tabelle, error: fehler };
        },
        upsert: async payload => {
          geschrieben.push(JSON.parse(JSON.stringify(payload)));
          return { error: fehler };
        },
      };
      return abfrage;
    },
  };
  const context = vm.createContext({
    console: { ...console, error() {} },
    document: {
      querySelector: () => null,
      querySelectorAll: () => [],
      addEventListener() {},
      body: { classList: { toggle() {}, add() {}, remove() {} }, dataset: {} },
    },
    localStorage: {
      getItem: key => (key in speicher ? speicher[key] : null),
      setItem: (key, value) => {
        speicher[key] = String(value);
      },
      removeItem: key => delete speicher[key],
      key: i => Object.keys(speicher)[i] || null,
      get length() {
        return Object.keys(speicher).length;
      },
    },
    setTimeout: () => 1,
    clearTimeout() {},
    setInterval: () => 1,
    clearInterval() {},
    fakeSb: sb,
  });
  vm.runInContext(core, context);
  vm.runInContext(
    `currentUser = { id: '${userId}' }; currentProfile = { approved: true }; sb = fakeSb;`,
    context,
  );
  const pick = name => trading.match(new RegExp(`function ${name}\\([\\s\\S]*?\\n}`))[0];
  vm.runInContext('var tradingSettings = {};', context);
  ['tradeDateKey', 'deriveTradeResult', 'tradeTrack', 'getTodayTradingState', 'formatTradeNumber']
    .map(pick)
    .forEach(code => vm.runInContext(code, context));
  vm.runInContext(prefs, context);
  vm.runInContext(layoutJs, context);
  vm.runInContext(tools, context);
  return { speicher, geschrieben, lauf: code => vm.runInContext(code, context) };
}

const app = laden();
const rechne = (werte, journal = 0) =>
  app.lauf(
    `riskCompute(${JSON.stringify({
      currency: 'USD',
      balance: '10000',
      mode: 'amount',
      percent: '',
      amount: '',
      stop: '',
      unit: 'points',
      instrument: 'MNQ',
      pointValue: '',
      tickSize: '',
      step: '1',
      fx: '',
      dailyLimit: '',
      ...werte,
    })}, ${journal})`,
  );

/* ---------- Positionsgroesse ---------- */

/* 0,5 % von 10.000 $ = 50 $, 10 Punkte MNQ = 20 $ je Kontrakt -> 2,5 -> 2. */
let r = rechne({ mode: 'percent', percent: '0.5', stop: '10' });
assert.strictEqual(r.units, 2, 'abgerundet, nie aufgerundet');
assert.strictEqual(r.risk, 40);
assert.strictEqual(r.riskPercent, 0.4);
assert.deepStrictEqual(
  JSON.parse(JSON.stringify(r.targets)),
  [
    { r: 1, points: 10, amount: 40 },
    { r: 2, points: 20, amount: 80 },
    { r: 3, points: 30, amount: 120 },
  ],
  '1R, 2R, 3R rechnen mit dem echten Risiko',
);

/* Punktwerte der Presets, je 10 Punkte Stop. */
for (const [instrument, proKontrakt] of [
  ['MNQ', 20],
  ['NQ', 200],
  ['MES', 50],
  ['ES', 500],
])
  assert.strictEqual(rechne({ instrument, amount: '1000', stop: '10' }).perUnit, proKontrakt);

/* 40 Ticks = 10 Punkte. */
assert.strictEqual(rechne({ amount: '100', stop: '40', unit: 'ticks' }).units, 5);
/* Genau aufgehend: der letzte Kontrakt geht nicht durch Kommafehler verloren. */
assert.strictEqual(rechne({ amount: '50', stop: '25' }).units, 1);
/* Stop zu weit: null Kontrakte. */
assert.strictEqual(rechne({ amount: '50', stop: '40' }).units, 0);

/* Euro-Konto: ohne Kurs kein Ergebnis, mit Kurs umgerechnet.
   100 €, 10 Punkte MNQ = 20 $ = 16 € bei 1,25 -> 6 Kontrakte, 96 €. */
assert.strictEqual(rechne({ currency: 'EUR', amount: '100', stop: '10' }).ok, false);
r = rechne({ currency: 'EUR', amount: '100', stop: '10', fx: '1.25' });
assert.strictEqual(r.units, 6);
assert.strictEqual(r.risk, 96);

/* Eigener Punktwert: ganze Stueck oder feinere Stueckelung, in Kontowaehrung. */
const eigen = { instrument: 'custom', pointValue: '1', currency: 'EUR' };
assert.strictEqual(rechne({ ...eigen, amount: '100', stop: '3' }).units, 33);
assert.strictEqual(rechne({ ...eigen, amount: '100', stop: '1500', step: '0.001' }).units, 0.066);
assert.strictEqual(rechne({ ...eigen, amount: '0.3', stop: '1', step: '0.1' }).units, 0.3);
assert.strictEqual(rechne({ ...eigen, amount: '100', stop: '3', unit: 'ticks' }).ok, false);

/* Das Risiko liegt nie ueber dem Budget. */
for (let i = 1; i <= 3000; i += 1) {
  const step = ['1', '0.1', '0.01', '0.001'][i % 4];
  const lauf = rechne({
    ...eigen,
    amount: String((i * 7.13).toFixed(2)),
    stop: String((((i * 37) % 991) / 13 + 0.01).toFixed(4)),
    pointValue: String(((i % 17) + 1) / 10),
    step,
  });
  assert.ok(lauf.risk <= lauf.budget * (1 + 1e-8), `Risiko über Budget bei ${i}`);
  assert.ok(
    lauf.budget - lauf.risk < lauf.perUnit * Number(step) * (1 + 1e-6),
    `Eine Einheit verschenkt bei ${i}`,
  );
}

/* Fehlende oder unsinnige Eingaben. */
assert.strictEqual(rechne({ amount: '', stop: '10' }).ok, false);
assert.strictEqual(rechne({ amount: '50', stop: '' }).ok, false);
assert.strictEqual(rechne({ amount: '50', stop: '-5' }).ok, false);
assert.strictEqual(rechne({ mode: 'percent', percent: '1', balance: '', stop: '5' }).ok, false);
assert.strictEqual(rechne({ mode: 'percent', percent: '101', stop: '5' }).ok, false);
assert.strictEqual(rechne({ balance: '', amount: '50', stop: '10' }).riskPercent, null);

/* ---------- Tages-Verlustlimit ---------- */

const limit = { amount: '100', stop: '10', dailyLimit: '450' };
assert.strictEqual(rechne(limit).limit.left, 4);
assert.strictEqual(rechne(limit).limit.hitsLimit, false);
/* Heute schon 120 $ verloren: 330 $ Rest -> 3. Gewinne vergroessern das Limit nicht. */
assert.strictEqual(rechne(limit, -120).limit.left, 3);
assert.strictEqual(rechne(limit, -120).limit.full, 4);
assert.strictEqual(rechne(limit, 500).limit.left, 4);
assert.strictEqual(rechne(limit, -900).limit.left, 0);
assert.strictEqual(rechne({ ...limit, dailyLimit: '400' }).limit.hitsLimit, true);
assert.strictEqual(rechne({ ...limit, dailyLimit: '' }).limit, null);

/* ---------- Tilt-Erkennung ---------- */

const heute = '2026-12-22';
const trade = (uhr, result, mehr = {}) => ({
  id: uhr,
  trade_date: heute,
  created_at: `${heute}T${uhr}:00+00:00`,
  result,
  ...mehr,
});
const serie = liste => app.lauf(`tiltLossStreak(${JSON.stringify(liste)}, '${heute}').streak`);

assert.strictEqual(serie([]), 0);
assert.strictEqual(serie([trade('10:00', 'loss')]), 1);
/* Die Datenbank liefert keine feste Reihenfolge innerhalb eines Tages. */
assert.strictEqual(
  serie([trade('12:00', 'loss'), trade('10:00', 'win'), trade('11:00', 'loss')]),
  2,
);
assert.strictEqual(
  serie([trade('12:00', 'win'), trade('10:00', 'loss'), trade('11:00', 'loss')]),
  0,
  'ein Gewinner beendet die Serie',
);
assert.strictEqual(
  serie([trade('10:00', 'loss'), trade('11:00', 'breakeven'), trade('12:00', 'loss')]),
  1,
  'Break-even unterbricht',
);
assert.strictEqual(
  serie([trade('10:00', 'loss'), trade('11:00', 'open'), trade('12:00', 'loss')]),
  2,
  'offene Pläne zählen nicht',
);
assert.strictEqual(
  serie([trade('10:00', 'loss', { trade_date: '2026-12-21' }), trade('11:00', 'loss')]),
  1,
  'gestern zählt nicht',
);
assert.strictEqual(serie([trade('10:00', null, { pnl_usd: -5 })]), 1, 'Altbestand über P&L');

const zustand = (liste, tilt, jetzt = 1000) =>
  app.lauf(`tiltState(${JSON.stringify(liste)}, ${JSON.stringify(tilt)}, '${heute}', ${jetzt})`);
const zwei = [trade('10:00', 'loss'), trade('11:00', 'loss')];
const drei = [...zwei, trade('12:00', 'loss')];
assert.strictEqual(zustand(zwei.slice(1), {}).mode, 'off');
assert.strictEqual(zustand(zwei, {}).mode, 'warn', 'Standard ist 2');
assert.strictEqual(zustand(zwei, { threshold: 3 }).mode, 'off');
assert.strictEqual(zustand(drei, { threshold: 3 }).mode, 'warn');
const { sig } = zustand(zwei, {});
assert.strictEqual(zustand(zwei, { ack: { sig, kind: 'ok' } }).mode, 'off');
assert.strictEqual(zustand(zwei, { ack: { sig, kind: 'done' } }).mode, 'done');
assert.strictEqual(zustand(zwei, { ack: { sig, kind: 'pause', until: 2000 } }).mode, 'pause');
assert.strictEqual(zustand(zwei, { ack: { sig, kind: 'pause', until: 900 } }).mode, 'over');
assert.strictEqual(
  zustand(drei, { ack: { sig, kind: 'ok' } }).mode,
  'warn',
  'der nächste Verlust fragt neu',
);
/* Hinweis, keine Sperre: der Speicherweg der Trades kennt die Tilt-Bremse nicht. */
assert.doesNotMatch(trading, /tilt(State|Now|Answer)\(/);

/* ---------- Checkliste ---------- */

assert.strictEqual(app.lauf('riskToolsCurrent().checklist.items.length'), 5);
app.lauf("pretradeToggle('news', true)");
assert.strictEqual(app.lauf("pretradeDone().has('news')"), true);
assert.match(app.lauf('pretradeHtml(false)'), /Noch 4 Punkte offen/);
app.lauf('pretradeReset()');
assert.strictEqual(app.lauf('pretradeDone().size'), 0);
app.lauf("pretradeToggle('news', true); riskToolsState.checklist.day = '2000-01-01';");
assert.strictEqual(app.lauf('pretradeDone().size'), 0, 'Haken von gestern gelten nicht');
app.lauf(`pretradeSetText('kopf', '<img src=x onerror="1">')`);
assert.doesNotMatch(app.lauf('pretradeHtml(false)'), /<img/, 'eigene Texte werden escaped');
app.lauf('pretradeEdit(true)');
assert.doesNotMatch(app.lauf('pretradeHtml(false)'), /<img/);
app.lauf("pretradeSetText('kopf', '   '); pretradeEdit(false)");
assert.strictEqual(app.lauf('riskToolsCurrent().checklist.items.length'), 4, 'leere fallen weg');

/* Ausgabe fuer jede Variante ohne Absturz. */
app.lauf("riskToolsUpdate('calc', { stop: '5', dailyLimit: '100' })");
assert.match(app.lauf('riskOutputHtml(riskToolsCurrent().calc, false)'), /2 Kontrakte/);
assert.match(app.lauf('riskOutputHtml(riskToolsCurrent().calc, false)'), /3R/);

/* ---------- Pro Konto getrennt ---------- */

assert.ok(app.speicher['chrova-trading-tools::anna']);
assert.strictEqual(app.speicher['chrova-trading-tools'], undefined);
const bert = laden({ userId: 'bert', speicher: app.speicher });
assert.strictEqual(bert.lauf('riskToolsCurrent().checklist.items.length'), 5, 'sieht Anna nicht');
app.lauf('resetSessionMemory()');
assert.strictEqual(app.lauf('riskToolsState'), null, 'Kontowechsel räumt auf');

(async () => {
  /* Nur Laden schreibt nichts. */
  const neu = laden();
  await neu.lauf('loadRiskTools()');
  await neu.lauf('riskToolsSaveRemote()');
  assert.deepStrictEqual(neu.geschrieben, []);

  /* Nur der geaenderte Abschnitt geht raus, mit eigener user_id. */
  neu.lauf("pretradeToggle('news', true)");
  await neu.lauf('riskToolsSaveRemote()');
  assert.strictEqual(neu.geschrieben.length, 1);
  assert.deepStrictEqual(Object.keys(neu.geschrieben[0]).sort(), [
    'checklist',
    'updated_at',
    'user_id',
  ]);
  assert.strictEqual(neu.geschrieben[0].user_id, 'anna');

  /* Neuerer Stand gewinnt pro Abschnitt. */
  const geraet = laden({
    speicher: {
      'chrova-trading-tools::anna': JSON.stringify({
        calc: { at: 10, stop: '11' },
        tilt: { at: 30, threshold: 4 },
      }),
    },
    tabelle: { risk_calc: { at: 20, stop: '22' }, checklist: {}, tilt: { at: 5, threshold: 3 } },
  });
  await geraet.lauf('loadRiskTools()');
  assert.strictEqual(geraet.lauf('riskToolsCurrent().calc.stop'), '22');
  assert.strictEqual(geraet.lauf('riskToolsCurrent().tilt.threshold'), 4);
  assert.deepStrictEqual(geraet.lauf('[...riskToolsDirty].join()'), 'tilt');

  /* Ohne Migration: kein Fehler, Speichern lokal. */
  const alt = laden({ fehler: { code: 'PGRST205', message: 'Could not find the table' } });
  await alt.lauf('loadRiskTools()');
  assert.strictEqual(alt.lauf('riskToolsRemote'), false);
  alt.lauf("riskToolsUpdate('tilt', { threshold: 3 })");
  await alt.lauf('riskToolsSaveRemote()');
  assert.deepStrictEqual(alt.geschrieben, []);
  assert.match(alt.speicher['chrova-trading-tools::anna'], /"threshold":3/);

  /* Netzfehler: Abschnitt bleibt zum Nachsenden gemerkt. */
  const offline = laden({ fehler: { message: 'Failed to fetch' } });
  offline.lauf("riskToolsUpdate('tilt', { threshold: 3 })");
  await offline.lauf('riskToolsSaveRemote()');
  assert.strictEqual(offline.lauf('riskToolsRemote'), true);
  assert.strictEqual(offline.lauf('riskToolsDirty.has("tilt")'), true);

  /* ---------- Startseiten-Modul nur auf Wunsch ---------- */
  const start = laden({ userId: 'chris' });
  start.lauf('currentProfile = { is_admin: true, approved: true }; homeLayoutLoad()');
  assert.strictEqual(start.lauf('homeLayoutVisibleIds().includes("risk")'), false);
  assert.strictEqual(start.lauf('homeLayoutVisibleIds().includes("news")'), true);
  start.lauf('homeLayoutState = { order: ["news", "quote"], hidden: [], customized: true }');
  assert.strictEqual(
    start.lauf('homeLayoutVisibleIds().includes("risk")'),
    false,
    'bestehende eigene Startseite bleibt unverändert',
  );
  start.lauf('homeLayoutToggle("risk", true)');
  assert.strictEqual(start.lauf('homeLayoutVisibleIds().includes("risk")'), true);

  /* ---------- Migration und Einbau ---------- */
  assert.match(migration, /create table if not exists public\.trading_tools/);
  assert.match(migration, /enable row level security/);
  assert.strictEqual(
    (migration.match(/user_id = \(select auth\.uid\(\)\) and public\.is_approved\(\)/g) || [])
      .length,
    2,
    'using und with check',
  );
  assert.doesNotMatch(migration, /drop (table|column)|service_role|delete from|public\.profiles/i);
  assert.match(migration, /select pg_notify\(\s*'pgrst',\s*'reload schema'\s*\);\s*$/);
  assert.strictEqual((backup.match(/'trading_tools'/g) || []).length, 3, 'Backup und Export');
  for (const file of ['modules/risktools.js', 'styles-risktools.css', 'modules/homelayout.js']) {
    const muster = new RegExp(file.replace(/\./g, '\\.') + '\\?v=(\\d+)');
    assert.ok(index.match(muster), file + ' fehlt in index.html');
    assert.strictEqual(index.match(muster)[1], sw.match(muster)[1], file + ': Version weicht ab');
  }
  for (const slot of ['page', 'home', 'modal'])
    assert.ok(index.includes(`data-rt-tilt-slot="${slot}"`));

  console.log('risktools: OK');
})().catch(error => {
  console.error(error);
  process.exit(1);
});

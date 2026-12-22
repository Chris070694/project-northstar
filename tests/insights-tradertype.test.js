/* Paket 2: automatische Auswertung, Trader-Typ-Test und Vorlage ohne Trading.
   Laeuft gegen den echten Code der Module. */

process.env.TZ = 'Europe/Vienna';
const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

const lies = file => fs.readFileSync(file, 'utf8');
const index = lies('index.html');
const sw = lies('sw.js');
const migration = lies('supabase/migrations/20261223_trader_type.sql');
const trading = lies('modules/trading.js');
const plain = value => JSON.parse(JSON.stringify(value));

function laden({ userId = 'anna', profil = {}, speicher = {}, zeile = null, fehler = null } = {}) {
  const geschrieben = [];
  const knoten = {};
  const node = id =>
    (knoten[id] ||= {
      innerHTML: '',
      textContent: '',
      dataset: {},
      style: {},
      classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
      querySelector: () => null,
      querySelectorAll: () => [],
    });
  const sb = {
    from(tabelle) {
      const abfrage = {
        select: spalten => ((abfrage.spalten = spalten), abfrage),
        eq: (spalte, wert) => ((abfrage.filter = [spalte, wert]), abfrage),
        maybeSingle: async () => {
          assert.deepStrictEqual(abfrage.filter, ['user_id', userId], 'nur die eigene Zeile');
          return { data: zeile, error: fehler };
        },
        update: () => ({ eq: async () => ({ error: null }) }),
        upsert: async payload => {
          geschrieben.push([tabelle, plain(payload)]);
          return { error: fehler };
        },
      };
      return abfrage;
    },
  };
  const context = vm.createContext({
    console: { ...console, error() {}, warn() {} },
    Intl,
    document: {
      querySelector: sel => (sel.startsWith('#') ? node(sel.slice(1)) : null),
      querySelectorAll: () => [],
      addEventListener() {},
      body: { classList: { toggle() {}, add() {}, remove() {} }, dataset: {} },
    },
    localStorage: {
      getItem: key => (key in speicher ? speicher[key] : null),
      setItem: (key, value) => (speicher[key] = String(value)),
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
  const lauf = code => vm.runInContext(code, context);
  lauf(lies('modules/core.js'));
  lauf(
    `currentUser = { id: '${userId}' }; currentProfile = ${JSON.stringify({ approved: true, ...profil })}; sb = fakeSb;
     var seite = ''; showPage = id => { seite = id; };`,
  );
  ['tradeDateKey', 'deriveTradeResult', 'hasTradeChecklist'].forEach(name =>
    lauf(trading.match(new RegExp(`function ${name}\\([\\s\\S]*?\\n}`))[0]),
  );
  [
    'modules/prefs.js',
    'modules/homelayout.js',
    'modules/stats.js',
    'modules/psychology.js',
    'modules/insights.js',
    'modules/tradertype.js',
  ].forEach(file => lauf(lies(file)));
  return { lauf, speicher, geschrieben, knoten };
}

/* ================= Auswertung ================= */

const app = laden();
let nummer = 0;
/* 22.12.2026, 10:00 in Wien; created_at in UTC (Winter: eine Stunde weniger). */
const trade = (r, mehr = {}) => ({
  id: String((nummer += 1)),
  trade_date: '2026-12-22',
  created_at: '2026-12-22T14:40:00+00:00',
  result: r > 0 ? 'win' : r < 0 ? 'loss' : 'breakeven',
  pnl_usd: r * 50,
  r_multiple: r,
  session: 'US-Cash',
  setup: 'Counter',
  method: 'tom',
  followed_plan: true,
  rule_score: 100,
  pre_trade_checklist: { context: true },
  ...mehr,
});
const bericht = (liste, range = 'week') =>
  plain(
    app.lauf(
      `insightReport(${JSON.stringify(liste)}, '${range}', new Date('2026-12-22T09:00:00Z'))`,
    ),
  );
const gruppe = (report, id) => report.groups.find(entry => entry.id === id);

/* Zu wenige: Hinweis statt Tabelle, offene Trades zaehlen nicht. */
assert.deepStrictEqual(bericht([]), { ready: false, n: 0, missing: 3 });
assert.deepStrictEqual(bericht([trade(1), trade(-1), trade(0, { result: 'open' })]), {
  ready: false,
  n: 2,
  missing: 1,
});
assert.strictEqual(bericht([trade(1), trade(-1), trade(1)]).ready, true);

/* Zeitraum: heute zaehlt als erster von sieben Tagen. */
const alt = datum => trade(1, { trade_date: datum });
const zeit = [alt('2026-12-16'), alt('2026-12-15'), alt('2026-11-23'), alt('2026-11-22')];
assert.strictEqual(bericht(zeit, 'week').n, 1);
assert.strictEqual(bericht(zeit, 'month').n, 3);
assert.strictEqual(bericht(zeit, 'all').n, 4);

/* Beste und schwaechste Seite. */
let r = bericht([
  trade(2),
  trade(1),
  trade(-1, { session: 'Asia', setup: ' counter ' }),
  trade(-1, { session: 'Asia', setup: 'Breakout' }),
  trade(3, { session: 'Pre-Market', setup: 'Ohne Setup' }),
]);
assert.strictEqual(r.unit, 'R');
assert.deepStrictEqual(gruppe(r, 'session').best, { label: 'US-Cash', n: 2, avg: 1.5 });
assert.deepStrictEqual(gruppe(r, 'session').worst, { label: 'Asia', n: 2, avg: -1 });
assert.strictEqual(
  gruppe(r, 'session').ranked.length,
  2,
  'ein einzelner Trade wird nicht zur besten Session',
);
assert.deepStrictEqual(
  gruppe(r, 'setup').ranked.map(entry => [entry.label, entry.n]),
  [['Counter', 3]],
  'Schreibweise egal, „Ohne Setup“ zählt nicht',
);
assert.strictEqual(gruppe(r, 'setup').best, null, 'eine Gruppe ist kein Vergleich');

/* Gleichstand ist weder stark noch schwach. */
r = bericht([trade(1), trade(1), trade(1, { session: 'Asia' }), trade(1, { session: 'Asia' })]);
assert.strictEqual(gruppe(r, 'session').best, null);

/* Uhrzeit: Ortszeit, nur Eintraege vom Handelstag selbst. */
assert.strictEqual(app.lauf(`insightHour(${JSON.stringify(trade(1))}).label`), '14–16 Uhr');
assert.strictEqual(
  app.lauf(`insightHour(${JSON.stringify(trade(1, { trade_date: '2026-12-21' }))})`),
  null,
  'nachgetragen',
);
assert.strictEqual(
  app.lauf(`insightHour(${JSON.stringify(trade(1, { created_at: null }))})`),
  null,
);

/* Fehlt bei einem Trade das Risiko, rechnet alles in Dollar statt gemischt. */
r = bericht([trade(1), trade(1), trade(0, { pnl_usd: 200, result: 'win' })]);
assert.strictEqual(r.unit, 'USD');
assert.strictEqual(r.avg, 100);

/* Regel-Treue. */
const regel = werte => app.lauf(`insightRuleState(${JSON.stringify(trade(1, werte))})`);
assert.strictEqual(regel({}), true);
assert.strictEqual(regel({ rule_score: 80 }), false);
assert.strictEqual(regel({ followed_plan: false }), false);
assert.strictEqual(regel({ method: 'fabio', pre_trade_checklist: {}, rule_score: 0 }), true);
assert.strictEqual(
  regel({ method: null, pre_trade_checklist: {}, followed_plan: false }),
  null,
  'Altbestand: Vorgabewert ist keine Antwort',
);
r = bericht([
  trade(2),
  trade(1),
  trade(-1, { followed_plan: false }),
  trade(-2, { followed_plan: false }),
]);
assert.deepStrictEqual(r.rules, { kept: { n: 2, avg: 1.5 }, broken: { n: 2, avg: -1.5 } });
assert.match(r.findings[0], /eingehaltenen Regeln .*\+1,50 R.*gebrochenen bei −1,50 R/);

/* Gebrochene Regeln liefen besser: sagen, aber nicht als Rat verkaufen. */
r = bericht([
  trade(-1),
  trade(-1),
  trade(2, { followed_plan: false }),
  trade(2, { followed_plan: false }),
]);
assert.match(r.findings[0], /Zufall/);

/* Immer ein bis drei Saetze. */
const listen = [
  [trade(1), trade(1), trade(1)],
  [trade(0), trade(0), trade(0)],
  [
    trade(2),
    trade(2),
    trade(-1, { session: 'Asia', followed_plan: false }),
    trade(-1, { session: 'Asia', followed_plan: false }),
  ],
];
listen.forEach(liste => {
  const { findings } = bericht(liste);
  assert.ok(findings.length >= 1 && findings.length <= 3);
  findings.forEach(text => assert.doesNotMatch(text, /NaN|undefined|null/));
});
assert.strictEqual(bericht(listen[2]).findings.length, 3);

/* Zeichnen: eigene Texte escaped, Hinweis bei zu wenigen Trades. */
app.lauf('trades = []; renderInsights()');
assert.match(app.knoten.tradingInsights.innerHTML, /Noch 3 Trades, dann geht es los/);
const boese = { setup: '<img src=x>' };
app.lauf(
  `trades = ${JSON.stringify([trade(1, boese), trade(1, boese), trade(-1), trade(-1)])}; setInsightRange('all')`,
);
assert.match(app.knoten.tradingInsights.innerHTML, /Regel-Treue: 4 von 4/);
assert.doesNotMatch(app.knoten.tradingInsights.innerHTML, /<img/);

/* ================= Trader-Typ-Test ================= */

const fragen = plain(app.lauf('TRADER_TYPE_QUESTIONS'));
const themen = plain(app.lauf('TRADER_TYPE_TOPICS'));
assert.strictEqual(fragen.length, 10);
assert.strictEqual(Object.keys(themen).length, 5);
Object.keys(themen).forEach(topic =>
  assert.strictEqual(fragen.filter(frage => frage.topic === topic).length, 2, topic),
);
fragen.forEach(frage =>
  assert.deepStrictEqual(
    frage.options.map(option => option[1]).sort(),
    [0, 1, 2, 3],
    `${frage.id}: jede Stufe genau einmal`,
  ),
);
const antworten = punkte =>
  Object.fromEntries(
    fragen.map(frage => [
      frage.id,
      frage.options.findIndex(option => option[1] === (punkte[frage.topic] ?? 0)),
    ]),
  );
const ergebnis = werte => plain(app.lauf(`traderTypeResult(${JSON.stringify(werte)})`));

for (const topic of Object.keys(themen)) {
  const profil = ergebnis(antworten({ [topic]: 3 }));
  assert.strictEqual(profil.type, themen[topic].type);
  assert.strictEqual(profil.traps[0].topic, topic);
  assert.strictEqual(profil.traps[0].level, 'stark');
  assert.strictEqual(profil.traps.length, 3);
  assert.strictEqual(new Set(profil.traps.map(trap => trap.rule)).size, 3, 'drei Gegenregeln');
}
assert.strictEqual(ergebnis(antworten({})).type, 'Plan-Typ');
assert.strictEqual(ergebnis(antworten({})).traps[0].level, 'kaum');
assert.deepStrictEqual(
  ergebnis(antworten({ menge: 3, fomo: 2, gewinne: 1 })).traps.map(trap => trap.topic),
  ['menge', 'fomo', 'gewinne'],
);
assert.strictEqual(ergebnis({ q1: 0 }), null, 'unvollständig ergibt kein Profil');
assert.strictEqual(ergebnis({ ...antworten({}), q3: 9 }), null);

const durchlaufen = (ziel, punkte) => {
  ziel.lauf('traderTypeStart()');
  const wahl = antworten(punkte);
  fragen.forEach(frage => ziel.lauf(`traderTypeAnswer(${wahl[frage.id]})`));
};

(async () => {
  /* Eigene Daten von Chris bleiben Zeichen fuer Zeichen gleich. */
  const dna = {
    'chris-trader-dna-replay-v1::chris': '[{"id":"alt"}]',
    'chris-trader-dna-50k-check-v1::chris': '{"day":"x"}',
    'chrova-trader-dna-colors-v1::chris': '{"blau":29}',
    'chrova-trading-tools::chris': '{"calc":{"at":5}}',
  };
  const chris = laden({ userId: 'chris', profil: { is_admin: true }, speicher: { ...dna } });
  durchlaufen(chris, { fomo: 3 });
  Object.entries(dna).forEach(([key, value]) => assert.strictEqual(chris.speicher[key], value));
  assert.ok(chris.speicher['chrova-trader-type::chris']);
  assert.deepStrictEqual(Object.keys(chris.geschrieben[0][1]).sort(), [
    'trader_type',
    'updated_at',
    'user_id',
  ]);
  assert.strictEqual(chris.geschrieben[0][0], 'trading_tools');
  assert.strictEqual(chris.geschrieben[0][1].user_id, 'chris');

  /* Anderes Konto am selben Geraet sieht nichts davon. */
  const bert = laden({ userId: 'bert', speicher: chris.speicher });
  assert.match(bert.lauf('traderTypeHtml()'), /Test starten/);

  /* Wiederholen: bis zum Ende bleibt das alte Ergebnis, danach gilt das neue. */
  const vorher = chris.speicher['chrova-trader-type::chris'];
  chris.lauf('traderTypeStart(); traderTypeAnswer(0); traderTypeBack(); traderTypeBack()');
  assert.strictEqual(chris.speicher['chrova-trader-type::chris'], vorher);
  assert.match(chris.lauf('traderTypeHtml()'), /Impuls-Typ/);
  durchlaufen(chris, { gewinne: 3 });
  assert.match(chris.lauf('traderTypeHtml()'), /Absicherungs-Typ/);
  chris.lauf('resetSessionMemory()');
  assert.strictEqual(chris.lauf('traderTypeState'), null);

  /* Nur Laden schreibt nichts. Neuerer Stand vom Server gewinnt. */
  const server = laden({ zeile: { trader_type: { at: 99, answers: antworten({ menge: 3 }) } } });
  await server.lauf('loadTraderType()');
  assert.match(server.lauf('traderTypeHtml()'), /Viel-Trader-Typ/);
  assert.deepStrictEqual(server.geschrieben, []);

  /* Lokal neuer, z. B. vor der Migration gemacht: wird nachgereicht. */
  const nachzug = laden({
    speicher: {
      'chrova-trader-type::anna': JSON.stringify({ at: 9, answers: antworten({ regeln: 3 }) }),
    },
    zeile: { trader_type: {} },
  });
  await nachzug.lauf('loadTraderType()');
  assert.strictEqual(nachzug.geschrieben[0][1].trader_type.at, 9);

  /* Spalte fehlt: Test laeuft lokal weiter, kein Fehler. */
  const ohne = laden({
    fehler: { code: 'PGRST204', message: "Could not find the 'trader_type' column" },
  });
  await ohne.lauf('loadTraderType()');
  assert.strictEqual(ohne.lauf('traderTypeRemote'), false);
  durchlaufen(ohne, { verlust: 3 });
  assert.match(ohne.lauf('traderTypeHtml()'), /Revanche-Typ[\s\S]*Gespeichert auf diesem Gerät/);
  assert.doesNotMatch(
    lies('modules/risktools.js'),
    /trader_type/,
    'fehlende Spalte darf den Rechner-Abgleich nicht treffen',
  );

  /* ================= Vorlage ohne Trading ================= */

  const neu = laden({ userId: 'neu' });
  neu.lauf('chrovaLoadPrefs(); homeLayoutLoad(); chrovaShowOnboarding()');
  neu.lauf('chrovaOnboardNext(); chrovaOnboardNext()');
  assert.match(neu.knoten.onboardModal.innerHTML, /Alltag & Fitness \(ohne Trading\)/);
  neu.lauf('chrovaOnboardPickEveryday()');
  assert.match(neu.knoten.onboardModal.innerHTML, /chrovaFinishOnboarding/, 'direkt fertig');
  neu.lauf('chrovaFinishOnboarding()');
  assert.strictEqual(neu.lauf('chrovaEffectivePrefs().onboardingDone'), true);
  assert.strictEqual(neu.lauf('chrovaEffectivePrefs().areas.join()'), 'body,focus');
  assert.strictEqual(neu.lauf('seite'), 'today');
  assert.strictEqual(
    neu.lauf('chrovaVisibleMobileTabs().join()'),
    'today,fitness,ich',
    'kein Trading, kein Wissen',
  );
  ['trading', 'learnpath', 'traderdna', 'library'].forEach(page =>
    assert.strictEqual(neu.lauf(`chrovaPageAllowed('${page}')`), false, page),
  );
  const module = plain(neu.lauf('homeLayoutVisibleIds()'));
  ['tasks', 'habits', 'water'].forEach(id => assert.ok(module.includes(id), id));
  ['bento', 'learn', 'news', 'risk', 'overview'].forEach(id => assert.ok(!module.includes(id), id));

  /* Spaeter umschalten: Trading kommt dazu, Fitness und Fokus bleiben. */
  neu.lauf("chrovaPickLevel('anfaenger')");
  assert.strictEqual(neu.lauf('chrovaEffectivePrefs().areas.join()'), 'trading,body,focus');

  /* Eigene Startseite ueberlebt den Wechsel in beide Richtungen. */
  const eigen = laden({ userId: 'eigen' });
  eigen.lauf(
    "chrovaLoadPrefs(); chrovaSetPrefs({ level: 'fortgeschritten', areas: ['trading', 'focus'], onboardingDone: true }); homeLayoutLoad(); homeLayoutToggle('quote', false)",
  );
  const layout = eigen.speicher['chrova-home-layout::eigen'];
  eigen.lauf('chrovaApplyEveryday()');
  assert.strictEqual(eigen.lauf("homeLayoutVisibleIds().includes('bento')"), false);
  eigen.lauf("chrovaPickLevel('fortgeschritten')");
  assert.strictEqual(eigen.speicher['chrova-home-layout::eigen'], layout);

  /* Admin bleibt Profi mit allen Bereichen. */
  const admin = laden({ userId: 'chris', profil: { is_admin: true } });
  admin.lauf("chrovaLoadPrefs(); chrovaApplyEveryday(); chrovaPickLevel('anfaenger')");
  assert.strictEqual(admin.lauf('chrovaEffectivePrefs().level'), 'profi');
  assert.strictEqual(admin.lauf('chrovaEffectivePrefs().areas.length'), 3);

  /* ================= Migration und Einbau ================= */

  assert.match(
    migration,
    /alter table public\.trading_tools\s+add column if not exists trader_type/,
  );
  assert.doesNotMatch(
    migration.replace(/--.*$/gm, ''),
    /drop |profiles|service_role|update |delete /i,
  );
  assert.match(migration, /select pg_notify\(\s*'pgrst',\s*'reload schema'\s*\);\s*$/);
  /* Die Tabelle sichert backup.js komplett, die neue Spalte ist damit dabei. */
  assert.match(lies('modules/backup.js'), /name:\s*'trading_tools',\s*conflict:\s*'user_id'/);
  assert.match(lies('modules/backup.js'), /from\(table\)\.select\('\*'\)/);
  assert.strictEqual((index.match(/data-tt-root/g) || []).length, 2);
  assert.match(index, /id="traderWay"[^>]*data-area="trading"/);
  for (const file of [
    'modules/insights.js',
    'modules/tradertype.js',
    'styles-insights.css',
    'modules/prefs.js',
    'modules/weekly.js',
    'modules/today.js',
    'modules/home.js',
  ]) {
    const muster = new RegExp(file.replace(/\./g, '\\.') + '\\?v=(\\d+)');
    assert.ok(index.match(muster), file + ' fehlt in index.html');
    assert.strictEqual(index.match(muster)[1], sw.match(muster)[1], file + ': Version weicht ab');
  }
  console.log('insights, tradertype, vorlage: OK');
})().catch(error => {
  console.error(error);
  process.exit(1);
});

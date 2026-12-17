/* Reset pro Lern-Ordner und für alle Ordner: nur Lese- und Quiz-Schlüssel
   der gewählten Kurse, lokal und in orderflow_progress. Fremde Schlüssel
   und andere Tabellen bleiben. Ein fehlgeschlagener Cloud-Schreibvorgang
   lässt den Stand stehen, damit der Reload ihn nicht zurückholt. */

const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

const dateien = [
  'modules/orderflow-data.js',
  'modules/orderflow.js',
  'modules/fabio-data.js',
  'modules/fabio.js',
  'modules/footprint-data.js',
  'modules/footprint.js',
  'modules/intentios-data.js',
  'modules/intentios.js',
  'modules/vorwald-data.js',
  'modules/vorwald.js',
  'modules/basics-data.js',
  'modules/basics.js',
  'modules/learn-reset.js',
];

const elemente = {};
const element = id =>
  (elemente[id] ||= {
    innerHTML: '',
    value: '',
    hidden: false,
    classList: { add() {}, remove() {} },
    querySelector: () => ({ src: '' }),
  });

let gespeichert = null;
const tabellen = [];
let upsertFehler = null;
let confirmQueue = [];
const confirmTexte = [];
const alerts = [];
const speicher = {};

function supabase() {
  return {
    from(tabelle) {
      tabellen.push(tabelle);
      return {
        select: () => ({
          eq: () => ({ maybeSingle: async () => ({ data: gespeichert, error: null }) }),
        }),
        upsert: async (zeile, optionen) => {
          assert.strictEqual(optionen?.onConflict, 'user_id');
          if (upsertFehler) return { error: upsertFehler };
          gespeichert = JSON.parse(JSON.stringify(zeile));
          return { error: null };
        },
      };
    },
  };
}

const context = vm.createContext({
  console,
  sb: supabase(),
  currentUser: { id: 'u1' },
  $: sel => (sel.startsWith('#') ? element(sel.slice(1)) : null),
  escapeHtml: v =>
    String(v ?? '').replace(
      /[&<>"']/g,
      ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' })[ch],
    ),
  showPage: () => {},
  confirm: message => {
    confirmTexte.push(String(message));
    return confirmQueue.length ? confirmQueue.shift() : false;
  },
  alert: message => {
    alerts.push(String(message));
  },
  window: { scrollTo() {} },
  localStorage: {
    getItem: k => speicher[k] ?? null,
    setItem: (k, v) => {
      speicher[k] = String(v);
    },
  },
});

dateien.forEach(datei => vm.runInContext(fs.readFileSync(datei, 'utf8'), context));
const wert = ausdruck => vm.runInContext(ausdruck, context);
const imKurs = code => vm.runInContext(code, context);

function idsAus(parts, quiz) {
  const ids = [];
  (parts || []).forEach(part => (part.lessons || []).forEach(lesson => ids.push(lesson.id)));
  if (Array.isArray(quiz)) quiz.forEach(frage => ids.push(frage.id));
  else
    Object.values(quiz || {}).forEach(liste => (liste || []).forEach(frage => ids.push(frage.id)));
  return ids;
}

const kurse = [
  ['orderflow', wert('ORDERFLOW_PARTS'), wert('ORDERFLOW_QUIZ')],
  ['fabio', wert('FABIO_PARTS'), wert('FABIO_QUIZ')],
  ['footprint', wert('FOOTPRINT_PARTS'), wert('FOOTPRINT_QUIZ')],
  ['intentios', wert('INTENTIOS_PARTS'), wert('INTENTIOS_QUIZ')],
  ['basics', wert('BASICS_PARTS'), wert('BASICS_QUIZ')],
  ['vorwald', wert('VORWALD_PARTS'), wert('VORWALD_QUIZ')],
];
const vorwaldMega = idsAus([], wert('VORWALD_MEGA'));
const alleIds = kurse.flatMap(([, parts, quiz]) => idsAus(parts, quiz)).concat(vorwaldMega);

alleIds.forEach(id => {
  const treffer = kurse.filter(([ordner]) =>
    wert(`learnFolderOwns(${JSON.stringify(ordner)}, ${JSON.stringify(id)})`),
  );
  assert.strictEqual(
    treffer.length,
    1,
    `${id} gehört genau einem Ordner, war ${treffer.map(t => t[0]).join(',')}`,
  );
});
vorwaldMega.forEach(id =>
  assert.strictEqual(wert(`learnFolderOwns('vorwald', ${JSON.stringify(id)})`), true),
);
['fpTrainer', 'tvDna', 'tvProfile', 'tvMega'].forEach(key => {
  const treffer = kurse.filter(([ordner]) =>
    wert(`learnFolderOwns(${JSON.stringify(ordner)}, ${JSON.stringify(key)})`),
  );
  assert.strictEqual(treffer.length, 1, key);
});
assert.strictEqual(wert("learnFolderOwns('footprint', 'fpTrainer')"), true);
assert.strictEqual(wert("learnFolderOwns('fabio', 'fpTrainer')"), false);
assert.strictEqual(wert("learnFolderOwns('fabio', 'fp1.1')"), false);
assert.strictEqual(wert("learnFolderOwns('vorwald', 't-notiz')"), false);
assert.strictEqual(wert("learnAnyFolderOwns('__days')"), false);
assert.strictEqual(wert("learnAnyFolderOwns('t-notiz')"), false);

function saeen() {
  imKurs(`
    orderflowProgress.read = {
      '0.1': '2026-01-01',
      '1.1': '2026-01-02',
      'f1.1': '2026-01-03',
      'fp1.1': '2026-01-04',
      'it1.1': '2026-01-05',
      'gb1.1': '2026-01-06',
      'tv1.1': '2026-01-07',
      'tv10.1': '2026-01-08',
      't-notiz': '2026-01-09'
    };
    orderflowProgress.answers = {
      '1-1': true,
      'f2-1': false,
      'fp1-1': true,
      fpTrainer: { auktion: { r: 4, t: 5 }, ungleich: { r: 1, t: 2 } },
      'it1-1': false,
      'gb1-1': true,
      'tv2-1': true,
      'tvm-01': false,
      tvDna: { type: 'swing' },
      tvProfile: { plus: { koralle: 1 } },
      tvMega: { bestPct: 80, best: 8, bestOf: 10, streak: 2, bestStreak: 4, rounds: 1 },
      __days: { '2026-01-02': { l: 1, q: 2, c: 0, done: false } },
      't-notiz': true
    };
    fabioQuiz = { ids: ['f2-1'], pos: 0 };
    fabioView = { mode: 'quiz' };
    footprintTrainer = { mode: 'auktion' };
    vorwaldQuiz = { ids: ['tvm-01'], kind: 'mega' };
  `);
}

function gelesen() {
  return wert('JSON.parse(JSON.stringify(orderflowProgress.read))');
}
function antworten() {
  return wert('JSON.parse(JSON.stringify(orderflowProgress.answers))');
}

(async () => {
  const index = fs.readFileSync('index.html', 'utf8');
  const worker = fs.readFileSync('sw.js', 'utf8');
  const resetQuelle = fs.readFileSync('modules/learn-reset.js', 'utf8');
  assert.match(index, /askResetAllLearnCourses\(\)/);
  assert.match(index, /Alle Lern-Ordner zurücksetzen/);
  assert.match(index, /Trading-Journal, Körper/);
  assert.match(worker, /learn-reset\.js\?v=\d+/);
  [
    'learn-reset.js',
    'orderflow.js',
    'fabio.js',
    'footprint.js',
    'intentios.js',
    'vorwald.js',
    'basics.js',
    'styles.css',
  ].forEach(name => {
    const fund = text =>
      (text.match(new RegExp(name.replace(/\./g, '\\.') + '\\?v=(\\d+)')) || [])[1];
    assert.ok(fund(index), `${name} fehlt in index.html`);
    assert.strictEqual(fund(index), fund(worker), `${name}: Version in index.html und sw.js`);
  });
  assert.match(worker, /^const CACHE\s*=\s*'cprb-[a-z0-9-]+';/m);
  assert.ok(index.indexOf('modules/basics.js') < index.indexOf('modules/learn-reset.js'));
  assert.ok(index.indexOf('modules/vorwald.js') < index.indexOf('modules/learn-reset.js'));
  assert.ok(index.indexOf('modules/learn-reset.js') < index.indexOf('modules/boost.js'));
  [
    'trading_journal',
    'daily_tasks',
    'daily_focus',
    'fitness_sessions',
    'vision_goals',
    'diary_pages',
    'academy_notes',
    'library_books',
    'habits',
  ].forEach(name => assert.ok(!resetQuelle.includes(name), `${name} darf der Reset nicht kennen`));

  await context.loadOrderflow();
  context.renderOrderflow();
  context.renderFabio();
  context.renderFootprint();
  context.renderIntentios();
  context.renderBasics();
  context.renderVorwald();
  assert.match(element('orderflowRoot').innerHTML, /askResetLearnCourse\('orderflow'\)/);
  assert.match(element('fabioRoot').innerHTML, /askResetLearnCourse\('fabio'\)/);
  assert.match(element('footprintRoot').innerHTML, /askResetLearnCourse\('footprint'\)/);
  assert.match(element('intentiosRoot').innerHTML, /askResetLearnCourse\('intentios'\)/);
  assert.match(element('basicsRoot').innerHTML, /askResetLearnCourse\('basics'\)/);
  assert.match(element('vorwaldRoot').innerHTML, /askResetVorwald\(\)/);
  assert.match(element('fabioRoot').innerHTML, /Lese- &amp; Quiz-Fortschritt zurücksetzen/);
  assert.match(element('fabioRoot').innerHTML, /Fabio Valentini/);
  assert.match(element('intentiosRoot').innerHTML, /Intentio/);

  saeen();
  confirmQueue = [false];
  confirmTexte.length = 0;
  const abbruch = await context.askResetLearnCourse('fabio');
  assert.strictEqual(abbruch, false);
  assert.match(confirmTexte[0], /Fabio Valentini/);
  assert.match(confirmTexte[0], /Andere Lern-Ordner bleiben/);
  assert.strictEqual(gelesen()['f1.1'], '2026-01-03', 'Abbruch löscht nichts');
  assert.strictEqual(tabellen.includes('trading_journal'), false);

  confirmQueue = [true];
  const fabioWeg = await context.askResetLearnCourse('fabio');
  assert.strictEqual(fabioWeg, true);
  assert.strictEqual(gelesen()['f1.1'], undefined);
  assert.strictEqual(antworten()['f2-1'], undefined);
  assert.strictEqual(wert('fabioQuiz'), null);
  assert.strictEqual(wert('fabioView.mode'), 'overview');
  assert.strictEqual(wert('fabioStats().read'), 0);
  ['0.1', '1.1', 'fp1.1', 'it1.1', 'gb1.1', 'tv1.1', 'tv10.1', 't-notiz'].forEach(key =>
    assert.ok(gelesen()[key], `${key} bleibt nach Fabio-Reset`),
  );
  assert.strictEqual(antworten()['1-1'], true);
  assert.strictEqual(antworten()['fp1-1'], true);
  assert.strictEqual(antworten().fpTrainer.auktion.r, 4);
  assert.strictEqual(antworten()['it1-1'], false);
  assert.strictEqual(antworten()['gb1-1'], true);
  assert.strictEqual(antworten()['tv2-1'], true);
  assert.strictEqual(antworten()['tvm-01'], false);
  assert.strictEqual(antworten().tvDna.type, 'swing');
  assert.strictEqual(antworten().__days['2026-01-02'].l, 1);
  assert.strictEqual(antworten()['t-notiz'], true);

  const vorReload = gelesen();
  await context.loadOrderflow();
  assert.deepStrictEqual(gelesen(), vorReload, 'Reload holt den Fabio-Reset nicht zurück');
  assert.strictEqual(antworten()['f2-1'], undefined);
  assert.strictEqual(antworten().fpTrainer.auktion.r, 4);
  assert.strictEqual(gespeichert.user_id, 'u1');
  assert.ok(!gespeichert.read['f1.1']);
  assert.strictEqual(
    JSON.parse(speicher['cprb-orderflow-progress::u1']).read['fp1.1'],
    '2026-01-04',
  );

  confirmQueue = [true];
  await context.askResetLearnCourse('footprint');
  assert.strictEqual(gelesen()['fp1.1'], undefined);
  assert.strictEqual(antworten()['fp1-1'], undefined);
  assert.strictEqual(antworten().fpTrainer, undefined);
  assert.strictEqual(wert('footprintTrainer'), null);
  assert.strictEqual(wert('footprintStats().trainerRight'), 0);
  assert.ok(gelesen()['f1.1'] === undefined);
  assert.ok(gelesen()['1.1']);
  assert.ok(gelesen()['it1.1']);

  confirmQueue = [true];
  await context.askResetLearnCourse('orderflow');
  assert.strictEqual(gelesen()['1.1'], undefined);
  assert.strictEqual(gelesen()['0.1'], undefined);
  assert.strictEqual(antworten()['1-1'], undefined);
  assert.ok(gelesen()['it1.1']);
  assert.ok(gelesen()['gb1.1']);
  assert.ok(gelesen()['tv1.1']);

  confirmQueue = [true];
  await context.askResetLearnCourse('intentios');
  assert.strictEqual(gelesen()['it1.1'], undefined);
  assert.strictEqual(antworten()['it1-1'], undefined);
  assert.ok(gelesen()['gb1.1']);
  assert.ok(gelesen()['tv10.1']);

  confirmQueue = [true];
  await context.askResetLearnCourse('basics');
  assert.strictEqual(gelesen()['gb1.1'], undefined);
  assert.strictEqual(antworten()['gb1-1'], undefined);
  assert.ok(gelesen()['tv1.1']);
  assert.strictEqual(antworten().tvMega.bestPct, 80);

  confirmQueue = [true];
  await context.askResetVorwald();
  Object.keys(gelesen()).forEach(key => assert.ok(!key.startsWith('tv'), key));
  Object.keys(antworten()).forEach(key => assert.ok(!key.startsWith('tv'), key));
  assert.strictEqual(gelesen()['t-notiz'], '2026-01-09');
  assert.strictEqual(antworten()['t-notiz'], true);
  assert.strictEqual(antworten().__days['2026-01-02'].q, 2);
  assert.strictEqual(wert('vorwaldStats().read'), 0);
  assert.strictEqual(wert('vorwaldQuiz'), null);

  saeen();
  upsertFehler = null;
  await context.saveOrderflow();
  confirmQueue = [false];
  confirmTexte.length = 0;
  assert.strictEqual(await context.askResetAllLearnCourses(), false);
  assert.match(confirmTexte[0], /ALLE Lern-Ordner/);
  assert.match(confirmTexte[0], /Trading-Journal/);
  assert.strictEqual(confirmTexte.length, 1, 'ohne erste Zusage keine zweite Frage');
  assert.ok(gelesen()['f1.1']);
  assert.ok(gelesen()['tv1.1']);

  confirmQueue = [true, false];
  confirmTexte.length = 0;
  assert.strictEqual(await context.askResetAllLearnCourses(), false);
  assert.match(confirmTexte[1], /Letzte Bestätigung/);
  assert.ok(gelesen()['fp1.1'], 'zweite Absage löscht nichts');
  assert.ok(antworten().tvDna);

  const vorFehler = gelesen();
  const vorFehlerAntworten = antworten();
  upsertFehler = { message: 'Netz weg', code: '08000' };
  alerts.length = 0;
  confirmQueue = [true];
  assert.strictEqual(await context.askResetLearnCourse('intentios'), false);
  assert.match(alerts[0], /nicht zurückgesetzt/);
  assert.deepStrictEqual(gelesen(), vorFehler, 'Fehler stellt den Stand nicht um');
  assert.deepStrictEqual(antworten(), vorFehlerAntworten);
  await context.loadOrderflow();
  assert.ok(gelesen()['it1.1'], 'Reload nach Fehler bringt Intentio nicht weg');

  upsertFehler = { code: '42P01', message: 'relation orderflow_progress does not exist' };
  alerts.length = 0;
  confirmQueue = [true, true];
  assert.strictEqual(await context.askResetAllLearnCourses(), true);
  assert.strictEqual(alerts.length, 0, 'fehlende Tabelle ist kein Fehler');
  assert.strictEqual(wert('orderflowRemote'), false);
  ['0.1', '1.1', 'f1.1', 'fp1.1', 'it1.1', 'gb1.1', 'tv1.1', 'tv10.1'].forEach(key =>
    assert.strictEqual(gelesen()[key], undefined, key),
  );
  assert.strictEqual(antworten()['1-1'], undefined);
  assert.strictEqual(antworten()['f2-1'], undefined);
  assert.strictEqual(antworten().fpTrainer, undefined);
  assert.strictEqual(antworten().tvMega, undefined);
  assert.strictEqual(antworten().tvDna, undefined);
  assert.strictEqual(gelesen()['t-notiz'], '2026-01-09');
  assert.strictEqual(antworten().__days['2026-01-02'].l, 1);
  assert.strictEqual(wert('orderflowStats().read'), 0);
  assert.strictEqual(wert('fabioStats().read'), 0);
  assert.strictEqual(wert('intentiosStats().read'), 0);
  assert.strictEqual(wert('basicsStats().read'), 0);
  assert.strictEqual(wert('vorwaldStats().read'), 0);
  assert.strictEqual(wert('footprintStats().read'), 0);

  const lokal = JSON.parse(speicher['cprb-orderflow-progress::u1']);
  assert.deepStrictEqual(lokal.read, JSON.parse(JSON.stringify(gelesen())));
  assert.deepStrictEqual(lokal.answers, JSON.parse(JSON.stringify(antworten())));
  context.sb = {
    from(tabelle) {
      tabellen.push(tabelle);
      return {
        select: () => ({
          eq: () => ({
            maybeSingle: async () => ({
              data: null,
              error: { code: '42P01', message: 'relation orderflow_progress does not exist' },
            }),
          }),
        }),
      };
    },
  };
  await context.loadOrderflow();
  assert.deepStrictEqual(
    JSON.parse(JSON.stringify(gelesen())),
    lokal.read,
    'ohne Tabelle bleibt der lokale Reset',
  );
  assert.ok(
    tabellen.every(name => name === 'orderflow_progress'),
    tabellen.join(','),
  );

  console.log('learn-reset.test.js grün');
})().catch(err => {
  console.error(err);
  process.exit(1);
});

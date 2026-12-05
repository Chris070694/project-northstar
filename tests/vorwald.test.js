/* Tom-Vorwald-Kurs: Inhalt vollständig, Fortschritt teilt sich die Zeile mit dem
   Orderflow-Bootcamp, ohne dessen Zahlen zu verfälschen, Seite ist verdrahtet. */

const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

const ofDaten = fs.readFileSync('modules/orderflow-data.js', 'utf8');
const ofQuelle = fs.readFileSync('modules/orderflow.js', 'utf8');
const daten = fs.readFileSync('modules/vorwald-data.js', 'utf8');
const quelle = fs.readFileSync('modules/vorwald.js', 'utf8');
const index = fs.readFileSync('index.html', 'utf8');
const app = fs.readFileSync('app.js', 'utf8');
const core = fs.readFileSync('modules/core.js', 'utf8');
const serviceWorker = fs.readFileSync('sw.js', 'utf8');

// ---------------------------------------------------------------------------
// Gefakte Umgebung wie in orderflow.test.js
// ---------------------------------------------------------------------------
const elemente = {};
const element = id =>
  (elemente[id] ||= {
    innerHTML: '',
    classList: { add() {}, remove() {} },
    querySelector: () => ({ src: '' }),
  });
let gespeichert = null;
const sb = {
  from(tabelle) {
    assert.strictEqual(tabelle, 'orderflow_progress');
    return {
      select: () => ({
        eq: () => ({ maybeSingle: async () => ({ data: gespeichert, error: null }) }),
      }),
      upsert: async (zeile, optionen) => {
        assert.strictEqual(optionen?.onConflict, 'user_id');
        gespeichert = JSON.parse(JSON.stringify(zeile));
        return { error: null };
      },
    };
  },
};
const speicher = {};
const context = vm.createContext({
  console,
  sb,
  currentUser: { id: 'u1' },
  $: sel => (sel.startsWith('#') ? element(sel.slice(1)) : null),
  escapeHtml: v =>
    String(v ?? '').replace(
      /[&<>"']/g,
      ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' })[ch],
    ),
  showPage: () => {},
  alert: m => {
    throw new Error('Unerwarteter Alert: ' + m);
  },
  window: { scrollTo() {} },
  localStorage: {
    getItem: k => speicher[k] ?? null,
    setItem: (k, v) => {
      speicher[k] = String(v);
    },
  },
});
vm.runInContext(ofDaten, context);
vm.runInContext(ofQuelle, context);
vm.runInContext(daten, context);
vm.runInContext(quelle, context);
const wert = ausdruck => vm.runInContext(ausdruck, context);

// ---------------------------------------------------------------------------
// Inhalt
// ---------------------------------------------------------------------------
const teile = JSON.parse(JSON.stringify(wert('VORWALD_PARTS')));
const quiz = JSON.parse(JSON.stringify(wert('VORWALD_QUIZ')));
const lektionen = teile.flatMap(t => t.lessons);
const lektionsIds = lektionen.map(l => l.id);
const fragen = Object.values(quiz).flat();
const bootcampIds = JSON.parse(JSON.stringify(wert('ORDERFLOW_PARTS')))
  .flatMap(t => t.lessons.map(l => l.id))
  .concat(
    Object.values(JSON.parse(JSON.stringify(wert('ORDERFLOW_QUIZ'))))
      .flat()
      .map(q => q.id),
  );

assert.deepStrictEqual(
  teile.map(t => t.id),
  teile.map((_, i) => i + 1),
  'Teile laufen 1, 2, 3 …',
);
assert.strictEqual(new Set(lektionsIds).size, lektionsIds.length, 'Lektions-IDs eindeutig');
teile.forEach(t =>
  t.lessons.forEach(l => {
    assert.match(l.id, new RegExp(`^tv${t.id}\\.\\d+$`), `Lektion ${l.id} trägt tv und ihren Teil`);
    assert.ok(l.blocks.length > 0, `Lektion ${l.id} hat Inhalt`);
    assert.ok(
      l.blocks.some(b => b.merk),
      `Lektion ${l.id} endet mit einem Merksatz`,
    );
  }),
);
assert.strictEqual(new Set(fragen.map(q => q.id)).size, fragen.length, 'Quiz-IDs eindeutig');
Object.entries(quiz).forEach(([teil, liste]) =>
  liste.forEach(q => {
    assert.ok(q.id.startsWith(`tv${teil}-`), `Frage ${q.id} gehört zu Teil ${teil}`);
    assert.strictEqual(q.o.length, 4, `Frage ${q.id} hat vier Antworten`);
    assert.strictEqual(new Set(q.o).size, 4, `Frage ${q.id} hat keine doppelten Antworten`);
    assert.ok(q.e.length > 20, `Frage ${q.id} hat eine Erklärung`);
  }),
);
lektionsIds
  .concat(fragen.map(q => q.id))
  .forEach(id =>
    assert.ok(!bootcampIds.includes(id), `${id} kollidiert nicht mit dem Orderflow-Bootcamp`),
  );

// ---------------------------------------------------------------------------
// Verhalten
// ---------------------------------------------------------------------------
(async () => {
  await context.loadOrderflow();
  context.renderOrderflow();
  context.renderVorwald();
  let s = wert('vorwaldStats()');
  assert.deepStrictEqual(
    [s.read, s.lessons, s.right, s.questions],
    [0, lektionen.length, 0, fragen.length],
    'leerer Start',
  );
  assert.match(element('vorwaldRoot').innerHTML, /Los geht’s mit<\/span>1\.1 /, 'Start bei 1.1');
  assert.match(element('vorwaldTeaser').innerHTML, new RegExp(`0/${lektionen.length} Lektionen`));

  // Lektion öffnen: gelesen, gespeichert in derselben Zeile wie das Bootcamp
  await context.openVorwaldLesson('tv3.1');
  assert.ok(gespeichert.read['tv3.1'], 'gelesen gespeichert');
  const lektion = element('vorwaldRoot').innerHTML;
  assert.match(lektion, /<h2>3\.1 P, b und D/);
  assert.strictEqual((lektion.match(/class="tv-pbd"/g) || []).length, 3, 'P, b und D als Bild');
  assert.match(lektion, /Weiter: 3\.2/);
  await context.openVorwaldLesson('tv4.1');
  assert.match(element('vorwaldRoot').innerHTML, /class="of-table"/, 'Tabellen werden gezeichnet');
  assert.strictEqual(wert('orderflowStats().read'), 0, 'Bootcamp-Zähler bleibt unberührt');
  assert.match(element('orderflowTeaser').innerHTML, /0\/33 Lektionen/);

  // Letzte Lektion eines Teils führt ins Quiz
  await context.openVorwaldLesson('tv2.4');
  assert.match(element('vorwaldRoot').innerHTML, /startVorwaldQuiz\('2'\)/);

  // Quiz: richtig und falsch
  context.startVorwaldQuiz('2');
  const richtig = () => wert('vorwaldQuiz.options.findIndex(o => o.ok)');
  await context.answerVorwald(richtig());
  assert.strictEqual(gespeichert.answers['tv2-1'], true);
  assert.match(element('vorwaldRoot').innerHTML, /Richtig!/);
  context.nextVorwaldQuestion();
  await context.answerVorwald((richtig() + 1) % 4);
  assert.strictEqual(gespeichert.answers['tv2-2'], false);
  assert.deepStrictEqual([...wert('vorwaldWrongIds()')], ['tv2-2']);
  assert.strictEqual(wert('orderflowWrongIds().length'), 0, 'Bootcamp-Fehler bleiben getrennt');
  s = wert('vorwaldStats()');
  assert.deepStrictEqual([s.right, s.wrong], [1, 1]);

  // Fehler üben, dann richtig → verschwindet
  context.startVorwaldWrongQuiz();
  assert.deepStrictEqual([...wert('vorwaldQuiz.ids')], ['tv2-2']);
  await context.answerVorwald(richtig());
  context.nextVorwaldQuestion();
  assert.strictEqual(wert('vorwaldView.mode'), 'result');
  assert.strictEqual(wert('vorwaldWrongIds().length'), 0);

  // Bootcamp-Fortschritt bleibt erhalten, wenn Vorwald speichert
  await context.openOrderflowLesson('1.1');
  await context.openVorwaldLesson('tv3.2');
  assert.ok(gespeichert.read['1.1'] && gespeichert.read['tv3.2'], 'beide Kurse in einer Zeile');

  // Trader-Typ-Check: 8 Antworten, Typ gespeichert, Quiz-Zahlen unberührt
  context.showVorwaldOverview();
  assert.match(
    element('vorwaldRoot').innerHTML,
    /startVorwaldDna\(\)/,
    'Check-Karte in der Übersicht',
  );
  context.startVorwaldDna();
  const fragenDna = wert('VORWALD_DNA_QUESTIONS.length');
  for (let i = 0; i < fragenDna; i++) await context.answerVorwaldDna(i < 5 ? 3 : 0);
  assert.strictEqual(gespeichert.answers.tvDna.type, 'swing');
  assert.strictEqual(gespeichert.answers.tvDna.second, 'scalper');
  assert.strictEqual(wert('vorwaldView.mode'), 'dnaResult');
  assert.match(element('vorwaldRoot').innerHTML, /Swing-Trader/);
  s = wert('vorwaldStats()');
  assert.deepStrictEqual([s.right, s.wrong], [2, 0], 'Check zählt nicht als Quiz');
  context.showVorwaldOverview();
  assert.match(element('vorwaldRoot').innerHTML, /Dein Typ: Swing-Trader/);

  // Eigenes Profil: Formular speichern, Minus wird negativ, Baustellen stimmen
  context.showVorwaldOverview();
  assert.match(
    element('vorwaldRoot').innerHTML,
    /editVorwaldProfile\(\)/,
    'Profil-Karte ohne Werte',
  );
  context.editVorwaldProfile();
  const werte = {
    koralle: [47, 28],
    tuerkis: [28, 20],
    gelb: [23, 18],
    gruen: [41, 28],
    orange: [21, 16],
    blau: [29, 49],
    rot: [23, 19],
    lila: [18, 52],
  };
  Object.entries(werte).forEach(([k, [plus, minus]]) => {
    element('tvPlus_' + k).value = String(plus);
    element('tvMinus_' + k).value = String(minus);
  });
  await context.saveVorwaldProfile();
  assert.strictEqual(gespeichert.answers.tvProfile.minus.lila, -52, 'Minus immer negativ');
  assert.strictEqual(gespeichert.answers.tvProfile.plus.koralle, 47);
  const fokus = wert('vorwaldProfileFocus(vorwaldProfile())');
  assert.deepStrictEqual(
    [...fokus.blocks.map(c => c.key)],
    ['lila', 'blau'],
    'stärkste Widerstände',
  );
  assert.deepStrictEqual(
    [...fokus.strengths.map(c => c.key)],
    ['koralle', 'gruen'],
    'stärkster Antrieb',
  );
  assert.match(element('vorwaldRoot').innerHTML, /300 Trades/, 'Regel zu Lila');
  context.showVorwaldOverview();
  assert.match(element('vorwaldRoot').innerHTML, /Deine Baustellen/);
  s = wert('vorwaldStats()');
  assert.deepStrictEqual([s.right, s.wrong], [2, 0], 'Profil zählt nicht als Quiz');

  // -------------------------------------------------------------------------
  // Verdrahtung
  // -------------------------------------------------------------------------
  assert.match(
    index,
    /<section\s+id="vorwald"\s+class="page orderflow-page[^"]*"/,
    'Stile des Bootcamps greifen',
  );
  assert.match(index, /id="vorwaldRoot"/);
  assert.match(index, /id="vorwaldTeaser"/, 'Teaser in der Academy');
  assert.match(index, /class="nav"\s+data-page="vorwald"/, 'Seitenleiste');
  assert.match(index, /<button\s+data-page="vorwald">/, 'Wissen-Sheet auf dem Handy');
  assert.match(index, /modules\/vorwald-data\.js\?v=\d+/);
  assert.match(index, /modules\/vorwald\.js\?v=\d+/);
  assert.ok(
    index.indexOf('modules/orderflow.js') < index.indexOf('vorwald-data.js') &&
      index.indexOf('vorwald-data.js') < index.indexOf('modules/vorwald.js'),
    'Reihenfolge: orderflow.js, dann Vorwald-Daten, dann Vorwald-Modul',
  );
  assert.match(serviceWorker, /'\.\/modules\/vorwald-data\.js\?v=\d+'/);
  assert.match(serviceWorker, /'\.\/modules\/vorwald\.js\?v=\d+'/);
  assert.match(app, /renderIntentios\(\);\s*renderVorwald\(\)/, 'nach dem Laden des Fortschritts');
  assert.match(core, /mobileWissenPages\s*=\s*new Set\([^)]*'vorwald'/);

  console.log('vorwald.test.js grün');
})().catch(err => {
  console.error(err);
  process.exit(1);
});

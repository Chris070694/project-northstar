/* Futures-Basics: Inhalt vollständig, Fortschritt teilt sich die Zeile mit dem
   Orderflow-Bootcamp, ohne dessen Zahlen zu verfälschen, Seite ist verdrahtet. */

const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

const ofDaten = fs.readFileSync('modules/orderflow-data.js', 'utf8');
const ofQuelle = fs.readFileSync('modules/orderflow.js', 'utf8');
const daten = fs.readFileSync('modules/basics-data.js', 'utf8');
const quelle = fs.readFileSync('modules/basics.js', 'utf8');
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
const teile = JSON.parse(JSON.stringify(wert('BASICS_PARTS')));
const quiz = JSON.parse(JSON.stringify(wert('BASICS_QUIZ')));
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
    assert.match(l.id, new RegExp(`^gb${t.id}\\.\\d+$`), `Lektion ${l.id} trägt gb und ihren Teil`);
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
    assert.ok(q.id.startsWith(`gb${teil}-`), `Frage ${q.id} gehört zu Teil ${teil}`);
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
  context.renderBasics();
  let s = wert('basicsStats()');
  assert.deepStrictEqual(
    [s.read, s.lessons, s.right, s.questions],
    [0, lektionen.length, 0, fragen.length],
    'leerer Start',
  );
  assert.match(element('basicsRoot').innerHTML, /Los geht’s mit<\/span>1\.1 /, 'Start bei 1.1');
  assert.match(element('basicsTeaser').innerHTML, new RegExp(`0/${lektionen.length} Lektionen`));

  // Lektion öffnen: gelesen, gespeichert in derselben Zeile wie das Bootcamp
  await context.openBasicsLesson('gb2.4');
  assert.ok(gespeichert.read['gb2.4'], 'gelesen gespeichert');
  const lektion = element('basicsRoot').innerHTML;
  assert.match(lektion, /<h2>2\.4 Perpetual Future/);
  assert.match(lektion, /Funding/, 'Perpetual erklärt');
  assert.match(lektion, /Weiter: 2\.5/);
  await context.openBasicsLesson('gb3.4');
  assert.match(element('basicsRoot').innerHTML, /class="of-table"/, 'Tabellen werden gezeichnet');
  assert.strictEqual(wert('orderflowStats().read'), 0, 'Bootcamp-Zähler bleibt unberührt');
  assert.match(element('orderflowTeaser').innerHTML, /0\/33 Lektionen/);

  // Letzte Lektion eines Teils führt ins Quiz
  await context.openBasicsLesson('gb2.7');
  assert.match(element('basicsRoot').innerHTML, /startBasicsQuiz\('2'\)/);

  // Quiz: richtig und falsch
  context.startBasicsQuiz('2');
  const richtig = () => wert('basicsQuiz.options.findIndex(o => o.ok)');
  await context.answerBasics(richtig());
  assert.strictEqual(gespeichert.answers['gb2-1'], true);
  assert.match(element('basicsRoot').innerHTML, /Richtig!/);
  context.nextBasicsQuestion();
  await context.answerBasics((richtig() + 1) % 4);
  assert.strictEqual(gespeichert.answers['gb2-2'], false);
  assert.deepStrictEqual([...wert('basicsWrongIds()')], ['gb2-2']);
  assert.strictEqual(wert('orderflowWrongIds().length'), 0, 'Bootcamp-Fehler bleiben getrennt');
  s = wert('basicsStats()');
  assert.deepStrictEqual([s.right, s.wrong], [1, 1]);

  // Fehler üben, dann richtig → verschwindet
  context.startBasicsWrongQuiz();
  assert.deepStrictEqual([...wert('basicsQuiz.ids')], ['gb2-2']);
  await context.answerBasics(richtig());
  context.nextBasicsQuestion();
  assert.strictEqual(wert('basicsView.mode'), 'result');
  assert.strictEqual(wert('basicsWrongIds().length'), 0);

  // Bootcamp-Fortschritt bleibt erhalten, wenn Basics speichert
  await context.openOrderflowLesson('1.1');
  await context.openBasicsLesson('gb3.1');
  assert.ok(gespeichert.read['1.1'] && gespeichert.read['gb3.1'], 'beide Kurse in einer Zeile');

  // -------------------------------------------------------------------------
  // Verdrahtung
  // -------------------------------------------------------------------------
  assert.match(
    index,
    /<section\s+id="basics"\s+class="page orderflow-page[^"]*"/,
    'Stile des Bootcamps greifen',
  );
  assert.match(index, /id="basicsRoot"/);
  assert.match(index, /id="basicsTeaser"/, 'Teaser in der Academy');
  assert.match(index, /class="nav"\s+data-page="basics"/, 'Seitenleiste');
  assert.match(index, /<button\s+data-page="basics">/, 'Wissen-Sheet auf dem Handy');
  assert.match(index, /modules\/basics-data\.js\?v=\d+/);
  assert.match(index, /modules\/basics\.js\?v=\d+/);
  assert.ok(
    index.indexOf('modules/orderflow.js') < index.indexOf('basics-data.js') &&
      index.indexOf('basics-data.js') < index.indexOf('modules/basics.js'),
    'Reihenfolge: orderflow.js, dann Basics-Daten, dann Basics-Modul',
  );
  assert.match(serviceWorker, /'\.\/modules\/basics-data\.js\?v=\d+'/);
  assert.match(serviceWorker, /'\.\/modules\/basics\.js\?v=\d+'/);
  assert.match(app, /renderVorwald\(\);\s*renderBasics\(\)/, 'nach dem Laden des Fortschritts');
  assert.match(core, /mobileWissenPages\s*=\s*new Set\([^)]*'basics'/);

  console.log('basics.test.js grün');
})().catch(err => {
  console.error(err);
  process.exit(1);
});

/* Freitext Mega-Quiz: 45 Fragen, Active-Recall-Ablauf, Stapel, Speichern, Reset. */
const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

const index = fs.readFileSync('index.html', 'utf8');
const sw = fs.readFileSync('sw.js', 'utf8');
const core = fs.readFileSync('modules/core.js', 'utf8');
const app = fs.readFileSync('app.js', 'utf8');
const daten = fs.readFileSync('modules/megaquiz-data.js', 'utf8');
const quelle = fs.readFileSync('modules/megaquiz.js', 'utf8');
const css = fs.readFileSync('styles-megaquiz.css', 'utf8');
const ds = fs.readFileSync('styles-ds.css', 'utf8');
const lern = fs.readFileSync('modules/lernordner.js', 'utf8');

for (const datei of [
  'styles-megaquiz.css',
  'modules/megaquiz-data.js',
  'modules/megaquiz.js',
  'modules/core.js',
  'modules/lernordner.js',
  'styles-ds.css',
]) {
  const muster = new RegExp(datei.replace(/\./g, '\\.') + '\\?v=(\\d+)');
  assert.ok(index.match(muster), `${datei} fehlt in index.html`);
  assert.strictEqual(
    index.match(muster)?.[1],
    sw.match(muster)?.[1],
    `${datei}: Version in index.html und sw.js`,
  );
}

assert.match(sw, /^const CACHE\s*=\s*'cprb-chrova-\d+';/m);
assert.match(index, /<section id="megaquiz" class="page orderflow-page megaquiz-page"/);
assert.match(index, /Freitext Mega-Quiz/);
assert.match(index, /class="nav" data-page="megaquiz"/, 'Seitenleiste');
assert.match(index, /<button data-page="megaquiz">/, 'Wissen-Sheet');
assert.match(index, /id="megaquizTeaser"/, 'Teaser in der Academy');
assert.match(core, /mobileWissenPages\s*=\s*new Set\(\[[^\]]*'megaquiz'/);
assert.match(app, /renderMegaquiz\(\)/);
assert.ok(ds.includes("body[data-ds-page='megaquiz']"), 'Akzentfarbe');
assert.match(css, /textarea\.mq-answer/);
assert.match(css, /scroll-margin-bottom:\s*calc\(\s*140px\s*\+\s*var\(\s*--safe-bottom\s*\)\s*\)/);
assert.match(css, /\.megaquiz-page\.mq-focus > \.top/);
assert.match(css, /body\.ds-light \.megaquiz-page/);
assert.match(lern, /showPage\('megaquiz'\)/);
assert.match(index, /id="orderflowRoot"/, 'bestehende Quiz-Seiten bleiben');
assert.match(index, /id="vorwaldRoot"/);

const elemente = {};
const speicher = {};
let confirmAntwort = false;
const context = {
  console,
  Date,
  JSON,
  Math,
  localStorage: {
    getItem: key => (key in speicher ? speicher[key] : null),
    setItem: (key, value) => {
      speicher[key] = String(value);
    },
  },
  escapeHtml: v =>
    String(v ?? '').replace(
      /[&<>"']/g,
      ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' })[ch],
    ),
  $: sel =>
    sel.startsWith('#')
      ? (elemente[sel.slice(1)] ||= { innerHTML: '', classList: { add() {}, remove() {} } })
      : null,
  showPage() {},
  confirm: () => confirmAntwort,
  window: { scrollTo() {} },
  document: {
    body: { getAttribute: () => 'megaquiz' },
    getElementById: id => (elemente[id] ||= { disabled: true, innerHTML: '' }),
  },
};
vm.createContext(context);
vm.runInContext(daten, context);
vm.runInContext(quelle, context);

const quiz = JSON.parse(JSON.stringify(vm.runInContext('MEGAQUIZ', context)));
assert.strictEqual(quiz.modules.length, 6);
assert.strictEqual(
  quiz.modules.reduce((n, mod) => n + mod.questions.length, 0),
  45,
);
assert.deepStrictEqual(
  quiz.modules.map(mod => mod.title),
  [
    'Market Profile & TPO-Kontext',
    'Tom Vorwalds P-b-D-Konzept',
    'Orderflow, Footprint & die 3 Kernkräfte',
    'CVD & Delta-Lesen',
    'Konkrete Setups & Trigger',
    "Chris' MNQ-Risiko- & Ausführungsregeln",
  ],
);
const fragen = quiz.modules.flatMap(mod => mod.questions);
assert.deepStrictEqual(
  fragen.map(q => q.id),
  Array.from({ length: 45 }, (_, i) => `q${String(i + 1).padStart(2, '0')}`),
);
assert.match(fragen[0].question, /Zeit = Akzeptanz/);
assert.match(fragen[44].question, /30-Sekunden-Checks/);
fragen.forEach(q => {
  assert.ok(q.question && q.modelAnswer && q.hint, q.id);
  assert.ok(Array.isArray(q.keyPoints) && q.keyPoints.length, q.id);
  assert.ok(Array.isArray(q.keywords) && q.keywords.length, q.id);
  assert.ok(['Basis', 'Praxis', 'Szenario'].includes(q.difficulty), q.id);
});

const html = () => elemente.megaquizRoot.innerHTML;
assert.match(html(), /Alle 45 Fragen/);
assert.match(html(), /0 \/ 45 sitzen komplett/);
assert.match(html(), /Nur „Nochmal“-Stapel/);
assert.match(html(), /Zufallsreihenfolge/);
assert.match(elemente.megaquizTeaser.innerHTML, /Freitext Mega-Quiz/);

context.setMegaquizFilter('market-profile');
context.startMegaquiz();
assert.match(html(), /Frage 1 \/ 8/);
assert.match(html(), /M1 · Market Profile/);
assert.match(html(), /Tipp anzeigen/);
assert.match(html(), /Lösung prüfen/);
assert.match(html(), /megaquizAnswer/);

context.saveMegaquizDraft('kurz');
assert.strictEqual(context.document.getElementById('megaquizCheckBtn').disabled, true);
context.revealMegaquiz();
assert.doesNotMatch(html(), /Musterlösung/, 'zu kurze Antwort bleibt verdeckt');

const antwort =
  'Zeit bedeutet Akzeptanz. Die Value Area umfasst rund 70% der TPOs, begrenzt durch VAH und VAL.';
context.saveMegaquizDraft(antwort);
assert.strictEqual(context.document.getElementById('megaquizCheckBtn').disabled, false);
context.revealMegaquiz();
assert.match(html(), /Deine Antwort/);
assert.match(html(), /Musterlösung/);
assert.match(html(), /Kernpunkte/);
assert.match(html(), /Schlüsselbegriffe getroffen/);
assert.match(html(), /Saß komplett/);
assert.match(html(), /Teilweise/);
assert.match(html(), /Nochmal/);
assert.match(html(), /mq-key hit/);

context.rateMegaquiz('again');
assert.match(html(), /Frage 2 \/ 8/);
const gespeichert = JSON.parse(speicher['cprb-megaquiz-progress']);
assert.strictEqual(gespeichert.ratings.q01.rating, 'again');
assert.match(gespeichert.ratings.q01.answer, /Value Area/);

context.showMegaquizHome();
context.setMegaquizFilter('again');
context.startMegaquiz();
assert.match(html(), /Frage 1 \/ 1/);
assert.match(html(), /Was bedeutet der Grundsatz/);

context.skipMegaquiz();
context.rateMegaquiz('partial');
assert.match(html(), /Runde beendet/);

context.showMegaquizHome();
assert.match(html(), /1 teilweise/);
assert.match(html(), /0 nochmal/);

confirmAntwort = false;
assert.strictEqual(context.askResetMegaquiz(), false);
assert.ok(JSON.parse(speicher['cprb-megaquiz-progress']).ratings.q01);

confirmAntwort = true;
assert.strictEqual(context.askResetMegaquiz(), true);
assert.deepStrictEqual(JSON.parse(speicher['cprb-megaquiz-progress']).ratings, {});
assert.match(html(), /0 \/ 45 sitzen komplett/);

const hits = context.megaquizKeywordHits('Die VALUE AREA liegt bei 70%', [
  'value area',
  '70%',
  'poc',
]);
assert.strictEqual(hits.filter(item => item.hit).length, 2);

console.log('megaquiz: Daten, Active Recall, Stapel, Speicher, Reset: OK');

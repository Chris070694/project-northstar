/* Riesen-Quiz und isolierter Reset: nur Tom-Schlüssel (tv…), andere Kurse bleiben. */

const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

const ofDaten = fs.readFileSync('modules/orderflow-data.js', 'utf8');
const ofQuelle = fs.readFileSync('modules/orderflow.js', 'utf8');
const daten = fs.readFileSync('modules/vorwald-data.js', 'utf8');
const quelle = fs.readFileSync('modules/vorwald.js', 'utf8');
const resetQuelle = fs.readFileSync('modules/learn-reset.js', 'utf8');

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
let confirmAntwort = false;
let confirmText = '';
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
  confirm: message => {
    confirmText = String(message);
    return confirmAntwort;
  },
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
vm.runInContext(resetQuelle, context);
const wert = ausdruck => vm.runInContext(ausdruck, context);
const imKurs = code => vm.runInContext(code, context);

const mega = JSON.parse(JSON.stringify(wert('VORWALD_MEGA')));
const glossar = JSON.parse(JSON.stringify(wert('VORWALD_GLOSSAR')));
const teile = JSON.parse(JSON.stringify(wert('VORWALD_PARTS')));
const quiz = JSON.parse(JSON.stringify(wert('VORWALD_QUIZ')));
const lektionen = teile.flatMap(t => t.lessons);
const kapitel = Object.values(quiz).flat();
const themen = new Set(['pbd', 'balance', 'entry', 'risk', 'praxis', 'avatar']);

assert.ok(mega.length >= 90, 'mindestens 90 Riesen-Quiz-Fragen');
assert.strictEqual(new Set(mega.map(q => q.id)).size, mega.length, 'Mega-IDs eindeutig');
mega.forEach(q => {
  assert.match(q.id, /^tvm-\d+$/, q.id);
  assert.ok(themen.has(q.topic), `${q.id} hat ein Thema`);
  assert.ok(q.o.length >= 3 && q.o.length <= 4, `${q.id} hat 3 oder 4 Antworten`);
  assert.strictEqual(new Set(q.o).size, q.o.length, `${q.id} ohne doppelte Antworten`);
  assert.ok(q.q.length > 15, `${q.id} hat eine Frage`);
  assert.ok(q.e.length > 20, `${q.id} hat eine Erklärung`);
});
themen.forEach(thema =>
  assert.ok(
    mega.filter(q => q.topic === thema).length >= 8,
    `Thema ${thema} ist nicht nur eine Handvoll`,
  ),
);
mega.forEach(q => {
  assert.ok(!lektionen.some(l => l.id === q.id), `${q.id} kollidiert nicht mit einer Lektion`);
  assert.ok(!kapitel.some(k => k.id === q.id), `${q.id} kollidiert nicht mit dem Kapitel-Quiz`);
});
assert.ok(glossar.length >= 20, 'Spickzettel hat die wichtigen Begriffe');
assert.strictEqual(new Set(glossar.map(g => g.term)).size, glossar.length, 'Begriffe eindeutig');
glossar.forEach(g => {
  assert.ok(g.term.length > 0 && g.text.length > 20, g.term);
});

const praxis = teile.find(t => t.id === 10);
assert.ok(praxis, 'Teil 10 ist das Praxis-Handbuch');
['tv10.1', 'tv10.2', 'tv10.3', 'tv10.4', 'tv10.5', 'tv10.6'].forEach(id =>
  assert.ok(
    praxis.lessons.some(l => l.id === id),
    id,
  ),
);
const teil11 = teile.find(t => t.id === 11);
assert.ok(teil11, 'Teil 11 ist das belegte Dossier');
['tv11.1', 'tv11.2', 'tv11.4', 'tv11.9', 'tv11.10'].forEach(id =>
  assert.ok(
    teil11.lessons.some(l => l.id === id),
    id,
  ),
);
assert.ok(
  teil11.lessons.some(l => l.blocks.some(b => b.nicht)),
  'Kasten: Was Tom nicht macht',
);
assert.ok(
  teil11.lessons.some(l => l.blocks.some(b => b.widerspruch)),
  'Widersprüche sind markiert und nicht als Quiz-Fakt getarnt',
);
mega
  .filter(q => q.topic === 'avatar')
  .forEach(q => assert.ok(!/2003|2004|150 Fragen|200 Fragen|16 Personen/.test(q.q + q.e)));
mega.forEach(q => {
  assert.ok(
    !/Killzone|Silver Bullet|Order Block/.test(q.o[0]),
    `${q.id}: richtige Antwort ist keine ICT-Schule`,
  );
});

const verboten = [
  'Fabio',
  'Valentini',
  'Intentio',
  'OrderTrack',
  '0DTE',
  'GEX',
  '40R',
  'Net Drift',
];
const neu = JSON.stringify({ praxis, teil11, mega, glossar });
verboten.forEach(wort => assert.ok(!neu.includes(wort), `kein ${wort} im neuen Tom-Material`));

(async () => {
  await context.loadOrderflow();
  context.renderVorwald();
  const start = element('vorwaldRoot').innerHTML;
  assert.match(start, /Lernbuch/);
  assert.match(start, /Riesen-Quiz/);
  assert.match(start, /Spickzettel/);
  assert.match(start, /askResetVorwald\(\)/);
  assert.match(start, /Fortschritt &amp; Quiz zurücksetzen/);
  assert.match(start, /Los geht’s mit<\/span>1\.1 /);

  const pbd = wert('vorwaldMegaPool("pbd", false)');
  assert.ok(pbd.length >= 10);
  assert.ok(pbd.every(q => q.topic === 'pbd'));
  assert.strictEqual(wert('vorwaldMegaPool("alle", false)').length, mega.length);

  imKurs("orderflowProgress.answers['tvm-01'] = false");
  imKurs("orderflowProgress.answers['tvm-02'] = true");
  const nurFalsch = wert('vorwaldMegaPool("alle", true)');
  assert.ok(nurFalsch.some(q => q.id === 'tvm-01'));
  assert.ok(!nurFalsch.some(q => q.id === 'tvm-02'));
  assert.ok(nurFalsch.every(q => wert('orderflowProgress.answers')[q.id] === false));
  assert.deepStrictEqual(
    [...wert('vorwaldWrongIds()')],
    [],
    'Kapitel-Fehler bleiben leer, Mega-Fehler zählen dort nicht mit',
  );

  imKurs('orderflowShuffle = list => list.slice().reverse()');
  const erwartet = [
    ...wert("vorwaldMegaPool('pbd', false).map(q => q.id).slice().reverse().slice(0, 10)"),
  ];
  context.startVorwaldMega('pbd', '10', false);
  assert.deepStrictEqual([...wert('vorwaldQuiz.ids')], erwartet, '10 Fragen, gemischt');
  assert.strictEqual(wert('vorwaldQuiz.kind'), 'mega');

  const erste = wert('vorwaldQuestion(vorwaldQuiz.ids[0])');
  const richtig = () => wert('vorwaldQuiz.options.findIndex(o => o.ok)');
  await context.answerVorwald(richtig());
  const nachAntwort = element('vorwaldRoot').innerHTML;
  assert.match(nachAntwort, /Richtig!/);
  assert.ok(nachAntwort.includes(context.escapeHtml(erste.e)), 'Erklärung steht unter der Antwort');
  assert.strictEqual(wert('orderflowProgress.answers')[erste.id], true);
  assert.strictEqual(wert('vorwaldMegaRecord().streak'), 1);

  const runde = wert('vorwaldQuiz.ids.length');
  context.nextVorwaldQuestion();
  for (let i = 1; i < runde; i++) {
    await context.answerVorwald(richtig());
    context.nextVorwaldQuestion();
  }
  assert.strictEqual(wert('vorwaldView.mode'), 'result');
  assert.strictEqual(wert('vorwaldMegaRecord().bestPct'), 100);
  assert.strictEqual(wert('vorwaldMegaRecord().best'), 10);
  assert.strictEqual(wert('vorwaldMegaRecord().streak'), 10);
  assert.match(element('vorwaldRoot').innerHTML, /Bestleistung 100 %/);

  context.showVorwaldTab('glossar');
  assert.match(element('vorwaldRoot').innerHTML, /Low Volume Node/);
  assert.match(element('vorwaldRoot').innerHTML, /id="tvGlossarQ"/);
  const karten = [
    { textContent: 'Low Volume Node dünne Stelle', hidden: false },
    { textContent: 'POC fairer Preis', hidden: false },
  ];
  context.document = { querySelectorAll: () => karten };
  element('tvGlossarQ').value = 'volume';
  context.filterVorwaldGlossar();
  assert.strictEqual(karten[0].hidden, false);
  assert.strictEqual(karten[1].hidden, true);

  await context.openVorwaldLesson('tv10.1');
  const fall = element('vorwaldRoot').innerHTML;
  assert.match(fall, /class="tv-flow"/);
  assert.match(fall, /class="of-merk"/);
  assert.match(fall, /Nächste Lektion/);
  assert.match(fall, /Vorherige Lektion/);
  assert.match(fall, /Lektion \d+ von \d+/);
  await context.openVorwaldLesson('tv10.2');
  assert.match(element('vorwaldRoot').innerHTML, /class="tv-pbd"/);

  imKurs(`
    orderflowProgress.read['1.1'] = '2026-01-01';
    orderflowProgress.read['0.1'] = '2026-01-02';
    orderflowProgress.read['f1.1'] = '2026-01-03';
    orderflowProgress.read['fp1.1'] = '2026-01-04';
    orderflowProgress.read['it1.1'] = '2026-01-05';
    orderflowProgress.read['gb1.1'] = '2026-01-06';
    orderflowProgress.read['t-notiz'] = '2026-01-07';
    orderflowProgress.answers['1-1'] = true;
    orderflowProgress.answers['f2-1'] = false;
    orderflowProgress.answers['fp1-1'] = true;
    orderflowProgress.answers['it1-1'] = false;
    orderflowProgress.answers['gb1-1'] = true;
    orderflowProgress.answers.tvDna = { type: 'swing' };
    orderflowProgress.answers.tvProfile = { plus: { koralle: 1 }, minus: { koralle: -1 } };
  `);

  const bootcampGelesen = wert('orderflowStats().read');
  assert.ok(bootcampGelesen >= 1, 'Bootcamp-Lektion 1.1 zählt im eigenen Kurs');

  confirmAntwort = false;
  const abgebrochen = await context.askResetVorwald();
  assert.strictEqual(abgebrochen, false);
  assert.match(confirmText, /Tom Vorwald/);
  assert.match(confirmText, /Andere Kurse bleiben/);
  assert.ok(wert("orderflowProgress.read['tv10.1']"), 'Abbruch löscht nichts');
  assert.ok(wert('orderflowProgress.answers.tvMega'));

  confirmAntwort = true;
  const gesetzt = await context.askResetVorwald();
  assert.strictEqual(gesetzt, true);
  const gelesen = wert('orderflowProgress.read');
  const antworten = wert('orderflowProgress.answers');
  Object.keys(gelesen).forEach(key =>
    assert.ok(!key.startsWith('tv'), `gelesen ${key} hätte weg sein müssen`),
  );
  Object.keys(antworten).forEach(key =>
    assert.ok(!key.startsWith('tv'), `Antwort ${key} hätte weg sein müssen`),
  );
  ['1.1', '0.1', 'f1.1', 'fp1.1', 'it1.1', 'gb1.1'].forEach(key =>
    assert.ok(gelesen[key], `${key} bleibt gelesen`),
  );
  assert.strictEqual(gelesen['t-notiz'], '2026-01-07', 'nur Präfix tv, nicht jedes t');
  assert.strictEqual(antworten['1-1'], true);
  assert.strictEqual(antworten['f2-1'], false);
  assert.strictEqual(antworten['fp1-1'], true);
  assert.strictEqual(antworten['it1-1'], false);
  assert.strictEqual(antworten['gb1-1'], true);
  assert.strictEqual(antworten.tvMega, undefined);
  assert.strictEqual(antworten.tvDna, undefined);
  assert.strictEqual(wert('vorwaldStats().read'), 0);
  assert.strictEqual(wert('vorwaldMegaStats().answered'), 0);
  assert.strictEqual(
    wert('orderflowStats().read'),
    bootcampGelesen,
    'Bootcamp-Zähler bleibt, der Reset fasst ihn nicht an',
  );

  const lokal = JSON.parse(speicher['cprb-orderflow-progress::u1']);
  assert.deepStrictEqual(lokal.read, JSON.parse(JSON.stringify(gelesen)));
  assert.deepStrictEqual(lokal.answers, JSON.parse(JSON.stringify(antworten)));
  assert.ok(gespeichert.read['fp1.1'] && gespeichert.read['f1.1'] && gespeichert.read['it1.1']);
  assert.ok(!gespeichert.read['tv10.1']);
  assert.strictEqual(gespeichert.answers['gb1-1'], true);
  assert.strictEqual(gespeichert.answers['tvm-01'], undefined);
  assert.match(element('vorwaldRoot').innerHTML, /Los geht’s mit<\/span>1\.1 /);

  console.log('vorwald-mega.test.js grün');
})().catch(err => {
  console.error(err);
  process.exit(1);
});

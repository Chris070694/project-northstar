/* Lern-Boost: XP, Level, Serie und Tagesmission zaehlen richtig mit, ueber alle
   Kurse hinweg, ohne deren Verhalten zu aendern. Seite ist verdrahtet. */

const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

const read = f => fs.readFileSync(f, 'utf8');
const index = read('index.html');
const serviceWorker = read('sw.js');

const elemente = {};
const element = id =>
  (elemente[id] ||= {
    innerHTML: '',
    classList: { add() {}, remove() {} },
    querySelector: () => ({ src: '' }),
  });
let gespeichert = null;
let speicherAufrufe = 0;
const sb = {
  from(tabelle) {
    assert.strictEqual(tabelle, 'orderflow_progress');
    return {
      select: () => ({
        eq: () => ({ maybeSingle: async () => ({ data: gespeichert, error: null }) }),
      }),
      upsert: async zeile => {
        speicherAufrufe++;
        gespeichert = JSON.parse(JSON.stringify(zeile));
        return { error: null };
      },
    };
  },
};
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
  localStorage: { getItem: () => null, setItem: () => {} },
});
[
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
  'modules/boost.js',
].forEach(f => vm.runInContext(read(f), context, { filename: f }));
const wert = a => vm.runInContext(a, context);
const heute = () => wert('boostToday()');
const prog = () => wert('orderflowProgress');

// ---------------------------------------------------------------------------
// Level-Grenzen
// ---------------------------------------------------------------------------
assert.strictEqual(wert('boostLevel(0).n'), 1);
assert.strictEqual(wert('boostLevel(99).n'), 1);
assert.strictEqual(wert('boostLevel(100).n'), 2);
assert.strictEqual(wert('boostLevel(249).n'), 2);
assert.strictEqual(wert('boostLevel(250).n'), 3);
assert.strictEqual(wert('boostLevel(450).n'), 4);
assert.strictEqual(wert('boostLevel(100000).title'), 'Legende', 'hohe Level bleiben bei Legende');

// ---------------------------------------------------------------------------
// Bloecke: Ablauf-Kette und Footprint-Kerze in allen Kursen
// ---------------------------------------------------------------------------
const kette = wert(`orderflowBlocks([{ flow: ['**A**', 'B'] }, { p: 'Text' }])`);
assert.match(kette, /class="bx-flow"/);
assert.match(kette, /<b>A<\/b>/);
assert.match(kette, /<p>Text<\/p>/, 'normale Bloecke laufen weiter');
const kerze = wert(`orderflowBlocks([{ fp: { top: 21500, rows: [[0, 9], [5, 0]] }, cap: 'x' }])`);
assert.match(kerze, /class="fp-candle"/, 'Footprint-Kerzen auch im Intentios-Kurs');
const intentiosMitKette = wert(
  'INTENTIOS_PARTS.flatMap(p => p.lessons).flatMap(l => l.blocks).filter(b => b.flow).length',
);
assert.ok(intentiosMitKette >= 5, 'Intentios hat Ablauf-Ketten');

(async () => {
  await context.loadOrderflow();
  context.renderOrderflow();
  context.renderIntentios();
  assert.strictEqual(wert('boostXp()'), 0, 'leerer Start');
  assert.deepStrictEqual(JSON.parse(JSON.stringify(wert('boostDay()'))), {
    l: 0,
    q: 0,
    c: 0,
    done: false,
  });

  // Neue Lektion: +10 XP, zaehlt fuer die Mission
  await context.openIntentiosLesson('it1.1');
  assert.strictEqual(gespeichert.answers.__days[heute()].l, 1);
  assert.strictEqual(wert('boostXp()'), 10);

  // Wiederholen: zaehlt fuer die Mission, aber keine neuen XP
  await context.openIntentiosLesson('it1.1');
  assert.strictEqual(gespeichert.answers.__days[heute()].l, 2, 'Wiederholen wird gespeichert');
  assert.strictEqual(wert('boostXp()'), 10);

  // Gemischtes Mission-Quiz: falsche Fragen zuerst
  prog().answers['it2-1'] = false;
  const ids = [...wert('boostQuizIds(INTENTIOS_QUIZ, 5)')];
  assert.strictEqual(ids.length, 5);
  assert.strictEqual(ids[0], 'it2-1', 'falsch beantwortete Frage kommt zuerst');
  delete prog().answers['it2-1'];

  // 5 Fragen ueber die Mission beantworten (Kurs egal)
  context.boostGo('footprint', 'q');
  assert.strictEqual(wert('footprintQuiz.label'), 'Tagesmission · 5 Fragen');
  for (let i = 0; i < 5; i++) {
    const richtig = wert('footprintQuiz.options.findIndex(o => o.ok)');
    await context.answerFootprint(i < 4 ? richtig : (richtig + 1) % 4);
    await context.answerFootprint(0); // doppelt tippen zaehlt nicht
    context.nextFootprintQuestion();
  }
  assert.strictEqual(gespeichert.answers.__days[heute()].q, 5);
  assert.strictEqual(wert('boostXp()'), 10 + 4 * 5 + 1);

  // 10 Trainer-Kerzen
  context.startFootprintTrainer('auktion');
  for (let i = 0; i < 9; i++) {
    context.pickFootprintEdge('hi', 'ok');
    context.pickFootprintEdge('lo', 'ok');
    await context.checkFootprintAuction();
    await context.checkFootprintAuction(); // schon geprueft, zaehlt nicht
    context.nextFootprintCandle();
  }
  assert.strictEqual(gespeichert.answers.__days[heute()].c, 9);
  assert.strictEqual(gespeichert.answers.__days[heute()].done, false, 'noch nicht geschafft');
  const vorMission = wert('boostXp()');
  context.startFootprintTrainer('ungleich');
  const l = JSON.parse(JSON.stringify(wert('footprintTrainer.candle.solution')));
  await context.answerFootprintCell(l.row, l.side);
  assert.strictEqual(gespeichert.answers.__days[heute()].c, 10);
  assert.strictEqual(gespeichert.answers.__days[heute()].done, true, 'Tagesmission geschafft');
  assert.strictEqual(wert('boostXp()'), vorMission + 2 + 20, 'Kerze +2, Mission +20');
  assert.strictEqual(wert('boostMissionState().complete'), true);

  // Mission zaehlt nur einmal pro Tag
  await context.openIntentiosLesson('it1.2');
  assert.strictEqual(
    Object.values(gespeichert.answers.__days).filter(d => d.done).length,
    1,
    'Bonus nur einmal',
  );

  // Serie
  const tag = n => {
    const d = new Date();
    d.setDate(d.getDate() - n);
    return wert(`boostToday(new Date(${d.getTime()}))`);
  };
  prog().answers.__days[tag(1)] = { l: 1 };
  prog().answers.__days[tag(2)] = { q: 3 };
  prog().answers.__days[tag(4)] = { c: 2 };
  assert.strictEqual(wert('boostStreak().n'), 3, 'heute, gestern, vorgestern');
  assert.strictEqual(wert('boostStreak().todayActive'), true);
  delete prog().answers.__days[heute()];
  wert('orderflowProgress.read = {}');
  assert.deepStrictEqual(
    JSON.parse(JSON.stringify(wert('boostStreak()'))),
    { n: 2, todayActive: false },
    'heute noch nichts: Serie bis gestern zaehlt weiter',
  );

  // Kurse zaehlen weiter nur ihre eigenen Sachen
  assert.ok(wert('footprintStats().questions') > 0);
  assert.strictEqual(wert('orderflowStats().read'), 0, 'Bootcamp bleibt unberuehrt');

  // -------------------------------------------------------------------------
  // Verdrahtung
  // -------------------------------------------------------------------------
  assert.match(index, /styles-boost\.css\?v=\d+/);
  assert.ok(
    index.indexOf('modules/intentios.js') < index.indexOf('modules/boost.js') &&
      index.indexOf('modules/footprint.js') < index.indexOf('modules/boost.js'),
    'boost.js kommt nach allen Kurs-Modulen',
  );
  ['styles-boost\\.css', 'modules\\/boost\\.js'].forEach(datei => {
    const h = index.match(new RegExp(`${datei}\\?v=(\\d+)`));
    const s = serviceWorker.match(new RegExp(`'\\./${datei}\\?v=(\\d+)'`));
    assert.ok(h && s, `${datei} in index.html und sw.js`);
    assert.strictEqual(h[1], s[1], `${datei}: gleiche Version`);
  });
  assert.ok(speicherAufrufe > 0);
  console.log('boost.test.js grün');
})().catch(err => {
  console.error(err);
  process.exit(1);
});

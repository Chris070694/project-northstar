/* Footprint-Schule: Inhalt vollständig, gezeichnete Kerzen rechnen richtig,
   Trainer erzeugt nur eindeutige Aufgaben, Fortschritt teilt sich die Zeile
   mit Bootcamp und Fabio, Seite ist verdrahtet. */

const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

const ofDaten = fs.readFileSync('modules/orderflow-data.js', 'utf8');
const ofQuelle = fs.readFileSync('modules/orderflow.js', 'utf8');
const daten = fs.readFileSync('modules/footprint-data.js', 'utf8');
const quelle = fs.readFileSync('modules/footprint.js', 'utf8');
const index = fs.readFileSync('index.html', 'utf8');
const app = fs.readFileSync('app.js', 'utf8');
const core = fs.readFileSync('modules/core.js', 'utf8');
const serviceWorker = fs.readFileSync('sw.js', 'utf8');

// ---------------------------------------------------------------------------
// Gefakte Umgebung wie in fabio.test.js
// ---------------------------------------------------------------------------
const elemente = {};
const element = id => {
  if (!elemente[id]) {
    const el = {
      innerHTML: '',
      bild: { src: '', alt: '' },
      offen: false,
      classList: {
        add: klasse => {
          if (klasse === 'open') el.offen = true;
        },
        remove() {},
      },
      querySelector: sel => (sel === 'img' ? el.bild : { focus() {} }),
    };
    elemente[id] = el;
  }
  return elemente[id];
};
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
  document: { body: { classList: { add() {}, remove() {} } } },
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
const json = ausdruck => JSON.parse(JSON.stringify(wert(ausdruck)));

// ---------------------------------------------------------------------------
// Inhalt
// ---------------------------------------------------------------------------
const teile = json('FOOTPRINT_PARTS');
const quiz = json('FOOTPRINT_QUIZ');
const lektionen = teile.flatMap(t => t.lessons);
const lektionsIds = lektionen.map(l => l.id);
const fragen = Object.values(quiz).flat();
const bootcampIds = json('ORDERFLOW_PARTS')
  .flatMap(t => t.lessons.map(l => l.id))
  .concat(
    Object.values(json('ORDERFLOW_QUIZ'))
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
    assert.match(l.id, new RegExp(`^fp${t.id}\\.\\d+$`), `Lektion ${l.id} trägt fp und Teil`);
    assert.ok(
      l.blocks.some(b => b.merk),
      `Lektion ${l.id} hat einen Merksatz`,
    );
  }),
);
assert.strictEqual(new Set(fragen.map(q => q.id)).size, fragen.length, 'Quiz-IDs eindeutig');
Object.entries(quiz).forEach(([teil, liste]) =>
  liste.forEach(q => {
    assert.ok(q.id.startsWith(`fp${teil}-`), `Frage ${q.id} gehört zu Teil ${teil}`);
    assert.strictEqual(q.o.length, 4, `Frage ${q.id} hat vier Antworten`);
    assert.strictEqual(new Set(q.o).size, 4, `Frage ${q.id} hat keine doppelten Antworten`);
    assert.ok(q.e.length > 20, `Frage ${q.id} hat eine Erklärung`);
  }),
);
lektionsIds
  .concat(fragen.map(q => q.id))
  .forEach(id => assert.ok(!bootcampIds.includes(id), `${id} kollidiert nicht mit dem Bootcamp`));
assert.ok(
  (quiz[2] || []).length >= 8,
  'Der Auktions-Teil hat das größte Quiz — dort lag das Problem',
);

// Jede gezeichnete Kerze: ganze Zahlen ab 0, Markierungen zeigen auf echte Zeilen
const kerzen = lektionen.flatMap(l => l.blocks.filter(b => b.fp).map(b => ({ l, fp: b.fp })));
assert.ok(kerzen.length >= 10, 'Lektionen sind bebildert');
kerzen.forEach(({ l, fp }) => {
  assert.ok(Number.isFinite(fp.top), `${l.id}: Preis oben`);
  fp.rows.forEach(r =>
    assert.ok(r.length === 2 && r.every(v => Number.isInteger(v) && v >= 0), `${l.id}: Zeile ${r}`),
  );
  (fp.mark || []).forEach(([z]) => assert.ok(z < fp.rows.length, `${l.id}: Markierung`));
  Object.keys(fp.notes || {}).forEach(z => assert.ok(z < fp.rows.length, `${l.id}: Notiz`));
});

// Erklär-Grafiken: jede Lektion hat eine oder zwei, jede Datei existiert, wird
// genutzt und liegt im Offline-Cache. Schrift bleibt am Handy lesbar.
const grafiken = lektionen.flatMap(l => {
  const liste = l.blocks.filter(b => b.grafik);
  assert.ok(liste.length >= 1 && liste.length <= 2, `${l.id}: ein bis zwei Grafiken`);
  liste.forEach(b => {
    assert.ok(b.grafik.file.startsWith(l.id.replace('.', '-')), `${b.grafik.file}: Lektion`);
    assert.ok(b.cap && b.grafik.alt, `${b.grafik.file}: Text unter dem Bild und Alternativtext`);
  });
  return liste.map(b => b.grafik);
});
assert.deepStrictEqual(
  fs.readdirSync('assets/footprint').sort(),
  grafiken.map(g => `${g.file}.svg`).sort(),
  'jede Grafik genau einmal verwendet',
);
grafiken.forEach(g => {
  const svg = fs.readFileSync(`assets/footprint/${g.file}.svg`, 'utf8');
  assert.ok(svg.includes(`viewBox="0 0 800 ${g.h}"`), `${g.file}: Höhe stimmt`);
  [...svg.matchAll(/font-size="(\d+)"/g)].forEach(m =>
    assert.ok(Number(m[1]) >= 26, `${g.file}: Schrift zu klein`),
  );
  assert.ok(serviceWorker.includes(`'./assets/footprint/${g.file}.svg'`), `${g.file}: offline`);
});

// Die Beispiele in den Lektionen müssen fachlich stimmen
const kerzeVon = (id, nr = 0) => lektionen.find(l => l.id === id).blocks.filter(b => b.fp)[nr].fp;
const rand = fp => [
  wert(`footprintEdgeState(${JSON.stringify(fp.rows[0])})`),
  wert(`footprintEdgeState(${JSON.stringify(fp.rows[fp.rows.length - 1])})`),
];
assert.deepStrictEqual(rand(kerzeVon('fp2.1')), ['ok', 'ok'], '2.1: beide Ränder abgeschlossen');
assert.deepStrictEqual(rand(kerzeVon('fp2.4')), ['open', 'open'], '2.4: beide Ränder offen');
const ungleich = fp =>
  json(`footprintImbalances(${JSON.stringify(fp.rows)})`).map(f => [f.row, f.side]);
assert.deepStrictEqual(
  ungleich(kerzeVon('fp3.1')),
  [[1, 'a']],
  '3.1: genau ein Kauf-Ungleichgewicht',
);
assert.deepStrictEqual(
  ungleich(kerzeVon('fp3.2')),
  [
    [1, 'a'],
    [2, 'a'],
    [3, 'a'],
  ],
  '3.2: drei gestapelt',
);
const k13 = kerzeVon('fp1.3');
const volumen = k13.rows.map(r => r[0] + r[1]);
assert.strictEqual(volumen.indexOf(Math.max(...volumen)), k13.poc, '1.3: POC ist die volle Zeile');
assert.strictEqual(
  k13.rows.reduce((s, r) => s + r[1] - r[0], 0),
  -48,
  '1.3: Delta in der Bildunterschrift stimmt',
);

// Regeln
assert.strictEqual(wert('footprintEdgeState([0, 9])'), 'ok');
assert.strictEqual(wert('footprintEdgeState([19, 0])'), 'ok');
assert.strictEqual(wert('footprintEdgeState([6, 0])'), 'ok', 'eine Seite 0 reicht');
assert.strictEqual(wert('footprintEdgeState([1, 15])'), 'open', '1 ist keine 0');
assert.deepStrictEqual(
  ungleich({
    rows: [
      [20, 150],
      [40, 55],
    ],
  }),
  [[0, 'a']],
  'schräg 150 gegen 40',
);
assert.deepStrictEqual(
  ungleich({
    rows: [
      [15, 60],
      [30, 40],
    ],
  }),
  [],
  'waagrecht 15 gegen 60 zählt nicht',
);

// ---------------------------------------------------------------------------
// Trainer-Generatoren: viele Durchläufe, jede Aufgabe eindeutig
// ---------------------------------------------------------------------------
let fertig = 0;
let klein = 0;
for (let i = 0; i < 500; i++) {
  const k = json('footprintGenAuction()');
  const n = k.rows.length;
  assert.ok(n >= 6 && n <= 10);
  k.rows.slice(1, -1).forEach(r => assert.ok(r[0] > 0 && r[1] > 0, 'innen keine Nullen'));
  assert.ok(k.rows[0][1] > 0, 'am Hoch rechts immer eine Zahl');
  assert.ok(k.rows[n - 1][0] > 0, 'am Tief links immer eine Zahl');
  if (k.rows[0][0] === 0) fertig++;
  if (k.rows[0][0] > 0 && k.rows[0][0] <= 2) klein++;
  assert.strictEqual(Math.round(k.top * 4), k.top * 4, 'Preis auf 0,25er-Raster');
}
assert.ok(fertig > 150 && fertig < 350, 'abgeschlossen und offen etwa gleich oft');
assert.ok(klein > 20, 'kleine 1er und 2er als Falle kommen vor');

for (let i = 0; i < 500; i++) {
  const k = json('footprintGenImbalance()');
  const gefunden = json(`footprintImbalances(${JSON.stringify(k.rows)})`);
  assert.strictEqual(gefunden.length, 1, 'genau ein Ungleichgewicht');
  assert.deepStrictEqual(
    [gefunden[0].row, gefunden[0].side],
    [k.solution.row, k.solution.side],
    'Lösung passt',
  );
}

// ---------------------------------------------------------------------------
// Verhalten
// ---------------------------------------------------------------------------
(async () => {
  await context.loadOrderflow();
  context.renderOrderflow();
  context.renderFootprint();
  let s = wert('footprintStats()');
  assert.deepStrictEqual(
    [s.read, s.lessons, s.right, s.questions, s.trainerTotal],
    [0, lektionen.length, 0, fragen.length, 0],
    'leerer Start',
  );
  assert.match(element('footprintRoot').innerHTML, /Los geht’s mit<\/span>1\.1 /, 'Start bei 1.1');
  assert.match(element('footprintRoot').innerHTML, /startFootprintTrainer\('auktion'\)/);
  assert.match(element('footprintTeaser').innerHTML, new RegExp(`0/${lektionen.length} Lektionen`));

  // Lektion mit Kerze: Nullen am Rand hervorgehoben, Notizen da
  await context.openFootprintLesson('fp2.1');
  assert.ok(gespeichert.read['fp2.1'], 'gelesen gespeichert');
  const lektion = element('footprintRoot').innerHTML;
  assert.match(lektion, /<h2>2\.1 /);
  assert.match(lektion, /class="of-intro"/, 'Einleitung des Teils');
  assert.match(lektion, /class="fp-candle"/, 'Kerze wird gezeichnet');
  assert.strictEqual((lektion.match(/fp-zero/g) || []).length, 2, 'beide Nullen am Rand markiert');
  assert.match(lektion, /21.?506,00/, 'Preis im österreichischen Format');
  assert.strictEqual(wert('orderflowStats().read'), 0, 'Bootcamp-Zähler bleibt unberührt');

  // Grafik antippen öffnet die Vergrößerung, fremde Pfade werden ignoriert
  assert.match(lektion, /onclick="openFootprintImage\('fp2-1-auktion-stopp'\)"/);
  assert.match(lektion, /Tippen zum Vergrößern/);
  context.openFootprintImage('fp2-1-auktion-stopp');
  const zoom = element('lernordnerZoom');
  assert.strictEqual(zoom.bild.src, 'assets/footprint/fp2-1-auktion-stopp.svg');
  assert.ok(zoom.bild.alt.length > 20, 'Alternativtext auch in der Vergrößerung');
  assert.ok(zoom.offen, 'Vergrößerung ist offen');
  context.openFootprintImage('../../config');
  assert.strictEqual(zoom.bild.src, 'assets/footprint/fp2-1-auktion-stopp.svg');
  assert.match(index, /id="lernordnerZoom"/);

  // Letzte Lektion von Teil 2 bietet Quiz und Trainer an
  await context.openFootprintLesson('fp2.6');
  assert.match(element('footprintRoot').innerHTML, /startFootprintQuiz\('2'\)/);
  assert.match(element('footprintRoot').innerHTML, /startFootprintTrainer\('auktion'\)/);

  // Quiz
  context.startFootprintQuiz('2');
  const richtig = () => wert('footprintQuiz.options.findIndex(o => o.ok)');
  await context.answerFootprint(richtig());
  assert.strictEqual(gespeichert.answers['fp2-1'], true);
  context.nextFootprintQuestion();
  await context.answerFootprint((richtig() + 1) % 4);
  assert.strictEqual(gespeichert.answers['fp2-2'], false);
  assert.deepStrictEqual([...wert('footprintWrongIds()')], ['fp2-2']);
  assert.strictEqual(wert('orderflowWrongIds().length'), 0, 'Bootcamp-Fehler bleiben getrennt');

  // Trainer Auktion: eine Kerze richtig, eine falsch
  context.startFootprintTrainer('auktion');
  const loese = () => {
    const rows = json('footprintTrainer.candle.rows');
    return [
      wert(`footprintEdgeState(${JSON.stringify(rows[0])})`),
      wert(`footprintEdgeState(${JSON.stringify(rows[rows.length - 1])})`),
    ];
  };
  assert.match(element('footprintRoot').innerHTML, /Prüfen<\/button>/);
  assert.doesNotMatch(element('footprintRoot').innerHTML, /fp-zero/, 'Nullen erst nach Prüfen');
  let [hi, lo] = loese();
  context.pickFootprintEdge('hi', hi);
  context.pickFootprintEdge('lo', lo);
  await context.checkFootprintAuction();
  assert.match(element('footprintRoot').innerHTML, /Nächste Kerze/);
  assert.deepStrictEqual(gespeichert.answers.fpTrainer.auktion, { r: 2, t: 2 });
  context.nextFootprintCandle();
  [hi, lo] = loese();
  context.pickFootprintEdge('hi', hi === 'ok' ? 'open' : 'ok');
  context.pickFootprintEdge('lo', lo);
  await context.checkFootprintAuction();
  assert.deepStrictEqual(gespeichert.answers.fpTrainer.auktion, { r: 3, t: 4 });
  assert.match(element('footprintRoot').innerHTML, /Diese Runde: 3\/4/);

  // Trainer Ungleichgewicht: falsche Zahl, dann richtige
  context.startFootprintTrainer('ungleich');
  assert.match(element('footprintRoot').innerHTML, /answerFootprintCell\(/, 'Zahlen antippbar');
  const loesung = json('footprintTrainer.candle.solution');
  const falscheSeite = loesung.side === 'a' ? 'b' : 'a';
  await context.answerFootprintCell(loesung.row, falscheSeite);
  assert.match(element('footprintRoot').innerHTML, /Leider falsch/);
  assert.match(element('footprintRoot').innerHTML, /fp-wrong/);
  assert.match(element('footprintRoot').innerHTML, /fp-right/, 'Lösung wird gezeigt');
  context.nextFootprintCandle();
  const l2 = json('footprintTrainer.candle.solution');
  await context.answerFootprintCell(l2.row, l2.side);
  assert.match(element('footprintRoot').innerHTML, /Richtig!/);
  assert.deepStrictEqual(gespeichert.answers.fpTrainer.ungleich, { r: 1, t: 2 });

  s = wert('footprintStats()');
  assert.deepStrictEqual([s.trainerRight, s.trainerTotal], [4, 6]);

  // Andere Kurse bleiben erhalten
  await context.openOrderflowLesson('1.1');
  await context.openFootprintLesson('fp3.1');
  assert.ok(gespeichert.read['1.1'] && gespeichert.read['fp3.1'], 'beide Kurse in einer Zeile');
  assert.ok(gespeichert.answers.fpTrainer, 'Trainer-Zähler bleiben beim Speichern erhalten');

  // -------------------------------------------------------------------------
  // Verdrahtung
  // -------------------------------------------------------------------------
  assert.match(
    index,
    /<section\s+id="footprint"\s+class="page orderflow-page footprint-page"/,
    'Stile beider Kurse greifen',
  );
  assert.match(index, /id="footprintRoot"/);
  assert.match(index, /id="footprintTeaser"/, 'Teaser in der Academy');
  assert.match(index, /class="nav"\s+data-page="footprint"/, 'Seitenleiste');
  assert.match(index, /<button\s+data-page="footprint">/, 'Wissen-Sheet auf dem Handy');
  assert.match(index, /showPage\('footprint'\)/, 'Modulkarte');
  assert.match(index, /styles-footprint\.css\?v=\d+/);
  assert.ok(
    index.indexOf('modules/orderflow.js') < index.indexOf('footprint-data.js') &&
      index.indexOf('footprint-data.js') < index.indexOf('modules/footprint.js'),
    'Reihenfolge: orderflow.js, dann Footprint-Daten, dann Footprint-Modul',
  );
  ['styles-footprint\\.css', 'modules\\/footprint-data\\.js', 'modules\\/footprint\\.js'].forEach(
    datei => {
      const imHtml = index.match(new RegExp(`${datei}\\?v=(\\d+)`));
      const imSw = serviceWorker.match(new RegExp(`'\\./${datei}\\?v=(\\d+)'`));
      assert.ok(imHtml && imSw, `${datei} in index.html und sw.js`);
      assert.strictEqual(imHtml[1], imSw[1], `${datei}: gleiche Version in index.html und sw.js`);
    },
  );
  assert.match(app, /renderFootprint\(\)/, 'loadAll zeichnet die Seite');
  assert.match(core, /mobileWissenPages\s*=\s*new Set\(\[[^\]]*'footprint'/, 'Wissen-Tab aktiv');

  console.log('footprint.test.js: alles grün');
})().catch(err => {
  console.error(err);
  process.exit(1);
});

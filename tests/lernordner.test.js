/* Lernordner: Kartenübersicht, Patrick-Nill-, Vorwald- und CVD-Guide, Lesestatus, Bilder und Vergrößerung. */
const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

const index = fs.readFileSync('index.html', 'utf8');
const sw = fs.readFileSync('sw.js', 'utf8');
const core = fs.readFileSync('modules/core.js', 'utf8');
const app = fs.readFileSync('app.js', 'utf8');
const daten = fs.readFileSync('modules/lernordner-data.js', 'utf8');
const quelle = fs.readFileSync('modules/lernordner.js', 'utf8');
const css = fs.readFileSync('styles-lernordner.css', 'utf8');
const ds = fs.readFileSync('styles-ds.css', 'utf8');

for (const datei of [
  'styles-lernordner.css',
  'modules/lernordner-data.js',
  'modules/lernordner.js',
]) {
  const muster = new RegExp(datei.replace(/\./g, '\\.') + '\\?v=(\\d+)');
  assert.ok(index.match(muster), `${datei} fehlt in index.html`);
  assert.strictEqual(
    index.match(muster)?.[1],
    sw.match(muster)?.[1],
    `${datei}: Version in index.html und sw.js`,
  );
}
assert.match(sw, /'\.\/assets\/lernordner\/patrick-nill\/01-uebersicht\.png'/);
assert.match(sw, /'\.\/assets\/lernordner\/cvd\/01-delta-cvd\.svg'/);
assert.match(sw, /'\.\/assets\/lernordner\/vorwald\/vorwald-monitor-1-kontext\.png'/);
assert.match(sw, /'\.\/assets\/lernordner\/vorwald\/vorwald-monitor-2-footprint\.png'/);
assert.match(sw, /'\.\/assets\/lernordner\/vorwald\/vorwald-monitor-3-dom\.png'/);
assert.match(sw, /^const CACHE\s*=\s*'cprb-chrova-\d+';/m);
assert.match(css, /#lernordnerZoom img\[src\^='assets\/lernordner\/cvd\/'\]/);
assert.match(index, /<section id="lernordner" class="page orderflow-page lernordner-page"/);
assert.match(index, /class="nav" data-page="lernordner"/, 'Seitenleiste');
assert.match(index, /<button data-page="lernordner">/, 'Wissen-Sheet');
assert.match(index, /id="lernordnerTeaser"/, 'Teaser in der Academy');
assert.match(index, /id="lernordnerZoom"/, 'Vergrößerung');
assert.match(core, /mobileWissenPages\s*=\s*new Set\(\[[^\]]*'lernordner'/);
assert.match(app, /renderLernordner\(\)/);
assert.ok(ds.includes("body[data-ds-page='lernordner']"), 'Akzentfarbe');
assert.match(css, /#lernordnerZoom\.open/);
assert.match(css, /max-width:\s*800px[\s\S]*#lernordnerZoom img[\s\S]*width:\s*1480px/);
assert.match(css, /#lernordnerZoom img\[src\$='vorwald-monitor-3-dom\.png'\]/);

const bilder = [
  '01-uebersicht.png',
  '02-preis-chart.png',
  '03-daily-profile.png',
  '04-weekly-profile.png',
];
for (const name of bilder) {
  assert.ok(fs.existsSync(`assets/lernordner/patrick-nill/${name}`), `${name} liegt im Repo`);
}
const vorwaldBilder = [
  'vorwald-monitor-1-kontext.png',
  'vorwald-monitor-2-footprint.png',
  'vorwald-monitor-3-dom.png',
];
for (const name of vorwaldBilder) {
  const pfad = `assets/lernordner/vorwald/${name}`;
  assert.ok(fs.existsSync(pfad), `${name} liegt im Repo`);
  assert.ok(fs.statSync(pfad).size > 20000, `${name} ist zu klein`);
}
const cvdBilder = ['00-cover.svg', '01-delta-cvd.svg', '02-muster.svg', '03-long-val.svg'];
for (const name of cvdBilder) {
  const pfad = `assets/lernordner/cvd/${name}`;
  assert.ok(fs.existsSync(pfad), `${name} liegt im Repo`);
  const svg = fs.readFileSync(pfad, 'utf8');
  assert.match(svg, /#4ade80/, `${name}: Kauf-Grün`);
  assert.match(svg, /#b084f5|#a879f5/, `${name}: Verkauf-Lila`);
  assert.match(svg, /#5ab0ff/, `${name}: CVD/VA-Blau`);
  assert.match(svg, /#ffd36b/, `${name}: POC/Gold`);
  assert.doesNotMatch(svg, /#ff69b4|#ff4fa3|#ff2d95/i, `${name}: kein Pink`);
}

function klasse() {
  const set = new Set();
  return {
    add: c => set.add(c),
    remove: c => set.delete(c),
    contains: c => set.has(c),
  };
}

function element() {
  const img = { src: '', alt: '' };
  const close = { focus() {} };
  const help = { textContent: '' };
  return {
    innerHTML: '',
    classList: klasse(),
    querySelector(sel) {
      if (sel === 'img') return img;
      if (sel === '.lo-zoom-close') return close;
      if (sel === '.lo-zoom-help') return help;
      return null;
    },
  };
}

const elemente = {};
const listeners = [];
const speicher = {};
const context = {
  console,
  Date,
  JSON,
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
  $: sel => (sel.startsWith('#') ? (elemente[sel.slice(1)] ||= element()) : null),
  showPage() {},
  window: { scrollTo() {} },
  document: {
    body: { classList: klasse() },
    addEventListener: (type, fn) => listeners.push({ type, fn }),
  },
};
vm.createContext(context);
vm.runInContext(daten, context);
vm.runInContext(quelle, context);

const html = () => elemente.lernordnerRoot.innerHTML;
const lektionen = vm.runInContext('LERNORDNER_LESSONS', context);
assert.strictEqual(lektionen.length, 3, 'drei Lektionen im Ordner');
assert.strictEqual(lektionen[0].id, 'patrick-nill-3-chart');
assert.strictEqual(lektionen[1].id, 'tom-vorwald-3-monitor');
assert.strictEqual(lektionen[2].id, 'cvd-einfach-erklaert');
assert.strictEqual(new Set(lektionen.map(l => l.id)).size, lektionen.length);

assert.match(html(), /Patrick Nills 3-Chart-Setup einfach erklärt/);
assert.match(html(), /Für Einsteiger · 3 Charts · Beispiel vom 18\.12\.2026/);
assert.match(html(), /openLernordnerLesson\('patrick-nill-3-chart'\)/);
assert.match(html(), /assets\/lernordner\/patrick-nill\/01-uebersicht\.png/);
assert.match(html(), /Tom Vorwald 3-Monitor-Setup Guide/);
assert.match(html(), /openLernordnerLesson\('tom-vorwald-3-monitor'\)/);
assert.match(html(), /assets\/lernordner\/vorwald\/vorwald-monitor-1-kontext\.png/);
assert.match(html(), /CVD einfach erklärt/);
assert.match(html(), /openLernordnerLesson\('cvd-einfach-erklaert'\)/);
assert.match(html(), /assets\/lernordner\/cvd\/00-cover\.svg/);
assert.match(html(), /0\/3/);
assert.match(elemente.lernordnerTeaser.innerHTML, /Einsteiger-Guides/);
assert.match(elemente.lernordnerTeaser.innerHTML, /0\/3 gelesen/);

context.openLernordnerLesson('gibt-es-nicht');
assert.match(html(), /lo-grid/, 'unbekannte Lektion bleibt auf der Übersicht');

context.openLernordnerLesson('patrick-nill-3-chart');
const lektion = html();
for (const satz of [
  'Patrick Nills 3-Chart-Setup einfach erklärt',
  'Für Einsteiger · 3 Charts · Beispiel vom 18.12.2026',
  'Worum geht’s? Drei Charts wie bei Google Maps',
  'Patrick Nill schaut nicht auf einen Chart, sondern auf drei gleichzeitig.',
  'Straßenansicht = 15-Minuten-Preis-Chart (oben)',
  'Stadtplan = Daily Volume Profiles (unten links)',
  'Weltkarte = Weekly Volume Profiles (unten rechts)',
  'Christians DeepCharts-Bildschirm vom 18.12.2026: oben der Preis-Chart, unten links die Tages-Profile, unten rechts die Wochen-Profile.',
  'Chart 1 (oben): Der 15-Minuten-Preis-Chart – „Was passiert gerade?“',
  'Chart 1: Jede Kerze steht für 15 Minuten. Grün = gestiegen, lila = gefallen.',
  'Nasdaq-100-Future (Kürzel NQ-202703)',
  'Eine Kerze = 15 Minuten.',
  'Grüne Kerze:',
  'Lila Kerze:',
  '27.543,50',
  'ca. 25.820',
  'ca. 27.615',
  'Chart 2 (unten links): Daily Volume Profiles – „Wo steckt das Geld?“',
  'Chart 2: Ein Volumen-Profil pro Handelstag, ganz rechts das Composite Profile der letzten 30 Tage.',
  'Ein Volume Profile (Volumen-Profil) ist ein Balkendiagramm',
  'Dickes Profil:',
  'Dünnes Profil:',
  'Point of Control – die gelbe Linie',
  'Value Area High – obere gestrichelte Linie',
  'Value Area Low – untere gestrichelte Linie',
  'ca. 70 % des Tagesvolumens',
  'High Volume Node',
  'Low Volume Node',
  'Composite Profile – ganz rechts',
  'Chart 3 (unten rechts): Weekly Volume Profiles – „Die große Landkarte“',
  'Chart 3: Ein Profil pro Woche als dünne Kontur',
  'Kontur-Look:',
  'Warum Wochen stärker sind:',
  'Am 18.12. steht er ganz oben.',
  'der 60-Sekunden-Check',
  'Rechts unten: das große Bild',
  'Links unten: die Tages-Zonen',
  'Oben: was passiert gerade',
  'Mini-Spickzettel: die wichtigsten Begriffe',
  'Point of Control: der Preis mit dem meisten Handel im Profil (gelbe Linie).',
  'Value Area High: die obere Grenze des fairen Bereichs.',
  'Value Area Low: die untere Grenze des fairen Bereichs.',
  'Der faire Preisbereich zwischen VAL und VAH mit ca. 70 % des Volumens.',
  'wirkt oft wie eine Bremse.',
  'der Preis läuft hier oft schnell durch.',
  'Ein Sammel-Profil über viele Tage oder Wochen, z. B. die letzten 30 Tage.',
  'Seitliches Balkendiagramm: wie viel auf welchem Preis gehandelt wurde.',
  'grün = gestiegen, lila = gefallen.',
  'NQ ist der Nasdaq-100-Future; ein Kontrakt ist ein standardisierter Handelsvertrag darauf.',
  'keine Handelsempfehlung.',
]) {
  assert.ok(lektion.includes(satz), `fehlt: ${satz}`);
}
assert.strictEqual((lektion.match(/<article/g) || []).length, 6, 'sechs Abschnitte');
for (const name of bilder) {
  assert.ok(lektion.includes(`assets/lernordner/patrick-nill/${name}`), name);
  assert.ok(lektion.includes(`openLernordnerImage('assets/lernordner/patrick-nill/${name}')`));
}
assert.doesNotMatch(lektion, /<script>/);

context.openLernordnerImage('assets/lernordner/patrick-nill/02-preis-chart.png');
assert.ok(elemente.lernordnerZoom.classList.contains('open'));
assert.strictEqual(
  elemente.lernordnerZoom.querySelector('img').src,
  'assets/lernordner/patrick-nill/02-preis-chart.png',
);
assert.match(elemente.lernordnerZoom.querySelector('img').alt, /Jede Kerze steht für 15 Minuten/);
assert.ok(context.document.body.classList.contains('lo-zoom-open'));
context.showLernordnerOverview();
assert.match(html(), /1\/3/);
assert.match(html(), /Gelesen/);

context.openLernordnerLesson('tom-vorwald-3-monitor');
const vorwald = html();
for (const satz of [
  'Tom Vorwald 3-Monitor-Setup Guide',
  'Für Einsteiger · 3 Monitore · DeepCharts-Layout vom 20.12.2026',
  'Überblick — Die 3-Monitor-Blickreihenfolge (Top-Down)',
  'Monitor 1 · Kontext &amp; Zonen:',
  'Welcher Tagestyp (D / P / b)?',
  'Monitor 2 · 5m-Footprint — der Beweis:',
  'Absorption + Kerzenschluss + Folgekerze',
  'Monitor 3 · DOM — Ausführung &amp; Orderbuch:',
  'Monitor 1 — Die 4er-Kontext-Zentrale',
  'Oben links · 30 Minute + VWAP + Volume Profile + Volumen',
  'Morgens kurz auf <code>Daily</code> umschalten',
  'Oben rechts · 5 Minute + VWAP + VP + CVD',
  'CVD-Linie',
  'Unten links · 30 Minute · Daily Volume Profiles',
  'Unten rechts · 30 Minute · Market Profile / TPO',
  'POC -1',
  'Poor Highs',
  'Monitor 2 — Der Vollbild 5-Minuten-Footprint',
  'Links = Bid · Lila / Verkäufe',
  'Rechts = Ask · Grün / Käufe',
  'Gelbe Box = POC der Kerze',
  'Rechtes Volume Profile',
  '<code>ΣV</code> = Gesamtvolumen pro Kerze.',
  '<code>ΔV</code> = Kerzen-Delta.',
  '<code>Δ Dly</code> = Tages-Delta.',
  'Absorption im Docht allein ist erst die <b>Bremse</b>',
  'Kerzenschluss + Gegendruck-Folgekerze',
  'Monitor 3 — Das DeepCharts DOM (Hochformat / iPad)',
  'Price — die Leiter in der Mitte',
  'Buy / Sell / Cancel / Flat',
  'dxFeed 15m delayed',
  'kein Setup-Fehler',
  'kein Live-Level-2-Orderbuch',
  'Kompakte 30-Sekunden-Checkliste für das 3-Monitor-Setup',
  'Erste 30 Trades: strikt SL oder TP',
  'Kein Break-even',
  'Mini-Spickzettel: die drei Monitore auf einen Blick',
  'keine Handelsempfehlung.',
]) {
  assert.ok(vorwald.includes(satz), `Vorwald fehlt: ${satz}`);
}
assert.strictEqual((vorwald.match(/<article/g) || []).length, 6, 'sechs Vorwald-Abschnitte');
for (const name of vorwaldBilder) {
  assert.ok(vorwald.includes(`assets/lernordner/vorwald/${name}`), name);
  assert.ok(vorwald.includes(`openLernordnerImage('assets/lernordner/vorwald/${name}')`));
}
assert.doesNotMatch(vorwald, /<script>/);
assert.ok(JSON.parse(speicher['cprb-lernordner-progress']).read['tom-vorwald-3-monitor']);

context.openLernordnerImage('assets/lernordner/vorwald/vorwald-monitor-2-footprint.png');
assert.ok(elemente.lernordnerZoom.classList.contains('open'));
assert.strictEqual(
  elemente.lernordnerZoom.querySelector('img').src,
  'assets/lernordner/vorwald/vorwald-monitor-2-footprint.png',
);
assert.match(elemente.lernordnerZoom.querySelector('img').alt, /Vollbild-5-Minuten-Footprint/);
context.closeLernordnerImage();
context.showLernordnerOverview();
assert.match(html(), /2\/3/);

context.openLernordnerLesson('cvd-einfach-erklaert');
const cvd = html();
for (const satz of [
  'CVD einfach erklärt',
  'Anfänger-Guide · DeepCharts · MNQ / NQ',
  'Das Markt-Grundprinzip in 30 Sekunden',
  'Die Ungeduldigen (Market Orders)',
  'Die Geduldigen (Limit Orders)',
  'Alltags-Bild — das Tauziehen:',
  'Delta = Aggressive Käufe (Ask) − Aggressive Verkäufe (Bid)',
  '300 Buys − 100 Sells = +200',
  'Und was ist dann CVD (Cumulative Volume Delta)?',
  'aufaddiert — wie ein laufender Kontostand',
  'Grafik 01: Vom einzelnen Kerzen-Delta zur CVD-Linie.',
  'CVD steht bei <b>+500</b>',
  'Der Preis zeigt dir, <b>wo</b> der Markt ist.',
  'Bestätigung: der gesunde Trend',
  'Preis steigt + CVD steigt',
  'Preis fällt + CVD fällt',
  'Divergenz und Absorption: die unsichtbare Mauer',
  'Genau das nennt man <b>Absorption</b>.',
  'Die 4 wichtigsten CVD-Muster auf einen Blick',
  'Grafik 02: Die 4 CVD-Muster.',
  'Gesunder Trend · Bestätigung',
  'Bullische Absorption · Long am VAL/IBL',
  'Bärische Absorption · Short am VAH/IBH',
  'Erschöpfung · Exhaustion',
  'CVD mit Market Profile und Footprint',
  'CVD <b>allein</b> ist KEIN Einstiegssignal!',
  'Wo bin ich? (30m Profile)',
  'Was sagt CVD?',
  '5m Footprint abwarten',
  'Praxis-Beispiel: Long am VAL',
  'Grafik 03: Long am VAL.',
  'Die 4 typischen Anfänger-Fehler',
  'CVD mitten im Niemandsland handeln',
  'Gegen einen echten Trend-Tag wetten',
  'Vor Kerzenschluss reinspringen',
  'Den Session-Reset vergessen',
  'CVD in DeepCharts richtig einstellen',
  'Reset auf Session / Daily',
  'dxFeed 15m',
  'Die Entscheidungs-Tabelle',
  'Echte Kaufkraft — Trend gesund',
  'Limit-Käufer saugen auf',
  'Käufer-Erschöpfung',
  'Dein 30-Sekunden-Spickzettel vor dem Klick',
  'Erst das Level, dann der CVD.',
  'Gleichlauf = Trend. Gegenteil = Mauer.',
  'Geduld bis zum Kerzenschluss.',
  'Ein sauberes Setup reicht.',
  'Selbstcheck: sitzt das?',
  'Was misst Delta in einer einzelnen Kerze?',
  'Worauf stellst du den CVD-Reset in DeepCharts?',
  'keine Handelsempfehlung.',
]) {
  assert.ok(cvd.includes(satz), `CVD fehlt: ${satz}`);
}
assert.strictEqual((cvd.match(/<article/g) || []).length, 13, 'dreizehn CVD-Abschnitte');
for (const name of cvdBilder.filter(item => item !== '00-cover.svg')) {
  assert.ok(cvd.includes(`assets/lernordner/cvd/${name}`), name);
  assert.ok(cvd.includes(`openLernordnerImage('assets/lernordner/cvd/${name}')`));
}
assert.match(cvd, /<code>VAH<\/code>/);
assert.match(cvd, /<details class="lo-quiz-item">/);
assert.match(cvd, /data-label="Preis macht…"/);
assert.match(css, /\.lernordner-page \.lo-mini > b/);
assert.match(css, /attr\(data-label\)/);
assert.match(css, /body\.ds\.ds-light #lernordner\.lernordner-page > \.top \.eyebrow/);
assert.doesNotMatch(cvd, /<script>/);
assert.ok(JSON.parse(speicher['cprb-lernordner-progress']).read['cvd-einfach-erklaert']);

context.openLernordnerImage('assets/lernordner/cvd/02-muster.svg');
assert.ok(elemente.lernordnerZoom.classList.contains('open'));
assert.strictEqual(
  elemente.lernordnerZoom.querySelector('img').src,
  'assets/lernordner/cvd/02-muster.svg',
);
assert.match(elemente.lernordnerZoom.querySelector('img').alt, /Die 4 CVD-Muster/);
context.closeLernordnerImage();

context.openLernordnerImage('assets/lernordner/patrick-nill/02-preis-chart.png');
context.openLernordnerImage('https://example.test/x.png');
assert.strictEqual(
  elemente.lernordnerZoom.querySelector('img').src,
  'assets/lernordner/patrick-nill/02-preis-chart.png',
  'fremde Adresse wird nicht geladen',
);
listeners.find(entry => entry.type === 'keydown').fn({ key: 'Escape' });
assert.ok(!elemente.lernordnerZoom.classList.contains('open'));
assert.strictEqual(elemente.lernordnerZoom.querySelector('img').src, '');

vm.runInContext(
  `LERNORDNER_LESSONS.push(${JSON.stringify({
    id: 'xss',
    title: '<img src=x onerror=alert(1)>',
    meta: 'meta & mehr',
    teaser: '<b>fett</b>',
    imgDir: 'assets/lernordner/patrick-nill/',
    sections: [
      {
        title: '<script>',
        blocks: [
          { p: '<script>alert(1)</script>' },
          { img: { file: 'x" onerror="alert(1)', cap: 'kaputt' } },
        ],
      },
    ],
  })})`,
  context,
);
context.openLernordnerLesson('xss');
const unsicher = html();
assert.match(unsicher, /&lt;img src=x onerror=alert\(1\)&gt;/);
assert.match(unsicher, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
assert.doesNotMatch(unsicher, /<script>|<img|onerror="/);

context.showLernordnerOverview();
assert.match(html(), /lo-grid/);
assert.match(html(), /&lt;img src=x onerror=alert\(1\)&gt;/);

console.log('lernordner.test.js grün');

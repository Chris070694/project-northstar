/* Lernordner: Kartenübersicht, erste Lektion Patrick Nill, Bilder und Vergrößerung. */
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

const bilder = [
  '01-uebersicht.png',
  '02-preis-chart.png',
  '03-daily-profile.png',
  '04-weekly-profile.png',
];
for (const name of bilder) {
  assert.ok(fs.existsSync(`assets/lernordner/patrick-nill/${name}`), `${name} liegt im Repo`);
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
  return {
    innerHTML: '',
    classList: klasse(),
    querySelector(sel) {
      if (sel === 'img') return img;
      if (sel === '.lo-zoom-close') return close;
      return null;
    },
  };
}

const elemente = {};
const listeners = [];
const context = {
  console,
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
assert.strictEqual(lektionen.length, 1, 'eine Lektion im Ordner');
assert.strictEqual(lektionen[0].id, 'patrick-nill-3-chart');
assert.strictEqual(new Set(lektionen.map(l => l.id)).size, lektionen.length);

assert.match(html(), /Patrick Nills 3-Chart-Setup einfach erklärt/);
assert.match(html(), /Für Einsteiger · 3 Charts · Beispiel vom 18\.12\.2026/);
assert.match(html(), /openLernordnerLesson\('patrick-nill-3-chart'\)/);
assert.match(html(), /assets\/lernordner\/patrick-nill\/01-uebersicht\.png/);
assert.match(elemente.lernordnerTeaser.innerHTML, /Einsteiger-Guides/);
assert.match(elemente.lernordnerTeaser.innerHTML, /1 Lektion/);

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

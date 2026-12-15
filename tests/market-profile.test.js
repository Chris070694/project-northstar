/* Market Profile Lektion: Seite ist verdrahtet, Entscheidungsbaum führt zum richtigen
   Ergebnis, Häkchen überleben einen Neustart und lassen sich zurücksetzen. */
const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

const index = fs.readFileSync('index.html', 'utf8');
const sw = fs.readFileSync('sw.js', 'utf8');
const core = fs.readFileSync('modules/core.js', 'utf8');
const quelle = fs.readFileSync('modules/market-profile.js', 'utf8');

function starte(speicher) {
  const elemente = {};
  const context = {
    console,
    $: s => (s.startsWith('#') ? (elemente[s] ||= { innerHTML: '', textContent: '' }) : null),
    localStorage: {
      getItem: k => speicher[k] ?? null,
      setItem: (k, v) => {
        if (speicher.voll) throw new Error('voll');
        speicher[k] = v;
      },
    },
  };
  vm.createContext(context);
  vm.runInContext(quelle, context);
  return { context, html: s => elemente[s]?.innerHTML || '', text: s => elemente[s].textContent };
}

// Verdrahtung
assert.match(index, /<section id="marketprofile" class="page/);
assert.match(index, /class="nav" data-page="marketprofile"/, 'Seitenleiste');
const trading = index.slice(
  index.indexOf('<section id="trading"'),
  index.indexOf('id="tradingBento"'),
);
assert.match(trading, /showPage\('marketprofile'\)/, 'Link auf der Trading-Seite (Handy)');
assert.match(core, /mobileTradingPages\s*=\s*new Set\(\[\s*'marketprofile'/);
for (const datei of ['modules/market-profile.js', 'styles-market-profile.css']) {
  const muster = new RegExp(datei.replace(/\./g, '\\.') + '\\?v=(\\d+)');
  assert.strictEqual(index.match(muster)?.[1], sw.match(muster)?.[1], `${datei}: Version ungleich`);
  assert.ok(index.match(muster), `${datei} fehlt`);
}

// Inhalt
const speicher = {};
let app = starte(speicher);
const seite = app.html('#marketProfileRoot');
assert.strictEqual((seite.match(/<article/g) || []).length, 6, 'sechs Abschnitte');
assert.strictEqual((seite.match(/class="mp-sketch"/g) || []).length, 5, 'fünf Profilformen');

// Entscheidungsbaum
const baum = () => app.html('#marketProfileTree');
assert.doesNotMatch(baum(), /Frage 2/);
assert.match(baum(), /Frage 3[\s\S]*Dann kein Trade\./);
for (const lage of ['va', 'spanne']) {
  app.context.pickMarketProfile('open', lage);
  assert.match(baum(), /Balance wahrscheinlicher/);
  assert.doesNotMatch(baum(), /Frage 2/);
}
app.context.pickMarketProfile('open', 'ausserhalb');
assert.match(baum(), /Frage 2/);
assert.doesNotMatch(baum(), /mp-result/);
for (const [id, muster] of [
  ['nein', /Akzeptanz der neuen Preise/],
  ['ja', /Ablehnung\.<\/b> Ziele: Vortages-VAL bzw\. -VAH, dann POC/],
  ['weder', /IB-Ausbruch warten/],
]) {
  app.context.pickMarketProfile('back', id);
  assert.match(baum(), muster);
  assert.strictEqual((baum().match(/mp-result/g) || []).length, 1);
}
app.context.pickMarketProfile('open', 'ausserhalb');
assert.doesNotMatch(baum(), /mp-result/, 'neue Antwort auf Frage 1 löscht Frage 2');

// Checkliste
const haken = () => (app.html('#marketProfileChecklist').match(/\schecked\s/g) || []).length;
assert.strictEqual((app.html('#marketProfileChecklist').match(/<label/g) || []).length, 8);
app.context.toggleMarketProfileCheck('news', true);
app.context.toggleMarketProfileCheck('stop', true);
app.context.toggleMarketProfileCheck('stop', false);
app = starte(speicher);
assert.strictEqual(haken(), 1, 'Häkchen überlebt den Neustart');
assert.match(app.text('#marketProfileCount'), /^1\/8/);
app.context.resetMarketProfileChecks();
assert.strictEqual(haken(), 0);
app = starte(speicher);
assert.strictEqual(haken(), 0, 'Zurücksetzen wird gespeichert');

// Kaputter oder voller Speicher reisst die Seite nicht um
app = starte({ 'cprb-market-profile-checks': '{kaputt' });
assert.strictEqual(haken(), 0);
app = starte({ voll: true });
app.context.toggleMarketProfileCheck('news', true);
assert.match(app.text('#marketProfileCount'), /nicht möglich/);

console.log('market-profile: ok');

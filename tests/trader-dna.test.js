/* Trader DNA: verifizierte Awareness-Zahlen, Avatar-Texte, Score  ohne
   Ergebnis, lokales Speichern, Löschen und Reset. Journal und Kurse bleiben. */

const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

const quelle = fs.readFileSync('modules/trader-dna.js', 'utf8');
const css = fs.readFileSync('styles-trader-dna.css', 'utf8');
const ds = fs.readFileSync('styles-ds.css', 'utf8');
const index = fs.readFileSync('index.html', 'utf8');
const app = fs.readFileSync('app.js', 'utf8');
const core = fs.readFileSync('modules/core.js', 'utf8');
const worker = fs.readFileSync('sw.js', 'utf8');
const backup = fs.readFileSync('modules/backup.js', 'utf8');
const trading = fs.readFileSync('modules/trading.js', 'utf8');
const lernen = fs.readFileSync('modules/learn-reset.js', 'utf8');

assert.doesNotMatch(quelle, /\b(ICT|SMC|Fabio|Intentio|Valentini)\b/i, 'keine fremde Methode');
assert.doesNotMatch(css, /\b(ICT|SMC|Fabio|Intentio|Valentini)\b/i);
assert.match(quelle, /escapeHtml\s*\(/);
assert.match(quelle, /chris-trader-dna-replay-v1/);
assert.match(quelle, /chris-trader-dna-50k-check-v1/);
assert.doesNotMatch(backup, /chris-trader-dna-replay-v1/);
assert.doesNotMatch(backup, /chris-trader-dna-50k-check-v1/);
assert.doesNotMatch(trading, /traderDna|traderdna/);
assert.doesNotMatch(lernen, /chris-trader-dna-replay-v1/);
assert.doesNotMatch(lernen, /chris-trader-dna-50k-check-v1/);
assert.match(css, /\.tdna-plan\b/);
assert.match(css, /\.tdna-check\b/);
assert.match(css, /#tdna-50k\b/);
assert.match(
  fs.readFileSync('supabase/migrations/20261217_freunde.sql', 'utf8'),
  /Regeltreue &gt; PnL/,
);

const ver = (text, file) =>
  (text.match(new RegExp(file.replace(/\./g, '\\.') + '\\?v=(\\d+)')) || [])[1];
for (const file of [
  'modules/trader-dna.js',
  'styles-trader-dna.css',
  'modules/core.js',
  'styles-ds.css',
]) {
  assert.ok(ver(index, file), file + ' fehlt in index.html');
  assert.strictEqual(ver(index, file), ver(worker, file), file + ': Version weicht ab');
}
assert.match(worker, /^const CACHE\s*=\s*'cprb-chrova-\d+';/m);
assert.match(index, /<section id="traderdna" class="page">/);
assert.match(index, /data-page="traderdna"/);
assert.match(index, /id="traderDnaRoot"/);
assert.match(app, /renderBasics\(\);[\s\S]*renderTraderDna\(\)/);
assert.match(core, /mobileWissenPages\s*=\s*new Set\([^)]*'traderdna'/);
assert.match(ds, /body\[data-ds-page='traderdna'\]/);
assert.match(css, /body\.ds-light\s+#traderdna/);
assert.match(css, /prefers-reduced-motion/);
assert.match(quelle, /20'\s*\+\s*TDNA_DASH\s*\+\s*'30 Trades/);
assert.doesNotMatch(quelle, /Hofstätter/);
assert.doesNotMatch(quelle, /20,4 %/);

const speicher = {};
let speichernKaputt = false;
let planLesenKaputt = false;
const elemente = {};
const element = id => (elemente[id] ||= { innerHTML: '' });
const context = vm.createContext({
  console,
  escapeHtml: v =>
    String(v ?? '').replace(
      /[&<>"']/g,
      ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' })[ch],
    ),
  $: sel => (sel.startsWith('#') ? element(sel.slice(1)) : null),
  document: { getElementById: id => element(id) },
  localStorage: {
    getItem(key) {
      if (speichernKaputt && key === 'chris-trader-dna-replay-v1') throw new Error('kein Speicher');
      if (planLesenKaputt && key === 'chris-trader-dna-50k-check-v1') throw new Error('kein Plan');
      return Object.prototype.hasOwnProperty.call(speicher, key) ? speicher[key] : null;
    },
    setItem(key, value) {
      if (speichernKaputt) throw new Error('kein Speicher');
      speicher[key] = String(value);
    },
  },
});
vm.runInContext(quelle, context);
const wert = ausdruck => vm.runInContext(ausdruck, context);

assert.strictEqual(
  wert('traderDnaScore({id:1,avatar:"Swing",stress:1,nat:"ja",regel:"alle",erg:"gewinn"})'),
  8,
);
assert.strictEqual(
  wert('traderDnaScore({id:1,avatar:"Swing",stress:1,nat:"ja",regel:"alle",erg:"verlust"})'),
  8,
  'Ergebnis zählt nicht',
);
assert.strictEqual(
  wert('traderDnaScore({id:1,avatar:"Scalper",stress:5,nat:"nein",regel:"bruch",erg:"null"})'),
  0,
);
assert.strictEqual(
  wert('traderDnaScore({id:1,avatar:"Counter",stress:3,nat:"teils",regel:"klein",erg:"gewinn"})'),
  4,
);
assert.strictEqual(wert('traderDnaFmt1(8)'), '8,0');
assert.strictEqual(wert('traderDnaPct(2, 3)'), '67 %');
assert.strictEqual(wert('traderDnaPct(0, 0)'), '\u2013');
assert.strictEqual(wert('traderDnaSign(-49)'), '\u221249');
assert.strictEqual(wert('traderDnaSign(19)'), '+19');
assert.strictEqual(
  wert('traderDnaIsTrade({id:1,avatar:"Nope",stress:1,nat:"ja",regel:"alle",erg:"gewinn"})'),
  false,
);

const dnaMigration = fs.readFileSync('supabase/migrations/20261217_freunde.sql', 'utf8');
const dnaTeil = name => {
  const re = new RegExp('\\$' + name + '\\$\\n([\\s\\S]*?)\\n\\$' + name + '\\$');
  const fund = dnaMigration.match(re);
  assert.ok(fund, name + ' fehlt in der Migration');
  return fund[1];
};
wert(
  'traderDnaApplyProfile(' +
    JSON.stringify(dnaTeil('dna_cards')) +
    ',' +
    JSON.stringify(dnaTeil('dna_plan')) +
    ',' +
    JSON.stringify(dnaTeil('dna_sources')) +
    ')',
);

speicher['chris-trader-dna-replay-v1'] = JSON.stringify([
  { id: 7, avatar: 'Swing', stress: 2, nat: 'ja', regel: 'alle', erg: 'gewinn' },
  { id: 8, avatar: 'Fremd', stress: 1, nat: 'ja', regel: 'alle', erg: 'gewinn' },
  { id: 'x', avatar: 'Swing', stress: 1, nat: 'ja', regel: 'alle', erg: 'gewinn' },
  null,
]);
wert('renderTraderDna()');
const html = elemente.traderDnaRoot.innerHTML;
assert.match(html, /20,4 %/);
assert.match(html, /17,8 %/);
assert.match(html, /Ausdruck 29/);
assert.match(html, /Ausdruck 47/);
assert.match(html, /Ausdruck 41/);
assert.match(html, /\u221249/);
assert.match(html, /\u221252/);
assert.match(html, /Der soziale Seiende/);
assert.match(html, /Replay-Hypothese/);
assert.match(html, /Counter-Trades an den Rändern einer Balance/);
assert.match(html, /0,5 %/);
assert.match(html, /300 Trades/);
assert.match(html, /Till Interaction/);
assert.match(html, /Tick Grouping 4/);
assert.match(html, /Wahrscheinlichster Grundtyp/);
assert.match(html, /Stärkstes Intraday-Handwerk dazu/);
assert.match(html, /Eher nicht/);
const planAt = html.indexOf('id="tdna-50k"');
const trackerAt = html.indexOf('id="tdna-tracker"');
const quellenAt = html.indexOf('id="tdna-quellen"');
assert.ok(
  trackerAt !== -1 && planAt > trackerAt && planAt < quellenAt,
  '50K-Plan sitzt nach dem Tracker',
);
assert.ok(
  html.indexOf("traderDnaGo('tdna-tracker')") < html.indexOf("traderDnaGo('tdna-50k')"),
  'Sprungpunkt 50K-Plan',
);
[
  'IQ Capital 50K',
  'Patrick Nill',
  'Market Profile',
  'PbD',
  '\\$3\\.000',
  '\\$2\\.000 EOD Trailing',
  'Core MPL \\$3\\.000',
  'Intraday darf atmen',
  '\\$1\\.000 / \\$1\\.300',
  'Core DLL',
  'Flex \\$1\\.300',
  '\u2212\\$350',
  '2 Trades/Tag',
  '22:45 Uhr MEZ',
  '16:45 NY',
  '22:30 Uhr MEZ flat',
  'Zwangsclose',
  'mind\\. 1 Trade alle 8 Tage',
  '30-%-Consistency-Regel',
  'DeepCharts-Replay',
  '20\u201330 blinde Replay-Trades',
  '2\u20134 MNQ',
  '\\$150\u2013\\$200 Risiko/Trade',
  'CPI, FOMC, NFP',
  '5 Min vor/nach Release',
  'NQ 30 m',
  'Naked POCs',
  'Balance vs\\. Trend',
  'kein Trade',
  'Initial Balance',
  '16:00\u201321:00',
  'Regeltreue &gt; PnL',
  'PbD-Struktur',
  'Toms goldene Regel',
  'mind\\. 1:2 CRV',
  'NQ 5 m Footprint',
  'Absorption',
  'Candle-POC',
  'MNQ 5 m',
  'Stop in Punkten',
  'Set &amp; Forget',
  'enger 5m-Footprint',
  '5 MNQ',
  '\\$150 Risiko',
  'normaler 15m-Swing',
  '3\u20134 MNQ',
  'breiterer Swing',
  '2 MNQ',
  '\\$160 Risiko',
  '\\$49\\.200',
  '\\$53\\.000',
  '\\$100/Trade',
  '1\u20132 MNQ',
  '\\$49\\.500',
  '\\$52\\.000',
  '\\$50\\.000',
  '6\u20138 saubere Gewinner',
  '1:2\u20131:3 CRV',
  'Lila/Blau-Widerstand',
  'Kalender gecheckt',
  'Weekly/Daily Zonen markiert',
  'Max\\. 2 Trades',
  '22:30 flat',
  '0 von 4',
].forEach(muster => assert.match(html, new RegExp(muster), muster));
assert.strictEqual(wert('traderDnaList().length'), 1, 'ungültige Einträge fallen raus');
assert.match(wert('traderDnaTrackerHtml()'), /1 von 20 Trades erfasst/);
assert.match(wert('traderDnaTrackerHtml()'), /Noch zu wenig Daten/);

wert('traderDnaRemove(7)');
assert.strictEqual(wert('traderDnaList().length'), 0);
assert.match(wert('traderDnaTrackerHtml()'), /disabled/);

function trade(stil, erg) {
  wert('traderDnaSet("avatar","' + stil + '")');
  wert('traderDnaSet("stress","1")');
  wert('traderDnaSet("nat","ja")');
  wert('traderDnaSet("regel","alle")');
  wert('traderDnaSet("erg","' + erg + '")');
  wert('traderDnaAdd()');
}
trade('Swing', 'gewinn');
trade('Swing', 'gewinn');
assert.match(wert('traderDnaTrackerHtml()'), /Noch zu wenig Daten/);
trade('Swing', 'verlust');
assert.match(
  wert('traderDnaTrackerHtml()'),
  /Aktuell vorne: Swing mit DNA-Score 8,0 von 9 aus 3 Trades/,
);
assert.match(wert('traderDnaTrackerHtml()'), /is-top/);
assert.match(wert('traderDnaTrackerHtml()'), /Trefferquote/);
const quote = wert('traderDnaStats().find(s => s.a === "Swing")');
assert.strictEqual(quote.gewinn, 2);
assert.strictEqual(quote.entschieden, 3);
trade('Counter', 'gewinn');
trade('Counter', 'gewinn');
trade('Counter', 'gewinn');
assert.match(wert('traderDnaTrackerHtml()'), /gleichauf/);
assert.doesNotMatch(wert('traderDnaTrackerHtml()'), /is-top/);

const vorher = wert('traderDnaList().length');
wert('traderDnaUndo()');
assert.strictEqual(wert('traderDnaList().length'), vorher - 1);
const opfer = wert('traderDnaList()[0].id');
wert('traderDnaRemove(' + opfer + ')');
assert.ok(wert('traderDnaList().every(t => t.id !== ' + opfer + ')'));

wert('traderDnaClear()');
assert.match(wert('traderDnaTrackerHtml()'), /Wirklich alles löschen\?/);
assert.ok(wert('traderDnaList().length') > 0);
wert('traderDnaClear()');
assert.strictEqual(wert('traderDnaList().length'), 0);
assert.deepStrictEqual(JSON.parse(speicher['chris-trader-dna-replay-v1']), []);

const replayLeer = speicher['chris-trader-dna-replay-v1'];
const planKey = 'chris-trader-dna-50k-check-v1';
assert.strictEqual(speicher[planKey], undefined, 'Render schreibt die Checkliste nicht');
wert('traderDnaPlanToggle("nope")');
assert.strictEqual(speicher[planKey], undefined);
wert('traderDnaPlanToggle("kalender")');
assert.strictEqual(speicher['chris-trader-dna-replay-v1'], replayLeer);
assert.strictEqual(wert('traderDnaList().length'), 0);
assert.match(wert('traderDnaPlanCheckHtml()'), /is-on[^>]*traderDnaPlanToggle\('kalender'\)/);
assert.match(wert('traderDnaPlanCheckHtml()'), /1 von 4/);
wert('traderDnaPlanToggle("zonen")');
wert('traderDnaPlanToggle("trades")');
wert('traderDnaPlanToggle("flat")');
assert.match(wert('traderDnaPlanCheckHtml()'), /Phase 1 für heute sitzt/);
assert.match(wert('traderDnaPlanCheckHtml()'), /4 von 4/);
wert('traderDnaPlanToggle("kalender")');
assert.doesNotMatch(
  wert('traderDnaPlanCheckHtml()'),
  /is-on[^>]*traderDnaPlanToggle\('kalender'\)/,
);
assert.strictEqual(speicher['chris-trader-dna-replay-v1'], replayLeer);

speicher[planKey] = JSON.stringify({
  date: '1999-01-01',
  checks: { kalender: true, zonen: true, trades: true, flat: true },
});
assert.match(wert('traderDnaPlanCheckHtml()'), /0 von 4/);
assert.doesNotMatch(wert('traderDnaPlanCheckHtml()'), /is-on/);
assert.strictEqual(speicher['chris-trader-dna-replay-v1'], replayLeer);

speicher[planKey] = '{';
assert.match(wert('traderDnaPlanCheckHtml()'), /0 von 4/);
assert.doesNotMatch(wert('traderDnaPlanCheckHtml()'), /tdna-warn/);

planLesenKaputt = true;
assert.match(wert('traderDnaPlanCheckHtml()'), /Speichern ist gerade nicht möglich/);
planLesenKaputt = false;
assert.strictEqual(speicher['chris-trader-dna-replay-v1'], replayLeer);

speichernKaputt = true;
wert('traderDnaSet("avatar","Breakout")');
wert('traderDnaAdd()');
assert.match(wert('traderDnaTrackerHtml()'), /kein lokales Speichern/);
assert.strictEqual(wert('traderDnaList().length'), 1);
assert.strictEqual(wert('traderDnaList()[0].avatar'), 'Breakout');
wert('traderDnaPlanToggle("trades")');
assert.strictEqual(wert('traderDnaList().length'), 1);
assert.strictEqual(wert('traderDnaList()[0].avatar'), 'Breakout');
assert.match(wert('traderDnaPlanCheckHtml()'), /is-on/);
assert.match(wert('traderDnaPlanCheckHtml()'), /Speichern ist gerade nicht möglich/);
assert.strictEqual(speicher['chris-trader-dna-replay-v1'], replayLeer);

console.log('trader-dna.test.js grün');

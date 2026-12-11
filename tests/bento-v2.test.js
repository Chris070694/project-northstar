/* Bento v2: Hero-Kacheln, Ringe und große Zahlen pro Seite (modules/bento.js).
   Quelltext-Tests (formatierungstolerant) plus ein kleiner Verhaltenstest im vm-Context. */
const assert = require('assert');
const fs = require('fs');
const vm = require('vm');

const html = fs.readFileSync('index.html', 'utf8');
const sw = fs.readFileSync('sw.js', 'utf8');
const js = fs.readFileSync('modules/bento.js', 'utf8');
const css = fs.readFileSync('styles-bento.css', 'utf8');

// Eingebunden an allen drei Stellen
assert.match(
  html,
  /<script src="modules\/bento\.js\?v=\d+"><\/script>/,
  'bento.js fehlt in index.html',
);
assert.match(
  html,
  /<link rel="stylesheet" href="styles-bento\.css\?v=\d+"\s*\/?>/,
  'styles-bento.css fehlt',
);
assert.match(sw, /'\.\/modules\/bento\.js\?v=\d+'/, 'bento.js fehlt im APP_SHELL');
assert.match(sw, /'\.\/styles-bento\.css\?v=\d+'/, 'styles-bento.css fehlt im APP_SHELL');

// Container für Trading und Fitness
assert.match(html, /id="tradingBento"/);
assert.match(html, /id="fitnessBento"/);
// Keine Funktion verloren: alte Elemente bleiben im DOM
[
  'cockpitDayStatus',
  'tradingSettingsForm',
  'cockpitAverageScore',
  'tpnl',
  'tradeRows',
  'fitnessWeekCount',
  'fitnessCurrentPlan',
  'fitnessLastWorkout',
  'gymBagCard',
  'fitnessProgressCard',
  'fitnessWorkspace',
].forEach(id => assert.ok(html.includes('id="' + id + '"'), id + ' fehlt'));
// Einstellungen nur eingeklappt, nicht entfernt
assert.match(
  html,
  /<details class="bv-settings">[\s\S]*id="tradingSettingsForm"[\s\S]*<\/details>/,
);

// Hooks
assert.match(
  fs.readFileSync('modules/trading.js', 'utf8'),
  /typeof renderTradingBento\s*===\s*'function'/,
);
assert.match(
  fs.readFileSync('modules/fitness.js', 'utf8'),
  /typeof renderFitnessBento\s*===\s*'function'/,
);
assert.match(
  fs.readFileSync('modules/gymbag.js', 'utf8'),
  /typeof renderFitnessBento\s*===\s*'function'/,
);
assert.match(fs.readFileSync('modules/design.js', 'utf8'), /typeof renderBento\s*===\s*'function'/);
assert.match(fs.readFileSync('app.js', 'utf8'), /typeof renderBento\s*===\s*'function'/);

// Tom und Fabio getrennt: zwei eigene Quellen-Knöpfe, je eigene Seite
assert.match(js, /src-tom[\s\S]*showPage\(\\?'vorwald\\?'\)/);
assert.match(js, /src-fabio[\s\S]*showPage\(\\?'fabio\\?'\)/);

// Bewegung respektiert reduced motion
assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
assert.match(css, /@media\s*\(prefers-reduced-motion:\s*no-preference\)/);

// Kein Framework, keine Module
assert.doesNotMatch(js, /^\s*(import|export)\s/m);

// Verhalten: Hero rechnet Stops und escaped Texte
const el = () => ({ innerHTML: '', classList: { add() {}, toggle() {} } });
const nodes = { tradingBento: el(), fitnessBento: el(), trading: el(), fitness: el() };
const ctx = {
  console,
  Math,
  Number,
  String,
  Array,
  Object,
  Set,
  Date,
  JSON,
  Intl,
  document: {
    getElementById: id => nodes[id] || null,
    querySelector: () => null,
  },
  localStorage: { getItem: () => null, setItem() {} },
  escapeHtml: s =>
    String(s).replace(
      /[&<>"']/g,
      c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    ),
  money: v => '$' + Number(v).toFixed(2),
  deriveTradeResult: p => (p > 0 ? 'win' : p < 0 ? 'loss' : 'breakeven'),
  hasTradeChecklist: t =>
    Boolean(t.pre_trade_checklist && Object.keys(t.pre_trade_checklist).length),
  TRADE_CHECKS: [
    { key: 'context', label: 'Kontext <b>' },
    { key: 'stop_fixed', label: 'Stop' },
  ],
  tradingCockpitReady: true,
};
vm.createContext(ctx);
vm.runInContext(js, ctx);
const today = vm.runInContext('bvDayKey()', ctx);
ctx.trades = [
  {
    trade_date: today,
    pnl_usd: -48,
    r_multiple: -1,
    result: 'loss',
    pre_trade_checklist: { context: true, stop_fixed: false },
    rule_score: 50,
  },
  {
    trade_date: '2026-01-02',
    pnl_usd: 96,
    r_multiple: 2,
    result: 'win',
    pre_trade_checklist: { context: true, stop_fixed: true },
    rule_score: 100,
  },
];
ctx.getTodayTradingState = () => ({
  todayTrades: [ctx.trades[0]],
  todayR: -1,
  maxTrades: 2,
  lossLimit: 2,
  maxStops: 2,
  stopsToday: 1,
  stopLimitReached: false,
  tradeLimitReached: false,
  lossLimitReached: false,
});
vm.runInContext('renderTradingBento()', ctx);
const out = nodes.tradingBento.innerHTML;
assert.ok(out.includes('bv-hero-trading'), 'Hero fehlt');
assert.ok(out.includes('1<small>/2'), 'Stops heute falsch');
assert.ok(out.includes('Stop-Budget'), 'Ring-Legende Stop-Budget fehlt');
assert.ok(!out.includes(' von 2 Trades'), 'Trades doppelt im Hero');
assert.ok(out.includes('Kontext &lt;b&gt;'), 'Regeltext nicht escaped');
assert.ok(!out.includes('Kontext <b>'), 'Rohes HTML im Regeltext');
assert.ok(out.includes('Tom Vorwald') && out.includes('Fabio Valentini'));

// Session-Phasen in Wiener Zeit
const phase = h => vm.runInContext('bvSessionPhase(new Date(2026,0,5,' + h + ')).key', ctx);
assert.strictEqual(phase('15,40'), 'open');
assert.strictEqual(phase('16,10'), 'live');
assert.strictEqual(phase('10,0'), 'prep');

console.log('bento-v2: ok');

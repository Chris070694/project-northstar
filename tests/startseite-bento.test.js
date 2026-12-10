/* Startseite (home.js): Session-Zeiten, Phasen, Stop-Sperre und Einbindung.
   Verhaltenstest im vm-Context, dazu ein paar tolerante Quelltext-Checks. */
const assert = require('assert');
const fs = require('fs');
const vm = require('vm');

const src = fs.readFileSync('modules/home.js', 'utf8');
const ctx = {
  console,
  Intl,
  Date,
  Math,
  Number,
  String,
  Object,
  Array,
  Set,
  escapeHtml: s => String(s),
  todayDateKey: d => d.toISOString().slice(0, 10),
  trades: [],
  tradingSettings: {},
  deriveTradeResult: pnl => (pnl > 0 ? 'win' : pnl < 0 ? 'loss' : 'breakeven'),
  tradeDateKey: () => '2026-12-10',
  hasTradeChecklist: () => false,
};
vm.createContext(ctx);
vm.runInContext(src, ctx);

const vienna = d =>
  new Intl.DateTimeFormat('de-AT', {
    timeZone: 'Europe/Vienna',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);

// Winter: 15:30 Wien
let t = ctx.homeSessionTimes(new Date('2026-12-10T12:00:00Z'));
assert.strictEqual(vienna(t.open), '15:30');
assert.strictEqual(vienna(t.close), '22:00');
// USA schon Sommerzeit, Europa noch nicht: 14:30 Wien
t = ctx.homeSessionTimes(new Date('2026-03-10T12:00:00Z'));
assert.strictEqual(vienna(t.open), '14:30');

// Phasen
const at = iso => ctx.homeSessionPhase(new Date(iso)).key;
assert.strictEqual(at('2026-12-10T13:00:00Z'), 'prep'); // 14:00 Wien
assert.strictEqual(at('2026-12-10T14:15:00Z'), 'check'); // 15:15
assert.strictEqual(at('2026-12-10T14:45:00Z'), 'range'); // 15:45: nur zuschauen
assert.strictEqual(at('2026-12-10T15:30:00Z'), 'window'); // 16:30
assert.strictEqual(at('2026-12-10T17:30:00Z'), 'lunch'); // 18:30
assert.strictEqual(at('2026-12-10T21:30:00Z'), 'closed'); // 22:30
assert.strictEqual(at('2026-12-12T15:00:00Z'), 'weekend'); // Samstag

// Stop-Sperre zählt Stops, nicht Trades
ctx.trades = [
  { trade_date: '2026-12-10', pnl_usd: 120, result: 'win' },
  { trade_date: '2026-12-10', pnl_usd: -50, result: 'loss' },
];
vm.runInContext('trades = this.trades', ctx);
let day = ctx.homeTradingDay();
assert.strictEqual(day.stops, 1);
assert.strictEqual(day.locked, false);
ctx.trades.push({ trade_date: '2026-12-10', pnl_usd: -40 });
day = ctx.homeTradingDay();
assert.strictEqual(day.stops, 2);
assert.strictEqual(day.locked, true);

// Einbindung: Skript, Stylesheet, Service Worker, reduzierte Bewegung
const html = fs.readFileSync('index.html', 'utf8');
const sw = fs.readFileSync('sw.js', 'utf8');
const css = fs.readFileSync('styles-home.css', 'utf8');
assert.ok(/modules\/home\.js\?v=\d+/.test(html), 'home.js fehlt in index.html');
assert.ok(/styles-home\.css\?v=\d+/.test(html), 'styles-home.css fehlt in index.html');
assert.ok(
  /modules\/home\.js\?v=\d+/.test(sw) && /styles-home\.css\?v=\d+/.test(sw),
  'sw.js kennt die Startseite nicht',
);
assert.ok(/id="homeBento"/.test(html));
assert.ok(/@media\s*\(prefers-reduced-motion:\s*reduce\)/.test(css));
assert.ok(/renderHomeBento\s*\(\s*\)/.test(fs.readFileSync('modules/today.js', 'utf8')));
console.log('startseite-bento ok');

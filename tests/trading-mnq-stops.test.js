const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

/* MNQ-Positionsgroesse (ganze Kontrakte) und 2-Stop-Sperre. Die Funktionen
   kommen aus dem echten trading.js, damit Test und App nicht auseinanderlaufen. */
const root = path.resolve(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'modules/trading.js'), 'utf8');
const pick = name => {
  const match = source.match(new RegExp(`function ${name}\\([\\s\\S]*?\\n}`));
  assert.ok(match, `${name} in modules/trading.js gefunden`);
  return match[0];
};

const context = vm.createContext({ trades: [], tradingSettings: {} });
[
  'tradeDateKey',
  'deriveTradeResult',
  'wholeContracts',
  'tradeTrack',
  'getTodayTradingState',
].forEach(name => vm.runInContext(pick(name), context));
const run = code => vm.runInContext(code, context);

/* Ganze Kontrakte: 50 $ Risiko, 25 Punkte Stop, MNQ 2 $ -> genau 1. */
assert.equal(run('wholeContracts(50, 25, 2)'), 1);
/* 50 $ Risiko, 10 Punkte -> 2,5 -> abgerundet 2, nie aufgerundet. */
assert.equal(run('wholeContracts(50, 10, 2)'), 2);
/* Stop zu weit: 50 $ Risiko, 40 Punkte -> 0 = nicht handeln. */
assert.equal(run('wholeContracts(50, 40, 2)'), 0);
/* NQ (20 $) bei 10 Punkten und 50 $ -> 0. */
assert.equal(run('wholeContracts(50, 10, 20)'), 0);
assert.equal(run('wholeContracts(0, 10, 2)'), 0);
assert.equal(run('wholeContracts(50, 0, 2)'), 0);

/* 2-Stop-Sperre zaehlt Stops, nicht Trades. */
const heute = run('tradeDateKey()');
context.trades = [
  { trade_date: heute, result: 'win', pnl_usd: 80, r_multiple: 1.6 },
  { trade_date: heute, result: 'loss', pnl_usd: -50, r_multiple: -1 },
];
let state = run('getTodayTradingState()');
assert.equal(state.stopsToday, 1);
assert.equal(state.maxStops, 2);
assert.equal(state.stopLimitReached, false, 'Ein Stop sperrt noch nicht');

context.trades.push({ trade_date: heute, result: null, pnl_usd: -40, r_multiple: -0.8 });
state = run('getTodayTradingState()');
assert.equal(state.stopsToday, 2, 'Verlust ohne result wird ueber P&L als Stop erkannt');
assert.equal(state.stopLimitReached, true, 'Zwei Stops = der Tag ist vorbei');

/* Stops von gestern zaehlen nicht. */
context.trades = [
  { trade_date: '2000-01-01', result: 'loss', pnl_usd: -50 },
  { trade_date: '2000-01-01', result: 'loss', pnl_usd: -50 },
];
assert.equal(run('getTodayTradingState()').stopLimitReached, false);

/* Grenze aus den Einstellungen. */
context.trades = [{ trade_date: heute, result: 'loss', pnl_usd: -50 }];
context.tradingSettings = { max_stops_per_day: 1 };
assert.equal(run('getTodayTradingState()').stopLimitReached, true);

/* Keine ICT-/Gold-Reste mehr im Trade-Formular. */
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
assert.ok(!html.includes('placeholder="XAUUSD"'), 'Platzhalter XAUUSD entfernt');
assert.ok(html.includes('<option>US-Cash</option>'), 'Session US-Cash vorhanden');
assert.ok(html.includes('<option>Asia</option>'), 'Session Asia vorhanden');
assert.ok(/contract_value:\s*2,/.test(source), 'Standard-Punktwert ist MNQ (2 $)');

console.log('trading-mnq-stops.test.js: alles grün');

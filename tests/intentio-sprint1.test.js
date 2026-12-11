/* Intentio Sprint 1: Kursregeln, No-Trading-Day, getrennte Tageslimits.
   Die Funktionen kommen aus trading.js, der Kurs aus intentios-data.js. */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'modules/trading.js'), 'utf8');
const daten = fs.readFileSync(path.join(root, 'modules/intentios-data.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const styles = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');

const pick = name => {
  const match = source.match(new RegExp(`function ${name}\\([\\s\\S]*?\\n}`));
  assert.ok(match, `${name} in modules/trading.js gefunden`);
  return match[0];
};

const context = vm.createContext({ trades: [], tradingSettings: {} });
[
  'tradeDateKey',
  'deriveTradeResult',
  'tradeTrack',
  'usMarketHoliday',
  'intentioEventDay',
  'intentioFridayHasNews',
  'intentioDayGate',
  'getTodayTradingState',
].forEach(name => vm.runInContext(pick(name), context));
const run = code => vm.runInContext(code, context);
const heute = run('tradeDateKey()');

/* Altdaten ohne Methode bleiben bei Tom. Intentio-Verlierer zaehlen nicht mit. */
context.trades = [
  { trade_date: heute, result: 'loss', pnl_usd: -50 },
  { trade_date: heute, result: 'loss', method: 'intentio', pnl_usd: -40 },
  { trade_date: heute, result: 'loss', method: 'fabio', pnl_usd: -40 },
];
let state = run('getTodayTradingState()');
assert.equal(state.stopsToday, 1, 'nur der Tom-Stop zaehlt');
assert.equal(state.stopLimitReached, false);
assert.equal(
  run("getTodayTradingState('fabio')").stopLimitReached,
  false,
  'Fabio hat keine 2-Stop-Sperre',
);
assert.equal(run("getTodayTradingState('intentio')").stopsToday, 1);
assert.equal(
  run("getTodayTradingState('intentio')").intentioLocked,
  false,
  'ein Verlierer sperrt Intentio noch nicht',
);

context.trades = [
  { trade_date: heute, result: 'win', method: 'intentio', pnl_usd: 80 },
  { trade_date: heute, result: 'loss', pnl_usd: -20 },
];
state = run("getTodayTradingState('intentio')");
assert.equal(state.intentioWinLock, true);
assert.equal(state.intentioLocked, true, 'ein Gewinner beendet den Intentio-Tag');
assert.equal(
  run('getTodayTradingState()').stopLimitReached,
  false,
  'der Intentio-Gewinner sperrt Tom nicht',
);
assert.equal(run('getTodayTradingState()').stopsToday, 1);

context.trades = [
  { trade_date: heute, result: 'loss', method: 'intentio', pnl_usd: -20 },
  { trade_date: heute, result: null, method: 'intentio', pnl_usd: -15 },
];
state = run("getTodayTradingState('intentio')");
assert.equal(state.stopsToday, 2);
assert.equal(state.intentioLossLock, true, 'zwei Verlierer beenden den Intentio-Tag');

context.trades = [
  { trade_date: heute, result: 'breakeven', method: 'intentio', pnl_usd: 0 },
  { trade_date: heute, result: 'breakeven', method: 'intentio', pnl_usd: 0 },
];
state = run("getTodayTradingState('intentio')");
assert.equal(state.intentioWinLock, false);
assert.equal(state.intentioLossLock, false);
assert.equal(state.intentioCountLock, true, 'zwei Trades sind das Limit, auch ohne Gewinner');

context.trades = [
  { trade_date: heute, result: 'loss', method: 'neutral', pnl_usd: -10 },
  { trade_date: heute, result: 'loss', method: 'tom', pnl_usd: -10 },
];
assert.equal(run('getTodayTradingState()').stopLimitReached, true, 'neutral zaehlt weiter bei Tom');

/* No-Trading-Day: Feiertag, News-Freitag, Toggles. */
assert.equal(run('usMarketHoliday(new Date(2026, 0, 1))'), 'Neujahr');
assert.equal(run('usMarketHoliday(new Date(2026, 6, 3))'), 'Independence Day');
assert.equal(run('usMarketHoliday(new Date(2026, 11, 11))'), '');

const news = [
  { title: 'NFP', country: 'USD', impact: 'high', date: '2026-12-11T13:30:00Z' },
  { title: 'leise', country: 'USD', impact: 'low', date: '2026-12-11T15:00:00Z' },
  { title: 'EZB', country: 'EUR', impact: 'high', date: '2026-12-11T12:00:00Z' },
];
context.newsProbe = news;
const freitag = run(
  'intentioDayGate(new Date(2026, 11, 11), { vixLow: false, driftFlat: false }, newsProbe)',
);
assert.equal(freitag.fridayNews, true, 'Freitag mit High-Impact-USD');
assert.equal(freitag.noTrade, true);
assert.ok(freitag.reasons.some(grund => grund.includes('High-Impact')));
assert.equal(
  run('intentioFridayHasNews(new Date(2026, 11, 10), newsProbe)'),
  false,
  'derselbe Termin an einem Donnerstag sperrt nicht',
);

const toggles = run(
  'intentioDayGate(new Date(2026, 11, 10), { vixLow: true, driftFlat: true }, [])',
);
assert.deepEqual([...toggles.reasons], ['VIX unter 13', 'Net Drift flach']);
assert.equal(toggles.noTrade, true);
assert.equal(
  run('intentioDayGate(new Date(2026, 11, 10), { vixLow: false, driftFlat: false }, []).noTrade'),
  false,
);

const feiertag = run(
  'intentioDayGate(new Date(2026, 6, 3), { vixLow: false, driftFlat: false }, [])',
);
assert.equal(feiertag.holiday, 'Independence Day');
assert.equal(feiertag.noTrade, true);

/* Kurs: die fuenf Lektionen, IDs bleiben, Asia haengt an. */
const kurs = vm.createContext({});
vm.runInContext(daten, kurs);
const lektionen = vm.runInContext(
  'Object.fromEntries(INTENTIOS_PARTS.flatMap(teil => teil.lessons).map(l => [l.id, JSON.stringify(l)]))',
  kurs,
);
const textVon = id => lektionen[id];
['it3.6', 'it3.7', 'it5.3', 'it5.4', 'it7.2'].forEach(id => {
  assert.ok(textVon(id), `${id} bleibt`);
  assert.equal(/Untertitel/.test(textVon(id)), false, `${id} erwaehnt keine kaputten Untertitel`);
});
assert.match(textVon('it3.6'), /Deep Liquidity/);
assert.match(textVon('it3.6'), /Thin Liquidity/);
assert.match(textVon('it3.6'), /SPX/);
assert.match(textVon('it3.7'), /VIX/);
assert.match(textVon('it5.3'), /Top 2/);
assert.match(textVon('it5.3'), /schrumpfen/i);
assert.match(textVon('it5.3'), /Net Drift/);
assert.match(textVon('it5.4'), /niemals|nie/i);
assert.match(textVon('it5.4'), /Bestätigungs-Layer/);
assert.match(textVon('it7.2'), /1 Gewinner/);
assert.match(textVon('it7.2'), /17:00/);
const checkliste = JSON.parse(textVon('it7.2'));
const punkte = checkliste.blocks.find(block => block.ol).ol;
assert.equal(punkte.length, 11, 'Checkliste hat 11 Punkte');
assert.match(textVon('it7.3'), /Sweep/);
assert.match(textVon('it7.3'), /Vortageshoch/);
const quizIds = vm.runInContext(
  'Object.values(INTENTIOS_QUIZ).flat().map(frage => frage.id)',
  kurs,
);
['it3-8', 'it3-9', 'it5-4', 'it5-5', 'it5-6', 'it7-1'].forEach(id =>
  assert.ok(quizIds.includes(id), `${id} haengt an, alte IDs bleiben`),
);

/* Formular und Migration. */
assert.match(html, /id="tMethod"/);
assert.match(html, /value="intentio"/);
assert.match(html, /id="intentioGate"/);
assert.match(html, /id="tradeMaxStops"/);
assert.match(html, /toggleIntentioGate\('vixLow'\)/);
assert.match(html, /toggleIntentioGate\('driftFlat'\)/);
assert.match(source, /max_stops_per_day:\s*Number\(\$\('#tradeMaxStops'\)\.value\)/);
assert.match(source, /getTodayTradingState\('tom'\)/);
assert.match(source, /method === 'intentio'/);
assert.match(styles, /\.intentio-gate/);
assert.match(styles, /#5e5ce6/);
const migration = fs.readFileSync(
  path.join(root, 'supabase/migrations/20261211_intentio_sprint1.sql'),
  'utf8',
);
assert.match(migration, /add column if not exists method/);
assert.match(migration, /add column if not exists max_stops_per_day/);
assert.match(migration, /create table if not exists public\.intentio_days/);
assert.match(migration, /pg_notify\('pgrst'/);
assert.doesNotMatch(migration, /session text check/);

console.log('intentio-sprint1.test.js: alles grün');

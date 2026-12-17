/* Unterer Teil der Startseite (home.js): Ringe-Kachel, Stempeluhr-Ring,
   Raster #homeLower. Prueft die Rechnung, das Escaping und dass keine Karte,
   kein Knopf und keine Reihenfolge verloren geht. */
const assert = require('assert');
const fs = require('fs');
const vm = require('vm');

const src = fs.readFileSync('modules/home.js', 'utf8');
const escapeHtml = value =>
  String(value ?? '').replace(
    /[&<>"']/g,
    ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' })[ch],
  );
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
  escapeHtml,
  todayDateKey: d => d.toISOString().slice(0, 10),
  trades: [],
  dailyTasks: [
    { id: 't1', is_completed: true },
    { id: 't2', is_completed: false },
    { id: 't3', is_completed: true },
    { id: 't4', is_completed: false },
  ],
  habits: [{ id: 'h1' }, { id: 'h2' }],
  isHabitDoneOn: id => id === 'h1',
  hydrationGoalMl: 3000,
  hydrationAmountMl: 1500,
  workReady: false,
  todayTrainingSession: () => ({ title: '<b>Push</b>' }),
  todayEvents: () => [{}, {}, {}],
};
vm.createContext(ctx);
vm.runInContext(src, ctx);

// Rechnung
const stats = ctx.homeLowerStats();
assert.deepStrictEqual(JSON.parse(JSON.stringify(stats.tasks)), { done: 2, total: 4 });
assert.deepStrictEqual(JSON.parse(JSON.stringify(stats.habits)), { done: 1, total: 2 });
assert.strictEqual(stats.water.done, 1500);
assert.strictEqual(stats.events, 3);
assert.strictEqual(stats.work.state, 'aus', 'ohne Stempeluhr-Tabelle kein Arbeitsring');
assert.strictEqual(ctx.homeDayScore(stats), 50, 'Mittel aus 50 %, 50 %, 50 %');
assert.strictEqual(ctx.homeShare({ done: 5, total: 0 }), 0, '0/0 ergibt 0, nicht NaN');
assert.strictEqual(ctx.homeShare({ done: 9, total: 3 }), 1, 'ueber dem Ziel bleibt der Ring voll');
assert.strictEqual(
  ctx.homeDayScore({
    tasks: { done: 0, total: 0 },
    habits: { done: 0, total: 0 },
    water: { done: 0, total: 0 },
  }),
  0,
);
assert.strictEqual(ctx.homeLiters(1750), '1,75');
assert.strictEqual(ctx.homeHours(5 * 3600 + 31 * 60), '5:31');

// Markup: drei Ringe, Legende springt zu den Karten, Fremdtext escaped
const html = ctx.homeRingsTile(stats);
assert.strictEqual((html.match(/class="rings-fill/g) || []).length, 3);
assert.ok(html.includes("homeScrollTo('.today-tasks-card')"));
assert.ok(html.includes("homeScrollTo('#habitCard')"));
assert.ok(html.includes("homeScrollTo('#hydrationSlot')"));
assert.ok(html.includes("showPage('fitness')") && html.includes("showPage('calendar')"));
assert.ok(html.includes('&lt;b&gt;Push&lt;/b&gt;'), 'Trainingstitel wird escaped');
assert.ok(!html.includes('<b>Push</b>'));

// Seite: Raster umschliesst den unteren Teil, Reihenfolge bleibt
const index = fs.readFileSync('index.html', 'utf8');
const pos = needle => {
  const i = index.indexOf(needle);
  assert.ok(i >= 0, needle + ' fehlt in index.html');
  return i;
};
assert.ok(pos('id="homeBento"') < pos('id="homeLower"'));
assert.ok(pos('id="homeLower"') < pos('id="newsCard"'));
assert.ok(pos('>Heute</div>') < pos('id="homeRings"'));
assert.ok(pos('id="homeRings"') < pos('id="homeTaskList"'));
assert.ok(pos('id="workCard"') < pos('id="homeWorkRing"'));
assert.ok(pos('id="homeWorkRing"') < pos('id="workBody"'));
const lowerEnd = index.indexOf('</div>', pos('id="todayNow"') + 1);
assert.ok(index.slice(lowerEnd, index.indexOf('</section>', lowerEnd)).includes('</div>'));
// Alle Bedienelemente des unteren Teils sind noch da
for (const needle of [
  'onclick="naechstesQuote()"',
  'onclick="showPage(\'tasks\')"',
  'id="hydrationSlot"',
  'id="todayOverview"',
  'id="todayAnchor"',
  'id="todayNow"',
]) {
  pos(needle);
}
assert.match(index, /onsubmit="\s*event\.preventDefault\(\);\s*addHabit\(\);\s*"/);

// Die Module rufen die Ringe nach, abgesichert mit typeof
for (const [file, fn] of [
  ['modules/focus.js', 'renderDailyTasks'],
  ['modules/habits.js', 'renderHabits'],
  ['modules/hydration.js', 'renderHydration'],
  ['modules/worktime.js', 'renderWorkTime'],
]) {
  const code = fs.readFileSync(file, 'utf8');
  const body = code.slice(code.indexOf('function ' + fn + '('));
  assert.ok(
    /typeof renderHomeLower === 'function'\) renderHomeLower\(\)/.test(body.slice(0, 400)),
    fn + ' ruft renderHomeLower nicht',
  );
}
assert.ok(/renderHomeLower\(\);\s*\n\}/.test(src.slice(src.indexOf('function renderHomeBento'))));
assert.ok(src.includes("'#homeLower > :not(.hide)'"), 'Reveal kennt den unteren Teil');

// CSS: eigenes Raster, Hell-Varianten, reduzierte Bewegung
const css = fs.readFileSync('styles-home.css', 'utf8');
assert.ok(/\.home-lower\s*\{[^}]*display:\s*grid/.test(css));
assert.ok(/body\.home-light #homeLower/.test(css));
const reduced = css.slice(css.lastIndexOf('@media (prefers-reduced-motion: reduce)'));
assert.ok(
  /\.rings-fill/.test(css.slice(css.indexOf('Unterer Teil'))) &&
    /prefers-reduced-motion/.test(reduced),
);
assert.ok(/#homeLower[\s\S]*?prefers-reduced-motion[\s\S]*?\.rings-fill/.test(css));

console.log('Startseite unten: Ringe, Raster, Escaping, Hooks: OK');

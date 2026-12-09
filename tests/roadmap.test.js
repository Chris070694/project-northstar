const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert');

const read = file => fs.readFileSync(file, 'utf8');
const roadmap = read('modules/roadmap.js');
const html = read('index.html');
const sw = read('sw.js');
const app = read('app.js');
const backup = read('modules/backup.js');
const migration = read('supabase/migrations/20261209_trader_roadmap.sql');

/* Freischalt-Logik im vm-Context */
const context = { diaryPages: [] };
vm.createContext(context);
vm.runInContext(
  roadmap +
    '\nglobalThis.api = { ROADMAP_WORLDS, roadmapCurrentIndex, roadmapTaskDone, roadmapRoad, roadmapSpots };',
  context,
);
const { ROADMAP_WORLDS, roadmapCurrentIndex } = context.api;

assert.strictEqual(ROADMAP_WORLDS.length, 6, 'Sechs Welten');
assert.strictEqual(roadmapCurrentIndex({ tasks: {} }, 0), 0, 'Start in Welt 1');

const world1 = { 'w1.basics': { done: true }, 'w1.footprint': { done: true } };
assert.strictEqual(
  roadmapCurrentIndex({ tasks: world1 }, 29),
  0,
  '29 Tagebuchseiten reichen nicht',
);
assert.strictEqual(roadmapCurrentIndex({ tasks: world1 }, 30), 1, 'Mit 30 Seiten geht Welt 2 auf');

/* Spätere Welt fertig, frühere nicht: bleibt trotzdem in der früheren */
const skip = { ...world1, 'w3.bought': { done: true }, 'w3.passed': { done: true } };
assert.strictEqual(
  roadmapCurrentIndex({ tasks: skip }, 30),
  1,
  'Welten lassen sich nicht überspringen',
);

const world2 = {
  ...world1,
  'w2.setup': { done: true },
  'w2.realtime': { done: true },
  'w2.stops': { done: true },
  'w2.trades': { value: 24 },
};
assert.strictEqual(roadmapCurrentIndex({ tasks: world2 }, 30), 1, '24 von 25 Trades reichen nicht');
world2['w2.trades'] = { value: 25 };
assert.strictEqual(roadmapCurrentIndex({ tasks: world2 }, 30), 2, '25 Trades öffnen Welt 3');

const all = {};
ROADMAP_WORLDS.forEach(world =>
  world.tasks.forEach(task => {
    all[`${world.key}.${task.key}`] =
      task.type === 'check' ? { done: true } : { value: task.target };
  }),
);
assert.strictEqual(roadmapCurrentIndex({ tasks: all }, 30), 6, 'Alles erledigt');

/* Einbau */
assert.match(html, /id="traderWay"/, 'Karte fehlt auf der Ziele-Seite');
assert.match(html, /modules\/roadmap\.js\?v=\d+/);
assert.match(html, /styles-roadmap\.css\?v=\d+/);
assert.match(sw, /modules\/roadmap\.js\?v=\d+/);
assert.match(sw, /styles-roadmap\.css\?v=\d+/);
assert.match(app, /loadRoadmap\(\)/);
assert.match(app, /renderRoadmap\(\)/);
assert.match(backup, /name:\s*'trader_roadmap'/);
assert.match(migration, /create table if not exists public\.trader_roadmap/);
assert.match(migration, /enable row level security/);
assert.match(migration, /pg_notify\('pgrst',\s*'reload schema'\)/);
assert.match(roadmap, /escapeHtml\(world\.title\)/, 'Titel werden escaped');

console.log('roadmap.test.js: alles grün');

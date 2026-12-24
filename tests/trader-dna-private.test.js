/* Private Trader-DNA: persoenliche Analysewerte duerfen nicht mehr im
   ausgelieferten oder committed Quelltext stehen. Die Tabelle ist owner-only. */

const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { extractPayload } = require('../scripts/extract-trader-dna-payload.js');

const root = path.join(__dirname, '..');
const skipDirs = new Set(['.git', 'node_modules']);
const skipFiles = new Set(['tests/trader-dna-private.test.js']);
const binary = new Set([
  '.png',
  '.jpg',
  '.jpeg',
  '.gif',
  '.webp',
  '.ico',
  '.wasm',
  '.woff',
  '.woff2',
  '.ttf',
  '.pfb',
  '.pdf',
]);

const needles = [
  ['Christian', 'Hofstätter'].join(' '),
  ['20,4', '%'].join(' '),
  ['17,8', '%'].join(' '),
  ['12,6', '%'].join(' '),
  ['12,2', '%'].join(' '),
  ['9,1', '%'].join(' '),
  ['7,8', '%'].join(' '),
  ['28.08', '2026'].join('.'),
  ['Der soziale', 'Seiende'].join(' '),
  ['Koralle ·', '47'].join(' '),
];

function walk(dir, acc) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    const rel = path.relative(root, full);
    if (entry.isDirectory()) {
      if (!skipDirs.has(entry.name)) walk(full, acc);
      continue;
    }
    if (skipFiles.has(rel)) continue;
    if (binary.has(path.extname(entry.name).toLowerCase())) continue;
    acc.push(rel);
  }
  return acc;
}

const hits = [];
for (const rel of walk(root, [])) {
  let text = '';
  try {
    text = fs.readFileSync(path.join(root, rel), 'utf8');
  } catch (error) {
    continue;
  }
  for (const needle of needles) {
    if (text.includes(needle)) hits.push(rel + ': ' + needle);
  }
}
assert.deepStrictEqual(hits, [], 'persoenliche Trader-DNA noch im Quelltext:\n' + hits.join('\n'));

const migration = fs.readFileSync(
  path.join(root, 'supabase/migrations/20261224_trader_dna_private.sql'),
  'utf8',
);
assert.match(migration, /create table if not exists public\.trader_dna_private/);
assert.match(migration, /enable row level security/);
assert.match(migration, /force row level security/);
assert.match(migration, /public\.is_admin\(\)/);
assert.match(migration, /user_id = \(select auth\.uid\(\)\)/);
assert.match(
  migration,
  /grant select, insert, update, delete on public\.trader_dna_private to authenticated/,
);
assert.match(migration, /revoke all on public\.trader_dna_private from anon/);
assert.match(migration, /pg_notify\(\s*'pgrst',\s*'reload schema'\s*\)/);
assert.doesNotMatch(migration, /service_role/i);
assert.doesNotMatch(migration, /insert into public\.trader_dna_private/i);
for (const needle of needles)
  assert.doesNotMatch(migration, new RegExp(needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));

const dummy = `
const TDNA_MINUS = '\\u2212';
const TDNA_FARBEN = [
  { name: 'Koralle', slug: 'koralle', sinn: 'x', ausdruck: 11, anteil: '11,1 %', widerstand: -8, umfeld: 4 },
];
function traderDnaProfilHtml() {
  return traderDnaRows([
    { lead: 'Typ', title: 'Testtyp', detail: 'Nur Dummy.' },
  ]) + '<p class="tdna-note">Dummy-Notiz zum Ausdruck.</p>';
}
function traderDnaAvatareHtml() { return ''; }
function traderDnaPassungHtml() {
  const rows = [
    { name: 'Swing', tone: 'ja', pro: 'a', con: 'b', fit: 'c' },
  ];
  return '<p class="tdna-note">Dummy-Passung.</p>';
}
function traderDnaPsycheHtml() {
  const fallen = [
    ['Stop', 'Grund', 'Regel'],
  ];
  return '';
}
function traderDnaShellHtml() {
  return traderDnaCard(
      'tdna-fazit',
      'Kurzfazit',
      '',
      traderDnaCallout(
        'Dummy-Lead',
        'Dummy-Body',
        '',
        'Replay-Hypothese',
      ) +
        '<p class="tdna-note">Belegt sind die Zahlen aus deiner Awareness-Analyse und der Dummy.</p>',
    ) +
    traderDnaCard(
      'tdna-profil',
      'Dein Awareness-Profil (01.01.2000)',
      'Dummy-Caption',
      '',
    ) +
    traderDnaCard(
      'tdna-passung',
      'Dummy-Passung',
      '',
      '',
    ) +
    traderDnaCard(
      'tdna-psyche',
      'Dummy-Psyche',
      '',
      '',
    ) +
    '<ul class="tdna-sources"><li>TradeTheTraders Dummy-Quelle</li></ul>';
}
`;

const payload = extractPayload(dummy);
assert.strictEqual(payload.farben[0].anteil, '11,1 %');
assert.strictEqual(payload.profilRows[0].title, 'Testtyp');
assert.strictEqual(payload.analyzedOn, '01.01.2000');
assert.strictEqual(payload.passungRows[0].name, 'Swing');
assert.strictEqual(payload.psycheFallen[0][0], 'Stop');
assert.strictEqual(payload.sourceItem, 'TradeTheTraders Dummy-Quelle');

const quelle = fs.readFileSync(path.join(root, 'modules/trader-dna.js'), 'utf8');
assert.match(quelle, /from\('trader_dna_private'\)/);
assert.match(quelle, /function traderDnaImportPersonal/);
assert.doesNotMatch(quelle, /anteil:\s*'/);

console.log('private trader dna stays out of source: OK');

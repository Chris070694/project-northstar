/* Freunde: Einladung nur serverseitig, Name statt festem Christian,
   Trader-DNA nur aus der eigenen Zeile, lokale Schlüssel je Konto,
   neutrale Sollzeiten, Storage-Policies. */

const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

const index = fs.readFileSync('index.html', 'utf8');
const core = fs.readFileSync('modules/core.js', 'utf8');
const app = fs.readFileSync('app.js', 'utf8');
const home = fs.readFileSync('modules/home.js', 'utf8');
const dna = fs.readFileSync('modules/trader-dna.js', 'utf8');
const account = fs.readFileSync('modules/account.js', 'utf8');
const sw = fs.readFileSync('sw.js', 'utf8');
const migration = fs.readFileSync('supabase/migrations/20261217_freunde.sql', 'utf8');
const sollAlt = fs.readFileSync('supabase/migrations/20260901_sollzeiten.sql', 'utf8');

assert.match(index, /Konto erstellen/);
assert.match(index, /Passwort vergessen/);
assert.match(index, /Einladungscode/);
assert.match(index, /id="authSubmit"/);
assert.match(core, /signUp\s*\(/);
assert.match(core, /resetPasswordForEmail\s*\(/);
assert.match(core, /updateUser\s*\(/);
assert.match(app, /flowType:\s*'implicit'/);
assert.match(app, /PASSWORD_RECOVERY/);
assert.match(app, /enterApp\s*\(/);
assert.match(account, /from\(\s*'invites'\s*\)/);
assert.match(account, /from\(\s*'profiles'\s*\)/);
assert.doesNotMatch(home, /HOME_NAME\s*=\s*'Christian'/);
assert.match(home, /homeDisplayName\s*\(/);
assert.doesNotMatch(dna, /Hofstätter/);
assert.doesNotMatch(dna, /20,4 %/);
assert.match(dna, /trader_dna_profiles/);
assert.match(dna, /Hier liegt noch keine eigene Analyse/);

assert.match(migration, /create table if not exists public\.invites/);
assert.match(migration, /create trigger enforce_invite_signup/);
assert.match(migration, /before insert on auth\.users/);
assert.match(migration, /Einladungscode fehlt/);
assert.match(migration, /invited_at is not null/);
assert.match(migration, /revoke all on function public\.enforce_invite_signup\(\) from public/);
assert.match(migration, /0,\s*time '09:00',\s*0/);
assert.match(migration, /on conflict \(user_id, weekday\) do nothing/);
assert.doesNotMatch(migration, /480/);
assert.match(sollAlt, /\(1,\s*480,/);
assert.match(migration, /Users read their own media files/);
assert.match(migration, /bucket_id = 'northstar-media'/);
assert.match(migration, /Users manage their own trades/);
assert.match(migration, /enable row level security/);
assert.match(migration, /\$dna_cards\$/);
assert.match(migration, /20,4 %/);
assert.match(migration, /Hofstätter/);
assert.match(migration, /on conflict \(user_id\) do nothing/);
assert.match(sw, /modules\/account\.js\?v=\d+/);
assert.match(index, /modules\/account\.js\?v=\d+/);

const ver = file => {
  const re = new RegExp(file.replace(/\./g, '\\.') + '\\?v=(\\d+)');
  assert.strictEqual(index.match(re)?.[1], sw.match(re)?.[1], file + ' Version weicht ab');
};
[
  'modules/core.js',
  'modules/account.js',
  'modules/home.js',
  'modules/trader-dna.js',
  'styles.css',
].forEach(ver);

const speicher = {};
const localStorage = {
  getItem(key) {
    return Object.prototype.hasOwnProperty.call(speicher, key) ? speicher[key] : null;
  },
  setItem(key, value) {
    speicher[key] = String(value);
  },
  removeItem(key) {
    delete speicher[key];
  },
  get length() {
    return Object.keys(speicher).length;
  },
  key(index) {
    return Object.keys(speicher)[index] || null;
  },
};
speicher['chris-trader-dna-replay-v1'] = '[{"id":1}]';
speicher['cprb-market-profile-checks'] = '{"news":true}';
speicher['northstar-rest-uebung-1'] = '90';

const context = vm.createContext({
  console,
  localStorage,
  accountIsOwner: false,
  currentUser: null,
  document: {
    querySelector() {
      return null;
    },
    querySelectorAll() {
      return [];
    },
    addEventListener() {},
    body: { dataset: {} },
  },
  location: { hash: '', search: '', origin: 'https://example.test', pathname: '/' },
  history: { replaceState() {} },
  URL,
  URLSearchParams,
});
vm.runInContext(core, context);
const wert = ausdruck => vm.runInContext(ausdruck, context);

wert('currentUser = { id: "freund" }; accountIsOwner = false;');
wert('migrateUserLocalStorage()');
assert.strictEqual(
  speicher['chris-trader-dna-replay-v1'],
  '[{"id":1}]',
  'Fremdes Konto lässt den Altbestand liegen',
);
assert.strictEqual(speicher['chris-trader-dna-replay-v1::freund'], undefined);
assert.strictEqual(speicher['northstar-rest-uebung-1'], '90');

wert('currentUser = { id: "christian" }; accountIsOwner = true;');
wert('migrateUserLocalStorage()');
assert.strictEqual(speicher['chris-trader-dna-replay-v1::christian'], '[{"id":1}]');
assert.strictEqual(speicher['cprb-market-profile-checks::christian'], '{"news":true}');
assert.strictEqual(speicher['northstar-rest-uebung-1::christian'], '90');
assert.strictEqual(
  speicher['chris-trader-dna-replay-v1'],
  undefined,
  'nach der Übernahme ist der alte Schlüssel weg',
);
assert.strictEqual(speicher['cprb-market-profile-checks'], undefined);
assert.strictEqual(speicher['northstar-rest-uebung-1'], undefined);
assert.strictEqual(
  speicher['chris-trader-dna-replay-v1::freund'],
  undefined,
  'der Freund bekommt die Einträge nicht',
);

const dnaKontext = vm.createContext({
  console,
  escapeHtml: v => String(v ?? ''),
  localStorage: { getItem: () => null, setItem() {} },
  $: () => ({ innerHTML: '' }),
  document: { getElementById: () => null, querySelectorAll: () => [], body: {} },
  currentUser: { id: 'freund' },
});
vm.runInContext(dna, dnaKontext);
const leer = vm.runInContext('traderDnaShellHtml()', dnaKontext);
assert.match(leer, /noch keine eigene Analyse/i);
assert.doesNotMatch(leer, /20,4 %/);
assert.doesNotMatch(leer, /Hofstätter/);
assert.match(leer, /tdna-tracker/);

console.log('friends.test.js grün');

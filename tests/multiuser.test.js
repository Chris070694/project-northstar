/* Einladungen, Freigabe und getrennte Browser-Daten.
   Neue Konten starten bei null, Chris behaelt seinen unpraefigierten Stand. */

const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

const index = fs.readFileSync('index.html', 'utf8');
const sw = fs.readFileSync('sw.js', 'utf8');
const core = fs.readFileSync('modules/core.js', 'utf8');
const account = fs.readFileSync('modules/account.js', 'utf8');
const app = fs.readFileSync('app.js', 'utf8');
const backup = fs.readFileSync('modules/backup.js', 'utf8');
const trading = fs.readFileSync('modules/trading.js', 'utf8');
const dna = fs.readFileSync('modules/trader-dna.js', 'utf8');
const migration = fs.readFileSync('supabase/migrations/20261221_invite_and_isolation.sql', 'utf8');
const config = fs.readFileSync('config.js', 'utf8');

assert.match(migration, /create table if not exists public\.invite_codes/);
assert.match(migration, /create table if not exists public\.profiles/);
assert.match(migration, /function public\.handle_new_user/);
assert.match(migration, /function public\.is_approved/);
assert.match(migration, /function public\.invite_status/);
assert.match(migration, /as restrictive/);
assert.match(migration, /northstar-media/);
assert.match(migration, /\(storage\.foldername\(name\)\)\[1\]/);
assert.match(migration, /pg_notify\(\s*'pgrst',\s*'reload schema'\s*\)/);
assert.match(migration, /Einladungscode ist ungültig/);
assert.doesNotMatch(migration, /service_role/i);
assert.doesNotMatch(config, /service_role/i);

assert.match(index, /Anmelden/);
assert.match(index, /Registrieren/);
assert.match(index, /Einladungs-Code/);
assert.match(index, /id="inviteAdmin"/);
assert.match(index, /Konto wechseln/);
assert.match(index, /modules\/account\.js\?v=\d+/);
assert.match(account, /invite_status/);
assert.match(account, /create_invite_code/);
assert.match(account, /escapeHtml\(/);
assert.match(app, /enterApp\(/);
assert.match(app, /resetSessionMemory\(/);
assert.match(app, /chrovaMigrateLegacyStorage\(/);
assert.match(trading, /chrovaOwnRows/);
assert.match(backup, /name:\s*'profiles'/);
assert.match(backup, /delete next\.is_admin/);
assert.match(dna, /function traderDnaIsPersonal/);
assert.match(dna, /chrova-trader-dna-colors-v1/);

for (const file of [
  'modules/account.js',
  'modules/core.js',
  'app.js',
  'styles.css',
  'modules/trader-dna.js',
  'styles-trader-dna.css',
]) {
  const muster = new RegExp(file.replace(/\./g, '\\.') + '\\?v=(\\d+)');
  assert.ok(index.match(muster), file + ' fehlt in index.html');
  assert.strictEqual(index.match(muster)[1], sw.match(muster)[1], file + ': Version weicht ab');
}
assert.match(sw, /^const CACHE\s*=\s*'cprb-chrova-\d+';/m);

function speicherMit(start) {
  const daten = { ...start };
  return {
    daten,
    localStorage: {
      getItem: key => (key in daten ? daten[key] : null),
      setItem: (key, value) => {
        daten[key] = String(value);
      },
      removeItem: key => {
        delete daten[key];
      },
      key: index => Object.keys(daten)[index] || null,
      get length() {
        return Object.keys(daten).length;
      },
    },
  };
}

const bund = speicherMit({
  'cprb-megaquiz-progress': JSON.stringify({ ratings: { q01: { rating: 'full' } } }),
  'chris-trader-dna-replay-v1': '[]',
});
const context = vm.createContext({
  console,
  document: {
    addEventListener() {},
    querySelector: () => null,
    querySelectorAll: () => [],
  },
  localStorage: bund.localStorage,
});
vm.runInContext(core, context);
const lauf = code => vm.runInContext(code, context);

lauf(
  'currentUser = { id: "anna" }; currentProfile = { is_admin: false, approved: true, display_name: "Anna" };',
);
assert.strictEqual(lauf('chrovaReadStorage("cprb-megaquiz-progress")'), null);
assert.strictEqual(lauf('accountDisplayName()'), 'Anna');

lauf(
  'currentUser = { id: "chris" }; currentProfile = { is_admin: true, approved: true, display_name: "Christian" }; chrovaMigrateLegacyStorage();',
);
assert.strictEqual(bund.daten['chrova-legacy-storage-owner'], 'chris');
assert.match(bund.daten['cprb-megaquiz-progress::chris'], /q01/);
assert.strictEqual(bund.daten['chris-trader-dna-replay-v1::chris'], '[]');

lauf(
  'currentUser = { id: "anna" }; currentProfile = { is_admin: false, approved: true, display_name: "Anna" };',
);
assert.strictEqual(lauf('chrovaReadStorage("cprb-megaquiz-progress")'), null);
lauf('chrovaWriteStorage("cprb-megaquiz-progress", "{}")');
assert.strictEqual(bund.daten['cprb-megaquiz-progress::anna'], '{}');
assert.match(bund.daten['cprb-megaquiz-progress::chris'], /q01/);

lauf('currentUser = { id: "chris" }; currentProfile = { is_admin: true, approved: true };');
assert.match(lauf('chrovaReadStorage("cprb-megaquiz-progress")'), /q01/);

lauf('trades = [{ id: "fremd" }]; goals = [{ id: "ziel" }]; resetSessionMemory();');
assert.strictEqual(JSON.stringify(lauf('trades')), '[]');
assert.strictEqual(JSON.stringify(lauf('goals')), '[]');
assert.strictEqual(lauf('currentProfile'), null);

function zeichneDna(profil) {
  const elemente = {};
  const ctx = vm.createContext({
    console,
    currentProfile: profil,
    currentUser: { id: profil ? 'anna' : 'chris' },
    escapeHtml: value =>
      String(value ?? '').replace(
        /[&<>"']/g,
        ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' })[ch],
      ),
    $: sel => (sel.startsWith('#') ? (elemente[sel.slice(1)] ||= { innerHTML: '' }) : null),
    document: { getElementById: () => null },
    localStorage: { getItem: () => null, setItem() {} },
    location: { search: '' },
  });
  vm.runInContext(dna, ctx);
  vm.runInContext('renderTraderDna()', ctx);
  return elemente.traderDnaRoot.innerHTML;
}

const leerOwner = zeichneDna(null);
assert.match(leerOwner, /Persönliche Trader-DNA laden/);
assert.match(leerOwner, /Einmal speichern/);
assert.doesNotMatch(leerOwner, /11,1 %/);
const neutral = zeichneDna({ is_admin: false, approved: true, display_name: 'Anna' });
assert.match(neutral, /Startet leer/);
assert.match(neutral, /Werte speichern/);
assert.doesNotMatch(neutral, /Persönliche Trader-DNA laden/);
assert.doesNotMatch(neutral, /Testquelle der privaten Auswertung/);

function zeichneDnaMitPayload(profil) {
  const elemente = {};
  const ctx = vm.createContext({
    console,
    currentProfile: profil,
    currentUser: { id: 'chris' },
    escapeHtml: value =>
      String(value ?? '').replace(
        /[&<>"']/g,
        ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' })[ch],
      ),
    $: sel => (sel.startsWith('#') ? (elemente[sel.slice(1)] ||= { innerHTML: '' }) : null),
    document: { getElementById: () => null },
    localStorage: { getItem: () => null, setItem() {} },
    location: { search: '' },
  });
  vm.runInContext(dna, ctx);
  vm.runInContext(
    'traderDnaPersonal = ' +
      JSON.stringify({
        farben: [{ slug: 'koralle', ausdruck: 11, anteil: '11,1 %', widerstand: -8, umfeld: 4 }],
        profilRows: [{ lead: 'Typ', title: 'Testtyp', detail: 'Nur Test.' }],
        profilHeading: 'Dein Awareness-Profil (01.01.2000)',
        fazitLead: 'Hypothese',
        fazitBody: 'Testfazit',
        sourceItem: 'Testquelle der privaten Auswertung',
      }),
    ctx,
  );
  vm.runInContext('renderTraderDna()', ctx);
  return elemente.traderDnaRoot.innerHTML;
}

const persoenlich = zeichneDnaMitPayload({ is_admin: true, approved: true, display_name: 'Chris' });
assert.match(persoenlich, /11,1 %/);
assert.match(persoenlich, /Testtyp/);
assert.match(persoenlich, /Testquelle der privaten Auswertung/);
const fremd = zeichneDnaMitPayload({ is_admin: false, approved: true, display_name: 'Anna' });
assert.doesNotMatch(fremd, /11,1 %/);
assert.doesNotMatch(fremd, /Testquelle der privaten Auswertung/);
assert.match(fremd, /Startet leer/);

console.log('invite gating, storage isolation and neutral trader dna: OK');

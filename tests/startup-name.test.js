/* App-Start: vor dem Laden des Profils steht nirgends ein Name.
   Hintergrund: paintAppShell() zeichnet die Startseite, bevor Supabase das Profil
   liefert. Ein fester Ersatzname blitzte dabei bei jedem Nutzer auf. */

const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

const lies = file => fs.readFileSync(file, 'utf8');
const ohneKommentare = text =>
  text.replace(/<!--[\s\S]*?-->/g, '').replace(/\/\*[\s\S]*?\*\//g, '');

/* Kein fester Name in allem, was vor dem Profil laeuft oder sichtbar ist. */
for (const file of [
  'index.html',
  'app.js',
  'modules/core.js',
  'modules/home.js',
  'modules/today.js',
  'modules/account.js',
  'modules/prefs.js',
])
  assert.doesNotMatch(ohneKommentare(lies(file)), /\bChris(tian)?\b/, file);

const knoten = {};
const node = id =>
  (knoten[id] ||= {
    id,
    innerHTML: '',
    textContent: '',
    dataset: {},
    classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
    setAttribute() {},
    querySelectorAll: () => [],
  });
const context = vm.createContext({
  console,
  Intl,
  document: {
    querySelector: sel =>
      /^#(todayGreeting|homeBento|who|whoEmail|whoAvatar)$/.test(sel) ? node(sel) : null,
    querySelectorAll: () => [],
    addEventListener() {},
    body: { classList: { toggle() {}, add() {}, remove() {} }, dataset: {} },
  },
  localStorage: { getItem: () => null, setItem() {}, removeItem() {}, length: 0 },
  setInterval: () => 1,
  clearInterval() {},
  setTimeout: () => 1,
  clearTimeout() {},
});
const lauf = code => vm.runInContext(code, context);
lauf(lies('modules/core.js'));
lauf("todayGreeting = () => 'Guten Morgen';");
lauf(lies('modules/home.js'));
/* Nur die Begruessung zaehlt hier, die Kacheln haben eigene Tests. */
lauf(`homeTradingDay = () => ({}); homeSessionPhase = () => ({ hint: '' }); homeHeroLead = () => '';
  chrovaAreaOn = () => false; homeBindTiles = homeReveal = homeStartTimer = () => {};
  homeSyncTheme = renderHomeLower = () => {};`);
const gruss = () => {
  lauf('renderHomeBento()');
  return knoten['#todayGreeting'].innerHTML;
};

/* Session da, Profil noch nicht: neutral. */
lauf("currentUser = { id: 'anna', email: 'anna@example.com' }; currentProfile = null;");
assert.strictEqual(gruss(), 'Guten Morgen');
lauf('showAccountIdentity()');
assert.strictEqual(knoten['#who'].textContent, 'anna@example.com');

/* Profil geladen: der eigene Name. */
lauf("currentProfile = { user_id: 'anna', approved: true, display_name: 'Anna' };");
assert.match(gruss(), /Guten Morgen,[\s\S]*Anna\./);
lauf('showAccountIdentity()');
assert.strictEqual(knoten['#whoAvatar'].textContent, 'A');

/* Auch ein Admin ohne eingetragenen Namen bekommt keinen Ersatznamen. */
lauf('currentProfile = { is_admin: true, approved: true, display_name: "" };');
assert.strictEqual(gruss(), 'Guten Morgen');

/* Abmelden raeumt den Namen aus dem Speicher. */
lauf("currentProfile = { display_name: 'Anna' }; resetSessionMemory();");
assert.strictEqual(gruss(), 'Guten Morgen');

(async () => {
  /* Ohne Profil-Migration gibt es kein Profil und damit auch keinen Namen. */
  lauf("sb = { rpc: async () => ({ error: { code: 'PGRST202', message: '' } }) };");
  assert.strictEqual((await lauf('loadCurrentProfile()')).display_name, '');
  console.log('startup-name: OK');
})().catch(error => {
  console.error(error);
  process.exit(1);
});

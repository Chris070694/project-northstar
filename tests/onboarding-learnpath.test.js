/* Onboarding, Bereichsfilter und 0-bis-Master-Pfad: Quellen, Isolation, Freischalten. */

const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

const index = fs.readFileSync('index.html', 'utf8');
const sw = fs.readFileSync('sw.js', 'utf8');
const core = fs.readFileSync('modules/core.js', 'utf8');
const prefs = fs.readFileSync('modules/prefs.js', 'utf8');
const pathJs = fs.readFileSync('modules/learnpath.js', 'utf8');
const app = fs.readFileSync('app.js', 'utf8');
const today = fs.readFileSync('modules/today.js', 'utf8');
const migration = fs.readFileSync('supabase/migrations/20261222_onboarding_learnpath.sql', 'utf8');
const backup = fs.readFileSync('modules/backup.js', 'utf8');

assert.match(migration, /add column if not exists experience_level/);
assert.match(migration, /add column if not exists active_areas/);
assert.match(migration, /add column if not exists onboarding_done/);
assert.match(migration, /add column if not exists learn_unlock_all/);
assert.match(migration, /add column if not exists learn_path/);
assert.match(migration, /where is_admin = true/);
assert.match(migration, /pg_notify\(\s*'pgrst',\s*'reload schema'\s*\)/);
assert.doesNotMatch(migration, /drop table/i);
assert.doesNotMatch(migration, /service_role/i);

assert.match(index, /id="onboardModal"/);
assert.match(index, /id="learnpath"/);
assert.match(index, /id="chrovaPrefsCard"/);
assert.match(index, /Personalisierung|chrovaPrefsCard/);
assert.match(index, /data-page="learnpath"/);
assert.match(index, /modules\/prefs\.js\?v=\d+/);
assert.match(index, /modules\/learnpath\.js\?v=\d+/);
assert.match(prefs, /chrovaIsAdminAccount/);
assert.match(prefs, /onboardingDone/);
assert.match(prefs, /Anfänger/);
assert.match(prefs, /Fortgeschritten/);
assert.match(prefs, /Profi/);
assert.match(prefs, /Trading & Lernen/);
assert.match(prefs, /Was gibt es in Chrova alles/);
assert.match(index, /id="chrovaCatalogModal"/);
assert.match(prefs, /chrovaReadStorage/);
assert.match(prefs, /isMissingPrefsSchema/);
assert.match(pathJs, /0 bis Master|Lern-Roadmap/);
assert.match(pathJs, /Alle Stufen freischalten/);
assert.match(pathJs, /Nächster Schritt/);
assert.match(pathJs, /learnPathStageUnlocked/);
assert.match(pathJs, /chrova-learn-path/);
assert.match(app, /chrovaMaybeOnboard/);
assert.match(today, /learnPathTodayHint/);
assert.match(backup, /name:\s*'profiles'/);
assert.match(core, /learnpath/);

for (const file of [
  'modules/prefs.js',
  'modules/learnpath.js',
  'modules/core.js',
  'modules/today.js',
  'modules/home.js',
  'app.js',
  'styles-learnpath.css',
  'styles-ds.css',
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

function fakeDom() {
  const nodes = {};
  const make = id => {
    if (!nodes[id]) {
      nodes[id] = {
        id,
        innerHTML: '',
        textContent: '',
        className: '',
        dataset: {},
        classList: {
          tokens: new Set(),
          add(name) {
            this.tokens.add(name);
          },
          remove(name) {
            this.tokens.delete(name);
          },
          toggle(name, force) {
            const on = force === undefined ? !this.tokens.has(name) : Boolean(force);
            if (on) this.tokens.add(name);
            else this.tokens.delete(name);
            return on;
          },
          contains(name) {
            return this.tokens.has(name);
          },
        },
      };
    }
    return nodes[id];
  };
  return {
    nodes,
    document: {
      body: {
        dataset: {},
        classList: {
          tokens: new Set(),
          add(name) {
            this.tokens.add(name);
          },
          remove(name) {
            this.tokens.delete(name);
          },
          toggle(name, force) {
            const on = force === undefined ? !this.tokens.has(name) : Boolean(force);
            if (on) this.tokens.add(name);
            else this.tokens.delete(name);
            return on;
          },
          contains(name) {
            return this.tokens.has(name);
          },
        },
      },
      querySelector: sel => {
        if (sel.startsWith('#')) return make(sel.slice(1));
        return make(sel);
      },
      querySelectorAll: () => [],
      addEventListener() {},
    },
  };
}

function laden(start, profil, userId) {
  const bund = speicherMit(start);
  const dom = fakeDom();
  const context = vm.createContext({
    console,
    document: dom.document,
    localStorage: bund.localStorage,
    currentUser: { id: userId },
    currentProfile: profil,
    sb: null,
    $: sel => dom.document.querySelector(sel),
    $$: () => [],
    escapeHtml: value =>
      String(value ?? '').replace(
        /[&<>"']/g,
        ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' })[ch],
      ),
    showPage() {},
    renderToday() {},
    setTimeout,
    clearTimeout,
  });
  vm.runInContext(core, context);
  vm.runInContext(
    'currentUser = { id: "' + userId + '" }; currentProfile = ' + JSON.stringify(profil) + ';',
    context,
  );
  vm.runInContext(prefs, context);
  vm.runInContext(pathJs, context);
  return { context, bund, lauf: code => vm.runInContext(code, context) };
}

const chris = laden({}, { is_admin: true, approved: true, display_name: 'Christian' }, 'chris');
chris.lauf('chrovaLoadPrefs(); learnPathLoad();');
assert.strictEqual(chris.lauf('chrovaNeedsOnboarding()'), false);
assert.strictEqual(chris.lauf('chrovaEffectivePrefs().level'), 'profi');
assert.strictEqual(chris.lauf('chrovaAreaOn("trading")'), true);
assert.strictEqual(chris.lauf('chrovaAreaOn("body")'), true);
assert.strictEqual(chris.lauf('chrovaAreaOn("focus")'), true);
assert.strictEqual(chris.lauf('learnPathUnrestricted()'), true);
assert.strictEqual(chris.lauf('learnPathPageUnlocked("orderflow")'), true);
assert.strictEqual(chris.lauf('learnPathPageUnlocked("megaquiz")'), true);

const anna = laden({}, { is_admin: false, approved: true, display_name: 'Anna' }, 'anna');
anna.lauf('chrovaLoadPrefs(); learnPathLoad();');
assert.strictEqual(anna.lauf('chrovaNeedsOnboarding()'), true);
anna.lauf(
  'chrovaSetPrefs({ level: "anfaenger", areas: ["trading"], onboardingDone: true, unlockAll: false });',
);
assert.strictEqual(anna.lauf('chrovaNeedsOnboarding()'), false);
assert.strictEqual(anna.lauf('chrovaAreaOn("trading")'), true);
assert.strictEqual(anna.lauf('chrovaAreaOn("body")'), false);
assert.strictEqual(anna.lauf('chrovaAreaOn("focus")'), false);
assert.strictEqual(anna.lauf('chrovaPageAllowed("fitness")'), false);
assert.strictEqual(anna.lauf('chrovaPageAllowed("trading")'), true);
assert.strictEqual(anna.lauf('learnPathPageUnlocked("basics")'), true);
assert.strictEqual(anna.lauf('learnPathPageUnlocked("orderflow")'), false);
assert.strictEqual(anna.lauf('learnPathStageUnlocked({ n: 1, id: "s1" })'), true);
assert.match(anna.bund.daten['chrova-prefs::anna'], /anfaenger/);
assert.strictEqual(anna.bund.daten['chrova-prefs::chris'], undefined);

anna.lauf('learnPathSetUnlockAll(true);');
assert.strictEqual(anna.lauf('learnPathPageUnlocked("orderflow")'), true);
assert.strictEqual(anna.lauf('learnPathPageUnlocked("megaquiz")'), true);

const bert = laden(
  {
    'chrova-prefs::anna': JSON.stringify({
      level: 'anfaenger',
      areas: ['trading'],
      onboardingDone: true,
      unlockAll: false,
    }),
    'chrova-learn-path::anna': JSON.stringify({
      checkpoints: { s1: true },
      visits: { library: '2026-12-22' },
      answers: {},
    }),
  },
  { is_admin: false, approved: true, display_name: 'Bert' },
  'bert',
);
bert.lauf('chrovaLoadPrefs(); learnPathLoad();');
assert.strictEqual(bert.lauf('chrovaNeedsOnboarding()'), true);
assert.strictEqual(bert.lauf('learnPathCheckpointPassed("s1")'), false);
assert.doesNotMatch(bert.lauf('chrovaReadStorage("chrova-learn-path")') || '', /"s1"\s*:\s*true/);
assert.match(bert.bund.daten['chrova-learn-path::anna'], /"s1":true/);
assert.strictEqual(
  bert.bund.daten['chrova-learn-path::bert']?.includes('"s1":true') || false,
  false,
);

const fort = laden({}, { is_admin: false, approved: true, display_name: 'Fort' }, 'fort');
fort.lauf(
  'chrovaLoadPrefs(); learnPathLoad(); chrovaSetPrefs({ level: "fortgeschritten", areas: ["trading","focus"], onboardingDone: true });',
);
assert.strictEqual(fort.lauf('learnPathStartIndex()'), 2);
assert.strictEqual(fort.lauf('learnPathPageUnlocked("marketprofile")'), true);
assert.strictEqual(fort.lauf('learnPathPageUnlocked("orderflow")'), false);
assert.strictEqual(fort.lauf('chrovaAreaOn("focus")'), true);
assert.strictEqual(fort.lauf('chrovaAreaOn("body")'), false);

fort.lauf('learnPathState.checkpoints.s2 = true;');
/* Stufe 3 bleibt zu, solange die Lektionen von Stufe 2 fehlen. */
assert.strictEqual(fort.lauf('learnPathStageComplete(LEARN_STAGES[1])'), false);

anna.lauf(`
  chrovaSetPrefs({ unlockAll: false });
  lernordnerProgress = { read: { 'patrick-nill-3-chart': '2026-12-22' } };
  basicsStats = () => ({ lessons: 4, read: 4 });
  learnPathNoteVisit('library');
  LEARN_STAGES[0].checkpoint.forEach((frage, index) => {
    learnPathAnswerCheckpoint('s1', index, frage.a);
  });
`);
assert.strictEqual(anna.lauf('learnPathCheckpointPassed("s1")'), true);
assert.strictEqual(anna.lauf('learnPathStageUnlocked(LEARN_STAGES[1])'), true);
assert.strictEqual(anna.lauf('learnPathPageUnlocked("marketprofile")'), true);
assert.strictEqual(anna.lauf('learnPathPageUnlocked("orderflow")'), false);
assert.match(anna.bund.daten['chrova-learn-path::anna'], /"s1":true/);

console.log('onboarding, area filter and 0-to-master path: OK');

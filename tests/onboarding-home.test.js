/* Onboarding-Katalog und modulare Startseite: Vorlagen, Speichern, Fallback. */

const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

const index = fs.readFileSync('index.html', 'utf8');
const sw = fs.readFileSync('sw.js', 'utf8');
const core = fs.readFileSync('modules/core.js', 'utf8');
const prefs = fs.readFileSync('modules/prefs.js', 'utf8');
const layoutJs = fs.readFileSync('modules/homelayout.js', 'utf8');
const today = fs.readFileSync('modules/today.js', 'utf8');
const app = fs.readFileSync('app.js', 'utf8');
const migration = fs.readFileSync('supabase/migrations/20261222_home_layout.sql', 'utf8');

assert.match(migration, /add column if not exists home_layout/);
assert.match(migration, /pg_notify\(\s*'pgrst',\s*'reload schema'\s*\)/);
assert.doesNotMatch(migration, /drop table/i);
assert.doesNotMatch(migration, /drop column/i);
assert.doesNotMatch(migration, /service_role/i);

assert.match(index, /Was gibt es in Chrova alles\?|chrovaCatalogModal/);
assert.match(index, /id="chrovaCatalogModal"/);
assert.match(index, /id="homeLayoutModal"/);
assert.match(index, /id="homeCustomizeBtn"/);
assert.match(index, />\s*Anpassen\s*</);
assert.match(index, /data-home-mod="learn"/);
assert.match(index, /data-home-mod="tasks"/);
assert.match(index, /data-home-mod="water"/);
assert.match(index, /modules\/homelayout\.js\?v=\d+/);
assert.match(index, /styles-homelayout\.css\?v=\d+/);
assert.match(prefs, /Was gibt es in Chrova alles/);
assert.match(prefs, /0-bis-Master-Lernpfad/);
assert.match(prefs, /Mega-Quiz/);
assert.match(prefs, /Trade-Journal/);
assert.match(prefs, /Wasser-Tracker/);
assert.match(prefs, /Tagebuch/);
assert.match(prefs, /Schritt 2 von 4/);
assert.match(prefs, /chrovaShowCatalog/);
assert.match(layoutJs, /homeLayoutResetToTemplate/);
assert.match(layoutJs, /Standard wiederherstellen/);
assert.match(layoutJs, /isMissingHomeLayoutSchema/);
assert.match(layoutJs, /chrova-home-layout/);
assert.match(layoutJs, /home_layout/);
assert.match(today, /homeLayoutApply/);
assert.match(app, /homeLayoutLoad/);
assert.match(core, /homeLayoutResetMemory/);

for (const file of [
  'modules/prefs.js',
  'modules/homelayout.js',
  'modules/today.js',
  'modules/core.js',
  'styles-learnpath.css',
  'styles-homelayout.css',
  'app.js',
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
        style: {},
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
        querySelector() {
          return null;
        },
        querySelectorAll() {
          return [];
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
  vm.runInContext(layoutJs, context);
  return { context, bund, lauf: code => vm.runInContext(code, context) };
}

const chris = laden({}, { is_admin: true, approved: true, display_name: 'Christian' }, 'chris');
chris.lauf('chrovaLoadPrefs(); homeLayoutLoad();');
assert.strictEqual(chris.lauf('chrovaEffectivePrefs().level'), 'profi');
assert.strictEqual(chris.lauf('homeLayoutVisibleIds().includes("bento")'), true);
assert.strictEqual(chris.lauf('homeLayoutVisibleIds().includes("news")'), true);
assert.strictEqual(chris.lauf('homeLayoutVisibleIds().includes("work")'), true);
assert.strictEqual(chris.lauf('homeLayoutVisibleIds().includes("overview")'), true);
assert.strictEqual(chris.lauf('homeLayoutVisibleIds().includes("water")'), true);
assert.strictEqual(chris.lauf('homeLayoutEffective().customized'), false);

const anna = laden({}, { is_admin: false, approved: true, display_name: 'Anna' }, 'anna');
anna.lauf(
  'chrovaLoadPrefs(); chrovaSetPrefs({ level: "anfaenger", areas: ["trading"], onboardingDone: true }); homeLayoutLoad();',
);
assert.strictEqual(anna.lauf('homeLayoutVisibleIds().includes("learn")'), true);
assert.strictEqual(anna.lauf('homeLayoutVisibleIds().includes("now")'), true);
assert.strictEqual(anna.lauf('homeLayoutVisibleIds().includes("bento")'), false);
assert.strictEqual(anna.lauf('homeLayoutVisibleIds().includes("news")'), false);
assert.strictEqual(anna.lauf('homeLayoutVisibleIds().includes("tasks")'), false);
assert.strictEqual(anna.lauf('homeLayoutVisibleIds().includes("water")'), false);
assert.match(anna.lauf('chrovaCatalogHtml()'), /Was gibt es|0-bis-Master|Mega-Quiz|Trade-Journal/);
assert.match(anna.lauf('chrovaCatalogHtml()'), /Fitness/);
assert.match(anna.lauf('chrovaCatalogHtml()'), /Tagebuch/);

anna.lauf('homeLayoutToggle("bento", true);');
assert.strictEqual(anna.lauf('homeLayoutEffective().customized'), true);
assert.strictEqual(anna.lauf('homeLayoutVisibleIds().includes("bento")'), true);
assert.match(anna.bund.daten['chrova-home-layout::anna'], /"customized":true/);
assert.strictEqual(anna.bund.daten['chrova-home-layout::chris'], undefined);

anna.lauf('homeLayoutShift("learn", 1);');
assert.notStrictEqual(anna.lauf('homeLayoutEffective().order[0]'), 'learn');

anna.lauf('homeLayoutResetToTemplate();');
assert.strictEqual(anna.lauf('homeLayoutEffective().customized'), false);
assert.strictEqual(anna.lauf('homeLayoutVisibleIds().includes("bento")'), false);

const bert = laden(
  {
    'chrova-home-layout::anna': JSON.stringify({
      order: ['now', 'learn'],
      hidden: ['bento'],
      customized: true,
    }),
  },
  { is_admin: false, approved: true, display_name: 'Bert' },
  'bert',
);
bert.lauf(
  'chrovaLoadPrefs(); chrovaSetPrefs({ level: "anfaenger", areas: ["trading"], onboardingDone: true }); homeLayoutLoad();',
);
assert.strictEqual(bert.lauf('homeLayoutEffective().customized'), false);
assert.doesNotMatch(
  bert.lauf('chrovaReadStorage("chrova-home-layout")') || '',
  /"customized":true/,
);
assert.doesNotMatch(bert.bund.daten['chrova-home-layout::bert'] || '', /"order":\["now"/);

const fort = laden({}, { is_admin: false, approved: true, display_name: 'Fort' }, 'fort');
fort.lauf(
  'chrovaLoadPrefs(); chrovaSetPrefs({ level: "fortgeschritten", areas: ["trading","focus"], onboardingDone: true }); homeLayoutLoad();',
);
assert.strictEqual(fort.lauf('homeLayoutVisibleIds().includes("learn")'), true);
assert.strictEqual(fort.lauf('homeLayoutVisibleIds().includes("bento")'), true);
assert.strictEqual(fort.lauf('homeLayoutVisibleIds().includes("tasks")'), true);
assert.strictEqual(fort.lauf('homeLayoutVisibleIds().includes("news")'), false);
assert.strictEqual(fort.lauf('homeLayoutVisibleIds().includes("water")'), false);

const remote = laden(
  {},
  {
    is_admin: false,
    approved: true,
    display_name: 'Remote',
    home_layout: { order: ['quote', 'learn'], hidden: ['now'], customized: true },
  },
  'remote',
);
remote.lauf(
  'chrovaLoadPrefs(); chrovaSetPrefs({ level: "anfaenger", areas: ["trading"], onboardingDone: true }); homeLayoutLoad();',
);
assert.strictEqual(remote.lauf('homeLayoutEffective().customized'), true);
assert.strictEqual(remote.lauf('homeLayoutVisibleIds().includes("quote")'), true);
assert.strictEqual(remote.lauf('homeLayoutVisibleIds().includes("now")'), false);

console.log('onboarding catalog and modular home layout: OK');

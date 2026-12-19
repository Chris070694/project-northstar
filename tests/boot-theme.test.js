/* Sofortiger Design-System-Start: kein Aufblitzen des alten Designs oder des
   Login-Screens, bevor Theme und Session feststehen. */
const assert = require('assert');
const fs = require('fs');
const vm = require('vm');

const html = fs.readFileSync('index.html', 'utf8');
const sw = fs.readFileSync('sw.js', 'utf8');
const app = fs.readFileSync('app.js', 'utf8');
const core = fs.readFileSync('modules/core.js', 'utf8');
const css = fs.readFileSync('styles-ds.css', 'utf8');

assert.match(
  html,
  /<body\s+class="ds home-page"\s+data-ds-page="today">/,
  'body startet mit Design-System-Klassen',
);

const bootScript = html.match(/<body[^>]*>\s*<script>([\s\S]*?)<\/script>/);
assert.ok(bootScript, 'synchrones Startskript direkt nach <body>');
assert.match(bootScript[1], /localStorage\.getItem\(\s*['"]northstar-theme['"]\s*\)/);
assert.match(bootScript[1], /prefers-color-scheme:\s*light/);
assert.match(bootScript[1], /ds-light/);
assert.match(bootScript[1], /theme-color/);
assert.match(bootScript[1], /boot-session/);
assert.match(bootScript[1], /-auth-token/);

assert.match(css, /body\.boot-session\s+#auth\s*\{[^}]*display:\s*none/);
assert.match(css, /body\.boot-session\s+#app\.hide\s*\{[^}]*display:\s*grid/);

assert.match(app, /function paintAppShell\s*\(/);
assert.match(app, /paintAppShell\(\)/);
assert.match(app, /showAuth\(\)/);
assert.match(app, /__chrovaBootDone/);
assert.match(core, /paintAppShell/);
assert.match(core, /classList\.remove\(\s*['"]boot-session['"]\s*\)/);

assert.match(sw, /^const CACHE\s*=\s*'cprb-chrova-\d+';/m);
assert.ok(html.includes('styles-ds.css?v='), 'styles-ds.css ist versioniert');
assert.strictEqual(
  (html.match(/styles-ds\.css\?v=(\d+)/) || [])[1],
  (sw.match(/styles-ds\.css\?v=(\d+)/) || [])[1],
  'styles-ds.css: Version in index.html und sw.js gleich',
);
assert.strictEqual(
  (html.match(/modules\/core\.js\?v=(\d+)/) || [])[1],
  (sw.match(/modules\/core\.js\?v=(\d+)/) || [])[1],
  'core.js: Version in index.html und sw.js gleich',
);

function runBoot({ theme, schemeLight, storage }) {
  const classes = new Set(['ds', 'home-page']);
  const attrs = { 'data-ds-page': 'today' };
  const meta = { content: '#080b12', setAttribute: (_k, v) => (meta.content = v) };
  const store = { ...storage };
  const localStorage = {
    getItem: key => (key in store ? store[key] : null),
    key: index => Object.keys(store)[index] || null,
    get length() {
      return Object.keys(store).length;
    },
  };
  const body = {
    classList: {
      add: (...names) => names.forEach(name => classes.add(name)),
      remove: (...names) => names.forEach(name => classes.delete(name)),
      toggle: (name, on) => (on ? classes.add(name) : classes.delete(name)),
      contains: name => classes.has(name),
    },
    setAttribute: (key, value) => {
      attrs[key] = value;
    },
    style: {},
  };
  const ctx = {
    document: {
      body,
      documentElement: { style: {} },
      querySelector: sel => (sel === 'meta[name="theme-color"]' ? meta : null),
      getElementById: () => null,
    },
    localStorage,
    location: { search: '' },
    matchMedia: query => ({
      matches: query.includes('prefers-color-scheme: light') ? schemeLight : false,
    }),
    URLSearchParams,
    window: {},
    setTimeout: () => 0,
  };
  vm.createContext(ctx);
  vm.runInContext(bootScript[1], ctx);
  return { classes, attrs, meta, root: ctx.document.documentElement };
}

const dark = runBoot({ theme: 'dark', schemeLight: true, storage: { 'northstar-theme': 'dark' } });
assert.ok(dark.classes.has('ds'));
assert.ok(!dark.classes.has('ds-light'));
assert.strictEqual(dark.meta.content, '#080b12');

const light = runBoot({
  theme: 'light',
  schemeLight: false,
  storage: { 'northstar-theme': 'light' },
});
assert.ok(light.classes.has('ds-light') && light.classes.has('home-light'));
assert.strictEqual(light.meta.content, '#f5f5f7');
assert.strictEqual(light.root.style.background, '#f5f5f7');

const autoLight = runBoot({
  theme: 'auto',
  schemeLight: true,
  storage: { 'northstar-theme': 'auto' },
});
assert.ok(autoLight.classes.has('ds-light'));

const session = runBoot({
  theme: 'dark',
  schemeLight: false,
  storage: {
    'northstar-theme': 'dark',
    'sb-demo-auth-token': JSON.stringify({ access_token: 'tok', refresh_token: 'ref' }),
  },
});
assert.ok(session.classes.has('boot-session'), 'gespeicherte Session blendet den Login aus');

const noSession = runBoot({
  theme: 'dark',
  schemeLight: false,
  storage: { 'northstar-theme': 'dark' },
});
assert.ok(!noSession.classes.has('boot-session'), 'ohne Session bleibt der Login erreichbar');

console.log('Start ohne Aufblitzen: DS-Klassen, Theme, Session, Versionen: OK');

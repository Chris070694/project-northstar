/* Design-System (styles-ds.css + modules/design.js): eine Quelle für Farben,
   Kacheln und Bewegung auf allen Seiten, Hell und Dunkel überall. */
const assert = require('assert');
const fs = require('fs');
const vm = require('vm');

const html = fs.readFileSync('index.html', 'utf8');
const sw = fs.readFileSync('sw.js', 'utf8');
const css = fs.readFileSync('styles-ds.css', 'utf8');
const design = fs.readFileSync('modules/design.js', 'utf8');
const home = fs.readFileSync('modules/home.js', 'utf8');

// Eingebunden, gleiche Version in index.html und sw.js, nach allen Stylesheets
const ver = (text, file) =>
  (text.match(new RegExp(file.replace('.', '\\.') + '\\?v=(\\d+)')) || [])[1];
for (const file of ['styles-ds.css', 'modules/design.js']) {
  assert.ok(ver(html, file), file + ' fehlt in index.html');
  assert.strictEqual(
    ver(html, file),
    ver(sw, file),
    file + ': Version in index.html und sw.js gleich',
  );
}
const links = [...html.matchAll(/<link rel="stylesheet" href="([^"?]+)/g)].map(m => m[1]);
assert.strictEqual(links[links.length - 1], 'styles-ds.css', 'styles-ds.css muss zuletzt kommen');
assert.ok(html.indexOf('modules/design.js') < html.indexOf('modules/home.js'));

// Jede Seite hat ihre Akzentfarbe
const pages = [...html.matchAll(/<section id="([a-z]+)" class="page/g)].map(m => m[1]);
assert.ok(pages.length >= 19, 'alle Seiten gefunden');
for (const id of pages.filter(id => id !== 'today')) {
  assert.ok(css.includes("body[data-ds-page='" + id + "']"), 'Akzent fehlt: ' + id);
}

// Hell: alte Tokens werden umgestellt, Schale hell, reduzierte Bewegung
assert.ok(/body\.ds-light\s*\{[^}]*--bg:\s*#f5f5f7/.test(css));
assert.ok(/body\.ds-light\s*\{[^}]*--text:\s*#1d1d1f/.test(css));
assert.ok(/body\.ds-light \.mobile-nav/.test(css));
assert.ok(/@media \(prefers-reduced-motion: reduce\)[\s\S]*data-ds-reveal/.test(css));

// Umschalter in Kopf und Seitenleiste, Startseite reicht an design.js weiter
assert.ok((html.match(/data-theme-btn/g) || []).length >= 2);
assert.ok(/dsSyncPage\(pageId, light\)/.test(home));

// Verhalten im vm: Klassen und Attribut, nie data-page (das steuert die Navigation)
const attrs = {};
const classes = new Set();
const ctx = {
  document: {
    body: {
      classList: {
        add: c => classes.add(c),
        toggle: (c, on) => (on ? classes.add(c) : classes.delete(c)),
      },
      setAttribute: (k, v) => (attrs[k] = v),
    },
    querySelectorAll: () => [],
    getElementById: () => null,
    documentElement: { classList: { add: () => {} } },
  },
  motionReduced: true,
  homeThemeSetting: () => 'light',
};
vm.createContext(ctx);
vm.runInContext(design, ctx);
ctx.dsSyncPage('trading', true);
assert.ok(classes.has('ds') && classes.has('ds-light'));
assert.strictEqual(attrs['data-ds-page'], 'trading');
assert.ok(!('data-page' in attrs));
ctx.dsSyncPage('vorwald', false);
assert.ok(!classes.has('ds-light'));
assert.strictEqual(attrs['data-ds-page'], 'vorwald');

console.log('Design-System: Einbindung, Akzente, Hell/Dunkel, Verhalten: OK');

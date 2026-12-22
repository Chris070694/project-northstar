/* Wissen- und Ich-Sheets müssen auf dem iPhone scrollbar bleiben:
   Griff und Titel stehen fest, die Kacheln scrollen, Ziehen schließt nur
   am Griff oder ganz oben. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
const ds = fs.readFileSync(path.join(root, 'styles-ds.css'), 'utf8');
const motion = fs.readFileSync(path.join(root, 'modules/motion.js'), 'utf8');
const core = fs.readFileSync(path.join(root, 'modules/core.js'), 'utf8');
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');

const wissen = html.match(/id="mobileWissenSheet"[\s\S]*?id="mobileMoreSheet"/);
assert.ok(wissen, 'Wissen-Sheet fehlt');
const wissenTiles = [...wissen[0].matchAll(/data-page="/g)];
assert.equal(wissenTiles.length, 13, 'Wissen muss 13 Ordner-Kacheln haben');
assert.match(wissen[0], /class="mobile-more-grid mobile-sheet-scroll"/);
assert.match(html, /id="mobileMoreSheet"[\s\S]*class="mobile-more-grid mobile-sheet-scroll"/);

assert.match(
  css,
  /\.mobile-sheet\s*\{[^}]*display:\s*flex;[^}]*flex-direction:\s*column;[^}]*overflow:\s*hidden;/,
  'Sheet ist eine Spalte und scrollt nicht selbst',
);
assert.match(
  css,
  /\.mobile-sheet-scroll[\s\S]*?overflow-y:\s*auto;[\s\S]*?touch-action:\s*pan-y;/,
  'Kachelbereich muss vertikal scrollbar sein',
);
assert.match(
  css,
  /@media\s*\(\s*max-width:\s*800px\s*\)[\s\S]*?\.mobile-sheet\s*\{[^}]*max-height:\s*min\(\s*86dvh\s*,\s*calc\(\s*100dvh\s*-\s*var\(\s*--safe-top\s*\)/,
  'mobiles Sheet bleibt unter der Safe-Area',
);
assert.doesNotMatch(
  css,
  /\.mobile-sheet\s*\{\s*touch-action:\s*none;?\s*\}/,
  'touch-action:none auf dem ganzen Sheet blockiert iOS-Scrollen',
);
assert.match(css, /\.mobile-sheet-handle\s*\{[^}]*touch-action:\s*none;/);
assert.match(css, /\.mobile-sheet-title\s*\{[^}]*touch-action:\s*none;/);

assert.match(
  ds,
  /body\.ds\s+\.mobile-sheet\s*\{[^}]*max-height:\s*min\(\s*86dvh\s*,\s*calc\(\s*100dvh\s*-\s*var\(\s*--safe-top\s*\)[^}]*overflow:\s*hidden;/,
  'Design-System-Sheet braucht Höhe und overflow hidden',
);
assert.match(
  ds,
  /body\.ds\s+\.mobile-sheet-scroll[\s\S]*?overflow-y:\s*auto;[\s\S]*?touch-action:\s*pan-y;/,
);

assert.match(motion, /function sheetScrollNode\s*\(/);
assert.match(motion, /scroller\.scrollTop\s*<=\s*0/, 'Ziehen auf Kacheln nur ganz oben');
assert.match(motion, /mobile-sheet-handle,\s*\.mobile-sheet-title/);
assert.match(
  motion,
  /deltaY\s*<\s*0\s*&&\s*!startedOnChrome/,
  'Hochscrollen der Kacheln bleibt frei',
);
assert.match(core, /mobile-sheet-scroll[\s\S]*scrollTop\s*=\s*0/);

assert.match(sw, /^const CACHE\s*=\s*'cprb-chrova-\d+';/m);
for (const file of ['styles.css', 'styles-ds.css', 'modules/core.js', 'modules/motion.js']) {
  const escaped = file.replace('.', '\\.');
  const htmlVer = (html.match(new RegExp(escaped + '\\?v=(\\d+)')) || [])[1];
  const swVer = (sw.match(new RegExp(escaped + '\\?v=(\\d+)')) || [])[1];
  assert.ok(htmlVer, file + ' fehlt in index.html');
  assert.strictEqual(htmlVer, swVer, file + ': Version in index.html und sw.js gleich');
}

console.log('mobile-sheet-scroll: ok');

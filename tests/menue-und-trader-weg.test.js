// Menüs "Ich"/"Wissen" im Bento-Look und Trader-Weg im Design-System.
const fs = require('fs');
const assert = require('assert');

const ds = fs.readFileSync('styles-ds.css', 'utf8');
const road = fs.readFileSync('styles-roadmap.css', 'utf8');
const roadJs = fs.readFileSync('modules/roadmap.js', 'utf8');
const core = fs.readFileSync('modules/core.js', 'utf8');

// Menü-Kacheln: Farbsymbol pro Seite
assert.match(
  ds,
  /body\.ds\s+\.mobile-more-grid\s+button\s+span\s*\{[^}]*linear-gradient\(\s*145deg,\s*var\(--acc-a\),\s*var\(--acc-b\)\s*\)/,
  'Farbsymbol fehlt',
);
for (const page of [
  'tasks',
  'goals',
  'weekly',
  'calendar',
  'diary',
  'reminders',
  'account',
  'library',
  'notes',
  'academy',
  'lernordner',
  'megaquiz',
  'basics',
  'orderflow',
  'fabio',
  'footprint',
  'intentios',
  'vorwald',
  'traderdna',
]) {
  assert.match(
    ds,
    new RegExp(`\\.mobile-more-grid\\s+\\[data-page='${page}'\\]\\s*\\{\\s*--acc-a`),
    `Farbe für ${page} fehlt`,
  );
}
// Sheet-Animation darf das Ziehen mit dem Finger nicht blockieren (kein fill-mode both/forwards)
assert.match(ds, /animation:\s*dsSheetUp[^;]*backwards;?/, 'Sheet-Animation muss backwards sein');
assert.match(ds, /body\.ds\s+\.mobile-sheet\.dragging\s*\{\s*transition:\s*none;?\s*\}/);
// Aktive Seite im Menü markiert
assert.match(
  core,
  /classList\.toggle\(\s*'is-current'\s*,\s*button\.dataset\.page\s*===\s*activePage\s*\)/,
);

// Trader-Weg
assert.match(roadJs, /class="way-overall"/, 'Gesamtfortschritt fehlt');
assert.match(roadJs, /id="wayDoneGradient"/, 'Verlauf für die Strecke fehlt');
assert.match(roadJs, /class="way-road-glow"/);
assert.match(road, /\.way-road-done\s*\{[^}]*stroke:\s*url\(#wayDoneGradient\)/);
assert.match(road, /body\.ds-light\s+\.way-map\s*\{/, 'Hell-Variante der Karte fehlt');
assert.match(road, /prefers-reduced-motion/);

console.log('menue-und-trader-weg: ok');

// Der Installieren-Hinweis darf in der installierten App nie kommen und muss sich wegklicken lassen.
const fs = require('fs');
const assert = require('assert');

const pwa = fs.readFileSync('modules/pwa.js', 'utf8');
const html = fs.readFileSync('index.html', 'utf8');
const css = fs.readFileSync('styles-ds.css', 'utf8');

assert.match(pwa, /function\s+showInstallNotice\s*\(/, 'showInstallNotice fehlt');
assert.match(
  pwa,
  /if\s*\(\s*isStandalone\s*\|\|\s*installNoticeDismissed\(\)\s*\)\s*return/,
  'Hinweis wird in der App nicht unterdrückt',
);
assert.match(pwa, /function\s+dismissInstallNotice\s*\(/, 'dismissInstallNotice fehlt');
assert.match(
  pwa,
  /localStorage\.setItem\(\s*INSTALL_DISMISSED_KEY/,
  'Wegklicken wird nicht gemerkt',
);
assert.doesNotMatch(
  pwa,
  /beforeinstallprompt[\s\S]{0,120}\$\('#pwaNotice'\)\?\.classList\.add\('show'\)/,
  'beforeinstallprompt zeigt den Hinweis ohne Prüfung',
);
assert.match(
  html,
  /id="installDismissBtn"[\s\S]{0,200}onclick="dismissInstallNotice\(\)"/,
  'Schließen-Knopf fehlt',
);
assert.match(
  css,
  /@media\s*\(\s*display-mode:\s*standalone\s*\)\s*\{\s*#pwaNotice\s*\{\s*display:\s*none\s*!important;?\s*\}/,
  'CSS-Sperre für installierte App fehlt',
);
assert.match(html, /modules\/pwa\.js\?v=\d+/);

console.log('install-hinweis: ok');

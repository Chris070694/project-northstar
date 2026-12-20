/* PDF-Bibliothek: eingebaute Trading-Guides, Canvas-Reader ohne iframe,
   lokaler Lesefortschritt und Cache der PDFs. */
const assert = require('assert');
const fs = require('fs');
const vm = require('vm');

const html = fs.readFileSync('index.html', 'utf8');
const sw = fs.readFileSync('sw.js', 'utf8');
const js = fs.readFileSync('modules/library.js', 'utf8');
const css = fs.readFileSync('styles.css', 'utf8');
const ds = fs.readFileSync('styles-ds.css', 'utf8');
const lern = fs.readFileSync('modules/lernordner.js', 'utf8');

const pdfs = [
  'assets/pdfs/Chris_Orderflow_Masterguide_A4.pdf',
  'assets/pdfs/Tom_Vorwald_PbD_Konzept_A4.pdf',
  'assets/pdfs/Chrova_CVD_Anfaenger_Guide_A4.pdf',
  'assets/pdfs/Market_Profile_von_Null_weg_A4.pdf',
  'assets/pdfs/Trade_Story_2026-12-02_Long_MNQ.pdf',
];

for (const file of pdfs) {
  assert.ok(fs.existsSync(file), `${file} fehlt`);
  assert.ok(fs.statSync(file).size > 10000, `${file} ist zu klein`);
  assert.match(sw, new RegExp(`'\\.\\/${file.replace(/\./g, '\\.')}'`));
}

assert.ok(fs.existsSync('assets/pdfjs/pdf.min.mjs'), 'lokales PDF.js fehlt');
assert.ok(fs.existsSync('assets/pdfjs/pdf.worker.min.mjs'), 'PDF.js-Worker fehlt');
assert.match(sw, /'\.\/assets\/pdfjs\/pdf\.min\.mjs'/);
assert.match(sw, /'\.\/assets\/pdfjs\/pdf\.worker\.min\.mjs'/);

const ver = (text, file) =>
  (text.match(new RegExp(file.replace(/\./g, '\\.') + '\\?v=(\\d+)')) || [])[1];
for (const file of ['modules/library.js', 'styles.css', 'styles-ds.css']) {
  assert.ok(ver(html, file), `${file} fehlt in index.html`);
  assert.strictEqual(ver(html, file), ver(sw, file), `${file}: Version in index.html und sw.js`);
}
assert.match(sw, /^const CACHE\s*=\s*'cprb-chrova-\d+';/m);

assert.match(html, /id="libraryShelf"/);
assert.match(html, /id="libraryShelfGrid"/);
assert.match(html, /PDF-Bibliothek/);
assert.match(html, /id="libraryReaderCanvas"/);
assert.match(html, /Original-PDF öffnen/);
assert.match(html, /Speichern/);
assert.match(html, />\s*Zurück\s*</);
assert.match(html, />\s*Weiter\s*</);
assert.match(html, /fitLibraryWidth\(\)/);
assert.doesNotMatch(html, /<iframe[^>]+pdf/i);
assert.doesNotMatch(html, /<embed[^>]+pdf/i);
assert.match(html, /data-page="library"/);
assert.match(html, /<button data-page="library">/);

assert.match(js, /LIBRARY_BUILTIN_BOOKS/);
assert.match(js, /Orderflow & Market Profile Masterguide/);
assert.match(js, /Tom Vorwalds P-b-D-Konzept/);
assert.match(js, /CVD einfach erklärt/);
assert.match(js, /Market Profile von null weg/);
assert.match(js, /Trade Story · 02\.12\.2026 Long MNQ/);
assert.match(js, /cprb-library-progress/);
assert.match(js, /PDFJS_LOCAL\s*=\s*'\.\/assets\/pdfjs'/);
assert.match(js, /\$\{PDFJS_LOCAL\}\/pdf\.min\.mjs/);
assert.match(js, /cdn\.jsdelivr\.net\/npm\/pdfjs-dist/);
assert.match(js, /libraryOnTouchEnd/);
assert.match(js, /canvasContext:\s*canvas\.getContext\('2d'\)/);
assert.doesNotMatch(js, /createElement\(\s*['"]iframe['"]\s*\)/);
assert.match(lern, /showPage\('library'\)/);
assert.match(css, /\.library-shelf-card/);
assert.match(css, /--safe-top/);
assert.match(css, /\.library-reader-header\s*\{[^}]*--safe-top/);
assert.match(ds, /body\.ds-light \.library-reader/);
assert.match(ds, /body\.ds-light \.library-shelf-card/);

const store = {};
const ctx = {
  console,
  localStorage: {
    getItem: key => (key in store ? store[key] : null),
    setItem: (key, value) => {
      store[key] = String(value);
    },
  },
  document: {
    querySelector: () => null,
    addEventListener() {},
  },
  window: { addEventListener() {} },
  $: () => null,
};
vm.createContext(ctx);
vm.runInContext(js, ctx);
const books = vm.runInContext('libraryBuiltinBooks()', ctx);
assert.strictEqual(books.length, 5);
assert.strictEqual(books[0].total_pages, 10);
assert.strictEqual(books[3].total_pages, 12);
assert.strictEqual(books[4].current_page, 1);

store['cprb-library-progress'] = JSON.stringify({
  'builtin-cvd-anfaenger': { current_page: 3, total_pages: 4, last_opened_at: '2026-12-20' },
});
const again = vm.runInContext('libraryBuiltinBooks()', ctx);
const cvd = again.find(book => book.id === 'builtin-cvd-anfaenger');
assert.strictEqual(cvd.current_page, 3);
assert.strictEqual(
  vm.runInContext("libraryFindBook('builtin-cvd-anfaenger').title", ctx),
  'CVD einfach erklärt',
);

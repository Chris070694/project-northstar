/* Startup-Layout: Header und Tab-Leiste dürfen beim iOS-Kaltstart nicht
   springen, wenn env(safe-area-inset-*) im ersten Frame noch 0 ist. */
const assert = require('assert');
const fs = require('fs');
const vm = require('vm');

const html = fs.readFileSync('index.html', 'utf8');
const css = fs.readFileSync('styles.css', 'utf8');
const sw = fs.readFileSync('sw.js', 'utf8');

assert.match(html, /viewport-fit=cover/);
assert.match(
  html,
  /<script>\s*\/\* iOS-PWA: env\(safe-area-inset-\*\) ist beim ersten Frame oft 0\./,
  'Safe-Area-Skript sitzt im Head vor dem ersten Frame',
);
assert.ok(
  html.indexOf('Fallback-Minima setzen') < html.indexOf('<body'),
  'Safe-Area-Skript läuft vor dem Body',
);

assert.match(
  css,
  /--safe-top:\s*max\(\s*env\(\s*safe-area-inset-top,\s*0px\s*\)\s*,\s*var\(\s*--safe-top-min\s*\)\s*\)/,
);
assert.match(
  css,
  /--safe-bottom:\s*max\(\s*env\(\s*safe-area-inset-bottom,\s*0px\s*\)\s*,\s*var\(\s*--safe-bottom-min\s*\)\s*\)/,
);
assert.match(
  css,
  /\.mobile-header\s*\{[^}]*padding:\s*calc\(\s*10px\s*\+\s*var\(\s*--safe-top\s*\)\s*\)/,
);
assert.match(
  css,
  /\.mobile-nav\s*\{[^}]*padding:\s*5px\s+5px\s+calc\(\s*5px\s*\+\s*var\(\s*--safe-bottom\s*\)\s*\)/,
);
assert.match(
  css,
  /padding:\s*calc\(\s*84px\s*\+\s*var\(\s*--safe-top\s*\)\s*\)\s+12px\s+calc\(\s*96px\s*\+\s*var\(\s*--safe-bottom\s*\)\s*\)/,
);

assert.doesNotMatch(
  css.replace(/--safe-(?:top|right|bottom|left):\s*max\(\s*env\([^)]+\)[^;]+;/g, ''),
  /env\(\s*safe-area-inset-/,
  'Schalen-Abstände laufen über --safe-* statt direkt über env()',
);

assert.match(sw, /^const CACHE\s*=\s*'cprb-chrova-\d+';/m);
assert.strictEqual(
  (html.match(/styles\.css\?v=(\d+)/) || [])[1],
  (sw.match(/styles\.css\?v=(\d+)/) || [])[1],
  'styles.css: Version in index.html und sw.js gleich',
);
assert.strictEqual(
  (html.match(/styles-ds\.css\?v=(\d+)/) || [])[1],
  (sw.match(/styles-ds\.css\?v=(\d+)/) || [])[1],
  'styles-ds.css: Version in index.html und sw.js gleich',
);

const headScript = html.match(
  /<script>\s*\/\* iOS-PWA: env\(safe-area-inset-\*\)[\s\S]*?<\/script>/,
);
assert.ok(headScript, 'Safe-Area-Startskript gefunden');
const source = headScript[0].replace(/^<script>/, '').replace(/<\/script>$/, '');

function runSafeArea({ ua, standalone, displayStandalone, width, height, env }) {
  const props = {};
  const probe = {
    style: { cssText: '' },
    remove() {},
  };
  const root = {
    style: {
      setProperty: (key, value) => {
        props[key] = value;
      },
    },
    appendChild() {},
  };
  const ctx = {
    document: {
      documentElement: root,
      createElement: () => probe,
    },
    navigator: {
      userAgent: ua,
      platform: ua.includes('iPhone') ? 'iPhone' : 'Linux',
      maxTouchPoints: ua.includes('iPhone') ? 5 : 0,
      standalone,
    },
    matchMedia: query => ({
      matches: query.includes('display-mode: standalone') ? displayStandalone : false,
    }),
    screen: { width, height },
    window: {
      innerWidth: width,
      innerHeight: height,
      addEventListener() {},
    },
    getComputedStyle: () => ({
      paddingTop: env.top + 'px',
      paddingRight: env.right + 'px',
      paddingBottom: env.bottom + 'px',
      paddingLeft: env.left + 'px',
    }),
    parseFloat,
    requestAnimationFrame: () => 0,
  };
  ctx.window.screen = ctx.screen;
  vm.createContext(ctx);
  vm.runInContext(source, ctx);
  return props;
}

const iphone = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)';
const zero = { top: 0, right: 0, bottom: 0, left: 0 };

const coldStart = runSafeArea({
  ua: iphone,
  standalone: true,
  displayStandalone: true,
  width: 402,
  height: 874,
  env: zero,
});
assert.strictEqual(coldStart['--safe-top-min'], '62px', 'iPhone 16 Pro: Top-Fallback vor env()');
assert.strictEqual(coldStart['--safe-bottom-min'], '34px', 'Home-Indicator-Fallback vor env()');

const se = runSafeArea({
  ua: iphone,
  standalone: true,
  displayStandalone: true,
  width: 375,
  height: 667,
  env: zero,
});
assert.strictEqual(se['--safe-top-min'], '20px');
assert.strictEqual(se['--safe-bottom-min'], '0px');

const resolved = runSafeArea({
  ua: iphone,
  standalone: true,
  displayStandalone: true,
  width: 402,
  height: 874,
  env: { top: 62, right: 0, bottom: 34, left: 0 },
});
assert.strictEqual(
  resolved['--safe-top-min'],
  '0px',
  'sobald env() da ist, gelten die echten Werte',
);
assert.strictEqual(resolved['--safe-bottom-min'], '0px');

const desktop = runSafeArea({
  ua: 'Mozilla/5.0 (X11; Linux x86_64)',
  standalone: false,
  displayStandalone: false,
  width: 1280,
  height: 800,
  env: zero,
});
assert.deepStrictEqual(desktop, {}, 'Desktop setzt keine iOS-Fallbacks');

const safariTab = runSafeArea({
  ua: iphone,
  standalone: false,
  displayStandalone: false,
  width: 402,
  height: 874,
  env: zero,
});
assert.deepStrictEqual(safariTab, {}, 'Safari-Tab ohne Standalone bleibt bei env()');

console.log('Startup ohne Safe-Area-Sprung: Fallbacks, CSS-Variablen, Versionen: OK');

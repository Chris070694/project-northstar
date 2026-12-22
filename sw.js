const CACHE = 'cprb-chrova-23';
const APP_SHELL = [
  './',
  './index.html',
  './styles.css?v=19',
  './styles-funded.css?v=1',
  './styles-psychology.css?v=1',
  './styles-orderflow.css?v=3',
  './styles-footprint.css?v=3',
  './styles-boost.css?v=2',
  './styles-vorwald.css?v=4',
  './styles-diary.css?v=1',
  './styles-roadmap.css?v=2',
  './styles-home.css?v=3',
  './styles-bento.css?v=1',
  './styles-trader-dna.css?v=4',
  './styles-market-profile.css?v=1',
  './styles-lernordner.css?v=5',
  './styles-megaquiz.css?v=6',
  './styles-learnpath.css?v=2',
  './styles-homelayout.css?v=2',
  './styles-risktools.css?v=1',
  './styles-insights.css?v=1',
  './styles-ds.css?v=12',
  './app.js?v=7',
  './modules/account.js?v=3',
  './config.js',
  './manifest.webmanifest?v=3',
  './icons/chrova-192.png',
  './icons/chrova-512.png',
  './icons/chrova-180.png',
  './icons/chrova-header-128.png',
  './favicon.ico',
  './modules/core.js?v=23',
  './modules/prefs.js?v=4',
  './modules/learnpath.js?v=1',
  './modules/homelayout.js?v=2',
  './modules/today.js?v=9',
  './modules/design.js?v=2',
  './modules/home.js?v=8',
  './modules/news.js?v=1',
  './modules/quotes.js?v=2',
  './modules/trading.js?v=10',
  './modules/risktools.js?v=1',
  './modules/stats.js?v=2',
  './modules/funded.js?v=2',
  './modules/psychology.js?v=2',
  './modules/insights.js?v=1',
  './modules/tradertype.js?v=1',
  './modules/motion.js?v=2',
  './modules/focus.js?v=6',
  './modules/goals.js?v=1',
  './modules/roadmap.js?v=3',
  './modules/fitness.js?v=6',
  './modules/fitness-progress.js?v=1',
  './modules/worktime.js?v=3',
  './modules/resttimer.js?v=3',
  './modules/gymbag.js?v=3',
  './modules/habits.js?v=3',
  './modules/notes.js?v=3',
  './modules/diary.js?v=5',
  './modules/academy.js?v=1',
  './modules/orderflow-data.js?v=1',
  './modules/orderflow.js?v=4',
  './modules/fabio-data.js?v=4',
  './modules/fabio.js?v=2',
  './modules/footprint-data.js?v=2',
  './modules/footprint.js?v=3',
  './assets/footprint/fp1-1-kerze-zerlegt.svg',
  './assets/footprint/fp1-1-market-trifft-limit.svg',
  './assets/footprint/fp1-2-zeile-lesen.svg',
  './assets/footprint/fp1-3-lesereihenfolge.svg',
  './assets/footprint/fp1-4-zeilengroesse.svg',
  './assets/footprint/fp2-1-auktion-stopp.svg',
  './assets/footprint/fp2-2-hoch-abgeschlossen.svg',
  './assets/footprint/fp2-3-tief-abgeschlossen.svg',
  './assets/footprint/fp2-4-offene-rechnung.svg',
  './assets/footprint/fp2-5-entscheidung.svg',
  './assets/footprint/fp2-5-beispiele.svg',
  './assets/footprint/fp2-6-offen-als-ziel.svg',
  './assets/footprint/fp2-6-bestaetigung-vah.svg',
  './assets/footprint/fp3-1-kauf-schraeg.svg',
  './assets/footprint/fp3-1-verkauf-schraeg.svg',
  './assets/footprint/fp3-2-gestapelt-zone.svg',
  './assets/footprint/fp3-2-zone-haelt-oder-bricht.svg',
  './assets/footprint/fp3-3-kerze-gegen-delta.svg',
  './assets/footprint/fp3-3-schwaecheres-tief.svg',
  './assets/footprint/fp3-4-absorption.svg',
  './assets/footprint/fp3-5-erschoepfung.svg',
  './assets/footprint/fp3-6-poc-lage.svg',
  './assets/footprint/fp3-6-docht-poc-rueckkehr.svg',
  './assets/footprint/fp4-1-ablauf.svg',
  './assets/footprint/fp4-2-uebungsplan.svg',
  './modules/intentios-data.js?v=4',
  './modules/intentios.js?v=2',
  './modules/vorwald-data.js?v=5',
  './modules/vorwald.js?v=5',
  './modules/trader-dna.js?v=3',
  './modules/market-profile.js?v=2',
  './modules/lernordner-data.js?v=3',
  './modules/lernordner.js?v=5',
  './modules/megaquiz-data.js?v=1',
  './modules/megaquiz.js?v=6',
  './assets/lernordner/patrick-nill/01-uebersicht.png',
  './assets/lernordner/patrick-nill/02-preis-chart.png',
  './assets/lernordner/patrick-nill/03-daily-profile.png',
  './assets/lernordner/patrick-nill/04-weekly-profile.png',
  './assets/lernordner/cvd/00-cover.svg',
  './assets/lernordner/cvd/01-delta-cvd.svg',
  './assets/lernordner/cvd/02-muster.svg',
  './assets/lernordner/cvd/03-long-val.svg',
  './assets/lernordner/vorwald/vorwald-monitor-1-kontext.png',
  './assets/lernordner/vorwald/vorwald-monitor-2-footprint.png',
  './assets/lernordner/vorwald/vorwald-monitor-3-dom.png',
  './modules/basics-data.js?v=1',
  './modules/basics.js?v=2',
  './modules/learn-reset.js?v=1',
  './modules/boost.js?v=3',
  './modules/library.js?v=2',
  './assets/pdfs/Chris_Orderflow_Masterguide_A4.pdf',
  './assets/pdfs/Tom_Vorwald_PbD_Konzept_A4.pdf',
  './assets/pdfs/Chrova_CVD_Anfaenger_Guide_A4.pdf',
  './assets/pdfs/Market_Profile_von_Null_weg_A4.pdf',
  './assets/pdfs/Trade_Story_2026-12-02_Long_MNQ.pdf',
  './assets/pdfjs/pdf.min.mjs',
  './assets/pdfjs/pdf.worker.min.mjs',
  './assets/pdfjs/standard_fonts/LiberationSans-Regular.ttf',
  './assets/pdfjs/standard_fonts/LiberationSans-Bold.ttf',
  './assets/pdfjs/standard_fonts/LiberationSans-Italic.ttf',
  './assets/pdfjs/standard_fonts/LiberationSans-BoldItalic.ttf',
  './assets/pdfjs/wasm/openjpeg.wasm',
  './assets/pdfjs/wasm/qcms_bg.wasm',
  './modules/calendar.js?v=3',
  './modules/weekly.js?v=4',
  './modules/reminders.js?v=3',
  './modules/backup.js?v=14',
  './modules/pwa.js?v=4',
  './modules/bento.js?v=3',
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches
      .keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then(response => {
          const copy = response.clone();
          caches.open(CACHE).then(cache => cache.put('./index.html', copy));
          return response;
        })
        .catch(() => caches.match('./index.html')),
    );
    return;
  }

  if (request.destination === 'script' || request.destination === 'style') {
    event.respondWith(
      fetch(request)
        .then(response => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then(cache => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => caches.match(request)),
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(
      cached =>
        cached ||
        fetch(request).then(response => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then(cache => cache.put(request, copy));
          }
          return response;
        }),
    ),
  );
});

self.addEventListener('message', event => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('push', event => {
  let data = {};
  try {
    data = event.data?.json() || {};
  } catch (error) {
    console.warn('Invalid push payload', error);
  }
  event.waitUntil(
    self.registration.showNotification(data.title || 'Chrova Erinnerung', {
      body: data.body || 'Chrova erinnert dich.',
      icon: './icons/chrova-192.png',
      badge: './icons/chrova-192.png',
      tag: data.tag || 'cprb-reminder',
      data: { url: data.url || './' },
    }),
  );
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || './', self.registration.scope).href;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(async windows => {
      const appWindow = windows.find(client => client.url.startsWith(self.registration.scope));
      if (appWindow) {
        if ('navigate' in appWindow) await appWindow.navigate(target);
        return appWindow.focus();
      }
      return self.clients.openWindow(target);
    }),
  );
});

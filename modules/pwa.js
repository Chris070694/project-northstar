let deferredInstallPrompt = null;
const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
const isStandalone =
  window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;

function openInstallGuide() {
  $('#installGuide')?.classList.add('show');
  document.body.classList.add('sheet-open');
}
function closeInstallGuide() {
  $('#installGuide')?.classList.remove('show');
  document.body.classList.remove('sheet-open');
}

// Hinweis "Als App installieren": nie in der installierten App, und weg, sobald man ihn wegklickt.
const INSTALL_DISMISSED_KEY = 'cprb-install-dismissed';

function installNoticeDismissed() {
  try {
    return localStorage.getItem(INSTALL_DISMISSED_KEY) === '1';
  } catch {
    return false;
  }
}

function showInstallNotice() {
  if (isStandalone || installNoticeDismissed()) return;
  $('#pwaNotice')?.classList.add('show');
}

function dismissInstallNotice() {
  try {
    localStorage.setItem(INSTALL_DISMISSED_KEY, '1');
  } catch {
    /* privater Modus: dann nur fuer diese Sitzung weg */
  }
  $('#pwaNotice')?.classList.remove('show');
}

if (isIos) showInstallNotice();

window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  deferredInstallPrompt = event;
  showInstallNotice();
});

$('#installBtn')?.addEventListener('click', async () => {
  if (isIos) {
    openInstallGuide();
    return;
  }
  if (!deferredInstallPrompt) {
    alert(
      'Öffne das Browser-Menü und wähle „App installieren“ oder „Zum Startbildschirm hinzufügen“.',
    );
    return;
  }
  deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null;
});

window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  dismissInstallNotice();
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeInstallGuide();
});

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  let refreshingForUpdate = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (refreshingForUpdate) return;
    refreshingForUpdate = true;
    location.reload();
  });
  window.addEventListener('load', () =>
    navigator.serviceWorker
      .register('./sw.js?v=3', { updateViaCache: 'none' })
      .then(registration => registration.update())
      .catch(console.error),
  );
}

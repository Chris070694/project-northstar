const $ = s => document.querySelector(s),
  $$ = s => [...document.querySelectorAll(s)];
const money = v =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(v) || 0);
let sb,
  currentUser = null,
  currentProfile = null,
  enteredUserId = null,
  trades = [],
  focus = null,
  goals = [];

/* Fortschritt und Vorlieben haengen am Konto, nicht am Geraet.
   Geraete-Schluessel (Theme-Blitz vor dem Login, News-Cache, Install-Hinweis)
   bleiben ohne Namensraum. Bestehende Schluessel von Chris wandern einmalig
   auf sein Konto, sobald er als Admin angemeldet ist. */
const CHROVA_LEGACY_KEYS = [
  'cprb-orderflow-progress',
  'cprb-lernordner-progress',
  'cprb-library-progress',
  'cprb-market-profile-checks',
  'cprb-megaquiz-progress',
  'northstar-fitness-week-goal',
  'northstar-quote-versatz',
  'northstar-today-overview',
  'chris-trader-dna-replay-v1',
  'chris-trader-dna-50k-check-v1',
  'chrova-intentio-gate',
  'cprb-diary-finger',
  'northstar-theme',
];
const CHROVA_LEGACY_PREFIXES = ['northstar-rest-'];
const CHROVA_LEGACY_OWNER_KEY = 'chrova-legacy-storage-owner';

function chrovaStorageKey(base) {
  const id = typeof currentUser !== 'undefined' && currentUser && currentUser.id;
  return id ? `${base}::${id}` : base;
}

function chrovaLegacyOwnerId() {
  try {
    return localStorage.getItem(CHROVA_LEGACY_OWNER_KEY);
  } catch (error) {
    return null;
  }
}

function chrovaLegacyStorageOpen() {
  const id = currentUser && currentUser.id;
  if (!id) return false;
  const claimed = chrovaLegacyOwnerId();
  if (claimed) return claimed === id;
  return Boolean(currentProfile && (currentProfile.is_admin || currentProfile.legacy));
}

function chrovaReadStorage(base) {
  try {
    const scoped = localStorage.getItem(chrovaStorageKey(base));
    if (scoped !== null) return scoped;
    if (!currentUser || !currentUser.id) return localStorage.getItem(base);
    if (!chrovaLegacyStorageOpen()) return null;
    return localStorage.getItem(base);
  } catch (error) {
    return null;
  }
}

function chrovaWriteStorage(base, value) {
  try {
    localStorage.setItem(chrovaStorageKey(base), value);
  } catch (error) {
    /* Privates Fenster: der Wert gilt nur fuer diese Sitzung. */
  }
}

function chrovaRemoveStorage(base) {
  try {
    localStorage.removeItem(chrovaStorageKey(base));
  } catch (error) {
    /* egal */
  }
}

function chrovaOwnRows(query) {
  if (!query || typeof query.eq !== 'function') return query;
  if (!currentUser || !currentUser.id) return query;
  return query.eq('user_id', currentUser.id);
}

function chrovaMigrateLegacyStorage() {
  if (!currentUser || !currentUser.id || !chrovaLegacyStorageOpen()) return;
  if (chrovaLegacyOwnerId() === currentUser.id) return;
  const copy = base => {
    const scoped = chrovaStorageKey(base);
    if (scoped === base) return;
    try {
      if (localStorage.getItem(scoped) !== null) return;
      const legacy = localStorage.getItem(base);
      if (legacy !== null) localStorage.setItem(scoped, legacy);
    } catch (error) {
      /* ohne Speicher bleibt der Stand in der Sitzung */
    }
  };
  CHROVA_LEGACY_KEYS.forEach(copy);
  try {
    const dynamic = [];
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i) || '';
      if (key.includes('::')) continue;
      if (CHROVA_LEGACY_PREFIXES.some(prefix => key.startsWith(prefix))) dynamic.push(key);
    }
    dynamic.forEach(copy);
  } catch (error) {
    /* length kann in seltenen Speichern werfen */
  }
  try {
    localStorage.setItem(CHROVA_LEGACY_OWNER_KEY, currentUser.id);
  } catch (error) {
    /* Die Kopie liegt trotzdem, der Claim kommt beim naechsten Mal. */
  }
}

function isMissingSchemaError(error) {
  const message =
    `${error?.code || ''} ${error?.message || ''} ${error?.details || ''}`.toLowerCase();
  return (
    message.includes('42p01') ||
    message.includes('42883') ||
    message.includes('pgrst202') ||
    message.includes('pgrst205') ||
    /does not exist|schema cache|could not find the function|not find/.test(message)
  );
}
const mobilePrimaryPages = new Set(['today', 'trading', 'fitness']);
/* Unterseiten des Trading-Tabs: der Tab bleibt auf dem Handy markiert. */
const mobileTradingPages = new Set(['marketprofile']);
const mobileWissenPages = new Set([
  'library',
  'notes',
  'academy',
  'lernordner',
  'megaquiz',
  'orderflow',
  'fabio',
  'footprint',
  'intentios',
  'vorwald',
  'traderdna',
  'basics',
  'learnpath',
]);
const MOBILE_SHEETS = {
  wissen: { sheet: '#mobileWissenSheet', button: '#mobileWissenButton' },
  ich: { sheet: '#mobileMoreSheet', button: '#mobileMoreButton' },
};
function closeMobileSheet() {
  Object.values(MOBILE_SHEETS).forEach(entry => {
    $(entry.sheet)?.classList.remove('show');
    $(entry.button)?.setAttribute('aria-expanded', 'false');
  });
  document.body.classList.remove('sheet-open');
}
function openMobileSheet(name) {
  const entry = MOBILE_SHEETS[name];
  if (!entry) return;
  closeMobileSheet();
  /* Die gerade offene Seite im Menü markieren */
  const activePage = $('.page.active')?.id;
  $$(`${entry.sheet} .mobile-more-grid button`).forEach(button =>
    button.classList.toggle('is-current', button.dataset.page === activePage),
  );
  $(entry.sheet)?.classList.add('show');
  $(entry.button)?.setAttribute('aria-expanded', 'true');
  const scroller = $(`${entry.sheet} .mobile-sheet-scroll`);
  if (scroller) scroller.scrollTop = 0;
  document.body.classList.add('sheet-open');
}
/* Alte Namen bleiben gültig, damit vorhandene Aufrufe weiter funktionieren. */
function openMobileMore() {
  openMobileSheet('ich');
}
function closeMobileMore() {
  closeMobileSheet();
}
function updateNavigation(id) {
  $$('.nav,.mobile-nav-btn[data-page]').forEach(item =>
    item.classList.toggle('active', item.dataset.page === id),
  );
  const inTrading = mobileTradingPages.has(id);
  if (inTrading) $('.mobile-nav-btn[data-page="trading"]')?.classList.add('active');
  const inWissen = mobileWissenPages.has(id);
  $('#mobileWissenButton')?.classList.toggle('active', inWissen);
  $('#mobileMoreButton')?.classList.toggle(
    'active',
    !mobilePrimaryPages.has(id) && !inWissen && !inTrading,
  );
}
function showPage(id) {
  if (id === 'focus') id = 'tasks';
  /* Dashboard ist in "Heute" aufgegangen. Alte Links und gespeicherte
     ?page=home-Adressen sollen trotzdem irgendwo landen. */
  if (id === 'home') id = 'today';
  if (
    typeof chrovaPageAllowed === 'function' &&
    id !== 'today' &&
    id !== 'account' &&
    !chrovaPageAllowed(id)
  ) {
    id = 'today';
  }
  const target = $('#' + id);
  if (!target?.classList.contains('page')) return;
  const previous = $('.page.active')?.id;
  const swap = () => {
    $$('.page').forEach(page => page.classList.remove('active'));
    target.classList.add('active');
    if (id === 'today') renderToday();
    if (id === 'learnpath' && typeof renderLearnPath === 'function') renderLearnPath();
    if (id === 'account' && typeof renderChrovaPrefsCard === 'function') renderChrovaPrefsCard();
    if (typeof learnPathNoteVisit === 'function') learnPathNoteVisit(id);
    if (typeof learnPathSyncLockBanner === 'function') learnPathSyncLockBanner(id);
    /* Hell/Dunkel und Akzentfarbe der Seite (home.js + design.js). */
    if (typeof homeSyncTheme === 'function') homeSyncTheme(id);
    if (id === 'fitness' && typeof onFitnessPageOpen === 'function') onFitnessPageOpen();
    if (typeof motionAfterPage === 'function') motionAfterPage();
  };
  if (typeof motionSwapPage === 'function') motionSwapPage(previous, id, swap);
  else swap();
  updateNavigation(id);
  if (typeof traderDnaOnPage === 'function') traderDnaOnPage(id);
  closeMobileSheet();
  const url = new URL(location.href);
  id === 'today' ? url.searchParams.delete('page') : url.searchParams.set('page', id);
  history.replaceState(null, '', url);
  window.scrollTo({ top: 0, left: 0 });
}
$$('[data-page]').forEach(button =>
  button.addEventListener('click', () => showPage(button.dataset.page)),
);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeMobileSheet();
});
function deutschAuthFehler(message) {
  const text = String(message || '');
  if (/invalid login|invalid credentials/i.test(text)) return 'E-Mail oder Passwort stimmt nicht.';
  if (/already registered|already been registered/i.test(text))
    return 'Diese E-Mail ist schon registriert. Bitte anmelden.';
  if (/einladung|invite/i.test(text))
    return 'Dieser Einladungs-Code ist ungültig oder schon benutzt.';
  if (/password/i.test(text) && /short|least|6/i.test(text))
    return 'Das Passwort braucht mindestens 6 Zeichen.';
  if (/email/i.test(text) && /invalid/i.test(text)) return 'Bitte eine gültige E-Mail eingeben.';
  return text || 'Das hat nicht geklappt.';
}

function setAuthMessage(text) {
  const msg = $('#authMsg');
  if (msg) msg.textContent = text || '';
}

async function login() {
  const email = $('#email')?.value?.trim() || '';
  const password = $('#password')?.value || '';
  if (!email || !password) {
    setAuthMessage('Bitte E-Mail und Passwort eingeben.');
    return;
  }
  const { error } = await sb.auth.signInWithPassword({ email, password });
  setAuthMessage(error ? deutschAuthFehler(error.message) : '');
}

async function logout() {
  resetSessionMemory();
  enteredUserId = null;
  currentUser = null;
  try {
    await sb.auth.signOut();
  } catch (error) {
    console.error(error);
  }
  showAuth();
}

async function switchAccount() {
  await logout();
  if (typeof setAuthMode === 'function') setAuthMode('login');
  setAuthMessage(
    'Abgemeldet. Mit einem anderen Konto anmelden oder einen Einladungs-Code verwenden.',
  );
}

/* Ein Name kommt nur aus dem geladenen Profil. Bis dahin (App-Start, Login) und
   ohne eingetragenen Namen bleibt er leer, die Begruessung ist dann neutral.
   Hier nie einen festen Namen einsetzen: er blitzt sonst bei jedem Nutzer auf. */
function accountDisplayName() {
  return String(currentProfile?.display_name || '').trim();
}

function showAccountIdentity() {
  const name = accountDisplayName();
  const email = currentUser?.email || '';
  const who = $('#who');
  if (who) who.textContent = name || email || 'Angemeldet';
  const mail = $('#whoEmail');
  if (mail) mail.textContent = email;
  const avatar = $('#whoAvatar');
  if (avatar) {
    const source = (name || email).trim();
    avatar.textContent = source.slice(0, 1).toUpperCase();
  }
  $('#inviteAdmin')?.classList.toggle('hide', !currentProfile?.is_admin);
  if (typeof renderChrovaPrefsCard === 'function') renderChrovaPrefsCard();
}

function showApp() {
  document.body.classList.add('boot-session');
  $('#auth').classList.add('hide');
  $('#app').classList.remove('hide');
  showAccountIdentity();
  const requestedPage = new URLSearchParams(location.search).get('page');
  if (requestedPage) showPage(requestedPage);
  else if (typeof paintAppShell === 'function') paintAppShell();
  else if (typeof renderToday === 'function') renderToday();
}
function showAuth() {
  document.body.classList.remove('boot-session');
  $('#app').classList.add('hide');
  $('#auth').classList.remove('hide');
  if ($('#password')) $('#password').value = '';
}

async function loadCurrentProfile() {
  if (!sb || !currentUser) return null;
  const { data, error } = await sb.rpc('ensure_profile');
  if (error) {
    if (isMissingSchemaError(error)) {
      return {
        user_id: currentUser.id,
        display_name: '',
        email: currentUser.email || '',
        is_admin: true,
        approved: true,
        legacy: true,
      };
    }
    console.error(error);
    return null;
  }
  const row = Array.isArray(data) ? data[0] : data;
  return row && row.user_id ? row : null;
}

function reloadUserLocalProgress() {
  if (typeof lernordnerReadProgress === 'function' && typeof lernordnerProgress !== 'undefined')
    lernordnerProgress = lernordnerReadProgress();
  if (typeof megaquizReadProgress === 'function' && typeof megaquizProgress !== 'undefined')
    megaquizProgress = megaquizReadProgress();
  if (typeof loadMarketProfileChecks === 'function') loadMarketProfileChecks();
  if (typeof diaryLoadFinger === 'function') diaryLoadFinger();
  if (typeof traderDnaLoaded !== 'undefined') {
    traderDnaLoaded = false;
    traderDnaTrades = [];
    traderDnaPlanMemory = null;
  }
  if (typeof traderDnaResetPersonal === 'function') traderDnaResetPersonal();
  if (typeof homeSyncTheme === 'function') homeSyncTheme();
  if (typeof chrovaLoadPrefs === 'function') chrovaLoadPrefs();
  if (typeof learnPathLoad === 'function') learnPathLoad();
  if (typeof homeLayoutLoad === 'function') homeLayoutLoad();
  if (typeof renderMarketProfile === 'function') {
    try {
      renderMarketProfile();
    } catch (error) {
      console.warn('Market Profile', error);
    }
  }
}

function resetSessionMemory() {
  try {
    if (typeof homeTimer !== 'undefined' && homeTimer) {
      clearInterval(homeTimer);
      homeTimer = null;
    }
  } catch (error) {
    /* Timer gab es noch nicht. */
  }
  try {
    if (typeof workTicker !== 'undefined' && workTicker) {
      clearInterval(workTicker);
      workTicker = null;
    }
  } catch (error) {
    /* egal */
  }
  try {
    if (typeof restTimerInterval !== 'undefined' && restTimerInterval) {
      clearInterval(restTimerInterval);
      restTimerInterval = null;
    }
    if (typeof restTimerTimeout !== 'undefined' && restTimerTimeout) {
      clearTimeout(restTimerTimeout);
      restTimerTimeout = null;
    }
  } catch (error) {
    /* egal */
  }
  try {
    if (typeof roadmapSaveTimer !== 'undefined' && roadmapSaveTimer) {
      clearTimeout(roadmapSaveTimer);
      roadmapSaveTimer = null;
    }
  } catch (error) {
    /* egal */
  }
  try {
    if (typeof diarySaveTimer !== 'undefined' && diarySaveTimer) {
      clearTimeout(diarySaveTimer);
      diarySaveTimer = null;
    }
  } catch (error) {
    /* egal */
  }

  currentProfile = null;
  if (typeof chrovaResetPrefsMemory === 'function') chrovaResetPrefsMemory();
  if (typeof learnPathResetMemory === 'function') learnPathResetMemory();
  if (typeof homeLayoutResetMemory === 'function') homeLayoutResetMemory();
  if (typeof riskToolsResetMemory === 'function') riskToolsResetMemory();
  if (typeof traderTypeResetMemory === 'function') traderTypeResetMemory();
  trades = [];
  focus = null;
  goals = [];
  if (typeof dailyTasks !== 'undefined') dailyTasks = [];
  if (typeof recurringTasks !== 'undefined') recurringTasks = [];
  if (typeof academyNotes !== 'undefined') academyNotes = [];
  if (typeof calendarEvents !== 'undefined') calendarEvents = [];
  if (typeof workEntries !== 'undefined') workEntries = [];
  if (typeof workTargets !== 'undefined') workTargets = {};
  if (typeof orderflowProgress !== 'undefined') orderflowProgress = { read: {}, answers: {} };
  if (typeof orderflowQuiz !== 'undefined') orderflowQuiz = null;
  if (typeof orderflowView !== 'undefined') orderflowView = { mode: 'overview' };
  if (typeof fundedAccounts !== 'undefined') fundedAccounts = [];
  if (typeof fundedPhases !== 'undefined') fundedPhases = [];
  if (typeof fundedPayouts !== 'undefined') fundedPayouts = [];
  if (typeof fundedSelectedAccountId !== 'undefined') fundedSelectedAccountId = null;
  if (typeof tradingSettings !== 'undefined') tradingSettings = {};
  if (typeof editingTradeId !== 'undefined') editingTradeId = null;
  if (typeof habits !== 'undefined') habits = [];
  if (typeof habitEntries !== 'undefined') habitEntries = [];
  if (typeof gymBagItems !== 'undefined') gymBagItems = [];
  if (typeof notes !== 'undefined') notes = [];
  if (typeof diaryPages !== 'undefined') diaryPages = [];
  if (typeof diaryDoc !== 'undefined') diaryDoc = null;
  if (typeof diaryFingerDraws !== 'undefined') diaryFingerDraws = true;
  if (typeof libraryBooks !== 'undefined') libraryBooks = [];
  if (typeof activeLibraryBook !== 'undefined') activeLibraryBook = null;
  if (typeof fitnessPlans !== 'undefined') fitnessPlans = [];
  if (typeof fitnessPlanExercises !== 'undefined') fitnessPlanExercises = [];
  if (typeof fitnessSessions !== 'undefined') fitnessSessions = [];
  if (typeof fitnessSessionExercises !== 'undefined') fitnessSessionExercises = [];
  if (typeof fitnessSetLogs !== 'undefined') fitnessSetLogs = [];
  if (typeof legacyExercises !== 'undefined') legacyExercises = [];
  if (typeof activeFitnessSession !== 'undefined') activeFitnessSession = null;
  if (typeof selectedFitnessPlanId !== 'undefined') selectedFitnessPlanId = null;
  if (typeof weeklyReview !== 'undefined') weeklyReview = null;
  if (typeof weeklyTasks !== 'undefined') weeklyTasks = [];
  if (typeof roadmapState !== 'undefined') roadmapState = { tasks: {} };
  if (typeof hydrationAmountMl !== 'undefined') hydrationAmountMl = 0;
  if (typeof reminderSettings !== 'undefined') reminderSettings = null;
  if (typeof pushSubscription !== 'undefined') pushSubscription = null;
  if (typeof fitnessProgressRows !== 'undefined') fitnessProgressRows = [];
  if (typeof lernordnerProgress !== 'undefined') lernordnerProgress = { read: {} };
  if (typeof lernordnerView !== 'undefined') lernordnerView = { mode: 'overview' };
  if (typeof megaquizProgress !== 'undefined')
    megaquizProgress = { ratings: {}, drafts: {}, prefs: { shuffle: false } };
  if (typeof megaquizView !== 'undefined')
    megaquizView = {
      mode: 'home',
      filter: 'all',
      shuffle: false,
      ids: [],
      pos: 0,
      revealed: false,
      skipped: false,
      hintOpen: false,
    };
  if (typeof marketProfileChecks !== 'undefined') marketProfileChecks = {};
  if (typeof marketProfileTree !== 'undefined') marketProfileTree = { open: '', back: '' };
  if (typeof traderDnaLoaded !== 'undefined') {
    traderDnaLoaded = false;
    traderDnaTrades = [];
    traderDnaPlanMemory = null;
    traderDnaConfirmClear = false;
  }
  if (typeof traderDnaResetPersonal === 'function') traderDnaResetPersonal();
  if (typeof fabioQuiz !== 'undefined') fabioQuiz = null;
  if (typeof fabioView !== 'undefined') fabioView = { mode: 'overview' };
  if (typeof footprintQuiz !== 'undefined') footprintQuiz = null;
  if (typeof footprintTrainer !== 'undefined') footprintTrainer = null;
  if (typeof footprintView !== 'undefined') footprintView = { mode: 'overview' };
  if (typeof intentiosQuiz !== 'undefined') intentiosQuiz = null;
  if (typeof intentiosView !== 'undefined') intentiosView = { mode: 'overview' };
  if (typeof vorwaldQuiz !== 'undefined') vorwaldQuiz = null;
  if (typeof vorwaldDna !== 'undefined') vorwaldDna = null;
  if (typeof vorwaldView !== 'undefined') vorwaldView = { mode: 'overview', tab: 'book' };
  if (typeof basicsQuiz !== 'undefined') basicsQuiz = null;
  if (typeof basicsView !== 'undefined') basicsView = { mode: 'overview' };
  if (typeof newsEvents !== 'undefined') newsEvents = [];
}
async function signedUrl(path) {
  if (!path) return '';
  const { data } = await sb.storage.from('northstar-media').createSignedUrl(path, 3600);
  return data?.signedUrl || '';
}
async function uploadMedia(file) {
  if (!file) return null;
  const ext = file.name.split('.').pop().toLowerCase(),
    path = `${currentUser.id}/vision/${crypto.randomUUID()}.${ext}`;
  const { error } = await sb.storage.from('northstar-media').upload(path, file);
  if (error) throw error;
  return path;
}

function escapeHtml(value) {
  return String(value ?? '').replace(
    /[&<>"']/g,
    ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' })[ch],
  );
}
async function uploadMediaToFolder(file, folder) {
  if (!file) return null;
  const ext = file.name.split('.').pop().toLowerCase();
  const path = `${currentUser.id}/${folder}/${crypto.randomUUID()}.${ext}`;
  const { error } = await sb.storage.from('northstar-media').upload(path, file);
  if (error) throw error;
  return path;
}

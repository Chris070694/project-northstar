const $ = s => document.querySelector(s),
  $$ = s => [...document.querySelectorAll(s)];
const money = v =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(v) || 0);
let sb,
  currentUser = null,
  trades = [],
  focus = null,
  goals = [];
const mobilePrimaryPages = new Set(['today', 'trading', 'fitness']);
/* Unterseiten des Trading-Tabs: der Tab bleibt auf dem Handy markiert. */
const mobileTradingPages = new Set(['marketprofile']);
const mobileWissenPages = new Set([
  'library',
  'notes',
  'academy',
  'orderflow',
  'fabio',
  'footprint',
  'intentios',
  'vorwald',
  'traderdna',
  'basics',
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
  const target = $('#' + id);
  if (!target?.classList.contains('page')) return;
  const previous = $('.page.active')?.id;
  const swap = () => {
    $$('.page').forEach(page => page.classList.remove('active'));
    target.classList.add('active');
    if (id === 'today') renderToday();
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
/* Persönliche Browser-Daten. Der Schlüssel ohne Nutzer-ID bleibt nur als
   Altbestand liegen, bis das Besitzer-Konto ihn einmal übernommen hat. */
const USER_LOCAL_BASE_KEYS = [
  'chris-trader-dna-replay-v1',
  'chris-trader-dna-50k-check-v1',
  'cprb-market-profile-checks',
  'cprb-orderflow-progress',
  'northstar-quote-versatz',
  'northstar-fitness-week-goal',
  'cprb-diary-finger',
  'chrova-intentio-gate',
];

function userScopedKey(base) {
  const id = typeof currentUser !== 'undefined' && currentUser && currentUser.id;
  return id ? String(base) + '::' + id : String(base);
}

function migrateUserLocalStorage() {
  if (!currentUser?.id) return;
  if (typeof accountIsOwner !== 'undefined' && accountIsOwner === false) return;
  const own = accountIsOwner === true;
  const copy = base => {
    const scoped = base + '::' + currentUser.id;
    try {
      if (localStorage.getItem(scoped) == null) {
        const legacy = localStorage.getItem(base);
        if (legacy != null) localStorage.setItem(scoped, legacy);
      }
      if (own) localStorage.removeItem(base);
    } catch (err) {
      /* Privater Modus: dann gibt es nichts zu übernehmen. */
    }
  };
  USER_LOCAL_BASE_KEYS.forEach(copy);
  try {
    const keys = [];
    for (let i = 0; i < localStorage.length; i += 1) keys.push(localStorage.key(i));
    keys.forEach(key => {
      if (!key || key.indexOf('northstar-rest-') !== 0 || key.indexOf('::') !== -1) return;
      copy(key);
    });
  } catch (err) {
    /* length/key fehlt in manchen Tests und im privaten Modus. */
  }
}

let authPasswordGate = false;

function authCallbackType() {
  try {
    const hash = new URLSearchParams(String(location.hash || '').replace(/^#/, ''));
    const query = new URLSearchParams(location.search || '');
    return String(hash.get('type') || query.get('type') || '').toLowerCase();
  } catch (err) {
    return '';
  }
}

function authNeedsNewPassword() {
  const type = authCallbackType();
  return type === 'recovery' || type === 'invite';
}

function authErrorText(error) {
  const msg = String(error?.message || '');
  if (/invalid login credentials/i.test(msg)) return 'E-Mail oder Passwort stimmt nicht.';
  if (/already registered|already been registered/i.test(msg)) {
    return 'Für diese E-Mail gibt es schon ein Konto. Melde dich an oder setze das Passwort zurück.';
  }
  if (/Einladungscode/i.test(msg)) return msg;
  if (/database error saving new user/i.test(msg)) {
    return 'Das Konto konnte nicht angelegt werden. Meist ist der Einladungscode falsch, abgelaufen oder schon benutzt.';
  }
  if (/password/i.test(msg) && /weak|short|least/i.test(msg)) {
    return 'Das Passwort ist zu kurz. Mindestens 6 Zeichen.';
  }
  return msg || 'Das hat nicht geklappt.';
}

function showAuthMode(mode) {
  const login = mode === 'login';
  const signup = mode === 'signup';
  const forgot = mode === 'forgot';
  const password = mode === 'password';
  const show = (id, on) => $(id)?.classList.toggle('hide', !on);
  show('#authNameLabel', signup || password);
  show('#displayName', signup || password);
  show('#authEmailLabel', !password);
  show('#email', !password);
  show('#authPasswordLabel', true);
  show('#password', true);
  show('#authPassword2Label', signup || password);
  show('#password2', signup || password);
  show('#authInviteLabel', signup);
  show('#inviteCode', signup);
  show('#authSignupLink', login);
  show('#authForgotLink', login);
  show('#authBackLink', signup || forgot);
  const lead = $('#authLead');
  const submit = $('#authSubmit');
  const passwordLabel = $('#authPasswordLabel');
  if (lead) {
    lead.textContent = password
      ? 'Leg ein Passwort fest. Danach bist du angemeldet.'
      : forgot
        ? 'Wir schicken einen Link zum Zurücksetzen.'
        : signup
          ? 'Mit Einladungscode. Deine Daten sieht niemand sonst.'
          : 'Dein persönliches Operating System.';
  }
  if (passwordLabel) passwordLabel.textContent = password || signup ? 'Neues Passwort' : 'Passwort';
  const passwordInput = $('#password');
  if (passwordInput) passwordInput.autocomplete = login ? 'current-password' : 'new-password';
  if (submit) {
    submit.textContent = password
      ? 'Passwort speichern'
      : forgot
        ? 'Link schicken'
        : signup
          ? 'Konto erstellen'
          : 'Anmelden';
  }
  const msg = $('#authMsg');
  if (msg) msg.textContent = '';
  document.body.dataset.authMode = mode;
}

function clearAuthRedirect() {
  try {
    const url = new URL(location.href);
    url.hash = '';
    url.searchParams.delete('type');
    url.searchParams.delete('code');
    url.searchParams.delete('error');
    url.searchParams.delete('error_description');
    history.replaceState(null, '', url.pathname + url.search);
  } catch (err) {
    /* file:// hat manchmal keine brauchbare URL. */
  }
}

async function login() {
  const email = $('#email')?.value?.trim() || '';
  const password = $('#password')?.value || '';
  if (!email || !password) {
    $('#authMsg').textContent = 'E-Mail und Passwort eintragen.';
    return;
  }
  const { error } = await sb.auth.signInWithPassword({ email, password });
  $('#authMsg').textContent = error ? authErrorText(error) : '';
}

async function signup() {
  const name = $('#displayName')?.value?.trim() || '';
  const email = $('#email')?.value?.trim() || '';
  const password = $('#password')?.value || '';
  const again = $('#password2')?.value || '';
  const code = ($('#inviteCode')?.value || '').trim();
  if (!name) {
    $('#authMsg').textContent = 'Wie sollen wir dich nennen?';
    return;
  }
  if (!email || !password) {
    $('#authMsg').textContent = 'E-Mail und Passwort eintragen.';
    return;
  }
  if (password.length < 6) {
    $('#authMsg').textContent = 'Das Passwort braucht mindestens 6 Zeichen.';
    return;
  }
  if (password !== again) {
    $('#authMsg').textContent = 'Die beiden Passwörter sind nicht gleich.';
    return;
  }
  if (!code) {
    $('#authMsg').textContent = 'Trag den Einladungscode ein, den du bekommen hast.';
    return;
  }
  const { data, error } = await sb.auth.signUp({
    email,
    password,
    options: {
      data: { display_name: name.slice(0, 40), invite_code: code },
      emailRedirectTo: location.origin + location.pathname,
    },
  });
  if (error) {
    $('#authMsg').textContent = authErrorText(error);
    return;
  }
  if (!data?.session) {
    showAuthMode('login');
    $('#authMsg').textContent =
      'Schau in dein Postfach und bestätige die E-Mail. Danach kannst du dich anmelden.';
  }
}

async function requestPasswordReset() {
  const email = $('#email')?.value?.trim() || '';
  if (!email) {
    $('#authMsg').textContent = 'Trag die E-Mail deines Kontos ein.';
    return;
  }
  const { error } = await sb.auth.resetPasswordForEmail(email, {
    redirectTo: location.origin + location.pathname,
  });
  $('#authMsg').textContent = error
    ? authErrorText(error)
    : 'Wenn ein Konto mit dieser E-Mail existiert, ist der Link unterwegs. Öffne ihn auf diesem Gerät.';
}

async function saveNewPassword() {
  const name = $('#displayName')?.value?.trim() || '';
  const password = $('#password')?.value || '';
  const again = $('#password2')?.value || '';
  if (password.length < 6) {
    $('#authMsg').textContent = 'Das Passwort braucht mindestens 6 Zeichen.';
    return;
  }
  if (password !== again) {
    $('#authMsg').textContent = 'Die beiden Passwörter sind nicht gleich.';
    return;
  }
  const payload = { password };
  if (name) payload.data = { display_name: name.slice(0, 40) };
  const { error } = await sb.auth.updateUser(payload);
  if (error) {
    $('#authMsg').textContent = authErrorText(error);
    return;
  }
  if (name && currentUser?.id) {
    const updated = await sb
      .from('profiles')
      .update({ display_name: name.slice(0, 40) })
      .eq('user_id', currentUser.id);
    if (
      updated.error &&
      typeof isMissingPublicTable === 'function' &&
      !isMissingPublicTable(updated.error)
    ) {
      console.error(updated.error);
    }
    accountDisplayName = name.slice(0, 40);
  }
  authPasswordGate = false;
  clearAuthRedirect();
  if (typeof enterApp === 'function') await enterApp();
}

async function submitAuth() {
  const mode = document.body.dataset.authMode || 'login';
  if (mode === 'signup') return signup();
  if (mode === 'forgot') return requestPasswordReset();
  if (mode === 'password') return saveNewPassword();
  return login();
}

async function logout() {
  authPasswordGate = false;
  accountDisplayName = '';
  accountIsOwner = null;
  if (typeof appReady !== 'undefined') appReady = false;
  await sb.auth.signOut();
  showAuthMode('login');
}

function showApp() {
  $('#auth').classList.add('hide');
  $('#app').classList.remove('hide');
  if ($('#who')) $('#who').textContent = currentUser.email;
  if (typeof renderAccountPanel === 'function') renderAccountPanel();
  const requestedPage = new URLSearchParams(location.search).get('page');
  if (requestedPage) showPage(requestedPage);
}

function showAuth() {
  $('#app').classList.add('hide');
  $('#auth').classList.remove('hide');
  if (authPasswordGate) showAuthMode('password');
}

function isMissingPublicTable(error) {
  const message =
    `${error?.code || ''} ${error?.message || ''} ${error?.details || ''}`.toLowerCase();
  return (
    message.includes('42p01') ||
    message.includes('pgrst205') ||
    /does not exist|schema cache|could not find the table/.test(message)
  );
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

/* Personalisierung: Level, aktive Bereiche, Erst-Login-Onboarding.
   Alles haengt am Konto (localStorage mit User-ID, optional profiles-Spalten).
   Admin und das bisherige Einzelkonto bleiben Profi mit allen Bereichen. */

const CHROVA_PREFS_KEY = 'chrova-prefs';
const CHROVA_AREAS = ['trading', 'body', 'focus'];
const CHROVA_LEVELS = ['anfaenger', 'fortgeschritten', 'profi'];
const CHROVA_PAGE_AREA = {
  trading: 'trading',
  marketprofile: 'trading',
  academy: 'trading',
  lernordner: 'trading',
  megaquiz: 'trading',
  basics: 'trading',
  orderflow: 'trading',
  fabio: 'trading',
  footprint: 'trading',
  intentios: 'trading',
  vorwald: 'trading',
  traderdna: 'trading',
  library: 'trading',
  notes: 'trading',
  learnpath: 'trading',
  fitness: 'body',
  goals: 'focus',
  tasks: 'focus',
  weekly: 'focus',
  reminders: 'focus',
  diary: 'focus',
  calendar: 'focus',
};
const CHROVA_LEARN_PAGES = new Set([
  'marketprofile',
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
  'library',
  'notes',
  'learnpath',
]);

let chrovaPrefs = null;
let chrovaPrefsRemote = true;
let chrovaPrefsSaveTimer = null;
let chrovaOnboardStep = 1;
let chrovaOnboardDraft = null;

function chrovaIsAdminAccount() {
  return Boolean(currentProfile && (currentProfile.is_admin || currentProfile.legacy));
}

function chrovaDefaultAreas(level) {
  if (level === 'profi') return ['trading', 'body', 'focus'];
  if (level === 'fortgeschritten') return ['trading', 'focus'];
  return ['trading'];
}

/* Vorlage "Alltag & Fitness": ohne Trading, dafuer Koerper und Fokus. Kein eigenes
   Level, sondern die vorhandenen Bereiche, deshalb braucht sie keine Migration. */
const CHROVA_EVERYDAY_AREAS = ['body', 'focus'];

function chrovaWithoutTrading(prefs = chrovaEffectivePrefs()) {
  return !prefs.areas.includes('trading');
}

function chrovaApplyEveryday() {
  if (chrovaIsAdminAccount()) return;
  chrovaSetPrefs({ level: 'anfaenger', areas: CHROVA_EVERYDAY_AREAS.slice() });
}

/* Wer aus der Alltags-Vorlage zum Trading wechselt, behaelt Fitness und Fokus. */
function chrovaPickLevel(level) {
  if (chrovaIsAdminAccount()) return;
  const current = chrovaEffectivePrefs();
  const areas = chrovaDefaultAreas(level);
  chrovaSetPrefs({
    level,
    areas: chrovaWithoutTrading(current) ? [...areas, ...current.areas] : areas,
  });
}

function chrovaNormalizeAreas(list, level) {
  const source = Array.isArray(list) ? list : chrovaDefaultAreas(level);
  const next = CHROVA_AREAS.filter(area => source.includes(area));
  return next.length ? next : chrovaDefaultAreas(level);
}

function chrovaNormalizeLevel(value) {
  return CHROVA_LEVELS.includes(value) ? value : 'anfaenger';
}

function isMissingPrefsSchema(error) {
  const message =
    `${error?.code || ''} ${error?.message || ''} ${error?.details || ''}`.toLowerCase();
  return (
    (typeof isMissingSchemaError === 'function' && isMissingSchemaError(error)) ||
    message.includes('42703') ||
    message.includes('pgrst204') ||
    /column .* does not exist|could not find the .* column/.test(message)
  );
}

function chrovaEmptyPrefs() {
  if (chrovaIsAdminAccount()) {
    return {
      level: 'profi',
      areas: ['trading', 'body', 'focus'],
      onboardingDone: true,
      unlockAll: true,
    };
  }
  return {
    level: 'anfaenger',
    areas: ['trading'],
    onboardingDone: false,
    unlockAll: false,
  };
}

function chrovaReadPrefsLocal() {
  try {
    const raw = JSON.parse(
      (typeof chrovaReadStorage === 'function'
        ? chrovaReadStorage(CHROVA_PREFS_KEY)
        : localStorage.getItem(CHROVA_PREFS_KEY)) || 'null',
    );
    if (!raw || typeof raw !== 'object') return null;
    const level = chrovaNormalizeLevel(raw.level);
    return {
      level,
      areas: chrovaNormalizeAreas(raw.areas, level),
      onboardingDone: Boolean(raw.onboardingDone),
      unlockAll: Boolean(raw.unlockAll),
    };
  } catch (error) {
    return null;
  }
}

function chrovaWritePrefsLocal(prefs) {
  try {
    const payload = JSON.stringify(prefs);
    if (typeof chrovaWriteStorage === 'function') chrovaWriteStorage(CHROVA_PREFS_KEY, payload);
    else localStorage.setItem(CHROVA_PREFS_KEY, payload);
  } catch (error) {
    /* Privates Fenster: gilt nur fuer diese Sitzung. */
  }
}

function chrovaPrefsFromProfile(profile) {
  if (!profile) return null;
  if (
    profile.experience_level == null &&
    profile.active_areas == null &&
    profile.onboarding_done == null &&
    profile.learn_unlock_all == null
  ) {
    return null;
  }
  const level = chrovaNormalizeLevel(profile.experience_level || 'anfaenger');
  return {
    level: profile.experience_level ? level : chrovaEmptyPrefs().level,
    areas: chrovaNormalizeAreas(profile.active_areas, profile.experience_level || level),
    onboardingDone: Boolean(profile.onboarding_done),
    unlockAll: Boolean(profile.learn_unlock_all),
  };
}

function chrovaEffectivePrefs() {
  const base = chrovaPrefs || chrovaReadPrefsLocal() || chrovaEmptyPrefs();
  if (chrovaIsAdminAccount()) {
    return {
      level: 'profi',
      areas: ['trading', 'body', 'focus'],
      onboardingDone: true,
      unlockAll: true,
    };
  }
  return {
    level: chrovaNormalizeLevel(base.level),
    areas: chrovaNormalizeAreas(base.areas, base.level),
    onboardingDone: Boolean(base.onboardingDone),
    unlockAll: Boolean(base.unlockAll) || base.level === 'profi',
  };
}

function chrovaAreaOn(area) {
  if (!area) return true;
  return chrovaEffectivePrefs().areas.includes(area);
}

function chrovaPageArea(page) {
  return CHROVA_PAGE_AREA[page] || null;
}

function chrovaPageAllowed(page) {
  const area = chrovaPageArea(page);
  if (!area) return true;
  return chrovaAreaOn(area);
}

function chrovaLearnPageVisible(page) {
  if (!chrovaPageAllowed(page)) return false;
  if (!CHROVA_LEARN_PAGES.has(page)) return true;
  if (typeof learnPathPageUnlocked === 'function') return learnPathPageUnlocked(page);
  return true;
}

async function chrovaSavePrefsRemote(prefs) {
  if (!sb || !currentUser || !chrovaPrefsRemote) return;
  const { error } = await sb
    .from('profiles')
    .update({
      experience_level: prefs.level,
      active_areas: prefs.areas,
      onboarding_done: prefs.onboardingDone,
      learn_unlock_all: prefs.unlockAll,
    })
    .eq('user_id', currentUser.id);
  if (error) {
    if (isMissingPrefsSchema(error)) {
      chrovaPrefsRemote = false;
      return;
    }
    console.error(error);
  }
}

function chrovaQueuePrefsSave() {
  if (chrovaPrefsSaveTimer) clearTimeout(chrovaPrefsSaveTimer);
  chrovaPrefsSaveTimer = setTimeout(() => {
    chrovaPrefsSaveTimer = null;
    chrovaSavePrefsRemote(chrovaEffectivePrefs());
  }, 250);
}

function chrovaSetPrefs(patch, persistRemote = true) {
  const current = chrovaEffectivePrefs();
  const level = chrovaNormalizeLevel(patch.level || current.level);
  const next = {
    level,
    areas: chrovaNormalizeAreas(patch.areas || current.areas, level),
    onboardingDone:
      patch.onboardingDone === undefined ? current.onboardingDone : Boolean(patch.onboardingDone),
    unlockAll: patch.unlockAll === undefined ? current.unlockAll : Boolean(patch.unlockAll),
  };
  if (chrovaIsAdminAccount()) {
    next.level = 'profi';
    next.areas = ['trading', 'body', 'focus'];
    next.onboardingDone = true;
    next.unlockAll = true;
  }
  chrovaPrefs = next;
  chrovaWritePrefsLocal(next);
  if (currentProfile) {
    currentProfile.experience_level = next.level;
    currentProfile.active_areas = next.areas;
    currentProfile.onboarding_done = next.onboardingDone;
    currentProfile.learn_unlock_all = next.unlockAll;
  }
  if (persistRemote) chrovaQueuePrefsSave();
  chrovaApplyPersonalization();
  /* Der Wochenrueckblick nennt Trading nur mit aktivem Trading-Bereich. */
  if (typeof renderWeeklyReview === 'function') {
    try {
      renderWeeklyReview();
    } catch (error) {
      console.warn('Wochenrückblick', error);
    }
  }
  return next;
}

function chrovaLoadPrefs() {
  chrovaPrefsRemote = true;
  const fromProfile = chrovaPrefsFromProfile(currentProfile);
  const fromLocal = chrovaReadPrefsLocal();
  if (chrovaIsAdminAccount()) {
    chrovaPrefs = chrovaEmptyPrefs();
    chrovaWritePrefsLocal(chrovaPrefs);
    if (fromProfile && (!fromProfile.onboardingDone || fromProfile.level !== 'profi')) {
      chrovaQueuePrefsSave();
    }
    return chrovaPrefs;
  }
  if (fromProfile && fromProfile.onboardingDone) chrovaPrefs = fromProfile;
  else if (fromLocal) chrovaPrefs = fromLocal;
  else if (fromProfile) chrovaPrefs = fromProfile;
  else chrovaPrefs = chrovaEmptyPrefs();
  chrovaWritePrefsLocal(chrovaPrefs);
  return chrovaPrefs;
}

function chrovaNeedsOnboarding() {
  if (!currentUser || !currentProfile?.approved) return false;
  if (chrovaIsAdminAccount()) return false;
  return !chrovaEffectivePrefs().onboardingDone;
}

function chrovaVisibleMobileTabs() {
  const tabs = ['today'];
  if (chrovaAreaOn('trading')) tabs.push('trading');
  if (chrovaAreaOn('body')) tabs.push('fitness');
  if (chrovaAreaOn('trading')) tabs.push('wissen');
  tabs.push('ich');
  return tabs;
}

function chrovaApplyAreaVisibility() {
  $$('[data-area]').forEach(node => {
    node.classList.toggle('chrova-area-off', !chrovaAreaOn(node.dataset.area));
  });
}

function chrovaApplyPersonalization() {
  const prefs = chrovaEffectivePrefs();
  document.body.dataset.chrovaLevel = prefs.level;
  CHROVA_AREAS.forEach(area => {
    document.body.classList.toggle(`chrova-area-${area}`, prefs.areas.includes(area));
    document.body.classList.toggle(`chrova-hide-${area}`, !prefs.areas.includes(area));
  });
  document.body.classList.toggle('chrova-beginner', prefs.level === 'anfaenger');

  $$('.nav[data-page], .mobile-more-grid button[data-page], .module-card[data-page]').forEach(
    button => {
      const page = button.dataset.page;
      const allowed = page === 'account' || page === 'today' || chrovaLearnPageVisible(page);
      button.classList.toggle('hide', !allowed);
    },
  );
  chrovaApplyAreaVisibility();

  const tradingBtn = $('.mobile-nav-btn[data-page="trading"]');
  const fitnessBtn = $('.mobile-nav-btn[data-page="fitness"]');
  tradingBtn?.classList.toggle('hide', !chrovaAreaOn('trading'));
  fitnessBtn?.classList.toggle('hide', !chrovaAreaOn('body'));
  $('#mobileWissenButton')?.classList.toggle('hide', !chrovaAreaOn('trading'));

  const nav = $('.mobile-nav');
  if (nav) nav.dataset.tabs = String(chrovaVisibleMobileTabs().length);

  const tradeBtn = $('.mobile-trade-btn');
  if (tradeBtn) tradeBtn.classList.toggle('hide', !chrovaAreaOn('trading'));

  if (typeof renderChrovaPrefsCard === 'function') renderChrovaPrefsCard();
  if (typeof renderLearnPath === 'function') {
    try {
      renderLearnPath();
    } catch (error) {
      console.warn('Lernpfad', error);
    }
  }
  if (typeof homeLayoutEffective === 'function') {
    try {
      const layout = homeLayoutEffective();
      if (!layout.customized && typeof homeLayoutTemplate === 'function') {
        homeLayoutState = homeLayoutTemplate();
        if (typeof homeLayoutWriteLocal === 'function') homeLayoutWriteLocal(homeLayoutState);
      }
      if (typeof homeLayoutApply === 'function') homeLayoutApply();
    } catch (error) {
      console.warn('Startseite', error);
    }
  }
  if (typeof renderToday === 'function' && $('#today')?.classList.contains('active')) {
    try {
      renderToday();
    } catch (error) {
      console.warn('Heute', error);
    }
  }
}

function chrovaOnboardRoot() {
  return $('#onboardModal');
}

function chrovaRenderOnboarding() {
  const root = chrovaOnboardRoot();
  if (!root) return;
  const draft = chrovaOnboardDraft || {
    level: 'anfaenger',
    areas: chrovaDefaultAreas('anfaenger'),
  };
  const everyday = chrovaWithoutTrading(draft);
  const name = typeof accountDisplayName === 'function' ? accountDisplayName() : '';
  const hello = name ? `Willkommen, ${escapeHtml(name)}` : 'Willkommen bei Chrova';
  const steps = [
    `<p class="onboard-kicker">Schritt ${chrovaOnboardStep} von 4</p>
     <h2>${hello}</h2>
     <p class="onboard-lead">Schön, dass du da bist. In einer Minute richten wir Chrova so ein, dass du ruhig starten kannst — ohne dich in zu vielen Tabs zu verlieren.</p>
     <button class="btn primary" type="button" onclick="chrovaOnboardNext()">Weiter</button>`,
    `<p class="onboard-kicker">Schritt 2 von 4</p>
     <h2>Was gibt es in Chrova alles?</h2>
     <p class="onboard-lead">Kurz der Überblick, damit du nicht raten musst. Später findest du das wieder unter Konto → Personalisierung.</p>
     ${typeof chrovaCatalogHtml === 'function' ? chrovaCatalogHtml() : ''}
     <div class="onboard-actions">
       <button class="btn" type="button" onclick="chrovaOnboardBack()">Zurück</button>
       <button class="btn primary" type="button" onclick="chrovaOnboardNext()">Weiter</button>
     </div>`,
    `<p class="onboard-kicker">Schritt 3 von 4</p>
     <h2>Wo stehst du gerade?</h2>
     <p class="onboard-lead">Wähle dein Trading-Level oder starte ganz ohne Trading. Du kannst das später jederzeit ändern.</p>
     <div class="onboard-choice-grid">
       ${[
         [
           'anfaenger',
           'Anfänger',
           'Start bei 0, ruhige Oberfläche, geführte Lern-Roadmap im Vordergrund.',
         ],
         [
           'fortgeschritten',
           'Fortgeschritten',
           'Grundlagen sitzen, Fokus auf Struktur, Orderflow und Journal.',
         ],
         ['profi', 'Profi', 'Alle Tools und Lernstufen sofort frei.'],
       ]
         .map(
           ([id, title, text]) =>
             `<button type="button" class="onboard-choice${
               !everyday && draft.level === id ? ' active' : ''
             }" onclick="chrovaOnboardPickLevel('${id}')"><b>${title}</b><small>${text}</small></button>`,
         )
         .join('')}
       <button type="button" class="onboard-choice${
         everyday ? ' active' : ''
       }" onclick="chrovaOnboardPickEveryday()"><b>Alltag & Fitness (ohne Trading)</b><small>To-dos, Gewohnheiten, Tagebuch, Training und Wasser. Alles rund ums Trading bleibt ausgeblendet.</small></button>
     </div>
     <div class="onboard-actions">
       <button class="btn" type="button" onclick="chrovaOnboardBack()">Zurück</button>
       ${
         everyday
           ? '<button class="btn primary" type="button" onclick="chrovaFinishOnboarding()">Los geht’s</button>'
           : '<button class="btn primary" type="button" onclick="chrovaOnboardNext()">Weiter</button>'
       }
     </div>`,
    `<p class="onboard-kicker">Schritt 4 von 4</p>
     <h2>Welche Bereiche sollen aktiv sein?</h2>
     <p class="onboard-lead">Du kannst das später jederzeit unter Konto ändern. Mindestens ein Bereich bleibt an.</p>
     <div class="onboard-choice-grid">
       ${[
         ['trading', 'Trading & Lernen', 'Journal, Lernpfad, Academy und die Guides.'],
         ['body', 'Körper & Fitness', 'Training, Sätze und Fortschritt.'],
         ['focus', 'Fokus, Ziele & Tagebuch', 'To-dos, Vision, Kalender und die tägliche Seite.'],
       ]
         .map(([id, title, text]) => {
           const on = draft.areas.includes(id);
           return `<button type="button" class="onboard-choice${on ? ' active' : ''}" onclick="chrovaOnboardToggleArea('${id}')"><b>${title}</b><small>${text}</small></button>`;
         })
         .join('')}
     </div>
     <div class="onboard-actions">
       <button class="btn" type="button" onclick="chrovaOnboardBack()">Zurück</button>
       <button class="btn primary" type="button" onclick="chrovaFinishOnboarding()">Los geht’s</button>
     </div>`,
  ];
  root.innerHTML = `<div class="card onboard-card">${steps[chrovaOnboardStep - 1]}</div>`;
}

function chrovaShowOnboarding() {
  const root = chrovaOnboardRoot();
  if (!root || !chrovaNeedsOnboarding()) return;
  chrovaOnboardStep = 1;
  const prefs = chrovaEffectivePrefs();
  chrovaOnboardDraft = {
    level: prefs.onboardingDone ? prefs.level : 'anfaenger',
    areas: prefs.onboardingDone ? prefs.areas.slice() : chrovaDefaultAreas('anfaenger'),
  };
  chrovaRenderOnboarding();
  root.classList.add('open');
  document.body.classList.add('onboard-open');
}

function chrovaHideOnboarding() {
  chrovaOnboardRoot()?.classList.remove('open');
  document.body.classList.remove('onboard-open');
}

function chrovaOnboardNext() {
  if (chrovaOnboardStep === 1) chrovaOnboardStep = 2;
  else if (chrovaOnboardStep === 2) chrovaOnboardStep = 3;
  else if (chrovaOnboardStep === 3) {
    if (!chrovaOnboardDraft.areas.length) {
      chrovaOnboardDraft.areas = chrovaDefaultAreas(chrovaOnboardDraft.level);
    }
    chrovaOnboardStep = 4;
  }
  chrovaRenderOnboarding();
}

function chrovaOnboardBack() {
  chrovaOnboardStep = Math.max(1, chrovaOnboardStep - 1);
  chrovaRenderOnboarding();
}

function chrovaOnboardPickLevel(level) {
  const next = chrovaNormalizeLevel(level);
  chrovaOnboardDraft.level = next;
  chrovaOnboardDraft.areas = chrovaDefaultAreas(next);
  chrovaRenderOnboarding();
}

function chrovaOnboardPickEveryday() {
  chrovaOnboardDraft.level = 'anfaenger';
  chrovaOnboardDraft.areas = CHROVA_EVERYDAY_AREAS.slice();
  chrovaRenderOnboarding();
}

function chrovaOnboardToggleArea(area) {
  if (!CHROVA_AREAS.includes(area) || !chrovaOnboardDraft) return;
  const has = chrovaOnboardDraft.areas.includes(area);
  if (has && chrovaOnboardDraft.areas.length === 1) return;
  chrovaOnboardDraft.areas = has
    ? chrovaOnboardDraft.areas.filter(item => item !== area)
    : CHROVA_AREAS.filter(item => item === area || chrovaOnboardDraft.areas.includes(item));
  chrovaRenderOnboarding();
}

function chrovaFinishOnboarding() {
  const draft = chrovaOnboardDraft || {
    level: 'anfaenger',
    areas: chrovaDefaultAreas('anfaenger'),
  };
  chrovaSetPrefs({
    level: draft.level,
    areas: draft.areas,
    onboardingDone: true,
    unlockAll: draft.level === 'profi',
  });
  if (typeof learnPathApplyLevelStart === 'function') learnPathApplyLevelStart(draft.level);
  if (typeof homeLayoutResetToTemplate === 'function') homeLayoutResetToTemplate();
  chrovaHideOnboarding();
  if (draft.areas.includes('trading') && draft.level !== 'profi') showPage('learnpath');
  else showPage('today');
}

function chrovaMaybeOnboard() {
  chrovaLoadPrefs();
  chrovaApplyPersonalization();
  if (chrovaNeedsOnboarding()) chrovaShowOnboarding();
  else chrovaHideOnboarding();
}

function renderChrovaPrefsCard() {
  const box = $('#chrovaPrefsCard');
  if (!box) return;
  const prefs = chrovaEffectivePrefs();
  const admin = chrovaIsAdminAccount();
  const everyday = chrovaWithoutTrading(prefs);
  const levelLabel = {
    anfaenger: 'Anfänger',
    fortgeschritten: 'Fortgeschritten',
    profi: 'Profi',
  };
  box.innerHTML = `<div class="backup-card-head">
      <span>◎</span>
      <div>
        <div class="eyebrow">Personalisierung</div>
        <h2>Level und Bereiche</h2>
        <p class="sub">${
          admin
            ? 'Dein Admin-Konto bleibt Profi mit allen Bereichen. Die Tabs und Daten ändern sich hier nicht.'
            : 'Passe an, wie ruhig Chrova startet. Die Einstellung gilt nur für dein Konto.'
        }</p>
      </div>
    </div>
    <div class="prefs-level-row">
      ${CHROVA_LEVELS.map(level => {
        const active = !everyday && prefs.level === level;
        return `<button type="button" class="btn${active ? ' primary' : ''}" ${
          admin ? 'disabled' : ''
        } onclick="chrovaPickLevel('${level}')">${levelLabel[level]}</button>`;
      }).join('')}
      <button type="button" class="btn${everyday ? ' primary' : ''}" ${
        admin ? 'disabled' : ''
      } onclick="chrovaApplyEveryday()">Alltag & Fitness (ohne Trading)</button>
    </div>
    <div class="prefs-area-row">
      ${[
        ['trading', 'Trading & Lernen'],
        ['body', 'Körper & Fitness'],
        ['focus', 'Fokus, Ziele & Tagebuch'],
      ]
        .map(([id, label]) => {
          const on = prefs.areas.includes(id);
          return `<label class="prefs-area"><input type="checkbox" ${on ? 'checked' : ''} ${
            admin ? 'disabled' : ''
          } onchange="chrovaToggleArea('${id}', this.checked)" /> ${label}</label>`;
        })
        .join('')}
    </div>
    <p class="sub">Aktuell: ${escapeHtml(everyday ? 'Ohne Trading' : levelLabel[prefs.level])} · ${prefs.areas
      .map(area => (area === 'trading' ? 'Trading' : area === 'body' ? 'Körper' : 'Fokus'))
      .join(', ')}</p>
    <button class="btn prefs-catalog-btn" type="button" onclick="chrovaShowCatalog()">Was gibt es in Chrova?</button>`;
}

const CHROVA_CATALOG = [
  [
    '0-bis-Master-Lernpfad & Mega-Quiz',
    'Fünf Stufen durch die Kurse, Checkpoints und Freitext-Fragen zum Selbstprüfen.',
  ],
  ['Trade-Journal & Cockpit', 'Trades planen, Regeln prüfen und den Tag ehrlich auswerten.'],
  ['Fokus, Aufgaben & Gewohnheiten', 'Tagesanker, To-dos, Routinen und die Wochenrückschau.'],
  ['Fitness & Wasser-Tracker', 'Trainingspläne, Sätze mitschreiben und die Trinkmenge im Blick.'],
  ['Tagebuch & Ziele', 'Eine Seite pro Tag, Vision-Ziele und der Trader-Weg.'],
];

function chrovaCatalogHtml() {
  return `<div class="onboard-catalog">${CHROVA_CATALOG.map(
    ([title, text]) =>
      `<div class="onboard-catalog-item"><b>${escapeHtml(title)}</b><small>${escapeHtml(
        text,
      )}</small></div>`,
  ).join('')}</div>`;
}

function chrovaShowCatalog() {
  const root = $('#chrovaCatalogModal');
  if (!root) return;
  root.innerHTML = `<div class="card onboard-card">
      <p class="onboard-kicker">Überblick</p>
      <h2>Was gibt es in Chrova alles?</h2>
      <p class="onboard-lead">Die wichtigsten Bereiche auf einen Blick. Was du nicht brauchst, bleibt über Level und Bereiche ausgeblendet.</p>
      ${chrovaCatalogHtml()}
      <div class="onboard-actions">
        <button class="btn primary" type="button" onclick="chrovaHideCatalog()">Schließen</button>
      </div>
    </div>`;
  root.classList.add('open');
  document.body.classList.add('onboard-open');
}

function chrovaHideCatalog() {
  $('#chrovaCatalogModal')?.classList.remove('open');
  if (!chrovaNeedsOnboarding()) document.body.classList.remove('onboard-open');
}

function chrovaToggleArea(area, on) {
  if (chrovaIsAdminAccount() || !CHROVA_AREAS.includes(area)) return;
  const prefs = chrovaEffectivePrefs();
  let areas = prefs.areas.slice();
  if (on && !areas.includes(area)) areas.push(area);
  if (!on) areas = areas.filter(item => item !== area);
  if (!areas.length) {
    renderChrovaPrefsCard();
    return;
  }
  chrovaSetPrefs({ areas });
}

function chrovaResetPrefsMemory() {
  chrovaPrefs = null;
  chrovaPrefsRemote = true;
  chrovaOnboardStep = 1;
  chrovaOnboardDraft = null;
  if (chrovaPrefsSaveTimer) {
    clearTimeout(chrovaPrefsSaveTimer);
    chrovaPrefsSaveTimer = null;
  }
  chrovaHideOnboarding();
  chrovaHideCatalog();
}

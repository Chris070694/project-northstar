/* Die Version gehoert zum Aufruf, nicht in die Funktion: aendert sich ein
   optionales Modul, muss sie hoch — sonst liefert der Cache die alte Fassung. */
function loadOptionalModule(src, version = 1) {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src^="${src}"]`)) return resolve();
    const script = document.createElement('script');
    script.src = `${src}?v=${version}`;
    script.onload = resolve;
    script.onerror = () => reject(new Error(`${src} konnte nicht geladen werden.`));
    document.head.appendChild(script);
  });
}

let appReady = false;

async function enterApp() {
  if (typeof authPasswordGate !== 'undefined' && authPasswordGate) {
    showAuth();
    showAuthMode('password');
    return;
  }
  showApp();
  if (appReady) return;
  appReady = true;
  await loadAll();
}

async function loadAll() {
  try {
    if (typeof loadAccount === 'function') await loadAccount();
    if (typeof migrateUserLocalStorage === 'function') migrateUserLocalStorage();
    if (typeof loadMarketProfileChecks === 'function') {
      loadMarketProfileChecks();
      if (typeof renderMarketProfile === 'function') renderMarketProfile();
    }
    await loadFocus();
    await Promise.all([
      loadTrades(),
      loadFunded(),
      loadGoals(),
      loadRoadmap(),
      loadFitness(),
      loadNotes(),
      loadDiary(),
      loadAcademy(),
      loadOrderflow(),
      loadCalendar(),
      loadWeeklyReview(),
      loadReminderSettings(),
      loadLibrary(),
      loadHydration(),
      loadGymBag(),
      loadHabits(),
      loadFitnessProgress(),
      loadWorkTime(),
      loadNews(),
    ]);
    renderFocus();
    renderTrading();
    renderFunded();
    if (typeof renderTradingPsychology === 'function') renderTradingPsychology();
    await renderGoals();
    renderRoadmap();
    renderFitness();
    renderGymBag();
    renderFitnessProgress();
    renderWorkTime();
    renderHabits();
    renderNews();
    renderQuote();
    renderNotes();
    renderDiary();
    await renderAcademy();
    renderOrderflow();
    renderFabio();
    renderFootprint();
    renderIntentios();
    renderVorwald();
    renderBasics();
    if (typeof loadTraderDnaProfile === 'function') await loadTraderDnaProfile();
    renderTraderDna();
    await renderLibrary();
    renderCalendar();
    renderWeeklyReview();
    renderReminderSettings();
    renderHydration();
    renderBackupCenter();
    renderToday();
    if (typeof renderBento === 'function') renderBento();
  } catch (err) {
    console.error(err);
    alert('Daten konnten nicht geladen werden: ' + err.message);
  }
}
async function boot() {
  try {
    await loadOptionalModule('modules/hydration.js', 3);
    const landingNeedsPassword = authNeedsNewPassword();
    sb = supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: 'implicit',
      },
    });
    if (landingNeedsPassword) authPasswordGate = true;
  } catch (err) {
    $('#authMsg').textContent = err.message || 'config.js konnte nicht geladen werden.';
    return;
  }
  if (authPasswordGate || authNeedsNewPassword()) authPasswordGate = true;
  let bootSettled = false;
  sb.auth.onAuthStateChange(async (event, session) => {
    if (!bootSettled && event === 'INITIAL_SESSION') return;
    if (event === 'PASSWORD_RECOVERY' || authNeedsNewPassword()) {
      authPasswordGate = true;
      if (session?.user) currentUser = session.user;
      appReady = false;
      showAuth();
      showAuthMode('password');
      return;
    }
    if (authPasswordGate) return;
    if (session?.user) {
      currentUser = session.user;
      await enterApp();
    } else if (event === 'SIGNED_OUT') {
      currentUser = null;
      appReady = false;
      showAuth();
      showAuthMode('login');
    }
  });
  const {
    data: { session },
  } = await sb.auth.getSession();
  bootSettled = true;
  if (authPasswordGate) {
    if (session?.user) currentUser = session.user;
    showAuth();
    showAuthMode('password');
    return;
  }
  if (session?.user) {
    currentUser = session.user;
    await enterApp();
  }
}
boot();

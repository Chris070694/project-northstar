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

async function loadAll() {
  try {
    await loadFocus();
    await Promise.all([
      loadTrades(),
      loadRiskTools(),
      loadTraderType(),
      loadTraderDna(),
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
    renderTraderType();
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
    renderTraderDna();
    if (typeof renderLernordner === 'function') renderLernordner();
    if (typeof renderMegaquiz === 'function') renderMegaquiz();
    if (typeof renderLearnPath === 'function') renderLearnPath();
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
/* Neues Home/Bento sofort zeichnen, damit während loadAll() nicht das Roh-HTML steht. */
function paintAppShell() {
  if (typeof homeSyncTheme === 'function') homeSyncTheme();
  const page = $('.page.active')?.id || 'today';
  if (page === 'today' && typeof renderToday === 'function') {
    try {
      renderToday();
    } catch (err) {
      console.warn('Startseite konnte noch nicht gezeichnet werden.', err);
    }
  }
  if (typeof renderBento === 'function') {
    try {
      renderBento(page === 'today' ? undefined : page);
    } catch (err) {
      console.warn('Bento konnte noch nicht gezeichnet werden.', err);
    }
  }
}

function markBootDone() {
  window.__chrovaBootDone = true;
}

async function enterApp(user) {
  if (!user) return;
  if (enteredUserId && enteredUserId !== user.id) resetSessionMemory();
  if (enteredUserId === user.id && currentProfile?.approved) {
    currentUser = user;
    showApp();
    return;
  }
  currentUser = user;
  const profile = await loadCurrentProfile();
  if (currentUser?.id !== user.id) return;
  if (!profile?.approved) {
    resetSessionMemory();
    enteredUserId = null;
    currentUser = null;
    try {
      await sb.auth.signOut();
    } catch (error) {
      console.error(error);
    }
    showAuth();
    setAuthMessage(
      'Dieses Konto ist nicht freigeschaltet. Den Einladungs-Code bekommst du von der Person, die dich eingeladen hat.',
    );
    return;
  }
  currentProfile = profile;
  enteredUserId = user.id;
  chrovaMigrateLegacyStorage();
  reloadUserLocalProgress();
  if (typeof chrovaLoadPrefs === 'function') chrovaLoadPrefs();
  if (typeof learnPathLoad === 'function') learnPathLoad();
  if (typeof homeLayoutLoad === 'function') homeLayoutLoad();
  showApp();
  if (typeof chrovaApplyPersonalization === 'function') chrovaApplyPersonalization();
  await loadAll();
  if (typeof learnPathLoad === 'function') learnPathLoad();
  if (typeof renderLearnPath === 'function') renderLearnPath();
  if (typeof renderInviteAdmin === 'function') renderInviteAdmin();
  showAccountIdentity();
  if (typeof chrovaMaybeOnboard === 'function') chrovaMaybeOnboard();
}

async function boot() {
  resetSessionMemory();
  if (document.body.classList.contains('boot-session')) paintAppShell();
  try {
    await loadOptionalModule('modules/hydration.js', 3);
    sb = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  } catch (err) {
    setAuthMessage(err.message || 'config.js konnte nicht geladen werden.');
    showAuth();
    markBootDone();
    return;
  }
  sb.auth.onAuthStateChange(async (event, session) => {
    if (session?.user) {
      if (
        event === 'TOKEN_REFRESHED' &&
        currentUser?.id === session.user.id &&
        currentProfile?.approved
      ) {
        currentUser = session.user;
        return;
      }
      await enterApp(session.user);
      markBootDone();
      return;
    }
    if (event === 'SIGNED_OUT' || event === 'INITIAL_SESSION') {
      if (event === 'SIGNED_OUT') {
        resetSessionMemory();
        enteredUserId = null;
        currentUser = null;
      }
      showAuth();
      markBootDone();
    }
  });
}
boot();

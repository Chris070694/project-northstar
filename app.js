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
    renderTraderDna();
    if (typeof renderLernordner === 'function') renderLernordner();
    if (typeof renderMegaquiz === 'function') renderMegaquiz();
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

async function boot() {
  if (document.body.classList.contains('boot-session')) paintAppShell();
  try {
    await loadOptionalModule('modules/hydration.js', 3);
    sb = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  } catch (err) {
    $('#authMsg').textContent = err.message || 'config.js konnte nicht geladen werden.';
    showAuth();
    markBootDone();
    return;
  }
  const {
    data: { session },
  } = await sb.auth.getSession();
  if (session) {
    currentUser = session.user;
    showApp();
    markBootDone();
    await loadAll();
  } else {
    showAuth();
    markBootDone();
  }
  sb.auth.onAuthStateChange(async (_e, s) => {
    if (s) {
      currentUser = s.user;
      showApp();
      await loadAll();
    } else {
      currentUser = null;
      showAuth();
    }
  });
}
boot();

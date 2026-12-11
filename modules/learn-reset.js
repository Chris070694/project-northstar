/* Lese- und Quiz-Fortschritt aller Lern-Ordner.

   Alle Kurse teilen sich eine Zeile orderflow_progress (read + answers).
   Getrennt wird nur über die Schlüssel: Bootcamp nackte Nummern, Fabio "f"
   aber nicht "fp", Footprint "fp" (inkl. Trainer), Intentio "it",
   Vorwald "tv", Basics "gb". Boost-Tage (__days) und fremde Schlüssel
   bleiben. Trading, Körper, Fokus, Notizen und Einstellungen liegen in
   anderen Tabellen und werden hier nicht angefasst.

   Der Reset schreibt zuerst nach Supabase und erst bei Erfolg lokal.
   Sonst holt der nächste Reload die alte Zeile zurück und der Reset ist weg. */

function learnVorwaldKey(key) {
  if (typeof vorwaldOwnKey === 'function') return vorwaldOwnKey(key);
  return typeof key === 'string' && key.startsWith('tv');
}

const LEARN_FOLDERS = [
  {
    id: 'orderflow',
    name: 'Orderflow-Bootcamp',
    hint: 'Nur gelesene Lektionen und Quiz im Orderflow-Bootcamp. Alle anderen Lern-Ordner bleiben.',
    owns: key => typeof key === 'string' && /^\d+(?:[.-]\d+)+$/.test(key),
    afterReset() {
      if (typeof orderflowQuiz !== 'undefined') orderflowQuiz = null;
      if (typeof orderflowView !== 'undefined') orderflowView = { mode: 'overview' };
      if (typeof renderOrderflow === 'function') renderOrderflow();
    },
  },
  {
    id: 'fabio',
    name: 'Fabio Valentini',
    hint: 'Nur gelesene Lektionen und Quiz von Fabio Valentini. Alle anderen Lern-Ordner bleiben.',
    owns: key => typeof key === 'string' && key.startsWith('f') && !key.startsWith('fp'),
    afterReset() {
      if (typeof fabioQuiz !== 'undefined') fabioQuiz = null;
      if (typeof fabioView !== 'undefined') fabioView = { mode: 'overview' };
      if (typeof renderFabio === 'function') renderFabio();
    },
  },
  {
    id: 'footprint',
    name: 'Footprint-Schule',
    hint: 'Nur Lektionen, Quiz und Trainer der Footprint-Schule. Alle anderen Lern-Ordner bleiben.',
    owns: key => typeof key === 'string' && key.startsWith('fp'),
    afterReset() {
      if (typeof footprintQuiz !== 'undefined') footprintQuiz = null;
      if (typeof footprintTrainer !== 'undefined') footprintTrainer = null;
      if (typeof footprintView !== 'undefined') footprintView = { mode: 'overview' };
      if (typeof renderFootprint === 'function') renderFootprint();
    },
  },
  {
    id: 'intentios',
    name: 'Intentio',
    hint: 'Nur gelesene Lektionen und Quiz von Intentio. Alle anderen Lern-Ordner bleiben.',
    owns: key => typeof key === 'string' && key.startsWith('it'),
    afterReset() {
      if (typeof intentiosQuiz !== 'undefined') intentiosQuiz = null;
      if (typeof intentiosView !== 'undefined') intentiosView = { mode: 'overview' };
      if (typeof renderIntentios === 'function') renderIntentios();
    },
  },
  {
    id: 'vorwald',
    name: 'Tom Vorwald',
    hint: 'Nur gelesene Lektionen und Quiz von Tom Vorwald. Alle anderen Lern-Ordner bleiben.',
    owns: learnVorwaldKey,
    afterReset() {
      if (typeof vorwaldQuiz !== 'undefined') vorwaldQuiz = null;
      if (typeof vorwaldDna !== 'undefined') vorwaldDna = null;
      if (typeof vorwaldMegaUi !== 'undefined') vorwaldMegaUi = { topic: 'alle', size: '10' };
      if (typeof vorwaldView !== 'undefined') vorwaldView = { mode: 'overview', tab: 'book' };
      if (typeof renderVorwald === 'function') renderVorwald();
    },
  },
  {
    id: 'basics',
    name: 'Futures-Basics',
    hint: 'Nur gelesene Lektionen und Quiz der Futures-Basics. Alle anderen Lern-Ordner bleiben.',
    owns: key => typeof key === 'string' && key.startsWith('gb'),
    afterReset() {
      if (typeof basicsQuiz !== 'undefined') basicsQuiz = null;
      if (typeof basicsView !== 'undefined') basicsView = { mode: 'overview' };
      if (typeof renderBasics === 'function') renderBasics();
    },
  },
];

function learnFolder(id) {
  return LEARN_FOLDERS.find(folder => folder.id === id) || null;
}

function learnFolderOwns(id, key) {
  const folder = learnFolder(id);
  return Boolean(folder && folder.owns(key));
}

function learnAnyFolderOwns(key) {
  return LEARN_FOLDERS.some(folder => folder.owns(key));
}

function learnStrip(bag, owns) {
  const next = { ...(bag || {}) };
  Object.keys(next).forEach(key => {
    if (owns(key)) delete next[key];
  });
  return next;
}

/* Erst die Cloud, dann das Gerät. Schlägt Supabase fehl, bleibt der alte
   Stand stehen — lokal und in der Anzeige. */
async function commitLearnProgress(nextRead, nextAnswers) {
  if (typeof orderflowRemote === 'undefined' || orderflowRemote) {
    try {
      const { error } = await sb.from('orderflow_progress').upsert(
        {
          user_id: currentUser.id,
          read: nextRead,
          answers: nextAnswers,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id' },
      );
      if (error) {
        if (typeof isMissingOrderflowTable === 'function' && isMissingOrderflowTable(error)) {
          orderflowRemote = false;
        } else {
          console.error(error);
          alert(
            'Lern-Fortschritt konnte nicht zurückgesetzt werden: ' +
              (error.message || 'Unbekannter Fehler'),
          );
          return false;
        }
      }
    } catch (err) {
      console.error(err);
      alert(
        'Lern-Fortschritt konnte nicht zurückgesetzt werden: ' +
          (err?.message || 'Unbekannter Fehler'),
      );
      return false;
    }
  }
  orderflowProgress.read = nextRead;
  orderflowProgress.answers = nextAnswers;
  if (typeof orderflowWriteLocal === 'function') orderflowWriteLocal();
  return true;
}

function learnFinish(folder) {
  try {
    folder.afterReset();
  } catch (err) {
    console.error(err);
  }
}

async function resetLearnFolder(id) {
  const folder = learnFolder(id);
  if (!folder || typeof orderflowProgress === 'undefined') return false;
  const ok = await commitLearnProgress(
    learnStrip(orderflowProgress.read, folder.owns),
    learnStrip(orderflowProgress.answers, folder.owns),
  );
  if (!ok) return false;
  learnFinish(folder);
  return true;
}

async function resetAllLearnFolders() {
  if (typeof orderflowProgress === 'undefined') return false;
  const ok = await commitLearnProgress(
    learnStrip(orderflowProgress.read, learnAnyFolderOwns),
    learnStrip(orderflowProgress.answers, learnAnyFolderOwns),
  );
  if (!ok) return false;
  LEARN_FOLDERS.forEach(learnFinish);
  return true;
}

async function askResetLearnCourse(id) {
  const folder = learnFolder(id);
  if (!folder || typeof confirm !== 'function') return false;
  const ok = confirm(
    `Lese- und Quiz-Fortschritt von ${folder.name} wirklich zurücksetzen? Andere Lern-Ordner bleiben unberührt.`,
  );
  if (!ok) return false;
  return resetLearnFolder(id);
}

async function askResetAllLearnCourses() {
  if (typeof confirm !== 'function') return false;
  const names = LEARN_FOLDERS.map(folder => folder.name).join(', ');
  const first = confirm(
    `Wirklich ALLE Lern-Ordner zurücksetzen? Gelesene Lektionen und Quiz von ${names} werden gelöscht. Trading-Journal, Körper, Fokus, Notizen, Bibliothek und Einstellungen bleiben.`,
  );
  if (!first) return false;
  const second = confirm(
    'Letzte Bestätigung: Der gesamte Lese- und Quiz-Fortschritt aller Lern-Ordner wird jetzt gelöscht. Das lässt sich nicht rückgängig machen. Fortfahren?',
  );
  if (!second) return false;
  return resetAllLearnFolders();
}

function renderLearnResetCard(id) {
  const folder = learnFolder(id);
  if (!folder || typeof escapeHtml !== 'function') return '';
  return `<div class="card learn-reset">
    <div><b>Lese- &amp; Quiz-Fortschritt zurücksetzen</b>
    <small>${escapeHtml(folder.hint)}</small></div>
    <button class="btn" type="button" onclick="askResetLearnCourse('${folder.id}')">Zurücksetzen</button>
  </div>`;
}

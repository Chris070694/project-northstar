/* 0-bis-Master-Lernpfad: bestehende Kurse in fuenf Stufen, ohne sie zu ersetzen.
   Fortschritt kommt aus den vorhandenen Modulen plus Checkpoints unter der User-ID. */

const LEARN_PATH_KEY = 'chrova-learn-path';

const LEARN_STAGES = [
  {
    id: 's1',
    n: 1,
    title: 'Grundlagen & Orientierung',
    text: 'Was ein Futures-Kontrakt ist, wie du Chrova nutzt und wo die ersten Guides liegen.',
    pages: ['basics', 'lernordner', 'library', 'academy'],
    items: [
      {
        id: 'basics',
        page: 'basics',
        title: 'Futures-Basics lesen',
        kind: 'course',
        stats: 'basicsStats',
      },
      {
        id: 'nill',
        page: 'lernordner',
        title: '3-Chart-Setup im Lernordner',
        kind: 'lern',
        lesson: 'patrick-nill-3-chart',
      },
      { id: 'library', page: 'library', title: 'Bibliothek öffnen', kind: 'visit' },
    ],
    checkpoint: [
      {
        q: 'Womit startest du sinnvoll, bevor echtes Geld im Spiel ist?',
        options: ['Sofort Live-Konto', 'Demo und kleines Risiko', 'Nur Nachrichten lesen'],
        a: 1,
      },
      {
        q: 'Was beschreibt ein Tick bei Futures am ehesten?',
        options: ['Die kleinste Preisstufe', 'Den Wochentrend', 'Die Broker-Gebühr'],
        a: 0,
      },
      {
        q: 'Warum gehört ein Plan vor den Einstieg?',
        options: [
          'Damit der Trade länger läuft',
          'Stop und Ziel stehen fest, bevor Emotionen ziehen',
          'Nur für Prop-Firmen',
        ],
        a: 1,
      },
    ],
  },
  {
    id: 's2',
    n: 2,
    title: 'Marktstruktur & Market Profile',
    text: 'Value Area, Profilformen und der Blick auf den Vortag, bevor der erste Trade kommt.',
    pages: ['marketprofile', 'megaquiz'],
    items: [
      { id: 'mp', page: 'marketprofile', title: 'Market-Profile-Lektion öffnen', kind: 'visit' },
      {
        id: 'mq-mp',
        page: 'megaquiz',
        title: 'Mega-Quiz: Market Profile (mind. 3 Fragen)',
        kind: 'mega',
        module: 'market-profile',
        min: 3,
      },
    ],
    checkpoint: [
      {
        q: 'Wofür steht die Value Area typischerweise?',
        options: [
          'Den Bereich mit dem meisten Volumen',
          'Nur das Tageshoch',
          'Die Nachrichtenlage',
        ],
        a: 0,
      },
      {
        q: 'Ein D-Profil spricht eher für …',
        options: ['einen Trendtag', 'Balance um den POC', 'einen Gap ohne Handel'],
        a: 1,
      },
      {
        q: 'Öffnet der Markt in der Vortages-Value-Area, ist oft …',
        options: ['sofort Breakout Pflicht', 'Balance wahrscheinlicher', 'kein Chart nötig'],
        a: 1,
      },
    ],
  },
  {
    id: 's3',
    n: 3,
    title: 'Orderflow, Footprint & CVD',
    text: 'Wer aggressiv handelt, wo absorbiert wird und was das Delta über die Kerze hinaus sagt.',
    pages: ['orderflow', 'footprint', 'fabio', 'lernordner'],
    items: [
      {
        id: 'of',
        page: 'orderflow',
        title: 'Orderflow-Bootcamp (halbe Lektionen)',
        kind: 'course',
        stats: 'orderflowStats',
      },
      {
        id: 'fp',
        page: 'footprint',
        title: 'Footprint-Schule (halbe Lektionen)',
        kind: 'course',
        stats: 'footprintStats',
      },
      {
        id: 'cvd',
        page: 'lernordner',
        title: 'CVD einfach erklärt',
        kind: 'lern',
        lesson: 'cvd-einfach-erklaert',
      },
    ],
    checkpoint: [
      {
        q: 'Was zeigt ein Footprint zusätzlich zur normalen Kerze?',
        options: [
          'Nur den Schlusskurs',
          'Kauf- und Verkaufsvolumen je Preis',
          'Die Uhrzeit der News',
        ],
        a: 1,
      },
      {
        q: 'CVD steht vor allem für …',
        options: [
          'kumuliertes Delta aus aggressiven Käufen und Verkäufen',
          'den Kontostand',
          'die Average True Range',
        ],
        a: 0,
      },
      {
        q: 'Absorption erkennst du eher, wenn …',
        options: [
          'viel aggressives Volumen den Preis kaum bewegt',
          'der Markt geschlossen ist',
          'kein Volumen da ist',
        ],
        a: 0,
      },
    ],
  },
  {
    id: 's4',
    n: 4,
    title: 'Setup, Timing & Execution',
    text: 'Balance gegen Imbalance, der 3-Monitor-Ablauf und ein Setup, das du wiederholen kannst.',
    pages: ['vorwald', 'intentios', 'fabio', 'trading'],
    items: [
      {
        id: 'vw',
        page: 'vorwald',
        title: 'Tom Vorwald (halbe Lektionen)',
        kind: 'course',
        stats: 'vorwaldStats',
      },
      {
        id: 'monitor',
        page: 'lernordner',
        title: '3-Monitor-Setup im Lernordner',
        kind: 'lern',
        lesson: 'tom-vorwald-3-monitor',
      },
      {
        id: 'it',
        page: 'intentios',
        title: 'Intentio (halbe Lektionen)',
        kind: 'course',
        stats: 'intentiosStats',
      },
    ],
    checkpoint: [
      {
        q: 'Imbalance im P-b-D-Sinn heißt eher …',
        options: [
          'der Markt verlässt die Balance und sucht neue Preise',
          'zwei gleiche Kerzen',
          'ein Feiertag',
        ],
        a: 0,
      },
      {
        q: 'Was gehört vor den Klick?',
        options: ['Nur das Bauchgefühl', 'Setup, Stop und Ziel', 'Die lauteste Meinung'],
        a: 1,
      },
      {
        q: 'Wozu dient das Journal direkt nach dem Trade?',
        options: [
          'Den nächsten Einsatz zu verdoppeln',
          'Ausführung ehrlich festzuhalten',
          'Den Chart zu löschen',
        ],
        a: 1,
      },
    ],
  },
  {
    id: 's5',
    n: 5,
    title: 'Psychologie, Risiko & Prop-Mastery',
    text: 'Konto-Regeln, Trader-DNA, Journal-Psychologie und das Mega-Quiz als Abschluss.',
    pages: ['traderdna', 'trading', 'megaquiz'],
    items: [
      { id: 'dna', page: 'traderdna', title: 'Trader DNA öffnen', kind: 'visit' },
      { id: 'journal', page: 'trading', title: 'Trading-Journal öffnen', kind: 'visit' },
      {
        id: 'mq-all',
        page: 'megaquiz',
        title: 'Mega-Quiz: mindestens 8 Fragen bewertet',
        kind: 'mega',
        module: 'all',
        min: 8,
      },
    ],
    checkpoint: [
      {
        q: 'Ein festes Risiko pro Trade schützt vor allem …',
        options: ['vor langsamen Charts', 'davor, dass ein Fehler das Konto kippt', 'vor News'],
        a: 1,
      },
      {
        q: 'Wenn der Plan gebrochen wurde, ist der nächste Schritt …',
        options: ['sofort größer handeln', 'Pause und ehrliches Review', 'das Journal löschen'],
        a: 1,
      },
      {
        q: 'Das Mega-Quiz prüft vor allem …',
        options: [
          'ob du die Idee selbst formulieren kannst',
          'wie schnell du klickst',
          'den Kontostand',
        ],
        a: 0,
      },
    ],
  },
];

let learnPathState = { checkpoints: {}, visits: {}, answers: {} };
let learnPathRemote = true;
let learnPathSaveTimer = null;
let learnPathCheckpointStage = null;

function learnPathEmpty() {
  return { checkpoints: {}, visits: {}, answers: {} };
}

function learnPathReadLocal() {
  try {
    const raw = JSON.parse(
      (typeof chrovaReadStorage === 'function'
        ? chrovaReadStorage(LEARN_PATH_KEY)
        : localStorage.getItem(LEARN_PATH_KEY)) || '{}',
    );
    return {
      checkpoints: raw.checkpoints && typeof raw.checkpoints === 'object' ? raw.checkpoints : {},
      visits: raw.visits && typeof raw.visits === 'object' ? raw.visits : {},
      answers: raw.answers && typeof raw.answers === 'object' ? raw.answers : {},
    };
  } catch (error) {
    return learnPathEmpty();
  }
}

function learnPathWriteLocal() {
  try {
    const payload = JSON.stringify(learnPathState);
    if (typeof chrovaWriteStorage === 'function') chrovaWriteStorage(LEARN_PATH_KEY, payload);
    else localStorage.setItem(LEARN_PATH_KEY, payload);
  } catch (error) {
    /* Sitzung ohne Speicher */
  }
}

function learnPathFromProfile(profile) {
  const raw = profile?.learn_path;
  if (!raw || typeof raw !== 'object') return null;
  return {
    checkpoints: raw.checkpoints && typeof raw.checkpoints === 'object' ? raw.checkpoints : {},
    visits: raw.visits && typeof raw.visits === 'object' ? raw.visits : {},
    answers: raw.answers && typeof raw.answers === 'object' ? raw.answers : {},
  };
}

async function learnPathSaveRemote() {
  if (!sb || !currentUser || !learnPathRemote) return;
  const unlockAll =
    typeof chrovaEffectivePrefs === 'function' ? chrovaEffectivePrefs().unlockAll : false;
  const { error } = await sb
    .from('profiles')
    .update({
      learn_path: learnPathState,
      learn_unlock_all: unlockAll,
    })
    .eq('user_id', currentUser.id);
  if (error) {
    if (typeof isMissingPrefsSchema === 'function' && isMissingPrefsSchema(error)) {
      learnPathRemote = false;
      return;
    }
    console.error(error);
  }
}

function learnPathQueueSave() {
  learnPathWriteLocal();
  if (learnPathSaveTimer) clearTimeout(learnPathSaveTimer);
  learnPathSaveTimer = setTimeout(() => {
    learnPathSaveTimer = null;
    learnPathSaveRemote();
  }, 250);
}

function learnPathLoad() {
  learnPathRemote = true;
  const remote = learnPathFromProfile(currentProfile);
  const local = learnPathReadLocal();
  const remoteUsed =
    remote &&
    (Object.keys(remote.checkpoints).length ||
      Object.keys(remote.visits).length ||
      Object.keys(remote.answers).length);
  learnPathState = remoteUsed ? remote : local;
  learnPathWriteLocal();
}

function learnPathUnrestricted() {
  if (typeof chrovaIsAdminAccount === 'function' && chrovaIsAdminAccount()) return true;
  if (typeof chrovaEffectivePrefs !== 'function') return true;
  const prefs = chrovaEffectivePrefs();
  return prefs.level === 'profi' || prefs.unlockAll;
}

function learnPathStartIndex() {
  if (learnPathUnrestricted()) return LEARN_STAGES.length;
  const level =
    typeof chrovaEffectivePrefs === 'function' ? chrovaEffectivePrefs().level : 'anfaenger';
  if (level === 'fortgeschritten') return 2;
  return 1;
}

function learnPathCourseProgress(statsName) {
  const run =
    statsName === 'basicsStats' && typeof basicsStats === 'function'
      ? basicsStats
      : statsName === 'orderflowStats' && typeof orderflowStats === 'function'
        ? orderflowStats
        : statsName === 'footprintStats' && typeof footprintStats === 'function'
          ? footprintStats
          : statsName === 'vorwaldStats' && typeof vorwaldStats === 'function'
            ? vorwaldStats
            : statsName === 'intentiosStats' && typeof intentiosStats === 'function'
              ? intentiosStats
              : statsName === 'fabioStats' && typeof fabioStats === 'function'
                ? fabioStats
                : null;
  if (typeof run !== 'function') return { done: 0, total: 1, complete: false };
  const stats = run() || {};
  const total = Number(stats.lessons) || 0;
  const read = Number(stats.read) || 0;
  const need = total ? Math.max(1, Math.ceil(total * 0.5)) : 1;
  return { done: read, total: total || 1, complete: total ? read >= need : false };
}

function learnPathItemDone(item) {
  if (!item) return false;
  if (item.kind === 'visit')
    return Boolean(learnPathState.visits[item.page] || learnPathState.visits[item.id]);
  if (item.kind === 'lern') {
    const read =
      typeof lernordnerProgress !== 'undefined' && lernordnerProgress?.read
        ? lernordnerProgress.read
        : {};
    return Boolean(read[item.lesson]);
  }
  if (item.kind === 'course') return learnPathCourseProgress(item.stats).complete;
  if (item.kind === 'mega') {
    if (typeof megaquizAllQuestions !== 'function' || typeof megaquizRatingOf !== 'function') {
      return false;
    }
    const questions =
      item.module === 'all'
        ? megaquizAllQuestions()
        : megaquizAllQuestions().filter(q => q.moduleId === item.module);
    const rated = questions.filter(q => megaquizRatingOf(q.id)).length;
    return rated >= (item.min || 1);
  }
  return false;
}

function learnPathStageItemsDone(stage) {
  return (stage.items || []).every(learnPathItemDone);
}

function learnPathCheckpointPassed(stageId) {
  return Boolean(learnPathState.checkpoints[stageId]);
}

function learnPathStageComplete(stage) {
  if (learnPathUnrestricted()) return learnPathStageItemsDone(stage);
  return learnPathStageItemsDone(stage) && learnPathCheckpointPassed(stage.id);
}

function learnPathStageUnlocked(stage) {
  if (learnPathUnrestricted()) return true;
  const start = learnPathStartIndex();
  if (stage.n <= start) return true;
  const previous = LEARN_STAGES.find(entry => entry.n === stage.n - 1);
  return previous ? learnPathStageComplete(previous) : true;
}

const LEARN_GATED_PAGES = new Set([
  'basics',
  'lernordner',
  'marketprofile',
  'megaquiz',
  'orderflow',
  'footprint',
  'fabio',
  'intentios',
  'vorwald',
  'traderdna',
]);

function learnPathPageUnlocked(page) {
  if (!LEARN_GATED_PAGES.has(page)) return true;
  if (learnPathUnrestricted()) return true;
  const stage = LEARN_STAGES.find(entry => (entry.pages || []).includes(page));
  if (!stage) return true;
  return learnPathStageUnlocked(stage);
}

function learnPathNoteVisit(page) {
  if (!page || !currentUser) return;
  if (learnPathState.visits[page]) return;
  learnPathState.visits[page] = new Date().toISOString().slice(0, 10);
  learnPathQueueSave();
}

function learnPathApplyLevelStart(level) {
  if (level === 'profi' || level === 'fortgeschritten') {
    LEARN_STAGES.filter(stage => stage.n <= (level === 'profi' ? 5 : 2)).forEach(stage => {
      if (level === 'profi') learnPathState.checkpoints[stage.id] = true;
    });
    learnPathQueueSave();
  }
}

function learnPathSetUnlockAll(on) {
  if (typeof chrovaSetPrefs === 'function') chrovaSetPrefs({ unlockAll: Boolean(on) });
  else renderLearnPath();
}

function learnPathNextAction() {
  for (const stage of LEARN_STAGES) {
    if (!learnPathStageUnlocked(stage)) continue;
    const openItem = (stage.items || []).find(item => !learnPathItemDone(item));
    if (openItem) {
      return {
        stage,
        label: openItem.title,
        page: openItem.page,
        kind: 'item',
      };
    }
    if (
      !learnPathUnrestricted() &&
      !learnPathCheckpointPassed(stage.id) &&
      learnPathStageItemsDone(stage)
    ) {
      return {
        stage,
        label: `Checkpoint Stufe ${stage.n}`,
        page: 'learnpath',
        kind: 'checkpoint',
      };
    }
  }
  return {
    stage: LEARN_STAGES[LEARN_STAGES.length - 1],
    label: 'Pfad abgeschlossen — frei wiederholen',
    page: 'learnpath',
    kind: 'done',
  };
}

function learnPathProgressRatio() {
  const total = LEARN_STAGES.length;
  const done = LEARN_STAGES.filter(stage =>
    learnPathUnrestricted() ? learnPathStageItemsDone(stage) : learnPathStageComplete(stage),
  ).length;
  return { done, total, pct: total ? Math.round((done / total) * 100) : 0 };
}

function learnPathOpenItem(page) {
  if (typeof showPage === 'function') showPage(page);
}

function learnPathStartCheckpoint(stageId) {
  const stage = LEARN_STAGES.find(entry => entry.id === stageId);
  if (!stage || !learnPathStageUnlocked(stage)) return;
  learnPathCheckpointStage = stageId;
  renderLearnPath();
}

function learnPathAnswerCheckpoint(stageId, qIndex, optionIndex) {
  const stage = LEARN_STAGES.find(entry => entry.id === stageId);
  if (!stage) return;
  const key = `${stageId}:${qIndex}`;
  learnPathState.answers[key] = Number(optionIndex);
  const allAnswered = stage.checkpoint.every(
    (_, index) => learnPathState.answers[`${stageId}:${index}`] != null,
  );
  if (allAnswered) {
    const right = stage.checkpoint.filter(
      (question, index) => learnPathState.answers[`${stageId}:${index}`] === question.a,
    ).length;
    if (right >= 2) learnPathState.checkpoints[stageId] = true;
  }
  learnPathQueueSave();
  renderLearnPath();
  if (typeof chrovaApplyPersonalization === 'function') chrovaApplyPersonalization();
}

function learnPathCheckpointScore(stage) {
  return stage.checkpoint.filter(
    (question, index) => learnPathState.answers[`${stage.id}:${index}`] === question.a,
  ).length;
}

function renderLearnPathCheckpoint(stage) {
  const answered = stage.checkpoint.every(
    (_, index) => learnPathState.answers[`${stage.id}:${index}`] != null,
  );
  const score = learnPathCheckpointScore(stage);
  const passed = learnPathCheckpointPassed(stage.id);
  return `<div class="learn-checkpoint card">
    <div class="eyebrow">Checkpoint Stufe ${stage.n}</div>
    <h3>Kurzer Check, dann geht die nächste Stufe auf</h3>
    <p class="sub">Zwei von drei Fragen reichen. Du kannst den Check wiederholen.</p>
    ${stage.checkpoint
      .map((question, qIndex) => {
        const chosen = learnPathState.answers[`${stage.id}:${qIndex}`];
        return `<div class="learn-q"><b>${escapeHtml(question.q)}</b>
          <div class="learn-q-options">${question.options
            .map((option, optionIndex) => {
              const active = chosen === optionIndex;
              return `<button type="button" class="btn${active ? ' primary' : ''}" onclick="learnPathAnswerCheckpoint('${stage.id}', ${qIndex}, ${optionIndex})">${escapeHtml(option)}</button>`;
            })
            .join('')}</div></div>`;
      })
      .join('')}
    ${
      answered
        ? `<p class="learn-check-result">${
            passed
              ? `Bestanden mit ${score} von 3. Die nächste Stufe ist frei.`
              : `${score} von 3 — noch einmal in Ruhe lesen und erneut versuchen.`
          }</p>`
        : ''
    }
    <button class="btn" type="button" onclick="learnPathCheckpointStage = null; renderLearnPath()">Zurück zum Pfad</button>
  </div>`;
}

function renderLearnPath() {
  const root = $('#learnpathRoot');
  const teaser = $('#learnpathTeaser');
  const progress = learnPathProgressRatio();
  const next = learnPathNextAction();
  const unrestricted = learnPathUnrestricted();
  const prefs = typeof chrovaEffectivePrefs === 'function' ? chrovaEffectivePrefs() : null;

  if (teaser) {
    teaser.innerHTML = `<article class="card learn-teaser">
      <div>
        <div class="eyebrow">0 bis Master</div>
        <h2>Dein Lernpfad</h2>
        <p class="sub">${progress.done} von ${progress.total} Stufen · als Nächstes: ${escapeHtml(next.label)}</p>
      </div>
      <button class="btn primary" type="button" onclick="showPage('learnpath')">Lernpfad öffnen</button>
    </article>`;
  }

  if (!root) return;

  if (learnPathCheckpointStage) {
    const stage = LEARN_STAGES.find(entry => entry.id === learnPathCheckpointStage);
    if (stage) {
      root.innerHTML = renderLearnPathCheckpoint(stage);
      return;
    }
  }

  root.innerHTML = `<div class="top">
      <div>
        <div class="eyebrow">0 bis Master</div>
        <h1>Lern-Roadmap</h1>
        <div class="sub">Schritt für Schritt durch die vorhandenen Kurse — nichts davon verschwindet.</div>
      </div>
    </div>
    <article class="card learn-hero">
      <div>
        <div class="learn-progress-label">${progress.pct}% · ${progress.done} von ${progress.total} Stufen</div>
        <div class="learn-progress"><i style="width:${progress.pct}%"></i></div>
        <p class="sub">Nächster Schritt: ${escapeHtml(next.label)}</p>
      </div>
      <button class="btn primary" type="button" onclick="${
        next.kind === 'checkpoint'
          ? `learnPathStartCheckpoint('${next.stage.id}')`
          : next.kind === 'done'
            ? "showPage('academy')"
            : `learnPathOpenItem('${next.page}')`
      }">Nächster Schritt</button>
    </article>
    <label class="learn-unlock card">
      <input type="checkbox" ${unrestricted ? 'checked' : ''} ${
        prefs?.level === 'profi' ||
        (typeof chrovaIsAdminAccount === 'function' && chrovaIsAdminAccount())
          ? 'disabled'
          : ''
      } onchange="learnPathSetUnlockAll(this.checked)" />
      <span class="learn-unlock-copy"><b>Alle Stufen freischalten</b><small>Dann sind alle Kurse sofort offen, ohne Checkpoints.</small></span>
    </label>
    <div class="learn-path">
      ${LEARN_STAGES.map(stage => {
        const unlocked = learnPathStageUnlocked(stage);
        const complete = learnPathStageComplete(stage);
        const itemsDone = learnPathStageItemsDone(stage);
        return `<article class="card learn-stage${unlocked ? '' : ' locked'}${complete ? ' done' : ''}">
          <header>
            <span class="learn-stage-n">${stage.n}</span>
            <div>
              <h2>${escapeHtml(stage.title)}</h2>
              <p class="sub">${escapeHtml(stage.text)}</p>
            </div>
            <em>${complete ? 'fertig' : unlocked ? 'offen' : 'gesperrt'}</em>
          </header>
          <ul>${(stage.items || [])
            .map(item => {
              const done = learnPathItemDone(item);
              return `<li class="${done ? 'done' : ''}">
                <button type="button" class="learn-item" ${unlocked ? '' : 'disabled'} onclick="learnPathOpenItem('${item.page}')">
                  <span>${done ? '✓' : '○'}</span>
                  <b>${escapeHtml(item.title)}</b>
                </button>
              </li>`;
            })
            .join('')}</ul>
          ${
            unlocked && !unrestricted
              ? `<button class="btn${itemsDone ? ' primary' : ''}" type="button" onclick="learnPathStartCheckpoint('${stage.id}')">${
                  learnPathCheckpointPassed(stage.id)
                    ? 'Checkpoint wiederholen'
                    : 'Checkpoint starten'
                }</button>`
              : ''
          }
        </article>`;
      }).join('')}
    </div>`;
}

function learnPathSyncLockBanner(page) {
  const banner = $('#learnLockBanner');
  if (!banner) return;
  const locked =
    typeof chrovaAreaOn === 'function' &&
    CHROVA_LEARN_PAGES.has(page) &&
    !learnPathPageUnlocked(page);
  banner.classList.toggle('hide', !locked);
  if (!locked) {
    banner.innerHTML = '';
    return;
  }
  banner.innerHTML = `<div>
      <b>Diese Stufe ist noch zu.</b>
      <span>Arbeite zuerst den Lernpfad ab oder schalte alle Stufen frei.</span>
    </div>
    <button class="btn primary" type="button" onclick="showPage('learnpath')">Zum Lernpfad</button>`;
}

function learnPathTodayHint() {
  if (typeof chrovaAreaOn === 'function' && !chrovaAreaOn('trading')) return '';
  if (typeof chrovaEffectivePrefs === 'function' && chrovaEffectivePrefs().level === 'profi') {
    return '';
  }
  const next = learnPathNextAction();
  const progress = learnPathProgressRatio();
  return `<article class="card today-learn-hint">
    <div>
      <div class="eyebrow">Lernpfad · ${progress.pct}%</div>
      <b>${escapeHtml(next.label)}</b>
      <p class="sub">Stufe ${next.stage.n}: ${escapeHtml(next.stage.title)}</p>
    </div>
    <button class="btn primary" type="button" onclick="showPage('learnpath')">Nächster Schritt</button>
  </article>`;
}

function learnPathResetMemory() {
  learnPathState = learnPathEmpty();
  learnPathRemote = true;
  learnPathCheckpointStage = null;
  if (learnPathSaveTimer) {
    clearTimeout(learnPathSaveTimer);
    learnPathSaveTimer = null;
  }
}

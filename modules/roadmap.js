/* Trader-Weg: Welt-Karte wie bei Mario. Jede Welt hat Ziele, die nächste Welt
   öffnet sich erst, wenn alle Ziele der aktuellen erledigt sind.
   Fortschritt liegt als JSON in trader_roadmap.state (eine Zeile pro Nutzer). */

const ROADMAP_WORLDS = [
  {
    key: 'w1',
    icon: '🍄',
    title: 'Ausbildung',
    text: 'Grundlagen lernen und jeden Tag Tagebuch schreiben.',
    tasks: [
      { key: 'diary', label: '30 Tagebuch-Seiten', type: 'auto', target: 30 },
      { key: 'basics', label: 'Futures-Basics durchgearbeitet', type: 'check' },
      { key: 'footprint', label: 'Footprint-Schule durchgearbeitet', type: 'check' },
    ],
  },
  {
    key: 'w2',
    icon: '🎮',
    title: 'Demo-Konto',
    text: 'Üben ohne echtes Geld – mit Plan vor jedem Trade.',
    tasks: [
      { key: 'setup', label: 'Demo-Konto eingerichtet', type: 'check' },
      { key: 'realtime', label: 'Echtzeit-Daten statt 15 Min. verzögert', type: 'check' },
      { key: 'trades', label: 'Demo-Trades dokumentiert', type: 'counter', target: 25 },
      { key: 'stops', label: 'Stops im Schnitt unter 300 $', type: 'check' },
    ],
  },
  {
    key: 'w3',
    icon: '🏆',
    title: 'Prop-Challenge',
    text: 'Challenge kaufen und das Gewinnziel erreichen.',
    tasks: [
      { key: 'bought', label: 'Challenge gekauft', type: 'check' },
      { key: 'passed', label: 'Challenge bestanden', type: 'check' },
    ],
  },
  {
    key: 'w4',
    icon: '💸',
    title: 'Erste Auszahlung',
    text: 'Gewinntage sammeln und die erste Auszahlung holen.',
    tasks: [
      { key: 'days', label: 'Gewinntage mit mind. 250 $', type: 'counter', target: 5 },
      { key: 'payout', label: 'Erste Auszahlung erhalten', type: 'check' },
      { key: 'tax', label: '40–50 % für Steuern weggelegt', type: 'check' },
    ],
  },
  {
    key: 'w5',
    icon: '💰',
    title: 'Kapital aufbauen',
    text: 'Eigenes Trading-Kapital aus Auszahlungen ansparen.',
    tasks: [
      { key: 'capital', label: 'Trading-Kapital in $', type: 'amount', target: 10000 },
      { key: 'advisor', label: 'Termin Steuerberater oder Arbeiterkammer', type: 'check' },
    ],
  },
  {
    key: 'w6',
    icon: '🏰',
    title: 'Live-Trading',
    text: 'Mit eigenem Geld traden – klein anfangen.',
    tasks: [
      { key: 'account', label: 'Live-Konto eröffnet', type: 'check' },
      { key: 'first', label: 'Erster Live-Trade mit 1 MNQ', type: 'check' },
    ],
  },
];

let roadmapState = { tasks: {} };
let roadmapReady = true;
let roadmapOpenWorld = null;
let roadmapSaveTimer = null;
let roadmapCelebrated = null;

function isMissingRoadmapSchema(error) {
  const message = `${error?.code || ''} ${error?.message || ''}`.toLowerCase();
  return (
    message.includes('42p01') ||
    message.includes('pgrst205') ||
    (message.includes('trader_roadmap') && /does not exist|schema cache|not find/.test(message))
  );
}

async function loadRoadmap() {
  const roadmapQuery = sb.from('trader_roadmap').select('state');
  const { data, error } = await (
    typeof chrovaOwnRows === 'function' ? chrovaOwnRows(roadmapQuery) : roadmapQuery
  ).maybeSingle();
  if (error) {
    if (!isMissingRoadmapSchema(error)) throw error;
    roadmapReady = false;
    return;
  }
  roadmapReady = true;
  roadmapState = data?.state && typeof data.state === 'object' ? data.state : { tasks: {} };
  if (!roadmapState.tasks) roadmapState.tasks = {};
}

/* ---------- Fortschritt berechnen ---------- */

function roadmapDiaryCount() {
  return typeof diaryPages !== 'undefined' && Array.isArray(diaryPages) ? diaryPages.length : 0;
}

function roadmapTaskValue(world, task, state = roadmapState, diaryCount = roadmapDiaryCount()) {
  const saved = state.tasks?.[`${world.key}.${task.key}`] || {};
  if (task.type === 'auto') return Math.min(task.target, diaryCount);
  if (task.type === 'check') return saved.done ? 1 : 0;
  return Math.max(0, Number(saved.value) || 0);
}

function roadmapTaskDone(world, task, state, diaryCount) {
  const value = roadmapTaskValue(world, task, state, diaryCount);
  return task.type === 'check' ? value === 1 : value >= task.target;
}

function roadmapWorldDone(world, state, diaryCount) {
  return world.tasks.every(task => roadmapTaskDone(world, task, state, diaryCount));
}

/* Aktuelle Welt = erste, die noch nicht fertig ist. Alles danach bleibt gesperrt. */
function roadmapCurrentIndex(state = roadmapState, diaryCount = roadmapDiaryCount()) {
  const index = ROADMAP_WORLDS.findIndex(world => !roadmapWorldDone(world, state, diaryCount));
  return index === -1 ? ROADMAP_WORLDS.length : index;
}

/* ---------- Zeichnen ---------- */

function renderRoadmap() {
  const host = $('#traderWay');
  if (!host) return;
  if (!roadmapReady) {
    host.innerHTML =
      '<div class="task-setup-notice">Der Trader-Weg braucht noch die Migration <code>20261209_trader_roadmap.sql</code>.</div>';
    return;
  }
  const current = roadmapCurrentIndex();
  if (roadmapOpenWorld === null || roadmapOpenWorld > current)
    roadmapOpenWorld = Math.min(current, ROADMAP_WORLDS.length - 1);
  const allDone = current >= ROADMAP_WORLDS.length;

  const spots = roadmapSpots();
  const height = spots.at(-1).y + 90;
  const nodes = ROADMAP_WORLDS.map((world, index) => {
    const state = index < current ? 'done' : index === current ? 'current' : 'locked';
    const done = world.tasks.filter(task => roadmapTaskDone(world, task)).length;
    return `
      <button type="button" class="way-node ${state} ${index === roadmapOpenWorld ? 'open' : ''}"
        style="left:${spots[index].x}%;top:${spots[index].y}px" onclick="openRoadmapWorld(${index})"
        aria-label="Welt ${index + 1}: ${escapeHtml(world.title)}">
        ${state === 'current' ? '<span class="way-hero">🏃‍♂️</span>' : ''}
        <span class="way-bubble">${state === 'locked' ? '🔒' : world.icon}${state === 'done' ? '<i class="way-check" aria-hidden="true">✓</i>' : ''}</span>
        <span class="way-label"><b>Welt ${index + 1}</b>${escapeHtml(world.title)}</span>
        <span class="way-stars">${state === 'done' ? '★★★' : `${done}/${world.tasks.length}`}</span>
      </button>`;
  }).join('');

  const world = ROADMAP_WORLDS[roadmapOpenWorld];
  const locked = roadmapOpenWorld > current;
  const diaryCount = roadmapDiaryCount();
  const tasks = world.tasks
    .map(task => {
      const id = `${world.key}.${task.key}`;
      const value = roadmapTaskValue(world, task, roadmapState, diaryCount);
      const done = roadmapTaskDone(world, task, roadmapState, diaryCount);
      const disabled = locked ? 'disabled' : '';
      let control = '';
      if (task.type === 'check')
        control = `<input type="checkbox" ${done ? 'checked' : ''} ${disabled}
          onchange="toggleRoadmapTask('${id}', this.checked)" aria-label="${escapeHtml(task.label)}">`;
      else if (task.type === 'counter')
        control = `<span class="way-counter">
          <button type="button" class="btn" ${disabled} onclick="stepRoadmapTask('${id}', -1)">−</button>
          <b>${value}/${task.target}</b>
          <button type="button" class="btn" ${disabled} onclick="stepRoadmapTask('${id}', 1)">+</button></span>`;
      else if (task.type === 'amount')
        control = `<input class="way-amount" type="number" min="0" step="100" value="${value}" ${disabled}
          onchange="setRoadmapAmount('${id}', this.value)" aria-label="${escapeHtml(task.label)}">`;
      else control = `<b class="way-auto">${value}/${task.target}</b>`;
      const progress =
        task.type === 'check' ? (done ? 100 : 0) : Math.min(100, (value / task.target) * 100);
      return `
        <li class="way-task ${done ? 'done' : ''}">
          <div class="way-task-head">
            <span>${done ? '✅ ' : ''}${escapeHtml(task.label)}${task.type === 'auto' ? ' <small>(zählt automatisch)</small>' : ''}</span>
            ${control}
          </div>
          ${task.type === 'check' ? '' : `<div class="way-progress"><div style="width:${progress}%"></div></div>`}
        </li>`;
    })
    .join('');

  const overall = Math.round(
    (Math.min(current, ROADMAP_WORLDS.length) / ROADMAP_WORLDS.length) * 100,
  );
  host.innerHTML = `
    <div class="way-head">
      <div>
        <div class="eyebrow">Mein Trader-Weg</div>
        <h2>${allDone ? '🏰 Ziel erreicht – du bist Live-Trader!' : `Welt ${current + 1} von ${ROADMAP_WORLDS.length}: ${escapeHtml(ROADMAP_WORLDS[current].title)}`}</h2>
      </div>
      <div class="way-overall" aria-label="${overall} Prozent geschafft">
        <b>${overall}%</b><small>geschafft</small>
      </div>
    </div>
    <div class="way-map" style="height:${height}px">
      <div class="way-cloud c1"></div><div class="way-cloud c2"></div><div class="way-cloud c3"></div>
      <div class="way-stars-bg"></div>
      <svg class="way-path" viewBox="0 0 100 ${height}" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="wayDoneGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#ffd60a" />
            <stop offset="1" stop-color="#ff375f" />
          </linearGradient>
        </defs>
        <path class="way-road-glow" d="${roadmapRoad(spots.slice(0, current + 1))}" />
        <path class="way-road" d="${roadmapRoad(spots)}" />
        <path class="way-road-done" d="${roadmapRoad(spots.slice(0, current + 1))}" />
      </svg>
      ${nodes}
    </div>
    <div class="card way-detail ${locked ? 'locked' : ''}">
      <h3>${world.icon} Welt ${roadmapOpenWorld + 1}: ${escapeHtml(world.title)}</h3>
      <p class="sub">${locked ? '🔒 Gesperrt – erst die aktuelle Welt schaffen.' : escapeHtml(world.text)}</p>
      <ul class="way-tasks">${tasks}</ul>
    </div>`;
  roadmapCelebrate(current);
}

/* Kurvige Strecke von oben nach unten, abwechselnd links und rechts. */
function roadmapSpots() {
  const xs = [22, 74, 32, 78, 24, 64];
  return ROADMAP_WORLDS.map((_, index) => ({ x: xs[index % xs.length], y: 100 + index * 130 }));
}

function roadmapRoad(spots) {
  if (spots.length < 2) return '';
  return spots.reduce((path, spot, index) => {
    if (!index) return `M ${spot.x} ${spot.y}`;
    const previous = spots[index - 1];
    const middle = (previous.y + spot.y) / 2;
    return `${path} C ${previous.x} ${middle}, ${spot.x} ${middle}, ${spot.x} ${spot.y}`;
  }, '');
}

function roadmapCelebrate(current) {
  if (roadmapCelebrated === null) {
    roadmapCelebrated = current; // beim ersten Laden nicht feiern
    return;
  }
  if (current <= roadmapCelebrated) {
    roadmapCelebrated = current;
    return;
  }
  roadmapCelebrated = current;
  const finished = ROADMAP_WORLDS[current - 1];
  const banner = document.createElement('div');
  banner.className = 'way-win';
  banner.innerHTML = `<div>⭐ Welt ${current} geschafft! ⭐<small>${escapeHtml(finished.title)} erledigt${
    current < ROADMAP_WORLDS.length
      ? ` – weiter zu Welt ${current + 1}: ${escapeHtml(ROADMAP_WORLDS[current].title)}`
      : ''
  }</small></div>`;
  document.body.appendChild(banner);
  setTimeout(() => banner.remove(), 3200);
}

/* ---------- Aktionen ---------- */

function openRoadmapWorld(index) {
  roadmapOpenWorld = index;
  renderRoadmap();
}

function roadmapWorldOf(id) {
  return ROADMAP_WORLDS.findIndex(world => id.startsWith(`${world.key}.`));
}

function roadmapEditable(id) {
  return roadmapWorldOf(id) <= roadmapCurrentIndex();
}

function updateRoadmapTask(id, patch) {
  if (!roadmapEditable(id)) return;
  roadmapState.tasks[id] = {
    ...(roadmapState.tasks[id] || {}),
    ...patch,
    at: new Date().toISOString(),
  };
  renderRoadmap();
  clearTimeout(roadmapSaveTimer);
  roadmapSaveTimer = setTimeout(saveRoadmap, 600);
}

function toggleRoadmapTask(id, done) {
  updateRoadmapTask(id, { done: Boolean(done) });
}

function stepRoadmapTask(id, delta) {
  const value = Math.max(0, (Number(roadmapState.tasks[id]?.value) || 0) + delta);
  updateRoadmapTask(id, { value });
}

function setRoadmapAmount(id, raw) {
  updateRoadmapTask(id, { value: Math.max(0, Math.round(Number(raw) || 0)) });
}

async function saveRoadmap() {
  const { error } = await sb
    .from('trader_roadmap')
    .upsert(
      { user_id: currentUser.id, state: roadmapState, updated_at: new Date().toISOString() },
      { onConflict: 'user_id' },
    );
  if (error) {
    console.error(error);
    alert(`Trader-Weg konnte nicht gespeichert werden: ${error.message}`);
  }
}

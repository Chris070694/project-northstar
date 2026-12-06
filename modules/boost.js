/* Lern-Boost: XP, Level, Serie (Streak), Tagesmission und Farben fuer alle
   Kurse (Orderflow-Bootcamp, Fabio, Footprint-Schule, Intentios, Tom Vorwald, Futures-Basics).

   Muss NACH allen Kurs-Modulen geladen werden. Es haengt sich an deren globale
   Funktionen (render*, open*Lesson, answer*, Trainer) und an saveOrderflow, ohne
   die Kurs-Module selbst zu aendern.

   Gespeichert wird in derselben Zeile orderflow_progress unter
   answers.__days = { 'JJJJ-MM-TT': { l, q, c, done } } (Lektionen, Fragen,
   Trainer-Kerzen, Mission geschafft). XP werden daraus und aus dem
   vorhandenen Fortschritt berechnet, nichts wird doppelt gezaehlt. */

const BOOST_MISSION = { l: 1, q: 5, c: 10 };
const BOOST_XP = { lesson: 10, right: 5, wrong: 1, candle: 2, mission: 20 };
const BOOST_TITLES = [
  'Neuling',
  'Chart-Leser',
  'Auktions-Schüler',
  'Profil-Kenner',
  'Footprint-Leser',
  'Orderflow-Trader',
  'Tape-Reader',
  'Level-Jäger',
  'Markt-Profi',
  'Orderflow-Meister',
  'Legende',
];

let boostPending = { l: 0, q: 0, c: 0, xp: 0 };

/* ---------- Rechnen ---------- */

function boostToday(date = new Date()) {
  const p = n => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
}

function boostDays() {
  const days = orderflowProgress.answers.__days;
  return days && typeof days === 'object' ? days : {};
}

function boostDay(key = boostToday()) {
  const d = boostDays()[key] || {};
  return { l: d.l || 0, q: d.q || 0, c: d.c || 0, done: !!d.done };
}

function boostXp() {
  const answers = orderflowProgress.answers;
  let xp = Object.keys(orderflowProgress.read || {}).length * BOOST_XP.lesson;
  Object.values(answers).forEach(v => {
    if (v === true) xp += BOOST_XP.right;
    else if (v === false) xp += BOOST_XP.wrong;
  });
  const t = answers.fpTrainer || {};
  xp += ((Number(t.auktion?.r) || 0) + (Number(t.ungleich?.r) || 0)) * BOOST_XP.candle;
  Object.values(boostDays()).forEach(d => {
    if (d && d.done) xp += BOOST_XP.mission;
  });
  return xp;
}

/* Level n beginnt bei 25·(n−1)·(n+2) XP: 0, 100, 250, 450, 700, … */
function boostLevelStart(n) {
  return 25 * (n - 1) * (n + 2);
}

function boostLevel(xp = boostXp()) {
  let n = 1;
  while (boostLevelStart(n + 1) <= xp) n++;
  const from = boostLevelStart(n);
  const to = boostLevelStart(n + 1);
  return {
    n,
    title: BOOST_TITLES[Math.min(n - 1, BOOST_TITLES.length - 1)],
    xp,
    from,
    to,
    pct: Math.round((100 * (xp - from)) / (to - from)),
  };
}

function boostActiveDays() {
  const set = new Set(
    Object.entries(boostDays())
      .filter(([, d]) => d && (d.l || d.q || d.c))
      .map(([k]) => k),
  );
  Object.values(orderflowProgress.read || {}).forEach(v => {
    if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)) set.add(v);
  });
  return set;
}

/* Serie: Tage am Stueck mit Lernen. Heute noch nichts gemacht = die Serie bis
   gestern zaehlt weiter, reisst erst morgen. */
function boostStreak(now = new Date()) {
  const days = boostActiveDays();
  const day = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const todayActive = days.has(boostToday(day));
  if (!todayActive) day.setDate(day.getDate() - 1);
  let n = 0;
  while (days.has(boostToday(day))) {
    n++;
    day.setDate(day.getDate() - 1);
  }
  return { n, todayActive };
}

function boostMissionState(key = boostToday()) {
  const d = boostDay(key);
  const items = [
    { k: 'l', label: 'Lektion lesen', icon: '📖', have: d.l, need: BOOST_MISSION.l },
    { k: 'q', label: 'Quizfragen', icon: '❓', have: d.q, need: BOOST_MISSION.q },
    { k: 'c', label: 'Trainer-Kerzen', icon: '🕯️', have: d.c, need: BOOST_MISSION.c },
  ];
  return { items, complete: items.every(i => i.have >= i.need), done: d.done };
}

/* ---------- Mitzaehlen ---------- */

function boostApplyPending() {
  const p = boostPending;
  if (!p.l && !p.q && !p.c) return null;
  /* Neue Lektionen stehen schon in read, bevor gespeichert wird */
  const before = boostXp() - p.xp;
  const levelBefore = boostLevel(before).n;
  const key = boostToday();
  const days = { ...boostDays() };
  const d = { ...boostDay(key) };
  d.l += p.l;
  d.q += p.q;
  d.c += p.c;
  days[key] = d;
  orderflowProgress.answers.__days = days;
  boostPending = { l: 0, q: 0, c: 0, xp: 0 };
  let missionNow = false;
  if (!d.done && boostMissionState(key).complete) {
    d.done = true;
    missionNow = true;
  }
  const after = boostXp();
  return { gained: after - before, levelUp: boostLevel(after).n > levelBefore, missionNow };
}

function boostToast(text, big = false) {
  if (typeof document === 'undefined' || !document.body) return;
  const el = document.createElement('div');
  el.className = `bx-toast${big ? ' big' : ''}`;
  el.textContent = text;
  document.body.appendChild(el);
  setTimeout(() => el.classList.add('out'), big ? 2600 : 1400);
  setTimeout(() => el.remove(), big ? 3200 : 2000);
}

function boostCelebrate(result) {
  if (!result) return;
  if (result.missionNow) boostToast(`Tagesmission geschafft! +${BOOST_XP.mission} XP 🎉`, true);
  else if (result.gained > 0) boostToast(`+${result.gained} XP`);
  if (result.levelUp) {
    const lv = boostLevel();
    setTimeout(() => boostToast(`Level ${lv.n}: ${lv.title} 🚀`, true), 600);
  }
}

/* ---------- Anzeige ---------- */

const BOOST_COURSES = [
  {
    key: 'orderflow',
    root: 'orderflowRoot',
    view: () => orderflowView,
    next: () => (typeof orderflowNextLesson === 'function' ? orderflowNextLesson() : null),
    open: id => openOrderflowLesson(id),
    quiz: () => (typeof ORDERFLOW_QUIZ !== 'undefined' ? ORDERFLOW_QUIZ : {}),
    start: (ids, label) => startOrderflowQuizWith(ids, label),
  },
  {
    key: 'fabio',
    root: 'fabioRoot',
    view: () => fabioView,
    next: () => fabioNextLesson(),
    open: id => openFabioLesson(id),
    quiz: () => FABIO_QUIZ,
    start: (ids, label) => startFabioQuizWith(ids, label),
  },
  {
    key: 'footprint',
    root: 'footprintRoot',
    view: () => footprintView,
    next: () => footprintNextLesson(),
    open: id => openFootprintLesson(id),
    quiz: () => FOOTPRINT_QUIZ,
    start: (ids, label) => startFootprintQuizWith(ids, label),
  },
  {
    key: 'intentios',
    root: 'intentiosRoot',
    view: () => intentiosView,
    next: () => intentiosNextLesson(),
    open: id => openIntentiosLesson(id),
    quiz: () => INTENTIOS_QUIZ,
    start: (ids, label) => startIntentiosQuizWith(ids, label),
  },
  {
    key: 'vorwald',
    root: 'vorwaldRoot',
    view: () => vorwaldView,
    next: () => vorwaldNextLesson(),
    open: id => openVorwaldLesson(id),
    quiz: () => VORWALD_QUIZ,
    start: (ids, label) => startVorwaldQuizWith(ids, label),
  },
  {
    key: 'basics',
    root: 'basicsRoot',
    view: () => basicsView,
    next: () => basicsNextLesson(),
    open: id => openBasicsLesson(id),
    quiz: () => BASICS_QUIZ,
    start: (ids, label) => startBasicsQuizWith(ids, label),
  },
].filter(c => {
  try {
    c.view();
    return true;
  } catch (err) {
    return false; /* Kurs-Modul nicht geladen */
  }
});

function boostCourse(key) {
  return BOOST_COURSES.find(c => c.key === key) || null;
}

function boostCard(course) {
  const lv = boostLevel();
  const streak = boostStreak();
  const mission = boostMissionState();
  const rows = mission.items
    .map(i => {
      const pct = Math.min(100, Math.round((100 * i.have) / i.need));
      const ok = i.have >= i.need;
      return `<button class="bx-row ${ok ? 'ok' : ''}" onclick="boostGo('${course.key}', '${i.k}')">
        <span class="bx-ico">${ok ? '✅' : i.icon}</span>
        <span class="bx-lbl">${i.label}<small>${Math.min(i.have, i.need)}/${i.need}</small></span>
        <span class="bx-mini"><i style="width:${pct}%"></i></span>
      </button>`;
    })
    .join('');
  const flame = streak.n ? `🔥 ${streak.n} ${streak.n === 1 ? 'Tag' : 'Tage'}` : '🔥 Starte heute';
  const flameHint = streak.n && !streak.todayActive ? '<small>heute noch offen</small>' : '';
  return `<div class="card bx-card ${mission.done ? 'bx-done' : ''}">
    <div class="bx-top">
      <div class="bx-level">
        <span class="bx-badge">${lv.n}</span>
        <div><b>${escapeHtml(lv.title)}</b><small>${lv.xp} / ${lv.to} XP</small></div>
      </div>
      <div class="bx-streak ${streak.todayActive ? 'on' : ''}">${flame}${flameHint}</div>
    </div>
    <div class="bx-xpbar"><i style="width:${lv.pct}%"></i></div>
    <div class="bx-mission-head">
      <h4>${mission.done ? 'Tagesmission geschafft 🎉' : 'Tagesmission'}</h4>
      <small>${mission.done ? 'Morgen gibt’s eine neue.' : `+${BOOST_XP.mission} XP Bonus`}</small>
    </div>
    <div class="bx-rows">${rows}</div>
  </div>`;
}

function boostPartOf(id) {
  const m = String(id || '').match(/(\d+)\./);
  return m ? Number(m[1]) : 0;
}

function boostDecorate(course) {
  if (typeof document === 'undefined') return;
  const root = $(`#${course.root}`);
  if (!root || typeof root.querySelector !== 'function') return;
  const view = course.view() || {};
  root.dataset.part = view.mode === 'lesson' ? String(boostPartOf(view.id) % 8) : '';
  if (view.mode === 'overview' || !view.mode) {
    const wrap = document.createElement('div');
    wrap.innerHTML = boostCard(course);
    root.prepend(wrap.firstElementChild);
  }
}

/* Mission-Knopf: Lektion, gemischtes Quiz oder Trainer. */
function boostGo(courseKey, what) {
  const course = boostCourse(courseKey);
  if (!course) return;
  if (what === 'l') {
    const next = course.next();
    if (next) course.open(next.lesson.id);
    else boostToast('Alles gelesen 💪 Öffne eine Lektion zum Wiederholen.');
    return;
  }
  if (what === 'q') {
    const ids = boostQuizIds(course.quiz(), 5);
    if (ids.length) course.start(ids, 'Tagesmission · 5 Fragen');
    return;
  }
  if (what === 'c' && typeof startFootprintTrainer === 'function') {
    if (courseKey !== 'footprint' && typeof showPage === 'function') showPage('footprint');
    startFootprintTrainer('auktion');
  }
}

/* Falsche zuerst, dann noch nie beantwortete, dann der Rest — gemischt. */
function boostQuizIds(quiz, count) {
  const all = Object.values(quiz || {})
    .flat()
    .map(q => q.id);
  const a = orderflowProgress.answers;
  const pick = list => orderflowShuffle(list);
  const wrong = pick(all.filter(id => a[id] === false));
  const fresh = pick(all.filter(id => a[id] === undefined));
  const rest = pick(all.filter(id => a[id] === true));
  return wrong.concat(fresh, rest).slice(0, count);
}

/* ---------- Bloecke: Ablauf-Kette und Footprint-Kerzen in allen Kursen ---------- */

function boostFlow(steps) {
  return `<div class="bx-flow">${steps
    .map((s, i) => `${i ? '<i>→</i>' : ''}<span class="c${i % 6}">${orderflowInline(s)}</span>`)
    .join('')}</div>`;
}

/* ---------- Anhaengen an die Kurs-Module ---------- */

function boostWrap(name, wrapper) {
  const orig = globalThis[name];
  if (typeof orig !== 'function') return;
  globalThis[name] = wrapper(orig);
}

(() => {
  boostWrap(
    'orderflowBlocks',
    orig => blocks =>
      blocks
        .map(block => {
          if (block.flow) return boostFlow(block.flow);
          if (block.fp && typeof footprintCandle === 'function') {
            return `<figure class="fp-figure bx-fp">${footprintCandle(block.fp)}${
              block.cap ? `<figcaption>${orderflowInline(block.cap)}</figcaption>` : ''
            }</figure>`;
          }
          return orig([block]);
        })
        .join(''),
  );

  boostWrap('saveOrderflow', orig => async (...args) => {
    const result = boostApplyPending();
    const out = await orig(...args);
    boostCelebrate(result);
    if (result) BOOST_COURSES.forEach(c => c.view().mode === 'overview' && boostRerender(c));
    return out;
  });

  const lessonOpeners = {
    openOrderflowLesson: () => orderflowProgress.read,
    openFabioLesson: () => orderflowProgress.read,
    openFootprintLesson: () => orderflowProgress.read,
    openIntentiosLesson: () => orderflowProgress.read,
    openVorwaldLesson: () => orderflowProgress.read,
    openBasicsLesson: () => orderflowProgress.read,
  };
  Object.keys(lessonOpeners).forEach(name =>
    boostWrap(name, orig => async id => {
      /* Jede geoeffnete Lektion zaehlt fuer die Mission, auch Wiederholen.
         XP gibt es nur fuer neue Lektionen (aus read berechnet). */
      const known = !!orderflowProgress.read[id];
      boostPending.l++;
      if (!known) boostPending.xp += BOOST_XP.lesson;
      const out = await orig(id);
      if (known) await saveOrderflow();
      return out;
    }),
  );

  const answerers = {
    answerOrderflow: () => (typeof orderflowQuiz !== 'undefined' ? orderflowQuiz : null),
    answerFabio: () => (typeof fabioQuiz !== 'undefined' ? fabioQuiz : null),
    answerFootprint: () => (typeof footprintQuiz !== 'undefined' ? footprintQuiz : null),
    answerIntentios: () => (typeof intentiosQuiz !== 'undefined' ? intentiosQuiz : null),
    answerVorwald: () => (typeof vorwaldQuiz !== 'undefined' ? vorwaldQuiz : null),
    answerBasics: () => (typeof basicsQuiz !== 'undefined' ? basicsQuiz : null),
  };
  Object.entries(answerers).forEach(([name, getQuiz]) =>
    boostWrap(name, orig => async index => {
      const quiz = getQuiz();
      if (quiz && !quiz.answered && quiz.options && quiz.options[index]) boostPending.q++;
      return orig(index);
    }),
  );

  boostWrap('checkFootprintAuction', orig => async () => {
    const t = footprintTrainer;
    if (t && !t.checked && t.answer.hi && t.answer.lo) boostPending.c++;
    return orig();
  });
  boostWrap('answerFootprintCell', orig => async (row, side) => {
    const t = footprintTrainer;
    if (t && t.mode === 'ungleich' && !t.checked) boostPending.c++;
    return orig(row, side);
  });

  BOOST_COURSES.forEach(course => {
    const name = `render${course.key[0].toUpperCase()}${course.key.slice(1)}`;
    boostWrap(name, orig => (...args) => {
      const out = orig(...args);
      boostDecorate(course);
      return out;
    });
  });
})();

function boostRerender(course) {
  const name = `render${course.key[0].toUpperCase()}${course.key.slice(1)}`;
  if (typeof globalThis[name] === 'function') globalThis[name]();
}

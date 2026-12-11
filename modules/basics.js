/* Futures-Basics: das Fundament fuer alle Kurse (Boerse, Produkte, Kontrakt,
   Tick, Rollover, Margin, Ordertypen) — lesen und Quiz, unterwegs am Handy.

   Baut auf orderflow.js auf und muss danach geladen werden: Darstellung
   (orderflowBlocks, orderflowBar, orderflowShuffle) und Speicherung teilen sich
   alle Kurse. Der Fortschritt liegt in derselben Zeile orderflow_progress —
   die IDs tragen "gb" davor, damit nichts mit den anderen Kursen
   kollidiert. Jeder Kurs zaehlt nur seine eigenen IDs. */

let basicsView = { mode: 'overview' };
let basicsQuiz = null;

/* ---------- Abfragen auf den Inhalt ---------- */

function basicsAllLessons() {
  return BASICS_PARTS.flatMap(part => part.lessons.map(lesson => ({ part, lesson })));
}

function basicsFindLesson(id) {
  return basicsAllLessons().find(entry => entry.lesson.id === id) || null;
}

function basicsQuestion(id) {
  const partId = id.slice(2).split('-')[0];
  return (BASICS_QUIZ[partId] || []).find(q => q.id === id) || null;
}

function basicsStats() {
  const lessons = basicsAllLessons().map(entry => entry.lesson);
  const questions = Object.values(BASICS_QUIZ).flat();
  const answers = orderflowProgress.answers;
  return {
    lessons: lessons.length,
    read: lessons.filter(lesson => orderflowProgress.read[lesson.id]).length,
    questions: questions.length,
    right: questions.filter(q => answers[q.id] === true).length,
    wrong: questions.filter(q => answers[q.id] === false).length,
  };
}

function basicsPartScore(partId) {
  const questions = BASICS_QUIZ[partId] || [];
  return {
    total: questions.length,
    right: questions.filter(q => orderflowProgress.answers[q.id] === true).length,
  };
}

/* Wie beim Bootcamp: weiter nach der zuletzt gelesenen Lektion. */
function basicsNextLesson() {
  const order = basicsAllLessons();
  const unread = entry => !orderflowProgress.read[entry.lesson.id];
  let last = -1;
  order.forEach((entry, i) => {
    if (!unread(entry)) last = i;
  });
  return order.slice(last + 1).find(unread) || order.find(unread) || null;
}

function basicsWrongIds() {
  return Object.values(BASICS_QUIZ)
    .flat()
    .filter(q => orderflowProgress.answers[q.id] === false)
    .map(q => q.id);
}

function basicsLessonNumber(lesson) {
  return lesson.id.slice(2);
}

/* ---------- Darstellung ---------- */

function renderBasicsOverview() {
  const stats = basicsStats();
  const next = basicsNextLesson();
  const wrong = basicsWrongIds().length;
  const partCards = BASICS_PARTS.map(part => {
    const readCount = part.lessons.filter(l => orderflowProgress.read[l.id]).length;
    const score = basicsPartScore(part.id);
    const done = readCount === part.lessons.length;
    const lessons = part.lessons
      .map(
        lesson => `<button class="of-lesson-link ${orderflowProgress.read[lesson.id] ? 'read' : ''}"
          onclick="openBasicsLesson('${lesson.id}')">
          <span class="of-check">${orderflowProgress.read[lesson.id] ? '✓' : ''}</span>
          <span>${escapeHtml(lesson.title)}</span></button>`,
      )
      .join('');
    const quizButton = score.total
      ? `<button class="btn ${score.right === score.total ? '' : 'primary'}"
          onclick="startBasicsQuiz('${part.id}')">Quiz · ${score.right}/${score.total}</button>`
      : '';
    return `<div class="card of-part ${done ? 'done' : ''}">
      <div class="of-part-head">
        <span class="of-part-num">${part.id}</span>
        <div>
          <h3>${escapeHtml(`Teil ${part.id} – ${part.title}`)}</h3>
          <small>${readCount}/${part.lessons.length} gelesen</small>
        </div>
      </div>
      <div class="of-lessons">${lessons}</div>
      ${quizButton ? `<div class="actions">${quizButton}</div>` : ''}
    </div>`;
  }).join('');
  return `
    <div class="card of-hero">
      <div class="of-hero-stats">
        <div><span>Gelesen</span><b>${stats.read}/${stats.lessons}</b>${orderflowBar(stats.read, stats.lessons)}</div>
        <div><span>Quiz richtig</span><b>${stats.right}/${stats.questions}</b>${orderflowBar(stats.right, stats.questions)}</div>
      </div>
      ${
        next
          ? `<p class="of-next-lesson"><span>${stats.read ? 'Als Nächstes' : 'Los geht’s mit'}</span>${escapeHtml(`${basicsLessonNumber(next.lesson)} ${next.lesson.title}`)}</p>`
          : '<p class="of-done-note">Alles gelesen 💪</p>'
      }
      <div class="actions">
        ${
          next
            ? `<button class="btn primary" onclick="openBasicsLesson('${next.lesson.id}')">${stats.read ? 'Weiterlesen' : 'Starten'}</button>`
            : ''
        }
        <button class="btn" onclick="startBasicsWrongQuiz()" ${wrong ? '' : 'disabled'}>Fehler üben (${wrong})</button>
      </div>
      ${orderflowRemote ? '' : '<p class="of-hint">Fortschritt liegt nur auf diesem Gerät, bis die Tabelle orderflow_progress angelegt ist.</p>'}
    </div>
    ${typeof renderLearnResetCard === 'function' ? renderLearnResetCard('basics') : ''}
    <div class="of-parts">${partCards}</div>`;
}

function renderBasicsLesson(id) {
  const found = basicsFindLesson(id);
  if (!found) return renderBasicsOverview();
  const { part, lesson } = found;
  const all = basicsAllLessons();
  const index = all.findIndex(entry => entry.lesson.id === id);
  const prev = all[index - 1];
  const next = all[index + 1];
  const lastOfPart = !next || next.part.id !== part.id;
  const hasQuiz = (BASICS_QUIZ[part.id] || []).length > 0;
  const intro = part.lessons[0].id === id && part.intro.length ? orderflowBlocks(part.intro) : '';
  return `
    <div class="of-crumbs">
      <button class="btn" onclick="showBasicsOverview()">← Übersicht</button>
      <span>${escapeHtml(`Teil ${part.id}`)}</span>
    </div>
    <article class="card of-lesson">
      ${intro ? `<div class="of-intro">${intro}</div>` : ''}
      <h2>${escapeHtml(`${basicsLessonNumber(lesson)} ${lesson.title}`)}</h2>
      ${orderflowBlocks(lesson.blocks)}
    </article>
    <div class="of-pager">
      ${prev ? `<button class="btn" onclick="openBasicsLesson('${prev.lesson.id}')">← ${escapeHtml(basicsLessonNumber(prev.lesson))}</button>` : '<span></span>'}
      ${
        lastOfPart && hasQuiz
          ? `<button class="btn primary" onclick="startBasicsQuiz('${part.id}')">Quiz zu Teil ${part.id}</button>`
          : next
            ? `<button class="btn primary" onclick="openBasicsLesson('${next.lesson.id}')">Weiter: ${escapeHtml(basicsLessonNumber(next.lesson))} →</button>`
            : '<span></span>'
      }
    </div>`;
}

function renderBasicsQuestion() {
  const quiz = basicsQuiz;
  const q = basicsQuestion(quiz.ids[quiz.pos]);
  const answered = quiz.answered;
  const options = quiz.options
    .map((option, k) => {
      let cls = '';
      if (answered) {
        if (option.ok) cls = 'right';
        else if (k === answered.pick) cls = 'wrong';
        else cls = 'dim';
      }
      return `<button class="of-opt ${cls}" onclick="answerBasics(${k})" ${answered ? 'disabled' : ''}>
        ${escapeHtml(option.text)}</button>`;
    })
    .join('');
  const last = quiz.pos + 1 >= quiz.ids.length;
  return `
    <div class="of-crumbs">
      <button class="btn" onclick="showBasicsOverview()">← Übersicht</button>
      <span>${escapeHtml(quiz.label)} · ${quiz.pos + 1}/${quiz.ids.length}</span>
    </div>
    ${orderflowBar(quiz.pos, quiz.ids.length)}
    <div class="card of-quiz">
      <h3>${escapeHtml(q.q)}</h3>
      <div class="of-opts">${options}</div>
      ${
        answered
          ? `<div class="of-explain ${answered.ok ? 'ok' : 'no'}">
              <b>${answered.ok ? 'Richtig!' : 'Leider falsch.'}</b>${escapeHtml(q.e)}</div>
             <button class="btn primary of-next" onclick="nextBasicsQuestion()">${last ? 'Ergebnis' : 'Weiter'}</button>`
          : ''
      }
    </div>`;
}

function renderBasicsResult() {
  const quiz = basicsQuiz;
  const pct = Math.round((100 * quiz.right) / quiz.ids.length);
  const msg =
    pct === 100
      ? 'Perfekt, Bro. Weiter zum nächsten Teil!'
      : pct >= 70
        ? 'Stark. Die Fehler kurz nochmal anschauen.'
        : 'Lies die Lektionen nochmal und probier es dann erneut.';
  return `
    <div class="card of-result">
      <small>${escapeHtml(quiz.label)}</small>
      <div class="of-big">${quiz.right}/${quiz.ids.length}</div>
      <p>${msg}</p>
      <div class="actions">
        <button class="btn" onclick="restartBasicsQuiz()">Nochmal</button>
        <button class="btn primary" onclick="showBasicsOverview()">Übersicht</button>
      </div>
    </div>`;
}

function renderBasics() {
  const root = $('#basicsRoot');
  if (root) {
    const mode = basicsView.mode;
    root.innerHTML =
      mode === 'lesson'
        ? renderBasicsLesson(basicsView.id)
        : mode === 'quiz'
          ? renderBasicsQuestion()
          : mode === 'result'
            ? renderBasicsResult()
            : renderBasicsOverview();
  }
  renderBasicsTeaser();
}

/* Karte in der Academy, ganz oben vor den anderen Kursen. */
function renderBasicsTeaser() {
  const box = $('#basicsTeaser');
  if (!box) return;
  const stats = basicsStats();
  box.innerHTML = `<div class="card of-teaser" onclick="showPage('basics')">
    <div>
      <div class="eyebrow">Kurs</div>
      <h3>Futures-Basics</h3>
      <small>${stats.read}/${stats.lessons} Lektionen · ${stats.right}/${stats.questions} Quiz richtig</small>
    </div>
    <button class="btn primary">Öffnen</button>
  </div>`;
}

/* ---------- Aktionen ---------- */

function showBasicsOverview() {
  basicsView = { mode: 'overview' };
  renderBasics();
  orderflowScrollTop();
}

async function openBasicsLesson(id) {
  basicsView = { mode: 'lesson', id };
  renderBasics();
  orderflowScrollTop();
  if (!orderflowProgress.read[id]) {
    orderflowProgress.read[id] = new Date().toISOString().slice(0, 10);
    await saveOrderflow();
    renderBasicsTeaser();
  }
}

function basicsPrepareQuestion() {
  const q = basicsQuestion(basicsQuiz.ids[basicsQuiz.pos]);
  basicsQuiz.options = orderflowShuffle(q.o.map((text, k) => ({ text, ok: k === 0 })));
  basicsQuiz.answered = null;
}

function startBasicsQuizWith(ids, label) {
  if (!ids.length) return;
  basicsQuiz = { ids, label, pos: 0, right: 0 };
  basicsPrepareQuestion();
  basicsView = { mode: 'quiz' };
  renderBasics();
  orderflowScrollTop();
}

function startBasicsQuiz(partId) {
  const part = BASICS_PARTS.find(p => String(p.id) === String(partId));
  const ids = (BASICS_QUIZ[partId] || []).map(q => q.id);
  startBasicsQuizWith(ids, `Teil ${partId}${part ? ` · ${part.title.split(':')[0]}` : ''}`);
}

function startBasicsWrongQuiz() {
  startBasicsQuizWith(orderflowShuffle(basicsWrongIds()), 'Fehler üben');
}

function restartBasicsQuiz() {
  if (basicsQuiz) startBasicsQuizWith(basicsQuiz.ids, basicsQuiz.label);
}

async function answerBasics(index) {
  if (!basicsQuiz || basicsQuiz.answered) return;
  const option = basicsQuiz.options[index];
  if (!option) return;
  const id = basicsQuiz.ids[basicsQuiz.pos];
  basicsQuiz.answered = { pick: index, ok: option.ok };
  if (option.ok) basicsQuiz.right++;
  orderflowProgress.answers[id] = option.ok;
  renderBasics();
  await saveOrderflow();
}

function nextBasicsQuestion() {
  if (!basicsQuiz) return;
  basicsQuiz.pos++;
  if (basicsQuiz.pos >= basicsQuiz.ids.length) {
    basicsView = { mode: 'result' };
  } else {
    basicsPrepareQuestion();
  }
  renderBasics();
  orderflowScrollTop();
}

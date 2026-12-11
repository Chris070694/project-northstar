/* Intentios-Kurs: Zusammenfassung des Whop-Kurses „Intentios Institution“ —
   lesen und Quiz, unterwegs am Handy.

   Baut auf orderflow.js auf und muss danach geladen werden: Darstellung
   (orderflowBlocks, orderflowBar, orderflowShuffle) und Speicherung teilen sich
   alle Kurse. Der Fortschritt liegt in derselben Zeile orderflow_progress —
   die IDs tragen "it" davor, damit nichts mit Bootcamp, Fabio oder Footprint
   kollidiert. Jeder Kurs zaehlt nur seine eigenen IDs. */

let intentiosView = { mode: 'overview' };
let intentiosQuiz = null;

/* ---------- Abfragen auf den Inhalt ---------- */

function intentiosAllLessons() {
  return INTENTIOS_PARTS.flatMap(part => part.lessons.map(lesson => ({ part, lesson })));
}

function intentiosFindLesson(id) {
  return intentiosAllLessons().find(entry => entry.lesson.id === id) || null;
}

function intentiosQuestion(id) {
  const partId = id.slice(2).split('-')[0];
  return (INTENTIOS_QUIZ[partId] || []).find(q => q.id === id) || null;
}

function intentiosStats() {
  const lessons = intentiosAllLessons().map(entry => entry.lesson);
  const questions = Object.values(INTENTIOS_QUIZ).flat();
  const answers = orderflowProgress.answers;
  return {
    lessons: lessons.length,
    read: lessons.filter(lesson => orderflowProgress.read[lesson.id]).length,
    questions: questions.length,
    right: questions.filter(q => answers[q.id] === true).length,
    wrong: questions.filter(q => answers[q.id] === false).length,
  };
}

function intentiosPartScore(partId) {
  const questions = INTENTIOS_QUIZ[partId] || [];
  return {
    total: questions.length,
    right: questions.filter(q => orderflowProgress.answers[q.id] === true).length,
  };
}

/* Wie beim Bootcamp: weiter nach der zuletzt gelesenen Lektion. */
function intentiosNextLesson() {
  const order = intentiosAllLessons();
  const unread = entry => !orderflowProgress.read[entry.lesson.id];
  let last = -1;
  order.forEach((entry, i) => {
    if (!unread(entry)) last = i;
  });
  return order.slice(last + 1).find(unread) || order.find(unread) || null;
}

function intentiosWrongIds() {
  return Object.values(INTENTIOS_QUIZ)
    .flat()
    .filter(q => orderflowProgress.answers[q.id] === false)
    .map(q => q.id);
}

function intentiosLessonNumber(lesson) {
  return lesson.id.slice(2);
}

/* ---------- Darstellung ---------- */

function renderIntentiosOverview() {
  const stats = intentiosStats();
  const next = intentiosNextLesson();
  const wrong = intentiosWrongIds().length;
  const partCards = INTENTIOS_PARTS.map(part => {
    const readCount = part.lessons.filter(l => orderflowProgress.read[l.id]).length;
    const score = intentiosPartScore(part.id);
    const done = readCount === part.lessons.length;
    const lessons = part.lessons
      .map(
        lesson => `<button class="of-lesson-link ${orderflowProgress.read[lesson.id] ? 'read' : ''}"
          onclick="openIntentiosLesson('${lesson.id}')">
          <span class="of-check">${orderflowProgress.read[lesson.id] ? '✓' : ''}</span>
          <span>${escapeHtml(lesson.title)}</span></button>`,
      )
      .join('');
    const quizButton = score.total
      ? `<button class="btn ${score.right === score.total ? '' : 'primary'}"
          onclick="startIntentiosQuiz('${part.id}')">Quiz · ${score.right}/${score.total}</button>`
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
          ? `<p class="of-next-lesson"><span>${stats.read ? 'Als Nächstes' : 'Los geht’s mit'}</span>${escapeHtml(`${intentiosLessonNumber(next.lesson)} ${next.lesson.title}`)}</p>`
          : '<p class="of-done-note">Alles gelesen 💪</p>'
      }
      <div class="actions">
        ${
          next
            ? `<button class="btn primary" onclick="openIntentiosLesson('${next.lesson.id}')">${stats.read ? 'Weiterlesen' : 'Starten'}</button>`
            : ''
        }
        <button class="btn" onclick="startIntentiosWrongQuiz()" ${wrong ? '' : 'disabled'}>Fehler üben (${wrong})</button>
      </div>
      ${orderflowRemote ? '' : '<p class="of-hint">Fortschritt liegt nur auf diesem Gerät, bis die Tabelle orderflow_progress angelegt ist.</p>'}
    </div>
    ${typeof renderLearnResetCard === 'function' ? renderLearnResetCard('intentios') : ''}
    <div class="of-parts">${partCards}</div>`;
}

function renderIntentiosLesson(id) {
  const found = intentiosFindLesson(id);
  if (!found) return renderIntentiosOverview();
  const { part, lesson } = found;
  const all = intentiosAllLessons();
  const index = all.findIndex(entry => entry.lesson.id === id);
  const prev = all[index - 1];
  const next = all[index + 1];
  const lastOfPart = !next || next.part.id !== part.id;
  const hasQuiz = (INTENTIOS_QUIZ[part.id] || []).length > 0;
  const intro = part.lessons[0].id === id && part.intro.length ? orderflowBlocks(part.intro) : '';
  return `
    <div class="of-crumbs">
      <button class="btn" onclick="showIntentiosOverview()">← Übersicht</button>
      <span>${escapeHtml(`Teil ${part.id}`)}</span>
    </div>
    <article class="card of-lesson">
      ${intro ? `<div class="of-intro">${intro}</div>` : ''}
      <h2>${escapeHtml(`${intentiosLessonNumber(lesson)} ${lesson.title}`)}</h2>
      ${orderflowBlocks(lesson.blocks)}
    </article>
    <div class="of-pager">
      ${prev ? `<button class="btn" onclick="openIntentiosLesson('${prev.lesson.id}')">← ${escapeHtml(intentiosLessonNumber(prev.lesson))}</button>` : '<span></span>'}
      ${
        lastOfPart && hasQuiz
          ? `<button class="btn primary" onclick="startIntentiosQuiz('${part.id}')">Quiz zu Teil ${part.id}</button>`
          : next
            ? `<button class="btn primary" onclick="openIntentiosLesson('${next.lesson.id}')">Weiter: ${escapeHtml(intentiosLessonNumber(next.lesson))} →</button>`
            : '<span></span>'
      }
    </div>`;
}

function renderIntentiosQuestion() {
  const quiz = intentiosQuiz;
  const q = intentiosQuestion(quiz.ids[quiz.pos]);
  const answered = quiz.answered;
  const options = quiz.options
    .map((option, k) => {
      let cls = '';
      if (answered) {
        if (option.ok) cls = 'right';
        else if (k === answered.pick) cls = 'wrong';
        else cls = 'dim';
      }
      return `<button class="of-opt ${cls}" onclick="answerIntentios(${k})" ${answered ? 'disabled' : ''}>
        ${escapeHtml(option.text)}</button>`;
    })
    .join('');
  const last = quiz.pos + 1 >= quiz.ids.length;
  return `
    <div class="of-crumbs">
      <button class="btn" onclick="showIntentiosOverview()">← Übersicht</button>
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
             <button class="btn primary of-next" onclick="nextIntentiosQuestion()">${last ? 'Ergebnis' : 'Weiter'}</button>`
          : ''
      }
    </div>`;
}

function renderIntentiosResult() {
  const quiz = intentiosQuiz;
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
        <button class="btn" onclick="restartIntentiosQuiz()">Nochmal</button>
        <button class="btn primary" onclick="showIntentiosOverview()">Übersicht</button>
      </div>
    </div>`;
}

function renderIntentios() {
  const root = $('#intentiosRoot');
  if (root) {
    const mode = intentiosView.mode;
    root.innerHTML =
      mode === 'lesson'
        ? renderIntentiosLesson(intentiosView.id)
        : mode === 'quiz'
          ? renderIntentiosQuestion()
          : mode === 'result'
            ? renderIntentiosResult()
            : renderIntentiosOverview();
  }
  renderIntentiosTeaser();
}

/* Karte in der Academy, unter der Bootcamp-Karte. */
function renderIntentiosTeaser() {
  const box = $('#intentiosTeaser');
  if (!box) return;
  const stats = intentiosStats();
  box.innerHTML = `<div class="card of-teaser" onclick="showPage('intentios')">
    <div>
      <div class="eyebrow">Kurs</div>
      <h3>Intentios Institution</h3>
      <small>${stats.read}/${stats.lessons} Lektionen · ${stats.right}/${stats.questions} Quiz richtig</small>
    </div>
    <button class="btn primary">Öffnen</button>
  </div>`;
}

/* ---------- Aktionen ---------- */

function showIntentiosOverview() {
  intentiosView = { mode: 'overview' };
  renderIntentios();
  orderflowScrollTop();
}

async function openIntentiosLesson(id) {
  intentiosView = { mode: 'lesson', id };
  renderIntentios();
  orderflowScrollTop();
  if (!orderflowProgress.read[id]) {
    orderflowProgress.read[id] = new Date().toISOString().slice(0, 10);
    await saveOrderflow();
    renderIntentiosTeaser();
  }
}

function intentiosPrepareQuestion() {
  const q = intentiosQuestion(intentiosQuiz.ids[intentiosQuiz.pos]);
  intentiosQuiz.options = orderflowShuffle(q.o.map((text, k) => ({ text, ok: k === 0 })));
  intentiosQuiz.answered = null;
}

function startIntentiosQuizWith(ids, label) {
  if (!ids.length) return;
  intentiosQuiz = { ids, label, pos: 0, right: 0 };
  intentiosPrepareQuestion();
  intentiosView = { mode: 'quiz' };
  renderIntentios();
  orderflowScrollTop();
}

function startIntentiosQuiz(partId) {
  const part = INTENTIOS_PARTS.find(p => String(p.id) === String(partId));
  const ids = (INTENTIOS_QUIZ[partId] || []).map(q => q.id);
  startIntentiosQuizWith(ids, `Teil ${partId}${part ? ` · ${part.title.split(':')[0]}` : ''}`);
}

function startIntentiosWrongQuiz() {
  startIntentiosQuizWith(orderflowShuffle(intentiosWrongIds()), 'Fehler üben');
}

function restartIntentiosQuiz() {
  if (intentiosQuiz) startIntentiosQuizWith(intentiosQuiz.ids, intentiosQuiz.label);
}

async function answerIntentios(index) {
  if (!intentiosQuiz || intentiosQuiz.answered) return;
  const option = intentiosQuiz.options[index];
  if (!option) return;
  const id = intentiosQuiz.ids[intentiosQuiz.pos];
  intentiosQuiz.answered = { pick: index, ok: option.ok };
  if (option.ok) intentiosQuiz.right++;
  orderflowProgress.answers[id] = option.ok;
  renderIntentios();
  await saveOrderflow();
}

function nextIntentiosQuestion() {
  if (!intentiosQuiz) return;
  intentiosQuiz.pos++;
  if (intentiosQuiz.pos >= intentiosQuiz.ids.length) {
    intentiosView = { mode: 'result' };
  } else {
    intentiosPrepareQuestion();
  }
  renderIntentios();
  orderflowScrollTop();
}

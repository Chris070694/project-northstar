/* Tom-Vorwald-Kurs: seine kostenlosen Videos zusammengefasst (PbD-Methode,
   Volumen- und Market Profile, Risiko, Trader-DNA) — lesen, Quiz und ein
   Trader-Typ-Selbstcheck, unterwegs am Handy.

   Baut auf orderflow.js auf und muss danach geladen werden: Darstellung
   (orderflowBlocks, orderflowBar, orderflowShuffle) und Speicherung teilen sich
   alle Kurse. Der Fortschritt liegt in derselben Zeile orderflow_progress —
   die IDs tragen "tv" davor, damit nichts mit den anderen Kursen
   kollidiert. Der Selbstcheck liegt unter answers.tvDna. Jeder Kurs zaehlt nur seine eigenen IDs. */

let vorwaldView = { mode: 'overview' };
let vorwaldQuiz = null;
let vorwaldDna = null;

/* ---------- Abfragen auf den Inhalt ---------- */

function vorwaldAllLessons() {
  return VORWALD_PARTS.flatMap(part => part.lessons.map(lesson => ({ part, lesson })));
}

function vorwaldFindLesson(id) {
  return vorwaldAllLessons().find(entry => entry.lesson.id === id) || null;
}

function vorwaldQuestion(id) {
  const partId = id.slice(2).split('-')[0];
  return (VORWALD_QUIZ[partId] || []).find(q => q.id === id) || null;
}

function vorwaldStats() {
  const lessons = vorwaldAllLessons().map(entry => entry.lesson);
  const questions = Object.values(VORWALD_QUIZ).flat();
  const answers = orderflowProgress.answers;
  return {
    lessons: lessons.length,
    read: lessons.filter(lesson => orderflowProgress.read[lesson.id]).length,
    questions: questions.length,
    right: questions.filter(q => answers[q.id] === true).length,
    wrong: questions.filter(q => answers[q.id] === false).length,
  };
}

function vorwaldPartScore(partId) {
  const questions = VORWALD_QUIZ[partId] || [];
  return {
    total: questions.length,
    right: questions.filter(q => orderflowProgress.answers[q.id] === true).length,
  };
}

/* Wie beim Bootcamp: weiter nach der zuletzt gelesenen Lektion. */
function vorwaldNextLesson() {
  const order = vorwaldAllLessons();
  const unread = entry => !orderflowProgress.read[entry.lesson.id];
  let last = -1;
  order.forEach((entry, i) => {
    if (!unread(entry)) last = i;
  });
  return order.slice(last + 1).find(unread) || order.find(unread) || null;
}

function vorwaldWrongIds() {
  return Object.values(VORWALD_QUIZ)
    .flat()
    .filter(q => orderflowProgress.answers[q.id] === false)
    .map(q => q.id);
}

function vorwaldLessonNumber(lesson) {
  return lesson.id.slice(2);
}

/* ---------- Darstellung ---------- */

/* Profilform als Bild: P (dicker Kopf), b (dicker Fuss), D (dicke Mitte).
   Balken = Volumen pro Preis, Kerzenkoerper links deuten den Verlauf an. */
const VORWALD_PBD_SHAPES = {
  P: {
    bars: [10, 30, 70, 92, 80, 46, 22, 14, 10, 8],
    color: 'var(--green)',
    label: 'P · Kraft nach oben',
  },
  b: {
    bars: [8, 10, 14, 22, 46, 80, 92, 70, 30, 10],
    color: 'var(--red)',
    label: 'b · Schwäche nach unten',
  },
  D: {
    bars: [14, 34, 58, 80, 92, 90, 78, 56, 32, 14],
    color: 'var(--violet)',
    label: 'D · Balance, Gegentrend',
  },
};

function vorwaldPbdSvg(kind) {
  const shape = VORWALD_PBD_SHAPES[kind];
  if (!shape) return '';
  const rowH = 14;
  const bars = shape.bars
    .map((w, i) => {
      const y = 8 + i * rowH;
      const fat = w >= 70;
      return `<rect x="70" y="${y}" width="${(w * 1.6).toFixed(0)}" height="${rowH - 3}" rx="3"
        fill="${shape.color}" opacity="${fat ? 0.9 : 0.35}"/>`;
    })
    .join('');
  const fatRows = shape.bars.map((w, i) => (w >= 70 ? i : -1)).filter(i => i >= 0);
  const top = 8 + fatRows[0] * rowH - 2;
  const bottom = 8 + (fatRows[fatRows.length - 1] + 1) * rowH - 1;
  return `<figure class="tv-pbd">
    <svg viewBox="0 0 240 156" role="img" aria-label="${escapeHtml(shape.label)}">
      <rect x="62" y="${top}" width="172" height="${bottom - top}" rx="6" fill="none"
        stroke="${shape.color}" stroke-dasharray="4 4" opacity="0.8"/>
      <line x1="62" y1="4" x2="62" y2="152" stroke="var(--line-strong)"/>
      ${bars}
      <text x="8" y="${(top + bottom) / 2 + 4}" class="tv-pbd-k" fill="${shape.color}">${kind}</text>
    </svg>
    <figcaption>${escapeHtml(shape.label)} · gestrichelt = Balance mit dem meisten Volumen</figcaption>
  </figure>`;
}

function vorwaldBlocks(blocks) {
  return blocks
    .map(block => (block.pbd ? vorwaldPbdSvg(block.pbd) : orderflowBlocks([block])))
    .join('');
}

/* ---------- Eigenes Trader-DNA-Profil (Bewusstseinsanalyse) ---------- */

function vorwaldProfile() {
  const p = orderflowProgress.answers.tvProfile;
  return p && p.plus && p.minus ? p : null;
}

/* Staerken = die zwei hoechsten Plus-Werte, Baustellen = die zwei staerksten
   Widerstaende (Minus-Werte am weitesten unter null). */
function vorwaldProfileFocus(profile) {
  const val = (side, key) => Number(profile[side][key]) || 0;
  const byPlus = VORWALD_COLORS.slice().sort((a, b) => val('plus', b.key) - val('plus', a.key));
  const byMinus = VORWALD_COLORS.slice().sort((a, b) => val('minus', a.key) - val('minus', b.key));
  return {
    strengths: byPlus.slice(0, 2),
    blocks: byMinus.slice(0, 2).filter(c => val('minus', c.key) < 0),
  };
}

function renderVorwaldProfileCard() {
  const profile = vorwaldProfile();
  if (!profile) {
    return `<div class="card tv-dna-card">
      <div><b>🎨 Dein Trader-DNA-Profil</b>
      <small>Hast du Toms Bewusstseinsanalyse gemacht? Trag deine 16 Werte ein, dann zeigt die App deine Baustellen.</small></div>
      <button class="btn" onclick="editVorwaldProfile()">Eintragen</button>
    </div>`;
  }
  const focus = vorwaldProfileFocus(profile);
  const chips = focus.blocks
    .map(
      c =>
        `<span class="tv-chip" style="--cc:${c.css}">${escapeHtml(c.name)} ${profile.minus[c.key]}</span>`,
    )
    .join('');
  return `<div class="card tv-dna-card done tv-profile-card">
    <div><b>🎨 Deine Baustellen ${chips}</b>
    <small>${focus.blocks.map(c => escapeHtml(c.rule)).join(' · ')}</small></div>
    <button class="btn" onclick="showVorwaldProfile()">Profil</button>
  </div>`;
}

function renderVorwaldProfile() {
  const profile = vorwaldProfile();
  if (!profile) return renderVorwaldProfileEdit();
  const max = Math.max(
    60,
    ...VORWALD_COLORS.map(c => Math.abs(Number(profile.plus[c.key]) || 0)),
    ...VORWALD_COLORS.map(c => Math.abs(Number(profile.minus[c.key]) || 0)),
  );
  const rows = VORWALD_COLORS.map(c => {
    const plus = Number(profile.plus[c.key]) || 0;
    const minus = Number(profile.minus[c.key]) || 0;
    return `<div class="tv-prof-row" style="--cc:${c.css}">
      <span class="tv-prof-name">${escapeHtml(c.name)}<small>${escapeHtml(c.words)}</small></span>
      <span class="tv-prof-neg"><i style="width:${Math.round((100 * Math.abs(minus)) / max)}%"></i><b>${minus}</b></span>
      <span class="tv-prof-pos"><i style="width:${Math.round((100 * plus) / max)}%"></i><b>${plus}</b></span>
    </div>`;
  }).join('');
  const focus = vorwaldProfileFocus(profile);
  const list = (items, field) =>
    items
      .map(
        c =>
          `<li><b style="color:${c.css}">${escapeHtml(c.name)}:</b> ${escapeHtml(c[field])}</li>`,
      )
      .join('');
  return `
    <div class="of-crumbs">
      <button class="btn" onclick="showVorwaldOverview()">← Übersicht</button>
      <span>Trader-DNA-Profil${profile.date ? ` · ${escapeHtml(profile.date)}` : ''}</span>
    </div>
    <div class="card of-lesson tv-profile">
      <h2>Dein Trader-DNA-Profil</h2>
      <div class="tv-prof-head"><span></span><span>Widerstand</span><span>Antrieb</span></div>
      <div class="tv-prof-rows">${rows}</div>
      <h3>Stärken</h3>
      <ul>${list(focus.strengths, 'plus')}</ul>
      <h3>Baustellen</h3>
      <ul>${list(focus.blocks, 'minus')}</ul>
      <div class="of-merk"><span>Deine Regeln</span>${focus.blocks.map(c => escapeHtml(c.rule)).join('<br>')}</div>
      <p class="of-hint">Laut Tom ist die Widerstand-Seite die wichtigere: Dort sabotierst du dich unbewusst. Mehr dazu in Lektion 7.2.</p>
      <div class="actions">
        <button class="btn" onclick="editVorwaldProfile()">Werte ändern</button>
        <button class="btn primary" onclick="openVorwaldLesson('tv7.2')">Lektion 7.2</button>
      </div>
    </div>`;
}

function renderVorwaldProfileEdit() {
  const profile = vorwaldProfile() || { plus: {}, minus: {} };
  const rows = VORWALD_COLORS.map(
    c => `<label class="tv-edit-row" style="--cc:${c.css}">
      <span>${escapeHtml(c.name)}</span>
      <input type="number" inputmode="numeric" max="0" min="-100" id="tvMinus_${c.key}" value="${profile.minus[c.key] ?? ''}" placeholder="−">
      <input type="number" inputmode="numeric" min="0" max="100" id="tvPlus_${c.key}" value="${profile.plus[c.key] ?? ''}" placeholder="+">
    </label>`,
  ).join('');
  return `
    <div class="of-crumbs">
      <button class="btn" onclick="showVorwaldOverview()">← Übersicht</button>
      <span>Profil eintragen</span>
    </div>
    <div class="card of-lesson tv-profile">
      <h2>Werte aus „2.1 Das treibt dich an“</h2>
      <p class="of-hint">Links den Widerstand (Minus-Balken), rechts den Antrieb (Plus-Balken), jeweils die Zahl der Farbe.</p>
      <div class="tv-edit-head"><span></span><span>Widerstand</span><span>Antrieb</span></div>
      ${rows}
      <div class="actions"><button class="btn primary" onclick="saveVorwaldProfile()">Speichern</button></div>
    </div>`;
}

/* ---------- Trader-Typ-Selbstcheck ---------- */

function vorwaldDnaSaved() {
  const saved = orderflowProgress.answers.tvDna;
  return saved && VORWALD_DNA_TYPES[saved.type] ? saved : null;
}

function vorwaldDnaScore(picks) {
  const scores = { breakout: 0, scalper: 0, counter: 0, swing: 0 };
  picks.forEach((pick, i) => {
    const answer = VORWALD_DNA_QUESTIONS[i] && VORWALD_DNA_QUESTIONS[i].a[pick];
    if (answer) scores[answer[1]]++;
  });
  const order = Object.keys(scores).sort((a, b) => scores[b] - scores[a]);
  /* Zweite Seite nur, wenn sie klar hervorsticht (mind. 2 und vor Platz 3). */
  const second = scores[order[1]] >= 2 && scores[order[1]] > scores[order[2]] ? order[1] : null;
  return { scores, type: order[0], second };
}

function renderVorwaldDnaCard() {
  const saved = vorwaldDnaSaved();
  if (!saved) {
    return `<div class="card tv-dna-card">
      <div><b>🧬 Welcher Trader-Typ bist du?</b>
      <small>8 Fragen, 1 Minute. Eigener Selbstcheck nach Toms vier Trader-Typen.</small></div>
      <button class="btn primary" onclick="startVorwaldDna()">Check starten</button>
    </div>`;
  }
  const t = VORWALD_DNA_TYPES[saved.type];
  return `<div class="card tv-dna-card done">
    <div><b>${t.icon} Dein Typ: ${escapeHtml(t.name)}</b>
    <small>${escapeHtml(t.setup)}</small></div>
    <button class="btn" onclick="showVorwaldDnaResult()">Ansehen</button>
  </div>`;
}

function renderVorwaldDnaQuestion() {
  const dna = vorwaldDna;
  const q = VORWALD_DNA_QUESTIONS[dna.pos];
  const options = q.a
    .map(
      ([text], k) =>
        `<button class="of-opt" onclick="answerVorwaldDna(${k})">${escapeHtml(text)}</button>`,
    )
    .join('');
  return `
    <div class="of-crumbs">
      <button class="btn" onclick="showVorwaldOverview()">← Übersicht</button>
      <span>Trader-Typ-Check · ${dna.pos + 1}/${VORWALD_DNA_QUESTIONS.length}</span>
    </div>
    ${orderflowBar(dna.pos, VORWALD_DNA_QUESTIONS.length)}
    <div class="card of-quiz">
      <h3>${escapeHtml(q.q)}</h3>
      <div class="of-opts">${options}</div>
      <p class="of-hint">Antworte so, wie du wirklich bist, nicht wie du gern wärst.</p>
    </div>`;
}

function renderVorwaldDnaResult() {
  const saved = vorwaldDnaSaved();
  if (!saved) return renderVorwaldOverview();
  const t = VORWALD_DNA_TYPES[saved.type];
  const total = VORWALD_DNA_QUESTIONS.length;
  const bars = Object.keys(VORWALD_DNA_TYPES)
    .map(key => {
      const n = (saved.scores && saved.scores[key]) || 0;
      const type = VORWALD_DNA_TYPES[key];
      return `<div class="tv-dna-bar ${key === saved.type ? 'top' : ''}">
        <span>${type.icon} ${escapeHtml(type.name)}</span>${orderflowBar(n, total)}<b>${n}</b></div>`;
    })
    .join('');
  const second = saved.second ? VORWALD_DNA_TYPES[saved.second] : null;
  return `
    <div class="of-crumbs">
      <button class="btn" onclick="showVorwaldOverview()">← Übersicht</button>
      <span>Trader-Typ-Check</span>
    </div>
    <div class="card of-lesson tv-dna-result">
      <div class="tv-dna-icon">${t.icon}</div>
      <h2>${escapeHtml(t.name)}</h2>
      <p>${escapeHtml(t.text)}</p>
      ${second ? `<p class="of-hint">Zweite Seite in dir: ${second.icon} ${escapeHtml(second.name)}</p>` : ''}
      <div class="tv-dna-bars">${bars}</div>
      <div class="of-merk"><span>Passende Setups</span>${escapeHtml(t.setup)}</div>
      <p><b>Darauf achten:</b> ${escapeHtml(t.risk)}</p>
      <p class="of-hint">Eigener Selbstcheck mit 8 Fragen, keine echte Trader-DNA-Analyse. Toms Analyse hat rund 200–400 Fragen und ein Farbprofil (Lektion 7.2).</p>
      <div class="actions">
        <button class="btn" onclick="startVorwaldDna()">Nochmal machen</button>
        <button class="btn primary" onclick="openVorwaldLesson('tv7.1')">Zu den Trader-Typen</button>
      </div>
    </div>`;
}

function renderVorwaldOverview() {
  const stats = vorwaldStats();
  const next = vorwaldNextLesson();
  const wrong = vorwaldWrongIds().length;
  const partCards = VORWALD_PARTS.map(part => {
    const readCount = part.lessons.filter(l => orderflowProgress.read[l.id]).length;
    const score = vorwaldPartScore(part.id);
    const done = readCount === part.lessons.length;
    const lessons = part.lessons
      .map(
        lesson => `<button class="of-lesson-link ${orderflowProgress.read[lesson.id] ? 'read' : ''}"
          onclick="openVorwaldLesson('${lesson.id}')">
          <span class="of-check">${orderflowProgress.read[lesson.id] ? '✓' : ''}</span>
          <span>${escapeHtml(lesson.title)}</span></button>`,
      )
      .join('');
    const quizButton = score.total
      ? `<button class="btn ${score.right === score.total ? '' : 'primary'}"
          onclick="startVorwaldQuiz('${part.id}')">Quiz · ${score.right}/${score.total}</button>`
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
          ? `<p class="of-next-lesson"><span>${stats.read ? 'Als Nächstes' : 'Los geht’s mit'}</span>${escapeHtml(`${vorwaldLessonNumber(next.lesson)} ${next.lesson.title}`)}</p>`
          : '<p class="of-done-note">Alles gelesen 💪</p>'
      }
      <div class="actions">
        ${
          next
            ? `<button class="btn primary" onclick="openVorwaldLesson('${next.lesson.id}')">${stats.read ? 'Weiterlesen' : 'Starten'}</button>`
            : ''
        }
        <button class="btn" onclick="startVorwaldWrongQuiz()" ${wrong ? '' : 'disabled'}>Fehler üben (${wrong})</button>
      </div>
      ${orderflowRemote ? '' : '<p class="of-hint">Fortschritt liegt nur auf diesem Gerät, bis die Tabelle orderflow_progress angelegt ist.</p>'}
    </div>
    ${renderVorwaldProfileCard()}
    ${renderVorwaldDnaCard()}
    <div class="of-parts">${partCards}</div>`;
}

function renderVorwaldLesson(id) {
  const found = vorwaldFindLesson(id);
  if (!found) return renderVorwaldOverview();
  const { part, lesson } = found;
  const all = vorwaldAllLessons();
  const index = all.findIndex(entry => entry.lesson.id === id);
  const prev = all[index - 1];
  const next = all[index + 1];
  const lastOfPart = !next || next.part.id !== part.id;
  const hasQuiz = (VORWALD_QUIZ[part.id] || []).length > 0;
  const intro = part.lessons[0].id === id && part.intro.length ? vorwaldBlocks(part.intro) : '';
  return `
    <div class="of-crumbs">
      <button class="btn" onclick="showVorwaldOverview()">← Übersicht</button>
      <span>${escapeHtml(`Teil ${part.id}`)}</span>
    </div>
    <article class="card of-lesson">
      ${intro ? `<div class="of-intro">${intro}</div>` : ''}
      <h2>${escapeHtml(`${vorwaldLessonNumber(lesson)} ${lesson.title}`)}</h2>
      ${vorwaldBlocks(lesson.blocks)}
    </article>
    <div class="of-pager">
      ${prev ? `<button class="btn" onclick="openVorwaldLesson('${prev.lesson.id}')">← ${escapeHtml(vorwaldLessonNumber(prev.lesson))}</button>` : '<span></span>'}
      ${
        lastOfPart && hasQuiz
          ? `<button class="btn primary" onclick="startVorwaldQuiz('${part.id}')">Quiz zu Teil ${part.id}</button>`
          : next
            ? `<button class="btn primary" onclick="openVorwaldLesson('${next.lesson.id}')">Weiter: ${escapeHtml(vorwaldLessonNumber(next.lesson))} →</button>`
            : '<span></span>'
      }
    </div>`;
}

function renderVorwaldQuestion() {
  const quiz = vorwaldQuiz;
  const q = vorwaldQuestion(quiz.ids[quiz.pos]);
  const answered = quiz.answered;
  const options = quiz.options
    .map((option, k) => {
      let cls = '';
      if (answered) {
        if (option.ok) cls = 'right';
        else if (k === answered.pick) cls = 'wrong';
        else cls = 'dim';
      }
      return `<button class="of-opt ${cls}" onclick="answerVorwald(${k})" ${answered ? 'disabled' : ''}>
        ${escapeHtml(option.text)}</button>`;
    })
    .join('');
  const last = quiz.pos + 1 >= quiz.ids.length;
  return `
    <div class="of-crumbs">
      <button class="btn" onclick="showVorwaldOverview()">← Übersicht</button>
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
             <button class="btn primary of-next" onclick="nextVorwaldQuestion()">${last ? 'Ergebnis' : 'Weiter'}</button>`
          : ''
      }
    </div>`;
}

function renderVorwaldResult() {
  const quiz = vorwaldQuiz;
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
        <button class="btn" onclick="restartVorwaldQuiz()">Nochmal</button>
        <button class="btn primary" onclick="showVorwaldOverview()">Übersicht</button>
      </div>
    </div>`;
}

function renderVorwald() {
  const root = $('#vorwaldRoot');
  if (root) {
    const mode = vorwaldView.mode;
    root.innerHTML =
      mode === 'lesson'
        ? renderVorwaldLesson(vorwaldView.id)
        : mode === 'quiz'
          ? renderVorwaldQuestion()
          : mode === 'result'
            ? renderVorwaldResult()
            : mode === 'dna'
              ? renderVorwaldDnaQuestion()
              : mode === 'dnaResult'
                ? renderVorwaldDnaResult()
                : mode === 'profile'
                  ? renderVorwaldProfile()
                  : mode === 'profileEdit'
                    ? renderVorwaldProfileEdit()
                    : renderVorwaldOverview();
  }
  renderVorwaldTeaser();
}

/* Karte in der Academy, unter den anderen Kurs-Karten. */
function renderVorwaldTeaser() {
  const box = $('#vorwaldTeaser');
  if (!box) return;
  const stats = vorwaldStats();
  box.innerHTML = `<div class="card of-teaser" onclick="showPage('vorwald')">
    <div>
      <div class="eyebrow">Kurs</div>
      <h3>Tom Vorwald</h3>
      <small>${stats.read}/${stats.lessons} Lektionen · ${stats.right}/${stats.questions} Quiz richtig</small>
    </div>
    <button class="btn primary">Öffnen</button>
  </div>`;
}

/* ---------- Aktionen ---------- */

function showVorwaldOverview() {
  vorwaldView = { mode: 'overview' };
  renderVorwald();
  orderflowScrollTop();
}

async function openVorwaldLesson(id) {
  vorwaldView = { mode: 'lesson', id };
  renderVorwald();
  orderflowScrollTop();
  if (!orderflowProgress.read[id]) {
    orderflowProgress.read[id] = new Date().toISOString().slice(0, 10);
    await saveOrderflow();
    renderVorwaldTeaser();
  }
}

function vorwaldPrepareQuestion() {
  const q = vorwaldQuestion(vorwaldQuiz.ids[vorwaldQuiz.pos]);
  vorwaldQuiz.options = orderflowShuffle(q.o.map((text, k) => ({ text, ok: k === 0 })));
  vorwaldQuiz.answered = null;
}

function startVorwaldQuizWith(ids, label) {
  if (!ids.length) return;
  vorwaldQuiz = { ids, label, pos: 0, right: 0 };
  vorwaldPrepareQuestion();
  vorwaldView = { mode: 'quiz' };
  renderVorwald();
  orderflowScrollTop();
}

function startVorwaldQuiz(partId) {
  const part = VORWALD_PARTS.find(p => String(p.id) === String(partId));
  const ids = (VORWALD_QUIZ[partId] || []).map(q => q.id);
  startVorwaldQuizWith(ids, `Teil ${partId}${part ? ` · ${part.title.split(':')[0]}` : ''}`);
}

function startVorwaldWrongQuiz() {
  startVorwaldQuizWith(orderflowShuffle(vorwaldWrongIds()), 'Fehler üben');
}

function restartVorwaldQuiz() {
  if (vorwaldQuiz) startVorwaldQuizWith(vorwaldQuiz.ids, vorwaldQuiz.label);
}

async function answerVorwald(index) {
  if (!vorwaldQuiz || vorwaldQuiz.answered) return;
  const option = vorwaldQuiz.options[index];
  if (!option) return;
  const id = vorwaldQuiz.ids[vorwaldQuiz.pos];
  vorwaldQuiz.answered = { pick: index, ok: option.ok };
  if (option.ok) vorwaldQuiz.right++;
  orderflowProgress.answers[id] = option.ok;
  renderVorwald();
  await saveOrderflow();
}

function nextVorwaldQuestion() {
  if (!vorwaldQuiz) return;
  vorwaldQuiz.pos++;
  if (vorwaldQuiz.pos >= vorwaldQuiz.ids.length) {
    vorwaldView = { mode: 'result' };
  } else {
    vorwaldPrepareQuestion();
  }
  renderVorwald();
  orderflowScrollTop();
}

function startVorwaldDna() {
  vorwaldDna = { pos: 0, picks: [] };
  vorwaldView = { mode: 'dna' };
  renderVorwald();
  orderflowScrollTop();
}

async function answerVorwaldDna(index) {
  if (!vorwaldDna) return;
  const q = VORWALD_DNA_QUESTIONS[vorwaldDna.pos];
  if (!q || !q.a[index]) return;
  vorwaldDna.picks.push(index);
  vorwaldDna.pos++;
  if (vorwaldDna.pos < VORWALD_DNA_QUESTIONS.length) {
    renderVorwald();
    return;
  }
  const result = vorwaldDnaScore(vorwaldDna.picks);
  orderflowProgress.answers.tvDna = {
    type: result.type,
    second: result.second,
    scores: result.scores,
    at: new Date().toISOString().slice(0, 10),
  };
  vorwaldDna = null;
  vorwaldView = { mode: 'dnaResult' };
  renderVorwald();
  orderflowScrollTop();
  await saveOrderflow();
}

function showVorwaldDnaResult() {
  vorwaldView = { mode: 'dnaResult' };
  renderVorwald();
  orderflowScrollTop();
}

function showVorwaldProfile() {
  vorwaldView = { mode: 'profile' };
  renderVorwald();
  orderflowScrollTop();
}

function editVorwaldProfile() {
  vorwaldView = { mode: 'profileEdit' };
  renderVorwald();
  orderflowScrollTop();
}

/* Liest die 16 Felder. Minus-Werte werden immer negativ gespeichert, auch wenn
   jemand die Zahl ohne Minus eintippt. */
async function saveVorwaldProfile() {
  const plus = {};
  const minus = {};
  VORWALD_COLORS.forEach(c => {
    const p = Number($(`#tvPlus_${c.key}`)?.value);
    const m = Number($(`#tvMinus_${c.key}`)?.value);
    plus[c.key] = Number.isFinite(p) ? Math.round(Math.abs(p)) : 0;
    minus[c.key] = Number.isFinite(m) ? -Math.round(Math.abs(m)) : 0;
  });
  const old = vorwaldProfile();
  orderflowProgress.answers.tvProfile = { plus, minus, date: old?.date || null };
  showVorwaldProfile();
  await saveOrderflow();
}

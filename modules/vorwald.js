/* Tom-Vorwald-Kurs: seine kostenlosen Videos zusammengefasst (PbD-Methode,
   Volumen- und Market Profile, Risiko, Trader-DNA) — lesen, Quiz und ein
   Trader-Typ-Selbstcheck, unterwegs am Handy.

   Baut auf orderflow.js auf und muss danach geladen werden: Darstellung
   (orderflowBlocks, orderflowBar, orderflowShuffle) und Speicherung teilen sich
   alle Kurse. Der Fortschritt liegt in derselben Zeile orderflow_progress —
   die IDs tragen "tv" davor, damit nichts mit den anderen Kursen
   kollidiert. Der Selbstcheck liegt unter answers.tvDna, das Riesen-Quiz
   unter "tvm-…" plus der Zusammenfassung answers.tvMega. Jeder Kurs zaehlt
   nur seine eigenen IDs. Zuruecksetzen loescht nur Schluessel, die mit "tv"
   beginnen. */

let vorwaldView = { mode: 'overview', tab: 'book' };
let vorwaldQuiz = null;
let vorwaldDna = null;
let vorwaldMegaUi = { topic: 'alle', size: '10' };

const VORWALD_MEGA_TOPICS = [
  { id: 'alle', label: 'Alle' },
  { id: 'pbd', label: 'Profile & PbD' },
  { id: 'balance', label: 'Balance & LVNs' },
  { id: 'entry', label: 'Footprint & Entry' },
  { id: 'risk', label: 'Risiko & Psychologie' },
  { id: 'praxis', label: 'Praxis-Szenarien' },
  { id: 'avatar', label: 'Vier Avatare' },
];

/* ---------- Abfragen auf den Inhalt ---------- */

function vorwaldAllLessons() {
  return VORWALD_PARTS.flatMap(part => part.lessons.map(lesson => ({ part, lesson })));
}

function vorwaldFindLesson(id) {
  return vorwaldAllLessons().find(entry => entry.lesson.id === id) || null;
}

function vorwaldQuestion(id) {
  const partId = id.slice(2).split('-')[0];
  const inPart = (VORWALD_QUIZ[partId] || []).find(q => q.id === id);
  if (inPart) return inPart;
  return (typeof VORWALD_MEGA !== 'undefined' ? VORWALD_MEGA : []).find(q => q.id === id) || null;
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

function vorwaldFlow(steps) {
  return `<div class="tv-flow">${steps
    .map(
      (step, i) =>
        `${i ? '<i aria-hidden="true">→</i>' : ''}<span>${orderflowInline(String(step))}</span>`,
    )
    .join('')}</div>`;
}

function vorwaldCallout(kind, label, body) {
  const inner = Array.isArray(body)
    ? `<ul>${body.map(item => `<li>${orderflowInline(item)}</li>`).join('')}</ul>`
    : orderflowInline(body);
  return `<div class="tv-${kind}"><span>${label}</span>${inner}</div>`;
}

function vorwaldBlocks(blocks) {
  return blocks
    .map(block => {
      if (block.pbd) return vorwaldPbdSvg(block.pbd);
      if (block.flow) return vorwaldFlow(block.flow);
      if (block.nicht) return vorwaldCallout('nicht', 'Was Tom nicht macht', block.nicht);
      if (block.widerspruch) {
        return vorwaldCallout('widerspruch', 'Widerspruch, nicht fürs Quiz', block.widerspruch);
      }
      return orderflowBlocks([block]);
    })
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
  const openPart = next ? next.part.id : VORWALD_PARTS[0].id;
  const partNav = VORWALD_PARTS.map(
    part =>
      `<button type="button" class="tv-chip-btn ${part.id === openPart ? 'on' : ''}" onclick="showVorwaldPart(${part.id})">${part.id}</button>`,
  ).join('');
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
    return `<details class="card of-part ${done ? 'done' : ''}" id="tvPart${part.id}" ${part.id === openPart ? 'open' : ''}>
      <summary class="of-part-head">
        <span class="of-part-num">${part.id}</span>
        <div>
          <h3>${escapeHtml(`Teil ${part.id} – ${part.title}`)}</h3>
          <small>${readCount}/${part.lessons.length} gelesen</small>
        </div>
      </summary>
      <div class="of-lessons">${lessons}</div>
      ${quizButton ? `<div class="actions">${quizButton}</div>` : ''}
    </details>`;
  }).join('');
  return `
    ${renderVorwaldTabs('book')}
    <p class="tv-lead">Toms Praxis-Handbuch für die Couch. Lies ein Kapitel, blättere mit Nächste Lektion weiter, und prüf dich danach im Riesen-Quiz.</p>
    <div class="card of-hero">
      <div class="of-hero-stats">
        <div><span>Gelesen</span><b>${stats.read}/${stats.lessons}</b>${orderflowBar(stats.read, stats.lessons)}</div>
        <div><span>Kapitel-Quiz</span><b>${stats.right}/${stats.questions}</b>${orderflowBar(stats.right, stats.questions)}</div>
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
    <label class="tv-buch-suche">Kapitel suchen
      <input id="tvBuchQ" type="search" enterkeyhint="search" placeholder="Zum Beispiel Avatar, Gap, Punkt 8" oninput="filterVorwaldBuch()" />
    </label>
    <div class="tv-chips tv-partnav" aria-label="Teile">${partNav}</div>
    <div class="of-parts">${partCards}</div>
    ${renderVorwaldReset()}`;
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
  const readCount = all.filter(entry => orderflowProgress.read[entry.lesson.id]).length;
  const prevBtn = prev
    ? `<button class="btn" onclick="openVorwaldLesson('${prev.lesson.id}')"><span class="tv-pager-k">Vorherige Lektion</span><span class="tv-pager-id">← ${escapeHtml(vorwaldLessonNumber(prev.lesson))}</span></button>`
    : '<span></span>';
  const nextBtn = next
    ? `<button class="btn primary" onclick="openVorwaldLesson('${next.lesson.id}')"><span class="tv-pager-k">Nächste Lektion</span><span class="tv-pager-id">Weiter: ${escapeHtml(vorwaldLessonNumber(next.lesson))} →</span></button>`
    : '<span></span>';
  const quizBtn =
    lastOfPart && hasQuiz
      ? `<button class="btn" onclick="startVorwaldQuiz('${part.id}')">Quiz zu Teil ${part.id}</button>`
      : '';
  return `
    <div class="of-crumbs">
      <button class="btn" onclick="showVorwaldOverview()">← Übersicht</button>
      <span>${escapeHtml(`Teil ${part.id}`)}</span>
    </div>
    <div class="tv-read">
      <div class="tv-read-meta"><span>Lektion ${index + 1} von ${all.length}</span><span>${readCount} gelesen</span></div>
      ${orderflowBar(readCount, all.length)}
    </div>
    <article class="card of-lesson">
      ${intro ? `<div class="of-intro">${intro}</div>` : ''}
      <h2>${escapeHtml(`${vorwaldLessonNumber(lesson)} ${lesson.title}`)}</h2>
      ${vorwaldBlocks(lesson.blocks)}
    </article>
    <div class="of-pager">
      ${prevBtn}
      <div class="tv-pager-next">${quizBtn}${nextBtn}</div>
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
  const home =
    quiz.kind === 'mega'
      ? `<button class="btn" onclick="showVorwaldTab('mega')">← Riesen-Quiz</button>`
      : `<button class="btn" onclick="showVorwaldOverview()">← Übersicht</button>`;
  return `
    <div class="of-crumbs">
      ${home}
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
  if (quiz.kind === 'mega') {
    const mega = vorwaldMegaRecord();
    const msg =
      pct === 100
        ? 'Sauber. Die Serie lebt.'
        : pct >= 70
          ? 'Stark. Die falschen gleich nochmal, solange sie frisch sind.'
          : 'Kein Drama. Lies die Stelle im Handbuch und nimm die falschen nochmal.';
    const wrong = vorwaldMegaPool(quiz.topic || 'alle', true).length;
    return `
      <div class="card of-result">
        <small>${escapeHtml(quiz.label)}</small>
        <div class="of-big">${quiz.right}/${quiz.ids.length}</div>
        <p>${msg}</p>
        <p class="of-hint">Diese Runde ${pct} %. Bestleistung ${mega.bestPct} %${mega.bestOf ? ` (${mega.best}/${mega.bestOf})` : ''}. Serie ${mega.streak}, längste ${mega.bestStreak}.</p>
        <div class="actions">
          <button class="btn" onclick="restartVorwaldQuiz()">Nochmal</button>
          <button class="btn" onclick="startVorwaldMega('${quiz.topic || 'alle'}', '${quiz.size || '10'}', true)" ${wrong ? '' : 'disabled'}>Nur falsche (${wrong})</button>
          <button class="btn primary" onclick="showVorwaldTab('mega')">Riesen-Quiz</button>
        </div>
      </div>`;
  }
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

function vorwaldMarkFocus() {
  if (typeof document === 'undefined' || typeof document.getElementById !== 'function') return;
  const page = document.getElementById('vorwald');
  if (!page) return;
  const focus =
    vorwaldView.mode === 'lesson' || vorwaldView.mode === 'quiz' || vorwaldView.mode === 'result';
  page.classList.toggle('tv-focus', focus);
}

function renderVorwald() {
  vorwaldMarkFocus();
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
                    : mode === 'mega'
                      ? renderVorwaldMega()
                      : mode === 'glossar'
                        ? renderVorwaldGlossar()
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
  vorwaldView = { mode: 'overview', tab: 'book' };
  renderVorwald();
  orderflowScrollTop();
}

async function openVorwaldLesson(id) {
  const fresh = Boolean(vorwaldFindLesson(id)) && !orderflowProgress.read[id];
  if (fresh) orderflowProgress.read[id] = new Date().toISOString().slice(0, 10);
  vorwaldView = { mode: 'lesson', id };
  renderVorwald();
  orderflowScrollTop();
  if (fresh) await saveOrderflow();
}

function vorwaldPrepareQuestion() {
  const q = vorwaldQuestion(vorwaldQuiz.ids[vorwaldQuiz.pos]);
  vorwaldQuiz.options = orderflowShuffle(q.o.map((text, k) => ({ text, ok: k === 0 })));
  vorwaldQuiz.answered = null;
}

function startVorwaldQuizWith(ids, label, extra) {
  if (!ids.length) return;
  vorwaldQuiz = { ids, label, pos: 0, right: 0, ...(extra || {}) };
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
  if (!vorwaldQuiz) return;
  const { ids, label, kind, topic, size, onlyWrong } = vorwaldQuiz;
  startVorwaldQuizWith(ids, label, { kind, topic, size, onlyWrong });
}

async function answerVorwald(index) {
  if (!vorwaldQuiz || vorwaldQuiz.answered) return;
  const option = vorwaldQuiz.options[index];
  if (!option) return;
  const id = vorwaldQuiz.ids[vorwaldQuiz.pos];
  vorwaldQuiz.answered = { pick: index, ok: option.ok };
  if (option.ok) vorwaldQuiz.right++;
  orderflowProgress.answers[id] = option.ok;
  if (vorwaldQuiz.kind === 'mega') vorwaldMegaNote(option.ok);
  renderVorwald();
  await saveOrderflow();
}

function nextVorwaldQuestion() {
  if (!vorwaldQuiz) return;
  vorwaldQuiz.pos++;
  if (vorwaldQuiz.pos >= vorwaldQuiz.ids.length) {
    if (vorwaldQuiz.kind === 'mega') vorwaldMegaFinish();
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

/* ---------- Tabs, Riesen-Quiz, Spickzettel, Reset ---------- */

function renderVorwaldTabs(active) {
  const tabs = [
    ['book', 'Lernbuch'],
    ['mega', 'Riesen-Quiz'],
    ['glossar', 'Spickzettel'],
  ];
  return `<div class="tv-tabs" role="tablist">${tabs
    .map(
      ([id, label]) =>
        `<button type="button" class="tv-tab ${active === id ? 'on' : ''}" role="tab" aria-selected="${active === id ? 'true' : 'false'}" onclick="showVorwaldTab('${id}')">${label}</button>`,
    )
    .join('')}</div>`;
}

function showVorwaldTab(tab) {
  if (tab === 'mega') {
    vorwaldView = { mode: 'mega', tab: 'mega', ...vorwaldMegaUi };
  } else if (tab === 'glossar') {
    vorwaldView = { mode: 'glossar', tab: 'glossar' };
  } else {
    vorwaldView = { mode: 'overview', tab: 'book' };
  }
  renderVorwald();
  orderflowScrollTop();
}

function renderVorwaldReset() {
  return `<div class="card tv-reset">
    <div><b>Fortschritt &amp; Quiz zurücksetzen</b>
    <small>Setzt alle Tom-Lektionen und alle Tom-Quizze auf null. Orderflow, Fabio, Intentio, Basics und Footprint bleiben.</small></div>
    <button class="btn" type="button" onclick="askResetVorwald()">Zurücksetzen</button>
  </div>`;
}

/* Nur Schlüssel, die mit "tv" beginnen: Lektionen tv1.1, Kapitel-Quiz tv2-1,
   Riesen-Quiz tvm-01, dazu tvDna, tvProfile und tvMega. fp, f, it, gb und
   die nackten Bootcamp-IDs bleiben. */
function vorwaldOwnKey(key) {
  return typeof key === 'string' && key.startsWith('tv');
}

async function resetVorwaldProgress() {
  Object.keys(orderflowProgress.read).forEach(key => {
    if (vorwaldOwnKey(key)) delete orderflowProgress.read[key];
  });
  Object.keys(orderflowProgress.answers).forEach(key => {
    if (vorwaldOwnKey(key)) delete orderflowProgress.answers[key];
  });
  vorwaldQuiz = null;
  vorwaldDna = null;
  vorwaldMegaUi = { topic: 'alle', size: '10' };
  vorwaldView = { mode: 'overview', tab: 'book' };
  await saveOrderflow();
  renderVorwald();
}

async function askResetVorwald() {
  const ok =
    typeof confirm === 'function' &&
    confirm(
      'Fortschritt und Quiz von Tom Vorwald wirklich zurücksetzen? Alle tv-Lektionen und Tom-Quizze werden gelöscht. Andere Kurse bleiben unberührt.',
    );
  if (!ok) return false;
  await resetVorwaldProgress();
  return true;
}

function vorwaldMegaRecord() {
  const saved = orderflowProgress.answers.tvMega;
  const base = { bestPct: 0, best: 0, bestOf: 0, streak: 0, bestStreak: 0, rounds: 0 };
  if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return { ...base };
  return { ...base, ...saved };
}

function vorwaldMegaPool(topic, onlyWrong) {
  const all = typeof VORWALD_MEGA !== 'undefined' ? VORWALD_MEGA : [];
  const themed = all.filter(q => !topic || topic === 'alle' || q.topic === topic);
  if (!onlyWrong) return themed;
  return themed.filter(q => orderflowProgress.answers[q.id] === false);
}

function vorwaldMegaNote(ok) {
  const mega = vorwaldMegaRecord();
  if (ok) {
    mega.streak += 1;
    if (mega.streak > mega.bestStreak) mega.bestStreak = mega.streak;
  } else {
    mega.streak = 0;
  }
  orderflowProgress.answers.tvMega = mega;
}

function vorwaldMegaFinish() {
  const quiz = vorwaldQuiz;
  if (!quiz || !quiz.ids.length) return;
  const mega = vorwaldMegaRecord();
  const pct = Math.round((100 * quiz.right) / quiz.ids.length);
  mega.rounds += 1;
  const better = pct > mega.bestPct || (pct === mega.bestPct && quiz.right > mega.best);
  if (better || !mega.bestOf) {
    mega.bestPct = pct;
    mega.best = quiz.right;
    mega.bestOf = quiz.ids.length;
  }
  orderflowProgress.answers.tvMega = mega;
  void saveOrderflow();
}

function startVorwaldMega(topic, size, onlyWrong) {
  const known = VORWALD_MEGA_TOPICS.some(item => item.id === topic);
  const safeTopic = known ? topic : 'alle';
  const pool = orderflowShuffle(vorwaldMegaPool(safeTopic, Boolean(onlyWrong)).map(q => q.id));
  const want =
    size === 'alle' ? pool.length : Math.min(Math.max(Number(size) || 10, 1), pool.length);
  const ids = pool.slice(0, want);
  const topicLabel =
    (VORWALD_MEGA_TOPICS.find(item => item.id === safeTopic) || {}).label || 'Alle';
  const label = onlyWrong
    ? `Riesen-Quiz · nur falsche · ${topicLabel}`
    : `Riesen-Quiz · ${topicLabel}`;
  startVorwaldQuizWith(ids, label, {
    kind: 'mega',
    topic: safeTopic,
    size: size === 'alle' ? 'alle' : String(Number(size) || 10),
    onlyWrong: Boolean(onlyWrong),
  });
}

function setVorwaldMegaTopic(topic) {
  if (!VORWALD_MEGA_TOPICS.some(item => item.id === topic)) return;
  vorwaldMegaUi.topic = topic;
  vorwaldView = { mode: 'mega', tab: 'mega', ...vorwaldMegaUi };
  renderVorwald();
}

function setVorwaldMegaSize(size) {
  if (!['10', '20', 'alle'].includes(size)) return;
  vorwaldMegaUi.size = size;
  vorwaldView = { mode: 'mega', tab: 'mega', ...vorwaldMegaUi };
  renderVorwald();
}

function renderVorwaldMega() {
  const stats = vorwaldMegaStats();
  const topic = vorwaldView.topic || vorwaldMegaUi.topic || 'alle';
  const size = vorwaldView.size || vorwaldMegaUi.size || '10';
  const wrong = vorwaldMegaPool(topic, true).length;
  const pool = vorwaldMegaPool(topic, false).length;
  const chips = VORWALD_MEGA_TOPICS.map(
    item =>
      `<button type="button" class="tv-chip-btn ${topic === item.id ? 'on' : ''}" onclick="setVorwaldMegaTopic('${item.id}')">${escapeHtml(item.label)}</button>`,
  ).join('');
  const sizes = [
    ['10', '10 Fragen'],
    ['20', '20 Fragen'],
    ['alle', 'Alle'],
  ]
    .map(
      ([id, label]) =>
        `<button type="button" class="tv-chip-btn ${size === id ? 'on' : ''}" onclick="setVorwaldMegaSize('${id}')">${label}</button>`,
    )
    .join('');
  return `
    ${renderVorwaldTabs('mega')}
    <div class="card of-hero tv-mega-hero">
      <h2>Riesen-Quiz</h2>
      <p class="tv-lead">Gemischt, mit kurzer Erklärung. Was daneben lag, holst du dir extra.</p>
      <div class="of-hero-stats">
        <div><span>Beantwortet</span><b>${stats.answered}/${stats.total}</b>${orderflowBar(stats.answered, stats.total)}</div>
        <div><span>Davon richtig</span><b>${stats.right}</b>${orderflowBar(stats.right, stats.total)}</div>
        <div><span>Bestleistung</span><b>${stats.rounds ? `${stats.bestPct} %` : '–'}</b><small>${stats.rounds ? `${stats.best}/${stats.bestOf} · ${stats.rounds} Runden` : 'noch keine Runde'}</small></div>
        <div><span>Serie</span><b>${stats.streak}</b><small>längste ${stats.bestStreak}</small></div>
      </div>
      <p class="tv-filter-label">Runden-Größe · Reihenfolge ist immer gemischt</p>
      <div class="tv-chips">${sizes}</div>
      <div class="actions">
        <button class="btn primary" onclick="startVorwaldMega('${topic}', '${size}', false)" ${pool ? '' : 'disabled'}>Runde starten</button>
        <button class="btn" onclick="startVorwaldMega('${topic}', '${size}', true)" ${wrong ? '' : 'disabled'}>Nur falsche wiederholen (${wrong})</button>
      </div>
      <p class="tv-filter-label">Thema</p>
      <div class="tv-chips">${chips}</div>
      <p class="of-hint">${pool} Fragen in diesem Filter${size === 'alle' ? '' : `, diese Runde nimmt ${Math.min(Number(size) || 10, pool)}`}.</p>
    </div>
    ${renderVorwaldReset()}`;
}

function vorwaldMegaStats() {
  const all = typeof VORWALD_MEGA !== 'undefined' ? VORWALD_MEGA : [];
  const answers = orderflowProgress.answers;
  const answered = all.filter(q => answers[q.id] === true || answers[q.id] === false).length;
  const right = all.filter(q => answers[q.id] === true).length;
  return { total: all.length, answered, right, ...vorwaldMegaRecord() };
}

function renderVorwaldGlossar() {
  const cards = (typeof VORWALD_GLOSSAR !== 'undefined' ? VORWALD_GLOSSAR : [])
    .map(
      item => `<article class="card tv-gloss">
        <h3>${escapeHtml(item.term)}</h3>
        <p>${orderflowInline(item.text)}</p>
      </article>`,
    )
    .join('');
  return `
    ${renderVorwaldTabs('glossar')}
    <div class="card tv-gloss-head">
      <h2>Spickzettel</h2>
      <p>Die Wörter aus Toms Welt, kurz genug fürs Sofa. Suchen filtert nur diese Karten.</p>
      <input id="tvGlossarQ" type="search" enterkeyhint="search" placeholder="Begriff suchen" oninput="filterVorwaldGlossar()" />
    </div>
    <div class="tv-gloss-list" id="tvGlossarList">${cards}</div>
    ${renderVorwaldReset()}`;
}

function showVorwaldPart(id) {
  if (typeof document === 'undefined' || typeof document.getElementById !== 'function') return;
  const el = document.getElementById('tvPart' + id);
  if (!el) return;
  el.open = true;
  el.hidden = false;
  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function filterVorwaldBuch() {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
  const q = ($('#tvBuchQ')?.value || '').trim().toLowerCase();
  document.querySelectorAll('#vorwaldRoot .of-part').forEach(part => {
    const title = (part.querySelector('h3')?.textContent || '').toLowerCase();
    let any = false;
    part.querySelectorAll('.of-lesson-link').forEach(btn => {
      const hit = !q || title.includes(q) || (btn.textContent || '').toLowerCase().includes(q);
      btn.hidden = Boolean(q) && !hit;
      if (hit) any = true;
    });
    part.hidden = Boolean(q) && !any;
    if (q && any) part.open = true;
  });
}

function filterVorwaldGlossar() {
  const root = typeof document !== 'undefined' ? document : null;
  if (!root) return;
  const q = ($('#tvGlossarQ')?.value || '').trim().toLowerCase();
  root.querySelectorAll('.tv-gloss').forEach(el => {
    const hay = (el.textContent || '').toLowerCase();
    el.hidden = Boolean(q) && !hay.includes(q);
  });
}

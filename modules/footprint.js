/* Footprint-Schule: Lektionen mit gezeichneten Footprint-Kerzen, Quiz und ein
   Trainer mit Zufallskerzen (Auktion am Rand, schräge Ungleichgewichte).

   Baut auf orderflow.js auf und muss danach geladen werden: Darstellung
   (orderflowBlocks, orderflowBar, orderflowShuffle) und Speicherung teilen sich
   alle Kurse. Der Fortschritt liegt in derselben Zeile orderflow_progress —
   Lektionen und Fragen tragen "fp" davor, die Trainer-Zaehler liegen unter
   answers.fpTrainer. Bootcamp und Fabio zaehlen nur ihre eigenen IDs. */

const FOOTPRINT_TICK = 0.25;
const FOOTPRINT_IMBALANCE = 3;
const FOOTPRINT_IMG_DIR = 'assets/footprint/';

let footprintView = { mode: 'overview' };
let footprintQuiz = null;
let footprintTrainer = null;

/* ---------- Abfragen auf den Inhalt ---------- */

function footprintAllLessons() {
  return FOOTPRINT_PARTS.flatMap(part => part.lessons.map(lesson => ({ part, lesson })));
}

function footprintFindLesson(id) {
  return footprintAllLessons().find(entry => entry.lesson.id === id) || null;
}

function footprintQuestion(id) {
  const partId = id.slice(2).split('-')[0];
  return (FOOTPRINT_QUIZ[partId] || []).find(q => q.id === id) || null;
}

function footprintTrainerStats() {
  const raw = orderflowProgress.answers.fpTrainer || {};
  const pick = key => ({ r: Number(raw[key]?.r) || 0, t: Number(raw[key]?.t) || 0 });
  return { auktion: pick('auktion'), ungleich: pick('ungleich') };
}

function footprintStats() {
  const lessons = footprintAllLessons().map(entry => entry.lesson);
  const questions = Object.values(FOOTPRINT_QUIZ).flat();
  const answers = orderflowProgress.answers;
  const trainer = footprintTrainerStats();
  return {
    lessons: lessons.length,
    read: lessons.filter(lesson => orderflowProgress.read[lesson.id]).length,
    questions: questions.length,
    right: questions.filter(q => answers[q.id] === true).length,
    wrong: questions.filter(q => answers[q.id] === false).length,
    trainerRight: trainer.auktion.r + trainer.ungleich.r,
    trainerTotal: trainer.auktion.t + trainer.ungleich.t,
  };
}

function footprintPartScore(partId) {
  const questions = FOOTPRINT_QUIZ[partId] || [];
  return {
    total: questions.length,
    right: questions.filter(q => orderflowProgress.answers[q.id] === true).length,
  };
}

/* Wie bei den anderen Kursen: weiter nach der zuletzt gelesenen Lektion. */
function footprintNextLesson() {
  const order = footprintAllLessons();
  const unread = entry => !orderflowProgress.read[entry.lesson.id];
  let last = -1;
  order.forEach((entry, i) => {
    if (!unread(entry)) last = i;
  });
  return order.slice(last + 1).find(unread) || order.find(unread) || null;
}

function footprintWrongIds() {
  return Object.values(FOOTPRINT_QUIZ)
    .flat()
    .filter(q => orderflowProgress.answers[q.id] === false)
    .map(q => q.id);
}

function footprintLessonNumber(lesson) {
  return lesson.id.slice(2);
}

/* ---------- Footprint-Logik (auch vom Trainer genutzt) ---------- */

function footprintPrice(top, row) {
  return (top - row * FOOTPRINT_TICK).toLocaleString('de-AT', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/* Rand einer Kerze: eine Seite 0 = abgeschlossen, beide Seiten > 0 = offen. */
function footprintEdgeState(row) {
  return row[0] === 0 || row[1] === 0 ? 'ok' : 'open';
}

/* Schraeg vergleichen: Ask einer Zeile gegen Bid eine Zeile darunter (Kauf),
   Bid einer Zeile gegen Ask eine Zeile darueber (Verkauf). Zeilen von oben. */
function footprintImbalances(rows, factor = FOOTPRINT_IMBALANCE) {
  const found = [];
  rows.forEach((row, i) => {
    const below = rows[i + 1];
    const above = rows[i - 1];
    if (below && below[0] > 0 && row[1] >= factor * below[0])
      found.push({ row: i, side: 'a', ratio: row[1] / below[0], against: below[0] });
    if (above && above[1] > 0 && row[0] >= factor * above[1])
      found.push({ row: i, side: 'b', ratio: row[0] / above[1], against: above[1] });
  });
  return found;
}

function footprintRatioText(ratio) {
  return ratio.toLocaleString('de-AT', { maximumFractionDigits: 1 });
}

/* ---------- Darstellung ---------- */

/* Eine Footprint-Kerze als Tabelle. opts.reveal hebt die Nullen am Rand hervor,
   opts.pick/opts.solution markieren Zellen im Trainer, opts.clickable macht die
   Zahlen antippbar. */
function footprintCandle(spec, opts = {}) {
  const rows = spec.rows || [];
  const last = rows.length - 1;
  const marked = new Set((spec.mark || []).map(([r, s]) => `${r}${s}`));
  const reveal = opts.reveal ?? spec.zero;
  const notes = spec.notes || {};
  const hasNotes = Object.keys(notes).length > 0;
  const cell = (row, i, side) => {
    const value = side === 'b' ? row[0] : row[1];
    const key = `${i}${side}`;
    const edge = (i === 0 || i === last) && rows.length > 1;
    const cls = [side === 'b' ? 'fp-bid' : 'fp-ask'];
    if (reveal && edge && value === 0) cls.push('fp-zero');
    if (marked.has(key)) cls.push('fp-mark');
    if (opts.pick === key) cls.push(opts.solution === key ? 'fp-right' : 'fp-wrong');
    else if (opts.solution === key) cls.push('fp-right');
    const click = opts.clickable
      ? ` role="button" tabindex="0" onclick="answerFootprintCell(${i}, '${side}')"`
      : '';
    return `<td class="${cls.join(' ')}"${click}>${Number(value)}</td>`;
  };
  const body = rows
    .map((row, i) => {
      const cls = [];
      if (i === spec.poc) cls.push('fp-poc');
      if ((i === 0 || i === last) && rows.length > 1) cls.push('fp-edge');
      return `<tr class="${cls.join(' ')}">
        <td class="fp-price">${footprintPrice(spec.top, i)}</td>
        ${cell(row, i, 'b')}<td class="fp-x">x</td>${cell(row, i, 'a')}
        ${hasNotes ? `<td class="fp-note">${notes[i] ? orderflowInline(notes[i]) : ''}</td>` : ''}
      </tr>`;
    })
    .join('');
  return `<div class="fp-wrap"><table class="fp-candle">
    <thead><tr><th>Preis</th><th class="fp-bid">Bid</th><th></th><th class="fp-ask">Ask</th>${hasNotes ? '<th></th>' : ''}</tr></thead>
    <tbody>${body}</tbody></table></div>`;
}

function footprintGrafikSrc(file) {
  return /^fp[a-z0-9-]+$/.test(file || '') ? `${FOOTPRINT_IMG_DIR}${file}.svg` : '';
}

/* Erklär-Grafik mit Bildunterschrift, antippen öffnet sie groß. */
function footprintGrafik(grafik, cap) {
  const src = footprintGrafikSrc(grafik.file);
  if (!src) return '';
  return `<figure class="fp-figure fp-grafik">
    <button type="button" class="fp-shot" onclick="openFootprintImage('${grafik.file}')"
      aria-label="Grafik vergrößern: ${escapeHtml(cap || grafik.alt)}">
      <img src="${src}" alt="${escapeHtml(grafik.alt)}" width="800" height="${Number(grafik.h)}" loading="lazy" />
    </button>
    <figcaption>${cap ? orderflowInline(cap) : ''}<span class="fp-zoom-note">Tippen zum Vergrößern</span></figcaption>
  </figure>`;
}

/* Nutzt die Vergrößerung des Lernordners (#lernordnerZoom). Schließen, Escape
   und Scroll-Sperre kommen aus closeLernordnerImage() in lernordner.js. */
function openFootprintImage(file) {
  const src = footprintGrafikSrc(file);
  const box = $('#lernordnerZoom');
  const img = box?.querySelector('img');
  if (!src || !img) return;
  const block = footprintAllLessons()
    .flatMap(entry => entry.lesson.blocks)
    .find(item => item.grafik?.file === file);
  img.src = src;
  img.alt = block?.grafik.alt || 'Vergrößerte Grafik';
  box.classList.add('open');
  box.scrollTop = 0;
  box.scrollLeft = 0;
  document.body?.classList.add('lo-zoom-open');
  box.querySelector('.lo-zoom-close')?.focus();
}

function footprintBlocks(blocks) {
  return blocks
    .map(block =>
      block.grafik
        ? footprintGrafik(block.grafik, block.cap)
        : block.fp
          ? `<figure class="fp-figure">${footprintCandle(block.fp)}${
              block.cap ? `<figcaption>${orderflowInline(block.cap)}</figcaption>` : ''
            }</figure>`
          : orderflowBlocks([block]),
    )
    .join('');
}

function footprintPercent(r, t) {
  return t ? `${Math.round((100 * r) / t)} %` : '–';
}

function footprintTrainerLine(stat) {
  return stat.t
    ? `${footprintPercent(stat.r, stat.t)} richtig · ${stat.t} Antworten`
    : 'noch nicht geübt';
}

function renderFootprintOverview() {
  const stats = footprintStats();
  const trainer = footprintTrainerStats();
  const next = footprintNextLesson();
  const wrong = footprintWrongIds().length;
  const partCards = FOOTPRINT_PARTS.map(part => {
    const readCount = part.lessons.filter(l => orderflowProgress.read[l.id]).length;
    const score = footprintPartScore(part.id);
    const done = readCount === part.lessons.length;
    const lessons = part.lessons
      .map(
        lesson => `<button class="of-lesson-link ${orderflowProgress.read[lesson.id] ? 'read' : ''}"
          onclick="openFootprintLesson('${lesson.id}')">
          <span class="of-check">${orderflowProgress.read[lesson.id] ? '✓' : ''}</span>
          <span>${escapeHtml(`${footprintLessonNumber(lesson)} ${lesson.title}`)}</span></button>`,
      )
      .join('');
    const quizButton = score.total
      ? `<button class="btn ${score.right === score.total ? '' : 'primary'}"
          onclick="startFootprintQuiz('${part.id}')">Quiz · ${score.right}/${score.total}</button>`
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
      <div class="fp-rule">
        <b>Merksatz</b>
        Am Hoch schau links, am Tief schau rechts. Steht dort eine <span class="fp-z">0</span>,
        ist die Auktion abgeschlossen. Zahlen auf beiden Seiten = offen.
      </div>
      <div class="of-hero-stats fp-hero-stats">
        <div><span>Gelesen</span><b>${stats.read}/${stats.lessons}</b>${orderflowBar(stats.read, stats.lessons)}</div>
        <div><span>Quiz richtig</span><b>${stats.right}/${stats.questions}</b>${orderflowBar(stats.right, stats.questions)}</div>
        <div><span>Trainer</span><b>${footprintPercent(stats.trainerRight, stats.trainerTotal)}</b>${orderflowBar(stats.trainerRight, stats.trainerTotal)}</div>
      </div>
      ${
        next
          ? `<p class="of-next-lesson"><span>${stats.read ? 'Als Nächstes' : 'Los geht’s mit'}</span>${escapeHtml(`${footprintLessonNumber(next.lesson)} ${next.lesson.title}`)}</p>`
          : '<p class="of-done-note">Alles gelesen 💪 Jetzt jeden Tag kurz in den Trainer.</p>'
      }
      <div class="actions">
        ${
          next
            ? `<button class="btn primary" onclick="openFootprintLesson('${next.lesson.id}')">${stats.read ? 'Weiterlesen' : 'Starten'}</button>`
            : ''
        }
        <button class="btn" onclick="startFootprintWrongQuiz()" ${wrong ? '' : 'disabled'}>Fehler üben (${wrong})</button>
      </div>
      ${orderflowRemote ? '' : '<p class="of-hint">Fortschritt liegt nur auf diesem Gerät, bis die Tabelle orderflow_progress angelegt ist.</p>'}
    </div>
    ${typeof renderLearnResetCard === 'function' ? renderLearnResetCard('footprint') : ''}
    <div class="card fp-trainer-card">
      <div>
        <h3>Trainer</h3>
        <small>Zufallskerzen, so oft du willst. Ziel: 95 % ohne Nachdenken.</small>
      </div>
      <div class="fp-trainer-modes">
        <button class="btn primary" onclick="startFootprintTrainer('auktion')">
          Auktion am Rand<small>${footprintTrainerLine(trainer.auktion)}</small>
        </button>
        <button class="btn" onclick="startFootprintTrainer('ungleich')">
          Ungleichgewicht finden<small>${footprintTrainerLine(trainer.ungleich)}</small>
        </button>
      </div>
    </div>
    <div class="of-parts">${partCards}</div>`;
}

function renderFootprintLesson(id) {
  const found = footprintFindLesson(id);
  if (!found) return renderFootprintOverview();
  const { part, lesson } = found;
  const all = footprintAllLessons();
  const index = all.findIndex(entry => entry.lesson.id === id);
  const prev = all[index - 1];
  const next = all[index + 1];
  const lastOfPart = !next || next.part.id !== part.id;
  const hasQuiz = (FOOTPRINT_QUIZ[part.id] || []).length > 0;
  const intro = part.lessons[0].id === id && part.intro.length ? footprintBlocks(part.intro) : '';
  const trainerHint =
    part.id === 2 && lastOfPart
      ? `<button class="btn" onclick="startFootprintTrainer('auktion')">Trainer: Auktion</button>`
      : part.id === 3 && lesson.id === 'fp3.1'
        ? `<button class="btn" onclick="startFootprintTrainer('ungleich')">Trainer: Ungleichgewicht</button>`
        : '';
  return `
    <div class="of-crumbs">
      <button class="btn" onclick="showFootprintOverview()">← Übersicht</button>
      <span>${escapeHtml(`Teil ${part.id}`)}</span>
    </div>
    <article class="card of-lesson">
      ${intro ? `<div class="of-intro">${intro}</div>` : ''}
      <h2>${escapeHtml(`${footprintLessonNumber(lesson)} ${lesson.title}`)}</h2>
      ${footprintBlocks(lesson.blocks)}
      ${trainerHint ? `<div class="actions fp-lesson-trainer">${trainerHint}</div>` : ''}
    </article>
    <div class="of-pager">
      ${prev ? `<button class="btn" onclick="openFootprintLesson('${prev.lesson.id}')">← ${escapeHtml(footprintLessonNumber(prev.lesson))}</button>` : '<span></span>'}
      ${
        lastOfPart && hasQuiz
          ? `<button class="btn primary" onclick="startFootprintQuiz('${part.id}')">Quiz zu Teil ${part.id}</button>`
          : next
            ? `<button class="btn primary" onclick="openFootprintLesson('${next.lesson.id}')">Weiter: ${escapeHtml(footprintLessonNumber(next.lesson))} →</button>`
            : '<span></span>'
      }
    </div>`;
}

function renderFootprintQuestion() {
  const quiz = footprintQuiz;
  const q = footprintQuestion(quiz.ids[quiz.pos]);
  const answered = quiz.answered;
  const options = quiz.options
    .map((option, k) => {
      let cls = '';
      if (answered) {
        if (option.ok) cls = 'right';
        else if (k === answered.pick) cls = 'wrong';
        else cls = 'dim';
      }
      return `<button class="of-opt ${cls}" onclick="answerFootprint(${k})" ${answered ? 'disabled' : ''}>
        ${escapeHtml(option.text)}</button>`;
    })
    .join('');
  const last = quiz.pos + 1 >= quiz.ids.length;
  return `
    <div class="of-crumbs">
      <button class="btn" onclick="showFootprintOverview()">← Übersicht</button>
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
             <button class="btn primary of-next" onclick="nextFootprintQuestion()">${last ? 'Ergebnis' : 'Weiter'}</button>`
          : ''
      }
    </div>`;
}

function renderFootprintResult() {
  const quiz = footprintQuiz;
  const pct = Math.round((100 * quiz.right) / quiz.ids.length);
  const msg =
    pct === 100
      ? 'Perfekt, Bro. Jetzt im Trainer festigen!'
      : pct >= 70
        ? 'Stark. Die Fehler kurz nochmal anschauen.'
        : 'Lies die Lektionen nochmal und probier es dann erneut.';
  return `
    <div class="card of-result">
      <small>${escapeHtml(quiz.label)}</small>
      <div class="of-big">${quiz.right}/${quiz.ids.length}</div>
      <p>${msg}</p>
      <div class="actions">
        <button class="btn" onclick="restartFootprintQuiz()">Nochmal</button>
        <button class="btn primary" onclick="showFootprintOverview()">Übersicht</button>
      </div>
    </div>`;
}

/* ---------- Trainer ---------- */

function footprintRandom(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function footprintRandomTop() {
  return 21400 + footprintRandom(0, 800) * FOOTPRINT_TICK;
}

/* Kerze mit Volumenbauch in der Mitte; Hoch und Tief zufaellig abgeschlossen
   oder offen. Offen ist in einem Drittel der Faelle eine kleine 1 oder 2 —
   genau die Zahl, die man gern fuer eine 0 haelt. */
function footprintGenAuction() {
  const n = footprintRandom(6, 10);
  const mid = footprintRandom(1, n - 2);
  const rows = [];
  for (let i = 0; i < n; i++) {
    const base = Math.max(8, 130 - Math.abs(i - mid) * footprintRandom(16, 28));
    rows.push([
      footprintRandom(Math.round(base * 0.4), base),
      footprintRandom(Math.round(base * 0.4), base),
    ]);
  }
  const smallOrNormal = () =>
    Math.random() < 0.33 ? footprintRandom(1, 2) : footprintRandom(3, 25);
  const hiDone = Math.random() < 0.5;
  const loDone = Math.random() < 0.5;
  rows[0] = [hiDone ? 0 : smallOrNormal(), footprintRandom(2, 30)];
  rows[n - 1] = [footprintRandom(2, 30), loDone ? 0 : smallOrNormal()];
  return { top: footprintRandomTop(), rows };
}

/* Kerze mit genau einem schraegen Ungleichgewicht. In der Haelfte der Faelle
   gibt es zusaetzlich eine Falle: eine Zeile, die nur waagrecht verglichen
   wie ein Ungleichgewicht aussieht. */
function footprintGenImbalance() {
  for (let attempt = 0; attempt < 400; attempt++) {
    const n = footprintRandom(6, 9);
    const rows = Array.from({ length: n }, () => [
      footprintRandom(20, 58),
      footprintRandom(20, 58),
    ]);
    const side = Math.random() < 0.5 ? 'a' : 'b';
    const row = side === 'a' ? footprintRandom(0, n - 2) : footprintRandom(1, n - 1);
    const factor = footprintRandom(35, 60) / 10;
    if (side === 'a') rows[row][1] = Math.round(rows[row + 1][0] * factor);
    else rows[row][0] = Math.round(rows[row - 1][1] * factor);
    let trap = null;
    if (Math.random() < 0.5) {
      const j = footprintRandom(0, n - 2);
      if (j !== row && j + 1 !== row) {
        rows[j] = [footprintRandom(12, 18), footprintRandom(52, 60)];
        rows[j + 1][0] = Math.max(rows[j + 1][0], Math.ceil(rows[j][1] / 2.5));
        trap = j;
      }
    }
    const found = footprintImbalances(rows);
    if (found.length === 1 && found[0].row === row && found[0].side === side) {
      return { top: footprintRandomTop(), rows, solution: found[0], trap };
    }
  }
  /* Faellt praktisch nie an — sicherheitshalber ein fester Fall. */
  const rows = [
    [22, 30],
    [28, 160],
    [40, 44],
    [35, 31],
  ];
  return { top: 21500, rows, solution: footprintImbalances(rows)[0], trap: null };
}

function startFootprintTrainer(mode) {
  footprintTrainer = { mode, session: { r: 0, t: 0 } };
  footprintNextCandle();
  footprintView = { mode: 'trainer' };
  renderFootprint();
  orderflowScrollTop();
}

function footprintNextCandle() {
  if (!footprintTrainer) return;
  footprintTrainer.candle =
    footprintTrainer.mode === 'auktion' ? footprintGenAuction() : footprintGenImbalance();
  footprintTrainer.answer = {};
  footprintTrainer.checked = false;
}

function nextFootprintCandle() {
  footprintNextCandle();
  renderFootprint();
}

function pickFootprintEdge(edge, value) {
  if (!footprintTrainer || footprintTrainer.checked) return;
  footprintTrainer.answer[edge] = value;
  renderFootprint();
}

async function footprintCount(mode, right, total) {
  const stats = footprintTrainerStats();
  stats[mode] = { r: stats[mode].r + right, t: stats[mode].t + total };
  orderflowProgress.answers.fpTrainer = stats;
  footprintTrainer.session.r += right;
  footprintTrainer.session.t += total;
  await saveOrderflow();
}

async function checkFootprintAuction() {
  const trainer = footprintTrainer;
  if (!trainer || trainer.checked || !trainer.answer.hi || !trainer.answer.lo) return;
  const rows = trainer.candle.rows;
  const hi = footprintEdgeState(rows[0]);
  const lo = footprintEdgeState(rows[rows.length - 1]);
  trainer.checked = true;
  trainer.result = { hi, lo };
  renderFootprint();
  await footprintCount(
    'auktion',
    (trainer.answer.hi === hi ? 1 : 0) + (trainer.answer.lo === lo ? 1 : 0),
    2,
  );
  renderFootprint();
}

async function answerFootprintCell(row, side) {
  const trainer = footprintTrainer;
  if (!trainer || trainer.mode !== 'ungleich' || trainer.checked) return;
  const solution = trainer.candle.solution;
  trainer.answer = { row, side };
  trainer.checked = true;
  renderFootprint();
  await footprintCount('ungleich', solution.row === row && solution.side === side ? 1 : 0, 1);
  renderFootprint();
}

function footprintEdgeExplain(label, row, state, side) {
  const value = side === 'b' ? row[0] : row[1];
  const where = side === 'b' ? 'links (Bid)' : 'rechts (Ask)';
  if (state === 'ok') {
    const zeroSide = row[0] === 0 ? 'links' : 'rechts';
    return `<b>${label}: abgeschlossen.</b> In der äußersten Zeile steht ${row[0]} x ${row[1]}, ${zeroSide} ist eine 0.`;
  }
  const small = value <= 2 ? ` Achtung: ${value} ist klein, aber keine 0.` : '';
  return `<b>${label}: offen.</b> In der äußersten Zeile steht ${row[0]} x ${row[1]}: ${where} steht ${value}, beide Seiten sind über 0.${small}`;
}

function footprintImbalanceExplain(candle, answer) {
  const { rows, top, solution } = candle;
  const price = footprintPrice(top, solution.row);
  const value = solution.side === 'a' ? rows[solution.row][1] : rows[solution.row][0];
  const ratio = footprintRatioText(solution.ratio);
  const right =
    solution.side === 'a'
      ? `${value} Käufe auf ${price} gegen ${solution.against} Verkäufe eine Zeile darunter = ${ratio}-mal → <strong>Kauf-Ungleichgewicht</strong>.`
      : `${value} Verkäufe auf ${price} gegen ${solution.against} Käufe eine Zeile darüber = ${ratio}-mal → <strong>Verkaufs-Ungleichgewicht</strong>.`;
  if (answer.row === solution.row && answer.side === solution.side) return right;
  const picked = answer.side === 'a' ? rows[answer.row][1] : rows[answer.row][0];
  const partnerRow = answer.side === 'a' ? rows[answer.row + 1] : rows[answer.row - 1];
  const partner = partnerRow ? (answer.side === 'a' ? partnerRow[0] : partnerRow[1]) : null;
  const same = answer.side === 'a' ? rows[answer.row][0] : rows[answer.row][1];
  let why;
  if (partner === null) {
    why = `Deine Zahl ${picked} hat ${answer.side === 'a' ? 'keine Zeile darunter' : 'keine Zeile darüber'}, also nichts zum schrägen Vergleichen.`;
  } else {
    why = `Deine Zahl ${picked} schräg gegen ${partner} = ${footprintRatioText(picked / partner)}-mal, das ist unter 3.`;
    if (picked >= FOOTPRINT_IMBALANCE * same)
      why += ` Waagrecht gegen ${same} wäre es viel, aber waagrecht zählt nicht.`;
  }
  return `${why}<br>Richtig: ${right}`;
}

function renderFootprintTrainer() {
  const trainer = footprintTrainer;
  if (!trainer) return renderFootprintOverview();
  const { candle, answer, checked, session } = trainer;
  const isAuction = trainer.mode === 'auktion';
  const sessionText = session.t
    ? `Diese Runde: ${session.r}/${session.t} richtig (${footprintPercent(session.r, session.t)})`
    : 'Diese Runde: noch keine Antwort';
  let opts = {};
  if (isAuction) opts = { reveal: checked };
  else if (checked) {
    opts = {
      pick: `${answer.row}${answer.side}`,
      solution: `${candle.solution.row}${candle.solution.side}`,
    };
  } else opts = { clickable: true };
  const candleHtml = footprintCandle({ top: candle.top, rows: candle.rows }, opts);
  let panel;
  if (isAuction) {
    const group = (edge, label) => {
      const result = checked ? trainer.result[edge] : null;
      const btn = (value, text) => {
        let cls = answer[edge] === value ? 'sel' : '';
        if (checked) cls = value === result ? 'right' : answer[edge] === value ? 'wrong' : 'dim';
        return `<button class="of-opt fp-choice ${cls}" onclick="pickFootprintEdge('${edge}', '${value}')" ${checked ? 'disabled' : ''}>${text}</button>`;
      };
      return `<div class="fp-q"><b>${label}</b><div class="fp-choices">${btn('ok', 'abgeschlossen')}${btn('open', 'offen')}</div></div>`;
    };
    const rows = candle.rows;
    const feedback = checked
      ? `<div class="of-explain ${answer.hi === trainer.result.hi && answer.lo === trainer.result.lo ? 'ok' : 'no'}">
          <p>${footprintEdgeExplain('Hoch', rows[0], trainer.result.hi, 'b')}</p>
          <p>${footprintEdgeExplain('Tief', rows[rows.length - 1], trainer.result.lo, 'a')}</p>
        </div>`
      : '';
    panel = `
      <p class="fp-task">Kerze ist geschlossen. Wie sind Hoch und Tief?</p>
      ${group('hi', 'Hoch (oberste Zeile)')}
      ${group('lo', 'Tief (unterste Zeile)')}
      ${feedback}
      <div class="actions">
        ${
          checked
            ? '<button class="btn primary" onclick="nextFootprintCandle()">Nächste Kerze</button>'
            : `<button class="btn primary" onclick="checkFootprintAuction()" ${answer.hi && answer.lo ? '' : 'disabled'}>Prüfen</button>`
        }
      </div>`;
  } else {
    const ok =
      checked && answer.row === candle.solution.row && answer.side === candle.solution.side;
    panel = `
      <p class="fp-task">In dieser Kerze steckt genau ein Ungleichgewicht (300 %). Tipp auf die Zahl.</p>
      <p class="fp-hint">Schräg vergleichen: Käufe gegen die Verkäufe darunter, Verkäufe gegen die Käufe darüber.</p>
      ${
        checked
          ? `<div class="of-explain ${ok ? 'ok' : 'no'}"><b>${ok ? 'Richtig!' : 'Leider falsch.'}</b>${footprintImbalanceExplain(candle, answer)}</div>
             <div class="actions"><button class="btn primary" onclick="nextFootprintCandle()">Nächste Kerze</button></div>`
          : ''
      }`;
  }
  return `
    <div class="of-crumbs">
      <button class="btn" onclick="showFootprintOverview()">← Übersicht</button>
      <span>Trainer · ${isAuction ? 'Auktion am Rand' : 'Ungleichgewicht finden'}</span>
    </div>
    <div class="card fp-trainer">
      <div class="fp-trainer-candle">${candleHtml}</div>
      <div class="fp-trainer-panel">
        ${panel}
        <p class="fp-session">${sessionText}</p>
      </div>
    </div>`;
}

function renderFootprint() {
  const root = $('#footprintRoot');
  if (root) {
    const mode = footprintView.mode;
    root.innerHTML =
      mode === 'lesson'
        ? renderFootprintLesson(footprintView.id)
        : mode === 'quiz'
          ? renderFootprintQuestion()
          : mode === 'result'
            ? renderFootprintResult()
            : mode === 'trainer'
              ? renderFootprintTrainer()
              : renderFootprintOverview();
  }
  renderFootprintTeaser();
}

/* Karte in der Academy, unter den anderen Kurs-Karten. */
function renderFootprintTeaser() {
  const box = $('#footprintTeaser');
  if (!box) return;
  const stats = footprintStats();
  box.innerHTML = `<div class="card of-teaser" onclick="showPage('footprint')">
    <div>
      <div class="eyebrow">Kurs</div>
      <h3>Footprint-Schule</h3>
      <small>${stats.read}/${stats.lessons} Lektionen · ${stats.right}/${stats.questions} Quiz richtig</small>
    </div>
    <button class="btn primary">Öffnen</button>
  </div>`;
}

/* ---------- Aktionen ---------- */

function showFootprintOverview() {
  footprintView = { mode: 'overview' };
  renderFootprint();
  orderflowScrollTop();
}

async function openFootprintLesson(id) {
  footprintView = { mode: 'lesson', id };
  renderFootprint();
  orderflowScrollTop();
  if (!orderflowProgress.read[id]) {
    orderflowProgress.read[id] = new Date().toISOString().slice(0, 10);
    await saveOrderflow();
    renderFootprintTeaser();
  }
}

function footprintPrepareQuestion() {
  const q = footprintQuestion(footprintQuiz.ids[footprintQuiz.pos]);
  footprintQuiz.options = orderflowShuffle(q.o.map((text, k) => ({ text, ok: k === 0 })));
  footprintQuiz.answered = null;
}

function startFootprintQuizWith(ids, label) {
  if (!ids.length) return;
  footprintQuiz = { ids, label, pos: 0, right: 0 };
  footprintPrepareQuestion();
  footprintView = { mode: 'quiz' };
  renderFootprint();
  orderflowScrollTop();
}

function startFootprintQuiz(partId) {
  const part = FOOTPRINT_PARTS.find(p => String(p.id) === String(partId));
  const ids = (FOOTPRINT_QUIZ[partId] || []).map(q => q.id);
  startFootprintQuizWith(ids, `Teil ${partId}${part ? ` · ${part.title}` : ''}`);
}

function startFootprintWrongQuiz() {
  startFootprintQuizWith(orderflowShuffle(footprintWrongIds()), 'Fehler üben');
}

function restartFootprintQuiz() {
  if (footprintQuiz) startFootprintQuizWith(footprintQuiz.ids, footprintQuiz.label);
}

async function answerFootprint(index) {
  if (!footprintQuiz || footprintQuiz.answered) return;
  const option = footprintQuiz.options[index];
  if (!option) return;
  const id = footprintQuiz.ids[footprintQuiz.pos];
  footprintQuiz.answered = { pick: index, ok: option.ok };
  if (option.ok) footprintQuiz.right++;
  orderflowProgress.answers[id] = option.ok;
  renderFootprint();
  await saveOrderflow();
}

function nextFootprintQuestion() {
  if (!footprintQuiz) return;
  footprintQuiz.pos++;
  if (footprintQuiz.pos >= footprintQuiz.ids.length) {
    footprintView = { mode: 'result' };
  } else {
    footprintPrepareQuestion();
  }
  renderFootprint();
  orderflowScrollTop();
}

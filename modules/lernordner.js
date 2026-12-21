/* Lernordner: Kartenübersicht und eine Lektion nach der anderen.
   Inhalt steht in lernordner-data.js. Diese Datei zeichnet nur.
   Lesestatus liegt lokal unter cprb-lernordner-progress. */

const LERNORDNER_PROGRESS_KEY = 'cprb-lernordner-progress';

let lernordnerView = { mode: 'overview' };
let lernordnerProgress = { read: {} };

function lernordnerIdOk(id) {
  return /^[a-z0-9-]+$/.test(id);
}

function lernordnerReadProgress() {
  try {
    const raw = JSON.parse(
      (typeof chrovaReadStorage === 'function'
        ? chrovaReadStorage(LERNORDNER_PROGRESS_KEY)
        : localStorage.getItem(LERNORDNER_PROGRESS_KEY)) || '{}',
    );
    return { read: raw.read && typeof raw.read === 'object' ? raw.read : {} };
  } catch (err) {
    return { read: {} };
  }
}

function lernordnerWriteProgress() {
  try {
    const payload = JSON.stringify(lernordnerProgress);
    if (typeof chrovaWriteStorage === 'function')
      chrovaWriteStorage(LERNORDNER_PROGRESS_KEY, payload);
    else localStorage.setItem(LERNORDNER_PROGRESS_KEY, payload);
  } catch (err) {
    /* Privater Modus o. Ae. — dann gilt der Stand nur fuer diese Sitzung. */
  }
}

function lernordnerMarkRead(id) {
  if (!lernordnerIdOk(id) || lernordnerProgress.read[id]) return;
  lernordnerProgress.read[id] = new Date().toISOString().slice(0, 10);
  lernordnerWriteProgress();
}

function lernordnerInline(text) {
  return escapeHtml(text)
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');
}

function lernordnerBildSrc(dir, file) {
  const src = `${dir || ''}${file || ''}`;
  if (!/^assets\/lernordner\/[\w./-]+$/.test(src) || src.includes('..')) return '';
  return src;
}

function lernordnerBildText(src) {
  for (const lesson of LERNORDNER_LESSONS) {
    for (const section of lesson.sections || []) {
      for (const block of section.blocks || []) {
        if (block.img && lernordnerBildSrc(lesson.imgDir, block.img.file) === src) {
          return block.img.cap || '';
        }
      }
    }
  }
  return '';
}

function lernordnerPoints(items) {
  return `<div class="lo-points">${items
    .map((item, i) => {
      const n = item.n || String(i + 1);
      return `<div class="lo-point">
        <span class="lo-tag">${escapeHtml(n)}</span>
        <div><b>${lernordnerInline(item.title)}</b><p>${lernordnerInline(item.text)}</p></div>
      </div>`;
    })
    .join('')}</div>`;
}

function lernordnerKeys(items) {
  return `<div class="lo-keys">${items
    .map(
      item => `<div class="lo-key">
        <span class="lo-tag">${escapeHtml(item.tag)}</span>
        <div><b>${lernordnerInline(item.title)}</b><p>${lernordnerInline(item.text)}</p></div>
      </div>`,
    )
    .join('')}</div>`;
}

function lernordnerSteps(items) {
  return `<div class="lo-steps">${items
    .map(
      (item, i) => `<div class="lo-step">
        <span class="lo-tag">${i + 1}</span>
        <div><b>${lernordnerInline(item.title)}</b><p>${lernordnerInline(item.text)}</p></div>
      </div>`,
    )
    .join('')}</div>`;
}

function lernordnerCards(items) {
  return `<div class="lo-cards">${items
    .map(
      item => `<div class="lo-mini">
        ${item.label ? `<span class="lo-mini-label">${lernordnerInline(item.label)}</span>` : ''}
        <b>${lernordnerInline(item.title)}</b>
        <p>${lernordnerInline(item.text)}</p>
      </div>`,
    )
    .join('')}</div>`;
}

function lernordnerQuiz(items) {
  return `<div class="lo-quiz">${items
    .map(
      (item, i) => `<details class="lo-quiz-item">
        <summary><span class="lo-tag">${i + 1}</span><b>${lernordnerInline(item.q)}</b></summary>
        <p>${lernordnerInline(item.a)}</p>
      </details>`,
    )
    .join('')}</div>`;
}

function lernordnerFigure(lesson, img) {
  const src = lernordnerBildSrc(lesson.imgDir, img.file);
  if (!src) return '';
  const cap = img.cap || '';
  const dims = img.w && img.h ? ` width="${Number(img.w)}" height="${Number(img.h)}"` : '';
  return `<figure class="of-figure">
    <button type="button" class="lo-shot" onclick="openLernordnerImage('${src}')"
      aria-label="${escapeHtml(cap || 'Chart vergrößern')}">
      <img src="${src}" alt="${escapeHtml(cap || 'Chart')}"${dims} loading="lazy" />
    </button>
    ${
      cap
        ? `<figcaption>${lernordnerInline(cap)}<span class="lo-zoom-note">Tippen zum Vergrößern</span></figcaption>`
        : ''
    }
  </figure>`;
}

function lernordnerTable(table) {
  const head = table.head || [];
  const rows = table.rows || [];
  const wrap = head.length > 2 ? 'lo-decision' : 'lo-glossary';
  return `<div class="of-table-wrap ${wrap}"><table class="of-table">
    <thead><tr>${head.map(cell => `<th scope="col">${lernordnerInline(cell)}</th>`).join('')}</tr></thead>
    <tbody>${rows
      .map(
        row =>
          `<tr>${row
            .map(
              (cell, i) =>
                `<td data-label="${escapeHtml(head[i] || '')}">${lernordnerInline(cell)}</td>`,
            )
            .join('')}</tr>`,
      )
      .join('')}</tbody></table></div>`;
}

function lernordnerBlock(lesson, block) {
  if (block.p) return `<p>${lernordnerInline(block.p)}</p>`;
  if (block.ul)
    return `<ul>${block.ul.map(item => `<li>${lernordnerInline(item)}</li>`).join('')}</ul>`;
  if (block.points) return lernordnerPoints(block.points);
  if (block.keys) return lernordnerKeys(block.keys);
  if (block.steps) return lernordnerSteps(block.steps);
  if (block.cards) return lernordnerCards(block.cards);
  if (block.quiz) return lernordnerQuiz(block.quiz);
  if (block.formula) return `<p class="lo-formula">${lernordnerInline(block.formula)}</p>`;
  if (block.merk)
    return `<div class="of-merk"><span>Merksatz</span>${lernordnerInline(block.merk)}</div>`;
  if (block.img) return lernordnerFigure(lesson, block.img);
  if (block.table) return lernordnerTable(block.table);
  return '';
}

function lernordnerSection(lesson, section, index) {
  const body = (section.blocks || []).map(block => lernordnerBlock(lesson, block)).join('');
  return `<article class="card of-lesson lo-section">
    <h2><span class="of-part-num">${index + 1}</span><span>${lernordnerInline(section.title)}</span></h2>
    ${body}
  </article>`;
}

function lernordnerLessons() {
  return LERNORDNER_LESSONS.filter(lesson => lernordnerIdOk(lesson.id));
}

function lernordnerReadCount() {
  return lernordnerLessons().filter(lesson => lernordnerProgress.read[lesson.id]).length;
}

function renderLernordnerOverview() {
  const lessons = lernordnerLessons();
  if (!lessons.length) {
    return `<div class="card of-lesson"><p>In diesem Ordner liegt noch keine Lektion.</p></div>`;
  }
  const read = lernordnerReadCount();
  const cards = lessons
    .map(lesson => {
      const cover = lesson.cover ? lernordnerBildSrc(lesson.imgDir, lesson.cover) : '';
      const done = Boolean(lernordnerProgress.read[lesson.id]);
      return `<button type="button" class="card lo-card${done ? ' read' : ''}" onclick="openLernordnerLesson('${lesson.id}')">
        ${cover ? `<img class="lo-cover" src="${cover}" alt="" />` : ''}
        <span class="lo-status">${done ? 'Gelesen' : 'Neu'}</span>
        <h3>${lernordnerInline(lesson.title)}</h3>
        ${lesson.meta ? `<p class="sub">${lernordnerInline(lesson.meta)}</p>` : ''}
        ${lesson.teaser ? `<p class="lo-teaser">${lernordnerInline(lesson.teaser)}</p>` : ''}
        <span class="lo-open">${done ? 'Nochmal lesen' : 'Lektion öffnen'}</span>
      </button>`;
    })
    .join('');
  const n = lessons.length;
  return `
    <div class="card of-hero">
      <p class="of-next-lesson"><span>Im Ordner</span>${n} ${n === 1 ? 'Lektion' : 'Lektionen'}</p>
      <div class="of-hero-stats lo-hero-stats">
        <div><span>Gelesen</span><b>${read}/${n}</b>${
          typeof orderflowBar === 'function' ? orderflowBar(read, n) : ''
        }</div>
      </div>
      <p>Tippe eine Karte an. Die Guides sind für den Einstieg geschrieben, ohne Vorkenntnisse. Neue Lektionen erscheinen hier als weitere Karten.</p>
    </div>
    <button type="button" class="card of-teaser lo-library-teaser" onclick="showPage('library')">
      <div>
        <div class="eyebrow">PDF-Bibliothek</div>
        <h3>Trading-Guides wie Bücher lesen</h3>
        <small>5 PDFs · Masterguide, Vorwald, CVD, Market Profile, Trade Story</small>
      </div>
      <span class="btn primary">Zur Bibliothek</span>
    </button>
    <button type="button" class="card of-teaser lo-library-teaser" onclick="showPage('megaquiz')">
      <div>
        <div class="eyebrow">Active Recall</div>
        <h3>Freitext Mega-Quiz</h3>
        <small>45 Fragen · erst selbst schreiben, dann die Musterlösung</small>
      </div>
      <span class="btn primary">Quiz starten</span>
    </button>
    <div class="lo-grid">${cards}</div>`;
}

function renderLernordnerLesson(id) {
  const lesson = LERNORDNER_LESSONS.find(item => item.id === id);
  if (!lesson) return renderLernordnerOverview();
  const sections = (lesson.sections || [])
    .map((section, index) => lernordnerSection(lesson, section, index))
    .join('');
  const done = Boolean(lernordnerProgress.read[lesson.id]);
  return `
    <div class="of-crumbs">
      <button class="btn" type="button" onclick="showLernordnerOverview()">← Lernordner</button>
      <span>${done ? 'Gelesen' : 'Lektion'}</span>
    </div>
    <header class="card lo-lesson-head">
      <h2>${lernordnerInline(lesson.title)}</h2>
      ${lesson.meta ? `<p class="sub">${lernordnerInline(lesson.meta)}</p>` : ''}
    </header>
    ${sections}
    ${lesson.foot ? `<p class="lo-foot">${lernordnerInline(lesson.foot)}</p>` : ''}
    <div class="of-pager">
      <button class="btn" type="button" onclick="showLernordnerOverview()">← Zurück zur Übersicht</button>
      <span></span>
    </div>`;
}

function renderLernordnerTeaser() {
  const box = $('#lernordnerTeaser');
  if (!box) return;
  const lessons = lernordnerLessons();
  const n = lessons.length;
  const read = lernordnerReadCount();
  const next = lessons.find(lesson => !lernordnerProgress.read[lesson.id]) || lessons[0];
  box.innerHTML = `<div class="card of-teaser" onclick="showPage('lernordner')">
    <div>
      <div class="eyebrow">Lernordner</div>
      <h3>Einsteiger-Guides</h3>
      <small>${read}/${n} gelesen${next ? ` · ${escapeHtml(next.title)}` : ''}</small>
    </div>
    <button class="btn primary" type="button">Öffnen</button>
  </div>`;
}

function renderLernordner() {
  const root = $('#lernordnerRoot');
  if (root) {
    root.innerHTML =
      lernordnerView.mode === 'lesson'
        ? renderLernordnerLesson(lernordnerView.id)
        : renderLernordnerOverview();
  }
  renderLernordnerTeaser();
  const pageAttr = document.body?.getAttribute?.('data-ds-page');
  if (typeof dsDecoratePage === 'function' && pageAttr === 'lernordner')
    dsDecoratePage('lernordner');
}

function showLernordnerOverview() {
  lernordnerView = { mode: 'overview' };
  renderLernordner();
  window.scrollTo({ top: 0, left: 0 });
}

function openLernordnerLesson(id) {
  if (!lernordnerIdOk(id) || !LERNORDNER_LESSONS.some(lesson => lesson.id === id)) {
    showLernordnerOverview();
    return;
  }
  lernordnerMarkRead(id);
  lernordnerView = { mode: 'lesson', id };
  renderLernordner();
  window.scrollTo({ top: 0, left: 0 });
}

function openLernordnerImage(src) {
  if (!/^assets\/lernordner\/[\w./-]+$/.test(src) || src.includes('..')) return;
  const box = $('#lernordnerZoom');
  if (!box) return;
  const img = box.querySelector('img');
  if (img) {
    img.src = src;
    img.alt = lernordnerBildText(src) || 'Vergrößerte Abbildung';
  }
  box.classList.add('open');
  box.scrollTop = 0;
  box.scrollLeft = 0;
  const help = box.querySelector('.lo-zoom-help');
  if (help) {
    help.textContent = src.endsWith('.svg')
      ? 'Zwei Finger spreizen zum Zoomen. ✕ schließt.'
      : 'Wischen, um die Markierungen zu lesen. ✕ schließt.';
  }
  document.body?.classList.add('lo-zoom-open');
  box.querySelector('.lo-zoom-close')?.focus();
}

function closeLernordnerImage() {
  const box = $('#lernordnerZoom');
  if (!box) return;
  box.classList.remove('open');
  const img = box.querySelector('img');
  if (img) img.src = '';
  document.body?.classList.remove('lo-zoom-open');
}

if (typeof document !== 'undefined' && document.addEventListener) {
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeLernordnerImage();
  });
}

lernordnerProgress = lernordnerReadProgress();
renderLernordner();

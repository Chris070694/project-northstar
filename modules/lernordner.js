/* Lernordner: Kartenübersicht und eine Lektion nach der anderen.
   Inhalt steht in lernordner-data.js. Diese Datei zeichnet nur. */

let lernordnerView = { mode: 'overview' };

function lernordnerIdOk(id) {
  return /^[a-z0-9-]+$/.test(id);
}

function lernordnerInline(text) {
  return escapeHtml(text).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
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
  return `<div class="of-table-wrap lo-glossary"><table class="of-table">
    <thead><tr>${head.map(cell => `<th scope="col">${lernordnerInline(cell)}</th>`).join('')}</tr></thead>
    <tbody>${rows
      .map(row => `<tr>${row.map(cell => `<td>${lernordnerInline(cell)}</td>`).join('')}</tr>`)
      .join('')}</tbody></table></div>`;
}

function lernordnerBlock(lesson, block) {
  if (block.p) return `<p>${lernordnerInline(block.p)}</p>`;
  if (block.ul)
    return `<ul>${block.ul.map(item => `<li>${lernordnerInline(item)}</li>`).join('')}</ul>`;
  if (block.points) return lernordnerPoints(block.points);
  if (block.keys) return lernordnerKeys(block.keys);
  if (block.steps) return lernordnerSteps(block.steps);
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

function renderLernordnerOverview() {
  const lessons = LERNORDNER_LESSONS.filter(lesson => lernordnerIdOk(lesson.id));
  if (!lessons.length) {
    return `<div class="card of-lesson"><p>In diesem Ordner liegt noch keine Lektion.</p></div>`;
  }
  const cards = lessons
    .map(lesson => {
      const cover = lesson.cover ? lernordnerBildSrc(lesson.imgDir, lesson.cover) : '';
      return `<button type="button" class="card lo-card" onclick="openLernordnerLesson('${lesson.id}')">
        ${cover ? `<img class="lo-cover" src="${cover}" alt="" />` : ''}
        <h3>${lernordnerInline(lesson.title)}</h3>
        ${lesson.meta ? `<p class="sub">${lernordnerInline(lesson.meta)}</p>` : ''}
        ${lesson.teaser ? `<p class="lo-teaser">${lernordnerInline(lesson.teaser)}</p>` : ''}
        <span class="lo-open">Lektion öffnen</span>
      </button>`;
    })
    .join('');
  const n = lessons.length;
  return `
    <div class="card of-hero">
      <p class="of-next-lesson"><span>Im Ordner</span>${n} ${n === 1 ? 'Lektion' : 'Lektionen'}</p>
      <p>Tippe eine Karte an. Die Guides sind für den Einstieg geschrieben, ohne Vorkenntnisse. Neue Lektionen erscheinen hier als weitere Karten.</p>
    </div>
    <div class="lo-grid">${cards}</div>`;
}

function renderLernordnerLesson(id) {
  const lesson = LERNORDNER_LESSONS.find(item => item.id === id);
  if (!lesson) return renderLernordnerOverview();
  const sections = (lesson.sections || [])
    .map((section, index) => lernordnerSection(lesson, section, index))
    .join('');
  return `
    <div class="of-crumbs">
      <button class="btn" type="button" onclick="showLernordnerOverview()">← Lernordner</button>
      <span>Lektion</span>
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
  const lessons = LERNORDNER_LESSONS.filter(lesson => lernordnerIdOk(lesson.id));
  const n = lessons.length;
  const first = lessons[0];
  box.innerHTML = `<div class="card of-teaser" onclick="showPage('lernordner')">
    <div>
      <div class="eyebrow">Lernordner</div>
      <h3>Einsteiger-Guides</h3>
      <small>${n} ${n === 1 ? 'Lektion' : 'Lektionen'}${
        first ? ` · ${escapeHtml(first.title)}` : ''
      }</small>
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

renderLernordner();

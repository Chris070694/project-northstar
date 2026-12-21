/* Freitext Mega-Quiz (Active Recall): erst selbst schreiben, dann Musterlösung
   sehen und ehrlich bewerten. Multiple Choice bleibt nicht im Gedächtnis.

   Inhalt steht in megaquiz-data.js. Fortschritt liegt lokal unter
   cprb-megaquiz-progress: Bewertung, letzte Antwort und Entwürfe. */

const MEGAQUIZ_PROGRESS_KEY = 'cprb-megaquiz-progress';
const MEGAQUIZ_MIN_CHARS = 8;
const MEGAQUIZ_RATINGS = {
  full: 'Saß komplett',
  partial: 'Teilweise',
  again: 'Nochmal',
};

let megaquizProgress = { ratings: {}, drafts: {}, prefs: { shuffle: false } };
let megaquizView = {
  mode: 'home',
  filter: 'all',
  shuffle: false,
  ids: [],
  pos: 0,
  revealed: false,
  skipped: false,
  hintOpen: false,
};

function megaquizIdOk(id) {
  return /^q\d{2}$/.test(id);
}

function megaquizModules() {
  return (typeof MEGAQUIZ !== 'undefined' && MEGAQUIZ.modules) || [];
}

function megaquizAllQuestions() {
  return megaquizModules().flatMap(mod =>
    (mod.questions || []).map(q => ({
      ...q,
      moduleId: mod.id,
      moduleNumber: mod.number,
      moduleTitle: mod.title,
    })),
  );
}

function megaquizQuestion(id) {
  return megaquizAllQuestions().find(q => q.id === id) || null;
}

function megaquizReadProgress() {
  try {
    const raw = JSON.parse(
      (typeof chrovaReadStorage === 'function'
        ? chrovaReadStorage(MEGAQUIZ_PROGRESS_KEY)
        : localStorage.getItem(MEGAQUIZ_PROGRESS_KEY)) || '{}',
    );
    return {
      ratings: raw.ratings && typeof raw.ratings === 'object' ? raw.ratings : {},
      drafts: raw.drafts && typeof raw.drafts === 'object' ? raw.drafts : {},
      prefs: {
        shuffle: Boolean(raw.prefs && raw.prefs.shuffle),
      },
    };
  } catch (err) {
    return { ratings: {}, drafts: {}, prefs: { shuffle: false } };
  }
}

function megaquizWriteProgress() {
  try {
    const payload = JSON.stringify(megaquizProgress);
    if (typeof chrovaWriteStorage === 'function')
      chrovaWriteStorage(MEGAQUIZ_PROGRESS_KEY, payload);
    else localStorage.setItem(MEGAQUIZ_PROGRESS_KEY, payload);
  } catch (err) {
    /* Privater Modus o. Ae. — dann gilt der Stand nur fuer diese Sitzung. */
  }
}

function megaquizRatingOf(id) {
  const entry = megaquizProgress.ratings[id];
  return entry && MEGAQUIZ_RATINGS[entry.rating] ? entry.rating : '';
}

function megaquizLastAnswer(id) {
  const draft = megaquizProgress.drafts[id];
  if (typeof draft === 'string' && draft.trim()) return draft;
  const saved = megaquizProgress.ratings[id];
  return saved && typeof saved.answer === 'string' ? saved.answer : '';
}

function megaquizStats(questions) {
  const list = questions || megaquizAllQuestions();
  const stats = { total: list.length, full: 0, partial: 0, again: 0, open: 0 };
  list.forEach(q => {
    const rating = megaquizRatingOf(q.id);
    if (rating === 'full') stats.full++;
    else if (rating === 'partial') stats.partial++;
    else if (rating === 'again') stats.again++;
    else stats.open++;
  });
  return stats;
}

function megaquizAgainIds() {
  return megaquizAllQuestions()
    .filter(q => {
      const rating = megaquizRatingOf(q.id);
      return rating === 'again' || rating === 'partial';
    })
    .map(q => q.id);
}

function megaquizFilterIds(filter) {
  const all = megaquizAllQuestions();
  if (filter === 'again') return megaquizAgainIds();
  if (filter && filter !== 'all') {
    return all.filter(q => q.moduleId === filter).map(q => q.id);
  }
  return all.map(q => q.id);
}

function megaquizShuffle(ids) {
  const next = ids.slice();
  for (let i = next.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}

function megaquizNormalize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function megaquizKeywordHits(answer, keywords) {
  const hay = megaquizNormalize(answer);
  return (keywords || []).map(word => ({
    word,
    hit: Boolean(hay && megaquizNormalize(word) && hay.includes(megaquizNormalize(word))),
  }));
}

function megaquizBar(done, total) {
  const pct = total ? Math.round((100 * done) / total) : 0;
  return `<div class="of-bar" aria-hidden="true"><i style="width:${pct}%"></i></div>`;
}

function megaquizDifficultyClass(level) {
  if (level === 'Praxis') return 'praxis';
  if (level === 'Szenario') return 'szenario';
  return 'basis';
}

function megaquizRatingClass(rating) {
  if (rating === 'full') return 'full';
  if (rating === 'partial') return 'partial';
  if (rating === 'again') return 'again';
  return '';
}

function renderMegaquizProgress(stats, label) {
  return `<div class="mq-progress">
    <div class="mq-progress-main">
      <span>${escapeHtml(label)}</span>
      <b>${stats.full} / ${stats.total} sitzen komplett</b>
      ${megaquizBar(stats.full, stats.total)}
    </div>
    <div class="mq-progress-pills">
      <span class="mq-pill full">${stats.full} sitzen</span>
      <span class="mq-pill partial">${stats.partial} teilweise</span>
      <span class="mq-pill again">${stats.again} nochmal</span>
      <span class="mq-pill open">${stats.open} offen</span>
    </div>
  </div>`;
}

function renderMegaquizHome() {
  const stats = megaquizStats();
  const again = megaquizAgainIds().length;
  const modules = megaquizModules()
    .map(mod => {
      const qs = megaquizAllQuestions().filter(q => q.moduleId === mod.id);
      const m = megaquizStats(qs);
      return `<button type="button" class="card mq-mod" onclick="startMegaquiz('${mod.id}')">
        <span class="mq-mod-num">M${mod.number}</span>
        <div>
          <b>${escapeHtml(mod.title)}</b>
          <small>${escapeHtml(mod.subtitle || '')}</small>
          <span class="mq-mod-stats">${m.full}/${m.total} sitzen · ${m.partial} teilweise · ${m.again} nochmal</span>
        </div>
      </button>`;
    })
    .join('');

  return `
    <div class="card of-hero mq-hero">
      ${renderMegaquizProgress(stats, 'Gesamt')}
      <p class="mq-lead">Schreib die Antwort zuerst in eigenen Worten. Erst danach siehst du die Musterlösung. Multiple Choice bleibt nicht im Gedächtnis.</p>
      <div class="mq-filters" role="group" aria-label="Fragenauswahl">
        <button type="button" class="mq-chip${megaquizView.filter === 'all' ? ' on' : ''}" onclick="setMegaquizFilter('all')">Alle 45 Fragen</button>
        ${megaquizModules()
          .map(
            mod =>
              `<button type="button" class="mq-chip${megaquizView.filter === mod.id ? ' on' : ''}" onclick="setMegaquizFilter('${mod.id}')">M${mod.number}</button>`,
          )
          .join('')}
        <button type="button" class="mq-chip${megaquizView.filter === 'again' ? ' on' : ''}" onclick="setMegaquizFilter('again')" ${again ? '' : 'disabled'}>Nur „Nochmal“-Stapel (${again})</button>
      </div>
      <label class="mq-shuffle">
        <input type="checkbox" ${megaquizView.shuffle ? 'checked' : ''} onchange="toggleMegaquizShuffle(this.checked)" />
        Zufallsreihenfolge
      </label>
      <div class="actions">
        <button class="btn primary" type="button" onclick="startMegaquiz()" ${
          megaquizFilterIds(megaquizView.filter).length ? '' : 'disabled'
        }>Runde starten</button>
        <button class="btn" type="button" onclick="askResetMegaquiz()">Zurücksetzen</button>
      </div>
      <p class="of-hint">Bestehende Multiple-Choice-Quizze in den Kursen bleiben unverändert. Hier zählt nur dein eigener Abruf.</p>
    </div>
    <div class="mq-mods">${modules}</div>`;
}

function renderMegaquizQuestion() {
  const id = megaquizView.ids[megaquizView.pos];
  const q = megaquizQuestion(id);
  if (!q) return renderMegaquizHome();
  const total = megaquizView.ids.length;
  const draft = megaquizLastAnswer(q.id);
  const canCheck = draft.trim().length >= MEGAQUIZ_MIN_CHARS;
  const rating = megaquizRatingOf(q.id);
  const hits = megaquizKeywordHits(draft, q.keywords);
  const hitCount = hits.filter(item => item.hit).length;

  const reveal = megaquizView.revealed
    ? `<div class="mq-compare">
        <article class="mq-own">
          <span class="mq-kicker">Deine Antwort</span>
          <p>${draft.trim() ? escapeHtml(draft) : 'Keine eigene Antwort — du hast die Lösung direkt geöffnet.'}</p>
        </article>
        <article class="mq-model">
          <span class="mq-kicker">Musterlösung</span>
          <p>${escapeHtml(q.modelAnswer)}</p>
        </article>
      </div>
      <div class="mq-keys">
        <span class="mq-kicker">Kernpunkte</span>
        <ul>${(q.keyPoints || []).map(point => `<li>${escapeHtml(point)}</li>`).join('')}</ul>
      </div>
      <div class="mq-keywords">
        <b>${hitCount} / ${hits.length} Schlüsselbegriffe getroffen</b>
        <p>Nur ein Hinweis. Deine ehrliche Selbstbewertung bleibt die Wahrheit.</p>
        <div class="mq-key-list">${hits
          .map(
            item => `<span class="mq-key${item.hit ? ' hit' : ''}">${escapeHtml(item.word)}</span>`,
          )
          .join('')}</div>
      </div>`
    : `<label class="mq-answer-label" for="megaquizAnswer">Deine Antwort</label>
      <textarea id="megaquizAnswer" class="mq-answer" rows="6" enterkeyhint="done"
        placeholder="Schreib die Antwort in eigenen Worten …"
        oninput="saveMegaquizDraft(this.value)">${escapeHtml(draft)}</textarea>
      <div class="actions mq-check-row">
        <button class="btn primary" type="button" id="megaquizCheckBtn" onclick="revealMegaquiz()" ${
          canCheck ? '' : 'disabled'
        }>Lösung prüfen</button>
        <button class="mq-skip" type="button" onclick="skipMegaquiz()">Ohne eigene Antwort anzeigen</button>
      </div>`;

  return `
    <div class="of-crumbs">
      <button class="btn" type="button" onclick="showMegaquizHome()">← Übersicht</button>
      <span>Frage ${megaquizView.pos + 1} / ${total}</span>
    </div>
    ${megaquizBar(megaquizView.pos, total)}
    <article class="card mq-card">
      <div class="mq-meta">
        <span class="mq-badge">M${q.moduleNumber} · ${escapeHtml(q.moduleTitle)}</span>
        <span class="mq-diff ${megaquizDifficultyClass(q.difficulty)}">${escapeHtml(q.difficulty)}</span>
        ${
          rating
            ? `<span class="mq-pill ${megaquizRatingClass(rating)}">${escapeHtml(MEGAQUIZ_RATINGS[rating])}</span>`
            : ''
        }
      </div>
      <h2>${escapeHtml(q.question)}</h2>
      ${
        q.hint
          ? `<details class="mq-hint"${megaquizView.hintOpen ? ' open' : ''} ontoggle="toggleMegaquizHint(this.open)">
              <summary>Tipp anzeigen</summary>
              <p>${escapeHtml(q.hint)}</p>
            </details>`
          : ''
      }
      ${reveal}
    </article>
    ${
      megaquizView.revealed
        ? `<div class="mq-rate" role="group" aria-label="Selbstbewertung">
        <button type="button" class="mq-rate-btn full${rating === 'full' ? ' on' : ''}" onclick="rateMegaquiz('full')">Saß komplett</button>
        <button type="button" class="mq-rate-btn partial${rating === 'partial' ? ' on' : ''}" onclick="rateMegaquiz('partial')">Teilweise</button>
        <button type="button" class="mq-rate-btn again${rating === 'again' ? ' on' : ''}" onclick="rateMegaquiz('again')">Nochmal</button>
      </div>`
        : ''
    }`;
}

function renderMegaquizResult() {
  const ids = megaquizView.ids;
  const stats = megaquizStats(ids.map(id => megaquizQuestion(id)).filter(Boolean));
  const again = ids.filter(id => {
    const rating = megaquizRatingOf(id);
    return rating === 'again' || rating === 'partial';
  }).length;
  return `
    <div class="card of-result mq-result">
      <small>Runde beendet</small>
      <div class="of-big">${stats.full}/${stats.total}</div>
      <p>${stats.full} sitzen komplett · ${stats.partial} teilweise · ${stats.again} nochmal</p>
      <div class="actions">
        <button class="btn" type="button" onclick="startMegaquiz('${escapeHtml(megaquizView.filter)}')">Nochmal diese Auswahl</button>
        <button class="btn" type="button" onclick="setMegaquizFilter('again'); startMegaquiz('again')" ${
          megaquizAgainIds().length ? '' : 'disabled'
        }>Nur „Nochmal“-Stapel (${again} in dieser Runde)</button>
        <button class="btn primary" type="button" onclick="showMegaquizHome()">Übersicht</button>
      </div>
    </div>`;
}

function renderMegaquizTeaser() {
  const box = $('#megaquizTeaser');
  if (!box) return;
  const stats = megaquizStats();
  box.innerHTML = `<div class="card of-teaser mq-teaser" onclick="showPage('megaquiz')">
    <div>
      <div class="eyebrow">Active Recall</div>
      <h3>Freitext Mega-Quiz</h3>
      <small>${stats.full}/${stats.total} sitzen komplett · erst schreiben, dann Lösung</small>
    </div>
    <button class="btn primary" type="button">Öffnen</button>
  </div>`;
}

function megaquizMarkFocus() {
  const page = typeof document !== 'undefined' ? document.getElementById?.('megaquiz') : null;
  if (!page?.classList?.toggle) return;
  page.classList.toggle(
    'mq-focus',
    megaquizView.mode === 'session' || megaquizView.mode === 'result',
  );
  page.classList.toggle('mq-revealed', megaquizView.mode === 'session' && megaquizView.revealed);
}

function renderMegaquiz() {
  const root = $('#megaquizRoot');
  if (root) {
    if (megaquizView.mode === 'session') root.innerHTML = renderMegaquizQuestion();
    else if (megaquizView.mode === 'result') root.innerHTML = renderMegaquizResult();
    else root.innerHTML = renderMegaquizHome();
  }
  megaquizMarkFocus();
  renderMegaquizTeaser();
  const pageAttr = document.body?.getAttribute?.('data-ds-page');
  if (typeof dsDecoratePage === 'function' && pageAttr === 'megaquiz') dsDecoratePage('megaquiz');
  if (megaquizView.mode === 'session' && megaquizView.revealed) {
    const rate = typeof document !== 'undefined' ? document.querySelector?.('.mq-rate') : null;
    rate?.scrollIntoView?.({ block: 'end', behavior: 'smooth' });
  } else if (megaquizView.mode === 'session') {
    window.scrollTo({ top: 0, left: 0 });
  }
}

function showMegaquizHome() {
  megaquizView.mode = 'home';
  megaquizView.revealed = false;
  megaquizView.hintOpen = false;
  renderMegaquiz();
  window.scrollTo({ top: 0, left: 0 });
}

function setMegaquizFilter(filter) {
  const ok =
    filter === 'all' || filter === 'again' || megaquizModules().some(mod => mod.id === filter);
  megaquizView.filter = ok ? filter : 'all';
  if (megaquizView.mode === 'home') renderMegaquiz();
}

function toggleMegaquizShuffle(on) {
  megaquizView.shuffle = Boolean(on);
  megaquizProgress.prefs.shuffle = megaquizView.shuffle;
  megaquizWriteProgress();
}

function startMegaquiz(filter) {
  if (filter) setMegaquizFilter(filter);
  let ids = megaquizFilterIds(megaquizView.filter);
  if (!ids.length) {
    megaquizView.mode = 'home';
    renderMegaquiz();
    return;
  }
  if (megaquizView.shuffle) ids = megaquizShuffle(ids);
  megaquizView = {
    ...megaquizView,
    mode: 'session',
    ids,
    pos: 0,
    revealed: false,
    skipped: false,
    hintOpen: false,
  };
  renderMegaquiz();
  window.scrollTo({ top: 0, left: 0 });
}

function saveMegaquizDraft(value) {
  const id = megaquizView.ids[megaquizView.pos];
  if (!megaquizIdOk(id) || megaquizView.revealed) return;
  megaquizProgress.drafts[id] = String(value ?? '');
  megaquizWriteProgress();
  const btn =
    typeof document !== 'undefined' && document.getElementById
      ? document.getElementById('megaquizCheckBtn')
      : null;
  if (btn) btn.disabled = String(value ?? '').trim().length < MEGAQUIZ_MIN_CHARS;
}

function toggleMegaquizHint(open) {
  megaquizView.hintOpen = Boolean(open);
}

function revealMegaquiz() {
  const id = megaquizView.ids[megaquizView.pos];
  const draft = megaquizLastAnswer(id);
  if (draft.trim().length < MEGAQUIZ_MIN_CHARS) return;
  megaquizView.revealed = true;
  megaquizView.skipped = false;
  renderMegaquiz();
}

function skipMegaquiz() {
  megaquizView.revealed = true;
  megaquizView.skipped = true;
  renderMegaquiz();
}

function rateMegaquiz(rating) {
  if (!MEGAQUIZ_RATINGS[rating] || !megaquizView.revealed) return;
  const id = megaquizView.ids[megaquizView.pos];
  if (!megaquizIdOk(id)) return;
  const answer = megaquizLastAnswer(id);
  megaquizProgress.ratings[id] = {
    rating,
    answer,
    at: new Date().toISOString(),
  };
  delete megaquizProgress.drafts[id];
  megaquizWriteProgress();
  megaquizView.pos++;
  megaquizView.revealed = false;
  megaquizView.skipped = false;
  megaquizView.hintOpen = false;
  if (megaquizView.pos >= megaquizView.ids.length) megaquizView.mode = 'result';
  renderMegaquiz();
  window.scrollTo({ top: 0, left: 0 });
}

function askResetMegaquiz() {
  if (typeof confirm !== 'function') return false;
  const ok = confirm(
    'Freitext Mega-Quiz wirklich zurücksetzen? Alle Selbstbewertungen und gespeicherten Antworten werden gelöscht. Die Multiple-Choice-Quizze der Kurse bleiben.',
  );
  if (!ok) return false;
  return resetMegaquiz();
}

function resetMegaquiz() {
  megaquizProgress = { ratings: {}, drafts: {}, prefs: { shuffle: megaquizView.shuffle } };
  megaquizWriteProgress();
  megaquizView.mode = 'home';
  megaquizView.ids = [];
  megaquizView.pos = 0;
  megaquizView.revealed = false;
  renderMegaquiz();
  return true;
}

megaquizProgress = megaquizReadProgress();
megaquizView.shuffle = Boolean(megaquizProgress.prefs.shuffle);
if (typeof document !== 'undefined') renderMegaquiz();

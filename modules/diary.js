/* Tagebuch: eine freie Seite pro Tag, ähnlich wie in GoodNotes.
   Auf der Seite liegen "Elemente" in Zeichenreihenfolge:
   - stroke: Stift- oder Markerstrich { type, tool, color, size, points: [{x,y,pressure}] }
   - text:   { type, x, y, w, size, color, text }
   - image:  { type, x, y, w, h, path }
   Das Ganze wird als JSON im Storage gespeichert, dazu ein JPG als Vorschau. */

const DIARY_WIDTH = 1200;
const DIARY_START_HEIGHT = 1697;
const DIARY_MAX_HEIGHT = 5100;
const DIARY_FORMAT_VERSION = 1;
const DIARY_GOAL_DAYS = 90;
const DIARY_PROMPTS = [
  'Was hab ich heute gelernt?',
  'Wie hab ich mich heute gefühlt – und warum?',
  'Was hab ich im Chart gesehen, das ich noch nicht verstehe?',
  'Was hat mir heute Energie gegeben, was hat sie gekostet?',
  'Ein Moment heute, auf den ich stolz bin.',
  'Was mache ich morgen anders?',
  'Was hat mich heute genervt – und was sagt das über mich?',
  'Wofür bin ich heute dankbar?',
  'Was würde ich meinem Ich von vor einem Monat sagen?',
  'Wo war ich heute ungeduldig?',
];

let diaryPages = [];
let diaryReady = true;
let diaryDay = null;
let diaryDoc = null;
let diaryUndo = [];
let diaryRedo = [];
let diaryTool = 'pen';
let diaryColor = '#162033';
let diarySelected = null;
let diaryGesture = null;
let diaryRenderQueued = false;
let diaryDirty = false;
let diarySaveTimer = null;
let diarySaving = null;
let diaryPromptIndex = 0;
let diaryFingerDraws = true;
const diaryImageCache = new Map();
const diaryTextBoxes = new WeakMap();

function diaryFingerKey() {
  if (typeof userScopedKey === 'function') return userScopedKey('cprb-diary-finger');
  const id = typeof currentUser !== 'undefined' && currentUser && currentUser.id;
  return id ? 'cprb-diary-finger::' + id : 'cprb-diary-finger';
}

function diaryLoadFinger() {
  try {
    const stored = localStorage.getItem(diaryFingerKey());
    if (stored !== null) diaryFingerDraws = stored === '1';
    else if (typeof currentUser !== 'undefined' && currentUser?.id) diaryFingerDraws = true;
  } catch (error) {
    /* Speicher nicht verfügbar: Standard bleibt "Finger zeichnet". */
  }
}

diaryLoadFinger();

/* ---------- Datum und Serie ---------- */

function diaryDateKey(date = new Date()) {
  const pad = value => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function diaryShiftDay(key, days) {
  const [year, month, day] = key.split('-').map(Number);
  return diaryDateKey(new Date(year, month - 1, day + days));
}

function diaryStreak(days, today = diaryDateKey()) {
  const written = new Set(days);
  let cursor = written.has(today) ? today : diaryShiftDay(today, -1);
  let count = 0;
  while (written.has(cursor)) {
    count += 1;
    cursor = diaryShiftDay(cursor, -1);
  }
  return count;
}

function diaryDayLabel(key) {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('de-AT', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

/* ---------- Laden und Übersicht ---------- */

function isMissingDiarySchema(error) {
  const message =
    `${error?.code || ''} ${error?.message || ''} ${error?.details || ''}`.toLowerCase();
  return (
    message.includes('42p01') ||
    message.includes('pgrst205') ||
    (message.includes('diary_pages') && /does not exist|schema cache|not find/.test(message))
  );
}

async function loadDiary() {
  diaryLoadFinger();
  const { data, error } = await sb
    .from('diary_pages')
    .select('id,day,drawing_path,image_path,paper_style,updated_at')
    .order('day', { ascending: false });
  if (error) {
    if (!isMissingDiarySchema(error)) throw error;
    diaryReady = false;
    diaryPages = [];
    return;
  }
  diaryReady = true;
  diaryPages = data || [];
  await Promise.all(
    diaryPages.slice(0, 30).map(async page => {
      page.preview_url = page.image_path ? await signedUrl(page.image_path) : '';
    }),
  );
}

function renderDiary() {
  const today = diaryDateKey();
  const days = diaryPages.map(page => page.day);
  const streak = diaryStreak(days, today);
  const writtenToday = days.includes(today);
  $('#diarySetupNotice')?.classList.toggle('hide', diaryReady);
  const todayButton = $('#diaryTodayBtn');
  if (todayButton) {
    todayButton.disabled = !diaryReady;
    todayButton.textContent = writtenToday ? '✎ Heute weiterschreiben' : '✎ Heute schreiben';
  }
  $('#diaryStreak').textContent = streak;
  $('#diaryStreakText').textContent = writtenToday
    ? 'Heute erledigt. Stark, Bro.'
    : streak
      ? 'Heute fehlt noch – sonst reißt die Serie.'
      : 'Fang heute an. Eine Zeile reicht.';
  $('#diaryProgressBar').style.width = `${Math.min(100, (streak / DIARY_GOAL_DAYS) * 100)}%`;
  $('#diaryProgressLabel').textContent =
    `${Math.min(streak, DIARY_GOAL_DAYS)} / ${DIARY_GOAL_DAYS} Tage`;

  const written = new Set(days);
  $('#diaryDays').innerHTML = Array.from({ length: 21 }, (_, index) => {
    const key = diaryShiftDay(today, index - 20);
    const [, , day] = key.split('-');
    const state = written.has(key) ? 'done' : key === today ? 'today' : '';
    return `<span class="diary-day ${state}" title="${escapeHtml(diaryDayLabel(key))}">${Number(day)}</span>`;
  }).join('');

  $('#diaryList').innerHTML = diaryPages.length
    ? diaryPages
        .map(
          page => `
    <button class="card diary-page-card" type="button" onclick="openDiaryDay('${escapeHtml(page.day)}')">
      ${page.preview_url ? `<img src="${page.preview_url}" alt="Tagebuchseite ${escapeHtml(page.day)}">` : '<div class="diary-page-empty">✎</div>'}
      <span>${escapeHtml(diaryDayLabel(page.day))}</span>
    </button>`,
        )
        .join('')
    : '<div class="empty">Noch keine Seite. Die erste ist die wichtigste.</div>';
}

/* ---------- Editor öffnen und schließen ---------- */

function diaryCanvas() {
  return $('#diaryCanvas');
}

function emptyDiaryDoc() {
  return { version: DIARY_FORMAT_VERSION, height: DIARY_START_HEIGHT, paper: 'lined', items: [] };
}

async function openDiaryDay(day = diaryDateKey()) {
  if (!diaryReady) return alert('Bitte zuerst die Tagebuch-Migration in Supabase ausführen.');
  const page = diaryPages.find(item => item.day === day);
  if (!page && day !== diaryDateKey())
    return alert('Neue Seiten gibt es nur für heute. Morgen ist wieder ein neuer Tag.');
  diaryDay = day;
  diaryDoc = emptyDiaryDoc();
  diaryUndo = [];
  diaryRedo = [];
  diarySelected = null;
  diaryDirty = false;
  diaryPromptIndex = Number(day.replaceAll('-', '')) % DIARY_PROMPTS.length;
  $('#diaryEditorHeading').textContent =
    day === diaryDateKey() ? `Heute · ${diaryDayLabel(day)}` : diaryDayLabel(day);
  $('#diaryPrompt').textContent = DIARY_PROMPTS[diaryPromptIndex];
  setDiarySaveState('');
  hideDiaryTextInput(false);
  $('#diaryModal').classList.add('open');
  document.body.classList.add('diary-open');
  if (page?.drawing_path) {
    setDiarySaveState('Lädt …');
    try {
      const { data, error } = await sb.storage.from('northstar-media').download(page.drawing_path);
      if (error) throw error;
      const saved = JSON.parse(await data.text());
      if (Number(saved.version) !== DIARY_FORMAT_VERSION || !Array.isArray(saved.items))
        throw new Error('Unbekanntes Tagebuch-Format');
      diaryDoc = { ...emptyDiaryDoc(), ...saved };
      setDiarySaveState('Gespeichert ✓');
    } catch (error) {
      console.error(error);
      setDiarySaveState('');
      alert('Die Seite konnte nicht vollständig geladen werden.');
    }
  }
  $('#diaryPaper').value = diaryDoc.paper || 'lined';
  updateDiaryToolbar();
  renderDiaryCanvas();
}

async function closeDiary() {
  hideDiaryTextInput(true);
  clearTimeout(diarySaveTimer);
  if (diaryDirty) await saveDiary();
  else if (diarySaving) await diarySaving;
  if (diaryDirty && !confirm('Speichern hat nicht geklappt. Trotzdem schließen?')) return;
  $('#diaryModal').classList.remove('open');
  document.body.classList.remove('diary-open');
  diaryGesture = null;
  await loadDiary();
  renderDiary();
  if (typeof renderRoadmap === 'function') renderRoadmap();
  if (typeof renderToday === 'function') renderToday();
}

function nextDiaryPrompt() {
  diaryPromptIndex = (diaryPromptIndex + 1) % DIARY_PROMPTS.length;
  $('#diaryPrompt').textContent = DIARY_PROMPTS[diaryPromptIndex];
}

/* ---------- Werkzeuge ---------- */

function setDiaryTool(tool) {
  hideDiaryTextInput(true);
  diaryTool = ['pen', 'marker', 'eraser', 'text', 'move'].includes(tool) ? tool : 'pen';
  if (diaryTool !== 'move') diarySelected = null;
  updateDiaryToolbar();
  renderDiaryCanvas();
}

function setDiaryColor(color) {
  diaryColor = color;
  if (diarySelected && diarySelected.type !== 'image') {
    pushDiaryUndo();
    diarySelected.color = color;
    markDiaryDirty();
  } else if (!['pen', 'marker', 'text'].includes(diaryTool)) diaryTool = 'pen';
  updateDiaryToolbar();
  renderDiaryCanvas();
}

function toggleDiaryFinger() {
  diaryFingerDraws = !diaryFingerDraws;
  try {
    localStorage.setItem(diaryFingerKey(), diaryFingerDraws ? '1' : '0');
  } catch (error) {
    /* egal */
  }
  updateDiaryToolbar();
}

function updateDiaryToolbar() {
  $$('.diary-tool').forEach(button =>
    button.classList.toggle('active', button.dataset.tool === diaryTool),
  );
  $$('.diary-color').forEach(button =>
    button.classList.toggle('active', button.dataset.color === diaryColor),
  );
  $('#diaryCustomColor').value = diaryColor;
  $('#diaryUndoBtn').disabled = !diaryUndo.length;
  $('#diaryRedoBtn').disabled = !diaryRedo.length;
  $('#diarySizeLabel').textContent = $('#diarySize').value;
  $('#diaryFingerBtn').textContent = diaryFingerDraws ? '☝ Finger zeichnet' : '☝ Finger scrollt';
  $('#diarySelectionTools').classList.toggle('hide', !diarySelected);
  const drawsHere = diaryFingerDraws || ['text', 'move'].includes(diaryTool);
  const canvas = diaryCanvas();
  if (canvas) canvas.style.touchAction = drawsHere ? 'none' : 'pan-y pinch-zoom';
}

function setDiarySaveState(text) {
  const element = $('#diarySaveState');
  if (element) element.textContent = text;
}

/* ---------- Rückgängig ---------- */

function diarySnapshot() {
  return JSON.stringify({ height: diaryDoc.height, paper: diaryDoc.paper, items: diaryDoc.items });
}

function pushDiaryUndo() {
  diaryUndo.push(diarySnapshot());
  if (diaryUndo.length > 80) diaryUndo.shift();
  diaryRedo = [];
}

function restoreDiarySnapshot(snapshot) {
  const state = JSON.parse(snapshot);
  diaryDoc = { ...diaryDoc, ...state };
  diarySelected = null;
  $('#diaryPaper').value = diaryDoc.paper;
  markDiaryDirty();
  updateDiaryToolbar();
  renderDiaryCanvas();
}

function undoDiary() {
  hideDiaryTextInput(true);
  if (!diaryUndo.length) return;
  diaryRedo.push(diarySnapshot());
  restoreDiarySnapshot(diaryUndo.pop());
}

function redoDiary() {
  if (!diaryRedo.length) return;
  diaryUndo.push(diarySnapshot());
  restoreDiarySnapshot(diaryRedo.pop());
}

/* ---------- Zeichnen ---------- */

function drawDiaryPaper(context, style, height) {
  context.save();
  context.fillStyle = '#fffdf8';
  context.fillRect(0, 0, DIARY_WIDTH, height);
  context.lineWidth = 1;
  if (style === 'lined' || style === 'grid') {
    context.strokeStyle = 'rgba(94,139,190,.22)';
    for (let y = 82; y < height; y += 54) {
      context.beginPath();
      context.moveTo(0, y);
      context.lineTo(DIARY_WIDTH, y);
      context.stroke();
    }
  }
  if (style === 'grid') {
    for (let x = 54; x < DIARY_WIDTH; x += 54) {
      context.beginPath();
      context.moveTo(x, 0);
      context.lineTo(x, height);
      context.stroke();
    }
  }
  if (style === 'dotted') {
    context.fillStyle = 'rgba(94,139,190,.3)';
    for (let y = 54; y < height; y += 54)
      for (let x = 54; x < DIARY_WIDTH; x += 54) {
        context.beginPath();
        context.arc(x, y, 1.6, 0, Math.PI * 2);
        context.fill();
      }
  }
  if (style === 'lined') {
    context.strokeStyle = 'rgba(235,101,120,.24)';
    context.beginPath();
    context.moveTo(104, 0);
    context.lineTo(104, height);
    context.stroke();
  }
  context.restore();
}

function diaryStrokeWidth(stroke, pressure) {
  const base = Math.max(1, Number(stroke.size) || 4);
  if (stroke.tool === 'marker') return base * 5;
  const force = Number(pressure) > 0 ? Math.min(1, Number(pressure)) : 0.45;
  return base * (0.38 + force * 1.05);
}

function drawDiaryStroke(context, stroke) {
  const points = stroke.points || [];
  if (!points.length) return;
  context.save();
  context.strokeStyle = stroke.color;
  context.fillStyle = stroke.color;
  context.lineCap = 'round';
  context.lineJoin = 'round';
  if (stroke.tool === 'marker') {
    /* Marker in einem Zug zeichnen, damit sich Überlappungen nicht abdunkeln. */
    context.globalAlpha = 0.34;
    context.lineWidth = diaryStrokeWidth(stroke, 1);
    context.beginPath();
    context.moveTo(points[0].x, points[0].y);
    points.slice(1).forEach(point => context.lineTo(point.x, point.y));
    if (points.length === 1) context.lineTo(points[0].x + 0.1, points[0].y);
    context.stroke();
  } else if (points.length === 1) {
    context.beginPath();
    context.arc(points[0].x, points[0].y, diaryStrokeWidth(stroke, points[0].pressure) / 2, 0, 7);
    context.fill();
  } else {
    for (let index = 1; index < points.length; index += 1) {
      const previous = points[index - 1],
        current = points[index];
      context.lineWidth = diaryStrokeWidth(stroke, (previous.pressure + current.pressure) / 2);
      context.beginPath();
      context.moveTo(previous.x, previous.y);
      context.lineTo(current.x, current.y);
      context.stroke();
    }
  }
  context.restore();
}

function diaryFont(size) {
  return `500 ${size}px -apple-system, BlinkMacSystemFont, Inter, 'Segoe UI', sans-serif`;
}

function diaryWrapText(context, item) {
  context.font = diaryFont(item.size);
  const lines = [];
  String(item.text || '')
    .split('\n')
    .forEach(paragraph => {
      let line = '';
      paragraph.split(' ').forEach(word => {
        const candidate = line ? `${line} ${word}` : word;
        if (line && context.measureText(candidate).width > item.w) {
          lines.push(line);
          line = word;
        } else line = candidate;
      });
      lines.push(line);
    });
  return lines;
}

function drawDiaryText(context, item) {
  const lines = diaryWrapText(context, item);
  const lineHeight = item.size * 1.3;
  context.save();
  context.fillStyle = item.color;
  context.textBaseline = 'top';
  lines.forEach((line, index) => context.fillText(line, item.x, item.y + index * lineHeight));
  context.restore();
  diaryTextBoxes.set(item, { w: item.w, h: Math.max(lineHeight, lines.length * lineHeight) });
}

function diaryImageFor(path) {
  if (diaryImageCache.has(path)) return diaryImageCache.get(path);
  const entry = { image: null, failed: false };
  diaryImageCache.set(path, entry);
  /* Als Blob laden statt über eine signierte URL: so bleibt der Canvas
     exportierbar und die Vorschau lässt sich speichern. */
  sb.storage
    .from('northstar-media')
    .download(path)
    .then(({ data, error }) => {
      if (error) throw error;
      const image = new Image();
      image.onload = () => {
        entry.image = image;
        queueDiaryRender();
      };
      image.src = URL.createObjectURL(data);
    })
    .catch(error => {
      console.error(error);
      entry.failed = true;
      queueDiaryRender();
    });
  return entry;
}

function drawDiaryImage(context, item) {
  const entry = diaryImageFor(item.path);
  if (entry.image) {
    context.drawImage(entry.image, item.x, item.y, item.w, item.h);
    return;
  }
  context.save();
  context.fillStyle = 'rgba(94,139,190,.12)';
  context.fillRect(item.x, item.y, item.w, item.h);
  context.fillStyle = '#5e8bbe';
  context.font = diaryFont(28);
  context.fillText(entry.failed ? 'Bild fehlt' : 'Bild lädt …', item.x + 20, item.y + 40);
  context.restore();
}

function diaryItemBox(item) {
  if (item.type === 'image') return { x: item.x, y: item.y, w: item.w, h: item.h };
  if (item.type === 'text') {
    const box = diaryTextBoxes.get(item) || { w: item.w, h: item.size * 1.3 };
    return { x: item.x, y: item.y, w: box.w, h: box.h };
  }
  const xs = item.points.map(point => point.x),
    ys = item.points.map(point => point.y);
  const pad = diaryStrokeWidth(item, 1) / 2;
  const minX = Math.min(...xs) - pad,
    minY = Math.min(...ys) - pad;
  return { x: minX, y: minY, w: Math.max(...xs) + pad - minX, h: Math.max(...ys) + pad - minY };
}

function renderDiaryCanvas(forExport = false) {
  const canvas = diaryCanvas();
  if (!canvas || !diaryDoc) return;
  if (canvas.width !== DIARY_WIDTH) canvas.width = DIARY_WIDTH;
  if (canvas.height !== diaryDoc.height) canvas.height = diaryDoc.height;
  const context = canvas.getContext('2d');
  drawDiaryPaper(context, diaryDoc.paper, diaryDoc.height);
  diaryDoc.items.forEach(item => {
    if (item.hidden) return;
    if (item.type === 'stroke') drawDiaryStroke(context, item);
    else if (item.type === 'text') drawDiaryText(context, item);
    else if (item.type === 'image') drawDiaryImage(context, item);
  });
  if (!forExport && diarySelected && diaryDoc.items.includes(diarySelected)) {
    const box = diaryItemBox(diarySelected);
    context.save();
    context.strokeStyle = '#2a8fd8';
    context.lineWidth = 3;
    context.setLineDash([12, 8]);
    context.strokeRect(box.x - 8, box.y - 8, box.w + 16, box.h + 16);
    context.restore();
  }
  updateDiaryToolbar();
}

function queueDiaryRender() {
  if (diaryRenderQueued) return;
  diaryRenderQueued = true;
  requestAnimationFrame(() => {
    diaryRenderQueued = false;
    renderDiaryCanvas();
  });
}

/* ---------- Eingabe ---------- */

function diaryPoint(event) {
  const canvas = diaryCanvas();
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) * canvas.width) / rect.width,
    y: ((event.clientY - rect.top) * canvas.height) / rect.height,
    pressure:
      event.pointerType === 'mouse' ? 0.5 : Number(event.pressure) > 0 ? event.pressure : 0.45,
  };
}

function diaryHit(point, types = ['text', 'image', 'stroke']) {
  for (let index = diaryDoc.items.length - 1; index >= 0; index -= 1) {
    const item = diaryDoc.items[index];
    if (!types.includes(item.type)) continue;
    const box = diaryItemBox(item);
    if (
      point.x >= box.x - 10 &&
      point.x <= box.x + box.w + 10 &&
      point.y >= box.y - 10 &&
      point.y <= box.y + box.h + 10
    )
      return item;
  }
  return null;
}

function eraseDiaryAt(point) {
  const radius = 14 + (Number($('#diarySize').value) || 4) * 3;
  const before = diaryDoc.items.length;
  diaryDoc.items = diaryDoc.items.filter(
    item =>
      item.type !== 'stroke' ||
      !item.points.some(p => Math.hypot(p.x - point.x, p.y - point.y) <= radius),
  );
  return diaryDoc.items.length !== before;
}

function diaryPointerDown(event) {
  if (!diaryDoc) return;
  if (event.pointerType === 'pen' && diaryFingerDraws) {
    /* Wie in GoodNotes: sobald der Pencil benutzt wird, scrollt der Finger. */
    diaryFingerDraws = false;
    try {
      localStorage.setItem(diaryFingerKey(), '0');
    } catch (error) {
      /* egal */
    }
    updateDiaryToolbar();
  }
  const drawTool = ['pen', 'marker', 'eraser'].includes(diaryTool);
  if (event.pointerType === 'touch' && drawTool && !diaryFingerDraws) return;
  if (diaryGesture) return;
  event.preventDefault();
  const point = diaryPoint(event);

  if (diaryTool === 'text') {
    const hit = diaryHit(point, ['text']);
    openDiaryTextInput(hit, point);
    return;
  }

  diaryCanvas().setPointerCapture?.(event.pointerId);
  if (diaryTool === 'move') {
    diarySelected = diaryHit(point);
    if (diarySelected) {
      pushDiaryUndo();
      diaryGesture = { id: event.pointerId, kind: 'move', last: point, moved: false };
    }
    renderDiaryCanvas();
    return;
  }

  pushDiaryUndo();
  if (diaryTool === 'eraser') {
    const changed = eraseDiaryAt(point);
    diaryGesture = { id: event.pointerId, kind: 'erase', changed };
    if (changed) renderDiaryCanvas();
    return;
  }

  const stroke = {
    type: 'stroke',
    tool: diaryTool,
    color: diaryColor,
    size: Number($('#diarySize').value) || 4,
    points: [point],
  };
  diaryDoc.items.push(stroke);
  diaryGesture = { id: event.pointerId, kind: 'draw', stroke };
  renderDiaryCanvas();
}

function diaryPointerMove(event) {
  if (!diaryGesture || event.pointerId !== diaryGesture.id) return;
  event.preventDefault();
  const events =
    typeof event.getCoalescedEvents === 'function' ? event.getCoalescedEvents() : [event];
  events.forEach(single => {
    const point = diaryPoint(single);
    if (diaryGesture.kind === 'draw') {
      const last = diaryGesture.stroke.points.at(-1);
      if (Math.hypot(point.x - last.x, point.y - last.y) >= 0.7)
        diaryGesture.stroke.points.push(point);
    } else if (diaryGesture.kind === 'erase') {
      if (eraseDiaryAt(point)) diaryGesture.changed = true;
    } else if (diaryGesture.kind === 'move') {
      moveDiaryItem(diarySelected, point.x - diaryGesture.last.x, point.y - diaryGesture.last.y);
      diaryGesture.last = point;
      diaryGesture.moved = true;
    }
  });
  queueDiaryRender();
}

function diaryPointerUp(event) {
  if (!diaryGesture || event.pointerId !== diaryGesture.id) return;
  event.preventDefault();
  diaryCanvas().releasePointerCapture?.(event.pointerId);
  const gesture = diaryGesture;
  diaryGesture = null;
  const changed =
    gesture.kind === 'draw' ||
    (gesture.kind === 'erase' && gesture.changed) ||
    (gesture.kind === 'move' && gesture.moved);
  if (changed) markDiaryDirty();
  else diaryUndo.pop();
  renderDiaryCanvas();
}

function moveDiaryItem(item, dx, dy) {
  if (!item) return;
  if (item.type === 'stroke')
    item.points.forEach(point => {
      point.x += dx;
      point.y += dy;
    });
  else {
    item.x += dx;
    item.y += dy;
  }
}

function scaleDiarySelected(factor) {
  const item = diarySelected;
  if (!item) return;
  pushDiaryUndo();
  if (item.type === 'text') {
    item.size = Math.max(14, Math.min(160, Math.round(item.size * factor)));
    item.w = Math.max(120, Math.min(DIARY_WIDTH, Math.round(item.w * factor)));
  } else if (item.type === 'image') {
    item.w = Math.max(60, Math.round(item.w * factor));
    item.h = Math.max(40, Math.round(item.h * factor));
  } else {
    const box = diaryItemBox(item);
    item.points.forEach(point => {
      point.x = box.x + (point.x - box.x) * factor;
      point.y = box.y + (point.y - box.y) * factor;
    });
    item.size = Math.max(1, item.size * factor);
  }
  markDiaryDirty();
  renderDiaryCanvas();
}

function deleteDiarySelected() {
  if (!diarySelected) return;
  pushDiaryUndo();
  diaryDoc.items = diaryDoc.items.filter(item => item !== diarySelected);
  diarySelected = null;
  markDiaryDirty();
  renderDiaryCanvas();
}

/* ---------- Text ---------- */

let diaryEditingText = null;

function openDiaryTextInput(item, point) {
  hideDiaryTextInput(true);
  const size = item?.size || 18 + (Number($('#diarySize').value) || 4) * 4;
  diaryEditingText = item || {
    type: 'text',
    x: point.x,
    y: point.y - size * 0.6,
    w: Math.min(700, DIARY_WIDTH - point.x - 30),
    size,
    color: diaryColor,
    text: '',
  };
  if (diaryEditingText.w < 160) {
    diaryEditingText.x = Math.max(20, DIARY_WIDTH - 720);
    diaryEditingText.w = 700;
  }
  const canvas = diaryCanvas();
  const scale = canvas.getBoundingClientRect().width / DIARY_WIDTH;
  const input = $('#diaryTextInput');
  input.value = diaryEditingText.text;
  input.style.left = `${canvas.offsetLeft + diaryEditingText.x * scale}px`;
  input.style.top = `${canvas.offsetTop + diaryEditingText.y * scale}px`;
  input.style.width = `${diaryEditingText.w * scale + 16}px`;
  input.style.fontSize = `${diaryEditingText.size * scale}px`;
  input.style.color = diaryEditingText.color;
  input.classList.remove('hide');
  if (item) {
    /* Während der Bearbeitung nicht doppelt zeichnen. */
    diaryEditingText.hidden = true;
    renderDiaryCanvas();
  }
  input.focus();
}

function hideDiaryTextInput(commit) {
  const input = $('#diaryTextInput');
  if (!input || input.classList.contains('hide')) {
    diaryEditingText = null;
    return;
  }
  input.classList.add('hide');
  const item = diaryEditingText;
  diaryEditingText = null;
  if (!item) return;
  const exists = diaryDoc.items.includes(item);
  delete item.hidden;
  const text = input.value.replace(/\s+$/, '');
  if (!commit) {
    renderDiaryCanvas();
    return;
  }
  if (text === item.text) {
    renderDiaryCanvas();
    return;
  }
  pushDiaryUndo();
  if (!text) diaryDoc.items = diaryDoc.items.filter(entry => entry !== item);
  else {
    item.text = text;
    if (!exists) diaryDoc.items.push(item);
  }
  markDiaryDirty();
  renderDiaryCanvas();
}

/* ---------- Bilder ---------- */

/* Handyfotos sind oft größer als die 5 MB, die der Speicher erlaubt.
   Darum vor dem Hochladen auf max. 2000 px verkleinern und als JPG speichern. */
async function shrinkDiaryImage(file, maxSide = 2000) {
  const url = URL.createObjectURL(file);
  try {
    const image = await new Promise((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () => reject(new Error('Bild konnte nicht gelesen werden.'));
      element.src = url;
    });
    const scale = Math.min(1, maxSide / Math.max(image.naturalWidth, image.naturalHeight));
    if (scale === 1 && file.size < 2 * 1024 * 1024 && /jpe?g|png|webp/.test(file.type)) return file;
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(image.naturalWidth * scale);
    canvas.height = Math.round(image.naturalHeight * scale);
    const context = canvas.getContext('2d');
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const blob = await diaryCanvasBlob(canvas);
    return new File([blob], 'bild.jpg', { type: 'image/jpeg' });
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function addDiaryImage(file) {
  if (!file || !diaryDoc) return;
  if (!file.type.startsWith('image/')) return alert('Bitte ein Bild auswählen.');
  setDiarySaveState('Bild wird hochgeladen …');
  try {
    file = await shrinkDiaryImage(file);
    const path = await uploadMediaToFolder(file, `diary/${diaryDay}`);
    const url = URL.createObjectURL(file);
    const image = await new Promise((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () => reject(new Error('Bild konnte nicht gelesen werden.'));
      element.src = url;
    });
    diaryImageCache.set(path, { image, failed: false });
    const w = Math.min(760, image.naturalWidth);
    const h = Math.round((w / image.naturalWidth) * image.naturalHeight);
    const stage = $('#diaryStage');
    const canvas = diaryCanvas();
    const scale = canvas.getBoundingClientRect().width / DIARY_WIDTH;
    const visibleTop = Math.max(0, (stage.scrollTop - canvas.offsetTop) / scale + 60);
    pushDiaryUndo();
    const item = {
      type: 'image',
      x: Math.round((DIARY_WIDTH - w) / 2),
      y: Math.round(Math.min(visibleTop, Math.max(0, diaryDoc.height - h - 40))),
      w,
      h,
      path,
    };
    diaryDoc.items.push(item);
    diarySelected = item;
    diaryTool = 'move';
    markDiaryDirty();
    renderDiaryCanvas();
  } catch (error) {
    console.error(error);
    setDiarySaveState('');
    alert(error.message || 'Bild konnte nicht hochgeladen werden.');
  }
}

/* ---------- Seite ---------- */

function setDiaryPaper(style) {
  pushDiaryUndo();
  diaryDoc.paper = style;
  markDiaryDirty();
  renderDiaryCanvas();
}

function extendDiaryPage() {
  if (diaryDoc.height >= DIARY_MAX_HEIGHT) return alert('Die Seite ist schon maximal lang.');
  pushDiaryUndo();
  diaryDoc.height = Math.min(DIARY_MAX_HEIGHT, diaryDoc.height + 850);
  markDiaryDirty();
  renderDiaryCanvas();
}

/* ---------- Speichern ---------- */

function markDiaryDirty() {
  diaryDirty = true;
  setDiarySaveState('Ungespeichert');
  clearTimeout(diarySaveTimer);
  diarySaveTimer = setTimeout(saveDiary, 2500);
}

function diaryCanvasBlob(canvas) {
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      blob => (blob ? resolve(blob) : reject(new Error('Vorschau konnte nicht erstellt werden.'))),
      'image/jpeg',
      0.82,
    ),
  );
}

async function saveDiary() {
  if (diarySaving) {
    await diarySaving;
    if (!diaryDirty) return;
  }
  if (!diaryDoc || !diaryDay || !diaryDirty) return;
  diarySaving = (async () => {
    diaryDirty = false;
    setDiarySaveState('Speichert …');
    const folder = `${currentUser.id}/diary/${diaryDay}`;
    const drawingPath = `${folder}/page.json`;
    const imagePath = `${folder}/preview.jpg`;
    try {
      const items = diaryDoc.items.filter(item => !item.hidden);
      const json = JSON.stringify({ ...diaryDoc, version: DIARY_FORMAT_VERSION, items });
      renderDiaryCanvas(true);
      const preview = await diaryCanvasBlob(diaryCanvas());
      renderDiaryCanvas();
      const upload = (path, body, contentType) =>
        sb.storage
          .from('northstar-media')
          .upload(path, body, { upsert: true, contentType, cacheControl: '60' });
      const results = await Promise.all([
        upload(drawingPath, new Blob([json], { type: 'application/json' }), 'application/json'),
        upload(imagePath, preview, 'image/jpeg'),
      ]);
      const failed = results.find(result => result.error);
      if (failed) throw failed.error;
      const { error } = await sb.from('diary_pages').upsert(
        {
          user_id: currentUser.id,
          day: diaryDay,
          drawing_path: drawingPath,
          image_path: imagePath,
          paper_style: diaryDoc.paper,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id,day' },
      );
      if (error) throw error;
      if (!diaryPages.some(page => page.day === diaryDay))
        diaryPages.unshift({ day: diaryDay, drawing_path: drawingPath, image_path: imagePath });
      if (!diaryDirty) setDiarySaveState('Gespeichert ✓');
    } catch (error) {
      console.error(error);
      diaryDirty = true;
      setDiarySaveState(`⚠ Nicht gespeichert: ${error?.message || 'Fehler'} – neuer Versuch …`);
      /* Nicht stillschweigend aufgeben: in ein paar Sekunden nochmal probieren. */
      clearTimeout(diarySaveTimer);
      diarySaveTimer = setTimeout(saveDiary, 8000);
    }
  })();
  await diarySaving;
  diarySaving = null;
}

/* ---------- An Claude schicken ---------- */

/* Getippter Text der Seite, von oben nach unten gelesen. */
function diaryPlainText(doc = diaryDoc) {
  return (doc?.items || [])
    .filter(item => item.type === 'text' && String(item.text || '').trim())
    .sort((a, b) => a.y - b.y || a.x - b.x)
    .map(item => String(item.text).trim())
    .join('\n\n');
}

function isMissingDiaryClaudeColumns(error) {
  const message = `${error?.code || ''} ${error?.message || ''}`.toLowerCase();
  return message.includes('claude_text') || message.includes('claude_shared_at');
}

/* Text landet in der Datenbank (nur geteilte Seiten), das Bild geht über das
   Teilen-Menü in den Ordner "Cloude" – ein Browser darf nicht selbst auf den Mac schreiben. */
async function sendDiaryToClaude() {
  if (!diaryDoc || !diaryDay) return;
  hideDiaryTextInput(true);
  clearTimeout(diarySaveTimer);
  if (diaryDirty) await saveDiary();
  else if (diarySaving) await diarySaving;
  if (diaryDirty) return alert('Die Seite ist noch nicht gespeichert. Bitte kurz warten.');

  setDiarySaveState('Wird an Claude geschickt …');
  const text = diaryPlainText();
  const { error } = await sb
    .from('diary_pages')
    .update({ claude_text: text, claude_shared_at: new Date().toISOString() })
    .eq('user_id', currentUser.id)
    .eq('day', diaryDay);
  if (error) {
    console.error(error);
    setDiarySaveState('Gespeichert ✓');
    return alert(
      isMissingDiaryClaudeColumns(error)
        ? 'Für „An Claude“ fehlt noch die Migration 20261209_diary_claude.sql.'
        : `Konnte nicht an Claude schicken: ${error.message}`,
    );
  }

  renderDiaryCanvas(true);
  const blob = await diaryCanvasBlob(diaryCanvas());
  renderDiaryCanvas();
  const file = new File([blob], `Tagebuch ${diaryDay}.jpg`, { type: 'image/jpeg' });
  setDiarySaveState('An Claude geschickt ✓');
  try {
    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], title: `Tagebuch ${diaryDay}` });
      return;
    }
  } catch (shareError) {
    if (shareError?.name === 'AbortError') return; // Teilen-Menü einfach geschlossen
    console.error(shareError);
  }
  /* Kein Teilen-Menü (z. B. am PC): Bild herunterladen. */
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 4000);
}

/* ---------- Ereignisse ---------- */

(() => {
  const canvas = diaryCanvas();
  if (!canvas) return;
  canvas.addEventListener('pointerdown', diaryPointerDown, { passive: false });
  canvas.addEventListener('pointermove', diaryPointerMove, { passive: false });
  canvas.addEventListener('pointerup', diaryPointerUp, { passive: false });
  canvas.addEventListener('pointercancel', diaryPointerUp, { passive: false });
  $('#diarySize').addEventListener('input', updateDiaryToolbar);
  $('#diaryPaper').addEventListener('change', event => setDiaryPaper(event.target.value));
  $('#diaryCustomColor').addEventListener('input', event => setDiaryColor(event.target.value));
  $('#diaryImageInput').addEventListener('change', async event => {
    await addDiaryImage(event.target.files?.[0]);
    event.target.value = '';
  });
  $('#diaryTextInput').addEventListener('blur', () => hideDiaryTextInput(true));
  $('#diaryTextInput').addEventListener('keydown', event => {
    if (event.key === 'Escape') hideDiaryTextInput(false);
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && diaryDirty) saveDiary();
  });
})();

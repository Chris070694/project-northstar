/* Startseite aus Modulen: ein- und ausblenden, Reihenfolge, Vorlage nach Level.
   Speichert pro Konto in localStorage, optional in profiles.home_layout.
   Ohne Migration laeuft die App weiter ueber den Browser-Speicher. */

const HOME_LAYOUT_KEY = 'chrova-home-layout';

const HOME_MODULES = [
  {
    id: 'learn',
    label: 'Nächster Lern-Schritt',
    hint: 'Dein Platz auf dem 0-bis-Master-Pfad',
    area: 'trading',
    selector: '#todayLearnHint',
  },
  {
    id: 'bento',
    label: 'Trading auf einen Blick',
    hint: 'Session, Stops, P&L und Kurse',
    area: 'trading',
    selector: '#homeBento',
  },
  {
    id: 'news',
    label: 'News am Markt',
    hint: 'Wichtige USD-Termine heute',
    area: 'trading',
    selector: '#newsCard',
  },
  {
    id: 'risk',
    label: 'Risiko und Checkliste',
    hint: 'Positionsgröße und Pre-Trade-Check kompakt',
    area: 'trading',
    selector: '#riskHomeCard',
    /* Nur auf Wunsch: taucht auf keiner Startseite ungefragt auf. */
    optIn: true,
  },
  {
    id: 'quote',
    label: 'Satz zum Tag',
    hint: 'Ein Zitat zum Nachdenken',
    area: null,
    selector: '#quoteCard',
  },
  {
    id: 'work',
    label: 'Stempeluhr',
    hint: 'Arbeitszeit des Tages',
    area: 'focus',
    selector: '#workCard',
  },
  {
    id: 'rings',
    label: 'Tages-Ringe',
    hint: 'Aufgaben, Gewohnheiten und Wasser',
    area: null,
    selector: '#homeRings',
  },
  {
    id: 'tasks',
    label: 'Heutige Aufgaben',
    hint: 'To-dos abhaken',
    area: 'focus',
    selector: '.today-tasks-card',
  },
  {
    id: 'habits',
    label: 'Gewohnheiten',
    hint: 'Tägliche Routinen',
    area: 'focus',
    selector: '#habitCard',
  },
  {
    id: 'water',
    label: 'Wasser-Tracker',
    hint: 'Trinkmenge und Tagesziel',
    area: 'body',
    selector: '#hydrationSlot',
  },
  {
    id: 'events',
    label: 'Termine heute',
    hint: 'Kalender des Tages',
    area: 'focus',
    selector: '#todayNextSection',
  },
  {
    id: 'overview',
    label: 'Überblick',
    hint: 'Momentum, Ziele und Trading-Zahlen',
    area: null,
    selector: '#todayOverview',
  },
  {
    id: 'anchor',
    label: 'Tages-Anker',
    hint: 'Die eine Priorität für heute',
    area: 'focus',
    selector: '#todayAnchor',
  },
  {
    id: 'now',
    label: 'Jetzt-Karte',
    hint: 'Was als Nächstes ansteht',
    area: null,
    selector: '#todayNow',
  },
];

const HOME_MODULE_IDS = HOME_MODULES.map(mod => mod.id);
const HOME_DEFAULT_ORDER = [
  'bento',
  'learn',
  'news',
  'risk',
  'quote',
  'work',
  'rings',
  'tasks',
  'habits',
  'water',
  'events',
  'overview',
  'anchor',
  'now',
];

let homeLayoutState = null;
let homeLayoutRemote = true;
let homeLayoutSaveTimer = null;
let homeLayoutEditing = false;
let homeLayoutDragId = null;

function homeModuleById(id) {
  return HOME_MODULES.find(mod => mod.id === id) || null;
}

function homeLayoutPrefs() {
  if (typeof chrovaEffectivePrefs === 'function') return chrovaEffectivePrefs();
  return { level: 'profi', areas: ['trading', 'body', 'focus'] };
}

function homeModuleAreaOn(mod) {
  if (!mod) return false;
  if (!mod.area) return true;
  if (typeof chrovaAreaOn === 'function') return chrovaAreaOn(mod.area);
  return true;
}

function homeLayoutTemplate(level, areas) {
  const prefs = homeLayoutPrefs();
  const useLevel = level || prefs.level || 'anfaenger';
  const useAreas = Array.isArray(areas) ? areas : prefs.areas || [];
  const on = new Set();
  if (useLevel === 'profi') {
    HOME_MODULE_IDS.forEach(id => on.add(id));
  } else if (useLevel === 'fortgeschritten') {
    ['learn', 'bento', 'quote', 'now'].forEach(id => on.add(id));
    if (useAreas.includes('trading')) on.add('bento');
    if (useAreas.includes('focus')) {
      ['rings', 'tasks', 'habits', 'events', 'anchor'].forEach(id => on.add(id));
    }
    if (useAreas.includes('body')) on.add('water');
  } else {
    ['learn', 'quote', 'now'].forEach(id => on.add(id));
    if (useAreas.includes('focus')) {
      ['tasks', 'habits', 'anchor'].forEach(id => on.add(id));
    }
    if (useAreas.includes('body')) on.add('water');
  }
  const hidden = HOME_MODULE_IDS.filter(id => {
    const mod = homeModuleById(id);
    if (!homeModuleAreaOn(mod) && mod.area) return true;
    if (mod.optIn) return true;
    return !on.has(id);
  });
  return {
    order: HOME_DEFAULT_ORDER.slice(),
    hidden,
    customized: false,
  };
}

function homeLayoutNormalize(raw) {
  const template = homeLayoutTemplate();
  if (!raw || typeof raw !== 'object') return template;
  const order = [];
  (Array.isArray(raw.order) ? raw.order : []).forEach(id => {
    if (HOME_MODULE_IDS.includes(id) && !order.includes(id)) order.push(id);
  });
  HOME_DEFAULT_ORDER.forEach(id => {
    if (!order.includes(id)) order.push(id);
  });
  const hidden = (Array.isArray(raw.hidden) ? raw.hidden : []).filter(id =>
    HOME_MODULE_IDS.includes(id),
  );
  /* Gespeicherte Startseite aus der Zeit vor einem Wunsch-Modul: es bleibt aus. */
  const known = Array.isArray(raw.order) ? raw.order : [];
  HOME_MODULES.forEach(mod => {
    if (mod.optIn && !known.includes(mod.id)) hidden.push(mod.id);
  });
  return {
    order,
    hidden: [...new Set(hidden)],
    customized: Boolean(raw.customized),
  };
}

function isMissingHomeLayoutSchema(error) {
  if (typeof isMissingPrefsSchema === 'function' && isMissingPrefsSchema(error)) return true;
  const message =
    `${error?.code || ''} ${error?.message || ''} ${error?.details || ''}`.toLowerCase();
  return (
    message.includes('42703') ||
    message.includes('pgrst204') ||
    /column .* does not exist|could not find the .* column/.test(message)
  );
}

function homeLayoutReadLocal() {
  try {
    const raw = JSON.parse(
      (typeof chrovaReadStorage === 'function'
        ? chrovaReadStorage(HOME_LAYOUT_KEY)
        : localStorage.getItem(HOME_LAYOUT_KEY)) || 'null',
    );
    if (!raw || typeof raw !== 'object') return null;
    return homeLayoutNormalize(raw);
  } catch (error) {
    return null;
  }
}

function homeLayoutWriteLocal(layout) {
  try {
    const payload = JSON.stringify(layout);
    if (typeof chrovaWriteStorage === 'function') chrovaWriteStorage(HOME_LAYOUT_KEY, payload);
    else localStorage.setItem(HOME_LAYOUT_KEY, payload);
  } catch (error) {
    /* Privates Fenster: gilt nur fuer diese Sitzung. */
  }
}

function homeLayoutFromProfile(profile) {
  const raw = profile?.home_layout;
  if (!raw || typeof raw !== 'object') return null;
  return homeLayoutNormalize(raw);
}

function homeLayoutEffective() {
  if (homeLayoutState) return homeLayoutNormalize(homeLayoutState);
  const fromLocal = homeLayoutReadLocal();
  if (fromLocal) return fromLocal;
  return homeLayoutTemplate();
}

function homeLayoutVisibleIds(layout = homeLayoutEffective()) {
  const hidden = new Set(layout.hidden || []);
  return layout.order.filter(id => {
    const mod = homeModuleById(id);
    if (!mod) return false;
    if (!homeModuleAreaOn(mod)) return false;
    if (!layout.customized) {
      const template = homeLayoutTemplate();
      if (template.hidden.includes(id)) return false;
    }
    return !hidden.has(id);
  });
}

async function homeLayoutSaveRemote(layout) {
  if (!sb || !currentUser || !homeLayoutRemote) return;
  const { error } = await sb
    .from('profiles')
    .update({ home_layout: layout })
    .eq('user_id', currentUser.id);
  if (error) {
    if (isMissingHomeLayoutSchema(error)) {
      homeLayoutRemote = false;
      return;
    }
    console.error(error);
  }
}

function homeLayoutQueueSave() {
  if (homeLayoutSaveTimer) clearTimeout(homeLayoutSaveTimer);
  homeLayoutSaveTimer = setTimeout(() => {
    homeLayoutSaveTimer = null;
    homeLayoutSaveRemote(homeLayoutEffective());
  }, 250);
}

function homeLayoutSet(next, persistRemote = true) {
  homeLayoutState = homeLayoutNormalize(next);
  homeLayoutWriteLocal(homeLayoutState);
  if (currentProfile) currentProfile.home_layout = homeLayoutState;
  if (persistRemote) homeLayoutQueueSave();
  homeLayoutApply();
  if (homeLayoutEditing) homeLayoutRenderEditor();
  return homeLayoutState;
}

function homeLayoutLoad() {
  homeLayoutRemote = true;
  const fromProfile = homeLayoutFromProfile(currentProfile);
  const fromLocal = homeLayoutReadLocal();
  if (fromProfile && fromProfile.customized) homeLayoutState = fromProfile;
  else if (fromLocal) homeLayoutState = fromLocal;
  else if (fromProfile) homeLayoutState = fromProfile;
  else homeLayoutState = homeLayoutTemplate();
  if (!homeLayoutState.customized) homeLayoutState = homeLayoutTemplate();
  homeLayoutWriteLocal(homeLayoutState);
  return homeLayoutState;
}

function homeLayoutResetToTemplate() {
  return homeLayoutSet(homeLayoutTemplate());
}

function homeLayoutNode(mod) {
  if (!mod) return null;
  try {
    return document.querySelector(mod.selector);
  } catch (error) {
    return null;
  }
}

function homeLayoutApply() {
  const page = $('#today');
  if (!page) return;
  const layout = homeLayoutEffective();
  const visible = new Set(homeLayoutVisibleIds(layout));
  const customized = Boolean(layout.customized);

  page.classList.toggle('home-layout-custom', customized);
  document.body.classList.toggle('home-layout-custom', customized);
  document.body.classList.toggle('home-layout-editing', homeLayoutEditing);

  HOME_MODULES.forEach(mod => {
    const node = homeLayoutNode(mod);
    if (!node) return;
    node.dataset.homeMod = mod.id;
    const on = visible.has(mod.id);
    node.classList.toggle('home-mod-off', !on);
    node.style.order = customized ? String(10 + layout.order.indexOf(mod.id)) : '';
  });

  const heuteZone = [...page.querySelectorAll('.today-zone')].find(
    node => node.textContent.trim() === 'Heute',
  );
  const prioZone = [...page.querySelectorAll('.today-zone')].find(
    node => node.textContent.trim() === 'Priorität',
  );
  const heuteOn = ['rings', 'tasks', 'habits', 'water', 'events'].some(id => visible.has(id));
  const prioOn = ['anchor', 'now'].some(id => visible.has(id));
  if (heuteZone) {
    heuteZone.classList.toggle('home-mod-off', customized || !heuteOn);
    heuteZone.style.order = customized ? '40' : '';
  }
  if (prioZone) {
    prioZone.classList.toggle('home-mod-off', customized || !prioOn);
    prioZone.style.order = customized ? '80' : '';
  }

  const lower = $('#homeLower');
  if (lower && customized) {
    layout.order.forEach(id => {
      const node = homeLayoutNode(homeModuleById(id));
      if (node && node.parentElement === lower) lower.appendChild(node);
    });
  } else if (lower && !customized) {
    homeLayoutRestoreDom();
  }
}

function homeLayoutRestoreDom() {
  const page = $('#today');
  const lower = $('#homeLower');
  const bento = $('#homeBento');
  const learn = $('#todayLearnHint');
  const hero = page?.querySelector('.home-hero');
  if (!page || !lower || !hero) return;
  if (bento && bento.parentElement !== page) hero.after(bento);
  else if (bento && hero.nextElementSibling !== bento) hero.after(bento);
  if (learn && bento) bento.after(learn);
  if (lower && learn && learn.nextElementSibling !== lower) learn.after(lower);

  const sequence = [
    '#newsCard',
    '#riskHomeCard',
    '#quoteCard',
    '#workCard',
    '.today-zone',
    '#homeRings',
    '.today-tasks-card',
    '#habitCard',
    '#hydrationSlot',
    '#todayNextSection',
    '#todayOverview',
    '.today-zone',
    '#todayAnchor',
    '#todayNow',
  ];
  const zones = [...lower.querySelectorAll(':scope > .today-zone')];
  let zoneIndex = 0;
  sequence.forEach(selector => {
    let node;
    if (selector === '.today-zone') {
      node = zones[zoneIndex];
      zoneIndex += 1;
    } else {
      node = lower.querySelector(selector);
    }
    if (node) lower.appendChild(node);
  });
}

function homeLayoutMoveNode(id, beforeId) {
  const layout = homeLayoutEffective();
  const order = layout.order.filter(item => item !== id);
  const at = beforeId ? order.indexOf(beforeId) : order.length;
  order.splice(at < 0 ? order.length : at, 0, id);
  homeLayoutSet({ ...layout, order, customized: true });
}

function homeLayoutShift(id, delta) {
  const layout = homeLayoutEffective();
  const list = layout.customized ? layout.order : homeLayoutTemplate().order;
  const movable = list.filter(item => {
    const mod = homeModuleById(item);
    return homeModuleAreaOn(mod);
  });
  const index = movable.indexOf(id);
  const next = index + delta;
  if (index < 0 || next < 0 || next >= movable.length) return;
  const swap = movable[next];
  const order = layout.order.slice();
  const a = order.indexOf(id);
  const b = order.indexOf(swap);
  if (a < 0 || b < 0) return;
  order[a] = swap;
  order[b] = id;
  homeLayoutSet({
    order,
    hidden: layout.customized ? layout.hidden : homeLayoutTemplate().hidden,
    customized: true,
  });
}

function homeLayoutToggle(id, on) {
  if (!HOME_MODULE_IDS.includes(id)) return;
  const layout = homeLayoutEffective();
  const hidden = new Set(layout.customized ? layout.hidden : homeLayoutTemplate().hidden);
  if (on) hidden.delete(id);
  else hidden.add(id);
  homeLayoutSet({
    order: layout.customized ? layout.order : homeLayoutTemplate().order,
    hidden: [...hidden],
    customized: true,
  });
}

function homeLayoutOpenEditor() {
  homeLayoutEditing = true;
  const modal = $('#homeLayoutModal');
  if (!modal) return;
  homeLayoutRenderEditor();
  modal.classList.add('open');
  document.body.classList.add('home-layout-modal-open');
  homeLayoutApply();
}

function homeLayoutCloseEditor() {
  homeLayoutEditing = false;
  $('#homeLayoutModal')?.classList.remove('open');
  document.body.classList.remove('home-layout-modal-open');
  homeLayoutApply();
}

function homeLayoutRenderEditor() {
  const box = $('#homeLayoutEditor');
  if (!box) return;
  const layout = homeLayoutEffective();
  const hidden = new Set(layout.customized ? layout.hidden : homeLayoutTemplate().hidden);
  const rows = layout.order
    .map(id => homeModuleById(id))
    .filter(mod => mod && homeModuleAreaOn(mod))
    .map((mod, index, list) => {
      const on = !hidden.has(mod.id);
      return `<div class="home-layout-row${on ? '' : ' is-off'}" draggable="true" data-home-edit="${
        mod.id
      }">
        <label class="home-layout-toggle">
          <input type="checkbox" ${on ? 'checked' : ''} onchange="homeLayoutToggle('${mod.id}', this.checked)" />
          <span><b>${escapeHtml(mod.label)}</b><small>${escapeHtml(mod.hint)}</small></span>
        </label>
        <div class="home-layout-move">
          <button type="button" class="btn" ${index === 0 ? 'disabled' : ''} onclick="homeLayoutShift('${
            mod.id
          }', -1)" aria-label="${escapeHtml(mod.label)} nach oben">↑</button>
          <button type="button" class="btn" ${
            index === list.length - 1 ? 'disabled' : ''
          } onclick="homeLayoutShift('${mod.id}', 1)" aria-label="${escapeHtml(mod.label)} nach unten">↓</button>
        </div>
      </div>`;
    })
    .join('');
  box.innerHTML = `<div class="card home-layout-card">
      <p class="onboard-kicker">Startseite</p>
      <h2>Anpassen</h2>
      <p class="onboard-lead">Blende Module ein oder aus und ändere die Reihenfolge. Am Handy mit den Pfeilen, am Desktop auch per Ziehen.</p>
      <div class="home-layout-list">${rows}</div>
      <div class="onboard-actions home-layout-actions">
        <button class="btn" type="button" onclick="homeLayoutResetToTemplate()">Standard wiederherstellen</button>
        <button class="btn primary" type="button" onclick="homeLayoutCloseEditor()">Fertig</button>
      </div>
    </div>`;
  homeLayoutBindDrag(box);
}

function homeLayoutBindDrag(root) {
  root.querySelectorAll('[data-home-edit]').forEach(row => {
    row.addEventListener('dragstart', event => {
      homeLayoutDragId = row.dataset.homeEdit;
      row.classList.add('is-dragging');
      event.dataTransfer?.setData('text/plain', homeLayoutDragId);
    });
    row.addEventListener('dragend', () => {
      homeLayoutDragId = null;
      row.classList.remove('is-dragging');
    });
    row.addEventListener('dragover', event => {
      event.preventDefault();
    });
    row.addEventListener('drop', event => {
      event.preventDefault();
      const from = homeLayoutDragId || event.dataTransfer?.getData('text/plain');
      const to = row.dataset.homeEdit;
      if (!from || !to || from === to) return;
      homeLayoutMoveNode(from, to);
    });
  });
}

function homeLayoutResetMemory() {
  homeLayoutState = null;
  homeLayoutRemote = true;
  homeLayoutEditing = false;
  homeLayoutDragId = null;
  if (homeLayoutSaveTimer) {
    clearTimeout(homeLayoutSaveTimer);
    homeLayoutSaveTimer = null;
  }
  homeLayoutCloseEditor();
}

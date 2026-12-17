/* Market Profile Lektion: eine Seite im Trading-Bereich mit Grundlagen, Profilformen,
   klickbarem Entscheidungsbaum, Absorption, Trade-Management und Checkliste.

   Der Inhalt kommt von Christian und steht fest im Code -- nicht umformulieren und
   keine Regeln ergaenzen. Die Seite braucht keine Daten aus Supabase und wird deshalb
   gleich beim Laden gezeichnet (nicht in loadAll), damit sie auch offline da ist.
   Nur die Haekchen der Checkliste werden gespeichert, im localStorage des Geraets.
   Die IDs der Checkliste sind Speicherschluessel: nicht umbenennen. */

const MARKET_PROFILE_KEY = 'cprb-market-profile-checks';

function marketProfileStorageKey() {
  if (typeof userScopedKey === 'function') return userScopedKey(MARKET_PROFILE_KEY);
  const id = typeof currentUser !== 'undefined' && currentUser && currentUser.id;
  return id ? MARKET_PROFILE_KEY + '::' + id : MARKET_PROFILE_KEY;
}

/* rows: Balkenlaengen von oben nach unten, poc: Zeilen mit dem meisten Volumen */
const MARKET_PROFILE_SHAPES = [
  {
    name: 'D-Profil',
    text: 'Balance, Markt pendelt um den POC.',
    rows: [1, 2, 4, 6, 7, 8, 7, 6, 4, 2, 1],
    poc: [5],
  },
  {
    name: 'P-Profil',
    text: 'Volumen oben, oft Short-Covering oder Käufer übernehmen.',
    rows: [3, 6, 8, 7, 5, 3, 1, 1, 1, 1, 1],
    poc: [2],
  },
  {
    name: 'b-Profil',
    text: 'Volumen unten, oft Long-Liquidation oder Verkäufer übernehmen.',
    rows: [1, 1, 1, 1, 1, 3, 5, 7, 8, 6, 3],
    poc: [8],
  },
  {
    name: 'Trend-Tag',
    text: 'Dünnes, langgezogenes Profil, eine Seite dominiert.',
    rows: [1, 2, 2, 1, 2, 3, 2, 1, 2, 2, 1],
    poc: [5],
  },
  {
    name: 'Double Distribution',
    text: 'Zwei Balance-Bereiche übereinander, getrennt durch eine dünne Zone.',
    rows: [2, 5, 7, 5, 2, 1, 2, 5, 8, 5, 2],
    poc: [8],
  },
];

const MARKET_PROFILE_BALANCE =
  '<b>Balance wahrscheinlicher.</b> VAH/VAL und Vortageshoch/-tief sind Umkehrzonen, keine Ausbruchsziele.';

const MARKET_PROFILE_OPEN = [
  { id: 'va', label: 'Innerhalb der Value Area vom Vortag', result: MARKET_PROFILE_BALANCE },
  {
    id: 'spanne',
    label: 'Innerhalb der Vortagesspanne (aber außerhalb der VA)',
    result: MARKET_PROFILE_BALANCE,
  },
  { id: 'ausserhalb', label: 'Außerhalb der Vortagesspanne', result: '' },
];

const MARKET_PROFILE_RETURN = [
  {
    id: 'nein',
    label: 'Nein',
    result: '<b>Akzeptanz der neuen Preise.</b> Nur mit der Richtung handeln oder gar nicht.',
  },
  {
    id: 'ja',
    label: 'Ja, und er hält sich zwei 30-Minuten-Perioden drin',
    result: '<b>Ablehnung.</b> Ziele: Vortages-VAL bzw. -VAH, dann POC.',
  },
  { id: 'weder', label: 'Weder noch', result: 'Auf den IB-Ausbruch warten.' },
];

const MARKET_PROFILE_CHECKS = [
  { id: 'news', text: 'News-Termine für heute gecheckt?' },
  { id: 'levels', text: 'Vortages-VAH, ‑VAL, ‑POC, ‑Hoch und ‑Tief eingezeichnet?' },
  { id: 'frage1', text: 'Frage 1 beantwortet (Open-Lage)?' },
  { id: 'frage2', text: 'Frage 2 beantwortet (Rückkehr in die alte Spanne während des IB)?' },
  { id: 'klarheit', text: 'Klarheit bis 16:30? Wenn nein: kein Trade.' },
  { id: 'setup', text: 'Setup an einem meiner Levels (nicht in der Mitte der Range)?' },
  { id: 'stop', text: 'Stop und Ziel festgelegt, bevor ich einsteige?' },
  { id: 'limit', text: 'Tagesverlustlimit der Challenge im Blick?' },
];

let marketProfileTree = { open: '', back: '' };
let marketProfileChecks = {};
let marketProfileStorageOk = true;

/* ---------- Speicherung ---------- */

function loadMarketProfileChecks() {
  marketProfileChecks = {};
  try {
    const raw = JSON.parse(localStorage.getItem(marketProfileStorageKey()) || '{}');
    MARKET_PROFILE_CHECKS.forEach(check => {
      if (raw?.[check.id] === true) marketProfileChecks[check.id] = true;
    });
  } catch (error) {
    console.warn('Market-Profile-Checkliste nicht lesbar', error);
  }
}

function saveMarketProfileChecks() {
  try {
    localStorage.setItem(marketProfileStorageKey(), JSON.stringify(marketProfileChecks));
    marketProfileStorageOk = true;
  } catch (error) {
    marketProfileStorageOk = false;
  }
}

/* ---------- Darstellung ---------- */

function marketProfileSketch(shape) {
  const bars = shape.rows
    .map(
      (width, i) =>
        `<i class="${shape.poc.includes(i) ? 'mp-poc' : ''}" style="width:${width * 12.5}%"></i>`,
    )
    .join('');
  return `<div class="mp-sketch" role="img" aria-label="Skizze: ${shape.name}">${bars}</div>`;
}

function marketProfileCard(number, title, body) {
  return `<article class="card of-lesson mp-section">
    <h2><span class="of-part-num">${number}</span>${title}</h2>
    ${body}
  </article>`;
}

function marketProfileChoices(step, choices, picked) {
  return `<div class="mp-choices">${choices
    .map(
      choice => `<button type="button" class="mp-choice ${picked === choice.id ? 'picked' : ''}"
        data-mp-choice="${step}-${choice.id}" aria-pressed="${picked === choice.id}"
        onclick="pickMarketProfile('${step}', '${choice.id}')">${choice.label}</button>`,
    )
    .join('')}</div>`;
}

function marketProfileResult(choices, picked) {
  const result = choices.find(choice => choice.id === picked)?.result;
  return result ? `<p class="mp-result">${result}</p>` : '';
}

function renderMarketProfileTree() {
  const box = $('#marketProfileTree');
  if (!box) return;
  const { open, back } = marketProfileTree;
  box.innerHTML = `
    <div class="mp-step">
      <h3>Frage 1: Wo eröffnet der Markt?</h3>
      ${marketProfileChoices('open', MARKET_PROFILE_OPEN, open)}
      ${marketProfileResult(MARKET_PROFILE_OPEN, open)}
    </div>
    ${
      open === 'ausserhalb'
        ? `<div class="mp-step">
            <h3>Frage 2: Kommt der Preis während des IB zurück in die alte Spanne?</h3>
            ${marketProfileChoices('back', MARKET_PROFILE_RETURN, back)}
            ${marketProfileResult(MARKET_PROFILE_RETURN, back)}
          </div>`
        : ''
    }
    <div class="mp-step mp-stop">
      <h3>Frage 3: Keine klare Antwort bis 16:30?</h3>
      <p>Dann kein Trade.</p>
    </div>
    ${open ? '<button class="btn" type="button" onclick="resetMarketProfileTree()">Von vorne</button>' : ''}`;
}

function pickMarketProfile(step, id) {
  if (step === 'open') marketProfileTree = { open: id, back: '' };
  else marketProfileTree.back = id;
  renderMarketProfileTree();
  /* Neu gezeichnet: Fokus zurueck auf den Knopf (Tastatur, VoiceOver) */
  $(`[data-mp-choice="${step}-${id}"]`)?.focus({ preventScroll: true });
}

function resetMarketProfileTree() {
  marketProfileTree = { open: '', back: '' };
  renderMarketProfileTree();
}

function renderMarketProfileChecklist() {
  const box = $('#marketProfileChecklist');
  if (!box) return;
  box.innerHTML = MARKET_PROFILE_CHECKS.map(
    check => `<label class="mp-check">
      <input type="checkbox" ${marketProfileChecks[check.id] ? 'checked' : ''}
        onchange="toggleMarketProfileCheck('${check.id}', this.checked)" />
      <span>${check.text}</span>
    </label>`,
  ).join('');
  updateMarketProfileCount();
}

function updateMarketProfileCount() {
  const count = $('#marketProfileCount');
  if (!count) return;
  const done = MARKET_PROFILE_CHECKS.filter(check => marketProfileChecks[check.id]).length;
  count.textContent =
    `${done}/${MARKET_PROFILE_CHECKS.length} abgehakt` +
    (marketProfileStorageOk ? '' : ' · Speichern auf diesem Gerät nicht möglich');
}

function toggleMarketProfileCheck(id, checked) {
  if (checked) marketProfileChecks[id] = true;
  else delete marketProfileChecks[id];
  saveMarketProfileChecks();
  updateMarketProfileCount();
}

function resetMarketProfileChecks() {
  marketProfileChecks = {};
  saveMarketProfileChecks();
  renderMarketProfileChecklist();
}

function renderMarketProfile() {
  const root = $('#marketProfileRoot');
  if (!root) return;
  const shapes = MARKET_PROFILE_SHAPES.map(
    shape => `<div class="mp-shape">${marketProfileSketch(shape)}
      <div><h3>${shape.name}</h3><p>${shape.text}</p></div></div>`,
  ).join('');
  root.innerHTML = [
    marketProfileCard(
      1,
      'Grundlagen',
      `<ul>
        <li><b>Value Area (VA):</b> Bereich, in dem ca. 70 % des Volumens gehandelt wurden.
          <b>VAH</b> = oberer Rand, <b>VAL</b> = unterer Rand, <b>POC</b> = Preis mit dem meisten
          Volumen.</li>
        <li><b>RTH-Session:</b> 15:30–22:00 Wiener Zeit. <b>Initial Balance (IB):</b> 15:30–16:30.</li>
        <li><b>Mein Handelsfenster:</b> ca. 16:15/16:30–18:00. Vor 16:30 nur an großen Levels mit
          Absorption.</li>
      </ul>`,
    ),
    marketProfileCard(2, 'Profilformen', `<div class="mp-shapes">${shapes}</div>`),
    marketProfileCard(
      3,
      'Entscheidungsbaum: Wohin geht der Markt?',
      '<div id="marketProfileTree" class="mp-tree" aria-live="polite"></div>',
    ),
    marketProfileCard(
      4,
      'Absorption am VAL (Beispiel Long)',
      `<ul>
        <li>Starke Verkäufe (aggressive Sells) im Docht am VAL, aber der Preis kommt zurück in die
          Value Area.</li>
        <li>Volumen-POC der Kerze liegt im Docht, die Verkäufe trocknen am Tief aus.</li>
        <li>CVD fällt, aber der Preis fällt kaum: Jemand nimmt alles mit Limit-Orders auf.</li>
        <li>Einstieg nach Schluss der nächsten Kerze über dem VAL, Stop unter dem Docht.</li>
      </ul>`,
    ),
    marketProfileCard(
      5,
      'Trade-Management',
      `<ul>
        <li>2 MNQ. TP1 am POC, dann Stop auf Break-even (Einstiegspreis). Runner bis VWAP bzw.
          VAH.</li>
        <li>MNQ: 1 Punkt = 2 $. NQ: 1 Punkt = 20 $.</li>
      </ul>`,
    ),
    marketProfileCard(
      6,
      'Checkliste vor dem Trade',
      `<div id="marketProfileChecklist" class="mp-checklist"></div>
      <div class="mp-check-foot">
        <span id="marketProfileCount" aria-live="polite"></span>
        <button class="btn" type="button" onclick="resetMarketProfileChecks()">Zurücksetzen</button>
      </div>`,
    ),
  ].join('');
  renderMarketProfileTree();
  renderMarketProfileChecklist();
}

loadMarketProfileChecks();
renderMarketProfile();

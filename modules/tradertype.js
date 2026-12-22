/* Trader-Typ-Test: zehn Fragen, fuenf Themen, ein eigenes Profil.
   Gespeichert werden nur die Antworten, Typ und Regeln werden daraus gerechnet.
   Eigener Schluessel und eigene Spalte (trading_tools.trader_type): Trader DNA,
   Replay-Tracker und 50K-Plan bleiben unberuehrt. Ohne Migration laeuft der Test
   ueber den Browser-Speicher, der Risiko-Rechner gleicht trotzdem weiter ab. */

const TRADER_TYPE_KEY = 'chrova-trader-type';

/* Reihenfolge entscheidet bei Gleichstand. */
const TRADER_TYPE_TOPICS = {
  verlust: {
    type: 'Revanche-Typ',
    about:
      'Verluste lassen dich nicht kalt. Du willst sie schnell ausgleichen, und genau dann entstehen die teuren Trades.',
    trap: 'Verluste zurückholen',
    why: 'Nach einem Stop zählt plötzlich das Geld und nicht mehr das Setup.',
    rule: 'Nach jedem Stop 15 Minuten kein neuer Trade. Der Stop liegt als Order im Markt und wird nie weiter weg geschoben.',
  },
  fomo: {
    type: 'Impuls-Typ',
    about:
      'Du siehst Bewegungen schnell und willst dabei sein. Das macht dich wach, zieht dich aber oft zu spät in den Markt.',
    trap: 'Angst, etwas zu verpassen',
    why: 'Du steigst ein, weil der Kurs läuft, und nicht, weil dein Preis erreicht ist.',
    rule: 'Einstieg nur an einem Preis, den du vorher markiert hast. Läuft der Kurs ohne dich los, ist dieser Trade vorbei.',
  },
  menge: {
    type: 'Viel-Trader-Typ',
    about:
      'Du bist gern aktiv und findest immer noch einen Trade. Deine guten Trades gehen dabei in der Menge unter.',
    trap: 'Zu viele Trades',
    why: 'Ruhige Phasen fühlen sich wie verlorene Zeit an, also füllst du sie.',
    rule: 'Vor der Session festlegen, wie viele Trades höchstens drin sind. Ist die Zahl erreicht, Plattform schließen.',
  },
  regeln: {
    type: 'Bauchgefühl-Typ',
    about:
      'Du entscheidest gern aus der Situation heraus. Das geht mal gut, nur weißt du danach nicht, warum.',
    trap: 'Regeln im Moment anpassen',
    why: 'Fehlt ein Punkt, findet sich im Live-Markt immer ein Grund, es trotzdem zu machen.',
    rule: 'Checkliste vor jedem Einstieg abhaken. Fehlt ein Punkt, gibt es keinen Trade.',
  },
  gewinne: {
    type: 'Absicherungs-Typ',
    about:
      'Du schützt, was du hast. Deine Gewinner werden dadurch kleiner, als dein Plan es vorsieht.',
    trap: 'Gewinne zu früh mitnehmen',
    why: 'Ein kleiner Gewinn fühlt sich sicherer an als das Ziel, das du geplant hast.',
    rule: 'Das Ziel vor dem Einstieg als Order setzen. Früher raus nur aus einem Grund, der vorher im Plan stand.',
  },
};
const TRADER_TYPE_CALM = {
  type: 'Plan-Typ',
  about:
    'Du arbeitest ruhig und nach Plan. Keines der fünf Themen sticht bei dir deutlich heraus. Die Liste unten zeigt, worauf du trotzdem achten kannst.',
};

/* Jede Antwort hat 0 (ruhig) bis 3 (starke Falle) Punkte. Gemischt sortiert, damit
   die passende Antwort nicht immer an derselben Stelle steht.
   Die IDs und die Reihenfolge der Antworten sind Speicherwerte: nicht aendern. */
const TRADER_TYPE_QUESTIONS = [
  {
    id: 'q1',
    topic: 'fomo',
    text: 'Der Kurs läuft ohne dich los, genau in deine Richtung. Was machst du?',
    options: [
      ['Ich warte, ob noch ein sauberer Rücksetzer kommt', 1],
      ['Ich springe auf, bevor alles weg ist', 3],
      ['Ich lasse ihn laufen und warte auf das nächste Setup', 0],
      ['Ich steige mit kleinerer Größe noch ein', 2],
    ],
  },
  {
    id: 'q2',
    topic: 'verlust',
    text: 'Du wurdest gerade ausgestoppt. Was passiert als Nächstes?',
    options: [
      ['Ich suche sofort das nächste Setup', 2],
      ['Ich notiere den Trade und mache eine Pause', 0],
      ['Ich will das Geld gleich zurückholen', 3],
      ['Ich ärgere mich kurz, dann geht es weiter', 1],
    ],
  },
  {
    id: 'q3',
    topic: 'gewinne',
    text: 'Dein Trade liegt 1R im Plus, dein geplantes Ziel ist 2R. Und jetzt?',
    options: [
      ['Ich mache zu, Gewinn ist Gewinn', 3],
      ['Ich nehme ungeplant einen Teil heraus', 1],
      ['Ich ziehe den Stop ganz eng nach', 2],
      ['Ich halte mich an Stop und Ziel', 0],
    ],
  },
  {
    id: 'q4',
    topic: 'menge',
    text: 'Ein zäher Tag, dein Setup kommt einfach nicht. Wie endet er meistens?',
    options: [
      ['Ohne Trade', 0],
      ['Mit zwei oder drei Trades, die so halb passen', 2],
      ['Mit einem kleinen Trade, damit ich dabei war', 1],
      ['Mit mehr Trades als an guten Tagen', 3],
    ],
  },
  {
    id: 'q5',
    topic: 'regeln',
    text: 'Wo stehen deine Trading-Regeln?',
    options: [
      ['Ich habe sie im Kopf', 2],
      ['Aufgeschrieben, aber ich schaue selten drauf', 1],
      ['Ich entscheide lieber aus der Situation', 3],
      ['Aufgeschrieben, und ich prüfe sie vor jedem Trade', 0],
    ],
  },
  {
    id: 'q6',
    topic: 'fomo',
    text: 'Im Chat posten andere gerade große Gewinne. Was macht das mit dir?',
    options: [
      ['Ich suche schnell einen Einstieg im selben Markt', 3],
      ['Nichts, ihr Trade ist nicht mein Trade', 0],
      ['Ich werde unruhig und schaue in kleinere Zeiteinheiten', 2],
      ['Ich ärgere mich kurz, bleibe aber bei meinem Plan', 1],
    ],
  },
  {
    id: 'q7',
    topic: 'verlust',
    text: 'Der Kurs läuft auf deinen Stop zu. Was machst du?',
    options: [
      ['Der Stop bleibt, wo er ist', 0],
      ['Ich gebe dem Trade etwas mehr Platz', 2],
      ['Ich steige aus Nervosität vorher aus', 1],
      ['Ich nehme den Stop raus oder kaufe nach', 3],
    ],
  },
  {
    id: 'q8',
    topic: 'gewinne',
    text: 'Denk an deine letzten Gewinner. Wie oft warst du vor dem Ziel draußen?',
    options: [
      ['Meistens', 2],
      ['Selten', 0],
      ['Fast immer', 3],
      ['Manchmal', 1],
    ],
  },
  {
    id: 'q9',
    topic: 'menge',
    text: 'Dein Trade-Limit für heute ist erreicht, dann kommt noch ein schönes Setup.',
    options: [
      ['Einer geht noch', 2],
      ['Ich mache weiter, solange es läuft', 3],
      ['Ich habe schon Feierabend', 0],
      ['Ich nehme ihn nur in der Demo mit', 1],
    ],
  },
  {
    id: 'q10',
    topic: 'regeln',
    text: 'Vor dem Einstieg fehlt ein Punkt auf deiner Checkliste.',
    options: [
      ['Ich lasse ihn meistens aus', 1],
      ['Kein Trade', 0],
      ['Ich nehme ihn mit kleinerer Größe', 2],
      ['Ich steige ein, der Rest passt ja', 3],
    ],
  },
];

let traderTypeState = null;
let traderTypeRemote = true;
let traderTypeSyncError = false;
/* Laufender Test: { step, answers }. Das alte Ergebnis bleibt bis zum Ende stehen. */
let traderTypeRun = null;

/* ---------------- Auswertung ---------------- */

function traderTypeLevel(points) {
  if (points >= 5) return 'stark';
  if (points === 4) return 'deutlich';
  if (points >= 2) return 'leicht';
  return 'kaum';
}

/* null, solange nicht jede Frage gueltig beantwortet ist. */
function traderTypeResult(answers) {
  const totals = Object.fromEntries(Object.keys(TRADER_TYPE_TOPICS).map(topic => [topic, 0]));
  for (const question of TRADER_TYPE_QUESTIONS) {
    const option = question.options[answers?.[question.id]];
    if (!option) return null;
    totals[question.topic] += option[1];
  }
  const order = Object.keys(totals);
  const traps = order
    .map(topic => ({ topic, points: totals[topic], level: traderTypeLevel(totals[topic]) }))
    .sort((a, b) => b.points - a.points || order.indexOf(a.topic) - order.indexOf(b.topic))
    .slice(0, 3)
    .map(entry => ({ ...entry, ...TRADER_TYPE_TOPICS[entry.topic] }));
  const lead = traps[0].points > 2 ? traps[0] : TRADER_TYPE_CALM;
  return { type: lead.type, about: lead.about, traps };
}

/* ---------------- Speichern ---------------- */

function traderTypeNormalize(raw) {
  const at = Number(raw?.at) || 0;
  if (!at || !traderTypeResult(raw.answers)) return { at: 0, answers: {} };
  return {
    at,
    answers: Object.fromEntries(
      TRADER_TYPE_QUESTIONS.map(question => [question.id, Number(raw.answers[question.id])]),
    ),
  };
}

function traderTypeCurrent() {
  if (!traderTypeState) {
    try {
      traderTypeState = traderTypeNormalize(
        JSON.parse(chrovaReadStorage(TRADER_TYPE_KEY) || 'null'),
      );
    } catch (error) {
      traderTypeState = traderTypeNormalize(null);
    }
  }
  return traderTypeState;
}

async function traderTypeSaveRemote() {
  if (!sb || !currentUser || !traderTypeRemote) return;
  const userId = currentUser.id;
  const { error } = await sb.from('trading_tools').upsert(
    {
      user_id: userId,
      trader_type: traderTypeCurrent(),
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id' },
  );
  if (currentUser?.id !== userId) return;
  traderTypeNoteError(error);
  renderTraderType();
}

function traderTypeNoteError(error) {
  traderTypeSyncError = false;
  if (!error) return;
  if (isMissingSchemaError(error)) traderTypeRemote = false;
  else {
    console.error(error);
    traderTypeSyncError = true;
  }
}

/* Eigene Abfrage statt einer Spalte mehr in loadRiskTools(): fehlt trader_type
   noch, darf das den Abgleich von Rechner und Checkliste nicht abschalten. */
async function loadTraderType() {
  traderTypeRemote = true;
  traderTypeSyncError = false;
  if (!sb || !currentUser) return;
  const userId = currentUser.id;
  const { data, error } = await chrovaOwnRows(
    sb.from('trading_tools').select('user_id,trader_type'),
  ).maybeSingle();
  if (currentUser?.id !== userId) return;
  if (error) return traderTypeNoteError(error);
  const remote = traderTypeNormalize(data?.trader_type);
  const local = traderTypeCurrent();
  if (remote.at > local.at) {
    traderTypeState = remote;
    chrovaWriteStorage(TRADER_TYPE_KEY, JSON.stringify(remote));
  } else if (local.at > remote.at) await traderTypeSaveRemote();
}

function traderTypeResetMemory() {
  traderTypeState = null;
  traderTypeRemote = true;
  traderTypeSyncError = false;
  traderTypeRun = null;
}

/* ---------------- Ablauf ---------------- */

function traderTypeStart() {
  traderTypeRun = { step: 0, answers: {} };
  renderTraderType(true);
}

function traderTypeAnswer(index) {
  if (!traderTypeRun) return;
  const question = TRADER_TYPE_QUESTIONS[traderTypeRun.step];
  if (!question.options[index]) return;
  traderTypeRun.answers[question.id] = index;
  if (traderTypeRun.step < TRADER_TYPE_QUESTIONS.length - 1) traderTypeRun.step += 1;
  else {
    traderTypeState = { at: Date.now(), answers: traderTypeRun.answers };
    traderTypeRun = null;
    chrovaWriteStorage(TRADER_TYPE_KEY, JSON.stringify(traderTypeState));
    traderTypeSaveRemote();
  }
  renderTraderType(true);
}

function traderTypeBack() {
  if (!traderTypeRun) return;
  if (traderTypeRun.step) traderTypeRun.step -= 1;
  else traderTypeRun = null;
  renderTraderType(true);
}

/* ---------------- Zeichnen ---------------- */

function traderTypeQuestionHtml() {
  const { step, answers } = traderTypeRun;
  const question = TRADER_TYPE_QUESTIONS[step];
  const total = TRADER_TYPE_QUESTIONS.length;
  return `<div class="tt-progress" aria-hidden="true"><i style="width:${(step / total) * 100}%"></i></div>
    <p class="rt-hint">Frage ${step + 1} von ${total}</p>
    <h2 tabindex="-1" data-tt-focus>${question.text}</h2>
    <div class="tt-options">${question.options
      .map(
        ([text], index) =>
          `<button type="button" class="tt-option" aria-pressed="${
            answers[question.id] === index
          }" onclick="traderTypeAnswer(${index})">${text}</button>`,
      )
      .join('')}</div>
    <div class="rt-actions"><button class="btn" type="button" onclick="traderTypeBack()">${
      step ? 'Zurück' : 'Abbrechen'
    }</button></div>`;
}

function traderTypeResultHtml(result, at) {
  const date = new Intl.DateTimeFormat('de-DE', { dateStyle: 'medium' }).format(new Date(at));
  const note = traderTypeSyncError
    ? ' Gerade nur auf diesem Gerät gespeichert.'
    : traderTypeRemote
      ? ''
      : ' Gespeichert auf diesem Gerät.' +
        (currentProfile?.is_admin
          ? ' Für alle Geräte fehlt noch die Migration 20261223_trader_type.sql.'
          : '');
  return `<div><div class="eyebrow">Dein Trader-Typ</div>
      <h2 tabindex="-1" data-tt-focus>${result.type}</h2></div>
    <p class="tt-about">${result.about}</p>
    <h3>Deine drei größten Fallen und was dagegen hilft</h3>
    <ol class="tt-traps">${result.traps
      .map(
        trap => `<li><div class="tt-trap-head"><b>${trap.trap}</b><span class="tt-level is-${trap.level}">${trap.level}</span></div>
          <p>${trap.why}</p><p class="tt-rule"><b>Gegenregel:</b> ${trap.rule}</p></li>`,
      )
      .join('')}</ol>
    <p class="rt-hint">Selbsteinschätzung vom ${date}, kein psychologischer Test. Nur du siehst dein Ergebnis.${note}</p>
    <div class="rt-actions"><button class="btn" type="button" onclick="traderTypeStart()">Test wiederholen</button></div>`;
}

function traderTypeHtml() {
  if (traderTypeRun) return traderTypeQuestionHtml();
  const { at, answers } = traderTypeCurrent();
  const result = at ? traderTypeResult(answers) : null;
  if (result) return traderTypeResultHtml(result, at);
  return `<div><div class="eyebrow">Trader-Typ-Test</div>
      <h2 tabindex="-1" data-tt-focus>Welcher Trader-Typ bist du?</h2></div>
    <p class="tt-about">Zehn kurze Fragen, etwa zwei Minuten. Danach siehst du deinen Typ, deine drei größten Fallen und zu jeder eine Gegenregel.</p>
    <div class="rt-actions"><button class="btn primary" type="button" onclick="traderTypeStart()">Test starten</button></div>`;
}

/* Die Karte steht auf der Trading-Seite und auf Trader DNA. Letztere ist fuer
   Anfaenger im Lernpfad noch zu, der Test soll aber fuer jeden offen sein. */
function renderTraderType(moveFocus = false) {
  $$('[data-tt-root]').forEach(root => {
    root.innerHTML = traderTypeHtml();
    if (!moveFocus || !root.closest('.page.active')) return;
    root.querySelector('[data-tt-focus]')?.focus({ preventScroll: true });
    root.scrollIntoView({ block: 'nearest' });
  });
}

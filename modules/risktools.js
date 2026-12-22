/* Risiko-Rechner, Pre-Trade-Checkliste und Tilt-Bremse.
   Ein Stand pro Konto: sofort in localStorage, dazu die Tabelle trading_tools.
   Fehlt die Migration, laeuft alles weiter ueber den Browser-Speicher.
   Die Tilt-Bremse liest nur das Journal (trades) und sperrt nie. */

const RISK_TOOLS_KEY = 'chrova-trading-tools';
const RISK_TOOLS_TABLE = 'trading_tools';
/* Abschnitt im Speicher -> Spalte in der Tabelle */
const RISK_TOOLS_COLUMNS = { calc: 'risk_calc', checklist: 'checklist', tilt: 'tilt' };

/* Punktwerte in US-Dollar je Kontrakt. Alle vier Index-Futures haben 0,25 Punkte je Tick. */
const RISK_INSTRUMENTS = {
  MNQ: { label: 'MNQ', pointValue: 2, tickSize: 0.25 },
  NQ: { label: 'NQ', pointValue: 20, tickSize: 0.25 },
  MES: { label: 'MES', pointValue: 5, tickSize: 0.25 },
  ES: { label: 'ES', pointValue: 50, tickSize: 0.25 },
};
const RISK_STEPS = ['1', '0.1', '0.01', '0.001', '0.0001'];

const PRETRADE_MAX_ITEMS = 10;
const PRETRADE_DEFAULT_ITEMS = [
  { id: 'kontext', text: 'Kontext und Trend sind klar' },
  { id: 'news', text: 'News-Termine gecheckt' },
  { id: 'risiko', text: 'Stop und Risiko stehen fest' },
  { id: 'kopf', text: 'Ruhiger Kopf, kein FOMO' },
  { id: 'setup', text: 'Setup entspricht meinen Regeln' },
];

const TILT_DEFAULT_THRESHOLD = 2;
const TILT_DEFAULT_PAUSE = 15;

let riskToolsState = null;
let riskToolsRemote = true;
let riskToolsSyncError = false;
let riskToolsDirty = new Set();
let riskToolsSaveTimer = null;
let riskToolsPauseTimer = null;
let riskToolsEditing = false;

/* ---------------- Rechnen (reine Funktionen) ---------------- */

function riskNumber(value) {
  const number = Number(value);
  return value !== '' && value !== null && Number.isFinite(number) && number > 0 ? number : 0;
}

/* Immer abrunden, auf ganze Schritte (Futures: 1). Der kleine Aufschlag faengt nur
   Rundungsfehler der Kommazahlen ab, z. B. 0,3 / 0,1 = 2,9999999999999996. */
function riskFloorUnits(budget, perUnit, step = 1) {
  if (!(budget > 0) || !(perUnit > 0) || !(step > 0)) return 0;
  const decimals = (String(step).split('.')[1] || '').length;
  const steps = Math.floor(budget / (perUnit * step) + 1e-9);
  return Number((steps * step).toFixed(decimals));
}

/* Liefert entweder ok: false mit Grund oder das fertige Ergebnis in Kontowaehrung.
   journalUsd ist das heutige Ergebnis aus dem Journal in US-Dollar. */
function riskCompute(calc, journalUsd = 0) {
  const preset = RISK_INSTRUMENTS[calc.instrument] || null;
  const balance = riskNumber(calc.balance);
  const fx = riskNumber(calc.fx);
  const euro = calc.currency === 'EUR';
  const fail = reason => ({ ok: false, reason });

  if (calc.mode === 'percent') {
    if (!balance) return fail('Kontogröße eintragen.');
    if (!riskNumber(calc.percent)) return fail('Risiko in Prozent eintragen.');
    if (riskNumber(calc.percent) > 100) return fail('Mehr als 100 % Risiko geht nicht.');
  } else if (!riskNumber(calc.amount)) return fail('Risikobetrag eintragen.');

  const pointValue = preset ? preset.pointValue : riskNumber(calc.pointValue);
  if (!pointValue) return fail('Punktwert eintragen.');
  const tickSize = preset ? preset.tickSize : riskNumber(calc.tickSize);
  if (calc.unit === 'ticks' && !tickSize) return fail('Tick-Größe eintragen.');
  const stop = riskNumber(calc.stop);
  if (!stop) return fail('Stop-Loss eintragen.');
  /* Die Presets zahlen in Dollar. Ohne Kurs waere das Euro-Ergebnis still falsch. */
  if (preset && euro && !fx) return fail('Für ein Euro-Konto den EUR/USD-Kurs eintragen.');

  const budget =
    calc.mode === 'percent' ? (balance * riskNumber(calc.percent)) / 100 : riskNumber(calc.amount);
  const stopPoints = calc.unit === 'ticks' ? stop * tickSize : stop;
  const perUnit = (stopPoints * pointValue) / (preset && euro ? fx : 1);
  const units = riskFloorUnits(budget, perUnit, preset ? 1 : riskNumber(calc.step) || 1);
  const risk = units * perUnit;
  const result = {
    ok: true,
    units,
    isFuture: Boolean(preset),
    budget,
    perUnit,
    stopPoints,
    risk,
    riskPercent: balance ? (risk / balance) * 100 : null,
    targets: [1, 2, 3].map(r => ({ r, points: stopPoints * r, amount: risk * r })),
    limit: null,
  };

  const dailyLimit = riskNumber(calc.dailyLimit);
  if (dailyLimit && risk > 0) {
    const journal = euro ? (fx ? journalUsd / fx : null) : journalUsd;
    const lostToday = journal !== null && journal < 0 ? -journal : 0;
    const left = Math.max(0, dailyLimit - lostToday);
    const count = amount => Math.floor(amount / risk + 1e-9);
    result.limit = {
      full: count(dailyLimit),
      lostToday,
      left: count(left),
      /* Geht die Rechnung genau auf, erreicht der letzte Verlust das Limit. */
      hitsLimit: count(left) > 0 && Math.abs(count(left) * risk - left) < 0.005,
    };
  }
  return result;
}

function tiltTradeResult(trade) {
  if (trade.result) return trade.result;
  const pnl = Number(trade.pnl_usd) || 0;
  return pnl > 0 ? 'win' : pnl < 0 ? 'loss' : 'breakeven';
}

/* Verluste in Folge am Ende des Tages, in der Reihenfolge der Eintraege.
   Offene Plaene zaehlen nicht, Gewinner und Break-even beenden die Serie. */
function tiltLossStreak(list, dayKey) {
  const day = (list || [])
    .filter(trade => trade.trade_date === dayKey && tiltTradeResult(trade) !== 'open')
    .map((trade, index) => ({ trade, index, time: Date.parse(trade.created_at || '') || 0 }))
    .sort((a, b) => a.time - b.time || a.index - b.index);
  let streak = 0;
  while (streak < day.length) {
    if (tiltTradeResult(day[day.length - 1 - streak].trade) !== 'loss') break;
    streak += 1;
  }
  return { streak, lastId: streak ? String(day[day.length - 1].trade.id ?? '') : '' };
}

/* mode: off, warn, pause, over (Pause vorbei), done (Tag beendet).
   Eine Antwort gilt nur fuer genau diese Serie. Der naechste Verlust fragt neu. */
function tiltState(list, tilt, dayKey, now = Date.now()) {
  const threshold = tiltClamp(tilt?.threshold, 1, 10, TILT_DEFAULT_THRESHOLD);
  const { streak, lastId } = tiltLossStreak(list, dayKey);
  const sig = `${dayKey}:${streak}:${lastId}`;
  const base = { streak, threshold, sig, until: 0 };
  if (!streak || streak < threshold) return { ...base, mode: 'off' };
  const ack = tilt?.ack?.sig === sig ? tilt.ack : null;
  if (!ack) return { ...base, mode: 'warn' };
  if (ack.kind === 'done') return { ...base, mode: 'done' };
  if (ack.kind === 'pause') {
    const until = Number(ack.until) || 0;
    return { ...base, until, mode: until > now ? 'pause' : 'over' };
  }
  return { ...base, mode: 'off' };
}

function tiltClamp(value, min, max, fallback) {
  const number = Math.round(Number(value));
  if (!Number.isFinite(number) || number < min) return fallback;
  return Math.min(max, number);
}

/* ---------------- Stand pro Konto ---------------- */

function riskToolsDay() {
  return tradeDateKey();
}

function riskCalcDefaults() {
  const settings = typeof tradingSettings !== 'undefined' ? tradingSettings : {};
  const value = Number(settings.contract_value) || 2;
  const preset = Object.keys(RISK_INSTRUMENTS).find(
    key => RISK_INSTRUMENTS[key].pointValue === value,
  );
  return {
    at: 0,
    currency: 'USD',
    balance: String(settings.account_balance ?? 10000),
    mode: 'percent',
    percent: String(settings.default_risk_percent ?? 0.25),
    amount: '',
    stop: '',
    unit: 'points',
    instrument: preset || 'custom',
    pointValue: preset ? '1' : String(value),
    tickSize: '',
    step: '1',
    fx: '',
    dailyLimit: '',
  };
}

function riskToolsNormalize(raw) {
  const source = raw && typeof raw === 'object' ? raw : {};
  const part = key => (source[key] && typeof source[key] === 'object' ? source[key] : {});
  const at = section => Number(section.at) || 0;

  const calcRaw = part('calc');
  const calc = riskCalcDefaults();
  if (at(calcRaw)) {
    const allowed = {
      currency: ['USD', 'EUR'],
      mode: ['percent', 'amount'],
      unit: ['points', 'ticks'],
      instrument: [...Object.keys(RISK_INSTRUMENTS), 'custom'],
      step: RISK_STEPS,
    };
    Object.keys(calc).forEach(key => {
      if (key === 'at' || calcRaw[key] === undefined || calcRaw[key] === null) return;
      const value = String(calcRaw[key]);
      if (allowed[key]) {
        if (allowed[key].includes(value)) calc[key] = value;
      } else if (value === '' || Number.isFinite(Number(value))) calc[key] = value.slice(0, 20);
    });
    calc.at = at(calcRaw);
  }

  const listRaw = part('checklist');
  const items = (Array.isArray(listRaw.items) ? listRaw.items : PRETRADE_DEFAULT_ITEMS)
    .filter(item => item && item.id)
    .slice(0, PRETRADE_MAX_ITEMS)
    .map(item => ({ id: String(item.id), text: String(item.text ?? '').slice(0, 120) }));
  const checklist = {
    at: at(listRaw),
    items,
    day: String(listRaw.day || ''),
    done: (Array.isArray(listRaw.done) ? listRaw.done : []).map(String),
  };

  const tiltRaw = part('tilt');
  const ack = tiltRaw.ack && typeof tiltRaw.ack === 'object' ? tiltRaw.ack : null;
  const tilt = {
    at: at(tiltRaw),
    threshold: tiltClamp(tiltRaw.threshold, 1, 10, TILT_DEFAULT_THRESHOLD),
    pause: tiltClamp(tiltRaw.pause, 1, 240, TILT_DEFAULT_PAUSE),
    ack: ack
      ? { sig: String(ack.sig || ''), kind: String(ack.kind || ''), until: Number(ack.until) || 0 }
      : null,
  };
  return { calc, checklist, tilt };
}

function riskToolsReadLocal() {
  try {
    return riskToolsNormalize(JSON.parse(chrovaReadStorage(RISK_TOOLS_KEY) || 'null'));
  } catch (error) {
    return riskToolsNormalize(null);
  }
}

function riskToolsCurrent() {
  if (!riskToolsState) riskToolsState = riskToolsReadLocal();
  /* Unberuehrter Rechner folgt weiter den Cockpit-Einstellungen. */
  if (!riskToolsState.calc.at) riskToolsState.calc = riskCalcDefaults();
  return riskToolsState;
}

function riskToolsWriteLocal() {
  chrovaWriteStorage(RISK_TOOLS_KEY, JSON.stringify(riskToolsState));
}

function riskToolsUpdate(section, patch) {
  const state = riskToolsCurrent();
  state[section] = { ...state[section], ...patch, at: Date.now() };
  riskToolsWriteLocal();
  riskToolsDirty.add(section);
  riskToolsQueueSave();
}

function riskToolsQueueSave() {
  if (riskToolsSaveTimer) clearTimeout(riskToolsSaveTimer);
  riskToolsSaveTimer = setTimeout(() => {
    riskToolsSaveTimer = null;
    riskToolsSaveRemote();
  }, 500);
}

/* Schreibt nur die geaenderten Spalten, damit zwei Geraete sich nicht
   gegenseitig die anderen Abschnitte ueberschreiben. */
async function riskToolsSaveRemote() {
  if (!sb || !currentUser || !riskToolsRemote || !riskToolsDirty.size) return;
  const userId = currentUser.id;
  const sections = [...riskToolsDirty];
  riskToolsDirty.clear();
  const payload = { user_id: userId, updated_at: new Date().toISOString() };
  sections.forEach(section => {
    payload[RISK_TOOLS_COLUMNS[section]] = riskToolsCurrent()[section];
  });
  const { error } = await sb.from(RISK_TOOLS_TABLE).upsert(payload, { onConflict: 'user_id' });
  if (currentUser?.id !== userId) return;
  riskToolsSyncError = false;
  if (error) {
    if (isMissingSchemaError(error)) riskToolsRemote = false;
    else {
      console.error(error);
      riskToolsSyncError = true;
      sections.forEach(section => riskToolsDirty.add(section));
    }
  }
  renderRiskToolsSync();
}

/* Pro Abschnitt gewinnt der neuere Stand. Ein Fehler hier darf loadAll() nicht
   abbrechen: das Journal ist wichtiger als der Rechner. */
async function loadRiskTools() {
  riskToolsRemote = true;
  riskToolsSyncError = false;
  if (!sb || !currentUser) return;
  const userId = currentUser.id;
  const { data, error } = await chrovaOwnRows(
    sb.from(RISK_TOOLS_TABLE).select('user_id,risk_calc,checklist,tilt'),
  ).maybeSingle();
  if (currentUser?.id !== userId) return;
  if (error) {
    if (isMissingSchemaError(error)) riskToolsRemote = false;
    else {
      console.error(error);
      riskToolsSyncError = true;
    }
    return;
  }
  const local = riskToolsCurrent();
  const remote = riskToolsNormalize({
    calc: data?.risk_calc,
    checklist: data?.checklist,
    tilt: data?.tilt,
  });
  Object.keys(RISK_TOOLS_COLUMNS).forEach(section => {
    if (remote[section].at > local[section].at) local[section] = remote[section];
    else if (local[section].at > remote[section].at) riskToolsDirty.add(section);
  });
  riskToolsWriteLocal();
  if (riskToolsDirty.size) riskToolsQueueSave();
}

function riskToolsResetMemory() {
  riskToolsState = null;
  riskToolsRemote = true;
  riskToolsSyncError = false;
  riskToolsDirty = new Set();
  riskToolsEditing = false;
  if (riskToolsSaveTimer) clearTimeout(riskToolsSaveTimer);
  if (riskToolsPauseTimer) clearInterval(riskToolsPauseTimer);
  riskToolsSaveTimer = null;
  riskToolsPauseTimer = null;
}

/* ---------------- Rechner zeichnen ---------------- */

function riskMoney(value, currency) {
  return Number(value).toLocaleString('de-DE', { style: 'currency', currency });
}

function riskJournalToday() {
  const key = riskToolsDay();
  return trades
    .filter(trade => trade.trade_date === key && tiltTradeResult(trade) !== 'open')
    .reduce((sum, trade) => sum + (Number(trade.pnl_usd) || 0), 0);
}

function riskInput(field, label, extra = '') {
  return `<label class="rt-field" data-rt-wrap="${field}"><span data-rt-label="${field}">${label}</span>
    <input data-rt-field="${field}" type="number" inputmode="decimal" min="0" step="any" ${extra} /></label>`;
}

function riskSwitch(field, label, options) {
  return `<div class="rt-switch" role="group" aria-label="${label}">${options
    .map(
      ([value, text]) =>
        `<button type="button" data-rt-switch="${field}" data-rt-value="${value}">${text}</button>`,
    )
    .join('')}</div>`;
}

function riskInstrumentSelect() {
  return `<label class="rt-field"><span>Instrument</span><select data-rt-field="instrument">
      ${Object.entries(RISK_INSTRUMENTS)
        .map(
          ([id, item]) => `<option value="${id}">${item.label} · ${item.pointValue} $/Pkt</option>`,
        )
        .join('')}
      <option value="custom">Eigener Punktwert</option>
    </select></label>`;
}

function riskCalcHtml(compact) {
  const stop = `<div class="rt-pair">${riskInput('stop', 'Stop-Loss', 'placeholder="z. B. 20"')}
      ${riskSwitch('unit', 'Einheit für den Stop', [
        ['points', 'Punkte'],
        ['ticks', 'Ticks'],
      ])}</div>`;
  if (compact)
    return `<div class="rt-fields">${riskInstrumentSelect()}${stop}</div>
      <div class="rt-output" data-rt-output="compact" aria-live="polite"></div>`;
  return `<div class="rt-fields">
      <div class="rt-pair">${riskInput('balance', 'Kontogröße')}
        ${riskSwitch('currency', 'Kontowährung', [
          ['USD', '$'],
          ['EUR', '€'],
        ])}</div>
      <div class="rt-pair">${riskInput('percent', 'Risiko pro Trade', 'max="100"')}
        ${riskInput('amount', 'Risiko pro Trade')}
        ${riskSwitch('mode', 'Risiko in Prozent oder als Betrag', [
          ['percent', '%'],
          ['amount', 'Betrag'],
        ])}</div>
      ${riskInstrumentSelect()}
      ${stop}
      ${riskInput('pointValue', 'Punktwert')}
      ${riskInput('tickSize', 'Tick-Größe in Punkten', 'placeholder="z. B. 0,01"')}
      <label class="rt-field" data-rt-wrap="step"><span>Kleinste Stückelung</span>
        <select data-rt-field="step">${RISK_STEPS.map(
          step => `<option value="${step}">${step.replace('.', ',')}</option>`,
        ).join('')}</select></label>
      ${riskInput('fx', 'EUR/USD-Kurs (1 € in $)', 'placeholder="aktuellen Kurs eintragen"')}
      ${riskInput('dailyLimit', 'Tages-Verlustlimit (Prop-Firm)', 'placeholder="optional"')}
    </div>
    <p class="rt-hint" data-rt-wrap="customHint">Punktwert: was 1 Punkt Bewegung je Einheit in deiner
      Kontowährung wert ist. Bei Aktien und Krypto meist 1. Bei Forex den Stop in Pips eintragen und
      den Pip-Wert je Lot, dazu die Stückelung 0,01.</p>
    <div class="rt-output" data-rt-output="full" aria-live="polite"></div>
    <p class="rt-hint">Ohne Gebühren und Slippage. Gerechnet wird immer abgerundet.</p>`;
}

function riskOutputHtml(calc, compact) {
  const result = riskCompute(calc, riskJournalToday());
  if (!result.ok) return `<p class="rt-empty">${escapeHtml(result.reason)}</p>`;
  const cash = value => riskMoney(value, calc.currency);
  const number = value => formatTradeNumber(value, 6);
  const one = result.isFuture ? 'Kontrakt' : 'Stück';
  const many = result.isFuture ? 'Kontrakte' : 'Stück';
  if (!result.units) {
    const smallest = result.isFuture ? 1 : riskNumber(calc.step) || 1;
    return `<div class="rt-result is-zero"><strong>0 ${many}</strong>
      <span>Stop zu weit für dein Risiko – nicht handeln.</span></div>
      <p class="rt-hint">${number(smallest)} ${one} riskiert ${cash(
        result.perUnit * smallest,
      )}, erlaubt sind ${cash(result.budget)}.</p>`;
  }
  const percent =
    result.riskPercent === null ? '' : ` · ${formatTradeNumber(result.riskPercent, 2)} %`;
  const head = `<div class="rt-result"><strong>${number(result.units)} ${
    result.units === 1 ? one : many
  }</strong><span>Tatsächliches Risiko <b>${cash(result.risk)}${percent}</b></span></div>`;
  if (compact) return head;
  return `${head}
    <div class="rt-targets">${result.targets
      .map(
        target => `<div><small>${target.r}R</small><b>+${cash(target.amount)}</b>
          <span>${number(target.points)} Punkte</span></div>`,
      )
      .join('')}</div>
    <p class="rt-hint">Je ${one} ${cash(result.perUnit)} Risiko, Budget ${cash(result.budget)}.</p>
    ${riskLimitHtml(result.limit, cash)}`;
}

function riskLimitHtml(limit, cash) {
  if (!limit) return '';
  const word = count => (count === 1 ? 'Verlusttrade' : 'Verlusttrades');
  const today = limit.lostToday
    ? `Heute laut Journal −${cash(limit.lostToday)}. Ohne diesen Verlust wären es ${limit.full}.`
    : 'Mit diesem Risiko, bis dein Tages-Verlustlimit erreicht ist.';
  const edge = limit.hitsLimit
    ? ' Der letzte davon trifft das Limit genau, das zählt bei manchen Firmen schon als Verstoß.'
    : '';
  return `<div class="rt-limit${limit.left ? '' : ' is-zero'}">
      <strong>${limit.left}</strong><div><b>${word(limit.left)} heute maximal</b>
      <span>${today}${edge}</span></div></div>`;
}

/* Felder bleiben beim Tippen stehen, nur Werte, Sichtbarkeit und Ergebnis ziehen nach. */
function riskSyncCalc() {
  const { calc } = riskToolsCurrent();
  const custom = calc.instrument === 'custom';
  const sign = calc.currency === 'EUR' ? '€' : '$';
  const visible = {
    percent: calc.mode === 'percent',
    amount: calc.mode === 'amount',
    pointValue: custom,
    tickSize: custom && calc.unit === 'ticks',
    step: custom,
    customHint: custom,
    fx: calc.currency === 'EUR' && !custom,
  };
  const labels = {
    percent: 'Risiko pro Trade in %',
    amount: `Risiko pro Trade in ${sign}`,
    balance: `Kontogröße in ${sign}`,
    pointValue: `Punktwert in ${sign}`,
    dailyLimit: `Tages-Verlustlimit in ${sign} (Prop-Firm)`,
  };
  $$('[data-rt-calc]').forEach(root => {
    root.querySelectorAll('[data-rt-field]').forEach(input => {
      if (input !== document.activeElement) input.value = calc[input.dataset.rtField];
    });
    root.querySelectorAll('[data-rt-wrap]').forEach(node => {
      const key = node.dataset.rtWrap;
      if (key in visible) node.classList.toggle('hide', !visible[key]);
    });
    root.querySelectorAll('[data-rt-label]').forEach(node => {
      if (labels[node.dataset.rtLabel]) node.textContent = labels[node.dataset.rtLabel];
    });
    root.querySelectorAll('[data-rt-switch]').forEach(button => {
      const on = calc[button.dataset.rtSwitch] === button.dataset.rtValue;
      button.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    root.querySelectorAll('[data-rt-output]').forEach(node => {
      node.innerHTML = riskOutputHtml(calc, node.dataset.rtOutput === 'compact');
    });
  });
}

function renderRiskCalc() {
  $$('[data-rt-calc]').forEach(root => {
    if (!root.querySelector('[data-rt-output]'))
      root.innerHTML = riskCalcHtml(root.dataset.rtCalc === 'compact');
  });
  riskSyncCalc();
}

/* ---------------- Checkliste ---------------- */

/* Haken gelten nur fuer heute: morgen startet die Liste von selbst leer. */
function pretradeDone(checklist = riskToolsCurrent().checklist) {
  return new Set(checklist.day === riskToolsDay() ? checklist.done : []);
}

function pretradeToggle(id, on) {
  const done = pretradeDone();
  if (on) done.add(id);
  else done.delete(id);
  riskToolsUpdate('checklist', { day: riskToolsDay(), done: [...done] });
  renderPretrade();
}

function pretradeReset() {
  riskToolsUpdate('checklist', { day: riskToolsDay(), done: [] });
  renderPretrade();
}

function pretradeEdit(on) {
  if (!on) {
    const items = riskToolsCurrent()
      .checklist.items.map(item => ({ ...item, text: item.text.trim() }))
      .filter(item => item.text);
    riskToolsUpdate('checklist', { items });
  }
  riskToolsEditing = on;
  renderPretrade();
}

function pretradeSetText(id, text) {
  const items = riskToolsCurrent().checklist.items.map(item =>
    item.id === id ? { ...item, text: text.slice(0, 120) } : item,
  );
  riskToolsUpdate('checklist', { items });
}

function pretradeAdd() {
  const { items } = riskToolsCurrent().checklist;
  if (items.length >= PRETRADE_MAX_ITEMS) return;
  const id = `p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  riskToolsUpdate('checklist', { items: [...items, { id, text: '' }] });
  renderPretrade();
  $(`[data-rt-item="${id}"]`)?.focus();
}

function pretradeRemove(id) {
  const { items } = riskToolsCurrent().checklist;
  riskToolsUpdate('checklist', { items: items.filter(item => item.id !== id) });
  renderPretrade();
}

function pretradeRestoreDefaults() {
  if (!confirm('Deine Punkte durch die fünf Standard-Punkte ersetzen?')) return;
  riskToolsUpdate('checklist', {
    items: PRETRADE_DEFAULT_ITEMS.map(item => ({ ...item })),
    done: [],
  });
  renderPretrade();
}

function pretradeHtml(compact) {
  const { checklist, tilt } = riskToolsCurrent();
  if (riskToolsEditing && !compact)
    return `<div class="rt-edit">${checklist.items
      .map(
        item => `<div class="rt-edit-row">
          <input type="text" maxlength="120" value="${escapeHtml(item.text)}" placeholder="Neuer Punkt"
            aria-label="Text des Punkts" data-rt-item="${escapeHtml(item.id)}" />
          <button type="button" class="btn" data-rt-remove="${escapeHtml(item.id)}"
            aria-label="Punkt entfernen">✕</button></div>`,
      )
      .join('')}</div>
      <div class="rt-actions">
        <button type="button" class="btn" data-rt-action="add" ${
          checklist.items.length >= PRETRADE_MAX_ITEMS ? 'disabled' : ''
        }>+ Punkt</button>
        <button type="button" class="btn" data-rt-action="defaults">Standard-Punkte</button>
        <button type="button" class="btn primary" data-rt-action="edit-done">Fertig</button>
      </div>
      <div class="rt-fields rt-tilt-settings">
        <label class="rt-field"><span>Tilt-Hinweis ab Verlusten in Folge</span>
          <input type="number" inputmode="numeric" min="1" max="10" step="1" value="${tilt.threshold}"
            data-rt-tilt="threshold" /></label>
        <label class="rt-field"><span>Pause in Minuten</span>
          <input type="number" inputmode="numeric" min="1" max="240" step="1" value="${tilt.pause}"
            data-rt-tilt="pause" /></label>
      </div>`;

  const items = checklist.items.filter(item => item.text.trim());
  const done = pretradeDone(checklist);
  const open = items.filter(item => !done.has(item.id)).length;
  const status = !items.length
    ? 'Noch keine Punkte. Über „Anpassen“ legst du welche an.'
    : open
      ? `Noch ${open} ${open === 1 ? 'Punkt' : 'Punkte'} offen`
      : 'Alles abgehakt. Jetzt nur noch sauber ausführen.';
  return `<div class="rt-checks">${items
    .map(
      item => `<label class="rt-check"><input type="checkbox" data-rt-check="${escapeHtml(item.id)}"
        ${done.has(item.id) ? 'checked' : ''} /><span>${escapeHtml(item.text)}</span></label>`,
    )
    .join('')}</div>
    <div class="rt-check-foot"><span class="rt-status${
      items.length && !open ? ' is-ready' : ''
    }" role="status">${status}</span>
      <div class="rt-actions">
        ${compact ? '' : '<button type="button" class="btn" data-rt-action="edit">Anpassen</button>'}
        <button type="button" class="btn" data-rt-action="reset">Zurücksetzen</button>
      </div></div>`;
}

function renderPretrade() {
  const focused = document.activeElement;
  const focusId = focused?.dataset?.rtCheck;
  const focusRoot = focusId ? focused.closest('[data-rt-checklist]') : null;
  $$('[data-rt-checklist]').forEach(root => {
    root.innerHTML = pretradeHtml(root.dataset.rtChecklist === 'compact');
  });
  /* Nach dem Abhaken bleibt der Tastatur-Fokus auf demselben Punkt. */
  if (focusRoot)
    [...focusRoot.querySelectorAll('[data-rt-check]')]
      .find(input => input.dataset.rtCheck === focusId)
      ?.focus({ preventScroll: true });
}

/* ---------------- Tilt-Bremse ---------------- */

function tiltNow() {
  return tiltState(trades, riskToolsCurrent().tilt, riskToolsDay());
}

function tiltAnswer(kind) {
  const { tilt } = riskToolsCurrent();
  const ack =
    kind === 'undo'
      ? null
      : {
          sig: tiltNow().sig,
          kind,
          until: kind === 'pause' ? Date.now() + tilt.pause * 60000 : 0,
        };
  riskToolsUpdate('tilt', { ack });
  renderTilt();
}

function tiltClock(until, now = Date.now()) {
  const seconds = Math.max(0, Math.ceil((until - now) / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

function tiltHtml(state) {
  if (state.mode === 'off') return '';
  const button = (kind, text, primary) =>
    `<button type="button" class="btn${primary ? ' primary' : ''}" data-rt-tilt-answer="${kind}">${text}</button>`;
  const { pause } = riskToolsCurrent().tilt;
  /* Hat der eigene Tagesplan schon Schluss gesagt, darf der Hinweis nicht zur
     Pause raten, als ginge es danach weiter. */
  const day = getTodayTradingState();
  const planOver = day.stopLimitReached || day.lossLimitReached;
  const title = state.streak === 1 ? 'Ein Verlust heute.' : `${state.streak} Verluste in Folge.`;
  const views = {
    warn: {
      title: `${title} Kurz durchatmen.`,
      text: planOver
        ? 'Dein Tageslimit aus dem Cockpit ist erreicht. Der beste nächste Schritt ist, für heute aufzuhören.'
        : 'Verluste gehören dazu. Der nächste Trade soll aus deinem Plan kommen, nicht aus dem Wunsch, etwas zurückzuholen.',
      actions:
        button('done', 'Tag beenden', planOver) +
        button('pause', `${pause} Min Pause`, !planOver) +
        button('ok', 'Verstanden', false),
    },
    pause: {
      title: `Pause läuft: <span data-rt-countdown>${tiltClock(state.until)}</span>`,
      text: 'Steh kurz auf, trink etwas und lass den Chart Chart sein.',
      actions: button('done', 'Tag beenden', false) + button('undo', 'Pause abbrechen', false),
    },
    over: {
      title: 'Pause vorbei.',
      text: planOver
        ? 'Dein Tageslimit aus dem Cockpit bleibt erreicht. Morgen ist ein neuer Tag.'
        : 'Geh die Checkliste neu durch. Wenn ein Punkt nicht passt, ist Aufhören auch eine gute Entscheidung.',
      actions: button('done', 'Tag beenden', planOver) + button('ok', 'Verstanden', !planOver),
    },
    done: {
      title: 'Tag beendet. Gute Entscheidung.',
      text: 'Für heute ist Schluss. Die Auswertung läuft dir nicht davon.',
      actions: button('undo', 'Rückgängig', false),
    },
  };
  const view = views[state.mode];
  return `<div class="rt-tilt is-${state.mode}">
      <div><b>${view.title}</b><p>${view.text}</p></div>
      <div class="rt-actions">${view.actions}</div></div>`;
}

function renderTilt() {
  const state = tiltNow();
  $$('[data-rt-tilt-slot]').forEach(root => {
    root.innerHTML = tiltHtml(state);
  });
  if (riskToolsPauseTimer) clearInterval(riskToolsPauseTimer);
  riskToolsPauseTimer = null;
  if (state.mode !== 'pause') return;
  riskToolsPauseTimer = setInterval(() => {
    if (Date.now() >= state.until) return renderTilt();
    $$('[data-rt-countdown]').forEach(node => {
      node.textContent = tiltClock(state.until);
    });
  }, 1000);
}

/* ---------------- Zusammen ---------------- */

function renderRiskToolsSync() {
  const text = !riskToolsRemote
    ? 'Gespeichert auf diesem Gerät.' +
      (currentProfile?.is_admin
        ? ' Für alle Geräte fehlt noch die Migration 20261222_trading_tools.sql.'
        : '')
    : riskToolsSyncError
      ? 'Gerade nur auf diesem Gerät gespeichert. Der Abgleich klappt beim nächsten Laden wieder.'
      : '';
  $$('[data-rt-sync]').forEach(node => {
    node.textContent = text;
    node.classList.toggle('hide', !text);
  });
}

function renderRiskTools() {
  renderTilt();
  renderRiskCalc();
  /* Offene Bearbeitung nicht unter den Fingern neu zeichnen. */
  if (!riskToolsEditing) renderPretrade();
  renderRiskToolsSync();
}

document.addEventListener('input', event => {
  const data = event.target?.dataset;
  if (!data) return;
  if (data.rtField) {
    riskToolsUpdate('calc', { [data.rtField]: event.target.value });
    riskSyncCalc();
  } else if (data.rtItem) pretradeSetText(data.rtItem, event.target.value);
});

document.addEventListener('change', event => {
  const data = event.target?.dataset;
  if (!data) return;
  if (data.rtCheck) pretradeToggle(data.rtCheck, event.target.checked);
  else if (data.rtTilt) {
    const limits = {
      threshold: [1, 10, TILT_DEFAULT_THRESHOLD],
      pause: [1, 240, TILT_DEFAULT_PAUSE],
    };
    const value = tiltClamp(event.target.value, ...limits[data.rtTilt]);
    event.target.value = String(value);
    riskToolsUpdate('tilt', { [data.rtTilt]: value });
    renderTilt();
  }
});

document.addEventListener('click', event => {
  const button = event.target?.closest?.(
    '[data-rt-switch],[data-rt-action],[data-rt-remove],[data-rt-tilt-answer]',
  );
  if (!button) return;
  const data = button.dataset;
  if (data.rtSwitch) {
    riskToolsUpdate('calc', { [data.rtSwitch]: data.rtValue });
    riskSyncCalc();
  } else if (data.rtRemove) pretradeRemove(data.rtRemove);
  else if (data.rtTiltAnswer) tiltAnswer(data.rtTiltAnswer);
  else if (data.rtAction === 'add') pretradeAdd();
  else if (data.rtAction === 'defaults') pretradeRestoreDefaults();
  else if (data.rtAction === 'edit') pretradeEdit(true);
  else if (data.rtAction === 'edit-done') pretradeEdit(false);
  else if (data.rtAction === 'reset') pretradeReset();
});

/* App ueber Nacht offen: Haken und Hinweis gehoeren zum neuen Tag. */
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && currentUser && currentProfile) renderRiskTools();
});

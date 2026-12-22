let editingTradeId = null;
let tradePlanBreak = false;
let tradingV2Ready = true;
let tradingCockpitReady = true;
let tradingSettings = {};

const DEFAULT_TRADING_SETTINGS = {
  account_balance: 10000,
  default_risk_percent: 0.25,
  /* MNQ: 2 $ pro Indexpunkt. NQ 20, MES 5, ES 50. */
  contract_value: 2,
  daily_loss_limit_r: 2,
  max_trades_per_day: 2,
  max_stops_per_day: 2,
};

/* Sessions fuer den Nasdaq-Future. Asia ist eine echte Option, alte Werte
   wie London haengt setTradeSession bei Bedarf weiter an. */
const TRADE_SESSIONS = ['US-Cash', 'Pre-Market', 'Asia', 'Andere'];

/* Drei getrennte Tracks. neutral und leer zaehlen bei Tom, damit Altdaten
   die 2-Stop-Sperre nicht verlieren. Neue Trades schreiben tom, fabio
   oder intentio explizit. */
const TRADE_METHODS = ['tom', 'fabio', 'intentio'];
const INTENTIO_MAX_TRADES = 2;

/* Futures gibt es nur in ganzen Kontrakten. 0 heisst: Stop zu weit fuer dein
   Risiko -- dann nicht handeln, statt aufzurunden. */
function wholeContracts(riskAmount, distance, pointValue) {
  const risk = Number(riskAmount) || 0;
  const dist = Number(distance) || 0;
  const value = Number(pointValue) || 0;
  if (risk <= 0 || dist <= 0 || value <= 0) return 0;
  return Math.floor(risk / (dist * value) + 1e-9);
}

function setTradeSession(value) {
  const select = $('#tSession');
  if (!select) return;
  const wanted = value || TRADE_SESSIONS[0];
  if (![...select.options].some(option => option.value === wanted)) {
    const option = document.createElement('option');
    option.value = wanted;
    option.textContent = wanted;
    select.appendChild(option);
  }
  select.value = wanted;
}

function tradeTrack(trade) {
  const method = String(trade?.method || '').toLowerCase();
  if (method === 'fabio' || method === 'intentio' || method === 'tom') return method;
  return 'tom';
}

function readTradeMethod() {
  const value = String($('#tMethod')?.value || 'tom').toLowerCase();
  return TRADE_METHODS.includes(value) ? value : 'tom';
}

function setTradeMethod(value) {
  const select = $('#tMethod');
  if (!select) return;
  const method = tradeTrack({ method: value });
  select.value = TRADE_METHODS.includes(method) ? method : 'tom';
}

/* NYSE-Feiertage 2026/2027, an denen der Kassenhandel zu ist.
   Fruehschluss (Black Friday, Heiligabend als halber Tag) zaehlt nicht. */
function usMarketHoliday(date = new Date()) {
  const holidays = {
    '2026-01-01': 'Neujahr',
    '2026-01-19': 'Martin Luther King Day',
    '2026-02-16': 'Presidents Day',
    '2026-04-03': 'Karfreitag',
    '2026-05-25': 'Memorial Day',
    '2026-06-19': 'Juneteenth',
    '2026-07-03': 'Independence Day',
    '2026-09-07': 'Labor Day',
    '2026-11-26': 'Thanksgiving',
    '2026-12-25': 'Weihnachten',
    '2027-01-01': 'Neujahr',
    '2027-01-18': 'Martin Luther King Day',
    '2027-02-15': 'Presidents Day',
    '2027-03-26': 'Karfreitag',
    '2027-05-31': 'Memorial Day',
    '2027-06-18': 'Juneteenth',
    '2027-07-05': 'Independence Day',
    '2027-09-06': 'Labor Day',
    '2027-11-25': 'Thanksgiving',
    '2027-12-24': 'Weihnachten',
  };
  return holidays[tradeDateKey(date)] || '';
}

function intentioEventDay(event) {
  if (typeof newsTagKey === 'function') {
    const key = newsTagKey(event?.date);
    if (key) return key;
  }
  const match = String(event?.date || '').match(/^(\d{4}-\d{2}-\d{2})/);
  return match ? match[1] : '';
}

/* Freitag plus High-Impact-USD aus dem vorhandenen News-Feed.
   Ohne events-Argument liest die Funktion newsEvents. */
function intentioFridayHasNews(date = new Date(), events) {
  if (date.getDay() !== 5) return false;
  const list = Array.isArray(events)
    ? events
    : typeof newsEvents !== 'undefined' && Array.isArray(newsEvents)
      ? newsEvents
      : [];
  const key = tradeDateKey(date);
  return list.some(event => {
    const country = String(event?.country || 'USD').toUpperCase();
    const impact = String(event?.impact || 'high').toLowerCase();
    if (country !== 'USD') return false;
    if (impact !== 'high') return false;
    return intentioEventDay(event) === key;
  });
}

const INTENTIO_GATE_KEY = 'chrova-intentio-gate';

function intentioGateToggles() {
  try {
    const raw = JSON.parse(
      (typeof chrovaReadStorage === 'function'
        ? chrovaReadStorage(INTENTIO_GATE_KEY)
        : localStorage.getItem(INTENTIO_GATE_KEY)) || '{}',
    );
    if (raw.day !== tradeDateKey()) return { vixLow: false, driftFlat: false };
    return { vixLow: Boolean(raw.vixLow), driftFlat: Boolean(raw.driftFlat) };
  } catch (error) {
    return { vixLow: false, driftFlat: false };
  }
}

function saveIntentioGateToggles(toggles) {
  try {
    const payload = JSON.stringify({
      day: tradeDateKey(),
      vixLow: Boolean(toggles?.vixLow),
      driftFlat: Boolean(toggles?.driftFlat),
    });
    if (typeof chrovaWriteStorage === 'function') chrovaWriteStorage(INTENTIO_GATE_KEY, payload);
    else localStorage.setItem(INTENTIO_GATE_KEY, payload);
  } catch (error) {
    /* ohne Speicher gilt der Toggle nur bis zum naechsten Render */
  }
}

function intentioDayGate(date = new Date(), toggles = null, events) {
  const flags = toggles || { vixLow: false, driftFlat: false };
  const reasons = [];
  const holiday = usMarketHoliday(date);
  if (holiday) reasons.push(`US-Bankfeiertag (${holiday})`);
  const fridayNews = intentioFridayHasNews(date, events);
  if (fridayNews) reasons.push('Freitag mit High-Impact-News');
  if (flags.vixLow) reasons.push('VIX unter 13');
  if (flags.driftFlat) reasons.push('Net Drift flach');
  return { noTrade: reasons.length > 0, reasons, holiday, fridayNews };
}

function intentioFormDate() {
  const value = $('#tDate')?.value;
  if (value && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [year, month, day] = value.split('-').map(Number);
    return new Date(year, month - 1, day);
  }
  return new Date();
}

function isMissingIntentioColumn(error) {
  const message = `${error?.code || ''} ${error?.message || ''} ${error?.details || ''}`;
  return /42703|PGRST204/i.test(message) && /method|max_stops_per_day|intentio/i.test(message);
}

/* Mindestzahl an Vorkommen, bevor die Cockpit-Kachel einen "haeufigsten
   Regelbruch" ausruft. Darunter waere es Rauschen mit Ueberschrift. */
const COCKPIT_MIN_TOP_BREAK = 5;

/* Deine 5 Regeln (Regelwerk v2, Tom/Counter). Wenige, selbst gewaehlte Regeln
   statt der alten ICT-Checkliste. Hart sperrt nur Regel 4 (2-Stop-Sperre in
   openTrade), die anderen sind ein Spiegel. Gleicher Wortlaut wie HOME_GATE_RULES. */
const TRADE_CHECKS = [
  { key: 'context', label: 'Kontext, Stop und Ziel stehen vor dem Einstieg' },
  { key: 'my_setup', label: 'Nur mein Setup: Counter am Rand, im Trend nur Pullback' },
  { key: 'stop_fixed', label: 'Stop wird nie verschoben' },
  { key: 'stops_limit', label: 'Nach 2 Stops ist Schluss' },
  { key: 'same_size', label: 'Gleiche Größe für jeden Trade' },
];

function tradeDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function isMissingTradingV2Columns(error) {
  const message = String(error?.message || '');
  return (
    error?.code === '42703' ||
    error?.code === 'PGRST204' ||
    (/result|followed_plan|setup_tags|mistakes|learning|before_image_path|after_image_path/.test(
      message,
    ) &&
      /column|schema cache|does not exist/i.test(message))
  );
}

function isMissingTradingCockpitSchema(error) {
  const message =
    `${error?.code || ''} ${error?.message || ''} ${error?.details || ''}`.toLowerCase();
  return (
    /42p01|42703|pgrst204|pgrst205/.test(message) ||
    (/trading_settings|pre_trade_checklist|rule_score|position_size|execution_score/.test(
      message,
    ) &&
      /column|schema cache|does not exist|not find/i.test(message))
  );
}

async function loadTrades() {
  const [tradeResult, schemaResult, cockpitResult, settingsResult] = await Promise.all([
    (typeof chrovaOwnRows === 'function'
      ? chrovaOwnRows(sb.from('trades').select('*'))
      : sb.from('trades').select('*')
    ).order('trade_date', { ascending: false }),
    sb
      .from('trades')
      .select(
        'id,result,followed_plan,setup_tags,mistakes,learning,before_image_path,after_image_path',
      )
      .limit(1),
    sb
      .from('trades')
      .select(
        'id,pre_trade_checklist,rule_score,rule_breaks,account_balance_snapshot,risk_percent,contract_value,position_size,emotion_after,execution_score',
      )
      .limit(1),
    (typeof chrovaOwnRows === 'function'
      ? chrovaOwnRows(sb.from('trading_settings').select('*'))
      : sb.from('trading_settings').select('*')
    ).maybeSingle(),
  ]);
  if (tradeResult.error) throw tradeResult.error;
  trades = tradeResult.data || [];

  if (schemaResult.error) {
    if (!isMissingTradingV2Columns(schemaResult.error)) throw schemaResult.error;
    tradingV2Ready = false;
  } else tradingV2Ready = true;

  const cockpitMissing = cockpitResult.error && isMissingTradingCockpitSchema(cockpitResult.error);
  const settingsMissing =
    settingsResult.error && isMissingTradingCockpitSchema(settingsResult.error);
  if (cockpitResult.error && !cockpitMissing) throw cockpitResult.error;
  if (settingsResult.error && !settingsMissing) throw settingsResult.error;
  tradingCockpitReady = !cockpitMissing && !settingsMissing;
  tradingSettings = {
    ...DEFAULT_TRADING_SETTINGS,
    ...(tradingCockpitReady && settingsResult.data ? settingsResult.data : {}),
  };
}

function deriveTradeResult(pnl) {
  const value = Number(pnl) || 0;
  return value > 0 ? 'win' : value < 0 ? 'loss' : 'breakeven';
}

function tradeResultLabel(result, pnl) {
  const value = result || deriveTradeResult(pnl);
  return { win: 'Win', loss: 'Loss', breakeven: 'Break-even', open: 'Offen' }[value] || 'Offen';
}

function hasTradeChecklist(trade) {
  return Boolean(trade?.pre_trade_checklist && Object.keys(trade.pre_trade_checklist).length);
}

function readTradeChecklist() {
  return Object.fromEntries(
    TRADE_CHECKS.map(item => [item.key, Boolean($(`[data-trade-check="${item.key}"]`)?.checked)]),
  );
}

function tradeRuleScore(checklist) {
  const completed = TRADE_CHECKS.filter(item => checklist?.[item.key]).length;
  return Math.round((completed / TRADE_CHECKS.length) * 100);
}

function tradeRuleBreaks(checklist) {
  return TRADE_CHECKS.filter(item => !checklist?.[item.key]).map(item => item.label);
}

function applyTradeChecklist(checklist = {}) {
  TRADE_CHECKS.forEach(item => {
    const input = $(`[data-trade-check="${item.key}"]`);
    if (input) input.checked = Boolean(checklist[item.key]);
  });
}

function formatTradeNumber(value, maxDigits = 6) {
  if (!Number.isFinite(Number(value))) return '–';
  return Number(value).toLocaleString('de-DE', { maximumFractionDigits: maxDigits });
}

/* method 'tom' (Standard) zaehlt Tom plus Altdaten ohne Methode.
   fabio und intentio haben eigene Taschen und loesen Toms 2-Stop-Sperre nicht aus.
   Intentio: hoechstens 2 Trades, Schluss nach 1 Gewinner oder 2 Verlierern. */
function getTodayTradingState(method = 'tom') {
  const track = method === 'fabio' || method === 'intentio' ? method : 'tom';
  const todayTrades = trades.filter(
    trade => trade.trade_date === tradeDateKey() && tradeTrack(trade) === track,
  );
  const todayR = todayTrades.reduce((sum, trade) => sum + (Number(trade.r_multiple) || 0), 0);
  const maxTrades = Number(tradingSettings.max_trades_per_day) || 2;
  const lossLimit = Number(tradingSettings.daily_loss_limit_r) || 2;
  /* Die harte Grenze zaehlt Stops, nicht Trades: 2 Stops = der Tag ist vorbei.
     Nur fuer Tom. Intentio hat eine eigene Grenze. */
  const maxStops = Number(tradingSettings.max_stops_per_day) || 2;
  const stopsToday = todayTrades.filter(
    trade => (trade.result || deriveTradeResult(trade.pnl_usd)) === 'loss',
  ).length;
  const winsToday = todayTrades.filter(
    trade => (trade.result || deriveTradeResult(trade.pnl_usd)) === 'win',
  ).length;
  const intentioMax = 2;
  const intentioWinLock = track === 'intentio' && winsToday >= 1;
  const intentioLossLock = track === 'intentio' && stopsToday >= 2;
  const intentioCountLock = track === 'intentio' && todayTrades.length >= intentioMax;
  return {
    todayTrades,
    todayR,
    maxTrades,
    lossLimit,
    maxStops,
    stopsToday,
    winsToday,
    method: track,
    stopLimitReached: track === 'tom' && stopsToday >= maxStops,
    tradeLimitReached:
      track === 'intentio' ? todayTrades.length >= intentioMax : todayTrades.length >= maxTrades,
    lossLimitReached: todayR <= -lossLimit,
    intentioLocked: intentioWinLock || intentioLossLock || intentioCountLock,
    intentioWinLock,
    intentioLossLock,
    intentioCountLock,
  };
}

function resetTradePreview(type) {
  const preview = $(`#t${type}Preview`);
  const label = $(`#t${type}Label`);
  preview.src = '';
  preview.classList.add('hide');
  label.textContent = `${type === 'Before' ? 'Vorher' : 'Nachher'}-Screenshot auswählen`;
}

async function setStoredTradePreview(type, path) {
  resetTradePreview(type);
  if (!path) return;
  const url = await signedUrl(path);
  const preview = $(`#t${type}Preview`);
  if (url) {
    preview.src = url;
    preview.classList.remove('hide');
  }
  $(`#t${type}Label`).textContent = 'Bild gespeichert - zum Ersetzen klicken';
}

function previewTradeFile(type, file) {
  if (!file) return resetTradePreview(type);
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    alert('Bitte nur JPG, PNG oder WebP verwenden.');
    $(`#t${type}Image`).value = '';
    return;
  }
  if (file.size > 8 * 1024 * 1024) {
    alert('Das Bild darf maximal 8 MB groß sein.');
    $(`#t${type}Image`).value = '';
    return;
  }
  const preview = $(`#t${type}Preview`);
  preview.src = URL.createObjectURL(file);
  preview.classList.remove('hide');
  $(`#t${type}Label`).textContent = file.name;
}

$('#tBeforeImage')?.addEventListener('change', event =>
  previewTradeFile('Before', event.target.files[0]),
);
$('#tAfterImage')?.addEventListener('change', event =>
  previewTradeFile('After', event.target.files[0]),
);

function updateExecutionScoreLabel() {
  const value = Number($('#tExecutionScore')?.value) || 7;
  if ($('#tExecutionScoreValue')) $('#tExecutionScoreValue').textContent = `${value}/10`;
}

function applyTradeMethodChrome(method) {
  const form = $('#tradeForm');
  form?.classList.remove('is-method-tom', 'is-method-fabio', 'is-method-intentio');
  form?.classList.add(`is-method-${method}`);
  const note = $('#tradeTrackNote');
  const tomRules = $('#tradeTomRules');
  const tomDay = method === 'tom';
  tomRules?.classList.toggle('hide', !tomDay);
  note?.classList.toggle('hide', tomDay);
  if (!note || tomDay) return;
  note.textContent =
    method === 'intentio'
      ? 'Intentio hat eigene Tagesregeln: höchstens 2 Trades, Schluss nach 1 Gewinner oder 2 Verlierern. Toms 5 Regeln und die 2-Stop-Sperre gelten hier nicht.'
      : 'Fabio bleibt bei seinen eigenen Regeln. Toms Checkliste und die 2-Stop-Sperre greifen hier nicht.';
}

function updateTradeCockpit() {
  const balance = Number($('#tAccountBalance')?.value) || 0;
  const riskPercent = Number($('#tRiskPercent')?.value) || 0;
  const contractValue = Number($('#tContractValue')?.value) || 0;
  const entryRaw = $('#tEntry')?.value ?? '';
  const stopRaw = $('#tStop')?.value ?? '';
  const targetRaw = $('#tTp')?.value ?? '';
  const entry = entryRaw !== '' ? Number(entryRaw) : Number.NaN;
  const stop = stopRaw !== '' ? Number(stopRaw) : Number.NaN;
  const target = targetRaw !== '' ? Number(targetRaw) : Number.NaN;
  const riskAmount = balance > 0 && riskPercent > 0 ? (balance * riskPercent) / 100 : 0;
  const distance = Number.isFinite(entry) && Number.isFinite(stop) ? Math.abs(entry - stop) : 0;
  const positionSize = wholeContracts(riskAmount, distance, contractValue);
  const realRisk = positionSize * distance * contractValue;
  const stopTooWide = riskAmount > 0 && distance > 0 && contractValue > 0 && positionSize === 0;
  const rewardDistance =
    Number.isFinite(entry) && Number.isFinite(target) ? Math.abs(target - entry) : 0;
  const plannedR = distance > 0 && rewardDistance > 0 ? rewardDistance / distance : 0;

  if ($('#tRisk')) $('#tRisk').value = riskAmount ? riskAmount.toFixed(2) : '';
  if ($('#tPositionSize')) $('#tPositionSize').value = positionSize ? String(positionSize) : '';
  if ($('#tradeRiskAmount'))
    $('#tradeRiskAmount').textContent = riskAmount ? money(riskAmount) : '$0.00';
  if ($('#tradeStopDistance'))
    $('#tradeStopDistance').textContent = distance ? formatTradeNumber(distance) : '–';
  if ($('#tradePositionSize'))
    $('#tradePositionSize').textContent = positionSize
      ? `${positionSize} Kontrakt${positionSize === 1 ? '' : 'e'} (echtes Risiko ${money(realRisk)})`
      : stopTooWide
        ? '0 – Stop zu weit'
        : '–';
  if ($('#tradePlannedR'))
    $('#tradePlannedR').textContent = plannedR ? `${plannedR.toFixed(2)}R` : '–';

  const method = readTradeMethod();
  applyTradeMethodChrome(method);
  const checklist = readTradeChecklist();
  const usesTomRules = method === 'tom';
  const score = usesTomRules ? tradeRuleScore(checklist) : 100;
  const missing = usesTomRules
    ? TRADE_CHECKS.length - TRADE_CHECKS.filter(item => checklist[item.key]).length
    : 0;
  const dayState = getTodayTradingState(method);
  const intentioGate =
    method === 'intentio'
      ? intentioDayGate(intentioFormDate(), intentioGateToggles())
      : { noTrade: false, reasons: [] };
  const intentioBlocked =
    method === 'intentio' && (dayState.intentioLocked || intentioGate.noTrade);
  const blockedByDay =
    !editingTradeId &&
    (method === 'intentio'
      ? intentioBlocked
      : method === 'fabio'
        ? dayState.tradeLimitReached || dayState.lossLimitReached
        : dayState.stopLimitReached || dayState.tradeLimitReached || dayState.lossLimitReached);
  const riskValid = riskAmount > 0 && distance > 0 && contractValue > 0 && positionSize > 0;
  const allowed = score === 100 && riskValid && !blockedByDay;
  const gate = $('#tradeGate');

  if ($('#tRuleScore')) $('#tRuleScore').textContent = usesTomRules ? `${score}%` : '–';
  if ($('#tradeChecklistProgress')) $('#tradeChecklistProgress').style.width = `${score}%`;
  if (gate) {
    gate.classList.toggle('allowed', allowed);
    gate.classList.toggle('blocked', !allowed);
    $('#tradeGateTitle').textContent = allowed
      ? method === 'intentio'
        ? 'Intentio-Tag ist offen'
        : method === 'fabio'
          ? 'Fabio: Risiko steht'
          : 'Alle 5 Regeln erfüllt'
      : method === 'intentio'
        ? 'Intentio heute zu'
        : 'Noch nicht freigegeben';
    let reason = usesTomRules
      ? 'Deine Regeln stehen. Jetzt nur noch sauber ausführen.'
      : method === 'intentio'
        ? 'Höchstens zwei Trades. Schluss nach einem Gewinner oder zwei Verlierern.'
        : 'Fabio bleibt bei seinen eigenen Regeln.';
    if (method === 'intentio' && intentioGate.noTrade)
      reason = `No-Trading-Day: ${intentioGate.reasons.join(', ')}.`;
    else if (method === 'intentio' && dayState.intentioWinLock)
      reason = 'Schluss nach dem Gewinner. Das ist die Intentio-Regel.';
    else if (method === 'intentio' && dayState.intentioLossLock)
      reason = 'Zwei Verlierer. Für Intentio ist heute Schluss.';
    else if (method === 'intentio' && dayState.intentioCountLock)
      reason = 'Zwei Intentio-Trades sind das Tageslimit.';
    else if (blockedByDay)
      reason = dayState.stopLimitReached
        ? 'Heute ist Schluss. Das war dein Plan.'
        : dayState.lossLimitReached
          ? 'Dein Tagesverlust-Limit ist erreicht.'
          : 'Dein maximales Trade-Limit für heute ist erreicht.';
    else if (stopTooWide) reason = 'Stop zu weit für dein Risiko – nicht handeln.';
    else if (missing) reason = `Noch ${missing} Regel${missing === 1 ? '' : 'n'} offen.`;
    else if (!riskValid) reason = 'Entry, Stop und Risikodaten vollständig eingeben.';
    $('#tradeGateCopy').textContent = reason;
  }
  if ($('#tradeSubmitHint'))
    $('#tradeSubmitHint').textContent = allowed
      ? method === 'tom'
        ? 'Freigegebener A-Plan.'
        : 'Risiko steht. Die Methode bleibt bei ihren eigenen Regeln.'
      : blockedByDay && (dayState.stopLimitReached || intentioBlocked)
        ? 'Speichern geht nur noch als Planbruch – ehrlich dokumentiert.'
        : 'Du kannst den Trade trotzdem speichern - Chrova dokumentiert den Regelverstoß ehrlich.';
  const hasPnl = $('#tPnl')?.value !== '';
  if ($('#tradeSubmitLabel'))
    $('#tradeSubmitLabel').textContent = editingTradeId
      ? 'Änderungen speichern'
      : hasPnl
        ? 'Trade dokumentieren'
        : 'Trade-Plan speichern';
}

async function openTrade(id = null) {
  if (!tradingV2Ready)
    return alert('Bitte zuerst die Trading-Journal-v2-Migration in Supabase ausführen.');
  if (!tradingCockpitReady)
    return alert('Bitte zuerst die Trading-Cockpit-Migration in Supabase ausführen.');
  /* 2-Stop-Sperre nur fuer Tom. Intentio wird im Formular gesperrt, sobald
     die Methode gewaehlt ist, und beim Speichern als Planbruch bestaetigt. */
  tradePlanBreak = false;
  if (!id) {
    const dayState = getTodayTradingState('tom');
    if (dayState.stopLimitReached) {
      const ok = confirm(
        `Heute ist Schluss. Das war dein Plan.\n\n${dayState.stopsToday} von ${dayState.maxStops} Stops sind erreicht. ` +
          'Willst du den Trade trotzdem als Planbruch dokumentieren?',
      );
      if (!ok) return;
      tradePlanBreak = true;
    }
  }
  const form = $('#tradeForm');
  form.reset();
  editingTradeId = id;
  $('#tDate').value = tradeDateKey();
  if ($('#tFundedPhase') && typeof fundedTradeOptionsHtml === 'function')
    $('#tFundedPhase').innerHTML = fundedTradeOptionsHtml();
  $('#tradeModalTitle').textContent = id ? 'Trade bearbeiten' : 'Trade planen';
  resetTradePreview('Before');
  resetTradePreview('After');
  applyTradeChecklist({ stops_limit: !getTodayTradingState().stopLimitReached });
  $('#tAccountBalance').value = tradingSettings.account_balance;
  $('#tRiskPercent').value = tradingSettings.default_risk_percent;
  $('#tContractValue').value = tradingSettings.contract_value;
  setTradeMethod('tom');
  setTradeSession('US-Cash');
  $('#tExecutionScore').value = 7;
  $('#tEmotion').value = 'Ruhig';
  $('#tEmotionAfter').value = 'Ruhig';

  if (id) {
    const trade = trades.find(item => item.id === id);
    if (!trade) return alert('Trade nicht gefunden.');
    $('#tDate').value = trade.trade_date || tradeDateKey();
    if ($('#tFundedPhase') && typeof fundedTradeOptionsHtml === 'function')
      $('#tFundedPhase').innerHTML = fundedTradeOptionsHtml(trade.funded_phase_id);
    $('#tMarket').value = trade.market || '';
    $('#tDirection').value = trade.direction || 'Long';
    setTradeMethod(trade.method);
    setTradeSession(trade.session);
    $('#tSetup').value = trade.setup || '';
    $('#tTags').value = (trade.setup_tags || []).join(', ');
    $('#tPnl').value = trade.result === 'open' ? '' : (trade.pnl_usd ?? '');
    $('#tR').value = trade.result === 'open' ? '' : (trade.r_multiple ?? '');
    $('#tResult').value =
      trade.result === 'open' ? 'auto' : trade.result || deriveTradeResult(trade.pnl_usd);
    $('#tEmotion').value = trade.emotion || 'Ruhig';
    $('#tEmotionAfter').value = trade.emotion_after || 'Ruhig';
    $('#tExecutionScore').value = trade.execution_score || 7;
    $('#tFollowedPlan').checked = Boolean(trade.followed_plan);
    $('#tAccountBalance').value = trade.account_balance_snapshot || tradingSettings.account_balance;
    $('#tRiskPercent').value = trade.risk_percent || tradingSettings.default_risk_percent;
    $('#tContractValue').value = trade.contract_value || tradingSettings.contract_value;
    $('#tEntry').value = trade.entry_price ?? '';
    $('#tStop').value = trade.stop_loss ?? '';
    $('#tTp').value = trade.take_profit ?? '';
    $('#tNotes').value = trade.notes || '';
    $('#tMistakes').value = trade.mistakes || '';
    $('#tLearning').value = trade.learning || '';
    applyTradeChecklist(trade.pre_trade_checklist || {});
    await Promise.all([
      setStoredTradePreview('Before', trade.before_image_path),
      setStoredTradePreview('After', trade.after_image_path),
    ]);
  }
  updateExecutionScoreLabel();
  updateTradeCockpit();
  $('#tradeModal').classList.add('open');
}

function closeTrade() {
  $('#tradeModal').classList.remove('open');
  editingTradeId = null;
}

['tAccountBalance', 'tRiskPercent', 'tContractValue', 'tEntry', 'tStop', 'tTp', 'tPnl'].forEach(
  id => {
    $(`#${id}`)?.addEventListener('input', updateTradeCockpit);
  },
);
$('#tMethod')?.addEventListener('change', updateTradeCockpit);
$('#tDate')?.addEventListener('change', updateTradeCockpit);
$$('.trade-precheck').forEach(input => input.addEventListener('change', updateTradeCockpit));
$('#tExecutionScore')?.addEventListener('input', updateExecutionScoreLabel);

$('#tradingSettingsForm')?.addEventListener('submit', async event => {
  event.preventDefault();
  if (!tradingCockpitReady)
    return alert('Bitte zuerst die Trading-Cockpit-Migration in Supabase ausführen.');
  const button = $('#saveTradingSettingsBtn');
  const payload = {
    user_id: currentUser.id,
    account_balance: Number($('#tradeAccountBalance').value) || 0,
    default_risk_percent: Number($('#tradeDefaultRisk').value) || 0.25,
    contract_value: Number($('#tradeDefaultContract').value) || 2,
    daily_loss_limit_r: Number($('#tradeDailyLossLimit').value) || 2,
    max_trades_per_day: Number($('#tradeMaxTrades').value) || 2,
    max_stops_per_day: Number($('#tradeMaxStops').value) || 2,
    updated_at: new Date().toISOString(),
  };
  button.disabled = true;
  button.textContent = 'Wird gespeichert…';
  let { error } = await sb.from('trading_settings').upsert(payload, { onConflict: 'user_id' });
  if (error && isMissingIntentioColumn(error)) {
    const fallback = { ...payload };
    delete fallback.max_stops_per_day;
    const second = await sb.from('trading_settings').upsert(fallback, { onConflict: 'user_id' });
    button.disabled = false;
    button.textContent = 'Cockpit speichern';
    if (second.error) return alert(second.error.message);
    tradingSettings = { ...tradingSettings, ...fallback };
    renderTrading();
    return alert(
      'Cockpit gespeichert. „Stops pro Tag“ braucht noch die Migration supabase/migrations/20261211_intentio_sprint1.sql.',
    );
  }
  button.disabled = false;
  button.textContent = 'Cockpit speichern';
  if (error) return alert(error.message);
  tradingSettings = { ...tradingSettings, ...payload };
  renderTrading();
});

$('#tradeForm').onsubmit = async event => {
  event.preventDefault();
  if (!tradingV2Ready)
    return alert('Bitte zuerst die Trading-Journal-v2-Migration in Supabase ausführen.');
  if (!tradingCockpitReady)
    return alert('Bitte zuerst die Trading-Cockpit-Migration in Supabase ausführen.');

  const existing = editingTradeId ? trades.find(item => item.id === editingTradeId) : null;
  const beforeFile = $('#tBeforeImage').files[0];
  const afterFile = $('#tAfterImage').files[0];
  const uploaded = [];
  const method = readTradeMethod();
  if (!editingTradeId && method === 'intentio') {
    const gateInfo = intentioDayGate(intentioFormDate(), intentioGateToggles());
    const intentioState = getTodayTradingState('intentio');
    if ((gateInfo.noTrade || intentioState.intentioLocked) && !tradePlanBreak) {
      const why = gateInfo.noTrade
        ? `No-Trading-Day: ${gateInfo.reasons.join(', ')}.`
        : intentioState.intentioWinLock
          ? 'Nach einem Gewinner ist für Intentio Schluss.'
          : intentioState.intentioLossLock
            ? 'Nach zwei Verlierern ist für Intentio Schluss.'
            : 'Zwei Intentio-Trades sind das Tageslimit.';
      const ok = confirm(`${why}\n\nWillst du den Trade trotzdem als Planbruch dokumentieren?`);
      if (!ok) return;
      tradePlanBreak = true;
    }
  }

  try {
    const [beforePath, afterPath] = await Promise.all([
      beforeFile
        ? uploadMediaToFolder(beforeFile, 'trades/before')
        : Promise.resolve(existing?.before_image_path || null),
      afterFile
        ? uploadMediaToFolder(afterFile, 'trades/after')
        : Promise.resolve(existing?.after_image_path || null),
    ]);
    if (beforeFile && beforePath) uploaded.push(beforePath);
    if (afterFile && afterPath) uploaded.push(afterPath);

    const risk = Number($('#tRisk').value) || 0;
    const hasPnl = $('#tPnl').value !== '';
    const pnl = hasPnl ? Number($('#tPnl').value) || 0 : 0;
    const selectedResult = $('#tResult').value;
    if (!hasPnl && !['auto', 'open'].includes(selectedResult))
      throw new Error('Für Win, Loss oder Break-even bitte zuerst P&L eintragen.');
    const usesTomRules = method === 'tom';
    const checklist = usesTomRules ? readTradeChecklist() : {};
    const score = usesTomRules ? tradeRuleScore(checklist) : 0;
    const tags = [
      ...new Set(
        $('#tTags')
          .value.split(',')
          .map(tag => tag.trim())
          .filter(Boolean)
          .concat(tradePlanBreak ? ['Planbruch'] : []),
      ),
    ];
    const payload = {
      user_id: currentUser.id,
      trade_date: $('#tDate').value,
      market: $('#tMarket').value.trim().toUpperCase(),
      direction: $('#tDirection').value,
      session: $('#tSession').value,
      setup: $('#tSetup').value.trim() || 'Ohne Setup',
      setup_tags: tags,
      risk_usd: risk,
      pnl_usd: pnl,
      r_multiple: hasPnl
        ? $('#tR').value !== ''
          ? Number($('#tR').value)
          : risk
            ? pnl / risk
            : 0
        : 0,
      result:
        selectedResult === 'auto' ? (hasPnl ? deriveTradeResult(pnl) : 'open') : selectedResult,
      emotion: $('#tEmotion').value,
      emotion_after: $('#tEmotionAfter').value,
      execution_score: Number($('#tExecutionScore').value) || 7,
      followed_plan: tradePlanBreak ? false : $('#tFollowedPlan').checked,
      pre_trade_checklist: checklist,
      method,
      rule_score: score,
      rule_breaks: usesTomRules ? tradeRuleBreaks(checklist) : [],
      account_balance_snapshot: Number($('#tAccountBalance').value) || null,
      risk_percent: Number($('#tRiskPercent').value) || null,
      contract_value: Number($('#tContractValue').value) || null,
      position_size: Number($('#tPositionSize').value) || null,
      notes: $('#tNotes').value.trim(),
      mistakes: $('#tMistakes').value.trim(),
      learning: $('#tLearning').value.trim(),
      before_image_path: beforePath,
      after_image_path: afterPath,
      ...(typeof fundedTradePayload === 'function' ? fundedTradePayload() : {}),
      updated_at: new Date().toISOString(),
    };
    if ($('#tEntry').value !== '') payload.entry_price = $('#tEntry').value;
    else payload.entry_price = null;
    if ($('#tStop').value !== '') payload.stop_loss = $('#tStop').value;
    else payload.stop_loss = null;
    if ($('#tTp').value !== '') payload.take_profit = $('#tTp').value;
    else payload.take_profit = null;

    let query = editingTradeId
      ? sb.from('trades').update(payload).eq('id', editingTradeId)
      : sb.from('trades').insert(payload);
    let { error } = await query;
    if (error && isMissingIntentioColumn(error)) {
      const fallback = { ...payload };
      delete fallback.method;
      query = editingTradeId
        ? sb.from('trades').update(fallback).eq('id', editingTradeId)
        : sb.from('trades').insert(fallback);
      const second = await query;
      if (second.error) throw second.error;
      alert(
        'Trade gespeichert. Die Methode fehlt noch in der Datenbank. Bitte supabase/migrations/20261211_intentio_sprint1.sql in Supabase ausführen.',
      );
      error = null;
    }
    if (error) throw error;

    const replaced = [
      beforeFile && existing?.before_image_path,
      afterFile && existing?.after_image_path,
    ].filter(Boolean);
    if (replaced.length) await sb.storage.from('northstar-media').remove(replaced);

    event.target.reset();
    closeTrade();
    await loadAll();
    showPage('trading');
  } catch (error) {
    if (uploaded.length) await sb.storage.from('northstar-media').remove(uploaded);
    alert(error.message);
  }
};

async function deleteTrade(id) {
  if (!confirm('Trade wirklich löschen?')) return;
  const trade = trades.find(item => item.id === id);
  const { error } = await sb.from('trades').delete().eq('id', id);
  if (error) return alert(error.message);
  const paths = [trade?.before_image_path, trade?.after_image_path].filter(Boolean);
  if (paths.length) await sb.storage.from('northstar-media').remove(paths);
  closeTradeDetail();
  await loadAll();
}

function closeTradeDetail() {
  $('#tradeDetailModal').classList.remove('open');
}

async function showTradeDetail(id) {
  const trade = trades.find(item => item.id === id);
  if (!trade) return;
  $('#tradeDetailTitle').textContent = `${trade.market} · ${trade.direction}`;
  $('#tradeDetailContent').innerHTML = '<div class="empty">Trade wird geladen…</div>';
  $('#tradeDetailModal').classList.add('open');

  const [beforeUrl, afterUrl] = await Promise.all([
    signedUrl(trade.before_image_path),
    signedUrl(trade.after_image_path),
  ]);
  const result = trade.result || deriveTradeResult(trade.pnl_usd);
  const tags = (trade.setup_tags || [])
    .map(tag => `<span class="tag">${escapeHtml(tag)}</span>`)
    .join('');
  const chart = (url, label) =>
    url
      ? `<div class="trade-chart"><span>${label}</span><img src="${url}" alt="${label}"></div>`
      : `<div class="trade-chart empty-chart"><span>${label}</span><div>Kein Screenshot</div></div>`;
  const hasChecklist = hasTradeChecklist(trade);
  const ruleScore = hasChecklist ? Number(trade.rule_score) || 0 : null;
  const breaks = hasChecklist ? trade.rule_breaks || [] : [];

  $('#tradeDetailContent').innerHTML = `
    <div class="trade-detail-summary">
      <span class="trade-result result-${result}">${tradeResultLabel(result, trade.pnl_usd)}</span>
      <span class="badge ${String(trade.direction || 'long').toLowerCase()}">${escapeHtml(trade.direction || '–')}</span>
      ${tradeMethodBadge(trade)}
      <span>${escapeHtml(trade.session || '–')}</span>
      <span>${escapeHtml(trade.trade_date || '–')}</span>
      <span class="${Number(trade.pnl_usd) >= 0 ? 'pos' : 'neg'}"><b>${money(trade.pnl_usd)}</b></span>
      <span><b>${(Number(trade.r_multiple) || 0).toFixed(2)}R</b></span>
    </div>
    <div class="trade-rule-status ${trade.followed_plan ? 'followed' : 'broken'}">${trade.followed_plan ? '✓ Nach Plan gehandelt' : '! Nicht nach Plan gehandelt'}</div>
    <div class="trade-cockpit-detail">
      <div><small>Pre-Trade Score</small><b>${ruleScore === null ? 'Altbestand' : `${ruleScore}%`}</b></div>
      <div><small>Risiko</small><b>${money(trade.risk_usd)}</b><span>${trade.risk_percent ? `${formatTradeNumber(trade.risk_percent, 2)}%` : ''}</span></div>
      <div><small>Positionsgröße</small><b>${trade.position_size ? formatTradeNumber(trade.position_size, 8) : '–'}</b></div>
      <div><small>Ausführung</small><b>${trade.execution_score ? `${trade.execution_score}/10` : '–'}</b><span>${escapeHtml(trade.emotion_after || '')}</span></div>
    </div>
    ${breaks.length ? `<div class="trade-break-list"><small>Nicht erfüllte Regeln</small><div>${breaks.map(item => `<span>${escapeHtml(item)}</span>`).join('')}</div></div>` : ''}
    <div class="trade-detail-grid">
      <div class="trade-detail-block"><small>Setup</small><b>${escapeHtml(trade.setup || 'Ohne Setup')}</b><div class="tags">${tags || '<span class="sub">Keine Tags</span>'}</div></div>
      <div class="trade-detail-block"><small>Levels</small><p>Entry: ${escapeHtml(trade.entry_price ?? '–')}<br>Stop: ${escapeHtml(trade.stop_loss ?? '–')}<br>Take Profit: ${escapeHtml(trade.take_profit ?? '–')}</p></div>
    </div>
    <div class="trade-chart-grid">${chart(beforeUrl, 'Chart vorher')}${chart(afterUrl, 'Chart nachher')}</div>
    <div class="trade-review-grid">
      <div class="trade-review-block"><h3>Notizen</h3><p>${escapeHtml(trade.notes || 'Keine Notizen')}</p></div>
      <div class="trade-review-block mistake"><h3>Fehler</h3><p>${escapeHtml(trade.mistakes || 'Keine Fehler notiert')}</p></div>
      <div class="trade-review-block learning"><h3>Learning</h3><p>${escapeHtml(trade.learning || 'Noch kein Learning')}</p></div>
    </div>
    <div class="trade-detail-actions"><button class="btn danger" onclick="deleteTrade('${trade.id}')">Trade löschen</button><button class="btn primary" onclick="closeTradeDetail();openTrade('${trade.id}')">Trade bearbeiten</button></div>
  `;
}

function tradeMethodBadge(trade) {
  const method = String(trade?.method || '').toLowerCase();
  if (method !== 'tom' && method !== 'fabio' && method !== 'intentio') return '';
  const label = { tom: 'Tom', fabio: 'Fabio', intentio: 'Intentio' }[method];
  return `<span class="method-badge method-${method}">${label}</span>`;
}

function renderIntentioGate() {
  const card = $('#intentioGate');
  if (!card) return;
  const toggles = intentioGateToggles();
  const gate = intentioDayGate(new Date(), toggles);
  const state = getTodayTradingState('intentio');
  const fridayUnknown =
    new Date().getDay() === 5 && typeof newsStatus !== 'undefined' && newsStatus !== 'ok';
  const locked = gate.noTrade || state.intentioLocked;
  card.classList.toggle('is-locked', locked);
  const pill = $('#intentioGatePill');
  if (pill) {
    pill.textContent = gate.noTrade
      ? 'No-Trading-Day'
      : state.intentioLocked
        ? 'Schluss'
        : 'Handelstag';
    pill.classList.toggle('ok', !locked);
    pill.classList.toggle('no', locked);
  }
  const title = $('#intentioGateTitle');
  if (title) title.textContent = gate.noTrade ? 'Heute kein Intentio' : 'Handeln wir heute?';
  const copy = $('#intentioGateCopy');
  if (copy) {
    if (gate.noTrade)
      copy.textContent = gate.reasons.join(' · ') + '. Override zählt als Planbruch.';
    else if (state.intentioWinLock) copy.textContent = 'Schluss nach dem Gewinner.';
    else if (state.intentioLossLock) copy.textContent = 'Schluss nach zwei Verlierern.';
    else if (state.intentioCountLock) copy.textContent = 'Zwei Trades sind das Tageslimit.';
    else if (fridayUnknown)
      copy.textContent = 'News-Kalender nicht geladen. Der Freitag-Check bleibt offen.';
    else
      copy.textContent = 'Kein Bankfeiertag, kein News-Freitag. VIX und Net Drift selbst setzen.';
  }
  const chips = $('#intentioGateChips');
  if (chips) {
    const holiday = gate.holiday
      ? `<span class="intentio-chip warn">${escapeHtml(gate.holiday)}</span>`
      : '<span class="intentio-chip">Kein Bankfeiertag</span>';
    const friday = gate.fridayNews
      ? '<span class="intentio-chip warn">News-Freitag</span>'
      : fridayUnknown
        ? '<span class="intentio-chip">Freitag-Check offen</span>'
        : '<span class="intentio-chip">Kein News-Freitag</span>';
    chips.innerHTML = holiday + friday;
  }
  const vix = $('#intentioVixToggle');
  const drift = $('#intentioDriftToggle');
  if (vix) vix.setAttribute('aria-pressed', toggles.vixLow ? 'true' : 'false');
  if (drift) drift.setAttribute('aria-pressed', toggles.driftFlat ? 'true' : 'false');
  const limit = $('#intentioGateLimit');
  if (limit) {
    limit.textContent = `Intentio heute: ${state.todayTrades.length}/${INTENTIO_MAX_TRADES} Trades · ${state.winsToday} Gewinner · ${state.stopsToday} Verlierer.`;
  }
}

function toggleIntentioGate(key) {
  if (key !== 'vixLow' && key !== 'driftFlat') return;
  const toggles = intentioGateToggles();
  toggles[key] = !toggles[key];
  saveIntentioGateToggles(toggles);
  renderIntentioGate();
  if ($('#tradeModal')?.classList.contains('open')) updateTradeCockpit();
}

function renderTradingSettings() {
  $('#tradeAccountBalance').value = tradingSettings.account_balance;
  $('#tradeDefaultRisk').value = tradingSettings.default_risk_percent;
  $('#tradeDefaultContract').value = tradingSettings.contract_value;
  $('#tradeDailyLossLimit').value = tradingSettings.daily_loss_limit_r;
  $('#tradeMaxTrades').value = tradingSettings.max_trades_per_day;
  if ($('#tradeMaxStops')) $('#tradeMaxStops').value = tradingSettings.max_stops_per_day ?? 2;
}

function renderTradingCockpitStatus() {
  const state = getTodayTradingState();
  const locked = state.stopLimitReached || state.tradeLimitReached || state.lossLimitReached;
  const status = $('#cockpitDayStatus');
  status.classList.toggle('ready', !locked);
  status.classList.toggle('locked', locked);
  $('#cockpitDayIcon').textContent = locked ? '■' : '✓';
  $('#cockpitDayTitle').textContent = state.stopLimitReached
    ? 'Heute ist Schluss'
    : locked
      ? 'Tageslimit erreicht'
      : 'Bereit für deinen Plan';
  $('#cockpitDayCopy').textContent = state.stopLimitReached
    ? `${state.stopsToday} von ${state.maxStops} Stops. Das war dein Plan – morgen geht's weiter.`
    : locked
      ? state.lossLimitReached
        ? `Bei ${state.todayR.toFixed(2)}R ist für heute Schluss.`
        : `${state.todayTrades.length} von ${state.maxTrades} Trades genutzt.`
      : 'Checkliste vollständig machen, Risiko berechnen und nur ein A-Setup ausführen.';
  $('#cockpitTodayTrades').textContent = `${state.todayTrades.length}/${state.maxTrades}`;
  $('#cockpitTodayR').textContent = `${state.todayR.toFixed(2)}R`;
  $('#cockpitTodayR').className = state.todayR >= 0 ? 'pos' : 'neg';
}

function renderTradingAnalytics() {
  const checklistTrades = trades.filter(hasTradeChecklist);
  const reviewedTrades = trades.filter(
    trade => (trade.result || deriveTradeResult(trade.pnl_usd)) !== 'open',
  );
  const avgScore = checklistTrades.length
    ? checklistTrades.reduce((sum, trade) => sum + (Number(trade.rule_score) || 0), 0) /
      checklistTrades.length
    : 0;
  const planRate = reviewedTrades.length
    ? (reviewedTrades.filter(trade => trade.followed_plan).length / reviewedTrades.length) * 100
    : 0;
  const errorCost = Math.abs(
    reviewedTrades
      .filter(trade => !trade.followed_plan && Number(trade.r_multiple) < 0)
      .reduce((sum, trade) => sum + (Number(trade.r_multiple) || 0), 0),
  );
  const breakCounts = {};
  checklistTrades.forEach(trade =>
    (trade.rule_breaks || []).forEach(item => {
      breakCounts[item] = (breakCounts[item] || 0) + 1;
    }),
  );
  const topBreak = Object.entries(breakCounts).sort((a, b) => b[1] - a[1])[0];
  /* Ein Sieger erst ab genug Vorkommen. Bei einem einzigen Cockpit-Trade waere
     jeder Regelbruch "der haeufigste" -- und die Psychologie-Karte direkt
     darunter, die eine Mindestmenge verlangt, saehe es anders. */
  const topBreakZaehlt = topBreak && topBreak[1] >= COCKPIT_MIN_TOP_BREAK;
  $('#cockpitAverageScore').textContent = checklistTrades.length ? `${avgScore.toFixed(0)}%` : '–';
  $('#cockpitPlanRate').textContent = reviewedTrades.length ? `${planRate.toFixed(0)}%` : '–';
  /* Ohne einen einzigen bewerteten Trade ist "0.00R" keine Messung, sondern
     Abwesenheit von Daten -- wie bei den drei Nachbarkacheln also ein Strich. */
  $('#cockpitErrorCost').textContent = reviewedTrades.length ? `${errorCost.toFixed(2)}R` : '–';
  $('#cockpitTopBreak').textContent = topBreakZaehlt ? topBreak[0] : 'Noch keine Daten';
  $('#cockpitTopBreakMeta').textContent = topBreakZaehlt
    ? `${topBreak[1]}x nicht erfüllt`
    : topBreak
      ? `Ab ${COCKPIT_MIN_TOP_BREAK} Vorkommen — bisher höchstens ${topBreak[1]}x`
      : 'Beginnt mit deinem ersten Cockpit-Trade';
}

function renderTrading() {
  if (typeof renderTradingStats === 'function') renderTradingStats();
  const settledTrades = trades.filter(
    trade => (trade.result || deriveTradeResult(trade.pnl_usd)) !== 'open',
  );
  const wins = settledTrades.filter(trade => Number(trade.pnl_usd) > 0);
  const losses = settledTrades.filter(trade => Number(trade.pnl_usd) < 0);
  const grossWins = wins.reduce((sum, trade) => sum + Number(trade.pnl_usd), 0);
  const grossLosses = Math.abs(losses.reduce((sum, trade) => sum + Number(trade.pnl_usd), 0));
  const pnl = settledTrades.reduce((sum, trade) => sum + Number(trade.pnl_usd), 0);
  const winrate = settledTrades.length ? (wins.length / settledTrades.length) * 100 : 0;
  const profitFactor = grossLosses ? grossWins / grossLosses : grossWins ? Infinity : 0;
  const averageR = settledTrades.length
    ? settledTrades.reduce((sum, trade) => sum + (Number(trade.r_multiple) || 0), 0) /
      settledTrades.length
    : 0;

  $('#tradingSetupNotice').classList.toggle('hide', tradingV2Ready);
  $('#tradingCockpitSetupNotice').classList.toggle('hide', tradingCockpitReady);
  $('#openTradeBtn').disabled = !tradingCockpitReady;
  $('#pnl').textContent = money(pnl);
  $('#pnl').className = 'value ' + (pnl >= 0 ? 'pos' : 'neg');
  $('#winrate').textContent = winrate.toFixed(1) + '%';
  $('#profitFactor').textContent = profitFactor === Infinity ? '∞' : profitFactor.toFixed(2);
  $('#tradeCount').textContent = trades.length;
  $('#tpnl').textContent = money(pnl);
  $('#tpnl').className = 'value ' + (pnl >= 0 ? 'pos' : 'neg');
  $('#twinrate').textContent = winrate.toFixed(1) + '%';
  $('#tavgR').textContent = averageR.toFixed(2) + 'R';
  $('#tcount').textContent = trades.length;
  renderTradingSettings();
  renderTradingCockpitStatus();
  renderIntentioGate();
  renderTradingAnalytics();

  $('#tradeRows').innerHTML =
    trades
      .map(trade => {
        const result = trade.result || deriveTradeResult(trade.pnl_usd);
        const track = String(trade.method || '').toLowerCase();
        const score =
          track === 'fabio' || track === 'intentio'
            ? '–'
            : hasTradeChecklist(trade)
              ? `${Number(trade.rule_score) || 0}%`
              : 'Alt';
        return `<tr>
      <td>${escapeHtml(trade.trade_date)}</td>
      <td><b>${escapeHtml(trade.market)}</b></td>
      <td><span class="badge ${String(trade.direction || 'long').toLowerCase()}">${escapeHtml(trade.direction || '–')}</span></td>
      <td>${escapeHtml(trade.session || '–')}</td>
      <td><div class="trade-setup-cell"><span>${escapeHtml(trade.setup || '–')}${tradeMethodBadge(trade)}</span><small class="${Number(trade.rule_score) >= 100 ? 'good' : ''}">Regeln ${score}</small></div></td>
      <td><span class="trade-result result-${result}">${tradeResultLabel(result, trade.pnl_usd)}</span></td>
      <td class="${Number(trade.pnl_usd) >= 0 ? 'pos' : 'neg'}"><b>${money(trade.pnl_usd)}</b></td>
      <td>${(Number(trade.r_multiple) || 0).toFixed(2)}R</td>
      <td><div class="trade-row-actions"><button class="btn" onclick="showTradeDetail('${trade.id}')">Öffnen</button><button class="btn danger" onclick="deleteTrade('${trade.id}')">Löschen</button></div></td>
    </tr>`;
      })
      .join('') || '<tr><td colspan="9" class="empty">Noch keine Trades.</td></tr>';
  /* Bento v2 (bento.js): Hero, Ringe und Kacheln aus denselben Daten. */
  if (typeof renderTradingBento === 'function') renderTradingBento();
  /* Rechner, Checkliste und Tilt-Bremse (risktools.js) lesen Trades und Cockpit-Werte. */
  if (typeof renderRiskTools === 'function') renderRiskTools();
  if (typeof renderInsights === 'function') renderInsights();
}

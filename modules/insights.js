/* Automatische Auswertung des Journals: was laeuft, was nicht.
   Liest nur das globale trades-Array (loadTrades holt nur eigene Zeilen) und
   schreibt nichts. Rechnet mit statsPnl/statsR und psyHasR, damit Gewinn und R
   hier dasselbe heissen wie in den Kennzahlen daneben. */

const INSIGHT_RANGES = { week: 7, month: 30, all: null };
const INSIGHT_RANGE_LABELS = { week: '7 Tage', month: '30 Tage', all: 'Gesamt' };
/* Darunter gibt es statt Tabellen nur den Hinweis. */
const INSIGHT_MIN_TRADES = 3;
/* Ein einzelner Trade macht noch keine beste Uhrzeit. */
const INSIGHT_MIN_GROUP = 2;
const INSIGHT_SOLID_TRADES = 20;
const INSIGHT_METHODS = { tom: 'Tom', fabio: 'Fabio', intentio: 'Intentio' };

let insightRange = 'week';

/* ---------------- Rechnen ---------------- */

/* Der heutige Tag zaehlt mit: 7 Tage heisst heute und die sechs davor. */
function insightTrades(list, range, now = new Date()) {
  const closed = statsClosedTrades(list);
  const days = INSIGHT_RANGES[range];
  if (!days) return closed;
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - days + 1);
  const key = tradeDateKey(start);
  return closed.filter(trade => String(trade.trade_date) >= key);
}

/* Das Journal kennt keine Einstiegszeit, nur den Zeitpunkt des Eintrags. Er zaehlt
   nur, wenn der Trade am Handelstag selbst eingetragen wurde. Nachgetragene
   Trades wuerden sonst als Abend-Trades erscheinen. */
function insightHour(trade) {
  const time = new Date(trade.created_at || '');
  if (Number.isNaN(time.getTime()) || tradeDateKey(time) !== trade.trade_date) return null;
  const from = Math.floor(time.getHours() / 2) * 2;
  return { key: String(from), label: `${from}–${from + 2} Uhr` };
}

function insightText(value) {
  const label = String(value || '')
    .trim()
    .replace(/\s+/g, ' ');
  return label ? { key: label.toLowerCase(), label } : null;
}

const INSIGHT_GROUPS = [
  { id: 'session', title: 'Session', many: 'Sessions', of: trade => insightText(trade.session) },
  { id: 'hour', title: 'Uhrzeit', many: 'Zeitfenster', of: insightHour },
  {
    id: 'setup',
    title: 'Setup',
    many: 'Setups',
    /* "Ohne Setup" ist der Ersatztext beim Speichern, kein Setup. */
    of: trade => (trade.setup === 'Ohne Setup' ? null : insightText(trade.setup)),
  },
  {
    id: 'method',
    title: 'Methode',
    many: 'Methoden',
    of: trade => {
      const key = String(trade.method || '').toLowerCase();
      return INSIGHT_METHODS[key] ? { key, label: INSIGHT_METHODS[key] } : null;
    },
  },
];

/* true: eingehalten, false: gebrochen, null: nicht erfasst.
   followed_plan steht ab Werk auf false. Bei Altbestand ohne Methode und ohne
   Checkliste ist das keine Aussage, deshalb faellt er heraus. */
function insightRuleState(trade) {
  const checked = hasTradeChecklist(trade);
  if (checked && Number(trade.rule_score) < 100) return false;
  if (trade.followed_plan) return true;
  return checked || trade.method ? false : null;
}

function insightAverage(list, unit) {
  if (!list.length) return null;
  const value = unit === 'R' ? statsR : statsPnl;
  return list.reduce((sum, trade) => sum + value(trade), 0) / list.length;
}

/* best und worst nur, wenn es wirklich zwei vergleichbare Gruppen gibt. */
function insightRank(list, group, unit) {
  const map = new Map();
  list.forEach(trade => {
    const hit = group.of(trade);
    if (!hit) return;
    if (!map.has(hit.key)) map.set(hit.key, { label: hit.label, list: [] });
    map.get(hit.key).list.push(trade);
  });
  const ranked = [...map.values()]
    .filter(entry => entry.list.length >= INSIGHT_MIN_GROUP)
    .map(entry => ({
      label: entry.label,
      n: entry.list.length,
      avg: insightAverage(entry.list, unit),
    }))
    .sort((a, b) => b.avg - a.avg || b.n - a.n);
  const comparable = ranked.length > 1 && ranked[0].avg > ranked[ranked.length - 1].avg;
  return {
    id: group.id,
    title: group.title,
    many: group.many,
    ranked,
    best: comparable ? ranked[0] : null,
    worst: comparable ? ranked[ranked.length - 1] : null,
  };
}

function insightReport(list, range = 'week', now = new Date()) {
  const closed = insightTrades(list, range, now);
  const n = closed.length;
  if (n < INSIGHT_MIN_TRADES) return { ready: false, n, missing: INSIGHT_MIN_TRADES - n };
  /* R nur, wenn es bei jedem Trade bekannt ist. Sonst vergleicht alles in Dollar,
     gemischt wird nie. */
  const unit = closed.every(psyHasR) ? 'R' : 'USD';
  const kept = closed.filter(trade => insightRuleState(trade) === true);
  const broken = closed.filter(trade => insightRuleState(trade) === false);
  const report = {
    ready: true,
    n,
    unit,
    avg: insightAverage(closed, unit),
    wins: closed.filter(trade => statsPnl(trade) > 0).length,
    groups: INSIGHT_GROUPS.map(group => insightRank(closed, group, unit)),
    rules: {
      kept: { n: kept.length, avg: insightAverage(kept, unit) },
      broken: { n: broken.length, avg: insightAverage(broken, unit) },
    },
  };
  report.findings = insightFindings(report);
  return report;
}

function insightValue(value, unit) {
  const digits = unit === 'R' ? 2 : 0;
  const rounded = Number(Math.abs(value).toFixed(digits));
  const sign = !rounded ? '' : value > 0 ? '+' : '−';
  const text = rounded.toLocaleString('de-DE', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
  return `${sign}${text} ${unit === 'R' ? 'R' : '$'}`;
}

/* Hoechstens drei Saetze: Regeln, groesste Schwaeche, groesste Staerke. */
function insightFindings(report) {
  const { kept, broken } = report.rules;
  const value = number => insightValue(number, report.unit);
  const name = entry => `${entry.title} „${entry.label}“`;
  const findings = [];

  if (kept.n >= INSIGHT_MIN_GROUP && broken.n >= INSIGHT_MIN_GROUP) {
    const compare = `Mit eingehaltenen Regeln liegst du im Schnitt bei ${value(kept.avg)}, mit gebrochenen bei ${value(broken.avg)}.`;
    findings.push(
      broken.avg > kept.avg
        ? `${compare} Das kann bei ${kept.n + broken.n} Trades Zufall sein und ist kein Grund, Regeln zu lockern.`
        : compare,
    );
  }

  const pick = (side, better) =>
    report.groups
      .filter(group => group[side])
      .map(group => ({ title: group.title, ...group[side] }))
      .sort(better)[0];
  const worst = pick('worst', (a, b) => a.avg - b.avg);
  const best = pick('best', (a, b) => b.avg - a.avg);
  if (worst && worst.avg < 0)
    findings.push(
      `Am meisten kostet dich ${name(worst)}: im Schnitt ${value(worst.avg)} aus ${worst.n} Trades.`,
    );
  if (best && best.avg > 0)
    findings.push(
      `Am besten läuft ${name(best)}: im Schnitt ${value(best.avg)} aus ${best.n} Trades.`,
    );
  if (!findings.length)
    findings.push(
      `${report.wins} von ${report.n} Trades im Plus, im Schnitt ${value(report.avg)} pro Trade. Einen klaren Unterschied zwischen Zeiten oder Setups gibt es noch nicht.`,
    );
  return findings;
}

/* ---------------- Zeichnen ---------------- */

function setInsightRange(range) {
  if (!(range in INSIGHT_RANGES)) return;
  insightRange = range;
  renderInsights();
}

function insightEntryHtml(caption, entry, unit) {
  return `<div class="in-entry"><small>${caption}</small><b>${escapeHtml(entry.label)}</b>
      <span><em class="${entry.avg >= 0 ? 'pos' : 'neg'}">${insightValue(entry.avg, unit)}</em> · ${entry.n} Trades</span></div>`;
}

function insightGroupHtml(group, unit) {
  let body;
  if (group.best)
    body =
      insightEntryHtml('Stärkste Seite', group.best, unit) +
      insightEntryHtml('Schwächste Seite', group.worst, unit);
  else if (group.ranked.length > 1)
    body = `<p class="rt-hint">Alle ${group.many} liegen gleichauf.</p>`;
  else
    body =
      (group.ranked.length ? insightEntryHtml('Bisher', group.ranked[0], unit) : '') +
      `<p class="rt-hint">Vergleich ab zwei ${group.many} mit je ${INSIGHT_MIN_GROUP} Trades.</p>`;
  const note =
    group.id === 'hour'
      ? '<p class="rt-hint">Zeitpunkt des Journal-Eintrags, nur am Handelstag selbst.</p>'
      : '';
  return `<article class="in-tile"><h3>${group.title}</h3><div class="in-pair">${body}</div>${note}</article>`;
}

function insightRulesHtml(rules, unit) {
  const total = rules.kept.n + rules.broken.n;
  if (!total)
    return `<article class="in-tile"><h3>Regel-Treue</h3>
      <p class="rt-hint">Bei diesen Trades ist nicht erfasst, ob du deine Regeln eingehalten hast.</p></article>`;
  const side = (caption, entry) =>
    `<div class="in-entry"><small>${caption}</small><b>${entry.n} ${entry.n === 1 ? 'Trade' : 'Trades'}</b>
      <span>${
        entry.n
          ? `<em class="${entry.avg >= 0 ? 'pos' : 'neg'}">${insightValue(entry.avg, unit)}</em> im Schnitt`
          : 'kein Ergebnis'
      }</span></div>`;
  return `<article class="in-tile"><h3>Regel-Treue: ${rules.kept.n} von ${total}</h3>
      <div class="in-pair">${side('Eingehalten', rules.kept)}${side('Gebrochen', rules.broken)}</div></article>`;
}

function insightEmptyHtml(report, range) {
  const have =
    report.n === 0
      ? 'In diesem Zeitraum gibt es noch keinen abgeschlossenen Trade.'
      : `Bisher ${report.n === 1 ? 'ist es ein abgeschlossener Trade' : `sind es ${report.n} abgeschlossene Trades`} in diesem Zeitraum.`;
  const wider = Object.keys(INSIGHT_RANGES)
    .slice(Object.keys(INSIGHT_RANGES).indexOf(range) + 1)
    .find(key => insightTrades(trades, key).length >= INSIGHT_MIN_TRADES);
  return `<div class="in-empty"><b>Noch ${report.missing} ${
    report.missing === 1 ? 'Trade' : 'Trades'
  }, dann geht es los.</b>
      <p>${have} Ab ${INSIGHT_MIN_TRADES} zeigt dir Chrova hier deine besten Zeiten, Setups und wie sich deine Regeln auszahlen.</p>
      ${
        wider
          ? `<button class="btn" type="button" onclick="setInsightRange('${wider}')">${
              wider === 'all'
                ? 'Gesamten Zeitraum ansehen'
                : `Letzte ${INSIGHT_RANGE_LABELS[wider]} ansehen`
            }</button>`
          : ''
      }</div>`;
}

function renderInsights() {
  const box = $('#tradingInsights');
  if (!box) return;
  const report = insightReport(trades, insightRange);
  const ranges = Object.keys(INSIGHT_RANGES)
    .map(
      key =>
        `<button type="button" aria-pressed="${key === insightRange}" onclick="setInsightRange('${key}')">${INSIGHT_RANGE_LABELS[key]}</button>`,
    )
    .join('');
  const body = report.ready
    ? `<ul class="in-findings">${report.findings.map(text => `<li>${escapeHtml(text)}</li>`).join('')}</ul>
      <div class="in-grid">${report.groups
        .map(group => insightGroupHtml(group, report.unit))
        .join('')}${insightRulesHtml(report.rules, report.unit)}</div>
      <p class="rt-hint">${report.n} abgeschlossene Trades. ${
        report.unit === 'R'
          ? 'Alle Werte sind Durchschnitte pro Trade in R.'
          : 'Alle Werte sind Durchschnitte pro Trade in Dollar, weil bei mindestens einem Trade das Risiko fehlt.'
      }${
        report.n < INSIGHT_SOLID_TRADES
          ? ` Unter ${INSIGHT_SOLID_TRADES} Trades ist das eine Momentaufnahme, kein Beweis.`
          : ''
      }</p>`
    : insightEmptyHtml(report, insightRange);
  box.innerHTML = `<div class="in-head"><div><div class="eyebrow">Automatische Auswertung</div>
      <h2>Was läuft, was nicht?</h2></div>
      <div class="rt-switch" role="group" aria-label="Zeitraum">${ranges}</div></div>${body}`;
}

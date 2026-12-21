/* Bento v2: jede Seite bekommt ihre eigene Hero-Kachel mit Ringen und großen Zahlen.
   Reine Anzeige aus den Daten, die die Module ohnehin laden: keine neue Tabelle,
   kein zusätzlicher Request. Alles Dynamische läuft durch escapeHtml().
   - Trading:  Hero (Tag in R, drei Ringe), Stop-Budget, Session-Uhr (Tom und Fabio
               getrennt), Regeltreue je Regel, Kurve der letzten Trades.
   - Fitness:  Hero (Woche, drei Ringe), Wochenleiste, nächstes Training, große Zahlen.
   - Rest:     eine leichte, seiteneigene Hero-Kachel (bvRenderPageHero).
   Die alten Karten bleiben alle im DOM und funktionieren wie vorher. */

const BV_FITNESS_GOAL_KEY = 'northstar-fitness-week-goal';
const BV_WEEKDAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];

function bvShare(value, total) {
  const v = Number(value) || 0;
  const t = Number(total) || 0;
  return t > 0 ? Math.max(0, Math.min(1, v / t)) : 0;
}

function bvNum(value, digits = 0) {
  return (Number(value) || 0).toLocaleString('de-AT', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

/* Geld im selben Format wie die R-Zahlen: Komma statt Punkt. */
function bvMoney(value) {
  return bvSigned(value, 2) + ' $';
}

function bvSigned(value, digits = 2) {
  const v = Number(value) || 0;
  return (v > 0 ? '+' : v < 0 ? '−' : '') + bvNum(Math.abs(v), digits);
}

function bvDayKey(date = new Date()) {
  const d = new Date(date);
  return (
    d.getFullYear() +
    '-' +
    String(d.getMonth() + 1).padStart(2, '0') +
    '-' +
    String(d.getDate()).padStart(2, '0')
  );
}

function bvWeekStart(date = new Date()) {
  const d = new Date(date);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  d.setHours(0, 0, 0, 0);
  return d;
}

/* Konzentrische Ringe wie bei der Watch. rings: [{ key, share }] von außen nach innen. */
function bvRings(rings, label = '') {
  const radii = [52, 39, 26];
  return (
    '<svg class="bv-rings" viewBox="0 0 120 120" role="img" aria-label="' +
    escapeHtml(label) +
    '">' +
    rings
      .slice(0, 3)
      .map((ring, i) => {
        const r = radii[i];
        const c = 2 * Math.PI * r;
        return (
          '<circle class="bv-ring-track bv-k-' +
          escapeHtml(ring.key) +
          '" cx="60" cy="60" r="' +
          r +
          '"/><circle class="bv-ring-fill bv-k-' +
          escapeHtml(ring.key) +
          '" cx="60" cy="60" r="' +
          r +
          '" style="--ring-c:' +
          c.toFixed(1) +
          ';stroke-dasharray:' +
          c.toFixed(1) +
          ';--ring-off:' +
          (c * (1 - bvShare(ring.share, 1))).toFixed(1) +
          '"/>'
        );
      })
      .join('') +
    '</svg>'
  );
}

/* Einzelner Ring mit Zahl in der Mitte. */
function bvRing(share, key, center) {
  const c = 2 * Math.PI * 26;
  return (
    '<div class="bv-ring-one"><svg viewBox="0 0 64 64" aria-hidden="true">' +
    '<circle class="bv-ring-track bv-k-' +
    escapeHtml(key) +
    '" cx="32" cy="32" r="26"/>' +
    '<circle class="bv-ring-fill bv-k-' +
    escapeHtml(key) +
    '" cx="32" cy="32" r="26" style="--ring-c:' +
    c.toFixed(1) +
    ';stroke-dasharray:' +
    c.toFixed(1) +
    ';--ring-off:' +
    (c * (1 - bvShare(share, 1))).toFixed(1) +
    '"/></svg><span><b>' +
    center +
    '</b></span></div>'
  );
}

function bvLegend(items) {
  return (
    '<ul class="bv-legend">' +
    items
      .map(
        item =>
          '<li class="bv-k-' +
          escapeHtml(item.key) +
          '"><i aria-hidden="true"></i><span>' +
          escapeHtml(item.label) +
          '</span>' +
          (item.value == null ? '' : '<b>' + escapeHtml(item.value) + '</b>') +
          '</li>',
      )
      .join('') +
    '</ul>'
  );
}

function bvSpark(values, cls = '') {
  if (values.length < 2) return '<div class="bv-spark-empty">Noch zu wenig Daten</div>';
  const w = 300;
  const h = 84;
  const min = Math.min(0, ...values);
  const max = Math.max(0, ...values);
  const span = max - min || 1;
  const pts = values.map((v, i) => [
    (i / (values.length - 1)) * w,
    h - 6 - ((v - min) / span) * (h - 12),
  ]);
  const line = pts.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
  const zero = (h - 6 - ((0 - min) / span) * (h - 12)).toFixed(1);
  return (
    '<svg class="bv-spark ' +
    escapeHtml(cls) +
    '" viewBox="0 0 ' +
    w +
    ' ' +
    h +
    '" preserveAspectRatio="none" aria-hidden="true">' +
    '<line class="bv-spark-zero" x1="0" x2="' +
    w +
    '" y1="' +
    zero +
    '" y2="' +
    zero +
    '"/>' +
    '<polygon class="bv-spark-area" points="0,' +
    h +
    ' ' +
    line +
    ' ' +
    w +
    ',' +
    h +
    '"/>' +
    '<polyline class="bv-spark-line" points="' +
    line +
    '"/></svg>'
  );
}

/* Container direkt unter dem Seitenkopf anlegen (einmal). */
function bvSlot(pageId, slotId) {
  const page = document.getElementById(pageId);
  if (!page) return null;
  let slot = document.getElementById(slotId);
  if (slot) return slot;
  slot = document.createElement('section');
  slot.id = slotId;
  slot.className = 'bv-grid bv-hero-slot';
  const top = page.querySelector(':scope > .top');
  if (top) top.insertAdjacentElement('afterend', slot);
  else page.prepend(slot);
  return slot;
}

/* ===================== Trading ===================== */

function bvTradeResult(trade) {
  return trade.result || deriveTradeResult(trade.pnl_usd);
}

/* Wie oft jede der 5 Regeln vor dem Einstieg erfüllt war. */
function bvRuleAdherence(list) {
  const withChecklist = list.filter(hasTradeChecklist);
  return TRADE_CHECKS.map(item => {
    const met = withChecklist.filter(trade => trade.pre_trade_checklist[item.key]).length;
    return {
      key: item.key,
      label: item.label,
      met,
      total: withChecklist.length,
      share: bvShare(met, withChecklist.length),
    };
  });
}

/* Session-Uhr in Wiener Zeit. Tom und Fabio stehen getrennt nebeneinander:
   jede Zeile nennt ihre Quelle, nichts wird zusammengemischt. */
function bvSessionPhase(now = new Date()) {
  const min = now.getHours() * 60 + now.getMinutes();
  if (min < 15 * 60)
    return { key: 'prep', title: 'Vorbereitung', copy: 'Profile markieren, Plan schreiben.' };
  if (min < 15 * 60 + 30)
    return { key: 'soon', title: 'Gleich Cash-Open', copy: 'Platz nehmen, nichts erzwingen.' };
  if (min < 16 * 60)
    return { key: 'open', title: 'Open Range läuft', copy: 'Zuschauen statt handeln.' };
  if (min < 22 * 60)
    return { key: 'live', title: 'Handelszeit', copy: 'Nur dein A-Setup an deinem Level.' };
  return { key: 'done', title: 'Markt zu', copy: 'Journal schreiben, abschalten.' };
}

function bvSessionTile(now = new Date()) {
  const startMin = 14 * 60;
  const endMin = 22 * 60;
  const min = now.getHours() * 60 + now.getMinutes();
  const pos = bvShare(min - startMin, endMin - startMin) * 100;
  const orLeft = bvShare(15 * 60 + 30 - startMin, endMin - startMin) * 100;
  const orWidth = bvShare(30, endMin - startMin) * 100;
  const phase = bvSessionPhase(now);
  const clock =
    String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
  return (
    '<article class="bv-tile bv-wide bv-session phase-' +
    phase.key +
    '">' +
    '<div class="bv-eyebrow">Session-Uhr · Wien</div>' +
    '<div class="bv-session-head"><b class="bv-big">' +
    clock +
    '</b><div><h3>' +
    escapeHtml(phase.title) +
    '</h3><p>' +
    escapeHtml(phase.copy) +
    '</p></div></div>' +
    '<div class="bv-timeline" aria-hidden="true"><span class="bv-or" style="left:' +
    orLeft.toFixed(1) +
    '%;width:' +
    orWidth.toFixed(1) +
    '%"></span><span class="bv-now" style="left:' +
    pos.toFixed(1) +
    '%"></span></div>' +
    '<div class="bv-timeline-labels" aria-hidden="true"><span>14:00</span><span>15:30–16:00</span><span>22:00</span></div>' +
    '<div class="bv-sources">' +
    '<button type="button" class="bv-source src-tom" onclick="showPage(\'vorwald\')"><small>Tom Vorwald</small><b>15:30–16:00 nicht handeln, Open Range lesen</b></button>' +
    '<button type="button" class="bv-source src-fabio" onclick="showPage(\'fabio\')"><small>Fabio Valentini</small><b>IVB abwarten (erste 30 Min.), dann zählt der Bruch</b></button>' +
    '</div></article>'
  );
}

function bvTradingHtml() {
  const state = getTodayTradingState();
  const locked = state.stopLimitReached || state.tradeLimitReached || state.lossLimitReached;
  const settled = trades.filter(trade => bvTradeResult(trade) !== 'open');
  const wins = settled.filter(trade => Number(trade.pnl_usd) > 0).length;
  const winrate = bvShare(wins, settled.length);
  const checklistTrades = trades.filter(hasTradeChecklist);
  const avgScore = checklistTrades.length
    ? checklistTrades.reduce((sum, trade) => sum + (Number(trade.rule_score) || 0), 0) /
      checklistTrades.length
    : 0;
  const stopsLeft = Math.max(0, state.maxStops - state.stopsToday);
  const todayPnl = state.todayTrades.reduce((sum, trade) => sum + (Number(trade.pnl_usd) || 0), 0);
  const statusKey = state.stopLimitReached ? 'stop' : locked ? 'lock' : 'ready';
  const statusText = state.stopLimitReached
    ? 'Heute ist Schluss'
    : locked
      ? 'Tageslimit erreicht'
      : 'Bereit für deinen Plan';

  const ordered = [...settled].sort((a, b) =>
    String(a.trade_date || '').localeCompare(String(b.trade_date || '')),
  );
  let run = 0;
  const curve = ordered.slice(-30).map(trade => (run += Number(trade.r_multiple) || 0));
  const netR = settled.reduce((sum, trade) => sum + (Number(trade.r_multiple) || 0), 0);
  const streak = typeof statsCurrentStreak === 'function' ? statsCurrentStreak(ordered) : 0;

  const days = [];
  for (let i = 9; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    if (d.getDay() === 0 || d.getDay() === 6) continue;
    const key = bvDayKey(d);
    const r = trades
      .filter(trade => trade.trade_date === key)
      .reduce((sum, trade) => sum + (Number(trade.r_multiple) || 0), 0);
    days.push({
      key,
      label: BV_WEEKDAYS[(d.getDay() + 6) % 7],
      r,
      has: trades.some(t => t.trade_date === key),
    });
  }
  const maxAbs = Math.max(1, ...days.map(d => Math.abs(d.r)));

  const rules = bvRuleAdherence(trades);
  const stopsDots = Array.from(
    { length: state.maxStops },
    (_, i) => '<i class="' + (i < state.stopsToday ? 'used' : '') + '"></i>',
  ).join('');
  const tradeDots = Array.from(
    { length: state.maxTrades },
    (_, i) => '<i class="' + (i < state.todayTrades.length ? 'used' : '') + '"></i>',
  ).join('');

  return (
    /* Hero */
    '<article class="bv-tile bv-wide bv-hero bv-hero-trading is-' +
    statusKey +
    '">' +
    '<div class="bv-hero-copy"><div class="bv-eyebrow">Heute · MNQ</div>' +
    '<span class="bv-pill pill-' +
    statusKey +
    '">' +
    escapeHtml(statusText) +
    '</span>' +
    '<b class="bv-mega ' +
    (state.todayR >= 0 ? 'pos' : 'neg') +
    '">' +
    bvSigned(state.todayR) +
    '<small>R</small></b>' +
    '<p class="bv-sub">' +
    escapeHtml(bvMoney(todayPnl)) +
    ' heute</p>' +
    '<button class="btn primary bv-cta" type="button" onclick="openTrade()"' +
    (typeof tradingCockpitReady !== 'undefined' && !tradingCockpitReady ? ' disabled' : '') +
    '>Trade-Check starten</button></div>' +
    '<div class="bv-hero-rings">' +
    bvRings(
      [
        { key: 'win', share: winrate },
        { key: 'budget', share: bvShare(stopsLeft, state.maxStops) },
        { key: 'rules', share: avgScore / 100 },
      ],
      'Winrate, Stop-Budget und Regeltreue',
    ) +
    '</div>' +
    bvLegend([
      { key: 'win', label: 'Winrate', value: settled.length ? bvNum(winrate * 100) + ' %' : '–' },
      /* Zahl steht in der Kachel "Stops heute" — hier nur die Ringfarbe. */
      { key: 'budget', label: 'Stop-Budget', value: null },
      {
        key: 'rules',
        label: 'Regeltreue',
        value: checklistTrades.length ? bvNum(avgScore) + ' %' : '–',
      },
    ]) +
    '</article>' +
    /* Stop-Budget + Trades */
    '<article class="bv-tile bv-budget ' +
    (state.stopLimitReached ? 'is-out' : '') +
    '"><div class="bv-eyebrow">Stops heute</div><b class="bv-big">' +
    state.stopsToday +
    '<small>/' +
    state.maxStops +
    '</small></b><div class="bv-dots stops">' +
    stopsDots +
    '</div><p class="bv-sub">' +
    (state.stopLimitReached ? 'Tag vorbei. Das war dein Plan.' : 'Nach 2 Stops ist Schluss.') +
    '</p></article>' +
    '<article class="bv-tile bv-trades-today"><div class="bv-eyebrow">Trades heute</div><b class="bv-big">' +
    state.todayTrades.length +
    '<small>/' +
    state.maxTrades +
    '</small></b><div class="bv-dots trades">' +
    tradeDots +
    '</div><p class="bv-sub">Limit ' +
    bvNum(state.lossLimit, 2) +
    ' R Tagesverlust</p></article>' +
    /* Session-Uhr */
    bvSessionTile() +
    /* Kurve */
    '<article class="bv-tile bv-wide bv-curve ' +
    (netR >= 0 ? 'pos' : 'neg') +
    '"><div class="bv-curve-head"><div><div class="bv-eyebrow">Kurve · letzte ' +
    curve.length +
    ' Trades</div><b class="bv-big ' +
    (netR >= 0 ? 'pos' : 'neg') +
    '">' +
    bvSigned(netR) +
    '<small>R</small></b></div><div class="bv-streak"><small>Serie</small><b>' +
    (streak > 0 ? streak + '× Win' : streak < 0 ? Math.abs(streak) + '× Loss' : '–') +
    '</b></div></div>' +
    bvSpark(curve, netR >= 0 ? 'pos' : 'neg') +
    '<div class="bv-days" aria-label="Letzte Handelstage in R">' +
    days
      .map(
        d =>
          '<div class="bv-day ' +
          (d.has ? (d.r >= 0 ? 'pos' : 'neg') : 'none') +
          (d.key === bvDayKey() ? ' today' : '') +
          '" title="' +
          escapeHtml(d.key + ': ' + bvSigned(d.r) + 'R') +
          '"><span style="--h:' +
          (d.has ? Math.max(8, (Math.abs(d.r) / maxAbs) * 100) : 4).toFixed(0) +
          '%"></span><small>' +
          d.label +
          '</small></div>',
      )
      .join('') +
    '</div></article>' +
    /* Regeln */
    '<article class="bv-tile bv-wide bv-rules"><div class="bv-eyebrow">Deine 5 Regeln · wie oft erfüllt</div>' +
    (rules[0] && rules[0].total
      ? '<ul class="bv-rule-list">' +
        rules
          .map(
            rule =>
              '<li class="' +
              (rule.share >= 0.9 ? 'good' : rule.share >= 0.7 ? 'ok' : 'bad') +
              '"><span>' +
              escapeHtml(rule.label) +
              '</span><b>' +
              bvNum(rule.share * 100) +
              ' %</b><i style="--w:' +
              (rule.share * 100).toFixed(0) +
              '%"></i></li>',
          )
          .join('') +
        '</ul>'
      : '<p class="bv-sub">Startet mit deinem ersten Trade über den Trade-Check.</p>') +
    '</article>'
  );
}

function renderTradingBento() {
  const slot = document.getElementById('tradingBento');
  if (!slot || typeof trades === 'undefined' || typeof getTodayTradingState !== 'function') return;
  try {
    slot.innerHTML = bvTradingHtml();
    document.getElementById('trading')?.classList.add('bv-on');
  } catch (error) {
    console.warn('bento.js: Trading-Bento konnte nicht gezeichnet werden.', error);
  }
}

/* ===================== Fitness ===================== */

function bvFitnessGoal() {
  try {
    const v = Number(
      typeof chrovaReadStorage === 'function'
        ? chrovaReadStorage(BV_FITNESS_GOAL_KEY)
        : localStorage.getItem(BV_FITNESS_GOAL_KEY),
    );
    return v >= 1 && v <= 7 ? v : 3;
  } catch (e) {
    return 3;
  }
}

/* Wochenziel antippen: 2 → 3 → … → 6 → 2. Gespeichert nur lokal. */
function bvCycleFitnessGoal() {
  const next = bvFitnessGoal() >= 6 ? 2 : bvFitnessGoal() + 1;
  try {
    if (typeof chrovaWriteStorage === 'function')
      chrovaWriteStorage(BV_FITNESS_GOAL_KEY, String(next));
    else localStorage.setItem(BV_FITNESS_GOAL_KEY, String(next));
  } catch (e) {}
  renderFitnessBento();
}

function bvSessionDate(session) {
  return new Date(session.completed_at || session.session_date);
}

function bvStartPlan(planId) {
  if (planId && typeof selectFitnessPlan === 'function') selectFitnessPlan(planId);
  if (typeof startFitnessWorkout === 'function') startFitnessWorkout(planId || undefined);
}

function bvFitnessHtml() {
  const done = fitnessSessions
    .filter(session => session.status === 'completed')
    .sort((a, b) => bvSessionDate(b) - bvSessionDate(a));
  const goal = bvFitnessGoal();
  const weekStart = bvWeekStart();
  const thisWeek = done.filter(session => bvSessionDate(session) >= weekStart);
  const trainedDays = new Set(thisWeek.map(session => bvDayKey(bvSessionDate(session))));

  const bagTotal = typeof gymBagItems !== 'undefined' ? gymBagItems.length : 0;
  const bagDone =
    typeof gymBagItems !== 'undefined' && typeof isGymBagItemChecked === 'function'
      ? gymBagItems.filter(item => isGymBagItemChecked(item)).length
      : 0;

  const since28 = new Date();
  since28.setDate(since28.getDate() - 27);
  since28.setHours(0, 0, 0, 0);
  const last28 = done.filter(session => bvSessionDate(session) >= since28).length;
  const rhythmTarget = goal * 4;

  /* Wochen am Stück mit mindestens einem Training (die laufende Woche zählt, sobald trainiert). */
  let weeks = 0;
  const cursor = new Date(weekStart);
  if (!thisWeek.length) cursor.setDate(cursor.getDate() - 7);
  for (let i = 0; i < 52; i++) {
    const from = new Date(cursor);
    const to = new Date(cursor);
    to.setDate(to.getDate() + 7);
    if (!done.some(s => bvSessionDate(s) >= from && bvSessionDate(s) < to)) break;
    weeks++;
    cursor.setDate(cursor.getDate() - 7);
  }

  const last = done[0];
  const daysSince = last
    ? Math.max(
        0,
        Math.round(
          (new Date().setHours(0, 0, 0, 0) - new Date(bvSessionDate(last)).setHours(0, 0, 0, 0)) /
            86400000,
        ),
      )
    : null;

  /* Nächster Plan in der Reihe: der nach dem zuletzt trainierten. */
  const plans = fitnessPlans.slice();
  let nextPlan = plans[0] || null;
  if (last && plans.length) {
    const idx = plans.findIndex(plan => plan.id === last.plan_id);
    if (idx >= 0) nextPlan = plans[(idx + 1) % plans.length];
  }
  const nextExercises = nextPlan
    ? fitnessPlanExercises.filter(exercise => exercise.plan_id === nextPlan.id).length
    : 0;
  const nextLast = nextPlan ? latestCompletedFitnessSession(nextPlan.id) : null;

  const since7 = new Date();
  since7.setDate(since7.getDate() - 6);
  since7.setHours(0, 0, 0, 0);
  const recentIds = new Set(done.filter(s => bvSessionDate(s) >= since7).map(s => s.id));
  const recentSets = fitnessSetLogs.filter(
    set => set.is_completed && recentIds.has(set.session_id),
  );
  const volume = recentSets.reduce(
    (sum, set) => sum + (Number(set.weight_kg) || 0) * (Number(set.actual_reps) || 0),
    0,
  );

  const strip = BV_WEEKDAYS.map((label, i) => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + i);
    const key = bvDayKey(d);
    const session = thisWeek.find(s => bvDayKey(bvSessionDate(s)) === key);
    return (
      '<div class="bv-wday ' +
      (trainedDays.has(key) ? 'on' : '') +
      (key === bvDayKey() ? ' today' : '') +
      '"><small>' +
      label +
      '</small><i aria-hidden="true">' +
      (trainedDays.has(key) ? '✓' : d.getDate()) +
      '</i><span>' +
      escapeHtml(session ? session.plan_name_snapshot || '' : '') +
      '</span></div>'
    );
  }).join('');

  const busy = Boolean(activeFitnessSession);
  return (
    '<article class="bv-tile bv-wide bv-hero bv-hero-fitness">' +
    '<div class="bv-hero-copy"><div class="bv-eyebrow">Körper · diese Woche</div>' +
    '<button type="button" class="bv-pill pill-goal" onclick="bvCycleFitnessGoal()" aria-label="Wochenziel ändern">Ziel ' +
    goal +
    '× pro Woche ✎</button>' +
    '<b class="bv-mega">' +
    thisWeek.length +
    '<small>/' +
    goal +
    '</small></b>' +
    '<p class="bv-sub">' +
    (thisWeek.length >= goal
      ? 'Wochenziel geschafft. Stark.'
      : 'Noch ' + (goal - thisWeek.length) + '× bis zum Wochenziel') +
    '</p></div>' +
    '<div class="bv-hero-rings">' +
    bvRings(
      [
        { key: 'move', share: bvShare(thisWeek.length, goal) },
        { key: 'bag', share: bvShare(bagDone, bagTotal) },
        { key: 'rhythm', share: bvShare(last28, rhythmTarget) },
      ],
      'Wochenziel, Trainingstasche und Rhythmus',
    ) +
    '</div>' +
    bvLegend([
      /* Zahl steht groß links — hier nur die Ringfarbe. */
      { key: 'move', label: 'Wochenziel', value: null },
      { key: 'bag', label: 'Tasche gepackt', value: bagTotal ? bagDone + '/' + bagTotal : '–' },
      { key: 'rhythm', label: '4 Wochen', value: last28 + ' von ' + rhythmTarget },
    ]) +
    '<div class="bv-week-strip">' +
    strip +
    '</div></article>' +
    '<article class="bv-tile bv-wide bv-next"><div class="bv-eyebrow">' +
    (busy ? 'Läuft gerade' : 'Als Nächstes') +
    '</div><div class="bv-next-row"><div><h3 class="bv-title">' +
    escapeHtml(
      busy
        ? activeFitnessSession.plan_name_snapshot || 'Training'
        : nextPlan
          ? nextPlan.name
          : 'Plan anlegen',
    ) +
    '</h3><p class="bv-sub">' +
    (nextPlan
      ? nextExercises +
        ' Übungen · ' +
        (nextLast
          ? 'zuletzt ' +
            escapeHtml(formatFitnessDate(nextLast.completed_at || nextLast.session_date))
          : 'noch nie trainiert')
      : 'Leg deinen 2er-Split an.') +
    '</p></div>' +
    (busy
      ? '<button class="btn primary bv-cta" type="button" onclick="document.getElementById(\'activeWorkout\')?.scrollIntoView({behavior:\'smooth\'})">Zum Training</button>'
      : nextPlan
        ? '<button class="btn primary bv-cta" type="button" onclick="bvStartPlan(\'' +
          escapeHtml(nextPlan.id) +
          '\')"' +
          (!fitnessReady || !fitnessSetsReady ? ' disabled' : '') +
          '>Starten</button>'
        : '<button class="btn primary bv-cta" type="button" onclick="createDefaultFitnessPlans()">Einrichten</button>') +
    '</div></article>' +
    '<article class="bv-tile bv-stat"><div class="bv-eyebrow">Pause seit</div><b class="bv-big">' +
    (daysSince === null ? '–' : daysSince === 0 ? 'Heute' : daysSince) +
    '<small>' +
    (daysSince === null || daysSince === 0 ? '' : daysSince === 1 ? ' Tag' : ' Tagen') +
    '</small></b><p class="bv-sub">' +
    (daysSince === null
      ? 'Noch kein Training'
      : daysSince === 0
        ? 'trainiert. Stark.'
        : daysSince <= 2
          ? 'Gut erholt, weiter so'
          : 'Zeit fürs Gym') +
    '</p></article>' +
    '<article class="bv-tile bv-stat"><div class="bv-eyebrow">Serie</div><b class="bv-big">' +
    weeks +
    '<small> Wo.</small></b><p class="bv-sub">Wochen am Stück trainiert</p></article>' +
    '<article class="bv-tile bv-stat"><div class="bv-eyebrow">Sätze · 7 Tage</div><b class="bv-big">' +
    recentSets.length +
    '</b><p class="bv-sub">abgehakt</p></article>' +
    '<article class="bv-tile bv-stat"><div class="bv-eyebrow">Volumen · 7 Tage</div><b class="bv-big">' +
    bvNum(volume / 1000, 1) +
    '<small> t</small></b><p class="bv-sub">Gewicht × Wdh.</p></article>'
  );
}

function renderFitnessBento() {
  const slot = document.getElementById('fitnessBento');
  if (!slot || typeof fitnessSessions === 'undefined') return;
  try {
    slot.innerHTML = bvFitnessHtml();
    document.getElementById('fitness')?.classList.add('bv-on');
  } catch (error) {
    console.warn('bento.js: Fitness-Bento konnte nicht gezeichnet werden.', error);
  }
}

/* ===================== Leichte Heros für die übrigen Seiten ===================== */

function bvMiniHero({ eyebrow, big, unit = '', sub = '', ring = null, chips = [], cls = '' }) {
  return (
    '<article class="bv-tile bv-wide bv-mini ' +
    escapeHtml(cls) +
    '"><div class="bv-mini-copy"><div class="bv-eyebrow">' +
    escapeHtml(eyebrow) +
    '</div><b class="bv-big">' +
    escapeHtml(big) +
    (unit ? '<small>' + escapeHtml(unit) + '</small>' : '') +
    '</b>' +
    (sub ? '<p class="bv-sub">' + escapeHtml(sub) + '</p>' : '') +
    (chips.length
      ? '<div class="bv-chips">' +
        chips.map(c => '<span>' + escapeHtml(c) + '</span>').join('') +
        '</div>'
      : '') +
    '</div>' +
    (ring ? bvRing(ring.share, ring.key, ring.center) : '') +
    '</article>'
  );
}

function bvCourseHero(parts, name, claim, key) {
  if (typeof homeCourseProgress !== 'function' || !Array.isArray(parts)) return '';
  const p = homeCourseProgress(parts);
  return bvMiniHero({
    eyebrow: name,
    big: p.read + '/' + p.total,
    unit: ' Lektionen',
    sub: p.next ? 'Weiter: ' + p.next.title : 'Kurs durch',
    chips: [claim],
    ring: {
      share: bvShare(p.read, p.total),
      key,
      center: bvNum(bvShare(p.read, p.total) * 100) + '<small>%</small>',
    },
    cls: 'bv-course course-' + key,
  });
}

function bvStreakFromKeys(keys) {
  const set = new Set(keys);
  const d = new Date();
  if (!set.has(bvDayKey(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (set.has(bvDayKey(d)) && n < 999) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

const BV_PAGE_HEROES = {
  goals() {
    if (typeof goals === 'undefined' || !goals.length) return '';
    const withTarget = goals.filter(g => Number(g.target_value) > 0);
    const avg = withTarget.length
      ? withTarget.reduce((s, g) => s + bvShare(g.current_value, g.target_value), 0) /
        withTarget.length
      : 0;
    const top = goals.find(g => g.next_action);
    return bvMiniHero({
      eyebrow: 'Ziele · Fortschritt',
      big: String(goals.length),
      unit: goals.length === 1 ? ' Ziel' : ' Ziele',
      sub: top ? 'Nächster Schritt: ' + top.next_action : 'Ziel, Warum und nächster Schritt.',
      ring: { share: avg, key: 'goals', center: bvNum(avg * 100) + '<small>%</small>' },
    });
  },
  tasks() {
    if (typeof dailyTasks === 'undefined') return '';
    const today = bvDayKey();
    const list = dailyTasks.filter(
      t => !t.task_date || t.task_date === today || (t.keep_until_done && !t.is_completed),
    );
    const doneCount = list.filter(t => t.is_completed).length;
    const prio = list.find(t => t.is_priority && !t.is_completed) || list.find(t => t.is_priority);
    return bvMiniHero({
      eyebrow: 'Heute erledigt',
      big: doneCount + '/' + list.length,
      sub: prio
        ? 'Top-Priorität: ' + prio.title
        : list.length
          ? 'Weiter so.'
          : 'Noch nichts geplant.',
      ring: {
        share: bvShare(doneCount, list.length),
        key: 'tasks',
        center: bvNum(bvShare(doneCount, list.length) * 100) + '<small>%</small>',
      },
    });
  },
  reminders() {
    if (typeof habits === 'undefined' || !habits.length) return '';
    const today = bvDayKey();
    const active = habits.filter(h => !h.archived_at);
    const doneToday = active.filter(h =>
      habitEntries.some(e => e.habit_id === h.id && e.day === today),
    ).length;
    const best =
      typeof habitStreak === 'function'
        ? active.map(h => ({ h, s: habitStreak(h.id) })).sort((a, b) => b.s - a.s)[0]
        : null;
    return bvMiniHero({
      eyebrow: 'Gewohnheiten heute',
      big: doneToday + '/' + active.length,
      sub:
        best && best.s
          ? 'Längste Serie: ' + (best.h.icon || '') + ' ' + best.h.title + ' · ' + best.s + ' Tage'
          : 'Kleine Schritte, jeden Tag.',
      ring: {
        share: bvShare(doneToday, active.length),
        key: 'habits',
        center: bvNum(bvShare(doneToday, active.length) * 100) + '<small>%</small>',
      },
    });
  },
  diary() {
    if (typeof diaryPages === 'undefined') return '';
    const keys = diaryPages.map(p => String(p.day).slice(0, 10));
    const streak = bvStreakFromKeys(keys);
    const goal = typeof DIARY_GOAL_DAYS !== 'undefined' ? DIARY_GOAL_DAYS : 90;
    return bvMiniHero({
      eyebrow: 'Tagebuch · Serie',
      big: String(streak),
      unit: streak === 1 ? ' Tag' : ' Tage',
      sub: keys.length + ' Seiten insgesamt · Ziel ' + goal + ' Tage',
      ring: {
        share: bvShare(streak, goal),
        key: 'diary',
        center: streak + '<small>/' + goal + '</small>',
      },
    });
  },
  notes() {
    if (typeof notes === 'undefined') return '';
    const cats = [...new Set(notes.map(n => n.category).filter(Boolean))].slice(0, 4);
    const pencil = notes.filter(n => n.note_type === 'pencil').length;
    return bvMiniHero({
      eyebrow: 'Notizen',
      big: String(notes.length),
      unit: notes.length === 1 ? ' Notiz' : ' Notizen',
      sub: pencil ? pencil + ' davon mit dem Pencil' : 'Text oder Handschrift.',
      chips: cats,
    });
  },
  library() {
    const books =
      typeof libraryAllBooks === 'function'
        ? libraryAllBooks()
        : typeof libraryBooks === 'undefined'
          ? []
          : libraryBooks;
    if (!books.length) return '';
    const book = books
      .slice()
      .sort((a, b) =>
        String(b.last_opened_at || '').localeCompare(String(a.last_opened_at || '')),
      )[0];
    const total = book.total_pages || book.page_count;
    const share = bvShare(book.current_page, total);
    return bvMiniHero({
      eyebrow: 'Gerade am Lesen',
      big: book.title || 'Buch',
      sub:
        (book.author ? book.author + ' · ' : '') +
        'Seite ' +
        (book.current_page || 0) +
        ' von ' +
        (total || '?'),
      ring: { share, key: 'library', center: bvNum(share * 100) + '<small>%</small>' },
      cls: 'bv-mini-title',
    });
  },
  calendar() {
    if (typeof calendarEvents === 'undefined') return '';
    const today = bvDayKey();
    const now = new Date();
    const nowTime =
      String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
    /* Heute zählen nur Termine, die noch kommen (oder ganztägig sind). */
    const upcoming = calendarEvents
      .filter(
        e =>
          String(e.event_date) > today ||
          (String(e.event_date) === today &&
            (!e.start_time || String(e.start_time).slice(0, 5) >= nowTime)),
      )
      .sort((a, b) =>
        (String(a.event_date) + (a.start_time || '')).localeCompare(
          String(b.event_date) + (b.start_time || ''),
        ),
      );
    const next = upcoming[0];
    const weekEnd = new Date(bvWeekStart());
    weekEnd.setDate(weekEnd.getDate() + 7);
    const thisWeek = upcoming.filter(e => String(e.event_date) < bvDayKey(weekEnd)).length;
    return bvMiniHero({
      eyebrow: next ? (next.event_date === today ? 'Heute' : 'Als Nächstes') : 'Kalender',
      big: next ? String(next.start_time || '').slice(0, 5) || 'Ganztägig' : 'Frei',
      sub: next ? next.title : 'Keine Termine geplant.',
      chips: [thisWeek + (thisWeek === 1 ? ' Termin' : ' Termine') + ' diese Woche'],
    });
  },
  academy() {
    if (typeof academyNotes === 'undefined') return '';
    return bvMiniHero({
      eyebrow: 'Lernnotizen',
      big: String(academyNotes.length),
      sub: 'Was du aus Kursen mitnimmst.',
    });
  },
  vorwald() {
    return bvCourseHero(
      typeof VORWALD_PARTS !== 'undefined' ? VORWALD_PARTS : null,
      'Track · Tom Vorwald',
      'Auktion. Profil. Geduld.',
      'tom',
    );
  },
  fabio() {
    return bvCourseHero(
      typeof FABIO_PARTS !== 'undefined' ? FABIO_PARTS : null,
      'Track · Fabio Valentini',
      'Orderflow. IVB. Tempo.',
      'fabio',
    );
  },
  orderflow() {
    return bvCourseHero(
      typeof ORDERFLOW_PARTS !== 'undefined' ? ORDERFLOW_PARTS : null,
      'Orderflow-Bootcamp',
      'Auktion bis Setup',
      'of',
    );
  },
  footprint() {
    return bvCourseHero(
      typeof FOOTPRINT_PARTS !== 'undefined' ? FOOTPRINT_PARTS : null,
      'Footprint-Schule',
      'Kerzen von innen lesen',
      'fp',
    );
  },
  intentios() {
    return bvCourseHero(
      typeof INTENTIOS_PARTS !== 'undefined' ? INTENTIOS_PARTS : null,
      'Intentios',
      'Kurs mit Folien',
      'in',
    );
  },
  basics() {
    return bvCourseHero(
      typeof BASICS_PARTS !== 'undefined' ? BASICS_PARTS : null,
      'Trading-Basics',
      'Das Fundament',
      'ba',
    );
  },
};

function bvRenderPageHero(pageId) {
  const build = BV_PAGE_HEROES[pageId];
  if (!build) return;
  try {
    const html = build();
    const slot = html
      ? bvSlot(pageId, 'bvHero-' + pageId)
      : document.getElementById('bvHero-' + pageId);
    if (slot) {
      slot.innerHTML = html;
      slot.classList.toggle('hide', !html);
    }
  } catch (error) {
    console.warn('bento.js: Hero für ' + pageId + ' fehlt.', error);
  }
}

/* Wird nach loadAll() und bei jedem Seitenwechsel gerufen. */
function renderBento(pageId) {
  renderTradingBento();
  renderFitnessBento();
  const id = pageId || document.querySelector('.page.active')?.id;
  Object.keys(BV_PAGE_HEROES).forEach(key => {
    if (!pageId || key === id) bvRenderPageHero(key);
  });
}

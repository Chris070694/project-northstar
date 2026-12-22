/* Startseite im Apple-Stil: Hero + Bento-Kacheln oben auf "Heute".
   Liest nur aus vorhandenen Modulen (trading, calendar, diary, Kurse) und
   schreibt nichts in die Datenbank. Kein neues Schema nötig.

   - Session-Zeiten kommen aus America/New_York (9:30–16:00 ET) und werden in
     Wiener Zeit angezeigt. So stimmt der Countdown auch in den Wochen, in
     denen USA und Europa die Uhren an verschiedenen Tagen umstellen.
   - Tom und Fabio haben je eine eigene Kachel, eigene Farbe, eigenen
     Fortschritt. Nichts wird vermischt.
   - Der untere Teil (Kalender, Zitat, Stempeluhr, Aufgaben, Gewohnheiten,
     Trinken, Termine, Überblick, Priorität) steht im selben Raster
     (#homeLower) und bekommt eine Ringe-Kachel. Die Module rendern weiter in
     ihre eigenen Karten; home.js liest nur mit.
   - Hell/Dunkel gilt auf allen Seiten: homeSyncTheme setzt body.home-light
     (Startseite) und über design.js body.ds-light (alle Seiten).
   - Bewegung (Reveal, Hover-Glanz, Countdown-Puls) nur ohne
     prefers-reduced-motion. */

const HOME_NAME = 'Christian';

function homeDisplayName() {
  if (typeof accountDisplayName === 'function') return accountDisplayName();
  return HOME_NAME;
}
const HOME_THEME_KEY = 'northstar-theme';
const HOME_DEFAULT_MAX_STOPS = 2;

/* Deine 5 Regeln (Vorschlag aus dem Review). Bewusst wenige und selbst
   gewählt: Nur Regel 4 sperrt hart, die anderen sind ein Spiegel. */
const HOME_GATE_RULES = [
  'Kontext, Stop und Ziel stehen vor dem Einstieg',
  'Nur mein Setup: Counter am Rand, im Trend nur Pullback',
  'Stop wird nie verschoben',
  'Nach 2 Stops ist Schluss',
  'Gleiche Größe für jeden Trade',
];

let homeTimer = null;
let homeRevealObserver = null;

/* ---------------- Zeit: US-Cash-Session in Wiener Zeit ---------------- */

function homeZoneOffsetMinutes(date, timeZone) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
      .formatToParts(date)
      .map(part => [part.type, part.value]),
  );
  const asUtc = Date.UTC(
    Number(parts.year),
    Number(parts.month) - 1,
    Number(parts.day),
    Number(parts.hour),
    Number(parts.minute),
    Number(parts.second),
  );
  return Math.round((asUtc - date.getTime()) / 60000);
}

/* Öffnung (9:30 ET) und Schluss (16:00 ET) für den New Yorker Kalendertag. */
function homeSessionTimes(now = new Date()) {
  const ny = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/New_York',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
  const [year, month, day] = ny.split('-').map(Number);
  const noonUtc = new Date(Date.UTC(year, month - 1, day, 17, 0));
  const offset = homeZoneOffsetMinutes(noonUtc, 'America/New_York');
  const at = (h, m) => new Date(Date.UTC(year, month - 1, day, h, m) - offset * 60000);
  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  return { open: at(9, 30), close: at(16, 0), weekend: weekday === 0 || weekday === 6 };
}

function homeClock(date) {
  return new Intl.DateTimeFormat('de-AT', {
    timeZone: 'Europe/Vienna',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

function homeDuration(ms) {
  const total = Math.max(0, Math.round(ms / 60000));
  const h = Math.floor(total / 60);
  const m = total % 60;
  return {
    h,
    m,
    text: h ? h + ':' + String(m).padStart(2, '0') : String(m),
    unit: h ? 'Std.' : 'Min.',
  };
}

/* Phasen nach Tom (erste 30 Minuten nur zuschauen) und Fabio (IVB bis 16:00,
   bestes Fenster die ersten zwei Stunden, NY-Mittag meiden). */
function homeSessionPhase(now = new Date()) {
  const { open, close, weekend } = homeSessionTimes(now);
  const min = (now - open) / 60000;
  const base = { open, close, now };
  if (weekend)
    return {
      ...base,
      key: 'weekend',
      label: 'Wochenende',
      hint: 'Wochenprofile und Business-Zonen planen.',
    };
  if (min < -30)
    return {
      ...base,
      key: 'prep',
      label: 'Vorbereitung',
      hint: 'Cash-Profil vom Vortag markieren, News checken.',
    };
  if (min < 0)
    return {
      ...base,
      key: 'check',
      label: 'Pre-Session-Check',
      hint: 'Levels stehen? Erlaubtes Setup gewählt?',
    };
  if (min < 30)
    return {
      ...base,
      key: 'range',
      label: 'Open Range · nur zuschauen',
      hint: 'Tom und Fabio: die ersten 30 Minuten nicht handeln.',
    };
  if (min < 120)
    return {
      ...base,
      key: 'window',
      label: 'Handelsfenster',
      hint: 'Tagestyp steht. Nur dein Setup an deinen Zonen.',
    };
  if (min < 150)
    return {
      ...base,
      key: 'fade',
      label: 'Ausklingen',
      hint: 'Die beste Zeit ist vorbei. Gewinne schützen.',
    };
  if (min < 240)
    return {
      ...base,
      key: 'lunch',
      label: 'NY-Mittag meiden',
      hint: 'Wenig Volumen, viel Rauschen. Pause.',
    };
  if (min < 390)
    return {
      ...base,
      key: 'late',
      label: 'Nachmittag',
      hint: 'Nur mit klarem Plan. Sonst Review.',
    };
  return {
    ...base,
    key: 'closed',
    label: 'Session vorbei',
    hint: 'Journal: Regel gebrochen? Fühlte sie sich wie Zwang an?',
  };
}

/* ---------------- Daten aus den vorhandenen Modulen ---------------- */

function homeTodayTrades() {
  const key = typeof tradeDateKey === 'function' ? tradeDateKey() : todayDateKey();
  return (typeof trades !== 'undefined' ? trades : []).filter(trade => trade.trade_date === key);
}

function homeTradeResult(trade) {
  if (trade.result) return trade.result;
  return typeof deriveTradeResult === 'function' ? deriveTradeResult(trade.pnl_usd) : 'open';
}

/* Fabio und Intentio zaehlen nicht in Toms Stop-Sperre. Ohne Methode bleibt
   ein Trade bei Tom, damit der bisherige Tag nicht ploetzlich offen ist. */
function homeCountsForTom(trade) {
  const method = String(trade?.method || '').toLowerCase();
  return method !== 'fabio' && method !== 'intentio';
}

function homeTradingDay() {
  const list = homeTodayTrades();
  const tomTrades = list.filter(homeCountsForTom);
  const settings = typeof tradingSettings !== 'undefined' ? tradingSettings : {};
  const maxStops = Number(settings.max_stops_per_day) || HOME_DEFAULT_MAX_STOPS;
  const stops = tomTrades.filter(trade => homeTradeResult(trade) === 'loss').length;
  const pnl = list.reduce((sum, trade) => sum + (Number(trade.pnl_usd) || 0), 0);
  const r = list.reduce((sum, trade) => sum + (Number(trade.r_multiple) || 0), 0);
  const scored = tomTrades.filter(
    trade => typeof hasTradeChecklist === 'function' && hasTradeChecklist(trade),
  );
  const ruleQuote = scored.length
    ? Math.round(
        scored.reduce((sum, t) => sum + tradeRuleScore(t.pre_trade_checklist), 0) / scored.length,
      )
    : null;
  return { list, stops, maxStops, locked: stops >= maxStops, pnl, r, ruleQuote };
}

function homeCourseProgress(parts) {
  if (!Array.isArray(parts)) return { read: 0, total: 0, next: null };
  const read = typeof orderflowProgress !== 'undefined' ? orderflowProgress.read || {} : {};
  const lessons = parts.flatMap(part => part.lessons || []);
  const done = lessons.filter(lesson => read[lesson.id]).length;
  const next = lessons.find(lesson => !read[lesson.id]) || null;
  return { read: done, total: lessons.length, next };
}

function homeAllCourses() {
  const sets = [
    typeof ORDERFLOW_PARTS !== 'undefined' ? ORDERFLOW_PARTS : null,
    typeof FOOTPRINT_PARTS !== 'undefined' ? FOOTPRINT_PARTS : null,
    typeof BASICS_PARTS !== 'undefined' ? BASICS_PARTS : null,
    typeof INTENTIOS_PARTS !== 'undefined' ? INTENTIOS_PARTS : null,
    typeof VORWALD_PARTS !== 'undefined' ? VORWALD_PARTS : null,
    typeof FABIO_PARTS !== 'undefined' ? FABIO_PARTS : null,
  ].filter(Boolean);
  return sets.reduce(
    (acc, parts) => {
      const p = homeCourseProgress(parts);
      return { read: acc.read + p.read, total: acc.total + p.total, courses: acc.courses + 1 };
    },
    { read: 0, total: 0, courses: 0 },
  );
}

function homeStreak() {
  const days = (typeof diaryPages !== 'undefined' ? diaryPages : []).map(page => page.day);
  const tradeDays = new Set((typeof trades !== 'undefined' ? trades : []).map(t => t.trade_date));
  const diary = typeof diaryStreak === 'function' ? diaryStreak(days) : 0;
  const cells = [];
  const today = new Date();
  for (let offset = 13; offset >= 0; offset--) {
    const day = new Date(today);
    day.setDate(today.getDate() - offset);
    const key = todayDateKey(day);
    cells.push({ on: days.includes(key), trade: tradeDays.has(key) });
  }
  return { diary, cells };
}

function homeNextEvent() {
  if (typeof calendarEventsForDate !== 'function') return null;
  const now = new Date();
  const nowTime = homeClock(now);
  for (let offset = 0; offset < 60; offset++) {
    const day = new Date(now);
    day.setDate(now.getDate() + offset);
    const key = todayDateKey(day);
    const hit = calendarEventsForDate(key).find(
      event =>
        !event.completed &&
        (offset > 0 || !event.start_time || String(event.start_time).slice(0, 5) >= nowTime),
    );
    if (hit) return { event: hit, day, offset };
  }
  return null;
}

/* ---------------- Bausteine ---------------- */

function homeRing(value, total, cls) {
  const pct = total ? Math.min(1, value / total) : 0;
  const c = 2 * Math.PI * 26;
  return (
    '<svg class="home-ring ' +
    cls +
    '" viewBox="0 0 64 64" aria-hidden="true">' +
    '<circle class="home-ring-track" cx="32" cy="32" r="26"/>' +
    '<circle class="home-ring-fill" cx="32" cy="32" r="26" style="stroke-dasharray:' +
    c.toFixed(1) +
    ';--ring-off:' +
    (c * (1 - pct)).toFixed(1) +
    '"/></svg>' +
    '<span class="home-ring-num">' +
    Math.round(pct * 100) +
    '<small>%</small></span>'
  );
}

function homeMoney(value) {
  const sign = value > 0 ? '+' : value < 0 ? '−' : '';
  return sign + Math.abs(value).toLocaleString('de-DE', { maximumFractionDigits: 0 }) + ' $';
}

function homeTimeline(phase) {
  /* 15:00 bis 19:30 Wiener Zeit (relativ zur echten Öffnung): Check, Open Range,
     Handelsfenster, Ausklingen, NY-Mittag. Danach nur noch "mit Plan". */
  const from = -30;
  const to = 240;
  const pct = m => (((m - from) / (to - from)) * 100).toFixed(2);
  const seg = (a, b, cls) =>
    '<i class="home-seg ' +
    cls +
    '" style="left:' +
    pct(a) +
    '%;width:' +
    (pct(b) - pct(a)).toFixed(2) +
    '%"></i>';
  const at = m => homeClock(new Date(phase.open.getTime() + m * 60000));
  const label = (m, cls = '') =>
    '<span class="' + cls + '" style="left:' + pct(m) + '%">' + at(m) + '</span>';
  const nowMin = (phase.now - phase.open) / 60000;
  const showNow = phase.key !== 'weekend' && nowMin >= from && nowMin <= to;
  const nowPos = Math.min(100, Math.max(0, ((nowMin - from) / (to - from)) * 100));
  return (
    '<div class="home-timeline" aria-hidden="true">' +
    seg(-30, 0, 'seg-check') +
    seg(0, 30, 'seg-range') +
    seg(30, 120, 'seg-window') +
    seg(120, 150, 'seg-fade') +
    seg(150, 240, 'seg-lunch') +
    (showNow ? '<b class="home-now" style="left:' + nowPos.toFixed(2) + '%"></b>' : '') +
    '</div><div class="home-timeline-labels" aria-hidden="true">' +
    label(0) +
    label(120) +
    label(240, 'last') +
    '</div><div class="home-legend"><span><i class="seg-range"></i>Zuschauen</span>' +
    '<span><i class="seg-window"></i>Handeln</span><span><i class="seg-lunch"></i>NY-Mittag</span></div>'
  );
}

/* ---------------- Kacheln ---------------- */

function homeSessionTile(phase, day) {
  /* Gesperrt schlägt jede Phase: nach 2 Stops zeigt die Kachel keinen
     Handelsfenster-Hinweis mehr, nur noch den Plan. */
  if (day?.locked && phase.key !== 'closed' && phase.key !== 'weekend') {
    phase = {
      ...phase,
      key: 'locked',
      label: 'Gesperrt bis morgen',
      hint: 'Zwei Stops. Heute ist Schluss. Das war dein Plan.',
    };
  }
  const { open, close, now } = phase;
  let big;
  let caption;
  if (phase.key === 'weekend') {
    big = '<span class="home-big-word">Pause</span>';
    caption = 'Montag wieder ab ' + homeClock(open);
  } else if (now < open) {
    const d = homeDuration(open - now);
    big =
      '<span class="home-big-num" data-home-count>' +
      d.text +
      '</span><span class="home-big-unit">' +
      d.unit +
      '</span>';
    caption = 'bis zur US-Eröffnung um ' + homeClock(open) + ' Uhr';
  } else if (now < close) {
    const d = homeDuration(close - now);
    big =
      '<span class="home-big-num">' +
      d.text +
      '</span><span class="home-big-unit">' +
      d.unit +
      '</span>';
    caption = 'Session läuft · Schluss um ' + homeClock(close) + ' Uhr';
  } else {
    big = '<span class="home-big-word">Feierabend</span>';
    caption = 'Morgen ab ' + homeClock(open) + ' Uhr (Wiener Zeit)';
  }
  return (
    '<article class="bento-tile tile-session span-wide phase-' +
    phase.key +
    '" data-reveal>' +
    '<div class="home-orb" aria-hidden="true"></div>' +
    '<div class="tile-eyebrow"><span class="home-live-dot"></span>NQ · MNQ · US-Cash</div>' +
    '<div class="home-big">' +
    big +
    '</div>' +
    '<p class="tile-caption">' +
    caption +
    '</p>' +
    '<div class="home-phase"><b>' +
    escapeHtml(phase.label) +
    '</b><span>' +
    escapeHtml(phase.hint) +
    '</span></div>' +
    homeTimeline(phase) +
    '</article>'
  );
}

function homeStopsTile(day) {
  const dots = Array.from(
    { length: day.maxStops },
    (_, i) => '<i class="' + (i < day.stops ? 'used' : '') + '"></i>',
  ).join('');
  const state = day.locked
    ? '<p class="tile-caption strong">Heute ist Schluss. Das war dein Plan.</p>'
    : '<p class="tile-caption">' +
      (day.list.length
        ? day.list.length +
          (day.list.length === 1 ? ' Trade' : ' Trades') +
          ' · ' +
          homeMoney(day.pnl) +
          ' · ' +
          (day.r >= 0 ? '+' : '') +
          Math.round(day.r * 100) / 100 +
          'R'
        : 'Noch kein Trade heute') +
      '</p>';
  return (
    '<article class="bento-tile tile-stops' +
    (day.locked ? ' is-locked' : '') +
    '" data-reveal role="button" tabindex="0" onclick="showPage(\'trading\')">' +
    '<div class="tile-eyebrow">Stops heute</div>' +
    '<div class="home-big"><span class="home-big-num">' +
    day.stops +
    '</span><span class="home-big-unit">/ ' +
    day.maxStops +
    '</span></div>' +
    '<div class="home-stop-dots" aria-label="' +
    day.stops +
    ' von ' +
    day.maxStops +
    ' Stops">' +
    dots +
    '</div>' +
    state +
    '</article>'
  );
}

function homePnlTile(day) {
  const cls = day.pnl > 0 ? 'pos' : day.pnl < 0 ? 'neg' : '';
  return (
    '<article class="bento-tile tile-pnl" data-reveal role="button" tabindex="0" onclick="showPage(\'trading\')">' +
    '<div class="tile-eyebrow">Tages-P&amp;L</div>' +
    '<div class="home-big ' +
    cls +
    '"><span class="home-big-num">' +
    homeMoney(day.pnl) +
    '</span></div>' +
    '<p class="tile-caption">' +
    (day.ruleQuote === null
      ? 'Regelquote kommt mit dem ersten Trade'
      : 'Regelquote heute ' + day.ruleQuote + '\u00a0%') +
    '</p>' +
    '</article>'
  );
}

function homeGateTile(day, phase) {
  const open = !day.locked && phase.key !== 'range';
  const status = day.locked
    ? 'Zu bis morgen'
    : phase.key === 'range'
      ? 'Erst ab ' + homeClock(new Date(phase.open.getTime() + 30 * 60000))
      : 'Offen';
  const rules = HOME_GATE_RULES.map(
    (rule, i) =>
      '<li class="' +
      (i === 3 && day.locked ? 'hit' : '') +
      '"><span>' +
      (i + 1) +
      '</span>' +
      escapeHtml(rule) +
      '</li>',
  ).join('');
  return (
    '<article class="bento-tile tile-gate span-tall' +
    (open ? ' is-open' : ' is-closed') +
    '" data-reveal>' +
    '<div class="tile-eyebrow">Regel-Tor</div>' +
    '<h3 class="tile-title">' +
    status +
    '</h3>' +
    '<ol class="home-rules">' +
    rules +
    '</ol>' +
    '<p class="tile-foot">Deine 5 Regeln. Nur Regel 4 sperrt hart.</p>' +
    '</article>'
  );
}

function homeTrackTile(kind) {
  const isTom = kind === 'tom';
  const parts = isTom
    ? typeof VORWALD_PARTS !== 'undefined'
      ? VORWALD_PARTS
      : null
    : typeof FABIO_PARTS !== 'undefined'
      ? FABIO_PARTS
      : null;
  const p = homeCourseProgress(parts);
  const page = isTom ? 'vorwald' : 'fabio';
  const name = isTom ? 'Tom Vorwald' : 'Fabio Valentini';
  const claim = isTom ? 'Auktion. Profil. Geduld.' : 'Orderflow. IVB. Tempo.';
  const tags = isTom
    ? ['Balance 70 %', 'Counter am VAH/VAL', 'PbD-Pullback']
    : ['IVB 15:30–16:00', 'Triple A', 'Mean Reversion'];
  return (
    '<article class="bento-tile tile-track track-' +
    kind +
    '" data-reveal role="button" tabindex="0" onclick="showPage(\'' +
    page +
    '\')">' +
    '<div class="tile-eyebrow">Track · ' +
    name +
    '</div>' +
    '<h3 class="tile-title big">' +
    claim +
    '</h3>' +
    '<div class="home-track-row"><div class="home-ring-wrap">' +
    homeRing(p.read, p.total, 'ring-' + kind) +
    '</div>' +
    '<div class="home-track-meta"><b>' +
    p.read +
    ' von ' +
    p.total +
    ' Lektionen</b><span>' +
    (p.next ? 'Weiter: ' + escapeHtml(p.next.title) : 'Kurs durch') +
    '</span></div></div>' +
    '<div class="home-tags">' +
    tags.map(t => '<span>' + t + '</span>').join('') +
    '</div>' +
    '<span class="tile-link">Zum Kurs <i aria-hidden="true">›</i></span>' +
    '</article>'
  );
}

function homeStreakTile() {
  const s = homeStreak();
  const cells = s.cells
    .map(c => '<i class="' + (c.on ? 'on' : '') + (c.trade ? ' trade' : '') + '"></i>')
    .join('');
  return (
    '<article class="bento-tile tile-streak" data-reveal role="button" tabindex="0" onclick="showPage(\'diary\')">' +
    '<div class="tile-eyebrow">Serie</div>' +
    '<div class="home-big"><span class="home-big-num">' +
    s.diary +
    '</span><span class="home-big-unit">' +
    (s.diary === 1 ? 'Tag' : 'Tage') +
    '</span></div>' +
    '<div class="home-streak-bar" aria-hidden="true">' +
    cells +
    '</div>' +
    '<p class="tile-caption">Tagebuch am Stück · Punkte = Trading-Tage</p>' +
    '</article>'
  );
}

function homeEventTile() {
  const next = homeNextEvent();
  let body;
  if (!next) {
    body =
      '<h3 class="tile-title">Keine Termine</h3><p class="tile-caption">Die nächsten 60 Tage sind frei.</p>';
  } else {
    const when =
      next.offset === 0
        ? 'Heute'
        : next.offset === 1
          ? 'Morgen'
          : new Intl.DateTimeFormat('de-DE', {
              weekday: 'short',
              day: '2-digit',
              month: 'short',
            }).format(next.day);
    const time = String(next.event.start_time || '').slice(0, 5);
    body =
      '<div class="home-date-chip"><b>' +
      next.day.getDate() +
      '</b><span>' +
      new Intl.DateTimeFormat('de-DE', { month: 'short' }).format(next.day).replace('.', '') +
      '</span></div>' +
      '<h3 class="tile-title">' +
      escapeHtml(next.event.title || 'Termin') +
      '</h3>' +
      '<p class="tile-caption">' +
      when +
      (time ? ' · ' + escapeHtml(time) + ' Uhr' : '') +
      '</p>';
  }
  return (
    '<article class="bento-tile tile-event" data-reveal role="button" tabindex="0" onclick="showPage(\'calendar\')">' +
    '<div class="tile-eyebrow">Nächster Termin</div>' +
    body +
    '</article>'
  );
}

function homeAcademyTile() {
  const all = homeAllCourses();
  return (
    '<article class="bento-tile tile-academy" data-reveal role="button" tabindex="0" onclick="showPage(\'academy\')">' +
    '<div class="tile-eyebrow">Academy</div>' +
    '<div class="home-track-row"><div class="home-ring-wrap">' +
    homeRing(all.read, all.total, 'ring-academy') +
    '</div>' +
    '<div class="home-track-meta"><b>' +
    all.read +
    ' von ' +
    all.total +
    '</b><span>Lektionen in ' +
    all.courses +
    ' Kursen</span></div></div>' +
    '</article>'
  );
}

/* ---------------- Rendern ---------------- */

function homeHeroLead(phase, day) {
  if (day.locked) return 'Zwei Stops. Der Tag ist erledigt, und das ist gut so.';
  if (phase.key === 'weekend') return 'Kein Markt. Zeit für Wochenprofile und Business-Zonen.';
  if (phase.now < phase.open) {
    const d = homeDuration(phase.open - phase.now);
    return (
      'Noch ' +
      (d.h ? d.h + ' Std. ' + d.m + ' Min.' : d.m + ' Min.') +
      ' bis zur Eröffnung. Erst schauen, dann handeln.'
    );
  }
  if (phase.key === 'range') return 'Die Open Range bildet sich. Heute nur zuschauen bis 16:00.';
  if (phase.key === 'closed')
    return 'Die Session ist vorbei. Ein Satz ins Journal, dann Feierabend.';
  return phase.hint;
}

function renderHomeBento() {
  const bento = $('#homeBento');
  if (!bento) return;
  const phase = homeSessionPhase();
  const day = homeTradingDay();
  const title = $('#todayGreeting');
  if (title) {
    const name = homeDisplayName();
    title.innerHTML = name
      ? escapeHtml(todayGreeting()) +
        ',<br><span class="home-title-grad">' +
        escapeHtml(name) +
        '.</span>'
      : escapeHtml(todayGreeting());
  }
  const tradingOn = typeof chrovaAreaOn !== 'function' || chrovaAreaOn('trading');
  const lead = $('#homeLead');
  if (lead)
    lead.textContent = tradingOn
      ? homeHeroLead(phase, day)
      : 'Ein Schritt nach dem anderen. Was ist dir heute wichtig?';
  const focusOn = typeof chrovaAreaOn !== 'function' || chrovaAreaOn('focus');
  const tomOn =
    tradingOn && (typeof learnPathPageUnlocked !== 'function' || learnPathPageUnlocked('vorwald'));
  const fabioOn =
    tradingOn && (typeof learnPathPageUnlocked !== 'function' || learnPathPageUnlocked('fabio'));
  bento.innerHTML =
    (tradingOn ? homeSessionTile(phase, day) + homeStopsTile(day) + homePnlTile(day) : '') +
    (tomOn ? homeTrackTile('tom') : '') +
    (fabioOn ? homeTrackTile('fabio') : '') +
    (tradingOn ? homeGateTile(day, phase) : '') +
    (focusOn ? homeStreakTile() : '') +
    (focusOn ? homeEventTile() : '') +
    (tradingOn ? homeAcademyTile() : '');
  homeBindTiles(bento);
  homeReveal();
  homeStartTimer();
  homeSyncTheme();
  renderHomeLower();
}

/* Countdown leise nachführen: jede halbe Minute, nur wenn sichtbar. */
function homeStartTimer() {
  if (homeTimer) return;
  homeTimer = setInterval(() => {
    if (document.hidden || !$('#today')?.classList.contains('active')) return;
    renderHomeBento();
  }, 30000);
}

function homeBindTiles(root, selector = '.bento-tile', keys = true) {
  if (keys)
    root.querySelectorAll('[role="button"]').forEach(tile => {
      tile.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          tile.click();
        }
      });
    });
  if (typeof motionReduced !== 'undefined' && motionReduced) return;
  root.querySelectorAll(selector).forEach(tile => {
    /* Karten unten bleiben stehen und werden mehrfach gebunden -- nur einmal. */
    if (tile.dataset.sheen === '1') return;
    tile.dataset.sheen = '1';
    tile.addEventListener('pointermove', event => {
      const box = tile.getBoundingClientRect();
      tile.style.setProperty('--mx', ((event.clientX - box.left) / box.width) * 100 + '%');
      tile.style.setProperty('--my', ((event.clientY - box.top) / box.height) * 100 + '%');
    });
  });
}

/* Scroll-Reveal für Kacheln und die Karten darunter. */
function homeReveal() {
  const reduced = typeof motionReduced !== 'undefined' ? motionReduced : false;
  const targets = [
    ...document.querySelectorAll('#homeBento [data-reveal]'),
    ...document.querySelectorAll('#homeLower > :not(.hide)'),
  ];
  if (reduced || typeof IntersectionObserver !== 'function') {
    targets.forEach(node => node.classList.add('is-in'));
    return;
  }
  document.documentElement.classList.add('home-motion');
  if (!homeRevealObserver) {
    homeRevealObserver = new IntersectionObserver(
      entries =>
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-in');
          homeRevealObserver.unobserve(entry.target);
        }),
      { rootMargin: '0px 0px -6% 0px', threshold: 0.08 },
    );
  }
  targets.forEach((node, i) => {
    if (node.classList.contains('is-in')) return;
    node.setAttribute('data-reveal', '');
    node.style.setProperty('--reveal-delay', Math.min(i, 8) * 55 + 'ms');
    homeRevealObserver.observe(node);
  });
}

/* ---------------- Unterer Teil: alte Karten als Bento ---------------- */

/* Der untere Teil von "Heute" bleibt in seiner Reihenfolge im DOM (die Module
   rendern weiter in ihre eigenen Karten), das Raster in styles-home.css ordnet
   nur die Optik. home.js legt drei Dinge drüber:
   - die Ringe-Kachel (Aufgaben, Gewohnheiten, Wasser wie bei der Watch),
   - einen Ring für die Stempeluhr (Netto gegen Soll),
   - das Datums-Badge an "Termine heute".
   Es wird nichts gespeichert und keine Funktion der Karten ersetzt. */

function homeLowerStats() {
  const tasks = typeof dailyTasks !== 'undefined' && Array.isArray(dailyTasks) ? dailyTasks : [];
  const habitList = typeof habits !== 'undefined' && Array.isArray(habits) ? habits : [];
  const habitDone =
    typeof isHabitDoneOn === 'function'
      ? habitList.filter(habit => isHabitDoneOn(habit.id)).length
      : 0;
  const waterGoal =
    typeof hydrationGoalMl !== 'undefined' && Number(hydrationGoalMl) > 0
      ? Number(hydrationGoalMl)
      : 0;
  const waterMl = typeof hydrationAmountMl !== 'undefined' ? Number(hydrationAmountMl) || 0 : 0;
  let workNet = 0;
  let workTarget = 0;
  let workMode = 'aus';
  if (typeof workReady !== 'undefined' && workReady && typeof workStamps === 'function') {
    const stamps = workStamps();
    workNet = workNetSeconds(stamps, Date.now());
    workTarget = workTargetFor(workDayKey()).soll;
    workMode = typeof workState === 'function' ? workState(stamps) : 'aus';
  }
  const training = typeof todayTrainingSession === 'function' ? todayTrainingSession() : null;
  const events = typeof todayEvents === 'function' ? todayEvents() : [];
  return {
    tasks: { done: tasks.filter(task => task.is_completed).length, total: tasks.length },
    habits: { done: habitDone, total: habitList.length },
    water: { done: waterMl, total: waterGoal },
    work: { net: workNet, target: workTarget, state: workMode },
    training,
    events: events.length,
  };
}

/* Anteil 0..1, sicher gegen 0/0. */
function homeShare(part) {
  return part && part.total ? Math.max(0, Math.min(1, part.done / part.total)) : 0;
}

/* Wie viel vom Tag geschafft ist: Mittel der Ringe, die etwas zu tun haben. */
function homeDayScore(stats) {
  const parts = [stats.tasks, stats.habits, stats.water].filter(part => part.total > 0);
  if (!parts.length) return 0;
  return Math.round((parts.reduce((sum, part) => sum + homeShare(part), 0) / parts.length) * 100);
}

function homeRingsSvg(stats) {
  const rings = [
    ['tasks', 52, homeShare(stats.tasks)],
    ['habits', 39, homeShare(stats.habits)],
    ['water', 26, homeShare(stats.water)],
  ];
  return (
    '<svg class="home-rings" viewBox="0 0 120 120" aria-hidden="true">' +
    rings
      .map(([key, r, share]) => {
        const c = 2 * Math.PI * r;
        return (
          '<circle class="rings-track rings-' +
          key +
          '" cx="60" cy="60" r="' +
          r +
          '"/>' +
          '<circle class="rings-fill rings-' +
          key +
          '" cx="60" cy="60" r="' +
          r +
          '" style="stroke-dasharray:' +
          c.toFixed(1) +
          ';--ring-off:' +
          (c * (1 - share)).toFixed(1) +
          '"/>'
        );
      })
      .join('') +
    '</svg>'
  );
}

function homeLiters(ml) {
  return (Math.round((Number(ml) || 0) / 50) / 20).toFixed(2).replace('.', ',');
}

function homeHours(seconds) {
  const min = Math.max(0, Math.round((Number(seconds) || 0) / 60));
  return Math.floor(min / 60) + ':' + String(min % 60).padStart(2, '0');
}

function homeRingsTile(stats) {
  const score = homeDayScore(stats);
  const legend = [
    ['tasks', 'Aufgaben', stats.tasks.done, '/' + stats.tasks.total, '.today-tasks-card'],
    ['habits', 'Gewohnheiten', stats.habits.done, '/' + stats.habits.total, '#habitCard'],
    [
      'water',
      'Trinken',
      homeLiters(stats.water.done),
      '/' + homeLiters(stats.water.total) + ' L',
      '#hydrationSlot',
    ],
  ];
  const work = stats.work.state === 'aus' ? '–' : homeHours(stats.work.net) + ' h';
  const training = stats.training
    ? escapeHtml(stats.training.title || stats.training.name || 'erledigt') + ' ✓'
    : 'offen';
  return (
    '<div class="rings-head"><div class="tile-eyebrow">Dein Tag in Ringen</div>' +
    '<span class="rings-score" aria-label="' +
    score +
    ' Prozent vom Tag geschafft"><b>' +
    score +
    '</b><small>%</small></span></div>' +
    '<div class="rings-body">' +
    '<div class="rings-visual">' +
    homeRingsSvg(stats) +
    '</div>' +
    '<ul class="rings-legend">' +
    legend
      .map(
        ([key, label, done, rest, target]) =>
          '<li><button type="button" class="rings-item rings-' +
          key +
          '" onclick="homeScrollTo(\'' +
          target +
          '\')"><i aria-hidden="true"></i><span>' +
          label +
          '</span><b>' +
          escapeHtml(String(done)) +
          '<small>' +
          escapeHtml(rest) +
          '</small></b></button></li>',
      )
      .join('') +
    '</ul></div>' +
    '<div class="rings-chips">' +
    '<button type="button" class="rings-chip chip-work" onclick="homeScrollTo(\'#workCard\')"><span>Arbeitszeit</span><b>' +
    escapeHtml(work) +
    '</b></button>' +
    '<button type="button" class="rings-chip chip-training" onclick="showPage(\'fitness\')"><span>Training</span><b>' +
    training +
    '</b></button>' +
    '<button type="button" class="rings-chip chip-events" onclick="showPage(\'calendar\')"><span>Termine</span><b>' +
    stats.events +
    '</b></button>' +
    '</div>'
  );
}

function homeScrollTo(selector) {
  const node = document.querySelector(selector);
  if (!node) return;
  const reduced = typeof motionReduced !== 'undefined' && motionReduced;
  node.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
}

/* Kleiner Ring an der Stempeluhr: Netto gegen das Soll des Tages. */
function homeWorkRing(stats) {
  const box = $('#homeWorkRing');
  if (!box) return;
  if (!stats.work.target || stats.work.state === 'aus') {
    box.innerHTML = '';
    box.classList.add('hide');
    return;
  }
  box.classList.remove('hide');
  box.innerHTML = homeRing(stats.work.net, stats.work.target, 'ring-work');
  box.setAttribute(
    'title',
    homeHours(stats.work.net) + ' von ' + homeHours(stats.work.target) + ' h Soll',
  );
}

function homeDateBadge() {
  const box = $('#todayNextSection');
  if (!box) return;
  const now = new Date();
  box.dataset.day = String(now.getDate());
  box.dataset.weekday = new Intl.DateTimeFormat('de-DE', { weekday: 'short' })
    .format(now)
    .replace('.', '');
}

function renderHomeLower() {
  const tile = $('#homeRings');
  if (!tile) return;
  /* Wird aus fremden Render-Funktionen gerufen: ein Fehler hier darf die
     Aufgaben, Gewohnheiten oder die Stempeluhr nie mitreissen. */
  try {
    const stats = homeLowerStats();
    tile.innerHTML = homeRingsTile(stats);
    homeWorkRing(stats);
    homeDateBadge();
    const lower = $('#homeLower');
    if (lower) homeBindTiles(lower, '.home-lower > .card, #homeRings, #hydrationCard', false);
    homeReveal();
  } catch (error) {
    console.warn('home.js: Ringe konnten nicht gezeichnet werden.', error);
  }
}

/* ---------------- Hell / Dunkel ---------------- */

function homeThemeSetting() {
  try {
    if (typeof chrovaReadStorage === 'function' && currentUser && currentUser.id) {
      return chrovaReadStorage(HOME_THEME_KEY) || 'auto';
    }
    return localStorage.getItem(HOME_THEME_KEY) || 'auto';
  } catch (error) {
    return 'auto';
  }
}

function homeResolvedTheme() {
  const setting = homeThemeSetting();
  if (setting !== 'auto') return setting;
  return typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: light)').matches
    ? 'light'
    : 'dark';
}

function homeSyncTheme(pageId = $('.page.active')?.id) {
  const onHome = pageId === 'today';
  /* Hell/Dunkel gilt jetzt auf allen Seiten (design.js + styles-ds.css).
     home-light bleibt für die Startseiten-Regeln in styles-home.css. */
  const light = homeResolvedTheme() === 'light';
  document.body.classList.toggle('home-page', onHome);
  document.body.classList.toggle('home-light', onHome && light);
  if (typeof dsSyncPage === 'function') dsSyncPage(pageId, light);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', light ? '#f5f5f7' : '#080b12');
  const btn = $('#homeThemeBtn');
  if (btn) {
    const setting = homeThemeSetting();
    btn.textContent = { auto: 'Auto', light: 'Hell', dark: 'Dunkel' }[setting] || 'Auto';
    btn.setAttribute('aria-label', 'Darstellung: ' + btn.textContent + ' (tippen zum Wechseln)');
  }
}

function cycleHomeTheme() {
  const order = ['auto', 'light', 'dark'];
  const next = order[(order.indexOf(homeThemeSetting()) + 1) % order.length];
  try {
    if (typeof chrovaWriteStorage === 'function' && currentUser && currentUser.id)
      chrovaWriteStorage(HOME_THEME_KEY, next);
    localStorage.setItem(HOME_THEME_KEY, next);
  } catch (error) {
    /* Ohne Speicher (privates Fenster) bleibt es bei Auto -- kein Absturz. */
  }
  homeSyncTheme();
}

if (typeof matchMedia === 'function') {
  matchMedia('(prefers-color-scheme: light)').addEventListener?.('change', () => homeSyncTheme());
}

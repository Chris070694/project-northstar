/* Trader DNA — Tom-Vorwald-Profil, Replay-Tracker und 50K-Plan.
   Persoenliche Awareness-Werte liegen nicht im Quellcode, sondern in
   public.trader_dna_private und nur fuer das Admin-Konto.
   Tracker-Eintraege liegen lokal im Browser (nicht im Journal).
   Der 50K-Plan ist der Challenge-Ablauf von IQ Capital nach Tom Vorwald und
   Patrick Nill. Seine Tages-Checkliste hat einen eigenen lokalen Schluessel
   und schreibt den Replay-Tracker nicht an. */

const TDNA_KEY = 'chris-trader-dna-replay-v1';
const TDNA_PLAN_KEY = 'chris-trader-dna-50k-check-v1';
const TDNA_MINUS = '\u2212';
const TDNA_DASH = '\u2013';
const TDNA_AVATARS = ['Counter', 'Swing', 'Breakout', 'Scalper'];
const TDNA_PLAN_ITEMS = [
  ['kalender', 'Kalender gecheckt'],
  ['zonen', 'Weekly/Daily Zonen markiert'],
  ['trades', 'Max. 2 Trades'],
  ['flat', '22:30 flat'],
];

const TDNA_NAT = { ja: 2, teils: 1, nein: 0 };
const TDNA_REGEL = { alle: 2, klein: 1, bruch: 0 };

const TDNA_FARBEN = [
  { name: 'Koralle', slug: 'koralle', sinn: 'Sein, Inspiration, Bewegung' },
  { name: 'Grün', slug: 'gruen', sinn: 'Empathie, Teamplayer, Harmonie' },
  { name: 'Blau', slug: 'blau', sinn: 'Ordnung, Struktur, Disziplin' },
  { name: 'Türkis', slug: 'tuerkis', sinn: 'Verbundenheit, Einfachheit, globale Verantwortung' },
  { name: 'Gelb', slug: 'gelb', sinn: 'Innovation, Fortschritt, Analyse' },
  { name: 'Rot', slug: 'rot', sinn: 'Durchsetzung, Macht, Tempo' },
  { name: 'Orange', slug: 'orange', sinn: 'Gewinnstreben, Erfolgsorientierung, Zielstrebigkeit' },
  { name: 'Lila', slug: 'lila', sinn: 'Loyalität, Tradition, Erfahrung' },
];

let traderDnaTrades = [];
let traderDnaLoaded = false;
let traderDnaStorageOk = true;
let traderDnaConfirmClear = false;
let traderDnaPlanMemory = null;
let traderDnaPersonal = null;
let traderDnaPersonalError = '';
let traderDnaRemoteReady = false;
let traderDnaForm = {
  avatar: 'Counter',
  stress: '2',
  nat: 'ja',
  regel: 'alle',
  erg: 'gewinn',
};

function traderDnaSign(n) {
  return n > 0 ? '+' + n : n < 0 ? TDNA_MINUS + Math.abs(n) : '0';
}

function traderDnaFmt1(n) {
  return n.toFixed(1).replace('.', ',');
}

function traderDnaPct(n, d) {
  return d === 0 ? TDNA_DASH : Math.round((n / d) * 100) + ' %';
}

function traderDnaScore(t) {
  return TDNA_NAT[t.nat] + TDNA_REGEL[t.regel] + (5 - t.stress);
}

function traderDnaIsTrade(x) {
  if (!x || typeof x !== 'object') return false;
  return (
    typeof x.id === 'number' &&
    TDNA_AVATARS.indexOf(x.avatar) !== -1 &&
    typeof x.stress === 'number' &&
    Object.prototype.hasOwnProperty.call(TDNA_NAT, x.nat) &&
    Object.prototype.hasOwnProperty.call(TDNA_REGEL, x.regel) &&
    (x.erg === 'gewinn' || x.erg === 'verlust' || x.erg === 'null')
  );
}

function traderDnaEnsureLoaded() {
  if (traderDnaLoaded) return;
  try {
    const raw =
      typeof chrovaReadStorage === 'function'
        ? chrovaReadStorage(TDNA_KEY)
        : localStorage.getItem(TDNA_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) traderDnaTrades = parsed.filter(traderDnaIsTrade);
    }
  } catch (err) {
    traderDnaStorageOk = false;
  }
  traderDnaLoaded = true;
}

function traderDnaPersist(next) {
  traderDnaTrades = next;
  try {
    const payload = JSON.stringify(next);
    if (typeof chrovaWriteStorage === 'function') chrovaWriteStorage(TDNA_KEY, payload);
    else localStorage.setItem(TDNA_KEY, payload);
    traderDnaStorageOk = true;
  } catch (err) {
    traderDnaStorageOk = false;
  }
  traderDnaPaintTracker();
}

function traderDnaStats() {
  return TDNA_AVATARS.map(a => {
    const list = traderDnaTrades.filter(t => t.avatar === a);
    const n = list.length;
    const avg = f => (n ? list.reduce((s, t) => s + f(t), 0) / n : 0);
    return {
      a,
      n,
      dna: avg(traderDnaScore),
      stress: avg(t => t.stress),
      natJa: list.filter(t => t.nat === 'ja').length,
      regelOk: list.filter(t => t.regel === 'alle').length,
      gewinn: list.filter(t => t.erg === 'gewinn').length,
      entschieden: list.filter(t => t.erg !== 'null').length,
    };
  });
}

function traderDnaVerdict() {
  const stats = traderDnaStats();
  const ranked = stats
    .filter(s => s.n > 0)
    .slice()
    .sort((x, y) => y.dna - x.dna || y.n - x.n);
  const leader = ranked.length ? ranked[0] : null;
  const tie = leader ? ranked.filter(s => Math.abs(s.dna - leader.dna) < 0.05).length > 1 : false;
  let text = '';
  if (leader && leader.n < 3) {
    text = 'Noch zu wenig Daten: Pro Avatar-Stil mindestens 3 Trades, bevor du etwas abliest.';
  } else if (leader && tie) {
    text = 'Aktuell liegen mehrere Stile beim DNA-Score gleichauf. Weiter testen.';
  } else if (leader) {
    text =
      'Aktuell vorne: ' +
      leader.a +
      ' mit DNA-Score ' +
      traderDnaFmt1(leader.dna) +
      ' von 9 aus ' +
      leader.n +
      ' Trades.';
  }
  return { stats, ranked, leader, tie, text };
}

function traderDnaNatLabel(v) {
  return v === 'ja' ? 'Ja' : v === 'teils' ? 'Teils' : 'Nein';
}

function traderDnaRegelLabel(v) {
  return v === 'alle' ? 'Alle gehalten' : v === 'klein' ? 'Kleiner Bruch' : 'Regelbruch';
}

function traderDnaErgLabel(v) {
  return v === 'gewinn' ? 'Gewinn' : v === 'verlust' ? 'Verlust' : '\u00b10';
}

function traderDnaCard(id, heading, caption, inner) {
  return (
    '<article class="card tdna-section" id="' +
    id +
    '"><h2>' +
    escapeHtml(heading) +
    '</h2>' +
    (caption ? '<p class="tdna-caption">' + escapeHtml(caption) + '</p>' : '') +
    inner +
    '</article>'
  );
}

function traderDnaCallout(lead, body, tone, kicker) {
  return (
    '<div class="tdna-callout' +
    (tone ? ' ' + tone : '') +
    '">' +
    (kicker ? '<span class="tdna-kicker">' + escapeHtml(kicker) + '</span>' : '') +
    '<b>' +
    escapeHtml(lead) +
    '</b><p>' +
    escapeHtml(body) +
    '</p></div>'
  );
}

function traderDnaQuote(text, cite) {
  return (
    '<blockquote class="tdna-quote"><p>' +
    escapeHtml(text) +
    '</p><cite>' +
    escapeHtml(cite) +
    '</cite></blockquote>'
  );
}

function traderDnaRows(rows) {
  return (
    '<div class="tdna-rows">' +
    rows
      .map(
        row =>
          '<div class="tdna-row"><small>' +
          escapeHtml(row.lead) +
          '</small><b>' +
          escapeHtml(row.title) +
          '</b><p>' +
          escapeHtml(row.detail) +
          '</p></div>',
      )
      .join('') +
    '</div>'
  );
}

function traderDnaSteps(steps) {
  return (
    '<ol class="tdna-steps">' +
    steps
      .map(
        (step, i) =>
          '<li><span>' +
          (i + 1) +
          '</span><div><b>' +
          escapeHtml(step.title) +
          '</b><p>' +
          escapeHtml(step.detail) +
          '</p></div></li>',
      )
      .join('') +
    '</ol>'
  );
}

function traderDnaKv(pairs) {
  return (
    '<dl class="tdna-kv">' +
    pairs
      .map(
        pair =>
          '<div><dt>' + escapeHtml(pair[0]) + '</dt><dd>' + escapeHtml(pair[1]) + '</dd></div>',
      )
      .join('') +
    '</dl>'
  );
}

function traderDnaFarben() {
  const scores = Array.isArray(traderDnaPersonal && traderDnaPersonal.farben)
    ? traderDnaPersonal.farben
    : [];
  return TDNA_FARBEN.map(meta => {
    const hit = scores.find(row => row && row.slug === meta.slug) || {};
    const ausdruck = Number(hit.ausdruck);
    const widerstand = Number(hit.widerstand);
    const umfeld = Number(hit.umfeld);
    return {
      ...meta,
      ausdruck: Number.isFinite(ausdruck) ? ausdruck : 0,
      anteil: hit.anteil ? String(hit.anteil) : TDNA_DASH,
      widerstand: Number.isFinite(widerstand) ? widerstand : 0,
      umfeld: Number.isFinite(umfeld) ? umfeld : 0,
    };
  });
}

function traderDnaHasPersonalPayload() {
  return Boolean(
    traderDnaPersonal &&
    Array.isArray(traderDnaPersonal.farben) &&
    traderDnaPersonal.farben.length &&
    Array.isArray(traderDnaPersonal.profilRows) &&
    traderDnaPersonal.profilRows.length,
  );
}

function traderDnaChart() {
  const rows = traderDnaFarben()
    .map(f => {
      const neg = (Math.abs(f.widerstand) / 60) * 100;
      const pos = (f.ausdruck / 60) * 100;
      return (
        '<div class="tdna-meter"><div class="tdna-meter-top"><b><i class="tdna-swatch tdna-swatch-' +
        f.slug +
        '" aria-hidden="true"></i>' +
        escapeHtml(f.name) +
        '</b><span>Widerstand ' +
        escapeHtml(traderDnaSign(f.widerstand)) +
        '</span><span>Ausdruck ' +
        escapeHtml(String(f.ausdruck)) +
        '</span></div><div class="tdna-track" aria-hidden="true"><span class="tdna-neg" style="width:' +
        neg.toFixed(2) +
        '%"></span><span class="tdna-pos" style="width:' +
        pos.toFixed(2) +
        '%"></span></div></div>'
      );
    })
    .join('');
  return (
    '<div class="tdna-chart" role="img" aria-label="Ausdruck und Widerstand je Farbe in Punkten">' +
    '<div class="tdna-chart-legend"><span>Widerstand (links)</span><span>Ausdruck (rechts)</span></div>' +
    rows +
    '</div>'
  );
}

function traderDnaFarbenCards() {
  return (
    '<div class="tdna-colors">' +
    traderDnaFarben()
      .map(
        (f, i) =>
          '<article class="tdna-color' +
          (i === 0 ? ' tdna-emph' : '') +
          '"><header><b><i class="tdna-swatch tdna-swatch-' +
          f.slug +
          '" aria-hidden="true"></i>' +
          escapeHtml(f.name) +
          '</b><span>Anteil ' +
          escapeHtml(f.anteil) +
          '</span></header><p><span class="tdna-lbl">Bedeutung laut Bericht</span> ' +
          escapeHtml(f.sinn) +
          '</p>' +
          traderDnaKv([
            ['Ausdruck', String(f.ausdruck)],
            ['Widerstand', traderDnaSign(f.widerstand)],
            ['Umfeld', traderDnaSign(f.umfeld)],
          ]) +
          '</article>',
      )
      .join('') +
    '</div>'
  );
}

function traderDnaProfilHtml() {
  const personal = traderDnaPersonal || {};
  return (
    traderDnaChart() +
    traderDnaFarbenCards() +
    traderDnaRows(personal.profilRows || []) +
    traderDnaQuote(
      'Alles was auf der positiven Seite ist, ist das, wie ihr geprägt seid und was euch ausmacht. Und alles das, was auf der negativen [Seite ist,] ist das, wogegen ihr unterbewusst Ablehnungen erzeugt.',
      'Tom Vorwald im Video zur Potenzialanalyse',
    ) +
    (personal.profilNote ? '<p class="tdna-note">' + escapeHtml(personal.profilNote) + '</p>' : '')
  );
}

function traderDnaAvatareHtml() {
  const avatare = [
    {
      name: 'Trendfolgender Breakout-Trader',
      pairs: [
        [
          'Charakter laut Tom',
          'Agierst mit dem Markt und der Masse, suchst Sicherheit und Bestätigung, orientierst dich an etablierten Strukturen',
        ],
        [
          'Stärken',
          'Bleibt im Trend, nimmt die maximale Bewegung mit, kann sich schon vor dem Breakout positionieren',
        ],
        ['Schwächen / Herausforderung', 'Braucht Geduld und muss kurzfristige Zweifel überwinden'],
        [
          'Markt & Werkzeuge',
          'Klare Situationen, in denen Angebot und Nachfrage aus dem Gleichgewicht geraten; Footprint, Market- und Volumenprofile',
        ],
        [
          'Trefferquote vs. CRV',
          'Buch nennt keine Zahl; laut Toms Videos ist das CRV bei Breakouts oft klein',
        ],
      ],
    },
    {
      name: 'Counter-Trader',
      pairs: [
        [
          'Charakter laut Tom',
          'Schwimmt gern gegen den Strom, unabhängig und eigenwillig, sucht Chancen in Übertreibungen',
        ],
        [
          'Stärken',
          'Starkes analytisches Denken, Geduld, findet Einstiege, wenn die Liquidität am Ende eines Trends nachlässt',
        ],
        [
          'Schwächen / Herausforderung',
          'Geduld und mentale Stärke, um den optimalen Einstieg abzuwarten',
        ],
        [
          'Markt & Werkzeuge',
          'Umkehrformationen, P- und B-Formationen, D-Balance; Footprint zeigt Erschöpfung von Käufern oder Verkäufern',
        ],
        [
          'Trefferquote vs. CRV',
          'Hohe Chance-Risiko-Verhältnisse; laut Toms Videos meist unter 50 % Trefferquote',
        ],
      ],
    },
    {
      name: 'Scalper',
      pairs: [
        [
          'Charakter laut Tom',
          'Aktiv, risikobewusst, liebt ständige Bewegung und schnelle Entscheidungen, braucht unmittelbares Feedback',
        ],
        ['Stärken', 'Hohe Energie, Kontrolle und Genauigkeit, blitzschnelle Entscheidungen'],
        [
          'Schwächen / Herausforderung',
          'Muss diszipliniert bleiben und das Risiko unter Kontrolle halten',
        ],
        [
          'Markt & Werkzeuge',
          'Sehr kurze Zeitfenster; Orderbuch und Footprint, Absorption, Speed, Spoofing',
        ],
        ['Trefferquote vs. CRV', 'Setzt auf hohe Trefferquoten'],
      ],
    },
    {
      name: 'Positions- bzw. Swing-Trader',
      pairs: [
        [
          'Charakter laut Tom',
          'Analytisch und strategisch, lässt sich von kurzfristigen Schwankungen nicht beirren, sieht die größere Perspektive',
        ],
        [
          'Stärken',
          'Innere Ruhe und Resilienz, verbindet Trend- und Counter-Elemente, nutzt Daytrading-Setups für bessere Einstiege',
        ],
        [
          'Schwächen / Herausforderung',
          'Braucht Geduld und Vertrauen in die Strategie über längere Zeiträume',
        ],
        [
          'Markt & Werkzeuge',
          'Längerer Horizont plus Makro; Volume-Profile-Composite und Business-Zonen im Market Profiling',
        ],
        [
          'Trefferquote vs. CRV',
          'Gesetz der großen Zahlen und hohe CRV statt kurzfristiger Trefferquote',
        ],
      ],
    },
  ];
  const cards = avatare
    .map(
      a =>
        '<article class="tdna-block"><h3>' +
        escapeHtml(a.name) +
        '</h3>' +
        traderDnaKv(a.pairs) +
        '</article>',
    )
    .join('');
  return (
    '<div class="tdna-blocks">' +
    cards +
    '</div>' +
    traderDnaQuote(
      'Der Schlüssel liegt in der Dualität zwischen einer klaren, erprobten Strategie mit positiven Erwartungswert und einer Strategie, die genau zu „dir“ passt.',
      'Tom Vorwald, „Die Vier Trader Avatare“',
    ) +
    '<h3>Was Tom über Farben und Avatare sagt</h3>' +
    traderDnaRows([
      {
        lead: 'Swing',
        title: 'Koralle, Grün, Türkis vorne',
        detail:
          'Sind Koralle, Grün und Türkis auf der Ausdrucksseite sehr exponiert und das schnelle Umsetzungsstarke weniger, sollte diese Person laut Tom keine schnellen Scalping- oder Breakout-Strategien handeln. Sie will Feedback vom Markt oder aus dem Team und wartet bei einem Setup auf Bestätigung.',
      },
      {
        lead: 'Blau',
        title: 'Tagebuch und Stops',
        detail:
          'Wer kein oder kaum Blau hat oder es unterbewusst ablehnt, wird laut Tom „niemals in der Lage sein, ein vernünftiges Trading Tagebuch zu führen“ und seine Stops einzuhalten; spätestens nach dem fünften, sechsten Stop-Loss fange so jemand an zu zocken.',
      },
      {
        lead: 'Breakout',
        title: 'Orange, Blau, Rot',
        detail:
          'Ein Breakout-Trader muss laut Tom Orange in gesundem Maß, Blau im bewussten Feld und Rot haben. Mit Grün oder Violett (Lila) als stärkster Ausprägung komme er nicht auf den Punkt in die Umsetzung.',
      },
      {
        lead: 'Grün',
        title: 'Swing im Team',
        detail:
          'Grün ist im Trading laut Tom nicht immer zielführend, im Swing-Trading aber gut, wenn man mit anderen Analysten zusammenarbeiten möchte. Zu viel Grün erschwert die Umsetzung ohne Feedback.',
      },
    ])
  );
}

function traderDnaPassungHtml() {
  const personal = traderDnaPersonal || {};
  const rows = Array.isArray(personal.passungRows) ? personal.passungRows : [];
  const cards = rows
    .map(
      row =>
        '<article class="tdna-block tdna-fit-' +
        row.tone +
        '"><header><h3>' +
        escapeHtml(row.name) +
        '</h3><span class="tdna-fit">' +
        escapeHtml(row.fit) +
        '</span></header>' +
        traderDnaKv([
          ['Was in deinem Profil dafür spricht', row.pro],
          ['Was dagegen spricht', row.con],
          ['Passung (Hypothese)', row.fit],
        ]) +
        '</article>',
    )
    .join('');
  return (
    '<p class="tdna-kicker">Replay-Hypothese</p>' +
    '<div class="tdna-blocks">' +
    cards +
    '</div>' +
    (personal.passungNote
      ? '<p class="tdna-note">' + escapeHtml(personal.passungNote) + '</p>'
      : '') +
    '<h3>So übersetzt sich das auf dein DeepCharts-Setup</h3>' +
    traderDnaSteps([
      {
        title: '15 Minuten Vorbereitung',
        detail:
          'NQ 30m Wochen-Profil: War die Vorwoche Balance oder Trend, steigt, fällt oder stagniert der Wochen-VPOC? NQ 30m Tages-Profil: Vortags-POC, Value Area, Tails und offene Vortags-POCs (POC „Till Interaction“).',
      },
      {
        title: 'Kontext festlegen',
        detail:
          'Eröffnet der NQ innerhalb der Vortags-Value-Area, ist eher ein Balance-Tag wahrscheinlich; außerhalb ist ein Trendtag möglich. Balance heißt bei Tom: oben short, unten long, zurück zum fairen Preis.',
      },
      {
        title: 'Idee, Beweis, Risiko',
        detail:
          'Idee aus dem Kontext, Beweis erst im NQ 5m Footprint (Tick Grouping 4): Absorption oder Erschöpfung am Level. Stop dorthin, wo die Idee widerlegt ist, an der Volumenstruktur statt an festen Punkten.',
      },
      {
        title: 'Auf Bestätigung warten',
        detail:
          'Passt zu deinem Profil: kein Einstieg ohne Bestätigung. Lieber den Pullback abwarten als den Ausbruch jagen; an Trendtagen höchstens ein Pullback in Trendrichtung.',
      },
      {
        title: 'Ausführung im MNQ',
        detail:
          'Im MNQ 5m Execution-Chart bzw. Chart DOM die Order mit vorher festgelegtem Stop und Ziel setzen und die Positionsgröße aus dem Stop-Abstand berechnen.',
      },
      {
        title: 'Getrennt journalen',
        detail:
          'Tom trackt Strategien getrennt. Trag jeden Replay-Trade unten im Tracker mit seinem Avatar-Stil ein.',
      },
    ])
  );
}

function traderDnaPsycheHtml() {
  const fallen = Array.isArray(traderDnaPersonal && traderDnaPersonal.psycheFallen)
    ? traderDnaPersonal.psycheFallen
    : [];
  const cards = fallen
    .map(
      row =>
        '<article class="tdna-block"><h3>' +
        escapeHtml(row[0]) +
        '</h3>' +
        traderDnaKv([
          ['Falle', row[0]],
          ['Woher sie kommt', row[1]],
          ['Schutzregel', row[2]],
        ]) +
        '</article>',
    )
    .join('');
  return (
    '<div class="tdna-blocks">' +
    cards +
    '</div>' +
    '<h3>Toms harte Schutzregeln</h3>' +
    traderDnaRows([
      {
        lead: '1',
        title: 'Exit vor Entry',
        detail:
          'Erst Stop und Ziel festlegen, dann den Einstieg suchen. Der Stop gehört dorthin, wo die Handelsidee ungültig ist, nicht auf feste Punkte.',
      },
      {
        lead: '2',
        title: 'Idee + Beweis + Risiko',
        detail:
          'Eine Idee aus dem Kontext, ein Beweis durch das Setup und ein vorab definiertes Risiko. Ohne alle drei kein Trade.',
      },
      {
        lead: '3',
        title: '15 Minuten Vorbereitung',
        detail:
          'Wo stehe ich, Vorwoche und Vortag lesen, Levels übertragen, Ziel, Risiko und Setup-Typ festlegen, dann warten.',
      },
      {
        lead: '4',
        title: 'Neutralität',
        detail:
          'Tom beschreibt als Ziel einen Zustand von Gelassenheit und innerer Neutralität. Emotion und Risikomanagement müssen laut seinem Plan zu 100 % sitzen.',
      },
      {
        lead: '5',
        title: 'Risiko im Griff',
        detail:
          '„Du hast immer nur eins im Griff und das ist dein Risiko.“ Positionsgröße aus Stop-Abstand und Risiko berechnen; Tom nennt Beispiele wie 0,5 % statt pauschal 1 %.',
      },
    ])
  );
}

function traderDnaSeg(field, options) {
  return (
    '<div class="tdna-seg">' +
    options
      .map(opt => {
        const on = String(traderDnaForm[field]) === String(opt.value);
        return (
          '<button type="button" class="tdna-seg-btn' +
          (on ? ' is-on' : '') +
          '" aria-pressed="' +
          (on ? 'true' : 'false') +
          '" onclick="traderDnaSet(\'' +
          field +
          "','" +
          opt.value +
          '\')">' +
          escapeHtml(opt.label) +
          '</button>'
        );
      })
      .join('') +
    '</div>'
  );
}

function traderDnaField(label, control) {
  return (
    '<div class="tdna-field"><div class="tdna-label">' +
    escapeHtml(label) +
    '</div>' +
    control +
    '</div>'
  );
}

function traderDnaBars(verdict) {
  if (!verdict.ranked.length) return '';
  const top = verdict.leader && !verdict.tie ? verdict.leader.a : '';
  return (
    '<div class="tdna-bars">' +
    verdict.ranked
      .map(s => {
        const value = Math.round(s.dna * 10) / 10;
        const width = Math.max(0, Math.min(100, (value / 9) * 100));
        return (
          '<div class="tdna-bar' +
          (s.a === top ? ' is-top' : '') +
          '"><div class="tdna-bar-label"><span>' +
          escapeHtml(s.a + ' (' + s.n + ' Trades)') +
          '</span><b>' +
          escapeHtml(traderDnaFmt1(s.dna) + ' / 9') +
          '</b></div><div class="tdna-bar-track"><i style="width:' +
          width.toFixed(1) +
          '%"></i></div></div>'
        );
      })
      .join('') +
    '</div>'
  );
}

function traderDnaTrackerHtml() {
  const total = traderDnaTrades.length;
  const verdict = traderDnaVerdict();
  const regelBruch = traderDnaTrades.filter(t => t.regel === 'bruch').length;
  const count = traderDnaLoaded
    ? total +
      ' von 20 Trades erfasst' +
      (total >= 20 ? ' · 20 erreicht, gern bis 30 weitermachen' : '')
    : 'Lade gespeicherte Trades …';
  const clearLabel = traderDnaConfirmClear ? 'Wirklich alles löschen?' : 'Alles zurücksetzen';
  const stats = verdict.stats
    .map(
      s =>
        '<article class="tdna-stat"><small>Avatar-Stil</small><b>' +
        escapeHtml(s.a) +
        '</b>' +
        traderDnaKv([
          ['Trades', String(s.n)],
          ['DNA-Score', s.n ? traderDnaFmt1(s.dna) : TDNA_DASH],
          ['Ø Stress', s.n ? traderDnaFmt1(s.stress) : TDNA_DASH],
          ['Natürlich: Ja', s.n ? traderDnaPct(s.natJa, s.n) : TDNA_DASH],
          ['Alle Regeln', s.n ? traderDnaPct(s.regelOk, s.n) : TDNA_DASH],
          ['Trefferquote', s.entschieden ? traderDnaPct(s.gewinn, s.entschieden) : TDNA_DASH],
        ]) +
        '</article>',
    )
    .join('');
  const log = traderDnaTrades
    .map(
      (t, i) =>
        '<article class="tdna-trade"><span class="tdna-nr">' +
        (i + 1) +
        '</span>' +
        traderDnaKv([
          ['#', String(i + 1)],
          ['Stil', t.avatar],
          ['Stress', String(t.stress)],
          ['Natürlich', traderDnaNatLabel(t.nat)],
          ['Regeln', traderDnaRegelLabel(t.regel)],
          ['Ergebnis', traderDnaErgLabel(t.erg)],
          ['Score', String(traderDnaScore(t))],
        ]) +
        '<button type="button" class="btn tdna-del" onclick="traderDnaRemove(' +
        t.id +
        ')">Löschen</button></article>',
    )
    .join('');
  let ergebnis = '';
  if (total > 0) {
    ergebnis =
      (verdict.text ? '<p class="tdna-verdict">' + escapeHtml(verdict.text) + '</p>' : '') +
      traderDnaBars(verdict) +
      '<div class="tdna-stats">' +
      stats +
      '</div><p class="tdna-note">Regelbrüche insgesamt: ' +
      regelBruch +
      ' von ' +
      total +
      ' Trades. DNA-Score pro Trade = natürlich (Ja 2, Teils 1, Nein 0) + Regel-Treue (alle 2, kleiner Bruch 1, Regelbruch 0) + (5 ' +
      TDNA_MINUS +
      ' Stress), also 0 bis 9 Punkte. Das Ergebnis fließt bewusst nicht ein: Nach Toms Rechnung braucht es rund 300 Trades, bis Trefferquote und Verlustserien belastbar sind.</p>' +
      (log ? '<div class="tdna-log">' + log + '</div>' : '');
  }
  const warn = traderDnaStorageOk
    ? ''
    : '<p class="tdna-warn">Der Browser lässt hier kein lokales Speichern zu. Deine Einträge bleiben nur erhalten, solange diese Seite offen ist.</p>';
  return (
    '<div class="tdna-fields">' +
    traderDnaField(
      'Getesteter Avatar-Stil',
      traderDnaSeg(
        'avatar',
        TDNA_AVATARS.map(a => ({ value: a, label: a })),
      ),
    ) +
    traderDnaField(
      'Stress-Level (1 = ganz ruhig, 5 = sehr angespannt)',
      traderDnaSeg(
        'stress',
        ['1', '2', '3', '4', '5'].map(n => ({ value: n, label: n })),
      ),
    ) +
    traderDnaField(
      'Hat sich natürlich angefühlt?',
      traderDnaSeg('nat', [
        { value: 'ja', label: 'Ja' },
        { value: 'teils', label: 'Teils' },
        { value: 'nein', label: 'Nein' },
      ]),
    ) +
    traderDnaField(
      'Regel-Treue',
      traderDnaSeg('regel', [
        { value: 'alle', label: 'Alle gehalten' },
        { value: 'klein', label: 'Kleiner Bruch' },
        { value: 'bruch', label: 'Regelbruch' },
      ]),
    ) +
    traderDnaField(
      'Ergebnis (optional, für dich)',
      traderDnaSeg('erg', [
        { value: 'gewinn', label: 'Gewinn' },
        { value: 'verlust', label: 'Verlust' },
        { value: 'null', label: '\u00b10' },
      ]),
    ) +
    '</div><div class="tdna-actions"><button type="button" class="btn primary" onclick="traderDnaAdd()">Trade ' +
    (total + 1) +
    ' speichern</button><button type="button" class="btn" onclick="traderDnaUndo()"' +
    (total === 0 ? ' disabled' : '') +
    '>Letzten löschen</button><button type="button" class="btn' +
    (traderDnaConfirmClear ? ' danger' : '') +
    '" onclick="traderDnaClear()"' +
    (total === 0 ? ' disabled' : '') +
    '>' +
    escapeHtml(clearLabel) +
    '</button><span class="tdna-count">' +
    escapeHtml(count) +
    '</span></div>' +
    warn +
    ergebnis
  );
}

function traderDnaToday() {
  const d = new Date();
  const p = n => String(n).padStart(2, '0');
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
}

function traderDnaPlanBlank(ok) {
  return { date: traderDnaToday(), checks: {}, ok: ok !== false };
}

function traderDnaPlanRead() {
  let raw = null;
  try {
    raw =
      typeof chrovaReadStorage === 'function'
        ? chrovaReadStorage(TDNA_PLAN_KEY)
        : localStorage.getItem(TDNA_PLAN_KEY);
  } catch (err) {
    return traderDnaPlanBlank(false);
  }
  if (!raw) return traderDnaPlanBlank(true);
  let parsed = null;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    return traderDnaPlanBlank(true);
  }
  const today = traderDnaToday();
  if (!parsed || parsed.date !== today || !parsed.checks || typeof parsed.checks !== 'object') {
    return traderDnaPlanBlank(true);
  }
  const checks = {};
  TDNA_PLAN_ITEMS.forEach(item => {
    checks[item[0]] = parsed.checks[item[0]] === true;
  });
  return { date: today, checks, ok: true };
}

function traderDnaPlanView() {
  const today = traderDnaToday();
  if (traderDnaPlanMemory && traderDnaPlanMemory.date === today) return traderDnaPlanMemory;
  traderDnaPlanMemory = null;
  return traderDnaPlanRead();
}

function traderDnaRules(rows) {
  return (
    '<div class="tdna-rules">' +
    rows
      .map(
        row =>
          '<div class="tdna-rule"><small>' +
          escapeHtml(row.label) +
          '</small><b>' +
          escapeHtml(row.value) +
          '</b>' +
          (row.detail ? '<p>' + escapeHtml(row.detail) + '</p>' : '') +
          '</div>',
      )
      .join('') +
    '</div>'
  );
}

function traderDnaPoints(items) {
  return (
    '<ul class="tdna-points">' +
    items.map(item => '<li>' + escapeHtml(item) + '</li>').join('') +
    '</ul>'
  );
}

function traderDnaSlots(slots) {
  return (
    '<ol class="tdna-slots">' +
    slots
      .map(slot => {
        const body = slot.points
          ? traderDnaPoints(slot.points)
          : '<p>' + escapeHtml(slot.detail) + '</p>';
        return (
          '<li><b>' +
          escapeHtml(slot.when) +
          '</b><div><strong>' +
          escapeHtml(slot.title) +
          '</strong>' +
          body +
          '</div></li>'
        );
      })
      .join('') +
    '</ol>'
  );
}

function traderDnaSizeRows(rows) {
  return (
    '<div class="tdna-size">' +
    rows
      .map(
        row =>
          '<div class="tdna-size-row"><span><b>' +
          escapeHtml(row[0]) +
          '</b><small>' +
          escapeHtml(row[1]) +
          '</small></span><span><b>' +
          escapeHtml(row[2]) +
          '</b><small>' +
          escapeHtml(row[3]) +
          '</small></span></div>',
      )
      .join('') +
    '</div>'
  );
}

function traderDnaModes(modes) {
  return (
    '<div class="tdna-modes">' +
    modes
      .map(
        mode =>
          '<article class="tdna-mode' +
          (mode.tone ? ' ' + mode.tone : '') +
          '"><small>' +
          escapeHtml(mode.kicker) +
          '</small><b>' +
          escapeHtml(mode.title) +
          '</b><p>' +
          escapeHtml(mode.detail) +
          '</p></article>',
      )
      .join('') +
    '</div>'
  );
}

function traderDnaPhaseCard(kicker, title, inner) {
  return (
    '<article class="card tdna-phase-card"><span class="tdna-kicker">' +
    escapeHtml(kicker) +
    '</span><h3>' +
    escapeHtml(title) +
    '</h3>' +
    inner +
    '</article>'
  );
}

function traderDnaPlanCheckHtml() {
  const state = traderDnaPlanView();
  const done = TDNA_PLAN_ITEMS.filter(item => state.checks[item[0]]).length;
  const buttons = TDNA_PLAN_ITEMS.map(item => {
    const on = Boolean(state.checks[item[0]]);
    return (
      '<button type="button" class="tdna-check' +
      (on ? ' is-on' : '') +
      '" aria-pressed="' +
      (on ? 'true' : 'false') +
      '" onclick="traderDnaPlanToggle(\'' +
      item[0] +
      '\')"><span class="tdna-check-mark" aria-hidden="true"></span><span>' +
      escapeHtml(item[1]) +
      '</span></button>'
    );
  }).join('');
  const warn = state.ok
    ? ''
    : '<p class="tdna-warn">Die Checkliste bleibt in dieser Sitzung, Speichern ist gerade nicht möglich.</p>';
  const fertig =
    done === TDNA_PLAN_ITEMS.length
      ? '<p class="tdna-check-done">Phase 1 für heute sitzt.</p>'
      : '';
  return (
    '<div class="tdna-check-head"><b>Heute abhaken</b><span>' +
    done +
    ' von ' +
    TDNA_PLAN_ITEMS.length +
    '</span></div><div class="tdna-checks">' +
    buttons +
    '</div>' +
    fertig +
    warn +
    '<p class="tdna-note">Gilt nur für heute auf diesem Gerät und setzt sich morgen zurück.</p>'
  );
}

function traderDnaPaintPlan() {
  const box = $('#traderDnaPlanCheck');
  if (!box) return;
  box.innerHTML = traderDnaPlanCheckHtml();
}

function traderDnaPlanToggle(id) {
  if (!TDNA_PLAN_ITEMS.some(item => item[0] === id)) return;
  const state = traderDnaPlanView();
  const checks = {};
  TDNA_PLAN_ITEMS.forEach(item => {
    checks[item[0]] = Boolean(state.checks[item[0]]);
  });
  checks[id] = !checks[id];
  const next = { date: traderDnaToday(), checks, ok: true };
  try {
    const payload = JSON.stringify({ date: next.date, checks: next.checks });
    if (typeof chrovaWriteStorage === 'function') chrovaWriteStorage(TDNA_PLAN_KEY, payload);
    else localStorage.setItem(TDNA_PLAN_KEY, payload);
    traderDnaPlanMemory = null;
  } catch (err) {
    next.ok = false;
    traderDnaPlanMemory = next;
  }
  traderDnaPaintPlan();
}

function traderDnaPlanSection() {
  const dash = TDNA_DASH;
  const minus = TDNA_MINUS;
  const geld = (a, b) => '$' + a + dash + '$' + b;
  return (
    '<div id="tdna-50k" class="tdna-plan" role="region" aria-label="50K-Plan">' +
    traderDnaCard(
      'tdna-50k-regeln',
      '50K-Plan',
      'IQ Capital 50K · Challenge-Ablauf (Tom Vorwald / Patrick Nill)',
      '<p class="tdna-note">Market Profile, PbD, Orderflow und Footprint.</p><h3>50K-Rahmenregeln</h3><p class="tdna-caption">IQ Capital Futures</p>' +
        traderDnaRules([
          { label: 'Profit Target', value: '$3.000' },
          {
            label: 'Max Drawdown',
            value: '$2.000 EOD Trailing',
            detail: 'Bei Core MPL $3.000. Nur am Tagesende geprüft, Intraday darf atmen.',
          },
          {
            label: 'Daily Loss Limit',
            value: '$1.000 / $1.300',
            detail: 'Core DLL $1.000, Flex $1.300.',
          },
          {
            label: 'Eigenes Tages-Stopp',
            value: minus + '$350',
            detail: 'max. ' + minus + '$350 und max. 2 Trades/Tag.',
          },
          {
            label: 'Kein Overnight',
            value: '22:45 Uhr MEZ',
            detail:
              'Automatischer Zwangsclose um 22:45 Uhr MEZ (16:45 NY) → selbst spätestens 22:30 Uhr MEZ flat.',
          },
          {
            label: 'Inaktivität',
            value: '8 Tage',
            detail: 'mind. 1 Trade alle 8 Tage.',
          },
          {
            label: 'Funded-Phase (Core)',
            value: '30 %',
            detail: '30-%-Consistency-Regel.',
          },
        ]),
    ) +
    traderDnaPhaseCard(
      'Phase 0',
      'Vor dem Start',
      '<p class="tdna-caption">DeepCharts-Replay</p>' +
        traderDnaPoints([
          'Zuerst 20' +
            dash +
            '30 blinde Replay-Trades mit exakter 50K-Größe (2' +
            dash +
            '4 MNQ, ' +
            geld('150', '200') +
            ' Risiko/Trade) im Trader-DNA-Tracker loggen.',
          'Erst live starten, wenn Stop, Target und max. 2 Trades/Tag ruhig sitzen.',
        ]) +
        '<p class="tdna-phase-link"><button type="button" class="btn" onclick="traderDnaGo(\'tdna-tracker\')">Im Replay-Tracker loggen</button></p>',
    ) +
    traderDnaPhaseCard(
      'Phase 1',
      'Täglicher Ablauf',
      '<p class="tdna-caption">Zeiten in MEZ</p>' +
        traderDnaSlots([
          {
            when: 'Vor 15:30',
            title: '15 Min Vorbereitung, Pflicht',
            points: [
              'Wirtschaftskalender checken (CPI, FOMC, NFP → 5 Min vor/nach Release nicht blind rein).',
              'Weekly-Chart (NQ 30 m) für Richtung & Weekly VAH / VAL / Naked POCs.',
              'Daily-Chart (NQ 30 m) für Vortags-VAH / VAL / POC & Balance vs. Trend.',
              '1' +
                dash +
                '2 konkrete Preiszonen festlegen (kommt der Kurs nicht hin → kein Trade).',
            ],
          },
          {
            when: '15:30' + dash + '16:00',
            title: 'US Open',
            detail:
              'Nur beobachten ' +
              dash +
              ' erste Hektik rauslassen, Initial Balance und ersten Impuls abwarten.',
          },
          {
            when: '16:00' + dash + '21:00',
            title: 'Trade-Fenster',
            detail: 'Ruhig auf dein Setup warten (max. 2 Trades/Tag).',
          },
          {
            when: '22:30',
            title: 'Spätestens flat',
            detail:
              'Alle Positionen manuell schließen + 5 Min Journal-Eintrag in Chrova (Regeltreue > PnL).',
          },
        ]) +
        '<div id="traderDnaPlanCheck" class="tdna-checklist">' +
        traderDnaPlanCheckHtml() +
        '</div>',
    ) +
    traderDnaPhaseCard(
      'Phase 2',
      'Der genaue Trade-Ablauf',
      '<p class="tdna-caption">Idee → Exit → Beweis → Entry</p>' +
        traderDnaSteps([
          {
            title: 'Idee',
            detail:
              'Kurs erreicht die vorgeplante Weekly- oder Daily-Zone und baut eine saubere PbD-Struktur (Impuls → Range/Balance auf 15m/30m).',
          },
          {
            title: 'Exit vor Entry',
            detail:
              'Toms goldene Regel: Stop knapp außerhalb der Zone/Range (Idee widerlegt). Take-Profit am gegenüberliegenden Range-Rand, Vortags-POC oder Impuls-Start. Nur handeln ab mind. 1:2 CRV.',
          },
          {
            title: 'Beweis',
            detail:
              'NQ 5 m Footprint. Auf Orderflow-Bestätigung warten: Absorption, Candle-POC dreht in Trade-Richtung, Gegenseite läuft sich fest.',
          },
          {
            title: 'Entry',
            detail:
              'MNQ 5 m. Kontrakte exakt nach der Stop-Größe berechnen (' +
              geld('150', '200') +
              ' ÷ (Stop in Punkten × $2)). Order mit festem Stop & Target setzen und laufen lassen („Set & Forget“).',
          },
        ]) +
        '<h4>Schnelle MNQ-Sizing-Tabelle ($2/Punkt)</h4>' +
        traderDnaSizeRows([
          ['15 Punkte Stop', 'enger 5m-Footprint', '5 MNQ', '$150 Risiko'],
          [
            '25 Punkte Stop',
            'normaler 15m-Swing',
            '3' + dash + '4 MNQ',
            geld('150', '200') + ' Risiko',
          ],
          ['40 Punkte Stop', 'breiterer Swing', '2 MNQ', '$160 Risiko'],
        ]),
    ) +
    traderDnaPhaseCard(
      'Phase 3',
      'Challenge-Steuerung',
      '<p class="tdna-caption">$0 bis +$3.000</p>' +
        traderDnaModes([
          {
            tone: 'ok',
            kicker: 'Normalmodus',
            title: '$49.200 ' + dash + ' $53.000',
            detail:
              geld('150', '200') + ' Risiko/Trade, max. ' + minus + '$350/Tag, max. 2 Trades/Tag.',
          },
          {
            tone: 'schutz',
            kicker: 'Schutzmodus',
            title: 'unter $49.200',
            detail:
              'Risiko sofort halbieren auf $100/Trade (1' +
              dash +
              '2 MNQ), bis wieder über $49.500.',
          },
          {
            tone: '',
            kicker: 'Ab +$2.000',
            title: '$52.000',
            detail:
              'EOD-Drawdown-Linie friert bei $50.000 ein. Größe trotzdem nicht erhöhen, ruhig weiter bis $53.000 (netto 6' +
              dash +
              '8 saubere Gewinner bei 1:2' +
              dash +
              '1:3 CRV).',
          },
          {
            tone: 'stop',
            kicker: 'Notbremse',
            title: 'Lila/Blau-Widerstand',
            detail: 'Bei Ungeduld/Frust (Lila/Blau-Widerstand) Plattform zu und Feierabend.',
          },
        ]),
    ) +
    '</div>'
  );
}

function traderDnaShellHtml() {
  const personal = traderDnaPersonal || {};
  const jump = [
    ['tdna-fazit', 'Fazit'],
    ['tdna-profil', 'Profil'],
    ['tdna-avatare', 'Avatare'],
    ['tdna-passung', 'Passung'],
    ['tdna-psyche', 'Psyche'],
    ['tdna-tracker', 'Tracker'],
    ['tdna-50k', '50K-Plan'],
  ]
    .map(
      item =>
        '<button type="button" onclick="traderDnaGo(\'' +
        item[0] +
        '\')">' +
        escapeHtml(item[1]) +
        '</button>',
    )
    .join('');
  return (
    '<nav id="tdnaJump" class="tdna-jump" aria-label="Abschnitte der Trader DNA">' +
    jump +
    '</nav>' +
    traderDnaCard(
      'tdna-fazit',
      'Kurzfazit',
      '',
      traderDnaCallout(
        personal.fazitLead || 'Hypothese für deine Replay-Testphase',
        personal.fazitBody || '',
        '',
        'Replay-Hypothese',
      ) +
        (personal.fazitNote
          ? '<p class="tdna-note">' + escapeHtml(personal.fazitNote) + '</p>'
          : ''),
    ) +
    traderDnaCard(
      'tdna-profil',
      personal.profilHeading || 'Dein Awareness-Profil',
      personal.profilCaption || '',
      traderDnaProfilHtml(),
    ) +
    traderDnaCard(
      'tdna-avatare',
      'Die 4 Trader-Avatare im Vergleich',
      'Nach Toms Buch „Die Vier Trader Avatare“ (11/24). Tom betont dort, dass die Avatare nicht in Stein gemeißelt sind und Kombinationen möglich sind.',
      traderDnaAvatareHtml(),
    ) +
    traderDnaCard(
      'tdna-passung',
      personal.passungHeading || 'Avatar-Passung & NQ/MNQ-Playbook',
      '',
      traderDnaPassungHtml(),
    ) +
    traderDnaCard(
      'tdna-psyche',
      personal.psycheHeading || 'Psychologie-Fallen & Schutzregeln',
      '',
      traderDnaPsycheHtml(),
    ) +
    traderDnaCard(
      'tdna-tracker',
      'Replay-DNA-Tracker (20' + TDNA_DASH + '30 Trades)',
      'Deine Einträge werden nur lokal in deinem Browser gespeichert.',
      '<p class="tdna-note">Trag nach jedem Replay-Trade ein, welchen Avatar-Stil du gespielt hast, wie gestresst du warst, ob es sich natürlich angefühlt hat und ob du deine Regeln gehalten hast. Die Auswertung zeigt pro Stil den DNA-Score, also wie gut sich der Stil bei dir in der Praxis anfühlt und wie regelkonform du ihn umsetzt.</p><div id="traderDnaTracker">' +
        traderDnaTrackerHtml() +
        '</div>' +
        traderDnaCallout(
          'So liest du das Ergebnis',
          'Teste Counter und Swing gezielt, und zum Vergleich auch ein paar Breakout- oder Scalp-Trades. Wenn nach 20' +
            TDNA_DASH +
            '30 Trades ein Stil klar den höheren DNA-Score hat und du ihn mit wenig Stress und ohne Regelbrüche spielst, bestätigt das die Hypothese oder widerlegt sie. Wenige Trades sind nur ein Hinweis, kein Beweis.',
          'info',
          '',
        ),
    ) +
    traderDnaPlanSection() +
    traderDnaCard(
      'tdna-quellen',
      'Quellen',
      '',
      '<ul class="tdna-sources">' +
        (personal.sourceItem ? '<li>' + escapeHtml(personal.sourceItem) + '</li>' : '') +
        '<li>Tom Vorwald, „Die Vier Trader Avatare“, Ausgabe 11/24</li><li>Tom Vorwald, Video zur Potenzialanalyse und den vier Trader-Avataren (YouTube 86GeA7reEpQ)</li><li>Tom-Vorwald-Recherche-Dossier (frei verfügbare Videos, u. a. Risiko, Prozess, Journal)</li></ul>',
    )
  );
}

function traderDnaPaintTracker() {
  const box = $('#traderDnaTracker');
  if (!box) return;
  box.innerHTML = traderDnaTrackerHtml();
}

const TDNA_COLORS_KEY = 'chrova-trader-dna-colors-v1';

/* Admin/Owner sieht die private Auswertung aus Supabase.
   Ohne Profil (Tests) gilt dasselbe, sobald ein Payload gesetzt ist.
   Neue Konten sehen ein leeres, eigenes Profil. */
function traderDnaIsPersonal() {
  if (typeof currentProfile === 'undefined' || !currentProfile) return true;
  return Boolean(currentProfile.is_admin || currentProfile.legacy);
}

function traderDnaNormalizePayload(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const farben = Array.isArray(raw.farben) ? raw.farben : [];
  const profilRows = Array.isArray(raw.profilRows) ? raw.profilRows : [];
  if (!farben.length || !profilRows.length) return null;
  return {
    v: 1,
    analyzedOn: String(raw.analyzedOn || ''),
    profilHeading: String(raw.profilHeading || ''),
    profilCaption: String(raw.profilCaption || ''),
    profilRows,
    profilNote: String(raw.profilNote || ''),
    fazitLead: String(raw.fazitLead || ''),
    fazitBody: String(raw.fazitBody || ''),
    fazitNote: String(raw.fazitNote || ''),
    passungHeading: String(raw.passungHeading || ''),
    passungRows: Array.isArray(raw.passungRows) ? raw.passungRows : [],
    passungNote: String(raw.passungNote || ''),
    psycheHeading: String(raw.psycheHeading || ''),
    psycheFallen: Array.isArray(raw.psycheFallen) ? raw.psycheFallen : [],
    sourceItem: String(raw.sourceItem || ''),
    farben,
  };
}

function traderDnaResetPersonal() {
  traderDnaPersonal = null;
  traderDnaPersonalError = '';
  traderDnaRemoteReady = false;
}

async function loadTraderDna() {
  traderDnaResetPersonal();
  if (!traderDnaIsPersonal()) return;
  if (typeof sb === 'undefined' || !sb || typeof currentUser === 'undefined' || !currentUser) {
    traderDnaRemoteReady = true;
    return;
  }
  const userId = currentUser.id;
  try {
    let query = sb.from('trader_dna_private').select('user_id,payload');
    if (typeof chrovaOwnRows === 'function') query = chrovaOwnRows(query);
    const { data, error } = await query.maybeSingle();
    if (typeof currentUser !== 'undefined' && currentUser && currentUser.id !== userId) return;
    if (error) {
      if (typeof isMissingSchemaError === 'function' && isMissingSchemaError(error)) {
        traderDnaPersonalError =
          'Die private Tabelle fehlt noch. Bitte die Migration 20261224_trader_dna_private.sql in Supabase ausführen.';
      } else {
        console.error(error);
        traderDnaPersonalError = 'Die private Trader-DNA konnte nicht geladen werden.';
      }
      traderDnaRemoteReady = true;
      return;
    }
    traderDnaPersonal = traderDnaNormalizePayload(data && data.payload);
    traderDnaRemoteReady = true;
  } catch (error) {
    console.error(error);
    traderDnaPersonalError = 'Die private Trader-DNA konnte nicht geladen werden.';
    traderDnaRemoteReady = true;
  }
}

async function traderDnaImportPersonal() {
  if (!traderDnaIsPersonal()) return;
  const field =
    typeof document !== 'undefined' && document.getElementById
      ? document.getElementById('tdnaImportJson')
      : null;
  const raw = field && field.value ? field.value.trim() : '';
  let parsed = null;
  try {
    parsed = JSON.parse(raw);
  } catch (error) {
    traderDnaPersonalError = 'Das ist kein gültiges JSON.';
    renderTraderDna();
    return;
  }
  const payload = traderDnaNormalizePayload(parsed);
  if (!payload) {
    traderDnaPersonalError = 'Im JSON fehlen Farbwerte oder Profilzeilen.';
    renderTraderDna();
    return;
  }
  if (typeof sb === 'undefined' || !sb || typeof currentUser === 'undefined' || !currentUser) {
    traderDnaPersonal = payload;
    traderDnaPersonalError = '';
    renderTraderDna();
    return;
  }
  const userId = currentUser.id;
  const { error } = await sb.from('trader_dna_private').upsert(
    {
      user_id: userId,
      payload,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id' },
  );
  if (typeof currentUser !== 'undefined' && currentUser && currentUser.id !== userId) return;
  if (error) {
    console.error(error);
    traderDnaPersonalError =
      typeof isMissingSchemaError === 'function' && isMissingSchemaError(error)
        ? 'Die private Tabelle fehlt noch. Bitte zuerst die Migration ausführen.'
        : 'Speichern ist fehlgeschlagen.';
    renderTraderDna();
    return;
  }
  traderDnaPersonal = payload;
  traderDnaPersonalError = '';
  renderTraderDna();
}

function traderDnaOwnerEmptyHtml() {
  const hint = traderDnaPersonalError
    ? '<p class="tdna-warn">' + escapeHtml(traderDnaPersonalError) + '</p>'
    : '<p class="tdna-note">Die persönliche Auswertung liegt nicht mehr im Quellcode. Einmal das JSON aus dem bisherigen Stand einfügen und speichern. Danach sieht nur dieses Admin-Konto die volle Analyse.</p>';
  return (
    traderDnaCard(
      'tdna-import',
      'Persönliche Trader-DNA laden',
      'Nur für das Owner-Konto. Andere Konten sehen diese Karte nicht.',
      hint +
        '<label class="tdna-import-label" for="tdnaImportJson">JSON der privaten Auswertung</label>' +
        '<textarea id="tdnaImportJson" class="tdna-import" rows="10" spellcheck="false" placeholder="{ ... }"></textarea>' +
        '<div class="tdna-actions"><button type="button" class="btn primary" onclick="traderDnaImportPersonal()">Einmal speichern</button></div>',
    ) +
    traderDnaCard(
      'tdna-avatare',
      'Die 4 Trader-Avatare im Vergleich',
      'Nach Toms Buch „Die Vier Trader Avatare“ (11/24). Tom betont dort, dass die Avatare nicht in Stein gemeißelt sind.',
      traderDnaAvatareHtml(),
    ) +
    traderDnaCard(
      'tdna-tracker',
      'Replay-DNA-Tracker (20' + TDNA_DASH + '30 Trades)',
      'Deine Einträge werden nur lokal in deinem Browser gespeichert.',
      '<div id="traderDnaTracker">' + traderDnaTrackerHtml() + '</div>',
    ) +
    traderDnaPlanSection()
  );
}

function traderDnaReadColors() {
  try {
    const raw =
      typeof chrovaReadStorage === 'function'
        ? chrovaReadStorage(TDNA_COLORS_KEY)
        : localStorage.getItem(TDNA_COLORS_KEY);
    const parsed = JSON.parse(raw || '{}');
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch (err) {
    return {};
  }
}

function traderDnaSaveColors() {
  const next = {};
  TDNA_FARBEN.forEach(farbe => {
    const input = document.getElementById('tdnaColor_' + farbe.slug);
    const value = Number(input && input.value);
    if (input && input.value !== '' && Number.isFinite(value)) next[farbe.slug] = value;
  });
  const payload = JSON.stringify(next);
  try {
    if (typeof chrovaWriteStorage === 'function') chrovaWriteStorage(TDNA_COLORS_KEY, payload);
    else localStorage.setItem(TDNA_COLORS_KEY, payload);
  } catch (err) {
    /* ohne Speicher bleibt die Eingabe in der Sitzung */
  }
  renderTraderDna();
}

function traderDnaNeutralHtml() {
  const colors = traderDnaReadColors();
  const rows = TDNA_FARBEN.map(farbe => {
    const value = colors[farbe.slug];
    const shown = value === undefined || value === null || value === '' ? '' : String(value);
    return (
      '<label class="tdna-color-row"><span>' +
      escapeHtml(farbe.name) +
      '<small>' +
      escapeHtml(farbe.sinn) +
      '</small></span><input id="tdnaColor_' +
      farbe.slug +
      '" type="number" inputmode="numeric" min="0" max="100" value="' +
      escapeHtml(shown) +
      '" placeholder="—"></label>'
    );
  }).join('');
  return (
    traderDnaCard(
      'tdna-neutral',
      'Dein Trader-DNA-Profil',
      'Startet leer. Lernmodule, Guides und das Mega-Quiz bleiben offen.',
      '<p class="tdna-note">Hier liegt kein fremdes Farbprofil. Wenn du eine Bewusstseinsanalyse hast, trag deine Ausdruckswerte ein. Sonst sammelst du unten im Replay-Tracker deine eigenen Trades, bei null.</p><div class="tdna-colors">' +
        rows +
        '</div><div class="tdna-actions"><button type="button" class="btn primary" onclick="traderDnaSaveColors()">Werte speichern</button></div>',
    ) +
    traderDnaCard(
      'tdna-avatare',
      'Die 4 Trader-Avatare im Vergleich',
      'Nach Toms Buch „Die Vier Trader Avatare“ (11/24). Tom betont dort, dass die Avatare nicht in Stein gemeißelt sind.',
      traderDnaAvatareHtml(),
    ) +
    traderDnaCard(
      'tdna-tracker',
      'Replay-DNA-Tracker (20' + TDNA_DASH + '30 Trades)',
      'Deine Einträge werden nur lokal in deinem Browser gespeichert.',
      '<div id="traderDnaTracker">' + traderDnaTrackerHtml() + '</div>',
    ) +
    traderDnaPlanSection()
  );
}

function renderTraderDna() {
  traderDnaEnsureLoaded();
  const root = $('#traderDnaRoot');
  if (!root) return;
  if (typeof document !== 'undefined' && document.body && document.querySelectorAll) {
    document.querySelectorAll('.tdna-jump').forEach(bar => {
      if (!root.contains(bar)) bar.remove();
    });
  }
  if (traderDnaIsPersonal() && traderDnaHasPersonalPayload()) root.innerHTML = traderDnaShellHtml();
  else if (traderDnaIsPersonal()) root.innerHTML = traderDnaOwnerEmptyHtml();
  else root.innerHTML = traderDnaNeutralHtml();
  traderDnaOnPage(traderDnaCurrentPage());
}

function traderDnaCurrentPage() {
  try {
    return new URLSearchParams(location.search).get('page') || 'today';
  } catch (err) {
    return 'today';
  }
}

/* Auf dem Handy liegt die Leiste am body, sonst fängt die Seiten-Animation
   position:fixed ein und die Sprungziele rutschen ans Seitenende. */
function traderDnaOnPage(id) {
  if (typeof document === 'undefined' || !document.body || !document.getElementById) return;
  const bar = document.getElementById('tdnaJump');
  if (!bar) return;
  const mobile = typeof matchMedia === 'function' && matchMedia('(max-width: 800px)').matches;
  if (mobile) {
    if (bar.parentElement !== document.body) document.body.appendChild(bar);
    bar.classList.toggle('hide', id !== 'traderdna');
  } else if (bar.classList.contains('hide')) {
    bar.classList.remove('hide');
  }
}

function traderDnaGo(id) {
  const el = document.getElementById(id);
  if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function traderDnaSet(field, value) {
  if (!Object.prototype.hasOwnProperty.call(traderDnaForm, field)) return;
  traderDnaForm[field] = value;
  traderDnaPaintTracker();
}

function traderDnaAdd() {
  const t = {
    id: Date.now(),
    avatar: traderDnaForm.avatar,
    stress: Number(traderDnaForm.stress),
    nat: traderDnaForm.nat,
    regel: traderDnaForm.regel,
    erg: traderDnaForm.erg,
  };
  if (!traderDnaIsTrade(t)) return;
  traderDnaConfirmClear = false;
  traderDnaPersist(traderDnaTrades.concat(t));
}

function traderDnaUndo() {
  if (!traderDnaTrades.length) return;
  traderDnaConfirmClear = false;
  traderDnaPersist(traderDnaTrades.slice(0, -1));
}

function traderDnaRemove(id) {
  traderDnaConfirmClear = false;
  traderDnaPersist(traderDnaTrades.filter(t => t.id !== id));
}

function traderDnaList() {
  return traderDnaTrades.slice();
}

function traderDnaClear() {
  if (!traderDnaTrades.length) return;
  if (!traderDnaConfirmClear) {
    traderDnaConfirmClear = true;
    traderDnaPaintTracker();
    return;
  }
  traderDnaConfirmClear = false;
  traderDnaPersist([]);
}

/* Freitext Mega-Quiz (Active Recall): 45 Fragen in 6 Modulen.
   Quelle: Christians Datensatz. IDs q01–q45 bleiben stabil, weil der
   Fortschritt in localStorage daran hängt. */
const MEGAQUIZ = {
  title: 'Chrova Trading Mega-Quiz — Aktiver Abruf (Freitext)',
  version: '1.0',
  modules: [
    {
      id: 'market-profile',
      number: 1,
      title: 'Market Profile & TPO-Kontext',
      subtitle: 'Value Area, IB, Anomalien & Vortages-Magneten',
      questions: [
        {
          id: 'q01',
          number: 1,
          difficulty: 'Basis',
          question:
            'Was bedeutet der Grundsatz „Zeit = Akzeptanz“ im Market Profile — und wie ist die Value Area (VA) genau definiert?',
          hint: 'Denk an TPO-Buchstaben pro Preisniveau und den Prozentwert der Tagesaktivität.',
          modelAnswer:
            'Viele TPO-Buchstaben (30-Minuten-Blöcke) auf einem Preisniveau bedeuten, dass Käufer und Verkäufer dort lange fair gehandelt haben — der Markt akzeptiert diesen Preis. Die Value Area (VA) umfasst genau die Preisspanne, in der rund 70 % der gesamten Tages-TPOs (bzw. des Volumens) stattgefunden haben, begrenzt durch VAH oben und VAL unten.',
          keyPoints: [
            'Viele TPOs = Akzeptanz / fairer Wert (Balance); wenige TPOs = Ablehnung (Schwanz / Single Prints).',
            'Value Area (VA) = Bereich mit ca. 70 % der Tagesaktivität.',
            'Begrenzt durch Value Area High (VAH) und Value Area Low (VAL).',
          ],
          keywords: ['zeit', 'akzeptanz', 'value area', '70%', 'vah', 'val', 'tpo'],
        },
        {
          id: 'q02',
          number: 2,
          difficulty: 'Basis',
          question:
            'Worin liegt der Unterschied zwischen Market Profile (TPO / POC) und Volume Profile (VP / VPOC) — und warum solltest du beide nie vermischen, aber zusammen nutzen?',
          hint: 'Was misst Zeit, was misst echte Kontrakte?',
          modelAnswer:
            'Das Market Profile (TPO) misst Zeit in 30-Minuten-Blöcken und zeigt dir Struktur, Tagestyp, Balance und Anomalien wie Poor Extremes; der POC ist das Preisniveau mit der meisten Zeit. Das Volume Profile (VP) misst tatsächlich gehandelte Kontrakte (VPOC = meistes Volumen) und bestätigt dir, ob ein Ausbruch aus einer TPO-Balance wirklich von echtem Volumen getragen wird.',
          keyPoints: [
            'TPO (Market Profile) misst Zeit (30m-Blöcke) → Struktur, Tagestyp, Poor Highs/Lows.',
            'Volume Profile (VP) misst echte gehandelte Kontrakte → bestätigt Ausbrüche mit Volumen.',
            'Beide zusammen nutzen, aber ihre Werte (TPO-POC vs. VPOC) gedanklich sauber trennen.',
          ],
          keywords: ['tpo', 'zeit', 'volume profile', 'kontrakte', 'poc', 'vpoc'],
        },
        {
          id: 'q03',
          number: 3,
          difficulty: 'Basis',
          question:
            'Was ist die Initial Balance (IB) im MNQ (Uhrzeit in unserer MEZ-Zone), und welche Grundregel gilt für dich während dieser ersten Handelsstunde?',
          hint: 'US-RTH startet 15:30 MEZ — wie lange dauert die IB?',
          modelAnswer:
            'Die Initial Balance (IB) ist die Preisspanne der ersten regulären Handelsstunde (RTH) im MNQ von 15:30 bis 16:30 Uhr (MEZ, Achtung bei US-Zeitumstellung). Vor 16:30 ist die IB noch nicht fertig — deine Grundregel lautet deshalb: erste Stunde primär beobachten, Eröffnungstyp lesen und nicht blind früh in eine unfertige Struktur klicken.',
          keyPoints: [
            'IB = Spanne der ersten RTH-Stunde: 15:30–16:30 Uhr MEZ (A+B Periode).',
            'IBH und IBL bilden wichtige Referenz-Kanten für den restlichen Handelstag.',
            'Regel: Erste Stunde beobachten, Eröffnungstyp lesen, keine voreiligen Trades vor fertiger IB.',
          ],
          keywords: ['initial balance', '15:30', '16:30', 'rth', 'beobachten', 'ibh', 'ibl'],
        },
        {
          id: 'q04',
          number: 4,
          difficulty: 'Praxis',
          question:
            'Nenne die 4 klassischen Market-Profile-Eröffnungstypen und beschreibe kurz, welcher Typ die höchste Trend-Überzeugung zeigt und welcher für Balance spricht.',
          hint: 'Open Drive, Test-Drive, Rejection-Reverse, Auction.',
          modelAnswer:
            'Die 4 Typen sind Open Drive (OD), Open-Test-Drive (OTD), Open-Rejection-Reverse (ORR) und Open-Auction (OA). Die stärkste Überzeugung zeigt der Open Drive (Preis schießt direkt ab Open in eine Richtung ohne den Open erneut zu testen); Open-Auction dagegen pendelt richtungslos um den Open und spricht klar für Balance und Geduld.',
          keyPoints: [
            'Open Drive (OD): stärkste Trend-Überzeugung, kein Rücklauf zum Open.',
            'Open-Test-Drive (OTD): kurzer Test einer Marke, dann starker Impuls in eine Richtung.',
            'Open-Rejection-Reverse (ORR): Test einer Richtung, harte Ablehnung, Umkehr.',
            'Open-Auction (OA): ruhiges Hin-und-Her um den Open → Balance / wenig Überzeugung.',
          ],
          keywords: [
            'open drive',
            'open-test-drive',
            'open-rejection-reverse',
            'open-auction',
            'überzeugung',
            'balance',
          ],
        },
        {
          id: 'q05',
          number: 5,
          difficulty: 'Praxis',
          question:
            'Erkläre den Unterschied zwischen Excess (Ablehnungs-Schwanz) und einem Poor High / Poor Low im TPO-Profil — und was bedeutet ein Poor High für die weitere Auktion?',
          hint: 'Schau auf die Anzahl der TPO-Buchstaben ganz oben oder ganz unten am Profil.',
          modelAnswer:
            'Excess ist ein klarer Ablehnungs-Schwanz aus einzelnen TPO-Buchstaben am Extrem (Käufer oder Verkäufer wurden aggressiv weggedrückt → Auktion dort sauber beendet). Ein Poor High/Low hat dagegen zwei oder mehr TPO-Buchstaben auf exakt demselben Extrem ohne Schwanz: Die Auktion ist unfertig und wirkt wie eine offene Rechnung bzw. ein Magnet, der oft später noch einmal abgeholt wird.',
          keyPoints: [
            'Excess = einspaltiger Ablehnungs-Schwanz (Single Prints am Extrem) → sauberes Auktionsende.',
            'Poor High / Poor Low = mehrere TPOs nebeneinander am Extrem, kein Schwanz.',
            'Bedeutung: Unfertige Auktion („offene Rechnung“) → starker Magnet für späteres Anlaufen.',
          ],
          keywords: ['excess', 'schwanz', 'poor high', 'poor low', 'unfertig', 'magnet'],
        },
        {
          id: 'q06',
          number: 6,
          difficulty: 'Praxis',
          question:
            'Was sind Single Prints im Profil und was ist eine Ledge (horizontale Kante) — wie kannst du eine Ledge konkret handeln?',
          hint: 'Einzelne Buchstaben = schnelle Bewegung; Ledge = abrupte Klippe über 3+ Perioden.',
          modelAnswer:
            'Single Prints sind einspaltige TPO-Bereiche mitten im Profil, durch die der Preis extrem schnell ohne Akzeptanz geschossen ist (LVN / Imbalance-Zone). Eine Ledge entsteht, wenn die 2-Wege-Aktivität über 3 oder mehr Perioden an derselben Preislinie abrupt wie an einer Klippe abbricht: Sie dient als harte S/R-Kante für einen Abprall — oder löst bei sauberem Bruch einen schnellen Schub dahinter aus.',
          keyPoints: [
            'Single Prints = einspaltige TPOs → schnelle einseitige Bewegung / dünne LVN-Zone.',
            'Ledge = abrupte horizontale Kante über 3+ Perioden im Profil.',
            'Handelslogik Ledge: Abprall an der Kante ODER schneller Impuls-Schub bei sauberem Bruch.',
          ],
          keywords: ['single prints', 'ledge', 'kante', 'klippe', '3 perioden', 'abprall', 'bruch'],
        },
        {
          id: 'q07',
          number: 7,
          difficulty: 'Praxis',
          question:
            'Wann ziehst du mehrere Tage zu einem Composite-Profil zusammen, warum sind dessen Levels so stark — und wann darfst du Tage NICHT zu einem Composite verbinden?',
          hint: 'Überlappende Value Areas vs. klare Trendtage.',
          modelAnswer:
            'Du bildest ein Composite-Profil, wenn 3 oder mehr Tage preislich stark überlappen (echte Seitwärts-/Balance-Phase). Dessen Composite-VAH, -VAL und -POC bündeln die Akzeptanz mehrerer Tage und sind deutlich stärker als einzelne Tagesmarken. Trendtage mit klar wandernder Value Area darfst du niemals zusammenziehen, da dort keine gemeinsame Balance existiert.',
          keyPoints: [
            'Composite bilden bei 3+ preislich überlappenden Tagen (echte Balance-Phase).',
            'Composite-VAH/-VAL/-POC sind stärkere Key Contextual Levels als Einzel-Tagesmarken.',
            'Verbot: Niemals Trendtage (wandernde VA) zu einem Composite zusammenziehen.',
          ],
          keywords: ['composite', 'überlappend', '3 tage', 'balance', 'trendtage', 'vah', 'val'],
        },
        {
          id: 'q08',
          number: 8,
          difficulty: 'Szenario',
          question:
            'Szenario (MNQ, 16:30 Uhr): Der Preis berührt deinen frischen Intraday-VAH bei 29.195 und zeigt erste Absorption. Nur 10 Punkte darüber liegt aber das Vortages-TPO-High (Poor High). Warum ist ein sofortiger Short extrem gefährlich?',
          hint: 'Vergleiche die Zugkraft eines frischen Intraday-Levels mit einem fixen Vortages-TPO-Magneten.',
          modelAnswer:
            'Ein frischer Intraday-VAH um 16:30 wandert noch und ist deutlich schwächer als ein fixes Vortages-TPO-High — erst recht, wenn es ein Poor High (offene Rechnung) ist. Das Vortages-TPO-High wirkt nur wenige Punkte darüber wie ein starker Magnet, der die Auktion erst noch hochzieht, um Liquidität abzuholen und Limit-Verkäufer am Intraday-VAH zu überrennen.',
          keyPoints: [
            'Vortages-Marken (besonders TPO-High / Poor High) sind fix und stärker als ein frischer Intraday-VAH.',
            'Ein nahes Poor High darüber wirkt als Magnet („offene Rechnung“ wird erst abgeholt).',
            'Erst Vortages-TPO-Level checken — niemals blind kurz unter einem starken Magneten shorten.',
          ],
          keywords: [
            'vortages-tpo-high',
            'poor high',
            'magnet',
            'intraday-vah',
            'fix',
            'überrannt',
          ],
        },
      ],
    },
    {
      id: 'tom-vorwald-pbd',
      number: 2,
      title: 'Tom Vorwalds P-b-D-Konzept',
      subtitle: 'Balance vs. Imbalance, D/P/b/B-Profile & Schlusskurs-Logik',
      questions: [
        {
          id: 'q09',
          number: 9,
          difficulty: 'Basis',
          question:
            'In welchem ungefähren Verhältnis verbringt der Markt seine Zeit in Balance vs. Imbalance — und wie unterscheidet sich deine grundsätzliche Handelslogik in beiden Phasen?',
          hint: 'Denk an die 70/30-Aufteilung und Faden vs. Mit-der-Richtung.',
          modelAnswer:
            'Der Markt befindet sich etwa 70 % der Zeit in Balance (faire Preisfindung, Seitwärtsphase) und nur ca. 30 % der Zeit in Imbalance (Trend / Preisfindung auf neue Niveaus). In Balance fadest du die Ränder zurück Richtung Mitte (POC/Gegenseite); in Imbalance stellst du dich nicht dagegen, sondern handelst Pullbacks oder Fortsetzungen in Trendrichtung.',
          keyPoints: [
            'Ca. 70 % Balance (Seitwärts / fairer Wert) vs. ca. 30 % Imbalance (Trend / neue Preisfindung).',
            'Balance-Logik: Ränder faden (VAH Short, VAL Long) Richtung POC / Gegenseite.',
            'Imbalance-Logik: Mit der Richtung handeln (Pullbacks/Breakouts), nicht gegen den Trend stellen.',
          ],
          keywords: ['70%', '30%', 'balance', 'imbalance', 'faden', 'trendrichtung'],
        },
        {
          id: 'q10',
          number: 10,
          difficulty: 'Basis',
          question:
            'Wie sieht ein D-Profil aus, wie handelst du es nach Tom Vorwald — und warum gilt am POC in der Mitte absolutes No-Trade-Gebot?',
          hint: 'Glockenform, Ränder vs. Mitte, R:R.',
          modelAnswer:
            'Ein D-Profil ist eine symmetrische Glockenform mit dickem Bauch und POC in der Mitte — das Zeichen echter Balance. Du handelst nur die Extreme (oben am VAH Short, unten am VAL Long nach Bestätigung) mit Ziel POC oder gegenüberliegende VA-Kante. Am POC in der Mitte handelst du niemals, weil der Markt dort fair bewertet ist, richtungslos würfelt und dein Chance-Risiko-Verhältnis (R:R) am schlechtesten ist.',
          keyPoints: [
            'D-Profil = symmetrische Glockenform, POC in der Mitte (Balance).',
            'Handel: Ränder faden (VAH Short, VAL Long) nach Bestätigung → Ziel POC / Gegenseite.',
            'No-Trade am POC: fairer Preis, 50/50-Würfeln, schlechtestes R:R.',
          ],
          keywords: ['d-profil', 'glockenform', 'balance', 'vah', 'val', 'poc', 'no-trade', 'r:r'],
        },
        {
          id: 'q11',
          number: 11,
          difficulty: 'Praxis',
          question:
            'Wie entsteht ein P-Profil (dünner Stiel unten, dicker Bauch oben), welche Kraft treibt es an — und warum darfst du es nicht blind gegen das Momentum shorten?',
          hint: 'Was passiert mit den Stops der Verkäufer während der Impulsbewegung?',
          modelAnswer:
            'Ein P-Profil entsteht durch einen schnellen Aufwärtsimpuls (dünner Stiel / LVN unten), der vor allem durch Short-Covering (überrannte Limit-Verkäufer und fliegende Short-Stops) getrieben wird, gefolgt von einer neuen Balance oben (dicker Bauch). Wer während der Entstehung blind dagegen shortet, wird von der Short-Covering-Welle überrollt — primär denkst du im P-Profil Long (z. B. Pullback an die untere Bauchkante / Breakin).',
          keyPoints: [
            'Struktur: Dünner Stiel (LVN/Single Prints) unten, dicker Bauch (POC) oben.',
            'Antrieb: Short-Covering (fliegende Short-Stops überrollen Verkäufer).',
            'Nicht gegen das Momentum shorten — primär Long über Pullback/Breakin an unterer Bauchkante.',
          ],
          keywords: ['p-profil', 'short-covering', 'stiel', 'bauch', 'lvn', 'pullback', 'momentum'],
        },
        {
          id: 'q12',
          number: 12,
          difficulty: 'Praxis',
          question:
            'Wann genau ist bei einem P-Profil nach Tom Vorwald ausnahmsweise ein Short erlaubt (Fehlschlag-Regel) — und wo liegt dann das logische Ziel?',
          hint: 'Was muss per Schlusskurs unter der oberen Balance passieren?',
          modelAnswer:
            'Ein Short im P-Profil ist erst dann erlaubt, wenn der Preis die obere Balance per echtem Kerzen-Schlusskurs nach unten verlässt, zurück in den dünnen Stiel (LVN) fällt und dort akzeptiert. In diesem Fehlschlag-Szenario kippt die Struktur und das Ziel liegt durch den dünnen Stiel hindurch bis unter den Start des ursprünglichen Aufwärtsimpulses.',
          keyPoints: [
            'Bedingung: Echter Schlusskurs unter der oberen Balance zurück in den dünnen Stiel (LVN).',
            'Akzeptanz unter der Bauchkante nötig (kein bloßer Docht / Breakin).',
            'Ziel bei Fehlschlag: Durch die dünne LVN bis an/unter den Impuls-Start.',
          ],
          keywords: ['fehlschlag', 'schlusskurs', 'obere balance', 'lvn', 'stiel', 'impuls-start'],
        },
        {
          id: 'q13',
          number: 13,
          difficulty: 'Praxis',
          question:
            'Was steckt mechanisch hinter einem b-Profil (dünner Stiel oben, dicker Bauch unten) — und welche Einstiegslogik bewahrt dich davor, ins fallende Messer zu greifen?',
          hint: 'Spiegelbild zum P-Profil: Wer liquidiert hier?',
          modelAnswer:
            'Das b-Profil ist das Spiegelbild zum P-Profil: Ein scharfer Abwärtsimpuls durch Long-Liquidation (gezwungene Long-Verkäufe / Stop-Lawine) hinterlässt oben einen dünnen Stiel (LVN), bevor der Markt unten eine neue Balance (Bauch) baut. Um nicht ins fallende Messer zu greifen, wartest du ab, bis unten eine Balance steht, und suchst primär Shorts am Pullback an die obere Bauchkante (oder erst Long nach echtem Fehlschlag per Schlusskurs zurück über die Balance).',
          keyPoints: [
            'b-Profil = dünner Stiel oben, dicker Bauch unten; getrieben durch Long-Liquidation.',
            'Nicht ins fallende Messer Long kaufen!',
            'Primär Short am Rücklauf an die obere Bauchkante; Long erst bei Fehlschlag per Schlusskurs darüber.',
          ],
          keywords: [
            'b-profil',
            'long-liquidation',
            'fallendes messer',
            'bauchkante',
            'spiegelbild',
          ],
        },
        {
          id: 'q14',
          number: 14,
          difficulty: 'Praxis',
          question:
            'Wie ist eine Doppel-Distribution (B-Profil) aufgebaut — und welche Schlüsselrolle spielt die dünne LVN / Single-Print-Naht zwischen den beiden Bäuchen?',
          hint: 'Zwei Value-Bäuche getrennt durch eine dünne Stelle.',
          modelAnswer:
            'Ein B-Profil besteht aus zwei getrennten Value-Bäuchen (Distributionen), die durch eine dünne LVN / Single-Print-Zone in der Mitte getrennt sind. Diese Naht ist die entscheidende Trennlinie: Hält sie beim Rücktest, setzt sich der Trend in der neuen Distribution fort; bricht der Preis aber per Schlusskurs durch die Naht zurück, wird die gesamte alte Distribution oft zügig durchlaufen.',
          keyPoints: [
            'Aufbau: Zwei Volumen-/TPO-Bäuche getrennt durch eine dünne LVN / Single Prints.',
            'LVN-Naht hält → Trend-Fortsetzung in der neuen Distribution.',
            'LVN-Naht bricht per Schlusskurs → schneller Durchlauf zurück in die andere Distribution.',
          ],
          keywords: [
            'doppel-distribution',
            'b-profil',
            'lvn',
            'naht',
            'single prints',
            'trennlinie',
          ],
        },
        {
          id: 'q15',
          number: 15,
          difficulty: 'Basis',
          question:
            'Warum betont Tom Vorwald immer wieder „Schlusskurse statt Dochte“ (Schlusskurs-Box) — was unterscheidet einen bloßen Stich von echter Akzeptanz?',
          hint: 'Was passiert während einer laufenden 5m-Kerze vs. nach dem Close?',
          modelAnswer:
            'Während einer laufenden Kerze entstehen oft schnelle Liquiditäts-Stiche (Dochte), die Stops abfischen und sofort wieder zurückschnappen. Erst ein echter Kerzen-Schlusskurs (z. B. im 5m-Chart) außerhalb oder wieder innerhalb einer Balance-Box beweist, dass der Markt das neue Niveau wirklich akzeptiert oder abgelehnt hat — so vermeidest du Fehlausbrüche und zu frühes Klicken.',
          keyPoints: [
            'Dochte sind oft nur kurze Liquiditäts-Sweeps ohne nachhaltige Akzeptanz.',
            'Erst der fertige Kerzen-Schlusskurs (5m) bestätigt Ausbruch oder Breakin.',
            'Schützt vor FOMO und vorzeitigen Einstiegen in laufende Kerzen.',
          ],
          keywords: ['schlusskurs', 'docht', 'akzeptanz', '5m', 'breakin', 'fehlausbruch'],
        },
        {
          id: 'q16',
          number: 16,
          difficulty: 'Szenario',
          question:
            "Szenario („Mind your p's and b's“): Der MNQ schießt 80 Punkte hoch und formt oben bereits einen breiten P-Bauch. Ein Kollege will ganz oben blind Long ausbrechen kaufen. Warum warnen sowohl Tom Vorwald als auch Ryan Rossi davor?",
          hint: 'Wer hat die Bewegung nach oben eigentlich bezahlt — echte neue Käufer oder Shorts?',
          modelAnswer:
            'Ein P-Profil sieht extrem bullisch aus, entsteht aber meistens primär durch Short-Covering — es fehlen oben oft frische, langfristige Käufer (Initiative). Sobald die Shorts eingedeckt sind, geht dem Markt oben die Luft aus und er pendelt erst seitwärts in eine Balance (oder kippt sogar). Deshalb kauft man nie blind oben ins fertige P hinein, sondern wartet auf Pullback an die untere Bauchkante oder echte neue Initiative über dem High.',
          keyPoints: [
            'P-Profil entsteht meist durch Short-Covering, nicht zwingend durch neue langfristige Käufer.',
            'Nach Ende des Short-Coverings fehlt oft sofortige Anschluss-Nachfrage → Seitwärts-Balance oben.',
            'Regel: Nicht blind oben ins fertige P kaufen — Pullback oder frische Initiative abwarten.',
          ],
          keywords: [
            'mind your p',
            'short-covering',
            'neue käufer',
            'initiative',
            'balance',
            'falle',
          ],
        },
      ],
    },
    {
      id: 'orderflow-footprint',
      number: 3,
      title: 'Orderflow, Footprint & die 3 Kernkräfte',
      subtitle: 'Passiv vs. Aktiv, DeepCharts-Footprint, Absorption, Exhaustion & Trapped',
      questions: [
        {
          id: 'q17',
          number: 17,
          difficulty: 'Basis',
          question:
            'Erkläre den Unterschied zwischen passivem Orderflow (Limit-Orders) und aktivem Orderflow (Market-Orders) — und wann genau bewegt sich der Preis überhaupt um einen Tick?',
          hint: 'Wer wartet geduldig als Mauer, wer drückt ungeduldig rein?',
          modelAnswer:
            'Passive Orderflow-Teilnehmer legen Limit-Orders ins Orderbuch und warten geduldig (oft Institutionen / Smart Money, die unsichtbare Mauern bauen). Aktive Teilnehmer handeln per Market-Order sofort ins Ask (Käufer) oder Bid (Verkäufer) — sie schieben den Preis. Der Preis bewegt sich erst dann um einen Tick, wenn die aktiven Market-Orders alle passiven Limit-Orders auf dem aktuellen Preisniveau komplett weggefressen haben.',
          keyPoints: [
            'Passiv = Limit-Orders im Buch (Geduldige / Smart Money / Mauern).',
            'Aktiv = Market-Orders ins Ask oder Bid (Ungeduldige / Preistreiber).',
            'Preis steigt/fällt erst, wenn aktive Orders die passiven Limit-Orders am Level vollständig auffressen.',
          ],
          keywords: ['passiv', 'limit', 'aktiv', 'market', 'mauer', 'wegfressen', 'tick'],
        },
        {
          id: 'q18',
          number: 18,
          difficulty: 'Basis',
          question:
            'Wie liest du eine Footprint-Kerze in DeepCharts? Welche Seite steht links (Farbe), welche rechts (Farbe) — und wie werden Zahlen für Imbalances verglichen?',
          hint: 'Bid vs. Ask, Lila vs. Grün, horizontal oder diagonal?',
          modelAnswer:
            'In DeepCharts steht links das Bid (aggressive Verkäufer, bei Imbalance Lila) und rechts das Ask (aggressive Käufer, bei Imbalance Grün). Weil Käufer immer einen Tick über dem Bid am Ask handeln, werden die Zahlen für Imbalances nicht waagerecht, sondern diagonal verglichen: Bid links-unten gegen Ask rechts-oben.',
          keyPoints: [
            'Links = Bid (aggressive Verkäufer / Lila in DeepCharts).',
            'Rechts = Ask (aggressive Käufer / Grün in DeepCharts).',
            'Diagonaler Vergleich: Bid links-unten gegen Ask rechts-oben.',
          ],
          keywords: ['links', 'bid', 'lila', 'rechts', 'ask', 'grün', 'diagonal'],
        },
        {
          id: 'q19',
          number: 19,
          difficulty: 'Praxis',
          question:
            'Was ist eine Imbalance im Footprint, was bedeutet ein Imbalance-Stack (3+ gestapelt) — und warum zählt ein Stack mitten im Niemandsland fast nichts?',
          hint: 'Prozent-Verhältnis (z. B. 300 %) + Ebene-1-Kontext.',
          modelAnswer:
            'Eine Imbalance entsteht, wenn eine Seite diagonal stark überwiegt (z. B. 300 %–500 % mehr aggressive Käufe am Ask als Verkäufe am Bid). Treten 3 oder mehr Imbalances direkt übereinander auf (Stack), wirken sie beim Rücktest oft wie eine Mini-Support- oder Resistance-Wand. Mitten im Niemandsland (z. B. um den POC) sind Stacks aber bedeutungslos — erst an einem echten Ebene-1-Level (VAH/VAL, IB, Poor High) werden sie aussagekräftig.',
          keyPoints: [
            'Imbalance = starkes diagonales Übergewicht einer Seite (z. B. 300 %+ im MNQ).',
            'Stack = 3+ gestapelte Imbalances übereinander → kurzfristige S/R-Zone beim Retest.',
            'Nur an Ebene-1-Kontextmarken aussagekräftig — im Niemandsland um den POC ignorieren.',
          ],
          keywords: ['imbalance', 'stack', '300%', '3+', 'support', 'resistance', 'kontext'],
        },
        {
          id: 'q20',
          number: 20,
          difficulty: 'Praxis',
          question:
            'Unterscheide glasklar zwischen Absorption und Exhaustion (Erschöpfung) an einem Widerstand im Footprint — wie sehen die Zahlen jeweils konkret aus?',
          hint: 'Hohe Zahlen gegen eine Mauer vs. plötzlich winzige Zahlen am Top.',
          modelAnswer:
            'Bei Absorption hämmern hohe aggressive Käufe ins Ask (z. B. 4×42, 21×45), aber der Preis kommt nicht weiter, weil passive Limit-Verkäufer alles aufsaugen (Limit-Mauer). Bei Exhaustion (Erschöpfung) dagegen trocknet die Kauf-Aggression am Hoch plötzlich aus (winzige Zahlen wie 0×6 oder 2×4 statt 40+ Kontrakten) — schlicht, weil niemand mehr bereit ist, höher zu kaufen.',
          keyPoints: [
            'Absorption: Hohe aggressive Zahlen (z. B. 4×42, 21×45) ohne Preisfortschritt → passive Limit-Mauer.',
            'Exhaustion: Aggression trocknet am Extrem plötzlich aus (z. B. 0×6, 2×4) → keine Käufer mehr da.',
            'Beides deutet auf Widerstand hin, hat aber unterschiedliche Mechanik (Mauer vs. Luft raus).',
          ],
          keywords: [
            'absorption',
            'exhaustion',
            'limit-mauer',
            'trocknet aus',
            '0x6',
            'hohes volumen',
          ],
        },
        {
          id: 'q21',
          number: 21,
          difficulty: 'Szenario',
          question:
            'Deine direkte Lehre aus deinem 16:30-MNQ-Trade: Du siehst am VAH klare Absorption im Docht, die 16:30-Kerze schließt aber noch grün und die 16:35 hat leicht positives Delta (+13). Warum war der sofortige Short ein Fehler?',
          hint: 'Vergleiche „Bremse“ vs. „Rückwärtsgang“.',
          modelAnswer:
            'Absorption ist nur die Bremse, noch nicht der Rückwärtsgang! Solange die Kerze noch grün ist und in der Folgekerze sogar noch positives Delta herrscht, haben aggressive Verkäufer noch nicht übernommen. Werden die Limit-Verkäufer dann von frischem Momentum überrannt, fliegen ihre Stops raus und katapultieren den Preis erst recht nach oben — deshalb immer erst auf eine echte bärische Folgekerze mit Verkaufsdruck warten.',
          keyPoints: [
            'Absorption = nur die Bremse, noch kein Beweis für die Umkehr (Rückwärtsgang).',
            'Grüne Kerze + positives Folge-Delta zeigen, dass Verkäufer noch nicht übernommen haben.',
            'Regel: Erst fertigen Kerzenschluss + echte bärische Bestätigungskerze abwarten.',
          ],
          keywords: ['bremse', 'rückwärtsgang', 'folgekerze', 'grün', 'delta', 'überrannt'],
        },
        {
          id: 'q22',
          number: 22,
          difficulty: 'Basis',
          question:
            'Woran erkennst du im Footprint eine „Zwei-Wege-Auktion“ (Akzeptanz) an einer gebrochenen Marke — und welche Konsequenz hat das für deine Trade-Richtung?',
          hint: 'Die erste der 3 Kernkräfte aus Video #32.',
          modelAnswer:
            'Bei einer Zwei-Wege-Auktion handeln Käufer und Verkäufer beidseitig und ruhig durch die Marke hindurch, und passive Orders ziehen auf das neue Preisniveau mit nach. Es gibt weder eine starre Limit-Mauer noch abrupte Ablehnung. Konsequenz: Der Ausbruch wird akzeptiert — du suchst kein Reversal mehr, sondern denkst mit der Ausbruchsrichtung (Idee B).',
          keyPoints: [
            'Beidseitiges, ruhiges Handeln durch die Marke; passive Liquidität wandert mit.',
            'Kein harter Abprall und keine einseitige Ablehnung.',
            'Konsequenz: Ausbruch akzeptiert → nicht dagegen handeln, sondern mit der Richtung (Idee B).',
          ],
          keywords: ['zwei-wege-auktion', 'akzeptanz', 'beidseitig', 'idee b', 'ausbruch'],
        },
        {
          id: 'q23',
          number: 23,
          difficulty: 'Praxis',
          question:
            'Woran erkennst du Trapped Traders (gefangene Trader) im Footprint — und warum sind sie der beste Treibstoff für deinen Gegen-Trade?',
          hint: 'Wo liegt das extreme Volumen, und wo schließt die Kerze?',
          modelAnswer:
            'Trapped Traders erkennst du an extrem hohem Volumen (oft mit Kauf-Imbalances) im Docht knapp über einem High bzw. unter einem Low, gefolgt von einem schnellen Kerzen-Schluss zurück in die alte Range. Diese späten Ausbruchs-Trader sitzen sofort tief im Minus; sobald sie panisch per Market-Order aussteigen (oder ihre Stops fliegen), beschleunigen ihre Zwangsschließungen deinen Trade in die Gegenrichtung.',
          keyPoints: [
            'Hohes Volumen / Imbalances im Docht über einem High oder unter einem Low.',
            'Schneller Kerzen-Schluss zurück in die Range → Ausbruchskäufer/-verkäufer sitzen im Minus.',
            'Ihre Panik-Exits und Stop-Orders liefern den Treibstoff für die Gegenbewegung.',
          ],
          keywords: [
            'trapped traders',
            'docht',
            'hohes volumen',
            'schluss zurück',
            'stops',
            'treibstoff',
          ],
        },
        {
          id: 'q24',
          number: 24,
          difficulty: 'Praxis',
          question:
            'Was ist eine Unfinished Auction (Unfinished Business) im Footprint — woran erkennst du sie an einem Kerzen-Hoch oder -Tief, und was deutet sie an?',
          hint: 'Normalerweise steht ganz oben am Bid oder ganz unten am Ask eine 0.',
          modelAnswer:
            'Bei einer sauber abgeschlossenen Auktion steht am absoluten Hoch links am Bid eine 0 (oder am absoluten Tief rechts am Ask eine 0), weil niemand mehr gegenhalten wollte. Stehen dagegen am obersten oder untersten Tick auf beiden Seiten noch relevante Kontrakte (keine 0, z. B. 14×18), liegt eine Unfinished Auction vor — ähnlich einem Poor High/Low deutet sie an, dass die Auktion dort nicht sauber beendet wurde und der Preis oft noch einmal zurückkehrt.',
          keyPoints: [
            'Fertige Auktion: 0 am Bid ganz oben (Hoch) bzw. 0 am Ask ganz unten (Tief).',
            'Unfinished Auction: Beidseitiges Volumen am absoluten Extrem (keine 0).',
            'Bedeutung: Unfertiger Abschluss → Preis testet dieses Extrem oft später erneut an.',
          ],
          keywords: [
            'unfinished auction',
            'unfinished business',
            '0',
            'extrem',
            'beidseitig',
            'retest',
          ],
        },
        {
          id: 'q25',
          number: 25,
          difficulty: 'Szenario',
          question:
            'Szenario (Positioning & Momentum): Der MNQ bricht mit starken Kerzen und winzigen Rücksetzern über den VAH aus. Du möchtest als Market-Profile-Trader eigentlich VAH shorten. Welche Regel von Ryan Rossi („Show its Hand“) schützt dich hier?',
          hint: 'Mean-Reversion-Falle vs. Trend-Momentum.',
          modelAnswer:
            'Ryan nennt das die Mean-Reversion-Falle: Wer ständig blind VAH shortet, wird im starken Trend-Momentum (kleine Micro-Ranges, kaum Rücksetzer) gnadenlos überrannt. Seine Regel lautet „Wait for the market to show its hand“ — lass den Markt erst klar zeigen, ob er bremst und dreht (z. B. echte Ablehnung + Folgekerze). Zeigt er stattdessen einseitiges Momentum und überrannte Limit-Verkäufer, stellst du dich niemals dagegen!',
          keyPoints: [
            'Mean-Reversion-Falle: Nicht blind jedes VAH gegen starkes Trend-Momentum shorten.',
            '„Show its Hand“: Erst abwarten, bis der Markt klare Ablehnung/Umkehr zeigt.',
            'Wenn Limit-Verkäufer überrannt werden, niemals ein zweites Mal dagegen stellen.',
          ],
          keywords: [
            'show its hand',
            'momentum',
            'mean-reversion',
            'falle',
            'überrannt',
            'positioning',
          ],
        },
      ],
    },
    {
      id: 'cvd-delta',
      number: 4,
      title: 'CVD & Delta-Lesen',
      subtitle: 'Formel, Bestätigung, Divergenz, Pullback-Absorption & Delta Unwind',
      questions: [
        {
          id: 'q26',
          number: 26,
          difficulty: 'Basis',
          question:
            'Wie lautet die Formel für das Kerzen-Delta, und was genau zeigt dir die CVD-Linie (Cumulative Volume Delta) über den Handelstag?',
          hint: 'Ask minus Bid + „laufender Kontostand“.',
          modelAnswer:
            'Delta einer einzelnen Kerze = Aggressive Käufe (Ask) − Aggressive Verkäufe (Bid). CVD (Cumulative Volume Delta) addiert einfach das Delta jeder neuen Kerze fortlaufend auf wie einen Kontostand über die gesamte Session. So siehst du auf einen Blick, wie viel aggressive Kraft Käufer oder Verkäufer seit Session-Start verbraucht haben.',
          keyPoints: [
            'Delta = Aggressive Käufe (Ask) − Aggressive Verkäufe (Bid).',
            'CVD = fortlaufend aufaddierte Summe aller Kerzen-Deltas (laufender Kontostand).',
            'Zeigt die gesamte aggressive Kauf- oder Verkaufskraft der Session.',
          ],
          keywords: ['delta', 'ask', 'bid', 'cvd', 'cumulative', 'kontostand', 'summe'],
        },
        {
          id: 'q27',
          number: 27,
          difficulty: 'Praxis',
          question:
            'Erkläre den Unterschied zwischen CVD-Bestätigung und CVD-Divergenz — was passiert im Orderbuch, wenn der Preis am VAH ein gleiches/leicht höheres Hoch macht, während CVD stark weiter steigt (oder umgekehrt Preis steigt, CVD fällt)?',
          hint: 'Gleichlauf vs. unsichtbare Limit-Mauer.',
          modelAnswer:
            'Bei Bestätigung laufen Preis und CVD sauber in dieselbe Richtung — der Trend ist gesund (nicht dagegenstellen). Bei einer Divergenz passt der Krafteinsatz nicht zum Preisfortschritt: Steigt CVD stark weiter, ohne dass der Preis am VAH höher kommt, saugen passive Limit-Verkäufer jeden Kauf auf (Absorption). Steigt der Preis hingegen bei flachem oder fallendem CVD, fehlt echte aggressive Kaufkraft (oder passive Käufer absorbieren Verkäufer im Aufwärtstrend).',
          keyPoints: [
            'Bestätigung: Preis und CVD ziehen gemeinsam in eine Richtung → gesunder Trend.',
            'Divergenz (viel CVD, kein Preisfortschritt am VAH): Passive Limit-Verkäufer bilden eine Mauer (Absorption).',
            'Divergenz zeigt Kraftverlust oder heimliche Gegenwehr großer Limit-Spieler.',
          ],
          keywords: [
            'bestätigung',
            'divergenz',
            'limit-verkäufer',
            'mauer',
            'absorption',
            'gleichlauf',
          ],
        },
        {
          id: 'q28',
          number: 28,
          difficulty: 'Szenario',
          question:
            'Szenario (MNQ am VAL): Der Preis fällt auf das VAL zurück. Im 5m-Chart schließt eine bullische Kerze mit langem unteren Docht — obwohl das Kerzen-Delta deutlich negativ (-250) ist. Was genau ist hier passiert?',
          hint: 'Wer hat die -250 aggressiven Verkäufe am VAL geschluckt?',
          modelAnswer:
            'Das ist klassische bullische Absorption im Pullback: Aggressive Verkäufer haben massiv ins Bid verkauft (stark negatives Delta), aber passive Limit-Käufer am VAL haben jeden einzelnen Verkauf aufgesaugt, sodass der Preis nicht durchbrach und sogar höher schloss. Solche verkaufenden Trader sind nun gefangen — ein starkes Indiz für einen Long, sobald der Kontext stimmt.',
          keyPoints: [
            'Stark negatives Delta = massive aggressive Verkäufe ins Bid.',
            'Bullische Kerze / langer unterer Docht = passive Limit-Käufer am VAL haben alles aufgesaugt.',
            'Bullische Absorption + gefangene Verkäufer → starkes Long-Indiz am Level.',
          ],
          keywords: [
            'negatives delta',
            'bullische kerze',
            'absorption',
            'limit-käufer',
            'val',
            'pullback',
          ],
        },
        {
          id: 'q29',
          number: 29,
          difficulty: 'Praxis',
          question:
            'Was versteht man unter einem Delta Unwind (Rollover) — wie läuft er ab, und wo genau suchst du deinen Einstieg statt hinterherzuspringen?',
          hint: 'Überdehntes Delta → Kapitulation → Backside Retest.',
          modelAnswer:
            'Ein Delta Unwind entsteht, wenn eine Marktseite stark überdehnt ist (z. B. extrem positives Delta an Resistance ohne Durchbruch) und plötzlich kapituliert: Das Delta kippt schlagartig ins Negative („Rollover“), was oft einen schnellen Rutsch bzw. den Übergang in ein b-Profil / Doppel-Distribution auslöst. Du springst nicht dem ersten Absturz hinterher, sondern wartest auf den ersten Backside-Retest an der gebrochenen Kante mit CVD-/Footprint-Bestätigung.',
          keyPoints: [
            'Überdehnte Marktseite (z. B. hohes positives Delta an Resistance) kapituliert schlagartig.',
            'Delta dreht abrupt („Unwind“ / Rollover) → schneller Impuls in die Gegenrichtung.',
            'Einstieg: Nicht hinterherspringen, sondern ersten Backside-Retest der gebrochenen Kante abwarten.',
          ],
          keywords: ['delta unwind', 'rollover', 'kapitulation', 'überdehnt', 'backside retest'],
        },
        {
          id: 'q30',
          number: 30,
          difficulty: 'Basis',
          question:
            'Warum darf CVD allein niemals dein Einstiegssignal sein — und wie lautet dein fester 3-Schritte-Ablauf am DeepCharts-Chart (Ort → Druck → Trigger)?',
          hint: '30m Profile → CVD → 5m Footprint.',
          modelAnswer:
            'Mitten im Niemandsland (z. B. in der Mitte einer Range) erzeugt jede kleine CVD-Divergenz nur Fehlsignale, weil dort keine großen Spieler verteidigen. Dein fester Ablauf lautet deshalb: 1. ORT (30m Market Profile: erst warten, bis ein echtes Level wie VAH/VAL/IB erreicht ist), 2. DRUCK (CVD prüfen: Divergenz/Absorption oder Bestätigung?), 3. TRIGGER (erst einsteigen, wenn die 5m-Kerze sauber geschlossen hat und der Footprint es bestätigt).',
          keyPoints: [
            'CVD ohne Level (im Niemandsland) produziert massenhaft Fehlsignale.',
            'Schritt 1 (Ort): 30m Market Profile — echtes Level (VAH, VAL, IBH, IBL, Poor High).',
            'Schritt 2 (Druck): CVD prüfen (Divergenz vs. Bestätigung).',
            'Schritt 3 (Trigger): Fertiger 5m-Kerzenschluss + Footprint-Bestätigung.',
          ],
          keywords: ['ort', 'druck', 'trigger', '30m', '5m', 'level', 'niemandsland'],
        },
        {
          id: 'q31',
          number: 31,
          difficulty: 'Praxis',
          question:
            'Warum ist der tägliche Session-Reset beim CVD Pflicht, und weshalb darfst du nie mitten in einer noch laufenden 5m-Kerze wegen CVD auf Kaufen/Verkaufen klicken?',
          hint: 'Vortageswerte verzerren die Linie; laufende Kerze zappelt.',
          modelAnswer:
            'Ohne täglichen Session-Reset schleppt die CVD-Linie verzerrte Vortageswerte mit und verliert den sauberen Bezug zur heutigen RTH-Session. Und während eine 5m-Kerze noch läuft, schwankt das Delta oft extrem von stark positiv auf stark negativ hin und her — erst beim Kerzenschluss steht das echte Ergebnis fest, wer die Kerze gewonnen hat.',
          keyPoints: [
            'Täglicher Session-Reset verhindert Verzerrung durch alte Vortages-Deltas.',
            'In einer laufenden 5m-Kerze schwankt CVD stark und dreht oft kurz vor Schluss noch um.',
            'Regel: Immer Kerzenschluss abwarten, bevor du aus CVD einen Trigger machst.',
          ],
          keywords: ['session-reset', 'vortageswerte', 'laufende kerze', 'kerzenschluss', '5m'],
        },
      ],
    },
    {
      id: 'setups-trigger',
      number: 5,
      title: 'Konkrete Setups & Trigger',
      subtitle: 'Break From Balance, 76%-Regel, Double Distribution, SFP, Fakeouts & MTF',
      questions: [
        {
          id: 'q32',
          number: 32,
          difficulty: 'Praxis',
          question:
            'Erkläre das Setup „Break From Balance“ (Inside Day / 3+ Tage Balance · Idee B): Wann ist die Feder gespannt, woran erkennst du den echten Ausbruch, wo steigst du ein und wann ist die Idee ungültig?',
          hint: 'Überlappende Value Areas → Volumen-Bestätigung → Rücktest → Rückfall in Balance.',
          modelAnswer:
            'Die Feder ist gespannt nach einem Inside Day oder 3+ Tagen mit überlappenden Value Areas. Ein echter Ausbruch wird von Volumen und passiver Nachfolge (z. B. Ask-Druck nach unten / Bid-Druck nach oben) bestätigt — kein hohler Stich. Dein sauberer Einstieg ist der Rücktest der gebrochenen Balance-Kante von außen; die Idee ist sofort ungültig, wenn der Preis per Schlusskurs tief zurück in die alte Balance fällt.',
          keyPoints: [
            'Vorbereitung: Inside Day oder 3+ Tage überlappende Value Areas (aufgestaute Energie).',
            'Beweis: Volumen-Bestätigung + Akzeptanz außerhalb der Balance.',
            'Einstieg: Rücktest der gebrochenen Balance-Kante von außen.',
            'Invalidierung: Schlusskurs zurück tief in die alte Balance.',
          ],
          keywords: [
            'break from balance',
            'inside day',
            'idee b',
            'rücktest',
            'invalidierung',
            'volumen',
          ],
        },
        {
          id: 'q33',
          number: 33,
          difficulty: 'Praxis',
          question:
            'Wie funktioniert die klassische 80-%-Regel (Idee A), warum nennt Ryan Rossi sie im Update „76-%-Regel“ — und was passiert laut Video #36, wenn eine VA-Kante immer wieder von außen angetestet wird?',
          hint: 'Open außerhalb VA → Rückkehr + Akzeptanz → Gegenseite; Tendenz statt Garantie.',
          modelAnswer:
            'Öffnet der Markt außerhalb der Vortages-Value-Area, kehrt hinein zurück und akzeptiert dort (klassisch zwei 30m-Perioden), läuft er oft komplett bis zur gegenüberliegenden VA-Kante. Ryan korrigierte die empirische Quote auf ca. 76 % — sie ist also eine starke Tendenz, aber niemals eine blinde Garantie! Außerdem gilt: Wird eine Support-/VA-Kante immer wieder von außen angetestet, wird sie schwächer und bricht meist in die VA hinein.',
          keyPoints: [
            'Ablauf: Open außerhalb Vortages-VA → Rückkehr + Akzeptanz (zwei 30m-Perioden) → Ziel Gegenseite der VA.',
            'Update auf ~76 %: Empirisch realistischer → Tendenz nutzen, nie als 100-%-Garantie handeln.',
            'Wiederholtes Antesten einer VA-Kante von außen schwächt sie und führt oft zum Bruch hinein.',
          ],
          keywords: [
            '76%',
            '80%-regel',
            'idee a',
            'außerhalb',
            'akzeptanz',
            'gegenseite',
            'schwächer',
          ],
        },
        {
          id: 'q34',
          number: 34,
          difficulty: 'Praxis',
          question:
            'Wie handelst du ein Double Distribution Reversal (B-Profil-Umkehr) — was musst du im Profil und im Footprint sehen, bevor du auf den Durchlauf in die Gegen-Distribution setzt?',
          hint: 'Durchbruch durch die Single Prints / LVN-Naht + Kerzen-Struktur im Footprint.',
          modelAnswer:
            'Bei einem B-Profil bilden die dünnen Single Prints (LVN) zwischen den zwei Bäuchen die Grenze. Bricht der Preis per Schlusskurs durch diese LVN-Naht zurück in die gegenüberliegende Distribution (im Footprint oft Kerzen oben dünn, unten dicht bzw. klares Gegen-Delta), wird die gesamte andere Verteilung oft extrem schnell durchlaufen — dein Ziel ist der POC bzw. Rand der Gegen-Distribution.',
          keyPoints: [
            'Ausgangslage: B-Profil mit zwei Bäuchen getrennt durch dünne Single Prints / LVN.',
            'Trigger: Schlusskurs durch die LVN-Naht zurück in die Gegen-Distribution + Footprint-Bestätigung.',
            'Erwartung: Zügiger Durchlauf durch die komplette gegenüberliegende Distribution.',
          ],
          keywords: [
            'double distribution',
            'reversal',
            'b-profil',
            'single prints',
            'lvn',
            'durchlauf',
          ],
        },
        {
          id: 'q35',
          number: 35,
          difficulty: 'Szenario',
          question:
            'Szenario (Swing Failure Trap / SFP): Über einem sauberen Vortages-High (Liquidity Pool) sticht eine 5m-Kerze 8 Punkte drüber, zeigt hohes Volumen + Absorption am Top und schließt wieder klar unter dem High. Erkläre die Mechanik, deinen Einstieg und deinen Stop.',
          hint: 'Stops abfischen → Trapped Buyers → Schluss unter High → Stop über Sweep.',
          modelAnswer:
            'Der Stich über das Vortages-High fischt den Liquidity Pool (Stop-Cluster der Shorts + Ausbruchs-Longs) ab, damit große Verkäufer Liquidität bekommen. Durch die Absorption und den Schluss zurück unter dem High sind die späten Käufer sofort gefangen (Trapped). Du steigst nach dem Kerzenschluss unter dem High (oder an einem kleinen Rücktest) Short ein und legst deinen logischen Stop knapp über das Sweep-High (+ Puffer).',
          keyPoints: [
            'Mechanik: Abfischen des Liquidity Pools (Stop-Cluster) + Fangen von Ausbruchs-Käufern.',
            'Beweis: Hohes Volumen im Stich + negatives Delta / Absorption + Schluss zurück unter dem High.',
            'Einstieg: Nach Kerzenschluss (oder kleinem Retest); Stop: direkt über dem Sweep-High (+ Puffer).',
          ],
          keywords: ['sfp', 'swing failure', 'liquidity pool', 'sweep', 'schluss unter', 'stop'],
        },
        {
          id: 'q36',
          number: 36,
          difficulty: 'Praxis',
          question:
            'Was ist ein Backside Retest — und warum liefert er im MNQ meist ein deutlich besseres R:R als das sofortige Klicken im ersten Ausbruch?',
          hint: 'Gebrochene Kante von der anderen Seite testen + klarer naher Stop.',
          modelAnswer:
            'Beim Backside Retest bricht der Preis zuerst aus einer Kante (z. B. Balance-Rand, VAH oder Ledge) aus und läuft dann einmal von der anderen Seite an genau diese gebrochene Kante zurück, um sie als neuen Support/Resistance zu testen. Statt im überdehnten ersten Impuls mit riesigem Stop zu kaufen, bekommst du am Retest eine klare Bestätigung und einen viel engeren, logischen Stop direkt hinter der Kante — das verbessert dein R:R massiv.',
          keyPoints: [
            'Rücklauf an eine gebrochene Kante von der anderen Seite (altes R wird S, altes S wird R).',
            'Vermeidet FOMO-Einstiege am überdehnten Impuls-Ende.',
            'Ermöglicht engen, logischen Stop hinter der Kante → deutlich besseres R:R.',
          ],
          keywords: ['backside retest', 'gebrochene kante', 'r:r', 'stop', 'fomo'],
        },
        {
          id: 'q37',
          number: 37,
          difficulty: 'Praxis',
          question:
            'Was bedeutet ein „Head Fake“ vor einem Range-Ausbruch, und was meint Ryan Rossi mit dem Satz „Continuation Is Never Clean“?',
          hint: 'Kurze Täuschung in die falsche Richtung + unruhige Rückläufe selbst in starken Trends.',
          modelAnswer:
            'Ein Head Fake ist eine kurze Täuschungsbewegung in die Gegenrichtung unmittelbar vor dem eigentlichen Ausbruch — der Markt schüttelt so ungeduldige Trader aus und sammelt Liquidität ein. „Continuation Is Never Clean“ bedeutet, dass selbst starke Trend-Fortsetzungen fast nie wie am Lineal laufen: Wer blind im ersten Durchbruch klickt, fliegt im normalen Rücklauf raus. Deshalb immer Kerzenschluss abwarten und am Retest oder nach dem gescheiterten Fakeout einsteigen.',
          keyPoints: [
            'Head Fake: Kurze Gegentäuschung vor dem echten Ausbruch, um Stops/Liquidität einzusammeln.',
            'Continuation Is Never Clean: Auch starke Trends machen ruppige Rückläufe und schütteln späte Einsteiger raus.',
            'Konsequenz: Kerzenschluss abwarten, Backside-Retest oder gescheiterten Fakeout handeln.',
          ],
          keywords: [
            'head fake',
            'continuation is never clean',
            'täuschung',
            'liquidität',
            'rücklauf',
          ],
        },
        {
          id: 'q38',
          number: 38,
          difficulty: 'Basis',
          question:
            'Beschreibe deinen kompletten Multi-Timeframe-Ablauf (Tag → 30m → 5m → Footprint) nach Tom Vorwald & dem Masterguide — welche exakte Aufgabe hat jede einzelne Ebene?',
          hint: 'Von grob (Landkarte) nach fein (Beweis im Einstiegsmoment).',
          modelAnswer:
            'Du arbeitest strikt von oben nach unten: 1. Tag (Daily / 5–10 Tage) für die großen Kanten, Value-Migration und Vortages-TPO-Magneten; 2. 30 Minuten (Market/Volume Profile) für den Tageskontext, IB und Szenarien; 3. 5 Minuten für dein eigentliches P-b-D-Setup und saubere Kerzen-Schlusskurse; 4. Footprint & CVD (ggf. 1m Feinschliff) nur als Beweis genau im Einstiegsmoment an einer fertigen Marke.',
          keyPoints: [
            'Tag (5–10 Tage): Große Kanten, Value-Migration, Composites & Vortages-TPO-Marken.',
            '30m Profile: Tageskontext, IB, Tagestyp & Szenarien (Idee A/B).',
            '5m Chart: Eigentliches P-b-D-Setup & Kerzen-Schlusskurse.',
            'Footprint & CVD: Mikroskop / Beweis genau im Einstiegsmoment am Level.',
          ],
          keywords: ['multi-timeframe', 'tag', '30m', '5m', 'footprint', 'von grob nach fein'],
        },
        {
          id: 'q39',
          number: 39,
          difficulty: 'Szenario',
          question:
            'Szenario (Volatility Funnel & Trigger): Nach einem Inside Day verengt sich die MNQ-Range nach dem Open immer weiter wie ein Trichter. Wie bereitest du deinen Trade vor — und warum definierst du deinen Orderflow-Trigger VORHER statt nach Bauchgefühl?',
          hint: 'Aufgestaute Energie + wiederholbares Verhalten statt spontanem Klicken.',
          modelAnswer:
            'Ein Inside Day mit sich verengender Range bildet einen „Volatility Funnel“ voller aufgestauter Energie, der oft zu einem explosiven Ausbruch führt. Du markierst die klaren Trichter-Ränder und definierst deinen Orderflow-Trigger vorher schriftlich/im Kopf (z. B. „Ausbruch + Schlusskurs + Backside-Retest mit passiver Bestätigung“ oder „Sweep + Close zurück + negatives Delta“). Nur ein vorher definierter Trigger sorgt für wiederholbares, auswertbares Trading statt emotionalem Bauchgefühl.',
          keyPoints: [
            'Volatility Funnel (Inside Day + enger werdende Range) = komprimierte Energie → starker Ausbruch erwartet.',
            'Trigger vorher festlegen (z. B. Sweep + Close zurück + Delta ODER Break + Retest).',
            'Vorab-Definition verhindert Bauchgefühl-Klicks und macht deine 30 Trades objektiv auswertbar.',
          ],
          keywords: [
            'volatility funnel',
            'inside day',
            'trichter',
            'trigger',
            'vorher',
            'bauchgefühl',
          ],
        },
      ],
    },
    {
      id: 'chris-mnq-risiko',
      number: 6,
      title: "Chris' MNQ-Risiko- & Ausführungsregeln",
      subtitle: 'Stop-Logik, Kontrakt-Formel, 30-Trades-Experiment, 16:30 & dxFeed-15m',
      questions: [
        {
          id: 'q40',
          number: 40,
          difficulty: 'Basis',
          question:
            'Wo genau liegt dein logischer Stop im Profil (Volumenkante / LVN), und was bedeutet deine Regel „Entry-TF = Stop-TF“ (inkl. ATR-Check im MNQ)?',
          hint: 'Nicht willkürlich 10 Punkte — Struktur-Invalidierung auf demselben Zeitrahmen.',
          modelAnswer:
            'Dein logischer Stop gehört dorthin, wo deine Trade-Idee strukturell widerlegt ist: knapp hinter die schützende Volumenkante bzw. vor die dünne LVN (nicht mitten ins Rauschen und nicht blind pauschal 10 Punkte im volatilen MNQ — die ATR hilft als Realitäts-Check). „Entry-TF = Stop-TF“ heißt: Steigst du auf dem 5m-Setup ein, leitest du auch deinen Stop aus dem 5m-Strukturpunkt ab und wechselst nicht panisch auf 1m, um den Stop künstlich eng zu quetschen.',
          keyPoints: [
            'Logischer Stop: Hinter schützender Volumenkante / vor der dünnen LVN (Struktur-Invalidierung).',
            'Entry-TF = Stop-TF: Stop immer aus demselben Zeitrahmen wie dem Einstieg ableiten (z. B. 5m).',
            'ATR-Check im MNQ: Kein willkürlich zu enger Stop im normalen Grundrauschen.',
          ],
          keywords: ['logischer stop', 'volumenkante', 'lvn', 'entry-tf', 'stop-tf', 'atr'],
        },
        {
          id: 'q41',
          number: 41,
          difficulty: 'Szenario',
          question:
            'Rechen-Szenario (MNQ · 1 Punkt = 2 $): Dein maximales Risiko pro Trade beträgt 100 $. Dein logischer Stop hinter der Volumenkante liegt 25 Punkte vom Einstieg entfernt. Wie viele MNQ-Kontrakte darfst du handeln — und warum ist die Reihenfolge (erst Stop, dann Kontrakte) unumstößlich?',
          hint: 'Formel: Kontrakte = Max-$ ÷ (Stop-Pkt × 2 $).',
          modelAnswer:
            'Pro Kontrakt kosten 25 Punkte Stop genau 25 × 2 $ = 50 $. Bei 100 $ Maximalrisiko darfst du also genau 100 $ ÷ 50 $ = 2 MNQ-Kontrakte handeln. Die Reihenfolge „erst logischer Stop, dann Kontraktzahl“ ist unumstößlich, weil du sonst bei fester Kontraktzahl deinen Stop unlogisch eng quetschen müsstest und im normalen MNQ-Rauschen ausgestoppt wirst.',
          keyPoints: [
            'Formel: Kontrakte = Max-Risiko ($) ÷ (Stop-Punkte × 2 $).',
            'Rechnung: 25 Pkt × 2 $ = 50 $/Kontrakt → 100 $ ÷ 50 $ = exakt 2 MNQ-Kontrakte.',
            'Erst logischen Stop bestimmen, dann Kontraktzahl anpassen — niemals umgekehrt!',
          ],
          keywords: ['2$', 'kontrakte', '100$', '25 punkte', '50$', '2 kontrakte', 'reihenfolge'],
        },
        {
          id: 'q42',
          number: 42,
          difficulty: 'Basis',
          question:
            'Warum gilt für deine ersten 30 Demo-/Replay-Trades die eiserne Regel „Strikt KEIN Break-even (nur SL oder TP)“ — und was machst du erst nach diesen 30 Trades?',
          hint: 'Saubere Statistik & objektiver Vergleich statt Angst-Ausstopper.',
          modelAnswer:
            'Ziehst du den Stop früh auf Break-even, wirst du im normalen MNQ-Rauschen ständig auf Null ausgestoppt, bevor der Trade dein Ziel erreichen kann — und deine Statistik wird komplett verfälscht. Deshalb lässt du deine ersten 30 Trades strikt nur in SL oder TP laufen, dokumentierst sie sauber und machst erst danach eine zweite Serie von 30 Trades mit Break-even zum objektiven Datenvergleich.',
          keyPoints: [
            'In den ersten 30 Trades strikt nur fester SL oder fester TP — Stop nicht auf Break-even ziehen.',
            'Verhindert vorzeitiges Ausstoppen im Rauschen und hält die Statistik sauber.',
            'Erst nach 30 dokumentierten Trades eine Vergleichsserie mit Break-even testen.',
          ],
          keywords: ['30 trades', 'kein break-even', 'sl', 'tp', 'statistik', 'vergleich'],
        },
        {
          id: 'q43',
          number: 43,
          difficulty: 'Praxis',
          question:
            'Welche doppelte Gefahr lauert um 16:30 Uhr (IB-Ende) beim Gegentrend-Short — und wie schützt dich dein R:R-Filter bei einer schmalen Value Area (mit Rechenbeispiel)?',
          hint: 'IB-Breakouts um 16:30 + Stop 25 Pkt vs. Ziel POC nur 15 Pkt entfernt.',
          modelAnswer:
            'Genau um 16:30 Uhr endet die Initial Balance und es starten extrem oft die ersten echten IB-Breakouts — genau dann gegen eine grüne Kerze Short zu gehen, hat das höchste Risiko, überrannt zu werden. Außerdem schützt dich dein R:R-Filter: Wenn dein Stop 25 Punkte (-50 $/Kontrakt) beträgt, der POC als Ziel 1 aber nur 15 Punkte entfernt liegt (+30 $ = 0,6 R), ist der Trade mathematisch schlecht → kein Trade!',
          keyPoints: [
            '16:30 Uhr = IB-Ende → extrem häufig echte IB-Breakouts (hohes Risiko für Gegentrend-Shorts).',
            'Schmale Value Area = schlechtes R:R (z. B. 25 Pkt Risiko vs. 15 Pkt Ziel = 0,6 R).',
            'Regel: Vor jedem Klick R:R bis Ziel 1 prüfen — bei schlechtem R:R ist Nichtstun die beste Position.',
          ],
          keywords: ['16:30', 'ib-ende', 'ib-breakout', 'r:r', 'schmale value area', 'nichtstun'],
        },
        {
          id: 'q44',
          number: 44,
          difficulty: 'Basis',
          question:
            'Dein kostenloser Live-Datenfeed in DeepCharts heißt „dxFeed - 15m“. Was bedeutet das konkret für deine Kurse — und nach welcher Uhrzeit musst du dich im Live-Demo-Handel strikt richten?',
          hint: '15 Minuten Verzögerung → PC-Uhr vs. Chart-Uhrzeit.',
          modelAnswer:
            '„dxFeed - 15m“ liefert die MNQ-Kurse exakt 15 Minuten zeitverzögert (Echtzeitdaten wären kostenpflichtig). Für deinen Live-Demo-Handel gilt deshalb: Orientiere dich bei RTH-Open (15:30), IB-Ende (16:30) und News-Zeiten immer strikt an der Uhrzeit IM CHART (also 15 Minuten nach deiner echten Wand-/PC-Uhr), damit du nie falsche Sessions oder Kerzenschlüsse liest.',
          keyPoints: [
            'dxFeed - 15m = 15 Minuten verzögerter Datenfeed (kein Zeitzonenfehler!).',
            'Bei RTH-Open (15:30), IB-Ende (16:30) und News immer nach der Chart-Uhrzeit richten.',
            'In Echtzeit einfach 15 Minuten später starten und alle Zeiten vom Chart ablesen.',
          ],
          keywords: ['dxfeed', '15m', '15 minuten', 'verzögert', 'chart-uhrzeit'],
        },
        {
          id: 'q45',
          number: 45,
          difficulty: 'Praxis',
          question:
            'Nenne die 5 wichtigsten Prüfpunkte deines 30-Sekunden-Checks vor jedem Klick im MNQ — bei welchem einzigen „Nein“ bleiben die Finger sofort von der Maus?',
          hint: 'Kontext/Level, Magneten/News, Kerzenschluss+Footprint, Stop+Kontrakte, R:R.',
          modelAnswer:
            'Vor jedem Klick prüfst du 5 Punkte: 1. Bin ich an einem echten Ebene-1-Level (VAH/VAL/IB/Ledge — nicht am POC)? 2. Liegt kein starker Vortages-Magnet (Poor High/TPO-High) oder News-Termin direkt gegen mich? 3. Ist die 5m-Kerze fertig geschlossen und bestätigen Footprint/CVD (inkl. Gegen-Kerze bei Absorption)? 4. Sitzt der logische Stop (Entry-TF = Stop-TF) und ist die Kontraktzahl nach Fix-$-Risiko berechnet? 5. Stimmt das R:R bis Ziel 1 (und kein Break-even in den ersten 30 Trades)? Sobald auch nur EIN Punkt „Nein“ ist, klickst du nicht!',
          keyPoints: [
            '1. Echtes Ebene-1-Level (nicht am POC / im Niemandsland).',
            '2. Keine Vortages-TPO-Magneten direkt im Weg & keine High-Impact-News.',
            '3. Fertiger 5m-Kerzenschluss + Footprint-/CVD-Bestätigung (Absorption + Folgekerze).',
            '4. Logischer Stop hinter Volumenkante/LVN + Kontrakte nach Fix-$-Risiko berechnet.',
            '5. R:R bis Ziel 1 lohnt sich (bei einem einzigen „Nein“ → kein Trade!).',
          ],
          keywords: [
            '30-sekunden-check',
            'level',
            'magnet',
            'kerzenschluss',
            'stop',
            'r:r',
            'nein',
          ],
        },
      ],
    },
  ],
};

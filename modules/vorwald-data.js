/* Tom-Vorwald-Kurs — Inhalt fuer modules/vorwald.js.

   Zusammengefasst aus seinen kostenlosen YouTube-Videos (Untertitel, Stand
   Dezember 2026), dem Podcast „Insider Trading“ und dem IQ-Capital-Artikel
   ueber seine Prinzipien. Kein Material aus seinem bezahlten Kurs. Eigene
   Anmerkungen stehen als „Anmerkung“ im Text.
   Gleiche Auszeichnung wie orderflow-data.js: **fett** und `code`.
   Zusaetzlicher Block { pbd: 'P' | 'b' | 'D' } zeichnet die Profilform.

   Wichtig: Lektions-IDs ("tv2.1") und Quiz-IDs ("tv2-1") sind Schluessel im
   gespeicherten Fortschritt (dieselbe Zeile orderflow_progress wie die anderen
   Kurse, darum das "tv" davor). Nur anhaengen, nie umnummerieren. */

const VORWALD_PARTS = [
  {
    id: 1,
    title: 'Wer er ist und seine Grundidee',
    intro: [],
    lessons: [
      {
        id: 'tv1.1',
        title: 'Tom Vorwald in 1 Minute',
        blocks: [
          {
            ul: [
              'Tradet seit 2003/2004, Gründer von **TradeTheTraders** (Schweiz, Reutlingen, Zypern).',
              'Hat die **PbD-Methode** und die **Trader-DNA** entwickelt.',
              'Mentor von Patrick Nill (2× Trading-Weltmeister), Christoph Radecker und **Fabio Valentini**. Der Fabio-Kurs in deiner App kommt also aus derselben Schule.',
              'Märkte: vor allem **DAX-Future**, dazu US-Index-Futures (ES, NQ), Gold, Öl, Währungs-Futures.',
              'Werkzeuge: Volumenprofil, Market Profile, Footprint, Orderbuch.',
            ],
          },
          {
            p: 'Sein Bezahlkurs kostet rund 8.000 €. Dieser Kurs fasst nur zusammen, was er **kostenlos** auf YouTube und in Interviews zeigt.',
          },
          {
            merk: 'Er liest den Markt wie ein Auktionator: Preis, Volumen und Zeit zusammen.',
          },
        ],
      },
      {
        id: 'tv1.2',
        title: 'Der Kern: Der Markt sucht Liquidität',
        blocks: [
          {
            p: 'Fast jede seiner Aussagen leitet er aus einem einzigen Gedanken ab:',
          },
          {
            ul: [
              '**Seitwärtsphase (Balance):** Viel Handel, faire Preise. Große Händler können hier in Ruhe ihre Positionen auf- oder abbauen.',
              '**Schnelle Phase (Ungleichgewicht):** Wenig Handel pro Preis. Wer hier kaufen oder verkaufen muss, bekommt schlechte Preise.',
              'Darum zieht es den Markt immer wieder **zurück zur Liquidität**, also zu Preisen, an denen viel gehandelt wurde.',
            ],
          },
          {
            flow: [
              'Balance (fair)',
              'Impuls (unfair)',
              'Neue Balance',
              'Test der alten Liquidität',
            ],
          },
          {
            p: '**Rund 70 % der Zeit** ist der Markt in Balance, nur **rund 30 %** im Trend. Trendsetups gehören in die 30 %, Gegentrend-Setups (oben short, unten long) in die 70 %.',
          },
          {
            merk: 'Der Markt läuft von fairem Preis zu fairem Preis.',
          },
        ],
      },
    ],
  },
  {
    id: 2,
    title: 'Volumen- und Market Profile',
    intro: [],
    lessons: [
      {
        id: 'tv2.1',
        title: 'Volumenprofil: POC, Value Area, Knoten',
        blocks: [
          {
            ul: [
              '**Volumenprofil:** Wie viel pro Preis gehandelt wurde, seitlich am Chart.',
              '**POC (Point of Control):** Preis mit dem meisten Volumen.',
              '**Value Area:** Bereich, in dem **70 %** des Volumens gehandelt wurden. Ober- und Unterkante heißen VAH und VAL.',
              '**High Volume Node:** dicke Beule = Akzeptanz, Gleichgewicht.',
              '**Low Volume Node (LVN):** dünne Stelle = Ablehnung, der Markt ist schnell durchgelaufen.',
            ],
          },
          {
            p: 'Er nutzt Profile für **Woche** (großes Bild) und **Tag nur in der Cash-Session** (Daytrading).',
          },
          {
            p: '**Balance-Tag (Glockenform):** Der Markt will an den Rändern gern zurück in die Value Area. Oben Gegentrend short, unten long, Ziel ist die Mitte.',
          },
          {
            merk: 'Dicke Beule = fair und akzeptiert, dünne Stelle = abgelehnt.',
          },
        ],
      },
      {
        id: 'tv2.2',
        title: 'Wichtiger als der POC: die dünnen Stellen',
        blocks: [
          {
            p: 'Viele starren auf den POC. Tom schaut lieber auf die **Low Volume Nodes**, denn dort entscheidet sich die Richtung:',
          },
          {
            ul: [
              'Ein LVN ist oft die **Kante zwischen zwei Balancen**.',
              'Bricht der Markt durch und baut **auf der anderen Seite neue Liquidität** auf, akzeptiert er die neuen Preise.',
              'Kommt er an einen LVN, wird **langsam** und dreht, läuft er meist zurück zur letzten großen Liquidität.',
            ],
          },
          {
            merk: 'POC zeigt, wo es fair war. Der LVN zeigt, wo es kippt.',
          },
        ],
      },
      {
        id: 'tv2.3',
        title: 'Market Profile: Wer dominiert?',
        blocks: [
          {
            p: 'Er legt **Market Profile** (Zeit pro Preis, in 30-Minuten-Blöcken) und **Volumenprofil** übereinander. Market Profile sagt ihm, **wer** den Markt treibt:',
          },
          {
            ul: [
              '**Single Prints:** Preise, an denen der Markt weniger als 30 Minuten war. Hier musste jemand **aggressiv** kaufen oder verkaufen.',
              '**Selling Tail / Buying Tail:** Ausläufer am Rand, die schnell abgelehnt wurden.',
              '**Schlusskurs weit oben** nach Single Prints = starke Käufer, am Folgetag verschiebt sich das Gleichgewicht oft weiter nach oben.',
              '**Volumen-POC und Zeit-POC weit auseinander:** Warnsignal, nicht blind in Richtung Trend einsteigen.',
            ],
          },
          {
            merk: 'Market Profile zeigt wer drückt, Volumenprofil zeigt wo es fair ist.',
          },
        ],
      },
      {
        id: 'tv2.4',
        title: 'Gaps schließen sich nicht automatisch',
        blocks: [
          {
            p: '„Das Gap wird geschlossen“ ist für ihn eine gefährliche Annahme.',
          },
          {
            ul: [
              'Entscheidend ist, **wo der Vortag sein Volumen hatte**, nicht wo er geschlossen hat.',
              'Lag das Volumen oben und der Schluss unten, ist der faire Preis oben. Am Folgetag testet der Markt oft kurz die Value und läuft dann wieder hoch.',
              'Ein Trendprofil, das das Gleichgewicht verschoben hat, kann ein Gap **lange offen** lassen.',
            ],
          },
          {
            merk: 'Nicht das Gap zählt, sondern wohin sich das Gleichgewicht verschoben hat.',
          },
        ],
      },
    ],
  },
  {
    id: 3,
    title: 'Die PbD-Methode',
    intro: [],
    lessons: [
      {
        id: 'tv3.1',
        title: 'P, b und D: drei Profilformen',
        blocks: [
          {
            p: 'PbD steht für drei Formen, die ein Profil annehmen kann. Er hat sie aus tausenden Market-Profile-Mustern abgeleitet, damit man sie **ohne Profil-Software direkt am Kerzenchart** erkennt.',
          },
          { pbd: 'P' },
          {
            p: '**P:** schneller Impuls nach oben, oben eine Balance. Käufer haben aggressiv geschoben, oben ist jetzt der faire Preis. → **Kraft nach oben.**',
          },
          { pbd: 'b' },
          {
            p: '**b:** schneller Abverkauf, unten eine Balance. Verkäufer dominieren, tiefere Preise werden akzeptiert. → **Schwäche nach unten.**',
          },
          { pbd: 'D' },
          {
            p: '**D:** großes, ausgeglichenes Profil. Der Markt pendelt oben-unten-oben-unten. → **Gegentrend handeln**, bis ein starker Impuls die Zone verlässt.',
          },
          {
            merk: 'P = Power nach oben, b = Schwäche nach unten, D = Balance zum Pendeln.',
          },
        ],
      },
      {
        id: 'tv3.2',
        title: 'Schlusskurse statt Dochte',
        blocks: [
          {
            p: 'Die Balance grenzt er nicht über Hochs und Tiefs ab, sondern über **Schlusskurse und Eröffnungskurse** (die Kerzenkörper).',
          },
          {
            ul: [
              'Grund: Im Körper findet meist das meiste Volumen statt. Dochte sind oft schnelle Ablehnung.',
              '**Schlusskurszählung:** Nach einem Impuls zählst du, solange höhere Schlusskurse kommen. Kommt der erste tiefere Schluss, ist der Impuls zu Ende und die Balance beginnt.',
              'Alles über und unter dieser Körper-Range sind „unfaire“ Preise.',
              'Dochte nicht wegfiltern: Auch die Extreme haben ihre Bedeutung.',
            ],
          },
          {
            flow: [
              'Dynamik erkennen',
              'Schlusskurse zählen',
              'Erster Gegen-Schluss = Ende',
              'Range über Körper zeichnen',
            ],
          },
          {
            p: '**Anmerkung:** Die genauen Zählregeln zeigt er nur im Bezahlkurs. Das hier ist das Prinzip aus seinen Videos.',
          },
          {
            merk: 'Körper zählen, nicht Dochte.',
          },
        ],
      },
      {
        id: 'tv3.3',
        title: 'Das P handeln: Trendfortsetzung und Breakin',
        blocks: [
          {
            p: 'Wichtig: Er steigt **nicht** in den ersten Ausbruch ein. Erst muss ein echter Impuls kommen (ohne große Rückläufe), dann eine **Balance danach**.',
          },
          {
            ol: [
              'Impuls nach oben, danach Balance über Schlusskurse abgrenzen.',
              'Bricht der Markt per Schlusskurs **über** die Balance und baut oben neue Liquidität auf → Trend läuft weiter.',
              '**Breakin:** Fällt der Markt kurz **unter** die Balance und kommt per Schluss **wieder hinein**, nehmen die großen Käufer ihn wieder hoch → Long.',
              'Ziel: nächster fairer Preisbereich darüber.',
            ],
          },
          {
            merk: 'Erst Impuls, dann Balance, dann Einstieg in Trendrichtung.',
          },
        ],
      },
      {
        id: 'tv3.4',
        title: 'Das b handeln: die Short-Seite',
        blocks: [
          {
            p: 'Spiegelbildlich zum P. Gerade short läuft es oft noch schneller.',
          },
          {
            ul: [
              'Aggressiver Abverkauf, unten Akzeptanz (viel Volumen) → Verkäufer haben die Oberhand.',
              'Kommt der Markt in diese Balance zurück und findet wieder Akzeptanz → weiter short.',
              'Kurz über die Balance und per Schluss wieder hinein (Breakin) → Short-Einstieg.',
              'Ziel: die nächste Liquidität darunter.',
            ],
          },
          {
            p: 'Laut Tom ist das P-/b-Setup das Werkzeug der **Breakout- und Trendtrader**.',
          },
          {
            merk: 'b = P auf dem Kopf: Abverkauf, Balance unten, weiter short.',
          },
        ],
      },
      {
        id: 'tv3.5',
        title: 'Das D: Gegentrend in der Balance',
        blocks: [
          {
            ul: [
              'Ein D entsteht, wenn Trendfortsetzungen nicht mehr klappen, du z. B. zwei Mal ausgestoppt wirst.',
              'Dann oben short, unten long, mit Ziel Mitte oder Gegenseite.',
              'Typisch: Nach langer D-Phase läuft der Markt sogar nach einem Ausbruch gern **impulsiv zurück** in das D, weil dort die meiste Liquidität liegt.',
              'Gültig, bis ein starker Impuls die Zone wieder verlässt.',
            ],
          },
          {
            merk: 'Zwei Stops im Trendsetup = Warnung: Jetzt ist wohl Balance, also Gegentrend.',
          },
        ],
      },
      {
        id: 'tv3.6',
        title: 'Wenn es anders kommt',
        blocks: [
          {
            p: 'Jedes Setup planst du in **beide Richtungen**. Seine wichtigste Regel für den Fehlschlag:',
          },
          {
            ul: [
              'Ein P fällt **durch** seine Balance nach unten und bleibt dort → Ziel ist **unter dem Start des Impulses**.',
              'Ein b steigt über seine Balance und hält → Ziel über dem Start des Abverkaufs.',
              'So kannst du aus einem bullischen Setup einen Short-Trade planen.',
            ],
          },
          {
            flow: [
              'P bildet sich',
              'Fällt per Schluss unter die Balance',
              'Akzeptanz unten',
              'Ziel: unter Impuls-Start',
            ],
          },
          {
            merk: 'Ein gescheitertes Setup ist selbst ein Setup.',
          },
        ],
      },
    ],
  },
  {
    id: 4,
    title: 'Tagesplanung',
    intro: [],
    lessons: [
      {
        id: 'tv4.1',
        title: 'Kontext vor Einstieg: Welcher Tag ist heute?',
        blocks: [
          {
            p: 'Jeder Tag beginnt mit einer Frage: **Balance-Tag oder Trend-Tag?**',
          },
          {
            table: [
              ['Eröffnung', 'Erwartung', 'Setups'],
              ['in der Value Area des Vortags', 'Balance-Tag', 'Gegentrend an den Rändern'],
              [
                'klar außerhalb der Value Area',
                'möglicher Trend-Tag',
                'nur Trendfortsetzung (P/b)',
              ],
            ],
          },
          {
            p: 'Sein häufigster Fehler bei Schülern: Sie nutzen **alle Setups überall**. An einem Trend-Tag Gegentrend-Shorts zu machen, ist für ihn schlicht falsch.',
          },
          {
            merk: 'Erst den Tagestyp, dann das passende Setup.',
          },
        ],
      },
      {
        id: 'tv4.2',
        title: 'Die Box: Wie weit läuft der Tag?',
        blocks: [
          {
            ul: [
              'Miss die **durchschnittliche Tagesspanne** (ATR) getrennt für Trend-Tage und Balance-Tage.',
              'Trend-Tag: Spanne vom Startpunkt (z. B. Unterstützung) nach oben projizieren. So weißt du, wie weit Trendfortsetzungen laufen dürfen.',
              'Balance-Tag: Box in normaler Balance-Größe. Gegentrend vom Rand bringt meist **mindestens die halbe Box**.',
              'Wird der Tag größer als eine normale Balance, spielt er etwas anderes. Dann gibt es ein, zwei Stops, das gehört dazu.',
            ],
          },
          {
            p: '**Anmerkung für dich:** Im DAX nennt er rund 300 Punkte für Trend-Tage. Für den MNQ musst du deine eigenen Durchschnitte messen.',
          },
          {
            merk: 'Kenne die normale Tagesgröße, dann weißt du, wie weit dein Trade laufen darf.',
          },
        ],
      },
      {
        id: 'tv4.3',
        title: 'Multi-Timeframe von oben nach unten',
        blocks: [
          {
            flow: [
              'Tageschart: Struktur und Level',
              '30 Minuten: Szenarien',
              '5 Minuten: Setup',
              '1 Minute: Feinschliff',
            ],
          },
          {
            ul: [
              '**Tag:** Wo war der letzte große Käufer/Verkäufer? Wo liegen Range-Kanten? Daraus Long-Zone, Gewinnmitnahme-Zone und Zone „hier bricht alles“.',
              '**30 Minuten:** Weil seine Methodik an Market Profile angelehnt ist (30-Minuten-Blöcke). Hier plant er die Strecken.',
              '**5 Minuten:** Wartet auf P/b/D an den geplanten Zonen.',
              '**1 Minute:** Mehr Trades, aber Strukturen brechen öfter. Je kleiner der Zeitrahmen, desto „schwammiger“.',
            ],
          },
          {
            merk: 'Immer von oben nach unten lesen, nie umgekehrt.',
          },
        ],
      },
      {
        id: 'tv4.4',
        title: 'Blick nach links und rechts',
        blocks: [
          {
            p: 'Im Live-Trading schaut er nicht nur auf seinen Markt:',
          },
          {
            ul: [
              '**Risk-on oder Risk-off?** Fließt Geld in Aktien und Bitcoin oder in Gold, Silber, Dollar?',
              '**Verwandte Märkte:** Beim DAX-Short beobachtete er Rohöl (Öl stark = Druck auf Aktien) und den S&P im Orderbuch.',
              '**Stimmung als Gegenindikator:** Sind fast alle Kleinanleger bullisch, macht der Markt gern das Gegenteil.',
              '**Monats- und Quartalsanfang:** neue Mittelzuflüsse, Aktien werden gern gekauft.',
              'Jeden Morgen hört er eine Sprachnachricht mit den Nachrichten über Nacht, bevor er auf die Kurse schaut.',
            ],
          },
          {
            p: '**Für dich:** Beim MNQ entspricht das dem Blick auf ES, die Rendite der US-Staatsanleihen und den Dollar.',
          },
          {
            merk: 'Dein Markt läuft nie allein: Schau auf die Nachbarn.',
          },
        ],
      },
    ],
  },
  {
    id: 5,
    title: 'Ausführung: Footprint, Orderbuch, Reversal',
    intro: [],
    lessons: [
      {
        id: 'tv5.1',
        title: 'Footprint bei Tom: Akzeptanz beweisen',
        blocks: [
          {
            p: 'Für Tom ist der Footprint der **Beweis**, ob die Liquidität das spielt, was die Idee braucht. Er achtet vor allem auf drei Dinge:',
          },
          {
            ol: [
              '**Fertige Auktion am Rand:** Am Hoch der Range ist eine Seite 0 → oben ist nichts mehr los, die Wahrscheinlichkeit spricht eher für unten.',
              '**Akzeptanz nach dem Ausbruch:** Bricht der Markt aus und es kommen **viele Kontrakte** jenseits der Kante, werden die neuen Preise akzeptiert.',
              '**Delta-Divergenz:** Delta bleibt positiv, aber der Preis fällt → oft ein großes Reversal (Absorption, Eisberg-Orders).',
            ],
          },
          {
            fp: {
              top: 21540,
              rows: [
                [0, 33],
                [3, 12],
                [18, 21],
                [44, 52],
                [58, 44],
              ],
              mark: [[0, 'b']],
              notes: { 0: 'oben eine 0: fertige Auktion', 4: 'unten noch viel Handel' },
            },
            cap: 'Oben fertig, unten noch voller Handel: Tom erwartet eher den Weg nach unten zur Liquidität.',
          },
          {
            p: '**Anmerkung:** Im Video verspricht er sich einmal bei den Seiten. Die richtige Lesart (links Bid = Verkäufe, rechts Ask = Käufe) lernst du in der Footprint-Schule.',
          },
          {
            merk: 'Footprint ist der Beweis, nicht die Idee.',
          },
        ],
      },
      {
        id: 'tv5.2',
        title: 'Orderbuch-Scalping: Big Orders und Tempo',
        blocks: [
          {
            p: 'Sein Scalping-Kern sind zwei Zutaten an den richtigen Preisen:',
          },
          {
            ul: [
              '**Big Orders:** große Limit-Orders im Buch = da ist Liquidität, der Markt könnte dorthin wollen. Im ES z. B. Blöcke ab rund 60 Kontrakten.',
              '**Marktgeschwindigkeit:** Wie schnell wird gehandelt? Nicht nach Bauchgefühl, sondern nach gelernten Zahlen für deinen Markt.',
            ],
          },
          {
            table: [
              ['Am Low Volume Node …', 'Bedeutung'],
              ['Markt wird langsam, bleibt stehen', 'zurück zur großen Liquidität'],
              ['Tempo bleibt hoch, Handel geht weiter', 'Durchbruch, weiterlaufen'],
            ],
          },
          {
            p: 'Er rät davon ab, im **DAX** im Orderbuch zu scalpen (zu dünn). Im ES oder NQ geht es besser.',
          },
          {
            merk: 'Liquidität zeigt das Ziel, Tempo zeigt, ob der Markt hinwill.',
          },
        ],
      },
      {
        id: 'tv5.3',
        title: 'Reversal: von Liquidität zu Liquidität',
        blocks: [
          {
            p: 'Gegentrend am Hoch ist die schwerste Disziplin. Sein Weg:',
          },
          {
            ol: [
              'Im Aufwärtstrend wird die Liquidität nach oben **immer dünner**.',
              'Finde die **letzte Balance mit viel Volumen**.',
              'Erst wenn der Markt **unter** diese Liquidität fällt, wird es ein Trade.',
              '**Stop über die Liquidität, nicht über das Hoch.**',
              'Ziel: der nächste große Volumenberg darunter.',
            ],
          },
          {
            p: 'Trefferquote nur **35–40 %**, aber Chance-Risiko mindestens **2:1**. Mathematisch für ihn die stärkste Strategie.',
          },
          {
            merk: 'Stop hinter die Liquidität, Ziel die nächste Liquidität.',
          },
        ],
      },
      {
        id: 'tv5.4',
        title: 'Live-Beispiel: DAX-Short im Premarket',
        blocks: [
          {
            ol: [
              'Vor der Eröffnung: P mit viel Umsatz oben, dann keine Liquidität mehr nach oben.',
              'Wochenprofil mit Single Prints nach unten, Rohöl stark → Druck auf Aktien.',
              'Markt fällt per Schluss **zurück in die Range und darunter** → Short.',
              'Erster Teilgewinn bei 1:2. Stop nicht auf Einstand, sondern **über die Oberkante der Balance**.',
              'Footprint: unten kaum Liquidität → Stop weiter nachziehen.',
              'Ziel: der Preis, an dem zuletzt große Liquidität war. Dort drehte der Markt.',
            ],
          },
          {
            p: 'Risiko 23 Ticks, am Ende rund 70–90 Punkte. Sein Fazit: Nicht jedes Mal so, aber bei Spannungen zwischen Ländern oft.',
          },
          {
            merk: 'Plan vor dem Open, Teilgewinn bei 1:2, Stop über die Balance.',
          },
        ],
      },
    ],
  },
  {
    id: 6,
    title: 'Risiko und Mathematik',
    intro: [],
    lessons: [
      {
        id: 'tv6.1',
        title: 'Ausstieg vor Einstieg',
        blocks: [
          {
            flow: [
              'Kontext',
              'Stop: wo die Idee falsch ist',
              'Ziel',
              'CRV prüfen',
              'erst dann Einstieg',
            ],
          },
          {
            ul: [
              'Der Stop gehört dorthin, wo **das Gegenteil deiner Idee** wahr sein müsste. Nie an runde Zahlen oder „x Punkte“.',
              'Erst wenn Stop und Ziel stehen, denkt er an den Einstieg. So kennst du dein Chance-Risiko **vorher**.',
              'Im DAX rechnet er Slippage ein (Stop wird bei Spikes oft schlechter ausgeführt).',
            ],
          },
          {
            merk: 'Erst wissen, wo du falsch liegst, dann einsteigen.',
          },
        ],
      },
      {
        id: 'tv6.2',
        title: 'Trefferquote ist egal, die Mathematik zählt',
        blocks: [
          {
            table: [
              ['Trefferquote', 'mindestens nötiges CRV (laut seiner Simulation)'],
              ['40 %', '2:1 (1,7–1,8 reicht nicht sicher)'],
              ['30 %', 'deutlich mehr, z. B. 100 Punkte Stop / 500 Punkte Ziel'],
            ],
          },
          {
            ul: [
              'Erst nach **mindestens 300 Trades** sind deine Zahlen aussagekräftig.',
              'Mit einem Kurvensimulator spielt er durch, ab welchem CRV seine Trefferquote Geld verdient.',
            ],
          },
          {
            merk: 'Nicht die Trefferquote macht reich, sondern Trefferquote × CRV × passende Positionsgröße.',
          },
        ],
      },
      {
        id: 'tv6.3',
        title: 'Positionsgröße und Drawdown',
        blocks: [
          {
            ul: [
              'Rechne den Drawdown aus der Simulation **immer doppelt**, denn es kommt immer etwas Unerwartetes.',
              'Ziel: Die Strategie darf mathematisch **nie mehr als 20 % Drawdown** haben.',
              'Beispiel: Bei 1 % Risiko pro Trade ergab die Simulation 21,8 %, doppelt also rund 40 %. Viel zu viel. Bei **0,5 %** waren es 11,8 %.',
              'Warum das wichtig ist: Nach 20 % Minus brauchst du 25 % zum Aufholen, nach 40 % schon 66 %.',
              'Passt der Kontrakt nicht zum Konto (Risiko zu groß), darfst du ihn nicht handeln. **Für dich:** Genau dafür gibt es den MNQ statt NQ.',
            ],
          },
          {
            p: 'Ein Schüler von ihm (20 Jahre) riskiert sogar nur **0,3 %** pro Trade.',
          },
          {
            merk: '0,5 % pro Trade, nie mehr als 20 % Drawdown.',
          },
        ],
      },
      {
        id: 'tv6.4',
        title: 'Teilverkauf und Stop nachziehen',
        blocks: [
          {
            ul: [
              'Mit mehreren Kontrakten: Ein Teil wird am **ersten Ziel (mindestens 2:1)** verkauft. Damit ist die Mathematik erledigt.',
              'Der Rest läuft weiter, z. B. an einem Trend-Tag mehrere hundert Punkte im DAX.',
              'Stop nachziehen auf den Preis, wo die **Gegenbewegung** zu erwarten wäre, z. B. über die letzte Balance. Nicht stur auf Einstand.',
              'Zum Bewerten zählt der Gewinn bis zum nachgezogenen Stop, nicht der Höchststand.',
            ],
          },
          {
            merk: 'Erst die Mathematik sichern, dann den Rest laufen lassen.',
          },
        ],
      },
    ],
  },
  {
    id: 7,
    title: 'Psychologie und Trader-DNA',
    intro: [],
    lessons: [
      {
        id: 'tv7.1',
        title: 'Persönlichkeit vor Strategie',
        blocks: [
          {
            p: 'Laut Tom haben **über 90 %** der Trader psychologische Probleme, nicht Strategie-Probleme. Die beste Strategie scheitert, wenn sie nicht zu dir passt, weil du unbewusst dagegen ankämpfst.',
          },
          {
            table: [
              ['Trader-Typ', 'Typisch'],
              [
                'Breakout-Trader',
                'mag schnelle Bewegungen in Trendrichtung, braucht Disziplin, wenn es dreht',
              ],
              ['Scalper', 'hochdynamisch, will ständig etwas tun, braucht extreme Konzentration'],
              ['Gegentrend-Trader', 'stellt sich gern gegen Ideen, handelt Ränder und Wenden'],
              [
                'Swing-Trader',
                'geduldig, niedrige Trefferquote, großes CRV, hält viele Fehltrades aus',
              ],
            ],
          },
          {
            p: 'Typische Fallen: Nach Verlusten wirst du unsicher und wirfst die Strategie weg. Nach schnellen Gewinnen wirst du übermütig, riskierst am meisten und gibst alles zurück.',
          },
          {
            merk: 'Die Strategie passt sich dem Trader an, nicht umgekehrt.',
          },
        ],
      },
      {
        id: 'tv7.2',
        title: 'Die Trader-DNA-Analyse',
        blocks: [
          {
            ul: [
              'Eine **Potenzialanalyse** mit rund 200–400 Fragen, etwa 30 Minuten, mit Psychologen entwickelt („Bewusstseinsanalyse“).',
              'Ergebnis ist ein Farbprofil (rot = Macher, blau = Struktur und Ordnung, orange = gewinnorientiert, grün = Team, gelb = Individualist und Tiefe). Es gibt kein gut oder schlecht.',
              'Wichtig ist auch die **Minus-Seite:** Wogegen hast du Ablehnung? Ablehnung gegen Rot heißt z. B.: Du zögerst, wenn es schnell geht.',
              'Daraus folgen dein passender Trader-Typ und deine Baustellen. Wenig Blau = du musst Disziplin, Tagebuch und Regeln bewusst trainieren.',
            ],
          },
          {
            p: '**Was es kostet:** Auf seiner Seite gibt es ein kostenloses 30-Minuten-Gespräch („Potenzialanalyse“). Das ist aber auch der Einstieg in den Verkauf seines Kurses.',
          },
          {
            p: '**Anmerkung:** Das Farbmodell ähnelt stark dem bekannten Modell „Spiral Dynamics“. Über ein Buch oder kostenlose Tests dazu kommst du dem Prinzip näher, ohne Verkaufsgespräch. In dieser App gibt es außerdem einen **eigenen Selbst-Check** (siehe Übersicht), der nur seine vier Trader-Typen nachbildet.',
          },
          {
            merk: 'Kenne deine Farben und deine Ablehnungen, dann kennst du deine Baustellen.',
          },
        ],
      },
      {
        id: 'tv7.3',
        title: 'Blockaden lösen',
        blocks: [
          {
            p: 'Zwei Wege laut Tom:',
          },
          {
            ol: [
              '**Mit Profi:** Coach, Psychologe oder Therapeut sucht mit dir die Ursache und löst sie auf.',
              '**Selbst überschreiben:** Wenn du weißt, woher das Muster kommt, baust du bewusst eine neue Gewohnheit, z. B. **jeden Tag Tagebuch führen**. Etwa 70–90 Mal am Stück ohne Pause, dann hat sich das Gehirn umgestellt.',
            ],
          },
          {
            p: 'Außerdem: Trading ist ein **Beruf**, kein Spiel. Er tauscht sich bewusst mit anderen Tradern aus und hat Leute, die er in schweren Phasen fragen kann.',
          },
          {
            merk: 'Tagebuch jeden Tag, ohne Ausnahme. Das ist die günstigste Psychologie-Übung.',
          },
        ],
      },
    ],
  },
  {
    id: 8,
    title: 'Dein Plan für den MNQ',
    intro: [],
    lessons: [
      {
        id: 'tv8.1',
        title: 'Was du für den MNQ übernimmst',
        blocks: [
          {
            ol: [
              '**Vor der Session:** Tages- und Wochenprofil des NQ. Wo ist die Value Area des Vortags, wo liegen LVNs?',
              '**Tagestyp:** Eröffnung in oder außerhalb der Value → Balance- oder Trend-Tag.',
              '**Zonen auf 30 Minuten:** Long-Zone, Ziel-Zone, Bruch-Zone.',
              '**Setup auf 5 Minuten:** P, b oder D an diesen Zonen. Schlusskurse zählen.',
              '**Beweis im Footprint:** Akzeptanz jenseits der Kante, fertige Auktion am Rand.',
              '**Risiko:** Stop hinter die Balance bzw. Liquidität, Ziel nächster Volumenberg, mindestens 2:1, 0,5 % Risiko.',
              '**Danach:** Tagebuch. Jeden Tag.',
            ],
          },
          {
            p: '**Anmerkung:** Das passt gut zu dem, was du aus Fabio, Intentios und der Footprint-Schule schon kennst. Tom liefert vor allem den Rahmen (Tagestyp, PbD) und die Risiko-Mathematik.',
          },
          {
            merk: 'Tagestyp → Zonen → PbD-Setup → Footprint-Beweis → Risiko → Tagebuch.',
          },
        ],
      },
      {
        id: 'tv8.2',
        title: 'Kostenlos weiterlernen',
        blocks: [
          {
            p: 'Diese Videos auf seinem Kanal (YouTube: „Tom Vorwald“) sind die Grundlage dieses Kurses. In dieser Reihenfolge anschauen:',
          },
          {
            ol: [
              '„Die einfachste Daytrading-Strategie für Anfänger (PbD Methode)“',
              '„PbD: Die BESTE Trading-Strategie der Welt im Detail erklärt“',
              '„So verwendest du Volumen-Profil richtig (2026)“',
              '„So analysierst du den Markt wie ein Profi! (Mein kompletter Prozess)“',
              '„So findest du den perfekten Einstieg! (Multi-Timeframe-Strategie)“',
              '„LIVE-DAYTRADING – So wende ich die PbD-Strategie im DAX-Future an!“',
              '„Die einzige Reversal-Strategie, die du jemals brauchst“',
              '„Die beste Risikomanagement-Strategie für profitables Trading“',
              '„Der wahre Grund, warum du im Trading verlierst“',
              'Serie „Ich bringe 10 Anfängern das Traden bei (1.000.000 € Preisgeld)“: kostenloses Mentoring zum Zuschauen',
            ],
          },
          {
            p: 'Dazu der Podcast „Insider Trading“ mit Tom Vorwald (Spotify/Apple): Chart-Session zu Footprint, Orderbuch und Volumenprofil.',
          },
          {
            merk: 'Ein Video pro Tag, danach die Lektion hier nochmal lesen.',
          },
        ],
      },
    ],
  },
];

const VORWALD_QUIZ = {
  2: [
    {
      id: 'tv2-1',
      q: 'Wie viel Prozent des Volumens liegen in der Value Area?',
      o: ['70 %', '50 %', '30 %', '90 %'],
      e: 'Die Value Area umfasst 70 % des gehandelten Volumens. Darin fühlen sich die großen Händler wohl.',
    },
    {
      id: 'tv2-2',
      q: 'Worauf achtet Tom im Volumenprofil besonders, weil sich dort die Richtung entscheidet?',
      o: ['Auf die Low Volume Nodes', 'Nur auf den POC', 'Auf runde Zahlen', 'Auf das Tageshoch'],
      e: 'Die dünnen Stellen sind oft die Kante zwischen zwei Balancen. Wie der Markt dort reagiert, zeigt die Richtung.',
    },
    {
      id: 'tv2-3',
      q: 'Was zeigen Single Prints im Market Profile?',
      o: [
        'Dort musste jemand aggressiv kaufen oder verkaufen',
        'Dort war der Markt am längsten',
        'Dort liegt der POC',
        'Dort wird das Gap geschlossen',
      ],
      e: 'Single Prints sind Preise, an denen der Markt weniger als 30 Minuten war. Das passiert nur, wenn jemand aggressiv handeln musste.',
    },
    {
      id: 'tv2-4',
      q: 'Der Vortag hatte sein Volumen oben, schloss aber unten. Was erwartet Tom eher?',
      o: [
        'Der faire Preis ist oben, der Markt kann wieder hochlaufen',
        'Das Gap nach unten wird sicher geschlossen',
        'Der Markt fällt immer weiter',
        'Der Schlusskurs ist der neue faire Preis',
      ],
      e: 'Entscheidend ist, wo das Volumen lag, nicht der Schluss. Oben war der faire Preis, dorthin zieht es den Markt.',
    },
  ],
  3: [
    {
      id: 'tv3-1',
      q: 'Wofür steht das P in der PbD-Methode?',
      o: [
        'Impuls nach oben mit Balance oben: Kraft nach oben',
        'Impuls nach unten mit Balance unten',
        'Große ausgeglichene Balance',
        'Pullback in den Trend',
      ],
      e: 'P = Profil mit dünnem Fuß und dickem Kopf. Käufer haben aggressiv hochgeschoben, oben ist jetzt der faire Preis.',
    },
    {
      id: 'tv3-2',
      q: 'Womit grenzt Tom die Balance ab?',
      o: [
        'Mit Schluss- und Eröffnungskursen',
        'Mit den Dochten',
        'Mit gleitenden Durchschnitten',
        'Mit dem RSI',
      ],
      e: 'Er nutzt die Kerzenkörper, weil dort meist das meiste Volumen liegt. Dochte sind oft schnelle Ablehnung.',
    },
    {
      id: 'tv3-3',
      q: 'Was ist ein Breakin bei einem P?',
      o: [
        'Kurz unter die Balance und per Schluss wieder hinein → Long',
        'Ausbruch über das Hoch → sofort kaufen',
        'Ein Gap am Morgen',
        'Ein Stop über dem Hoch',
      ],
      e: 'Fällt der Markt kurz unter die Balance und kommt per Schluss zurück, nehmen die starken Käufer ihn wieder hoch.',
    },
    {
      id: 'tv3-4',
      q: 'Ein P fällt per Schluss unter seine Balance und bleibt dort. Wohin geht laut Tom das Ziel?',
      o: [
        'Unter den Start des Impulses',
        'Zurück zum Hoch',
        'Nirgendwohin, nicht handeln',
        'Zum Tageshoch',
      ],
      e: 'Das gescheiterte P wird selbst zum Setup. Der Markt räumt den ganzen Impuls auf, bis unter seinen Start.',
    },
    {
      id: 'tv3-5',
      q: 'In wie viel Prozent der Zeit sind Märkte laut Tom ungefähr in Balance?',
      o: ['70 %', '30 %', '50 %', '90 %'],
      e: 'Rund 70 % Balance, rund 30 % Trend. P- und b-Setups gehören in die 30 %, Gegentrend in die 70 %.',
    },
    {
      id: 'tv3-6',
      q: 'Du wirst im Trendsetup zwei Mal ausgestoppt, der Markt läuft immer wieder in die Zone. Was sagt das?',
      o: [
        'Es bildet sich wohl ein D: jetzt Gegentrend an den Rändern',
        'Größer einsteigen, der Trend kommt gleich',
        'Den Stop entfernen',
        'Der Markt ist kaputt, nie wieder handeln',
      ],
      e: 'Wenn Trendfortsetzungen scheitern und der Markt pendelt, entsteht ein D. Dann oben short, unten long.',
    },
  ],
  4: [
    {
      id: 'tv4-1',
      q: 'Der Markt eröffnet klar außerhalb der Value Area des Vortags. Was erwartet Tom?',
      o: [
        'Einen möglichen Trend-Tag, also nur Trendfortsetzung',
        'Einen Balance-Tag mit Gegentrend',
        'Einen ruhigen Tag ohne Trades',
        'Das sofortige Schließen des Gaps',
      ],
      e: 'Eröffnung außerhalb der Value = große Händler bauen Positionen auf. Gegentrend-Shorts sind dann für ihn falsch.',
    },
    {
      id: 'tv4-2',
      q: 'In welcher Reihenfolge liest Tom die Zeitrahmen?',
      o: [
        'Tag → 30 Minuten → 5 Minuten → 1 Minute',
        '1 Minute → 5 Minuten → Tag',
        'Nur 5 Minuten',
        'Egal, Hauptsache viele',
      ],
      e: 'Immer von oben nach unten: Struktur auf dem Tag, Szenarien auf 30 Minuten, Setup auf 5 Minuten.',
    },
    {
      id: 'tv4-3',
      q: 'Warum ist der 30-Minuten-Chart für ihn wichtig?',
      o: [
        'Weil seine Methode an Market Profile mit 30-Minuten-Blöcken angelehnt ist',
        'Weil dort die meisten Trades sind',
        'Weil er keine anderen Charts hat',
        'Weil der 30-Minuten-Chart nie lügt',
      ],
      e: 'Market Profile arbeitet in 30-Minuten-Blöcken. Darum plant er dort die Strecken.',
    },
    {
      id: 'tv4-4',
      q: 'Fast alle Kleinanleger sind bullisch. Wie sieht Tom das?',
      o: [
        'Als Hinweis, dass der Markt eher das Gegenteil macht',
        'Als Kaufsignal',
        'Als bedeutungslos',
        'Als Grund, den Stop zu entfernen',
      ],
      e: 'Er nutzt die Stimmung der Masse als Gegenindikator.',
    },
  ],
  5: [
    {
      id: 'tv5-1',
      q: 'Wohin gehört bei Toms Reversal-Trade der Stop?',
      o: [
        'Über die letzte Liquidität',
        'Über das absolute Hoch',
        '10 Punkte über dem Einstieg',
        'Gar kein Stop',
      ],
      e: 'Der Stop kommt über die letzte Balance mit viel Volumen, nicht über das Hoch. Dort wäre die Idee falsch.',
    },
    {
      id: 'tv5-2',
      q: 'Der Markt erreicht einen Low Volume Node und wird langsam. Was erwartet Tom beim Scalpen?',
      o: [
        'Rücklauf zur großen Liquidität',
        'Sofortigen Durchbruch',
        'Nichts, langsam ist egal',
        'Ein neues Allzeithoch',
      ],
      e: 'Langsam am LVN = kein Interesse. Der Markt geht zurück zum Interesse. Bleibt das Tempo hoch, bricht er durch.',
    },
    {
      id: 'tv5-3',
      q: 'Delta bleibt positiv, der Preis fällt trotzdem. Was ist oft die Folge?',
      o: [
        'Ein großes Reversal nach unten, Käufer werden absorbiert',
        'Sicher ein neues Hoch',
        'Nichts, Delta ist egal',
        'Der Markt wird gestoppt',
      ],
      e: 'Viel Kaufen ohne steigenden Preis heißt: Jemand fängt alles ab. Danach fällt der Markt oft stark.',
    },
    {
      id: 'tv5-4',
      q: 'Wo rät Tom vom Orderbuch-Scalping ab?',
      o: ['Im DAX-Future, weil die Liquidität zu dünn ist', 'Im ES', 'Im Gold', 'Nirgends'],
      e: 'Das DAX-Orderbuch ist ihm zu dünn. ES und andere liquide Märkte eignen sich besser.',
    },
  ],
  6: [
    {
      id: 'tv6-1',
      q: 'Welches CRV braucht Tom mindestens bei 40 % Trefferquote?',
      o: ['2:1', '1:1', '1,5:1', '0,5:1'],
      e: 'In seiner Simulation war 1,7–1,8 noch unsicher. Erst ab 2:1 ist die Strategie sicher im Plus.',
    },
    {
      id: 'tv6-2',
      q: 'Wie behandelt er den Drawdown aus einer Simulation?',
      o: ['Er rechnet ihn doppelt', 'Er halbiert ihn', 'Er ignoriert ihn', 'Er nimmt ihn genau so'],
      e: 'In der Realität kommt immer etwas Unerwartetes. Darum verdoppelt er den simulierten Drawdown.',
    },
    {
      id: 'tv6-3',
      q: 'Wie viel Drawdown darf eine Strategie laut ihm mathematisch höchstens haben?',
      o: ['20 %', '40 %', '60 %', 'Egal'],
      e: 'Über 20 % wird das Aufholen exponentiell schwer: Nach 40 % brauchst du 66 %, um wieder bei null zu sein.',
    },
    {
      id: 'tv6-4',
      q: 'Wie viele Trades braucht man laut Tom mindestens für aussagekräftige Zahlen?',
      o: ['300', '20', '50', '1000'],
      e: 'Erst ab etwa 300 Trades ist die Streuung klein genug, um der eigenen Trefferquote zu trauen.',
    },
    {
      id: 'tv6-5',
      q: 'Was legt Tom zuerst fest?',
      o: ['Stop und Ziel', 'Den Einstieg', 'Die Kontraktzahl', 'Das Tagesziel in Euro'],
      e: 'Ausstieg vor Einstieg: Erst wenn Stop und Ziel stehen und das CRV passt, denkt er an den Einstieg.',
    },
  ],
  7: [
    {
      id: 'tv7-1',
      q: 'Was ist laut Tom der Hauptgrund, warum Trader scheitern?',
      o: [
        'Psychologie: Die Strategie passt nicht zur Persönlichkeit',
        'Die falschen Indikatoren',
        'Zu wenig Bildschirme',
        'Zu kleine Konten',
      ],
      e: 'Über 90 % haben laut ihm psychologische Probleme. Wer gegen seine Natur tradet, sabotiert sich unbewusst.',
    },
    {
      id: 'tv7-2',
      q: 'Welcher Trader-Typ hält am besten aus, öfter falsch als richtig zu liegen?',
      o: ['Swing-Trader', 'Scalper', 'Breakout-Trader', 'Keiner'],
      e: 'Swing-Trader haben eine niedrige Trefferquote, aber ein großes CRV. Sie müssen viele Fehltrades aushalten.',
    },
    {
      id: 'tv7-3',
      q: 'Dein Profil zeigt wenig Blau. Was musst du laut Tom bewusst trainieren?',
      o: [
        'Disziplin, Regeln und Tagebuch',
        'Schneller einsteigen',
        'Mehr Risiko',
        'Mehr Indikatoren',
      ],
      e: 'Blau steht für Struktur und Ordnung. Fehlt es, brauchst du bewusst Disziplin und ein sauberes Trade-Protokoll.',
    },
    {
      id: 'tv7-4',
      q: 'Wie oft am Stück soll man eine neue Gewohnheit laut Tom ungefähr wiederholen?',
      o: ['70–90 Mal ohne Pause', '3 Mal', '10 Mal', 'Einmal reicht'],
      e: 'Etwa 70–90 Wiederholungen ohne Ausnahme, dann hat sich das Gehirn umgestellt.',
    },
  ],
};

/* Farben der Trader-DNA (Bewusstseinsanalyse nach Graves), Reihenfolge wie im
   Bericht. plus = Staerke beim Traden, minus = was ein starker Widerstand beim
   Traden ausloest, rule = Gegenmittel. Die eigenen Werte liegen NICHT hier,
   sondern privat in answers.tvProfile = { plus: {farbe: n}, minus: {farbe: n} }. */
const VORWALD_COLORS = [
  {
    key: 'koralle',
    name: 'Koralle',
    words: 'Sein, Inspiration, Bewegung',
    css: '#ff8a73',
    plus: 'Du reflektierst dich selbst gut. Ideal für ein ehrliches Tagebuch.',
    minus: 'Du hörst ungern auf dein Bauchgefühl.',
    rule: 'Im Tagebuch auch notieren, wie du dich vor dem Trade gefühlt hast.',
  },
  {
    key: 'tuerkis',
    name: 'Türkis',
    words: 'Verbundenheit, großes Ganzes',
    css: '#0f7c86',
    plus: 'Du siehst Zusammenhänge zwischen Märkten.',
    minus: 'Das große Bild blendest du gern aus.',
    rule: 'Vor jeder Session Wochenprofil und Nachbarmärkte (ES, Anleihen, Dollar) ansehen.',
  },
  {
    key: 'gelb',
    name: 'Gelb',
    words: 'Innovation, Analyse, Denken',
    css: '#ffd84a',
    plus: 'Du analysierst gern und verstehst Dinge in der Tiefe.',
    minus: 'Langes Analysieren nervt dich.',
    rule: 'Ein fester Backtest-Abend pro Woche.',
  },
  {
    key: 'gruen',
    name: 'Grün',
    words: 'Empathie, Team, Harmonie',
    css: '#3a9b3a',
    plus: 'Im Austausch mit anderen wächst du am schnellsten.',
    minus: 'Rückmeldung von anderen blockst du ab.',
    rule: 'Einmal pro Woche deine Trades jemandem zeigen.',
  },
  {
    key: 'orange',
    name: 'Orange',
    words: 'Ziele, Gewinnstreben, Erfolg',
    css: '#ff9f3a',
    plus: 'Du arbeitest zielstrebig auf Ergebnisse hin.',
    minus: 'Konkrete Ziele und Zahlen meidest du.',
    rule: 'Wochenziel in regelkonformen Trades, nicht in Euro.',
  },
  {
    key: 'blau',
    name: 'Blau',
    words: 'Ordnung, Struktur, Disziplin',
    css: '#2a2fb8',
    plus: 'Du kannst Regeln einhalten, wenn sie Sinn ergeben.',
    minus: 'Regeln, Tagebuch und feste Abläufe fühlen sich wie ein Käfig an.',
    rule: 'Checkliste mit 5 Punkten statt 30 Regeln. Tagebuch jeden Tag, Serie nicht reißen lassen.',
  },
  {
    key: 'rot',
    name: 'Rot',
    words: 'Durchsetzung, Macht, Tempo',
    css: '#d0101e',
    plus: 'Du handelst entschlossen, wenn es so weit ist.',
    minus: 'Du zögerst, wenn es schnell gehen muss.',
    rule: 'Einstieg vorher planen und als Order setzen, nicht im Moment entscheiden.',
  },
  {
    key: 'lila',
    name: 'Lila',
    words: 'Loyalität, Tradition, Erfahrung',
    css: '#6a3aa8',
    plus: 'Du bleibst treu bei dem, was sich bewährt hat.',
    minus: 'Bewährtes langweilt dich, du springst zur nächsten Methode.',
    rule: 'Eine Methode, 300 Trades. Vorher kein neuer Kurs.',
  },
];

/* Selbst-Check nach seinen vier Trader-Typen. Eigene Annaeherung, nicht sein
   Test. Jede Antwort zaehlt fuer einen Typ. */
const VORWALD_DNA_TYPES = {
  breakout: {
    name: 'Breakout-Trader',
    icon: '🚀',
    text: 'Du magst klare Bewegungen in Trendrichtung und kannst schnell handeln.',
    setup:
      'P- und b-Setups an Trend-Tagen, Einstieg nach Impuls und Balance, Ziel nächster fairer Preis.',
    risk: 'Achte darauf, an Balance-Tagen nicht jeden Ausbruch zu kaufen. Zwei Stops = Pause.',
  },
  scalper: {
    name: 'Scalper',
    icon: '⚡',
    text: 'Du willst ständig dabei sein, reagierst schnell und konzentrierst dich gern intensiv.',
    setup:
      'Orderbuch und Footprint an Low Volume Nodes: Big Orders plus Marktgeschwindigkeit, viele kleine Trades.',
    risk: 'Feste Tageslimits für Trades und Verlust. Ohne harte Regeln wird Scalping zum Glücksspiel.',
  },
  counter: {
    name: 'Gegentrend-Trader',
    icon: '🔄',
    text: 'Du hinterfragst gern die Masse und suchst lieber Wenden als Ausbrüche.',
    setup:
      'D-Profile und Balance-Tage: Ränder der Value Area, Reversal unter der letzten Liquidität.',
    risk: 'Nie gegen einen Trend-Tag kämpfen. Stop über die Liquidität, niedrige Trefferquote einplanen.',
  },
  swing: {
    name: 'Swing-Trader',
    icon: '🌊',
    text: 'Du bist geduldig, planst gern und hältst Positionen auch über Stunden oder Tage.',
    setup:
      'Tages- und Wochenprofile, große Strecken von Liquidität zu Liquidität, Teilverkauf und Rest laufen lassen.',
    risk: 'Du liegst oft falsch, gewinnst aber groß. Kleines Risiko pro Trade (0,3–0,5 %).',
  },
};

const VORWALD_DNA_QUESTIONS = [
  {
    q: 'Wie lange willst du am liebsten in einem Trade sein?',
    a: [
      ['Sekunden bis wenige Minuten', 'scalper'],
      ['Solange der Impuls läuft', 'breakout'],
      ['Bis der Markt zurück zur Mitte ist', 'counter'],
      ['Stunden bis Tage', 'swing'],
    ],
  },
  {
    q: 'Der Markt steigt seit Stunden stark. Dein erster Gedanke?',
    a: [
      ['Mitfahren, sobald er kurz verschnauft', 'breakout'],
      ['Das ist übertrieben, wo dreht er?', 'counter'],
      ['Wo kann ich schnell ein paar Ticks mitnehmen?', 'scalper'],
      ['Wo ist die nächste große Zone für einen Plan?', 'swing'],
    ],
  },
  {
    q: 'Wie fühlt sich ein ruhiger Tag ohne Trade für dich an?',
    a: [
      ['Schrecklich, ich will etwas tun', 'scalper'],
      ['Okay, ich warte auf den Ausbruch', 'breakout'],
      ['Gut, ruhige Tage sind mein Spielfeld', 'counter'],
      ['Völlig egal, mein Trade läuft eh länger', 'swing'],
    ],
  },
  {
    q: 'Wie viel Zeit hast du neben der Arbeit wirklich für den Markt?',
    a: [
      ['Feste 1–2 Stunden mit voller Konzentration', 'scalper'],
      ['Die Eröffnungsphase', 'breakout'],
      ['Ein paar Stunden, aber geduldig', 'counter'],
      ['Abends planen, tagsüber kaum schauen', 'swing'],
    ],
  },
  {
    q: 'Was kannst du am schlechtesten aushalten?',
    a: [
      ['Lange auf eine Entscheidung zu warten', 'scalper'],
      ['Einen Zug zu verpassen', 'breakout'],
      ['Teuer in einen Hype zu kaufen', 'counter'],
      ['Ständig auf den Bildschirm zu schauen', 'swing'],
    ],
  },
  {
    q: 'Welche Trefferquote fühlt sich für dich noch gut an?',
    a: [
      ['Hoch, über 60 %, kleine Gewinne', 'scalper'],
      ['Rund 50 %, ordentliche Gewinne', 'breakout'],
      ['Rund 40 %, dafür 2:1 oder mehr', 'counter'],
      ['30 % reichen, wenn die Gewinner riesig sind', 'swing'],
    ],
  },
  {
    q: 'Wie triffst du im Alltag meistens Entscheidungen?',
    a: [
      ['Blitzschnell aus dem Bauch', 'scalper'],
      ['Schnell, wenn es klar ist', 'breakout'],
      ['Ich prüfe erst, ob alle anderen falsch liegen', 'counter'],
      ['In Ruhe, mit Plan und Abstand', 'swing'],
    ],
  },
  {
    q: 'Du liegst 3 Trades hintereinander falsch. Was passiert in dir?',
    a: [
      ['Ich will sofort den nächsten Trade', 'scalper'],
      ['Ich warte auf den nächsten klaren Impuls', 'breakout'],
      ['Ich prüfe, ob gerade Balance oder Trend ist', 'counter'],
      ['Wenig, Verluste gehören bei mir dazu', 'swing'],
    ],
  },
];

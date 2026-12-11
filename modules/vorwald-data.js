/* Tom-Vorwald-Kurs — Inhalt fuer modules/vorwald.js.

   Zusammengefasst aus seinen kostenlosen YouTube-Videos (Untertitel, Stand
   Dezember 2026), dem Podcast „Insider Trading“ und dem IQ-Capital-Artikel
   ueber seine Prinzipien. Kein Material aus seinem bezahlten Kurs. Eigene
   Anmerkungen stehen als „Anmerkung“ im Text.
   Gleiche Auszeichnung wie orderflow-data.js: **fett** und `code`.
   Zusaetzlicher Block { pbd: 'P' | 'b' | 'D' } zeichnet die Profilform.

   VORWALD_MEGA ist das Riesen-Quiz (eigene IDs "tvm-01", Themen pbd, balance,
   entry, risk, praxis). VORWALD_GLOSSAR ist der Spickzettel. Beides bleibt in
   Toms Welt. Die erste Antwort in "o" ist die richtige, angezeigt wird gemischt.

   Wichtig: Lektions-IDs ("tv2.1"), Kapitel-Quiz-IDs ("tv2-1") und Mega-IDs
   ("tvm-01") sind Schluessel im gespeicherten Fortschritt (dieselbe Zeile
   orderflow_progress wie die anderen Kurse, darum das "tv" davor). Nur
   anhaengen, nie umnummerieren. */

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
              'Mentor von Patrick Nill (2× Trading-Weltmeister) und Christoph Radecker.',
              'Fabio Valentini kennt Tom und lobt sein Mindset, sagt aber selbst, dass Tom und Patrick eher langfristig handeln und kein Scalping betreiben (Fabio, Live-Session Q2, 11. Juni). Ein Mentor-Verhältnis ist **nicht belegt**. Darum sind Tom und Fabio in der App zwei getrennte Kurse.',
              'Märkte: vor allem **DAX-Future**, dazu US-Index-Futures (ES, NQ), Gold, Öl, Währungs-Futures.',
              'Werkzeuge: Volumenprofil, Market Profile, Footprint, Orderbuch.',
            ],
          },
          {
            p: 'Sein Mentoring kostet laut Webinar **6.999,95 €** (virtueller Trading Floor: 3.600 €), den genauen Preis nennt er im Erstgespräch. Dieser Kurs fasst nur zusammen, was er **kostenlos** auf YouTube, in Interviews und im E-Book zeigt.',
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
  {
    id: 9,
    title: 'Neu: Toms Coaching-Videos (Stand Dezember 2026)',
    intro: [
      'Aus 18 weiteren Videos, Podcasts, seinem E-Book und seinem Manifest. „Tom sagt“ heißt: Er sagt es selbst. „Anmerkung“ heißt: eigene Übertragung auf NQ/MNQ.',
    ],
    lessons: [
      {
        id: 'tv9.1',
        title: 'PbD gilt nur in rund 30 % der Phasen',
        blocks: [
          {
            p: 'Tom sagt: Die PbD-Logik ist **nur in rund 30 % der Marktphasen** anwendbar. P und b sind Trend-Setups, sie entstehen, wenn der Markt beschleunigt.',
          },
          {
            ul: [
              'In den anderen **rund 70 % (Balance)** handelt er **Value**: oben short, unten long.',
              'Die **Schlusskurse** grenzen den fairen Bereich (die Box) ein. Alles darüber und darunter sind unfaire Preise, die Dochte bleiben trotzdem im Chart.',
              '**Break-in:** Fällt der Markt unter die Box, bildet dort ein P und kauft stark zurück in die Box, geht es eher weiter nach oben.',
              '**Fehlausbruch:** Bestätigt ein Schlusskurs den Bruch nach unten, liegt das nächste Ziel unter dem Start des Impulses, obwohl vorher ein bullisches Setup kam.',
              '**D-Setup:** Bleiben Fortsetzungen per Schlusskurs aus und wirst du ein- oder zweimal ausgestoppt, entsteht Balance. Dann oben short, unten long.',
              'Er nutzt PbD auf **jedem Zeitrahmen**: Tageschart, 5 Minuten, 1-Minuten-Scalping.',
            ],
          },
          {
            p: 'Offen bleibt auch hier: Wie viele Schlusskurse eine Box mindestens braucht und wo genau der Stop je Formation liegt, sagt er öffentlich nicht.',
          },
          {
            merk: 'Erst fragen: Balance oder Trend? PbD ist das Werkzeug für die 30 %, Value-Handel für die 70 %.',
          },
        ],
      },
      {
        id: 'tv9.2',
        title: 'Business-Zonen und „Kotzgrenzen“',
        blocks: [
          {
            p: '**Business-Zonen** sind Preisbereiche, in denen große Spieler ihr Geschäft machen: faire Preise, viel Umsatz. Tom findet sie, indem er Market Profile (wer dominiert?) und Volume Profile (wo ist Gleichgewicht?) übereinanderlegt. **Kotzgrenzen** sind die Level, an denen die Großen aufgeben müssen und der Markt schnell wird.',
          },
          {
            ol: [
              '**Wochenprofile ansehen:** VAH, VAL und VPOC der letzten Wochen. Liegt der neue VPOC schon tiefer als die davor? Erstes Warnsignal.',
              '**Getestete und ungetestete Level trennen:** Getestete Level sind schwächer. Das nächste ungetestete Gleichgewicht ist das Ziel.',
              '**Strecke planen:** von Gleichgewicht zu Gleichgewicht. Single Prints werden meist „repariert“, wenn alles andere getestet ist.',
              '**In die Intraday-Profile übertragen:** Die Kotzgrenzen kommen in die Cash-Profile des Tages.',
              '**Beweis abwarten:** Erst wenn der Markt an der Zone zeigt, dass das Erwartete gespielt wird, ist das sein Timing.',
            ],
          },
          {
            p: 'Im Volume Profile interessieren ihn die **Low Volume Nodes** oft mehr als der POC. Gaps schließen sich nicht automatisch: Hat ein Trendprofil das Gleichgewicht verschoben, kann ein Gap lange offen bleiben.',
          },
          {
            merk: 'Idee, Beweis der Großen, logisches Level, dann Bestätigung im Orderflow. In dieser Reihenfolge.',
          },
        ],
      },
      {
        id: 'tv9.3',
        title: 'Multi-Timeframe: Woche → Tag → 30 Min → 5 Min → 1 Min',
        blocks: [
          {
            table: [
              ['Zeitrahmen', 'Wofür Tom ihn nutzt'],
              ['Wochenprofil', 'Kotzgrenzen, VPOC-Verschiebung, ungetestete Level'],
              [
                'Tageschart',
                'Struktur: Impuls, Balance, P oder b, letzter Startpunkt der großen Käufer',
              ],
              [
                '30 Minuten',
                'Angelehnt ans Market Profile: wann dominieren die Großen? Auch sein Swing-Chart',
              ],
              [
                '5 Minuten',
                'Sein Handelschart: hier entstehen P-, b- und D-Setups an den geplanten Zonen',
              ],
              ['1 Minute', 'Mehr Trades auf derselben Strecke, aber Strukturen brechen schneller'],
              ['Orderbuch / Footprint', 'Feintiming: wird gespielt, was ich erwarte?'],
            ],
          },
          {
            p: 'Seine Regel: Immer zuerst der große Zeitrahmen, Level nach unten übertragen. Je größer der Zeitrahmen, desto besser halten Support und Resist.',
          },
          {
            merk: 'Von oben nach unten. Nie im 1-Minuten-Chart eine Idee suchen, die der Tageschart nicht trägt.',
          },
        ],
      },
      {
        id: 'tv9.4',
        title: 'Tagestyp: Eröffnung, Open Range, ATR',
        blocks: [
          {
            table: [
              ['Beobachtung', 'Erwartung', 'Erlaubt'],
              [
                'Eröffnung **in** der Value Area des Vortags, breite Open Range',
                'Balance',
                'Counter an VAH/VAL, mindestens halbe Box als Strecke',
              ],
              [
                'Ausbruch über Selling Tail oder aus der Balance, **schmale** Open Range',
                'Trendtag möglich',
                'Nur Trendfolge (PbD-Pullback, Break-in), kein Counter',
              ],
              [
                'Explosiver Start',
                'Eher Counter zurück Richtung Eröffnung',
                'Abwarten, dann an der Zone',
              ],
              ['Kleine Open Range + Single Prints', 'Echtes Trendprofil', 'Mit dem Trend'],
            ],
          },
          {
            ul: [
              'Die erwartete Tagesgröße schätzt er über die **ATR typischer Trend- bzw. Balance-Tage** (sein Beispiel: ca. 300 Punkte, ohne Marktangabe).',
              'Läuft der Markt weiter als eine normale Balance-Box, „spielt er etwas anderes“. Zwei Stops sind dann normal.',
            ],
          },
          {
            p: 'Anmerkung: Eigene NQ-Werte für die ATR von Trend- und Balance-Tagen sammeln. Toms 300 Punkte sind nur ein Beispiel.',
          },
          {
            merk: 'Um 16:00 legst du den Tagestyp fest: Balance, Trend oder unklar. Unklar heißt zuschauen.',
          },
        ],
      },
      {
        id: 'tv9.5',
        title: 'Nasdaq: die ersten 30 Minuten nicht handeln',
        blocks: [
          {
            p: 'Im Coaching eines reinen Nasdaq-Traders sagt Tom: „Hör auf, in den ersten 30 Minuten der New York Session zu traden, und schau dir an, wie groß die Open Range ist.“ Das ist die NQ-nächste Quelle, die es öffentlich gibt.',
          },
          {
            ul: [
              '**Nur Cash-Profile:** Wer nur die Cash-Session handelt (15:30–22:00 Wiener Zeit), nimmt Cash-Profile, keine 24-Stunden-Profile. Der dünne Nachthandel verschiebt die Value Area.',
              '**Gaps ab 22:00:** Gaps zählen ab dem Cash-Schluss, nicht ab Mitternacht. In der Schlussauktion handeln die ETFs große Volumen.',
              'Der **Nasdaq springt mehr als der S&P**, weil er Liquidität suchen muss. Das triggert Aktionismus. S&P als Gegencheck ansehen.',
              '**Nicht am POC traden**, also nicht mitten im fairen Bereich.',
              '**Zur News flat:** Zum Zeitpunkt einer Veröffentlichung handelt er nicht. Geht vorher Liquidität aus dem Markt, steigt er aus.',
            ],
          },
          {
            p: 'Anmerkung für MNQ: 15:30–16:00 nur beobachten, Levels aus dem Cash-Profil des Vortags, um US-Daten (oft 14:30 Wiener Zeit) flat sein. Fabios IVB-Regel kommt aus einer anderen Richtung zum selben Zeitfenster, bleibt aber Fabios Regel (siehe Fabio-Kurs).',
          },
          { merk: '15:30 bis 16:00: Hände weg, Augen auf. Open Range lesen.' },
        ],
      },
      {
        id: 'tv9.6',
        title: 'Stop nie aus Angst auf Break-even',
        blocks: [
          {
            p: 'Tom sagt: „Ich habe noch nie Stop Loss auf Break Even gezogen in den letzten Jahren, weil das nur eine psychologische Geschichte ist. Ein Stop Loss gehört immer dorthin, wo ich das Gegenteil von der Bewegung erwarte.“',
          },
          {
            ul: [
              '**Stop-Platz:** jenseits des Bereichs, wo zuletzt der große Umsatz war.',
              '**Nachziehen nur an logischen Leveln** (Low Volume Bereiche, Level aus dem Orderbuch), „niemals nach irgendwelchen Punkten“.',
              'Statt Break-even: Stop auf die **Oberkante der letzten Seitwärtsphase**.',
              '**Teilgewinn „Safety First“ ab etwa 1:2**, wenn du mehrere Kontrakte hast. Mit einem Kontrakt bleibt er drin.',
              '**Take Profit vorher fest.** Statistisch „um ein Vielfaches besser“, als zu schauen, ob es weiterläuft.',
              '**Nicht vorzeitig eingreifen.** Wer immer früher rausgeht, weiß nach 100 Trades nicht mehr, ob sein geplantes CRV funktioniert.',
            ],
          },
          {
            konflikt: {
              thema: 'Break-even',
              tom: 'Nie aus Angst auf Break-even. Stop nur an logischen Leveln nachziehen, Ziel vorher fest.',
              fabio:
                'Scalper: Bei 1:1 oder nach einem schnellen Squeeze früh auf Einstand („risk free“), dann hinter Aggressions-Level nachziehen.',
              du: 'Beides funktioniert nur im eigenen System. Als Counter-Trader mit wenigen Trades passt Toms Weg. Wähle EINE Regel und halte sie 20 Trades lang durch, dann auswerten.',
            },
          },
          {
            p: 'Anmerkung für MNQ: Teilausstiege gehen erst ab 2 MNQ. Für den Anfang reicht 1 Kontrakt mit festem Ziel.',
          },
          {
            merk: 'Der Stop steht dort, wo die Idee falsch ist. Nicht dort, wo die Angst aufhört.',
          },
        ],
      },
      {
        id: 'tv9.7',
        title: 'Größe nach Trefferquote: oft nur 0,3 %',
        blocks: [
          {
            ul: [
              'Starre Regeln wie „immer 1 % pro Trade“ hält Tom für falsch. Die Größe hängt am **Stop-Abstand**: 30 statt 15 Punkte Stop bei gleicher Stückzahl = doppeltes Risiko.',
              'Feste Stops in Punkten („immer 15 Punkte“) lehnt er ab. Der Stop kann 7, 31 oder 56 Punkte sein, je nach Idee.',
              '**Getrennt messen:** sein Beispiel 39 % Trefferquote bei Counter-Trades, 65 % bei Trendfolge. Höhere Quote = kürzere Verlustserien = mehr Größe möglich.',
              '**Rückwärts rechnen:** Wie viele Stops in Folge darf ich haben, bevor das Tageslimit erreicht ist? Daraus wird statt 1–2 % schnell **0,3 % pro Trade**.',
              'Nach mehreren Verlusttagen hört er erst einmal auf und prüft, ob er oder der Markt „unrund“ ist.',
            ],
          },
          {
            table: [
              ['Beispiel (Anmerkung)', 'Wert'],
              ['Konto', '10.000 $'],
              ['Tageslimit', '1 % = 100 $'],
              ['Erlaubte Stops in Folge (Counter, 39 %)', 'ca. 3'],
              ['Risiko pro Trade', '100 $ / 3 ≈ 33 $ ≈ 0,33 %'],
              ['Stop 15 Punkte im MNQ (2 $/Punkt)', '30 $ pro Kontrakt → 1 MNQ'],
            ],
          },
          { merk: 'Erst Quote messen, dann Größe ableiten. Nicht umgekehrt.' },
        ],
      },
      {
        id: 'tv9.8',
        title: 'Weitere Setups: VWAP, Outside Day, VAH-Ausbruch',
        blocks: [
          {
            ul: [
              '**VWAP als Magnet:** In Balance-Phasen (rund 70 % der Zeit) läuft der Preis gern zum VWAP zurück. Für Counter-Trades und für Breakouts, wenn der Markt über dem VWAP sammelt. An starken News-Trendtagen kommt er nicht zurück.',
              '**Nach 2 Fehltrades den Trendtag akzeptieren, nie verbilligen.** Für einen Counter-Trader die wichtigste Bremse.',
              '**Outside Day:** 1. Vortageshoch überhandelt, 2. Vortagestief erreicht und getestet, 3. das getestete Tief wird erneut unterschritten. Dann erwartet er einen schnellen, kurzen Move. Seine Angabe: über 80 % Treffer (nicht geprüft).',
              '**Ausbruch über das VAH des Vortags:** Ein P knapp unter dem VAH hat nur bis zum VAH Platz (sein Beispiel: CRV 0,8). Besser warten, bis der Markt **über** dem VAH Akzeptanz findet, dann den Ausbruch handeln.',
              '**Low Volume Node als Scheidegrenze:** Rutscht der Markt impulsiv durch einen dünnen Bereich und baut darüber neue Liquidität auf, sind höhere Preise akzeptiert.',
            ],
          },
          {
            merk: 'Zwei Counter-Stops am selben Tag heißen: Das ist vielleicht ein Trendtag. Schluss.',
          },
        ],
      },
      {
        id: 'tv9.9',
        title: 'Fünf Trade-Beispiele aus seinen Videos',
        blocks: [
          {
            table: [
              ['Video', 'Markt', 'Setup', 'Risiko / Ergebnis', 'Management'],
              [
                '16.07.2026',
                'DAX-Future',
                'P nach oben, dann zurück unter die Balance, Short',
                '23 Ticks Risiko, CRV fast 3, später ca. 90 Punkte',
                'Stop auf Oberkante der Seitwärtsphase, dann über die letzte Liquidität',
              ],
              [
                '22.10.2026',
                'DAX + Nasdaq',
                'Counter: großes b im DAX, große Orders im S&P vorbörslich',
                'DAX mehr als 3:1, Nasdaq bei ca. 1:1 beendet',
                'Nasdaq raus, als DAX-Ziel und Big-Order-Level erreicht waren',
              ],
              [
                '13.08.2026',
                'S&P, 1 Min',
                'Kauf per Schlusskurs knapp unter dem VAH des Vortags',
                'CRV ca. 0,8: Negativbeispiel',
                'Besser: Ausbruch nach Akzeptanz über dem VAH',
              ],
              [
                '22.09.2026',
                'Index, 5 Min',
                'Outside Day: Vortageshoch überhandelt, Tief getestet und gebrochen',
                'Schneller Short-Move',
                'Kurze Bewegung mitnehmen',
              ],
              [
                '24.05.2026',
                'DAX, Swing',
                'Short-Ausbruch unter die Balance',
                'Ziel: der VPOC, der „repariert“ wird',
                'Ziel aus dem nächsten Gleichgewicht',
              ],
            ],
          },
          {
            p: 'Datum = Upload-Datum des Videos. Preise aus automatischen Untertiteln, können leicht abweichen.',
          },
          {
            merk: 'Jedes Beispiel hat vorher Stop und Ziel aus der Struktur. Keins wurde nach Gefühl gemanagt.',
          },
        ],
      },
      {
        id: 'tv9.10',
        title: 'Toms Trading-Plan: 4 Teile + Emotion',
        blocks: [
          { p: 'Fehlt einer der vier Teile, „darfst du gar nicht umsetzen“:' },
          {
            ol: [
              '**Einstieg:** Ist das wirklich der richtige Punkt, mathematisch geprüft?',
              '**Stop:** dort, wo das Gegenteil deiner Idee startet.',
              '**Ziel:** klar definiert (altes Hoch, Vortageshoch). Was liegt im Weg?',
              '**Größe:** aus Stop-Abstand und Risiko pro Trade.',
            ],
          },
          {
            p: 'Der fünfte Punkt sind die **Emotionen**: Gewinne zu früh nehmen = Mangel. Stops verschieben = Recht haben wollen. Zu groß handeln = Gier oder Verluste zurückholen. Und: „Du musst nicht jeden Tag traden.“',
          },
          {
            ul: [
              'Seine Scalping-Phase am US-Open dauert „eine Stunde, anderthalb, dann ist genug“.',
              'Nach einem schlechten Tag, an dem du deine Stop-Regeln gehalten hast: belohnen.',
              'Stops sind „Verschleißmaterial“, wie die Kosten eines Taxiunternehmens.',
              'Ohne Journal arbeitet er mit einem Schüler „keine Sekunde“.',
            ],
          },
          { merk: 'Einstieg, Stop, Ziel, Größe. Vier Felder, sonst kein Trade.' },
        ],
      },
      {
        id: 'tv9.11',
        title: 'Praxis-Checkliste für NQ und MNQ (15 Punkte)',
        blocks: [
          {
            table: [
              ['#', 'Wann', 'Was du tust'],
              [
                '1',
                'Vorabend',
                'Cash-Profil des Vortags (15:30–22:00): VAH, VAL, VPOC, Single Prints, LVN. Kein 24-h-Profil',
              ],
              [
                '2',
                'Wochenende',
                'Wochenprofile: VPOCs, Value Areas, getestet vs. ungetestet, Kotzgrenzen',
              ],
              ['3', 'Morgens', 'Top-down: Tag, 30 Min, 5 Min als Handelschart. Level übertragen'],
              ['4', 'Vor 15:30', 'News-Zeiten notieren (z. B. 14:30). Zur Veröffentlichung flat'],
              ['5', '15:30–16:00', 'Nicht handeln. Open Range und Eröffnung beobachten'],
              ['6', '16:00', 'Tagestyp: Balance → Counter an VAH/VAL. Trend → nur Trendfolge'],
              ['7', '16:00', 'Tagesgröße über die ATR von Trend- bzw. Balance-Tagen schätzen'],
              ['8', 'Vor jedem Trade', 'Nur an vorgeplanten Zonen, nie am POC'],
              ['9', 'Vor jedem Trade', 'Plan mit 4 Teilen schriftlich'],
              ['10', 'Vor jedem Trade', 'Größe = Risiko $ / (Stop-Punkte × 2 $) = Anzahl MNQ'],
              [
                '11',
                'Im Trade',
                'Fester TP, Stop nur an logischen Leveln, Teilgewinn erst ab 2 MNQ',
              ],
              ['12', 'Im Trade', 'Orderflow als Bestätigung: Tempo, Absorption, Big Orders'],
              [
                '13',
                'Nach 2 Fehltrades',
                'Trendtag akzeptieren. Kein weiterer Counter, nie verbilligen',
              ],
              [
                '14',
                'Abends',
                'Journal getrennt nach Counter und Trend: Quote, CRV, Eingriffe, Gefühl',
              ],
              ['15', 'Immer', 'Nasdaq springt mehr als S&P: Geduld, S&P als Gegencheck'],
            ],
          },
          {
            p: 'Punkte 1–9, 11–15 sagt Tom so. Die Uhrzeiten in Wiener Zeit und die MNQ-Rechnung sind Übertragung.',
          },
          {
            merk: 'Die Liste ist ein Spiegel, kein Käfig. Streich, was nicht zu dir passt, aber schreib auf, warum.',
          },
        ],
      },
    ],
  },
  {
    id: 10,
    title: 'Praxis-Handbuch: NQ und MNQ auf der Couch',
    intro: [
      {
        p: 'Fünf Fallstudien und ein Glossar, damit du Toms Ablauf an einem konkreten Nasdaq-Tag durchspielen kannst. Zahlen sind Beispiele in Punkten, keine Signale. Erst lesen, dann im Riesen-Quiz prüfen.',
      },
    ],
    lessons: [
      {
        id: 'tv10.1',
        title: 'Fallstudie: Balance-Tag am VAH faden',
        blocks: [
          {
            p: 'Der NQ eröffnet **in der Value Area des Vortags**. Die Open Range von 15:30 bis 16:00 bleibt darin, rund 35 Punkte, ohne explosiven Start. Das ist Toms Bild für einen **Balance-Tag**: Der faire Preis steht, die Ränder wollen zurück zur Mitte.',
          },
          {
            table: [
              ['Level', 'Beispiel', 'Rolle heute'],
              ['VAH', '21.520', 'Oberer Rand, Fade-Kandidat'],
              ['POC', '21.460', 'Erstes Ziel, meiste Liquidität'],
              ['VAL', '21.400', 'Unterer Rand, Spiegelbild'],
              ['Tagestyp', 'Balance', 'Gegentrend, kein Breakout-Kauf'],
            ],
          },
          { pbd: 'D' },
          {
            p: 'Gegen 16:40 läuft der Kurs an den **VAH**, sticht mit dem Docht darüber und **schließt wieder in die Value**. Im Footprint an der Kante: viel Kauf auf der Ask-Seite, der Preis hebt trotzdem nicht ab. Das ist Absorption. Die Käufer werden gefüttert, nicht belohnt.',
          },
          {
            ol: [
              'Vor 15:30 Cash-Profil des Vortags markieren: VAH, VAL, POC, dünne Stellen.',
              '15:30 bis 16:00 nicht handeln. Nur lesen, ob die Open Range in der Value bleibt.',
              'Bleibt sie drin, lautet die Hypothese: Balance. Setups nur an den Rändern, Ziel die Mitte.',
              'Am VAH wartest du auf den **Schluss zurück in die Value**. Der Docht allein reicht nicht.',
              'Footprint muss die Idee bestätigen: Kauf wird absorbiert, keine Akzeptanz über dem VAH.',
              'Short. Stop dorthin, wo die Idee falsch ist: über den abgelehnten Ausläufer, hinter die kleine Balance des Fehlversuchs.',
              'Ziel 1 ist der POC. Läuft es weiter und der VAL hält nicht, ist der VAL das zweite Ziel.',
              'Zwei Stops im Fade an diesem Tag: Hypothese kippt. Kein dritter Gegen-Trade.',
            ],
          },
          {
            flow: [
              'Open in der Value',
              'Range bleibt drin',
              'Schluss zurück unter VAH',
              'Absorption im Footprint',
              'Short zum POC',
            ],
          },
          {
            merk: 'Am Balance-Tag fadet du den Rand erst, wenn der Schluss wieder in der Value ist.',
          },
        ],
      },
      {
        id: 'tv10.2',
        title: 'Fallstudie: Trend-Tag, Pullback an der LVN',
        blocks: [
          {
            p: 'Anderer Tag. Der NQ eröffnet **klar über dem VAH** des Vortags und läuft weg. Auf dem 30-Minuten-Chart entsteht ein **P**: schneller Impuls, danach eine Balance oben. Zwischen der alten Value und der neuen Balance liegt eine dünne Stelle, ein **Low Volume Node** um 21.640. Dort entscheidet sich, ob der Trend hält.',
          },
          { pbd: 'P' },
          {
            table: [
              ['Lage', 'Balance-Tag', 'Trend-Tag'],
              ['Eröffnung', 'in der Value', 'außerhalb, hier über VAH'],
              ['Richtung', 'Gegen den Rand', 'Mit dem Impuls'],
              ['Einstieg', 'Fade an VAH/VAL', 'Pullback an die LVN'],
              ['Verboten', 'Breakout blind kaufen', 'Das Hoch shorten'],
            ],
          },
          {
            ol: [
              'Tagestyp steht: außerhalb der Value, Impuls ohne große Rückläufer. Kein Fade.',
              'Impuls und die Balance **danach** abgrenzen, über die Schlusskurse. Das ist das P.',
              'Die dünne Zone unter der oberen Balance ist die LVN, die Kante zwischen zwei fairen Preisen.',
              'Den ersten Ausbruch nicht kaufen. Warten, bis der Kurs in die LVN zurückläuft.',
              'Wird es an der LVN **langsam**, Verkauf wird absorbiert und ein Schluss schließt wieder darüber: Long in Trendrichtung.',
              'Stop unter die LVN, also dorthin, wo die Käufer die Kante aufgegeben hätten.',
              'Ziel: der nächste Volumenberg darüber, nicht eine runde Zahl aus dem Bauch.',
              'Schließt der Kurs **durch** die LVN und baut darunter neue Liquidität auf, ist der Long tot. Dann ist der Rücklauf zur alten Value das wahrscheinlichere Ziel.',
            ],
          },
          {
            flow: [
              'Open über VAH',
              'P mit Balance oben',
              'Rücklauf in die LVN',
              'Tempo lässt nach',
              'Long mit dem Trend',
            ],
          },
          {
            p: 'Merke dir den Unterschied in einem Satz: **Counter** steht am Rand eines Balance-Tags. **Pullback** steht an der dünnen Stelle eines Trend-Tags, in Richtung des P oder b.',
          },
          {
            merk: 'Im Trend kaufst du den Rücklauf an der LVN. Du shortest nicht das Hoch.',
          },
        ],
      },
      {
        id: 'tv10.3',
        title: 'Fallstudie: Failed Auction, der falsche Ausbruch',
        blocks: [
          {
            p: 'Ein P auf dem MNQ sieht fertig aus. Ein Schluss ragt **knapp über** die Balance. Danach passiert das, was Tom einen gescheiterten Versuch nennt: Über der Kante entsteht **keine neue Liquidität**. Der nächste Schluss ist wieder drin, der übernächste fällt unter die Balance. Wer den Ausbruch hinterhergekauft hat, sitzt fest.',
          },
          {
            table: [
              ['Was du siehst', 'Echte Fortsetzung', 'Failed Auction'],
              ['Schluss über der Balance', 'mehrere, und er bleibt', 'einer, dann wieder drin'],
              ['Volumen auf der neuen Seite', 'neue Beule, Akzeptanz', 'dünn, niemand bleibt'],
              ['Dein Trade', 'mit dem Ausbruch, nach Beweis', 'zurück durch die Balance'],
              ['Stop', 'unter der alten Balance', 'hinter dem gescheiterten Extrem'],
              ['Ziel', 'nächster fairer Preis darüber', 'andere Seite, dann Impuls-Start'],
            ],
          },
          {
            ol: [
              'Ein Docht oder ein einsamer Schluss ist keine Akzeptanz. Akzeptanz heißt: schließen **und** Volumen auf der anderen Seite aufbauen.',
              'Kommt der Kurs zurück in die Balance, sind die Ausbruchskäufer die Liquidität. Das gescheiterte Setup ist selbst das Setup.',
              'Einstieg erst mit dem Schluss zurück innen, in die Gegenrichtung des Fehlausbruchs.',
              'Stop hinter das Extrem des Fehlversuchs. Dort wäre der Ausbruch doch noch richtig gewesen.',
              'Erstes Ziel: die andere Kante der Balance. Zweites Ziel: unter den Start des ursprünglichen Impulses, wenn der Bruch der Balance per Schluss hält.',
              'Baut der Markt nach dem Rücklauf doch noch eine Beule über der Kante, war es keine Failed Auction. Raus, Idee war falsch.',
            ],
          },
          {
            flow: [
              'Ausbruch ohne Beule',
              'Schluss zurück in die Balance',
              'Gegenrichtung',
              'Stop hinter das Extrem',
              'Ziel andere Kante',
            ],
          },
          {
            merk: 'Ein Ausbruch ohne neue Liquidität auf der anderen Seite ist eine Falle, kein Signal.',
          },
        ],
      },
      {
        id: 'tv10.4',
        title: 'Anfängerfehler: blindes Limit, zu viel, über Nacht',
        blocks: [
          {
            p: 'Die drei Fehler, die Tom bei Schülern am häufigsten sieht, haben nichts mit dem Indikator zu tun. Sie passieren, bevor der Markt überhaupt antwortet.',
          },
          {
            ul: [
              '**Blindes Limit.** Eine Limit-Order an VAH oder LVN, solange der Schluss noch nicht zurück ist und der Footprint noch nichts gezeigt hat. Das Level ist eine Hypothese. Der Beweis kommt danach. Ohne Beweis ist die Order eine Hoffnung.',
              '**Overtrading.** Die ersten 30 Minuten mithandeln, jeden Touch mitnehmen, nach zwei Stops die Größe erhöhen. Zwei Fehltrades in derselben Idee an einem Tag sind bei Tom das Ende dieser Idee. Nie verbilligen.',
              '**Overnight-Orders.** Eine MNQ-Order über Nacht liegen lassen, weil Asien „den VAL schon holen wird“. Sein Tagesplan gilt für die Cash-Session. Der dünne Nachthandel verschiebt das Profil, und dein Stop sitzt in einem Markt, den du nicht geplant hast. Zum Session-Ende flach. Keine Order ins Dunkel.',
            ],
          },
          {
            table: [
              ['Fehler', 'Wie es sich anfühlt', 'Was Tom stattdessen tut'],
              ['Limit ohne Beweis', '„Ich bin früh drin“', 'Schluss und Footprint abwarten'],
              ['Dritter Counter', '„Diesmal klappt es“', 'Trendtag akzeptieren, Pause'],
              [
                'Order über Nacht',
                '„Der Markt arbeitet für mich“',
                'Flach, Plan gilt nur für die Cash-Session',
              ],
            ],
          },
          {
            merk: 'Kein Limit ohne Beweis, kein dritter Gegen-Trade, keine Order über Nacht.',
          },
        ],
      },
      {
        id: 'tv10.5',
        title: 'Checkliste vor dem Einstieg',
        blocks: [
          {
            p: 'Eine Minute, bevor der Finger den Button berührt. Fehlt ein Punkt, bleibt der Trade aus. Die lange Liste aus Lektion 9.11 bleibt dein Wochenplan. Das hier ist der Zettel auf dem Knie.',
          },
          {
            table: [
              ['#', 'Frage', 'Nein heißt'],
              ['1', 'Tagestyp klar: Balance, Trend oder unklar?', 'Unklar = zuschauen'],
              ['2', 'Ist 16:00 vorbei? Open Range gelesen?', 'Vorher keine Order'],
              ['3', 'Level aus dem Profil: VAH, VAL, LVN, Balance-Kante?', 'Kein Bauch-Level'],
              ['4', 'P, b oder D, und passt es zum Tagestyp?', 'Falsches Werkzeug, raus'],
              ['5', 'Schlusskurs und Footprint bestätigen?', 'Kein blindes Limit'],
              ['6', 'Stop dort, wo die Idee falsch ist?', 'Kein Punkt-Stop aus Angst'],
              ['7', 'Ziel = nächste Liquidität, CRV etwa 2:1?', 'Zu enges Ziel, skip'],
              ['8', 'Größe aus der Quote, oft 0,3 bis 0,5 %?', 'Nicht aus dem Gefühl'],
              ['9', 'Heute schon zwei Stops auf dieser Idee?', 'Dann Pause'],
              ['10', 'Vier Felder voll: Einstieg, Stop, Ziel, Größe?', 'Sonst nicht umsetzen'],
            ],
          },
          {
            flow: ['Tagestyp', 'Level', 'PbD passt', 'Beweis', 'Stop und Ziel', 'Größe', 'Klick'],
          },
          {
            merk: 'Zehn Fragen, eine Minute. Fehlt eine Antwort, bleibt der Finger vom Button.',
          },
        ],
      },
      {
        id: 'tv10.6',
        title: 'Mini-Glossar der Tom-Begriffe',
        blocks: [
          {
            p: 'Die Wörter, ohne die seine Videos wie eine Fremdsprache klingen. Die Karten zum Nachschlagen liegen im Tab **Spickzettel**. Hier die Kurzform, die du auswendig können solltest.',
          },
          {
            table: [
              ['Begriff', 'In einem Satz'],
              ['Balance', 'Fairer Preis, viel Handel, der Markt pendelt'],
              ['Imbalance', 'Unfairer Preis, der Markt läuft schnell durch'],
              ['Value Area', '70 % des Volumens, Kanten heißen VAH und VAL'],
              ['LVN', 'Dünne Stelle, dort kippt die Richtung'],
              ['P / b / D', 'Kraft nach oben, Schwäche nach unten, Balance zum Pendeln'],
              ['Breakin', 'Kurz raus aus der Balance und per Schluss wieder hinein'],
              ['Absorption', 'Viel Aggression, der Preis geht trotzdem nicht weiter'],
              ['Open Range', 'Die ersten 30 Minuten, nur lesen, nicht handeln'],
            ],
          },
          {
            p: 'Alles andere, von Single Prints bis Trader-DNA, steht auf dem Spickzettel in ganzen Sätzen. Wenn ein Wort im Quiz fremd wirkt, erst die Karte lesen, dann die Frage nochmal.',
          },
          {
            merk: 'Kennst du das Wort, erkennst du das Setup. Erst die Sprache, dann der Trade.',
          },
        ],
      },
    ],
  },
  {
    id: 11,
    title: 'Belegt: freie Videos und das Avatar-Buch 2024',
    intro: [
      {
        p: 'Dieser Teil fasst nur zusammen, was Tom in frei zugänglichen Videos sagt oder in „Die Vier Trader Avatare“ (Ausgabe 11/24, tradethetraders.com) schreibt. Wo zwei Quellen sich widersprechen, steht das ausdrücklich. Diese Stellen kommen nicht ins Quiz.',
      },
    ],
    lessons: [
      {
        id: 'tv11.1',
        title: 'Was Tom nicht lehrt',
        blocks: [
          {
            p: 'In über hundert freien Videos ist seine Methode Market Profile, Volume Profile, PbD, Orderflow und Risikomathematik. Begriffe aus anderen Schulen benutzt er nicht als System.',
          },
          {
            nicht: [
              '**Killzones, Silver Bullet, SMT, Premium und Discount, Breaker, MSS.** In den freien Transkripten kommen sie nicht als Teil seiner Methode vor.',
              '**Order Block als Einstiegsblock.** Wenn er „Orderblock“ sagt, meint er eine große Order im Buch, und er bezweifelt, dass man hinterher sicher weiß, wer sie noch hält.',
              '**Stop-Loss-Hunting.** Er nennt das „Quark“. Bewegung erklärt er über Auktion, Angebot und Nachfrage, nicht über eine Jagd auf Stops.',
              '**Fair Value Gap als alleiniger Knopf.** Bei ihm ist ein FVG ein schneller Trend **ohne Rücksetzer**, also Space, eine Single-Print-Zone. Nutzen darfst du ihn als Counter-Idee, als Ausstieg oder als neue Range. Nie stumpf als Entry.',
              '**Indikatoren als Basis.** Er nennt sie einen Zusatz, der die Vergangenheit in die Zukunft schiebt. „Volume and price is everything I need, but the order flow gives me the moment.“',
              '**Heatmap als Hauptwerkzeug.** Er ist kein Freund davon. Solange der Markt im Gleichgewicht ist, holt er die großen Orders oft gar nicht ab. Er nimmt Footprint und Orderbuch.',
            ],
          },
          {
            p: '**Liquidität** heißt bei ihm Umsatzzone im Profil („hier liegt mehr Liquidität“), nicht ein Stop-Nest über dem Hoch. Den Begriff „Smart Money“ streift er und sagt, es gebe viel einfachere Wege: das Ungleichgewicht im Volumenprofil.',
          },
          {
            merk: 'Wenn das Wort nicht aus Profil, Orderflow oder Risiko kommt, ist es nicht Toms Einstieg.',
          },
        ],
      },
      {
        id: 'tv11.2',
        title: 'Der 13-Punkte-Morgenplan',
        blocks: [
          {
            p: 'Im Video „1.000 Trading Strategien getestet“ nennt er einen 13-Punkte-Plan. Laut ausgesprochen nummeriert er **Punkt 4, 7, 8 und 9**. Die anderen Schritte stehen in der Reihenfolge, in der er sie spricht. Die App zitiert nur diese vier Nummern als seine Nummern.',
          },
          {
            table: [
              ['Schritt', 'Was er tut', 'Nummer von ihm?'],
              [
                'News',
                '14:30 Uhr MEZ im Chart markieren. Als Daytrader dann keine offene Position.',
                'gesprochen, nicht nummeriert',
              ],
              [
                'Handel ja oder nein',
                'Bei extremem Overnight oder Gap die Füße stillhalten.',
                'gesprochen',
              ],
              [
                'Gap-Art',
                'Schließbar oder Breakaway. Jedes fünfte, sechste Gap bleibt offen.',
                'gesprochen',
              ],
              ['Marktstruktur', 'Balance oder aggressiver Trend. Wo steht der Kurs?', 'Punkt 4'],
              [
                'Wochenprofile',
                'VPOC steigend, flach oder fallend. Tails, Zufluss oder Abflachen.',
                'gesprochen',
              ],
              [
                'Business-Zonen',
                'Was ist Ziel, was ist ein schlauer Counter-Bereich.',
                'gesprochen',
              ],
              [
                'Tagesfahrplan',
                'Wo wird es schnell, wo seitwärts. Das wählt die Setups.',
                'Punkt 7',
              ],
              ['Setups', 'Erst jetzt: PbD, Orderflow, Footprint. Entscheidend ist, wo.', 'Punkt 8'],
              ['Eröffnung', 'Spanne groß oder klein, Liquidität wie an den Vortagen?', 'Punkt 9'],
              [
                'Emotion und Risiko',
                '„Müssen zu 100 % sitzen.“ Auch: habe ich einen schlechten Morgen?',
                'gesprochen',
              ],
              [
                'Journal',
                'Strategien getrennt: Trefferquote und durchschnittliches CRV je Setup.',
                'gesprochen',
              ],
            ],
          },
          {
            p: 'Die Kurzform aus dem 4-Schritte-Video: **15 Minuten** reichen. Wo stehe ich, was sagt Vorwoche und Cash-Profil, welches Ziel, welches Risiko, welches Setup. Dann warten. „You build Lego first, after that you play with Lego.“ Nicht vom Handy am Strand.',
          },
          {
            flow: [
              'News und Gap',
              'Struktur, Punkt 4',
              'Fahrplan, Punkt 7',
              'Setup, Punkt 8',
              'Eröffnung, Punkt 9',
            ],
          },
          {
            merk: 'Das Setup ist Punkt 8. Vorher kommen Struktur und Fahrplan, nicht der Knopf.',
          },
        ],
      },
      {
        id: 'tv11.3',
        title: 'Space, Gaps und VWAP',
        blocks: [
          {
            p: '**Space** ist sein Wort für Single-Print-Zonen: der Markt ist schnell durch, ohne faire Auktion. Ein **Fair Value Gap** ist bei ihm genau das, ein Fast-Trend ohne Pullback. Er unterscheidet drei Trendarten: schnell, normal, schleichend.',
          },
          {
            ul: [
              'Warum Space oft gefüllt wird: dort hat keine faire Auktion stattgefunden, und große Teilnehmer müssen Positionen noch legen. Trotzdem ist der Fill kein Automat.',
              'Drei Verwendungen: Counter-Idee **mit** Ziel und CRV, reiner Ausstieg, oder es entsteht dort eine Range und nichts passiert schnell.',
              'Zitat sinngemäß: Vergiss, FVGs zu programmieren und immer dagegen zu handeln. Das geht nur mit Kontext, Ziel und echter Trefferquote.',
            ],
          },
          {
            table: [
              ['Lage', 'Was er daraus liest'],
              [
                'Gap durch Notenbank, Wachstum, Inflation',
                'Eher nachhaltig, kann ein Breakaway bleiben',
              ],
              ['Gap politisch getrieben', 'Eher ein Close'],
              [
                'Jedes fünfte, sechste Gap',
                'Wird nicht geschlossen. „Alle Gaps schließen“ ist falsch',
              ],
              [
                'VWAP des Tages',
                'In rund 70 % zieht es zurück. In den rund 30 % extremem Trend nie. Darum ein Stop',
              ],
            ],
          },
          {
            merk: 'Space ist Kontext. Ohne Ziel, Stop und CRV ist es kein Trade.',
          },
        ],
      },
      {
        id: 'tv11.4',
        title: 'Die vier Trader-Avatare',
        blocks: [
          {
            p: 'Aus dem Buch **Die Vier Trader Avatare**, Ausgabe 11/24. Tom schreibt: Der Heilige Gral ist keine Strategie zum Kopieren. Er ist eine Strategie mit positivem Erwartungswert, die zu deiner Persönlichkeit passt. Quellenangabe: Tom Vorwald, tradethetraders.com.',
          },
          {
            table: [
              ['Avatar', 'Wie er tickt', 'Worauf die Strategie setzt'],
              [
                'Breakout',
                'Will Bestätigung, bleibt im Trend, überwindet kurze Zweifel',
                'Ausbruch, wenn Angebot und Nachfrage das Gleichgewicht verlassen',
              ],
              [
                'Counter',
                'Unabhängig, schwimmt gegen den Strom, wartet auf Übertreibung',
                'Umkehr, wenn Liquidität am Trendende nachlässt. Hohes CRV',
              ],
              [
                'Scalper',
                'Hohe Energie, will sofortiges Feedback, kurze Haltedauer',
                'Orderbuch und Footprint. Konzentration und Disziplin',
              ],
              [
                'Swing / Position',
                'Analytisch, lässt sich von der nächsten Kerze nicht werfen',
                'Große Zahlen, hohes CRV, Makro plus Profil',
              ],
            ],
          },
          {
            p: 'Im englischen Interview sagt er dasselbe in einem Satz: aggressiv und schnell passt zu Orderflow-Scalping und Breakout, geduldig und langsam zu Counter und Swing. Eine Strategie zum Copy-and-paste halte auf Dauer nicht.',
          },
          {
            merk: 'Der Gral ist nicht das Setup der anderen. Der Gral ist das Setup, das zu dir passt.',
          },
        ],
      },
      {
        id: 'tv11.5',
        title: 'Avatar Breakout: Strategie aus dem Buch',
        blocks: [
          {
            p: 'Im Buch positioniert sich der Breakout-Trader, wenn Umsätze am oberen oder unteren Rand einer Bewegung liegen. Footprint zeigt, wo groß gehandelt wird. Market Profile und Volumenprofil geben den Kontext. So will er die Bewegung mitnehmen, nicht dem Ausbruch hinterherrennen.',
          },
          {
            p: 'In den Videos ergänzt er die Filter, ohne die ein Bruch über ein „vermeintliches Hoch“ oft scheitert:',
          },
          {
            ol: [
              '**Platz nach links.** Kein Volumen davor, also Space.',
              '**Speed im Orderbuch.** Tempo heißt Interesse.',
              '**Location.** Nicht an einem nackten Hoch ohne Struktur. Unfaire Preise laufen zum fairen Preis zurück.',
              'Kommt der Bruch nicht, ist der Stop sofort fällig. Das CRV von Breakouts ist oft klein, darum muss der Ort stimmen.',
            ],
          },
          {
            flow: [
              'Umsatz am Rand',
              'Platz nach links',
              'Speed im Buch',
              'Location',
              'Stop sofort, wenn es nicht läuft',
            ],
          },
          {
            merk: 'Ein Hoch ist kein Ausbruch. Erst Umsatz, Platz und Tempo.',
          },
        ],
      },
      {
        id: 'tv11.6',
        title: 'Avatar Counter: Strategie aus dem Buch',
        blocks: [
          {
            p: 'Im Buch ist der Counter-Trader das Gegenstück zum Breakout. Er wartet, bis die Liquidität am Ende eines Trends nachlässt. Footprint zeigt ihm erschöpfte Käufer oder Verkäufer. Er will hohe Chance-Risiko-Verhältnisse in Übertreibung, und er braucht Geduld.',
          },
          {
            p: 'Das Buch nennt dafür **P- und B-Formationen** als Zeichen, dass ein Gleichgewicht erreicht ist und die Liquidität versiegt. In den Videos heißt P die aggressive Phase nach oben, b die nach unten, und das **D** ist die große Balance für Gegentrend. Das sind zwei Formulierungen. Im Quiz wird daraus keine einzelne Eselsbrücke.',
          },
          {
            ul: [
              'In den Videos: oben short, unten long, solange der Markt ins Gleichgewicht zurückwill.',
              'Trefferquote oft **unter 50 %**. Dafür lange Strecken. Wer zu früh aussteigt, zerstört das CRV.',
              'Reversal: Stop jenseits der Volumen-Liquidität, Ziel der letzte große Volumenberg. Höchste mathematische Chance, nicht die höchste Trefferquote.',
              'Stop nie einfach über das Hoch. Über dem Hoch kommt oft die Beschleunigung. Das Level sucht er im Footprint, dort wo die großen Umsätze liegen.',
            ],
          },
          {
            merk: 'Counter ist Geduld und großes CRV. Die Form liest du im Profil, nicht als Reflex.',
          },
        ],
      },
      {
        id: 'tv11.7',
        title: 'Avatar Scalper: Strategie aus dem Buch',
        blocks: [
          {
            p: 'Im Buch arbeitet der Scalper mit dem Orderbuch und dem Footprint, in sehr kurzen Zeitfenstern, auf hohe Trefferquote. Genannt werden Absorption, Speed und das Erkennen von Spoofing im Buch. Diese App erklärt nicht, wie man selbst Scheinorders legt. Das Buch gibt dafür keine Anleitung, und eine solche Anleitung gehört hier nicht hin.',
          },
          {
            ul: [
              'Er sagt, er nutzt vier oder fünf Setups, nicht fünfzig.',
              'Im 1-Minuten-Scalp auf dem S&P gilt ein P nur **im Kontext** des Vortags-Gleichgewichts. Ziel ist dieses Gleichgewicht, nicht die Hoffnung, dass es „viel weiter“ läuft. Weiter nur bei Akzeptanz darüber.',
              'Er sagt, 90 % der Scalper verlieren, oft weil zu viele Indikatoren im Chart liegen.',
              'Fehlt im Profil die Farbe Blau, hält die Person laut ihm weder Tagebuch noch Stops. Nach dem fünften oder sechsten Stop fängt sie an zu zocken. Ein Breakout-Avatar braucht dazu Orange: zielorientiert, in gesundem Maß.',
            ],
          },
          {
            merk: 'Scalpen ist Footprint und Tempo an einem Preis, den du vorher geplant hast.',
          },
        ],
      },
      {
        id: 'tv11.8',
        title: 'Avatar Swing: Strategie aus dem Buch',
        blocks: [
          {
            p: 'Im Buch setzt der Positions- und Swing-Trader auf das Gesetz der großen Zahlen und auf hohes CRV, nicht auf die nächste Trefferquote. Er verbindet Volumenprofil-Composite und Business-Zonen mit dem großen Bild. Daytrading-Setups darf er nutzen, um den Einstieg zu schärfen, nicht um die Idee zu ersetzen.',
          },
          {
            ul: [
              'In den Swing-Videos: Makro-Phasen Reflation, Recovery, Overheat, Stagflation. Sie sagen, welche Märkte gerade mit Liquidität bestückt werden. Ob Inflation und Wachstum die Idee noch tragen, prüft er danach.',
              'Gewinnstrecke mindestens **doppelt so groß** wie das Risiko.',
              'Risiko dort, wo du die Gegenbewegung erwarten würdest, wenn der Markt die Range wieder akzeptiert.',
              'Beispiel aus einem Video: 0,7 % Risiko, simulierter maximaler Drawdown 12,9 %. Das ist ein Beispiel, keine allgemeine Pflichtzahl.',
            ],
          },
          {
            merk: 'Der Swing-Avatar hält das große Bild. Das CRV ist mindestens das Doppelte des Risikos.',
          },
        ],
      },
      {
        id: 'tv11.9',
        title: 'Fallstudien aus freien Videos',
        blocks: [
          {
            p: 'Neun Ideen, wie er sie in freien Videos zeigt. Preise aus Auto-Untertiteln können verrutscht sein. Die Struktur ist das, was du lernen sollst, nicht die einzelne Zahl.',
          },
          {
            table: [
              ['Idee', 'Struktur', 'Was du mitnimmst'],
              [
                'DAX-Short nach starker Struktur',
                'US-Futures noch im Gleichgewicht, DAX schon tiefer',
                'Ausstieg an der Volumenzone. CRV im Beispiel über 3:1',
              ],
              [
                'Pullback-Short',
                'Limit in die Preiszone, Ziel POC der Vorwoche',
                'Stop nicht über dem Hoch, sondern am Umsatz-Level im Footprint',
              ],
              [
                'Korrelation',
                'DAX gegen S&P, prozentuale Ausdehnung',
                'Der tiefere Markt ist der Hinweis, nicht der Beweis allein',
              ],
              [
                'Outside Day',
                'Vortageshoch überlaufen, Tief getestet, Test gebrochen',
                'Schnelle Reaktion, keine lange Strecke. Nur in passenden Phasen',
              ],
              [
                'Re-Entry',
                'Dieselbe Balance-Idee, neues Limit nach dem Stop',
                'Im Beispiel wurde daraus ein großes CRV, weil der Beweis blieb',
              ],
              [
                'DAX-Swing-Short',
                'Modell mit etwa 40 % Trefferquote',
                'Stop aus der Struktur plus Slippage. Teilverkauf ist Psychologie, nicht die schönste Mathematik',
              ],
              ['1-Minuten-P', 'Nur im Kontext des Vortags-POC', 'Ziel ist das Gleichgewicht'],
              [
                'Gold',
                'Impuls, Range, zweiter Impuls bricht aus',
                'Erste Strecke auf die zweite duplizieren',
              ],
              [
                'Breakout nur in den 30 %',
                'Tempo, Balance, Bruch über ein vordefiniertes Level, VPOC steigt',
                'Er sagt, das kommt ungefähr einmal am Tag. Nicht in jeder Phase',
              ],
            ],
          },
          {
            p: 'Ein Gast in einem Video riskiert 0,3 % mit einem NQ. Das ist **seine** Zahl, nicht Toms feste Regel. Tom selbst nennt Beispiele wie 0,5 % und 0,7 %. Die Größe kommt immer aus Stop-Abstand und Risiko, nicht aus einem Lieblingsprozent.',
          },
          {
            merk: 'Jede Fallstudie hat Stop und Ziel aus der Struktur. Keine ist ein Indikator-Signal.',
          },
        ],
      },
      {
        id: 'tv11.10',
        title: 'Wo sich die Quellen widersprechen',
        blocks: [
          {
            p: 'Diese Zeilen nicht auswendig lernen und nicht ins Quiz nehmen. Sie stehen hier, damit eine Zahl dich nicht später verwirrt.',
          },
          {
            widerspruch:
              'Startjahr: eine Marketingseite sagt 2003, seine Seite und das englische Interview sagen 2004, plus eine Fonds-Erfahrung 2002/2003. Team: 16 oder 10 Personen. Büro: Zypern oder Deutschland. Awareness-Test: 150 oder 200 Fragen, 20 oder 30 Minuten. PbD-Trefferquote: mal „nicht so hoch“, mal hoch in den P- und B-Setups, mal 80 bis 90 % nur in den rund 30 % Ungleichgewicht. Eine fremde Mentorenseite schreibt PbD als „Push, Balance, Decision“. In seinen Videos sind es die Profilformen P, b und D.',
          },
          {
            p: 'Unabhängig beim Broker verifiziert ist seine eigene Performance in den freien Quellen nicht. Angaben wie „+500 % in vier Jahren“ sind Eigenangaben. Dieses Kapitel ist eine Lernhilfe, keine Anlageberatung. Handel mit Futures kann mehr kosten als das Konto.',
          },
          {
            merk: 'Was sich widerspricht, wird keine Quizfrage. Die Methode bleibt: Profil, Beweis, Risiko.',
          },
        ],
      },
      {
        id: 'tv11.11',
        title: 'Drei Schritte und die belegte Checkliste',
        blocks: [
          {
            p: 'Im Buch folgen auf die Avatare drei Schritte. Danach die Checkliste, deren Punkte er einzeln in Videos sagt.',
          },
          {
            ol: [
              '**Bewusstseinsanalyse.** Sie zeigt Eigenschaften und die Widerstände, die sie überdecken. Erst dann die Strategie, die zum wirklichen Ich passt, nicht zu einer Version aus dem Streit mit dir selbst.',
              '**Rhythmus.** Wann bist du klar, welche Märkte liegen dir, wie viele gleichzeitig, wie erholst du dich.',
              '**Risiko.** Kapital schützen, damit du in der schweren Phase noch handeln kannst. „Du hast immer nur eins im Griff, und das ist dein Risiko.“',
            ],
          },
          {
            table: [
              ['Haken', 'Frage'],
              ['1', 'News und Gap geprüft, Handelstag freigegeben?'],
              ['2', 'Struktur: Balance oder Trend?'],
              ['3', 'Wochen- und Cash-Profil: VPOC, Value, Tails?'],
              ['4', 'Ziel steht, bevor du den Einstieg suchst?'],
              ['5', 'Setup passt zur Phase: Trend zu PbD, Balance zu Value?'],
              ['6', 'Stop am Invalidierungspunkt, Größe aus dem Abstand?'],
              ['7', 'CRV trägt deine Quote? Bei etwa 2:1 reichen rund 35 bis 40 %.'],
              ['8', 'Journal je Strategie, nicht ein Topf für alles?'],
            ],
          },
          {
            p: 'Vor großen Entscheidungen sagt er: eine Nacht schlafen, mit der Frau reden, mit einem Freund reden, dann tun, was er für richtig hält. Trading ist für ihn ein Beruf, keine Leidenschaft am Strand.',
          },
          {
            merk: 'Innere Klarheit, eine Strategie mit positivem Erwartungswert, Risiko im Griff. In der Reihenfolge.',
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
  9: [
    {
      id: 'tv9-1',
      q: 'In wie viel Prozent der Marktphasen ist die PbD-Logik laut Tom anwendbar?',
      o: ['Rund 30 %', 'Rund 70 %', 'Immer', 'Nur am Montag'],
      e: 'P und b sind Trend-Setups für rund 30 % der Phasen. In den rund 70 % Balance handelt er Value: oben short, unten long.',
    },
    {
      id: 'tv9-2',
      q: 'Was tust du laut Tom in den ersten 30 Minuten der New-York-Session?',
      o: [
        'Nicht handeln, die Open Range beobachten',
        'Den ersten Ausbruch kaufen',
        'Gegen den ersten Impuls shorten',
        'Die Größe verdoppeln',
      ],
      e: 'Sein Rat an einen Nasdaq-Trader: In den ersten 30 Minuten nicht traden und lernen, was aus der Größe der Open Range folgt.',
    },
    {
      id: 'tv9-3',
      q: 'Welches Profil nimmst du als Basis, wenn du nur die Cash-Session handelst?',
      o: [
        'Das Cash-Profil 15:30–22:00',
        'Das 24-Stunden-Profil',
        'Das Profil der Asia-Session',
        'Egal',
      ],
      e: 'Der dünne Nachthandel verschiebt die Value Area. Wer Cash handelt, nimmt Cash-Profile. Gaps zählen ab 22:00.',
    },
    {
      id: 'tv9-4',
      q: 'Schmale Open Range nach der Eröffnung – was erwartet Tom eher?',
      o: [
        'Einen trendigen Tag',
        'Einen ruhigen Balance-Tag',
        'Einen Counter zur Eröffnung',
        'Gar nichts',
      ],
      e: 'Schmale Open Range → mit hoher Wahrscheinlichkeit trendig. Ein explosiver Start bringt dagegen häufig einen Counter Richtung Eröffnung.',
    },
    {
      id: 'tv9-5',
      q: 'Wohin zieht Tom den Stop statt auf Break-even?',
      o: [
        'An logische Level, z. B. die Oberkante der letzten Seitwärtsphase',
        'Immer 10 Punkte hinter den Kurs',
        'Auf Einstand, sobald 1:1 erreicht ist',
        'Er entfernt ihn',
      ],
      e: 'Nie aus Angst auf Break-even. Nachziehen nur an logischen Leveln, niemals nach Punkten.',
    },
    {
      id: 'tv9-6',
      q: 'Wie leitet Tom das Risiko pro Trade ab?',
      o: [
        'Rückwärts: Wie viele Stops in Folge erlaubt das Tageslimit?',
        'Immer 1 %',
        'Immer 15 Punkte Stop',
        'Nach Gefühl',
      ],
      e: 'Trefferquote je Setup messen, dann zurückrechnen. Daraus werden oft nur rund 0,3 % pro Trade.',
    },
    {
      id: 'tv9-7',
      q: 'Was tust du nach zwei Fehltrades im Counter am selben Tag?',
      o: [
        'Trendtag akzeptieren, kein weiterer Counter, nie verbilligen',
        'Mit doppelter Größe nochmal',
        'Den Stop weiter weg legen',
        'In die Gegenrichtung zurückholen',
      ],
      e: 'Tom: Nach zwei Fehltrades am VWAP den Trendtag akzeptieren, nie verbilligen.',
    },
    {
      id: 'tv9-8',
      q: 'Ab welchem Chance-Risiko nimmt Tom einen Teilgewinn („Safety First“)?',
      o: ['Etwa 1:2, wenn er mehrere Kontrakte hat', 'Sofort bei 1:0,5', 'Nie', 'Erst bei 1:10'],
      e: 'Teilgewinn ab etwa 1:2 bei mehreren Kontrakten. Mit einem Kontrakt bleibt er drin. Beim MNQ also erst ab 2 Stück.',
    },
    {
      id: 'tv9-9',
      q: 'Welche vier Teile braucht Toms Trading-Plan?',
      o: [
        'Einstieg, Stop, Ziel, Größe',
        'Indikator, Signal, Gefühl, Glück',
        'Bias, News, Sentiment, Chat',
        'Nur Einstieg und Stop',
      ],
      e: 'Fehlt einer der vier Teile, „darfst du gar nicht umsetzen“. Der fünfte Punkt sind die Emotionen.',
    },
    {
      id: 'tv9-10',
      q: 'Ein P liegt knapp unter dem VAH des Vortags. Was ist laut Tom besser?',
      o: [
        'Akzeptanz über dem VAH abwarten, dann den Ausbruch handeln',
        'Sofort kaufen, Ziel weit über dem VAH',
        'Am POC kaufen',
        'Short am P',
      ],
      e: 'Unter dem VAH ist nur bis zum VAH Platz (sein Beispiel: CRV 0,8). Besser der Ausbruch nach Akzeptanz.',
    },
  ],
  10: [
    {
      id: 'tv10-1',
      q: 'Balance-Tag, der NQ schließt am VAH wieder in die Value, Käufer werden im Footprint absorbiert. Was tust du?',
      o: [
        'Short zurück Richtung POC, Stop über den abgelehnten Ausläufer',
        'Sofort long, weil der Docht über dem VAH Stärke zeigt',
        'Limit-Short schon legen, bevor der Schluss zurück ist',
        'Über Nacht eine Order an den VAL legen',
      ],
      e: 'Am Balance-Tag ist der Rand ein Fade, aber erst nach Schluss zurück in die Value und nach Absorption. Ziel ist die Mitte, der Stop steht dort, wo die Ablehnung falsch wäre.',
    },
    {
      id: 'tv10-2',
      q: 'Trend-Tag, Open über dem VAH, Rücklauf in die LVN, Verkauf wird absorbiert, Schluss wieder darüber. Was ist das?',
      o: [
        'Ein Pullback in Trendrichtung, Long an der dünnen Stelle',
        'Ein Counter-Short am Tageshoch',
        'Eine Failed Auction nach unten',
        'Ein Grund, den POC des Vortags zu faden',
      ],
      e: 'Im Trend kaufst du den Rücklauf an der LVN, wenn Tempo und Schluss die Kante verteidigen. Das Hoch zu shorten wäre der Counter, und der gehört an den Balance-Tag.',
    },
    {
      id: 'tv10-3',
      q: 'Ein Schluss ragt über die P-Balance, darüber entsteht kein neues Volumen, der nächste Schluss ist wieder drin. Was ist das?',
      o: [
        'Eine Failed Auction: zurück durch die Balance handeln',
        'Eine echte Trendfortsetzung, sofort nachkaufen',
        'Ein D, also oben und unten ignorieren',
        'Ein Signal, den Stop zu löschen',
      ],
      e: 'Ohne neue Liquidität auf der anderen Seite ist der Ausbruch eine Falle. Das gescheiterte Setup ist selbst das Setup, Stop hinter das Extrem.',
    },
    {
      id: 'tv10-4',
      q: 'Welche drei Dinge lässt du laut diesem Handbuch sein?',
      o: [
        'Limit ohne Beweis, dritten Counter, Order über Nacht',
        'Tagebuch, Stop, Ziel',
        'Open Range lesen, Cash-Profil, LVN',
        'Teilgewinn, logischen Stop, Pause nach zwei Fehlern',
      ],
      e: 'Blindes Limit, Overtrading nach zwei Stops und eine Order in den dünnen Nachthandel sind die drei klassischen Anfängerfehler. Der Plan gilt für die Cash-Session.',
    },
  ],
  11: [
    {
      id: 'tv11-1',
      q: 'An welcher Stelle des 13-Punkte-Plans kommen die Setups?',
      o: [
        'Bei Punkt 8, nachdem Struktur und Fahrplan stehen',
        'Bei Punkt 1, noch vor den News',
        'Ganz am Schluss, nach dem Journal',
        'Es gibt keinen Plan, das Setup sucht man zuerst',
      ],
      e: 'Tom nummeriert die Setups als Punkt 8. Punkt 4 ist die Struktur, Punkt 7 der Tagesfahrplan, Punkt 9 die Eröffnung.',
    },
    {
      id: 'tv11-2',
      q: 'Was sagt Tom zu Stop-Loss-Hunting als Strategie?',
      o: [
        'Er nennt es Quark. Bewegung erklärt er über die Auktion',
        'Es ist sein Hauptsetup an den Hochs',
        'Er handelt es nur in Killzones',
        'Er legt den Stop absichtlich dahin, wo andere gejagt werden',
      ],
      e: 'In den freien Videos lehnt er Stop-Hunting ab. Liquidität heißt bei ihm Umsatzzone im Profil, nicht ein Stop-Nest über dem Hoch.',
    },
    {
      id: 'tv11-3',
      q: 'Welche vier Avatare stehen im Buch von 2024?',
      o: [
        'Breakout, Counter, Scalper, Swing beziehungsweise Position',
        'Nur Scalper, weil er selbst nur skaliert',
        'Killzone, Silver Bullet, Order Block, SMT',
        'Nur ein Avatar, den alle kopieren sollen',
      ],
      e: 'Das Buch „Die Vier Trader Avatare“ schneidert je eine Strategie auf Breakout, Counter, Scalper und Swing. Der Gral ist die Passung, nicht das Kopieren.',
    },
    {
      id: 'tv11-4',
      q: 'Was ist ein Fair Value Gap bei Tom?',
      o: [
        'Ein schneller Trend ohne Rücksetzer, also Space. Kein alleiniger Entry',
        'Ein automatischer Einstieg, sobald die Lücke da ist',
        'Ein Order Block, den man immer in eine Richtung handelt',
        'Ein Gap, das sich in jedem Fall schließt',
      ],
      e: 'Er nutzt den Bereich als Counter-Idee, als Ausstieg oder als neue Range, immer mit Kontext, Ziel und CRV. Stumpf dagegen zu programmieren, lehnt er ab.',
    },
  ],
};

/* Spickzettel. Reine Tom-Begriffe, kurze Sätze zum Nachschlagen auf der Couch. */
const VORWALD_GLOSSAR = [
  {
    term: 'Auction Market Theory',
    text: 'Der Markt ist eine Auktion. Er sucht Preise, an denen viel gehandelt wird, und läuft von fairem Preis zu fairem Preis.',
  },
  {
    term: 'Balance',
    text: 'Seitwärtsphase mit viel Handel. Die Preise gelten als fair. Rund 70 % der Zeit. Hier Gegentrend an den Rändern.',
  },
  {
    term: 'Imbalance',
    text: 'Ungleichgewicht. Wenig Handel pro Preis, der Markt läuft schnell. Unfaire Preise. Rund 30 % der Zeit, hier leben P und b.',
  },
  {
    term: 'Volumenprofil',
    text: 'Zeigt, wie viel pro Preis gehandelt wurde. Tom nimmt es für die Woche und für den Tag, den Tag nur in der Cash-Session.',
  },
  {
    term: 'Market Profile',
    text: 'Zeigt, wie lange der Markt pro Preis war, in 30-Minuten-Blöcken. Es sagt, wer drückt. Das Volumenprofil sagt, wo es fair ist.',
  },
  {
    term: 'POC',
    text: 'Point of Control, der POC. Der Preis mit dem meisten Volumen. Fair, aber nicht der Ort, an dem die Richtung kippt.',
  },
  {
    term: 'Value Area',
    text: 'Der Bereich, in dem etwa 70 % des Volumens lag. Darin fühlen sich die großen Händler wohl.',
  },
  {
    term: 'VAH',
    text: 'Value Area High, der VAH. Die obere Kante der Value. Am Balance-Tag ein Ort für einen Short zurück zur Mitte, nach Bestätigung.',
  },
  {
    term: 'VAL',
    text: 'Value Area Low, der VAL. Die untere Kante. Am Balance-Tag das Spiegelbild: Long zurück zur Mitte, wenn der Schluss wieder drin ist.',
  },
  {
    term: 'High Volume Node',
    text: 'Dicke Beule im Profil. Akzeptanz, Gleichgewicht, Liquidität. Ziele liegen von Beule zu Beule.',
  },
  {
    term: 'Low Volume Node',
    text: 'LVN, die dünne Stelle. Ablehnung, der Markt ist schnell durch. Oft die Kante zwischen zwei Balancen. Dort kippt die Richtung.',
  },
  {
    term: 'Single Prints',
    text: 'Preise, an denen der Markt weniger als 30 Minuten war. Jemand musste aggressiv kaufen oder verkaufen.',
  },
  {
    term: 'P',
    text: 'Profil mit dünnem Fuß und dickem Kopf. Impuls nach oben, Balance oben. Kraft nach oben.',
  },
  {
    term: 'b',
    text: 'Profil mit dickem Fuß und dünnem Kopf. Abverkauf, Balance unten. Schwäche nach unten.',
  },
  {
    term: 'D',
    text: 'Ausgeglichenes Profil, dicke Mitte. Der Markt pendelt. Gegentrend an den Rändern, bis ein Impuls die Zone verlässt.',
  },
  {
    term: 'Breakin',
    text: 'Der Kurs fällt kurz aus der Balance und schließt wieder hinein. Die starke Seite nimmt ihn zurück, in Richtung des Impulses.',
  },
  {
    term: 'Failed Auction',
    text: 'Ausbruch ohne neue Liquidität auf der anderen Seite. Der Kurs kehrt zurück. Das gescheiterte Setup ist selbst ein Setup.',
  },
  {
    term: 'Absorption',
    text: 'Viel aggressiver Handel, der Preis geht trotzdem nicht weiter. Jemand fängt die Gegenseite ab. Oft die Wende an einem Level.',
  },
  {
    term: 'Footprint',
    text: 'Bei Tom der Beweis, nicht die Idee. Er zeigt, ob an der Kante akzeptiert oder absorbiert wird.',
  },
  {
    term: 'Open Range',
    text: 'Die ersten 30 Minuten der New-York-Session, 15:30 bis 16:00. Hände weg, Augen auf. Schmal heißt eher Trend, explosiv oft Counter.',
  },
  {
    term: 'Business-Zone',
    text: 'Preisbereich, in dem die Großen ihr Geschäft machen. Faire Preise, viel Umsatz. Market Profile und Volumenprofil übereinander.',
  },
  {
    term: 'Kotzgrenze',
    text: 'Das Level, an dem die Großen aufgeben müssen und der Markt schnell wird. Oft eine ungetestete Kante oder eine LVN.',
  },
  {
    term: 'Counter',
    text: 'Trade gegen die letzte Bewegung, am Rand einer Balance. Oben short, unten long. Gehört in die 70 %, nicht in den Trend-Tag.',
  },
  {
    term: 'Pullback',
    text: 'Rücklauf im Trend an eine LVN oder an die Kante der neuen Balance. Einstieg in Richtung des P oder b, nicht gegen das Hoch.',
  },
  {
    term: 'CRV',
    text: 'Chance-Risiko-Verhältnis. Bei etwa 40 % Trefferquote will Tom mindestens 2:1. Stop und Ziel stehen vor dem Einstieg.',
  },
  {
    term: 'Trader-DNA',
    text: 'Toms Persönlichkeitsprofil. Die Strategie passt sich dem Menschen an. Die Widerstand-Seite sabotiert dich, wenn du sie nicht kennst.',
  },
  {
    term: 'Space',
    text: 'Single-Print-Zone. Der Markt ist schnell durch, ohne faire Auktion. Tom setzt den Fair Value Gap mit diesem Space gleich, nicht mit einem alleinigen Einstieg.',
  },
  {
    term: 'Breakaway-Gap',
    text: 'Eine Kurslücke, die nicht geschlossen werden muss. Tom sagt, jedes fünfte oder sechste Gap bleibt offen. Politisch getriebene Lücken schließen eher.',
  },
  {
    term: 'VWAP',
    text: 'Volumengewichteter Preis des Handelstages. In rund 70 % der Zeit zieht es zurück, in den rund 30 % extremem Trend nicht. Darum braucht der Trade einen Stop.',
  },
  {
    term: 'Trader-Avatar',
    text: 'Einer von vier Typen im Buch von 2024: Breakout, Counter, Scalper, Swing oder Position. Die Strategie wird auf den Typ geschnitten, nicht umgekehrt.',
  },
];

/* Riesen-Quiz. topic steuert den Filter. Die erste Antwort ist richtig. */
const VORWALD_MEGA = [
  {
    id: 'tvm-01',
    topic: 'pbd',
    q: 'Der MNQ schießt nach oben und baut oben eine dicke Balance. Welche Form ist das?',
    o: [
      'P, Kraft nach oben',
      'b, Schwäche nach unten',
      'D, reine Mitte ohne Richtung',
      'Ein Gap, das geschlossen werden muss',
    ],
    e: 'P heißt dünner Fuß, dicker Kopf. Käufer haben aggressiv geschoben, oben ist jetzt der faire Preis.',
  },
  {
    id: 'tvm-02',
    topic: 'pbd',
    q: 'Schneller Abverkauf, danach klebt der Kurs unten in einer Balance. Welche Form, welche Richtung?',
    o: [
      'b, Schwäche nach unten',
      'P, weiter long',
      'D, nur noch zuschauen',
      'Ein High Volume Node ohne Richtung',
    ],
    e: 'b ist das P auf dem Kopf. Verkäufer dominieren, tiefere Preise werden akzeptiert.',
  },
  {
    id: 'tvm-03',
    topic: 'pbd',
    q: 'Der Kurs pendelt oben-unten-oben, die Mitte ist dick, Ausbrüche per Schluss scheitern. Was handelst du?',
    o: [
      'D: an den Rändern Gegentrend, bis ein Impuls die Zone wirklich verlässt',
      'Jeden Ausbruch in Ausbruchsrichtung nachkaufen',
      'Nur noch den POC als Einstieg',
      'Gar nichts, ein D ist verboten',
    ],
    e: 'D ist Balance zum Pendeln. Oben short, unten long. Trendfortsetzung erst, wenn Schlusskurse die Zone verlassen und draußen Liquidität entsteht.',
  },
  {
    id: 'tvm-04',
    topic: 'pbd',
    q: 'Du zählst nach einem Impuls die Schlusskurse. Der erste tiefere Schluss kommt. Was bedeutet er?',
    o: [
      'Der Impuls ist zu Ende, die Balance beginnt',
      'Der Docht ist das Signal, sofort umzukehren',
      'Der POC ist gebrochen',
    ],
    e: 'Tom zählt Körper, nicht Dochte. Der erste Schluss gegen den Impuls beendet ihn. Ab dort zeichnest du die Range über die Körper.',
  },
  {
    id: 'tvm-05',
    topic: 'pbd',
    q: 'Warum grenzt Tom die Balance über Schluss- und Eröffnungskurse ab, nicht über die Dochte?',
    o: [
      'Im Körper liegt meist das meiste Volumen, Dochte sind oft schnelle Ablehnung',
      'Dochte gibt es im Future nicht',
      'Der Schluss ist immer der POC',
      'Damit der Stop enger wird',
    ],
    e: 'Die Körper zeigen, wo wirklich gehandelt wurde. Dochte filtert er nicht weg, sie bleiben als Extreme im Chart, aber die Box kommt von den Körpern.',
  },
  {
    id: 'tvm-06',
    topic: 'pbd',
    q: 'Ein P schließt über seine Balance und baut darüber eine neue Volumenbeule. Was ist der Trade?',
    o: [
      'Long, Trendfortsetzung, Ziel der nächste faire Bereich',
      'Short, weil jeder Ausbruch gefadet wird',
      'Sofort flach, Ausbrüche sind immer Fallen',
      'Limit unter den Start des Impulses, ohne zu warten',
    ],
    e: 'Erst Impuls, dann Balance, dann Akzeptanz darüber. Neue Liquidität auf der anderen Seite heißt: Die neuen Preise werden angenommen.',
  },
  {
    id: 'tvm-07',
    topic: 'pbd',
    q: 'Ein P rutscht kurz unter die Balance und schließt wieder hinein. Wie heißt das, und was tust du?',
    o: [
      'Breakin, Long mit den starken Käufern',
      'Failed Auction nach unten, sofort short',
      'Open Range, Hände weg bis morgen',
      'D, also am Hoch shorten',
    ],
    e: 'Der Breakin zeigt, dass die große Seite den Kurs zurück in die Balance holt. Beim P ist das ein Long, nicht der Moment zum Shorten.',
  },
  {
    id: 'tvm-08',
    topic: 'pbd',
    q: 'Ein b läuft kurz in die untere Balance hinein und schließt wieder darunter. Was ist das Spiegelbild?',
    o: [
      'Breakin auf der Short-Seite, weiter short',
      'Ein Pflicht-Long, weil es „zurück in die Balance“ heißt',
      'Ein Grund, den Stop aufzubrechen',
      'Ein Balance-Tag, also VAH faden',
    ],
    e: 'b ist das P auf dem Kopf. Zurück unter die Balance nach einem kurzen Reinlauf heißt: Die Verkäufer haben ihn wieder. Short in Schwäche-Richtung.',
  },
  {
    id: 'tvm-09',
    topic: 'pbd',
    q: 'Zwei Stops in der Trendfortsetzung, der Kurs läuft immer wieder in dieselbe Zone. Was sagt dir das?',
    o: [
      'Es wird ein D. Jetzt Gegentrend an den Rändern, kein dritter Trend-Versuch',
      'Größe verdoppeln, der Trend kommt gleich',
      'Den Stop weiter weg schieben',
      'Den Markt für heute als kaputt abhaken und alles löschen',
    ],
    e: 'Scheiternde Fortsetzungen sind Toms Hinweis auf Balance. Zwei Stops sind die Warnung, nicht der Startschuss für mehr Kontrakte.',
  },
  {
    id: 'tvm-10',
    topic: 'pbd',
    q: 'Ein P schließt unter seine Balance und bleibt dort. Wohin zeigt das Ziel?',
    o: [
      'Unter den Start des Impulses',
      'Zurück ans Hoch des P',
      'Nirgendwohin, das Setup ist tot und wird ignoriert',
      'An den Schluss von vor drei Tagen, egal wo das Volumen lag',
    ],
    e: 'Das gescheiterte P wird selbst zum Setup. Der Markt räumt den Impuls auf, bis unter seinen Start.',
  },
  {
    id: 'tvm-11',
    topic: 'pbd',
    q: 'In welchen Marktphasen gehören P und b hin?',
    o: [
      'In die rund 30 % Trend, nicht in jede Seitwärtsphase',
      'In die rund 70 % Balance, als Fade',
      'Nur am Montag',
      'Immer, auf jedem Touch',
    ],
    e: 'PbD-Fortsetzungen sind das Werkzeug für die schnellen Phasen. In der Balance handelt Tom Value: oben short, unten long.',
  },
  {
    id: 'tvm-12',
    topic: 'pbd',
    q: 'Auf dem 5-Minuten-Chart steht ein hübsches P, der Tageschart ist ein klares b. Was gilt?',
    o: [
      'Der höhere Zeitrahmen. Das kleine P handelt nicht gegen die Tages-Schwäche',
      'Immer der kleinste Chart, dort ist der Einstieg',
      'Beide gleichzeitig long und short',
    ],
    e: 'Tom liest von oben nach unten. Eine Idee im 1- oder 5-Minuten-Chart, die der Tag nicht trägt, ist keine Idee.',
  },
  {
    id: 'tvm-13',
    topic: 'pbd',
    q: 'Ein Docht sticht über die P-Balance, der Schluss bleibt drin. Ist das der Ausbruch?',
    o: [
      'Nein. Der Schluss entscheidet, der Docht ist oft Ablehnung',
      'Ja, Dochte sind die eigentliche Balance',
      'Ja, wenn der Docht länger als 10 Punkte ist',
      'Nur wenn es nach 22 Uhr passiert',
    ],
    e: 'Er steigt nicht in den ersten Stich ein. Über der Kante muss ein Schluss liegen, und danach neue Liquidität. Ein Docht allein ist das Gegenteil.',
  },
  {
    id: 'tvm-14',
    topic: 'pbd',
    q: 'Du willst ein P handeln, noch bevor eine Balance nach dem Impuls steht. Was fehlt?',
    o: [
      'Die Balance danach. Ohne sie ist es nur ein Impuls, kein Setup',
      'Ein zweiter Indikator unter dem Chart',
      'Eine Order, die schon vor dem Impuls lag',
      'Der RSI über 70',
    ],
    e: 'Sein Ablauf ist fest: erst ein echter Impuls ohne große Rückläufer, dann die Balance, dann der Einstieg in Trendrichtung.',
  },
  {
    id: 'tvm-15',
    topic: 'balance',
    q: 'Gestern lagen 70 % des Cash-Volumens im NQ zwischen 21.400 und 21.520. Wie heißen diese Kanten?',
    o: [
      'Unten VAL, oben VAH, das ist die Value Area',
      'Unten POC, oben Single Print',
      'Unten Open, oben Close',
      'Unten LVN, oben Overnight-Hoch',
    ],
    e: 'Die Value Area ist der faire Bereich mit etwa 70 % des Volumens. VAL und VAH sind ihre Kanten, nicht das Hoch und Tief des Tages.',
  },
  {
    id: 'tvm-16',
    topic: 'balance',
    q: 'Was bedeutet eine dicke Beule im Volumenprofil?',
    o: [
      'Akzeptanz. Hier wurde der Preis fair gefunden, ein High Volume Node',
      'Ablehnung. Der Markt ist nur durchgerauscht',
      'Ein Garant für den nächsten Ausbruch nach oben',
      'Dass der Tag ein Trend-Tag werden muss',
    ],
    e: 'Viel Volumen auf einem Preis heißt: Käufer und Verkäufer haben sich geeinigt. Dorthin zieht es den Markt wieder, wenn er unfair wurde.',
  },
  {
    id: 'tvm-17',
    topic: 'balance',
    q: 'Der NQ ist durch 21.640 fast ohne Volumen gelaufen. Was ist das, und warum ist es wichtig?',
    o: [
      'Ein LVN. An dieser dünnen Kante kippt oft die Richtung',
      'Der POC, also der fairste Preis',
      'Ein Single Print der Zeit, Volumen egal',
      'Eine runde Zahl ohne Bedeutung',
    ],
    e: 'Low Volume Nodes sind abgelehnte Preise, oft die Grenze zwischen zwei Balancen. Tom schaut sie sich genauer an als den POC.',
  },
  {
    id: 'tvm-18',
    topic: 'balance',
    q: 'Warum ist Tom der LVN oft wichtiger als der POC?',
    o: [
      'Am POC war es fair. Am LVN entscheidet sich, ob der Markt die neue Seite akzeptiert',
      'Der POC existiert im Nasdaq nicht',
      'Der LVN ist immer das Tagesziel',
      'Weil der POC sich jede Minute ändert und deshalb wertlos ist',
    ],
    e: 'Der POC zeigt, wo es fair war. Die dünne Stelle zeigt, wo es kippt: zurück zur alten Liquidität oder durch in eine neue Balance.',
  },
  {
    id: 'tvm-19',
    topic: 'balance',
    q: 'Der Kurs erreicht eine LVN, das Tempo stirbt, er dreht. Was erwartest du beim Scalpen?',
    o: [
      'Rücklauf zur letzten großen Liquidität',
      'Einen sofortigen Durchbruch, weil langsam bullisch ist',
      'Dass die LVN ab jetzt der neue POC ist',
      'Einen Gap-Close, egal wo das Volumen lag',
    ],
    e: 'Langsam an der dünnen Stelle heißt: kein Interesse, die neuen Preise zu akzeptieren. Der Markt geht zurück dorthin, wo gehandelt wurde.',
  },
  {
    id: 'tvm-20',
    topic: 'balance',
    q: 'Der Kurs läuft durch eine LVN und baut auf der anderen Seite eine neue Beule. Was heißt das?',
    o: [
      'Akzeptanz. Die neuen Preise gelten, die alte Balance liegt hinter dir',
      'Der Durchbruch ist falsch, sofort zurück faden',
      'Das Gap muss noch heute zu sein',
    ],
    e: 'Neue Liquidität jenseits der dünnen Kante ist Toms Zeichen, dass der Markt die Preise annimmt. Dann nicht mehr stumpf in die alte Value zurück shorten.',
  },
  {
    id: 'tvm-21',
    topic: 'balance',
    q: 'Der NQ eröffnet in der Value des Vortags, die Open Range bleibt drin. Welcher Tag, welches Setup?',
    o: [
      'Balance-Tag. Gegentrend an VAH und VAL, Ziel die Mitte',
      'Trend-Tag. Nur Ausbrüche kaufen',
      'Unklar, aber trotzdem die erste Kerze handeln',
      'Overnight-Trend, Order schon am Vorabend legen',
    ],
    e: 'Eröffnung in der Value plus eine Range, die drin bleibt, ist sein Bild für Balance. P- und b-Fortsetzungen gehören hier nicht an jeden Rand.',
  },
  {
    id: 'tvm-22',
    topic: 'balance',
    q: 'Der NQ eröffnet klar über dem VAH und läuft weg. Was lässt du heute sein?',
    o: [
      'Gegentrend-Shorts am Hoch. Das ist ein Trend-Tag, nur Fortsetzung',
      'Jeden Pullback an die LVN in Trendrichtung',
      'Das Lesen der Open Range',
      'Den Stop an ein logisches Level',
    ],
    e: 'Eröffnung außerhalb der Value heißt: Große bauen Positionen auf. Den Ausbruch blind gegenzuhandeln ist für ihn schlicht falsch.',
  },
  {
    id: 'tvm-23',
    topic: 'balance',
    q: 'Gestern lag das Volumen oben, der Schluss war unten. Ein Gap steht offen. Was zählt?',
    o: [
      'Der faire Preis ist oben, wo das Volumen lag. Das Gap muss nicht zu',
      'Jedes Gap wird geschlossen, also short bis zum Schluss',
      'Der Schluss ist automatisch der neue POC',
      'Gaps interessieren nur im DAX, im NQ nie',
    ],
    e: 'Nicht der Schluss und nicht das Sprichwort vom Gap. Wohin sich das Gleichgewicht verschoben hat, das zieht den Markt.',
  },
  {
    id: 'tvm-24',
    topic: 'balance',
    q: 'Im Market Profile siehst du Single Prints mitten im Impuls. Was ist dort passiert?',
    o: [
      'Jemand musste aggressiv handeln, der Markt war dort unter 30 Minuten',
      'Dort lag der ganze Tag, also maximale Akzeptanz',
      'Dort ist der Stop immer falsch',
      'Single Prints sind Lücken, die noch am selben Tag zu sein müssen',
    ],
    e: 'Single Prints zeigen, wer gedrückt hat. Zusammen mit dem Volumenprofil siehst du, ob dieser Druck auch akzeptiert wurde.',
  },
  {
    id: 'tvm-25',
    topic: 'balance',
    q: 'Volumen-POC und Zeit-POC liegen weit auseinander. Was macht Tom?',
    o: [
      'Er nimmt es als Warnung und steigt nicht blind in Trendrichtung ein',
      'Er kauft, weil zwei POCs mehr Signale sind',
      'Er ignoriert beide und handelt den 1-Minuten-Chart',
      'Er legt eine Overnight-Order auf den Mittelpunkt',
    ],
    e: 'Wenn Zeit und Volumen sich nicht einig sind, fehlt die klare Dominanz. Das ist kein Freifahrtschein für die Trendfortsetzung.',
  },
  {
    id: 'tvm-26',
    topic: 'balance',
    q: 'Du handelst nur die Cash-Session. Welches Profil nimmst du als Basis?',
    o: [
      'Das Cash-Profil, nicht das 24-Stunden-Profil mit dem dünnen Nachthandel',
      'Nur das Asia-Profil, weil es ruhiger ist',
      'Das Profil der letzten 10 Minuten',
      'Egal, Hauptsache ein POC im Chart',
    ],
    e: 'Der dünne Handel außerhalb der Cash-Session verschiebt VAH und VAL. Wer Cash handelt, liest Cash-Profile.',
  },
  {
    id: 'tvm-27',
    topic: 'balance',
    q: 'Wie teilt Tom die Zeit grob auf?',
    o: [
      'Rund 70 % Balance, rund 30 % Trend',
      'Rund 70 % Trend, rund 30 % Balance',
      '50/50, deshalb jedes Setup überall',
      '90 % Trend, Balance ist die Ausnahme am Freitag',
    ],
    e: 'Die meisten Phasen sind fair und seitwärts. Trendsetups sparst du dir für die 30 %, in denen der Markt wirklich unfair wird.',
  },
  {
    id: 'tvm-28',
    topic: 'entry',
    q: 'Wofür ist der Footprint bei Tom da?',
    o: [
      'Als Beweis, dass an der Kante akzeptiert oder absorbiert wird',
      'Als Ersatz für Tagestyp und Profil',
      'Als Signal, jede große Zahl sofort zu handeln',
    ],
    e: 'Die Idee kommt aus Profil und PbD. Der Footprint sagt nur noch ja oder nein: Passiert an diesem Level das, was du erwartet hast?',
  },
  {
    id: 'tvm-29',
    topic: 'entry',
    q: 'Am VAH wird aggressiv gekauft, das Delta bleibt positiv, der Preis hebt nicht ab. Was siehst du?',
    o: [
      'Absorption. Die Käufer werden gefüttert, oft dreht es danach nach unten',
      'Stärke. Sofort market long',
      'Einen LVN, der gerade akzeptiert wird',
      'Dass Delta im Nasdaq nichts bedeutet und du kaufen musst',
    ],
    e: 'Viel Kaufen ohne steigenden Preis heißt: Jemand nimmt die Aggression auf. An einem Balance-VAH ist das der Fade, nicht der Ausbruch.',
  },
  {
    id: 'tvm-30',
    topic: 'entry',
    q: 'An einer LVN bleibt das Tempo hoch und der Schluss läuft durch. Was erwartest du?',
    o: [
      'Fortsetzung. Die dünne Stelle hält nicht, die andere Seite wird akzeptiert',
      'Sofortigen Rücklauf, weil jede LVN gefadet wird',
      'Einen Stop mitten in die LVN, ganz eng',
      'Dass der POC sich in die LVN verschiebt und du gegenläufig einsteigst',
    ],
    e: 'Langsam an der LVN heißt Rücklauf. Bleibt das Tempo hoch, will der Markt durch. Dann nicht aus Prinzip dagegensetzen.',
  },
  {
    id: 'tvm-31',
    topic: 'entry',
    q: 'Wohin gehört der Stop bei Toms Reversal?',
    o: [
      'Hinter die letzte Liquidität, dorthin, wo die Idee falsch ist',
      'Immer 10 Punkte vom Entry, egal welches Level',
      'Über das absolute Hoch der letzten Woche',
      'Gar keiner, der Footprint reicht',
    ],
    e: 'Der Stop steht an der Struktur: hinter der Balance oder der Liquidität, die das Setup trägt. Nicht an einer Punktzahl, die sich mutig anfühlt.',
  },
  {
    id: 'tvm-32',
    topic: 'entry',
    q: 'Es ist 15:45, der erste Impuls im NQ sieht nach einem perfekten P aus. Was tust du?',
    o: [
      'Nichts. Bis 16:00 nur die Open Range lesen',
      'Den Impuls market kaufen, der Erste gewinnt',
      'Gegen den Impuls shorten, Eröffnungen drehen immer',
      'Die Größe verdoppeln, weil der Start klar ist',
    ],
    e: 'Sein Rat für den Nasdaq: die ersten 30 Minuten nicht handeln. Aus der Größe der Open Range liest du danach, ob der Tag eher trendet oder zurückläuft.',
  },
  {
    id: 'tvm-33',
    topic: 'entry',
    q: 'Die Open Range ist schmal und bleibt ruhig. Was erwartest du danach eher?',
    o: [
      'Einen trendigeren Tag',
      'Einen sicheren Balance-Tag mit Fades an beiden Rändern',
      'Einen Counter zurück zur Eröffnung, weil schmal schwach ist',
      'Dass heute kein Level mehr gilt',
    ],
    e: 'Schmale Open Range, hohe Chance auf einen trendigen Tag. Ein explosiver Start bringt dagegen häufiger den Counter Richtung Eröffnung.',
  },
  {
    id: 'tvm-34',
    topic: 'entry',
    q: 'Die Eröffnung explodiert weit aus der Value. Was ist danach häufiger dran?',
    o: [
      'Ein Counter zurück in Richtung der Eröffnung',
      'Ein blindes Nachkaufen jedes neuen Hochs',
      'Eine Pause bis morgen',
      'Ein Overnight-Limit auf das Hoch',
    ],
    e: 'Tom trennt die Bilder: schmale Range eher Trend, explosiver Start eher Counter zurück zur Eröffnung. Beides erst nach den 30 Minuten, nicht mitten drin.',
  },
  {
    id: 'tvm-35',
    topic: 'entry',
    q: 'Ein P sitzt knapp unter dem VAH. Bis zum VAH sind 15 Punkte drin, der Stop wäre 20. Was ist besser?',
    o: [
      'Akzeptanz über dem VAH abwarten und erst den Ausbruch handeln',
      'Sofort kaufen, das CRV ist Tom egal',
      'Am POC eine Limit-Order ohne Bestätigung legen',
      'Das P shorten, weil es unter dem VAH „schwach“ ist',
    ],
    e: 'Unter dem VAH ist nur bis zum VAH Platz. In seinem Beispiel war das CRV unter 1. Besser der Ausbruch, wenn darüber wirklich akzeptiert wird.',
  },
  {
    id: 'tvm-36',
    topic: 'entry',
    q: 'Du legst ein Limit an den VAL, der Kurs ist noch nicht dort, kein Schluss, kein Footprint. Was ist das?',
    o: [
      'Ein blindes Limit. Die Hypothese hat noch keinen Beweis',
      'Der professionelle Weg, weil Limits immer besser sind',
      'Ein Breakin',
    ],
    e: 'Das Level ist die Idee. Der Beweis ist Schluss zurück in die Value plus Reaktion im Footprint. Vorher ist die Order nur eine Hoffnung.',
  },
  {
    id: 'tvm-37',
    topic: 'entry',
    q: 'Im Orderbuch liegt dicke Liquidität über dem Kurs. Was zeigt dir, ob der Markt dort hinwill?',
    o: [
      'Das Tempo. Liquidität ist das Ziel, Geschwindigkeit sagt, ob er hinläuft',
      'Die Farbe der Kerze von gestern',
      'Wie viele Orders du selbst dort liegen hast',
      'Ob die Liquidität eine runde Zahl ist',
    ],
    e: 'Große Orders zeigen, wo Geschäft liegt. Ob der Markt sie holen will, siehst du am Tempo: schnell heißt Interesse, langsam heißt Ablehnung.',
  },
  {
    id: 'tvm-38',
    topic: 'entry',
    q: 'Das Delta bleibt positiv, der Preis fällt trotzdem mehrere Minuten. Was folgt oft?',
    o: [
      'Ein größerer Abverkauf, die Käufer wurden absorbiert',
      'Sicher ein neues Hoch in den nächsten drei Minuten',
      'Nichts, Delta darfst du nie anschauen',
      'Ein automatischer Stop-Lauf nach oben',
    ],
    e: 'Aggression ohne Preisgewinn ist Absorption. Danach läuft der Markt oft in die Richtung der Seite, die aufgefangen hat.',
  },
  {
    id: 'tvm-39',
    topic: 'entry',
    q: 'In welcher Reihenfolge suchst du den Einstieg?',
    o: [
      'Tag, dann 30 Minuten, dann 5 Minuten, dann 1 Minute',
      '1 Minute zuerst, der Tag nur zur Bestätigung hinterher',
      'Nur 5 Minuten, die anderen lügen',
      'Egal, Hauptsache viele Zeitrahmen gleichzeitig gegenläufig',
    ],
    e: 'Von oben nach unten. Der Tag trägt die Idee, 30 Minuten die Strecke, 5 Minuten das Setup. Der 1-Minuten-Chart sucht keine eigene Story.',
  },
  {
    id: 'tvm-40',
    topic: 'entry',
    q: 'Die Reihenfolge an einem Level ist bei Tom fest. Was kommt zuletzt?',
    o: [
      'Die Bestätigung im Orderflow, nachdem Idee, Level und die Großen stehen',
      'Der Klick, sobald du das Level siehst',
      'Die Größe, noch bevor Stop und Ziel stehen',
      'Eine Order am Vorabend',
    ],
    e: 'Idee, Beweis der Großen, logisches Level, dann der Orderflow. Wer die Reihenfolge dreht, handelt ein Level, das der Markt noch nicht bestätigt hat.',
  },
  {
    id: 'tvm-41',
    topic: 'risk',
    q: 'Was legst du fest, bevor du über den Einstieg nachdenkst?',
    o: [
      'Stop und Ziel. Erst wenn das CRV passt, kommt der Einstieg',
      'Die Kontraktzahl, damit sich der Trade lohnt',
      'Das Tagesziel in Euro',
      'Den Indikator, der gerade grün ist',
    ],
    e: 'Ausstieg vor Einstieg. Liegen Stop oder Ziel nicht an der Struktur, gibt es keinen Trade, egal wie schön die Kerze ist.',
  },
  {
    id: 'tvm-42',
    topic: 'risk',
    q: 'Deine Trefferquote liegt bei etwa 40 %. Welches CRV will Tom mindestens?',
    o: ['2:1', '1:1', '0,8:1', 'Egal, Hauptsache oft richtig'],
    e: 'In seiner Simulation waren 1,7 bis 1,8 noch wacklig. Erst ab etwa 2:1 trägt die Mathematik eine Quote um 40 %.',
  },
  {
    id: 'tvm-43',
    topic: 'risk',
    q: 'Wie viel Drawdown darf die Strategie bei ihm mathematisch höchstens haben?',
    o: ['20 %', '40 %', '60 %', 'So viel, wie das Konto hergibt'],
    e: 'Über 20 % wird das Aufholen steil. Nach 40 % brauchst du schon 66 %, nur um wieder bei null zu sein.',
  },
  {
    id: 'tvm-44',
    topic: 'risk',
    q: 'Eine Simulation zeigt 12 % Drawdown. Wie rechnet Tom damit?',
    o: [
      'Er verdoppelt ihn. In der Realität kommt immer etwas Unerwartetes dazu',
      'Er halbiert ihn, Simulationen sind zu streng',
      'Er ignoriert ihn, gezählt wird nur die Trefferquote',
    ],
    e: 'Der verdoppelte Simulations-Drawdown ist sein Puffer. Wer die schöne Zahl 1:1 ins echte Konto übernimmt, hat den Puffer schon verspielt.',
  },
  {
    id: 'tvm-45',
    topic: 'risk',
    q: 'Ab wann darfst du deiner eigenen Trefferquote einigermaßen trauen?',
    o: [
      'Ab etwa 300 Trades, nicht nach einem guten Monat',
      'Nach 20 Trades, wenn sie alle grün waren',
      'Nach 50 Trades ist die Zahl fertig',
      'Nach dem ersten 2:1, das reicht als Beweis',
    ],
    e: 'Vorher ist die Streuung zu groß. Größe und Setup-Auswahl aus 30 Trades abzuleiten, ist Raten mit einem Taschenrechner.',
  },
  {
    id: 'tvm-46',
    topic: 'risk',
    q: 'Wie kommt Tom oft auf nur etwa 0,3 % Risiko pro Trade?',
    o: [
      'Rückwärts: Wie viele Stops in Folge verträgt das Tageslimit bei dieser Quote?',
      'Er nimmt immer 1 %, weil das Standard ist',
      'Er riskiert 15 Punkte, egal wie weit das Level weg ist',
      'Nach Gefühl, je sicherer die Kerze aussieht',
    ],
    e: 'Erst die Quote des Setups messen, dann zurückrechnen, wie teuer eine Verlustserie sein darf. Daraus wird die Größe, nicht umgekehrt.',
  },
  {
    id: 'tvm-47',
    topic: 'risk',
    q: 'Der Trade ist 8 Punkte im Plus, dir wird mulmig. Wohin ziehst du den Stop?',
    o: [
      'Nirgendwohin aus Angst. Nur an ein logisches Level, nie automatisch auf Einstand',
      'Sofort auf Break-even, Sicherheit geht vor',
      '10 Punkte hinter den Kurs, feste Distanz',
      'Du löschst ihn, der Trade ist ja grün',
    ],
    e: 'Der Stop steht dort, wo die Idee falsch ist. Break-even aus Angst wirft dich aus Trades, deren Level noch gilt.',
  },
  {
    id: 'tvm-48',
    topic: 'risk',
    q: 'Zwei Counter am VAH waren heute schon falsch. Der dritte Touch sieht sauber aus. Was jetzt?',
    o: [
      'Pause. Trendtag akzeptieren, nie verbilligen, kein dritter Gegen-Trade',
      'Doppelte Größe, der Dritte gleicht die zwei aus',
      'Stop weiter weg, diesmal hält er',
      'In die Gegenrichtung zurückholen, sobald er 5 Punkte läuft',
    ],
    e: 'Zwei Fehltrades in derselben Idee sind das Signal, dass der Tag nicht der Fade ist. Mehr Größe macht aus dem Fehler nur einen teureren.',
  },
  {
    id: 'tvm-49',
    topic: 'risk',
    q: 'Wann nimmst du einen Teilgewinn mit, „Safety First“?',
    o: [
      'Ab etwa 1:2, und nur wenn mehrere Kontrakte laufen',
      'Sofort bei 1:0,5, damit es sich gut anfühlt',
      'Nie, alles oder nichts bis zum Ziel',
      'Erst bei 1:10, vorher ist Teilverkauf verboten',
    ],
    e: 'Mit mehreren Kontrakten sichert er ab etwa 1:2 die Mathematik und lässt den Rest laufen. Ein einzelner MNQ bleibt drin, dafür brauchst du mindestens zwei.',
  },
  {
    id: 'tvm-50',
    topic: 'risk',
    q: 'Welche vier Felder braucht der Plan, sonst wird nicht geklickt?',
    o: [
      'Einstieg, Stop, Ziel, Größe',
      'Indikator, Gefühl, Chat, Glück',
      'Nur Einstieg und ein enger Stop',
      'Bias, Nachrichten, Overnight-Order, Größe',
    ],
    e: 'Fehlt eines der vier Felder, setzt er den Trade nicht um. Der fünfte Punkt sind die Emotionen, und die kommen ins Tagebuch, nicht in die Order.',
  },
  {
    id: 'tvm-51',
    topic: 'risk',
    q: 'Was ist für Tom der häufigste Grund, warum Leute mit einer brauchbaren Methode trotzdem verlieren?',
    o: [
      'Die Strategie passt nicht zur Person, die Psychologie sabotiert sie',
      'Zu wenige Bildschirme',
      'Der falsche Oszillator',
      'Ein zu kleines Konto, unter 100.000 Euro geht es nicht',
    ],
    e: 'Persönlichkeit vor Strategie. Wer gegen seine Natur handelt, hält den Drawdown nicht aus oder würgt die Gewinner ab. Die Farben zeigen, wo das passiert.',
  },
  {
    id: 'tvm-52',
    topic: 'risk',
    q: 'Dein Profil zeigt wenig Blau. Was trainierst du bewusst?',
    o: [
      'Disziplin, feste Regeln und das Tagebuch, jeden Tag',
      'Schneller klicken, bevor du nachdenkst',
      'Mehr Risiko, damit sich Disziplin lohnt',
    ],
    e: 'Blau steht für Struktur. Fehlt sie, brauchst du das Gegenmittel von außen: Regeln, die du nicht verhandelst, und ein Protokoll, das du nicht ausfallen lässt.',
  },
  {
    id: 'tvm-53',
    topic: 'praxis',
    q: 'Balance-Tag. NQ am VAH, Schluss wieder in der Value, Footprint zeigt absorbierte Käufer. Dein Trade?',
    o: [
      'Short zum POC, Stop über dem abgelehnten Ausläufer',
      'Market long, der Docht über dem VAH ist Stärke',
      'Limit-Short, das du schon gelegt hast, bevor der Schluss da war',
      'Nichts tun, VAH ist nur eine Linie ohne Bedeutung',
    ],
    e: 'Das ist der Fade aus der Fallstudie: Tagestyp Balance, Beweis durch Schluss und Absorption, Ziel die Liquidität in der Mitte.',
  },
  {
    id: 'tvm-54',
    topic: 'praxis',
    q: 'Dieselbe Stelle, aber du liegst mit einem Limit schon short, während der Kurs noch über dem VAH akzeptiert. Was ist schief?',
    o: [
      'Das Limit war blind. Akzeptanz über dem VAH ist das Gegenteil eines Fades',
      'Nichts, Limits werden immer gefüllt und sind deshalb richtig',
      'Du hättest die Größe verdreifachen müssen',
      'Der Fehler war, überhaupt auf den VAH zu schauen',
    ],
    e: 'Solange über dem VAH neue Liquidität entsteht, ist die Balance-Hypothese falsch. Ein vorher gelegtes Limit merkt das nicht.',
  },
  {
    id: 'tvm-55',
    topic: 'praxis',
    q: 'Trend-Tag, Open über VAH, Pullback in die LVN, Verkäufe werden absorbiert, Schluss wieder darüber. Was jetzt?',
    o: [
      'Long mit dem Trend, Stop unter die LVN',
      'Short am Hoch, weil es „hoch genug“ ist',
      'Fade zurück in die Value von gestern, trotz Trend-Tag',
      'Warten bis morgen, Pullbacks sind Anfängerfehler',
    ],
    e: 'Pullback ist nicht Counter. Die LVN wird verteidigt, also gehört der Trade in Richtung des P, nicht gegen das Hoch.',
  },
  {
    id: 'tvm-56',
    topic: 'praxis',
    q: 'Im selben Trend schließt der Kurs durch die LVN und baut darunter Volumen auf. Was gilt für den Long?',
    o: [
      'Die Idee ist falsch. Akzeptanz auf der anderen Seite, nicht verbilligen',
      'Nachkaufen, der erste Long war nur zu früh',
      'Stop löschen, die LVN ist nur eine dünne Linie',
      'Über Nacht liegen lassen, Asien repariert das',
    ],
    e: 'Eine LVN, die durchhandelt wird und auf der neuen Seite Liquidität bekommt, hat als Kante ausgedient. Der Rücklauf zur alten Value ist dann das wahrscheinlichere Ziel.',
  },
  {
    id: 'tvm-57',
    topic: 'praxis',
    q: 'Ein Schluss über der P-Balance, darüber keine Beule, der nächste Schluss fällt zurück in die Box. Name und Richtung?',
    o: [
      'Failed Auction, Trade zurück durch die Balance',
      'Trendfortsetzung, den Rücklauf kaufen',
      'Open Range, bis 16:00 ist alles ein Ausbruch',
      'D, also beide Seiten ignorieren',
    ],
    e: 'Ohne neue Liquidität draußen war der Ausbruch eine Auktion, die niemand angenommen hat. Die gefangenen Ausbruchskäufer sind die Gegenseite.',
  },
  {
    id: 'tvm-58',
    topic: 'praxis',
    q: 'Wo steht der Stop in dieser Failed Auction?',
    o: [
      'Hinter dem gescheiterten Extrem, dort wäre der Ausbruch doch noch richtig',
      'Mitten in der Balance, damit das CRV hübsch wird',
      'Auf Einstand, sobald 3 Punkte Plus da sind',
      'Unter dem Start des ganzen Wochenimpulses, 400 Punkte weg',
    ],
    e: 'Der Stop gehört an die Stelle, an der die Falle keine Falle mehr wäre. Ein enger Stop in der Mitte ist nur eine kleinere Münze auf derselben Angst.',
  },
  {
    id: 'tvm-59',
    topic: 'praxis',
    q: 'Wohin zielst du nach der Failed Auction zuerst?',
    o: [
      'Auf die andere Kante der Balance, danach auf den Start des Impulses, wenn der Bruch hält',
      'Auf das Extrem des Fehlausbruchs, also wieder hinaus',
      'Auf eine feste Punktzahl, 20 Punkte, egal wo die Beule liegt',
      'Es gibt kein Ziel, der Trade läuft bis zum Session-Ende',
    ],
    e: 'Von Liquidität zu Liquidität. Die andere Seite der Balance ist das erste Geschäft, der aufgeräumte Impuls das zweite, wenn der Schluss draußen bleibt.',
  },
  {
    id: 'tvm-60',
    topic: 'praxis',
    q: 'Checkliste, Punkt Tagestyp: Du kannst dich nicht zwischen Balance und Trend entscheiden. Was folgt?',
    o: [
      'Unklar heißt zuschauen. Kein Trade, bis der Tag ein Gesicht hat',
      'Halbe Größe in beide Richtungen',
      'Den 1-Minuten-Chart entscheiden lassen',
    ],
    e: 'Tom legt den Tagestyp fest und lässt Unklar unklar. Ein Trade ohne Tagestyp ist ein Setup ohne Kontext, und den handelt er nicht.',
  },
  {
    id: 'tvm-61',
    topic: 'praxis',
    q: 'Stop 40 Punkte, nächster Volumenberg nur 30 Punkte weg. Nimmst du den Trade?',
    o: [
      'Nein. Das CRV liegt unter 1, Tom will bei dieser Quote etwa 2:1',
      'Ja, 30 Punkte sind immer genug',
      'Ja, wenn du den Stop danach auf 10 Punkte zusammenziehst',
      'Ja, aber nur als Overnight-Order, damit das CRV über Nacht besser wird',
    ],
    e: 'Ziel ist die nächste Liquidität, nicht eine Zahl, die du dir wünschst. Passt der Weg dorthin nicht zum Stop, lässt du die Stelle liegen.',
  },
  {
    id: 'tvm-62',
    topic: 'praxis',
    q: 'Du willst einen MNQ-Limit über Nacht am VAL liegen lassen, „Asien holt das Level“. Was sagt der Cash-Plan?',
    o: [
      'Flach. Der dünne Nachthandel ist nicht der Markt, den du geplant hast',
      'Liegen lassen, Overnight ist die sauberste Limit-Order',
      'Liegen lassen, aber den Stop streichen, nachts ist der Spread egal',
      'Die Größe verdoppeln, weil nachts weniger Trader da sind',
    ],
    e: 'Sein Profil für den Tag ist die Cash-Session. Eine Order ins Dunkel sitzt in einem anderen Volumen und verschiebt dir am Morgen die Value, die du lesen wolltest.',
  },
  {
    id: 'tvm-63',
    topic: 'praxis',
    q: 'Vor dem Klick fehlen Ziel und Größe, Einstieg und Stop stehen. Darfst du?',
    o: [
      'Nein. Vier Felder, sonst wird nicht umgesetzt',
      'Ja, Ziel und Größe kannst du im Trade ergänzen',
      'Ja, wenn der Footprint stark aussieht',
      'Ja, einmal am Tag ist eine Ausnahme erlaubt',
    ],
    e: 'Einstieg, Stop, Ziel, Größe. Fehlt eines, ist es kein Plan, sondern ein Impuls. Den handelt er nicht.',
  },
  {
    id: 'tvm-64',
    topic: 'praxis',
    q: 'Der Balance-Short vom VAH zum POC ist gelaufen. Was schreibst du abends auf?',
    o: [
      'Getrennt nach Counter und Trend: Quote, CRV, ob du eingegriffen hast, wie es sich anfühlte',
      'Nur den Euro-Gewinn, der Rest ist Ego',
      'Nichts, ein Gewinner muss nicht ins Tagebuch',
      'Dass der Docht das Signal war, damit es morgen wieder so aussieht',
    ],
    e: 'Das Tagebuch ist seine günstigste Psychologie-Übung, jeden Tag. Counter und Trend getrennt, sonst mischst du zwei Quoten zu einer Lüge.',
  },
  {
    id: 'tvm-65',
    topic: 'praxis',
    q: 'Welcher Ablauf ist an einem Balance-Tag der richtige?',
    o: [
      'Open Range lesen, Rand mit Schluss und Absorption bestätigen, zur Mitte zielen',
      'Ersten Ausbruch kaufen, Stop auf Einstand, über Nacht halten',
      'Limit an VAH und VAL gleichzeitig, ohne auf den Schluss zu warten',
      '1-Minuten-Chart gegen den Tages-POC handeln, solange es schnell geht',
    ],
    e: 'Balance heißt nicht „irgendwas am Rand“. Erst der Tagestyp aus der Open Range, dann der Beweis am Level, dann das Ziel in der Liquidität.',
  },
  {
    id: 'tvm-66',
    topic: 'praxis',
    q: 'Du hast die Checkliste durch, ein Punkt ist nein: zwei Stops auf dieser Idee. Der Footprint sieht trotzdem gut aus. Was gewinnt?',
    o: [
      'Die Pause. Ein guter Footprint repariert keinen dritten Counter',
      'Der Footprint. Die Checkliste gilt nur, wenn der Chart unklar ist',
      'Die Größe. Halb so groß darfst du den Dritten nehmen',
      'Die Uhrzeit. Nach 18 Uhr ist der dritte Trade wieder erlaubt',
    ],
    e: 'Die Liste ist ein Spiegel, kein Buffet. Zwei Stops sind Toms hartes Aus für diese Idee an diesem Tag. Der nächste schöne Footprint ändert die Serie nicht.',
  },
  {
    id: 'tvm-67',
    topic: 'avatar',
    q: 'Was ist im Buch von 2024 der Heilige Gral?',
    o: [
      'Eine Strategie mit positivem Erwartungswert, die zur eigenen Persönlichkeit passt',
      'Eine Methode, die jeder unverändert kopiert',
      'Ein einzelnes Setup mit über 90 % Trefferquote in jeder Marktphase',
      'Ein Indikator, der die Zukunft aus der Vergangenheit rechnet',
    ],
    e: 'Tom schreibt: Erfolg entsteht, wenn die Strategie zu Charakter und Stil passt. Copy-and-paste halte auf Dauer nicht.',
  },
  {
    id: 'tvm-68',
    topic: 'avatar',
    q: 'Welche vier Avatare beschreibt das Buch?',
    o: [
      'Breakout, Counter, Scalper und Swing beziehungsweise Position',
      'Nur den Scalper, weil kurze Trades immer besser sind',
      'Killzone-Trader, Silver-Bullet-Trader, Order-Block-Trader',
      'Einen einzigen Typ für alle Schüler',
    ],
    e: 'Breakout bleibt im Trend, Counter schwimmt dagegen, der Scalper will sofortiges Feedback, der Swing hält das große Bild.',
  },
  {
    id: 'tvm-69',
    topic: 'avatar',
    q: 'Woraus zieht der Breakout-Avatar im Buch seine Ruhe?',
    o: [
      'Er handelt mit der klaren Richtung und will Bestätigung, dass der Trend trägt',
      'Er sucht grundsätzlich die Übertreibung gegen die Masse',
      'Er braucht jede Minute einen neuen Trade',
      'Er ignoriert Footprint und Profil',
    ],
    e: 'Psychologisch orientiert er sich an etablierter Struktur und bleibt im Trend, solange der hält. Kurze Zweifel gehören dazu, nicht zum Ausstieg.',
  },
  {
    id: 'tvm-70',
    topic: 'avatar',
    q: 'Worauf wartet der Counter-Avatar im Buch?',
    o: [
      'Darauf, dass die Liquidität am Ende eines Trends nachlässt',
      'Auf den ersten Tick des Ausbruchs, um mitzugehen',
      'Auf einen Indikator, der über 70 dreht',
      'Auf eine feste Punktzahl, immer 15 Punkte Stop',
    ],
    e: 'Er sucht Erschöpfung im Footprint und ein hohes CRV. Geduld ist die Disziplin, nicht der schnelle Klick.',
  },
  {
    id: 'tvm-71',
    topic: 'avatar',
    q: 'Was braucht der Scalper-Avatar laut Buch vor allem?',
    o: [
      'Konzentration, Disziplin und das Orderbuch plus Footprint',
      'Möglichst viele Indikatoren auf dem 1-Minuten-Chart',
      'Eine Position über Nacht',
      'Eine Trefferquote unter 30 % bei CRV 1:1',
    ],
    e: 'Kurze Haltedauer und sofortiges Feedback. Ohne Disziplin im Risiko trägt das nicht. Er sagt, die meisten Scalper verlieren an zu vielen Indikatoren.',
  },
  {
    id: 'tvm-72',
    topic: 'avatar',
    q: 'Worauf stellt der Swing-Avatar im Buch ab?',
    o: [
      'Auf das Gesetz der großen Zahlen und ein hohes CRV, nicht auf die nächste Quote',
      'Auf jede Kerze im 1-Minuten-Chart',
      'Auf eine Trefferquote über 80 % bei CRV unter 1',
      'Darauf, den Trade vom Handy zu führen',
    ],
    e: 'Er kombiniert Volumenprofil-Composite und Business-Zonen mit dem großen Bild. Day-Setups schärfen den Einstieg, sie ersetzen die Idee nicht.',
  },
  {
    id: 'tvm-73',
    topic: 'avatar',
    q: 'Wie findet der Breakout-Avatar im Buch den Zeitpunkt?',
    o: [
      'Footprint und Volumenprofil zeigen Umsätze am Rand der Bewegung',
      'Er kauft jedes neue Hoch, egal was links daneben liegt',
      'Er wartet auf einen RSI über 70',
      'Er legt den Stop immer 15 Punkte weg',
    ],
    e: 'Große Umsätze am Rand plus der Kontext aus Market Profile und Volumenprofil. In den Videos kommen Platz nach links, Speed und Location dazu.',
  },
  {
    id: 'tvm-74',
    topic: 'avatar',
    q: 'Welche zwei Werkzeuge nennt das Buch für den Scalper ausdrücklich als Beobachtung?',
    o: [
      'Orderbuch und Footprint, unter anderem Absorption und Speed',
      'RSI und MACD als alleinige Signale',
      'Nur den Tages-Schluss, ohne Buch',
      'Eine Heatmap, weil Tom nichts anderes nutzt',
    ],
    e: 'Er ist kein Freund der Heatmap als Hauptwerkzeug. Footprint und Orderbuch zeigen ihm, ob am geplanten Preis etwas passiert. Eine Anleitung für eigene Scheinorders gibt das Buch nicht.',
  },
  {
    id: 'tvm-75',
    topic: 'avatar',
    q: 'Was ist der erste der drei Schritte im Buch, bevor die Strategie sitzt?',
    o: [
      'Die Bewusstseinsanalyse: Eigenschaften und die Widerstände dahinter',
      'Sofort das Setup eines anderen kopieren',
      'Die Kontogröße verdoppeln',
      'Den Avatar-Test durch eine feste Trefferquote ersetzen',
    ],
    e: 'Erst sehen, was einen überdeckt. Dann Rhythmus und Märkte. Dann das Risiko. Die Strategie soll zum wirklichen Ich passen.',
  },
  {
    id: 'tvm-76',
    topic: 'avatar',
    q: 'Welche Fragen stellt der zweite Schritt im Buch?',
    o: [
      'Wann bist du klar, welche Märkte, wie viele gleichzeitig, wie erholst du dich',
      'Welche Killzone ist heute die beste',
      'Wie viele Indikatoren passen noch auf den Chart',
      'Wie hoch muss die Trefferquote mindestens sein, egal bei welchem CRV',
    ],
    e: 'Der Biorhythmus, die Märkte und die Erholung gehören zur Strategie. Ein Plan, der gegen die eigene Uhr läuft, hält nicht.',
  },
  {
    id: 'tvm-77',
    topic: 'avatar',
    q: 'Ein schneller, aggressiver Typ und ein geduldiger Typ. Was sagt Tom im Interview dazu?',
    o: [
      'Schnell passt eher zu Orderflow und Breakout, geduldig zu Counter und Swing',
      'Beide bekommen dasselbe Setup',
      'Nur der Scalper darf handeln, der Swing nicht',
      'Der Typ ist egal, wenn der Indikator stimmt',
    ],
    e: 'Zuerst wissen, wer du bist. Die Strategie kommt danach. Das steht so auch im Buch.',
  },
  {
    id: 'tvm-78',
    topic: 'avatar',
    q: 'Fehlt im Profil die Farbe Blau. Was folgt laut Tom oft?',
    o: [
      'Tagebuch und Stops halten nicht. Nach dem fünften oder sechsten Stop wird gezockt',
      'Blau ist egal, Orange reicht für jedes Journal',
      'Dann wird die Trefferquote automatisch höher',
      'Dann darf der Stop auf eine runde Zahl',
    ],
    e: 'Blau steht für Struktur. Ein Breakout-Avatar braucht dazu Orange, zielorientiert und in gesundem Maß. Ohne Blau fehlt die Klammer.',
  },
  {
    id: 'tvm-79',
    topic: 'pbd',
    q: 'Wann sucht Tom im 13-Punkte-Plan das Setup?',
    o: [
      'Bei Punkt 8, nach Struktur und Tagesfahrplan',
      'Als Erstes, der Kontext kommt danach',
      'Nur am Sonntagabend',
      'Nachdem der Trade schon läuft',
    ],
    e: 'Punkt 4 ist die Struktur, Punkt 7 der Fahrplan, Punkt 8 die Setups, Punkt 9 die Eröffnung. Das Setup ist nicht der Anfang.',
  },
  {
    id: 'tvm-80',
    topic: 'pbd',
    q: 'Ein PbD-Setup bestätigt per Schlusskurs in die Gegenrichtung. Wohin zeigt das nächste Ziel?',
    o: [
      'Unter den Start des Impulses',
      'Immer zurück auf das Hoch des Impulses',
      'Nirgendwohin, das Setup wird ignoriert',
      'Auf den nächsten runden Tausender',
    ],
    e: 'Schlägt die Fortsetzung fehl, räumt der Markt den Impuls auf. Das Ziel liegt unter dem Start, nicht im Wunsch zurück nach oben.',
  },
  {
    id: 'tvm-81',
    topic: 'balance',
    q: 'Der Preis steigt, der VPOC fällt. Was ist das für Tom?',
    o: [
      'Ein Warnsignal. Der faire Preis läuft nicht mit',
      'Ein sicheres Kaufsignal, weil der Preis steigt',
      'Der Beweis, dass jedes Gap geschlossen wird',
      'Ein Grund, den Stop zu löschen',
    ],
    e: 'Der VPOC ist der faire Preis. Läuft er gegen den Kurs, ist die Bewegung nicht akzeptiert. Nicht blind in Trendrichtung springen.',
  },
  {
    id: 'tvm-82',
    topic: 'balance',
    q: 'Was sagt Tom über Gaps?',
    o: [
      'Jedes fünfte oder sechste bleibt offen. Es gibt schließbare und Breakaway-Gaps',
      'Jedes Gap wird geschlossen, das ist eine Regel',
      'Gaps interessieren nur im Aktien-Swing, nie im Future',
      'Ein Gap ist immer ein Fair Value Gap und damit ein Entry',
    ],
    e: 'Ursache prüfen: Notenbank, Wachstum, Inflation können nachhaltig sein. Politisch getrieben schließt eher. „Alle Gaps schließen“ ist die Falle.',
  },
  {
    id: 'tvm-83',
    topic: 'balance',
    q: 'Was macht der Markt mit dem Tages-VWAP?',
    o: [
      'In rund 70 % zieht es zurück. In den rund 30 % extremem Trend nicht, darum ein Stop',
      'Er berührt den VWAP an jedem Tag zuverlässig',
      'Der VWAP ist ein Oszillator und ersetzt das Profil',
      'Unter dem VWAP ist long verboten, darüber short verboten, ohne Kontext',
    ],
    e: 'Der VWAP ist der volumengewichtete Preis des Tages, kein magischer Knopf. In der Trendphase kommt er nicht zurück.',
  },
  {
    id: 'tvm-84',
    topic: 'entry',
    q: 'Was ist ein Fair Value Gap in Toms Worten?',
    o: [
      'Schneller Trend ohne Rücksetzer, also Space. Mit Kontext, nie als alleiniger Entry',
      'Ein Order Block, den man immer in Trendrichtung nimmt',
      'Eine Lücke, die man programmiert und stumpf dagegen handelt',
      'Dasselbe wie ein Killzone-Einstieg',
    ],
    e: 'Drei Nutzungen: Counter-Idee, Ausstieg oder eine Range, die nichts schnell tut. Ziel, Stop und CRV bleiben Pflicht.',
  },
  {
    id: 'tvm-85',
    topic: 'entry',
    q: 'Welche drei Filter nennt er für einen Breakout in den Videos?',
    o: [
      'Platz nach links, Speed im Orderbuch, eine Location mit Struktur',
      'RSI, MACD und ein rundes Hoch',
      'Killzone, Silver Bullet und ein Order Block',
      'Nur das neue Hoch, der Rest ist egal',
    ],
    e: 'Ohne Space davor und ohne Tempo im Buch scheitert der Bruch oft. Kommt er nicht, ist der Stop sofort fällig.',
  },
  {
    id: 'tvm-86',
    topic: 'entry',
    q: 'Was sagt Tom zu Stop-Loss-Hunting?',
    o: [
      'Er nennt es Quark',
      'Es ist die Grundlage seiner Einstiege',
      'Er handelt es nur vor Nachrichten um 14:30 Uhr',
      'Er sucht damit die Stops über jedem Hoch',
    ],
    e: 'Er begründet Bewegung mit Auktion und Angebot gegen Nachfrage. Liquidität im Profil ist eine Umsatzzone, keine Stop-Jagd.',
  },
  {
    id: 'tvm-87',
    topic: 'entry',
    q: 'Um 14:30 Uhr MEZ steht ein US-Termin im Kalender. Was tut er als Daytrader?',
    o: [
      'Er markiert die Zeit und hält dann keine offene Position',
      'Er vergrößert die Position, weil News Bewegung bringen',
      'Er löscht den Stop für die Zahl',
      'Er handelt nur in dieser Minute',
    ],
    e: 'News gehören an den Anfang des Plans. Eine offene Daytrading-Position in die Zahl zu halten, ist nicht sein Prozess.',
  },
  {
    id: 'tvm-88',
    topic: 'risk',
    q: 'Bei einem CRV von etwa 2:1, welche Trefferquote nennt er als ausreichend?',
    o: [
      'Rund 35 bis 40 %',
      'Über 70 %, sonst lohnt es nicht',
      'Genau 50 %, egal bei welchem CRV',
      'Unter 20 % bei CRV 1:1',
    ],
    e: 'Bei CRV 1:1 braucht man über 50 %. Liegt das CRV unter 1, sind es 60 % und mehr. Die Quote allein macht nicht reich.',
  },
  {
    id: 'tvm-89',
    topic: 'risk',
    q: 'Ein Drawdown von 40 %. Wie viel Gewinn braucht es, nur um wieder bei null zu sein?',
    o: ['Rund 66 %', '40 %', '20 %', '10 %'],
    e: '20 % Drawdown brauchen etwa 25 % zurück. 40 % brauchen etwa 66 %. Darum will er den Drawdown nicht über 20 % lassen.',
  },
  {
    id: 'tvm-90',
    topic: 'risk',
    q: '15 Verluste in Folge bei 0,5 % Risiko. Was rechnet er daraus?',
    o: [
      '7,5 % Verlust, verdoppelt 15 %. Den simulierten Drawdown verdoppelt er',
      '15 % sind schon das Ende, verdoppeln ist unnötig',
      '0,5 % mal 15 ist egal, weil die Quote stimmt',
      'Dann auf 2 % pro Trade erhöhen, um aufzuholen',
    ],
    e: 'Die Serie ist realistisch. Den theoretischen Drawdown nimmt er doppelt, weil live immer etwas dazukommt.',
  },
  {
    id: 'tvm-91',
    topic: 'risk',
    q: 'Der Stop ist doppelt so weit wie geplant, das Risiko in Euro soll gleich bleiben. Was passiert mit der Größe?',
    o: [
      'Sie wird halbiert. Die Größe folgt aus dem Stop, nicht umgekehrt',
      'Sie bleibt, der Stop ist nur eine Zahl',
      'Sie wird verdoppelt, damit der Trade sich lohnt',
      'Der Stop wird auf 15 Punkte gekürzt, egal wo die Idee falsch ist',
    ],
    e: '„Immer 15 Punkte“ sträubt ihm die Haare. Der Stop kann 7, 31 oder 56 Punkte sein, je nachdem wo die Idee stirbt.',
  },
  {
    id: 'tvm-92',
    topic: 'risk',
    q: '0,3 % Risiko mit einem NQ. Wessen Zahl ist das in dem Video?',
    o: [
      'Die eines Gasts. Tom selbst nennt Beispiele wie 0,5 % und 0,7 %, keine feste Quote',
      'Toms einzige erlaubte Größe für jeden Markt',
      'Die Prop-Regel, die jede Firma gleich vorschreibt',
      'Ein Prozent, nur anders genannt',
    ],
    e: 'Die Größe kommt aus Stop, Tickwert und dem Drawdown, den die Quote verträgt. Ein Lieblingsprozent gibt es bei ihm nicht.',
  },
  {
    id: 'tvm-93',
    topic: 'praxis',
    q: 'Gold: Impuls, dann eine Range, dann bricht der zweite Impuls aus. Wie misst er das Ziel?',
    o: [
      'Er legt die erste Impulsstrecke auf die zweite',
      'Er nimmt immer 20 Punkte, egal wie lang der erste Impuls war',
      'Er zielt auf den Start des ersten Impulses',
      'Er hat kein Ziel, Gold läuft von allein',
    ],
    e: 'So einfach dürfe es sein, sagt er. Gold hat für ihn in Trends mehr Stabilität als die meisten Märkte. Extreme Kerzen können trotzdem erschöpft sein.',
  },
  {
    id: 'tvm-94',
    topic: 'praxis',
    q: 'Outside Day, Test des Vortagstiefs, Bruch dieses Tests. Was erwartet er?',
    o: [
      'Eine schnelle Reaktion, keine lange Gewinnstrecke, und nur in passenden Phasen',
      'Einen Swing über mehrere Wochen in jedem Fall',
      'Dass das Setup in Balance und Trend gleich gut ist',
      'Einen Einstieg schon vor dem Test, als Limit ohne Beweis',
    ],
    e: 'Das ist das Beispiel mit der hohen Trefferquote. Die Strecke ist kurz. Die Phase muss passen, sonst gilt die Quote nicht.',
  },
  {
    id: 'tvm-95',
    topic: 'praxis',
    q: '1-Minuten-P auf dem S&P. Wohin geht das Ziel?',
    o: [
      'Zum Gleichgewicht des Vortags, und nur wenn der Kontext das trägt',
      'Möglichst weit, der 1-Minuten-Chart sucht die eigene Story',
      'Auf den VWAP von vor drei Wochen',
      'Es gibt kein Ziel, Scalps laufen bis zum Abend',
    ],
    e: 'Weiter nur, wenn oberhalb Akzeptanz entsteht. Ohne den Vortags-Kontext ist das P kein Setup.',
  },
  {
    id: 'tvm-96',
    topic: 'praxis',
    q: 'Reversal bei Tom: Was ist hoch, was nicht?',
    o: [
      'Die mathematische Chance ist hoch, die Trefferquote nicht. Stop hinter dem Volumen, Ziel der nächste Volumenberg',
      'Die Trefferquote ist die höchste von allen Setups, das CRV ist egal',
      'Der Stop steht immer über dem absoluten Hoch',
      'Ein Reversal braucht keinen Stop, weil die Mathematik reicht',
    ],
    e: 'Er handelt die Umkehr wegen des CRV, nicht wegen einer schönen Quote. Der Stop liegt an der Liquidität im Profil, nicht am nackten Extrem.',
  },
  {
    id: 'tvm-97',
    topic: 'pbd',
    q: 'Eine schmale Eröffnung, die Liquidität bleibt wie an den Vortagen. Was wird wahrscheinlicher?',
    o: [
      'Eine spätere Trendbewegung. Das liest er an der Eröffnung, Punkt 9',
      'Ein sicherer Balance-Tag, nur weil die Spanne klein ist und sonst nichts zählt',
      'Dass du in der ersten Minute einsteigen musst',
      'Dass das Gap auf jeden Fall schließt',
    ],
    e: 'Punkt 9 prüft Spanne und Liquidität. Passt die Eröffnung nicht zum geplanten Balance-Tag, bleiben die Finger weg.',
  },
  {
    id: 'tvm-98',
    topic: 'risk',
    q: 'Wie viele Setups nutzt er nach eigener Aussage?',
    o: [
      'Vier oder fünf, nicht fünfzig',
      'Mindestens fünfzig, sonst fehlt die Statistik',
      'Genau ein Setup für alle Märkte und alle Typen',
      'So viele, wie Indikatoren auf den Chart passen',
    ],
    e: 'Andere hätten 50. Er gibt Schülern nicht mehr alles auf einmal. Wenige klare Setups, am richtigen Ort.',
  },
  {
    id: 'tvm-99',
    topic: 'praxis',
    q: 'Vor einer großen Entscheidung. Was ist seine Regel?',
    o: [
      'Eine Nacht schlafen, mit der Frau reden, mit einem Freund reden, dann entscheiden',
      'Sofort klicken, solange das Gefühl stark ist',
      'Drei Indikatoren müssen gleichzeitig grün sein',
      'Die Entscheidung auf den nächsten News-Termin legen und die Position offen lassen',
    ],
    e: 'So sagt er es im englischen Interview. Trading ist für ihn ein Beruf am Desk, kein Impuls vom Strand.',
  },
  {
    id: 'tvm-100',
    topic: 'entry',
    q: 'Ist Tom ein Freund der Heatmap?',
    o: [
      'Nein. Er bevorzugt Footprint und Orderbuch. Große Orders im Gleichgewicht werden oft nicht abgeholt',
      'Ja, die Heatmap ist sein einziges Werkzeug',
      'Ja, aber nur zusammen mit einem Order Block als Entry',
      'Er nutzt sie, um Stop-Hunting sichtbar zu machen',
    ],
    e: 'Absorption und Tempo an einem definierten Preis sind ihm mehr wert als eine Karte, die im Gleichgewicht oft nichts holt.',
  },
];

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

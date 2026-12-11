/* Intentios-Kurs — Inhalt fuer modules/intentios.js.

   Zusammengefasst aus dem Whop-Kurs „Intentios Institution“.
   Gamma-Regime, Option Discretion, Modell-Recap und VIX-Modell sind anhand
   der deutschen Transkripte nachgezogen. Asia Modell 2 hängt als it7.3 an,
   it7.2 bleibt die Checkliste. Eigene Anmerkungen stehen als „Anmerkung“.
   Gleiche Auszeichnung wie orderflow-data.js: **fett** und `code`.

   Wichtig: Lektions-IDs ("it2.1") und Quiz-IDs ("it2-1") sind Schluessel im
   gespeicherten Fortschritt (dieselbe Zeile orderflow_progress wie Bootcamp,
   Fabio und Footprint, darum das "it" davor). Nur anhaengen, nie umnummerieren. */

const INTENTIOS_PARTS = [
  {
    id: 1,
    title: 'Einführung und Überblick',
    intro: [],
    lessons: [
      {
        id: 'it1.1',
        title: 'Worum es im Kurs geht',
        blocks: [
          {
            p: 'Der Kurs lehrt ein Intraday-Modell für den **NQ** in der New-York-Session. Es verbindet **Orderflow** (was am Markt gehandelt wird) mit **Optionflow** (wie die Optionshändler absichern müssen).',
          },
          {
            ul: [
              '**Mechanischer Teil:** feste Regeln, die laut Kursersteller den Vorteil liefern.',
              '**Diskretionärer Teil:** Erfahrung soll schlechte Trades verhindern und gute Trades zusätzlich erlauben („aus B+ wird A+“).',
              '**Modellanpassungen:** Ändert sich das Marktumfeld, passt er Chance-Risiko, Level und Werkzeuge an.',
              '**Begleitung:** Ein Discord-Channel, in den du jeden Tag deine Trades schickst. Dazu Trade-Recaps, Weekly Calls am Wochenende und sein Daily Bias.',
            ],
          },
          {
            p: 'Vor dem Kurs empfiehlt er ein YouTube-Video: „Ex-Institutional Trader Exposes Market Maker Secrets“.',
          },
          {
            p: '**Seine Botschaft:** Das Modell ist simpel. Ohne Risikomanagement und Psychologie funktioniert es trotzdem nicht.',
          },
          {
            merk: 'Orderflow und Optionflow gehören zusammen. Einfache Regeln, viel Geduld.',
          },
        ],
      },
      {
        id: 'it1.2',
        title: 'Das Modell auf einen Blick (CLC)',
        blocks: [
          {
            p: '**CLC** heißt Context, Location, Confirmation: Kontext, Ort, Bestätigung. Der Ablauf jeden Tag:',
          },
          {
            flow: [
              '**Kontext** (AMT)',
              '**Ort** (Daily-Bias-Level)',
              '**Bestätigung** (Net Drift + Footprint)',
            ],
          },
          {
            ol: [
              '**Handelstag prüfen:** kein Trade an US-Bankfeiertagen, an Freitagen mit News und bei VIX unter 13.',
              '**VIX lesen:** niedriger VIX = kleinere Ziele (Chance-Risiko 2 bis 3), höherer VIX = größere Ziele (4 bis 5).',
              '**Daily Bias:** rund 4 Level aus Vortag und Vorwoche (Volumenprofil, TPO) und runden QQQ-Leveln („5er-Level“).',
              '**Bei Marktöffnung:** Bestätigen GEX und DEX die Level? Sonst fällt das Level weg.',
              '**Am Level:** VWAP, CVD und SMT als Zusatz-Kontext.',
              '**Net Drift** von QQQ oder SPX muss in Trade-Richtung zeigen. Sonst kein Trade.',
              '**Einstieg im Footprint** auf dem 60-Range-Chart: Absorption, Erschöpfung oder Delta-Flip.',
              '**Risiko:** fix 200 $ beim 50K-Konto, höchstens 2 Trades am Tag.',
            ],
          },
          {
            merk: 'Kontext (AMT), Ort (Daily-Bias-Level), Bestätigung (Net Drift und Footprint). Fehlt eins, kein Trade.',
          },
        ],
      },
    ],
  },
  {
    id: 2,
    title: 'Orderflow-Grundlagen',
    intro: [
      {
        p: 'Dieser Teil liefert den Kontext und die Level. Vieles kennst du aus dem Orderflow-Bootcamp in deiner App.',
      },
    ],
    lessons: [
      {
        id: 'it2.1',
        title: 'Auktionsmarkt-Theorie: Balance und Imbalance',
        blocks: [
          {
            p: 'Der Markt wechselt zwischen zwei Zuständen: **Balance** (Seitwärtsphase) und **Imbalance** (Trend). Deine Aufgabe ist zu erkennen, in welchem Zustand er gerade ist.',
          },
          {
            table: [
              ['Zustand', 'Was du machst'],
              [
                'Balance',
                'Ränder handeln: oben short, unten long, Ziel Mitte (POC) oder andere Seite. **Keinen Ausbruch handeln.**',
              ],
              [
                'Imbalance',
                'Dem Trend folgen. Einstieg im Rücklauf (Retrace) zum alten Rand, wenn der nicht zurückerobert wird.',
              ],
            ],
          },
          {
            p: '**Typischer Ablauf:** Der Preis bricht aus der Balance, kommt zum Value Area Low oder High zurück, schafft es nicht wieder hinein und läuft weiter. Starkes negatives Delta beim Rücklauf bestätigt den Short.',
          },
          {
            merk: 'Erst fragen: Balance oder Imbalance? Danach richtet sich jeder Trade.',
          },
        ],
      },
      {
        id: 'it2.2',
        title: 'Mikrostruktur: passive und aggressive Orders',
        blocks: [
          {
            ul: [
              '**Passive Orders** sind Limit-Orders. Sie liegen im Orderbuch und liefern die Liquidität.',
              '**Aggressive Orders** sind Market-Orders. Nur sie bewegen den Preis, weil sie die Limits „auffressen“.',
            ],
          },
          {
            p: 'Kommen 15 aggressive Käufer und auf dem besten Angebot liegen nur 11 Kontrakte, fressen sie diese Stufe leer und steigen auf die nächste. Fehlen auf einer Stufe Limits, springt der Preis darüber: das ist **Slippage**.',
          },
          {
            p: 'Der Footprint zeigt genau diese Treffer: links verkauft (Bid), rechts gekauft (Ask). Das Volumenprofil ist die Summe aus beiden pro Preis.',
          },
          {
            p: '**Anmerkung:** Im Video heißt es an einer Stelle, aggressive Käufer werden mit passiven *Käufern* gematcht. Richtig ist: mit passiven **Verkäufern**.',
          },
          {
            merk: 'Limits warten, Market-Orders bewegen. Der Footprint zeigt nur, was wirklich gehandelt wurde.',
          },
        ],
      },
      {
        id: 'it2.3',
        title: 'Volumenprofil: seine wichtigsten Level',
        blocks: [
          {
            p: 'Er nutzt vor allem **Value Area High und Low**. Den **POC** meidet er als Einstieg, weil der Preis dort oft hin und her pendelt (Chop). Der POC ist für ihn eher ein Referenzpunkt und ein Ziel.',
          },
          {
            table: [
              ['Profil', 'Wofür'],
              [
                'Vormonat (2. 18 Uhr bis Monatsende 18 Uhr)',
                'grobe Lage: in Balance oder darüber/darunter',
              ],
              ['Vorwoche', 'Hauptlevel für die Woche'],
              ['Vortag (18 bis 18 Uhr)', 'kurzfristiger Kontext und Level für den Tag'],
              ['Range-Profil über eine Balance', 'Level, wenn keine Zeit-Profile passen'],
              ['RTH-Session-Profil', 'nutzt er derzeit nicht'],
            ],
          },
          {
            p: '**Seine besten Tage:** Vormonat, Vorwoche und Vortag zeigen in dieselbe Richtung (Alignment). Zum Beispiel: Value Area Lows aller drei liegen auf einem Preis.',
          },
          {
            p: '**Balance oder Imbalance im Profil:** Value Area High und Low haben die meiste Aussagekraft, wenn das Profil über einer echten Balance liegt. Über einer Trendphase sind es eher Referenzlevel. Je länger eine Balance dauert, desto stärker sind ihre Level.',
          },
          {
            merk: 'VAH und VAL sind die Einstiege, der POC ist das Ziel. Am besten, wenn Monat, Woche und Tag übereinstimmen.',
          },
        ],
      },
      {
        id: 'it2.4',
        title: 'TPO: wann er ihn nutzt',
        blocks: [
          {
            ul: [
              '**Daily TPO:** Single Prints bringen ihm wenig. Er markiert nur Bereiche mit wenig Zeit (Low Volume Nodes), weil der Preis dort schnell durchläuft.',
              '**Weekly TPO:** Weekly Single Prints sind für ihn interessante Level, vor allem wenn sie mit GEX zusammenfallen.',
              '**Gestapelte Level:** Wo POCs oder Value Area Lows mehrerer Tage übereinander liegen, ist ein gutes Ziel.',
              '**Lückenfüller:** Hat das Volumenprofil kein Level in der Nähe (z. B. am Allzeithoch), nimmt er ein TPO-Level und wartet dort auf den Rücklauf.',
            ],
          },
          {
            p: 'TPO- und Volumenprofil-Level unterscheiden sich manchmal. Entscheidend ist, welches Level mit einem Gamma-Level zusammenfällt.',
          },
          {
            merk: 'TPO ist bei ihm Ergänzung, nicht Hauptwerkzeug: Weekly Single Prints und Lücken im Profil.',
          },
        ],
      },
      {
        id: 'it2.5',
        title: 'VWAP: nur Kontext',
        blocks: [
          {
            p: 'Der VWAP ist der volumengewichtete Durchschnittspreis. Die Bänder (1., 2., 3. Standardabweichung) zeigen, wie teuer oder billig der Preis gerade ist.',
          },
          {
            ul: [
              'Er nutzt den **Monats-VWAP** und den **Wochen-VWAP**, selten den Tages-VWAP.',
              'Für ihn ist das **kein Einstiegssignal**, sondern ein Kontextfilter: Wo stehen wir? Ist ein Rücklauf wahrscheinlich?',
              'Ein Band ist keine Linie, sondern eher eine Zone. Darum braucht es eine Bestätigung, z. B. im Footprint.',
              'Unter dem VWAP heißt eher schwach, darüber eher stark. Am VWAP wird oft hin und her gehandelt.',
            ],
          },
          {
            merk: 'Der VWAP sagt dir, wo du bist, nicht wann du einsteigst.',
          },
        ],
      },
      {
        id: 'it2.6',
        title: 'CVD: Aufwand gegen Ergebnis',
        blocks: [
          {
            p: 'Das CVD zählt das Delta fortlaufend zusammen. Er nutzt es fast nur für **Divergenzen**.',
          },
          {
            table: [
              ['Preis', 'CVD', 'Bedeutung'],
              ['steigt', 'steigt', 'aggressive Käufer tragen die Bewegung'],
              ['fällt', 'fällt', 'aggressive Verkäufer tragen die Bewegung'],
              [
                'neues Hoch',
                'kein neues Hoch',
                'Käufer verlieren an Kraft oder werden aufgefangen',
              ],
              [
                'neues Tief',
                'kein neues Tief',
                'Verkäufer verlieren an Kraft oder werden aufgefangen',
              ],
            ],
          },
          {
            p: '**Seine Denkweise:** Wer steckt wie viel Aufwand (Effort) hinein, und wird er dafür belohnt (Reward)? Viel Aufwand ohne Belohnung heißt Absorption. Nachlassender Aufwand am Ende einer Bewegung heißt Erschöpfung.',
          },
          {
            p: 'Er sieht CVD-Divergenzen als „stärkeres SMT“, weil sie echte Daten zeigen. Nur an einem Key Level und passend zum Bias.',
          },
          {
            merk: 'CVD-Divergenz: Aufwand ohne Ergebnis. Nur am Level ernst nehmen.',
          },
        ],
      },
      {
        id: 'it2.7',
        title: 'Intermarket-Analyse (SMT)',
        blocks: [
          {
            ul: [
              'Er vergleicht **NQ und ES**. Den YM lässt er weg, weil er zu oft auseinanderläuft.',
              'Nur auf **Wochen- und Monatsebene**: Holt ein Markt das Vorwochen- oder Vormonatstief und der andere nicht?',
              'Auf dem 1-Minuten-Chart hält er SMT für wertlos. Dort nutzt er das CVD.',
              'SMT gibt nur eine Richtung für die Woche. **Wann** es dreht, sagt es nicht.',
            ],
          },
          {
            p: 'Laut seinen Daten läuft der Preis nach dem Bruch eines Vortageshochs in rund 55 % der Fälle weiter. Darum nutzt er kein Tages-SMT.',
          },
          {
            merk: 'SMT nur auf Woche und Monat, nie allein, immer mit Volumenprofil-Kontext.',
          },
        ],
      },
    ],
  },
  {
    id: 3,
    title: 'Optionflow',
    intro: [
      {
        p: 'Für diesen Teil brauchst du Optionsdaten. Im Kurs nutzt er Quant Data, in den Videos auch gexbot.com und die Options-Level in Deepcharts. Ohne Daten kannst du ihn verstehen, aber nicht umsetzen.',
      },
    ],
    lessons: [
      {
        id: 'it3.1',
        title: 'VIX: der Regime-Filter',
        blocks: [
          {
            p: 'Der VIX misst die erwartete Schwankung aus SPX-Optionen. Er läuft meist **gegenläufig** zum S&P 500 und damit auch zum NQ.',
          },
          {
            table: [
              ['VIX', 'Was er erwartet', 'Was er macht'],
              ['unter 13', 'viel Chop, wenig Bewegung', 'nicht handeln'],
              ['um 15 bis 18', 'normale Tage', 'normal handeln'],
              ['über 20', 'große Bewegungen, schnelle Stops', 'vorsichtiger, schneller reagieren'],
            ],
          },
          {
            ul: [
              'Niedriger VIX: kleinere Ziele (2 bis 3 R), Rückläufe kaufen, Ausbrüche laufen eher weiter.',
              'Höherer VIX: größere Ziele (4 bis 5 R), stärkere Reaktionen an Leveln.',
              '**Divergenz:** Fällt der NQ an ein Level, aber der VIX steigt nicht mehr mit, hält das Level eher.',
            ],
          },
          {
            p: '**Anmerkung:** Die Schwellen sind im Kurs nicht einheitlich. Mal ist es 13, mal 15. Leg dir eine feste Zahl fest.',
          },
          {
            merk: 'Der VIX bestimmt, wie weit du zielst und ob du heute überhaupt handelst.',
          },
        ],
      },
      {
        id: 'it3.2',
        title: 'Greeks: wie Market Maker absichern',
        blocks: [
          {
            p: 'Wer dir eine Option verkauft, ist meist ein **Market Maker (Dealer)**. Er will kein Risiko und sichert darum im Basiswert ab (NQ, QQQ). Dieses Absichern bewegt den Preis mechanisch.',
          },
          {
            table: [
              ['Du machst', 'Der Dealer sichert ab mit'],
              ['Call kaufen', 'NQ kaufen'],
              ['Put kaufen', 'NQ verkaufen'],
              ['Call verkaufen', 'NQ verkaufen'],
              ['Put verkaufen', 'NQ kaufen'],
            ],
          },
          {
            ul: [
              '**Delta:** wie stark sich der Optionspreis pro Punkt im Basiswert bewegt.',
              '**Gamma:** wie schnell sich das Delta ändert. Der wichtigste Greek für ihn.',
              '**Vanna:** Änderung des Deltas, wenn die Volatilität (VIX) sich ändert. Fällt der VIX, müssen Dealer eher kaufen.',
              '**Charm:** Änderung des Deltas durch Zeitablauf. Bei 0DTE erst am Nachmittag wichtig, rund 90 Minuten nach Öffnung fast null.',
            ],
          },
          {
            p: '**Gamma-Regime:** Positives Gamma = Dealer kaufen Dips und verkaufen Hochs, der Markt pendelt. Negatives Gamma = Dealer verstärken Bewegungen, der Markt trendet. Laut den Backtests, die er nennt, ist der Unterschied aber gering. Er nutzt es nur für Breakeven: im positiven Regime später, im negativen früher.',
          },
          {
            p: '**Anmerkung:** Die Erklärung zum positiven Gamma widerspricht sich im Video. Richtig ist: Bei positivem Gamma handeln Dealer **gegen** die Bewegung.',
          },
          {
            merk: 'Dealer sichern ab, nicht spekulieren. Delta und Gamma sind für ihn die wichtigen Greeks.',
          },
        ],
      },
      {
        id: 'it3.3',
        title: 'GEX und DEX anwenden',
        blocks: [
          {
            p: '**GEX** (Gamma Exposure) und **DEX** (Delta Exposure) liefern **keinen Einstieg**, sondern bestätigen Level. Den Einstieg sucht er im Orderflow.',
          },
          {
            ul: [
              '**Grün** = positives Gamma, **Rot** = negatives Gamma. Die Farbe heißt nicht automatisch Unterstützung oder Widerstand.',
              'Positives Gamma unter dem Preis wirkt dämpfend: Dealer kaufen bei fallenden Kursen.',
              'Er sucht Strikes, die **deutlich größer als ihre Nachbarn** sind, keine feste Millionen-Grenze.',
              '**Wie sich ein Strike verändert:** Wächst er, wird er wichtiger. Schrumpft er, wird er eher gebrochen. Das übersehen laut ihm die meisten.',
              'Er schaut auf QQQ, NDX und SPX.',
            ],
          },
          {
            merk: 'Größe im Vergleich zu den Nachbarn und Veränderung über die Zeit. Ein schrumpfender Strike hält selten.',
          },
        ],
      },
      {
        id: 'it3.4',
        title: 'Net Drift: die Pflicht-Bestätigung',
        blocks: [
          {
            p: 'Der Net Drift schätzt, in welche Richtung sich der Absicherungsbedarf der Dealer verschiebt. Bei Quant Data siehst du zwei Linien: **rot = Put-lastig**, **grün = Call-lastig**.',
          },
          {
            ul: [
              'Liegt Rot über Grün, ist der Markt Put-lastig: eher Shorts.',
              'Liegt Grün über Rot, ist er Call-lastig: eher Longs.',
              '**Ohne passenden Net Drift nimmt er keinen Trade.**',
              'Sind beide Werte klein (im Beispiel rund 300.000 statt mehrerer Millionen), ist der Markt flach: Chop. Dann wartet er oder handelt gar nicht.',
              'Am wichtigsten ist ihm der QQQ-Net-Drift. Am besten, wenn QQQ und NDX in dieselbe Richtung zeigen.',
              'Den SPX-Net-Drift sieht man schon vor 15:30 Uhr. Laut ihm folgt bei Call-lastigem SPX vor Öffnung in 60 bis 70 % der Fälle ein Anstieg zur Öffnung.',
            ],
          },
          {
            p: '**Anmerkung:** Er nutzt den Net Drift erst seit 2 bis 3 Monaten. Das ist eine kurze Erfahrung für eine Pflicht-Regel.',
          },
          {
            merk: 'Kein passender Net Drift, kein Trade. Flacher Net Drift heißt Chop, also zuschauen.',
          },
        ],
      },
      {
        id: 'it3.5',
        title: '0DTE: warum nur Tagesoptionen',
        blocks: [
          {
            p: '0DTE heißt „0 days to expiration“: Optionen, die am selben Tag verfallen. Er schaut nur auf diese.',
          },
          {
            ul: [
              'Nahe am Strike und kurz vor Verfall ist Gamma am größten. Darum ändert sich der Absicherungsbedarf innerhalb einer Session stark.',
              'Für Intraday-Handel sind Optionen, die in einem Monat verfallen, kaum relevant.',
              'Die Level von Quant Data sind **nicht fest**. Sie ändern sich während der Session. Darum beobachtet er sie laufend.',
            ],
          },
          {
            merk: 'Optionflow gibt den Kontext, die Preisstruktur den Ort, der Orderflow die Bestätigung.',
          },
        ],
      },
      {
        id: 'it3.6',
        title: 'Gamma-Regime: nur zusammen mit der Liquidität',
        blocks: [
          {
            p: 'Ob Long- oder Short-Gamma macht keinen riesigen Unterschied. Seine Folie sagt es direkt: **„Positive/Negative Gamma Regime → keine Aussagekraft“**. Entscheidend ist die Liquidität: wie viele große Strikes über und unter dem Preis liegen. Das ist Deep Liquidity gegen Thin Liquidity.',
          },
          {
            table: [
              ['', 'Deep Liquidity', 'Thin Liquidity'],
              [
                '**Long Gamma** (über Zero Gamma)',
                'stärkere Absorption, Mean Reversion, engere Ranges, mehr Chop',
                'weiter Mean Reversion, aber schnelle Sprünge bleiben möglich',
              ],
              [
                '**Short Gamma** (unter Zero Gamma)',
                'Trend, aber Moves werden an den großen Strikes eher absorbiert',
                'beschleunigte Dumps und Gaps, kaum Absorption',
              ],
            ],
          },
          {
            ul: [
              '**Long Gamma + tief:** Market-Maker müssen gegen den Move hedgen. Viel Größe um den Preis bremst, die Range bleibt eng.',
              '**Long Gamma + dünn:** Die Rückkehr zur Mitte bleibt die Idee, ein Sprung kann trotzdem schnell kommen.',
              '**Short Gamma + tief:** Der Trend wird verstärkt, die großen Strikes zwingen aber ständig zum Nachhedgen. Bewegungen werden eher aufgefangen.',
              '**Short Gamma + dünn:** Die gefährlichste Mischung. Beispiel aus dem Video: QQQ von 640 nach 630, straight nach unten, mit Gaps.',
            ],
          },
          {
            p: 'Das Regime liest er am **SPX**. Dort hat es für ihn mehr Aussagekraft, und die CBOE-Daten sind genauer. Die Strikes für den NQ schaut er trotzdem am **QQQ**. Ein SPX-Level, das mit einem QQQ-Level zusammenfällt, wiegt mehr als das Regime allein.',
          },
          {
            p: 'Break-even folgt derselben Logik: im positiven Gamma-Regime kommt der Trade langsamer auf Break-even, im negativen schneller.',
          },
          {
            merk: 'Gamma-Regime immer zusammen mit der Liquidität lesen. Short Gamma plus dünne Liquidität ist die gefährlichste Mischung.',
          },
        ],
      },
      {
        id: 'it3.7',
        title: 'Option Discretion: der Bias aus den Optionsdaten',
        blocks: [
          {
            p: 'Vor der Session kommt die Grundidee aus dem **Volumenprofil**: Value Area von Vortag und Vorwoche, Akzeptanz oder Ablehnung an den Key Levels. Die Optionen kommen danach. Nicht umgekehrt, und nicht nur ein einziges Gamma-Level.',
          },
          {
            flow: ['Volumenprofil', 'Größter Strike', 'Gamma Flip', 'Regime + Liquidität', 'VIX'],
          },
          {
            ol: [
              '**Größter Strike:** Wo liegt er, und wo liegen die größten Strikes drumherum? Der größte wirkt oft wie ein Magnet.',
              '**Gamma Flip / Zero Gamma:** Ein Flip, der angetippt und respektiert wird, hat eine positive Erwartung in diese Richtung.',
              '**Regime zusammen mit der Liquidität:** Positiv oder negativ sagt allein wenig. Die Frage ist, wie wahrscheinlich ein Wechsel ist und wohin es von dort weitergeht.',
              '**VIX als vierter Schritt:** Passt die Volatilität dazu? Beispiel aus dem Video: der VIX läuft an 30 und wird abgewiesen, dann steigt der NQ.',
            ],
          },
          {
            p: 'Er geht das am **SPX** durch, weil die CBOE-Daten genauer sind als die QQQ-Daten. QQQ bleibt die zweite Ansicht und die Strikes für den NQ. Ein respektiertes SPX-Level plus Volumenprofil plus Orderflow ist die Discretion, kein einzelnes Signal.',
          },
          {
            p: 'Discretion trainiert er abends: den Tag durchgehen, wer wo warum reagiert hat. Das steht in keiner Checkliste. So wird aus einem B+-Setup ein A oder A+, und ein schlechter Trade fällt weg.',
          },
          {
            p: '**Anmerkung:** Prüf in deinem Deepcharts, ob Call Wall, Put Wall und die Gamma-Level im Abo liegen. Einen Teil der Optionsdaten hast du dann auch ohne Quant Data.',
          },
          {
            merk: 'Erst das Volumenprofil. Dann größter Strike, Gamma Flip, Regime mit Liquidität, und der VIX als vierter Schritt.',
          },
        ],
      },
    ],
  },
  {
    id: 4,
    title: 'Einstieg im Footprint',
    intro: [
      {
        p: 'Der Footprint ist bei ihm nur die Bestätigung am Level. Ohne Level und Kontext steigt er nicht ein. Die abgeschlossene Auktion kommt im Kurs nicht vor, die lernst du in der Footprint-Schule.',
      },
    ],
    lessons: [
      {
        id: 'it4.1',
        title: 'Einstellungen: Bid x Ask auf 60 Range',
        blocks: [
          {
            ul: [
              '**Bid x Ask-Footprint**, dazu das Delta pro Kerze darunter.',
              '**60-Range-Kerzen** statt Zeitkerzen: Jede Kerze entsteht nach einer festen Preisbewegung. So sind Kerzen in schnellen und ruhigen Phasen vergleichbar.',
              'Zeitkerzen haben den Nachteil, dass eine 5-Minuten-Kerze zur Öffnung viel mehr Volumen hat als am Nachmittag.',
              'Ungleichgewichte (300 %) markiert er mit einem Indikator in Deepcharts, damit er sie auch herausgezoomt sieht.',
            ],
          },
          {
            merk: 'Bid x Ask, 60 Range, Delta pro Kerze, Ungleichgewichte markiert.',
          },
        ],
      },
      {
        id: 'it4.2',
        title: 'Ungleichgewichte als Zone und Stop',
        blocks: [
          {
            p: 'Ungleichgewichte vergleicht er schräg (diagonal). Er nutzt sie nicht als Einstieg, sondern als **Zone**:',
          },
          {
            ul: [
              'Kommt der Preis zu einem Ungleichgewicht zurück, reagiert er dort oft.',
              'Der **Stop** kommt hinter das Ungleichgewicht, weil die Zone halten sollte.',
              'Ein Einstieg im Rücklauf zur Zone ist möglich, ist ihm aber meist zu spät.',
              'Jedes Ungleichgewicht blind zu handeln bringt laut ihm keinen Vorteil.',
            ],
          },
          {
            merk: 'Ungleichgewichte zeigen, wo der Stop sicher liegt. Ein Einstieg allein sind sie nicht.',
          },
        ],
      },
      {
        id: 'it4.3',
        title: 'Absorption und Erschöpfung',
        blocks: [
          {
            table: [
              ['', 'Absorption', 'Erschöpfung'],
              [
                'Was passiert',
                'Viele aggressive Orders, kein Preisfortschritt',
                'Die aggressive Seite hört einfach auf',
              ],
              [
                'Im Footprint',
                'große Zahlen am Rand, Kerze schließt dagegen',
                'Delta wird Kerze für Kerze kleiner, dann kommt Gegen-Delta',
              ],
              [
                'Folge',
                'gefangene Trader, deren Stops die Gegenbewegung antreiben',
                'Gegenseite baut langsam Position auf',
              ],
            ],
          },
          {
            fp: {
              top: 21506,
              rows: [
                [14, 113],
                [28, 76],
                [52, 61],
                [66, 48],
                [71, 40],
              ],
              mark: [
                [0, 'a'],
                [1, 'a'],
              ],
              notes: { 0: 'viele Käufe oben …', 1: '… aber kein höherer Preis' },
            },
            cap: 'Absorption am Hoch: Die Käufer stecken 189 Kontrakte in die zwei obersten Preise, trotzdem schließt die Kerze bärisch.',
          },
          {
            p: '**Beispiel Absorption:** Oben stehen 113 und 76 Käufe, die Kerze hat positives Delta, schließt aber bärisch. Die Käufer sind gefangen. Fällt der Preis, werden ihre Stops zu Verkäufen und treiben ihn weiter.',
          },
          {
            p: '**Beispiel Erschöpfung:** Delta minus 155, minus 87, minus 72, minus 55. Die Verkäufer werden schwächer, danach kommt positives Delta.',
          },
          {
            p: '**Wer hat die Kontrolle?** Er vergleicht, wie viel Delta eine Seite für wie viel Bewegung braucht. Braucht eine Seite immer mehr Aufwand für immer weniger Bewegung, verliert sie die Kontrolle.',
          },
          {
            merk: 'Absorption: da hält jemand dagegen. Erschöpfung: da kommt keiner mehr. Beides nur am Level.',
          },
        ],
      },
      {
        id: 'it4.4',
        title: 'Der Delta-Flip als Einstieg',
        blocks: [
          {
            p: 'Der Delta-Flip ist sein Einstiegssignal, wenn Absorption oder Erschöpfung fehlen. Ablauf für einen **Short**:',
          },
          {
            flow: [
              'Viel −Delta am Level',
              'Rücklauf mit +Delta',
              'Bärische Kerze, rund 100+ −Delta',
              'Short, Stop hinter Ungleichgewicht',
            ],
          },
          {
            ol: [
              'Am Level kommt plötzlich viel negatives Delta: Verkäufer steigen ein.',
              'Es folgt ein Rücklauf nach oben mit positivem Delta.',
              'Einstieg erst bei einer **bärisch schließenden Kerze mit viel negativem Delta** (er nennt rund 100 oder mehr auf 60 Range).',
              'Stop über das Ungleichgewicht, Ziel das nächste Tief oder Level.',
            ],
          },
          {
            p: '**Wichtige Regel:** Nie in einer Kerze gegen die Trade-Richtung einsteigen. Short nur auf einer bärischen Kerze, Long nur auf einer bullischen Kerze.',
          },
          {
            p: '**Nachteil:** Der Delta-Flip kommt spät. Liegt der Preis schon tief im Discount, nimmt er den Short nicht mehr.',
          },
          {
            merk: 'Delta-Flip: Gegen-Delta, Rücklauf, dann eine starke Kerze in Trade-Richtung. Erst dann rein.',
          },
        ],
      },
      {
        id: 'it4.5',
        title: 'Häufige Fehler im Footprint',
        blocks: [
          {
            ul: [
              '**Große Zahlen = Institution?** Nein. Das können auch viele Kleinanleger sein, und auch Institutionen verlieren Trades.',
              '**Ungleichgewichte mechanisch handeln** bringt laut Statistik keinen Vorteil.',
              '**Ohne Location einsteigen:** Mitten in der Range hat der Footprint kaum Aussagekraft. Es muss ein Gamma-Level, VAH, VAL oder POC sein.',
              '**Einzelne Preise überbewerten:** Entscheidend ist das Bild aus mehreren Kerzen.',
            ],
          },
          {
            merk: 'Der Footprint bestätigt nur. Ohne Level ist jedes Muster Rauschen.',
          },
        ],
      },
    ],
  },
  {
    id: 5,
    title: 'Das Modell',
    intro: [],
    lessons: [
      {
        id: 'it5.1',
        title: 'Daily Bias: die Level für den Tag',
        blocks: [
          {
            p: 'Vor Öffnung (gegen 15 Uhr Wiener Zeit) erstellt er rund **4 Level**. Mehr Level heißt für ihn: mehr Geduld, weniger Angst, etwas zu verpassen.',
          },
          {
            ol: [
              'Wo steht der QQQ gerade?',
              'In Deepcharts das **Vortages-** und das **Vorwochen-Volumenprofil** einzeichnen. Liegt eine Range daneben, auch ein Range-Profil.',
              'Die nahen **Value Area Highs und Lows** notieren, dazu TPO-Level.',
              'Die **runden 5er-Level** im QQQ (z. B. 750, 755, 760) dazunehmen. Laut ihm haben sie das meiste GEX oder DEX.',
              'Level, die zu weit weg sind, streicht er.',
            ],
          },
          {
            p: '**Bei Öffnung:** Bestätigt GEX oder DEX ein Level, wird es interessant. Wenn nicht, fällt es weg. Er setzt **keine Limit-Orders** an Leveln. Er wartet, bis der Preis kommt, und schaut im Orderflow, was passiert.',
          },
          {
            p: 'Am Level nimmt er entweder die Fortsetzung oder die Umkehr. Ist bis rund 17 Uhr (Wiener Zeit) kein Level interessant, hört er auf. Am liebsten ist er um 16:30 Uhr fertig.',
          },
          {
            p: '**Anmerkung:** Dass runde Strikes das meiste Open Interest haben, ist bekannt und kein Geheimnis.',
          },
          {
            merk: 'Level vorher festlegen, bei Öffnung bestätigen lassen, dann nur noch warten.',
          },
        ],
      },
      {
        id: 'it5.2',
        title: 'Modell-Zusammenfassung',
        blocks: [
          {
            flow: [
              'No-Trading-Day?',
              'VIX',
              'Daily Bias',
              'GEX/DEX',
              'VWAP · CVD · SMT',
              'Net Drift',
              'Footprint',
              'Einstieg',
            ],
          },
          {
            ol: [
              '**No-Trading-Day?** Wenn ja, Pause.',
              '**VIX:** Wie viel Bewegung ist drin? Danach richten sich die Ziele.',
              '**Daily Bias** mit Key Levels auf dem Chart.',
              '**Bei Öffnung:** Passen die Level zu GEX oder DEX?',
              '**Am Level:** VWAP, CVD, SMT prüfen. Sprechen sie dagegen, ist das Setup schwächer, aber nicht verboten.',
              '**Net Drift** (QQQ oder SPX) muss passen. Sonst kein Trade.',
              '**Footprint:** Absorption, Erschöpfung oder Delta-Flip.',
              '**Einstieg und Risikomanagement.**',
            ],
          },
          {
            p: 'Als Ergebnis nennt er „die letzten eineinhalb Monate nur grüne Wochen“.',
          },
          {
            merk: 'CLC: Kontext, Ort, Bestätigung. In dieser Reihenfolge, jeden Tag.',
          },
        ],
      },
      {
        id: 'it5.3',
        title: 'Modell-Recap: ein Beispieltag',
        blocks: [
          {
            p: 'Im Recap geht er einen Tag als **Context, Location, Confirmation** durch. Zwölf Stunden Akkumulation ab 20 Uhr sind Kontext: Der Preis kann aus der Zone ausbrechen oder nicht. Der Trade wartet auf das bestätigte Level, nicht auf die Akkumulation selbst.',
          },
          {
            ol: [
              '**Nur die Top 2–3 Strikes zählen.** Den achtgrößten will er nicht sehen, auch der viertgrößte ist ihm egal. Die Größe gilt relativ zu den Nachbar-Strikes, nicht ab einer festen Millionenzahl.',
              '**Schrumpfen streicht den Strike.** Wächst er oder bleibt er groß, bleibt er interessant. Wird er kleiner, ist er eher ein Bruch als ein Level.',
              'Was nicht im Daily Bias steht und nicht zu diesen Strikes gehört, handelt er nicht. Im Recap fällt 695 weg, weil es nicht bestätigt wird. 696 ist leer. Er wartet auf 698 nahe am POC, weil 700 als größter Strike zieht.',
              '**Nach Chop ist der Net Drift tot.** Das Open Interest verschiebt sich in der Session, danach liefert der Drift zu viele Fehlsignale.',
              'Der VIX ist mean-reverting und nur die Bestätigung neben den Strikes, nicht der Grund für den Trade.',
            ],
          },
          {
            p: 'Der Ablauf bleibt derselbe: Level aus dem Daily Bias, nur die größten Strikes dazu, dann Orderflow. War er mit dem Tag fertig, lässt er den nächsten Trade liegen. Verpassen ist erlaubt.',
          },
          {
            merk: 'Nur die Top 2–3 Strikes, und sie dürfen nicht schrumpfen. Nach Chop gilt der Net Drift nicht mehr.',
          },
        ],
      },
      {
        id: 'it5.4',
        title: 'Das VIX-Modell',
        blocks: [
          {
            p: 'Das VIX-Modell ist ein **Bestätigungs-Layer**. Den Bias liefern immer SPX- und QQQ-Level. **Nie die VIX-Level.** Der VIX muss nur dazu passen. Er ist selbst mean-reverting, also nie ein 100-Prozent-Bias und nie der Grund, einen Trade zu nehmen.',
          },
          {
            flow: ['Bias aus SPX/QQQ', 'VIX-Level passt nur', 'Orderflow'],
          },
          {
            p: 'VIX und NQ laufen gegenläufig. Die Key-Level kommen aus dem VIX-GEX, zum Beispiel 20, 21, 22/23, 25 und 27. Bricht der VIX so ein Level, kann das den NQ-Move anfachen. Hält der VIX 27 in dem Moment, in dem ein wichtiges SPX-Level hält, ist das Alignment. Bricht der VIX 25, während der QQQ ein Level verliert, läuft der Move oft weiter.',
          },
          {
            p: 'Drei Arten, den Layer zu benutzen:',
          },
          {
            ol: [
              'Am QQQ-Level warten, bis der VIX sein Level bricht, dann mit Orderflow rein.',
              'Der VIX hat früher am eigenen Level schon reagiert. Das ist Zusatzvertrauen, kein Einstieg für sich.',
              'Früher rein, in Erwartung des VIX-Bruchs. Das bleibt Discretion und braucht den Bias aus SPX oder QQQ.',
            ],
          },
          {
            p: 'Steht der VIX um 30, plant er generell **größere Stops**. Ein Bruch eines VIX-Levels allein reicht nicht. Erst die Reaktion am SPX- oder QQQ-Level, dann der Orderflow.',
          },
          {
            table: [
              ['Was es bringt', 'Was es kostet'],
              ['höhere Trefferquote, mehr Übersicht', 'kleineres Chance-Risiko'],
              ['mehr Sicherheit, anfängerfreundlicher', 'Chop an den größten Strikes'],
              ['gut für spätere Einstiege und Continuations', 'kein eigener Bias'],
            ],
          },
          {
            merk: 'Der VIX bestätigt den Bias aus SPX und QQQ. Er liefert ihn niemals selbst.',
          },
        ],
      },
    ],
  },
  {
    id: 6,
    title: 'Risiko und Disziplin',
    intro: [],
    lessons: [
      {
        id: 'it6.1',
        title: 'Risikomanagement',
        blocks: [
          {
            table: [
              ['Phase', 'Was du machst'],
              [
                'Stage 1: Lernen',
                'Mit Micros rund 50 $ pro Trade riskieren, 2 bis 4 Wochen, alles ins Journal. Ziel ist Erfahrung, nicht das Bestehen.',
              ],
              [
                'Stage 2: Umsetzen',
                'Fix 200 $ pro Trade beim 50K-Konto (2.000 $ Drawdown = 10 Verlust-Trades). Beim 25K-Konto 100 $.',
              ],
            ],
          },
          {
            ul: [
              '**Höchstens 2 Trades am Tag.** Schluss nach einem Gewinn oder nach 2 Verlusten.',
              'Nach einem Verlust und einem Breakeven ist ein dritter Trade bei einem sehr guten Setup die Ausnahme.',
              'Bei durchschnittlich 3 R braucht ein 50K-Konto rund 5 Gewinner zum Bestehen.',
              'Nur Konten mit Drawdown am Tagesende (End of Day).',
              'Er rät davon ab, Konten mit vollem Risiko durchzuprügeln: Dann weißt du nicht, ob es Können oder Glück war.',
            ],
          },
          {
            p: '**Anmerkung:** Zwei Sätze aus diesem Video sind Warnzeichen: „Auf Prop-Firmen braucht ihr grundlegend kein profitables System“ und „40 Verluste am Stück wird nicht passieren“. Rechne immer mit Pechsträhnen.',
          },
          {
            merk: 'Gleiches Risiko pro Trade, höchstens 2 Trades, nach einem Gewinner Schluss.',
          },
        ],
      },
      {
        id: 'it6.2',
        title: 'No-Trading-Days',
        blocks: [
          {
            table: [
              ['Tag', 'Warum nicht handeln'],
              ['US-Bankfeiertage', 'viel Chop, keine saubere Bewegung'],
              ['Freitage mit News', 'viel Chop, unnötige Stops, schlechtes Gefühl ins Wochenende'],
              ['VIX unter 13', 'zu wenig Bewegung'],
            ],
          },
          {
            p: 'Er sieht Trading als Geschäft: An Tagen mit wenig Kundschaft macht ein Marktstand auch nicht auf. Die freie Zeit nutzt er zum Lernen oder für Freunde.',
          },
          {
            merk: 'Schlechte Tage auslassen ist Teil des Vorteils.',
          },
        ],
      },
    ],
  },
  {
    id: 7,
    title: 'Einordnung und Checkliste',
    intro: [],
    lessons: [
      {
        id: 'it7.1',
        title: 'Was gut ist und was fehlt',
        blocks: [
          {
            p: '**Gut:**',
          },
          {
            ul: [
              'Klarer, einfacher Ablauf mit wenigen Leveln und viel Warten.',
              'No-Trading-Days und Tageslimit passen gut zu einem Prop-Konto.',
              'Ehrliche Aussagen: Footprint nur als Bestätigung, Ungleichgewichte allein ohne Vorteil, Gamma-Regime mit wenig Einfluss, SMT nicht im Minuten-Chart.',
            ],
          },
          {
            p: '**Kritisch:**',
          },
          {
            ul: [
              'Keine gezeigten Statistiken. Erfolgsbilanz rund 6 Wochen, Net Drift seit 2 bis 3 Monaten.',
              'Das Modell ändert sich mit dem „Marktregime“ und hat viel Bauchgefühl. Schwer zu testen.',
              'Ohne Quant Data fehlt die Pflicht-Bestätigung (Net Drift).',
              'Kleine Fachfehler (Mikrostruktur, positives Gamma) und widersprüchliche VIX-Schwellen.',
              'Die abgeschlossene Auktion fehlt im Footprint-Teil.',
              'Trade-Recaps, Weekly Calls und Daily Bias laufen über den Discord und sind hier nicht enthalten.',
            ],
          },
          {
            p: '**Vorschlag:** Teste zuerst, was ohne Quant Data geht: Daily-Bias-Level plus Footprint-Einstieg auf 60R mit festen Regeln, in deinen 100 Trades. Frag im Discord nach Backtest-Zahlen: Trefferquote, durchschnittliches Chance-Risiko, Anzahl der Trades.',
          },
          {
            merk: 'Gutes Gerüst, kein bewiesenes System. Erst testen, dann vertrauen.',
          },
        ],
      },
      {
        id: 'it7.2',
        title: 'Checkliste vor jedem Trade',
        blocks: [
          {
            ol: [
              'Kein Bankfeiertag, kein News-Freitag, VIX über 13?',
              'Net Drift nicht flach und in Trade-Richtung? Nach Chop in der Session gilt er nicht mehr.',
              'Ziel an den VIX angepasst (2 bis 3 R unter 15, 4 bis 5 R über 20)?',
              'Daily Bias mit rund 4 Leveln vor 15:30 Uhr notiert?',
              'Level nur bestätigt, wenn es zu den Top 2–3 Strikes gehört und der Strike nicht schrumpft?',
              'Balance oder Imbalance: passt die Richtung zur AMT-Logik?',
              'VWAP, CVD, SMT geprüft (Zusatz, kein Muss)?',
              'Footprint-Signal am Level: Absorption, Erschöpfung oder Delta-Flip mit Kerze in Trade-Richtung?',
              'Stop hinter dem Ungleichgewicht, Risiko fix?',
              'Höchstens 2 Trades, Schluss nach 1 Gewinner oder 2 Verlierern?',
              'Spätestens um 17:00 Uhr vom Chart?',
            ],
          },
          {
            merk: 'Ein Nein, kein Trade. Nach einem Gewinner ist der Tag zu.',
          },
        ],
      },
      {
        id: 'it7.3',
        title: 'Asia Modell 2: erst den Sweep',
        blocks: [
          {
            p: 'Das Asia-Modell nutzt nur das Volumenprofil, keine Optionslevel. 0DTE-GEX wird erst in New York relevant. Zwei Profile: der Vortag (18:00 bis 16:55 New Yorker Zeit) und die RTH-Session. Vortages-Level wiegen mehr. Außerhalb der Value Area ist Chop, also kein Trade.',
          },
          {
            p: 'Nach einem Sweep des Hochs geht es öfter weiter als zurück. Ein Reverse direkt am Hoch hat keine Edge. Über dem Hoch liegt Liquidität, in Asia gut sichtbar auf Heatmap oder Bookmap.',
          },
          {
            ol: [
              'Für einen Short erst warten, bis das Hoch genommen ist.',
              'Dann Absorption und die Rückkehr unter das VAH. Stop über das Hoch.',
              'Fällt das VAH mit dem Vortageshoch zusammen: kein Trade, oder erst mit deutlich mehr Bestätigung.',
              'Verpasste Trades sind in Ordnung. Es gibt keine Strategie, bei der du keinen Trade verpasst.',
            ],
          },
          {
            merk: 'Erst den Sweep des Hochs abwarten. Liegt das VAH auf dem Vortageshoch, bleib draußen.',
          },
        ],
      },
    ],
  },
];

const INTENTIOS_QUIZ = {
  2: [
    {
      id: 'it2-1',
      q: 'Der Markt ist in einer Balance. Was willst du laut Kurs handeln?',
      o: [
        'Die Ränder: oben short, unten long',
        'Den Ausbruch aus der Balance',
        'Jeden Kontakt mit dem POC',
        'Gar nichts, Balance ist untradebar',
      ],
      e: 'In der Balance handelt er die Ränder zur Mitte oder Gegenseite. Ausbrüche aus einer Balance nimmt er bewusst nicht.',
    },
    {
      id: 'it2-2',
      q: 'Warum steigt er nicht gern am POC ein?',
      o: [
        'Weil der Preis dort oft hin und her pendelt (Chop)',
        'Weil der POC nie erreicht wird',
        'Weil der POC nur im Wochenprofil existiert',
        'Weil dort kein Volumen ist',
      ],
      e: 'Am POC ist viel Volumen und viel Akzeptanz, darum wird dort oft gechoppt. Er nutzt ihn eher als Referenz und Ziel.',
    },
    {
      id: 'it2-3',
      q: 'Welche Tage handelt er am liebsten?',
      o: [
        'Wenn Vormonats-, Vorwochen- und Vortagesprofil zusammenpassen',
        'Wenn der VIX unter 13 liegt',
        'Freitage mit Arbeitsmarktdaten',
        'Tage mit einem RTH-Profil',
      ],
      e: 'Stimmen Monat, Woche und Tag überein (Alignment), hat er seine besten Trades und die wenigsten Verluste.',
    },
    {
      id: 'it2-4',
      q: 'Wofür nutzt er den VWAP?',
      o: [
        'Als Kontextfilter: Wo stehen wir gerade?',
        'Als festes Einstiegssignal am 2. Band',
        'Als Stop-Level für jeden Trade',
        'Gar nicht',
      ],
      e: 'Der VWAP ist für ihn eine Zone und ein Kontext, kein Einstieg. Bestätigt wird im Footprint.',
    },
    {
      id: 'it2-5',
      q: 'Der Preis macht ein neues Hoch, das CVD nicht. Was heißt das nach seiner Logik?',
      o: [
        'Viel Aufwand der Käufer, aber kein Ergebnis: mögliche Umkehr am Level',
        'Starker Aufwärtstrend, sofort long',
        'Das CVD ist fehlerhaft',
        'Nichts, CVD ist nur Deko',
      ],
      e: 'Eine CVD-Divergenz zeigt Aufwand ohne Belohnung. Nur am Key Level und passend zum Bias ist sie ein Argument.',
    },
    {
      id: 'it2-6',
      q: 'Auf welchen Zeitebenen nutzt er SMT zwischen NQ und ES?',
      o: [
        'Nur auf Wochen- und Monatsebene',
        'Vor allem im 1-Minuten-Chart',
        'Nur auf Tagesebene',
        'Auf allen Zeitebenen gleich',
      ],
      e: 'Im Minuten-Chart hält er SMT für wertlos. Auf Woche und Monat gibt es eine Richtung, aber keinen Zeitpunkt.',
    },
  ],
  3: [
    {
      id: 'it3-1',
      q: 'Der VIX steht bei 12. Was macht er laut No-Trading-Regel?',
      o: [
        'Er handelt nicht',
        'Er handelt mit 5 R Ziel',
        'Er handelt nur Ausbrüche',
        'Er verdoppelt das Risiko',
      ],
      e: 'Unter 13 erwartet er viel Chop und wenig Bewegung. An solchen Tagen handelt er nicht.',
    },
    {
      id: 'it3-2',
      q: 'Du kaufst einen Put. Wie sichert der Dealer ab?',
      o: ['Er verkauft NQ', 'Er kauft NQ', 'Er kauft weitere Puts', 'Gar nicht'],
      e: 'Der Dealer ist nach deinem Kauf short Put, also long Delta. Um neutral zu bleiben, verkauft er den Basiswert.',
    },
    {
      id: 'it3-3',
      q: 'Was ist bei GEX laut Kurs besonders wichtig, das viele übersehen?',
      o: [
        'Wie sich ein Strike über die Zeit verändert',
        'Nur die absolut größte Zahl',
        'Die Farbe allein',
        'Strikes von Optionen mit Monatsverfall',
      ],
      e: 'Wächst ein Strike, wird er wichtiger. Schrumpft er, wird er eher gebrochen.',
    },
    {
      id: 'it3-4',
      q: 'Du willst long, der QQQ-Net-Drift ist Put-lastig. Was sagt das Modell?',
      o: ['Kein Trade', 'Long mit halbem Risiko', 'Long, der Net Drift ist egal', 'Sofort short'],
      e: 'Der Net Drift muss zur Richtung passen. Passt er nicht, nimmt er keinen Trade.',
    },
    {
      id: 'it3-5',
      q: 'Beide Net-Drift-Linien liegen bei rund 300.000 statt mehreren Millionen. Was heißt das?',
      o: [
        'Der Markt ist flach: Chop, lieber warten',
        'Ein starker Trend steht bevor',
        'Die Daten sind kaputt',
        'Ein perfekter Tag für Ausbrüche',
      ],
      e: 'Kleine Werte heißen wenig Druck. Er wartet dann, bis es mehr wird, oder handelt den Tag nicht.',
    },
    {
      id: 'it3-6',
      q: 'Warum schaut er nur auf 0DTE-Optionen?',
      o: [
        'Weil ihr Gamma kurz vor Verfall am größten ist und das Absichern intraday stark ändert',
        'Weil sie die billigsten Optionen sind',
        'Weil Monatsoptionen nicht angezeigt werden',
        'Weil 0DTE immer Long-Signale gibt',
      ],
      e: 'Nahe am Strike und kurz vor Verfall ändert sich das Delta schnell. Das bewegt den NQ innerhalb der Session.',
    },
    {
      id: 'it3-7',
      q: 'Welche Mischung ist laut seiner Folie am gefährlichsten?',
      o: [
        'Short Gamma mit dünner Liquidität',
        'Long Gamma mit tiefer Liquidität',
        'Long Gamma mit dünner Liquidität',
        'Short Gamma mit tiefer Liquidität',
      ],
      e: 'Trends werden verstärkt und kaum aufgefangen: größte Instabilität, Lücken, schnelle Bewegungen.',
    },
    {
      id: 'it3-8',
      q: 'Was sagt das Gamma-Regime allein laut seiner Folie aus?',
      o: [
        'Nichts, erst zusammen mit der Liquidität',
        'Immer die Tagesrichtung',
        'Wann du einsteigen musst',
        'Wie hoch der VIX wird',
      ],
      e: '„Positive/Negative Gamma Regime → keine Aussagekraft“. Erst die Liquidität macht daraus ein Bild.',
    },
    {
      id: 'it3-9',
      q: 'Wo liest er das Gamma-Regime, und wo die Strikes für den NQ?',
      o: [
        'Regime am SPX, Strikes trotzdem am QQQ',
        'Beides nur am VIX',
        'Regime am QQQ, Strikes am VIX',
        'Nur im Footprint, Optionen egal',
      ],
      e: 'Das Regime hat am SPX mehr Aussagekraft. Die Strikes, die den NQ führen, schaut er am QQQ.',
    },
  ],
  4: [
    {
      id: 'it4-1',
      q: 'Welchen Chart nutzt er für den Footprint?',
      o: ['60 Range', '1 Minute', '15 Minuten', 'Tick-Chart mit 1.000 Ticks'],
      e: 'Range-Kerzen entstehen nach fester Preisbewegung und sind darum zwischen schnellen und ruhigen Phasen vergleichbar.',
    },
    {
      id: 'it4-2',
      q: 'Wofür nutzt er Ungleichgewichte vor allem?',
      o: [
        'Als Zone, hinter die der Stop kommt',
        'Als sofortigen Einstieg',
        'Als Gewinnziel',
        'Er ignoriert sie',
      ],
      e: 'Ungleichgewichte sollen halten. Darum liegt der Stop dahinter. Blind gehandelt bringen sie laut ihm keinen Vorteil.',
    },
    {
      id: 'it4-3',
      q: 'Oben im Footprint stehen viele Käufe, die Kerze hat positives Delta, schließt aber bärisch. Was ist das?',
      o: [
        'Absorption: Käufer sind gefangen',
        'Erschöpfung der Verkäufer',
        'Ein Kauf-Signal',
        'Ein Delta-Flip nach oben',
      ],
      e: 'Viel Aufwand ohne Fortschritt. Fällt der Preis, werden die Stops der Käufer zu Verkäufen.',
    },
    {
      id: 'it4-4',
      q: 'Delta-Flip für einen Short: Auf welcher Kerze steigst du ein?',
      o: [
        'Auf einer bärisch schließenden Kerze mit viel negativem Delta',
        'Auf der ersten bullischen Kerze im Rücklauf',
        'Auf irgendeiner Kerze, Hauptsache am Level',
        'Auf einer Kerze mit Delta nahe null',
      ],
      e: 'Nie gegen die Trade-Richtung einsteigen. Für einen Short braucht es eine bärische Kerze mit starkem negativem Delta, er nennt rund 100+.',
    },
    {
      id: 'it4-5',
      q: 'Im Footprint taucht eine Order mit 500 Kontrakten auf. Was sagt er dazu?',
      o: [
        'Das muss keine Institution sein, allein sagt es wenig',
        'Das ist immer eine Institution, sofort folgen',
        'Das ist ein Datenfehler',
        'Gegen diese Order handeln',
      ],
      e: 'Große Zahlen können auch viele Kleinanleger sein, und Institutionen verlieren auch Trades.',
    },
  ],
  5: [
    {
      id: 'it5-1',
      q: 'Was sind seine „5er-Level“?',
      o: [
        'Runde QQQ-Level in 5er-Schritten, z. B. 755 und 760',
        'Die 5 größten GEX-Strikes',
        'Level im 5-Minuten-Chart',
        '5 Punkte über dem Vortageshoch',
      ],
      e: 'Runde QQQ-Strikes haben meist viel Open Interest und damit viel GEX oder DEX.',
    },
    {
      id: 'it5-2',
      q: 'Wie handelt er seine Daily-Bias-Level?',
      o: [
        'Er wartet, bis der Preis kommt, und schaut im Orderflow',
        'Mit Limit-Orders direkt am Level',
        'Mit Market-Orders sofort bei Öffnung',
        'Er handelt nur das größte Level blind',
      ],
      e: 'Von Limit-Orders hält er nichts. Erst muss das Level bestätigt werden, dann der Orderflow passen.',
    },
    {
      id: 'it5-3',
      q: 'Wofür steht CLC?',
      o: [
        'Context, Location, Confirmation',
        'Candle, Level, Close',
        'Call, Liquidity, CVD',
        'Chop, Long, Cash',
      ],
      e: 'Kontext (AMT), Ort (Daily-Bias-Level) und Bestätigung (Net Drift und Footprint).',
    },
    {
      id: 'it5-4',
      q: 'Welchen Nachteil nennt er selbst beim VIX-Modell?',
      o: [
        'Kleineres Chance-Risiko und Gefahr, im Chop gefangen zu werden',
        'Niedrigere Trefferquote',
        'Es funktioniert nur am Freitag',
        'Man braucht keinen Orderflow mehr',
      ],
      e: 'Laut Folie: höhere Trefferquote und mehr Übersicht, dafür kleinere Ziele und Chop-Gefahr.',
    },
    {
      id: 'it5-5',
      q: 'Woher kommt der Bias im VIX-Modell?',
      o: [
        'Aus SPX- und QQQ-Leveln, der VIX bestätigt nur',
        'Aus den VIX-Leveln selbst',
        'Nur aus dem Net Drift',
        'Aus der Farbe der VIX-Kerze',
      ],
      e: 'Der VIX ist ein Bestätigungs-Layer. Den Bias liefert er nie, auch nicht bei einem Bruch seines eigenen Levels.',
    },
    {
      id: 'it5-6',
      q: 'Welche Strikes zählen beim Modell-Recap?',
      o: [
        'Nur die größten zwei bis drei, und sie dürfen nicht schrumpfen',
        'Alle Strikes über 100 Mio.',
        'Der achtgrößte, weil er leise ist',
        'Jeder Strike, der einmal groß war',
      ],
      e: 'Den achtgrößten will er nicht sehen. Schrumpft ein Strike, ist er nicht mehr interessant.',
    },
  ],
  6: [
    {
      id: 'it6-1',
      q: 'Wie viel riskiert er pro Trade beim 50K-Konto in Stage 2?',
      o: ['Fix 200 $', '1.000 $', '2 % vom Gewinn', 'So viel wie möglich bis zum Drawdown'],
      e: 'Fix 200 $ heißt bei 2.000 $ Drawdown 10 Verlust-Trades Puffer. Beim 25K-Konto sind es 100 $.',
    },
    {
      id: 'it6-2',
      q: 'Wann hört er laut Regel für den Tag auf?',
      o: [
        'Nach einem Gewinn oder nach zwei Verlusten',
        'Erst nach drei Gewinnen',
        'Nach jedem Verlust',
        'Nie vor 22 Uhr',
      ],
      e: 'Höchstens 2 Trades. Nach einem Verlust und einem Breakeven ist ein dritter Trade die Ausnahme.',
    },
    {
      id: 'it6-3',
      q: 'Welcher dieser Tage ist laut Kurs kein No-Trading-Day?',
      o: [
        'Ein Dienstag mit VIX bei 17',
        'Ein US-Bankfeiertag',
        'Ein Freitag mit Arbeitsmarktdaten',
        'Ein Tag mit VIX bei 11',
      ],
      e: 'Ein normaler Tag mit VIX zwischen 15 und 18 ist für ihn ein normaler Handelstag.',
    },
  ],
  7: [
    {
      id: 'it7-1',
      q: 'Asia Modell 2: Das VAH liegt auf dem Vortageshoch. Was machst du?',
      o: [
        'Keinen Trade, oder erst mit deutlich mehr Bestätigung',
        'Sofort short am VAH',
        'Long, weil zwei Level zusammenfallen',
        'Den Stop mitten in die Value Area legen',
      ],
      e: 'Ohne Sweep des Hochs fehlt die Liquidität darüber. Fällt das VAH mit dem Vortageshoch zusammen, bleibt er draußen.',
    },
  ],
};

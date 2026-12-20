/* Lernordner: Einsteiger-Guides zum Nachlesen.
   Eine neue Lektion ist ein weiteres Objekt in LERNORDNER_LESSONS.
   Bilder liegen unter assets/lernordner/<ordner>/ und werden über imgDir geholt.
   Block-Arten: p, ul, points, keys, steps, img, table, merk, cards, formula, quiz. */

const LERNORDNER_LESSONS = [
  {
    id: 'patrick-nill-3-chart',
    title: 'Patrick Nills 3-Chart-Setup einfach erklärt',
    meta: 'Für Einsteiger · 3 Charts · Beispiel vom 18.12.2026',
    teaser:
      'Drei Charts gleichzeitig, wie bei Google Maps: erst die Wochen, dann die Tage, dann was gerade passiert.',
    imgDir: 'assets/lernordner/patrick-nill/',
    cover: '01-uebersicht.png',
    sections: [
      {
        title: 'Worum geht’s? Drei Charts wie bei Google Maps',
        blocks: [
          {
            p: 'Patrick Nill schaut nicht auf einen Chart, sondern auf drei gleichzeitig. Das funktioniert wie Google Maps: Du zoomst vom großen Überblick immer näher ran. Die Nummern sind dieselben wie auf dem Bild. Beim Lesen gehst du trotzdem von groß nach klein: zuerst Chart 3, dann Chart 2, dann Chart 1.',
          },
          {
            points: [
              {
                n: '1',
                title: 'Straßenansicht = 15-Minuten-Preis-Chart (oben):',
                text: 'Was passiert gerade, Minute für Minute?',
              },
              {
                n: '2',
                title: 'Stadtplan = Daily Volume Profiles (unten links):',
                text: 'Die einzelnen Tage: Wo wurde viel gehandelt, wo liegen wichtige Zonen?',
              },
              {
                n: '3',
                title: 'Weltkarte = Weekly Volume Profiles (unten rechts):',
                text: 'Das große Bild der letzten Wochen: Wo ist der Markt insgesamt teuer oder günstig?',
              },
            ],
          },
          {
            img: {
              file: '01-uebersicht.png',
              w: 3834,
              h: 2178,
              cap: 'Christians DeepCharts-Bildschirm vom 18.12.2026: oben der Preis-Chart, unten links die Tages-Profile, unten rechts die Wochen-Profile.',
            },
          },
        ],
      },
      {
        title: 'Chart 1 (oben): Der 15-Minuten-Preis-Chart – „Was passiert gerade?“',
        blocks: [
          {
            img: {
              file: '02-preis-chart.png',
              w: 3834,
              h: 1534,
              cap: 'Chart 1: Jede Kerze steht für 15 Minuten. Grün = gestiegen, lila = gefallen.',
            },
          },
          {
            p: 'Das ist der klassische Kursverlauf. Gehandelt wird hier der Nasdaq-100-Future (Kürzel NQ-202703), also ein Vertrag auf die 100 größten Tech-Firmen der USA.',
          },
          {
            ul: [
              '**Eine Kerze = 15 Minuten.** Jede Kerze zeigt, wo der Preis in diesen 15 Minuten gestartet, wie hoch, wie tief und wo er aufgehört hat.',
              '**Grüne Kerze:** Der Preis ist gestiegen – die Käufer waren stärker.',
              '**Lila Kerze:** Der Preis ist gefallen – die Verkäufer waren stärker.',
              '**Hoch und Tief:** Die höchsten und tiefsten Punkte sind Orientierungsmarken. Von dort dreht der Markt oft.',
              '**Aktueller Kurs:** Das grüne Schild rechts zeigt 27.543,50. Die gestrichelte Linie zieht diesen Preis durch den Chart.',
            ],
          },
          {
            p: 'Im Beispiel siehst du: Am 16.12. fiel der Kurs bis auf ca. 25.820 (gelber Kreis). Danach stieg er in einer steilen V-Form bis zum Hoch am 17.12. bei ca. 27.615 und läuft seitdem oben seitwärts.',
          },
        ],
      },
      {
        title: 'Chart 2 (unten links): Daily Volume Profiles – „Wo steckt das Geld?“',
        blocks: [
          {
            img: {
              file: '03-daily-profile.png',
              w: 1952,
              h: 1540,
              cap: 'Chart 2: Ein Volumen-Profil pro Handelstag, ganz rechts das Composite Profile der letzten 30 Tage.',
            },
          },
          {
            p: 'Ein Volume Profile (Volumen-Profil) ist ein Balkendiagramm, das auf der Seite liegt. Statt ‚wie viel wurde wann gehandelt‘ zeigt es ‚wie viel wurde auf welchem Preis gehandelt‘.',
          },
          {
            ul: [
              '**Dickes Profil:** Auf diesem Preis wurde viel gehandelt. Käufer und Verkäufer waren sich einig – das ist ein „fairer Preis“, und der Markt bleibt dort gern länger.',
              '**Dünnes Profil:** Hier wurde kaum gehandelt. Das ist eine Durchgangszone, durch die der Preis oft schnell hindurchläuft.',
            ],
          },
          {
            keys: [
              {
                tag: 'POC',
                title: 'Point of Control – die gelbe Linie:',
                text: 'Der Preis, auf dem an diesem Tag am meisten gehandelt wurde. Der wichtigste Punkt des Profils.',
              },
              {
                tag: 'VAH',
                title: 'Value Area High – obere gestrichelte Linie:',
                text: 'Die obere Grenze des fairen Bereichs.',
              },
              {
                tag: 'VAL',
                title: 'Value Area Low – untere gestrichelte Linie:',
                text: 'Die untere Grenze des fairen Bereichs.',
              },
              {
                tag: 'VA',
                title: 'Value Area:',
                text: 'Der Bereich zwischen VAL und VAH. Dort fanden ca. 70 % des Tagesvolumens statt. Im Bild ist er orange eingefärbt.',
              },
              {
                tag: 'HVN',
                title: 'High Volume Node:',
                text: 'Ein dicker Bauch im Profil: viel Handel, der Preis bremst hier oft ab.',
              },
              {
                tag: 'LVN',
                title: 'Low Volume Node:',
                text: 'Eine dünne Stelle im Profil: wenig Handel, der Preis läuft hier oft schnell durch.',
              },
              {
                tag: '30 T',
                title: 'Composite Profile – ganz rechts:',
                text: 'Alle letzten 30 Tage in einem einzigen Profil. Es zeigt die großen Zonen über mehrere Wochen.',
              },
            ],
          },
        ],
      },
      {
        title: 'Chart 3 (unten rechts): Weekly Volume Profiles – „Die große Landkarte“',
        blocks: [
          {
            img: {
              file: '04-weekly-profile.png',
              w: 1876,
              h: 1420,
              cap: 'Chart 3: Ein Profil pro Woche als dünne Kontur, dazu die orangen Wochen-Marken und ganz rechts das Wochen-Composite.',
            },
          },
          {
            p: 'Hier bekommt jede Woche ihr eigenes Profil. Statt ausgefüllter Balken ist nur die Umrisslinie gezeichnet – deshalb sieht es so aufgeräumt aus, obwohl mehrere Wochen nebeneinander liegen.',
          },
          {
            ul: [
              '**Kontur-Look:** Die dünne Linie zeigt die Form des Wochen-Profils. Rote Abschnitte = viel Handel (Value Area), weiße Abschnitte = wenig Handel.',
              '**Orange Linien:** wichtige Wochen-Marken, zum Beispiel der Wochen-POC oder die Grenzen der Wochen-Value-Area.',
              '**Warum Wochen stärker sind:** Eine Woche enthält viel mehr Handel als ein Tag. Zonen, an denen über eine ganze Woche viel umgesetzt wurde, werden von großen Marktteilnehmern eher beachtet.',
              '**Hoch oder tief?** Schau ganz rechts auf das Wochen-Composite: Steht der aktuelle Kurs oben im Profil, ist der Markt gerade hoch bzw. teuer. Steht er unten, ist er tief bzw. günstig. Am 18.12. steht er ganz oben.',
            ],
          },
        ],
      },
      {
        title: 'So liest du alle 3 Charts zusammen: der 60-Sekunden-Check',
        blocks: [
          {
            p: 'Beispiel vom 18.12.2026, aktueller Kurs 27.543,50. Du gehst von groß nach klein – wie beim Reinzoomen in Google Maps.',
          },
          {
            steps: [
              {
                title: 'Rechts unten: das große Bild',
                text: 'Im Wochen-Composite steht der Kurs ganz oben im Bereich der letzten Wochen. Der Markt ist also hoch gelaufen. Die orangen Wochen-Marken zeigen, wo die nächsten wichtigen Zonen liegen.',
              },
              {
                title: 'Links unten: die Tages-Zonen',
                text: 'Das Profil vom 17.12. (oranger Rahmen) hat seinen gelben POC und die obere Grenze VAH im oberen Bereich, nahe am aktuellen Kurs. Darunter wird das Profil dünn – dort könnte der Preis schneller fallen.',
              },
              {
                title: 'Oben: was passiert gerade',
                text: 'Nach der V-Erholung läuft der 15-Minuten-Chart oben seitwärts. Jetzt beobachtest du, ob der Preis an den Zonen aus Schritt 1 und 2 abprallt oder sie durchbricht.',
              },
            ],
          },
        ],
      },
      {
        title: 'Mini-Spickzettel: die wichtigsten Begriffe',
        blocks: [
          {
            table: {
              head: ['Begriff', 'Einfach erklärt'],
              rows: [
                [
                  'POC',
                  'Point of Control: der Preis mit dem meisten Handel im Profil (gelbe Linie).',
                ],
                ['VAH', 'Value Area High: die obere Grenze des fairen Bereichs.'],
                ['VAL', 'Value Area Low: die untere Grenze des fairen Bereichs.'],
                [
                  'Value Area',
                  'Der faire Preisbereich zwischen VAL und VAH mit ca. 70 % des Volumens.',
                ],
                [
                  'HVN',
                  'High Volume Node: dicke Stelle im Profil mit viel Handel, wirkt oft wie eine Bremse.',
                ],
                [
                  'LVN',
                  'Low Volume Node: dünne Stelle im Profil mit wenig Handel, der Preis läuft hier oft schnell durch.',
                ],
                [
                  'Composite',
                  'Ein Sammel-Profil über viele Tage oder Wochen, z. B. die letzten 30 Tage.',
                ],
                [
                  'Volume Profile',
                  'Seitliches Balkendiagramm: wie viel auf welchem Preis gehandelt wurde.',
                ],
                [
                  'Kerze',
                  'Zeigt die Kursbewegung in einem Zeitraum, hier 15 Minuten: grün = gestiegen, lila = gefallen.',
                ],
                [
                  'NQ / Kontrakt',
                  'NQ ist der Nasdaq-100-Future; ein Kontrakt ist ein standardisierter Handelsvertrag darauf.',
                ],
              ],
            },
          },
        ],
      },
    ],
    foot: 'Bilder: Christians DeepCharts-Screenshot vom 18.12.2026, mit Markierungen versehen. Nur zur Erklärung, keine Handelsempfehlung.',
  },
  {
    id: 'tom-vorwald-3-monitor',
    title: 'Tom Vorwald 3-Monitor-Setup Guide',
    meta: 'Für Einsteiger · 3 Monitore · DeepCharts-Layout vom 20.12.2026',
    teaser:
      'Drei Bildschirme, eine Blickreihenfolge: erst der Kontext, dann der Footprint-Beweis, dann das DOM.',
    imgDir: 'assets/lernordner/vorwald/',
    cover: 'vorwald-monitor-1-kontext.png',
    sections: [
      {
        title: 'Überblick — Die 3-Monitor-Blickreihenfolge (Top-Down)',
        blocks: [
          {
            p: 'Tom Vorwald schaut nicht auf einen Chart, sondern auf drei Monitore gleichzeitig. Das funktioniert wie eine Ampel von oben nach unten: Zuerst klärst du, **wo** du im Markt stehst. Dann prüfst du, ob der Orderflow das Setup **beweist**. Erst danach kommt die Ausführung. Die drei Bilder in diesem Guide sind Christians echtes DeepCharts-Layout, jeweils sauber auf einen Monitor zugeschnitten.',
          },
          {
            points: [
              {
                n: '1',
                title: 'Monitor 1 · Kontext & Zonen:',
                text: 'Wo bin ich im Markt? Welcher Tagestyp (D / P / b)? Wo liegen Vortages-TPO und Daily VP?',
              },
              {
                n: '2',
                title: 'Monitor 2 · 5m-Footprint — der Beweis:',
                text: 'Bestätigt der Orderflow an der Zone Absorption + Kerzenschluss + Folgekerze?',
              },
              {
                n: '3',
                title: 'Monitor 3 · DOM — Ausführung & Orderbuch:',
                text: 'Einstieg, Liquidität und Order-Steuerung. Gedacht für Live- bzw. Echtzeit-Level-2.',
              },
            ],
          },
          {
            merk: 'Nie mit Monitor 3 anfangen. Ohne Zone von Monitor 1 und ohne Beweis von Monitor 2 ist das DOM nur ein teures Klickfeld.',
          },
          {
            p: 'Beim Lesen gehst du genau in dieser Reihenfolge. Tipp auf ein Bild, um es zu vergrößern — auf dem Handy wischst du dann durch die Details.',
          },
        ],
      },
      {
        title: 'Monitor 1 — Die 4er-Kontext-Zentrale',
        blocks: [
          {
            img: {
              file: 'vorwald-monitor-1-kontext.png',
              w: 1920,
              h: 1032,
              cap: 'Monitor 1: Christians DeepCharts-Vierer vom 20.12.2026. Oben links 30 Minuten mit VWAP und Volumenprofil, oben rechts 5 Minuten mit CVD, unten links Daily Volume Profiles, unten rechts Market Profile / TPO mit Vortages-Levels.',
            },
          },
          {
            p: 'Dieser Monitor beantwortet nur eine Frage: **Wo bin ich?** Du handelst hier noch nicht. Du liest Struktur, Tagestyp und die Kanten, an denen später Monitor 2 überhaupt erst interessant wird. Gehandelt wird der Nasdaq-100-Future `NQ-202703`.',
          },
          {
            keys: [
              {
                tag: 'OL',
                title: 'Oben links · 30 Minute + VWAP + Volume Profile + Volumen',
                text: 'Das ist dein 30-Minuten-Szenario. Die Kerzen zeigen die Struktur, die gelbe Linie ist der **VWAP**, rechts liegt das Volume Profile, unten das Volumen. **Tipp:** Morgens kurz auf `Daily` umschalten, Toms große Tages-Kanten lesen, dann zurück auf `30m`.',
              },
              {
                tag: 'OR',
                title: 'Oben rechts · 5 Minute + VWAP + VP + CVD',
                text: 'Der 5-Minuten-Execution-Chart. Die Kerzen zeigen, was gerade passiert. Darunter läuft die **CVD-Linie** als Divergenz- und Aggressions-Filter: Ziehen Preis und CVD zusammen, ist der Druck echt. Laufen sie auseinander, hält jemand dagegen.',
              },
              {
                tag: 'UL',
                title: 'Unten links · 30 Minute · Daily Volume Profiles',
                text: 'Mehrere Tages-Volumenprofile nebeneinander, jeweils mit `VAH`, `POC`, `VAL` und `VWAP`. So siehst du sofort Balance gegen Imbalance — die Formen **P**, **b** und **D** — und wo hohes Volumen liegt.',
              },
              {
                tag: 'UR',
                title: 'Unten rechts · 30 Minute · Market Profile / TPO',
                text: 'Mehrere Tage TPO-Profile nebeneinander, dazu die Vortages-Levels `POC -1`, `VAH -1`, `VAL -1` und `VWAP -1`. Unverzichtbar, um **Vortages-TPO-Highs** und **Poor Highs** als Magneten zu erkennen, bevor du blind gegen sie handelst.',
              },
            ],
          },
          {
            ul: [
              '**D-Profil:** Der Tag ist ausgeglichen, viel Handel in der Mitte. Eher Range-Denken, nicht jedem Ausbruch hinterherlaufen.',
              '**P-Profil:** Viel Volumen oben, dünner Stiel unten. Käufer haben den Tag nach oben getragen.',
              '**b-Profil:** Viel Volumen unten, dünner Stiel oben. Verkäufer haben den Tag nach unten gedrückt.',
              '**Poor High / Poor Low:** Ein Tageshoch oder -tief ohne saubere Ablehnung. Der Markt kommt oft zurück, um diese Stelle „fertig“ zu machen.',
            ],
          },
          {
            merk: 'Monitor 1 liefert die Zone. Ohne Zone gibt es auf Monitor 2 nichts zu beweisen.',
          },
        ],
      },
      {
        title: 'Monitor 2 — Der Vollbild 5-Minuten-Footprint',
        blocks: [
          {
            img: {
              file: 'vorwald-monitor-2-footprint.png',
              w: 1920,
              h: 1020,
              cap: 'Monitor 2: Vollbild-5-Minuten-Footprint. Links Bid, rechts Ask, gelbe Box = POC der Kerze. Rechts das Tages-Volume-Profile, unten die Delta-Leiste mit ΣV, ΔV und Δ Dly.',
            },
          },
          {
            p: 'Wenn Monitor 1 eine Zone zeigt, kommst du hierher. Der Footprint schneidet jede 5-Minuten-Kerze in Preiszeilen und zeigt, **wer** auf jeder Stufe aggressiv gehandelt hat. Das ist der Beweis — oder die Absage.',
          },
          {
            keys: [
              {
                tag: 'Bid',
                title: 'Links = Bid · Lila / Verkäufe',
                text: 'Hier stehen die aggressiven Verkäufe. Sie treffen wartende Kauf-Limits. Große lila Zahlen im Docht heißen: Unten wurde viel verkauft.',
              },
              {
                tag: 'Ask',
                title: 'Rechts = Ask · Grün / Käufe',
                text: 'Hier stehen die aggressiven Käufe. Sie treffen wartende Verkauf-Limits. Große grüne Zahlen im Docht heißen: Oben wurde viel gekauft.',
              },
              {
                tag: 'POC',
                title: 'Gelbe Box = POC der Kerze',
                text: 'Die Preiszeile mit dem meisten Volumen in dieser Kerze. Liegt der POC im Docht, wurde dort viel gehandelt und der Preis oft abgelehnt.',
              },
              {
                tag: 'VP',
                title: 'Rechtes Volume Profile',
                text: 'Die Tages-Volumenverteilung als liegende Balken. Der gelbe Balken ist der Tages-POC. Dicke Stellen bremsen, dünne Stellen lässt der Preis oft schnell hinter sich.',
              },
            ],
          },
          {
            p: 'Unten läuft die Delta-Leiste. Drei Zeilen, drei Fragen:',
          },
          {
            ul: [
              '**`ΣV` = Gesamtvolumen pro Kerze.** Wie viel wurde in diesen 5 Minuten überhaupt umgesetzt?',
              '**`ΔV` = Kerzen-Delta.** Wer war in dieser Kerze ungeduldiger — Käufer (positiv) oder Verkäufer (negativ)?',
              '**`Δ Dly` = Tages-Delta.** Der laufende Kontostand des Tages. So siehst du, ob der Druck nur eine Kerze oder die ganze Session trägt.',
            ],
          },
          {
            merk: 'Absorption im Docht allein ist erst die **Bremse**. Immer **Kerzenschluss + Gegendruck-Folgekerze** abwarten, bevor du klickst.',
          },
          {
            steps: [
              {
                title: 'Zone von Monitor 1 erreicht',
                text: 'Preis steht an VAH, VAL, POC, VWAP oder einem Vortages-TPO-Level. Ohne diese Zone ist der Footprint nur Rauschen.',
              },
              {
                title: 'Absorption im Docht lesen',
                text: 'Viel aggressives Volumen, aber der Preis kommt nicht weiter. Das ist die Bremse — noch kein Einstieg.',
              },
              {
                title: 'Kerzenschluss abwarten',
                text: 'Während die 5m-Kerze läuft, springen die Zahlen. Erst die fertige Kerze zählt.',
              },
              {
                title: 'Folgekerze mit Gegendruck',
                text: 'Die nächste Kerze muss in die Gegenrichtung drücken. Erst dann ist der Beweis da.',
              },
            ],
          },
        ],
      },
      {
        title: 'Monitor 3 — Das DeepCharts DOM (Hochformat / iPad)',
        blocks: [
          {
            img: {
              file: 'vorwald-monitor-3-dom.png',
              w: 1446,
              h: 1964,
              cap: 'Monitor 3: DeepCharts-DOM für NQ-202703 im Hochformat. Price in der Mitte, Bid und Ask daneben, rechts das VP. Unten Buy, Cancel, Flat und Sell. Die Bid/Ask-Spalten sind im 15-Minuten-Feed leer.',
            },
          },
          {
            p: 'Das DOM (Depth of Market) ist das Orderbuch plus die Order-Tasten. Im Hochformat liegt es auf dem dritten Monitor bzw. dem iPad. Hier führst du aus — aber erst, wenn Monitor 1 die Zone und Monitor 2 den Beweis geliefert haben.',
          },
          {
            keys: [
              {
                tag: 'Price',
                title: 'Price — die Leiter in der Mitte',
                text: 'Jede Zeile ist ein Tick. Der aktuelle Kurs ist grün hinterlegt, im Bild `28153,25`. Darüber liegt der Ask-Bereich, darunter der Bid-Bereich.',
              },
              {
                tag: 'Bid',
                title: 'Bid / B — wartende Käufe',
                text: 'Links neben dem Preis. Hier siehst du später, wie viele Kontrakte zum Kauf im Buch liegen. Die Spalte **B** ist die Klickfläche für Bid-Orders.',
              },
              {
                tag: 'Ask',
                title: 'Ask / S — wartende Verkäufe',
                text: 'Rechts neben dem Preis. Hier siehst du später die Verkaufs-Liquidität. Die Spalte **S** ist die Klickfläche für Ask-Orders.',
              },
              {
                tag: 'VP',
                title: 'VP — Volumenprofil im DOM',
                text: 'Ganz rechts. Die Zahlen zeigen, wie viel auf diesem Preis schon gehandelt wurde. Im aktuellen Screenshot ist das die einzige Spalte mit echten Werten.',
              },
              {
                tag: 'Qty',
                title: 'Qty — Kontraktzahl',
                text: 'Oben und unten einstellbar. Im Bild steht `1`. Für den Anfang bleibt es bei einem Kontrakt.',
              },
              {
                tag: 'Ord',
                title: 'Buy / Sell / Cancel / Flat',
                text: '**Buy** kauft, **Sell** verkauft, **Cancel** nimmt offene Orders raus, **Flat** schließt die Position. **Cancel · Flat All** räumt Orders und Position auf einmal ab.',
              },
            ],
          },
          {
            merk: 'Dein Feed steht auf **`dxFeed 15m delayed`**. Deshalb bleiben Bid und Ask im DOM leer, und nur **VP** rechts zeigt Zahlen. Das ist **kein Setup-Fehler**. Der 15-Minuten-verzögerte Feed liefert kein Live-Level-2-Orderbuch. Sobald du später Echtzeit-L2 nutzt, ist Monitor 3 sofort einsatzbereit.',
          },
          {
            ul: [
              'Oben siehst du **Broker: SIM** und **Account: SIM 1** — Übungskonto, kein Echtgeld.',
              '**Daily P/L** steht bei `0,00 $`, solange keine Position offen ist.',
              '**OCO**, Server/Client und die Zahnrad-Taste sind Order-Hilfen für später. Im Replay und mit Delayed-Feed brauchst du sie noch nicht.',
            ],
          },
        ],
      },
      {
        title: 'Kompakte 30-Sekunden-Checkliste für das 3-Monitor-Setup',
        blocks: [
          {
            p: 'Ein Blick, eine Entscheidung. Wenn ein Punkt fehlt, gibt es keinen Trade.',
          },
          {
            steps: [
              {
                title: 'Monitor 1: Wo bin ich?',
                text: 'Tagestyp D / P / b lesen. Zone finden: Daily VP, VWAP, Vortages-TPO (`POC -1`, `VAH -1`, `VAL -1`). Poor Highs und Vortages-Hochs als Magneten ernst nehmen.',
              },
              {
                title: 'Monitor 2: Gibt es den Beweis?',
                text: 'An der Zone Absorption im 5m-Footprint sehen. Kerzenschluss abwarten. Gegendruck-Folgekerze abwarten. CVD auf Monitor 1 gegenprüfen.',
              },
              {
                title: 'Monitor 3: Erst ausführen, wenn L2 live ist',
                text: 'Mit `dxFeed 15m delayed` bleibt das Buch leer — dann übst du den Ablauf, ohne DOM-Liquidität zu erfinden. Mit Echtzeit-L2 prüfst du Bid/Ask und setzt Qty, SL und TP.',
              },
              {
                title: 'Erste 30 Trades: strikt SL oder TP',
                text: 'Kein Break-even. Der Stop bleibt, wo die Idee falsch ist. Das Ziel bleibt, wo du es vor dem Einstieg hingelegt hast. Erst nach 30 sauberen Trades auswerten.',
              },
            ],
          },
          {
            merk: 'Erste 30 Trades: **nur SL oder TP**. Kein Break-even, kein Nachziehen aus Angst, kein „mal schauen“.',
          },
        ],
      },
      {
        title: 'Mini-Spickzettel: die drei Monitore auf einen Blick',
        blocks: [
          {
            table: {
              head: ['Monitor', 'Frage', 'Du schaust auf'],
              rows: [
                [
                  '1 · Kontext',
                  'Wo bin ich?',
                  '30m-Struktur, Daily-Kanten, CVD, Daily VP, TPO und Vortages-Levels.',
                ],
                [
                  '2 · Footprint',
                  'Gibt es den Beweis?',
                  'Bid links, Ask rechts, POC-Box, Tages-VP, ΣV / ΔV / Δ Dly, Kerzenschluss.',
                ],
                [
                  '3 · DOM',
                  'Wie führe ich aus?',
                  'Price, Bid/Ask, VP, Qty, Buy/Sell/Cancel/Flat — Live-L2, sobald der Feed es hergibt.',
                ],
                [
                  'D / P / b',
                  'Welcher Tagestyp?',
                  'D = Balance, P = Volumen oben, b = Volumen unten.',
                ],
                [
                  'Poor High',
                  'Warum Magnet?',
                  'Ein Hoch ohne saubere Ablehnung. Der Markt kommt oft zurück.',
                ],
                [
                  'dxFeed 15m',
                  'Warum ist das DOM leer?',
                  'Verzögerter Feed ohne Live-Level-2. VP kann trotzdem Volumen zeigen.',
                ],
              ],
            },
          },
        ],
      },
    ],
    foot: 'Bilder: Christians DeepCharts-Screenshot vom 20.12.2026, auf die drei Monitore aufgeteilt. Nur zur Erklärung, keine Handelsempfehlung.',
  },
  {
    id: 'cvd-einfach-erklaert',
    title: 'CVD einfach erklärt',
    meta: 'Anfänger-Guide · DeepCharts · MNQ / NQ',
    teaser: 'Wie du siehst, wer wirklich drückt — und wann große Spieler heimlich dagegenhalten.',
    imgDir: 'assets/lernordner/cvd/',
    cover: '00-cover.svg',
    sections: [
      {
        title: 'Das Markt-Grundprinzip in 30 Sekunden',
        blocks: [
          {
            p: 'An der Börse gibt es im Kern immer nur zwei Sorten von Marktteilnehmern. Wenn du diesen einen Unterschied kennst, verstehst du 90 % von Orderflow:',
          },
          {
            cards: [
              {
                label: 'Aggressive Seite',
                title: 'Die Ungeduldigen (Market Orders)',
                text: 'Sie wollen **sofort** rein oder raus — egal, ob sie dafür einen Tick mehr zahlen. Sie kaufen am Ask oder verkaufen am Bid und **schieben den Preis** aktiv nach oben oder unten.',
              },
              {
                label: 'Passive Seite',
                title: 'Die Geduldigen (Limit Orders)',
                text: 'Sie legen ihren Wunschpreis vorher ins Orderbuch und warten einfach ab. Sie jagen den Preis nicht — sie stehen wie eine **unsichtbare Mauer** da und saugen die ungeduldigen Orders auf.',
              },
            ],
          },
          {
            merk: '**Alltags-Bild — das Tauziehen:** Stell dir jede Kerze als kleines Tauziehen vor. Rechts ziehen die ungeduldigen Käufer, links die ungeduldigen Verkäufer. **Delta** zeigt dir einfach, wer in dieser einzelnen Kerze stärker am Seil gezogen hat.',
          },
        ],
      },
      {
        title: 'Was ist Delta in einer einzelnen Kerze?',
        blocks: [
          {
            formula: 'Delta = Aggressive Käufe (Ask) − Aggressive Verkäufe (Bid)',
          },
          {
            p: 'Drücken in einer 5m-Kerze Käufer **300 Kontrakte** per Market Order rein und Verkäufer nur **100**, liegt das Delta bei **+200** (Käufer waren ungeduldiger). Bei mehr Verkäufen wird Delta einfach negativ (z. B. **−100**).',
          },
          {
            formula: '300 Buys − 100 Sells = +200',
          },
        ],
      },
      {
        title: 'Und was ist dann CVD (Cumulative Volume Delta)?',
        blocks: [
          {
            p: '„Cumulative“ heißt schlicht **aufaddiert — wie ein laufender Kontostand** über die gesamte Session. Jede neue Kerze zahlt ihr Delta einfach auf den bisherigen Stand ein (oder zieht es ab). So siehst du den gesamten Druck des Tages als klare Linie:',
          },
          {
            img: {
              file: '01-delta-cvd.svg',
              w: 800,
              h: 920,
              cap: 'Grafik 01: Vom einzelnen Kerzen-Delta zur CVD-Linie. Vier Kerzen mit +200, +150, −100 und +250 ergeben den Kontostand +500.',
            },
          },
          {
            ul: [
              'Kerze 1: Delta **+200** → CVD startet bei **+200**.',
              'Kerze 2: Delta **+150** → CVD steigt auf **+350**.',
              'Kerze 3: Delta **−100** → CVD fällt auf **+250**.',
              'Kerze 4: Delta **+250** → CVD steht bei **+500**.',
            ],
          },
          {
            merk: 'Der Preis zeigt dir, **wo** der Markt ist. CVD zeigt dir, **wie viel Kraft** die ungeduldigen Käufer oder Verkäufer dafür verbraucht haben.',
          },
        ],
      },
      {
        title: 'Bestätigung: der gesunde Trend',
        blocks: [
          {
            p: 'Das Herzstück von CVD — hier erkennst du, ob ein Trend echt ist oder ob jemand heimlich bremst. Im Normalfall laufen Preis und CVD zusammen.',
          },
          {
            cards: [
              {
                label: 'Gleichlauf nach oben',
                title: 'Preis steigt + CVD steigt',
                text: 'Ungeduldige Käufer drücken rein und der Preis wandert willig mit nach oben. Der Aufwärtstrend ist gesund und von echter Nachfrage getragen — **nicht dagegen stellen**.',
              },
              {
                label: 'Gleichlauf nach unten',
                title: 'Preis fällt + CVD fällt',
                text: 'Aggressive Verkäufer dominieren und der Preis rutscht sauber mit nach unten. Echter Verkaufsdruck — ein intakter Abwärtstrend, dem man **nicht blind ins Messer greift**.',
              },
            ],
          },
        ],
      },
      {
        title: 'Divergenz und Absorption: die unsichtbare Mauer',
        blocks: [
          {
            p: 'Jetzt wird es richtig spannend: Stell dir vor, die **CVD-Linie stürzt stark ab** — hunderte Trader verkaufen panisch per Market Order. Aber der **Preis geht einfach NICHT tiefer**!',
          },
          {
            p: '**Was passiert da?** Genau an diesem Level steht ein großer Spieler mit riesigen **Limit-Kauforders** — wie ein Türsteher oder eine massive Wand — und saugt jeden einzelnen Verkauf still auf. Sobald den Verkäufern die Puste ausgeht, fehlt plötzlich der Verkaufsdruck, und der Preis schnellt nach oben. Genau das nennt man **Absorption**.',
          },
        ],
      },
      {
        title: 'Die 4 wichtigsten CVD-Muster auf einen Blick',
        blocks: [
          {
            img: {
              file: '02-muster.svg',
              w: 800,
              h: 1680,
              cap: 'Grafik 02: Die 4 CVD-Muster. Preis durchgezogen, CVD gestrichelt. Tippen und zoomen, dann die Markierungen lesen.',
            },
          },
          {
            keys: [
              {
                tag: 'A',
                title: 'Gesunder Trend · Bestätigung',
                text: '**Preis + CVD ziehen gemeinsam hoch.** Gesunder Aufwärtstrend — mit dem Strom schwimmen, nicht dagegen shorten.',
              },
              {
                tag: 'B',
                title: 'Bullische Absorption · Long am VAL/IBL',
                text: '**Verkäufer rennen gegen eine Kauf-Wand.** Riesiger Verkaufsdruck, aber Preis hält — starkes Indiz für Long.',
              },
              {
                tag: 'C',
                title: 'Bärische Absorption · Short am VAH/IBH',
                text: '**Käufer rennen gegen eine Verkaufs-Wand.** Alle kaufen aggressiv, Preis kommt nicht weiter — starkes Indiz für Short.',
              },
              {
                tag: 'D',
                title: 'Erschöpfung · Exhaustion',
                text: '**Preis läuft noch, aber niemand kauft mehr hinterher.** Die Puste geht aus — kein Long mehr hinterherjagen, Umkehr prüfen.',
              },
            ],
          },
        ],
      },
      {
        title: 'CVD mit Market Profile und Footprint',
        blocks: [
          {
            merk: 'CVD **allein** ist KEIN Einstiegssignal! Mitten in einer Range sagt CVD fast nichts. Richtig stark wird CVD erst dort, wo die Großen aktiv werden — an deinen **wichtigen Levels** (`VAH`, `VAL`, `POC`, `IBH`, `IBL`).',
          },
          {
            p: 'Warum CVD erst an deinen echten Levels zum Gamechanger wird — und wie dein Ablauf aussieht.',
          },
          {
            steps: [
              {
                title: 'Wo bin ich? (30m Profile)',
                text: 'Warte geduldig, bis der Preis ein echtes Level erreicht — zum Beispiel `VAL` oder `IBL` (für Long) bzw. `VAH` oder `IBH` (für Short).',
              },
              {
                title: 'Was sagt CVD?',
                text: 'Prüfe am Level: Siehst du eine **Divergenz / Absorption** (CVD stürzt ab, Preis hält) oder Bestätigung, dass der Markt einfach durchbricht?',
              },
              {
                title: '5m Footprint abwarten',
                text: 'Nicht raten! Erst wenn die **5m-Kerze sauber geschlossen** hat und der Footprint die Absorption bestätigt, gehst du in den Trade.',
              },
            ],
          },
        ],
      },
      {
        title: 'Praxis-Beispiel: Long am VAL',
        blocks: [
          {
            p: 'So sieht das Zusammenspiel aus Level, CVD-Absorption und 5m-Einstieg aus — wie in einem ruhigen Replay.',
          },
          {
            img: {
              file: '03-long-val.svg',
              w: 800,
              h: 1180,
              cap: 'Grafik 03: Long am VAL. 1 Level erreicht, 2 Absorption im CVD, 3 Einstieg nach 5m-Kerzenschluss, 4 Ziel POC / VAH.',
            },
          },
          {
            points: [
              {
                n: '1',
                title: 'Level erreicht:',
                text: 'Der Preis kommt an das VAL. Ohne dieses Level wäre die spätere Divergenz nur Rauschen.',
              },
              {
                n: '2',
                title: 'Absorption im CVD:',
                text: 'CVD fällt tiefer, der Preis hält das VAL. Limit-Käufer saugen die aggressiven Verkäufe auf.',
              },
              {
                n: '3',
                title: '5m-Kerzenschluss:',
                text: 'Erst wenn die Kerze fertig ist und der Footprint die Absorption bestätigt, ist der Long-Einstieg da.',
              },
              {
                n: '4',
                title: 'Ziel POC / VAH:',
                text: 'Danach dreht CVD mit nach oben. Ziel 1 ist der POC, Ziel 2 das VAH.',
              },
            ],
          },
        ],
      },
      {
        title: 'Die 4 typischen Anfänger-Fehler',
        blocks: [
          {
            cards: [
              {
                label: 'Fehler 1',
                title: 'CVD mitten im Niemandsland handeln',
                text: 'Ohne echtes Level erzeugt jede kleine Divergenz nur Fehlsignale. **Besser:** Nur an `VAH`, `VAL`, `POC`, `IBH` oder `IBL` handeln.',
              },
              {
                label: 'Fehler 2',
                title: 'Gegen einen echten Trend-Tag wetten',
                text: 'Ziehen Preis UND CVD gemeinsam weg, niemals dagegenstellen. **Besser:** Bestätigung respektieren und mit dem Trend denken.',
              },
              {
                label: 'Fehler 3',
                title: 'Vor Kerzenschluss reinspringen',
                text: 'Während die 5m-Kerze noch läuft, schwankt CVD extrem hin und her. **Besser:** Immer warten, bis die 5m-Kerze fertig geschlossen hat.',
              },
              {
                label: 'Fehler 4',
                title: 'Den Session-Reset vergessen',
                text: 'Ohne täglichen Reset verzerren alte Vortageswerte deinen Blick. **Besser:** In DeepCharts den Reset fest auf **Session / Daily** stellen.',
              },
            ],
          },
        ],
      },
      {
        title: 'CVD in DeepCharts richtig einstellen',
        blocks: [
          {
            keys: [
              {
                tag: 'Linie',
                title: 'Darstellung am Chart',
                text: 'Lege den CVD als **Linie** (am ruhigsten für den Start) oder als **CVD-Kerzen** direkt als eigenes Panel unter deinen 5m-Footprint.',
              },
              {
                tag: 'Reset',
                title: 'Reset auf Session / Daily',
                text: 'Ganz wichtig: Stelle den Reset auf **Session / Daily**. So startet dein Kontostand jeden Handelstag sauber bei Null.',
              },
              {
                tag: 'Replay',
                title: 'Perfekt für dein Replay',
                text: 'Mit `dxFeed 15m` im Replay funktioniert CVD genauso — ideal, um am Wochenende in Ruhe 20–30 Reaktionen am `VAL` / `VAH` zu üben.',
              },
            ],
          },
        ],
      },
      {
        title: 'Die Entscheidungs-Tabelle',
        blocks: [
          {
            p: '1 Blick = 1 klare Antwort.',
          },
          {
            table: {
              head: ['Preis macht…', 'CVD macht…', 'Was passiert wirklich?', 'Deine Aktion'],
              rows: [
                [
                  'Steigt (HH)',
                  'Steigt mit (HH)',
                  'Echte Kaufkraft — Trend gesund',
                  'Mit dem Trend (nicht shorten)',
                ],
                [
                  'Fällt (LL)',
                  'Fällt mit (LL)',
                  'Echter Verkaufsdruck — Trend gesund',
                  'Mit dem Trend (nicht blind Long)',
                ],
                [
                  'Hält Tief / VAL',
                  'Stürzt stark ab',
                  '**Limit-Käufer saugen auf** (Absorption)',
                  'Auf 5m-Kerzenschluss für **Long** achten',
                ],
                [
                  'Hält Hoch / VAH',
                  'Steigt stark an',
                  '**Limit-Verkäufer saugen auf** (Absorption)',
                  'Auf 5m-Kerzenschluss für **Short** achten',
                ],
                [
                  'Neues Hoch (HH)',
                  'Tieferes Hoch (LH)',
                  '**Käufer-Erschöpfung** (Puste geht aus)',
                  'Kein Long hinterherjagen, Umkehr prüfen',
                ],
              ],
            },
          },
        ],
      },
      {
        title: 'Dein 30-Sekunden-Spickzettel vor dem Klick',
        blocks: [
          {
            steps: [
              {
                title: 'Erst das Level, dann der CVD.',
                text: 'Kein echtes Level (`VAH`, `VAL`, `POC`, `IB`) in der Nähe? Dann Hände stillhalten — CVD allein reicht nicht.',
              },
              {
                title: 'Gleichlauf = Trend. Gegenteil = Mauer.',
                text: 'Gehen Preis und CVD zusammen, lass den Zug fahren. Prallen sie auseinander, steht jemand Großes im Weg.',
              },
              {
                title: 'Geduld bis zum Kerzenschluss.',
                text: 'Der 5m-Footprint und die fertige Kerze geben dir das Go — nicht das nervöse Zucken mitten in der Kerze.',
              },
              {
                title: 'Ein sauberes Setup reicht.',
                text: 'Du musst nicht jeden Move erwischen. Eine einzige glasklare Absorption am Key-Level pro Session ist Gold wert.',
              },
            ],
          },
        ],
      },
      {
        title: 'Selbstcheck: sitzt das?',
        blocks: [
          {
            p: 'Tipp die Frage an, wenn du deine Antwort im Kopf hast. Vier kurze Checks, dann bist du durch.',
          },
          {
            quiz: [
              {
                q: 'Was misst Delta in einer einzelnen Kerze?',
                a: 'Aggressive Käufe am Ask minus aggressive Verkäufe am Bid. Positiv = Käufer waren ungeduldiger.',
              },
              {
                q: 'CVD stürzt ab, der Preis hält aber das VAL. Was ist das?',
                a: 'Bullische Absorption: Limit-Käufer saugen die Market-Sells auf. Long erst nach 5m-Kerzenschluss prüfen.',
              },
              {
                q: 'Preis und CVD machen beide ein neues Hoch. Shortest du?',
                a: 'Nein. Das ist Bestätigung — gesunder Trend. Nicht dagegenstellen.',
              },
              {
                q: 'Worauf stellst du den CVD-Reset in DeepCharts?',
                a: 'Auf Session / Daily. Sonst verzerren alte Vortageswerte den Kontostand.',
              },
            ],
          },
        ],
      },
    ],
    foot: 'Nur zur Erklärung, keine Handelsempfehlung. Übe die Muster zuerst im Replay, bevor du echtes Risiko nimmst.',
  },
];

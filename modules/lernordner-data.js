/* Lernordner: Einsteiger-Guides zum Nachlesen.
   Eine neue Lektion ist ein weiteres Objekt in LERNORDNER_LESSONS.
   Bilder liegen unter assets/lernordner/<ordner>/ und werden über imgDir geholt.
   Block-Arten: p, ul, points, keys, steps, img, table. */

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
];

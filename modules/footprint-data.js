/* Footprint-Schule — Inhalt fuer modules/footprint.js.

   Schwerpunkt: abgeschlossene und offene Auktion (Finished / Unfinished
   Auction) sicher erkennen, dazu die uebrigen Footprint-Muster.
   Gleiche Auszeichnung wie orderflow-data.js: **fett** und `code`.
   Zusaetzlicher Block-Typ `fp`: eine gezeichnete Footprint-Kerze.
     top   Preis der obersten Zeile (MNQ, 0,25er-Schritte)
     rows  [Bid, Ask] je Zeile, von oben nach unten
     zero  Nullen in der obersten/untersten Zeile hervorheben
     mark  [[Zeile, 'b' | 'a'], ...] einzelne Zahlen hervorheben
     poc   Zeile mit dem meisten Volumen umrahmen
     notes { Zeile: 'Text' } Notiz rechts neben der Zeile
   Und `grafik`: eine Erklär-Grafik aus assets/footprint/<file>.svg, antippbar
   zum Vergrößern. Alle sind 800 breit, h ist die Höhe, alt beschreibt das Bild.

   Wichtig: Lektions-IDs ("fp2.1") und Quiz-IDs ("fp2-1") sind Schluessel im
   gespeicherten Fortschritt (dieselbe Zeile orderflow_progress wie Bootcamp
   und Fabio, darum das "fp" davor). Nur anhaengen, nie umnummerieren. */

const FOOTPRINT_PARTS = [
  {
    id: 1,
    title: 'Den Footprint lesen',
    intro: [
      {
        p: 'Bevor du Auktionen erkennst, muss jede Zahl im Footprint sitzen. Dieser Teil dauert 10 Minuten und spart dir später viele Fehler.',
      },
    ],
    lessons: [
      {
        id: 'fp1.1',
        title: 'Was der Footprint zeigt',
        blocks: [
          {
            p: 'Eine normale Kerze zeigt dir vier Preise: Eröffnung, Hoch, Tief und Schluss. Der Footprint schneidet die Kerze in einzelne Preisstufen auf und zeigt auf **jeder Stufe**, wie viele Kontrakte dort gehandelt wurden, getrennt nach Käufern und Verkäufern.',
          },
          {
            grafik: {
              file: 'fp1-1-kerze-zerlegt',
              h: 660,
              alt: 'Links eine normale Kerze mit vier Preisen, rechts dieselbe Kerze als Footprint mit acht Preisstufen',
            },
            cap: 'Dieselbe Kerze zweimal: links mit vier Preisen, rechts aufgeschnitten in 8 Preisstufen.',
          },
          {
            p: '**Wer wird gezählt?** Jeder Handel hat zwei Seiten: eine wartende Limit-Order (passiv) und eine Market-Order (aggressiv), die sie trifft. Der Footprint ordnet jeden Handel der **aggressiven** Seite zu.',
          },
          {
            grafik: {
              file: 'fp1-1-market-trifft-limit',
              h: 540,
              alt: 'Aggressive Verkäufer treffen Kauf-Limits und zählen links, aggressive Käufer treffen Verkaufs-Limits und zählen rechts',
            },
            cap: 'Gezählt wird immer, wer es eilig hat: Verkäufer links, Käufer rechts.',
          },
          {
            table: [
              ['Wer', 'Was er tut', 'Wo es steht'],
              [
                'Aggressiver Verkäufer',
                'verkauft per Market-Order in die wartenden Kauf-Limits (das Gebot, **Bid**)',
                '**links**',
              ],
              [
                'Aggressiver Käufer',
                'kauft per Market-Order die wartenden Verkaufs-Limits (das Angebot, **Ask**)',
                '**rechts**',
              ],
            ],
          },
          {
            fp: {
              top: 21506,
              rows: [
                [0, 9],
                [6, 31],
                [38, 54],
                [72, 91],
                [120, 88],
                [95, 64],
                [57, 22],
                [19, 0],
              ],
            },
            cap: 'Eine Footprint-Kerze mit 8 Preisstufen. Links (rot) die aggressiven Verkäufe, rechts (grün) die aggressiven Käufe.',
          },
          {
            merk: 'Links = wer aggressiv verkauft hat. Rechts = wer aggressiv gekauft hat.',
          },
        ],
      },
      {
        id: 'fp1.2',
        title: 'Eine Zeile lesen',
        blocks: [
          {
            p: 'Jede Zeile hat das Format `Bid x Ask`. Beispiel auf dem Preis 21 504,25:',
          },
          {
            fp: { top: 21504.25, rows: [[42, 118]] },
            cap: 'Eine einzelne Zeile: 42 x 118.',
          },
          {
            ul: [
              '**42** Kontrakte wurden auf diesem Preis aggressiv **verkauft**.',
              '**118** Kontrakte wurden auf diesem Preis aggressiv **gekauft**.',
              '**Volumen der Zeile:** 42 + 118 = 160 Kontrakte.',
              '**Delta der Zeile:** 118 − 42 = **+76**. Auf diesem Preis waren die Käufer aggressiver.',
            ],
          },
          {
            grafik: {
              file: 'fp1-2-zeile-lesen',
              h: 530,
              alt: 'Die Zeile 42 x 118: Volumen 160, Delta plus 76',
            },
            cap: 'Zusammenzählen ergibt das Volumen, Käufe minus Verkäufe ergibt das Delta.',
          },
          {
            p: '**Achtung, Denkfehler:** Jeder Kontrakt hat immer genau einen Käufer und einen Verkäufer. „Mehr Käufer als Verkäufer“ gibt es nicht. Das Delta sagt nur, welche Seite **ungeduldiger** war, also bereit, sofort zum Marktpreis zu handeln.',
          },
          {
            merk: 'Delta zeigt nicht, wer mehr war, sondern wer es eiliger hatte.',
          },
        ],
      },
      {
        id: 'fp1.3',
        title: 'Die ganze Kerze lesen',
        blocks: [
          {
            p: 'Lies jede Footprint-Kerze **immer in derselben Reihenfolge**. So übersiehst du nichts:',
          },
          {
            ol: [
              '**Hoch und Tief:** die oberste und die unterste Zeile. Dort entscheidet sich, ob die Auktion abgeschlossen ist (Teil 2).',
              '**POC der Kerze:** die Zeile mit dem meisten Volumen, meist umrahmt.',
              '**Delta der Kerze:** alle Käufe minus alle Verkäufe, steht meist unter der Kerze.',
              '**Ungleichgewichte:** farbig markierte Zahlen (Teil 3).',
              '**Wo liegt das Volumen?** Im Körper ist normal. Viel Volumen im Docht heißt: Dort wurde viel gehandelt und dann abgelehnt.',
            ],
          },
          {
            fp: {
              top: 21506,
              rows: [
                [0, 9],
                [6, 31],
                [38, 54],
                [72, 91],
                [120, 88],
                [95, 64],
                [57, 22],
                [19, 0],
              ],
              zero: true,
              poc: 4,
              notes: {
                0: '1. Hoch: links 0',
                4: '2. POC: 208 Kontrakte',
                7: '1. Tief: rechts 0',
              },
            },
            cap: 'Delta dieser Kerze: Käufe 359 minus Verkäufe 407 = −48. Der POC (umrahmt) liegt in der Mitte, das Volumen sitzt also im Körper.',
          },
          {
            grafik: {
              file: 'fp1-3-lesereihenfolge',
              h: 710,
              alt: 'Footprint-Kerze mit den fünf Leseschritten: Ränder, POC, Delta, Ungleichgewichte, Lage des Volumens',
            },
            cap: 'Die fünf Leseschritte an derselben Kerze. Gelb umrahmt: Nullen am Rand und POC.',
          },
          {
            merk: 'Immer gleich lesen: Ränder, POC, Delta, Ungleichgewichte, wo das Volumen liegt.',
          },
        ],
      },
      {
        id: 'fp1.4',
        title: 'Richtig einstellen',
        blocks: [
          {
            p: 'Viele Lesefehler kommen von falschen Einstellungen, nicht vom Auge. Die Menüpunkte können in Deepcharts anders heißen, gemeint ist immer dasselbe:',
          },
          {
            table: [
              ['Einstellung', 'Empfehlung', 'Warum'],
              [
                'Anzeige',
                '**Bid x Ask**: zwei Zahlen pro Zeile',
                'Nur so siehst du die Nullen am Rand. In der Anzeige „Delta“ oder „Volumen“ siehst du sie nicht.',
              ],
              [
                'Zeilengröße',
                '**1 Tick pro Zeile** (MNQ: 0,25 Punkte)',
                'Fasst eine Zeile mehrere Ticks zusammen, verschwinden die Nullen fast immer.',
              ],
              [
                'Ungleichgewicht-Schwelle',
                '**300 %**',
                'Üblicher Standard. So sind nur echte Ausrufezeichen markiert.',
              ],
              [
                'Zeitrahmen',
                'so wie in deinem Modell',
                'Wichtig ist die Kerze, die an deinem Level entsteht.',
              ],
            ],
          },
          {
            grafik: {
              file: 'fp1-4-zeilengroesse',
              h: 640,
              alt: 'Bei 1 Tick pro Zeile sieht man die Nullen am Rand, bei 4 Ticks pro Zeile verschwinden sie',
            },
            cap: 'Dieselbe Kerze mit zwei Einstellungen: Bei 4 Ticks pro Zeile sind die Nullen verschwunden.',
          },
          {
            p: '**Kurzer Selbsttest:** Such dir eine Kerze, die stark gefallen ist. Dort sind die **linken** Zahlen meist deutlich größer. Ist es bei dir umgekehrt, stimmt die Anzeige nicht.',
          },
          {
            merk: 'Erst richtig einstellen, dann lesen.',
          },
        ],
      },
    ],
  },
  {
    id: 2,
    title: 'Abgeschlossene und offene Auktion',
    intro: [
      {
        p: 'Das ist der wichtigste Teil. Wir gehen ihn Schritt für Schritt durch, mit dem Warum hinter jeder Null.',
      },
    ],
    lessons: [
      {
        id: 'fp2.1',
        title: 'Warum der Rand der Kerze zählt',
        blocks: [
          {
            p: 'Der Markt ist eine Auktion. Er läuft nach oben, bis keine Käufer mehr nachkommen, und nach unten, bis keine Verkäufer mehr nachkommen. **Hoch und Tief** jeder Kerze sind die Stellen, an denen die Auktion gestoppt hat.',
          },
          {
            p: 'Die entscheidende Frage: **Hat sie dort sauber aufgehört, oder wurde sie nur unterbrochen?** Das zeigt dir die oberste und die unterste Zeile im Footprint.',
          },
          {
            grafik: {
              file: 'fp2-1-auktion-stopp',
              h: 600,
              alt: 'Der Markt stoppt am Hoch und am Tief. Der Rand zeigt, ob die Auktion abgeschlossen oder offen ist',
            },
            cap: 'Am Hoch und am Tief stoppt die Auktion. Der Rand zeigt, ob sie fertig ist oder nur unterbrochen wurde.',
          },
          {
            table: [
              ['Deutsch', 'Englisch', 'Woran du es erkennst'],
              [
                '**Abgeschlossene Auktion**',
                'Finished Auction',
                'In der äußersten Zeile ist **eine Seite 0**.',
              ],
              [
                '**Offene Auktion**',
                'Unfinished Auction',
                'In der äußersten Zeile stehen auf **beiden Seiten Zahlen**.',
              ],
            ],
          },
          {
            fp: {
              top: 21506,
              rows: [
                [0, 9],
                [6, 31],
                [38, 54],
                [72, 91],
                [120, 88],
                [95, 64],
                [57, 22],
                [19, 0],
              ],
              zero: true,
              notes: { 0: 'Hoch: 0 x 9 → abgeschlossen', 7: 'Tief: 19 x 0 → abgeschlossen' },
            },
            cap: 'Beide Ränder abgeschlossen: Oben und unten ist jeweils eine Seite 0.',
          },
          {
            merk: 'Hoch und Tief sind die Stellen, an denen der Markt „Stopp“ gesagt hat. Der Footprint zeigt, ob er es ernst meint.',
          },
        ],
      },
      {
        id: 'fp2.2',
        title: 'Abgeschlossen am Hoch: 0 x Zahl',
        blocks: [
          {
            p: '**So sieht es aus:** In der **obersten** Zeile steht **links (Bid) eine 0** und rechts eine Zahl, zum Beispiel `0 x 9`.',
          },
          {
            fp: {
              top: 21506,
              rows: [
                [0, 9],
                [6, 31],
                [38, 54],
                [72, 91],
              ],
              zero: true,
              notes: { 0: 'links 0: kein Käufer mehr da' },
            },
            cap: 'Der obere Teil einer Kerze. Ganz oben: 0 x 9.',
          },
          {
            p: '**Was ist passiert? Schritt für Schritt:**',
          },
          {
            ol: [
              'Der Preis steigt nur, wenn Käufer die wartenden Verkaufs-Limits abholen. Darum steht am Hoch **rechts fast immer eine Zahl**.',
              'Auf dem höchsten Preis haben die letzten Käufer noch 9 Kontrakte gekauft.',
              'Danach wollte dort **niemand mehr kaufen**, auch nicht mit einem wartenden Kauf-Limit. Ohne Kauf-Limit auf diesem Preis konnte dort auch niemand hineinverkaufen. Darum steht **links 0**.',
              'Ohne neue Käufer rutscht der Preis auf die tieferen Gebote zurück.',
            ],
          },
          {
            grafik: {
              file: 'fp2-2-hoch-abgeschlossen',
              h: 800,
              alt: 'Ablauf am Hoch in drei Schritten bis zur abgeschlossenen Auktion',
            },
            cap: 'Das Hoch in drei Schritten: letzte Käufe, links bleibt eine 0, der Preis rutscht zurück.',
          },
          {
            p: '**Was das heißt:** Ganz oben war nur noch eine Seite aktiv. Es gab dort keinen Handel mehr in beide Richtungen. Die Käufer sind ausgegangen, die Auktion nach oben ist **abgeschlossen**.',
          },
          {
            merk: '0 links am Hoch: Die Käufer sind ausgegangen. Oben ist erledigt.',
          },
        ],
      },
      {
        id: 'fp2.3',
        title: 'Abgeschlossen am Tief: Zahl x 0',
        blocks: [
          {
            p: '**Genau gespiegelt:** In der **untersten** Zeile steht **rechts (Ask) eine 0** und links eine Zahl, zum Beispiel `19 x 0`.',
          },
          {
            fp: {
              top: 21505,
              rows: [
                [120, 88],
                [95, 64],
                [57, 22],
                [19, 0],
              ],
              zero: true,
              notes: { 3: 'rechts 0: kein Verkäufer mehr da' },
            },
            cap: 'Der untere Teil einer Kerze. Ganz unten: 19 x 0.',
          },
          {
            ol: [
              'Der Preis fällt nur, wenn Verkäufer in die wartenden Kauf-Limits verkaufen. Darum steht am Tief **links fast immer eine Zahl**.',
              'Auf dem tiefsten Preis haben die letzten Verkäufer noch 19 Kontrakte verkauft.',
              'Danach wollte dort **niemand mehr verkaufen**, auch nicht mit einem wartenden Verkaufs-Limit. Ohne Verkaufs-Limit konnte dort niemand kaufen. Darum steht **rechts 0**.',
              'Ohne neue Verkäufer steigt der Preis wieder.',
            ],
          },
          {
            grafik: {
              file: 'fp2-3-tief-abgeschlossen',
              h: 800,
              alt: 'Ablauf am Tief in drei Schritten bis zur abgeschlossenen Auktion',
            },
            cap: 'Das Tief in drei Schritten: letzte Verkäufe, rechts bleibt eine 0, der Preis steigt wieder.',
          },
          {
            merk: '0 rechts am Tief: Die Verkäufer sind ausgegangen. Unten ist erledigt.',
          },
        ],
      },
      {
        id: 'fp2.4',
        title: 'Offene Auktion: beide Seiten haben Zahlen',
        blocks: [
          {
            p: '**So sieht es aus:** In der äußersten Zeile steht **keine 0**, zum Beispiel am Hoch `11 x 17` oder am Tief `27 x 18`.',
          },
          {
            fp: {
              top: 21506,
              rows: [
                [11, 17],
                [29, 40],
                [63, 58],
                [104, 97],
                [88, 121],
                [70, 49],
                [44, 31],
                [27, 18],
              ],
              notes: { 0: 'Hoch: 11 x 17 → offen', 7: 'Tief: 27 x 18 → offen' },
            },
            cap: 'Beide Ränder offen: Oben und unten wurde noch auf beiden Seiten gehandelt.',
          },
          {
            p: '**Was das heißt:** Auf dem äußersten Preis gab es noch **Käufer und Verkäufer**. Der Preis hat gedreht, aber nicht, weil eine Seite aufgegeben hat. Die Auktion wurde nur **unterbrochen**.',
          },
          {
            p: '**Warum der Preis oft zurückkommt:** Am offenen Rand war noch Interesse da. Der Markt kehrt häufig dorthin zurück, um die Auktion abzuschließen, also den Rand nochmal zu testen oder darüber hinauszulaufen. Das ist eine **Neigung, keine Garantie**.',
          },
          {
            grafik: {
              file: 'fp2-4-offene-rechnung',
              h: 580,
              alt: 'Der Preis dreht an einem offenen Hoch, fällt und kommt später oft zu diesem Preis zurück',
            },
            cap: 'Ein offenes Hoch zieht den Preis oft noch einmal an. Oft heißt nicht immer.',
          },
          {
            p: '**Verwandt mit Bootcamp-Lektion 4.2:** Ein schwaches Hoch oder Tief im Profil ist dasselbe Prinzip auf größerer Ebene. Siehst du beides am selben Preis, ist die offene Rechnung umso deutlicher.',
          },
          {
            merk: 'Offene Auktion = offene Rechnung. Der Markt kommt sie oft bezahlen.',
          },
        ],
      },
      {
        id: 'fp2.5',
        title: 'Die genaue Regel und die Sonderfälle',
        blocks: [
          {
            p: '**Die genaue Regel:** Schau nur auf die **äußerste** Zeile.',
          },
          {
            ul: [
              'Ist **eine Seite 0** → abgeschlossen.',
              'Sind **beide Seiten größer als 0** → offen.',
            ],
          },
          {
            grafik: {
              file: 'fp2-5-entscheidung',
              h: 710,
              alt: 'Entscheidungsweg: Kerze geschlossen, äußerste Zeile lesen, eine Seite 0 heißt abgeschlossen, sonst offen',
            },
            cap: 'Die Regel als Weg: Kerzenschluss abwarten, äußerste Zeile lesen, nach der 0 schauen.',
          },
          {
            p: '**In der Praxis** ist die Null am Hoch fast immer links und am Tief fast immer rechts (siehe 2.2 und 2.3). Daher der Merksatz: **Am Hoch schau links, am Tief schau rechts.**',
          },
          {
            table: [
              ['Am Rand steht', 'Bewertung', 'Hinweis'],
              ['`0 x 9` am Hoch', '**abgeschlossen**', 'der Normalfall'],
              ['`11 x 17` am Hoch', '**offen**', 'beide Seiten aktiv'],
              [
                '`1 x 15` am Hoch',
                '**technisch offen**',
                'Eine 1 ist keine 0. Manche Trader nennen das „fast abgeschlossen“. Leg dir eine feste Regel fest und bleib dabei.',
              ],
              [
                '`6 x 0` am Hoch',
                '**abgeschlossen** (selten)',
                'Eine Seite ist 0. Kommt kaum vor, eher in sehr ruhigen Phasen.',
              ],
              ['`19 x 0` am Tief', '**abgeschlossen**', 'der Normalfall'],
              ['`27 x 18` am Tief', '**offen**', 'beide Seiten aktiv'],
            ],
          },
          {
            grafik: {
              file: 'fp2-5-beispiele',
              h: 820,
              alt: 'Sechs Beispiele für den Rand einer Kerze und ihre Bewertung',
            },
            cap: 'Alle Fälle aus der Tabelle auf einen Blick. Gelb = abgeschlossen, gestrichelt = offen.',
          },
          {
            p: '**Die vier Stolperfallen:**',
          },
          {
            ul: [
              '**Laufende Kerze:** Eine 0 am Hoch kann Sekunden später eine 3 sein. Bewerte erst **nach Kerzenschluss**.',
              '**Zeilen zu grob:** Mit mehreren Ticks pro Zeile siehst du fast nie eine 0. Stell **1 Tick** ein.',
              '**Falsche Zeile:** Nur die allerletzte Zeile zählt, nicht die zweitletzte.',
              '**Jede Kerze bewertet:** Auf dem 1-Minuten-Chart gibt es Hunderte offene Auktionen. Wichtig sind nur die an Wendepunkten, am Session-Hoch und -Tief und an deinen Levels.',
            ],
          },
          {
            merk: 'Eine Seite 0 = abgeschlossen. Beide Seiten über 0 = offen. Bewertet wird erst nach Kerzenschluss.',
          },
        ],
      },
      {
        id: 'fp2.6',
        title: 'So nutzt du es im Trade',
        blocks: [
          {
            p: 'Die Auktion am Rand ist **kein Einstieg für sich allein**. Sie ist eine Information, die dein Modell bestätigt oder dir ein Ziel gibt.',
          },
          {
            table: [
              ['Situation', 'Was du daraus machst'],
              [
                'Offene Auktion am Session-Hoch oder -Tief',
                'Linie ziehen. Möglicher Magnet und ein gutes **Ziel** für Trades in diese Richtung.',
              ],
              [
                'Offene Auktion auf der anderen Seite deines Trades',
                'Rechne damit, dass der Preis diesen Rand nochmal testen will, bevor er in deine Richtung läuft.',
              ],
              [
                'Abgeschlossene Auktion an deinem Level (z. B. VAH)',
                '**Bestätigung:** Die Seite, gegen die du handeln willst, ist ausgegangen. Zusammen mit Erschöpfung oder Absorption (Teil 3) stärker.',
              ],
              ['Abgeschlossene Auktion mitten im Nirgendwo', 'Keine Bedeutung. Weiter beobachten.'],
            ],
          },
          {
            grafik: {
              file: 'fp2-6-offen-als-ziel',
              h: 640,
              alt: 'Eine offene Auktion am Session-Hoch dient als mögliches Ziel für einen Long-Trade',
            },
            cap: 'Offen am Session-Hoch: Die Linie ist ein mögliches Ziel. Der Einstieg kommt aus deinem Modell.',
          },
          {
            grafik: {
              file: 'fp2-6-bestaetigung-vah',
              h: 620,
              alt: 'Der Preis erreicht die Value Area High, die Auktion ist dort abgeschlossen und der Preis dreht Richtung POC',
            },
            cap: 'Abgeschlossen an der VAH: Das bestätigt die Idee, dass der Preis in die Value Area zurückdreht.',
          },
          {
            p: '**Wann ist eine offene Auktion erledigt?** Sobald der Preis zurückkommt und **über** den alten Rand handelt (am Hoch) bzw. **darunter** (am Tief). Dann kannst du die Linie löschen.',
          },
          {
            p: 'Lernstoff, keine Anlageberatung. Jeder Trade braucht einen Stop.',
          },
          {
            merk: 'Offen = mögliches Ziel. Abgeschlossen = Bestätigung. Beides nur an wichtigen Stellen.',
          },
        ],
      },
    ],
  },
  {
    id: 3,
    title: 'Weitere Muster im Footprint',
    intro: [
      {
        p: 'Die Auktion am Rand wird stark, wenn sie mit diesen Mustern zusammenkommt.',
      },
    ],
    lessons: [
      {
        id: 'fp3.1',
        title: 'Ungleichgewicht: schräg vergleichen',
        blocks: [
          {
            p: '**Was ist das?** Auf einem Preis war eine Seite viel aggressiver als die andere, meist mindestens 3-mal so stark (300 %).',
          },
          {
            p: '**Du vergleichst schräg, nicht waagrecht.** Der Grund: Ein Käufer kauft am Angebot, das liegt einen Tick über dem Gebot. Käufe auf einem Preis und Verkäufe einen Tick darunter passieren also im selben Moment, nur auf beiden Seiten.',
          },
          {
            ul: [
              '**Kauf-Ungleichgewicht:** rechte Zahl (Ask) einer Zeile gegen die linke Zahl (Bid) **eine Zeile darunter**.',
              '**Verkaufs-Ungleichgewicht:** linke Zahl (Bid) einer Zeile gegen die rechte Zahl (Ask) **eine Zeile darüber**.',
            ],
          },
          {
            fp: {
              top: 21503,
              rows: [
                [20, 36],
                [31, 180],
                [45, 52],
                [48, 40],
              ],
              mark: [
                [1, 'a'],
                [2, 'b'],
              ],
              notes: { 1: '180 Käufe …', 2: '… gegen 45 Verkäufe darunter' },
            },
            cap: 'Rechnung: 180 ÷ 45 = 4, also 400 %. Das ist mehr als 300 % → Kauf-Ungleichgewicht auf 21 502,75.',
          },
          {
            grafik: {
              file: 'fp3-1-kauf-schraeg',
              h: 540,
              alt: 'Kauf-Ungleichgewicht: schräg verglichen 180 ÷ 45 = 4',
            },
            cap: 'Kauf: rechte Zahl gegen die linke Zahl eine Zeile darunter.',
          },
          {
            grafik: {
              file: 'fp3-1-verkauf-schraeg',
              h: 540,
              alt: 'Verkaufs-Ungleichgewicht: schräg verglichen 168 ÷ 42 = 4',
            },
            cap: 'Verkauf: linke Zahl gegen die rechte Zahl eine Zeile darüber.',
          },
          {
            p: '**Der häufigste Fehler:** waagrecht vergleichen. 31 x 180 in derselben Zeile ist zwar auch ein großer Unterschied, aber das ist **nicht** die Rechnung der Plattform.',
          },
          {
            merk: 'Ungleichgewicht immer schräg: Käufe gegen die Verkäufe darunter, Verkäufe gegen die Käufe darüber.',
          },
        ],
      },
      {
        id: 'fp3.2',
        title: 'Gestapelte Ungleichgewichte',
        blocks: [
          {
            p: '**Was ist das?** 3 oder mehr Ungleichgewichte **direkt übereinander** auf derselben Seite. Das zeigt starken, einseitigen Druck über mehrere Preise.',
          },
          {
            fp: {
              top: 21504,
              rows: [
                [18, 25],
                [22, 140],
                [30, 155],
                [35, 120],
                [28, 40],
                [33, 29],
              ],
              mark: [
                [1, 'a'],
                [2, 'a'],
                [3, 'a'],
              ],
              notes: { 2: '3 Kauf-Ungleichgewichte übereinander' },
            },
            cap: '140 ÷ 30, 155 ÷ 35 und 120 ÷ 28: jeweils über 300 %. Die Zone von 21 503,25 bis 21 503,75 ist eine Kaufzone.',
          },
          {
            grafik: {
              file: 'fp3-2-gestapelt-zone',
              h: 560,
              alt: 'Drei Kauf-Ungleichgewichte übereinander bilden eine Kaufzone, die beim Rücklauf oft verteidigt wird',
            },
            cap: 'Aus drei Ungleichgewichten übereinander wird eine Zone, die du nach rechts verlängerst.',
          },
          {
            ul: [
              'Kommt der Preis später in die Zone zurück, wird sie oft **verteidigt**: als Unterstützung (Kauf) oder Widerstand (Verkauf).',
              'Fällt der Preis durch eine Kaufzone durch und hält sie nicht, sitzen dort viele Käufer im Minus. Das sind **gefangene Trader** (Bootcamp 6.2).',
            ],
          },
          {
            grafik: {
              file: 'fp3-2-zone-haelt-oder-bricht',
              h: 560,
              alt: 'Links verteidigen Käufer die Kaufzone, rechts fällt der Preis durch und Käufer sind gefangen',
            },
            cap: 'Links hält die Zone, rechts fällt der Preis durch und die Käufer sitzen fest.',
          },
          {
            merk: 'Ein Ungleichgewicht ist ein Ausrufezeichen. Drei übereinander sind eine Zone.',
          },
        ],
      },
      {
        id: 'fp3.3',
        title: 'Delta der Kerze und Delta-Divergenz',
        blocks: [
          {
            p: '**Delta der Kerze** = alle Käufe (rechts) minus alle Verkäufe (links). Positiv heißt: Käufer waren aggressiver. Negativ heißt: Verkäufer waren aggressiver.',
          },
          {
            p: '**Spannend wird es, wenn Kerze und Delta nicht zusammenpassen (Divergenz):**',
          },
          {
            grafik: {
              file: 'fp3-3-kerze-gegen-delta',
              h: 560,
              alt: 'Divergenz: grüne Kerze mit negativem Delta und rote Kerze mit positivem Delta',
            },
            cap: 'Kerze und Delta zeigen in verschiedene Richtungen: Jemand hält still dagegen.',
          },
          {
            table: [
              ['Kerze', 'Delta', 'Was es heißt'],
              [
                'grün',
                'stark negativ',
                'Verkäufer drückten, aber der Preis stieg. Passive Käufer haben alles aufgefangen (Absorption).',
              ],
              [
                'rot',
                'stark positiv',
                'Käufer drückten, aber der Preis fiel. Passive Verkäufer haben alles aufgefangen.',
              ],
              ['neues Tief', 'schwächer als beim letzten Tief', 'Die Verkäufer verlieren Kraft.'],
            ],
          },
          {
            grafik: {
              file: 'fp3-3-schwaecheres-tief',
              h: 580,
              alt: 'Der Preis macht ein tieferes Tief, das negative Delta ist aber schwächer als beim ersten Tief',
            },
            cap: 'Der Preis fällt tiefer, der Verkaufsdruck wird aber kleiner.',
          },
          {
            merk: 'Passt das Delta nicht zur Kerze, hat jemand still dagegengehalten.',
          },
        ],
      },
      {
        id: 'fp3.4',
        title: 'Absorption: Da hält jemand dagegen',
        blocks: [
          {
            p: '**Was ist das?** Eine Seite drückt mit viel aggressivem Volumen, aber der Preis kommt **nicht weiter**. Die Gegenseite fängt alles mit wartenden Limits auf.',
          },
          {
            fp: {
              top: 21502,
              rows: [
                [40, 52],
                [96, 44],
                [180, 61],
                [420, 75],
                [610, 58],
              ],
              mark: [
                [3, 'b'],
                [4, 'b'],
              ],
              notes: { 4: 'riesige Verkäufe, aber kein tieferer Preis' },
            },
            cap: 'Absorption am Tief: Über 1.000 Kontrakte werden auf die letzten zwei Preise geworfen, trotzdem fällt der Preis nicht weiter.',
          },
          {
            grafik: {
              file: 'fp3-4-absorption',
              h: 590,
              alt: 'Viel Verkaufsdruck trifft auf eine Mauer aus Kauf-Limits, der Preis fällt nicht weiter und dreht oft',
            },
            cap: 'Absorption am Tief: Die Verkäufe prallen an wartenden Kauf-Limits ab.',
          },
          {
            p: '**Woran du es erkennst:** viel Volumen und starkes Delta auf wenigen Preisen am Rand, der Preis bewegt sich aber nicht weiter. Danach dreht der Preis oft in die Gegenrichtung.',
          },
          {
            merk: 'Viel Druck, keine Bewegung = Absorption.',
          },
        ],
      },
      {
        id: 'fp3.5',
        title: 'Erschöpfung: Da kommt keiner mehr',
        blocks: [
          {
            p: '**Was ist das?** Zum Rand hin werden die Zahlen auf der aggressiven Seite immer **kleiner**. Die Bewegung läuft aus, weil keiner mehr nachkommt.',
          },
          {
            fp: {
              top: 21506,
              rows: [
                [0, 2],
                [3, 6],
                [9, 15],
                [21, 34],
                [40, 60],
                [55, 72],
              ],
              zero: true,
              notes: { 0: 'oben nur noch 0 x 2', 3: 'Käufe: 72 → 60 → 34 → 15 → 6 → 2' },
            },
            cap: 'Erschöpfung am Hoch plus abgeschlossene Auktion: Die Käufe schrumpfen von 72 auf 2, ganz oben steht 0 x 2.',
          },
          {
            grafik: {
              file: 'fp3-5-erschoepfung',
              h: 600,
              alt: 'Zum Hoch hin schrumpfen die Käufe von 72 auf 2, links oben steht eine 0',
            },
            cap: 'Erschöpfung am Hoch: Die Balken der Käufer werden nach oben immer kürzer.',
          },
          {
            p: '**Das stärkste Bild:** Erschöpfung und abgeschlossene Auktion **zusammen** an deinem Level. Dann sagt der Footprint klar: Die Seite ist leer.',
          },
          {
            merk: 'Absorption heißt „da hält jemand dagegen“, Erschöpfung heißt „da kommt keiner mehr“.',
          },
        ],
      },
      {
        id: 'fp3.6',
        title: 'Wo das Volumen in der Kerze liegt',
        blocks: [
          {
            p: 'Der **POC der Kerze** ist die Zeile mit dem meisten Volumen. Seine Lage verrät viel:',
          },
          {
            table: [
              ['POC liegt …', 'Was es heißt'],
              ['in der Mitte des Körpers', 'normale, ausgeglichene Kerze'],
              [
                'oben im Docht',
                'Oben wurde viel gehandelt und dann abgelehnt. Wer dort gekauft hat, liegt im Minus.',
              ],
              [
                'unten im Docht',
                'Unten wurde viel gehandelt und dann abgelehnt. Wer dort verkauft hat, liegt im Minus.',
              ],
            ],
          },
          {
            grafik: {
              file: 'fp3-6-poc-lage',
              h: 760,
              alt: 'Drei Kerzen mit POC in der Mitte, im oberen Docht und im unteren Docht',
            },
            cap: 'Gelb ist der POC der Kerze: in der Mitte, im oberen Docht oder im unteren Docht.',
          },
          {
            p: 'Kommt der Preis später zu einem solchen Docht-POC zurück, wird er oft zum Widerstand oder zur Unterstützung. Viele, die dort falsch lagen, steigen beim Wiedersehen aus.',
          },
          {
            grafik: {
              file: 'fp3-6-docht-poc-rueckkehr',
              h: 580,
              alt: 'Der Preis kehrt zum POC im oberen Docht zurück und dreht dort oft',
            },
            cap: 'Der Docht-POC als Linie nach rechts: Beim Wiedersehen dreht der Preis dort oft.',
          },
          {
            merk: 'Viel Volumen im Docht ist kein Zufall. Merk dir den Preis.',
          },
        ],
      },
    ],
  },
  {
    id: 4,
    title: 'Praxis',
    intro: [],
    lessons: [
      {
        id: 'fp4.1',
        title: 'Dein Ablauf live in Deepcharts',
        blocks: [
          {
            ol: [
              '**Vorher:** Session-Hoch und -Tief, Vortag und Volumenprofil-Levels (POC, VAH, VAL) markieren.',
              '**Einstellung prüfen:** Bid x Ask, 1 Tick pro Zeile.',
              '**Preis erreicht ein Level:** Kerzenschluss abwarten.',
              '**Ränder lesen:** Hoch → links eine 0? Tief → rechts eine 0? Beide Seiten über 0 → offen.',
              '**Dazu prüfen:** Erschöpfung? Absorption? Ungleichgewichte?',
              '**Offene Auktion an wichtiger Stelle:** Linie ziehen, als mögliches Ziel notieren.',
              '**Abgeschlossene Auktion an deinem Level:** Bestätigung für dein Modell, nicht der Einstieg allein.',
            ],
          },
          {
            grafik: {
              file: 'fp4-1-ablauf',
              h: 910,
              alt: 'Ablauf in vier Schritten: Level, Kerzenschluss, Rand, Zusatz-Muster, dann offen oder abgeschlossen',
            },
            cap: 'Der Ablauf als Spickzettel: vier Schritte, zwei mögliche Ergebnisse.',
          },
          {
            merk: 'Level, Kerzenschluss, Rand, Zusatz-Muster. Immer in dieser Reihenfolge.',
          },
        ],
      },
      {
        id: 'fp4.2',
        title: 'So übst du jeden Tag',
        blocks: [
          {
            ul: [
              '**Trainer, 5 Minuten:** 20 Kerzen „Auktion“ und 10 Kerzen „Ungleichgewicht“. Ziel: 95 % richtig, ohne nachzudenken.',
              '**Nach der Session:** 3 Screenshots von Hochs und Tiefs an deinen Levels in dein Journal. Jeweils notieren: abgeschlossen oder offen, und was danach passiert ist.',
              '**Am Samstag:** die Screenshots der Woche durchgehen. Wie oft kam der Preis zu offenen Auktionen zurück?',
            ],
          },
          {
            grafik: {
              file: 'fp4-2-uebungsplan',
              h: 640,
              alt: 'Übungsplan: täglich Trainer, nach der Session Screenshots, am Samstag die Woche auswerten',
            },
            cap: 'Dein Übungsplan für die Woche.',
          },
          {
            merk: 'Erkennen lernst du im Trainer. Vertrauen lernst du im Journal.',
          },
        ],
      },
    ],
  },
];

const FOOTPRINT_QUIZ = {
  1: [
    {
      id: 'fp1-1',
      q: 'Wo stehen im Footprint die aggressiven Verkäufe?',
      o: ['Links (Bid)', 'Rechts (Ask)', 'Unter der Kerze', 'In der Mitte der Zeile'],
      e: 'Links steht, was per Market-Order in die wartenden Kauf-Limits (Bid) verkauft wurde.',
    },
    {
      id: 'fp1-2',
      q: 'Eine Zeile zeigt 42 x 118. Wie groß ist das Delta dieser Zeile?',
      o: ['+76', '−76', '160', '2,8'],
      e: 'Delta = Käufe minus Verkäufe = 118 − 42 = +76.',
    },
    {
      id: 'fp1-3',
      q: 'Was sagt dir ein positives Delta?',
      o: [
        'Die Käufer waren aggressiver, also ungeduldiger',
        'Es gab mehr Käufer als Verkäufer',
        'Der Preis steigt sicher weiter',
        'Es wurde mehr Volumen gehandelt als sonst',
      ],
      e: 'Jeder Kontrakt hat einen Käufer und einen Verkäufer. Delta zeigt nur, wer per Market-Order gehandelt hat.',
    },
    {
      id: 'fp1-4',
      q: 'Welche Zeilengröße brauchst du, um Nullen am Rand sicher zu sehen?',
      o: ['1 Tick pro Zeile', '4 Ticks pro Zeile', '10 Ticks pro Zeile', 'Das ist egal'],
      e: 'Fasst eine Zeile mehrere Ticks zusammen, verschwinden die Nullen fast immer.',
    },
    {
      id: 'fp1-5',
      q: 'Was ist der POC einer Footprint-Kerze?',
      o: [
        'Die Zeile mit dem meisten Volumen',
        'Der Schlusskurs',
        'Die Zeile mit dem größten Delta',
        'Das Hoch der Kerze',
      ],
      e: 'POC = Point of Control, die Preisstufe mit dem meisten gehandelten Volumen.',
    },
    {
      id: 'fp1-6',
      q: 'Welche Orders zählt der Footprint als Käufe oder Verkäufe?',
      o: [
        'Die aggressiven Market-Orders',
        'Nur die wartenden Limit-Orders',
        'Alle Orders im Orderbuch',
        'Nur Stop-Orders',
      ],
      e: 'Jeder Handel wird der aggressiven Seite zugeordnet, also der Market-Order.',
    },
  ],
  2: [
    {
      id: 'fp2-1',
      q: 'Oberste Zeile der Kerze: 0 x 9. Wie ist das Hoch?',
      o: ['Abgeschlossen', 'Offen', 'Ein Kauf-Ungleichgewicht', 'Absorption'],
      e: 'Eine Seite ist 0. Am Hoch steht die Null typisch links: Die Käufer sind ausgegangen.',
    },
    {
      id: 'fp2-2',
      q: 'Oberste Zeile der Kerze: 11 x 17. Wie ist das Hoch?',
      o: ['Offen', 'Abgeschlossen', 'Erschöpft', 'Das kann man nicht sagen'],
      e: 'Beide Seiten sind größer als 0. Oben wurde noch in beide Richtungen gehandelt.',
    },
    {
      id: 'fp2-3',
      q: 'Unterste Zeile der Kerze: 19 x 0. Wie ist das Tief?',
      o: ['Abgeschlossen', 'Offen', 'Verkaufs-Ungleichgewicht', 'Ungültig'],
      e: 'Am Tief steht die Null typisch rechts: Die Verkäufer sind ausgegangen.',
    },
    {
      id: 'fp2-4',
      q: 'Unterste Zeile der Kerze: 27 x 18. Wie ist das Tief?',
      o: ['Offen', 'Abgeschlossen', 'Absorption', 'Erschöpft'],
      e: 'Keine 0, beide Seiten aktiv: Die Auktion unten wurde nur unterbrochen.',
    },
    {
      id: 'fp2-5',
      q: 'Oberste Zeile: 1 x 15. Wie bewertest du das nach der genauen Regel?',
      o: [
        'Technisch offen, denn 1 ist keine 0',
        'Abgeschlossen',
        'Kauf-Ungleichgewicht',
        'Ungültige Kerze',
      ],
      e: 'Nach der Regel zählt nur die 0. Manche nennen 1 oder 2 „fast abgeschlossen“. Wichtig ist eine feste Regel.',
    },
    {
      id: 'fp2-6',
      q: 'Warum steht am Hoch fast immer rechts (Ask) eine Zahl?',
      o: [
        'Weil der Preis nur steigt, wenn Käufer die Verkaufs-Limits abholen',
        'Weil die Plattform das so einstellt',
        'Weil Verkäufer am Hoch immer aktiv sind',
        'Das ist Zufall',
      ],
      e: 'Ohne aggressive Käufe auf dem höchsten Preis wäre dieser Preis nie gehandelt worden.',
    },
    {
      id: 'fp2-7',
      q: 'Was bedeutet eine offene Auktion am Session-Hoch?',
      o: [
        'Ein möglicher Magnet: Der Preis kommt oft zurück, um sie abzuschließen',
        'Sofort short gehen',
        'Das Hoch hält garantiert',
        'Nichts, das ist nur Rauschen',
      ],
      e: 'Am Rand war noch Interesse. Das ist eine Neigung, keine Garantie, und ein mögliches Ziel.',
    },
    {
      id: 'fp2-8',
      q: 'Wann bewertest du den Rand einer Kerze?',
      o: [
        'Nach Kerzenschluss',
        'Sobald die Kerze beginnt',
        'In der Mitte der Kerze',
        'Erst am Tagesende',
      ],
      e: 'Solange die Kerze läuft, kann aus einer 0 noch eine Zahl werden.',
    },
    {
      id: 'fp2-9',
      q: 'Oberste Zeile: 6 x 0. Wie ist das Hoch nach der genauen Regel?',
      o: [
        'Abgeschlossen, eine Seite ist 0 (selten)',
        'Offen',
        'Verkaufs-Ungleichgewicht',
        'Ungültig',
      ],
      e: 'Die Regel heißt: eine Seite 0 = abgeschlossen. Am Hoch ist die Null aber fast immer links.',
    },
    {
      id: 'fp2-10',
      q: 'Wann ist eine offene Auktion am Hoch erledigt?',
      o: [
        'Wenn der Preis zurückkommt und über dem alten Hoch handelt',
        'Nach einer Stunde',
        'Automatisch am nächsten Tag',
        'Nie',
      ],
      e: 'Sobald über dem alten Rand gehandelt wurde, ist die Auktion dort abgeschlossen. Linie löschen.',
    },
  ],
  3: [
    {
      id: 'fp3-1',
      q: 'Wie vergleichst du für ein Kauf-Ungleichgewicht?',
      o: [
        'Käufe (Ask) einer Zeile gegen Verkäufe (Bid) eine Zeile darunter',
        'Links gegen rechts in derselben Zeile',
        'Käufe gegen die Käufe der Kerze davor',
        'Volumen gegen Delta',
      ],
      e: 'Schräg: Käufe auf Preis P gegen Verkäufe auf P minus 1 Tick.',
    },
    {
      id: 'fp3-2',
      q: 'Zeile oben: 20 x 150. Zeile darunter: 40 x 55. Ist 150 ein Kauf-Ungleichgewicht (300 %)?',
      o: [
        'Ja, 150 gegen 40 ist 3,75-mal',
        'Nein, 150 gegen 20 zählt',
        'Nein, 150 gegen 55 ist zu wenig',
        'Das kann man nicht sagen',
      ],
      e: 'Schräg: 150 (Käufe oben) ÷ 40 (Verkäufe darunter) = 3,75, also 375 %.',
    },
    {
      id: 'fp3-3',
      q: 'Wie vergleichst du für ein Verkaufs-Ungleichgewicht?',
      o: [
        'Verkäufe (Bid) einer Zeile gegen Käufe (Ask) eine Zeile darüber',
        'Verkäufe gegen Käufe in derselben Zeile',
        'Verkäufe gegen Verkäufe eine Zeile darunter',
        'Verkäufe gegen das Delta',
      ],
      e: 'Gespiegelt zum Kauf-Ungleichgewicht: Verkäufe auf P gegen Käufe auf P plus 1 Tick.',
    },
    {
      id: 'fp3-4',
      q: 'Ab wann sprichst du von gestapelten Ungleichgewichten?',
      o: [
        '3 oder mehr direkt übereinander auf derselben Seite',
        '2 irgendwo in der Kerze',
        'Mindestens 5 in der ganzen Session',
        'Schon bei einem einzigen',
      ],
      e: 'Drei übereinander bilden eine Zone, die oft verteidigt wird.',
    },
    {
      id: 'fp3-5',
      q: 'Die Kerze schließt grün, das Delta ist aber stark negativ. Was heißt das?',
      o: [
        'Passive Käufer haben die aggressiven Verkäufe aufgefangen',
        'Die Käufer waren aggressiver',
        'Die Plattform zeigt falsch an',
        'Die Käufer sind erschöpft',
      ],
      e: 'Delta-Divergenz: Viel Verkaufsdruck, trotzdem stieg der Preis. Das ist Absorption.',
    },
    {
      id: 'fp3-6',
      q: 'Zum Hoch hin werden die Käufe immer kleiner, ganz oben steht 0 x 2. Was siehst du?',
      o: [
        'Erschöpfung der Käufer plus abgeschlossene Auktion',
        'Absorption',
        'Kauf-Ungleichgewicht',
        'Offene Auktion',
      ],
      e: 'Die Käufe schrumpfen bis fast nichts, und links steht oben eine 0: Die Käufer sind leer.',
    },
  ],
};

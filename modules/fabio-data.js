/* Fabio-Kurs — Inhalt fuer modules/fabio.js.

   Zusammengefasst aus Christians Ordner "Fabio Trading": PropModel.pdf,
   Ordertrack Model.pdf + Backtest, Prop Firm Risk Protocol.pdf,
   prop_firm_methodologies.pdf, Lektionen 1–9 und den zwei Extra-Videos.
   Gleiche Auszeichnung wie orderflow-data.js: **fett** und `code`.

   Wichtig: Lektions-IDs ("f2.1") und Quiz-IDs ("f2-1") sind Schluessel im
   gespeicherten Fortschritt (dieselbe Zeile wie das Orderflow-Bootcamp, darum
   das "f" davor). Nur anhaengen, nie umnummerieren. */

const FABIO_PARTS = [
  {
    id: 1,
    title: 'Fabios Ansatz',
    intro: [],
    lessons: [
      {
        id: 'f1.1',
        title: 'Was in deinem Ordner steckt',
        blocks: [
          {
            p: 'Dieser Kurs fasst deinen Ordner **Fabio Trading** auf Deutsch zusammen: vier PDFs, ein Backtest, 9 kurze Lektionen und zwei lange Extra-Videos. Die 32 Live-Sessions (ca. 55 Stunden) stehen zusammengefasst in Teil 8.',
          },
          {
            table: [
              ['Unterlage', 'Worum es geht'],
              [
                '**PropModel.pdf**',
                'Fabios Scalping-System für Prop-Konten: Limit-Order am Wertbereich der 40-Range-Kerze, 1:1',
              ],
              [
                '**Ordertrack Model.pdf** + Backtest',
                'Ein Community-Mitglied hat den Ordertrack-Ansatz in Regeln gefasst und 200 Trades getestet',
              ],
              [
                '**Prop Firm Risk Protocol.pdf**',
                'Wie du ein Prop-Konto am Leben hältst: eigene Grenzen, Stufen, Not-Aus',
              ],
              ['**Prop-Firm-Methoden.pdf**', 'Zwei Wege: festes Tagesziel oder auf Leistung gehen'],
              ['**Lektionen 1–9**', 'Live-Mitschnitte: Gamma + Ordertrack, wie er Trades führt'],
              ['**Extra-Videos**', 'Prop-Scalping-Modell im Test und eine Wochen-Analyse'],
            ],
          },
          {
            p: 'Alle Zeiten sind Wiener Zeit. Die New-Yorker Hauptsitzung beginnt um 15:30.',
          },
          {
            p: 'Lernstoff, keine Anlageberatung. Jeder Trade braucht einen Stop.',
          },
          { merk: 'Lies Teil für Teil, und such das Gelernte am nächsten Tag am MNQ-Chart.' },
        ],
      },
      {
        id: 'f1.2',
        title: 'Seine Denkweise in 3 Schritten',
        blocks: [
          {
            p: 'Egal ob Scalping-Modell oder großer Gamma-Trade: Fabio geht immer gleich vor.',
          },
          {
            ol: [
              '**Kontext – in welche Richtung?** Profil der Vortage, Null-Gamma-Linie (Zero Gamma), Netto-Gamma (Net GEX), Bruch der IVB (Initial Value Balance, Wertbereich der ersten Handelsphase).',
              '**Ort – wo?** Dort, wo die Auktion gekippt ist: Absorption, Wertbereich-Rand (VAH/VAL), dünne Zonen (LVN).',
              '**Auslöser – wann?** Orderflow bestätigt: Delta dreht, Käufer bzw. Verkäufer übernehmen die Kontrolle, die neue Kerze hat ihren Wertbereich höher bzw. tiefer.',
            ],
          },
          {
            p: 'Dazu kommt sein Risiko-Stil: **früh absichern, Gewinner laufen lassen, nach Regeln aufhören.**',
          },
          { merk: 'Richtung vom Kontext, Einstieg vom Orderflow, Ausstieg nach Plan.' },
        ],
      },
    ],
  },
  {
    id: 2,
    title: 'Das Prop-Modell (40R-Scalping)',
    intro: [
      {
        p: 'Quelle: *PropModel.pdf*. Ein Scalping-System mit hoher Trefferquote für Prop-Konten, gebaut auf Auktionstheorie und Orderflow.',
      },
    ],
    lessons: [
      {
        id: 'f2.1',
        title: 'Die Idee',
        blocks: [
          {
            p: '**Was ist das?** Auf **40-Range-Kerzen** (jede Kerze ist genau 40 Ticks groß, egal wie lange das dauert) legst du eine **Limit-Order an den Wertbereich-Rand der gerade geschlossenen Kerze**. Schnell rein, schnell raus, immer 1:1.',
          },
          {
            table: [
              ['', 'Long', 'Short'],
              ['**Einstieg**', 'Limit am **VAH** der geschlossenen Kerze', 'Limit am **VAL**'],
              ['**Stop**', '**VAL** derselben Kerze (oder Kerzentief)', 'VAH (oder Kerzenhoch)'],
              ['**Ziel**', '1:1, automatisch per OCO', '1:1'],
            ],
          },
          {
            p: '**Wo funktioniert es?** In klaren **Trendmärkten** (die Wertbereiche stapeln sich in eine Richtung) und an **Schlüsselmarken für Gegenbewegungen** (das Delta dreht und der Wertbereich wandert gegen den alten Trend).',
          },
          {
            p: 'Wirst du nicht gefüllt, **läufst du dem Preis nicht hinterher.** Das gehört dazu.',
          },
          {
            merk: 'Limit am Wertbereich-Rand, Stop am anderen Rand, 1:1 – und nie hinterherlaufen.',
          },
        ],
      },
      {
        id: 'f2.2',
        title: 'Chart und OCO einstellen',
        blocks: [
          { p: '**Chart in Deepcharts:**' },
          {
            ul: [
              'Vorlage **OrderTrack** laden',
              'Kerzen: **40 Range** (Range-Kerzen, nicht Zeit)',
              'Volumen-POC an, Delta-POC an, Delta-Kerzen an',
              'Order Flow Analyzer → *Value Area*: „Show Line“ und „Highlight“ an, damit VAH und VAL auf jeder Kerze sichtbar sind',
            ],
          },
          {
            p: 'Fabio sagt im Test-Video: Das geht auf **jeder** Orderflow-Plattform. Du brauchst nur Gesamtvolumen, Wertbereich und Delta pro 40R-Kerze.',
          },
          {
            p: '**OCO einstellen** (One-Cancels-Other: Stop und Ziel hängen zusammen, fällt eins, wird das andere gelöscht):',
          },
          {
            ul: [
              'OCO-Strategie **an**, Modus **SL/TP**',
              'Stop und Ziel in **Geld**, z. B. 250 $ und 250 $',
              'Die Stückzahl rechnet die Software selbst aus',
              'Einstieg als **Limit** am VAH (Long) bzw. VAL (Short)',
            ],
          },
          {
            p: '**Größe:** 50k-Prop-Konto · 250 $ pro Trade · Tagesdeckel 6R = **1.500 $**. Wegen der 50-%-Konsistenzregel vieler Prop Firms ist das meist der höchste erlaubte Tagesgewinn.',
          },
          { merk: 'Stop und Ziel stehen in Geld fest, bevor die Order rausgeht.' },
        ],
      },
      {
        id: 'f2.3',
        title: 'Die 3 Bedingungen',
        blocks: [
          {
            p: 'Die Limit-Order kommt **nur**, wenn alle drei auf der schließenden 40R-Kerze passen.',
          },
          {
            ol: [
              '**Die Auktion dreht (Auction Flip):** Das Delta kippt. Käufer übernehmen von den Verkäufern (Long) oder umgekehrt (Short).',
              '**Der Wertbereich verschiebt sich:** Der Wertbereich der neuen Kerze liegt **höher** als der der vorigen (Long) bzw. tiefer (Short). Diese Kerze „setzt den Standard“.',
              '**Wer hat die Kontrolle – live:** Während die Kerze entsteht, müssen die Käufer (Long) bzw. Verkäufer (Short) dranbleiben. **Kippt die Kontrolle mitten in der Kerze, löschst du die Order sofort.**',
            ],
          },
          {
            p: 'Alles erfüllt → Limit am VAH, Stop am VAL, Ziel per OCO. Danach beobachtest du die Position weiter.',
          },
          {
            p: 'Setzt die nächste Kerze einen **neuen** Standard (Wertbereich noch höher), ziehst du die alte Limit-Order weg und legst sie an den neuen VAH.',
          },
          {
            merk: 'Delta dreht + Wertbereich wandert + Kontrolle hält = Order raus. Sonst nichts.',
          },
        ],
      },
      {
        id: 'f2.4',
        title: 'Muster, Uhrzeit und Tagesregeln',
        blocks: [
          { p: '**Die 6 Muster aus dem PDF:**' },
          {
            ol: [
              'Auktion dreht',
              'Ausbruch über ein vorheriges Hoch',
              'Verkäufer verteidigen, Käufer laden nach',
              'Verkäufer werden am Kerzenboden absorbiert',
              'Käufer verteidigen → nächste Kerze rauf',
              'Auktion dreht Short: Bruch und Rücktest',
            ],
          },
          {
            table: [
              ['Wann', 'Handeln?'],
              [
                'Vorbörse und **die ersten 2 Stunden** der Hauptsitzung (15:30–17:30)',
                '**Ja.** Liquide, klare Auktionen',
              ],
              ['Mittagszeit und Abendsitzung', '**Nein.** Dünn und zappelig'],
            ],
          },
          { p: '**Tagesregeln (nicht verhandelbar):**' },
          {
            ul: [
              '**3 Stops am Tag** → Plattform zu. Kein Rache-Trading.',
              '**6R Gewinn** → Feierabend. Gewinn sichern.',
            ],
          },
          { merk: 'Nur im richtigen Zeitfenster – und 3 Stops oder 6R beenden den Tag.' },
        ],
      },
    ],
  },
  {
    id: 3,
    title: 'Das Ordertrack-Modell und sein Backtest',
    intro: [
      {
        p: 'Quelle: *Ordertrack Model.pdf*, *OrderTrack + Linear Regression.pdf* und ein Beitrag von Alexandre aus der Community. Nicht von Fabio selbst, sondern sein Ansatz in feste Regeln gegossen.',
      },
    ],
    lessons: [
      {
        id: 'f3.1',
        title: 'Regeln und die 5 Filter',
        blocks: [
          {
            ul: [
              'Schluss bei **+6R** oder **3 Verlusten in Folge**, was zuerst kommt',
              'Jeder Trade **1:1**',
              'Erst **ab 9:45 New-York-Zeit** (15:45 bei uns)',
              'Nur in Richtung der **linearen Regression** (Trendlinie durch die Kurse)',
            ],
          },
          {
            table: [
              ['Filter', 'Was du prüfst'],
              ['**Marktzustand**', 'Bruch der IVB + lineare Regression geben die Richtung'],
              ['**Ort**', 'Am Hoch oder Tief der IVB'],
              ['**Auslöser**', '**Delta dreht** (negativ → positiv für Long)'],
              ['**Ungültig**', 'Delta dreht zurück → raus'],
              ['**Zeit-Stopp**', 'Delta springt hin und her → Stop auf Einstieg'],
            ],
          },
          {
            p: '**Gefahrenzonen – nicht handeln, auch wenn das Setup da ist:** News und die New-Yorker Eröffnung selbst.',
          },
          { merk: 'IVB-Bruch gibt die Richtung, Delta-Dreher den Einstieg.' },
        ],
      },
      {
        id: 'f3.2',
        title: 'Trend oder Seitwärts?',
        blocks: [
          {
            ul: [
              '**Trend:** IVB bricht, der Preis bleibt draußen und läuft weiter. Einstieg an der linearen Regression, wenn eine Kerze den Wertbereich ablehnt. Ungültig, wenn der Wertbereich gegen dich zurückerobert wird.',
              '**Seitwärts:** IVB bricht, der Preis kommt **sofort zurück** (Fehlausbruch). Einstieg, wenn der POC die Richtung dreht. Ungültig, wenn er nicht dreht.',
              '**Übergang:** Der Preis klebt in einer Konsolidierung, dann bricht eine starke Delta-Kerze raus. Das kann der Start einer neuen Richtung sein.',
            ],
          },
          {
            p: '**Faustregel:** Zwei oder mehr Auktions-Wechsel kurz hintereinander bedeuten eher Seitwärts, nicht Trend.',
          },
          { merk: 'Trend = Bruch + bleibt draußen. Seitwärts = Bruch + sofort zurück.' },
        ],
      },
      {
        id: 'f3.3',
        title: 'Was der Backtest zeigt',
        blocks: [
          {
            p: '200 Trades von Jänner bis Februar 2026, Sim-Konto 50k, ca. 250 $ Risiko pro Trade.',
          },
          {
            table: [
              ['Kennzahl', 'Wert'],
              ['Trefferquote', '**50 %** (100 zu 100)'],
              ['Ø Gewinner / Ø Verlierer', '+242 $ / −241 $'],
              ['Endergebnis', '**+100 $** (Faktor 1,004)'],
              ['Größter Rückgang', '−3.175 $'],
              ['Long / Short', '−1.305 $ / +1.405 $'],
              ['Bester Stand', '+2.965 $, dann weg'],
            ],
          },
          { p: '**Was der Tester selbst daraus lernt:**' },
          {
            ul: [
              'Er hat das große Bild ignoriert: Profil über mehrere Tage, COT-Daten.',
              'Nur an 2 Tagen gab es die vollen +6R. Sonst −3R oder kleine Gewinne. Seitwärtstage sind schwer.',
              'Am besten läuft es, wenn der Markt aus einer Range ausbricht.',
            ],
          },
          {
            merk: 'Mechanisch 1:1 ohne Kontext = Nullsummenspiel. Der Vorteil kommt aus Kontext und Laufenlassen.',
          },
        ],
      },
    ],
  },
  {
    id: 4,
    title: 'Gamma Scalping: die Lektionen 1–9',
    intro: [
      {
        p: 'Die 9 Lektionen sind kurze Mitschnitte aus Fabios Live-Sessions. Er zeigt jedes Mal einen Trade und wie er ihn führt. Seine Zahlen sind von einem großen Konto – was zählt, ist das **R** (Vielfache des Risikos).',
      },
    ],
    lessons: [
      {
        id: 'f4.1',
        title: 'Seine Werkzeuge',
        blocks: [
          {
            table: [
              ['Werkzeug', 'Was es ihm sagt'],
              [
                '**Null-Gamma-Linie (Zero Gamma)**',
                'Die wichtigste Linie. Kreuzt der Preis sie, ändert sich das Verhalten des ganzen Tages',
              ],
              [
                '**Netto-Gamma in Milliarden (Net GEX)**',
                'Wie viel Options-Gewicht in eine Richtung zeigt. Steigt es im Trade weiter, ist das **Treibstoff**',
              ],
              [
                '**Gamma-Marken**',
                'Große Options-Marken sind seine **Kursziele**. Daher Ziele von 1:8 bis 1:20',
              ],
              [
                '**IVB**',
                'Bricht sie in dieselbe Richtung wie das Gamma, ist die Richtung bestätigt',
              ],
              [
                '**Ordertrack auf 40R**',
                'Zeigt, wo die Auktion gekippt ist: Absorption, Kontrollwechsel. Dort liegt der Einstieg',
              ],
            ],
          },
          {
            p: '**Triple A** nennt er die Zone, in der Absorption, Akkumulation und Aggression zusammenkommen. Kommt der Preis dorthin zurück und das Gamma passt, ist das sein bester Einstieg (Lektion 5 und 6).',
          },
          { merk: 'Gamma zeigt die Richtung und das Ziel, Ordertrack den Punkt.' },
        ],
      },
      {
        id: 'f4.2',
        title: 'Einstieg und Stop',
        blocks: [
          {
            ul: [
              '**Einstieg** dort, wo die Auktion kippt: nach einer Akkumulation, nach einer klaren Ablehnung, oder wenn der Wertbereich der neuen Kerze höher liegt.',
              '**Stop** hinter die letzte Aggression oder Absorption der eigenen Seite. Bricht die, ist die Idee falsch.',
              'Gerne als **Limit-Order** am VAL bzw. VAH nach zwei Abprallern (Lektion 8).',
              'Ein guter Trade reagiert **sofort und heftig** (Lektion 9). Zögert der Markt, ist das ein Warnzeichen.',
            ],
          },
          {
            p: 'Er handelt nur in die Richtung, die Null-Gamma, Netto-Gamma und IVB zeigen. Gegen das Gamma nimmt er nichts.',
          },
          { merk: 'Rein, wo die Auktion kippt. Stop hinter die letzte Aggression.' },
        ],
      },
      {
        id: 'f4.3',
        title: 'Stop in den Gewinn und nachziehen',
        blocks: [
          {
            ol: [
              '**„Stop Loss in Profit“ so früh wie möglich:** Bricht der Markt die Marke, wo er hin soll, kommt der Stop ins Plus. Oft nur +150 bis +250 $, damit Kommission und Schlupf gedeckt sind. Ab dann ist der Trade ein **Freilos**.',
              '**In Stufen nachziehen:** immer unter die nächste neue Aggression der Käufer bzw. unter das neue VAL. So sichert er 2R, 4R, 6R … (Lektion 9: 4,6R → 6R → 11,2R → 14R → 16,5R).',
              '**Gewinne nehmen, wenn es kämpft:** Hängt der Preis an einer Gamma-Marke oder sieht er eine gescheiterte Auktion, schließt er von Hand.',
            ],
          },
          {
            p: 'Sein Satz dazu: *Hoffen ist keine Strategie.*',
          },
          {
            p: 'Mehrere kleine Stops im Plus kosten fast nur Kommission. Dafür bleibt das Konto ruhig, und ein einziger Läufer zahlt den Tag.',
          },
          { merk: 'Erst Risiko raus, dann Gewinn in Stufen sichern, dann laufen lassen.' },
        ],
      },
      {
        id: 'f4.4',
        title: 'Die 9 Lektionen im Überblick',
        blocks: [
          {
            table: [
              ['Lektion', 'Was passiert', 'Ergebnis'],
              [
                '1',
                'Long nach Konsolidierung, Wert-Flip, Regression dreht, Preis über Null-Gamma',
                'Läuft bei 1:8',
              ],
              [
                '2',
                'Wiedereinstieg nach Akkumulation, Käufer verteidigen jedes Tief',
                '1:2,6, weil Käufer oben kämpfen',
              ],
              [
                '3',
                'Short am Abend, Abprall an Null-Gamma, IVB bricht nach unten',
                'Raus bei 1:3,2',
              ],
              ['4', 'Gamma kippt von −200 auf +100 Mrd. → Long', '≈ 1:3'],
              ['5', 'Ersten Schub verpasst, Rücktest der Triple-A-Zone abgewartet', 'Tag mit 22R'],
              ['6', 'Zwei Stops, dann Long an der Absorption', '≈ 10R'],
              ['7', 'Ausbruch nach langer Konsolidierung, jeder Nachzieh-Schritt erklärt', '6,1R'],
              ['8', 'Wochenend-Analyse + Limit am VAL nach zwei Abprallern', 'Tag mit 16R'],
              ['9', '4 Stunden Seitwärts, zwei Breakevens, ein Stop, dann der Läufer', '16,5R'],
            ],
          },
          {
            p: '**Was alle 9 gemeinsam haben:** Geduld an Seitwärtstagen. Mehrere kleine Stops oder Breakevens sind normal. Der eine Trade in Richtung Gamma bringt den Tag.',
          },
          { merk: 'Kleine Stops sind der Preis für den großen Läufer.' },
        ],
      },
    ],
  },
  {
    id: 5,
    title: 'Risiko und Prop Firms',
    intro: [
      {
        p: 'Quelle: *Prop Firm Risk Protocol.pdf* und *Prop-Firm-Methoden.pdf*. Grundgedanke: Ein Prop-Konto ist ein Überlebens-System, kein Zockerkapital.',
      },
    ],
    lessons: [
      {
        id: 'f5.1',
        title: 'Eigene, strengere Grenzen',
        blocks: [
          {
            p: 'Konten sterben an vier Dingen: den **Regeln der Firma**, dem **Markt** (Schlupf, News), der **Ausführung** (zu oft, zu spät) und dem **Kopf** (nach Verlust aggressiv, nach Gewinn gierig).',
          },
          {
            table: [
              ['', 'Firma (Beispiel)', 'Deine eigene Grenze'],
              ['Tagesverlust', '5.000 $', '**1.000–1.500 $**'],
              ['Gesamtrückgang', '10.000 $', '**3.000–4.000 $**'],
              ['Risiko pro Trade', '–', '**0,10–0,15 %** vom Konto'],
              ['Wochenverlust', 'meist keine', '**2,0–2,5 %**'],
            ],
          },
          {
            p: 'Hohe Trefferquote ist hier wichtiger als bei eigenem Geld, weil lange Verlustserien Kurve und Kopf kaputt machen. Gute Setups: Rücksetzer im Trend, Fehlausbruch-Umkehr, Erschöpfung an klaren Extremen.',
          },
          { merk: 'Die Grenze der Firma ist die Notbremse, nicht dein Budget.' },
        ],
      },
      {
        id: 'f5.2',
        title: 'Stufenweise aufbauen',
        blocks: [
          {
            table: [
              ['Stufe', 'Risiko', 'Wann'],
              ['1 – Antesten', '0,10–0,15 %', 'Sauberes Setup, klare Ungültig-Marke'],
              ['2 – Bestätigung', 'auf 0,20–0,30 %', 'Hält nach Rücksetzer, starker Orderflow'],
              ['3 – Bezahlter Zukauf', 'bis 0,35–0,50 %', 'Trade läuft schon, Stop verbessert'],
            ],
          },
          { p: '**Niemals in einen Verlierer nachkaufen.** Neues Signal = neuer Trade.' },
          { p: '**Größen-Leiter:** Hochstufen langsam, runterstufen sofort.' },
          {
            table: [
              ['Stufe', 'Bedingung', 'Risiko'],
              ['Start', 'Beginn oder nach Rückschlag', '100 $'],
              ['1', '+1.500 $, kein 5-Tage-Rückgang über 500 $', '125 $'],
              ['2', '+3.000 $, Verhalten sauber', '150 $'],
              ['3', '+5.000 $, Verluste nicht größer geworden', '175 $'],
              [
                'Zurück',
                '3 rote Tage in 5 Sitzungen oder grober Fehler',
                'sofort eine Stufe runter',
              ],
            ],
          },
          { merk: 'Klein anfangen. Größer nur, wenn der Markt es schon bezahlt hat.' },
        ],
      },
      {
        id: 'f5.3',
        title: 'Tagesregeln und Not-Aus',
        blocks: [
          {
            table: [
              ['Regel', 'Standard'],
              ['Trade-Ideen pro Tag', 'max. **3**'],
              ['Verluste in Folge', '**3 = Schluss**'],
              ['Nach 2 Verlusten', 'Größe **25–50 %** runter'],
              ['Nach 2 roten Tagen', 'nächster Tag **halbe Größe**'],
              ['Grüner Tag', 'Ziel erreicht = Stopp'],
            ],
          },
          {
            p: '**Not-Aus für den Tag:** nach 3 Verlusten, nach **einem** Rache-Trade oder am Tages-Stop. **Für die Woche:** Wochen-Grenze, 3 Verhaltensfehler oder deutlich schlechter als normal.',
          },
          {
            p: '**Prüfung vs. finanziert:** In der Prüfung 0,10–0,15 % Basisrisiko. Im finanzierten Konto **0,05–0,10 %** – dort geht es um Auszahlungen, nicht um Punkte.',
          },
          { merk: 'Ein guter Prop-Trader sieht von außen fast langweilig aus.' },
        ],
      },
      {
        id: 'f5.4',
        title: 'Zwei Methoden und dein echtes Tagesziel',
        blocks: [
          {
            table: [
              ['', 'Methode 1: Stabil', 'Methode 2: Leistung'],
              ['Ziel', 'Konto lange halten', 'Maximal verdienen'],
              ['Tagesende', 'Stopp bei Ziel', 'Weiter, solange es läuft'],
              ['Psyche', 'Ruhiger', 'Viel intensiver'],
              ['Für wen', 'Disziplinierte', 'Erfahrene, die Druck aushalten'],
            ],
          },
          { p: '**Tagesziel rechnen (Methode 1, 100k-Konto, Ziel Ø 300 $/Tag):**' },
          {
            ol: [
              '21 Handelstage, davon z. B. 17 grün und 4 rot',
              'Tages-Stop 400 $ → 4 × 400 $ = 1.600 $ zum Aufholen',
              '17 × 300 $ = 5.100 $ + 1.600 $ = 6.700 $',
              '6.700 $ ÷ 17 = **≈ 394 $ pro grünem Tag**',
              'Machbar? 3 MNQ × 2 $ pro Punkt = 6 $ pro Punkt → 300 $ ≈ **50 Punkte**',
            ],
          },
          {
            p: 'Ist das für dich normal machbar, passt das Ziel. Wenn nicht: Ziel runter oder auf mehrere Konten verteilen. Das PDF empfiehlt Methode 1 als Fundament.',
          },
          { merk: 'Rote Tage gehören in die Rechnung, sonst ist das Tagesziel zu klein.' },
        ],
      },
    ],
  },
  {
    id: 6,
    title: 'Die Extra-Videos',
    intro: [],
    lessons: [
      {
        id: 'f6.1',
        title: 'Das Prop-Modell im Test',
        blocks: [
          {
            p: 'Im Video *Prop Scalping Model Test* (34 Minuten) spielt Fabio zwei Handelstage im Sim-Konto nach: 1.000 $ Risiko, 1.000 $ Ziel, Schluss bei 3 Stops in Folge oder +6R.',
          },
          {
            ul: [
              '**Tag 1:** schnell +3R bis +4R, dann 3 Stops hintereinander → Regel greift, Schluss bei **+1R**.',
              '**Tag 2:** Gewinne und einzelne Stops abwechselnd, am Ende das 6R-Ziel → Schluss.',
            ],
          },
          { p: '**Was du mitnimmst:**' },
          {
            ol: [
              '**Die Kerze setzt den Standard:** Schließt eine 40R-Kerze über dem Wertbereich und ihr Wertbereich liegt höher, soll genau dieser Wertbereich als Boden halten. Dort liegt die Limit-Order.',
              '**Erst nach Kerzenschluss** eine Order legen. Neuer Standard → Order nachziehen.',
              'In sehr aggressiven Märkten wirst du oft **nicht gefüllt**, weil die Käufer schon vorher nachladen. Das gehört dazu.',
              '**Mit der großen Richtung:** In einem Short-Tag keine Longs, auch wenn unten Absorption ist.',
              '**Gutes Zeichen im Trade:** Käufer laden passiv immer wieder auf derselben Marke nach.',
              'Nicht verkaufen, solange der Wertbereich, der den Ausbruch gemacht hat, verteidigt wird.',
            ],
          },
          { merk: 'Lass den Markt entscheiden, wie viel er dir heute gibt. Erzwing nichts.' },
        ],
      },
      {
        id: 'f6.2',
        title: 'Der Wochenplan (Weekly Profiling)',
        blocks: [
          {
            p: 'Im Video *Weekly Profiling – 20. April* (29 Minuten) macht Fabio den Wochenplan für den Nasdaq. Sein Ablauf:',
          },
          {
            ol: [
              '**Marktphase:** Ist der Markt aus einer langen Range ausgebrochen, erwartet er Trendtage → weitere Ziele, Positionen länger halten.',
              '**COT-Bericht** (Commitment of Traders, wöchentliche Positionsdaten): Wie stehen die großen Spekulanten und Vermögensverwalter? Stark short → er handelt short. Schließen sie gerade Shorts → erst eine Erholungswoche.',
              '**Zwei Marken aus dem Profil:** eine **konservative** und eine **aggressive** Zone, bis zu der die Erholung laufen darf. Dazwischen seine „Box des Vertrauens“. **In der Mitte handelt er nicht.**',
              '**Auslöser an der Marke:** Kumuliertes Delta steigt stark, aber der Preis kommt nicht weiter → Absorption. Große Einzelaufträge (Big Trades) ohne Wirkung enden meist im Einbruch.',
            ],
          },
          {
            p: '**Wenn eine Nachricht öffentlich ist, ist es zum Handeln zu spät.** Kommt in einem klaren Abwärtstrend eine überraschend positive Schlagzeile, springt der Markt hoch und löst Shorts aus. Genau diese Spitze nutzt er für den Einstieg in Trendrichtung.',
          },
          {
            merk: 'Positionierung der Großen lesen, Marken vorher festlegen, nicht in der Mitte handeln.',
          },
        ],
      },
    ],
  },
  {
    id: 7,
    title: 'Checkliste für deinen Handelstag',
    intro: [],
    lessons: [
      {
        id: 'f7.1',
        title: 'Vorher, dabei, danach',
        blocks: [
          { p: '**Vor der Sitzung**' },
          {
            ul: [
              'Tagestyp einschätzen: Trend, Seitwärts, Übergang, News?',
              'Null-Gamma, Netto-Gamma und große Gamma-Marken notieren',
              'Profil der Vortage: VAH, VAL, POC, dünne Zonen',
              'News-Zeiten markieren',
              '**Aufschreiben, was dich heute draußen hält**',
              'Tages-Stop und 6R-Ziel festlegen, OCO in Geld einstellen',
            ],
          },
          { p: '**Zur Eröffnung (15:30)**' },
          {
            ul: [
              'Erst schauen: Initiative, Annahme, Tempo. Bewegung ist nicht Qualität.',
              'IVB abwarten: Wohin bricht sie, passt das zum Gamma?',
            ],
          },
          { p: '**Vor jedem Trade**' },
          {
            ul: [
              'Richtung passt zu Gamma und IVB?',
              'Delta gedreht, Wertbereich gewandert, Kontrolle hält?',
              'Stop hinter der letzten Aggression, Ziel klar?',
            ],
          },
          { p: '**Im Trade**' },
          {
            ul: [
              'Reagiert der Markt sofort? Wenn nicht: Zeit-Stopp.',
              'Marke gebrochen → Stop ins Plus',
              'Neue Aggression → Stop nachziehen',
              'Kämpft er an einer Marke → Gewinn nehmen',
            ],
          },
          { p: '**Schluss**' },
          {
            ul: [
              '3 Stops, 6R oder ein Rache-Trade → Plattform zu',
              'Jeden Trade bewerten: super, ok, vermeidbar, Kopfsache',
              'Screenshot + Notiz: Tagestyp, wie weit gegen dich, wie weit für dich',
            ],
          },
          { merk: 'Die Checkliste entscheidet, nicht das Gefühl.' },
        ],
      },
    ],
  },
  {
    id: 8,
    title: 'Die Live-Sessions Q2',
    intro: [
      {
        p: 'Zusammengefasst aus 32 Aufzeichnungen (24 Session-Tage, 9. April bis 7. Juli 2026, ca. 55 Stunden). Jeder einzelne Tag steht ausführlich im Claude Doc „Fabio Trading – Zusammenfassung“.',
      },
    ],
    lessons: [
      {
        id: 'f8.1',
        title: 'April: seine Modelle und der Bias-Filter',
        blocks: [
          {
            ul: [
              '**IVB + Nasdaq Effort:** Die IVB (erste 30 Minuten) gibt die Richtung, eine Nasdaq-Effort-Zone den Einstieg. Gut ist die Zone, die den Ausbruch gemacht hat und echtes Delta hat.',
              '**Kerzen-Profil:** Liegt der Wertbereich der neuen Kerze höher, haben die Käufer die Kontrolle. Eine Innenkerze bringt keine neue Info.',
              '**Triple A:** stärkste Delta-Marke + VAL + Ablehnung. Einstieg über Absorption, Kerzen-Profil oder Nasdaq Effort.',
              '**Bias-Filter:** Nur in Richtung der IVB. Absorption oben ist kein Short-Signal, wenn Bias, IVB und Profil long sind.',
              '**Fehlausbruch:** Bricht der Preis aus der Range, aber der Wertbereich der Kerze bleibt drinnen, ist es meist ein Fake.',
              '**Nach einem Tag mit mehr als 2 % Bewegung** handelt er auf seinem eigenen Konto am nächsten Tag nicht.',
            ],
          },
          {
            merk: 'Nie gegen den Zug stellen. Richtung von der IVB, Einstieg aus der richtigen Zone.',
          },
        ],
      },
      {
        id: 'f8.2',
        title: 'Mai: Heatmap, Spoofing, Regime',
        blocks: [
          {
            ul: [
              '**Heatmap:** Wo keine wartenden Aufträge liegen, rauscht der Preis durch bis zur nächsten dicken Liquidität.',
              '**Spoofing:** Große Orders werden gestellt und wieder gelöscht. Echtes Nachladen erkennst du daran, dass die Liquidität gefüllt und nicht weggezogen wird.',
              '**Volumenprofil verankern:** vom Startpunkt der Bewegung bis jetzt.',
              '**Regime zuerst:** Zusammendrückung oder Ausdehnung? Trendfolge im Seitwärts-Regime kostet nur Stops.',
              '**Earnings-Modell (Aktien):** Positive Überraschung + Lücke nach oben + grüne Kerze → Einstieg in der Akkumulation, Stop unter der Lücke. Lücke nach unten = kein Trade.',
              '**Prop-Modell verbessert:** lineare Regression über 15 Perioden als Filter.',
            ],
          },
          { merk: 'Erst das Regime bestimmen, dann den Auslöser suchen.' },
        ],
      },
      {
        id: 'f8.3',
        title: 'Optionsfluss mit Freddy',
        blocks: [
          {
            p: 'Freddy war früher Derivate-Händler in London. In drei Masterclasses erklärt er, warum Optionen den Nasdaq bewegen.',
          },
          {
            ul: [
              '**Market Maker müssen absichern:** Verkaufen sie Puts, verkaufen sie Futures, wenn der Markt fällt. Diese Pflicht-Käufe und -Verkäufe bewegen den Preis.',
              '**Gamma vormittags, Charm nachmittags:** Ab etwa 19:30 bei uns zählt die Zeit bis zum Verfall mehr als der Preis.',
              '**Die größten Open-Interest-Knoten** sind Wendepunkte. Stop klein (150–200 $), Ziel die nächste Gamma-Marke.',
              '**Negatives Gamma ist wie ein Loch,** in das der Preis rollt.',
              '**Volatilität verkaufen = Fortsetzung, kaufen = Bremse.** Wird unten groß Volatilität gekauft, kommt oft die Umkehr.',
              '**OPEX** (dritter Freitag im Monat) und **Triple Witching** (März, Juni, September, Dezember): Der Preis „pinnt“ an großen Marken. Freddy handelt Triple Witching gar nicht.',
            ],
          },
          { merk: 'Orderflow sagt dir wann, Optionen sagen dir wo.' },
        ],
      },
      {
        id: 'f8.4',
        title: 'Juni und Juli: Orderflow + Gamma live',
        blocks: [
          {
            ul: [
              '**IVB + Null-Gamma** ist laut Fabio der beste Richtungsfilter, den er je gefunden hat.',
              '**Gamma-Squeeze:** Bricht der Preis die große negative Gamma-Marke, gibt es keinen Test mehr. Kein 1:1 nehmen, laufen lassen.',
              '**Negatives Gamma:** Bewegungen ohne Rücklauf, Limit-Orders werden oft nicht gefüllt. Nie mit Market-Order hinterher.',
              '**Kreuzt der Preis die Null-Gamma-Linie,** wechselt das Regime. Dann keine Trades mehr gegen die neue Seite.',
              '**Pinning:** Am Verfallstag klebt der Preis an der größten Options-Marke. Nichtstun ist dann der beste Trade.',
              '**Rund 80 % der Sessions** enden laut seiner Auswertung innerhalb der Spanne, die die Optionen vorgeben.',
            ],
          },
          { merk: 'Gamma gibt Richtung und Ziel, Orderflow den Einstieg.' },
        ],
      },
      {
        id: 'f8.5',
        title: 'Sein Risiko-Management aus den Sessions',
        blocks: [
          {
            table: [
              ['Regel', 'Wie er es macht'],
              ['Tages-Risiko', 'Höchstens der Gewinn der letzten guten Session'],
              ['Nach Stops', 'Risiko pro Trade **kleiner** (1.000 → 800 → 500 $), nie größer'],
              ['Stop im Gewinn', 'So früh wie möglich, damit Kommission und Schlupf gedeckt sind'],
              ['Nachkaufen', 'Nur, wenn die erste Position schon abgesichert ist'],
              ['Prop-Konto 50k', '125 $ pro Trade, 1:1, höchstens −4R am Tag'],
              ['Eigenes Konto', '1:2 und mehr, Gewinner in Stufen laufen lassen'],
            ],
          },
          {
            p: 'Seine Statistik: Rund 70 % des Monatsgewinns kommen aus etwa 6 Sessions. Ziel ist **jeden Monat positiv**, nicht jeden Tag.',
          },
          { merk: 'Schlechte Tage klein halten, an guten Tagen voll dabei sein.' },
        ],
      },
      {
        id: 'f8.6',
        title: 'Alle 24 Tage auf einen Blick',
        blocks: [
          {
            table: [
              ['Tag', 'Thema', 'Ergebnis'],
              ['9.4.', 'Auftakt: seine Modelle', '+4.700 $'],
              ['14.4.', 'Triple A, Bias-Filter', 'Gewinn, kleines Konto'],
              ['16.4.', 'Delta-Marken, aktive Führung', 'Verlust halbiert'],
              ['21.4.', 'Verlusttag nach Regeln', '−4.560 $'],
              ['23.4.', 'Ruhe nach gestrecktem Tag', 'klein'],
              ['28.4.', 'Fehlausbrüche, Risikomodell', '+2.100 $'],
              ['30.4.', 'News-Absturz, Footprint', 'klein'],
              ['5.5.', 'Gamma-Wand, Heatmap', '± 0'],
              ['7.5.', 'Richtige Zone, Spoofing, Earnings', '+2.000 $'],
              ['12.5.', 'Short-Trendtag, Regime', 'fünfstellig'],
              ['14.5.', 'Freddy 1: Warum Optionen bewegen', '–'],
              ['19.5.', 'Freddy 2: Open Interest, Pin', '–'],
              ['26.5.', 'Freddy 3: Volatilität', '–'],
              ['27.5.', 'Live mit Freddy', 'klein'],
              ['2.6.', 'Gamma-Squeeze, Swing-Modell', 'Gewinn'],
              ['4.6.', 'Prop-Modell live', '3 Ziele, 1 Stop'],
              ['9.6.', 'Absturz im negativen Gamma', 'Gewinn'],
              ['11.6.', 'Prop-Konto live', '−3R'],
              ['16.6.', 'OPEX, Pinning', 'fast zurückgeholt'],
              ['18.6.', 'Pin an 30.607, Earnings-Scanner', 'leicht plus'],
              ['23.6.', 'Kampf an der 30.000', '+2,2R'],
              ['25.6.', 'Hyperscalping im Absturz', '+4R'],
              ['30.6.', 'Zäher Tag', '± 0'],
              ['7.7.', 'Big Trades, Q2-Abschluss', '+3,2R'],
            ],
          },
          {
            merk: 'Auch der beste Trader hat Verlusttage. Entscheidend ist, wie klein sie bleiben.',
          },
        ],
      },
    ],
  },
  {
    id: 9,
    title: 'Die Live-Sessions Q3',
    intro: [
      {
        p: 'Zusammengefasst aus 30 Aufzeichnungen (24 Session-Tage, 14. Juli bis 29. September 2026). Die Transkripte liegen im Ordner „Fabio Trading Q3/_Transkripte“. Sie sind mit einem kleinen Sprachmodell gemacht, einzelne Zahlen und Namen können darum ungenau sein.',
      },
    ],
    lessons: [
      {
        id: 'f9.1',
        title: 'Was in Q3 anders ist',
        blocks: [
          {
            table: [
              ['', 'Q2', 'Q3'],
              ['Inhalt', 'Lektionen, PDFs, Live-Sessions', 'nur Live-Sessions'],
              [
                'Schwerpunkt',
                'Optionen: Gamma, Open Interest, Volatilität (viel mit Freddy)',
                '**Orderflow-Ausführung:** Big Trades, Absorption, Delta-Profil',
              ],
              ['Optionen', 'Kernthema', 'nur noch Richtungsfilter (Net GEX, Null-Gamma)'],
            ],
          },
          {
            ul: [
              '**Bleibt gleich:** Nasdaq Effort als Einstiegszone, Ordertrack mit linearer Regression, fest 500 $ Risiko pro Trade.',
              '**Neu fürs Scalping:** Big-Trades-Vorlage, Absorptions-Modell, „Volatility Cage“, Speed of Tape als Regime-Filter, Gold- und Deep-DOM-Scalping.',
              '**Neu daneben:** Swing- und Positionsmodelle mit Zyklen, Gewinnüberraschungen mit Optionen, Käufe von US-Politikern, Krypto-Zyklen, ein Hedgefonds mit Andrea Cimitan.',
              '**Nachrichten:** Die CME Group hat ihn als offiziellen Ausbilder angefragt. Am 24. September kündigt er an, dass **Q4 2026 das letzte Quartal mit Live-Trading** ist.',
            ],
          },
          {
            merk: 'Q3 ist weniger Optionen-Theorie und mehr Orderflow live. Genau der Teil, der zu deinem Weg passt.',
          },
        ],
      },
      {
        id: 'f9.2',
        title: 'Die Big-Trades-Vorlage',
        blocks: [
          {
            p: 'Sein Lieblings-Werkzeug in Q3: große Market-Orders zusammen mit einem Delta-Profil. So stellt er es ein:',
          },
          {
            ol: [
              '**Big Trades** (Deepcharts: Deep Trades) auf **zusammengefasst** stellen, Filter **40 Kontrakte**.',
              'In den Zonen-Einstellungen **„nur Umkehr“** und **„nur die größten“** aktivieren. Dann bleiben nur die extremen Orders übrig.',
              'Dazu ein **Delta-Profil** in jeder Kerze, schlicht in Rot und Weiß. Keine Blasen, die verwirren nur.',
              'Optional: **Speed of Tape** (wie schnell gehandelt wird) als Regime-Filter.',
            ],
          },
          {
            p: 'Was er damit sieht: wo eine Seite massiv **nachlädt** (z. B. große Verkäufe am Hoch) und wo starke **Absorption** war. Die Level bleiben stehen und wirken später oft als Unterstützung oder Widerstand.',
          },
          {
            merk: 'Wenige, aber die größten Orders zeigen, wo das große Geld wirklich handelt.',
          },
        ],
      },
      {
        id: 'f9.3',
        title: 'Absorption und Nachladen',
        blocks: [
          {
            ul: [
              '**Absorption:** Eine Seite handelt aggressiv, aber der Preis kommt nicht weiter. Ein passiver großer Spieler fängt alles ab.',
              'Die wichtigsten Wendepunkte (lokale Hochs und Tiefs) entstehen laut Fabio fast immer genau so: Absorption, dann Nachladen der Gegenseite.',
              '**Am besten nahe am Rand der Value Area:** Absorption nahe Value Area High für Shorts, nahe Value Area Low für Longs.',
              '**Immer mit dem Bias:** Absorption gegen eine klare Richtung ist kein Signal. Er wartet im starken Trend auf einen Rücklauf mit Absorption, statt dagegen zu handeln.',
              'Einstieg nach der Absorption, Stop knapp dahinter, sobald die Idee bestätigt ist **sofort auf Einstand**.',
            ],
          },
          {
            konflikt: {
              thema: 'Break-even',
              tom: 'Nie aus Angst auf Break-even. Stop nur an logischen Leveln nachziehen, Ziel vorher fest (Vorwald-Kurs, Lektion tv9.6).',
              fabio:
                'Scalper: früh auf Einstand, sobald die Idee bestätigt ist („risk free“), dann aktiv nachziehen.',
              du: 'Nicht mischen. Im Fabio-Track gilt Fabios Regel, im Tom-Track Toms Regel. Pro Trade im Journal festhalten, welche Methode galt, und eine Regel 20 Trades lang durchhalten.',
            },
          },
          {
            merk: 'Aggression ohne Preisbewegung = Absorption = möglicher Wendepunkt.',
          },
        ],
      },
      {
        id: 'f9.4',
        title: 'Der „Volatility Cage“',
        blocks: [
          {
            p: 'Ein neuer Begriff aus Q3, auf Deutsch etwa „Volatilitäts-Käfig“:',
          },
          {
            flow: [
              'Enge Zusammendrückung',
              'Absorption oben **und** unten',
              'Akzeptanz-Kerze außerhalb',
              'Ausdehnung',
            ],
          },
          {
            ul: [
              'Im Käfig wird weder die Aggression der Käufer noch die der Verkäufer belohnt. Beide Seiten werden passiv abgefangen.',
              '**Im Käfig handelt er nicht.** Er wartet auf eine Kerze, die **außerhalb akzeptiert**, also dort schließt und Volumen aufbaut.',
              'Danach erwartet er schnelle Bewegung. Fällt der Preis zurück in den Käfig, war es ein Fehlausbruch.',
              'Das ist die gleiche Logik wie Toms Balance-Ausbruch (PbD), nur im Footprint gelesen.',
            ],
          },
          {
            merk: 'Nicht im Käfig handeln. Erst die Akzeptanz außerhalb.',
          },
        ],
      },
      {
        id: 'f9.5',
        title: 'AAA-Zone und zwei Einstiegsstufen',
        blocks: [
          {
            ul: [
              '**AAA-Zone:** In Q3 beschreibt er sie als den Preis mit dem **meisten Volumen des Tages**. Dort sind laut ihm die Trades mit der höchsten Trefferquote, „langweilig, aber sicher“. In Q2 hieß Triple A: stärkste Delta-Marke + VAL + Ablehnung.',
              '**Zwei Einstiege:** das **Delta-Level** (Punkt der stärksten Aggression) als aggressiver Einstieg, das **Value Area Low** als konservativer.',
              '**Rotations-Tag:** Läuft der Markt nur hin und her, gibt es für ihn nur eine Strategie: short am Value Area High, long am Value Area Low. Oder gar nicht handeln.',
            ],
          },
          {
            merk: 'Am Rotations-Tag Ränder handeln, am Trend-Tag die Richtung.',
          },
        ],
      },
      {
        id: 'f9.6',
        title: 'Regime zuerst: Speed of Tape und Volatilität',
        blocks: [
          {
            ul: [
              '**Speed of Tape** (Geschwindigkeit des Handels) ist für ihn ein starker **Regime-Filter**: Bleibt das Tempo lange neutral, ist der Markt eng und voller Absorption. Trendfolge bringt dann nur Stops.',
              'Mit dem **Expected Move** aus den Optionen misst er, wie viel Bewegung der Markt erwartet. Im August war die Volatilität am Tiefpunkt.',
              '**August-Lehre:** In ruhigen Phasen verdienen Optionsverkäufer mit dem Verkauf von „Versicherungen“ und drücken den Markt zusammen. Dann kleines Risiko, weniger handeln, lernen.',
              'Volatilität kommt oft **spät in der Session**. Wer früh alles verspielt, verpasst die guten Bewegungen.',
            ],
          },
          {
            merk: 'Erst prüfen, ob der Markt sich bewegen will. Dann erst ein Setup suchen.',
          },
        ],
      },
      {
        id: 'f9.7',
        title: 'Ordertrack und das 1:1-Modell',
        blocks: [
          {
            ul: [
              '**Ziel:** dich auf die richtige Tagesseite bringen, mit linearer Regression (15 Perioden) und Optionsfluss.',
              '**Bestätigung:** Die Value Area verschiebt sich in Richtung der Regression, z. B. auf einen höheren Gleichgewichtspunkt. Dann akzeptiert der Markt die neuen Preise.',
              'In einer Zusammendrückung nicht handeln: Hoch und Tief der Zone markieren und warten.',
              '**Einstieg:** an der Delta-Wand (stärkste Aggression der Kerze, die den Fluss gedreht hat), **Stop unter dem Value Area Low**, Ziel 1:1.',
              '**Variante 1:2:** Bei 1:1 Stop auf Einstand, dann laufen lassen.',
            ],
          },
          {
            konflikt: {
              thema: 'Break-even',
              tom: 'Nie aus Angst auf Break-even. Stop nur an logischen Leveln nachziehen, Ziel vorher fest (Vorwald-Kurs, Lektion tv9.6).',
              fabio:
                'Scalper: früh auf Einstand, sobald die Idee bestätigt ist („risk free“), dann aktiv nachziehen.',
              du: 'Nicht mischen. Im Fabio-Track gilt Fabios Regel, im Tom-Track Toms Regel. Pro Trade im Journal festhalten, welche Methode galt, und eine Regel 20 Trades lang durchhalten.',
            },
          },
          {
            merk: 'Richtung von Regression und Optionsfluss, Einstieg an der Delta-Wand, Stop hinter die Value Area.',
          },
        ],
      },
      {
        id: 'f9.8',
        title: 'Sein Risiko in Q3',
        blocks: [
          {
            table: [
              ['Regel', 'Wie er es macht'],
              ['Risiko pro Trade', 'fest **500 $** (ein R), meist mit Micros'],
              ['Tagesbudget', 'z. B. 4R = **2.000–2.500 $**, ist es aufgebraucht, ist Schluss'],
              ['Gewinndeckel', 'nach einem guten Ergebnis auch mal aufhören'],
              ['Nach einem Gewinntag', 'höchstens den Gewinn vom Vortag riskieren'],
              ['Stop auf Einstand', 'sobald die Idee bestätigt ist („risk free“)'],
              ['Nach Fehlversuchen', 'Risiko verkleinern, nie vergrößern'],
              ['Prop-Konto', 'niedriges Chance-Risiko, hohe Trefferquote'],
              ['Eigenes Konto', 'höheres Chance-Risiko, Gewinner in Stufen ausbauen'],
            ],
          },
          {
            p: '**Mentale Klarheit:** Nach schlechten Nachrichten in der Familie hat er eine Session abgesagt. Seine Notiz am Bildschirm: Emotionale Auslöser bezahlt man im Trading sofort und in bar.',
          },
          {
            merk: 'Tagesbudget vorher festlegen. Kein klarer Kopf, kein Trade.',
          },
        ],
      },
      {
        id: 'f9.9',
        title: 'Prop-Firmen und was du weglassen kannst',
        blocks: [
          {
            ul: [
              '**Prop-Firmen:** Früher skeptisch, in Q3 überzeugt. Auf einem Prop-Konto machte er an einem Tag rund 7.000 $. Sein Ziel: mehrere Prop-Konten parallel, mit einem eigenen „Prop-Scaling-Protokoll“.',
              'Seine Warnung: Prop-Firmen leben davon, dass Leute die Prüfung nicht bestehen. Andere Regeln (nachlaufende Verlustgrenze, Tagesgrenze, Auszahlungsregeln) brauchen ein eigenes Risiko-Modell.',
            ],
          },
          {
            p: '**Was du für deinen Weg weglassen kannst:** Swing- und Positionsmodelle, Krypto-Zyklen, Gewinnüberraschungen mit Optionen, Politiker-Käufe, Single Stock Futures. Interessant, aber nicht dein Scalping.',
          },
          {
            merk: 'Aus Q3 nur den Orderflow mitnehmen: Big Trades, Absorption, Volatility Cage, Risiko.',
          },
        ],
      },
      {
        id: 'f9.10',
        title: 'Alle Sessions auf einen Blick',
        blocks: [
          {
            table: [
              ['Tag', 'Thema', 'Ergebnis'],
              ['14.7.', 'Auftakt: Programm und Bereiche', '–'],
              ['16.7.', 'Gamma-Scalping: Null-Gamma, Net GEX', 'Short im Plus'],
              ['21.7.', 'Big Trades + Speed of Tape als Regime-Filter', '–'],
              ['23.7.', 'Freddys Bereich, Swing-Setups, Single Stock Futures', 'im Plus'],
              ['28.7.', 'Nasdaq Effort am Open, Gamma-Squeeze', '–'],
              ['31.7.', 'Mentale Klarheit, Null-Gamma-Setups, Masterclass', '–'],
              ['4.8.', 'Prop-Konto, Ordertrack und 1:1-Modell', 'Prop rund +7.000 $'],
              ['6.8.', 'Options-Magnet als Ziel, Nasdaq Effort 1:5', '–'],
              ['11.8.', 'Neue Absorptions-Vorlage, Swing-Masterclass', '–'],
              ['13.8.', 'Gast: Prop-Trader, Timing der Absorption', '–'],
              ['18.8.', 'Tagesbudget 2.000 $, zäher August', '–'],
              ['20.8.', 'Gewinnüberraschungen mit Optionen', '–'],
              ['25.8.', 'Expected Move, Volatilität am Tiefpunkt', '–'],
              ['27.8.', 'Krypto-Zyklen, Multi-Timeframe', '–'],
              ['1.9.', 'Volatility Cage, Nasdaq Effort', '+2,1R'],
              ['3.9.', 'Rotation: Ränder der Value Area', '+1,1R'],
              ['8.9.', 'Zähe Phase durchhalten', '–'],
              ['10.9.', 'Edge-Diskussion, Delta-Profil-Einstellungen', 'schwieriger Tag'],
              ['15.9.', 'Big Trades „nur Umkehr“, Wendepunkte', '+2,1R'],
              ['17.9.', 'CPI-Tag, Balance', 'im Plus'],
              ['22.9.', 'Volatilitäts-Cluster, Bitcoin', '–'],
              ['24.9.', 'Ankündigung: Q4 letztes Live-Quartal', '–'],
              ['29.9.', 'Big Trades + Deep DOM, Abschluss Q3', '–'],
            ],
          },
          {
            merk: 'Auch Fabio hatte in Q3 viele zähe Tage. Der Unterschied: Er hält die Verluste klein und wartet auf die Volatilität.',
          },
        ],
      },
    ],
  },
  {
    id: 10,
    title: 'Blood, Sweat & Scalps: der Kern auf einen Blick',
    intro: [
      'Die Kurs-PDFs (IVBAAA, PropModel, PFRP, MindsetMap) und Pillar 1–4 als kompakte Regeln. Nur Fabio, nichts von Tom. Wo die beiden sich widersprechen, steht eine Konflikt-Box.',
    ],
    lessons: [
      {
        id: 'f10.1',
        title: 'Triple A: Auktion, Absorption, Aggression',
        blocks: [
          {
            p: 'Jeder Trade liest dasselbe Signal: **Absorption auf der einen Seite, Aggression auf der anderen.** „The rest is just risk management.“ (IVBAAA.pdf, S. 6)',
          },
          {
            ul: [
              '**Auktion:** Der Markt sucht einen fairen Preis. An den Rändern der Value Area entscheidet sich, ob neuer Wert akzeptiert wird.',
              '**Absorption:** Aggressive Market-Orders treffen auf große passive Limits und bewegen den Preis nicht. Viel Aufwand, kein Ergebnis.',
              '**Aggression:** Große Market-Orders, die den Preis bewegen. Wird sie „belohnt“, übernimmt diese Seite.',
              '**Big Trades:** Fabio filtert ab rund **60 Kontrakten**. Hunderte an einem Level = dort hat jemand „eine Flagge gesetzt“.',
              '**Delta-Flip:** Das Delta kippt von negativ zu positiv (oder umgekehrt), die Auktion wechselt die Richtung.',
              '**Range-Kerzen:** oft 40 Range statt Zeitkerzen, manchmal 20 oder 80.',
            ],
          },
          { merk: 'Absorption hier, Aggression dort. Ohne beides kein Trade.' },
        ],
      },
      {
        id: 'f10.2',
        title: 'IVB: Richtung für den Tag',
        blocks: [
          {
            p: 'Das IVB ist die Spanne der ersten 30 Minuten der NY-Session: 9:30–10:00 ET = **15:30–16:00 Wiener Zeit**. Fabio nennt es „ein Bias-System, nicht einmal eine Strategie“.',
          },
          {
            table: [
              ['Schluss der 30-Min-Kerze', 'Erlaubt'],
              ['Über dem IVB-Hoch', 'Trendtrades nur long'],
              ['Unter dem IVB-Tief', 'Trendtrades nur short'],
              ['Innerhalb', 'Nur Mean Reversion oder zuschauen'],
            ],
          },
          {
            ul: [
              '**Vor 16:00 gibt es keinen Bias** (Pillar 4).',
              'Ein gültiger Ausbruch braucht Volumen: vertikales Volumen, Aggression, idealerweise Big Trades über dem Level.',
              'Das IVB sagt dir die **Richtung**, nicht den Einstieg.',
              'Fremd-Backtest im Kurs (IVB Model Validation): Long-Ausbruch über das IVB-Hoch, NQ 2021–2026, 823 Trades, 58 % Treffer, Profit-Faktor 1,31 (nach Kosten 1,28). Kleiner Vorteil, keine Garantie.',
            ],
          },
          {
            merk: 'Bis 16:00 kein Bias. Danach entscheidet die 30-Minuten-Kerze, in welche Richtung du darfst.',
          },
        ],
      },
      {
        id: 'f10.3',
        title: 'Mean Reversion an VAH/VAL (max. 2 Stops)',
        blocks: [
          {
            table: [
              ['', 'Regel'],
              ['Wo', 'Short am VAH, Long am VAL'],
              [
                'Auslöser',
                'Auffälliges Delta im Footprint, Docht + Absorption, dann Kerze mit Aggressions-Flip',
              ],
              ['Stop', 'Knapp hinter dem absorbierten Docht'],
              ['Ziel 1 / 2', 'POC / gegenüberliegender Rand der Value Area'],
              ['Limit', '**Maximal 2 Stops pro Tag** mit diesem Setup, kleinere Größe'],
            ],
          },
          {
            p: 'Quelle: IVBAAA.pdf S. 3, Pillar 4 („maximum of two bullets per session“). Pillar 1 nennt es Balance-Modell: Startet der Tag innerhalb der vorherigen Cash-Session, von der Absorption am Rand zurück zum POC.',
          },
          {
            p: 'Live-Regeln dazu: nicht in der Mitte der Range handeln, kein Gegentrend-Trade an einer Absorption, wenn der Haupttrend klar dagegen läuft, und Zeitstopp: Kommt keine sofortige Ablehnung am Level, ist das Setup ungültig.',
          },
          {
            merk: 'Rand, Absorption, Flip. Zwei Kugeln pro Tag, dann ist das Setup für heute aus.',
          },
        ],
      },
      {
        id: 'f10.4',
        title: 'Triple AAA im Trend: drei Auslöser',
        blocks: [
          {
            p: 'Der IVB-Ausbruch ist nur die Erlaubnis. Einer von drei Auslösern macht daraus einen Trade (IVBAAA.pdf S. 4–5):',
          },
          {
            ol: [
              '**Ausbruch + Abprallen** an einem Cluster mit hohem Delta beim ersten Rücklauf.',
              '**Break and Retest:** Der Preis kommt zum IVB-Level zurück, die Gegenseite wird absorbiert, dann geht es weiter.',
              '**Deep Effort** (NQ, nur 40 Range): Rücklauf in eine Zone mit großem Aufwand der Gegenseite, Einstieg dort, Stop knapp dahinter.',
            ],
          },
          {
            p: '**Candle Framing:** Im AAA-Bereich liest er das Delta in Prozent jeder Kerze, z. B. −18 % (kein Long), −4 % (Verkäufer werden schwächer), dann ins Plus. Einstieg vorsichtig am VAL der Flip-Kerze mit engem Stop oder früher mit größerem Stop. Alternative „Block and Reload“.',
          },
          {
            p: 'Hinweis: Triple AAA nicht als schnellen Scalp spielen, sondern als Rücklauf mit Bestätigung.',
          },
          {
            merk: 'Richtung vom IVB, Absorption im Rücklauf, dann sichtbar mehr Delta in Trendrichtung.',
          },
        ],
      },
      {
        id: 'f10.5',
        title: 'A+: Ausbruch, tiefer Rücklauf, Start',
        blocks: [
          {
            ol: [
              '**Überzeugender Ausbruch:** Das IVB bricht mit sichtbar mehr Delta und Volumen als die Kerzen davor.',
              '**Tiefer Rücklauf:** Der Preis läuft bis zum VAL zurück, späte Longs werden ausgestoppt.',
              '**Start:** Am VAL wird der Verkauf absorbiert, die nächste Kerze kauft aggressiv. Stop knapp unter dem Docht, Ziel das vorherige Hoch oder darüber.',
            ],
          },
          {
            p: 'Laut IVBAAA.pdf S. 6 das Setup mit dem besten Chance-Risiko. Für 2026 nennt er ein „AAA+“: Käufer über dem VAH absorbiert, Test mit bestätigter Absorption bei Big Trades, Ziel VAL.',
          },
          { merk: 'Das beste Setup kommt oft erst, nachdem die anderen ausgestoppt wurden.' },
        ],
      },
      {
        id: 'f10.6',
        title: 'Prop-Modell: 40 Range, 1:1',
        blocks: [
          {
            table: [
              ['', 'Regel'],
              ['Chart', '40-Range-Kerzen mit Value Area pro Kerze (Template „OrderTrack“)'],
              ['Einstieg', 'Limit am VAH der geschlossenen Kerze (Long) bzw. am VAL (Short)'],
              ['Stop / Ziel', 'VAL der Kerze bzw. Kerzentief / **1:1 per OCO**'],
              ['Tageslimit', 'Nach **3 Stops** Schluss, nach **+6R** Schluss'],
              ['Zeitfenster', 'Pre-Market und die ersten zwei Stunden NY; Mittag und Abend meiden'],
            ],
          },
          {
            ol: [
              '**Auktions-Flip:** Das Delta kippt.',
              '**Value-Area-Verschiebung:** Die neue Kerze hat eine höhere (Long) bzw. tiefere (Short) Value Area.',
              '**Seitenkontrolle in Echtzeit:** Kippt die Kontrolle, während die Kerze entsteht, Limit sofort löschen.',
            ],
          },
          {
            p: 'Q2-Version: erst ab 15:45 Wiener Zeit, nur in Richtung der Linearen Regression, zwei oder mehr Flips kurz hintereinander = seitwärts.',
          },
          {
            p: '**Ehrlich:** Ein Community-Nachtest mit 200 Trades ergab 50 % Treffer und unterm Strich ungefähr null. Ein 1:1-Modell lebt nur von hoher Trefferquote und hängt stark vom Regime ab.',
          },
          { merk: 'Mechanisch, aber kein Selbstläufer. Erst im Simulator beweisen.' },
        ],
      },
      {
        id: 'f10.7',
        title: 'Risiko-Größen und MNQ-Umrechnung',
        blocks: [
          {
            table: [
              ['Regel', 'Wert'],
              ['Risiko pro Trade (Evaluation)', '0,10–0,15 %'],
              ['Risiko pro Trade (Funded)', '0,05–0,10 %'],
              ['Wöchentliches Verlustlimit', '2,0–2,5 %'],
              ['Max. Trade-Ideen pro Tag', '3'],
              ['Verluste in Folge', '3, dann Schluss'],
              ['Nach 2 Verlusten', 'Größe 25–50 % runter'],
              ['Nach 2 roten Tagen', 'Halbe Größe'],
              ['Gewinnziel pro Session (Prop-Modell)', '6R, dann Schluss'],
            ],
          },
          {
            table: [
              ['', 'NQ', 'MNQ'],
              ['Wert pro Punkt', '20 $', '2 $'],
              ['Tick (0,25)', '5 $', '0,50 $'],
              ['20 Punkte Stop', '400 $', '40 $'],
              ['250 $ Risiko bei 25 Punkten Stop', '0,5 Kontrakte – geht nicht', '5 Kontrakte'],
            ],
          },
          {
            p: 'Grundidee: Die Limits der Prop-Firma sind eine Notbremse, nicht dein Budget. 1 % pro Trade hält er für zu viel: drei Stops wären schon 3 %.',
          },
          {
            konflikt: {
              thema: 'Risiko pro Trade',
              tom: 'Rund 0,3–0,5 %, aus der Trefferquote zurückgerechnet. Starre Prozentregeln lehnt er ab.',
              fabio: '0,05–0,15 % im Prop-Konto, feste R-Tageslimits (3 Stops, +6R).',
              du: 'Kein Widerspruch im Kern: beide rechnen vom Tageslimit rückwärts. Fabios Zahlen gelten fürs Prop-Konto, Toms fürs eigene Konto. Nimm die Regel des Tracks, den du gerade handelst, und misch sie nicht.',
            },
          },
          { merk: 'Am NQ lesen, mit dem MNQ handeln. So passt die Größe zum Konto.' },
        ],
      },
      {
        id: 'f10.8',
        title: 'Positionsmanagement nach Fabio',
        blocks: [
          {
            ul: [
              'Stop **eng hinter das Absorptions-Level**. Liegt es weiter weg, wird das Chance-Risiko schlechter.',
              'Schneller Squeeze in deine Richtung: Risiko sofort um **40–60 % reduzieren**, beim Bruch des nächsten Levels auf **Break-even**, oft nach 1–4 Minuten.',
              'Dann Stop in den Gewinn und hinter das jeweils letzte Aggressions-Level nachziehen.',
              'Teilgewinne an Levels mit großen passiven Orders.',
              'Aufstocken in drei Stufen: klein testen (0,10–0,15 %), nach Bestätigung erhöhen, erst wenn der Trade bezahlt ist nochmal. **Nie einen Verlierer verbilligen.**',
              'Minus-Tag: nicht den großen Runner suchen, sondern auf Break-even oder leicht ins Plus zurück.',
            ],
          },
          {
            konflikt: {
              thema: 'Break-even',
              tom: 'Nie aus Angst auf Break-even. Stop nur an logischen Leveln, Take Profit vorher fest.',
              fabio:
                'Früh risikofrei: bei 1:1 oder nach dem Bruch des nächsten Levels auf Einstand, dann aktiv nachziehen.',
              du: 'Fabio ist Scalper mit schnellem Management, Tom Daytrader mit festem Ziel. Wenn du den Fabio-Track handelst, gilt Fabios Regel. Im Tom-Track Toms Regel. Pro Trade im Journal festhalten, welche Methode galt.',
            },
          },
          { merk: 'Im Fabio-Track wird aktiv gemanagt. Das ist Handwerk, kein Bauchgefühl.' },
        ],
      },
      {
        id: 'f10.9',
        title: 'Vorbereitung vor der Session und Zeitplan',
        blocks: [
          {
            p: 'Fabio nennt keine feste Checkliste. Diese Liste ist aus Aussagen zusammengestellt, die in den Live-Sessions immer wiederkehren:',
          },
          {
            ol: [
              '**Wochen-Bias:** Profile Framing und COT ansehen (kein Pflicht-Filter, sagt er selbst).',
              '**Optionskontext:** Net-GEX positiv oder negativ? Wo liegt Zero Gamma? Negatives Gamma = schnelle Bewegungen.',
              '**Levels markieren:** Value Area, POC, ungetestete („virgin“) Level, Nasdaq-Effort-Zonen, Delta-Spitzen.',
              '**Erst zuschauen:** IVB-Ausbruch abwarten, bevor Trendtrades kommen.',
              '**Risiko vorher festlegen:** fester Betrag pro Trade.',
              '**Stop und Ziel vor dem Einstieg**, mindestens etwa 1:2 (unter 1:1,6 ohne Absorptionskerze: auslassen).',
            ],
          },
          {
            table: [
              ['Zeit (Wien)', 'Was'],
              ['vor 15:30', 'Levels markieren, News checken, Bias notieren'],
              ['15:30–16:00', 'IVB bildet sich: zuschauen, kein Trendtrade'],
              ['ab 15:45', 'Prop-Modell frühestens (Q2-Regel)'],
              ['ab 16:00', 'IVB-Bias steht: Triple AAA in Bias-Richtung, sonst Mean Reversion'],
              ['15:30–17:30', 'Bestes Fenster laut PropModel'],
              ['ca. 18:00–19:30', 'NY-Mittag meiden'],
            ],
          },
          {
            p: 'Wenn USA und Europa die Uhren an verschiedenen Tagen umstellen (einige Wochen im März und Ende Oktober), öffnet die US-Session um 14:30 Wiener Zeit.',
          },
          { merk: 'Vorbereitet in die Session, IVB abwarten, dann nur A- und A+-Setups.' },
        ],
      },
    ],
  },
];

/* Erste Antwort ist die richtige; angezeigt wird gemischt. */
const FABIO_QUIZ = {
  2: [
    {
      id: 'f2-1',
      q: 'Prop-Modell, Long: Wo legst du die Limit-Order?',
      o: [
        'Am VAH der gerade geschlossenen 40R-Kerze',
        'Am Hoch der Kerze',
        'Am POC des Vortags',
        'Market-Order sofort nach Kerzenschluss',
      ],
      e: 'Einstieg per Limit am VAH der geschlossenen Kerze, Stop am VAL derselben Kerze, Ziel 1:1 per OCO.',
    },
    {
      id: 'f2-2',
      q: 'Die Käufer verlieren mitten in der Kerze die Kontrolle. Deine Limit-Order liegt noch. Was tust du?',
      o: [
        'Order sofort löschen',
        'Liegen lassen, das Ziel ist ja 1:1',
        'Stop weiter weg legen',
        'Zusätzlich eine Market-Order kaufen',
      ],
      e: 'Bedingung 3: Die eigene Seite muss die Kontrolle behalten, während die Kerze entsteht. Kippt sie, ist das Setup weg.',
    },
    {
      id: 'f2-3',
      q: 'Wann ist das Prop-Modell laut PDF AUS?',
      o: [
        'Mittagszeit und Abendsitzung',
        'Die ersten 2 Stunden der Hauptsitzung',
        'Vorbörse',
        'Wenn das Delta dreht',
      ],
      e: 'Mittags und abends ist es dünn und zappelig. Gehandelt wird in der Vorbörse und in den ersten 2 Stunden ab 15:30.',
    },
    {
      id: 'f2-4',
      q: 'Du bist nicht gefüllt worden und der Preis läuft ohne dich. Was sagt das PDF?',
      o: [
        'Nicht hinterherlaufen, das gehört dazu',
        'Sofort per Market-Order nachkaufen',
        'Die Limit-Order höher setzen',
        'Doppelte Größe beim nächsten Trade',
      ],
      e: 'Das Modell lebt vom genauen Einstieg am Wertbereich-Rand. Hinterherlaufen zerstört das 1:1.',
    },
  ],
  3: [
    {
      id: 'f3-1',
      q: 'Ordertrack-Modell: IVB bricht, aber der Preis kommt sofort zurück. Welcher Tagestyp?',
      o: ['Seitwärts', 'Trend', 'Übergang', 'News-Tag'],
      e: 'Fehlausbruch und Rückkehr in den Wert = Seitwärts. Trend heißt: Bruch, Preis bleibt draußen, läuft weiter.',
    },
    {
      id: 'f3-2',
      q: 'Was ist der Auslöser für den Einstieg im Ordertrack-Modell?',
      o: ['Das Delta dreht', 'Eine grüne Kerze', 'Der Preis berührt den POC', 'Die Uhrzeit 15:30'],
      e: 'Auslöser ist der Delta-Dreher, z. B. von negativ auf positiv für Long. Dreht es zurück, bist du raus.',
    },
    {
      id: 'f3-3',
      q: 'Backtest mit 200 Trades, 1:1, 50 % Treffer. Was kam heraus?',
      o: [
        'Praktisch null: +100 $',
        'Ein bestandener 50k-Prop-Test',
        '+10.000 $',
        'Das Konto ging verloren',
      ],
      e: 'Gewinnfaktor 1,004. Bei 1:1 und 50 % bleibt nichts übrig. Der Tester hatte Kontext und Laufenlassen weggelassen.',
    },
    {
      id: 'f3-4',
      q: 'Zwei oder mehr Auktions-Wechsel kurz hintereinander deuten auf …',
      o: ['Seitwärts', 'Einen starken Trend', 'Einen Ausbruch', 'Ein neues Allzeithoch'],
      e: 'Wechselt die Kontrolle ständig, findet der Markt keine Richtung. Das ist das Zeichen für einen Seitwärtstag.',
    },
  ],
  4: [
    {
      id: 'f4-1',
      q: 'Welche Linie ist in Fabios Gamma-Lektionen die wichtigste?',
      o: [
        'Die Null-Gamma-Linie',
        'Der gleitende Durchschnitt',
        'Das Vortageshoch',
        'Die runde Zahl',
      ],
      e: 'Kreuzt der Preis die Null-Gamma-Linie, ändert sich das Verhalten des Tages. Daran richtet er die Richtung aus.',
    },
    {
      id: 'f4-2',
      q: 'Wohin legt Fabio den Stop?',
      o: [
        'Hinter die letzte Aggression oder Absorption der eigenen Seite',
        'Immer genau 20 Punkte weg',
        'Unter das Tagestief',
        'Er nutzt keinen Stop',
      ],
      e: 'Bricht die letzte Aggression der eigenen Seite, ist die Idee falsch. Darum gehört der Stop genau dahinter.',
    },
    {
      id: 'f4-3',
      q: 'Was macht er, sobald der Markt die Marke bricht, wo er hin soll?',
      o: [
        'Stop ins Plus, der Trade wird zum Freilos',
        'Position verdoppeln',
        'Ziel näher holen',
        'Nichts, bis Ziel oder Stop kommt',
      ],
      e: 'Stop Loss in Profit: oft nur +150 bis +250 $, damit Kommission und Schlupf gedeckt sind. Ab dann kann er nicht mehr verlieren.',
    },
    {
      id: 'f4-4',
      q: 'Der Preis hängt an einer Gamma-Marke fest, die Käufer kommen nicht durch. Was tut er?',
      o: [
        'Gewinn von Hand nehmen',
        'Nachkaufen',
        'Stop zurück auf den Einstieg',
        'Hoffen, dass es weitergeht',
      ],
      e: 'Gescheiterte Auktion an der Marke = Gewinn sichern. Sein Satz: Hoffen ist keine Strategie.',
    },
    {
      id: 'f4-5',
      q: 'Seitwärtstag: drei kleine Stops und Breakevens. Was zeigen Lektion 6 und 9?',
      o: [
        'Geduld: der eine Trade in Gamma-Richtung bringt den Tag',
        'Aufhören, der Tag ist verloren',
        'Größe verdreifachen',
        'Gegen das Gamma handeln',
      ],
      e: 'Kleine Stops sind der Preis für den großen Läufer. In Lektion 9 kamen danach 16,5R.',
    },
  ],
  5: [
    {
      id: 'f5-1',
      q: 'Die Firma erlaubt 5.000 $ Tagesverlust. Was empfiehlt das Risiko-Protokoll als eigene Grenze?',
      o: ['1.000–1.500 $', '5.000 $', '4.900 $', '10.000 $'],
      e: 'Die Firmen-Grenze ist die Notbremse. Die eigene Grenze liegt weit darunter, damit Schlupf und Fehler Platz haben.',
    },
    {
      id: 'f5-2',
      q: 'Ein Trade liegt im Minus. Darfst du nachkaufen?',
      o: [
        'Nein, nie in einen Verlierer nachkaufen',
        'Ja, dann wird der Einstieg besser',
        'Ja, aber nur die halbe Größe',
        'Ja, wenn das Ziel weit weg ist',
      ],
      e: 'Größer wird nur, was schon im Plus ist. Neues Signal = neuer Trade, der alte Fehler wird nicht gerettet.',
    },
    {
      id: 'f5-3',
      q: 'Du hattest 2 Verluste in Folge. Was sagt das Protokoll?',
      o: [
        'Größe um 25–50 % runter',
        'Größe verdoppeln',
        'Sofort Schluss für die Woche',
        'Nichts ändern',
      ],
      e: 'Nach 2 Verlusten wird kleiner gehandelt. Nach dem dritten ist der Tag vorbei.',
    },
    {
      id: 'f5-4',
      q: '17 grüne und 4 rote Tage, Tages-Stop 400 $, Ziel Ø 300 $/Tag. Wie viel brauchst du pro grünem Tag?',
      o: ['≈ 394 $', '300 $', '400 $', '≈ 250 $'],
      e: '17 × 300 $ + 4 × 400 $ = 6.700 $. Geteilt durch 17 grüne Tage ≈ 394 $.',
    },
  ],
  6: [
    {
      id: 'f6-1',
      q: 'Prop-Modell im Test: Wann legt Fabio die Limit-Order?',
      o: [
        'Erst wenn die 40R-Kerze geschlossen ist',
        'Während die Kerze noch läuft',
        'Immer zur vollen Minute',
        'Sobald das Delta einmal grün ist',
      ],
      e: 'Die geschlossene Kerze setzt den Standard. Solange sie läuft, kann sich der Wertbereich noch verschieben.',
    },
    {
      id: 'f6-2',
      q: 'Tag 1 im Test: +3R, dann drei Stops in Folge. Was macht er?',
      o: [
        'Schluss für den Tag, er nimmt +1R mit',
        'Weiter, bis die 6R erreicht sind',
        'Größe verdoppeln',
        'Gegen den Trend handeln',
      ],
      e: 'Die Regel 3 Stops = Schluss gilt auch an einem guten Tag. Sie schützt den Gewinn.',
    },
    {
      id: 'f6-3',
      q: 'Weekly Profiling: Wo handelt er NICHT?',
      o: [
        'In der Mitte zwischen seinen Marken',
        'An der aggressiven Marke',
        'An der konservativen Marke',
        'In Trendrichtung',
      ],
      e: 'Er legt zwei Marken fest und wartet, bis der Preis eine davon erreicht. In der Mitte gibt es keinen Vorteil.',
    },
    {
      id: 'f6-4',
      q: 'Eine wichtige Nachricht ist gerade öffentlich geworden. Was sagt Fabio?',
      o: [
        'Zum Handeln ist es schon zu spät',
        'Sofort in Richtung der Schlagzeile handeln',
        'Doppelte Größe, weil es sicher ist',
        'Erst die Kommentare lesen',
      ],
      e: 'Die Großen bewegen sich nach Geldflüssen, lange bevor die Nachricht kommt. Er liest COT und Big Trades statt Schlagzeilen.',
    },
  ],
  8: [
    {
      id: 'f8-1',
      q: 'Was ist laut Fabio der beste Richtungsfilter, den er je gefunden hat?',
      o: ['IVB + Null-Gamma-Linie', 'RSI + MACD', 'Gleitender Durchschnitt', 'Fibonacci'],
      e: 'Bricht die IVB in dieselbe Richtung, in die die Null-Gamma-Linie zeigt, ist die Richtung des Tages für ihn klar.',
    },
    {
      id: 'f8-2',
      q: 'Der Markt ist im stark negativen Gamma, deine Limit-Order wird nicht gefüllt. Was tust du?',
      o: [
        'Nicht hinterherlaufen, auf die nächste Chance warten',
        'Sofort per Market-Order rein',
        'Doppelte Größe beim nächsten Trade',
        'Gegen die Bewegung handeln',
      ],
      e: 'Im negativen Gamma ist der Schlupf riesig. Eine Market-Order hinterher zerstört das Chance-Risiko.',
    },
    {
      id: 'f8-3',
      q: 'Du hattest heute schon drei Stops. Was macht Fabio mit dem Risiko pro Trade?',
      o: [
        'Er macht es kleiner',
        'Er macht es größer',
        'Er lässt es gleich und handelt weiter',
        'Er verdoppelt es',
      ],
      e: 'Nach Stops geht er von 1.000 $ auf 800 $ und 500 $ runter. Größer wird er nur mit dem Gewinn des Tages.',
    },
    {
      id: 'f8-4',
      q: 'Am Verfallstag (OPEX) klebt der Preis an der größten Options-Marke. Was ist der beste Trade?',
      o: [
        'Nicht handeln',
        'Jeden Ausbruch kaufen',
        'Große Position mit weitem Stop',
        'Ziel 1:10 setzen',
      ],
      e: 'Beim Pinning wird jeder Ausbruch abverkauft und jeder Einbruch zurückgekauft. Freddy und Fabio raten zum Zuschauen.',
    },
    {
      id: 'f8-5',
      q: 'Wie viel darf Fabio an einem Tag höchstens riskieren?',
      o: [
        'Den Gewinn der letzten guten Session',
        'Das ganze Konto',
        'Immer genau 5 %',
        'So viel, bis er wieder im Plus ist',
      ],
      e: 'Das Tages-Risiko ist durch den Gewinn der letzten positiven Session gedeckelt. So bezahlt der Markt den Versuch.',
    },
    {
      id: 'f8-6',
      q: 'Wird unten am Markt plötzlich groß Volatilität gekauft (Puts), was erwartet Freddy?',
      o: [
        'Oft eine Umkehr – die Bewegung wird gebremst',
        'Einen noch stärkeren Absturz',
        'Gar nichts, das ist Zufall',
        'Einen Gamma-Squeeze nach unten',
      ],
      e: 'Gekaufte Volatilität wirkt wie eine Bremse. Danach starten die Großen oft eine Kaufkampagne in den Futures.',
    },
  ],
  9: [
    {
      id: 'f9-1',
      q: 'Was ist der größte Unterschied zwischen Q2 und Q3?',
      o: [
        'Q3 ist mehr Orderflow-Ausführung, Optionen nur noch als Richtungsfilter',
        'Q3 ist nur Optionen-Theorie',
        'Q3 hat keine Live-Sessions',
        'In Q3 handelt er nur Aktien',
      ],
      e: 'Q2 drehte sich viel um Gamma und Optionen mit Freddy. In Q3 stehen Big Trades, Absorption und das Delta-Profil im Mittelpunkt.',
    },
    {
      id: 'f9-2',
      q: 'Wie filtert Fabio die Big Trades?',
      o: [
        'Ab 40 Kontrakten, nur Umkehr und nur die größten',
        'Ab 1 Kontrakt, alle anzeigen',
        'Nur Limit-Orders',
        'Gar nicht, er nutzt nur Kerzen',
      ],
      e: 'Mit Filter 40 und den Zonen-Einstellungen „nur Umkehr“ und „nur die größten“ bleiben nur die extremen Orders übrig.',
    },
    {
      id: 'f9-3',
      q: 'Was ist ein „Volatility Cage“?',
      o: [
        'Eine enge Zusammendrückung, in der beide Seiten absorbiert werden',
        'Ein Gamma-Level aus den Optionen',
        'Ein Prop-Firmen-Konto',
        'Eine schnelle Trendbewegung',
      ],
      e: 'Im Käfig wird keine Seite für ihre Aggression belohnt. Gehandelt wird erst die Akzeptanz außerhalb.',
    },
    {
      id: 'f9-4',
      q: 'Der Markt rotiert den ganzen Tag. Was macht Fabio?',
      o: [
        'Short am Value Area High, long am Value Area Low, oder gar nicht handeln',
        'Jeden Ausbruch kaufen',
        'Das Risiko verdoppeln',
        'Nur mit Market-Orders handeln',
      ],
      e: 'An Rotations-Tagen gibt es für ihn nur die Ränder der Value Area. Trendfolge bringt dort nur Stops.',
    },
    {
      id: 'f9-5',
      q: 'Wofür nutzt er Speed of Tape?',
      o: ['Als Regime-Filter', 'Als Stop-Loss', 'Für die Positionsgröße', 'Für den Rollover'],
      e: 'Bleibt das Tempo lange neutral, ist der Markt eng und voller Absorption. Dann wartet er.',
    },
    {
      id: 'f9-6',
      q: 'Wie viel riskiert er in Q3 pro Trade?',
      o: ['500 $ (ein R)', '50 $', '5.000 $', 'Immer 10 % des Kontos'],
      e: 'Fest 500 $ pro Trade, dazu ein Tagesbudget von etwa 4R. Ist es aufgebraucht, ist Schluss.',
    },
    {
      id: 'f9-7',
      q: 'Was kündigt Fabio am 24. September an?',
      o: [
        'Q4 2026 ist das letzte Quartal mit Live-Trading',
        'Er hört sofort auf zu traden',
        'Er handelt nur noch Krypto',
        'Er gründet eine Prop-Firma',
      ],
      e: 'Q4 2026 wird das letzte Quartal mit Live-Sessions. Dazu kommt, dass die CME Group ihn als Ausbilder angefragt hat.',
    },
  ],
  10: [
    {
      id: 'f10-1',
      q: 'Wofür stehen die drei A in Fabios „Triple AAA“?',
      o: [
        'Auction, Absorption, Aggression',
        'Analyse, Ausführung, Auswertung',
        'ATR, ADX, Average',
        'Asia, America, Australia',
      ],
      e: 'Auktion, Absorption, Aggression (IVBAAA.pdf). Jeder Einstieg liest dasselbe Signal: Absorption auf der einen, Aggression auf der anderen Seite.',
    },
    {
      id: 'f10-2',
      q: 'Die 30-Minuten-Kerze schließt innerhalb des IVB. Was ist erlaubt?',
      o: ['Nur Mean Reversion oder zuschauen', 'Trendtrades long', 'Trendtrades short', 'Alles'],
      e: 'Über dem IVB-Hoch nur Long-Trend, darunter nur Short-Trend, innerhalb nur Mean Reversion oder zuschauen.',
    },
    {
      id: 'f10-3',
      q: 'Ab wann gibt es laut Fabio einen IVB-Bias?',
      o: ['Ab 16:00 Wiener Zeit (10:00 ET)', 'Ab 15:30', 'Ab 14:30', 'Schon am Vorabend'],
      e: 'Das IVB bildet sich 15:30–16:00. Vorher gibt es keinen Bias (Pillar 4).',
    },
    {
      id: 'f10-4',
      q: 'Wie viele Stops pro Tag erlaubt Fabio bei der Mean Reversion an VAH/VAL?',
      o: ['Maximal 2', 'Maximal 5', 'Unbegrenzt', 'Keinen'],
      e: '„Maximum of two bullets per session“, mit kleinerer Größe.',
    },
    {
      id: 'f10-5',
      q: 'Was ist das Ziel 1 der Mean Reversion am VAH?',
      o: ['Der POC', 'Das Tageshoch', 'Das IVB-Hoch', 'Der Vortagesschluss'],
      e: 'Ziel 1 ist der POC, Ziel 2 der gegenüberliegende Rand der Value Area.',
    },
    {
      id: 'f10-6',
      q: 'Welche Tageslimits hat das Prop-Modell (40 Range, 1:1)?',
      o: [
        'Nach 3 Stops oder +6R Schluss',
        'Nach 1 Stop Schluss',
        'Kein Limit',
        'Nach 10 Trades Schluss',
      ],
      e: 'Drei Stops oder +6R, dann ist der Tag vorbei.',
    },
    {
      id: 'f10-7',
      q: 'Was ergab der Community-Nachtest des OrderTrack-Modells (200 Trades)?',
      o: ['Ungefähr null unterm Strich', 'Plus 50R', 'Minus 50R', '90 % Trefferquote'],
      e: '50 % Treffer und etwa +100 $ bei 250 $ Risiko pro Trade: ungefähr null. Ein 1:1-Modell braucht eine hohe Trefferquote.',
    },
    {
      id: 'f10-8',
      q: 'Welches Setup hat laut IVBAAA.pdf das beste Chance-Risiko?',
      o: [
        'A+: Ausbruch, tiefer Rücklauf bis VAL, Start',
        'Mean Reversion am POC',
        'Prop-Modell 1:1',
        'Kauf am Tageshoch',
      ],
      e: 'Das A+: überzeugender IVB-Ausbruch, tiefer Rücklauf zum VAL, Absorption und aggressiver Start.',
    },
    {
      id: 'f10-9',
      q: '250 $ Risiko bei 25 Punkten Stop – wie viele MNQ?',
      o: ['5', '1', '10', '0,5'],
      e: '25 Punkte × 2 $ = 50 $ pro MNQ. 250 / 50 = 5 Kontrakte. Beim NQ wären es 0,5 – geht nicht.',
    },
    {
      id: 'f10-10',
      q: 'Fabio und Tom widersprechen sich beim Break-even. Was ist die saubere Lösung?',
      o: [
        'Pro Track eine Regel, im Journal festhalten, welche Methode galt',
        'Beide Regeln mischen, je nach Gefühl',
        'Immer sofort auf Einstand',
        'Stop ganz weglassen',
      ],
      e: 'Fabio (Scalper) geht früh risikofrei, Tom nie aus Angst. Im Fabio-Track Fabios Regel, im Tom-Track Toms Regel. Nicht mischen.',
    },
  ],
};

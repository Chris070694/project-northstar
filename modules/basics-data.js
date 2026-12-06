/* Futures-Basics — Inhalt fuer modules/basics.js.

   Das Fundament fuer alle anderen Kurse: Boersen und Broker, alle Produkte,
   die beim Traden vorkommen (Aktie, ETF, Future, Perpetual Future, CFD,
   Option, Spot), Kontrakt, Punkt und Tick, Laufzeiten, Margin und Hebel,
   Handelszeiten und Ordertypen. Zusammengefasst aus den Erklaerungen im Chat
   (Dezember 2026). Zahlen wie Margin und Gebuehren aendern sich je nach
   Broker: im Text stehen darum nur Groessenordnungen.
   Gleiche Auszeichnung wie orderflow-data.js: **fett** und `code`.

   Wichtig: Lektions-IDs ("gb2.1") und Quiz-IDs ("gb2-1") sind Schluessel im
   gespeicherten Fortschritt (dieselbe Zeile orderflow_progress wie die anderen
   Kurse, darum das "gb" davor). Nur anhaengen, nie umnummerieren. */

const BASICS_PARTS = [
  {
    id: 1,
    title: 'Börse, Broker und Nasdaq',
    intro: [],
    lessons: [
      {
        id: 'gb1.1',
        title: 'Wer macht was, wenn du kaufst?',
        blocks: [
          {
            p: 'Wenn du einen Kontrakt kaufst, sind vier Stationen beteiligt:',
          },
          {
            flow: [
              '**Du** (Plattform)',
              '**Broker**',
              '**Börse** (CME Globex)',
              '**Clearingstelle**',
            ],
          },
          {
            table: [
              ['Station', 'Aufgabe', 'Beispiel'],
              ['Du', 'klickst auf Kaufen', 'ATAS, Deepcharts, NinjaTrader'],
              [
                'Broker',
                'leitet die Order weiter, verwaltet dein Geld und die Margin',
                'Tradovate, AMP, NinjaTrader',
              ],
              ['Börse', 'bringt Käufer und Verkäufer im Orderbuch zusammen', 'CME Globex'],
              [
                'Clearingstelle',
                'steht zwischen beiden Seiten und garantiert, dass jeder zahlt',
                'CME Clearing',
              ],
            ],
          },
          {
            p: 'Bei einer **Prop-Firma** handelst du über deren Konto und deren Broker. Die Kette dahinter bleibt gleich.',
          },
          {
            merk: 'CME = Marktplatz, Broker = dein Zugang, Clearingstelle = Garant, dass jeder zahlt.',
          },
        ],
      },
      {
        id: 'gb1.2',
        title: 'Die CME und warum Chicago',
        blocks: [
          {
            p: '**CME** heißt **Chicago Mercantile Exchange**, die größte Terminbörse der Welt.',
          },
          {
            ul: [
              'Im 19. Jahrhundert war Chicago der Umschlagplatz für Getreide und Vieh aus dem Mittleren Westen.',
              'Bauern und Händler vereinbarten **schon vorher einen Preis für später**, um sich gegen Preisstürze bei der Ernte abzusichern. Das ist die Urform des Futures.',
              '1848 entstand die CBOT, 1898 die heutige CME (damals Butter- und Eier-Börse).',
              'Ab 1972 kamen Futures auf Finanzprodukte: Währungen, 1982 der S&P 500, 1997 der E-Mini-S&P (ES), 1999 der E-Mini-Nasdaq (NQ).',
              'Zur **CME Group** gehören heute CME, CBOT, NYMEX (Öl) und COMEX (Gold, Silber).',
              'Die Server stehen in **Aurora** bei Chicago. Dort wird dein Kontrakt ausgeführt.',
            ],
          },
          {
            merk: 'Aktien werden in New York gehandelt, Futures in Chicago.',
          },
        ],
      },
      {
        id: 'gb1.3',
        title: 'Nasdaq: Börse, Index und Future',
        blocks: [
          {
            p: '„Nasdaq“ meint drei verschiedene Dinge:',
          },
          {
            table: [
              ['Begriff', 'Was es ist', 'Wo'],
              ['Nasdaq', 'Aktienbörse (Apple, Nvidia, Microsoft …)', 'New York'],
              [
                'Nasdaq-100',
                'Index der 100 größten Firmen dort, ohne Banken',
                'von Nasdaq berechnet',
              ],
              ['NQ / MNQ', 'Future auf diesen Index', 'CME Chicago'],
            ],
          },
          {
            ul: [
              'Der **Nasdaq Composite** enthält alle Aktien der Nasdaq-Börse. In den Nachrichten ist oft dieser gemeint.',
              'Die CME zahlt Nasdaq eine Lizenz, damit sie Name und Index nutzen darf.',
              'Steigen die großen Tech-Aktien in New York, steigt der Nasdaq-100, und dein MNQ folgt Tick für Tick.',
            ],
          },
          {
            merk: 'Die Zahl im MNQ-Chart ist der Stand des Nasdaq-100 in Punkten.',
          },
        ],
      },
    ],
  },
  {
    id: 2,
    title: 'Was es alles gibt: die Produkte',
    intro: [],
    lessons: [
      {
        id: 'gb2.1',
        title: 'Spot und Derivat',
        blocks: [
          {
            p: 'Alle Produkte lassen sich in zwei Gruppen teilen:',
          },
          {
            ul: [
              '**Spot (Kassa):** Du kaufst das Ding selbst und bezahlst den vollen Preis. Beispiel: eine Aktie, 1 Bitcoin auf einer Börse, eine Unze Gold.',
              '**Derivat:** Ein Vertrag, dessen Wert sich von etwas anderem **ableitet**. Du besitzt das Ding nicht, du profitierst nur von der Preisbewegung. Beispiele: Future, Perpetual Future, CFD, Option.',
            ],
          },
          {
            p: 'Derivate haben fast immer **Hebel** und erlauben **Short** genauso leicht wie Long.',
          },
          {
            merk: 'Spot = du besitzt es. Derivat = du wettest auf den Preis.',
          },
        ],
      },
      {
        id: 'gb2.2',
        title: 'Aktie und ETF',
        blocks: [
          {
            ul: [
              '**Aktie:** ein kleiner Anteil an einer Firma. Gehandelt an Aktienbörsen (z. B. Nasdaq, NYSE), nur zu deren Öffnungszeiten.',
              '**ETF:** ein Fonds, der einen ganzen Index nachbildet und wie eine Aktie gehandelt wird. Der bekannteste auf den Nasdaq-100 heißt **QQQ**.',
              'Kein Hebel (außer mit speziellen Hebel-Produkten), short nur über Leihen und mit Kosten.',
              'Gut für langfristiges Investieren, fürs schnelle Daytrading eher umständlich.',
            ],
          },
          {
            merk: 'Aktie = ein Stück Firma. ETF = ein Korb voller Aktien.',
          },
        ],
      },
      {
        id: 'gb2.3',
        title: 'Future: der klassische Terminkontrakt',
        blocks: [
          {
            ul: [
              'Ein **standardisierter Vertrag** an einer **zentralen Börse**: „Ich kaufe oder verkaufe den Nasdaq-100 zu einem festen Termin.“',
              'Hat ein **Ablaufdatum** (beim Nasdaq vierteljährlich) und muss vorher gewechselt werden (Rollover, Teil 4).',
              'Der Index-Future wird **in Geld abgerechnet**, du bekommst keine Aktien.',
              'Alle sehen dasselbe Orderbuch und dasselbe Volumen. Darum sind **Footprint, CVD und Volumenprofil echt**.',
              'Der Hebel steckt im Kontrakt (Teil 5).',
            ],
          },
          {
            merk: 'Future = Börse, Ablaufdatum, echtes Volumen. Das Produkt für Orderflow.',
          },
        ],
      },
      {
        id: 'gb2.4',
        title: 'Perpetual Future: Future ohne Ablauf',
        blocks: [
          {
            p: 'Das handelst du auf Krypto-Börsen wie Phemex, Bybit oder Binance, z. B. **BTCUSDT**. „Perpetual“ heißt „unbefristet“.',
          },
          {
            ul: [
              '**Kein Ablaufdatum:** Du kannst die Position ewig halten, es gibt keinen Rollover.',
              '**Funding:** Damit der Preis nahe am echten Bitcoin-Preis bleibt, zahlen Long- und Short-Seite einander regelmäßig eine Gebühr, meist alle paar Stunden. Steht der Perpetual über dem Spot-Preis, zahlen die Longs. Steht er darunter, zahlen die Shorts.',
              '**Hebel per Regler:** Du stellst z. B. 10x oder 50x ein, teils bis 100x.',
              '**Liquidation:** Ist deine hinterlegte Margin aufgebraucht, schließt die Börse deine Position automatisch. Je höher der Hebel, desto näher liegt der Liquidationspreis.',
              'Abgerechnet in **USDT** (einer Dollar-Kryptowährung), nicht in echten Dollar.',
              'Gehandelt **rund um die Uhr, 7 Tage die Woche**.',
              'Das Volumen ist **nur das dieser einen Börse**. Der Bitcoin-Handel ist auf viele Börsen verteilt, darum zeigt der Footprint nur einen Teil.',
            ],
          },
          {
            merk: 'Perpetual = Future ohne Ablauf, mit Funding-Gebühr, Hebel-Regler und Liquidation.',
          },
        ],
      },
      {
        id: 'gb2.5',
        title: 'CFD: Wette mit dem Broker',
        blocks: [
          {
            ul: [
              '**CFD** heißt Differenzvertrag. Du wettest nur auf die **Preisdifferenz**, ein Börsenprodukt gibt es dahinter nicht.',
              '**Dein Gegenüber ist der Broker selbst**, nicht der Markt.',
              'Der Preis kommt vom Broker, jeder Broker hat leicht andere Kurse. **Kein echtes Volumen.**',
              'Kosten: Spread (Differenz zwischen Kauf- und Verkaufspreis) und Finanzierung über Nacht.',
              'Sehr kleine Positionen möglich. In der EU ist der Hebel für Privatkunden begrenzt.',
              'Nicht verwechseln: **CVD** ist ein Orderflow-Indikator, **CFD** ein Produkt.',
            ],
          },
          {
            p: 'Tom Vorwald hat am Anfang bei einem CFD-Broker 70 % verloren.',
          },
          {
            merk: 'CFD = Broker ist dein Gegner, kein echtes Volumen. Für Orderflow ungeeignet.',
          },
        ],
      },
      {
        id: 'gb2.6',
        title: 'Optionen: das Recht, nicht die Pflicht',
        blocks: [
          {
            ul: [
              '**Call:** das Recht, zu einem festen Preis (Strike) zu **kaufen**. Gewinnt, wenn der Markt steigt.',
              '**Put:** das Recht, zu einem festen Preis zu **verkaufen**. Gewinnt, wenn der Markt fällt.',
              'Der Käufer zahlt dafür eine **Prämie**. Mehr als die Prämie kann er nicht verlieren.',
              'Optionen haben ein Ablaufdatum. **0DTE** heißt: läuft noch am selben Tag ab.',
            ],
          },
          {
            p: '**Warum dich das betrifft, auch wenn du nur MNQ handelst:** Die Banken, die Optionen verkaufen (Market Maker), sichern sich im Future und im Index ab. Dieses Absichern bewegt den Markt. Genau das messen **GEX**, Gamma Flip, Call Wall und Put Wall, die du aus dem Intentios-Kurs kennst.',
          },
          {
            merk: 'Optionen handelst du nicht, aber ihr Absichern bewegt deinen Markt.',
          },
        ],
      },
      {
        id: 'gb2.7',
        title: 'Alles auf einen Blick',
        blocks: [
          {
            table: [
              ['Produkt', 'echtes Volumen', 'Besonderheit'],
              ['Aktie / ETF', 'ja', 'kein Hebel, kein Ablauf'],
              [
                '**Future (MNQ)**',
                '**ja, ganzer Markt**',
                'Börse, Ablauf quartalsweise, Hebel im Kontrakt',
              ],
              [
                'Perpetual (BTCUSDT)',
                'nur diese Börse',
                'kein Ablauf, Funding, Hebel-Regler, Liquidation',
              ],
              ['CFD', 'nein', 'Broker ist Gegenüber'],
              ['Option', 'ja', 'Recht statt Pflicht, Ablauf'],
            ],
          },
          {
            merk: 'Für Orderflow, Footprint und Volumenprofil ist der Future das richtige Produkt.',
          },
        ],
      },
    ],
  },
  {
    id: 3,
    title: 'Kontrakt, Punkt und Tick',
    intro: [],
    lessons: [
      {
        id: 'gb3.1',
        title: 'Was ist ein Kontrakt?',
        blocks: [
          {
            p: 'Ein Kontrakt ist einfach **ein Stück** von dem, was du handelst. Wie 1 Aktie oder 1 Semmel beim Bäcker.',
          },
          {
            p: 'Beim MNQ steckt diese Abmachung drin: **Für jeden Punkt, den der Nasdaq-100 steigt oder fällt, bekommst oder zahlst du 2 $.**',
          },
          {
            table: [
              ['Anzahl MNQ', 'Nasdaq +10 Punkte', 'Nasdaq −10 Punkte'],
              ['1', '+20 $', '−20 $'],
              ['3', '+60 $', '−60 $'],
              ['5', '+100 $', '−100 $'],
            ],
          },
          {
            ul: [
              'Nur **ganze** Kontrakte, keine halben.',
              'Auf der anderen Seite steht immer jemand, der genau das Gegenteil macht. Diese Käufe und Verkäufe siehst du im Footprint.',
            ],
          },
          {
            merk: '1 Kontrakt = 1 Stück. Mehr Kontrakte = mehr Gewinn, aber auch mehr Verlust.',
          },
        ],
      },
      {
        id: 'gb3.2',
        title: 'Punkt und Tick: das Lineal',
        blocks: [
          {
            p: 'Stell dir ein Lineal vor: Zwischen zwei Zahlen gibt es **4 kleine Striche**.',
          },
          {
            flow: ['21000,00', '21000,25', '21000,50', '21000,75', '21001,00'],
          },
          {
            ul: [
              'Der Preis kann sich nur in diesen Schritten bewegen. **Ein Schritt heißt Tick** und ist 0,25 Punkte groß.',
              '**4 Ticks = 1 Punkt.**',
              'Darum endet jeder Preis auf **,00 / ,25 / ,50 / ,75**.',
              'MNQ: **1 Punkt = 2 $**, also **1 Tick = 0,50 $**.',
            ],
          },
          {
            p: '**Beispiel:** Kauf bei 21.000, Verkauf bei 21.010 = 10 Punkte = 40 Ticks = **20 $** pro MNQ.',
          },
          {
            merk: 'Tick = kleinster Schritt (0,25). 4 Ticks = 1 Punkt = 2 $ beim MNQ.',
          },
        ],
      },
      {
        id: 'gb3.3',
        title: 'Kontrakt und Punkt sind nicht dasselbe',
        blocks: [
          {
            p: 'Vergleich mit dem Taxi:',
          },
          {
            ul: [
              '**Kontrakte** = wie viele Taxis du bestellst.',
              '**Punkte** = wie viele Kilometer gefahren werden.',
              '**2 $** = Preis pro Kilometer und Taxi.',
            ],
          },
          {
            p: '**Gewinn oder Verlust = Kontrakte × Punkte × 2 $**',
          },
          {
            p: 'Beispiel: 3 MNQ, Preis läuft 10 Punkte → 3 × 10 × 2 $ = **60 $**.',
          },
          {
            merk: 'Kontrakte = wie viele. Punkte = wie weit.',
          },
        ],
      },
      {
        id: 'gb3.4',
        title: 'Die wichtigsten Kontrakte',
        blocks: [
          {
            table: [
              ['Kontrakt', 'Markt', 'pro Punkt', 'pro Tick'],
              ['**MNQ**', 'Micro Nasdaq-100', '2 $', '0,50 $'],
              ['NQ', 'Nasdaq-100', '20 $', '5 $'],
              ['MES', 'Micro S&P 500', '5 $', '1,25 $'],
              ['ES', 'S&P 500', '50 $', '12,50 $'],
            ],
          },
          {
            ul: [
              '1 NQ = 10 MNQ. Die „Micros“ gibt es, damit auch kleine Konten sauber handeln können.',
              '**Wert eines Kontrakts = Indexstand × Dollar pro Punkt.** Bei 26.000 Punkten ist 1 MNQ also 52.000 $ wert, 1 NQ 520.000 $.',
              'Diesen Wert musst du nicht besitzen. Wie das geht, steht in Teil 5.',
            ],
          },
          {
            merk: 'MNQ: 2 $ pro Punkt. NQ: zehnmal so viel.',
          },
        ],
      },
      {
        id: 'gb3.5',
        title: 'Lots bei Forex und CFDs',
        blocks: [
          {
            ul: [
              'Bei Forex heißt die Einheit **Lot**. 1 Standard-Lot = 100.000 Einheiten der Währung.',
              '0,1 Lot = Mini-Lot, 0,01 Lot = Micro-Lot. Hier gibt es Kommazahlen.',
              'Bei **CFDs auf Indizes** legt jeder Broker selbst fest, was 1 Lot wert ist (z. B. 1 € oder 1 $ pro Punkt). Immer in den Produktdetails nachschauen.',
              'Bei Perpetuals gibst du die Größe meist direkt in USDT oder in Bitcoin an.',
            ],
          },
          {
            merk: 'Kontrakt bei Futures, Lot bei Forex und CFDs. Beides heißt: wie viel Stück.',
          },
        ],
      },
    ],
  },
  {
    id: 4,
    title: 'Laufzeit und Rollover',
    intro: [],
    lessons: [
      {
        id: 'gb4.1',
        title: 'Die Milchpackungen: Verfallsmonate',
        blocks: [
          {
            p: 'Denk an Milchpackungen im Supermarkt: Jede hat ein Ablaufdatum, es stehen immer mehrere im Regal, und alle kaufen die frische.',
          },
          {
            ul: [
              'Beim MNQ gibt es **4 Packungen pro Jahr**: März, Juni, September, Dezember.',
              'Gehandelt wird fast nur die **nächste**. Dort ist das ganze Volumen.',
              'Verfall ist am **dritten Freitag** des Monats.',
            ],
          },
          {
            table: [
              ['Buchstabe', 'Monat'],
              ['H', 'März'],
              ['M', 'Juni'],
              ['U', 'September'],
              ['Z', 'Dezember'],
            ],
          },
          {
            p: '**MNQZ6** = MNQ, Z = Dezember, 6 = 2026. **MNQH7** = März 2027.',
          },
          {
            merk: 'H, M, U, Z = März, Juni, September, Dezember.',
          },
        ],
      },
      {
        id: 'gb4.2',
        title: 'Rollover: auf die frische Packung wechseln',
        blocks: [
          {
            ul: [
              'Etwa **eine Woche vor dem Verfall** wandert das Volumen in den nächsten Monat. Bei den Index-Futures ist das in der Regel der **zweite Donnerstag** des Verfallsmonats.',
              'Ab dann stellst du in deiner Plattform auf den **neuen Kontrakt** um. Sonst schaust du auf einen toten Chart mit wenig Volumen.',
              'Offene Positionen schließt du vorher oder „rollst“ sie: alten Monat verkaufen, neuen kaufen.',
              'Der neue Monat hat oft einen leicht anderen Preis. Darum sehen Charts beim Wechsel manchmal einen kleinen Sprung.',
            ],
          },
          {
            p: '**Beispiel Dezember 2026:** MNQZ6 verfällt am Freitag, 18. Dezember. Gewechselt wird um Donnerstag, 10. Dezember, auf MNQH7.',
          },
          {
            merk: 'Rund eine Woche vor dem Verfall auf den nächsten Monat umstellen.',
          },
        ],
      },
      {
        id: 'gb4.3',
        title: 'Der Dauer-Chart: MNQ1!',
        blocks: [
          {
            ul: [
              'In TradingView zeigt **„MNQ1!“** immer automatisch den aktuellen Monat. Ideal zum Analysieren.',
              'In ATAS, Deepcharts oder NinjaTrader gibt es oft eine ähnliche Einstellung („continuous contract“, auf Deutsch: fortlaufender Kontrakt).',
              '**Beim echten Handeln** musst du aber den richtigen Monat auswählen. Prüf das nach jedem Rollover.',
            ],
          },
          {
            merk: 'Analysieren mit MNQ1!, handeln immer im richtigen Monat.',
          },
        ],
      },
    ],
  },
  {
    id: 5,
    title: 'Geld: Margin, Hebel, Gebühren',
    intro: [],
    lessons: [
      {
        id: 'gb5.1',
        title: 'Margin: die Sicherheitsleistung',
        blocks: [
          {
            p: 'Du musst den vollen Wert eines Kontrakts (z. B. 52.000 $ beim MNQ) nicht besitzen. Du hinterlegst nur eine **Sicherheit**:',
          },
          {
            table: [
              ['Art', 'Wann', 'Größenordnung pro MNQ'],
              [
                'Intraday-Margin',
                'du schließt vor Handelsschluss',
                'oft 50 $ bis einige Hundert $, je nach Broker',
              ],
              ['Overnight-Margin', 'du hältst über Nacht', 'einige Tausend $ (Vorgabe der CME)'],
            ],
          },
          {
            ul: [
              'Gewinne und Verluste werden **jeden Tag** auf deinem Konto abgerechnet.',
              'Reicht dein Geld nicht mehr, verlangt der Broker Nachschuss oder schließt deine Position.',
              'Die Margin ist nur die **Eintrittskarte**, nicht das Geld, das du wirklich brauchst (Lektion 5.4).',
            ],
          },
          {
            merk: 'Margin = Pfand, nicht Kaufpreis.',
          },
        ],
      },
      {
        id: 'gb5.2',
        title: 'Hebel: steckt im Kontrakt',
        blocks: [
          {
            p: 'Bei Futures gibt es **keinen Hebel-Regler** wie bei Perpetuals oder CFDs. Der Hebel entsteht von selbst: Mit ein paar Hundert Dollar Margin bewegst du 52.000 $.',
          },
          {
            p: '**Wie stark du gehebelt bist, entscheidest du über die Anzahl der Kontrakte:**',
          },
          {
            table: [
              ['Konto 50.000 $', 'bewegt sich wie', 'Hebel'],
              ['1 MNQ', '52.000 $', '≈ 1-fach'],
              ['5 MNQ', '260.000 $', '≈ 5-fach'],
              ['1 NQ', '520.000 $', '≈ 10-fach'],
            ],
          },
          {
            p: 'Darum rechnest du nie in „Hebel“, sondern: Stop festlegen → erlaubten Verlust festlegen → Kontrakte ausrechnen.',
          },
          {
            merk: 'Die Anzahl der Kontrakte ist dein Hebel.',
          },
        ],
      },
      {
        id: 'gb5.3',
        title: 'Gebühren und Slippage',
        blocks: [
          {
            ul: [
              'Pro MNQ springt dein Ergebnis immer in **0,50-$-Schritten**. Mit 5 MNQ ist jeder Tick 2,50 $ wert.',
              '**Gebühren:** Broker, Börse und Clearing nehmen pro Kontrakt einen kleinen Betrag. Beim MNQ grob 0,50 $ bis 1 $ für Kauf und Verkauf zusammen, je nach Broker. Darum steht im Konto z. B. 18,76 $ statt 20 $.',
              '**Datengebühr:** Für Echtzeitkurse der CME zahlst du monatlich.',
              '**Slippage:** Wird deine Order schlechter ausgeführt als geplant, rechnest du das in Ticks. 2 Ticks Slippage = 1 $ pro MNQ.',
              'Plane pro Trade grob **2 $ extra pro MNQ** für Gebühren und Slippage ein.',
            ],
          },
          {
            merk: 'Gebühren und Slippage gehören in jede Risikorechnung.',
          },
        ],
      },
      {
        id: 'gb5.4',
        title: 'Wie groß muss das Konto sein?',
        blocks: [
          {
            p: 'Bei 0,5 % Risiko pro Trade gilt für 1 MNQ:',
          },
          {
            merk: 'Konto = Stop in Punkten × 400 $',
          },
          {
            table: [
              ['Stop', 'Risiko pro MNQ', 'Konto für 0,5 %', 'Konto für 1 %'],
              ['10 Punkte', '20 $', '4.000 $', '2.000 $'],
              ['25 Punkte', '50 $', '10.000 $', '5.000 $'],
              ['40 Punkte', '80 $', '16.000 $', '8.000 $'],
            ],
          },
          {
            ul: [
              'Mit 2 MNQ verdoppelt sich alles.',
              'Der Stop kommt **aus dem Chart**, nicht aus dem Kontostand. Ist das Konto zu klein: warten, vorübergehend 1 % Risiko, oder eine Prop-Firma.',
              'Allgemein: **Kontrakte = Risiko in $ ÷ (Stop in Punkten × $ pro Punkt)**. Das rechnet dir die Tabelle „Kontrakte und Positionsgröße“ aus.',
            ],
          },
        ],
      },
    ],
  },
  {
    id: 6,
    title: 'Handelszeiten und Ordertypen',
    intro: [],
    lessons: [
      {
        id: 'gb6.1',
        title: 'Wann wird der MNQ gehandelt?',
        blocks: [
          {
            table: [
              ['Phase', 'Uhrzeit bei uns (Winterzeit)', 'Bedeutung'],
              [
                'Globex (fast rund um die Uhr)',
                'So 0:00 bis Fr 23:00',
                'elektronisch, nachts wenig Volumen',
              ],
              ['Tägliche Pause', '23:00 bis 0:00', 'kein Handel'],
              [
                '**New Yorker Cash-Session**',
                '**15:30 bis 22:00**',
                'das große Volumen, hier handeln die meisten',
              ],
            ],
          },
          {
            ul: [
              '**15:30 Uhr**, die Eröffnung der Aktienbörse in New York, ist der wichtigste Zeitpunkt des Tages.',
              'Um 14:30 Uhr kommen oft wichtige US-Wirtschaftsdaten (z. B. Arbeitsmarkt, Inflation).',
              '**Achtung Zeitumstellung:** Die USA stellen die Uhr im März und Ende Oktober/November ein bis drei Wochen anders um als Europa. In dieser Zeit beginnt New York bei uns schon um **14:30**.',
              'An US-Feiertagen ist verkürzt oder gar nicht geöffnet.',
            ],
          },
          {
            merk: '15:30 Uhr ist die wichtigste Uhrzeit für den MNQ.',
          },
        ],
      },
      {
        id: 'gb6.2',
        title: 'Die Ordertypen',
        blocks: [
          {
            table: [
              ['Order', 'Was sie macht', 'Im Footprint'],
              [
                '**Market**',
                'sofort zum nächsten verfügbaren Preis',
                'aggressiv: trifft Bid oder Ask',
              ],
              [
                '**Limit**',
                'nur zu deinem Preis oder besser, wartet im Orderbuch',
                'passiv: wird getroffen',
              ],
              [
                '**Stop**',
                'wird bei Erreichen deines Preises zur Market-Order',
                'aggressiv, sobald ausgelöst',
              ],
              [
                '**Stop-Limit**',
                'wird bei Erreichen zur Limit-Order',
                'kann im schnellen Markt nicht ausgeführt werden',
              ],
            ],
          },
          {
            ul: [
              '**Bracket / OCO:** Einstieg mit automatisch gesetztem Stop und Ziel. Wird eins ausgeführt, verschwindet das andere.',
              'Dein Stop-Loss ist eine Stop-Order, also **keine passive Order**. Im schnellen Markt kann er schlechter ausgeführt werden (Slippage).',
            ],
          },
          {
            merk: 'Immer mit Bracket handeln: Stop und Ziel stehen, bevor du drin bist.',
          },
        ],
      },
      {
        id: 'gb6.3',
        title: 'Long und Short',
        blocks: [
          {
            ul: [
              '**Long:** Du kaufst zuerst und verkaufst später teurer. Du verdienst, wenn der Preis steigt.',
              '**Short:** Du verkaufst zuerst und kaufst später billiger zurück. Du verdienst, wenn der Preis fällt.',
              'Bei Futures ist Short **genauso einfach** wie Long, ohne Leihgebühr wie bei Aktien.',
              'Gewinn und Verlust rechnest du in beide Richtungen gleich: Kontrakte × Punkte × 2 $.',
            ],
          },
          {
            merk: 'Long = auf steigend setzen, Short = auf fallend setzen. Beim Future beides gleich leicht.',
          },
        ],
      },
    ],
  },
  {
    id: 7,
    title: 'Dein Start',
    intro: [],
    lessons: [
      {
        id: 'gb7.1',
        title: 'Demokonto und erster Plan',
        blocks: [
          {
            ol: [
              '**Plattform mit Demokonto:** Tradovate, NinjaTrader oder ATAS (Testversion).',
              '**Richtigen Kontrakt** auswählen (aktueller Monat), Footprint und Volumenprofil einrichten.',
              '**50–100 Demo-Trades** mit festem Plan, z. B. der Checkliste aus dem Vorwald-Kurs (Lektion 8.1).',
              'Pro Trade ins **Tagebuch**: Einstieg, Stop in Punkten, Ziel, Ergebnis, Gefühl.',
              '**Auswerten:** normaler Stop, Trefferquote, Chance-Risiko. Daraus folgt die echte Kontogröße (Stop × 400 $).',
            ],
          },
          {
            merk: 'Erst Demo und Tagebuch, dann echtes Geld.',
          },
        ],
      },
      {
        id: 'gb7.2',
        title: 'Eigenes Geld oder Prop-Firma?',
        blocks: [
          {
            table: [
              ['', 'Eigenes Konto', 'Prop-Firma'],
              ['Startkapital', 'so groß, dass ein Stop 0,5–1 % kostet', 'nur die Prüfungsgebühr'],
              ['Risiko', 'dein ganzes Konto', 'die Gebühr'],
              ['Regeln', 'deine eigenen', 'Verlustgrenzen pro Tag und insgesamt'],
              ['Gewinn', '100 % deiner', 'du teilst mit der Firma'],
            ],
          },
          {
            ul: [
              'Bei einer Prop-Firma bestehst du zuerst eine **Prüfung** (Gewinnziel ohne die Verlustgrenzen zu brechen) und handelst dann ein Konto, z. B. 50.000 $.',
              'Lies die Regeln genau: maximaler Tagesverlust, nachlaufende Verlustgrenze, erlaubte Kontrakte, Nachrichten-Regeln.',
            ],
          },
          {
            merk: 'Prop-Firma = großes Konto für kleines Geld, aber mit strengen Regeln.',
          },
        ],
      },
    ],
  },
];

const BASICS_QUIZ = {
  1: [
    {
      id: 'gb1-1',
      q: 'Was ist die CME?',
      o: ['Eine Terminbörse in Chicago', 'Ein Broker', 'Eine Prop-Firma', 'Eine Aktie'],
      e: 'Die CME (Chicago Mercantile Exchange) ist die Börse. Deinen Zugang dorthin bekommst du über einen Broker.',
    },
    {
      id: 'gb1-2',
      q: 'Wer garantiert, dass bei einem Future-Trade beide Seiten bezahlt werden?',
      o: ['Die Clearingstelle', 'Der Broker allein', 'Die Plattform (z. B. ATAS)', 'Niemand'],
      e: 'Die Clearingstelle steht zwischen Käufer und Verkäufer und garantiert die Zahlung.',
    },
    {
      id: 'gb1-3',
      q: 'Wo wird der MNQ gehandelt?',
      o: [
        'An der CME in Chicago',
        'An der Nasdaq-Börse in New York',
        'Bei Phemex',
        'An der Wiener Börse',
      ],
      e: 'Die Aktien liegen an der Nasdaq in New York, der Future auf den Nasdaq-100 an der CME in Chicago.',
    },
  ],
  2: [
    {
      id: 'gb2-1',
      q: 'Was unterscheidet einen Perpetual Future von einem normalen Future?',
      o: [
        'Er hat kein Ablaufdatum',
        'Er hat keinen Hebel',
        'Er ist an der CME',
        'Er hat echtes Gesamtvolumen',
      ],
      e: 'Perpetual heißt unbefristet: kein Verfall, kein Rollover. Dafür gibt es die Funding-Gebühr.',
    },
    {
      id: 'gb2-2',
      q: 'Wozu dient die Funding-Gebühr bei Perpetuals?',
      o: [
        'Sie hält den Preis nahe am echten Spot-Preis',
        'Sie ist die Gebühr der CME',
        'Sie ersetzt den Stop-Loss',
        'Sie bezahlt die Datengebühr',
      ],
      e: 'Long- und Short-Seite zahlen einander regelmäßig, damit der Perpetual-Preis nicht vom Spot-Preis wegläuft.',
    },
    {
      id: 'gb2-3',
      q: 'Wer ist bei einem CFD dein Gegenüber?',
      o: ['Dein Broker', 'Ein anonymer Händler an der Börse', 'Die CME', 'Die Clearingstelle'],
      e: 'Beim CFD wettest du gegen deinen Broker. Es gibt kein Börsenprodukt und kein echtes Volumen dahinter.',
    },
    {
      id: 'gb2-4',
      q: 'Warum ist der Future das richtige Produkt für Footprint und Volumenprofil?',
      o: [
        'Weil an der zentralen Börse jeder Kontrakt gezählt wird',
        'Weil er keinen Hebel hat',
        'Weil er rund um die Uhr läuft',
        'Weil er kein Ablaufdatum hat',
      ],
      e: 'Nur an einer zentralen Börse sieht jeder dasselbe Orderbuch und dasselbe Volumen. Bei CFDs und Perpetuals siehst du nur einen Teil oder gar nichts.',
    },
    {
      id: 'gb2-5',
      q: 'Was passiert bei einem Perpetual, wenn deine Margin aufgebraucht ist?',
      o: [
        'Liquidation: Die Position wird automatisch geschlossen',
        'Nichts',
        'Sie wird gerollt',
        'Du bekommst Funding',
      ],
      e: 'Je höher der Hebel, desto näher liegt der Liquidationspreis an deinem Einstieg.',
    },
    {
      id: 'gb2-6',
      q: 'Was ist ein Call?',
      o: [
        'Das Recht, zu einem festen Preis zu kaufen',
        'Die Pflicht, zu verkaufen',
        'Ein Future ohne Ablauf',
        'Eine Stop-Order',
      ],
      e: 'Ein Call gewinnt, wenn der Markt steigt. Der Put ist das Recht zu verkaufen.',
    },
  ],
  3: [
    {
      id: 'gb3-1',
      q: 'Wie viele Ticks hat ein Punkt beim MNQ?',
      o: ['4', '2', '10', '1'],
      e: 'Ein Tick ist 0,25 Punkte. 4 Ticks ergeben 1 Punkt.',
    },
    {
      id: 'gb3-2',
      q: 'Wie viel ist 1 Tick beim MNQ wert?',
      o: ['0,50 $', '2 $', '5 $', '0,25 $'],
      e: '1 Punkt = 2 $, geteilt durch 4 Ticks = 0,50 $ pro Tick.',
    },
    {
      id: 'gb3-3',
      q: '3 MNQ, der Preis läuft 10 Punkte für dich. Wie viel verdienst du?',
      o: ['60 $', '30 $', '20 $', '600 $'],
      e: 'Kontrakte × Punkte × 2 $ = 3 × 10 × 2 $ = 60 $.',
    },
    {
      id: 'gb3-4',
      q: 'Der Chart zeigt 26.000. Wie viel ist 1 MNQ wert?',
      o: ['52.000 $', '26.000 $', '520.000 $', '2 $'],
      e: 'Indexstand × 2 $ = 52.000 $. Ein NQ wäre zehnmal so viel.',
    },
    {
      id: 'gb3-5',
      q: 'Welcher Preis ist beim MNQ nicht möglich?',
      o: ['21000,30', '21000,25', '21000,50', '21000,75'],
      e: 'Der Preis bewegt sich nur in Schritten von 0,25. Er endet immer auf ,00 / ,25 / ,50 / ,75.',
    },
  ],
  4: [
    {
      id: 'gb4-1',
      q: 'Was bedeutet MNQZ6?',
      o: ['MNQ Dezember 2026', 'MNQ Juni 2026', 'MNQ März 2026', 'MNQ mit 6 Kontrakten'],
      e: 'Z steht für Dezember, die 6 für 2026.',
    },
    {
      id: 'gb4-2',
      q: 'Wofür steht der Buchstabe H?',
      o: ['März', 'Juni', 'September', 'Dezember'],
      e: 'H = März, M = Juni, U = September, Z = Dezember.',
    },
    {
      id: 'gb4-3',
      q: 'Wann wechselt man ungefähr auf den nächsten Monat?',
      o: [
        'Etwa eine Woche vor dem Verfall',
        'Am Verfallstag um Mitternacht',
        'Jeden Montag',
        'Gar nicht',
      ],
      e: 'Bei den Index-Futures wandert das Volumen meist am zweiten Donnerstag des Verfallsmonats in den nächsten Termin.',
    },
  ],
  5: [
    {
      id: 'gb5-1',
      q: 'Was ist die Margin?',
      o: [
        'Eine Sicherheitsleistung',
        'Der volle Kaufpreis',
        'Die Gebühr des Brokers',
        'Dein Gewinn',
      ],
      e: 'Du hinterlegst nur ein Pfand, nicht den vollen Wert des Kontrakts.',
    },
    {
      id: 'gb5-2',
      q: 'Womit steuerst du beim Future deinen Hebel?',
      o: [
        'Mit der Anzahl der Kontrakte',
        'Mit einem Hebel-Regler',
        'Mit der Funding-Rate',
        'Gar nicht',
      ],
      e: 'Es gibt keinen Regler. Mehr Kontrakte heißt mehr Hebel.',
    },
    {
      id: 'gb5-3',
      q: 'Dein Stop ist 25 Punkte. Wie groß muss das Konto für 0,5 % Risiko mit 1 MNQ sein?',
      o: ['10.000 $', '2.500 $', '5.000 $', '50.000 $'],
      e: 'Stop × 400 $ = 25 × 400 $ = 10.000 $. Denn 25 × 2 $ = 50 $, und 50 $ sind 0,5 % von 10.000 $.',
    },
    {
      id: 'gb5-4',
      q: 'Warum ist der Kontostand nach einem 40-Tick-Gewinn mit 1 MNQ etwas kleiner als 20 $?',
      o: [
        'Wegen der Gebühren',
        'Wegen der Funding-Rate',
        'Weil der Tick 0,40 $ wert ist',
        'Wegen des Rollovers',
      ],
      e: 'Broker, Börse und Clearing nehmen pro Kontrakt eine kleine Gebühr. Der Trade selbst war genau 20 $.',
    },
  ],
  6: [
    {
      id: 'gb6-1',
      q: 'Wann startet bei uns normalerweise das große Volumen im MNQ?',
      o: ['15:30 Uhr', '9:00 Uhr', '0:00 Uhr', '22:00 Uhr'],
      e: 'Um 15:30 Uhr eröffnet die Aktienbörse in New York. In den Wochen der unterschiedlichen Zeitumstellung schon um 14:30.',
    },
    {
      id: 'gb6-2',
      q: 'Welche Order wartet im Orderbuch und ist passiv?',
      o: ['Limit-Order', 'Market-Order', 'Stop-Order', 'Ausgelöste Stop-Order'],
      e: 'Eine Limit-Order wartet auf ihren Preis. Market- und ausgelöste Stop-Orders sind aggressiv.',
    },
    {
      id: 'gb6-3',
      q: 'Was macht eine Bracket-Order?',
      o: [
        'Sie setzt mit dem Einstieg automatisch Stop und Ziel',
        'Sie verdoppelt die Position',
        'Sie rollt in den nächsten Monat',
        'Sie schließt den Handelstag',
      ],
      e: 'Stop und Ziel stehen, bevor du drin bist. Wird eins ausgeführt, verschwindet das andere.',
    },
  ],
};

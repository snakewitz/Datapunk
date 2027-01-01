# Geparkt: Hotel, Sendeturm, Wolken, Orbitalaufzug, Mond, Finale

Angehalten am 1. Januar 2027. Zuerst sollen die Orte 1 bis 6 (Garage bis Tower) in Ruhe gespielt werden. Dieses Dokument hält fest, wie die Orte 7 bis 11 gebaut werden sollen, was davon schon programmiert ist und was fehlt. Weiter geht es erst, wenn der Auftrag dazu kommt.

Grundlage bleibt `konzept.md` (Freischaltungen, Geheimnisse, Zeiten). Hier stehen die Entscheidungen, die beim Bauen dazugekommen sind, und der Plan für das, was noch nicht existiert.

## Wo der Code liegt

Alles steht in einem Commit „Geparkt: …“ auf dem Arbeitszweig `claude/ecstatic-archimedes-hr55zc`, nicht auf `main`. Live sind im Spiel die alten Fassungen dieser Orte.

So geht es weiter:

1. Arbeitszweig mit `main` zusammenführen und den Einheitentest laufen lassen.
2. Ort für Ort im Browser ansehen, dann den Spieltest des Ortes, dann `lab`, `cmd`, `look`.
3. Für eine einzelne Freigabe die späteren Orte im Code lassen, aber ihre Umbauten hinter dem Umzug verschlossen halten. Einfacher ist es, 7.6 bis 7.9 zusammen freizugeben.
4. Je Version: `VERSION` in `src/data.js`, Zeile in der README, Rechnung in `docs/fortschritt/`, `stadt.md`, voller Testlauf.

Nichts davon wurde bisher im Browser angesehen. Alle Einheitentests waren grün, die Testspieler kamen durch Hotel, Sendeturm und Wolken. Zeiten stammen aus `tests/balance.mjs` und sind gerechnet, nicht gemessen.

## 7.6 Hotel in der Turmbrücke

**Frage des Ortes:** Was, wenn es nicht nur um dich geht? **Dateien:** `haus.js` (Nachtruhe, Mieter), `hotel.js` (Seite und Raum), `team.js` (Sami), `bauplan.js`, Test `tests/e2e/hotel.cjs`. Ersetzt das alte `rent.js`.

- **Nachtruhe.** Sechs Schlafkapseln hinter der Ostwand, drei unten, drei oben. Nach jeder Abendwelle folgt eine Nacht, 25 Sekunden vorher angekündigt, 150 Sekunden lang. In der Kapsel sind 30 dB erlaubt, die Wand schluckt 10. Zwölf laute Sekunden überhören die Gäste. Dezibel rechnen echt: Abstand, Summe der Quellen, Last des Geräts. Laute Nacht heißt nur kein Trinkgeld.
- **Dagegen hilft:** Dämmhaube (12 dB leiser, 20 % weniger Luft, dicke Noppenmatten, vorn offen), Nachtbetrieb je Rack (8 dB leiser, 40 % weniger Leistung), umstellen, leise Kältemaschine `chil_s`. H halten zeigt am Boden, wo es wie laut ist. Die Monitorwand nennt den lautesten Übeltäter zuerst.
- **Vorfälle nachts:** Drei Dinge, die Krach machen. Hingehen und klicken hilft.
- **Untermieter.** Acht Firmen mit eigener Lautstärke, Hitze, zwei Eigenheiten (kalt, ruhig, allein, gesellig, Fenster, dunkel, Ordnung) und teils einem Feind. Sie stellen ihre Geräte selbst ins Rack, du verkabelst. Miete steigt mit Zufriedenheit. An der Monitorwand liegt ein Grundriss, auf den man sie zieht. Jede Front trägt Farben und Zeichen der Firma.
- **Mieter, der nie da ist:** zahlt pünktlich, das Abteil ist leer und trotzdem warm. Auflösung: der Kern versteckt sich dort.
- **Sami aus Wohnturm 9** kommt nach einem Bauplan mit Bestnote, baut Server nach (26 Sekunden je Server), drückt lose Stecker fest und nimmt ab Level 20 Tickets ab (höchstens drei). Fünf Stufen vom Lehrling bis zum Meister. Kein Lohn. Abgegebenes wird gut, Eigenes perfekt. Im Raum sieht man Werkzeugkiste und Arbeitslampe statt einer Figur.
- **Stadt:** Traumsalons als zwölf schimmernde Schlafkapseln unter der Brücke am Zwillingsturm.
- **Meisterstück „Volles Haus“:** sechs Mieter, 170 Sekunden Nacht, höchstens 18 laute Sekunden.
- **Umzug weiter:** volles Haus und Vertrauen 2 der Traumsalons.
- **Gerechnet:** 1,8 bis 4,9 Stunden, siehe `rechnung-hotel.md`.
- **Offen:** ansehen (Seite, Geräuschkarte, Hauben, Kapseln, Nachtlicht, Samis Werkplatz, Schild, `chil_s`), Spieltest `hotel` erstmals laufen lassen.

## 7.7 Sendeturm

**Frage des Ortes:** Wer hört mit? **Dateien:** `wache.js`, `blitz.js`, `einsatz.js`, `aufbau.js`, `sender.js` (Seite), `funkraum.js` (Raum), Test `sender.cjs`.

- **Angriffe lesen.** Sechs Maschen: Flut, Schleife, Rütteln, Zeigefinger, Klopfen, großes Ohr. Das Protokoll schreibt alle fünf Sekunden eine Zeile, von unklar bis eindeutig, dazwischen harmlose Zeilen. Daneben sechs Gegenmittel: drosseln, Anhänge prüfen, nach drei Versuchen sperren, Lücke flicken, Türen schließen, verschlüsseln. Wer früh richtig liegt, bekommt mehr. Wer wartet, verliert höchstens einen angesteckten Server.
- **Der Wall.** Karte „Wache“ prüft das Achtfache der eigenen Leistung. Archiv, Bild, Lernen und Stimme dürfen nie am selben Switch hängen wie etwas, das nach außen antwortet.
- **Zero** kommt nach zehn selbst abgewehrten Angriffen ins Team und fängt Maschen ab, die du zweimal erkannt hast.
- **Notfalleinsätze ab Level 23.** Sechs fremde Räume: Bürohaus Kira, Spedition Nordkai, Notaufnahme Ost, Schule 14, Rechenmuseum, Halle 0. Jeder hat eigenes Chaos. Man fährt als Kartenanimation hin, repariert und fährt heim, zu Hause läuft alles weiter. Abbrechen kostet nichts. Pause zwischen Notrufen 400 bis 620 Sekunden.
- **Handschriften:** Kevin, Frau Ott, Opa Brandt, R., jemand von Vanta, der Fremde. R. ist Rin.
- **Gewitter und Blitzfänger** (`g_mast`, `g_bolt`): kurz vor dem Einschlag knistert der Mast, ein Ring zieht sich zusammen, wer klickt, bekommt die ganze Ladung.
- **Abstand halten ab Level 22:** Netzkabel dicht am Strom verlieren bis zu einem Viertel, H zeigt Funken darüber. Glasfaser ist unempfindlich.
- **Tote Frequenz ab Level 24:** am Regler 76 bis 104 MHz suchen, Vesnas Walzer spielen, aus dem Orbit antwortet Rin.
- **Stadt:** Stadtwache mit Gleitern und Suchscheinwerfern, Kurogane-Labor mit Strahl über dem Dach.
- **Meisterstück „Der Sturm“:** Alle sechs Maschen nacheinander in zufälliger Reihenfolge, dazwischen schlagen Blitze ein. Verloren ist die Nacht, wenn drei Server angesteckt sind oder drei Quellen vom Blitz getroffen werden. Voraussetzung: alle sechs Maschen bekannt, Wachen bei 100 %, kein Loch im Wall, ein Blitzfänger.
- **Gerechnet:** 1,5 bis 2,1 Stunden, siehe `rechnung77.md`.
- **Offen:** ansehen (Seite, Angriff, fremde Räume, Reiseanimation, Ringe, Mastmodell, Gleiter, Turm und Strahl, tote Frequenz), Spieltest `sender`.

## 7.8 Plattform über den Wolken

**Frage des Ortes:** Woher kommt die Energie? **Dateien:** `wolken.js`, `wolkenview.js`, `himmel.js`, Test `wolken.cjs`.

- **Tag und Nacht:** ein Tag dauert 16 Minuten, Himmel, Sonne und Raumlicht wandern mit. Lüfter schaffen hier nur die Hälfte.
- **Sonnensegel** vor dem Fenster, höchstens zehn zu je 120 kW. **Speicher** `g_akku` und `g_salz`.
- **Strom verkaufen:** Preis der Stadt je Stunde, mittags billig, abends teuer. Regler für die Reserve, damit die eigenen Server nie ausgehen. Nach drei guten Abenden ruft die Stadt an: vier Viertel, zu wenig Strom, du entscheidest die Reihenfolge.
- **Köpfe anlernen ab Level 25:** kleiner, großer, riesiger Kopf (9, 17, 28 Minuten). Unterbrechungen werfen bis zur letzten Sicherung zurück. Sichern dauert acht Sekunden. Unterwegs stellen sie Fragen, aus den Antworten wird eine Laune: mutig, sanft, genau, albern.
- **Einer träumt** von der Garage und darf bleiben. Mutig behebt Störungen, sanft bringt ein Viertel mehr Vertrauen, genau verkauft Strom 10 % besser, albern macht Tickets ein Zehntel wertvoller.
- **Stromschienen ab Level 26:** 30 % mehr Leistung, dick und steif. **Ganze Racks nach Plan** ab 60 gebauten Servern.
- **Stadt:** eine riesige Androidin sitzt auf dem Dach des Werks, schläft ohne dich, wacht mit dem Anschluss auf und winkt alle 34 bis 60 Sekunden.
- **Meisterstück „Die teuerste Stunde“:** vier Minuten lang genau so viel Strom geben, wie gebraucht wird, während ein Kopf fertig lernt. 85 % reichen.
- **Gerechnet:** zielstrebig 2,2 Stunden, gründlich 2,9 (vor der letzten Preisänderung), Optimierer 2,6, lässt laufen 4,2, ungeschickt 2,9. Alle bestehen die teuerste Stunde mit 85 bis 93 %.
- **Offen:** alles ansehen, Spieltest, `rechnung78.md`, Zeichen und Shopbilder der neuen Geräte, README.

## 7.9 Orbitalaufzug

**Frage des Ortes:** Was bleibt ohne Luft? **Dateien:** `orbit.js`, `orbitview.js`, `station.js`, `css/orbit.css`, Ergänzungen in `space.js`, Test `orbit.cjs`.

- **Umlauf:** acht Minuten, fünf davon in der Sonne. Sonne, Licht im Raum und Erde wandern mit.
- **Strahlerflügel:** vier zum Start, höchstens 14, je 34 kW. Zeigt die Kante zur Sonne, heizt sie nicht auf. Heiße Flügel strahlen mit der vierten Potenz besser, die Pumpe zieht dafür Strom. Nach zwei gut geführten Umläufen (Schnitt 78 %) folgen sie der Sonne von selbst.
- **Fuhren:** alles Gekaufte landet unten auf der Rampe und wird an der Monitorwand in eine Kabine mit vier Abteilen gepackt. Sie neigt sich sichtbar. Ruhig fährt sie, wenn links und rechts gleich viel liegt, das Schwere unten und mindestens die Hälfte der 900 kg voll ist. Fracht der Institute zahlt die Fahrt. Ab drei ruhigen Fuhren kann man packen lassen, ab fünf gibt es die große Kabine (1500 kg) und die Lichter am Seil laufen im eigenen Takt.
- **Strahlung:** Chips ab Stufe 7 kippen ab und zu um, alte grobe nie. Ab Level 29 rechnen drei Server mit der Karte „Stimme“ dasselbe, zwei von drei reichen.
- **Auktion:** fünf Minuten Rechnen ergeben ein Paket. Vier Institute mit Beutel von ein bis fünf Münzen, wer schwitzt, hört bald auf, dazwischen Sofortangebote.
- **Im Schatten aufdrehen ab Level 30:** 25 % mehr Leistung und Strom, nur auf der Nachtseite.
- **Die Erde läuft mit:** mit Sami, Zero und dem gebliebenen Kopf kommt nach jedem Umlauf ein Bericht mit Verdienst.
- **Rin gegenüber:** Lichtzeichen kurz und lang, zweimal zurückblinken. Danach teilt sie nachts Strom und stimmt als dritte Stimme mit ab.
- **Meisterstück „Der Sonnensturm“:** eine Minute Warnung, zweieinhalb Minuten Sturm, mindestens drei Runden, 85 % der Antworten müssen stimmen. Umgekippte richtet ein Klick auf.
- **Umzug weiter:** Sturm und zwei Kisten Vorrat (je 320 kg, ab Level 30).
- **Stadt:** das Seil steht immer am Horizont, mit dem Anschluss laufen Lichter hinauf, ab fünf ruhigen Fuhren mehr Kabinen.
- **Offen:** ansehen, Spieltest, und der Testspieler bleibt hängen: Er hatte nur 30 von 34 Servern und eine von drei Runden. Ursache war teils der Testspieler selbst (er nahm Karten „Stimme“ wieder weg, behoben) und teils der fehlende Platz oder Aufbau, das ist noch zu prüfen. Großprojekt „zweiter Mond“ fehlt noch. Danach `rechnung79.md`, README.

## 8.0 Mondstation (noch nicht programmiert)

**Frage des Ortes:** Kommst du allein zurecht? **Neue Dateien:** `mond.js` (Regeln), `mondview.js` (Seite „Station“), `kolonie.js` (Kuppeln und Licht draußen), `css/mond.css`, Test `mond.cjs`. Raumnummer 10, Zustand `s.mond`, rund 38 Server, Level 31 bis 33.

1. **Die lange Leitung (Einzug).** Ein Signal braucht 2,6 Sekunden hin und zurück. Rollen „Spiel“ und „Blitz“ verdienen hier nichts, Archiv, Bild, Lernen und Stimme voll. Tickets und Chat von der Erde kommen mit sichtbarer Verzögerung an: Die Antwort fliegt als Lichtpunkt zur Erde und zurück. Was die Kolonie braucht, läuft auf einem eigenen, schnellen Netz.
2. **Selbst reparieren (erste Landung).** Gekauftes kommt nur mit der Fähre, alle zwölf Minuten, gepackt wie im Orbit, aber mit 1500 kg und ohne Seil. Dazwischen hilft eine Werkbank: kaputte Teile zerlegen, in der Schmelze neu gießen, Stufe höchstens zwei unter dem Original. Das Minispiel dazu ist ein kurzes Comicspiel von 15 Sekunden: Form wählen, gießen, im richtigen Moment abkühlen. Der Lagerschrank wird damit wichtig. Nach dem ersten selbst gemachten Teil landet die Fähre regelmäßig und bringt Post.
3. **Mondtresor (Level 31).** Dein Archiv als teuerste Kopie der Welt. 24 Fächer an der Monitorwand, jeder frühere Kunde bringt eine Kiste mit eigener Größe und einer kleinen Geschichte. Man räumt sie wie einen Koffer ein. Je voller und je besser belegt mit zwei Kopien, desto höher die laufende Zahlung (Einnahmeart `tresor`).
4. **Mondstaub (Level 31).** Er setzt sich auf Anschlüsse nahe der Schleuse, nach jeder Landung mehr. Nie eine Strafe aus dem Nichts: Man sieht ihn als graues Glitzern am Stecker. Dichtungen kaufen, Racks umstellen oder mit der Bürste abwischen (Ziehbewegung im Comicstil). Fällt als Erstes weg, falls es lästig wird.
5. **Ein System, das sich selbst heilt (Level 32).** Wenn-dann-Karten aus dem Tower lassen sich verketten: bis zu vier Karten hintereinander, drei Ketten. Neue Auslöser: Teil kaputt, Staub, Speicher unter x, Nacht beginnt. Neue Folgen: Ersatzteil einsetzen, Rolle wechseln, Rack drosseln, Werkbank starten. Eine Kette leuchtet beim Ablaufen Karte für Karte auf. Prüfknopf „Probier es aus“, der harmlos eine Störung auslöst.
6. **Die Kolonie (Tresor läuft).** Sechs Kuppeln vor dem Fenster, am Anfang dunkel. Jede will etwas anderes, in derselben Reihenfolge wie damals: Strom und Netz (Garage), Archiv (Keller), kurze Wege (Café), Kühlung (Glashaus), zwei Wege (Stellwerk), eigene Leitung (Tower). Jede Kuppel ist eine kleine Runde von rund zehn Minuten, in der man zeigt, dass man es noch kann. Zahlt dauerhaft (`kolonie`).
7. **Licht für Licht.** Mit jeder Kuppel wächst draußen die Stadt: Fenster, Wege, Gewächshaus, ein Spielplatz bei wenig Schwerkraft. Keine Kopie der Neonstadt, keine Figuren, die auftauchen.
8. **Die Mondnacht (Level 33).** Alle 20 Minuten sechs Minuten ohne Sonne. Man lebt vom Speicher und teilt ihn zwischen Station, Tresor und Kuppeln auf. Wird er leer, geht etwas aus und kommt am Morgen wieder.
9. **Der Kern meldet sich (alle Viertel am Netz).** Eine Nachricht ohne Absender in der Schrift der Garage. Im Staub steht außerdem ein Server der ersten Generation, der noch läuft, mit dem Bauplan des Kerns.
10. **Meisterstück „Allein“:** eine ganze Mondnacht ohne Kontakt. Man darf nur zusehen, die Ketten machen alles. 85 % Betrieb reichen. Wiederholbar.

**Stadt:** Mondfähre als Viertel, Landelichter am Krater im Mond, ab Stufe 4 regelmäßige Fracht. Von der Erde aus leuchtet auf dem Mond ein Punkt.
**Testmenü:** Abschnitt „Mond“ mit Fähre landen, Staub, Teil kaputt, Kette auslösen, Kuppel fertig, Nacht beginnen, Meisterstück, gleich geschafft. Szene `mond`.

## 8.1 Das Finale (noch nicht programmiert)

Öffnet, wenn alle elf Meisterstücke geschafft sind. Dateien: `finale.js`, `css/finale.css`, Test `finale.cjs`. Dauer rund 25 Minuten, jederzeit unterbrechbar, jeder Abschnitt wird gespeichert.

1. In der Mondnacht wird der Lichtpunkt der Stadt dunkel. Kein Ton, nur der Raum.
2. Mika schreibt aus der Garage: Der Schlüssel lag unter der Matte, soll das Rad gedreht werden? Du führst die Hände, mit 2,6 Sekunden Verzögerung.
3. Schwarzstart Ort für Ort, je ein kurzer Griff aus dem, was man dort gelernt hat: Aggregat anwerfen (Garage), richtige Kopie finden (Keller), kurze Umleitung legen (Café), Warmluft lenken (Glashaus), zweiten Weg stecken (Stellwerk), Takt halten (Tower), leise bleiben (Hotel), Masche erkennen (Sendeturm), Strom verteilen (Wolken), Abstimmen zu dritt (Orbit). Der allererste eigene Server geht als Erster wieder an. Jeder Ort kann einen neuen Versuch brauchen, aber nie verloren gehen.
4. Mittendrin bietet Big Vanta sehr viel Geld fürs Aufhören. Annehmen beendet den Versuch für heute, mehr nicht.
5. Die letzte Kopie des Kerns liegt im Mondtresor. Drei Enden: **Zurückbringen** (die Stadt wie früher, der Kern dankt an den Fassaden), **Verteilen** (jedes Viertel bekommt ein eigenes Rechenzentrum, überall kleine Lichter in der eigenen Farbe), **Dein Kopf übernimmt** (der gebliebene Kopf redet durch die Stadt, mit seiner Laune). Jedes ändert die Aussicht sichtbar und auf Dauer.

Danach folgt die große Komplettprüfung für die Orte 7 bis 11, so wie sie für 1 bis 6 gemacht wird.

## 8.2 Danach (noch nicht programmiert)

- Alle Orte bleiben offen, man reist frei hin und her.
- **Neuer Sektor:** Neustart mit anderen Regeln, erst nach dem Ende. Die sieben vorhandenen Sektoren und das Chromhirn kommen hierher.
- **Kür:** je Ort eine Bestnote in vier Arten, mit wenigen Servern, leise, kühl, sparsam.
- **Freie Einsätze:** immer neue fremde Räume mit steigender Schwierigkeit, auf Wunsch, ohne tägliche Pflicht.

## Was für alle gilt

Kein Verdienst bei geschlossenem Spiel. Keine Strafen für Pausen, keine täglichen Pflichten, keine Glücksspieltricks. Minispiele im Comicstil des Sortiertischs, alles andere realistischer Cyberpunk. Töne nur aus echten Aufnahmen, Belohnungen tief und warm. Meldungen nacheinander. Jedes Ereignis ist im Testmenü auslösbar.

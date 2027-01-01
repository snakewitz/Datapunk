# DATAPUNK

First-Person-Aufbauspiel im Browser: Racks bauen, Kabel ordnen, die Viertel der Stadt mit Rechenleistung versorgen, Schrott sortieren. Los geht es in einer Garage über der Neonstadt, am Ende steht eine Station auf dem Mond.

Das Geld kommt aus dem Stadtnetz: Die Viertel mieten Rechenleistung und zahlen laufend dafür. Wer voll versorgt wird, wächst und bringt eine Karte mit dauerhaftem Bonus. Nach einer kurzen Einführung gibt es immer nur ein großes Ziel, der Weg dorthin ist frei.

Läuft ohne Build-Schritt als statische Seite. Lokal starten:

```bash
npm start
```

Dann `http://localhost:8080` öffnen.

## Aufbau

| Datei | Inhalt |
| --- | --- |
| `src/data.js` | Alle Gegenstände, Preise, Level und Upgrades. Hier wird balanciert. |
| `src/sim.js` | Spielregeln ohne Grafik: Strom, Netz, Kühlung, Kabelsterne, Aufträge |
| `src/quests.js` | Die Questreihe mit Zielen und Belohnungen |
| `src/lab.js` | Testlabor: Szenen, Ereignisse und Schalter, Taste T im Spiel |
| `src/world.js` | 3D-Welt (Three.js) |
| `src/rooms.js`, `src/near.js`, `src/space.js` | Die elf Orte: Räume, Fenster und ein ruhiger Vordergrund. Jeder Ort steht mitten in derselben Stadt |
| `src/detail.js` | Kleinteile der Stadt für alle Orte: Balkone, Klimageräte, Schilder, Dächer und Ufer. Sie entstehen nur an Wänden, die man aus dem jeweiligen Fenster sehen kann |
| `src/fern.js` | Leben in der Ferne: Verkehr, Kräne, Windräder, Aufzüge, Dampf, Luftschiffe und das Feuerwerk zwischen den Häusern |
| `src/tunnel.js` | Der Kanaltunnel im Kellergewölbe: Ziegel, Wasser, Rohre und Netzschränke, komplett als Shader |
| `src/places.js`, `src/placemap.js` | Umziehen, drei Ziele je Ort, Karte und Umzugsszene |
| `src/mega.js`, `src/skyshow.js` | Megaprojekte: Regeln und wie sie über der Stadt aussehen |
| `src/legends.js`, `src/legendview.js` | Zwanzig legendäre Einzelstücke mit Vorteil und Modell |
| `src/outside.js`, `src/bino.js`, `src/finds.js`, `src/citymodels.js` | Fensterbrett, Werbetafel, Fernglas, die 55 Besonderheiten der Stadt und alle 3D-Modelle dafür |
| `src/citylife.js`, `src/shows.js`, `src/cityview.js` | Stadtereignisse und Tageszeiten: Regeln, Bühne, Menüseiten. Test: `tests/e2e/window.cjs` |
| `src/trophy.js` | Raumschmuck für geschaffte Ortsziele: Banner, Bodenemblem, goldener Schriftzug |
| `src/names.js` | Namen und Sprüche der Server beim Antippen |
| `src/ambience.js` | Eigener Klang je Ort: leises Bett und einzelne Geräusche |
| `src/tour.js`, `css/tour.css` | Rundgang: Kamerafahrt durch alle elf Orte, der Spielstand bleibt unberührt |
| `src/seat.js` | Lounge-Sessel: hinsetzen, aus dem Fenster schauen, Gedanken je Ort |
| `src/moods.js` | Statusgesichter der Server: Laune je Zustand, Blick folgt dem Spieler |
| `src/wallshow.js` | Große Live-Anzeige hoch an der Wand, je Ort eine eigene |
| `src/headlines.js` | Schlagzeilen für das Laufband unter der Werbewand |
| `src/news.js` | Karte auf dem Startbild nach großen Updates |
| `src/holo.js` | Riesige Hologramme: Drache, Koi, Tänzerin |
| `src/lay.js` | Bahnen: legt alle Kabel mit gleichem Abstand nebeneinander, Bögen ineinander, setzt Kabelkämme und weicht Buchsen aus |
| `src/wire.js` | Kabel zum Anfassen: Mäntel, sichtbarer Datenverkehr, Winkelstecker, Kabelkämme, Borsten |
| `src/router.js` | Sucht nach einem Umzug im Hintergrund die neuen Wege der Kabel |
| `src/gear.js` | Alles zum Anfassen: Racks, Geräte, Buchsen, Bauteile, Werkbank |
| `src/city.js` | Stadt vor dem Fenster: Hochhäuser, Werbung, Verkehr, Kanal, Regen, Schnee |
| `src/weather.js` | Wetter als Klang: Regen, Tropfen, Dachrinne, Wind, nasse Straße, Donner |
| `src/neon.js` | Leuchtschilder: gebogene Glasröhren, Buchstabenkästen, Halter und Wandschein |
| `src/command.js` | Kommandozentrale an der Wand: Monitore, Pult, Tastatur, Werkzeug |
| `src/wallart.js` | Plakate, Rolltor, Warnschilder und die Schriften dafür |
| `src/street.js` | Nachbarschaft vor dem Fenster: Häuser mit Zimmern, Neonschilder, Nudelbar, nasse Gasse |
| `src/life.js` | Schwebebahn, Hologramm-Wal, Blitze |
| `src/toon.js` | Comicmomente im Raum: gerechnete Puffwolken mit Wort und Figuren am Objekt. `ACTS` legt Wörter und Effekte je Handgriff fest, `PUFF` die Animationen fürs Aufgehen und Verpuffen |
| `src/sortgame.js` | Sortiertisch: Fresser, Cyberhand, Kiste, Sicht von oben |
| `src/board.js` | Reiter der Kommandozentrale: alle Aufträge, Kopfgelder, Mieter, Datenmine, Endgegner |
| `src/fixgame.js`, `src/puzzle.js` | Minispiele für Störungen: Kurzschluss, Überlastung, Hitze, Virus |
| `src/koennen.js`, `src/tafelview.js` | Können: was welche Arbeit bringt, die Tafel mit 48 Fähigkeiten, Vertrauen der Viertel, Andenken |
| `src/ticket.js`, `src/ticketgame.js`, `src/ticketart.js` | Tickets: 14 Fälle mit vier Messarten, das Prüfgerät und die Comicgeräte dafür |
| `src/probe.js` | Nachtprobe: das Meisterstück der Garage |
| `src/archiv.js`, `src/archivgame.js` | Archiv im Kellergewölbe: Rollenkarten, Platten mit Fächern, Sammlungen, zweite Kopie, dazu die Archivwand als Comicspiel |
| `src/wasser.js`, `src/flut.js` | Hochwasser: Regeln mit der Hochwassernacht als Meisterstück, dazu die steigende Wasserfläche mit Treibgut |
| `src/keller.js`, `src/versteck.js` | Was das Gewölbe sagt und zeigt, und was hinter der Südwand liegt |
| `src/abend.js`, `src/gaeste.js`, `src/cafe.js` | Netzcafé: Regeln für Gäste, Antwortzeit, Abendwelle und Turnierabend, der Saal hinter Glas und was das Café sagt und zeigt |
| `src/waerme.js`, `src/film.js`, `src/klima.js`, `src/glashaus.js`, `src/trailer.js` | Glashaus: Regeln für Luft, Gänge, Abwärme, Filmaufträge und Premiere, Dachfenster und Pflanze, die Seite an der Monitorwand, der fertige Film auf den Hochhäusern |
| `src/wege.js`, `src/stellwerk.js` | Stellwerk: zweite Wege, Erschütterung durch die Bahn, Garantieverträge, Außenstellen, Wartung, Steckertest, dazu die Seite an der Monitorwand und was man im Raum sieht |
| `src/weichen.js`, `src/weichengame.js` | Großer Ausfall als Comicspiel am Stellpult: Züge nach oben oder ins Depot |
| `src/rennen.js`, `src/tower.js`, `src/renngame.js` | Tower: was der Boden trägt, Glasfaser, Rennen an der Börse, Uhren, Wenn-dann-Karten, Rennnacht, dazu die Seite an der Monitorwand, die Lastkarte am Boden (H) und das Rennen als Comicspiel |
| `src/bauplan.js` | Bauplan: ab 15 Servern von Hand kopiert C ganze Server |
| `src/thermo.js` | Wärmebild (H), sobald die Fähigkeit steckt |
| `src/zeitview.js` | Spielzeiten im Testmenü: was man wo wie lange macht. Liegt nur im Spielstand |
| `src/platz.js`, `src/alt.js` | Zwei Spielstände und die Übernahme alter Stände |
| `src/optionen.js` | Standardwerte der Einstellungen |
| `src/grow.js` | Langzeit-Fortschritt: Drohnen, Stammkunden, Schmelze, Datengeist |
| `src/buddies.js`, `src/courier.js` | Drohnen, Datengeist und verirrte Kurierdrohne im Raum |
| `src/lagerregeln.js`, `src/lager.js`, `src/lagerview.js` | Lagerschrank: Regeln, Möbel, offener Schrank im Tablet |
| `src/meltgame.js`, `src/crankgame.js`, `src/sparkgame.js` | Minispiele Schmelze, Anwerfen (Zugleine und Synchronoskop) und Übertakten |
| `src/boss.js`, `src/bossgame.js` | Leiter der Endgegner und der Kampf |
| `src/mine.js`, `src/minegame.js` | Datenmine: Logik ohne Raten und die Bühne dazu |
| `src/brain.js`, `src/brainview.js` | Chromhirn: dauerhafte Fähigkeiten für Chrom |
| `src/look.js`, `src/skin.js` | Werkstatt: Aussehen für Kabel, Racks und Hand |
| `src/route.js`, `src/routegame.js` | Netzknacker: Leitungsrätsel für Aufträge |
| `src/gfx.js`, `src/gfxpanel.js` | Grafiktest (Taste O): fünf Hauptregler (`MIX`), alle Feinheiten, Shadereingriffe, Werte als Text, Test: `tests/e2e/gfx.cjs` |
| `src/klappe.js` | Lieferklappe in der Südwand: Beutekisten kommen hier an, jede mit Absender (`s.kist`), Test: `tests/e2e/crate.cjs` |
| `src/minis.js` | Alle Minispiele zum Üben im Testmenü, Test: `tests/e2e/minis.cjs` |
| `src/wache.js`, `src/blitz.js`, `src/einsatz.js`, `src/sender.js`, `src/funkraum.js`, `src/aufbau.js` | Sendeturm: Angriffe mit Spuren und Gegenmitteln, der Wall, Zero, Gewitter und Blitzfänger, Strom stört Netz, Sturmnacht, Notfalleinsätze in fremden Rechenzentren, dazu die Seite an der Monitorwand und der Bau fertiger Räume |
| `src/haus.js`, `src/team.js`, `src/hotel.js`, `src/sign.js` | Hotel: Nachtruhe und Lautstärke, Dämmhauben, Untermieter mit Wünschen, volles Haus, dazu Sami als Hilfe beim Bauen, die Seite an der Monitorwand, Lärmkarte, Kapseln und das Schild auf dem Rack |
| `src/foto.js`, `src/camera.js` | Kabelfotos: Sucher, Bewertung und Fans |
| `src/explore.js` | Entdecken: Liste aller Aktivitäten |
| `src/people.js` | Nachbarschaft: Geschichten, Porträts, Gefallen |
| `src/graffiti.js`, `src/spraygame.js` | Graffiti-Motive aus Schablonen und das Sprühspiel |
| `src/sectors.js` | Sektoren für den Umzug mit Stärken, Schwächen und Postkarten |
| `src/radio.js` | Radio: Sender, die live aus Oszillatoren gespielt werden |
| `src/bounty.js`, `src/crategame.js`, `src/rare.js` | Kopfgelder, Beutekisten und ihre Einzelstücke |
| `src/icons.js` | Gezeichnete Symbole für Kopfgelder, Minen und Entdecken |
| `src/labview.js` | Aufbau und Suche des Testmenüs |
| `src/light.js` | Lampenkegel, Spiegelboden, Bodennebel |
| `src/main.js` | Steuerung, Zielen, Hauptschleife |
| `src/ui.js` | Tablet, Kommandozentrale und Anzeigen |
| `src/deck.js` | Bewegung in den Menüs: Hintergrund, kippende Karten, drehende Produkte, Halten zum Bestätigen |
| `src/audio.js` | Klang jeder Aktion, aus echten Aufnahmen geschichtet |
| `src/samples.js` | Klangbank: Varianten ohne Wiederholung, gestimmte Instrumente, Raumhall, endlose Schleifen |
| `src/radio.js` | Radio: zwei Sender live gespielt, zwei mit echten Stücken |
| `assets/snd/`, `tools/klang.py` | Aufnahmen und das Werkzeug, das sie schneidet und packt. Herkunft und Lizenzen: [QUELLEN.md](assets/snd/QUELLEN.md) |

## Tests

- `npm test` prüft die Spielregeln.
- `node tests/balance.mjs [ziel|gruend|opti|laufen|ungesch] h=45` rechnet das ganze Spiel mit fünf Spielertypen durch. Die Sekunden je Handgriff sind angenommen, nicht gemessen. Ergebnisse: [7.0](docs/fortschritt/rechnung70.md), [7.1](docs/fortschritt/rechnung71.md), [7.2](docs/fortschritt/rechnung72.md), [7.3](docs/fortschritt/rechnung73.md)
- `node tests/e2e/play.cjs` spielt den Einstieg im Browser durch, `node tests/e2e/garage.cjs` Tickets, Tafel, Nachtprobe und beide Spielstände, `node tests/e2e/keller.cjs` Archivwand, Wasser und Hochwassernacht, `node tests/e2e/cafe.cjs` Saal, Umleitung und Turnierabend, `node tests/e2e/esc.cjs` prüft die Esc-Taste, `node tests/e2e/hud.cjs` die Meldungen, `node tests/e2e/lab.cjs` das Testmenü, `node tests/e2e/menu.cjs` alle Menüs, `node tests/e2e/full.cjs` Vollbild, Drohnen und Wetterklang, `node tests/e2e/lift.cjs` das Umstellen, `node tests/e2e/duck.cjs` das Ducken, `node tests/e2e/sort.cjs` den Sortiertisch, `node tests/e2e/fix.cjs` die Störungs-Minispiele, `node tests/e2e/cable.cjs` Kabeldurchführungen, Brücken und Rack-Ränge, `node tests/e2e/grow.cjs` Geist, Drohnen und Schmelze, `node tests/e2e/crank.cjs` Anlasser, `node tests/e2e/strip.cjs` Aufrüsten, Leeren und Bodenkanal, `node tests/e2e/clone.cjs` Klonen, Aufstellen und Kurierdrohne, `node tests/e2e/spark.cjs` Übertakten und Spielautomat, `node tests/e2e/crate.cjs` Kopfgelder und Beutekiste, `node tests/e2e/touch.cjs` Einrichtung, Radio und Datensturm, `node tests/e2e/spray.cjs` Graffiti, `node tests/e2e/boss.cjs` Endgegner, `node tests/e2e/chat.cjs` Nachrichten, `node tests/e2e/mine.cjs` Datenmine, `node tests/e2e/brain.cjs` Chromhirn, `node tests/e2e/look.cjs` Werkstatt, `node tests/e2e/route.cjs` Netzknacker, `node tests/e2e/rent.cjs` Mieter, `node tests/e2e/foto.cjs` die Kamera, `node tests/e2e/dex.cjs` die Entdecken-Seite, `node tests/e2e/spin.cjs` die Kabelspinne und `node tests/e2e/city.cjs` Wetter und Aussicht (alle brauchen Playwright und einen Server auf Port 8099).

Bis zur ersten stabilen Version müssen alte Spielstände nach großen Updates nicht weiterlaufen. Kleine Änderungen an `src/data.js` lassen die IDs bestehender Gegenstände trotzdem besser in Ruhe.

Verwendet Three.js (MIT) und die Schrift Chakra Petch (OFL), Lizenzen liegen in `vendor/`. Woher die Klänge stammen, steht in [assets/snd/QUELLEN.md](assets/snd/QUELLEN.md).

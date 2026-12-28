# DATAPUNK

First-Person-Aufbauspiel im Browser: Racks bauen, Kabel ordnen, Daten ernten, Schrott sortieren. In einer Garage über der Neonstadt.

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
| `src/city.js` | Stadt vor dem Fenster: Hochhäuser, Werbung, Verkehr, Kanal, Regen |
| `src/street.js` | Nachbarschaft vor dem Fenster: Häuser mit Zimmern, Neonschilder, Nudelbar, nasse Gasse |
| `src/life.js` | Schwebebahn, Hologramm-Wal, Blitze |
| `src/light.js` | Lampenkegel und Spiegelboden |
| `src/main.js` | Steuerung, Zielen, Hauptschleife |
| `src/ui.js` | Tablet, Kommandozentrale und Anzeigen |
| `src/audio.js` | Live erzeugte Klänge |

## Tests

- `npm test` prüft die Spielregeln.
- `node tests/balance.mjs` schätzt, wie schnell man durch die Level kommt.
- `node tests/e2e/play.cjs` spielt den Einstieg im Browser durch `node tests/e2e/esc.cjs` prüft die Esc-Taste `node tests/e2e/hud.cjs` die Meldungen und `node tests/e2e/lab.cjs` das Testmenü (alle brauchen Playwright und einen Server auf Port 8099).

Beim Ändern von `src/data.js` die IDs bestehender Gegenstände behalten, sonst laden alte Spielstände nicht mehr.

Verwendet Three.js (MIT) und die Schrift Chakra Petch (OFL), Lizenzen liegen in `vendor/`.

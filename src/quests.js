// Die Hauptreihe: Es ist immer genau ein Ziel aktiv. p() liefert [Stand, Ziel], m = Wegpunkt in der Welt.
import { ITEMS } from './data.js';
const srv = g => [...g.dev.values()].filter(x => x.d.parts).map(x => x.d), on = g => srv(g).filter(d => d.on), kind = (g, k) => [...g.dev.values()].filter(x => ITEMS[x.d.item].kind === k).map(x => x.d);
const racks = g => g.s.ents.filter(e => e.kind === 'rack'), yes = b => [b ? 1 : 0, 1], best = (g, t) => Math.max(0, ...srv(g).map(d => d.parts[t] ? ITEMS[d.parts[t]].tier : 0)), row = g => Math.max(0, ...racks(g).map(e => Math.round(g.rowBonus(e) / .03) + 1)), full = g => Math.max(0, ...racks(g).map(e => e.devs.filter(d => d.parts && d.on).length));
const gens = g => g.s.ents.filter(e => e.kind === 'gen');
const Q = (id, t, h, p, c, m, items) => ({ id, t, h, p, c, m, items });
export const QUESTS = [
  Q('clean', 'Räum die Garage auf', 'Der Vormieter war ein Schwein. Geh zum Müll und halt die Maus gedrückt. Brauchbares landet bei dir.', g => [g.s.stats.cleaned || 0, 6], 60, 'mess'),
  Q('gen', 'Mach deinen eigenen Strom', 'Schwungrad mit dem Mausrad wählen und aufstellen. Dann leere Hand (Q), draufzielen und Maus halten, bis es voll läuft.', g => [Math.min(1, gens(g).length) + yes(gens(g).some(e => !ITEMS[e.item].care || e.charge > .5))[0], 2], 30, 'brk'),
  Q('rack', 'Stell dein erstes Rack auf', 'Wähl es mit dem Mausrad. R dreht es, der gelbe Pfeil zeigt nach vorn. Lass davor Platz zum Arbeiten.', g => [racks(g).length, 1], 20),
  Q('mount', 'Schieb das Gehäuse ins Rack', 'Gehäuse Mk1 wählen, auf die Vorderseite vom Rack klicken. Lass ganz oben vier Einheiten frei.', g => [srv(g).length, 1], 20, 'rack'),
  Q('parts', 'Bau CPU und RAM ein', 'Teil wählen, Server anklicken. Fehlt dir eins, kauf es im Terminal (Tab).', g => [Math.max(0, ...srv(g).map(d => !!d.parts.cpu + !!d.parts.ram)), 2], 30, 'rack'),
  Q('power', 'Gib ihm Strom', 'Leere Hand (Q), dann den orangen Anschluss links anklicken. Ecke für Ecke bis zur Stromquelle.', g => yes(srv(g).some(d => d.pow)), 30, 'brk'),
  Q('net', 'Häng ihn ans Netz', 'Vom blauen Anschluss rechts bis zum UPLINK-Kasten. Danach läuft er.', g => yes(on(g).length), 50, 'upl'),
  Q('harvest', 'Ernte deine ersten Daten', 'Der blaue Balken am Server ist sein Puffer. Maus gedrückt halten und drüberstreichen, das ist dein Geld.', g => [g.s.stats.harvests, 3], 60, 'rack'),
  Q('job1', 'Erledige einen Auftrag', 'Terminal (Tab), Aufträge, Datensplitter annehmen. Die Kiste liegt dann im Gepäck: am Tisch unterm Fenster ausleeren und sortieren.', g => [g.s.tut.jobs, 1], 80, 'table', ['pdu1', 'sw1']),
  Q('infra', 'Setz Stromleiste und Switch ganz oben ein', 'Hab ich dir ins Gepäck gelegt. Damit bleibt jedes Serverkabel im Rack, statt quer durch den Raum zu hängen.', g => [Math.min(1, kind(g, 'pdu').length) + Math.min(1, kind(g, 'switch').length), 2], 60, 'rack'),
  Q('feed', 'Schließ beide an', 'Stromleiste an deine Stromquelle, Switch an den UPLINK an der Wand.', g => [Math.min(1, kind(g, 'pdu').filter(d => d.on).length) + Math.min(1, kind(g, 'switch').filter(d => d.on).length), 2], 80, 'brk', ['srv1', 'cpu1', 'ram1']),
  Q('two', 'Bring zwei Server zum Laufen', 'Teile für den zweiten sind im Gepäck. Steck beide an Stromleiste und Switch.', g => [on(g).length, 2], 100, 'rack'),
  Q('grade', 'Verleg drei Kabel mit drei Sternen', 'Drei Regeln: nichts kreuzen, nicht frei hängen lassen, nichts verdecken. Beim Ziehen siehst du sofort, was fehlt. Ecken sind immer erlaubt.', g => [g.s.cables.filter(c => c.q.stars === 3).length, 3], 120, 'rack', ['scrap']),
  Q('scrap', 'Sortier eine Schrottkiste', 'Zehn Teile vom Schwarzmarkt, die Hälfte brauchbar. Was du richtig einsortierst, gehört dir.', g => [g.s.stats.scrap || 0, 1], 100, 'table'),
  Q('four', 'Betreib vier Server gleichzeitig', 'Kauf im Schwarzmarkt nach. Dein Schwungrad schafft 400 W, für mehr brauchst du den Benzingenerator.', g => [on(g).length, 4], 200, 'term', ['gpu1']),
  Q('gpu', 'Bau eine GPU ein', 'Verdreifacht die Leistung, frisst aber Strom und macht warm. Behalt die Anzeigen oben rechts im Blick.', g => yes(best(g, 'gpu')), 150, 'rack'),
  Q('deko', 'Mach es dir gemütlich', 'Kauf ein Stück Einrichtung. Jedes verschiedene Teil bringt 3 % mehr Lohn, Kunden mögen Stil.', g => [g.s.ents.filter(e => e.kind === 'deko').length, 1], 150, 'term'),
  Q('order', 'Halt 80 % Ordnung bei zehn Kabeln', 'Schlechte Kabel mit X abnehmen, das Geld kommt zurück. Dann sauber neu ziehen.', g => [g.order >= 80 ? Math.min(10, g.s.cables.length) : Math.min(9, g.s.cables.length), 10], 250, 'rack', ['cool1']),
  Q('cool', 'Bring eine Kühlung zum Laufen', 'Chiller kaufen, Strom direkt von einer Stromquelle, blaue Leitung zum Kühlmodul im Rack.', g => yes(kind(g, 'cooler').some(d => d.on)), 400, 'term'),
  Q('up', 'Lass dir ein Implantat einsetzen', 'Terminal, Implantate. Mein Tipp: der größere Puffer.', g => [Object.values(g.s.up).reduce((a, b) => a + b, 0), 1], 250, 'term', ['tray', 'tray', 'tray', 'tray', 'tray', 'tray']),
  Q('tray', 'Häng sechs Kabeltrassen auf', 'Von der Wand bis übers Rack. Kabel darauf gelten als sauber geführt und niemand stolpert.', g => [g.s.ents.filter(e => e.kind === 'tray').length, 6], 300),
  Q('brk', 'Bring 2.500 Watt ans Netz', 'Mehrere Stromquellen zählen zusammen. Die Regenturbine läuft ganz ohne Nachfüllen.', g => [Math.min(2500, g.wattCap || 0), 2500], 400, 'term'),
  Q('full', 'Betreib sechs Server in einem Rack', 'Mit Stromleiste und Switch passt das genau auf 16 Einheiten.', g => [full(g), 6], 600, 'rack'),
  Q('t2', 'Rüste einen Server mit Stufe 2 aus', 'CPU und RAM. Alte Teile wandern beim Tausch ins Gepäck und lassen sich verkaufen.', g => [Math.min(1, +(best(g, 'cpu') > 1)) + Math.min(1, +(best(g, 'ram') > 1)), 2], 700, 'term'),
  Q('upl', 'Bau den Uplink aus', 'Wenn die Netz-Anzeige rot wird, verschenkst du Leistung.', g => [g.s.uplink, 1], 700, 'term'),
  Q('jobs8', 'Erledige acht Aufträge', 'Drei gehen gleichzeitig. Wer schnell ist, kriegt die Hälfte obendrauf.', g => [g.s.tut.jobs, 8], 1200, 'term'),
  Q('room1', 'Zieh in das Kellergewölbe', 'Doppelt so viel Platz, deine Racks bleiben stehen. Ab Level 4 im Ausbau.', g => [g.s.room, 1], 2500, 'term'),
  Q('row3', 'Bau eine Reihe aus drei Racks', 'Kante an Kante, gleiche Richtung. Exakte Reihen geben Bonusleistung.', g => [row(g), 3], 2500),
  Q('twelve', 'Zwölf Server bei 85 % Ordnung', 'Wenn es nicht passt: abreißen, besser planen, neu bauen. Abbau kostet nichts.', g => [g.order >= 85 ? Math.min(12, on(g).length) : Math.min(11, on(g).length), 12], 5000),
  Q('mk2', 'Betreib ein Gehäuse Mk2', 'Nimmt Teile bis Stufe 3 und legt 10 % drauf.', g => yes(on(g).some(d => d.item !== 'srv1')), 4000, 'term'),
  Q('t3', 'Bau eine CPU der Stufe 3 ein', 'Konzernware. Frag nicht, woher.', g => yes(best(g, 'cpu') >= 3), 8000, 'term'),
  Q('fix', 'Behebe zehn Störungen', 'Viren kannst du isolieren, indem du das Netzwerkkabel ziehst.', g => [g.s.stats.repairs, 10], 10000),
  Q('stil', 'Sammle vier verschiedene Einrichtungsstücke', 'Langsam sieht es hier nach was aus.', g => [g.styles(), 4], 12000, 'term'),
  Q('inc1', 'Schaff ₵ 1.000 pro Sekunde', 'Ordnung, Reihen, Kühlung, Stufe 3. Alles zählt zusammen.', g => [Math.floor(g.income), 1000], 30000),
  Q('room2', 'Hol dir die Tower-Etage 88', 'Ganz oben. Ab Level 8 im Ausbau.', g => [g.s.room, 2], 120000, 'term'),
  Q('row6', 'Bau eine Reihe aus sechs Racks', 'Das ist die volle Reihenbreite und der volle Bonus.', g => [row(g), 6], 150000),
  Q('t4', 'Bau Militärtechnik ein', 'CPU der Stufe 4 im Gehäuse Mk3.', g => yes(best(g, 'cpu') >= 4), 200000, 'term'),
  Q('big', 'Dreißig Server bei 90 % Ordnung', 'Ab hier reden die Leute über dich.', g => [g.order >= 90 ? Math.min(30, on(g).length) : Math.min(29, on(g).length), 30], 400000),
  Q('t5', 'Bau einen Prototyp ein', 'GPU der Stufe 5. Davon gibt es keine Handvoll.', g => yes(best(g, 'gpu') >= 5), 1500000, 'term'),
  Q('move', 'Fang in einem neuen Sektor an', 'Du weißt jetzt, wie es besser geht. Terminal, Umzug. Dein Chrom bleibt.', g => [g.s.stats.moves, 1], 0, 'term'),
];
export const questAt = (g, i) => QUESTS[i] || (() => { const n = i - QUESTS.length, z = 250000 * 3 ** n; return Q('e' + n, 'Verdiene ' + (z / 1e6).toLocaleString('de-DE') + ' Mio. in diesem Sektor', 'Bau um, bau besser, bau größer.', g => [Math.floor(g.s.runEarned), z], Math.round(z * .1)); })();

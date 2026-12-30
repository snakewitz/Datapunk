// Erst eine kurze Einführung, dann immer genau ein großes Ziel. p() liefert [Stand, Ziel], m = Wegpunkt in der Welt.
// Große Ziele haben absichtlich keinen Wegpunkt und keinen Tipp: Wie man hinkommt, entscheidet jeder selbst.
import { ITEMS } from './data.js';
import { DIST, distCount } from './network.js';
import { FINDN } from './finds.js';
import { LEGS } from './legends.js';
const own = g => Math.max(g.s.home?.own || 0, g.s.room);
const srv = g => [...g.dev.values()].filter(x => x.d.parts).map(x => x.d), on = g => srv(g).filter(d => d.on), kind = (g, k) => [...g.dev.values()].filter(x => ITEMS[x.d.item].kind === k).map(x => x.d);
const racks = g => g.s.ents.filter(e => e.kind === 'rack'), yes = b => [b ? 1 : 0, 1], any = (g, k) => Math.min(1, kind(g, k).length) + Math.min(1, kind(g, k).filter(d => d.on).length);
const gens = g => g.s.ents.filter(e => e.kind === 'gen');
const Q = (id, t, h, p, c, m, items) => ({ id, t, h, p, c, m, items }), Z = (id, t, h, p, c, core, crates) => ({ id, t, h, p, c, core, items: Array(crates).fill('crate'), big: 1 });
export const QUESTS = [
  Q('clean', 'Räum die Garage auf', 'Der Vormieter war ein Schwein. Geh zum Müll und halt die Maus gedrückt. Brauchbares landet bei dir.', g => [g.s.stats.cleaned || 0, 6], 60, 'mess'),
  Q('gen', 'Mach deinen eigenen Strom', 'Schwungrad mit dem Mausrad wählen und aufstellen. Dann leere Hand (Q), draufzielen und Maus halten, bis es voll läuft.', g => [Math.min(1, gens(g).length) + yes(gens(g).some(e => !ITEMS[e.item].care || e.charge > .5))[0], 2], 30, 'brk'),
  Q('rack', 'Stell ein Rack auf und schieb ein Gehäuse hinein', 'Mit dem Mausrad wählen, R dreht. Lass vor dem Rack Platz zum Arbeiten und ganz oben vier Einheiten frei.', g => [Math.min(1, racks(g).length) + Math.min(1, srv(g).length), 2], 40, 'rack'),
  Q('parts', 'Bau CPU und RAM ein', 'Teil wählen, Server anklicken. Fehlt dir eins, kauf es mit dem Tablet (Tab).', g => [Math.max(0, ...srv(g).map(d => !!d.parts.cpu + !!d.parts.ram)), 2], 30, 'rack'),
  Q('cable', 'Verleg Strom und Netz', 'Leere Hand (Q). Orange links geht zur Stromquelle, Blau rechts zum UPLINK-Kasten. Klick für Klick um die Ecken.', g => [yes(srv(g).some(d => d.pow))[0] + yes(srv(g).some(d => d.net))[0], 2], 80, 'cable'),
  Q('dist', 'Schließ die Nudelgasse an', 'Dein Server rechnet, aber noch für niemanden. Klick die große Monitorwand an und halt im Stadtnetz auf „Anschließen“. Ab dann fließt Geld.', g => [distCount(g), 1], 40, 'cmd'),
  Q('oc', 'Übertakte deinen Server', 'Schau den laufenden Server an und drück B. Jeder Takt bringt für immer 8 % mehr Leistung, höchstens fünf je Server.', g => [Math.min(1, (g.s.stats.ocs || 0) + (g.s.stats.harvests || 0)), 1], 40, 'rack'),
  Q('job1', 'Erledige einen Auftrag', 'An der Monitorwand unter Aufträge die Datensplitter annehmen. Dann am Tisch unterm Fenster ausleeren, aufbrechen und jedes Teil ins Maul mit seiner Farbe ziehen.', g => [g.s.tut.jobs, 1], 80, 'table', ['pdu1', 'sw1']),
  Q('infra', 'Setz Stromleiste und Switch ein', 'Liegen im Gepäck und gehören ganz oben ins Rack. Stromleiste an deine Stromquelle, Switch an den UPLINK. So bleiben die Serverkabel im Rack.', g => [any(g, 'pdu') + any(g, 'switch'), 4], 100, 'rack', ['srv1', 'cpu1', 'ram1']),
  Q('two', 'Bring zwei Server zum Laufen', 'Teile für den zweiten sind im Gepäck. Je sauberer die Kabel liegen, desto mehr verdienst du.', g => [on(g).length, 2], 150, 'rack', ['bridge', 'bridge', 'scrap']),
  // Ab hier große Ziele
  Z('garage', 'Raus aus der Garage', 'Unter dem Haus liegt ein altes Kellergewölbe. Eines Tages gehört es dir.', g => [Math.min(1, own(g)), 1], 5000, 2, 2),
  Z('augen', 'Die Stadt schaut zurück', 'Da draußen winkt jemand. Seit Jahren. Du hast nur nie genau hingesehen.', g => [Math.min(3, g.foundN()), 3], 9000, 3, 2),
  Z('halb', 'Die halbe Stadt hängt an dir', 'Sechs Viertel, ein Name an der Wand. Deiner.', g => [distCount(g), 6], 40000, 5, 3),
  Z('tafel', 'Dein Name in Neon', 'Gegenüber steht eine Tafel leer. Sie wartet auf jemanden mit zu viel Selbstvertrauen.', g => [g.s.board ? 1 : 0, 1], 60000, 6, 3),
  Z('nacht', 'Über dem Nachtmarkt', 'Ein Glashaus voller Regen, darunter hundert Lampions. Oben ist noch etwas frei.', g => [own(g) >= 3 ? 1 : 0, 1], 150000, 7, 4),
  Z('reich', 'Tausend in jeder Sekunde', 'So viel verdient der Konzern gegenüber mit dem Fahrstuhl.', g => [Math.floor(g.income || 0), 1000], 500000, 10, 4),
  Z('ki', 'Es fängt an zu denken', 'Fünf Server, die eigene Einfälle haben. Bleib nett zu ihnen.', g => [on(g).filter(d => d.parts.npu).length, 5], 1200000, 12, 4),
  Z('licht', 'Halt die Lichter an', 'Irgendwann wird es da draußen dunkel. Dann zählt, wer noch Strom übrig hat.', g => [Math.min(1, g.s.stats.lights || 0), 1], 2500000, 12, 4),
  Z('tower', 'Ganz nach oben', 'Etage 88. Von da sieht man den Regen, bevor er fällt.', g => [own(g) >= 5 ? 1 : 0, 1], 5000000, 14, 5),
  Z('zehn', 'Zehn Viertel, ein Name', 'Kinder malen dein Logo an Wände, die gar nicht mehr stehen.', g => [distCount(g), 10], 6000000, 15, 5),
  Z('sturm', 'Fang einen Blitz', 'Der Himmel verschenkt Strom. Man muss nur etwas Spitzes aufs Dach halten.', g => [Math.min(1, g.s.stats.bolts || 0), 1], 9000000, 12, 4),
  Z('viel', 'Hunderttausend in jeder Sekunde', 'Der Fahrstuhl gegenüber steht jetzt still. Zu teuer im Unterhalt.', g => [Math.floor(g.income || 0), 1e5], 60000000, 18, 6),
  Z('bau', 'Bau der Stadt etwas, das bleibt', 'Ein Werk, so groß, dass man es von überall sieht. Fünf Stufen, dein Name am Sockel.', g => [Math.max(0, ...Object.values(g.s.mega || {}).map(m => m.st || 0)), 5], 5e8, 20, 6),
  Z('wolken', 'Durch die Wolkendecke', 'Es gibt einen Ort in der Neonstadt, an dem die Sonne scheint. Man muss nur hoch genug hinaus.', g => [own(g) >= 8 ? 1 : 0, 1], 3e9, 24, 7),
  Z('mond', 'Ein Kabel bis zum Mond', 'Dreihundertvierundachtzigtausend Kilometer. Verleg es bitte ordentlich.', g => [g.distOn('mond') ? 1 : 0, 1], 8e9, 25, 8),
  Z('null', 'Strom aus dem Nichts', 'Niemand weiß, woher er kommt. Die Rechnung kommt auch nicht.', g => [gens(g).some(e => e.item === 'g_null') ? 1 : 0, 1], 3e10, 30, 8),
  Z('stadt', 'Die ganze Stadt', 'Kein Licht da draußen, das nicht über deine Kabel läuft.', g => [distCount(g), Object.keys(DIST).length], 1e11, 40, 10),
  Z('legende', 'Legende', 'Sie erzählen Geschichten über dich, und die meisten stimmen nicht.', g => [g.s.level, 20], 2e11, 50, 12),
  Z('orbit', 'Kein Oben mehr', 'Der Aufzug hält erst, wenn die Stadt unter dir nur noch ein leuchtender Punkt ist.', g => [own(g) >= 9 ? 1 : 0, 1], 4e11, 50, 12),
  Z('stamm', 'Zehn Dinge, die es nur einmal gibt', 'Sammler würden töten. Du stellst sie neben die Kaffeemaschine.', g => [LEGS.filter(k => g.legHas(k)).length, 10], 8e11, 55, 12),
  Z('basis', 'Ein kleiner Schritt', 'Grauer Staub, vier Kuppeln, und am Horizont geht die Erde auf.', g => [own(g) >= 10 ? 1 : 0, 1], 2e12, 60, 14),
  Z('alles', 'Sie kennen dich alle', 'Fünfundfünfzig Gesichter in den Schatten. Jedes hat dir gewinkt.', g => [g.foundN(), FINDN], 3e12, 70, 15),
  Z('werke', 'Fünf Werke für die Ewigkeit', 'Wenn die Kinder von heute alt sind, stehen sie immer noch. Und immer noch unter Strom.', g => [Object.values(g.s.mega || {}).filter(m => (m.st || 0) >= 5).length, 5], 5e12, 80, 16),
  Z('gott', 'Ein Server, der nicht sein dürfte', 'Überall nur Teile, die es laut Physik nicht gibt. Er läuft trotzdem.', g => [Math.max(0, ...on(g).map(d => ['cpu', 'ram', 'gpu'].filter(k => ITEMS[d.parts[k]]?.tier >= 11).length)), 3], 8e12, 90, 16),
  Z('ewig', 'Stufe 30', 'Darüber steht nichts mehr. Darüber ist nur noch Himmel, und den hast du auch schon.', g => [g.s.level, 30], 2e13, 100, 18),
  Z('move', 'Eine Stadt ist nicht genug', 'Hinter dem Hafen brennen noch andere Lichter.', () => [0, 1], 0, 0, 0),
];
export const GOAL = QUESTS.findIndex(q => q.big);
export const questAt = (g, i) => QUESTS[i] || (() => { const n = i - QUESTS.length, z = 5e12 * 4 ** n; return Z('e' + n, (z >= 1e12 ? (z / 1e12).toLocaleString('de-DE', { maximumFractionDigits: 1 }) + ' Billionen' : z >= 1e9 ? (z / 1e9).toLocaleString('de-DE', { maximumFractionDigits: 1 }) + ' Milliarden' : (z / 1e6).toLocaleString('de-DE') + ' Millionen') + ' in diesem Sektor', 'Irgendwann zählt nur noch, wie viele Nullen auf die Wand passen.', g => [Math.floor(g.s.runEarned), z], Math.round(z * .05), 10, 3); })();
// Spielstände vor 4.0 hatten eine lange Reihe kleiner Quests. -1: Einführung vorbei, passendes großes Ziel suchen
const OLD = { clean: 'clean', gen: 'gen', rack: 'rack', mount: 'rack', parts: 'parts', power: 'cable', net: 'cable', harvest: 'dist', job1: 'job1', infra: 'infra', feed: 'infra', two: 'two' };
export function questFrom(s) {
  if (s.qv === 3) { const i = QUESTS.findIndex(q => q.id === s.qid); s.quest = i >= 0 ? i : /^e\d+$/.test(s.qid) ? QUESTS.length + +s.qid.slice(1) : s.quest ?? -1; return; }
  const id = s.qid || Object.keys(OLD)[s.quest]; s.quest = OLD[id] ? QUESTS.findIndex(q => q.id === OLD[id]) : -1; s.qid = ''; s.qv = 3;
}

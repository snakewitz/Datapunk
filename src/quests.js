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
const Q = (id, t, h, p, c, m, items) => ({ id, t, h, p, c, m, items }), Z = (id, t, h, p, c, core, crates) => ({ id, t, h, p, c, core, items: Array(Math.min(2, crates)).fill('crate'), big: 1 });
export const QUESTS = [
  Q('clean', 'Räum die Garage auf', 'Der Vormieter war ein Schwein. Geh zum Müll und halt die Maus gedrückt. Brauchbares landet bei dir.', g => [g.s.stats.cleaned || 0, 6], 100, 'mess'),
  Q('gen', 'Mach deinen eigenen Strom', 'Schwungrad mit dem Mausrad wählen und aufstellen. Dann leere Hand (Q), draufzielen und Maus halten, bis es voll läuft.', g => [Math.min(1, gens(g).length) + yes(gens(g).some(e => !ITEMS[e.item].care || e.charge > .5))[0], 2], 60, 'brk'),
  Q('rack', 'Stell ein Rack auf und schieb ein Gehäuse hinein', 'Mit dem Mausrad wählen, R dreht. Lass vor dem Rack Platz zum Arbeiten und ganz oben vier Einheiten frei.', g => [Math.min(1, racks(g).length) + Math.min(1, srv(g).length), 2], 60, 'rack'),
  Q('parts', 'Bau CPU und RAM ein', 'Teil wählen, Server anklicken. Fehlt dir eins, kauf es mit dem Tablet (Tab).', g => [Math.max(0, ...srv(g).map(d => !!d.parts.cpu + !!d.parts.ram)), 2], 60, 'rack'),
  Q('cable', 'Verleg Strom und Netz', 'Leere Hand (Q). Klick die orange Buchse links am Server an, dann die Stromquelle. Das Kabel findet den Weg. Blau rechts geht zum UPLINK-Kasten.', g => [yes(srv(g).some(d => d.pow))[0] + yes(srv(g).some(d => d.net))[0], 2], 120, 'cable'),
  Q('dist', 'Schließ die Nudelgasse an', 'Dein Server rechnet, aber noch für niemanden. Klick die große Monitorwand an und halt im Stadtnetz auf „Anschließen“. Ab dann fließt Geld.', g => [distCount(g), 1], 100, 'cmd'),
  Q('job1', 'Erledige einen Auftrag', 'An der Monitorwand unter Aufträge die Datensplitter annehmen. Dann am Tisch unterm Fenster ausleeren, aufbrechen und jedes Teil ins Maul mit seiner Farbe ziehen.', g => [g.s.tut.jobs, 1], 150, 'table', ['pdu1', 'sw1']),
  Q('infra', 'Setz Stromleiste und Switch ein', 'Liegen im Gepäck und gehören ganz oben ins Rack. Stromleiste an deine Stromquelle, Switch an den UPLINK. So bleiben die Serverkabel im Rack.', g => [any(g, 'pdu') + any(g, 'switch'), 4], 250, 'rack', ['cpu1', 'scrap']),
  Q('two', 'Bring zwei Server zum Laufen', 'Gehäuse und RAM gibt es im Tablet (Tab). Ein Prozessor liegt schon im Gepäck. Fehlt Geld, sortier die Schrottkiste: Was drinsteckt, kannst du einbauen oder verkaufen.', g => [on(g).length, 2], 250, 'rack'),
  Q('ticket', 'Junos Kasse spinnt', 'Juno wartet an der Monitorwand unter Aufträge. Miss mit dem Prüfgerät nach, bis wohin das Netz noch kommt. Der Fehler liegt gleich dahinter.', g => [g.s.stats.tickets || 0, 1], 200, 'cmd'),
  // Ab hier große Ziele
  Z('wohn', 'Licht für Wohnturm 9', 'Strom haben sie gegenüber genug. Aber Lotus hat den Server abgeschaltet, der dort Licht, Türen und Aufzüge steuert. Elftausend Leute warten, dass jemand übernimmt.', g => [g.distOn('wohn') || own(g) ? 1 : 0, 1], 5, 2, 1),
  Z('probe', 'Die Nachtprobe', 'Fünf Server, acht Minuten im Dunkeln, und keiner davon darf ausgehen. Erst dann weißt du, ob es wirklich hält.', g => [g.s.m.probe || own(g) ? 1 : 0, 1], 4, 0, 0),
  Z('garage', 'Raus aus der Garage', 'Unten am Kanal ist eine alte Luke. Nachts brennt dahinter Licht. Eines Tages gehört das Gewölbe dir.', g => [Math.min(1, own(g)), 1], 5, 2, 2),
  Z('archiv', 'Was, wenn alles weg ist?', 'Die Leute am Kanal bringen dir, was sie auf keinen Fall verlieren dürfen. Sechs Sammlungen, und jede liegt an zwei Orten.', g => [own(g) >= 2 ? 6 : Math.min(6, g.doppelt()), 6], 5, 3, 1),
  Z('flut', 'Die Hochwassernacht', 'Der Hafen braucht jemanden, der auch dann noch alles hat, wenn das Wasser höher steht als je zuvor.', g => [g.s.m.flut || own(g) >= 2 ? 1 : 0, 1], 5, 2, 1),
  Z('cafe', 'Jubel über dem Wasser', 'Jeden Abend hört man sie bis in den Keller. Drüben am Ufer ist ein Café, und hinten wäre noch Platz.', g => [own(g) >= 2 ? 1 : 0, 1], 5, 3, 2),
  Z('abend', 'Wenn alle gleichzeitig kommen', 'Tagsüber ist es still. Und dann geht die Sonne unter, und die ganze Uferstraße will spielen. Drei Abende, an denen niemand flucht.', g => [own(g) >= 3 ? 3 : Math.min(3, g.s.abend?.n || 0), 3], 5, 3, 1),
  Z('turnier', 'Der Turnierabend', 'Zweihundert Leute, eine Nacht, kein einziger Ruckler. An Platz 7 sitzt jemand und wettet dagegen.', g => [g.s.m.turnier || own(g) >= 3 ? 1 : 0, 1], 5, 2, 1),
  Z('hitze', 'Wohin mit der Hitze?', 'Unter dem Glas steht die Luft. Was oben zu viel ist, fehlt unten auf dem Markt: Da frieren sie an ihren Ständen. Fünf davon könntest du heizen.', g => [own(g) >= 4 ? 5 : Math.min(5, g.s.glas?.staende || 0), 5], 5, 3, 1),
  Z('premiere', 'Die Premiere', 'Ein ganzer Film bis Mitternacht, gerechnet auf deinen Karten. Und kein Rack darf dabei glühen.', g => [g.s.m.premiere || own(g) >= 4 ? 1 : 0, 1], 5, 2, 1),
  Z('wege', 'Was, wenn etwas ausfällt?', 'Alle paar Minuten bebt hier der Boden. Sechs Server, denen das egal ist, weil alles an ihnen doppelt liegt.', g => [own(g) >= 5 ? 6 : Math.min(6, g.zweiL().length), 6], 5, 3, 1),
  Z('stecker', 'Der Steckertest', 'Jemand zieht irgendwo einen Stecker. Du weißt nicht, wo. Nichts darf ausgehen.', g => [g.s.m.stecker || own(g) >= 5 ? 1 : 0, 1], 5, 2, 1),
  Z('tower', 'Ganz nach oben', 'Etage 88. Von da sieht man den Regen, bevor er fällt.', g => [own(g) >= 5 ? 1 : 0, 1], 10, 7, 5),
  Z('tempo', 'Schneller als Lotus', 'An der Börse rennen vier Leitungen um die Wette, und keine davon gehört dir. Noch. Sieben Rennen am Stück unter den ersten drei.', g => [g.s.boerse?.woche || own(g) >= 6 ? 7 : Math.min(7, g.s.boerse?.in || 0), 7], 5, 3, 1),
  Z('rennen', 'Die Rennnacht', 'Fünf Läufe, und jedes Mal zählt etwas anderes. Die ganze Stadt schaut auf die Tafel.', g => [g.s.m.rennen || own(g) >= 6 ? 1 : 0, 1], 5, 2, 1),
  Z('hotel', 'Ein Zimmer in der Brücke', 'Zwischen zwei Türmen hängt ein Hotel, in dem nachts niemand schlafen kann. Vielleicht kannst du das ändern.', g => [own(g) >= 6 ? 1 : 0, 1], 10, 7, 5),
  Z('leise', 'Die erste stille Nacht', 'Sechs Kapseln, dünne Wände. Hinter ihnen träumt jemand, solange du leise bist.', g => [g.s.haus?.gut || own(g) >= 7 ? 1 : 0, 1], 5, 3, 1),
  Z('mieter', 'Wer neben wem?', 'Der eine mag es kalt, der andere ist laut, und zwei können sich nicht ausstehen. Fünf von ihnen sollen gern hier wohnen.', g => [own(g) >= 7 ? 5 : Math.min(5, g.mieter().filter(e => e.ten.gut).length), 5], 5, 3, 1),
  Z('voll', 'Volles Haus', 'Alle Abteile vermietet, alle Kapseln belegt. Und dann hört man nichts.', g => [g.s.m.voll || own(g) >= 7 ? 1 : 0, 1], 5, 2, 1),
  Z('turm7', 'Alle hören dich', 'Ein Sendeturm mitten im Gewitter. Wer hier wohnt, den kennt die ganze Stadt.', g => [own(g) >= 7 ? 1 : 0, 1], 10, 7, 5),
  Z('klopfen', 'Wer klopft denn da?', 'Jeder, der hereinwill, macht es auf seine Art. Lern drei Maschen kennen.', g => [own(g) >= 8 ? 3 : Math.min(3, (g.s.wall?.bek || []).filter(Boolean).length), 3], 5, 3, 1),
  Z('retter', 'Wenn nichts mehr geht', 'Irgendwo steht ein Rechenzentrum still, und jemand wählt deine Nummer. Fünfmal.', g => [own(g) >= 8 ? 5 : Math.min(5, g.s.stats.einsatz || 0), 5], 5, 3, 1),
  Z('sturm7', 'Der Sturm', 'Alle sechs in einer Nacht, und der Himmel macht auch noch mit.', g => [g.s.m.sturm || own(g) >= 8 ? 1 : 0, 1], 5, 2, 1),
  Z('sonne8', 'Wo die Sonne scheint', 'Über den Wolken gibt es etwas, das in der Stadt seit Jahren niemand gesehen hat: einen Morgen.', g => [own(g) >= 8 ? 1 : 0, 1], 10, 7, 5),
  Z('speicher8', 'Sonne für den Abend', 'Die Sonne fragt nicht, wann jemand Strom braucht. Drei gute Abende lang hast du die Antwort.', g => [own(g) >= 9 ? 3 : Math.min(3, g.s.wolke?.gute || 0), 3], 5, 3, 1),
  Z('kopf8', 'Jemand zu Hause', 'Drei künstliche Köpfe wollen lernen. Sie brauchen Zeit, Strom und jemanden, der nicht am Kabel zieht.', g => [own(g) >= 9 ? 3 : Math.min(3, g.s.wolke?.K.length || 0), 3], 5, 3, 1),
  Z('stunde8', 'Die teuerste Stunde', 'Ein ganzes Viertel, eine Stunde, dein Strom. Und im Hintergrund denkt jemand nach.', g => [g.s.m.stunde || own(g) >= 9 ? 1 : 0, 1], 5, 2, 1),
  Z('orbit', 'Kein Oben mehr', 'Der Aufzug hält erst, wenn die Stadt unter dir nur noch ein leuchtender Punkt ist.', g => [own(g) >= 9 ? 1 : 0, 1], 12, 10, 12),
  Z('fuhre9', 'Alles muss hoch', 'Hier oben gibt es nur, was jemand mitgebracht hat. Drei ruhige Fuhren lang bist du dieser Jemand.', g => [own(g) >= 10 ? 3 : Math.min(3, g.s.orb?.gutF || 0), 3], 6, 4, 2),
  Z('auktion9', 'Wer bietet mehr', 'Drei Server, eine Antwort. Vier Institute wollen sie haben, und keins sagt, wie viel sie ihm wert ist.', g => [own(g) >= 10 ? 3 : Math.min(3, g.s.orb?.aukN || 0), 3], 6, 4, 2),
  Z('sturm9', 'Der Sonnensturm', 'Die Sonne hustet. Was danach noch stimmt, entscheidest du.', g => [g.s.m.ssturm || own(g) >= 10 ? 1 : 0, 1], 6, 3, 2),
  Z('faehre10', 'Die lange Leitung', 'Ein Signal zur Erde und zurück braucht 2,6 Sekunden. Ein Techniker braucht drei Tage. Was kaputtgeht, gehört dir.', g => [Math.min(3, g.s.mond?.heil || 0), 3], 6, 4, 2),
  Z('tresor10', 'Die teuerste Kopie der Welt', 'Mit jeder Fähre kommt eine Kiste. Wenn unten alles ausgeht, liegt es hier noch.', g => [Math.min(16, g.mondOpen() ? g.tresorVoll() : 0), 16], 6, 4, 2),
  Z('kette10', 'Ein System, das sich selbst heilt', 'Erst aus, dann anfassen, dann wieder an. Sag es den Karten, dann musst du es nie wieder selbst tun.', g => [Math.min(3, g.mondOpen() ? ['teil', 'staub', 'haengt'].filter(k => g.ketteGut(k)).length : 0), 3], 6, 4, 2),
  Z('kolonie10', 'Licht für Licht', 'Sechs dunkle Kuppeln, und in jeder wartet jemand. Du weißt längst, was sie brauchen.', g => [g.s.mond?.kup || 0, 6], 8, 5, 3),
  Z('allein', 'Allein', 'Eine ganze Nacht, und du darfst nichts anfassen. Zeig, dass du gut vorgesorgt hast.', g => [g.s.m.allein ? 1 : 0, 1], 8, 4, 3),
  Z('ende', 'Die lange Nacht', 'Unten flackert die Stadt. Von hier oben sieht es aus, als würde jemand Kerzen auspusten.', g => [g.s.ende ? 1 : 0, 1], 10, 5, 3),
  Z('augen', 'Die Stadt schaut zurück', 'Da draußen winkt jemand. Seit Jahren. Du hast nur nie genau hingesehen.', g => [Math.min(3, g.foundN()), 3], 5, 3, 2),
  Z('halb', 'Die halbe Stadt hängt an dir', 'Sechs Viertel, ein Name an der Wand. Deiner.', g => [distCount(g), 6], 8, 4, 3),
  Z('tafel', 'Dein Name in Neon', 'Gegenüber steht eine Tafel leer. Sie wartet auf jemanden mit zu viel Selbstvertrauen.', g => [g.s.board ? 1 : 0, 1], 8, 4, 3),
  Z('nacht', 'Über dem Nachtmarkt', 'Ein Glashaus voller Regen, darunter hundert Lampions. Oben ist noch etwas frei.', g => [own(g) >= 3 ? 1 : 0, 1], 8, 5, 4),
  Z('reich', 'Zehntausend in jeder Minute', 'So viel verdient der Konzern gegenüber mit dem Fahrstuhl.', g => [Math.floor((g.income || 0) * 60), 1e4], 8, 5, 4),
  Z('bau', 'Bau der Stadt etwas, das bleibt', 'Ein Werk, so groß, dass man es von überall sieht. Jede Stufe braucht etwas anderes, und dein Name steht am Sockel.', g => [Math.max(0, ...Object.values(g.s.mega || {}).map(m => m.st || 0)), 5], 12, 10, 6),
  Z('ki', 'Es fängt an zu denken', 'Fünf Server, die eigene Einfälle haben. Bleib nett zu ihnen.', g => [on(g).filter(d => d.parts.npu).length, 5], 8, 6, 4),
  Z('licht', 'Halt die Lichter an', 'Irgendwann wird es da draußen dunkel. Dann zählt, wer noch Strom übrig hat.', g => [Math.min(1, g.s.stats.lights || 0), 1], 8, 6, 4),
  Z('zehn', 'Zehn Viertel, ein Name', 'Kinder malen dein Logo an Wände, die gar nicht mehr stehen.', g => [distCount(g), 10], 10, 7, 5),
  Z('sturm', 'Fang einen Blitz', 'Der Himmel verschenkt Strom. Man muss nur etwas Spitzes aufs Dach halten.', g => [Math.min(1, g.s.stats.bolts || 0), 1], 8, 6, 4),
  Z('viel', 'Eine Million in jeder Minute', 'Der Fahrstuhl gegenüber steht jetzt still. Zu teuer im Unterhalt.', g => [Math.floor((g.income || 0) * 60), 1e6], 10, 8, 6),
  Z('null', 'Strom aus dem Nichts', 'Niemand weiß, woher er kommt. Die Rechnung kommt auch nicht.', g => [gens(g).some(e => e.item === 'g_null') ? 1 : 0, 1], 10, 8, 8),
  Z('legende', 'Legende', 'Sie erzählen Geschichten über dich, und die meisten stimmen nicht.', g => [g.s.level, 27], 12, 10, 12),
  Z('stamm', 'Zehn Dinge, die es nur einmal gibt', 'Sammler würden töten. Du stellst sie neben die Kaffeemaschine.', g => [LEGS.filter(k => g.legHas(k)).length, 10], 12, 10, 12),
  Z('basis', 'Ein kleiner Schritt', 'Grauer Staub, vier Kuppeln, und am Horizont geht die Erde auf.', g => [own(g) >= 10 ? 1 : 0, 1], 12, 12, 14),
  Z('mond', 'Ein Kabel bis zum Mond', 'Dreihundertvierundachtzigtausend Kilometer. Verleg es bitte ordentlich.', g => [g.distOn('mond') ? 1 : 0, 1], 10, 8, 8),
  Z('stadt', 'Die ganze Stadt', 'Kein Licht da draußen, das nicht über deine Kabel läuft.', g => [distCount(g), Object.keys(DIST).length], 12, 10, 10),
  Z('gott', 'Ein Server, der nicht sein dürfte', 'Überall nur Teile, die es laut Physik nicht gibt. Er läuft trotzdem.', g => [Math.max(0, ...on(g).map(d => ['cpu', 'ram', 'gpu'].filter(k => ITEMS[d.parts[k]]?.tier >= 11).length)), 3], 12, 12, 16),
  Z('alles', 'Sie kennen dich alle', 'Fünfundfünfzig Gesichter in den Schatten. Jedes hat dir gewinkt.', g => [g.foundN(), FINDN], 12, 15, 15),
  Z('werke', 'Fünf Werke für die Ewigkeit', 'Wenn die Kinder von heute alt sind, stehen sie immer noch. Und immer noch unter Strom.', g => [Object.values(g.s.mega || {}).filter(m => (m.st || 0) >= 5).length, 5], 15, 15, 16),
  Z('ewig', 'Höher geht es nicht', 'Darüber steht nichts mehr. Darüber ist nur noch Himmel, und den hast du auch schon.', g => [g.s.level, 33], 15, 15, 18),
  Z('move', 'Eine Stadt ist nicht genug', 'Hinter dem Hafen brennen noch andere Lichter.', () => [0, 1], 0, 0, 0),
];
export const GOAL = QUESTS.findIndex(q => q.big);
export const questAt = (g, i) => QUESTS[i] || (() => { const n = i - QUESTS.length, z = 2e12 * 3 ** n; return Z('e' + n, (z >= 1e12 ? (z / 1e12).toLocaleString('de-DE', { maximumFractionDigits: 1 }) + ' Billionen' : z >= 1e9 ? (z / 1e9).toLocaleString('de-DE', { maximumFractionDigits: 1 }) + ' Milliarden' : (z / 1e6).toLocaleString('de-DE') + ' Millionen') + ' in diesem Sektor', 'Irgendwann zählt nur noch, wie viele Nullen auf die Wand passen.', g => [Math.floor(g.s.runEarned), z], 10, 10, 3); })();
// Spielstände vor 4.0 hatten eine lange Reihe kleiner Quests. -1: Einführung vorbei, passendes großes Ziel suchen
const OLD = { clean: 'clean', gen: 'gen', rack: 'rack', mount: 'rack', parts: 'parts', power: 'cable', net: 'cable', harvest: 'dist', job1: 'job1', infra: 'infra', feed: 'infra', two: 'two' };
export function questFrom(s) {
  if (s.qv === 3) { s.qv = 4; if (s.qid === 'oc') s.qid = 'job1'; } // Übertakten ist keine Quest mehr
  if (s.qv === 4) { const i = QUESTS.findIndex(q => q.id === s.qid); s.quest = i >= 0 ? i : /^e\d+$/.test(s.qid) ? QUESTS.length + +s.qid.slice(1) : s.quest ?? -1; return; }
  const id = s.qid || Object.keys(OLD)[s.quest]; s.quest = OLD[id] ? QUESTS.findIndex(q => q.id === OLD[id]) : -1; s.qid = ''; s.qv = 4;
}

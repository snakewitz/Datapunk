// Testlabor: Szenen, Ereignisse und Schalter zum Ausprobieren. Wirkt im normalen Spielstand; vor Szenen wird er gesichert.
import { HEARTS } from './mates.js';
import { HOMES } from './places.js';
import { MEGA } from './mega.js';
import { LEGS } from './legends.js';
import { EVENTS, DAYS } from './citylife.js';
import { findsAt, PLK } from './finds.js';
import { SKILLS } from './grow.js';
import { Game, newState, info, isServer } from './sim.js';
import { ITEMS, ROOMS, UPLINK, UPGRADES, LEVEL_XP } from './data.js';
import { QUESTS } from './quests.js';
import { DIST, distCount } from './network.js';
import { EXPLORE } from './explore.js';

const setLevel = (g, l) => { g.s.level = Math.max(1, Math.min(LEVEL_XP.length, l)); g.s.xp = LEVEL_XP[g.s.level - 1]; g.rollOffers(); };
const servers = g => [...g.dev.values()].filter(x => isServer(x.d)).map(x => x.d), gens = g => g.s.ents.filter(e => e.kind === 'gen');
const wire = (g, a, b, via = []) => { let cur = g.port.get(a).g, pts = [cur], prev; for (const t of [...via, g.port.get(b).g]) { const r = g.routes(prev, cur, t, g.port.get(a).type, a, b)[0]; if (!r) continue; pts.push(...r.pts.slice(1)); prev = pts.at(-2); cur = t; } const r = g.addCable(a, b, pts); if (r.err) throw new Error(`${a} → ${b}: ${r.err}`); };

// Baut einen fertig verkabelten Raum. o: level, room, uplink, quest, kit, pdu, sw, gen[], racks[[cx, cz]], n Server je Rack, cool, chil
export function scene(o) {
  const s = newState(); Object.assign(s, { level: o.level, xp: LEVEL_XP[o.level - 1], room: o.room, uplink: o.uplink, inv: {}, mess: [], credits: 1e12, quest: QUESTS.findIndex(q => q.id === o.quest) }); const g = new Game(s);
  const put = (k, x, z) => { g.give(k); const e = g.place(k, x, z, 0); if (!e) throw new Error(`Kein Platz für ${k} bei ${x}, ${z}`); return e; }, slot = (e, k, y) => { g.give(k); return g.mount(e, k, y); };
  const G0 = o.gen.map(([k, x]) => { const e = put(k, x, 0); e.charge = 1; return e; }), ch = o.chil ? Array.from({ length: Math.ceil(o.racks.length / 4) }, (_, i) => put(o.chil, 1 + i * 3, 13)) : []; let out = 0;
  ch.forEach((c, i) => { const p = g.port.get(c.id + ':in').g; wire(g, c.id + ':in', G0[0].id + ':o' + (info(G0[0].item).sockets - 1 - i), [[p[0], 1, p[2]], [2 + i * 2, 1, p[2]], [2 + i * 2, 112 - i * 2, 1]]); });
  o.racks.forEach(([cx, cz], R) => { const e = put(o.rack ? o.rack[R % o.rack.length] : 'rack', cx, cz), x = (cx + 1) * 24, z = cz * 24 + 25, off = 21 + (R >= 6 ? 2 : 0), top = o.trays ? 97 : 89 + R * 2; if (o.trays) for (let q = 0; q <= cz; q++) for (const c of [cx, cx + 1]) if (!g.trays.has(c + ',' + q)) put('tray', c, q);
    const pd = slot(e, o.pdu, 14), sw = slot(e, o.sw, 12); for (let i = 0; i < o.n; i++) { const d = slot(e, o.kit, 10 - i * 2), L = 14 + i; wire(g, d.id + ':p', pd.id + ':o' + (5 - i), [[x - L, 77 + i, z]]); wire(g, d.id + ':n', sw.id + ':o' + (5 - i), [[x + L, 67 + i, z]]);  }
    const q = G0[R % G0.length], port = q.id + ':o' + (G0.length > 1 ? Math.floor(R / G0.length) : out++); wire(g, pd.id + ':in', port, [[x - off, top, z], [x - off, top, 1 + R % 6]]); wire(g, sw.id + ':in', 'UPL:o' + R, [[x + off, top, z], [x + off, top, 1 + R % 6]]);
    if (ch.length) { const c = slot(e, o.cool, 0), p = g.port.get(c.id + ':in').g; wire(g, c.id + ':in', ch[Math.floor(R / 4)].id + ':o' + R % 4, [[x - 19, p[1], z], [x - 19, 1, z]]); } });
  g.s.net.d = Object.fromEntries(o.net.map(([k, l]) => [k, { l, x: .4 }])); g.s.stats.dists = o.net.length; g.update(0); g.s.credits = o.credits; g.s.inv = {}; g.s.stats.cleaned = 9; g.s.tut.jobs = 9; g.s.offers = []; g.rollOffers(); return g.s;
}
const row = (n, x, z) => Array.from({ length: n }, (_, i) => [x + i * 2, z]);
export const SCENES = {
  start: ['Neues Spiel', 'Vermüllte Garage, alles von vorn', () => newState()],
  klein: ['Kleine Garage', '1 Rack, 4 Server, Dieselgenerator', () => scene({ level: 3, room: 0, uplink: 1, quest: 'garage', net: [['nudel', 2], ['wohn', 1]], kit: 'srv1|cpu1|ram1', pdu: 'pdu1', sw: 'sw1', gen: [['g_fuel', 9]], racks: [[5, 5]], n: 4, credits: 2000 })],
  mittel: ['Kellergewölbe', '3 Racks, 15 Server, Kühlung, Stufe 3', () => scene({ level: 6, room: 1, uplink: 3, quest: 'halb', net: [['nudel', 5], ['wohn', 4], ['spiel', 3], ['hafen', 2], ['unter', 1]], kit: 'srv2|cpu3|ram3|gpu2', pdu: 'pdu2', sw: 'sw2', cool: 'cool2', chil: 'chil2', trays: 1, gen: [['g_burn', 9], ['g_geo', 12], ['g_rain', 15]], racks: row(3, 8, 6), n: 5, credits: 60000 })],
  gross: ['Tower voll ausgebaut', '12 Racks, 60 Server, Kühlung, Stufe 5', () => scene({ level: 12, room: 5, uplink: 4, quest: 'stadt', net: [['nudel', 9], ['wohn', 8], ['spiel', 7], ['hafen', 6], ['unter', 6], ['klinik', 7], ['film', 7], ['boerse', 6], ['labor', 6]], kit: 'srv3|cpu5|ram5|gpu5', pdu: 'pdu3', sw: 'sw3', cool: 'cool3', chil: 'chil3', trays: 1, gen: [['g_anti', 12], ['g_anti', 16]], racks: [...row(6, 9, 6), ...row(6, 9, 11)], n: 5, credits: 5e7 })],
  spaet: ['Spätes Spiel', '12 Racks, 60 Server, Stufe 8 mit KI-Chips', () => scene({ level: 18, room: 5, uplink: 7, quest: 'stadt', net: Object.keys(DIST).slice(0, 15).map((k, i) => [k, 9 - i % 4]), rack: ['rack_mono', 'rack_gold', 'rack_ice', 'rack_safe', 'rack_air', 'rack'], kit: 'srv5|cpu8|ram8|gpu8|npu4', pdu: 'pdu5', sw: 'sw6', cool: 'cool5', chil: 'chil5', trays: 1, gen: [['g_star', 12], ['g_star', 16]], racks: [...row(6, 9, 6), ...row(6, 9, 11)], n: 5, credits: 5e10 })],
  ende: ['Endspiel auf dem Mond', '12 Racks, 60 Server, alles auf Stufe 11', () => { const s = scene({ level: 30, room: 10, uplink: 10, quest: 'gott', net: Object.keys(DIST).map((k, i) => [k, 16 - i % 5]), rack: ['rack_void', 'rack_mono', 'rack_void', 'rack_gold'], kit: 'srv7|cpu11|ram11|gpu11|npu7', pdu: 'pdu6', sw: 'sw7', cool: 'cool6', chil: 'chil6', trays: 1, gen: [['g_moon', 12], ['g_nova', 16]], racks: [...row(6, 9, 6), ...row(6, 9, 11)], n: 5, credits: 5e13 }), L = ROOMS[10].pal; s.light.a = L[0]; s.light.b = L[1]; return s; }],
};
const any = L => L[Math.floor(Math.random() * L.length)];
const hit = f => g => { const d = any(servers(g).filter(d => d.on)); return d ? (f(g, d), true) : 'Dafür muss ein Server laufen. Lade zum Beispiel „Kleine Garage“.'; };
const needGen = f => g => gens(g).length ? (f(g, gens(g)), true) : 'Dafür brauchst du eine Stromquelle. Lade zum Beispiel „Kleine Garage“.';
const mega = k => g => { g.s.level = Math.max(g.s.level, MEGA[k].lvl); if (g.megaSt(k) >= 5) { g.s.mega[k].st = 0; g.emit('mega', { k, st: 0, core: 0 }); return true; } g.s.credits += g.megaNeed(k); g.megaPay(k); return true; };
const show = k => g => { if (g.showOn) g.showEnd(g.showOn); g.s.showT = 200; return g.callShow(k); };
const day = k => g => g.setDay(k);
const holo = k => g => (g.emit('holo', k), true);
const view = k => g => (g.emit('city', k), true); // Aussicht vor dem Fenster
const lab = (id, n, c, s, G) => ({ id, n, c, s, G });
// Aufbau des Testmenüs: Bereich, darin Gruppen, darin Knöpfe [Beschriftung, Aktion, was passiert]. Eine Aktion liefert true oder einen Hinweis, warum sie gerade nicht geht.
// Gruppen ohne Knöpfe ('#…') zeichnet labview.js selbst: Szenen, Minispiele, Wetter, Regler, Schalter, Tempo, Quest
export const LAB = [
  lab('fast', 'Schnellzugriff', '#ffd92e', 'Was man ständig braucht', {
    Geld: { cr3: ['+ 1.000', g => (g.s.credits += 1e3, true)], cr6: ['+ 1 Mio.', g => (g.s.credits += 1e6, true)], cr9: ['+ 1 Mrd.', g => (g.s.credits += 1e9, true)], cr12: ['+ 1 Bio.', g => (g.s.credits += 1e12, true)], cr0: ['Auf 0', g => (g.s.credits = 0, true)] },
    Level: { lm: ['− 1', g => (setLevel(g, g.s.level - 1), true)], lp: ['+ 1', g => (setLevel(g, g.s.level + 1), true)], lx: ['Maximum', g => (setLevel(g, 99), true)] },
    Tempo: '#speed', Schalter: '#sw', Quest: '#quest',
    Notfall: { fix: ['Alles reparieren', g => { for (const e of g.s.ents) { e.trip = false; if (e.kind === 'gen') { e.charge = 1; e.warn = 0; } if (e.kind === 'rack') e.temp = 30; } for (const { d } of g.dev.values()) { d.fault = d.trip = false; d.hack = 0; } g.update(0); return true; }, 'Strom voll, Viren weg, Racks kühl'], mess: ['Müll wegräumen', g => (g.s.mess = [], g.rebuild(), g.emit('mess'), true)] } }),
  lab('scene', 'Szenen', '#ff2f6d', 'Fertige Spielstände laden', { Szenen: '#scenes' }),
  lab('mini', 'Minispiele', '#5dffd0', 'Jedes sofort üben', { Minispiele: '#minis' }),
  lab('orte', 'Orte', '#ff7a2f', 'Sofort umziehen, ohne zu bezahlen', {
    'Alles ansehen': { tour: ['Rundgang durch alle Orte', g => (g.emit('tour'), true), 'Zwei Minuten Kamerafahrt, dein Stand bleibt unberührt'] },
    'In der Stadt': Object.fromEntries(ROOMS.slice(0, 5).map((r, i) => ['ort' + i, [r.name, g => jump(g, i), r.see]])),
    'Hoch hinaus': Object.fromEntries(ROOMS.slice(5).map((r, i) => ['ort' + (i + 5), [r.name, g => jump(g, i + 5), r.see]])),
    'Im Raum': { toy: ['Großer Knopf', g => (g.emit('toy'), true), 'Dreimal drücken für den großen Auftritt'], mate: ['Mitbewohner rufen', g => (g.emit('mate'), true), 'Steht gleich vor dir'], mateh: ['Ein Herz mehr', g => { const m = g.s.mate ||= {}, i = g.s.room; if ((m[i] || 0) >= HEARTS) return 'Ihr seid schon beste Freunde.'; m[i] = (m[i] || 0) + 1; g.emit('mate'); return true; }, 'Bei fünf Herzen dauerhaft 1 % mehr Erlös'] },
    Ziele: { home: ['Nächstes Ortsziel', g => { const h = g.homeInit(), o = h.ok[g.s.room] ||= [0, 0, 0], n = o.indexOf(0); if (n < 0) return 'Hier ist schon alles geschafft.'; o[n] = 1; const all = g.homeN(g.s.room) === 3, core = 3 + (all ? 5 : 0); g.addCores(core); g.emit('home', { i: g.s.room, n, t: HOMES[g.s.room][n][0], core, all }); return true; }] } }),
  lab('city', 'Stadt', '#12dfff', 'Alles vor dem Fenster', {
    Wetter: '#wx',
    'Große Ereignisse': Object.fromEntries(Object.keys(EVENTS).map(k => ['sh_' + k, [EVENTS[k][0], show(k), { neujahr: 'Kommt von selbst an Silvester um Mitternacht', dunkel: 'Danach am Fenster den Hebel ziehen', jagd: 'Dauert nur neun Sekunden', parade: 'An jedem Ort eine andere', gast: 'An jedem Ort jemand anderes, achtmal kitzeln' }[k]]])),
    Tageszeit: Object.fromEntries(Object.keys(DAYS).map(k => ['dy_' + k, [DAYS[k][0], day(k), 'Zieht in einer Viertelminute auf']])),
    'Am eigenen Fenster': { wcat: ['Katze kommt', g => (g.emit('visit', 'cat'), true)], wdov: ['Taube landet', g => (g.emit('visit', 'dove'), true)], wdrn: ['Nudeldrohne', g => (g.emit('visit', 'drone'), true)], wbrd: ['Werbetafel geschenkt', g => { if (g.s.board) return 'Du hast sie schon.'; g.s.level = Math.max(4, g.s.level); g.s.credits += g.boardCost(); return g.buyBoard(); }], wbdm: ['Tafel: nächster Stil', g => g.s.board ? g.setBoard((g.s.board.m + 1) % 5) : 'Miete erst die Tafel.'], wgng: ['Bahnsteigansage', g => (g.emit('visit', 'gong'), true)] },
    Fernglas: { frar: ['Seltene Gestalt ist da', g => { g.s.lab ||= {}; g.s.lab.rare = g.s.lab.rare ? 0 : 1; g.emit('toast', g.s.lab.rare ? 'Immer da' : 'Wieder selten'); return true; }, 'An oder aus'], f5: ['Alle fünf hier gefunden', g => { for (const k of findsAt(PLK[g.s.room])) if (!g.found(k)) g.spot(k); return true; }], f55: ['Alle 55 gefunden', g => { for (const p of PLK) for (const k of findsAt(p)) if (!g.found(k)) g.spot(k); return true; }], f0: ['Funde zurücksetzen', g => { g.s.finds = {}; return true; }] },
    'Am Himmel': { blitz: ['Blitz', view('blitz'), 'Lädt auch jeden Blitzfänger'], wal: ['Hologramm-Wal', view('whale')], bahn: ['Schwebebahn', view('train')] },
    'Riesige Hologramme': { hdr: ['Drache', holo('drache'), 'Noch mal klicken schaltet aus'], hko: ['Koi-Schwarm', holo('koi')], hta: ['Tänzerin', holo('tanz')] },
    Megaprojekte: Object.fromEntries(Object.keys(MEGA).map(k => ['mg_' + k, [MEGA[k].n, mega(k), 'Eine Stufe weiter, nach der fünften wieder auf null']])) }),
  lab('event', 'Ereignisse', '#ff8a1f', 'Besuch, Stürme und Störungen', {
    Besuch: { ghost: ['Datengeist', g => g.ghostOn ? 'Es spukt schon einer.' : g.callGhost(), 'Dreimal anklicken'], gold: ['Goldener Geist', g => g.ghostOn ? 'Es spukt schon einer.' : g.callGhost(true), 'Selten, viel Beute'], cour: ['Kurierdrohne', g => g.courierOn ? 'Sie fliegt schon.' : g.callCourier(), 'Bringt ein Paket'], msg: ['Nächste Nachricht', g => { g.s.chatAt = 0; for (const k in g.s.chat) if (g.s.chat[k].p === 'rest') g.s.chat[k].at = 0; return true; }, 'Ein Nachbar schreibt'] },
    'Im Netz': { strm: ['Datensturm', g => g.startStorm() || 'Dafür muss ein Viertel am Netz hängen.', 'Ein Viertel zahlt dreifach'], duel: ['Endgegner bereit', g => { g.s.level = Math.max(3, g.s.level); g.s.stats.harvests = Math.max(10, g.s.stats.harvests || 0); g.s.bossAt = 0; g.s.bossCall = -1; return true; }, 'Startet an der Monitorwand'] },
    Störungen: { fault: ['Kurzschluss', hit((g, d) => g.fault(d, 'Ein Server hat einen Kurzschluss.'))], hack: ['Virus', hit((g, d) => { d.hack = 25; g.emit('alert', { t: 'Einbruch im Netz! Ein Server ist infiziert.', bad: 1 }); })], heat: ['Racks überhitzen', hit(g => { for (const e of g.s.ents) if (e.kind === 'rack') e.temp = 110; })], trip: ['Strom überlastet', needGen((g, L) => { const e = any(L); e.trip = true; g.emit('alert', { t: `${info(e.item).name} überlastet und abgeschaltet.`, bad: 1 }); })], dry: ['Strom fast leer', needGen((g, L) => { for (const e of L) if (info(e.item).care) { e.charge = .16; e.warn = 0; } })] } }),
  lab('grow', 'Fortschritt', '#b06bff', 'Ausbau, Aufträge, Können', {
    Ausbau: { upl: ['Uplink + 1', g => free(g, 'uplink', UPLINK)], imp: ['Alle Implantate', g => { for (const k in UPGRADES) g.s.up[k] = UPGRADES[k].max; g.update(0); return true; }], buf: ['Alle Server übertakten', g => { for (const d of servers(g)) d.parts.oc = 'oc' + Math.min(5, g.ocLv(d) + 1); g.update(0); return servers(g).length ? true : 'Es gibt noch keinen Server.'; }] },
    Stadtnetz: { plug: ['Nächstes Viertel', g => { const k = Object.keys(DIST).find(k => !g.distOn(k)); if (!k) return 'Alle Viertel hängen schon am Netz.'; g.s.net.d[k] = { l: 1, x: 0 }; g.update(0); g.emit('dist', { k, n: distCount(g) }); return true; }], card: ['Viertel wächst', g => { const k = any(Object.keys(g.s.net.d)); if (!k) return 'Schließ erst ein Viertel an.'; g.distUp(k); return true; }, 'Danach eine Karte ziehen'], unplug: ['Alle abhängen', g => { g.s.net = { d: {}, c: {}, pick: [] }; g.update(0); return true; }] },
    Aufträge: { offers: ['Neue Angebote', g => (g.rollOffers(), g.emit('jobs'), true)], done: ['Laufenden abschließen', g => { const j = g.s.jobs[0]; if (!j) return 'Es läuft gerade kein Auftrag.'; g.finish(j); if (j.type === 'sort' && g.s.inv.shards) g.take('shards'); g.emit('jobs'); return true; }], route: ['Knackauftrag', g => { if (g.s.jobs.length >= g.jobMax) return 'Erst einen Auftrag beenden.'; g.s.jobs.push({ id: g.id(), type: 'route', client: g.s.offers[0]?.client || 'Nebula Bank', have: 0, need: 1, t: 240, pay: 500 * g.s.level, text: 'Netz knacken: Leitungen drehen, bis jede Lampe Strom hat' }); g.emit('jobs'); return true; }], rent: ['Mieterkassen füllen', g => { if (!g.rentRacks().length) return 'Noch wohnt keiner hier.'; for (const e of g.rentRacks()) { e.ten.buf = g.rentCap(e); e.ten.h = .97; } return true; }] },
    'Crew und Können': { core: ['+ 25 Kerne', g => (g.addCores(25), true)], skl: ['Können + 5', g => { for (const k in SKILLS) for (let i = 0; i < 5; i++) g.train(k, g.skillNeed(k)); return true; }], drn: ['Alle Drohnen', g => { for (const k of ['bee', 'medic', 'claw']) g.s.drone[k] = 5; return true; }], chrom: ['5 Chrom', g => { g.s.chrome += 5; return true; }], dive: ['Tauchgänge auffüllen', g => { const q = g.diveSync(); q.n = 3; g.s.level = Math.max(2, g.s.level); g.s.stats.harvests = Math.max(10, g.s.stats.harvests || 0); return true; }] },
    Sammeln: { dex: ['Entdecken zurücksetzen', g => { g.s.seen = { hi: 1 }; return true; }], dexs: ['Entdecken: Marken erreicht', g => { for (const k in EXPLORE) { const n = g.exNeed(k, Math.max(1, g.exLv(k))); if (n) g.s.stats[EXPLORE[k].go[0]] = Math.max(g.s.stats[EXPLORE[k].go[0]] || 0, n); } return true; }], fans: ['1.000 Fans und voller Film', g => { g.s.fans += 1000; g.fotoSync().n = 3; return true; }], spr: ['Racks besprühen', g => { const L = g.s.ents.filter(e => e.kind === 'rack'); for (const e of L) { const [q] = g.sprayPicks(); e.art = { k: q.k, p: q.p, r: 'A' }; } return L.length ? true : 'Es steht noch kein Rack.'; }] } }),
  lab('bag', 'Gepäck', '#3dff9e', 'Sachen geschenkt bekommen', {
    Alles: { all: ['Von allem 5', g => { for (const k in ITEMS) if (k !== 'shards' && ITEMS[k].cat !== 'oc' && !ITEMS[k].leg) g.s.inv[k] = (g.s.inv[k] || 0) + 5; g.emit('inv'); return true; }], none: ['Leeren', g => (g.s.inv = {}, g.emit('inv'), true)], crt: ['+ 3 Beutekisten', g => (g.give('crate', 3), true)] },
    Legendär: { lg1: ['Nächstes Einzelstück', g => { const k = LEGS.find(k => !g.legHas(k)); return k ? g.legGive(k) : 'Du hast schon alle.'; }, 'Mit Jubel'], lga: ['Alle Einzelstücke', g => { for (const k of LEGS) if (!g.legHas(k)) g.give(k); g.emit('inv'); return true; }] },
    Sortiment: Object.fromEntries([['bracks', 'Alle Racks', (k, x) => k === 'rack' || x.kind === 'rack'], ['bsrv', 'Alle Gehäuse', (k, x) => x.cat === 'server'], ['bpart', 'Alle Bauteile', (k, x) => x.part && x.part !== 'oc' && !x.v], ['bvar', 'Leise und wilde Teile', (k, x) => x.v], ['bgen', 'Alle Stromquellen', (k, x) => x.kind === 'gen'], ['binf', 'Verteilung und Kühlung', (k, x) => ['pdu', 'switch', 'cooler', 'chiller', 'duct'].includes(x.kind)], ['bdeko', 'Alle Möbel', (k, x) => x.kind === 'deko']].map(([id, n, f]) => [id, [n, g => { for (const k in ITEMS) if (f(k, ITEMS[k])) g.s.inv[k] = (g.s.inv[k] || 0) + (ITEMS[k].part ? 4 : 1); g.emit('inv'); return true; }]])) }),
  lab('look', 'Bild', '#ff8ad8', 'Licht und Stimmung', { Grafiktest: '#gfx', Stimmung: '#looks' }),
];
export const DO = Object.assign({}, ...LAB.flatMap(L => Object.values(L.G).filter(q => typeof q === 'object')));
const jump = (g, i) => { const h = g.homeInit(); if (g.s.room === i) return 'Hier wohnst du schon.'; h.own = Math.max(h.own, i); return g.moveTo(i) || g.moveWhy(i); };
function free(g, which, L) { const s = g.s; if (!L[s[which] + 1]) return 'Schon voll ausgebaut.'; const keep = [s.credits, s.level]; s.credits = 1e12; s.level = 99; g.buyInfra(which); const back = s.credits - 1e12 + L[s[which]].cost; [s.credits, s.level] = keep; s.credits += back; return true; } // Kabelerstattung bleibt
// Wetter bleibt, bis man es wieder ändert. Regler: Name, Beschriftung, Standard, Höchstwert
export const WEATHER = [['wx0', 'auto', 'Wechselt von selbst'], ['wx1', 'regen', 'Regen'], ['wx2', 'gewitter', 'Gewitter'], ['wx5', 'nieseln', 'Nieseln'], ['wx3', 'nebel', 'Nebel'], ['wx4', 'klar', 'Klare Nacht'], ['wx6', 'schnee', 'Schnee']];
export const LOOKS = [['fog', 'Nebel in der Stadt', .98, 2], ['rain', 'Regenmenge', .78, 2], ['mist', 'Bodennebel im Raum', 0, 1], ['haze', 'Dunst unter den Lampen', .97, 2.5], ['dust', 'Staub in der Luft', .69, 3]];
export const SWITCHES = { rich: 'Geld geht nie aus', power: 'Strom wird nie leer', calm: 'Keine zufälligen Störungen', fps: 'Bilder pro Sekunde anzeigen' };
export function labTick(g) { const o = g.s.lab ||= {}; if (o.rich) g.s.credits = Math.max(g.s.credits, 1e9); if (o.power) for (const e of gens(g)) { e.charge = 1; e.trip = false; e.over = 0; } if (o.calm) g.s.nextEvent = 999; }
export const questList = QUESTS.map((q, i) => [i, q.t]);

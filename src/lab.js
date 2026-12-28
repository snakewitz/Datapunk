// Testlabor: Szenen, Ereignisse und Schalter zum Ausprobieren. Wirkt im normalen Spielstand; vor Szenen wird er gesichert.
import { SKILLS } from './grow.js';
import { Game, newState, info, isServer } from './sim.js';
import { ITEMS, ROOMS, UPLINK, UPGRADES, LEVEL_XP } from './data.js';
import { QUESTS } from './quests.js';

const setLevel = (g, l) => { g.s.level = Math.max(1, Math.min(LEVEL_XP.length, l)); g.s.xp = LEVEL_XP[g.s.level - 1]; g.rollOffers(); };
const servers = g => [...g.dev.values()].filter(x => isServer(x.d)).map(x => x.d), gens = g => g.s.ents.filter(e => e.kind === 'gen');
const wire = (g, a, b, via = []) => { let cur = g.port.get(a).g, pts = [cur], prev; for (const t of [...via, g.port.get(b).g]) { const r = g.routes(prev, cur, t, g.port.get(a).type, a, b)[0]; if (!r) continue; pts.push(...r.pts.slice(1)); prev = pts.at(-2); cur = t; } const r = g.addCable(a, b, pts); if (r.err) throw new Error(`${a} → ${b}: ${r.err}`); };

// Baut einen fertig verkabelten Raum. o: level, room, uplink, quest, kit, pdu, sw, gen[], racks[[cx, cz]], n Server je Rack, cool, chil
export function scene(o) {
  const s = newState(); Object.assign(s, { level: o.level, xp: LEVEL_XP[o.level - 1], room: o.room, uplink: o.uplink, inv: {}, mess: [], credits: 1e12, quest: QUESTS.findIndex(q => q.id === o.quest) }); const g = new Game(s);
  const put = (k, x, z) => { g.give(k); const e = g.place(k, x, z, 0); if (!e) throw new Error(`Kein Platz für ${k} bei ${x}, ${z}`); return e; }, slot = (e, k, y) => { g.give(k); return g.mount(e, k, y); };
  const G0 = o.gen.map(([k, x]) => { const e = put(k, x, 0); e.charge = 1; return e; }), ch = o.chil ? Array.from({ length: Math.ceil(o.racks.length / 4) }, (_, i) => put(o.chil, 1 + i * 3, 13)) : []; let out = 0;
  ch.forEach((c, i) => { const p = g.port.get(c.id + ':in').g; wire(g, c.id + ':in', G0[0].id + ':o' + (info(G0[0].item).sockets - 1 - i), [[p[0], 1, p[2]], [2 + i * 2, 1, p[2]], [2 + i * 2, 112 - i * 2, 1]]); });
  o.racks.forEach(([cx, cz], R) => { const e = put('rack', cx, cz), x = (cx + 1) * 24, z = cz * 24 + 25, off = 21 + (R >= 6 ? 2 : 0), top = o.trays ? 97 : 89 + R * 2; if (o.trays) for (let q = 0; q <= cz; q++) for (const c of [cx, cx + 1]) if (!g.trays.has(c + ',' + q)) put('tray', c, q);
    const pd = slot(e, o.pdu, 14), sw = slot(e, o.sw, 12); for (let i = 0; i < o.n; i++) { const d = slot(e, o.kit, 10 - i * 2), L = 14 + i; wire(g, d.id + ':p', pd.id + ':o' + (5 - i), [[x - L, 77 + i, z]]); wire(g, d.id + ':n', sw.id + ':o' + (5 - i), [[x + L, 67 + i, z]]); d.buf = 1; }
    const q = G0[R % G0.length], port = q.id + ':o' + (G0.length > 1 ? Math.floor(R / G0.length) : out++); wire(g, pd.id + ':in', port, [[x - off, top, z], [x - off, top, 1 + R % 6]]); wire(g, sw.id + ':in', 'UPL:o' + R, [[x + off, top, z], [x + off, top, 1 + R % 6]]);
    if (ch.length) { const c = slot(e, o.cool, 0), p = g.port.get(c.id + ':in').g; wire(g, c.id + ':in', ch[Math.floor(R / 4)].id + ':o' + R % 4, [[x - 19, p[1], z], [x - 19, 1, z]]); } });
  g.update(0); for (const d of servers(g)) d.buf = g.bufCap(d) * .7; g.s.credits = o.credits; g.s.inv = {}; g.s.stats.cleaned = 9; g.s.tut.jobs = 9; g.s.offers = []; g.rollOffers(); return g.s;
}
const row = (n, x, z) => Array.from({ length: n }, (_, i) => [x + i * 2, z]);
export const SCENES = {
  start: ['Neues Spiel', 'Vermüllte Garage, alles von vorn', () => newState()],
  klein: ['Kleine Garage', '1 Rack, 4 Server, Benzingenerator', () => scene({ level: 3, room: 0, uplink: 1, quest: 'gpu', kit: 'srv1|cpu1|ram1', pdu: 'pdu1', sw: 'sw1', gen: [['g_fuel', 9]], racks: [[5, 5]], n: 4, credits: 2000 })],
  mittel: ['Kellergewölbe', '3 Racks, 15 Server, Kühlung, Stufe 3', () => scene({ level: 6, room: 1, uplink: 3, quest: 'twelve', kit: 'srv2|cpu3|ram3|gpu2', pdu: 'pdu2', sw: 'sw2', cool: 'cool2', chil: 'chil2', trays: 1, gen: [['g_burn', 9], ['g_geo', 12], ['g_burn', 15]], racks: row(3, 8, 6), n: 5, credits: 60000 })],
  gross: ['Tower voll ausgebaut', '12 Racks, 60 Server, Kühlung, Stufe 5', () => scene({ level: 12, room: 2, uplink: 4, quest: 'big', kit: 'srv3|cpu5|ram5|gpu5', pdu: 'pdu3', sw: 'sw3', cool: 'cool3', chil: 'chil3', trays: 1, gen: [['g_anti', 12], ['g_anti', 16]], racks: [...row(6, 9, 6), ...row(6, 9, 11)], n: 5, credits: 5e7 })],
};
const any = L => L[Math.floor(Math.random() * L.length)];
const hit = f => g => { const d = any(servers(g).filter(d => d.on)); return d ? (f(g, d), true) : 'Dafür muss ein Server laufen. Lade zum Beispiel „Kleine Garage“.'; };
const needGen = f => g => gens(g).length ? (f(g, gens(g)), true) : 'Dafür brauchst du eine Stromquelle. Lade zum Beispiel „Kleine Garage“.';
const view = k => g => (g.emit('city', k), true); // Aussicht vor dem Fenster
// Jede Aktion liefert true oder einen Hinweistext, warum sie gerade nicht geht
export const ACTIONS = {
  Geld: { cr3: ['+ 1.000', g => (g.s.credits += 1e3, true)], cr6: ['+ 1 Mio.', g => (g.s.credits += 1e6, true)], cr0: ['Auf 0', g => (g.s.credits = 0, true)] },
  Level: { lm: ['− 1', g => (setLevel(g, g.s.level - 1), true)], lp: ['+ 1', g => (setLevel(g, g.s.level + 1), true)], lx: ['Maximum', g => (setLevel(g, 99), true)] },
  Quest: { qd: ['Aktuelle abschließen', g => g.checkQuest(true)], qb: ['Eine zurück', g => (g.s.quest = Math.max(0, g.s.quest - 1), true)] },
  Fortschritt: { chrom: ['5 Chrom', g => { g.s.chrome += 5; return true; }], dive: ['Tauchgänge auffüllen', g => { const q = g.diveSync(); q.n = 3; g.s.level = Math.max(2, g.s.level); g.s.stats.harvests = Math.max(10, g.s.stats.harvests); return true; }], msg: ['Nächste Nachricht', g => { g.s.chatAt = 0; for (const k in g.s.chat) if (g.s.chat[k].p === 'rest') g.s.chat[k].at = 0; return true; }], ghost: ['Datengeist rufen', g => g.ghostOn ? 'Es spukt schon einer.' : g.callGhost()], gold: ['Goldener Geist', g => g.ghostOn ? 'Es spukt schon einer.' : g.callGhost(true)], cour: ['Kurierdrohne rufen', g => g.courierOn ? 'Sie fliegt schon.' : g.callCourier()], strm: ['Datensturm', g => g.startStorm()], duel: ['Endgegner bereit', g => { g.s.level = Math.max(3, g.s.level); g.s.stats.harvests = Math.max(10, g.s.stats.harvests || 0); g.s.bossAt = 0; g.s.bossCall = -1; return true; }], spr: ['Racks besprühen', g => { const L = g.s.ents.filter(e => e.kind === 'rack'); for (const e of L) { const [q] = g.sprayPicks(); e.art = { k: q.k, p: q.p, r: 'A' }; } return L.length ? true : 'Es steht noch kein Rack.'; }], crt: ['+ 3 Beutekisten', g => (g.give('crate', 3), true)], core: ['+ 25 Kerne', g => (g.addCores(25), true)], skl: ['Können + 5', g => { for (const k in SKILLS) for (let i = 0; i < 5; i++) g.train(k, g.skillNeed(k)); return true; }], drn: ['Alle Drohnen', g => { for (const k of ['bee', 'medic', 'claw']) g.s.drone[k] = 5; return true; }] },
  Stadt: { blitz: ['Blitz', view('blitz')], wal: ['Hologramm-Wal', view('whale')], bahn: ['Schwebebahn', view('train')] },
  Störungen: { fault: ['Kurzschluss', hit((g, d) => g.fault(d, 'Ein Server hat einen Kurzschluss.'))], hack: ['Virus', hit((g, d) => { d.hack = 25; g.emit('alert', { t: 'Einbruch im Netz! Ein Server ist infiziert.', bad: 1 }); })], heat: ['Racks überhitzen', hit(g => { for (const e of g.s.ents) if (e.kind === 'rack') e.temp = 110; })], trip: ['Strom überlastet', needGen((g, L) => { const e = any(L); e.trip = true; g.emit('alert', { t: `${info(e.item).name} überlastet und abgeschaltet.`, bad: 1 }); })], dry: ['Strom fast leer', needGen((g, L) => { for (const e of L) if (info(e.item).care) { e.charge = .16; e.warn = 0; } })], fix: ['Alles reparieren', g => { for (const e of g.s.ents) { e.trip = false; if (e.kind === 'gen') { e.charge = 1; e.warn = 0; } if (e.kind === 'rack') e.temp = 30; } for (const { d } of g.dev.values()) { d.fault = d.trip = false; d.hack = 0; } g.update(0); return true; }] },
  Aufträge: { offers: ['Neue Angebote', g => (g.rollOffers(), g.emit('jobs'), true)], done: ['Laufenden abschließen', g => { const j = g.s.jobs[0]; if (!j) return 'Es läuft gerade kein Auftrag.'; g.finish(j); if (j.type === 'sort' && g.s.inv.shards) g.take('shards'); g.emit('jobs'); return true; }], buf: ['Puffer füllen', g => { for (const d of servers(g)) d.buf = g.bufCap(d); return servers(g).length ? true : 'Es gibt noch keinen Server.'; }] },
  Ausbau: { upl: ['Uplink + 1', g => free(g, 'uplink', UPLINK)], room: ['Raum + 1', g => free(g, 'room', ROOMS)], imp: ['Alle Implantate', g => { for (const k in UPGRADES) g.s.up[k] = UPGRADES[k].max; g.update(0); return true; }], mess: ['Müll wegräumen', g => (g.s.mess = [], g.rebuild(), g.emit('mess'), true)] },
  Gepäck: { all: ['Von allem 5', g => { for (const k in ITEMS) if (k !== 'shards' && ITEMS[k].cat !== 'oc') g.s.inv[k] = (g.s.inv[k] || 0) + 5; g.emit('inv'); return true; }], none: ['Leeren', g => (g.s.inv = {}, g.emit('inv'), true)] },
};
function free(g, which, L) { const s = g.s; if (!L[s[which] + 1]) return 'Schon voll ausgebaut.'; const keep = [s.credits, s.level]; s.credits = 1e12; s.level = 99; g.buyInfra(which); const back = s.credits - 1e12 + L[s[which]].cost; [s.credits, s.level] = keep; s.credits += back; return true; } // Kabelerstattung bleibt
// Wetter bleibt, bis man es wieder ändert. Regler: Name, Beschriftung, Standard, Höchstwert
export const WEATHER = [['wx0', 'auto', 'Wechselt von selbst'], ['wx1', 'regen', 'Regen'], ['wx2', 'gewitter', 'Gewitter'], ['wx5', 'nieseln', 'Nieseln'], ['wx3', 'nebel', 'Nebel'], ['wx4', 'klar', 'Klare Nacht']];
export const LOOKS = [['fog', 'Nebel in der Stadt', 1, 2], ['rain', 'Regenmenge', 1, 2], ['mist', 'Bodennebel im Raum', 0, 1], ['haze', 'Dunst unter den Lampen', 1, 2.5], ['dust', 'Staub in der Luft', 1, 3]];
export const SWITCHES = { rich: 'Geld geht nie aus', power: 'Strom wird nie leer', calm: 'Keine zufälligen Störungen', fps: 'Bilder pro Sekunde anzeigen' };
export function labTick(g) { const o = g.s.lab ||= {}; if (o.rich) g.s.credits = Math.max(g.s.credits, 1e9); if (o.power) for (const e of gens(g)) { e.charge = 1; e.trip = false; e.over = 0; } if (o.calm) g.s.nextEvent = 999; }
export const questList = QUESTS.map((q, i) => [i, q.t]);

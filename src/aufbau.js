// Stellt fertige Räume zusammen: für die Testszenen und für die fremden Rechenzentren bei Notfalleinsätzen.
import { Game, newState, info } from './sim.js';
import { LEVEL_XP } from './data.js';
import { QUESTS } from './quests.js';
import { BAU } from './einsatz.js';
export const wire = (g, a, b, via = []) => { let cur = g.port.get(a).g, pts = [cur], prev; for (const t of [...via, g.port.get(b).g]) { const r = g.routes(prev, cur, t, g.port.get(a).type, a, b)[0]; if (!r) continue; pts.push(...r.pts.slice(1)); prev = pts.at(-2); cur = t; } const r = g.addCable(a, b, pts); if (r.err) throw new Error(`${a} → ${b}: ${r.err}`); };

// Baut einen fertig verkabelten Raum. o: level, room, uplink, quest, kit, pdu, sw, gen[], racks[[cx, cz]], n Server je Rack, cool, chil
export function scene(o) {
  const s = newState(); Object.assign(s, { level: o.level, xp: LEVEL_XP[o.level - 1], room: o.room, uplink: o.uplink, inv: {}, mess: [], credits: 1e12, quest: Math.max(0, QUESTS.findIndex(q => q.id === o.quest)) }); if (o.fremd) s.fremd = o.fremd; const g = new Game(s);
  // Beim Aufbau kommt nur etwas dazu: neue Kabel einzeln einordnen, bewertet wird am Ende einmal alles
  const da = new Set(); g.update = () => {}; g.indexCables = () => { for (const c of s.cables) if (!da.has(c)) { da.add(c); g.indexCable(c); c.q = g.evalPath(c.pts, c.type, c.a, c.b, c); } };
  const put = (k, x, z) => { g.give(k); const e = g.place(k, x, z, 0); if (!e) throw new Error(`Kein Platz für ${k} bei ${x}, ${z}`); return e; }, slot = (e, k, y) => { g.give(k); return g.mount(e, k, y); };
  const G0 = o.gen.map(([k, x]) => { const e = put(k, x, 0); e.charge = 1; return e; }), ch = o.chil ? Array.from({ length: Math.ceil(o.racks.length / 4) }, (_, i) => put(o.chil, 1 + i * 3, o.chilZ || 13)) : []; let out = 0;
  ch.forEach((c, i) => { const p = g.port.get(c.id + ':in').g; wire(g, c.id + ':in', G0[0].id + ':o' + (info(G0[0].item).sockets - 1 - i), [[p[0], 1, p[2]], [2 + i * 2, 1, p[2]], [2 + i * 2, 112 - i * 2, 1]]); });
  o.racks.forEach(([cx, cz], R) => { const e = put(o.rack ? o.rack[R % o.rack.length] : 'rack', cx, cz), x = (cx + 1) * 24, z = cz * 24 + 25, off = 21 + (R >= 6 ? 2 : 0), top = o.trays ? 97 : 89 + R * 2; if (o.trays) for (let q = 0; q <= cz; q++) for (const c of [cx, cx + 1]) if (!g.trays.has(c + ',' + q)) put('tray', c, q);
    const pd = slot(e, o.pdu, 14), sw = slot(e, o.sw, 12); for (let i = 0; i < (R < o.racks.length - (o.leer || 0) ? o.n : 0); i++) { const d = slot(e, o.kit, 10 - i * 2), L = 14 + i; wire(g, d.id + ':p', pd.id + ':o' + (5 - i), [[x - L, 77 + i, z]]); wire(g, d.id + ':n', sw.id + ':o' + (5 - i), [[x + L, 67 + i, z]]);  }
    const q = G0[R % G0.length], port = q.id + ':o' + (G0.length > 1 ? Math.floor(R / G0.length) : out++); wire(g, pd.id + ':in', port, [[x - off, top, z], [x - off, top, 1 + R % 6]]); wire(g, sw.id + ':in', 'UPL:o' + R, [[x + off, top, z], [x + off, top, 1 + R % 6]]);
    if (ch.length) { const c = slot(e, o.cool, 0), p = g.port.get(c.id + ':in').g; wire(g, c.id + ':in', ch[Math.floor(R / 4)].id + ':o' + R % 4, [[x - 19, p[1], z], [x - 19, 1, z]]); } });
  delete g.update; delete g.indexCables; g.indexCables();
  g.s.net.d = Object.fromEntries(o.net.map(([k, l]) => [k, { l: Math.min(10, l), x: .4 }])); g.s.stats.dists = o.net.length; g.update(0); g.s.credits = o.credits; g.s.inv = {}; g.s.stats.cleaned = 9; g.s.tut.jobs = 9; g.s.offers = []; if (o.level > 1) g.s.tix = { L: [], t: 60, was: [] }; g.rollOffers(); return g.s;
}

BAU.scene = scene;

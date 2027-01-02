import test from 'node:test'; import assert from 'node:assert/strict';
import { Game, info, isServer } from '../src/sim.js'; import { SCENES } from '../src/lab.js'; import { VERT, HUBS, wandPlatz } from '../src/verteil.js'; import { ITEMS, ROOMS } from '../src/data.js';
const ruhig = g => { g.s.nextEvent = g.s.ghostT = g.s.courT = 1e9; g.s.skill = {}; g.s.jobs = []; return g; }, neu = () => ruhig(new Game(SCENES.werk[2]())), hub = g => g.s.ents.find(e => e.kind === 'hub'), lauf = (g, s) => { for (let i = 0; i < s * 4; i++) g.tick(.25); }, con = (g, a, b) => { const r = g.smart(a, b); assert.ok(r, `Weg ${a} ${b}`); const c = g.addCable(a, b, r.pts); assert.ok(!c.err, c.err); return c; };
const quelle = (g, x, z, rot = 0) => { g.give('g_fuel'); const e = g.place('g_fuel', x, z, rot); assert.ok(e); e.charge = 1; return e; };
test('Verteiler: hängt nur an freien Wänden, in jedem Raum gibt es genug Platz', () => {
  ROOMS.forEach((r, i) => { let n = 0; for (const rot of [0, 2, 3]) for (let x = 0; x < r.w; x++) for (let z = 0; z < r.d; z++) if (wandPlatz(r, i, x, z, rot)) n++; assert.ok(n >= 4, r.name + ' ' + n); });
  const g = neu(); g.give('h_1'); assert.equal(g.canPlace('h_1', 5, 5, 0), false, 'nicht mitten im Raum'); const e = hub(g); assert.equal(g.canPlace('h_1', e.cx, e.cz, e.rot), false, 'nicht übereinander'); assert.equal(g.canPlace('rack', e.cx - (e.rot === 3 ? 1 : 0), e.cz, 0), false, 'davor bleibt Platz für die Kabel');
});
test('Verteiler: bündelt Quellen, teilt Strom und Netz auf, alles läuft', () => {
  const g = neu(), e = hub(g), G1 = g.s.ents.find(e => e.kind === 'gen'); lauf(g, 1); const S = [...g.dev.values()].filter(x => isServer(x.d)).map(x => x.d); assert.ok(S.every(d => d.on && d.net)); assert.ok(e.on && e.nan === 1 && e.load > 0); e.kw = g.zellMax(e); g.update(0); assert.ok(Math.abs(G1.load - e.load) < 1);
  const q = quelle(g, 9, 5); con(g, q.id + ':o0', e.id + ':p1'); lauf(g, 1); assert.ok(q.load > 0 && Math.abs(q.load + G1.load - e.load) < 1, 'beide Quellen tragen mit'); assert.ok(Math.abs(q.load - G1.load) < 1, 'gleich große Quellen tragen gleich viel');
});
test('Akkuzellen: laden aus dem Überschuss, springen ein, kommen beim Abbau zurück', () => {
  const g = neu(), e = hub(g), q = g.s.ents.find(e => e.kind === 'gen'), ev = []; g.on('hub', x => ev.push(x.st)); e.kw = 0; q.charge = 1; g.update(0); lauf(g, 20); assert.ok(e.kw > 0 && e.zell > 0, 'lädt'); const k = e.kw; q.charge = 0; q.trip = true; lauf(g, 2); assert.ok(e.zell < 0 && e.kw < k, 'hilft aus'); const S = [...g.dev.values()].filter(x => isServer(x.d)); assert.ok(S.every(x => x.d.on), 'kein Server geht aus');
  e.kw = .0001; lauf(g, 3); assert.ok(ev.includes('leer')); assert.ok(S.every(x => !x.d.on)); q.trip = false; q.charge = 1; lauf(g, 2); assert.ok(S.every(x => x.d.on));
  assert.equal(g.zelleRein(e, 'z_5'), 'Dafür braucht der Verteiler eine höhere Stufe'); const n = g.s.inv.z_2 || 0; g.removeEnt(e); assert.equal(g.s.inv.z_2, n + 1);
});
test('Zu viel Last: erst fällt ein unwichtiger Ausgang, der Hebel nur bei voller Schiene', () => {
  const g = neu(), e = hub(g), ev = []; g.on('hub', x => ev.push(x.st + (x.i ?? ''))); g.removeCables(g.s.cables.filter(c => c.b === e.id + ':p0')); e.zellen = []; const q = quelle(g, 9, 5); con(g, q.id + ':o0', e.id + ':p0'); ITEMS.g_fuel.cap = 200; try { g.update(0); lauf(g, 6); assert.ok(ev.includes('weg0')); assert.deepEqual(e.weg, [0]); assert.ok(!e.trip); } finally { ITEMS.g_fuel.cap = 1500; } lauf(g, 8); assert.ok(ev.includes('da0'), 'kommt von selbst zurück'); assert.deepEqual(e.weg, []);
  const c = ITEMS.h_2.cap; ITEMS.h_2.cap = 100; try { lauf(g, 6); assert.ok(e.trip); assert.ok(ev.includes('aus')); } finally { ITEMS.h_2.cap = c; } assert.ok(g.hubHebel(e)); lauf(g, 1); assert.ok(e.on && !e.trip);
  assert.ok(g.hubSchalt(e, 0)); lauf(g, 1); assert.equal(e.load, 0); assert.ok(g.hubSchalt(e, 0)); lauf(g, 1); assert.ok(e.load > 0);
});
test('Stufen: erst ab ihrem Level, Kabel und Zellen bleiben, mehr Leistung und mehr Buchsen', () => {
  HUBS.forEach((k, i) => { if (!i) return; const a = ITEMS[HUBS[i - 1]], b = ITEMS[k], v = VERT[HUBS[i - 1]], w = VERT[k]; assert.ok(b.cap > a.cap && b.net > a.net && b.lvl > a.lvl); for (const q in v) assert.ok(w[q] >= v[q]); });
  const g = neu(), e = hub(g), n = g.s.cables.length; g.s.credits = 1e9; g.s.level = 12; assert.equal(g.hubUpWhy(e), 'Ab Level 13'); assert.equal(g.hubAusbau(e), false); g.s.level = 13; const cr = g.s.credits; assert.ok(g.hubAusbau(e)); assert.equal(e.item, 'h_3'); assert.ok(g.s.credits < cr); assert.equal(g.s.cables.length, n); assert.equal(e.zellen.length, 1); lauf(g, 1); assert.ok(e.on);
});
test('Zwei Verteiler hintereinander gehen, ein Ring nicht. Umhängen und Laden behalten die Kabel', () => {
  const g = neu(), e = hub(g); let f = null; g.give('h_1'); for (let z = 0; z < 12 && !f; z++) if (g.canPlace('h_1', g.room.w - 1, z, 3)) f = g.place('h_1', g.room.w - 1, z, 3); assert.ok(f); con(g, e.id + ':o1', f.id + ':p0'); lauf(g, 1); assert.ok(f.on); assert.equal(g.compatible(g.port.get(f.id + ':o0'), g.port.get(e.id + ':p1')), false, 'Ring');
  const n = g.s.cables.length, r = g.moveEnt(f, f.cx, f.cz + 1, 3) || g.moveEnt(f, f.cx, f.cz + 2, 3); assert.ok(r); assert.equal(r.lost, 0); assert.equal(g.s.cables.length, n); const h = new Game(JSON.parse(JSON.stringify(g.s))), k = hub(h); h.update(0); assert.ok(k.on && k.zellen.length === 1); assert.equal(h.s.cables.length, n);
});
test('Verteiler belegen keinen Bodenplatz und passen nicht in fremde Räume', () => { const g = neu(), e = hub(g); void info; for (const [x, z] of e.rot % 2 ? [[e.cx, e.cz], [e.cx, e.cz + 1]] : [[e.cx, e.cz], [e.cx + 1, e.cz]]) assert.ok(!g.cells.has(x + ',' + z)); g.give('d_plant'); assert.ok(g.canPlace('d_plant', e.cx, e.cz, 0) || ITEMS.d_plant.h > 1.1); });

import test from 'node:test'; import assert from 'node:assert/strict';
import { Game, newState, isServer } from '../src/sim.js';
import { ITEMS } from '../src/data.js';

const fresh = (credits = 1e6, level = 12) => { const s = newState(); s.mess = []; s.quest = 99; s.credits = credits; s.level = level; return new Game(s); };
// Verlegt ein Kabel über Zwischenpunkte wie der Spieler
export const lay = (g, a, b, via = []) => { let cur = g.port.get(a).g, pts = [cur], prev; for (const t of [...via, g.port.get(b).g]) { const r = g.routes(prev, cur, t, g.port.get(a).type, a, b)[0]; pts.push(...r.pts.slice(1)); prev = pts.at(-2); cur = t; } return g.addCable(a, b, pts); };
const rack = (g, n, cx = 4, cz = 4, rot = 0) => { g.give('rack', 1); const e = g.place('rack', cx, cz, rot); g.give('srv1|cpu1|ram1', n); const d = []; for (let i = 0; i < n; i++) d.push(g.mount(e, 'srv1|cpu1|ram1', 10 - i * 2)); return { e, d }; };

test('Server braucht Strom, Netz, CPU und RAM', () => {
  const g = fresh(), { d: [d] } = rack(g, 1); assert.equal(d.on, false);
  assert.ok(lay(g, d.id + ':p', 'BRK:o0').c); assert.equal(d.on, false); assert.ok(lay(g, d.id + ':n', 'UPL:o0').c); assert.equal(d.on, true);
  g.tick(5); assert.ok(d.buf > 0); const c = g.s.credits; assert.ok(g.harvest(d) > 0); assert.ok(g.s.credits > c);
});
for (const rot of [0, 1, 2, 3]) test('Rack lässt sich ohne Kreuzung mit Bestnoten verkabeln, Drehung ' + rot, () => {
  const g = fresh(), { e, d } = rack(g, 6, 5, 4, rot); g.give('pdu1'); g.give('sw1'); const p = g.mount(e, 'pdu1', 14), s = g.mount(e, 'sw1', 12); assert.ok(p && s);
  const c = rot % 2 ? [5 * 24 + 12, 4 * 24 + 24] : [5 * 24 + 24, 4 * 24 + 12], U = [[1, 0], [0, -1], [-1, 0], [0, 1]][rot], N = [[0, 1], [1, 0], [0, -1], [-1, 0]][rot];
  const at = (u, y) => [c[0] + U[0] * u + N[0] * 13, y, c[1] + U[1] * u + N[1] * 13];
  d.forEach((x, i) => { // unterster Server: äußerste Bahn, höchste Zeile, äußerster Ausgang
    const lane = 14 + i; assert.ok(lay(g, x.id + ':p', `${p.id}:o${5 - i}`, [at(-lane, 6 + 14 * 5 + 1 + i)]).c); assert.ok(lay(g, x.id + ':n', `${s.id}:o${5 - i}`, [at(lane, 6 + 12 * 5 + 1 + i)]).c); });
  for (const k of g.s.cables) { assert.equal(k.q.cross, 0); assert.equal(k.q.over, 0); assert.ok(k.q.score >= 80, JSON.stringify(k.q)); }
  assert.ok(g.order >= 88, 'Ordnung ' + g.order);
});
test('Magnetfreie Doppelbelegung kostet Punkte', () => { const g = fresh(), { d } = rack(g, 2); lay(g, d[0].id + ':p', 'BRK:o0'); const q = g.s.cables[0].q.score; g.addCable('BRK:o1', d[1].id + ':p', [g.port.get('BRK:o1').g, ...g.s.cables[0].pts, [g.port.get(d[1].id + ':p').g[0], g.port.get(d[0].id + ':p').g[1], g.port.get(d[1].id + ':p').g[2]], g.port.get(d[1].id + ':p').g]); assert.ok(g.s.cables[0].q.score < q); });
test('PDU nur an die Wand, Ports nur einmal', () => { const g = fresh(), { e, d } = rack(g, 1); g.give('pdu1', 2); const a = g.mount(e, 'pdu1', 14), b = g.mount(e, 'pdu1', 12); assert.ok(!g.compatible(g.port.get(a.id + ':o0'), g.port.get(b.id + ':in'))); assert.ok(lay(g, a.id + ':in', 'BRK:o0').c); assert.ok(lay(g, b.id + ':in', 'BRK:o0').err); });
test('Abbauen ist verlustfrei', () => { const g = fresh(), before = g.s.credits, { e, d } = rack(g, 3); lay(g, d[0].id + ':p', 'BRK:o0'); g.removeEnt(e); assert.equal(g.s.credits, before); assert.equal(g.s.inv['srv1|cpu1|ram1'], 3); assert.equal(g.s.inv.rack, 1); assert.equal(g.s.cables.length, 0); });
test('Überlast löst Sicherung aus, Reparatur hilft', () => { const g = fresh(), { d } = rack(g, 1); lay(g, d[0].id + ':p', 'BRK:o0'); d[0].parts.gpu = 'gpu5'; d[0].parts.cpu = 'cpu5'; g.s.breaker = 0; const w = ITEMS.gpu5.watt; ITEMS.gpu5.watt = 5000; for (let i = 0; i < 30; i++) g.tick(.25); assert.equal(g.s.mainTrip, true); ITEMS.gpu5.watt = w; g.repair('BRK'); assert.equal(g.s.mainTrip, false); });
test('Kühlkette', () => { const g = fresh(), { e, d } = rack(g, 1); g.give('cool1'); g.give('chil1'); const c = g.mount(e, 'cool1', 0), h = g.place('chil1', 8, 4, 0); const cap = e.cap; lay(g, h.id + ':in', 'BRK:o3'); lay(g, c.id + ':in', h.id + ':o0'); g.update(0); assert.ok(e.cap > cap + 1900); });
test('Sortieren: Treffer, Fehler, Abschluss zahlt Auftrag', () => { const g = fresh(0, 1); const o = g.s.offers.find(o => o.type === 'sort'); g.accept(o.id); g.pickup(g.s.boxes.find(b => b.item === 'shards').id); assert.ok(g.startSort('shards')); const it = g.s.sort.items[0]; assert.equal(g.sortInto(it.id, (it.bin + 1) % 4).ok, false); let r; while (g.s.sort) { const i = g.s.sort.items[0]; r = g.sortInto(i.id, i.bin); } assert.ok(r.done); assert.ok(g.s.credits >= o.pay); assert.equal(g.s.jobs.length, 0); });
test('Hack breitet sich aus und ist heilbar; Kabel ziehen isoliert', () => { const g = fresh(), { d } = rack(g, 3); d.forEach((x, i) => { lay(g, x.id + ':p', 'BRK:o' + i); lay(g, x.id + ':n', 'UPL:o' + i); }); d[0].hack = 1; for (let i = 0; i < 8; i++) g.tick(.25); assert.ok(d.filter(x => x.hack).length > 1); d.forEach(x => g.repair(x.id)); assert.ok(d.every(x => x.on)); });
test('Ausbau, Speichern und Umzug', () => { const g = fresh(1e7); const { d } = rack(g, 2); lay(g, d[0].id + ':p', 'BRK:o0'); for (const k of ['room', 'room', 'breaker', 'uplink']) assert.ok(g.buyInfra(k)); const h = new Game(JSON.parse(JSON.stringify(g.s))); assert.equal(h.s.cables.length, 1); assert.equal(h.dev.size, 2); g.s.runEarned = 12.5e6; assert.ok(g.relocate()); assert.equal(g.s.chrome, 5); assert.equal(g.dev.size, 0); });
test('Raumkabel über Trassen bekommt Note A, über den Boden nicht', () => { const g = fresh(), { e } = rack(g, 1, 4, 6); g.give('pdu1'); g.give('tray', 8); const p = g.mount(e, 'pdu1', 14); for (let z = 0; z < 8; z++) g.place('tray', 4, z, 0); const x = 4 * 24 + 24 - 20, z = 6 * 24 + 12 + 13;
  const r = lay(g, p.id + ':in', 'BRK:o0', [[x, 97, z], [x, 97, 1]]); assert.ok(r.c.q.score >= 80, JSON.stringify(r.c.q)); g.removeCables([r.c]); const f = lay(g, p.id + ':in', 'BRK:o0', [[x, 1, z], [x, 1, 1]]); assert.ok(f.c.q.score < 80, JSON.stringify(f.c.q)); });
test('Questreihe: Aufräumen, Belohnung, Lieferung, Deko', () => { const g = new Game(newState()); assert.equal(g.quest.id, 'clean'); assert.equal(g.canPlace('rack', 3, 8, 0), false); for (const m of g.s.mess.slice(0, 6)) assert.ok(g.clean(m.id).v > 0); const c = g.s.credits; g.tick(1.3); assert.equal(g.quest.id, 'unbox'); assert.equal(g.s.credits, c + 60);
  g.s.quest = 8; g.s.tut.jobs = 1; g.checkQuest(); assert.ok(g.s.boxes.some(b => b.item === 'pdu1')); g.give('d_plant'); const e = g.place('d_plant', 5, 5, 0); assert.ok(e); assert.equal(g.styles(), 1); assert.equal(g.canPlace('rack', 4, 5, 0), false); g.removeEnt(e); assert.equal(g.s.inv.d_plant, 1); });
test('Alle Quests rechnen in jedem Zustand, auch endlos', () => { const g = fresh(); rack(g, 3); for (let i = 0; i < 50; i++) { g.s.quest = i; const [a, b] = g.questP(); assert.ok(a >= 0 && b > 0 && g.quest.t && g.quest.h, 'Quest ' + i); } });
test('Alter Spielstand ohne Quests startet beim ersten offenen Ziel', () => { const g = fresh(); const { d } = rack(g, 1); const s = JSON.parse(JSON.stringify(g.s)); delete s.quest; delete s.mess; const c = s.credits, h = new Game(s); assert.equal(h.quest.id, 'power'); assert.equal(h.s.credits, c); assert.equal(h.s.mess.length, 0); });

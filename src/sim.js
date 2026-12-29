// Reine Spiellogik ohne DOM/3D – läuft auch in Node (siehe tests/).
import { MASTER, SECTORS, STARS } from './sectors.js';
import { FANB } from './foto.js';
import { ITEMS, ROOMS, UPLINK, UPGRADES, LEVEL_XP, CLIENTS, PRICE, BUFFER_S, CELL, U, RACK_U, RACK_BASE, RACK_H, TRAY_Y, G, CABLE_COST } from './data.js';
import { questAt, QUESTS } from './quests.js';
import { BRAIN } from './brain.js';
import { LOOKB } from './look.js';
import { GROW, RARE, SPRAYB, BOSSB } from './grow.js';

export const baseId = k => k.split('|')[0];
export const info = k => ITEMS[baseId(k)];
export const isServer = d => d.item.startsWith('srv');
const vkey = (x, y, z) => (z * 128 + y) * 1024 + x;
// Rack-Ausrichtung: u = quer, n = Front-Normale (x,z)
export const DIRS = [{ u: [1, 0], n: [0, 1] }, { u: [0, -1], n: [1, 0] }, { u: [-1, 0], n: [0, -1] }, { u: [0, 1], n: [-1, 0] }];
export const footprint = (cx, cz, rot, one) => one ? [[cx, cz]] : rot % 2 ? [[cx, cz], [cx, cz + 1]] : [[cx, cz], [cx + 1, cz]];
export const centerOf = e => e.kind === 'deko' ? [e.cx * CELL + 12, e.cz * CELL + 12] : e.rot % 2 ? [e.cx * CELL + 12, e.cz * CELL + 24] : [e.cx * CELL + 24, e.cz * CELL + 12];
export const boundsOf = e => { const [x, z] = centerOf(e), D = e.kind === 'deko', a = D ? 11 : e.rot % 2 ? 12 : 24, b = D ? 11 : e.rot % 2 ? 24 : 12;
  return { x0: x - a, x1: x + a, z0: z - b, z1: z + b, y1: e.kind === 'rack' ? RACK_H : info(e.item).h ? Math.round(info(e.item).h / G) : 56 }; };
export const pointOn = (e, u, y, out = 13) => { const [x, z] = centerOf(e), d = DIRS[e.rot]; return [x + d.u[0] * u + d.n[0] * out, y, z + d.u[1] * u + d.n[1] * out]; };
export const PANEL = { UPL: 168 };
const RESERVED = [[0, 0, 4, 1], [5, 0, 8, 1], [0, 3, 2, 8]]; // Kommandozentrale, Uplink, Sortiertisch
export const newLight = () => ({ a: '#ff2f6d', b: '#12dfff', v: 1, fx: 'ruhig' });
const newShare = () => ({ jobs: 0, res: 0, sec: 0 }); // Prozent der Rechenleistung, der Rest geht in den Verkauf

const MESS = [[1, 9], [3, 8], [10, 8], [8, 9], [10, 5], [5, 9], [8, 3], [10, 3], [3, 2]];
const spawnMess = (cells, v) => cells.map(([cx, cz], i) => ({ id: 'm' + v + '_' + i, cx, cz, t: i % 5, a: (i * 2.4) % 6.3, v }));
export function newState(chrome = 0, stats) {
  return { v: 1, credits: 150 + chrome * 60, xp: 0, level: 1, room: 0, uplink: 0, up: {}, inv: { rack: 1, g_hand: 1, srv1: 1, cpu1: 1, ram1: 1 },
    ents: [], cables: [], offers: [], jobs: [], offerT: 0, nextEvent: 150, nextId: 10, sort: null, quest: 0, qv: 2, share: newShare(), light: newLight(), firm: '', mess: spawnMess(MESS, 12), runEarned: 0, chrome,
    tut: { harvested: 0, jobs: 0 }, stats: stats || { earned: 0, harvests: 0, cables: 0, sorted: 0, repairs: 0, time: 0, moves: 0 } };
}

const OC = .08; // Leistung je Taktstufe
// Virus: ein gemeinsamer Zähler für alle Infektionen, damit er nie schneller springt, als man säubern kann
export const VIRUS = { calm: 720, first: 150, step: 120, rest: 90, max: 3, safe: 420 }; // Sekunden Ruhe zwischen zwei Ausbrüchen, bis zum ersten Sprung, zwischen Sprüngen, mindestens Ruhe nach dem Säubern; höchstens so viele zugleich; so lange ist ein gesäuberter Server geschützt
const NEWQ = ['bundle', 'tie', 'rankB', 'rankA', 'rankS', 'melt', 'ghost', 'drone', 'oc', 'crate', 'spray', 'boss', 'mine', 'look', 'route', 'rent', 'foto']; // Quests nach Version 0.99, für alte Spielstände ohne Questkennung
export class Game {
  constructor(state) { this.s = state || newState(); this.listeners = {}; this.rnd = Math.random; this.acc = 0; const s = this.s; s.mess ||= [];
    for (const j of [...s.jobs, ...s.offers]) if (j.type === 'neat') j.text = j.text.replace('Note A oder besser', 'drei Sternen');
    // Alte Spielstände: Lieferkisten ins Gepäck, Sicherungskasten gegen Stromquellen tauschen, Kabel dorthin erstatten
    if (s.boxes) { for (const b of s.boxes) s.inv[b.item] = (s.inv[b.item] || 0) + b.n; delete s.boxes; }
    if (s.breaker !== undefined) { s.cables = s.cables.filter(c => !c.a.startsWith('BRK') || (s.credits += c.cost, false)); for (const k of [['g_fuel'], ['g_fuel', 'g_fuel', 'g_rain'], ['g_burn', 'g_burn', 'g_rain'], ['g_h2', 'g_geo'], ['g_fus', 'g_h2']][s.breaker]) s.inv[k] = (s.inv[k] || 0) + 1; delete s.breaker; delete s.mainTrip; this.migrated = true; }
    if (!s.dq) { if (s.qid === 'drone' && !Object.keys(s.drone || {}).length) s.qid = 'look'; s.dq = 1; } // Drohnen kommen jetzt später dran
    if (s.qid) { const i = QUESTS.findIndex(q => q.id === s.qid); s.quest = i >= 0 ? i : /^e\d+$/.test(s.qid) ? QUESTS.length + +s.qid.slice(1) : s.quest; } else if (s.quest >= 0 && s.qv !== 2) { const seen = s.qv ? NEWQ : ['cmd', ...NEWQ], old = QUESTS.filter(q => !seen.includes(q.id)), q = old[s.quest]; s.quest = q ? QUESTS.indexOf(q) - (!s.qv && q.id === 'deko' ? 1 : 0) : s.quest - old.length + QUESTS.length; } s.qv = 2; this.grow(); s.share ||= newShare(); s.light ||= newLight(); s.firm ||= ''; // neue Quest eingeschoben: Fortschritt mitziehen
    this.rebuild();
    if (s.quest === undefined) { s.quest = 1; while (s.quest < QUESTS.length && this.questP()[0] >= this.questP()[1]) s.quest++; } // alter Spielstand: Erledigtes überspringen
    if (!this.s.offers.length) this.rollOffers(); }
  on(t, f) { (this.listeners[t] ||= []).push(f); }
  emit(t, d) { (this.listeners[t] || []).forEach(f => f(d)); }
  id() { return this.s.nextId++; }
  up(k) { return this.s.up[k] || 0; }
  get room() { return ROOMS[this.s.room]; }

  // ---------- Struktur ----------
  rebuild() { this.tieC = this.smartC = null;
    this.dev = new Map(); this.ent = new Map(); this.messAt = new Map(this.s.mess.map(m => [m.cx + ',' + m.cz, m])); this.cells = new Map(); this.trays = new Set(); this.ports = [];
    const add = (uid, port, type, io, g, n, role) => this.ports.push({ key: uid + ':' + port, uid, port, type, io, g, n, role });
    const panel = (uid, type, count) => { for (let i = 0; i < count; i++) add(uid, 'o' + i, type, 'out', [PANEL[uid] - 11 + (i % 12) * 2, [66, 54, 60][Math.floor(i / 12)], 1], [0, 0, 1], 'main'); };
    panel('UPL', 'net', UPLINK[this.s.uplink].sockets);
    for (const e of this.s.ents) {
      this.ent.set(e.id, e);
      if (e.kind === 'tray') { this.trays.add(e.cx + ',' + e.cz); continue; }
      for (const [x, z] of footprint(e.cx, e.cz, e.rot, e.kind === 'deko')) this.cells.set(x + ',' + z, e); if (e.kind === 'deko') continue;
      const n = [DIRS[e.rot].n[0], 0, DIRS[e.rot].n[1]];
      if (e.kind === 'gen') { const c = info(e.item).sockets; for (let i = 0; i < c; i++) add(e.id, 'o' + i, 'power', 'out', pointOn(e, 1 - c + i * 2, 30), n, 'main'); }
      else if (e.kind === 'chiller') { add(e.id, 'in', 'power', 'in', pointOn(e, -14, 40), n, 'mainonly'); for (let i = 0; i < 4; i++) add(e.id, 'o' + i, 'cool', 'out', pointOn(e, 2 + i * 4, 40), n, 'dist'); }
      else for (const d of e.devs) {
        this.dev.set(d.id, { d, e }); const y = RACK_BASE + d.slot * U, k = info(d.item).kind, P = (u, yy) => pointOn(e, u, y + yy);
        if (isServer(d)) { add(d.id, 'p', 'power', 'in', P(-11, 5), n, 'any'); add(d.id, 'n', 'net', 'in', P(11, 5), n, 'any'); }
        else if (k === 'cooler') add(d.id, 'in', 'cool', 'in', P(-11, 5), n, 'any');
        else { const s = k === 'pdu' ? 1 : -1, t = k === 'pdu' ? 'power' : 'net'; add(d.id, 'in', t, 'in', P(-11 * s, 9), n, 'mainonly'); for (let i = 0; i < 8; i++) add(d.id, 'o' + i, t, 'out', P((-9 + i * 2) * s, 8), n, 'dist'); }
      }
    }
    this.port = new Map(this.ports.map(p => [p.key, p])); this.portAt = new Set(this.ports.map(p => vkey(...p.g)));
    this.cls = new Map();
    this.indexCables(); this.update(0);
  }
  indexCable(c) {
    this.used.set(c.a, c); this.used.set(c.b, c); const { v, e } = this.expand(c.pts);
    for (const p of v) { const k = vkey(...p); let a = this.vmap.get(k); if (!a) this.vmap.set(k, a = new Set()); a.add(c); }
    for (const k of e) { let a = this.emap.get(k); if (!a) this.emap.set(k, a = new Set()); a.add(c); }
  }
  indexCables() { this.strandC = this.tieC = this.smartC = null;
    this.vmap = new Map(); this.emap = new Map(); this.used = new Map();
    for (const c of this.s.cables) this.indexCable(c);
    let sum = 0;
    for (const c of this.s.cables) { c.q = this.evalPath(c.pts, c.type, c.a, c.b, c); sum += c.q.score; }
    this.order = this.s.cables.length ? sum / this.s.cables.length : 0;
  }
  expand(pts) {
    const v = [pts[0]], e = [];
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], ax = a[0] !== b[0] ? 0 : a[1] !== b[1] ? 1 : 2, n = Math.abs(b[ax] - a[ax]), s = Math.sign(b[ax] - a[ax]);
      let c = a.slice();
      for (let k = 0; k < n; k++) { const m = c.slice(); c = c.slice(); c[ax] += s; e.push(vkey(...(s > 0 ? m : c)) * 3 + ax); v.push(c); }
    }
    return { v, e };
  }
  // Was ist an diesem Rasterpunkt? 1=im Objekt, 2=geführt, 4=nur Boden, 8=Trasse, 16=Kabelkanal am Rack (Kabel dürfen sich dort bündeln)
  classify(p) {
    const k = vkey(...p); let r = this.cls.get(k); if (r) return r;
    const [x, y, z] = p, W = this.room.w * CELL, D = this.room.d * CELL; let f = 0, dev = 0;
    if (x <= 1 || z <= 1 || x >= W - 1 || z >= D - 1) f |= 2;
    const seen = new Set();
    for (const [ox, oz] of [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2]]) {
      const e = this.cells.get(Math.floor((x + ox) / CELL) + ',' + Math.floor((z + oz) / CELL)); if (!e || seen.has(e)) continue; seen.add(e);
      const b = boundsOf(e);
      if (y < b.y1 && x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1) f |= 1;
      else if (y <= b.y1 + 1 && x >= b.x0 - 1 && x <= b.x1 + 1 && z >= b.z0 - 1 && z <= b.z1 + 1) {
        f |= 2;
        if (e.kind === 'rack') { const [cx, cz] = centerOf(e), d = DIRS[e.rot], out = (x - cx) * d.n[0] + (z - cz) * d.n[1], u = (x - cx) * d.u[0] + (z - cz) * d.u[1];
          if (out === 13 && (Math.abs(u) > 12 || y > RACK_BASE + RACK_U * U) || y === RACK_H + 1) f |= 16; if (out === 13 && Math.abs(u) <= 12) { const s = Math.floor((y - RACK_BASE) / U), q = e.devs.find(q => s >= q.slot && s < q.slot + info(q.item).u); if (q) dev = q.id; } }
      }
    }
    if (y >= TRAY_Y && y <= TRAY_Y + 2 && this.trays.has(Math.floor(x / CELL) + ',' + Math.floor(z / CELL))) f |= 10;
    if (y <= 1 && !(f & 2)) f |= 4;
    r = { f, dev }; this.cls.set(k, r); return r;
  }
  evalPath(pts, type, aKey, bKey, self) {
    const { v, e } = this.expand(pts); let over = 0, cover = 0, air = 0, floor = 0, inside = 0, par = 0, block = 0, face = 0, join = 0, tray = 0, chan = 0;
    const da = aKey ? +aKey.split(':')[0] : 0, db = bKey ? +bKey.split(':')[0] : 0, overWith = new Set(), own = new Set(), C = v.map(p => this.classify(p)), joint = q => q.f & 24, mates = new Set(), at = [], br = self?.br;
    e.forEach((k, i) => {
      if (own.has(k)) over++; own.add(k); const free = joint(C[i]) && joint(C[i + 1]);
      const o = this.emap.get(k); if (o) for (const c of o) if (c !== self) { if (free) { join++; mates.add(c); } else { over++; overWith.add(c); } }
      const ax = k % 3, base = (k - ax) / 3; let near = false;
      for (const [q, st] of [[0, 1], [1, 1024], [2, 131072]]) if (q !== ax) for (const s of [st, -st]) { const n = this.emap.get((base + s) * 3 + ax); if (n) for (const c of n) if (c !== self && c.type === type) near = true; }
      if (near) par++;
    });
    v.forEach((p, i) => {
      const q = C[i], k = vkey(...p), o = !joint(q) && this.vmap.get(k); if (o) { let hit = false; for (const c of o) if (c !== self && !overWith.has(c) && !c.br?.includes(k)) hit = true; if (hit && !br?.includes(k)) at.push(k); }
      if (i === 0 || i === v.length - 1) return;
      if (this.portAt.has(k)) block++;
      if (q.f & 1) inside++; else if (q.f & 8) tray++; else if (q.f & 4) floor++; else if (!(q.f & 2)) air++; if (q.f & 16) chan++;
      if (q.dev) { if (q.dev !== da && q.dev !== db) cover++; else face++; }
    });
    // Drei Regeln, drei Sterne. Ecken, Länge und Nachbarn kosten nie etwas. Im Kabelkanal und auf der Trasse dürfen Kabel aufeinander liegen: Sie werden ein Strang.
    const cross = at.length, ok = [!cross && !over, air <= 8 && floor <= 48 && inside <= 2, !block && cover <= 2], stars = ok.filter(Boolean).length;
    const n = Math.max(1, e.length), bends = pts.length - 2, score = [10, 40, 70, 100][stars];
    return { score, stars, ok, cross, at, over, block, face, cover, air, floor, inside, bends, par, join, mates: mates.size, chan, tray, len: n * G };
  }
  // Alle rechtwinkligen Wege von a nach b, der sauberste zuerst
  routes(prev, a, b, type, aKey, bKey) {
    const ax = [0, 1, 2].filter(i => a[i] !== b[i]); if (!ax.length) return [];
    const perms = ax.length === 1 ? [ax] : ax.length === 2 ? [ax, [ax[1], ax[0]]] : [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
    return perms.map(o => { const pts = [a]; let c = a; for (const i of o) { c = c.slice(); c[i] = b[i]; pts.push(c); }
      const q = this.evalPath(pts, type, aKey, bKey), back = prev && prev[o[0]] !== a[o[0]] && Math.sign(prev[o[0]] - a[o[0]]) === Math.sign(b[o[0]] - a[o[0]]);
      const bend = prev && prev[o[0]] === a[o[0]] ? 1 : 0;
      return { pts, cost: q.cross * 10 + q.block * 8 + q.over * 4 + q.cover * 2 + q.air * 1.2 + q.inside * 4 + q.floor * .2 + bend + (back ? 60 : 0) + q.face * .1 - q.par * .05 - q.join * .12 }; }).sort((x, y) => x.cost - y.cost);
  }
  static simplify(pts) {
    const o = [];
    for (const p of pts) { const n = o.length; if (n && o[n - 1].every((v, i) => v === p[i])) continue;
      if (n > 1) { const a = o[n - 2], b = o[n - 1]; if ([0, 1, 2].filter(i => a[i] !== b[i] || b[i] !== p[i]).length === 1) { o[n - 1] = p; if (a.every((v, i) => v === p[i])) o.pop(); continue; } }
      o.push(p); }
    return o;
  }
  compatible(p, q) {
    if (!p || !q || p === q || p.type !== q.type || p.io === q.io) return false;
    const i = p.io === 'in' ? p : q, o = p.io === 'in' ? q : p;
    return !this.used.has(p.key) && !this.used.has(q.key) && (i.role !== 'mainonly' || o.role === 'main');
  }
  // Kanalpunkte eines Kabels: für jeden Eck- und Randpunkt, ob er im Kanal oder auf der Trasse liegt und wohin der Strang wächst
  lanePts(pts) {
    const { v } = this.expand(pts), C = v.map(p => this.classify(p)), J = C.map(q => !!(q.f & 24)), out = [], keep = new Set(pts.map(p => p.join())); v.forEach((p, i) => { if (i && i < v.length - 1 && !keep.has(p.join()) && J[i] === J[i - 1] && J[i] === J[i + 1]) return; let n = null; if (J[i]) { n = [0, 1, 0]; if (C[i].f & 16 && p[1] <= RACK_H) for (const e of this.s.ents) if (e.kind === 'rack') { const [cx, cz] = centerOf(e), d = DIRS[e.rot].n; if (Math.abs((p[0] - cx) * d[0] + (p[2] - cz) * d[1] - 13) < .1 && Math.abs((p[0] - cx) * d[1]) + Math.abs((p[2] - cz) * d[0]) < 24.1) n = [d[0], 0, d[1]]; } } out.push({ p, n }); }); return out;
  }
  matesOf(c) { const { v, e } = this.expand(c.pts), out = new Set(); e.forEach((k, i) => { const o = this.emap.get(k); if (o && o.size > 1 && this.classify(v[i]).f & 24) for (const x of o) if (x !== c) out.add(x); }); return out; }
  // Stränge: gerade Stücke, die sich mindestens zwei Kabel teilen
  bundles() {
    const out = []; for (const c of this.s.cables) { const { v, e } = this.expand(c.pts); let run = null; const end = () => { if (run && run.n >= 8) out.push(run); run = null; }; e.forEach((k, i) => { const o = this.emap.get(k), ok = o && o.size > 1 && o.values().next().value === c && this.classify(v[i]).f & 24 && this.classify(v[i + 1]).f & 24, id = ok ? k % 3 + '|' + [...o].map(x => x.id).join() : ''; if (!ok || run && run.id !== id) end(); if (ok) { run ||= { id, a: v[i], n: 0, set: [...o] }; run.b = v[i + 1]; run.n++; } }); end(); } return out;
  }
  // Stränge mit Schlüssel (welche Kabel), bis zur nächsten Änderung gemerkt
  strands() { if (this.strandC) return this.strandC; const M = new Map(); for (const b of this.bundles()) { const k = b.set.map(c => c.id).sort((a, b) => a - b).join('-'), q = M.get(k); if (q) q.runs.push(b); else M.set(k, { k, set: b.set, runs: [b] }); } const T = this.s.ties ||= {}; for (const k in T) if (!M.has(k)) delete T[k]; return this.strandC = [...M.values()]; }
  loose(c) { return this.strands().filter(b => b.set.includes(c) && !this.s.ties[b.k]); }
  tie(c) { const L = this.loose(c); if (!L.length) return null; for (const b of L) this.s.ties[b.k] = 1; this.s.stats.ties = (this.s.stats.ties || 0) + L.length; this.train('cable', L.length); this.tieC = null; this.update(0); this.emit('cables'); return { n: L.length, L }; }
  tied(e) { // festgezurrte Stränge je Rack
    if (!this.tieC) { const own = new Map(); for (const q of this.s.ents) if (q.kind === 'rack') for (const d of q.devs) own.set('' + d.id, q.id); this.tieC = new Map(); for (const b of this.strands()) if (this.s.ties[b.k]) for (const id of new Set(b.set.map(c => own.get(c.b.split(':')[0])).filter(Boolean))) this.tieC.set(id, (this.tieC.get(id) || 0) + 1); } return this.tieC.get(e.id) || 0;
  }
  tieBonus(e) { return Math.min(.06, this.tied(e) * .01); }
  // Richtung und Außenseite einer Kabelbrücke
  bridgeAt(c, k) { const { v } = this.expand(c.pts), i = v.findIndex(p => vkey(...p) === k); if (i < 1 || i >= v.length - 1) return null; const p = v[i], d = p.map((x, a) => x - v[i - 1][a]); if (v[i + 1].some((x, a) => x - p[a] !== d[a])) return null; const N = [[0, 1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]].filter(n => n.every((x, a) => !x || !d[a])), W = this.room.w * CELL, D = this.room.d * CELL; const solid = q => q[0] < 1 || q[1] < 1 || q[2] < 1 || q[0] >= W || q[2] >= D || this.classify(q).f & 1; return { p, d, n: N.find(n => solid(p.map((x, a) => x - n[a])) && !solid(p.map((x, a) => x + n[a]))) || N.find(n => !solid(p.map((x, a) => x + n[a]))) || N[0] }; }
  // Wertung mit Brücken, wie sie beim Verlegen herauskäme
  judge(q) { if (!this.bridgeable(q)) return q; const stars = q.stars + 1; return { ...q, ok: [true, q.ok[1], q.ok[2]], stars, score: [10, 40, 70, 100][stars], bridge: q.cross, cross: 0 }; }
  // Kreuzungen, die Kabelbrücken aus dem Gepäck lösen können
  bridgeable(q) { return q.cross > 0 && !q.over && q.cross <= (this.s.inv.bridge || 0); }
  addCable(kA, kB, pts, color = 0) {
    const p = this.port.get(kA), q = this.port.get(kB); if (!this.compatible(p, q)) return { err: 'Passt nicht zusammen' };
    pts = Game.simplify(pts); if (p.io === 'in') pts = pts.slice().reverse();
    const len = this.expand(pts).e.length * G, cost = Math.max(1, Math.ceil(len * CABLE_COST));
    if (this.s.credits < cost) return { err: 'Zu wenig Credits' };
    this.s.credits -= cost;
    const c = { id: this.id(), type: p.type, color, a: p.io === 'out' ? kA : kB, b: p.io === 'out' ? kB : kA, pts, cost };
    { const q = this.evalPath(pts, p.type, c.a, c.b); if (this.bridgeable(q)) { c.br = q.at; for (const _ of q.at) this.take('bridge'); } }
    this.s.cables.push(c); this.s.stats.cables++; this.indexCables(); this.update(0); let fresh; { const n = this.s.cables.length; fresh = n > this.s.peakC; this.s.peakC = Math.max(n, this.s.peakC); if (c.q.stars === 3) this.s.stats.star3 = (this.s.stats.star3 || 0) + 1; this.train('cable', [0, 1, 2, 4][c.q.stars] * (fresh ? 1 : .15)); }
    if (c.q.stars === 3) this.jobProgress('neat', 1);
    this.emit('cables'); return { c, fresh };
  }
  removeCables(list, quiet) {
    if (!list.length) return; const set = new Set(list); this.s.cables = this.s.cables.filter(c => !set.has(c));
    for (const c of list) { this.s.credits += c.cost; if (c.br) this.give('bridge', c.br.length); }
    this.indexCables(); this.update(0); if (!quiet) this.emit('cables');
  }
  // Kabel-Instinkt: sucht den saubersten Weg über die Kabelkanäle, zu Wand und Trasse
  smart(kA, kB) { const k = kA + '>' + kB + '|' + (this.s.inv.bridge || 0) + '|' + this.s.up.route, M = this.smartC ||= new Map(); if (!M.has(k)) M.set(k, this.smartWay(kA, kB)); return M.get(k); } // gemerkt bis zur nächsten Kabeländerung
  smartWay(kA, kB) {
    const p = this.port.get(kA), q = this.port.get(kB); if (!this.compatible(p, q)) return null; const ends = [p, q].map(p => { const x = this.dev.get(+p.uid); return x ? { p, e: x.e, y0: RACK_BASE + x.d.slot * U } : { p }; }), [A, B] = ends[0].e ? ends : ends.slice().reverse(); if (!A.e) return null;
    const lanes = (E, lv) => { const n = DIRS[E.e.rot], [cx, cz] = centerOf(E.e), u0 = (E.p.g[0] - cx) * n.u[0] + (E.p.g[2] - cz) * n.u[1], out = []; const w = { power: 16, net: 19, cool: 21 }[E.p.type]; for (const sd of [1, -1]) for (const r of E.p.role === 'mainonly' ? [9, 10, 8].map(r => E.y0 + r) : [E.p.g[1], ...[7, 6, 5, 4, 3, 2, 1, 9, 10].map(r => E.y0 + r)]) { if (isServer(this.dev.get(+E.p.uid).d) && (r !== E.p.g[1] || Math.sign(u0) !== sd)) continue; const P = (u, y) => [cx + n.u[0] * u + n.n[0] * 13, y, cz + n.u[1] * u + n.n[1] * 13]; out.push([P(u0, r), P(sd * w, r)]); } return out; };
    const tried = new Set(), best = { cost: 1e9 }, tryPts = pts => { pts = Game.simplify(pts); if (pts.length < 2) return; for (let i = 1; i < pts.length; i++) if ([0, 1, 2].filter(a => pts[i][a] !== pts[i - 1][a]).length > 1) return; const k = pts.join(); if (tried.has(k)) return; tried.add(k); const len = pts.reduce((n, p, i) => i ? n + Math.abs(p[0] - pts[i - 1][0]) + Math.abs(p[1] - pts[i - 1][1]) + Math.abs(p[2] - pts[i - 1][2]) : 0, 0) * G; if ((pts.length - 2) * .6 + len * .4 > best.cost) return; const q = this.evalPath(pts, A.p.type, A.p.key, B.p.key), cost = (3 - q.stars) * 100 + q.cross * 10 + q.over * 6 + q.block * 8 + q.cover * 2 + q.air + q.inside * 3 + q.floor * .3 + (pts[1]?.[1] === A.y0 + 9 && A.p.role === 'dist' || pts.at(-2)?.[1] === B.y0 + 9 && B.p.role === 'dist' ? 4 : 0) + q.bends * .6 + q.len * .5 - q.join * .02; if (cost < best.cost) Object.assign(best, { cost, pts, q }); };
    const seen = [0, 0]; for (const la of lanes(A)) { const a = la[1], head = [A.p.g, ...la];
      if (!B.e) { const sd = la[0][0] + la[0][2] < a[0] + a[2] ? 1 : 0; if (++seen[sd] > 3 && best.q?.stars === 3 || seen[sd] > 5) continue; }
      if (B.e) for (const lb of lanes(B)) { const b = lb[1]; if (a[0] === b[0] && a[2] === b[2]) tryPts([...head, b, lb[0], B.p.g]); else if (a[0] === b[0] || a[2] === b[2]) tryPts([...head, [a[0], RACK_H, a[2]], [b[0], RACK_H, b[2]], b, lb[0], B.p.g]); }
      else for (const y of [RACK_H + 1, TRAY_Y + 1, TRAY_Y + 2, 1]) for (const back of [1, 2, 3]) { const N = DIRS[A.e.rot].n, up = y > RACK_H + 1, t = up ? [a[0] - N[0] * 6, y, a[2] - N[1] * 6] : [a[0], y, a[2]], g = B.p.g, H = up ? [...head, [a[0], RACK_H + 1, a[2]], [t[0], RACK_H + 1, t[2]]] : head; for (const w of [[t[0], y, back], [back, y, t[2]]]) tryPts([...H, t, w, ...(w[2] === back ? [[g[0], y, back], [g[0], g[1], back]] : [[back, y, g[2]], [back, g[1], g[2]]]), g]); for (const o of [[g[0], y, t[2]], [t[0], y, g[2]]]) tryPts([...H, t, o, [g[0], y, g[2]], g]); } }
    if (!best.pts) return null; return { pts: A.p === p ? best.pts : best.pts.slice().reverse(), q: best.q };
  }
  // Reißverschluss: nächster freier Server im Rack für diese Stromleiste oder diesen Switch
  zipNext(d) {
    const x = this.dev.get(d.id), k = info(d.item).kind; if (!x || (k !== 'pdu' && k !== 'switch')) return null; const t = k === 'pdu' ? ':p' : ':n', outs = this.ports.filter(p => p.uid === d.id && p.io === 'out' && !this.used.has(p.key));
    for (const s of x.e.devs.filter(isServer).sort((a, b) => Math.abs(a.slot - d.slot) - Math.abs(b.slot - d.slot))) { if (this.used.has(s.id + t)) continue; let best = null; for (const o of outs) { const r = this.smart(o.key, s.id + t); if (r && (!best || r.q.stars > best.q.stars || r.q.stars === best.q.stars && r.q.len < best.q.len)) best = { ...r, a: o.key, b: s.id + t }; } if (best) return best; } return null;
  }
  // Rack-Rang aus Ordnung und laufenden Servern
  rackRank(e) { const n = e.devs.filter(d => isServer(d) && d.on).length, o = this.rackOrder(e); return n >= 5 && o > 99.5 ? 'S' : n >= 4 && o >= 90 ? 'A' : n >= 2 && o >= 75 ? 'B' : n ? 'C' : ''; }
  checkRanks() {
    const V = { '': 0, C: 0, B: 1, A: 2, S: 3 }; for (const e of this.s.ents) if (e.kind === 'rack') { e.rank = this.rackRank(e); const v = V[e.rank]; if (v > (e.best || 0)) { const pay = Math.round(Math.max(40 * 1.8 ** (this.s.level - 1), (this.gross || 0) * 20) * [0, 1, 2, 5][v]); { const n = [0, 0, 1, 2], c = n[v] - n[e.best || 0]; if (c) this.addCores(c); } e.best = v; this.earn(pay); this.emit('rank', { e, rank: e.rank, v: pay }); } }
  }
  cablesOf(uid) { return this.s.cables.filter(c => c.a.startsWith(uid + ':') || c.b.startsWith(uid + ':')); }

  // ---------- Bauen ----------
  give(k, n = 1) { this.s.inv[k] = (this.s.inv[k] || 0) + n; this.emit('inv'); }
  take(k) { if (!this.s.inv[k]) return false; if (!--this.s.inv[k]) delete this.s.inv[k]; this.emit('inv'); return true; }
  canPlace(k, cx, cz, rot, self = null) { // self: das Stück, das gerade umzieht, steht sich nicht selbst im Weg
    const r = this.room, isTray = baseId(k) === 'tray', cells = isTray ? [[cx, cz]] : footprint(cx, cz, rot, info(k).kind === 'deko');
    return cells.every(([x, z]) => x >= 0 && z >= 0 && x < r.w && z < r.d && (isTray ? !this.trays.has(x + ',' + z)
      : [undefined, self || undefined].includes(this.cells.get(x + ',' + z)) && !this.messAt.has(x + ',' + z) && !RESERVED.some(([a, b, c, d]) => x >= a && x <= c && z >= b && z <= d)));
  }
  place(k, cx, cz, rot) {
    if (!this.s.inv[k] || !this.canPlace(k, cx, cz, rot)) return null; this.take(k);
    const kind = info(k).kind || k, e = { id: this.id(), kind, cx, cz, rot, item: k }; if (kind === 'rack') { e.devs = []; e.temp = 22; if (this.s.arts?.length) e.art = this.s.arts.pop(); } if (kind === 'gen') e.charge = 0;
    this.s.ents.push(e); this.rebuild(); this.emit('ent', e); this.emit('cables'); return e;
  }
  // Aufgestelltes umstellen: Inhalt, Rang, Mieter und Ladung bleiben. Kabel im Rack wandern mit, Leitungen nach außen suchen sich einen neuen Weg.
  moveEnt(e, cx, cz, rot) {
    if (!this.s.ents.includes(e) || !this.canPlace(e.item || e.kind, cx, cz, rot, e)) return null; if (e.cx === cx && e.cz === cz && e.rot === rot) return { lost: 0, same: true };
    const s = this.s, own = new Set([e.id, ...(e.devs || []).map(d => d.id)].map(String)), mine = k => own.has(k.split(':')[0]), ties = { ...s.ties }, [ox, oz] = centerOf(e), D = DIRS[e.rot]; Object.assign(e, { cx, cz, rot }); const [nx, nz] = centerOf(e), N = DIRS[rot];
    const turn = p => { const a = p[0] - ox, b = p[2] - oz, u = a * D.u[0] + b * D.u[1], n = a * D.n[0] + b * D.n[1]; return [nx + u * N.u[0] + n * N.n[0], p[1], nz + u * N.u[1] + n * N.n[1]]; };
    const move = s.cables.filter(c => mine(c.a) || mine(c.b)), out = move.filter(c => !(mine(c.a) && mine(c.b))), order = new Map(s.cables.map((c, i) => [c, i])); let lost = 0;
    for (const c of move) { if (c.br) { this.give('bridge', c.br.length); delete c.br; } if (!out.includes(c)) c.pts = c.pts.map(turn); } s.cables = s.cables.filter(c => !out.includes(c)); this.rebuild();
    for (const c of out) { const A = this.port.get(c.a), B = this.port.get(c.b), pts = this.smart(c.a, c.b)?.pts || this.routes(null, A.g, B.g, c.type, c.a, c.b)[0]?.pts; if (!pts) { s.credits += c.cost; lost++; continue; } c.pts = Game.simplify(pts.map(p => p.slice())); s.cables.push(c); this.indexCable(c); this.smartC = null; }
    s.cables.sort((a, b) => order.get(a) - order.get(b)); this.indexCables(); this.update(0); for (const c of move) if (s.cables.includes(c) && this.bridgeable(c.q)) { c.br = c.q.at; for (const _ of c.br) this.take('bridge'); this.indexCables(); }
    s.ties = ties; this.strandC = this.tieC = null; this.strands(); this.update(0); this.emit('ent', e); this.emit('cables'); return { lost, n: out.length - lost };
  }
  slotFree(e, slot, u) { return slot >= 0 && slot + u <= RACK_U && e.devs.every(d => slot + u <= d.slot || slot >= d.slot + info(d.item).u); }
  mount(e, k, slot) {
    const it = info(k); if (!it.u || !this.s.inv[k] || !this.slotFree(e, slot, it.u)) return null; this.take(k);
    const d = { id: this.id(), item: baseId(k), slot };
    if (isServer(d)) { d.parts = {}; for (const p of k.split('|').slice(1)) d.parts[ITEMS[p].part] = p; d.buf = 0; }
    e.devs.push(d); this.rebuild(); this.emit('ent', e); this.emit('cables'); return d;
  }
  install(d, k) {
    const it = info(k), e = this.dev.get(d.id).e; if (!it.part || !isServer(d)) return { err: 'Passt hier nicht' };
    if (it.tier > info(d.item).max) return { err: `${info(d.item).name} kann nur Teile bis Stufe ${info(d.item).max}` };
    if (d.parts[it.part] === k) return { err: 'Schon eingebaut' }; if (!this.take(k)) return { err: 'Nicht dabei' };
    const old = d.parts[it.part]; if (old) this.give(old); d.parts[it.part] = k; this.update(0); this.emit('ent', e); return { old };
  }
  packed(d) { return isServer(d) ? [d.item, ...['cpu', 'ram', 'gpu', 'oc'].map(p => d.parts[p]).filter(Boolean)].join('|') : d.item; }
  unmount(d, quiet) {
    const { e } = this.dev.get(d.id); this.removeCables(this.cablesOf(d.id), true); this.give(this.packed(d));
    e.devs = e.devs.filter(x => x !== d); if (!quiet) { this.rebuild(); this.emit('ent', e); this.emit('cables'); }
  }
  // Gerät im Rack verschieben oder mit dem am Ziel tauschen. Gleichartige Geräte: Kabel bleiben am Platz. Sonst ziehen sie im selben Rack mit.
  moveDev(d, to, slot) {
    const from = this.dev.get(d.id)?.e, u = info(d.item).u; if (!from || !to?.devs) return null; const o = to.devs.find(q => slot < q.slot + info(q.item).u && q.slot < slot + u); if (o === d) return null;
    if (o ? info(o.item).u !== u : !this.slotFree(to, slot, u)) return null; const kind = q => isServer(q) ? 'srv' : info(q.item).kind, old = d.slot, same = o && kind(o) === kind(d), uid = k => +k.split(':')[0];
    const dy = new Map([[d.id, ((o ? o.slot : slot) - old) * U]]); if (o) dy.set(o.id, (old - o.slot) * U);
    if (same) { const sw = k => uid(k) === d.id ? k.replace(d.id, o.id) : uid(k) === o.id ? k.replace(o.id, d.id) : k; for (const c of this.s.cables) { c.a = sw(c.a); c.b = sw(c.b); } }
    else if (from !== to) this.removeCables(this.s.cables.filter(c => dy.has(uid(c.a)) || dy.has(uid(c.b))), true);
    else this.s.cables = this.s.cables.map(c => { const A = dy.get(uid(c.a)) || 0, B = dy.get(uid(c.b)) || 0; if (!A && !B) return c; let pts = c.pts.map(p => p.slice());
      for (const [end, v] of [[0, A], [1, B]]) { if (!v) continue; if (end) pts.reverse(); const y = pts[0][1], n = pts.findIndex(p => p[1] !== y);
        if (n < 0) { const p = pts[0].slice(); p[1] += v; pts = this.routes(null, p, pts.at(-1), c.type, c.a, c.b)[0].pts.map(p => p.slice()); } else for (let i = 0; i < n; i++) pts[i][1] += v; if (end) pts.reverse(); }
      if (c.br) this.give('bridge', c.br.length); const { br, ...rest } = c; return { ...rest, id: this.id(), pts: Game.simplify(pts) }; });
    from.devs = from.devs.filter(x => x !== d); if (o) { to.devs = to.devs.filter(x => x !== o); d.slot = o.slot; o.slot = old; from.devs.push(o); } else d.slot = slot; to.devs.push(d);
    this.rebuild(); this.emit('ent', from); if (to !== from) this.emit('ent', to); this.emit('cables'); return { swapped: o || null };
  }
  removeEnt(e) { if (e.ten) this.rentOut(e);
    if (e.kind === 'rack') { for (const d of [...e.devs]) this.unmount(d, true); if (e.art) (this.s.arts ||= []).push(e.art); }
    this.removeCables(this.cablesOf(e.id), true); this.give(e.item || e.kind); this.s.ents = this.s.ents.filter(x => x !== e);
    this.rebuild(); this.emit('entgone', e); this.emit('cables');
  }

  // ---------- Simulation ----------
  serverRate(d) { const p = d.parts; if (!p.cpu || !p.ram) return 0; return (ITEMS[p.cpu].val + (p.gpu ? ITEMS[p.gpu].val : 0)) * (1 + ITEMS[p.ram].val) * (info(d.item).boost || 1) * (1 + OC * this.ocLv(d)); }
  serverWatt(d) { return Math.round((info(d.item).watt + Object.values(d.parts).reduce((a, k) => a + ITEMS[k].watt, 0)) * (1 + .05 * this.ocLv(d)) * this.mod('watt')); }
  // Übertakten: je Stufe +8 % Leistung und +5 % Verbrauch, höchstens Stufe 5
  ocLv(d) { return d.parts?.oc ? ITEMS[d.parts.oc].tier : 0; }
  ocCost(d) { const l = this.ocLv(d); return l >= 5 ? null : Math.round((ITEMS[d.item].price + ['cpu', 'ram', 'gpu'].reduce((a, p) => a + (d.parts[p] ? ITEMS[d.parts[p]].price : 0), 0)) * .08 * (l + 1)); }
  canOc(d) { return isServer(d) && d.on && !this.broken(d.id) && this.ocLv(d) < 5; }
  overclock(d, rank, got = 0) { if (!this.canOc(d)) return null; const c = this.ocCost(d); if (this.s.credits < c) return null; const back = Math.round(c * Math.min(.75, { S: .4, A: .2, B: .1, C: 0 }[rank] + got * .04)), s = rank === 'S'; this.s.credits -= c - back; d.parts.oc = 'oc' + (this.ocLv(d) + 1); this.s.stats.ocs = (this.s.stats.ocs || 0) + 1; const core = s ? this.sRank() : 0; this.train('fix', { S: 3, A: 2, B: 1, C: 1 }[rank]); this.update(0); this.emit('ent', this.dev.get(d.id).e); return { l: this.ocLv(d), back, core, s }; }
  rowBonus(e) { // Racks in exakter Reihe, gleiche Ausrichtung
    let n = 0; const [ux, uz] = e.rot % 2 ? [0, 2] : [2, 0];
    for (const s of [1, -1]) for (let i = 1; i < 6; i++) { const q = this.cells.get((e.cx + ux * i * s) + ',' + (e.cz + uz * i * s)); if (q && q.kind === 'rack' && q.rot === e.rot && q.cx === e.cx + ux * i * s && q.cz === e.cz + uz * i * s) n++; else break; }
    return Math.min(5, n) * .03;
  }
  aisle(e) { const n = DIRS[e.rot].n; return footprint(e.cx, e.cz, e.rot).every(([x, z]) => !this.cells.has((x + n[0]) + ',' + (z + n[1])) && !this.cells.has((x + 2 * n[0]) + ',' + (z + 2 * n[1]))); }
  get mult() { return (1 + .6 * this.order / 100) * (1 + .1 * this.up('price')) * (1 + .05 * this.s.chrome) * (1 + this.boostPer * this.droneLv('boost')) * this.brainMult * (1 + LOOKB * this.lookN()) * (1 + FANB * this.fanLv()) * (1 + MASTER * this.mastered()) * (1 + BOSSB * (this.s.boss || 0)) * (this.friend('vesna') ? 1.05 : 1) * this.mod('data'); }
  bufCap(d) { return this.serverRate(d) * (BUFFER_S + 30 * this.up('buf')); }
  src(key) { const c = this.used.get(key); return c ? c.a.split(':')[0] : null; }
  update(dt) {
    const s = this.s, load = new Map(), nets = new Map(); let watt = 0, comp = 0; const racks = s.ents.filter(e => e.kind === 'rack'), chillers = s.ents.filter(e => e.kind === 'chiller');
    const gens = s.ents.filter(e => e.kind === 'gen'), genOf = key => { const e = this.ent.get(+this.src(key)); return e?.kind === 'gen' ? e : null; };
    for (const e of gens) { e.load = 0; e.on = !e.trip && (!info(e.item).care || e.charge > 0); }
    for (const e of chillers) { const q = genOf(e.id + ':in'); e.on = !!q?.on; if (e.on) { watt += info(e.item).watt; q.load += info(e.item).watt; } e.use = 0; }
    for (const e of racks) for (const d of e.devs) { const k = info(d.item).kind;
      if (k === 'pdu') { const q = genOf(d.id + ':in'); d.gen = q?.id; d.on = !d.trip && !!q?.on; d.load = 0; } else if (k === 'switch') { d.on = this.src(d.id + ':in') === 'UPL'; d.load = 0; } }
    for (const e of racks) { e.heat = 0; for (const d of e.devs) if (isServer(d)) {
      const ps = this.src(d.id + ':p'), ns = this.src(d.id + ':n'), pd = ps ? this.dev.get(+ps)?.d : null, gn = pd ? this.ent.get(pd.gen) : genOf(d.id + ':p'), nd = ns && ns !== 'UPL' ? this.dev.get(+ns)?.d : null;
      d.pow = pd ? pd.on : !!gn?.on; d.net = !!ns && (ns === 'UPL' || !!nd?.on);
      d.ready = d.pow && d.net && this.serverRate(d) > 0; d.on = d.ready && !d.fault && !d.hack; d.nd = nd?.id;
      if (d.pow && d.parts.cpu) { const w = this.serverWatt(d); watt += w; e.heat += w * this.mod('heat'); gn.load += w; if (pd) pd.load += w; }
      if (d.on) { const r = this.serverRate(d); comp += r; if (nd) nd.load += r; } } }
    this.watt = watt; this.wattCap = gens.reduce((a, e) => a + (e.on ? info(e.item).cap : 0), 0); this.gens = gens; this.comp = comp; this.compCap = Math.round(UPLINK[s.uplink].c * this.mod('up'));
    const upF = comp > this.compCap ? this.compCap / comp : 1;
    // Kühlung
    let coolCap = 0, heat = 0;
    for (const e of racks) for (const d of e.devs) if (info(d.item).kind === 'cooler') { const c = this.ent.get(+this.src(d.id + ':in')); d.on = !!c?.on; d.ch = d.on ? c.id : 0; if (d.on) c.use += Math.min(info(d.item).cap, e.heat); }
    this.free = this.freeShare(); this.rate = 0; this.hot = 0;
    for (const e of racks) {
      e.rb = { S: .15, A: .08, B: .03 }[e.rank] || 0; e.cap = 600 * (1 + .25 * this.up('fan')) * (this.aisle(e) ? 1.25 : 1); e.row = this.rowBonus(e);
      for (const d of e.devs) if (d.ch) { const c = this.ent.get(d.ch), cc = info(c.item).cap; e.cap += info(d.item).cap * Math.min(1, cc / Math.max(1, c.use)); }
      coolCap += e.cap; heat += e.heat;
      const target = 22 + e.heat / e.cap * 45; e.temp += (target - e.temp) * Math.min(1, dt / 12);
      e.eff = e.temp > 72 ? Math.max(.25, 1 - (e.temp - 72) / 45) : 1; if (e.temp > 72) this.hot++;
      for (const d of e.devs) if (isServer(d)) { d.rate = 0; if (!d.on) continue;
        const nd = d.nd && this.dev.get(d.nd).d, sf = nd && nd.load > info(nd.item).cap ? info(nd.item).cap / nd.load : 1;
        d.rate = this.serverRate(d) * e.eff * upF * sf * (1 + e.row) * (1 + e.rb + (SPRAYB[e.art?.r] || 0) + this.tieBonus(e)) * this.bonus('cable') * this.mod('rate'); this.rate += d.rate; d.buf = Math.max(d.buf, Math.min(this.bufCap(d), d.buf + d.rate * this.free * dt * (this.storm > 0 ? 2 : 1))); }
    }
    this.coolCap = coolCap; this.heat = heat; this.gross = this.rate * PRICE * this.mult; this.income = this.gross * this.free;
    if (!dt) return;
    // Überlast
    for (const e of gens) { const it = info(e.item);
      if (e.on && e.load > it.cap) { e.over = (e.over || 0) + dt; if (e.over > 4) { e.trip = true; e.over = 0; this.emit('alert', { t: `${it.name} überlastet und abgeschaltet. Mehr Strom oder Last verteilen!`, bad: 1 }); } } else e.over = 0;
      if (e.turbo > 0) e.turbo -= dt; else if (it.care && e.on && e.load) { e.charge = Math.max(0, e.charge - dt / (it.dur * (1 + .3 * this.up('tank'))) * Math.max(.25, Math.min(1, e.load / it.cap)));
        if (!e.charge) { e.warn = 2; this.emit('alert', { t: `${it.name} steht still. ${it.care}!`, bad: 1 }); } else if (e.charge < .15 && !e.warn) { e.warn = 1; this.emit('alert', { t: `${it.name} geht zur Neige. Bald ${it.care.toLowerCase().replace('plasma', 'Plasma').replace('zellen', 'Zellen')}.` , bad: 1 }); } } }
    for (const e of racks) for (const d of e.devs) if (info(d.item).kind === 'pdu') { if (d.on && d.load > info(d.item).cap) { d.over = (d.over || 0) + dt; if (d.over > 4) { d.trip = true; d.over = 0; this.emit('alert', { t: 'Eine Stromleiste ist überlastet und abgeschaltet.', bad: 1 }); } } else d.over = 0; }
  }
  tick(dt) {
    const s = this.s; s.stats.time += dt; this.update(dt); if ((this.stT = (this.stT || 0) + dt) > 1) { this.stT = 0; this.checkStickers(); this.checkBounties(); }
    // Störungen
    const all = [...this.dev.values()].filter(x => isServer(x.d) && x.d.on);
    for (const { d, e } of all) if (e.temp > 92 && this.rnd() < dt / 40) this.fault(d, 'Überhitzt: Ein Server glüht!', 'heat');
    if (all.length >= 3 && !this.busy) s.nextEvent -= dt * (1 - this.shield) * this.mod('fault');
    this.work(dt); this.runDrones(dt); this.ghostTick(dt); this.stormTick(dt);
    if (s.nextEvent <= 0 && this.hacked) s.nextEvent = 45; // erst den Virus loswerden, dann kommt die nächste Störung
    if (s.nextEvent <= 0 && all.length) {
      s.nextEvent = (110 + this.rnd() * 90) * (1 + .25 * this.up('ice'));
      const { d } = all[Math.floor(this.rnd() * all.length)];
      if (s.level >= 3 && this.rnd() < .45) { if (s.stats.time >= (s.virOk || 0)) { d.hack = 1; this.emit('alert', { t: 'Einbruch im Netz! Ein Server ist infiziert.', bad: 1 }); } } else this.fault(d, 'Ein Server hat einen Kurzschluss.');
    }
    this.hacked = 0; let src = null;
    for (const { d } of this.dev.values()) if (d.imm && (d.imm -= dt) <= 0) delete d.imm; else if (d.hack) { this.hacked++;
      if (!d.net || d.id === this.busy) continue; // Netzwerkkabel gezogen = isoliert
      const loss = Math.min(s.credits * .002, this.serverRate(d) * PRICE * .5) * dt; s.credits = Math.max(0, s.credits - loss); d.buf *= 1 - .03 * dt;
      if (!src || this.rnd() < .4) src = d; }
    if (!this.hacked) s.virT = VIRUS.first; else if (s.virOk = s.stats.time + VIRUS.calm, src && !this.busy && (s.virT = (s.virT ?? VIRUS.first) - dt) <= 0) { // im Minispiel steht der Zähler
      s.virT = VIRUS.step; const c = this.hacked < VIRUS.max ? [...this.dev.values()].filter(x => isServer(x.d) && x.d.on && !x.d.imm && x.d.nd === src.nd) : []; if (c.length) { c[Math.floor(this.rnd() * c.length)].d.hack = 1; this.emit('alert', { t: 'Der Virus ist auf einen weiteren Server gesprungen!', bad: 1 }); }
    }
    this.faults = [...this.dev.values()].filter(x => x.d.fault || x.d.trip).length + this.gens.filter(e => !e.on).length;
    // Aufträge
    s.offerT -= dt; if (s.offerT <= 0) this.rollOffers();
    for (const j of s.jobs) j.t = Math.max(0, j.t - dt);
    this.acc += dt; if (this.acc > 1) { this.acc = 0; this.checkRackJobs(); this.checkRanks(); for (const e of s.ents) if (e.ten) this.rentCheck(e); } this.rentTick(dt);
    this.questT = (this.questT || 0) + dt; if (this.questT > 1.2) this.checkQuest();
  }
  // ---------- Kommandozentrale: Rechenleistung verteilen ----------
  get dataJobs() { return this.s.jobs.filter(j => j.type === 'harvest'); }
  freeShare() { const h = this.s.share; return Math.max(0, 1 - (h.res + h.sec + (this.dataJobs.length ? h.jobs : 0)) / 100); } // ohne Datenauftrag verkauft der Auftragsanteil mit
  setShare(k, v) { const h = this.s.share, rest = 100 - Object.keys(h).reduce((a, q) => a + (q === k ? 0 : h[q]), 0); h[k] = Math.max(0, Math.min(rest, Math.round(v / 5) * 5)); this.update(0); return h[k]; }
  get shield() { return this.rate ? Math.min(.9, this.s.share.sec * .018) : 0; } // 50 % reichen für 90 % weniger Störungen
  get xpRate() { return (this.gross || 0) * this.s.share.res / 100 * 1.5; } // dreimal so viel Erfahrung wie beim Verkauf
  work(dt) {
    const h = this.s.share; if (this.xpRate) this.gainXp(this.xpRate * dt);
    if (h.jobs && this.rate) { const n = this.rate * h.jobs / 100 * dt; for (const j of this.dataJobs) { j.have += n; if (j.have >= j.need) { this.finish(j); this.emit('jobs'); } } }
    this.histT = (this.histT || 0) - dt; if (this.histT <= 0) { this.histT = 3; (this.hist ||= []).push(this.income || 0); if (this.hist.length > 60) this.hist.shift(); }
  }
  // ---------- Quests, Müll, Stil ----------
  get quest() { const q = questAt(this, this.s.quest); this.s.qid = q.id; return q; }
  questP() { const [a, b] = this.quest.p(this); return [Math.min(a, b), b]; }
  checkQuest(force) {
    const [a, b] = this.questP(); if (a < b && !force) return false; const q = this.quest; this.s.quest++; this.questT = 0; if (q.c) this.earn(q.c);
    for (const k of q.items || []) this.give(k); this.emit('quest', q); if (this.quest.id === 'route' && ![...this.s.offers, ...this.s.jobs].some(j => j.type === 'route')) this.rollOffers(); return true;
  }
  clean(id) {
    const m = this.s.mess.find(m => m.id === id); if (!m) return null; this.s.mess = this.s.mess.filter(x => x !== m); this.messAt.delete(m.cx + ',' + m.cz);
    const st = this.s.stats, v = Math.round(m.v * (.7 + this.rnd() * .8)); st.cleaned = (st.cleaned || 0) + 1; this.earn(v);
    let item = null; if (m.t === 3 || (m.t === 1 && this.rnd() < .5)) this.give(item = m.t === 3 ? 'ram1' : 'cpu1'); this.emit('mess'); return { v, item };
  }
  styles() { return new Set(this.s.ents.filter(e => e.kind === 'deko').map(e => e.item)).size; }
  refill(e, dt) { // Gedrückt halten: Ladung steigt, kostet anteilig (nie mehr, als da ist)
    const it = info(e.item), n = Math.min(1 - e.charge, dt / 2.4); if (!it.care || n <= 0) return false;
    e.charge += n; if (e.charge > .999) e.charge = 1; this.s.credits = Math.max(0, this.s.credits - it.refill * n); if (e.charge > .3) e.warn = 0; return true;
  }
  canCrank(e) { return !!info(e.item).care && !e.trip && e.charge < .95; }
  crank(e, rank) { // Anlasser: voll geladen, guter Rang spart Kosten und gibt Turbo (kein Verbrauch)
    const it = info(e.item), low = e.charge < .6, cost = Math.min(this.s.credits, Math.round((it.refill || 0) * (1 - e.charge) * { S: .5, A: .75, B: 1, C: 1 }[rank])), t = { S: 180, A: 90, B: 30, C: 0 }[rank]; this.s.credits -= cost; e.charge = 1; e.warn = 0; e.turbo = Math.max(e.turbo || 0, t); this.s.stats.cranks = (this.s.stats.cranks || 0) + 1; const s = rank === 'S' && !!low, core = s ? this.sRank() : 0; this.update(0); return { cost, t, core, s };
  }
  fault(d, t, kind = 'short') { d.fault = kind; this.emit('alert', { t, bad: 1 }); }
  repair(uid) {
    const e = this.ent.get(uid); if (e) { e.trip = false; e.over = -30; } else { const { d, e: r } = this.dev.get(uid); if (d.fault === 'heat') r.temp = Math.min(r.temp, 48); if (d.trip) d.over = -30; if (d.hack) { d.imm = VIRUS.safe; this.s.virT = Math.max(this.s.virT || 0, VIRUS.rest); } d.fault = false; d.hack = 0; d.trip = false; } // nach einer Überlastung bleibt etwas Luft zum Umstecken
    this.s.stats.repairs++; this.update(0); this.emit('fixed', uid);
  }
  brokenKind(uid) { if (this.ent.get(uid)?.trip) return 'load'; const d = this.dev.get(uid)?.d; return !d ? null : d.hack ? 'virus' : d.trip ? 'load' : d.fault === 'heat' ? 'heat' : d.fault ? 'short' : null; }
  fixPay(rank, bonus = 0) { return Math.max(18 * 1.75 ** (this.s.level - 1), (this.gross || 0) * 14) * ({ S: 2.4, A: 1.5, B: 1, C: .5 }[rank] + bonus * .6) * this.bonus('fix'); }
  repairAs(uid, rank, bonus) { // mit Minispiel: Lohn nach Rang
    const kind = this.brokenKind(uid); if (kind) this.repair(uid); const v = Math.round(this.fixPay(rank, bonus)), st = this.s.stats; this.earn(v); st.fixS = (st.fixS || 0) + (rank === 'S' ? 1 : 0); const core = rank === 'S' ? this.sRank() : 0; this.train('fix', { S: 4, A: 3, B: 2, C: 1 }[rank]); return { v, kind, core };
  }
  broken(uid) { const e = this.ent.get(uid); if (e) return !!e.trip; const d = this.dev.get(uid)?.d; return !!d && !!(d.fault || d.hack || d.trip); }

  // ---------- Geld ----------
  earn(v) { this.s.credits += v; this.s.runEarned += v; this.s.stats.earned += v; this.gainXp(v * .5); }
  gainXp(v) { this.s.xp += v;
    while (this.s.level < LEVEL_XP.length && this.s.xp >= LEVEL_XP[this.s.level]) { this.s.level++; this.emit('level', { level: this.s.level, items: Object.values(ITEMS).filter(i => i.lvl === this.s.level).map(i => i.name) }); this.rollOffers(); } }
  canHarvest(d) { return isServer(d) && !d.fault && !d.hack && d.buf > 0 && d.buf >= this.serverRate(d) * 3; }
  harvest(d, combo = 0, auto = false) {
    if (!this.canHarvest(d)) return 0; const { e } = this.dev.get(d.id), tb = d.buf, v = tb * PRICE * this.mult * (1 + Math.min(.3, combo * .02)) * this.bonus('data') * (this.s.food > 0 ? 1.25 : 1) * (this.storm > 0 ? 2 : 1) * (!auto && this.br('grip') ? 1.3 : 1); d.buf = 0; if (this.storm > 0) this.stormV += v; if (!auto) this.train('data', 1);
    this.earn(v); this.s.stats.harvests++; this.s.tut.harvested++; this.jobProgress('harvest', tb); return v;
  }
  buy(k, n = 1) {
    const it = ITEMS[k], cost = this.cost(k) * n; if (this.s.level < it.lvl || this.s.credits < cost) return false; this.s.credits -= cost;
    this.give(k, n); return true;
  }
  // Klonen: dasselbe Gerät samt Teilen noch einmal kaufen
  cloneCost(k) { const L = k.split('|'); return { v: L.reduce((a, p) => a + this.cost(p), 0), lvl: Math.max(...L.map(p => ITEMS[p].lvl)) }; }
  clone(k) { const { v, lvl } = this.cloneCost(k); if (info(k).cat === 'rare' || this.s.level < lvl || this.s.credits < v) return false; this.s.credits -= v; this.give(k); return true; }
  scrapTier() { const l = this.s.level; return l >= 10 ? 4 : l >= 8 ? 3 : l >= 5 ? 2 : l >= 3 ? 1 : 0; }
  cost(k) { return Math.round((k === 'scrap' ? [90, 600, 4600, 42000, 350000][this.scrapTier()] : ITEMS[k].price) * this.mod('price')); }
  sellValue(k) { return Math.floor(k.split('|').reduce((a, p) => a + (ITEMS[p].cat === 'job' ? 0 : p === 'scrap' ? this.cost(p) * .5 : ITEMS[p].price), 0) * this.resale); }
  get resale() { return this.friend('ox') ? .7 : .6; }
  sell(k) { const v = this.sellValue(k); if (!v || !this.take(k)) return 0; this.s.credits += v; return v; }
  upCost(k) { const u = UPGRADES[k]; return Math.round(u.cost * u.mul ** this.up(k)); }
  buyUp(k) { const c = this.upCost(k); if (this.up(k) >= UPGRADES[k].max || this.s.credits < c) return false; this.s.credits -= c; this.s.up[k] = this.up(k) + 1; this.update(0); return true; }
  buyInfra(which) {
    const L = { uplink: UPLINK, room: ROOMS }[which], n = L[this.s[which] + 1]; if (!n || this.s.credits < n.cost || (n.lvl && this.s.level < n.lvl)) return false;
    if (which === 'room') { const W = this.room.w * CELL - 1, D = this.room.d * CELL - 1; this.removeCables(this.s.cables.filter(c => c.pts.some(p => p[0] >= W || p[2] >= D)), true); }
    this.s.credits -= n.cost;
    if (which === 'room') { const r = this.room, c = []; for (let i = 0; c.length < 12 && i < 400; i++) { const x = Math.floor(this.rnd() * n.w), z = Math.floor(this.rnd() * n.d); if ((x >= r.w || z >= r.d) && !c.some(q => q[0] === x && q[1] === z)) c.push([x, z]); } this.s.mess.push(...spawnMess(c, n.cost / 60)); }
    this.s[which]++; this.rebuild(); this.emit(which === 'room' ? 'room' : 'panel'); this.emit('cables'); return true;
  }

  // ---------- Aufträge ----------
  rollOffers() {
    const s = this.s, R = Math.max(110 * 1.9 ** (s.level - 1), (this.gross || 0) * 60) * this.mod('job'), pick = a => a[Math.floor(this.rnd() * a.length)], servers = [...this.dev.values()].filter(x => isServer(x.d)).length;
    const kinds = ['sort', ...(servers ? ['harvest'] : []), ...(servers > 1 ? ['neat'] : []), ...(servers > 2 ? ['rack'] : []), ...(s.level > 1 ? ['route'] : [])], fresh = s.level > 1 && !s.stats.routes && !s.jobs.some(j => j.type === 'route');
    s.offerT = 240; s.offers = Array.from({ length: 3 }, (_, i) => {
      const type = i === 0 ? 'sort' : i === 1 && fresh ? 'route' : pick(kinds), o = { id: this.id(), type, client: pick(CLIENTS), have: 0, t: 300 };
      if (type === 'sort') Object.assign(o, { need: 1, pay: R * .8, text: 'Kiste mit Datensplittern nach Farben sortieren', t: 180 });
      if (type === 'harvest') { const need = Math.max(200, Math.ceil(this.rate * 130 / 50) * 50); Object.assign(o, { need, pay: Math.max(R * .7, need * PRICE * .7), text: `${need.toLocaleString('de-DE')} TB Daten ernten und liefern` }); }
      if (type === 'route') Object.assign(o, { need: 1, pay: R * .85, text: 'Netz knacken: Leitungen drehen, bis jede Lampe Strom hat', t: 240 });
      if (type === 'neat') { const need = 2 + Math.floor(this.rnd() * 3); Object.assign(o, { need, pay: R * (.4 + need * .12), text: `${need} Kabel mit drei Sternen verlegen` }); }
      if (type === 'rack') { const need = Math.min(6, 2 + Math.floor(s.level / 2)); Object.assign(o, { need: 1, n: need, q: 80, pay: R * 1.6, text: `Ein Rack mit ${need} laufenden Servern und mindestens 80 % Ordnung`, t: 480 }); }
      o.pay = Math.round(o.pay); return o; });
    this.emit('jobs');
  }
  accept(id) {
    const o = this.s.offers.find(o => o.id === id); if (!o || this.s.jobs.length >= this.jobMax) return false;
    this.s.offers = this.s.offers.filter(x => x !== o); this.s.jobs.push(o); if (o.type === 'sort') this.give('shards');
    if (!this.s.offers.length) this.s.offerT = Math.min(this.s.offerT, 20); this.checkRackJobs(); this.emit('jobs'); return true;
  }
  jobProgress(type, n) { for (const j of [...this.s.jobs]) if (j.type === type) { j.have += n; if (j.have >= j.need) this.finish(j); if (type === 'sort') break; } this.emit('jobs'); }
  rackOrder(e) { const ids = new Set(e.devs.map(d => '' + d.id)), c = this.s.cables.filter(c => ids.has(c.b.split(':')[0])); return c.length ? c.reduce((a, c) => a + c.q.score, 0) / c.length : 0; }
  checkRackJobs() { for (const j of [...this.s.jobs]) if (j.type === 'rack' && this.s.ents.some(e => e.kind === 'rack' && e.devs.filter(d => isServer(d) && d.on).length >= j.n && this.rackOrder(e) >= j.q)) { this.finish(j); this.emit('jobs'); } }
  finish(j) { this.s.stats.jobs = (this.s.stats.jobs || 0) + 1; const fast = j.t > 0, v = Math.round(j.pay * (fast ? 1.5 : 1) * (1 + .03 * this.styles()) * (1 + .04 * this.loyal(j.client)) * this.bonus('job')); { const a = this.loyal(j.client); this.s.rep[j.client] = (this.s.rep[j.client] || 0) + 1; if (this.loyal(j.client) > a) this.emit('loyal', { c: j.client, n: a + 1 }); } this.train('job', 1); this.s.jobs = this.s.jobs.filter(x => x !== j); this.s.tut.jobs++; this.earn(v); this.emit('jobdone', { j, v, fast }); if (!this.s.offers.length) this.rollOffers(); return v; }

  // ---------- Sortiertisch ----------
  startSort(k) {
    if (this.s.sort || !this.take(k)) return false; const T = this.scrapTier() + 1, r = this.rnd, items = [];
    for (let i = 0; i < (k === 'scrap' ? 10 : 12); i++) {
      let bin, item = null;
      if (k === 'scrap') { const x = r(); bin = i < 5 ? 3 : x < .4 ? 0 : x < .84 ? 1 : 2; if (bin < 3) { const t = r() < .7 ? T : Math.max(1, T - 1); item = ['cpu', 'ram', 'gpu'][bin] + t; } } else bin = Math.floor(r() * 4);
      const row = i % 6, col = Math.floor(i / 6); // verstreut, aber nie übereinander
      items.push({ id: this.id(), bin, item, z: -.85 + row * .33 + (r() - .5) * .14, x: col * .2 + (r() - .5) * .06, a: r() * 6.3 });
    }
    for (let i = items.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)), a = items[i], b = items[j]; [a.bin, b.bin] = [b.bin, a.bin]; [a.item, b.item] = [b.item, a.item]; }
    items[Math.floor(r() * items.length)].lucky = true; // ein Glücksteil je Kiste
    this.s.sort = { kind: k, items, combo: 0, best: 0, miss: 0, box: 3, n: items.length, time: 0 }; this.emit('sort'); return true;
  }
  crack() { const S = this.s.sort; if (!S?.box) return 0; if (!--S.box) this.emit('sort'); return S.box; } // drei Schläge, dann ist die Kiste offen
  sortPar(S) { return (S.n || 12) * 2.6; } // Sekunden für Rang S
  sortInto(id, bin, time = 1e9) {
    const S = this.s.sort, it = S?.items.find(i => i.id === id); if (!it) return null;
    if (it.bin !== bin) { S.combo = 0; S.miss++; return { ok: false }; }
    S.combo++; S.best = Math.max(S.best, S.combo); S.items = S.items.filter(i => i !== it); this.s.stats.sorted++;
    const f = (1 + .25 * this.up('sort')) * this.bonus('sort'); let v = 0; if (time < 1e9) this.train('sort', 1);
    if (it.item) this.give(it.item); else { v = (S.kind === 'scrap' ? this.cost('scrap') * .05 : 3 * 1.6 ** (this.s.level - 1)) * f * (1 + Math.min(1, S.combo * .08)); this.earn(v); }
    if (it.lucky) { const x = (S.kind === 'scrap' ? this.cost('scrap') * .05 : 3 * 1.6 ** (this.s.level - 1)) * f * 3; this.earn(x); v += x; }
    let done = null; if (!S.items.length) { this.s.sort = null; done = { perfect: S.miss === 0, rank: S.miss ? (S.miss < 3 ? 'B' : 'C') : time <= this.sortPar(S) ? 'S' : 'A' }; if (done.rank === 'S') done.core = this.sRank(); if (done.perfect) { done.bonus = (S.kind === 'scrap' ? this.cost('scrap') * .2 : 20 * 1.6 ** (this.s.level - 1)) * f * (done.rank === 'S' ? 2 : 1); this.earn(done.bonus); } if (S.kind === 'shards') this.jobProgress('sort', 1); else this.s.stats.scrap = (this.s.stats.scrap || 0) + 1; this.emit('sort'); }
    return { ok: true, v, combo: S.combo, done, item: it.item, lucky: it.lucky };
  }

  // ---------- Neustart ----------
  chromeGain() { return Math.floor(Math.sqrt(this.s.runEarned / 500000)); }
  canMove() { return this.s.level >= 8 && this.chromeGain() > 0; }
  relocate(to = 's7') { if (!this.canMove() || !SECTORS[to]) return false; const st = this.s.stats; st.moves++; { const { light, firm } = this.s; const { cores, skill, drone, rep, stick, hi, hunt, pity, fun, gal, boss, bossAt, chat, dive, brain, spent, look, fans, foto, seen, tenLv, sector = 's7' } = this.s, crate = this.s.inv.crate || 0, done = { ...this.s.done, [sector]: Math.min(STARS, (this.s.done?.[sector] || 0) + 1) }, rare = RARE.filter(k => this.s.inv[k] || this.s.ents.some(e => e.item === k)); this.s = Object.assign(newState(this.s.chrome + this.chromeGain(), st), { light, firm, cores, skill, drone, rep, stick, hi, hunt, pity, fun, gal, boss, bossAt, chat, dive, brain, spent, look, fans, foto, seen, tenLv, done, sector: to }); Object.assign(this.s.light, { a: SECTORS[to].a, b: SECTORS[to].b }); this.storm = 0; for (const k of rare) this.s.inv[k] = 1; if (crate) this.s.inv.crate = crate; this.grow(); this.moveIn(); this.ghostOn = false; } this.s.quest = QUESTS.findIndex(q => q.id === 'four'); this.s.mess = this.s.mess.slice(0, 5); this.rebuild(); this.rollOffers(); return true; }
}
Object.assign(Game.prototype, GROW); Object.defineProperties(Game.prototype, Object.getOwnPropertyDescriptors(BRAIN)); // Letzteres mit Rechenwerten

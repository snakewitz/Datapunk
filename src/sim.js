// Reine Spiellogik ohne DOM/3D – läuft auch in Node (siehe tests/).
import { FUNKPLATZ } from './funkplatz.js';
import { MASTER, SECTORS, STARS } from './sectors.js';
import { ITEMS, ROOMS, UPLINK, SLOTS, SCRAP, ortOf, lvOf, CLIENTS, CELL, U, RACK_U, RACK_BASE, RACK_H, TRAY_Y, G, CABLE_COST } from './data.js';
import { questAt, QUESTS, GOAL, questFrom } from './quests.js';
import { NETWORK } from './network.js';
import { BRAIN } from './brain.js';
import { PLACE, HOMEB } from './places.js';
import { LEGEND, LEGS } from './legends.js';
import { MEGAS, MEGAB } from './mega.js';
import { FINDER } from './finds.js';
import { CITYLIFE } from './citylife.js';
import { GROW, RARE, BOSSB } from './grow.js'; import { LAGER } from './lagerregeln.js';
import { KOENNEN } from './koennen.js';
import { TICKETS } from './ticket.js';
import { PROBE } from './probe.js';
import { WEGE } from './wege.js';
import { RENNEN } from './rennen.js';
import { HAUS, HAUBE, DROSSEL } from './haus.js'; import { TEAM } from './team.js';
import { ARCHIV } from './archiv.js';
import { WASSER, KELLER } from './wasser.js';
import { GAST } from './abend.js';
import { WAERME } from './waerme.js';
import { BAUPLAN } from './bauplan.js';
import { WACHE } from './wache.js';
import { BLITZ } from './blitz.js';
import { NOTFALL, FREMD } from './einsatz.js';
import { WOLKE, WOLKEN, LUFT, SCHIENE, TAG } from './wolken.js';
import { ORBITAL, ORBIT } from './orbit.js';
import { MONDREGEL } from './mond.js';
import { FINALE } from './finale.js';
import { KUERREGEL } from './kuer.js';
import { VERTEIL, VERT, VU, WV } from './verteil.js';
const TAGL = TAG.lang;
import { FILMREGEL, FILM } from './film.js';
import { uebernahme } from './alt.js';

export const baseId = k => k.split('|')[0];
export const info = k => ITEMS[baseId(k)];
export const isServer = d => d.item.startsWith('srv');
export const DEEP = 2.7, PITCH = .7, TRUNK = 3; // Rasterschritte: Tiefe im Rack-Kanal, Abstand nebeneinander liegender Kabel, Höhe der Kabelwanne an Wand und Sockel
// Bürstendurchführungen am Rack: in jedem Kanal auf drei Höhen, Mitte bei u = ±PORT. Von dort geht es seitlich, hinten oder oben hinaus oder hinter den Geräten hinüber
export const PORTY = [21, 53, 81], PORT = 18, ROWS = [3, 8]; // ROWS: die beiden Reihen im Rangierfeld
const vkey = (x, y, z) => (z * 128 + y) * 1024 + x;
// Rack-Ausrichtung: u = quer, n = Front-Normale (x,z)
export const DIRS = [{ u: [1, 0], n: [0, 1] }, { u: [0, -1], n: [1, 0] }, { u: [-1, 0], n: [0, -1] }, { u: [0, 1], n: [-1, 0] }];
export const footprint = (cx, cz, rot, one) => one ? [[cx, cz]] : rot % 2 ? [[cx, cz], [cx, cz + 1]] : [[cx, cz], [cx + 1, cz]];
export const centerOf = e => e.kind === 'deko' || e.kind === 'gully' ? [e.cx * CELL + 12, e.cz * CELL + 12] : e.rot % 2 ? [e.cx * CELL + 12, e.cz * CELL + 24] : [e.cx * CELL + 24, e.cz * CELL + 12];
export const boundsOf = e => { const [x, z] = centerOf(e), D = e.kind === 'deko', a = D ? 11 : e.rot % 2 ? 12 : 24, b = D ? 11 : e.rot % 2 ? 24 : 12;
  if (e.kind === 'hub') { const n = DIRS[e.rot].n, q = (c, m, h) => m ? [c - 12 * m, c - 12 * m + WV.t * m].sort((a, b) => a - b) : [c - h, c + h], X = q(x, n[0], WV.b), Z = q(z, n[1], WV.b); return { x0: X[0], x1: X[1], z0: Z[0], z1: Z[1], y0: WV.y0, y1: WV.y1 }; } // hängt an der Wand
  return { x0: x - a, x1: x + a, z0: z - b, z1: z + b, y1: e.kind === 'rack' ? RACK_H : info(e.item).h ? Math.round(info(e.item).h / G) : 56 }; };
export const pointOn = (e, u, y, out = 13) => { const [x, z] = centerOf(e), d = DIRS[e.rot]; return [x + d.u[0] * u + d.n[0] * out, y, z + d.u[1] * u + d.n[1] * out]; };
export const PANEL = { UPL: 168 };
const RESERVED = [[0, 0, 4, 1], [5, 0, 8, 1], [0, 3, 2, 8], [0, 1, 0, 2]]; // Kommandozentrale, Uplink, Sortiertisch, Fensterbrett
export const newLight = () => ({ a: '#ff2f6d', b: '#12dfff', v: 1, fx: 'ruhig' });
const newShare = () => ({ jobs: 0, res: 0, sec: 0 }); // Prozent der Rechenleistung, der Rest geht in den Verkauf

export const unterKlappe = (x, z, r) => z === r.d - 1 && x >= 1 && x <= 3; // Felder unter der Lieferklappe bleiben frei
const MESS = [[0, 9], [3, 8], [10, 8], [8, 9], [10, 5], [5, 9], [8, 3], [10, 3], [3, 2]];
const spawnMess = (cells, v) => cells.map(([cx, cz], i) => ({ id: 'm' + v + '_' + i, cx, cz, t: i % 5, a: (i * 2.4) % 6.3, v }));
export function newState(chrome = 0, stats) {
  return { v: 7, credits: 400 + chrome * 60, xp: 0, level: 1, room: 0, uplink: 0, tafel: {}, tat: {}, erst: {}, m: {}, zeit: {}, inv: { rack: 1, g_hand: 1, srv1: 1, cpu1: 1, ram1: 1 },
    pv: 1, ents: [], cables: [], offers: [], jobs: [], offerT: 0, nextEvent: 150, nextId: 10, sort: null, quest: 0, qv: 4, share: newShare(), light: newLight(), firm: '', net: { d: {}, c: {}, pick: [] }, mess: spawnMess(MESS, 35), runEarned: 0, chrome,
    tut: { jobs: 0 }, stats: stats || { earned: 0, cables: 0, sorted: 0, repairs: 0, time: 0, moves: 0 } };
}

const OC = .08; // Leistung je Taktstufe
export const TAKT = [2, 6, 9, 12, 16]; // ab diesen Leveln geht jeweils eine Stufe mehr
// Virus: ein gemeinsamer Zähler für alle Infektionen, damit er nie schneller springt, als man säubern kann
export const VIRUS = { calm: 720, first: 150, step: 120, rest: 90, max: 3, safe: 420 }; // Sekunden Ruhe zwischen zwei Ausbrüchen, bis zum ersten Sprung, zwischen Sprüngen, mindestens Ruhe nach dem Säubern; höchstens so viele zugleich; so lange ist ein gesäuberter Server geschützt
// Überhitzung: ab at Grad, nach wait Sekunden, zwischen zwei Racks gap, nach dem Abkühlen rest Sekunden Ruhe bei höchstens cap Grad
export const HEAT = { at: 92, wait: 25, gap: 120, rest: 900, cap: 84 };
export class Game {
  constructor(state) { this.s = state || newState(); for (const e of this.s.ents || []) if (e.devs?.some(d => d.fault === 'heat')) { e.glow = true; for (const d of e.devs) if (d.fault === 'heat') d.fault = false; } /* früher glühte jeder Server einzeln */ this.listeners = {}; this.rnd = Math.random; this.acc = 0; const s = this.s; s.mess ||= []; this.neu7 = uebernahme(s); if (!s.pv) { s.pv = 1; if (s.room >= 2) s.room = 5; } // aus drei Räumen wurden elf Orte, der Tower steht jetzt an sechster Stelle
    for (const j of [...s.jobs, ...s.offers]) j.text &&= j.text.replace('Note A oder besser', 'drei Sternen').replace('aus Servern unter Schub liefern', 'Rechenleistung liefern');
    // Alte Spielstände: Lieferkisten ins Gepäck, Sicherungskasten gegen Stromquellen tauschen, Kabel dorthin erstatten
    /* Kabel legt man selbst: Kabelkamm, Ein-Griff und Kabelspinne gibt es nicht mehr */ for (const k of ['instinkt', 'griff']) if (s.tafel) delete s.tafel[k]; if (s.drone) delete s.drone.spin;
    delete s.inv.bridge; for (const c of s.cables) delete c.br; if (s.boxes) { for (const b of s.boxes) s.inv[b.item] = (s.inv[b.item] || 0) + b.n; delete s.boxes; }
    if (s.breaker !== undefined) { s.cables = s.cables.filter(c => !c.a.startsWith('BRK') || (s.credits += c.cost, false)); for (const k of [['g_fuel'], ['g_fuel', 'g_fuel', 'g_rain'], ['g_burn', 'g_burn', 'g_rain'], ['g_h2', 'g_geo'], ['g_fus', 'g_h2']][s.breaker]) s.inv[k] = (s.inv[k] || 0) + 1; delete s.breaker; delete s.mainTrip; this.migrated = true; }
    questFrom(s); this.grow(); this.netInit(); this.archInit(); s.share ||= newShare(); s.light ||= newLight(); s.firm ||= ''; // neue Quest eingeschoben: Fortschritt mitziehen
    this.rebuild(); this.settle();
    if (s.quest < 0) { s.quest = GOAL; this.questVor(); } // alter Spielstand: gleich zum passenden großen Ziel, Erledigtes überspringen
    if (!this.s.offers.length) this.rollOffers(); }
  on(t, f) { (this.listeners[t] ||= []).push(f); }
  emit(t, d) { (this.listeners[t] || []).forEach(f => f(d)); }
  id() { return this.s.nextId++; }
  get room() { return this.s.fremd ? FREMD[this.s.fremd.k] : ROOMS[this.s.room]; }

  // ---------- Struktur ----------
  rebuild() { this.hidC = this.smartC = this.wegC = this.rauC = null;
    this.dev = new Map(); this.ent = new Map(); this.messAt = new Map(this.s.mess.map(m => [m.cx + ',' + m.cz, m])); this.cells = new Map(); this.wand = new Map(); this.trays = new Set(); this.gullies = new Set(); this.ports = [];
    const add = (uid, port, type, io, g, n, role) => this.ports.push({ key: uid + ':' + port, uid, port, type, io, g, n, role });
    const panel = (uid, type, count) => { for (let i = 0; i < count; i++) add(uid, 'o' + i, type, 'out', [PANEL[uid] - 11 + (i % 12) * 2, [66, 54, 60][Math.floor(i / 12)], 1], [0, 0, 1], 'main'); };
    panel('UPL', 'net', UPLINK[this.s.uplink].sockets);
    for (const e of this.s.ents) {
      this.ent.set(e.id, e);
      if (e.kind === 'tray' || e.kind === 'gully') { (e.kind === 'tray' ? this.trays : this.gullies).add(e.cx + ',' + e.cz); continue; }
      if (e.kind === 'hub') { const n = [DIRS[e.rot].n[0], 0, DIRS[e.rot].n[1]], V = VERT[e.item], P = (u, i) => pointOn(e, u + i * 2, WV.py, -11); for (const [x, z] of footprint(e.cx, e.cz, e.rot)) this.wand.set(x + ',' + z, e);
        for (let i = 0; i < V.gi; i++) add(e.id, 'p' + i, 'power', 'in', P(VU.gi, i), n, 'mainonly'); for (let i = 0; i < V.go; i++) add(e.id, 'o' + i, 'power', 'out', P(VU.go, i), n, 'main'); for (let i = 0; i < V.no; i++) add(e.id, 'n' + i, 'net', 'out', P(VU.no, i), n, 'main'); for (let i = 0; i < V.ni; i++) add(e.id, 'm' + i, 'net', 'in', P(VU.ni, i), n, 'mainonly'); continue; }
      for (const [x, z] of footprint(e.cx, e.cz, e.rot, e.kind === 'deko')) this.cells.set(x + ',' + z, e); if (e.kind === 'deko') continue;
      const n = [DIRS[e.rot].n[0], 0, DIRS[e.rot].n[1]];
      if (e.kind === 'gen') { const c = info(e.item).sockets; for (let i = 0; i < c; i++) add(e.id, 'o' + i, 'power', 'out', pointOn(e, 1 - c + i * 2, 30), n, 'main'); }
      else if (e.kind === 'chiller') { add(e.id, 'in', 'power', 'in', pointOn(e, -14, 40), n, 'mainonly'); for (let i = 0; i < 4; i++) add(e.id, 'o' + i, 'cool', 'out', pointOn(e, 2 + i * 4, 40), n, 'dist'); }
      else for (const d of e.devs) {
        this.dev.set(d.id, { d, e }); const y = RACK_BASE + d.slot * U, k = info(d.item).kind, P = (u, yy) => pointOn(e, u, y + yy);
        if (isServer(d) || k === 'miet') { add(d.id, 'p', 'power', 'in', P(-11, 5), n, 'any'); add(d.id, 'n', 'net', 'in', P(11, 5), n, 'any'); if (d.parts?.zw) { add(d.id, 'q', 'power', 'in', P(11, 3), n, 'any'); add(d.id, 'm', 'net', 'in', P(-11, 3), n, 'any'); } }
        else if (k === 'cooler') add(d.id, 'in', 'cool', 'in', P(-11, 5), n, 'any');
        else if (k !== 'duct') { const s = k === 'pdu' ? 1 : -1, t = k === 'pdu' ? 'power' : 'net'; add(d.id, 'in', t, 'in', P(-11 * s, 9), n, 'mainonly'); for (let i = 0; i < 8; i++) add(d.id, 'o' + i, t, 'out', P((-9 + i * 2) * s, 8), n, 'dist'); }
      }
    }
    this.port = new Map(this.ports.map(p => [p.key, p])); this.portAt = new Set(this.ports.map(p => vkey(...p.g)));
    this.cls = new Map(); this.bnd = new Map();
    this.legScan(); this.indexCables(); this.update(0);
  }
  indexCable(c) {
    this.used.set(c.a, c); this.used.set(c.b, c); const { v, e } = this.expand(c.pts);
    for (const p of v) { const k = vkey(...p); let a = this.vmap.get(k); if (!a) this.vmap.set(k, a = new Set()); a.add(c); }
    for (const k of e) { let a = this.emap.get(k); if (!a) this.emap.set(k, a = new Set()); a.add(c); }
  }
  indexCables() { this.hidC = this.smartC = this.wegC = this.rauC = null;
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
  // Was ist an diesem Rasterpunkt? 1=im Objekt, 2=geführt, 4=nur Boden, 8=Trasse, 16=Kabelkanal (dort haben mehrere Kabel nebeneinander Platz): am Rack, am Generator, unten an jeder Wand und im Bodenkanal, 64=unsichtbar im Rack, 128=im Rangierfeld
  // z beschreibt den Kanal: n wohin weitere Kabel ausweichen, d wie tief er liegt, low liegt unten auf
  classify(p) {
    const k = vkey(...p); let r = this.cls.get(k); if (r) return r;
    const [x, y, z] = p, W = this.room.w * CELL, D = this.room.d * CELL; let f = 0, dev = 0, zo = null;
    if (x <= 1 || z <= 1 || x >= W - 1 || z >= D - 1) { f |= 2; if (y <= TRUNK) { f |= 16; zo = { n: z <= 1 ? [0, 0, 1] : z >= D - 1 ? [0, 0, -1] : x <= 1 ? [1, 0, 0] : [-1, 0, 0], d: 0, low: 1 }; } }
    const seen = [], ti = Math.floor(x / CELL), tj = Math.floor(z / CELL), gx = x - ti * CELL, gz = z - tj * CELL; // Nachbarfelder nur am Rand prüfen, das spart fast alles
    for (let o = 0; o < 5; o++) {
      const ox = o === 1 ? gx > CELL - 3 ? 1 : 0 : o === 2 ? gx < 2 ? -1 : 0 : 0, oz = o === 3 ? gz > CELL - 3 ? 1 : 0 : o === 4 ? gz < 2 ? -1 : 0 : 0; if (o && !ox && !oz) continue;
      const e = this.cells.get(ti + ox + ',' + (tj + oz)); if (!e || seen.includes(e)) continue; seen.push(e);
      const b = this.bnd.get(e) || (this.bnd.set(e, boundsOf(e)), this.bnd.get(e));
      if (e.kind === 'rack') { const s = this.shaft(e, p); if (s) { f |= 82; zo ||= s; continue; } }
      if (y < b.y1 && x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1) f |= 1;
      else if (y <= b.y1 + 1 && x >= b.x0 - 1 && x <= b.x1 + 1 && z >= b.z0 - 1 && z <= b.z1 + 1) {
        const [cx, cz] = centerOf(e), d = DIRS[e.rot || 0], out = (x - cx) * d.n[0] + (z - cz) * d.n[1], u = (x - cx) * d.u[0] + (z - cz) * d.u[1];
        if (e.kind === 'gen') { // Nur wo wirklich Blech ist: Kabelkamm unter dem Anschlussfeld und rund um den Sockel
          const front = out === 13, comb = front && Math.abs(u) <= info(e.item).sockets + 2; if (y > (comb ? 34 : TRUNK)) continue; f |= 2; if (y > 25) continue; f |= 16; zo ||= { n: front ? [d.n[0], 0, d.n[1]] : out === -13 ? [-d.n[0], 0, -d.n[1]] : [d.u[0] * Math.sign(u), 0, d.u[1] * Math.sign(u)], d: front ? 1.2 : 1, low: y <= TRUNK };
          continue; }
        if (e.kind === 'deko' && y > TRUNK) continue; f |= 2;
        if (e.kind === 'rack') {
          const a = Math.abs(u), q = out === 13 && a <= 13 && this.devAt(e, y), duct = q && info(q.item).kind === 'duct';
          if (out === 13 && (a > 12 || duct || y > RACK_BASE + RACK_U * U)) { f |= 16; const deep = duct || a >= 14 && a <= 22 && y >= 7 && y <= 84; if (deep) f |= duct ? 160 : 32; if (y <= RACK_H) zo = { n: [d.n[0], 0, d.n[1]], d: deep ? DEEP : .18 }; } if (y === RACK_H + 1) f |= 16;
          if (q && !duct && a <= 12) dev = q.id; }
      }
    }
    if (this.wand.size) { const e = this.wand.get(ti + ',' + tj); if (e) { // Wandverteiler: das Gehäuse ist im Weg, darunter führt ein breiter Kabelkamm die Wand hinab
      const [cx, cz] = centerOf(e), d = DIRS[e.rot], out = (x - cx) * d.n[0] + (z - cz) * d.n[1] + 12, a = Math.abs((x - cx) * d.u[0] + (z - cz) * d.u[1]);
      if (y > WV.y0 && y < WV.y1 && a < WV.b && out < WV.t) f |= 1; else if (out === 1 && a <= WV.b && y <= WV.y0) { f |= 18; zo ||= { n: [d.n[0], 0, d.n[1]], d: WV.tief, low: 0 }; } else if (y >= WV.y0 - 1 && y <= WV.y1 + 1 && a <= WV.b + 1 && out <= WV.t + 1) f |= 2; } }
    if (y >= TRAY_Y && y <= TRAY_Y + 2 && this.trays.has(Math.floor(x / CELL) + ',' + Math.floor(z / CELL))) f |= 10;
    if (y <= 1 && !(f & 1) && this.gullies.has(ti + ',' + tj)) { f |= 18; zo ||= { n: [0, 1, 0], d: .1, low: 1 }; }
    if (y <= 1 && !(f & 2)) f |= 4; if (f & 24) zo ||= { n: [0, 1, 0], d: .18 };
    r = { f, dev, z: f & 24 ? zo : null }; this.cls.set(k, r); return r;
  }
  devAt(e, y) { const s = Math.floor((y - RACK_BASE) / U); return e.devs.find(q => s >= q.slot && s < q.slot + info(q.item).u); }
  // Hohlräume im Rack, durch die Kabel laufen dürfen: Kammern hinter den Bürsten, Steigschacht zum Dach, Quergang hinter den Geräten
  shaft(e, [x, y, z]) {
    if (y < PORTY[0] - 2 || y > RACK_H) return null; const [cx, cz] = centerOf(e), d = DIRS[e.rot], a = Math.abs((x - cx) * d.u[0] + (z - cz) * d.u[1]), o = (x - cx) * d.n[0] + (z - cz) * d.n[1]; if (a > 25 || o > 12 || o < -13) return null;
    const w = PORTY.some(q => Math.abs(y - q) <= 2); return (a > 22 ? w && o >= 8 : a >= 14 ? w || o >= 2 && o <= 6 : w && o <= -9 && o >= -12) ? { n: [d.n[0], 0, d.n[1]], d: Math.max(0, o - 13 + DEEP) } : null;
  }
  // Öffnung an genau diesem Punkt: F Bürste im Kanal, S Schlitz an der Seite, B Rückwand, T Dach
  gate(g) {
    for (const e of this.s.ents) { if (e.kind !== 'rack') continue; const [cx, cz] = centerOf(e), d = DIRS[e.rot], u = (g[0] - cx) * d.u[0] + (g[2] - cz) * d.u[1], o = (g[0] - cx) * d.n[0] + (g[2] - cz) * d.n[1], a = Math.abs(u), sd = Math.sign(u), w = PORTY.includes(g[1]);
      const k = a === PORT && o === 13 && w ? 'F' : a === 25 && o === 10 && w ? 'S' : a === PORT && o === -13 && w ? 'B' : a === PORT && o === 4 && g[1] === RACK_H + 1 ? 'T' : null; if (k) return { e, k, sd, w: g[1] }; } return null;
  }
  // Wohin ein Kabel von dieser Öffnung aus kann, samt Weg durchs Rack. Was zugestellt ist, fehlt in der Liste
  passes(g) {
    const o = this.gate(g); if (!o) return []; const { e, k, sd } = o, W = this.room.w * CELL, D = this.room.d * CELL, P = (u, y, q) => pointOn(e, u, y, q), out = [], top = PORTY.at(-1);
    const leg = (t, s, w) => t === 'F' ? [P(PORT * s, w, 13), P(PORT * s, w, 10)] : t === 'S' ? [P(25 * s, w, 10), P(PORT * s, w, 10)] : t === 'B' ? [P(PORT * s, w, -13), P(PORT * s, w, -10)] : [P(PORT * s, RACK_H + 1, 4), P(PORT * s, w, 4)];
    const go = (id, t, s, w0) => { const w = k === 'T' ? w0 ?? top : o.w, a = leg(k, sd, w), b = leg(t, s, w), pts = Game.simplify([...a, ...(s === sd ? [] : [P(PORT * sd, w, -10), P(PORT * s, w, -10)]), ...b.reverse()]); let p = pts;
      if (t === 'S') { const q = pts.at(-1), n = this.cells.get(Math.floor(q[0] / CELL) + ',' + Math.floor(q[2] / CELL)); if (n && n !== e) { if (n.kind !== 'rack' || !this.shaft(n, q)) return; const [cx, cz] = centerOf(n), d = DIRS[n.rot], v = Math.sign((q[0] - cx) * d.u[0] + (q[2] - cz) * d.u[1]); p = Game.simplify([...pts, pointOn(n, PORT * v, w, 10), pointOn(n, PORT * v, w, 13)]); id = 'N'; } }
      const { v } = this.expand(p); if (v.some(q => q[0] < 1 || q[2] < 1 || q[0] >= W || q[2] >= D || this.classify(q).f & 1)) return; out.push({ k: id, pts: p }); };
    if (k !== 'S') go('S', 'S', sd); else go('F', 'F', sd); if (k === 'T') for (const w of PORTY.slice().reverse()) go('F', 'F', sd, w); if (k === 'B') go('F', 'F', sd); if (k !== 'T') go('X', 'F', -sd); if (k !== 'B') go('B', 'B', sd); if (k !== 'T') go('T', 'T', sd);
    return k === 'S' ? out : out.sort((a, b) => 'FSNXBT'.indexOf(a.k) - 'FSNXBT'.indexOf(b.k));
  }
  evalPath(pts, type, aKey, bKey, self) {
    const { v, e } = this.expand(pts); let over = 0, cover = 0, air = 0, floor = 0, inside = 0, par = 0, block = 0, face = 0, join = 0, tray = 0, chan = 0, hid = 0;
    const da = aKey ? +aKey.split(':')[0] : 0, db = bKey ? +bKey.split(':')[0] : 0, overWith = new Set(), own = new Set(), C = v.map(p => this.classify(p)), joint = q => q.f & 24, mates = new Set(), at = [];
    e.forEach((k, i) => {
      if (own.has(k)) over++; own.add(k); const free = joint(C[i]) && joint(C[i + 1]);
      const o = this.emap.get(k); if (o) for (const c of o) if (c !== self) { join++; mates.add(c); if (!free) overWith.add(c); }
      const ax = k % 3, base = (k - ax) / 3; let near = false;
      for (const [q, st] of [[0, 1], [1, 1024], [2, 131072]]) if (q !== ax) for (const s of [st, -st]) { const n = this.emap.get((base + s) * 3 + ax); if (n) for (const c of n) if (c !== self && c.type === type) near = true; }
      if (near) par++;
    });
    v.forEach((p, i) => {
      const q = C[i], k = vkey(...p), o = !joint(q) && this.vmap.get(k); if (o) { let hit = false; for (const c of o) if (c !== self && !overWith.has(c)) hit = true; if (hit) at.push(k); }
      if (i === 0 || i === v.length - 1) return;
      if (this.portAt.has(k)) block++;
      if (q.f & 1) inside++; else if (q.f & 8) tray++; else if (q.f & 4) floor++; else if (!(q.f & 2)) air++; if (q.f & 16) chan++; if (q.f & 192) hid++;
      if (q.dev) { if (q.dev !== da && q.dev !== db) cover++; else face++; }
    });
    // Drei Regeln, drei Sterne. Einmal kreuzen ist erlaubt, das obere Kabel legt sich dort in einen flachen Bogen. Ecken, Länge und Nachbarn kosten nie etwas. Im Kabelkanal und auf der Trasse ist Platz für viele Kabel, sie liegen dort nebeneinander.
    const cross = at.length, ok = [cross < 2 && !over, air <= 8 && floor <= 48 && inside <= 2, !block && cover <= 2], stars = ok.filter(Boolean).length;
    const n = Math.max(1, e.length), bends = pts.length - 2, score = [10, 40, 70, 100][stars];
    return { score, stars, ok, cross, at, over, block, face, cover, air, floor, inside, bends, par, join, mates: mates.size, chan, tray, hid, len: n * G };
  }
  // Alle rechtwinkligen Wege von a nach b, der sauberste zuerst. hug: hängt der beste in der Luft, sucht das Kabel sich Wand, Boden und Kanal
  routes(prev, a, b, type, aKey, bKey, hug) {
    const ax = [0, 1, 2].filter(i => a[i] !== b[i]); if (!ax.length) return [];
    const perms = ax.length === 1 ? [ax] : ax.length === 2 ? [ax, [ax[1], ax[0]]] : [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
    const rate = pts => { const q = this.evalPath(pts, type, aKey, bKey), o = [0, 1, 2].find(i => pts[0][i] !== pts[1][i]), back = prev && prev[o] !== a[o] && Math.sign(prev[o] - a[o]) === Math.sign(pts[1][o] - a[o]), bend = prev && prev[o] === a[o] ? 1 : 0; return { pts, q, cost: q.cross * 10 + q.block * 8 + q.over * 4 + q.cover * 2 + q.air * 1.2 + q.inside * 4 + q.floor * .2 + bend + (back ? 60 : 0) + q.face * .1 - q.par * .05 - q.join * .12 }; };
    const L = perms.map(o => { const pts = [a]; let c = a; for (const i of o) { c = c.slice(); c[i] = b[i]; pts.push(c); } return rate(pts); }).sort((x, y) => x.cost - y.cost);
    if (hug && !L[0].q.ok[1]) { const h = this.hug(a, b, { prev, aKey, bKey }); if (h) { const r = rate(h); if (r.cost < L[0].cost) L.unshift(r); } } return L;
  }
  // Schmiegt sich an: kürzester Weg über alles, woran man ein Kabel befestigen kann. Gesucht wird nur auf den Linien, die dafür taugen. full: weicht auch anderen Kabeln und Geräten aus
  hug(a, b, { prev, aKey, bKey, full } = {}) {
    const W = this.room.w * CELL, D = this.room.d * CELL, X = new Set([1, W - 1]), Y = new Set([1]), Z = new Set([1, D - 1]), da = aKey ? +aKey.split(':')[0] : 0, db = bKey ? +bKey.split(':')[0] : 0;
    const near = (x, z) => x > Math.min(a[0], b[0]) - 60 && x < Math.max(a[0], b[0]) + 60 && z > Math.min(a[2], b[2]) - 60 && z < Math.max(a[2], b[2]) + 60;
    for (const p of [a, b]) for (const o of full ? [0, 1, -1, 2, -2, 3, -3] : [0]) { if (p === b && o) { if (o % 2) { X.add(p[0] + o); Z.add(p[2] + o); } continue; } X.add(p[0] + o); Z.add(p[2] + o); if (Math.abs(o) < 3) Y.add(p[1] + o); }
    for (const e of this.s.ents) { const flat = e.kind === 'tray' || e.kind === 'gully', c = flat ? [e.cx * CELL + 12, e.cz * CELL + 12] : centerOf(e); if (!near(...c)) continue; if (flat) { X.add(c[0]); Z.add(c[1]); if (e.kind === 'tray') Y.add(TRAY_Y + 1); continue; } const q = boundsOf(e); X.add(q.x0 - 1); X.add(q.x1 + 1); Z.add(q.z0 - 1); Z.add(q.z1 + 1); if (e.kind === 'rack') { Y.add(RACK_H + 1); if (!e.devs.some(d => d.id === da || d.id === db)) continue; for (const s of [-PORT, PORT]) for (const o of [10, 4, -10]) { const v = pointOn(e, s, 0, o); X.add(v[0]); Z.add(v[2]); } for (const y of PORTY) Y.add(y); for (const d of e.devs) if (info(d.item).kind === 'duct') for (const r of ROWS) Y.add(RACK_BASE + d.slot * U + r); } }
    const S = (s, m) => [...s].filter(v => v >= 1 && v <= m).sort((p, q) => p - q), L = [S(X, W - 1), S(Y, 118), S(Z, D - 1)], n = L.map(l => l.length), ix = p => p.map((v, i) => L[i].indexOf(v)), A = ix(a), B = ix(b); if (A.concat(B).some(i => i < 0)) return null; const id = (i, ax) => ((i[2] * n[1] + i[1]) * n[0] + i[0]) * 3 + ax, best = new Map(), from = new Map(), heap = [[0, 0, A, 3]], h = i => (Math.abs(L[0][i[0]] - b[0]) + Math.abs(L[1][i[1]] - b[1]) + Math.abs(L[2][i[2]] - b[2])) * .045;
    const end = vkey(...b), seg = new Map(), DK = [1, 1024, 131072], cls = this.cls, q0 = [0, 0, 0], span = (p, ax, s, to) => { let w = 0, k = vkey(p[0], p[1], p[2]); q0[0] = p[0]; q0[1] = p[1]; q0[2] = p[2]; while (q0[ax] !== to) { q0[ax] += s; const k0 = k; k += s * DK[ax]; const q = cls.get(k) || this.classify(q0.slice()), f = q.f; let c = f & 1 ? 30 : f & 24 ? .045 : f & 2 ? .09 : f & 4 ? .5 : 4; if (k !== end) { if (this.portAt.has(k)) c += 40; if (full && !(f & 24) && this.vmap.get(k)?.size && !this.emap.get((s > 0 ? k0 : k) * 3 + ax)?.size) c += 25; } if (q.dev && q.dev !== da && q.dev !== db) c += full ? 8 : 1; w += c; } return w; };
    const push = v => { heap.push(v); let i = heap.length - 1; while (i) { const p = i - 1 >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } }, pop = () => { const t = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { let m = i; for (const c of [i * 2 + 1, i * 2 + 2]) if (c < heap.length && heap[c][0] < heap[m][0]) m = c; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return t; };
    let hit = null; const bx = prev && [0, 1, 2].find(i => prev[i] !== a[i]); while (heap.length) { const [, g, i, ax] = pop(), me = ax > 2 ? -1 : id(i, ax); if (me >= 0 && best.get(me) < g) continue; if (i[0] === B[0] && i[1] === B[1] && i[2] === B[2]) { hit = me; break; }
      for (let k = 0; k < 3; k++) for (const s of [-1, 1]) { const j = i.slice(); j[k] += s; if (j[k] < 0 || j[k] >= n[k]) continue; if (me < 0 && k === bx && Math.sign(prev[k] - a[k]) === s) continue; const sk = id(i, k) * 2 + (s > 0 ? 1 : 0); let w = seg.get(sk); if (w === undefined) { seg.set(sk, w = span([L[0][i[0]], L[1][i[1]], L[2][i[2]]], k, s, L[k][j[k]])); } const c = g + (k === ax || me < 0 ? 0 : 1.2) + w, q = id(j, k); if (c < (best.get(q) ?? 1e9)) { best.set(q, c); from.set(q, me); push([c + h(j), c, j, k]); } } }
    if (hit === null) return null; const out = [b]; for (let q = from.get(hit); q !== undefined; q = from.get(q)) { if (q < 0) { out.push(a); break; } const v = Math.floor(q / 3); out.push([L[0][v % n[0]], L[1][Math.floor(v / n[0]) % n[1]], L[2][Math.floor(v / n[0] / n[1])]]); } const R = Game.simplify(out.reverse()); return R.length > 1 ? R : null;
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
    if (o.uid !== 'UPL' && this.ent.get(+i.uid)?.kind === 'hub' && this.ent.get(+o.uid)?.kind === 'hub' && this.hubRing(+o.uid, +i.uid, p.type)) return false; // kein Kreis aus Verteilern
    return !this.used.has(p.key) && !this.used.has(q.key) && (i.role !== 'mainonly' || o.role === 'main');
  }
  // Wer auf den Rand des Kabelkanals zielt, landet in der Vertiefung
  intoChannel(g) {
    for (const e of this.s.ents) { if (e.kind !== 'rack' && e.kind !== 'gen') continue; const [cx, cz] = centerOf(e), d = DIRS[e.rot], x = g[0] - cx, z = g[2] - cz, u = x * d.u[0] + z * d.u[1], a = Math.abs(u), out = x * d.n[0] + z * d.n[1];
      if (e.kind === 'gen') { if (Math.abs(out) > 13 || a > 25 || g[1] > boundsOf(e).y1 + 1) continue; const c = info(e.item).sockets + 2, o = Math.abs(out) === 13 || a === 25 ? out : 13, t = o === 13 && a <= c + 3 ? Math.sign(u) * Math.min(a, c) - u : 0; return [cx + d.u[0] * (u + t) + d.n[0] * o, o === 13 && a <= c + 3 ? Math.max(1, Math.min(25, g[1])) : 1, cz + d.u[1] * (u + t) + d.n[1] * o]; }
      const sd = Math.sign(u), w = PORTY.find(q => Math.abs(g[1] - q) <= 2); // Bürsten ziehen das Kabel genau in ihre Mitte
      if (w && (out === 13 && a >= 15 && a <= 21 || out === -13 && a >= 13 && a <= 23)) return pointOn(e, PORT * sd, w, out); if (w && a === 25 && out >= 6 && out <= 13) return pointOn(e, 25 * sd, w, 10); if (g[1] === RACK_H + 1 && a >= 14 && a <= 22 && out >= 0 && out <= 8) return pointOn(e, PORT * sd, g[1], 4);
      if (out === 13 && a < 12.6) { const q = this.devAt(e, g[1]); if (q && info(q.item).kind === 'duct') { const y0 = RACK_BASE + q.slot * U; return [g[0], y0 + (g[1] - y0 < 5.5 ? ROWS[0] : ROWS[1]), g[2]]; } }
      if (out !== 13 || a < 12.6 || a > 24) continue; const t = sd * Math.max(14, Math.min(22, a)) - u; return [g[0] + d.u[0] * t, Math.max(7, Math.min(84, g[1])), g[2] + d.u[1] * t]; }
    if (g[1] <= 4 && this.gullies.has(Math.floor(g[0] / CELL) + ',' + Math.floor(g[2] / CELL))) { const x = Math.floor(g[0] / CELL) * CELL + 12, z = Math.floor(g[2] / CELL) * CELL + 12, m = v => Math.max(-3, Math.min(3, v)); return Math.abs(g[0] - x) < Math.abs(g[2] - z) ? [x + m(g[0] - x), 1, g[2]] : [g[0], 1, z + m(g[2] - z)]; }
    const W = this.room.w * CELL, D = this.room.d * CELL; return g[1] <= 6 && (g[0] <= 1 || g[2] <= 1 || g[0] >= W - 1 || g[2] >= D - 1) ? [g[0], 1, g[2]] : g;
  }
  // Gerät, an dem dieser Punkt anliegt
  near(p) { for (const [x, z] of [[13, 0], [-13, 0], [0, 13], [0, -13], [2, 0], [-2, 0], [0, 2], [0, -2]]) { const e = this.cells.get(Math.floor((p[0] + x) / CELL) + ',' + Math.floor((p[2] + z) / CELL)); if (e) { const b = boundsOf(e); if (p[0] >= b.x0 - 1 && p[0] <= b.x1 + 1 && p[2] >= b.z0 - 1 && p[2] <= b.z1 + 1) return e; } } return null; }
  // Kanalpunkte eines Kabels: für jeden Eck- und Randpunkt, ob er im Kanal oder auf der Trasse liegt, wohin weitere Kabel ausweichen (n) und wie tief er liegt (d)
  lanePts(pts) {
    const { v } = this.expand(pts), Z = v.map(p => this.classify(p).z), id = z => z ? z.n.join() + z.d + (z.low || 0) : '', K = Z.map(id), out = [], keep = new Set(pts.map(p => p.join()));
    v.forEach((p, i) => { if (i && i < v.length - 1 && !keep.has(p.join()) && K[i] === K[i - 1] && K[i] === K[i + 1]) return; out.push({ p, n: Z[i]?.n, d: Z[i]?.d, low: Z[i]?.low }); }); return out;
  }
  // Platz a, b im Querschnitt des Kanals. Unten aufliegende Kabel weichen nach oben aus
  laneAt({ p, n, d, low }, a, b) { return n ? p.map((v, x) => n[x] ? v + n[x] * (b * PITCH - d) : low && x === 1 ? 1 + (a + 2) * PITCH : v + a * PITCH) : p; }
  // Nur für die fertig gebauten Testszenen: legt Kabel an, die noch durch die Luft hängen. In einem echten Spielstand verlegt man alles selbst
  tidy(ms = 1200) {
    const s = this.s, t = performance.now(), L = s.cables; let n = 0;
    for (const c of L.filter(c => !c.q.ok[1] && c.tid !== 2).sort((a, b) => b.q.air - a.q.air)) { if (performance.now() - t > ms) return n; c.tid = 2; const A = this.port.get(c.a), B = this.port.get(c.b); if (!A || !B) continue; s.cables = L.filter(q => q !== c); this.indexCables(); const w = this.bestWay(c.a, c.b), p = w && Game.simplify(w.pts.map(v => v.slice())), q = w?.q; if (q && !q.block && !q.over && (q.stars > c.q.stars || q.stars === c.q.stars && (q.ok[1] || q.air < c.q.air - 8))) { c.pts = p; c.q = q; n++; } s.cables = L; this.indexCables(); } return n;
  }
  // Halterungen: jedes gerade Stück bekommt, was ein Profi dort anbringen würde. floor/wall: Lochschiene mit Schellen, body: Schellen am Gerät, hang: Seil zur Decke, stand: Stütze vom Boden, pole: Steigsäule bis zur Decke
  holds(c) {
    const { v } = this.expand(c.pts), W = this.room.w * CELL, D = this.room.d * CELL, out = []; let run = null; const end = () => { if (run && run.n >= 5) out.push(run); run = null; };
    v.forEach((p, i) => { if (!i) return; const q = v[i - 1], ax = p[0] !== q[0] ? 0 : p[1] !== q[1] ? 1 : 2, r = this.classify(p); let k = null, n = null;
      if (!r.z && !(r.f & 1)) { const on = (a, m) => p[a] <= 1 ? 1 : p[a] >= m - 1 ? -1 : 0, x = on(0, W), z = on(2, D); if (z && ax !== 2) { k = 'wall'; n = [0, 0, z]; } else if (x && ax !== 0) { k = 'wall'; n = [x, 0, 0]; } else if (p[1] <= 1) { k = 'floor'; n = [0, 1, 0]; } else if (r.f & 2) { k = 'body'; n = [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0]].find(d => !d[ax] && this.classify(p.map((a, j) => a - d[j] * 2)).f & 1); if (!n) k = null; } else if (ax !== 1) { k = p[1] > 58 ? 'hang' : 'stand'; n = [0, 1, 0]; } else { k = 'pole'; n = [0, 0, 1]; } }
      const id = k ? k + ax + n : ''; if (!k || !run || run.id !== id) { end(); if (k) run = { id, k, out: n, ax, a: q }; } if (run) { run.b = p; run.n = (Math.abs(p[ax] - run.a[ax])); } }); end(); return out;
  }
  matesOf(c) { const { v, e } = this.expand(c.pts), out = new Set(); e.forEach((k, i) => { const o = this.emap.get(k); if (o && o.size > 1 && this.classify(v[i]).f & 24) for (const x of o) if (x !== c) out.add(x); }); return out; }
  // Alle Kabel, die neben diesem Weg liegen: sie rücken beim Verlegen zusammen
  beside(pts, reach = 4) { const { v, e } = this.expand(pts), out = new Set(), ST = [1, 1024, 131072]; for (const p of v) for (const c of this.vmap.get(vkey(...p)) || []) out.add(c); for (const k of e) { const ax = k % 3, b = (k - ax) / 3, [p, q] = [0, 1, 2].filter(a => a !== ax); for (let i = -reach; i <= reach; i++) for (const s of [ST[p], ST[q]]) { const o = this.emap.get((b + i * s) * 3 + ax); if (o) for (const c of o) out.add(c); } } return out; }
  // Was gerade durch ein Kabel fließt. st: 0 tot, 1 läuft, 2 überlastet, 3 infiziert. f: wie dicht der Verkehr aussieht
  traffic(c) {
    const id = +c.b.split(':')[0], d = this.dev.get(id)?.d, e = d ? this.dev.get(id).e : this.ent.get(id), it = d ? info(d.item) : e && info(e.item || e.kind), srv = d && isServer(d); let v = 0, cap = 0, on = !!(d || e)?.on, bad = 0; if (e?.kind === 'hub') { v = this.zieht(c); cap = c.type === 'net' ? this.hubNet(e) : this.hubCap(e); on = c.type === 'net' ? !!this.netAn(c.b) : !!this.quelle(c.b)?.on; } else if (!it || c.type === 'net' && !d) return { v, cap, st: 0, f: 0, u: '' }; // beim Umzug hängen kurz noch Kabel aus dem alten Raum da
    if (e?.kind === 'hub' && !d) ; else if (c.type === 'net') { if (srv) { v = d.rate || 0; cap = Math.max(v, this.serverRate(d)); bad = d.hack ? 3 : 0; on ||= !!d.hack && d.net; } else { v = d.load || 0; cap = it.cap; if (this.dev.get(id).e.devs.some(q => q.hack && q.nd === d.id)) bad = 3; } }
    else if (c.type === 'power') { if (srv) { v = d.pow && d.parts.cpu ? this.serverWatt(d) : 0; cap = v; on = !!d.pow; } else if (it.kind === 'pdu') { v = d.load || 0; cap = this.leistCap(d); } else { v = on ? it.watt : 0; cap = v; } }
    else { cap = it.cap; v = on ? Math.min(cap, e.heat || 0) : 0; }
    if (on && !bad && cap && v > cap * 1.001) bad = 2; return { v, cap, u: c.type === 'net' ? 'TB/s' : 'W', st: on ? bad || 1 : 0, f: on ? Math.min(.95, (bad === 3 ? .35 : 0) + (v > 0 ? .14 + .07 * Math.log10(1 + v) + .3 * Math.min(1, v / (cap || 1)) : .06)) : 0 };
  }
  // Kabel je Rack, die durch eine Bürste oder ein Rangierfeld laufen: man sieht weniger Kabel, die Luft strömt besser
  hidden(e) { if (!this.hidC) { this.hidC = new Map(); for (const c of this.s.cables) if (c.q?.hid) for (const id of new Set([c.a, c.b].map(k => this.dev.get(+k.split(':')[0])?.e.id).filter(Boolean))) this.hidC.set(id, (this.hidC.get(id) || 0) + 1); } return this.hidC.get(e.id) || 0; }
  hidBonus(e) { return Math.min(.06, this.hidden(e) * .01); }
  addCable(kA, kB, pts, color = 0) {
    const p = this.port.get(kA), q = this.port.get(kB); if (!this.compatible(p, q)) return { err: 'Passt nicht zusammen' };
    pts = Game.simplify(pts); if (p.io === 'in') pts = pts.slice().reverse();
    const glas = this.s.glasAn && p.type === 'net' && this.faserOpen(), len = this.expand(pts).e.length * G, cost = glas ? Math.ceil(len * this.faserPreis()) : this.ab('rest') ? 0 : Math.max(1, Math.ceil(len * CABLE_COST));
    if (this.s.credits < cost) return { err: 'Zu wenig Credits' };
    this.s.credits -= cost;
    const c = { id: this.id(), type: p.type, color, a: p.io === 'out' ? kA : kB, b: p.io === 'out' ? kB : kA, pts, cost }; if (glas) c.glas = 1;
    this.s.cables.push(c); this.s.stats.cables++; this.indexCables(); this.update(0); let fresh; { const n = this.s.cables.length; fresh = n > this.s.peakC; this.s.peakC = Math.max(n, this.s.peakC); if (c.q.stars === 3 && fresh) this.s.stats.star3 = (this.s.stats.star3 || 0) + 1; if (fresh) this.tat('kabel', [.5, 1, 2, 3][c.q.stars], `kabel:${c.type}${c.q.stars === 3 ? 3 : ''}`); if (c.q.hid && fresh) this.s.stats.ports = (this.s.stats.ports || 0) + 1; }
    if (c.q.stars === 3) this.jobProgress('neat', 1);
    this.emit('cables'); return { c, fresh };
  }
  removeCables(list, quiet) {
    if (!list.length) return; const set = new Set(list); this.s.cables = this.s.cables.filter(c => !set.has(c));
    for (const c of list) this.s.credits += c.cost;
    this.indexCables(); this.update(0); if (!quiet) this.emit('cables');
  }
  // Kabel-Instinkt: sucht den saubersten Weg über die Kabelkanäle, zu Wand und Trasse
  smart(kA, kB) { const k = kA + '>' + kB + '|' + this.up('route'), M = this.smartC ||= new Map(); if (!M.has(k)) M.set(k, this.smartWay(kA, kB)); return M.get(k); } // gemerkt bis zur nächsten Kabeländerung
  smartWay(kA, kB) {
    const p = this.port.get(kA), q = this.port.get(kB); if (!this.compatible(p, q)) return null; const ends = [p, q].map(p => { const x = this.dev.get(+p.uid); return x ? { p, e: x.e, y0: RACK_BASE + x.d.slot * U } : { p }; }), [A, B] = ends[0].e ? ends : ends.slice().reverse(); if (!A.e) { const fuss = g => [g[0], 1, g[2]], u = p.g[1] > 30 && q.g[1] > 30 && this.hug(fuss(p.g), fuss(q.g), { aKey: kA, bKey: kB, full: 1 }); /* von Wand zu Wand unten durch die Bodenleiste, nicht quer über die Wand */ if (u) { const w = Game.simplify([p.g, ...u, q.g]), e = this.evalPath(w, p.type, kA, kB); if (e.stars === 3 && !e.over && !e.cross) return { pts: w, q: e }; } const h = this.hug(p.g, q.g, { aKey: kA, bKey: kB, full: 1 }); return h && { pts: h, q: this.evalPath(h, p.type, kA, kB) }; } const zwei = this.zweitweg(kA, kB) ? -1 : 1; // der zweite Weg nimmt von sich aus die andere Seite
    const lanes = (E, lv) => { const n = DIRS[E.e.rot], [cx, cz] = centerOf(E.e), u0 = (E.p.g[0] - cx) * n.u[0] + (E.p.g[2] - cz) * n.u[1], out = []; const w = { power: 16, net: 19, cool: 21 }[E.p.type]; for (const sd of [1, -1]) for (const r of E.p.role === 'mainonly' ? [9, 10, 8].map(r => E.y0 + r) : [E.p.g[1], ...[7, 6, 5, 4, 3, 2, 1, 9, 10].map(r => E.y0 + r)]) { if (isServer(this.dev.get(+E.p.uid).d) && (r !== E.p.g[1] || Math.sign(u0) !== sd)) continue; const P = (u, y) => [cx + n.u[0] * u + n.n[0] * 13, y, cz + n.u[1] * u + n.n[1] * 13]; out.push(Object.assign([P(u0, r), P(sd * w, r)], { m: E.p.type !== 'cool' && sd !== (E.p.type === 'power' ? -1 : 1) * zwei ? zwei < 0 ? 30 : 5 : 0 })); } return out; }; let mal = 0; // Strom links, Netz rechts, wie im echten Rechenzentrum
    const tried = new Set(), best = { cost: 1e9 }, tryPts = pts => { pts = Game.simplify(pts); if (pts.length < 2) return; for (let i = 1; i < pts.length; i++) if ([0, 1, 2].filter(a => pts[i][a] !== pts[i - 1][a]).length > 1) return; const k = pts.join(); if (tried.has(k)) return; tried.add(k); const len = pts.reduce((n, p, i) => i ? n + Math.abs(p[0] - pts[i - 1][0]) + Math.abs(p[1] - pts[i - 1][1]) + Math.abs(p[2] - pts[i - 1][2]) : 0, 0) * G; if ((pts.length - 2) * .6 + len * .4 > best.cost) return; const q = this.evalPath(pts, A.p.type, A.p.key, B.p.key), cost = (3 - q.stars) * 100 + q.cross * 10 + q.over * 6 + q.block * 8 + q.cover * 2 + q.air + q.inside * 3 + q.floor * .3 + (pts[1]?.[1] === A.y0 + 9 && A.p.role === 'dist' || pts.at(-2)?.[1] === B.y0 + 9 && B.p.role === 'dist' ? 4 : 0) + q.bends * .6 + q.len * .5 - q.join * .02 + mal; if (cost < best.cost) Object.assign(best, { cost, pts, q }); };
    const seen = [0, 0], sdOf = (la, a) => la[0][0] + la[0][2] < a[0] + a[2] ? 1 : 0; for (const la of lanes(A)) { const a = la[1], head = [A.p.g, ...la]; mal = la.m;
      if (!B.e) { const sd = sdOf(la, a); if (++seen[sd] > 3 && best.q?.stars === 3 || seen[sd] > 5) continue; }
      if (!B.e && seen[0] + seen[1] <= 4 && !(best.q?.stars === 3)) { const h = this.hug(a, B.p.g, { prev: la[0], aKey: A.p.key, bKey: B.p.key, full: 1 }); if (h) tryPts([...head, ...h.slice(1)]); }
      if (B.e) for (const lb of lanes(B)) { const b = lb[1]; mal = la.m + lb.m; if (a[0] === b[0] && a[2] === b[2]) tryPts([...head, b, lb[0], B.p.g]); else if (a[0] === b[0] || a[2] === b[2]) tryPts([...head, [a[0], RACK_H, a[2]], [b[0], RACK_H, b[2]], b, lb[0], B.p.g]); }
      else for (const y of [RACK_H + 1, TRAY_Y + 1, TRAY_Y + 2, 1]) for (const back of [1, 2, 3]) { const N = DIRS[A.e.rot].n, up = y > RACK_H + 1, t = up ? [a[0] - N[0] * 6, y, a[2] - N[1] * 6] : [a[0], y, a[2]], g = B.p.g, H = up ? [...head, [a[0], RACK_H + 1, a[2]], [t[0], RACK_H + 1, t[2]]] : head; for (const w of [[t[0], y, back], [back, y, t[2]]]) tryPts([...H, t, w, ...(w[2] === back ? [[g[0], y, back], [g[0], g[1], back]] : [[back, y, g[2]], [back, g[1], g[2]]]), g]); for (const o of [[g[0], y, t[2]], [t[0], y, g[2]]]) tryPts([...H, t, o, [g[0], y, g[2]], g]); } }
    // Links nach rechts oder von Rack zu Rack: hinter den Geräten durch oder durchs Rangierfeld statt vor den Fronten vorbei
    if (B.e && best.q?.stars !== 3) { let n = 0; for (const la of lanes(A)) for (const lb of lanes(B)) { if (n > 5 || best.q?.stars === 3) break; n++; mal = la.m + lb.m; const h = this.hug(la[1], lb[1], { prev: la[0], aKey: A.p.key, bKey: B.p.key, full: 1 }); if (h) tryPts([A.p.g, ...la, ...h.slice(1), lb[0], B.p.g]); } }
    if (!best.pts) return null; return { pts: A.p === p ? best.pts : best.pts.slice().reverse(), q: best.q };
  }
  // Der klügste Weg zwischen zwei Buchsen: Sterne zuerst, dann kurz. Mehrere Sucher, bis einer drei Sterne hat
  bestWay(kA, kB) {
    const A = this.port.get(kA), B = this.port.get(kB); if (!A || !B) return null; const L = [], put = pts => { if (pts?.length > 1) { const q = this.evalPath(pts, A.type, kA, kB); L.push({ pts, q, c: (3 - q.stars) * 100 + q.inside * 40 + q.block * 12 + q.cross * 6 + q.cover * 2 + q.air + q.len + q.bends * .4 }); } return L.at(-1)?.q.stars === 3; };
    const inside = this.dev.has(+A.uid) && this.dev.has(+B.uid), far = () => put(this.hug(A.g, B.g, { aKey: kA, bKey: kB, full: 1 })), near = () => put(this.smart(kA, kB)?.pts); (inside ? near() || far() : far() || near()) || put(this.hug(A.g, B.g, { aKey: kA, bKey: kB })) || this.routes(null, A.g, B.g, A.type, kA, kB).slice(0, 2).forEach(r => put(r.pts)); L.sort((a, b) => a.c - b.c); return L[0]?.q.inside < 9 ? L[0] : null;
  }
  // Verlegt Kabel neu, die gerade abgesteckt sind. keep: Wege, die schon passen könnten. Liefert, was nirgends mehr hinpasst
  relink(list, keep) { const s = this.s, lost = [];
    for (const c of list) { let w = this.bestWay(c.a, c.b); const k = keep?.get(c); if (k) { const q = this.evalPath(k, c.type, c.a, c.b); if (!w || q.stars > w.q.stars || q.stars === w.q.stars && q.len <= w.q.len + .4) w = { pts: k, q }; } if (!w) { s.credits += c.cost; lost.push(c); continue; } c.pts = Game.simplify(w.pts.map(p => p.slice())); s.cables.push(c); this.indexCable(c); this.smartC = null; } return lost; }
  // Steht etwas Neues im Weg, weichen die Kabel dort aus. was: Wertung vorher
  dodge(was) { const s = this.s, L = s.cables.filter(c => { const q = was.get(c.id); return q && (c.q.inside > Math.max(2, q.inside) || c.q.block > q.block || c.q.cover > Math.max(2, q.cover)); }); if (!L.length) return 0; const ord = new Map(s.cables.map((c, i) => [c, i])), old = new Map(L.map(c => [c, c.pts])); s.cables = s.cables.filter(c => !L.includes(c)); this.indexCables(); for (const c of this.relink(L, old)) { s.credits -= c.cost; c.pts = old.get(c); s.cables.push(c); } s.cables.sort((a, b) => ord.get(a) - ord.get(b)); this.indexCables(); return L.length; }
  // Ein wartendes Kabel einstecken. pts: sein neuer Weg, null heißt es passt nirgends und wird erstattet
  plugIn(id, pts) { const s = this.s, i = (s.pend || []).findIndex(x => x.c.id === id); if (i < 0) return null; const [{ c, at }] = s.pend.splice(i, 1), A = this.port.get(c.a), B = this.port.get(c.b); if (!s.pend.length) delete s.pend; const same = (p, q) => p.every((v, k) => v === q[k]);
    if (!pts || !A || !B || this.used.has(c.a) || this.used.has(c.b) || !same(pts[0], A.g) || !same(pts.at(-1), B.g)) { s.credits += c.cost; this.emit('cables'); return { lost: c }; } c.pts = pts; s.cables.splice(Math.min(at, s.cables.length), 0, c); this.indexCables(); this.update(0); this.emit('cables'); return { c }; }
  // Alles, was noch wartet, sofort verlegen: nach dem Laden oder wenn schon das Nächste umzieht
  settle() { const s = this.s, L = s.pend; if (!L) return 0; let n = 0; for (const { c } of [...L]) { const free = this.port.has(c.a) && this.port.has(c.b) && !this.used.has(c.a) && !this.used.has(c.b), w = free && this.bestWay(c.a, c.b); if (this.plugIn(c.id, w ? Game.simplify(w.pts.map(p => p.slice())) : null)?.c) n++; } delete s.pend; return n; }
  marks() { return new Map(this.s.cables.map(c => [c.id, c.q])); }
  // Hinaus aus dem Rack: von a im Seitenkanal durch die nächste Bürste und den besten Ausgang bis nach b. gate: diese Bürste und keine andere
  through(a, b, type, kA, kB, gate) {
    let g = gate, head = [a]; if (!g) { const e = this.near(a); if (e?.kind !== 'rack') return []; const [cx, cz] = centerOf(e), d = DIRS[e.rot], loc = p => [(p[0] - cx) * d.u[0] + (p[2] - cz) * d.u[1], (p[0] - cx) * d.n[0] + (p[2] - cz) * d.n[1]], [u, o] = loc(a), [v, m] = loc(b); if (o !== 13 || Math.abs(u) < 13 || Math.abs(u) > 23 || Math.abs(v) < 24 && m === 13 && b[1] < RACK_H) return []; const w = PORTY.slice().sort((p, q) => Math.abs(p - a[1]) - Math.abs(q - a[1]))[0]; g = pointOn(e, PORT * Math.sign(u), w, 13); head = [a, [a[0], w, a[2]], g]; }
    const L = []; for (const h of this.passes(g)) { const z = h.pts.at(-1), y = h.pts.at(-2), same = z.every((v, i) => v === b[i]), r = same ? null : this.routes(y, z, b, type, kA, kB)[0]; if (same || r) L.push({ hole: h, y, z, pts: Game.simplify([...head, ...h.pts, ...(r ? r.pts.slice(1) : [])]) }); }
    const rate = x => { x.q = this.evalPath(x.pts, type, kA, kB); x.c = (3 - x.q.stars) * 100 + x.q.inside * 30 + x.q.cross * 8 + x.q.block * 8 + x.q.air * .6 + x.q.floor * .05 + x.q.len + x.q.bends * .3; return x; }; L.forEach(rate); L.sort((p, q) => p.c - q.c);
    if (L[0] && L[0].q.stars < 3) { for (const x of L.slice(0, 3)) { const h = this.hug(x.z, b, { prev: x.y, aKey: kA, bKey: kB, full: 1 }); if (!h) continue; const q = rate({ ...x, pts: Game.simplify([...head, ...x.hole.pts, ...h.slice(1)]) }); if (q.c < x.c) Object.assign(x, q); } L.sort((p, q) => p.c - q.c); } return L;
  }
  // Reißverschluss: nächster freier Server im Rack für diese Stromleiste oder diesen Switch
  zipNext(d) {
    const x = this.dev.get(d.id), k = info(d.item).kind; if (!x || (k !== 'pdu' && k !== 'switch')) return null; const t = k === 'pdu' ? ':p' : ':n', outs = this.ports.filter(p => p.uid === d.id && p.io === 'out' && !this.used.has(p.key));
    for (const s of x.e.devs.filter(q => isServer(q) || q.item === 'miet').sort((a, b) => Math.abs(a.slot - d.slot) - Math.abs(b.slot - d.slot))) { if (this.used.has(s.id + t)) continue; let best = null; for (const o of outs) { const r = this.smart(o.key, s.id + t); if (r && (!best || r.q.stars > best.q.stars || r.q.stars === best.q.stars && r.q.len < best.q.len)) best = { ...r, a: o.key, b: s.id + t }; } if (best) return best; } return null;
  }
  // Rack-Rang aus Ordnung und laufenden Servern
  rackRank(e) { const n = e.devs.filter(d => isServer(d) && d.on).length, o = this.rackOrder(e); return n >= 5 && o > 99.5 ? 'S' : n >= 4 && o >= 90 ? 'A' : n >= 2 && o >= 75 ? 'B' : n ? 'C' : ''; }
  checkRanks() {
    const V = { '': 0, C: 0, B: 1, A: 2, S: 3 }; for (const e of this.s.ents) if (e.kind === 'rack') { e.rank = this.rackRank(e); const v = V[e.rank]; if (v > (e.best || 0)) { const pay = Math.round(this.lohn(.5) * [0, 1, 2, 4][v]); { const n = [0, 0, 1, 2], c = n[v] - n[e.best || 0]; if (c) this.addCores(c); } e.best = v; this.earn(pay, 'extra'); this.emit('rank', { e, rank: e.rank, v: pay }); } }
  }
  cablesOf(uid) { return this.s.cables.filter(c => c.a.startsWith(uid + ':') || c.b.startsWith(uid + ':')); }

  // ---------- Bauen ----------
  // Beutekisten kommen durch die Lieferklappe. s.kist merkt sich für jede, von wem sie ist
  give(k, n = 1, von) { this.s.inv[k] = (this.s.inv[k] || 0) + n; if (k === 'crate') { for (let i = 0; i < n; i++) (this.s.kist ||= []).push(von || 'Ohne Absender'); this.emit('kiste', { n, von: this.s.kist.at(-1) }); } this.emit('inv'); }
  take(k) { if (!this.s.inv[k]) return false; if (!--this.s.inv[k]) delete this.s.inv[k]; if (k === 'crate') { this.s.kist?.shift(); this.emit('kiste', {}); } this.emit('inv'); return true; }
  canPlace(k, cx, cz, rot, self = null) { // self: das Stück, das gerade umzieht, steht sich nicht selbst im Weg
    if (info(k).kind === 'hub') return this.hubPasst(cx, cz, rot & 3, self); if (info(k).kind === 'zelle') return false;
    const r = this.room, isTray = baseId(k) === 'tray', low = baseId(k) === 'gully', cells = isTray || low ? [[cx, cz]] : footprint(cx, cz, rot, info(k).kind === 'deko'), F = !isTray && !low && info(k).kind !== 'deko' && DIRS[rot & 3].n; if (F && cells.some(([x, z]) => x + F[0] < 0 || z + F[1] < 0 || x + F[0] >= r.w || z + F[1] >= r.d)) return false; // Front an der Wand: da käme kein Kabel mehr heran
    return cells.every(([x, z]) => x >= 0 && z >= 0 && x < r.w && z < r.d && (isTray ? !this.trays.has(x + ',' + z) : low && this.gullies.has(x + ',' + z) ? false
      : [undefined, self || undefined].includes(this.cells.get(x + ',' + z)) && !this.messAt.has(x + ',' + z) && (isTray || !unterKlappe(x, z, r)) && (isTray || low || !this.wand.has(x + ',' + z) || this.niedrig(k)) && !RESERVED.some(([a, b, c, d]) => x >= a && x <= c && z >= b && z <= d)));
  }
  place(k, cx, cz, rot) {
    if (!this.s.inv[k] || !this.canPlace(k, cx, cz, rot)) return null; this.take(k);
    const kind = info(k).kind || k, e = { id: this.id(), kind, cx, cz, rot, item: k }; if (kind === 'rack') { e.devs = []; e.temp = 22; if (this.s.arts?.length) e.art = this.s.arts.pop(); } if (kind === 'hub') { e.zellen = []; this.s.stats.hub = (this.s.stats.hub || 0) + 1; } if (kind === 'gen') { e.charge = 0; if (!this.s.genSeen[k]) { this.s.genSeen[k] = 1; this.s.stats.gens = Object.keys(this.s.genSeen).length; } }
    const was = this.marks(); this.s.ents.push(e); this.rebuild(); this.dodge(was); this.emit('ent', e); this.emit('cables'); return e;
  }
  // Aufgestelltes umstellen: Inhalt, Rang, Mieter und Ladung bleiben. Kabel im Rack wandern mit, Leitungen nach außen suchen sich einen neuen Weg.
  // later: die äußeren Kabel warten in s.pend, bis der Arbeiter (router.js) ihren neuen Weg kennt
  moveEnt(e, cx, cz, rot, later) {
    if (!this.s.ents.includes(e) || !this.canPlace(e.item || e.kind, cx, cz, rot, e)) return null; if (e.cx === cx && e.cz === cz && e.rot === rot) return { lost: 0, same: true };
    this.settle(); const s = this.s, own = new Set([e.id, ...(e.devs || []).map(d => d.id)].map(String)), mine = k => own.has(k.split(':')[0]), [ox, oz] = centerOf(e), D = DIRS[e.rot]; Object.assign(e, { cx, cz, rot }); const [nx, nz] = centerOf(e), N = DIRS[rot];
    const turn = p => { const a = p[0] - ox, b = p[2] - oz, u = a * D.u[0] + b * D.u[1], n = a * D.n[0] + b * D.n[1]; return [nx + u * N.u[0] + n * N.n[0], p[1], nz + u * N.u[1] + n * N.n[1]]; };
    const move = s.cables.filter(c => mine(c.a) || mine(c.b)), out = move.filter(c => !(mine(c.a) && mine(c.b))), order = new Map(s.cables.map((c, i) => [c, i])); let lost = 0;
    const was = this.marks(); for (const c of move) { was.delete(c.id); if (!out.includes(c)) c.pts = c.pts.map(turn); } s.cables = s.cables.filter(c => !out.includes(c)); this.rebuild(); if (later && out.length) { s.pend = out.map(c => ({ c, at: order.get(c) })); this.update(0); this.emit('ent', e); this.emit('cables'); return { wait: out.length, out, was: [...was].map(([id, q]) => [id, { inside: q.inside, block: q.block, cover: q.cover }]) }; }
    lost = this.relink(out).length;
    s.cables.sort((a, b) => order.get(a) - order.get(b)); this.indexCables(); const away = this.dodge(was); this.update(0);
    this.update(0); this.emit('ent', e); this.emit('cables'); return { lost, n: out.length - lost, away };
  }
  slotFree(e, slot, u) { return slot >= 0 && slot + u <= RACK_U && e.devs.every(d => slot + u <= d.slot || slot >= d.slot + info(d.item).u); }
  mount(e, k, slot) {
    const it = info(k); if (!it.u || !this.s.inv[k] || !this.slotFree(e, slot, it.u)) return null; this.take(k);
    const d = { id: this.id(), item: baseId(k), slot };
    if (isServer(d)) { d.parts = {}; for (const p of k.split('|').slice(1)) d.parts[ITEMS[p].part] = p; d.t = 0; if (d.parts.hdd) d.rolle = 'archiv'; const voll = d.parts.cpu && d.parts.ram; if (this.ab('vorbau')) this.stock(d); if (voll) d.hand = 1; else this.handbau(d); }
    e.devs.push(d); this.rebuild(); this.emit('ent', e); this.emit('cables'); return d;
  }
  // Vormontiert: die besten passenden Teile aus dem Gepäck stecken gleich mit drin
  stock(d) { for (const p of SLOTS) { if (d.parts[p]) continue; const k = Object.keys(this.s.inv).filter(k => ITEMS[k]?.part === p && !this.misfit(d, k)).sort((a, b) => ITEMS[b].val - ITEMS[a].val)[0]; if (k && this.take(k)) d.parts[p] = k; } }
  // Passt dieses Teil in dieses Gehäuse? Sonst der Grund
  misfit(d, k) { const it = ITEMS[k], g = info(d.item), max = g.max + this.ab('passt'); return it.part === 'hdd' && !this.hatArch(d) ? 'Platten gehören in Server mit der Karte „Archiv“' : it.part === 'npu' ? g.ki ? '' : `${g.name} hat keinen Platz für KI-Chips. Die gibt es ab Gehäuse Mk3` : it.tier > max ? `${g.name} kann nur Teile bis Stufe ${max}` : ''; }
  install(d, k) {
    const it = info(k), e = this.dev.get(d.id).e; if (!it.part || !isServer(d)) return { err: 'Passt hier nicht' };
    { const err = this.misfit(d, k); if (err) return { err }; }
    if (d.parts[it.part] === k) return { err: 'Schon eingebaut' }; if (!this.take(k)) return { err: 'Nicht dabei' };
    const old = d.parts[it.part]; if (old) this.give(old); d.parts[it.part] = k; { const key = 'teil:' + k; if (!this.s.erst[key]) this.tat('teil', 1, key); else if (!old || ITEMS[old].tier < it.tier) this.tat('teil'); } this.handbau(d); if (it.part === 'zw') this.rebuild(); this.update(0); this.emit('ent', e); return { old };
  }
  // Alle Teile heraus: am Server im Rack eins nach dem anderen (takeOut), am Server in der Hand auf einmal (strip). Die Taktstufe bleibt am Gehäuse
  takeOut(d) { const t = [...SLOTS].reverse().find(p => d.parts?.[p]); if (!t) return null; const k = d.parts[t]; if (t === 'zw') this.removeCables(this.s.cables.filter(c => c.b === d.id + ':q' || c.b === d.id + ':m'), true); delete d.parts[t]; this.give(k); if (t === 'zw') { this.rebuild(); this.emit('cables'); } this.archPut(); this.update(0); this.emit('ent', this.dev.get(d.id).e); return k; }
  loadOf(k) { return k.split('|').slice(1).filter(p => SLOTS.includes(ITEMS[p]?.part)); }
  strip(k) { const L = this.loadOf(k); if (!L.length || !this.take(k)) return null; const bare = k.split('|').filter(p => !L.includes(p)).join('|'); this.give(bare); for (const p of L) this.give(p); return { k: bare, L }; }
  // Gehäuse aufrüsten: das alte wird voll angerechnet, Teile, Takt und Kabel bleiben
  nextCase(k) { const b = baseId(k), n = /^srv\d$/.test(b) && 'srv' + (+b[3] + 1); return n && ITEMS[n] ? { k: n, v: Math.max(1, this.cost(n) - this.cost(b)), lvl: ITEMS[n].lvl } : null; }
  upgrade(d) { // d: Server im Rack oder Schlüssel des Servers in der Hand
    const hand = typeof d === 'string', q = this.nextCase(hand ? d : d.item); if (!q) return { err: 'Das ist schon das beste Gehäuse' }; if (this.s.level < q.lvl) return { err: `${ITEMS[q.k].name} gibt es erst ab Level ${q.lvl}` }; if (this.s.credits < q.v) return { err: `Dir fehlen ₵ ${Math.ceil(q.v - this.s.credits).toLocaleString('de-DE')}` };
    if (hand && !this.take(d)) return { err: 'Nicht dabei' }; this.s.credits -= q.v; this.s.stats.cases = (this.s.stats.cases || 0) + 1; this.tat('bau', .4, 'srv:' + q.k); if (hand) { const k = [q.k, ...d.split('|').slice(1)].join('|'); this.give(k); return { ...q, key: k }; }
    d.item = q.k; this.update(0); this.emit('ent', this.dev.get(d.id).e); return q;
  }
  packed(d) { return isServer(d) ? [d.item, ...[...SLOTS, 'oc'].map(p => d.parts[p]).filter(Boolean)].join('|') : d.item; }
  unmount(d, quiet) {
    const { e } = this.dev.get(d.id); this.removeCables(this.cablesOf(d.id), true); this.give(this.packed(d));
    e.devs = e.devs.filter(x => x !== d); if (!quiet) { this.rebuild(); this.archPut(); this.emit('ent', e); this.emit('cables'); }
  }
  // Gerät im Rack verschieben oder mit dem am Ziel tauschen. Gleichartige Geräte: Kabel bleiben am Platz. Sonst suchen sie sich den klügsten neuen Weg, auch ins andere Rack.
  moveDev(d, to, slot) {
    const from = this.dev.get(d.id)?.e, u = info(d.item).u; if (!from || !to?.devs) return null; const o = to.devs.find(q => slot < q.slot + info(q.item).u && q.slot < slot + u); if (o === d) return null;
    if (o ? info(o.item).u !== u : !this.slotFree(to, slot, u)) return null; const kind = q => isServer(q) ? 'srv' : info(q.item).kind, old = d.slot, same = o && kind(o) === kind(d), uid = k => +k.split(':')[0];
    const dy = new Map([[d.id, ((o ? o.slot : slot) - old) * U]]); if (o) dy.set(o.id, (old - o.slot) * U);
    if (same) { const sw = k => uid(k) === d.id ? k.replace(d.id, o.id) : uid(k) === o.id ? k.replace(o.id, d.id) : k; for (const c of this.s.cables) { c.a = sw(c.a); c.b = sw(c.b); } }
    const ord = new Map(this.s.cables.map((c, i) => [c, i])), L = same ? [] : this.s.cables.filter(c => dy.has(uid(c.a)) || dy.has(uid(c.b))), keep = new Map(), was = this.marks(); this.s.cables = this.s.cables.filter(c => !L.includes(c));
    if (from === to) for (const c of L) { const A = dy.get(uid(c.a)) || 0, B = dy.get(uid(c.b)) || 0; let pts = c.pts.map(p => p.slice());
      for (const [end, v] of [[0, A], [1, B]]) { if (!v) continue; if (end) pts.reverse(); const y = pts[0][1], n = pts.findIndex(p => p[1] !== y);
        if (n < 0) { const p = pts[0].slice(); p[1] += v; pts = this.routes(null, p, pts.at(-1), c.type, c.a, c.b)[0].pts.map(p => p.slice()); } else for (let i = 0; i < n; i++) pts[i][1] += v; if (end) pts.reverse(); }
      keep.set(c, Game.simplify(pts)); }
    from.devs = from.devs.filter(x => x !== d); if (o) { to.devs = to.devs.filter(x => x !== o); d.slot = o.slot; o.slot = old; from.devs.push(o); } else d.slot = slot; to.devs.push(d);
    this.rebuild(); const lost = this.relink(L, keep).length; this.s.cables.sort((a, b) => ord.get(a) - ord.get(b)); this.indexCables(); this.dodge(was); this.update(0); this.emit('ent', from); if (to !== from) this.emit('ent', to); this.emit('cables'); return { swapped: o || null, lost, n: L.length - lost };
  }
  removeEnt(e) { if (e.kind === 'hub') for (const k of e.zellen || []) this.give(k); if (e.ten?.leer) delete e.ten; else if (e.ten) this.rentOut(e);
    if (e.kind === 'rack') { for (const d of [...e.devs]) this.unmount(d, true); if (e.art) (this.s.arts ||= []).push(e.art); }
    this.removeCables(this.cablesOf(e.id), true); this.give(e.item || e.kind); this.s.ents = this.s.ents.filter(x => x !== e);
    this.rebuild(); this.archPut(); this.emit('entgone', e); this.emit('cables');
  }

  // ---------- Simulation ----------
  serverRate(d) { const p = d.parts; if (!p.cpu || !p.ram) return 0; return (ITEMS[p.cpu].val + (p.gpu ? ITEMS[p.gpu].val : 0)) * (1 + ITEMS[p.ram].val) * (p.npu ? 1 + ITEMS[p.npu].val : 1) * (info(d.item).boost || 1) * (1 + (OC + (this.br('grip') ? .02 : 0)) * this.ocLv(d)) * (this.ocLv(d) ? 1 + Math.min(.5, this.card('takt')) : 1); }
  serverWatt(d) { return Math.round((info(d.item).watt + Object.values(d.parts).reduce((a, k) => a + ITEMS[k].watt, 0)) * (1 + (this.ab('sanft') ? .025 : .05) * this.ocLv(d)) * (d.rolle === 'archiv' ? .5 : d.rolle === 'bild' ? this.s.film?.prem ? FILM.prem : FILM.watt : d.rolle === 'lernen' ? 1.4 : 1) * this.drehF() * this.mod('watt') * (this.ab('spar') ? .9 : 1) * Math.max(.6, 1 - this.card('watt'))); }
  // Wie viel schon mit den eigenen Händen getan ist. Danach schalten sich Besucher und Nebenschauplätze frei (alte Spielstände bringen ihren Schub mit)
  get deeds() { const t = this.s.stats; return (t.harvests || 0) + t.cables + t.sorted + t.repairs + (t.ocs || 0) * 3; }
  // Übertakten: je Stufe +8 % Leistung und +5 % Verbrauch, höchstens so hoch, wie das Level erlaubt, mit der passenden Fähigkeit eine mehr
  // Wie hoch ein Server getaktet werden kann, wächst mit dem Level: eine kurze Runde je Stufe, aber nicht alle fünf am ersten Abend
  get ocMax() { return Math.max(1, TAKT.filter(l => this.s.level >= l).length) + (this.ab('takt6') ? 1 : 0); }
  ocNext() { return TAKT[this.ocMax - (this.ab('takt6') ? 1 : 0)] || 0; } // ab welchem Level es weitergeht, 0: nie
  ocOpen() { return this.s.level >= 2 || (this.s.stats.ocs || 0) > 0; }
  ocLv(d) { return d.parts?.oc ? ITEMS[d.parts.oc].tier : 0; }
  ocCost(d) { const l = this.ocLv(d); return l >= this.ocMax ? null : Math.round((ITEMS[d.item].price + SLOTS.reduce((a, p) => a + (d.parts[p] ? ITEMS[d.parts[p]].price : 0), 0)) * .06 * (l + 1)); }
  canOc(d) { return isServer(d) && d.on && this.ocOpen() && !this.broken(d.id) && this.ocLv(d) < this.ocMax; }
  overclock(d, rank, got = 0, auto = false) { if (!this.canOc(d)) return null; const c = this.ocCost(d); if (this.s.credits < c) return null; const back = Math.round(c * Math.min(.75, { S: .4, A: .2, B: .1, C: 0 }[rank] + got * .08)), s = rank === 'S'; this.s.credits -= c - back; d.parts.oc = 'oc' + Math.min(this.ocMax, this.ocLv(d) + (s && this.ab('hand') ? 2 : 1)); const core = s ? this.sRank() : 0; if (!auto) { this.s.stats.ocs = (this.s.stats.ocs || 0) + 1; this.tat('takt', { S: 4, A: 3.2, B: 2.6, C: 2 }[rank], 'oc' + this.ocLv(d)); } this.update(0); this.emit('ent', this.dev.get(d.id).e); return { l: this.ocLv(d), back, core, s }; }
  rowBonus(e) { // Racks in exakter Reihe, gleiche Ausrichtung
    let n = 0; const [ux, uz] = e.rot % 2 ? [0, 2] : [2, 0];
    for (const s of [1, -1]) for (let i = 1; i < 6; i++) { const q = this.cells.get((e.cx + ux * i * s) + ',' + (e.cz + uz * i * s)); if (q && q.kind === 'rack' && q.rot === e.rot && q.cx === e.cx + ux * i * s && q.cz === e.cz + uz * i * s) n++; else break; }
    return Math.min(5, n) * .03;
  }
  aisle(e) { const n = DIRS[e.rot].n; return footprint(e.cx, e.cz, e.rot).every(([x, z]) => !this.cells.has((x + n[0]) + ',' + (z + n[1])) && !this.cells.has((x + 2 * n[0]) + ',' + (z + 2 * n[1]))); }
  // Ordnung bringt bis zu 60 %. Alles andere zusammen höchstens ein Viertel, damit am Ende nie mehr als das Doppelte herauskommt
  andenkenTeile() { return [['Werbetafel', this.boardB()], ['Zuhause', HOMEB * this.homeN()], ['Großprojekte', MEGAB * this.megaN()], ['Einzelstücke', this.leg('data')], ['Guter Ruf', this.card('all')], ['Sterne der Sektoren', MASTER * this.mastered()], ['Endgegner', BOSSB * (this.s.boss || 0)], ['Vesna', this.friend('vesna') ? .03 : 0], ['Kernverstärker', .01 * this.droneLv('boost')], ['Chrom', .01 * this.s.chrome + this.brainMult - 1]].filter(q => q[1] > 0); }
  get mult() { return (1 + .6 * this.order / 100) * (1 + this.andenken) * this.mod('data'); }
  swCap(d) { return info(d.item).cap * (this.ab('breit') ? 1.5 : 1); }
  src(key) { const c = this.used.get(key); return c && !c.los ? c.a.split(':')[0] : null; }
  update(dt) {
    const s = this.s, load = new Map(), nets = new Map(); let watt = 0, comp = 0; const racks = s.ents.filter(e => e.kind === 'rack'), chillers = s.ents.filter(e => e.kind === 'chiller');
    const gens = s.ents.filter(e => e.kind === 'gen'), genOf = key => this.quelle(key);
    for (const e of gens) { e.load = 0; e.on = !e.trip && !(e.aus > 0) && (!info(e.item).care || e.charge > 0 || e.nach > 0) && !(info(e.item).kwh && !(e.charge > 0)) && !(info(e.item).kanal && s.room !== KELLER); }
    this.hubAn();
    for (const e of chillers) { const q = genOf(e.id + ':in'); e.on = !!q?.on && !(info(e.item).kanal && s.room !== KELLER) && !(info(e.item).still && e.cx > 3); if (e.on) { const w = info(e.item).watt + this.pumpe(e); watt += w; q.load += w; } e.use = 0; }
    for (const e of racks) for (const d of e.devs) { const k = info(d.item).kind;
      if (k === 'pdu') { const q = genOf(d.id + ':in'); d.gen = q?.id; d.on = !d.trip && !d.nass && !(d.aus > 0) && !!q?.on; d.load = 0; } else if (k === 'switch') { const q = this.netAn(d.id + ':in'); d.nh = q?.id; d.on = !d.nass && !(d.aus > 0) && !!q; d.load = 0; } }
    const puffer = s.aus && this.ausGeht('puffer'); let pufAn = false; for (const e of racks) { e.heat = e.ten?.leer ? 900 : 0; const nb = e.nb = this.nachtBetrieb(e) ? DROSSEL.r : 1; for (const d of e.devs) if (d.item === 'miet') watt += this.mietRun(d, e); else if (isServer(d)) {
      // Mit zweitem Netzteil gibt es jeden Weg doppelt: Es zählt der erste, der lebt
      const strom = b => { const ps = this.src(d.id + b), pd = ps ? this.dev.get(+ps)?.d : null, gn = pd ? this.ent.get(pd.gen) : genOf(d.id + b); return { pd, gn, b, ok: pd ? pd.on : !!gn?.on }; }, netz = b => { const ns = this.src(d.id + b), nd = ns && ns !== 'UPL' ? this.dev.get(+ns)?.d : null, h = nd ? null : this.netAn(d.id + b); return { nd, b, h: h?.id, ok: nd ? !!nd.on : !!h }; }, zw = d.parts.zw;
      let A = strom(':p'), N = netz(':n'); d.w1 = A.ok && N.ok; if (zw) { const A2 = strom(':q'), N2 = netz(':m'); d.qg = (A.ok ? A : A2).gn?.id; d.rg = (A.ok ? A2 : A).gn?.id; d.wege = [+A.ok + +A2.ok, +N.ok + +N2.ok]; if (!A.ok && A2.ok) A = A2; if (!N.ok && N2.ok) N = N2; } const { pd, gn } = A, nd = N.nd;
      d.pow = A.ok; d.net = N.ok; if (zw && (!A.ok || !N.ok) && s.puf > 0 && puffer) { d.pow = d.net = d.puf = true; pufAn = true; } else d.puf = false;
      d.ready = d.pow && d.net && this.serverRate(d) > 0; d.on = d.ready && !d.nass && !d.panne && !(d.boot > 0) && (!d.fault && !d.hack || d.res > 0); d.nd = nd?.id; d.nh = N.h; d.ap = A.ok ? d.id + A.b : ''; d.an = N.ok ? d.id + N.b : ''; d.pr = d.nr = 0;
      if (d.pow && d.parts.cpu) { const w = this.serverWatt(d) * nb; watt += w; e.heat += w * this.mod('heat'); if (A.ok) { d.pr = w; gn.load += w; if (pd) pd.load += w; } }
      if (d.on && !d.rolle) { const r = this.serverRate(d) * nb; comp += r; d.nr = r; if (nd) nd.load += r; } else if (d.on && d.rolle === 'spiel') { d.nr = this.serverRate(d) * Math.min(1, (d.gast || 0) / Math.max(1, this.plaetze(d))); if (nd) nd.load += d.nr; } } }
    this.hubRest(dt);
    this.pufAn = pufAn; this.watt = watt; this.wattCap = gens.reduce((a, e) => a + (e.on ? info(e.item).cap : 0), 0); this.gens = gens; this.comp = comp; this.compCap = Math.round(UPLINK[s.uplink].c * this.mod('up') * (this.ab('puffer') ? 1.25 : 1));
    const upF = comp > this.compCap ? this.compCap / comp : 1;
    // Kühlung
    let coolCap = 0, heat = 0;
    for (const e of racks) for (const d of e.devs) if (info(d.item).kind === 'cooler') { const c = this.ent.get(+this.src(d.id + ':in')); d.on = !!c?.on && !d.nass; d.ch = d.on ? c.id : 0; if (d.on) c.use += Math.min(info(d.item).cap, e.heat); }
    this.bodenC = null; this.free = this.freeShare(); this.rate = 0; this.hot = 0; const flf = this.flF9 = this.flF(), dreh = this.drehF();
    for (const e of racks) {
      const K = info(e.item || 'rack'); e.rb = { S: .15, A: .08, B: .03 }[e.rank] || 0; e.cap = 600 * (s.room === WOLKEN ? LUFT : s.room === ORBIT ? .03 : 1) * (K.air || 1) * (this.ab('luft') ? 1.4 : 1) * (this.aisle(e) ? 1.25 : 1) + (K.ice || 0); e.row = this.rowBonus(e);
      for (const d of e.devs) if (d.ch) { const c = this.ent.get(d.ch), cc = info(c.item).cap; e.cap += info(d.item).cap * Math.min(1, cc / Math.max(1, c.use)); } if (s.room === ORBIT && e.heat) e.cap = Math.min(e.cap, e.heat * 2 * flf);
      if (e.haube) e.cap *= HAUBE.luft; coolCap += e.cap; heat += e.heat;
      e.zu = this.zuluft(e); const target = Math.min(112, e.zu + e.heat / e.cap * 45); // heißer wird es nicht, vorher drosselt alles auf ein Viertel
      e.temp += (target - e.temp) * Math.min(1, dt / 12); if (e.rest > 0) e.temp = Math.min(e.temp, HEAT.cap);
      e.eff = e.temp > 72 ? Math.max(.25, 1 - (e.temp - 72) / 45) : 1; if (e.temp > 72) this.hot++;
      const st = e.stand = this.stand(e); for (const d of e.devs) if (isServer(d)) { d.rate = 0; if (!d.on && d.wart > 0 && !d.rolle) { d.rate = (d.wr || 0) * upF; this.rate += d.rate; continue; } /* der Ausweichplatz arbeitet für ihn */ if (!d.on || d.rolle) continue;
        const nd = d.nd && this.dev.get(d.nd).d, sf = nd && nd.load > this.swCap(nd) ? this.swCap(nd) / nd.load : 1, hf = this.netF(nd || d);
        d.rate = (d.kipp > 0 ? 0 : 1) * dreh * this.serverRate(d) * e.eff * upF * sf * hf * (1 + e.row) * (1 + e.rb + this.hidBonus(e)) * (1 + (K.plus || 0)) * this.mod('rate') * st * e.nb * (1 - (d.rau = this.rauschVon(d))); this.rate += d.rate; }
    }
    this.coolCap = coolCap; this.heat = heat; this.archV = this.archPay(); this.netPay();
    if (!dt) return;
    // Überlast
    for (const e of gens) { const it = info(e.item);
      if (e.on && e.load > it.cap) { e.over = (e.over || 0) + dt; if (e.over > 4) { e.trip = true; e.over = 0; e.back = 30; this.emit('alert', { t: `${it.name} überlastet und abgeschaltet. Mehr Strom oder Last verteilen!`, bad: 1 }); } } else e.over = 0;
      if (e.trip && this.ab('wieder') && (e.back = (e.back ?? 30) - dt) <= 0) { e.trip = false; e.over = -30; this.emit('zurueck', e.id); }
      if (e.turbo > 0) e.turbo -= dt; else if (e.nach > 0 && !e.charge) { e.nach -= dt; if (e.nach <= 0) this.emit('alert', { t: `${it.name} steht jetzt wirklich still. ${it.care}!`, bad: 1 }); } else if (it.kwh) { if (e.on && e.load) { const q = e.load / 1000 * dt * 24 / TAGL / it.kwh; e.charge = Math.max(0, e.charge - q); if (!e.charge) this.emit('alert', { t: `${it.name} ist leer. Ohne Sonne kommt nichts nach.`, bad: 1 }); } } else if (it.care && e.on && e.load) { e.charge = Math.max(0, e.charge - dt / (it.dur * (this.ab('schwung') ? 1.5 : 1) * (1 + this.leg('tank'))) * (this.ab('regen') && this.rain ? .5 : 1) * Math.max(.25, Math.min(1, e.load / it.cap)));
        if (!e.charge && this.leg('selbst') && !((s.kurbT || 0) > s.stats.time)) { s.kurbT = s.stats.time + 600; e.charge = .6; e.warn = 0; this.emit('kurbel', e); } else if (!e.charge && this.ab('nach')) { e.nach = 90; e.warn = 2; this.emit('alert', { t: `${it.name} läuft noch 90 Sekunden nach. ${it.care}!`, bad: 1 }); } else if (!e.charge) { e.warn = 2; this.emit('alert', { t: `${it.name} steht still. ${it.care}!`, bad: 1 }); } else if (e.charge < .15 && !e.warn) { e.warn = 1; this.emit('alert', { t: `${it.name} geht zur Neige. Bald ${it.care.toLowerCase().replace('plasma', 'Plasma').replace('zellen', 'Zellen')}.` , bad: 1 }); } } }
    for (const e of racks) for (const d of e.devs) if (info(d.item).kind === 'pdu') { if (d.on && d.load > this.leistCap(d)) { d.over = (d.over || 0) + dt; if (d.over > 4) { d.trip = true; d.over = 0; d.back = 30; this.emit('alert', { t: 'Eine Stromleiste ist überlastet und abgeschaltet.', bad: 1 }); } } else d.over = 0; if (d.trip && this.ab('wieder') && (d.back = (d.back ?? 30) - dt) <= 0) { d.trip = false; d.over = -30; this.emit('zurueck', d.id); } }
  }
  // Ein Meisterstück läuft. Solange kommt nichts Zufälliges dazwischen: keine Störung, kein Virus, kein Besuch, kein neuer Angriff, kein Einsatz
  get ernst() { const s = this.s; return !!(s.probe || s.flut?.nacht || s.abend?.turn || s.film?.prem || s.test || s.rnacht || s.haus?.voll || s.sturm || s.stunde || s.ssturm || s.allein || s.klauf || s.fin?.st === 'ort' && this.aufMond()); }
  tick(dt) {
    const s = this.s; s.stats.time += dt; this.update(dt); this.zeitTick(dt); if ((this.stT = (this.stT || 0) + dt) > 1) { this.stT = 0; this.checkBounties(); this.newServers(); this.droneCheck(); }
    // Störungen
    const all = [...this.dev.values()].filter(x => isServer(x.d) && x.d.on);
    this.heatTick(dt);
    if (all.length >= 3 && !this.busy && !this.ernst) s.nextEvent -= dt * (1 - this.shield) * this.mod('fault') * this.risk;
    this.flutTick(dt); this.netTick(dt); this.archTick(dt); this.abendTick(dt); this.luftTick(dt); this.filmTick(dt); this.wegeTick(dt); this.towerTick(dt); this.hausTick(dt); this.teamTick(dt); this.wallTick(dt); this.gewTick(dt); this.sturmTick(dt); this.einTick(dt); this.wolkeTick(dt); this.orbTick(dt); this.mondTick(dt); this.finTick(dt); this.kuerTick(dt); this.planTick(dt); this.work(dt); this.runDrones(dt); this.ghostTick(dt); this.stormTick(dt); this.cityTick(dt); this.ticketTick(dt); this.megaTick(dt); this.probeTick(dt);
    if (s.nextEvent <= 0 && this.hacked) s.nextEvent = 45; // erst den Virus loswerden, dann kommt die nächste Störung
    if (s.nextEvent <= 0 && all.length) {
      s.nextEvent = (230 + this.rnd() * 190) * (this.ab('ruhe') ? 1.33 : 1) * (1 + this.leg('calm'));
      const { d, e } = all[Math.floor(this.rnd() * all.length)], safe = info(e.item || 'rack').safe;
      if (safe && this.rnd() < safe) s.nextEvent *= .5; // Tresor: diesmal nichts passiert
      else if (s.level >= 5 && !this.wallOpen() && this.rnd() < .45) { if (s.stats.time >= (s.virOk || 0)) { d.hack = 1; this.hold(d); this.emit('alert', { t: 'Einbruch im Netz! Ein Server ist infiziert.', bad: 1 }); } } else this.fault(d, 'Ein Server hat einen Kurzschluss.');
    }
    this.hacked = 0; let src = null;
    for (const { d } of this.dev.values()) { if (d.res > 0) d.res -= dt; if (d.imm && (d.imm -= dt) <= 0) delete d.imm; else if (d.hack) { this.hacked++;
      if (!d.net || d.id === this.busy) continue; // Netzwerkkabel gezogen = isoliert
      const loss = Math.min(s.credits * .002, this.serverRate(d) * .02) * dt; s.credits = Math.max(0, s.credits - loss);
      if (!src || this.rnd() < .4) src = d; } }
    if (!this.hacked) s.virT = VIRUS.first; else if (s.virOk = s.stats.time + VIRUS.calm, src && !this.busy && !this.ab('schott') && (s.virT = (s.virT ?? VIRUS.first) - dt) <= 0) { // im Minispiel steht der Zähler
      s.virT = VIRUS.step; const c = this.hacked < VIRUS.max ? [...this.dev.values()].filter(x => isServer(x.d) && x.d.on && !x.d.imm && x.d.nd === src.nd) : []; if (c.length) { { const q = c[Math.floor(this.rnd() * c.length)].d; q.hack = 1; this.hold(q); } this.emit('alert', { t: 'Der Virus ist auf einen weiteren Server gesprungen!', bad: 1 }); }
    }
    this.faults = [...this.dev.values()].filter(x => x.d.fault || x.d.trip).length + this.gens.filter(e => !e.on).length + this.hubs().filter(e => e.trip).length + s.ents.filter(e => e.glow).length;
    // Aufträge
    s.offerT -= dt; if (s.offerT <= 0) this.rollOffers();
    for (const j of s.jobs) j.t = Math.max(0, j.t - dt);
    this.acc += dt; if (this.acc > 1) { this.acc = 0; if (!s.fremd) { this.checkRackJobs(); this.checkRanks(); this.homeCheck(); } }
    this.questT = (this.questT || 0) + dt; if (this.questT > 1.2) this.checkQuest(); if (!this.s.tix && this.quest.id === 'ticket') this.firstTicket();
  }
  // ---------- Kommandozentrale: Rechenleistung verteilen ----------
  get dataJobs() { return this.s.jobs.filter(j => j.type === 'harvest'); }
  freeShare() { const h = this.s.share; return Math.max(0, 1 - (h.res + h.sec + (this.dataJobs.length ? h.jobs : 0)) / 100); } // ohne Datenauftrag verkauft der Auftragsanteil mit
  setShare(k, v) { const h = this.s.share, rest = 100 - Object.keys(h).reduce((a, q) => a + (q === k ? 0 : h[q]), 0); h[k] = Math.max(0, Math.min(rest, Math.round(v / 5) * 5)); this.update(0); return h[k]; }
  get shield() { return this.rate ? Math.min(.9, this.s.share.sec * .018) : 0; } // 50 % reichen für 90 % weniger Störungen
  get hilfe() { return this.s.share.res / 25; } // Freie Rechenzeit für die Nachbarschaft: je 25 % wächst das Vertrauen einmal schneller
  work(dt) {
    const h = this.s.share;
    if (this.dataJobs.length && this.rate) { const n = this.rate * h.jobs / 100 * dt; if (n) for (const j of this.dataJobs) { j.have += n; if (j.have >= j.need) { this.finish(j); this.emit('jobs'); } } }
    this.histT = (this.histT || 0) - dt; if (this.histT <= 0) { this.histT = 3; (this.hist ||= []).push(this.income || 0); if (this.hist.length > 60) this.hist.shift(); }
  }
  // ---------- Quests, Müll, Stil ----------
  get quest() { const q = questAt(this, this.s.quest); this.s.qid = q.id; return q; }
  questP() { const [a, b] = this.quest.p(this); return [Math.min(a, b), b]; }
  checkQuest(force) {
    if (this.s.fremd) return false; const [a, b] = this.questP(); if (a < b && !force) return false; const q = this.quest; this.s.quest++; this.questT = 0; this.questVor(); const v = this.questPay(q); if (v) this.earn(v, 'extra'); this.merk('Ziel: ' + q.t);
    for (const k of q.items || []) this.give(k, 1, `Ziel „${q.t}“`); if (q.core) this.addCores(q.core); this.emit('quest', { ...q, c: v }); return true;
  }
  // Große Ziele, die schon erfüllt sind, wenn sie drankommen, fallen still weg. Sonst hagelt es Belohnungen für längst Getanes
  questVor() { while (this.s.quest < QUESTS.length - 1 && QUESTS[this.s.quest].big && this.questP()[0] >= this.questP()[1]) this.s.quest++; }
  questPay(q = this.quest) { return q.big ? Math.round(this.lohn(q.c)) : q.c; } // große Ziele zahlen in Minuten Einkommen
  clean(id) {
    const m = this.s.mess.find(m => m.id === id); if (!m) return null; this.s.mess = this.s.mess.filter(x => x !== m); this.messAt.delete(m.cx + ',' + m.cz);
    const st = this.s.stats, v = Math.round(m.v * (.7 + this.rnd() * .8)); st.cleaned = (st.cleaned || 0) + 1; this.earn(v, 'extra'); this.tat('putz', 1, 'putz');
    let item = null; if (m.t === 3 || (m.t === 1 && this.rnd() < .5)) this.give(item = m.t === 3 ? 'ram1' : 'cpu1'); if (m.g) { if (!/^l_/.test(m.g)) this.give(item = m.g); else if (!this.legGive(m.g)) this.give(item = 'crate'); } this.emit('mess'); return { v, item };
  }
  styles() { return new Set(this.s.ents.filter(e => e.kind === 'deko').map(e => e.item)).size; }
  refill(e, dt) { // Gedrückt halten: Ladung steigt, kostet anteilig (nie mehr, als da ist)
    const it = info(e.item), n = Math.min(1 - e.charge, dt / 2.4); if (!it.care || n <= 0) return false;
    e.charge += n; if (e.charge > .999) e.charge = 1; this.s.credits = Math.max(0, this.s.credits - this.fuel(e) * n); if (e.charge > .3) e.warn = 0; return true;
  }
  fuel(e) { const it = info(e.item); return it.refill ? it.price * .04 * (this.ab('tank') ? .5 : 1) : 0; } // einmal volltanken
  canCrank(e) { return !!info(e.item).care && !e.trip && e.charge < .95; }
  crank(e, rank) { // Anlasser: voll geladen, guter Rang spart Kosten und gibt Turbo (kein Verbrauch)
    const it = info(e.item), low = e.charge < .6, cost = Math.min(this.s.credits, Math.round(this.fuel(e) * (1 - e.charge) * { S: .5, A: .75, B: 1, C: 1 }[rank])), t = { S: 180, A: 90, B: 30, C: 0 }[rank]; this.s.credits -= cost; e.charge = 1; e.warn = e.nach = 0; if (this.ab('imtakt')) for (const o of this.gens) if (o !== e && info(o.item).care && !o.trip) o.charge = Math.min(1, o.charge + .25); if (low) this.tat('strom', { S: 3, A: 2.5, B: 2, C: 1.5 }[rank], 'strom:' + e.item); e.turbo = Math.max(e.turbo || 0, t); this.s.stats.cranks = (this.s.stats.cranks || 0) + 1; const s = rank === 'S' && !!low, core = s ? this.sRank() : 0; this.update(0); return { cost, t, core, s };
  }
  hold(d) { if (this.ab('reserve')) d.res = 120; if (this.hatZwei(d)) d.res = Math.max(d.res || 0, 45); }
  fault(d, t, kind = 'short') { d.fault = kind; this.hold(d); this.emit('alert', { t, bad: 1 }); }
  // Hitze gehört zum Rack, nicht zum einzelnen Server: es glüht höchstens einmal, läuft gedrosselt weiter und hat danach lange Ruhe. Mit mehr Kühlung geht es von selbst weg
  heatTick(dt) {
    const s = this.s; s.heatT = Math.max(0, (s.heatT || 0) - dt); for (const e of s.ents) { if (e.kind !== 'rack') continue; if (e.rest > 0) e.rest -= dt; if (e.glow) { if (e.temp < 72) { e.glow = false; this.emit('cooled', e); } continue; }
      e.hotT = e.temp > HEAT.at && !(e.rest > 0) ? (e.hotT || 0) + dt : 0; if (e.hotT > HEAT.wait && !s.heatT && !this.busy) this.overheat(e); }
  }
  overheat(e) { e.glow = true; e.hotT = 0; this.s.heatT = HEAT.gap; this.emit('alert', { t: `Rack ${this.s.ents.filter(q => q.kind === 'rack').indexOf(e) + 1} glüht. Einmal abkühlen reicht fürs ganze Rack, ein Kühlmodul hilft auf Dauer`, bad: 1 }); }
  // Hebel 88: alles Kaputte auf einmal. Gibt zurück, wie viel es war, oder wie lange er noch klemmt
  hebel() { const s = this.s, t = (s.hebT || 0) - s.stats.time; if (t > 0) return { t }; const L = [...this.ent.values(), ...[...this.dev.values()].map(x => x.d)].map(q => q.id).filter(id => this.broken(id)); if (!L.length) return { n: 0 }; for (const id of L) this.repair(id); s.hebT = s.stats.time + 720; return { n: L.length }; }
  repair(uid) {
    const e = this.ent.get(uid); if (e) { if (e.kind === 'rack') for (const q of this.ab('vorrat') ? this.s.ents.filter(q => q.kind === 'rack') : [e]) { q.glow = false; q.hotT = 0; q.rest = HEAT.rest; q.temp = Math.min(q.temp, 48); } else { e.trip = false; e.over = -30; } } else { const { d } = this.dev.get(uid); if (d.trip) d.over = -30; if (d.hack) { d.imm = VIRUS.safe; this.s.virT = Math.max(this.s.virT || 0, VIRUS.rest); } d.fault = false; d.hack = 0; d.trip = false; } // nach einer Überlastung bleibt etwas Luft zum Umstecken
    this.s.stats.repairs++; this.update(0); this.emit('fixed', uid);
  }
  brokenKind(uid) { if (this.ent.get(uid)?.glow) return 'heat'; if (this.ent.get(uid)?.trip) return 'load'; const d = this.dev.get(uid)?.d; return !d ? null : d.hack ? 'virus' : d.trip ? 'load' : d.fault ? 'short' : null; }
  fixPay(rank, bonus = 0) { return this.lohn(.3) * ({ S: 2.4, A: 1.5, B: 1, C: .5 }[rank] + bonus * .6) * (1 + this.leg('fix')); }
  repairAs(uid, rank, bonus) { // mit Minispiel: Lohn nach Rang
    const kind = this.brokenKind(uid); if (kind) this.repair(uid); const v = Math.round(this.fixPay(rank, bonus)), st = this.s.stats; this.earn(v, 'fix'); st.fixS = (st.fixS || 0) + (rank === 'S' ? 1 : 0); this.megaFall(); const core = rank === 'S' ? this.sRank() : 0; this.tat('fix', { S: 4, A: 3.2, B: 2.5, C: 1.6 }[rank], 'fix:' + kind); return { v, kind, core };
  }
  broken(uid) { const e = this.ent.get(uid); if (e) return !!(e.trip || e.glow); const d = this.dev.get(uid)?.d; return !!d && !!(d.fault || d.hack || d.trip); }

  // Ein neuer Server zählt, sobald er zum ersten Mal läuft und mehr laufen als je zuvor
  newServers() { const s = this.s, on = [...this.dev.values()].map(x => x.d).filter(d => isServer(d) && d.on); if (on.length && !s.first) this.erster(on[0]); while (on.length > (s.peakS || 0)) { s.peakS = (s.peakS || 0) + 1; const d = on.at(-1); this.tat('bau', 1, 'srv:' + d.item); this.merk('Server ' + s.peakS); } }

  // ---------- Geld ----------
  earn(v, woher = 'extra') { this.s.credits += v; this.s.runEarned += v; this.s.stats.earned += v; this.zeitGeld(woher, v); } // Geld bringt nie Erfahrung, die kommt nur aus dem Tun
  buy(k, n = 1) {
    const it = ITEMS[k], cost = this.cost(k) * n; if (k === 'd_lager' && (this.lagerDa() || this.s.inv[k] || n > 1)) return false; if (this.s.level < it.lvl || this.s.credits < cost) return false; this.s.credits -= cost;
    this.merkNeu('Kauf: ' + it.name); if (this.auf9()) this.rampe(k, n); else this.give(k, n); return true;
  }
  // Klonen: dasselbe Gerät samt Teilen noch einmal kaufen
  cloneCost(k) { const L = k.split('|'); return { v: L.reduce((a, p) => a + this.cost(p), 0), lvl: Math.max(...L.map(p => ITEMS[p].lvl)) }; }
  clone(k) { const { v, lvl } = this.cloneCost(k); if (info(k).cat === 'rare' || k === 'd_lager' || this.s.level < lvl || this.s.credits < v) return false; this.s.credits -= v; if (this.auf9()) this.rampe(k); else this.give(k); return true; }
  scrapTier() { return ortOf(this.s.level); } // Stufe der Teile im Schrott
  cost(k) { return Math.round((k === 'scrap' ? SCRAP[this.scrapTier()] : ITEMS[k].price) * this.mod('price') * (this.ab('rabatt') ? .95 : 1) * (1 - this.leg('price'))); }
  sellValue(k) { return Math.floor(k.split('|').reduce((a, p) => a + (ITEMS[p].cat === 'job' ? 0 : p === 'scrap' ? this.cost(p) * .5 : Math.min(ITEMS[p].price, this.cost(p))), 0) * this.resale); }
  get resale() { return Math.max(this.friend('ox') ? .7 : .6, this.ab('eisen') ? .75 : 0); }
  sell(k) { const v = this.sellValue(k); if (!v || !this.take(k)) return 0; this.s.credits += v; return v; }
  buyInfra(which) {
    if (which === 'room') return this.moveTo(this.homeInit().own + 1); const L = { uplink: UPLINK }[which], n = L[this.s[which] + 1]; if (!n || this.s.credits < n.cost || (n.lvl && this.s.level < n.lvl)) return false;
    this.s.credits -= n.cost; this.tat('kern', 2, which + this.s[which]); this.merk('Uplink Stufe ' + (this.s[which] + 1));
    this.s[which]++; this.rebuild(); this.emit('panel'); this.emit('cables'); return true;
  }
  // Was die Vormieter liegen ließen
  moveMess(n) { const c = []; for (let i = 0; c.length < 12 && i < 400; i++) { const x = Math.floor(this.rnd() * n.w), z = Math.floor(this.rnd() * n.d); if (!this.cells.has(x + ',' + z) && !(x < 9 && z < 2) && !(x < 3 && z < 9) && !unterKlappe(x, z, n) && !c.some(q => q[0] === x && q[1] === z)) c.push([x, z]); } this.s.mess.push(...spawnMess(c, n.cost / 300)); }

  // ---------- Aufträge ----------
  rollOffers() {
    const s = this.s, R = this.lohn(1.3) * this.mod('job'), pick = a => a[Math.floor(this.rnd() * a.length)], servers = [...this.dev.values()].filter(x => isServer(x.d)).length;
    const kinds = ['sort', ...(servers ? ['harvest'] : []), ...(servers > 1 ? ['neat'] : []), ...(servers > 2 ? ['rack'] : []), ...(s.level > 1 ? ['route'] : [])], fresh = s.level > 1 && !s.stats.routes && !s.jobs.some(j => j.type === 'route');
    s.offerT = 240; s.offers = Array.from({ length: 3 }, (_, i) => {
      const type = i === 0 ? 'sort' : i === 1 && fresh ? 'route' : pick(kinds), o = { id: this.id(), type, client: pick(CLIENTS), have: 0, t: 300 };
      if (type === 'sort') Object.assign(o, { need: 1, pay: R * .8, text: 'Kiste mit Datensplittern nach Farben sortieren', t: 180 });
      if (type === 'harvest') { const need = Math.max(200, Math.ceil(this.rate * 170 / 50) * 50); Object.assign(o, { need, pay: R * .9, text: `${need.toLocaleString('de-DE')} TB Rechenleistung liefern` }); }
      if (type === 'route') Object.assign(o, { need: 1, pay: R * .85, text: 'Netz knacken: Leitungen drehen, bis jede Lampe Strom hat', t: 240 });
      if (type === 'neat') { const need = 2 + Math.floor(this.rnd() * 3); Object.assign(o, { need, pay: R * (.4 + need * .12), text: `${need} Kabel mit drei Sternen verlegen` }); }
      if (type === 'rack') { const need = Math.min(6, 2 + Math.floor(s.level / 2)); Object.assign(o, { need: 1, n: need, q: 80, pay: R * 1.6, text: `Ein Rack mit ${need} laufenden Servern und mindestens 80 % Ordnung`, t: 480 }); }
      o.pay = Math.round(o.pay); o.t0 = o.t; return o; });
    this.emit('jobs');
  }
  // Nachverhandeln: mehr Lohn, weniger Zeit. Einmal je Angebot
  haggle(id) { const o = this.s.offers.find(o => o.id === id); if (!o || o.feil || !this.ab('feil')) return false; o.feil = 1; o.pay = Math.round(o.pay * 1.3); o.t = Math.round(o.t * .67); o.t0 = o.t; this.emit('jobs'); return true; }
  // Um Geduld bitten: die Expresszeit beginnt von vorn. Einmal je Auftrag
  patience(id) { const j = this.s.jobs.find(j => j.id === id); if (!j || j.ged || !this.ab('geduld')) return false; j.ged = 1; j.t = j.t0 || 300; this.emit('jobs'); return true; }
  accept(id) {
    const o = this.s.offers.find(o => o.id === id); if (!o || this.s.jobs.length >= this.jobMax) return false;
    this.s.offers = this.s.offers.filter(x => x !== o); this.s.jobs.push(o); if (o.type === 'sort') this.give('shards'); if (o.type === 'harvest' && !this.s.share.jobs) this.setShare('jobs', 25);
    if (!this.s.offers.length) this.s.offerT = Math.min(this.s.offerT, 20); this.checkRackJobs(); this.emit('jobs'); return true;
  }
  jobProgress(type, n) { for (const j of [...this.s.jobs]) if (j.type === type) { j.have += n; if (j.have >= j.need) this.finish(j); if (type === 'sort') break; } this.emit('jobs'); }
  rackOrder(e) { const ids = new Set(e.devs.map(d => '' + d.id)), c = this.s.cables.filter(c => ids.has(c.b.split(':')[0])); return c.length ? c.reduce((a, c) => a + c.q.score, 0) / c.length : 0; }
  checkRackJobs() { for (const j of [...this.s.jobs]) if (j.type === 'rack' && this.s.ents.some(e => e.kind === 'rack' && e.devs.filter(d => isServer(d) && d.on).length >= j.n && this.rackOrder(e) >= j.q)) { this.finish(j); this.emit('jobs'); } }
  finish(j) { this.s.stats.jobs = (this.s.stats.jobs || 0) + 1; const fast = j.t > 0, v = Math.round(j.pay * (fast ? 1.5 : 1) * (1 + .03 * this.styles()) * (1 + .04 * this.loyal(j.client)) * (1 + this.leg('job'))); { const a = this.loyal(j.client); this.s.rep[j.client] = (this.s.rep[j.client] || 0) + 1; if (this.loyal(j.client) > a) this.emit('loyal', { c: j.client, n: a + 1 }); } this.tat('job', 1, 'job:' + j.type); this.s.jobs = this.s.jobs.filter(x => x !== j); this.s.tut.jobs++; this.earn(v, 'job'); this.emit('jobdone', { j, v, fast }); if (!this.s.offers.length) this.rollOffers(); return v; }

  // ---------- Sortiertisch ----------
  startSort(k) {
    if (this.s.sort || !this.take(k)) return false; const T = this.scrapTier() + 1, r = this.rnd, items = [];
    for (let i = 0; i < (k === 'scrap' ? 10 : 12); i++) {
      let bin, item = null;
      if (k === 'scrap') { const x = r(); bin = i < (this.leg('rein') ? 2 : this.ab('kiste') ? 5 : 7) ? 3 : x < .4 ? 0 : x < .84 || T < 2 ? 1 : 2; if (bin < 3) { const t = Math.max(1, (r() < .7 ? T : T - 1) - (bin === 2)); item = ['cpu', 'ram', 'gpu'][bin] + t; } } else bin = Math.floor(r() * 4);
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
    if (it.bin !== bin) { if (this.ab('finger') && !S.frei) { S.frei = 1; return { ok: false, frei: 1 }; } S.combo = 0; S.miss++; return { ok: false }; }
    S.combo++; S.best = Math.max(S.best, S.combo); S.items = S.items.filter(i => i !== it); this.s.stats.sorted++;
    const f = (1 + this.leg('sort')) * this.lohn(1), art = S.kind === 'scrap' ? 'schrott' : 'job'; let v = 0; if (time < 1e9) this.tat('sort', 1, it.item ? 'sort:' + it.item : 'sort');
    if (it.item) this.give(it.item); else { v = (art === 'job' ? .018 : .03) * f * (1 + Math.min(1, S.combo * .08)); this.earn(v, art); }
    if (it.lucky) { const x = .12 * f; this.earn(x, art); v += x; }
    let done = null; if (!S.items.length) { this.s.sort = null; done = { perfect: S.miss === 0, rank: S.miss ? (S.miss < 3 ? 'B' : 'C') : time <= this.sortPar(S) ? 'S' : 'A' }; if (done.rank === 'S') done.core = this.sRank(); if (done.perfect) { done.bonus = .15 * f * (done.rank === 'S' ? 2 : 1); this.earn(done.bonus, art); } if (S.kind === 'shards') this.jobProgress('sort', 1); else this.s.stats.scrap = (this.s.stats.scrap || 0) + 1; this.emit('sort'); }
    return { ok: true, v, combo: S.combo, done, item: it.item, lucky: it.lucky };
  }

  // Blitz über der Stadt: lädt jeden Blitzfänger voll
  lightning() { if (this.gewOpen()) return 0; /* am Turm schlägt es nach eigenen Regeln ein */ const L = this.gens.filter(e => info(e.item).storm && !e.trip); for (const e of L) { e.charge = 1; e.warn = 0; } if (L.length) { this.s.stats.bolts = (this.s.stats.bolts || 0) + 1; this.update(0); this.emit('bolt', L); } return L.length; }

  // ---------- Neustart ----------
  chromeGain() { const v = this.s.runEarned; return Math.floor(v < 1e8 ? Math.sqrt(v / 500000) : 14.14 * (v / 1e8) ** .27); } // jenseits von 100 Millionen wächst es langsamer
  canMove() { return !!(this.s.alt || this.s.ende) && this.s.level >= 8 && this.chromeGain() > 0; } // neue Spielstände erst nach dem Finale
  relocate(to = 's7') { if (!this.canMove() || !SECTORS[to]) return false; const st = this.s.stats; st.moves++; { const { light, firm } = this.s; const { alt, m, erst, zeit, first, drone, rep, genSeen, hi, hunt, pity, fun, gal, boss, bossAt, chat, dive, brain, spent, look, fans, foto, seen, tenLv, sector = 's7' } = this.s, crate = this.s.inv.crate || 0, kist = this.s.kist, done = { ...this.s.done, [sector]: Math.min(STARS, (this.s.done?.[sector] || 0) + 1) }, rare = [...RARE, ...LEGS].filter(k => this.s.inv[k] || this.s.ents.some(e => e.item === k)); this.s = Object.assign(newState(this.s.chrome + this.chromeGain(), st), { light, firm, alt, m, erst, zeit, first, drone, rep, genSeen, hi, hunt, pity, fun, gal, boss, bossAt, chat, dive, brain, spent, look, fans, foto, seen, tenLv, done, sector: to, home: { own: 0, at: {}, ok: this.s.home?.ok || {}, li: {} }, mega: this.s.mega, finds: this.s.finds, board: this.s.board }); Object.assign(this.s.light, { a: SECTORS[to].a, b: SECTORS[to].b }); this.storm = 0; for (const k of rare) this.s.inv[k] = 1; if (crate) this.s.inv.crate = crate, this.s.kist = kist; this.grow(); this.moveIn(); this.ghostOn = false; } this.s.quest = GOAL; this.s.qid = ''; this.s.mess = this.s.mess.slice(0, 5); this.rebuild(); this.rollOffers(); return true; }
}
for (const M of [KOENNEN, VERTEIL, FUNKPLATZ, TICKETS, PROBE, WEGE, RENNEN, HAUS, TEAM, WACHE, BLITZ, NOTFALL, WOLKE, ORBITAL, MONDREGEL, FINALE, KUERREGEL, ARCHIV, WASSER, GAST, WAERME, FILMREGEL, BAUPLAN, LAGER, GROW, BRAIN, NETWORK, PLACE, LEGEND, MEGAS, FINDER, CITYLIFE]) for (const k in M) if (Object.hasOwn(Game.prototype, k)) throw Error('Doppelter Name in der Simulation: ' + k); else Object.defineProperty(Game.prototype, k, Object.getOwnPropertyDescriptor(M, k)); // ein Teil darf dem anderen nichts überschreiben

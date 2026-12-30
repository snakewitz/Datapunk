// Orte: umziehen, zurückziehen und sich an jedem Ort ein Zuhause machen. Drei Ziele je Ort, jedes bringt für immer mehr Erlös.
import { ROOMS, CELL } from './data.js';
import { LEGP } from './legends.js';
export const HOMEB = .04; // Erlös je erreichtem Ziel
// Ziel: [Text, Zähler aus der Statistik oder Funktion, Menge]. Zähler gelten nur für die Zeit an diesem Ort.
const on = g => [...g.dev.values()].filter(x => x.d.on && x.d.parts).length, kw = g => g.wattCap / 1000, tidy = g => Math.round(g.order), racks = g => g.s.ents.filter(e => e.kind === 'rack').length;
export const HOMES = [
  [['5 Server am Laufen', on, 5], ['6-mal aufräumen', 'cleaned', 6], ['3 Aufträge erledigen', 'jobs', 3]],
  [['12 Server am Laufen', on, 12], ['25 Kabel verlegen', 'cables', 25], ['Ordnung 80 halten', tidy, 80]],
  [['20 Server am Laufen', on, 20], ['10 Aufträge erledigen', 'jobs', 10], ['4 Herzen von Nachbarn', 'chats', 4]],
  [['5 Viertel wachsen lassen', 'distups', 5], ['3 Racks besprühen', 'sprays', 3], ['6 Kabelfotos machen', 'fotos', 6]],
  [['20-mal eine Stromquelle anwerfen', 'cranks', 20], ['30 kW Strom', kw, 30], ['8 Geister fangen', 'ghosts', 8]],
  [['45 Server am Laufen', on, 45], ['15-mal Rang S', 'srank', 15], ['10 Racks aufstellen', racks, 10]],
  [['4 Mieter aufnehmen', 'tenants', 4], ['Ordnung 92 halten', tidy, 92], ['20 Störungen beheben', 'repairs', 20]],
  [['90 kW Strom', kw, 90], ['12 Netze knacken', 'routes', 12], ['8 Pakete vom Kurier', 'couriers', 8]],
  [['70 Server am Laufen', on, 70], ['20 Schichten in der Datenmine', 'layers', 20], ['12-mal schmelzen', 'melts', 12]],
  [['15 Viertel wachsen lassen', 'distups', 15], ['4 Endgegner besiegen', 'bosses', 4], ['200 kW Strom', kw, 200]],
  [['100 Server am Laufen', on, 100], ['40-mal Rang S', 'srank', 40], ['Ordnung 97 halten', tidy, 97]],
];
export const PLACE = {
  homeInit() { const s = this.s, h = s.home ||= { own: s.room, at: {}, ok: {}, li: {} }; h.own = Math.max(h.own, s.room); if (!h.at[s.room]) h.at[s.room] = { ...s.stats }; return h; },
  homeP(i, n) { const h = this.homeInit(), [, k, need] = HOMES[i][n]; if (h.ok[i]?.[n]) return [need, need]; if (typeof k === 'function') return [i === this.s.room ? Math.min(need, k(this)) : 0, need]; const b = h.at[i]; return [b ? Math.max(0, Math.min(need, Math.floor((this.s.stats[k] || 0) - (b[k] || 0)))) : 0, need]; },
  homeN(i) { return i === undefined ? HOMES.reduce((a, _, j) => a + this.homeN(j), 0) : (this.s.home?.ok[i] || []).filter(Boolean).length; },
  // Prüft die Ziele des Orts, an dem man wohnt
  homeCheck() { const h = this.homeInit(), i = this.s.room; for (let n = 0; n < 3; n++) { const o = h.ok[i] ||= [0, 0, 0]; if (o[n]) continue; const [a, b] = this.homeP(i, n); if (a >= b) { o[n] = 1; const all = this.homeN(i) === 3, core = 2 + Math.floor(i / 2) + (all ? 5 : 0); this.addCores(core); this.emit('home', { i, n, t: HOMES[i][n][0], core, all }); if (all) this.legGive(LEGP[i]); } } },
  // Warum geht der Umzug nach i gerade nicht? null: er geht
  moveWhy(i) {
    const s = this.s, r = ROOMS[i], h = this.homeInit(); if (!r || i === s.room) return 'Hier wohnst du schon.'; if (i > h.own + 1) return `Erst ${ROOMS[h.own + 1].name}`; if (i > h.own) { if (s.level < r.lvl) return `Ab Level ${r.lvl}`; if (s.credits < r.cost) return 'Zu wenig Credits'; }
    if (r.w < this.room.w && s.ents.some(e => this.cellsOf(e).some(([x, z]) => x >= r.w || z >= r.d))) return 'Deine Sachen passen dort nicht hinein'; return null;
  },
  cellsOf(e) { const c = []; for (const [k, v] of this.cells) if (v === e) c.push(k.split(',').map(Number)); return c.length ? c : [[e.cx, e.cz]]; },
  // Die Spedition baut alles am selben Fleck wieder auf. Nur Kabel an Süd- und Ostwand kommen zurück ins Gepäck.
  moveTo(i) {
    if (this.moveWhy(i)) return false; const s = this.s, h = s.home, first = i > h.own, from = s.room, n = ROOMS[i], W = Math.min(this.room.w, n.w) * CELL - 1, D = Math.min(this.room.d, n.d) * CELL - 1; this.removeCables(s.cables.filter(c => c.pts.some(p => p[0] >= W || p[2] >= D)), true);
    h.li[from] = { a: s.light.a, b: s.light.b }; const L = h.li[i] || { a: n.pal[0], b: n.pal[1] }; s.light.a = L.a; s.light.b = L.b; s.mess = first ? [] : s.mess.filter(m => m.cx < n.w && m.cz < n.d);
    if (first) { s.credits -= n.cost; h.own = i; this.moveMess(n); } s.room = i; this.homeInit(); s.stats.homes = Math.max(s.stats.homes || 1, h.own + 1); this.rebuild(); this.emit('room', { from, to: i, first }); this.emit('cables'); return true;
  },
};

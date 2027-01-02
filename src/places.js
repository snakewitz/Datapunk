// Orte: umziehen, zurückziehen und sich an jedem Ort ein Zuhause machen. Drei Ziele je Ort, jedes ist ein Andenken und bringt ein klein wenig mehr Erlös.
import { wandPlatz } from './verteil.js';
import { ROOMS, CELL } from './data.js';
import { LEGP } from './legends.js';
export const HOMEB = .01; // Erlös je erreichtem Ziel
// Ziel: [Text, Zähler aus der Statistik oder Funktion, Menge]. Zähler gelten nur für die Zeit an diesem Ort.
const on = g => [...g.dev.values()].filter(x => x.d.on && x.d.parts).length, kw = g => g.wattCap / 1000, tidy = g => Math.round(g.order), racks = g => g.s.ents.filter(e => e.kind === 'rack').length;
export const HOMES = [
  [['5 Server am Laufen', on, 5], ['6-mal aufräumen', 'cleaned', 6], ['3 Aufträge erledigen', 'jobs', 3]],
  [['8 Server am Laufen', on, 8], ['25 Kabel verlegen', 'cables', 25], ['Ordnung 80 halten', tidy, 80]],
  [['11 Server am Laufen', on, 11], ['10 Aufträge erledigen', 'jobs', 10], ['4 Herzen von Nachbarn', 'chats', 4]],
  [['5 Viertel wachsen lassen', 'distups', 5], ['3 Racks besprühen', 'sprays', 3], ['6 Kabelfotos machen', 'fotos', 6]],
  [['20-mal eine Stromquelle anwerfen', 'cranks', 20], ['30 kW Strom', kw, 30], ['8 Geister fangen', 'ghosts', 8]],
  [['20 Server am Laufen', on, 20], ['15-mal Rang S', 'srank', 15], ['6 Racks aufstellen', racks, 6]],
  [['4 Mieter aufnehmen', 'tenants', 4], ['Ordnung 92 halten', tidy, 92], ['20 Störungen beheben', 'repairs', 20]],
  [['90 kW Strom', kw, 90], ['12 Netze knacken', 'routes', 12], ['8 Pakete vom Kurier', 'couriers', 8]],
  [['30 Server am Laufen', on, 30], ['20 Schichten in der Datenmine', 'layers', 20], ['12-mal schmelzen', 'melts', 12]],
  [['15 Viertel wachsen lassen', 'distups', 15], ['4 Endgegner besiegen', 'bosses', 4], ['200 kW Strom', kw, 200]],
  [['40 Server am Laufen', on, 40], ['40-mal Rang S', 'srank', 40], ['Ordnung 97 halten', tidy, 97]],
];
export const PLACE = {
  homeInit() { const s = this.s, h = s.home ||= { own: s.room, at: {}, ok: {}, li: {} }; h.own = Math.max(h.own, s.room); if (!h.at[s.room]) h.at[s.room] = { ...s.stats }; return h; },
  homeP(i, n) { const h = this.homeInit(), [, k, need] = HOMES[i][n]; if (h.ok[i]?.[n]) return [need, need]; if (typeof k === 'function') return [i === this.s.room ? Math.min(need, k(this)) : 0, need]; const b = h.at[i]; return [b ? Math.max(0, Math.min(need, Math.floor((this.s.stats[k] || 0) - (b[k] || 0)))) : 0, need]; },
  homeN(i) { return i === undefined ? HOMES.reduce((a, _, j) => a + this.homeN(j), 0) : (this.s.home?.ok[i] || []).filter(Boolean).length; },
  // Prüft die Ziele des Orts, an dem man wohnt
  homeCheck() { const h = this.homeInit(), i = this.s.room; for (let n = 0; n < 3; n++) { const o = h.ok[i] ||= [0, 0, 0]; if (o[n]) continue; const [a, b] = this.homeP(i, n); if (a >= b) { o[n] = 1; const all = this.homeN(i) === 3, core = 2 + Math.floor(i / 2) + (all ? 5 : 0); this.addCores(core); this.merk('Zuhause: ' + HOMES[i][n][0]); this.emit('home', { i, n, t: HOMES[i][n][0], core, all }); if (all) this.legGive(LEGP[i]); } } },
  // Warum geht der Umzug nach i gerade nicht? null: er geht
  moveWhy(i) {
    const s = this.s, r = ROOMS[i], h = this.homeInit(); if (s.fremd) return 'Erst fährst du nach Hause.'; if (!r || i === s.room) return 'Hier wohnst du schon.'; if (i > h.own + 1) return `Erst ${ROOMS[h.own + 1].name}`; if (i > h.own) { const A = this.moveAsk(i).find(a => !a.ok); if (A) return A.t; if (s.credits < r.cost) return 'Zu wenig Credits'; }
    return null;
  },
  // Was am kleineren Ort keinen Platz hat, kommt beim Umzug ins Gepäck
  zuGross(i) { const r = ROOMS[i]; return this.s.ents.filter(e => e.kind === 'hub' ? !wandPlatz(r, i, e.cx, e.cz, e.rot) : e.cx != null && this.cellsOf(e).some(([x, z]) => x >= r.w || z >= r.d)); },
  // Was ein neuer Ort außer Geld verlangt: in der Garage die Nachtprobe und Wohnturm 9, danach zwei der drei Ziele am jetzigen Ort
  moveAsk(i) { const s = this.s; if (i === 1) return [{ t: 'Nachtprobe geschafft', ok: !!s.m.probe }, { t: 'Wohnturm 9 am Netz', ok: !!this.distOn('wohn') }]; if (i === 2) return [{ t: 'Hochwassernacht überstanden', ok: !!s.m.flut }, { t: 'Vertrauen 2 im Hafen', ok: this.trust('hafen') >= 2 }]; if (i === 3) return [{ t: 'Turnierabend geschafft', ok: !!s.m.turnier }, { t: 'Vertrauen 2 in den Spielhallen', ok: this.trust('spiel') >= 2 }]; if (i === 4) return [{ t: 'Premiere geschafft', ok: !!s.m.premiere }, { t: 'Vertrauen 2 bei den Filmstudios', ok: this.trust('film') >= 2 }]; if (i === 5) return [{ t: 'Steckertest bestanden', ok: !!s.m.stecker }, { t: 'Vertrauen 2 im Klinikviertel und bei der Magnetbahn', ok: this.trust('klinik') >= 2 && this.trust('bahn') >= 2 }]; if (i === 6) return [{ t: 'In der Rennnacht unter den ersten zwei', ok: !!s.m.rennen }, { t: 'Vertrauen 4 an der Börse', ok: this.trust('boerse') >= 4 }]; if (i === 7) return [{ t: 'Eine Nacht mit vollem Haus', ok: !!s.m.voll }, { t: 'Vertrauen 2 bei den Traumsalons', ok: this.trust('traum') >= 2 }]; if (i === 8) return [{ t: 'Den Sturm überstanden', ok: !!s.m.sturm }, { t: 'Vertrauen 2 bei der Stadtwache', ok: this.trust('wache') >= 2 }]; if (i === 9) return [{ t: 'Die teuerste Stunde gemeistert', ok: !!s.m.stunde }, { t: 'Vertrauen 2 im Androidenwerk', ok: this.trust('werk') >= 2 }]; if (i === 10) return [{ t: 'Den Sonnensturm überstanden', ok: !!s.m.ssturm }, { t: `Zwei Kisten Vorrat für den Mond, ${Math.min(2, s.orb?.vor || 0)} sind oben`, ok: (s.orb?.vor || 0) >= 2 }]; const n = this.homeN(i - 1); return [{ t: `Zwei von drei Zielen hier, ${Math.min(2, n)} geschafft`, ok: n >= 2 }]; },
  cellsOf(e) { const c = []; for (const [k, v] of this.cells) if (v === e) c.push(k.split(',').map(Number)); return c.length ? c : [[e.cx, e.cz]]; },
  // Die Spedition baut alles am selben Fleck wieder auf. Nur Kabel an Süd- und Ostwand kommen zurück ins Gepäck.
  moveTo(i) {
    if (this.moveWhy(i)) return false; for (const e of this.zuGross(i)) this.removeEnt(e); const s = this.s, h = s.home, first = i > h.own, from = s.room, n = ROOMS[i], W = Math.min(this.room.w, n.w) * CELL - 1, D = Math.min(this.room.d, n.d) * CELL - 1; this.removeCables(s.cables.filter(c => c.pts.some(p => p[0] >= W || p[2] >= D)), true);
    h.li[from] = { a: s.light.a, b: s.light.b }; const L = h.li[i] || { a: n.pal[0], b: n.pal[1] }; s.light.a = L.a; s.light.b = L.b; s.mess = first ? [] : s.mess.filter(m => m.cx < n.w && m.cz < n.d);
    if (first) { s.credits -= n.cost; h.own = i; if (i === 1) this.give('g_kanal'); this.moveMess(n); this.tat('meister', .5, 'ort:' + i); this.merk('Ort: ' + n.name); } s.room = i; this.homeInit(); s.stats.homes = Math.max(s.stats.homes || 1, h.own + 1); this.rebuild(); this.emit('room', { from, to: i, first }); this.emit('cables'); return true;
  },
};

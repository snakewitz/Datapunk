// Die erste Hilfe im Team: Sami aus Wohnturm 9 baut Server nach deinem Bauplan, drückt lose Stecker fest und nimmt dir später Tickets ab.
// Abgegebenes wird gut, Eigenes wird perfekt. Sami kostet keinen Lohn, sondern lernt bei dir.
import { ITEMS, RACK_U } from './data.js';
import { HOTEL } from './haus.js';
const info = k => ITEMS[k.split('|')[0]];
export const SAMI = { bau: 26, auf: 8, ticket: 150, lv: 20, max: 3, stufe: [0, 8, 25, 60, 120], rang: ['C', 'B', 'B', 'A', 'A'] }; // Sekunden je Server und je Ticket, ab wann Aufträge verteilt werden, so viele warten höchstens, Arbeiten bis zur nächsten Stufe
export const STUFE = ['Lehrling', 'Geselle', 'Geselle', 'Meister', 'Meister'];
export const TEAM = { // s.team = { n: erledigt, bau: { k, e, n }, t: Sekunden an der laufenden Arbeit, L: abgegebene Tickets, tt }
  teamOpen() { return !!this.s.team; },
  teamTest() { const s = this.s; if (s.team || this.homeInit().own < HOTEL || !s.plan || !s.ents.some(e => e.kind === 'rack' && e.best >= 3)) return false; s.team = { n: 0, L: [], t: 0, tt: 0 }; this.merk('Sami kommt ins Team'); this.tat('bau', 1, 'sami'); this.emit('team', { st: 'da' }); return true; },
  samiLv() { const n = this.s.team?.n || 0; let l = 0; while (l + 1 < SAMI.stufe.length && n >= SAMI.stufe[l + 1]) l++; return l; },
  samiTempo() { return 1 + .25 * this.samiLv(); },
  // Was Sami nachbauen kann: jeder Server von dir, der komplett ist
  vorlagen() { const M = new Map(); for (const { d } of this.dev.values()) if (d.parts?.cpu && d.parts.ram) { const k = this.packed(d).split('|').filter(p => !/^oc\d/.test(p)).join('|'); if (k.split('|').some(p => ITEMS[p]?.cat === 'rare' || !ITEMS[p]?.price)) continue; M.set(k, (M.get(k) || 0) + 1); } return [...M].map(([k, n]) => ({ k, n, v: this.bauPreis(k) })).sort((a, b) => b.v - a.v); },
  bauPreis(k) { return k.split('|').reduce((a, p) => a + this.cost(p), 0); },
  // Ein Rack ist frei, wenn Platz ist und Stromleiste und Switch noch eine Buchse haben
  bauPlatz(e) { if (!e || e.ten || e.kind !== 'rack') return 0; let p = 0, n = 0; for (const d of e.devs) { const k = info(d.item).kind; if (k !== 'pdu' && k !== 'switch') continue; let f = 0; for (let i = 0; i < 8; i++) if (!this.used.has(`${d.id}:o${i}`)) f++; if (k === 'pdu') p += f; else n += f; } let u = 0, lauf = 0; const b = Array(RACK_U).fill(0); for (const d of e.devs) for (let i = 0; i < info(d.item).u; i++) b[d.slot + i] = 1; for (const x of b) { lauf = x ? 0 : lauf + 1; if (lauf === 2) { u++; lauf = 0; } } return Math.min(p, n, u); },
  bauRacks() { return this.s.ents.filter(e => this.bauPlatz(e) > 0); },
  bauAuftrag(k, id) { const T = this.s.team, e = this.ent.get(+id), n = this.bauPlatz(e); if (!T || !n || !this.vorlagen().some(q => q.k === k)) return false; T.bau = { k, e: e.id, n, von: n }; T.t = 0; this.emit('team', { st: 'los', e, n }); return true; },
  bauStopp() { if (!this.s.team?.bau) return false; delete this.s.team.bau; this.emit('team', { st: 'stopp' }); return true; },
  // Ein Server: kaufen, hineinschieben, Strom und Netz stecken
  samiBau() {
    const T = this.s.team, B = T.bau, e = this.ent.get(B.e), v = this.bauPreis(B.k); if (!e || !this.bauPlatz(e)) { delete T.bau; this.emit('team', { st: 'fertig', e, n: B.von - B.n }); return null; }
    if (this.s.credits < v) { if (!B.arm) { B.arm = 1; this.emit('team', { st: 'arm', v }); } return null; } B.arm = 0; let slot = -1; for (let y = RACK_U - 2; y >= 0; y--) if (this.slotFree(e, y, info(B.k).u)) { slot = y; break; } if (slot < 0) { delete T.bau; return null; }
    this.s.credits -= v; this.s.inv[B.k] = (this.s.inv[B.k] || 0) + 1; const d = this.mount(e, B.k, slot); if (!d) return null; d.hand = 1; let c = 0; for (const q of e.devs.filter(q => /^(pdu|switch)$/.test(info(q.item).kind))) { const a = d.id + (info(q.item).kind === 'pdu' ? ':p' : ':n'); if (this.used.has(a)) continue; const r = this.zipNext(q); if (r && !this.addCable(r.a, r.b, r.pts, 0).err) c++; }
    this.samiGut(); B.n--; this.emit('team', { st: 'bau', e, d, v, c, rest: B.n }); if (B.n <= 0 || !this.bauPlatz(e)) { delete T.bau; this.emit('team', { st: 'fertig', e, n: B.von - B.n }); } return d;
  },
  samiGut() { const T = this.s.team, l = this.samiLv(); T.n++; if (this.samiLv() > l) { this.merk('Sami: ' + STUFE[this.samiLv()]); this.emit('team', { st: 'stufe', l: this.samiLv() }); } },
  // ---------- Aufträge verteilen ----------
  gebenOpen() { return this.teamOpen() && this.s.level >= SAMI.lv; },
  gib(id) { const T = this.s.team, q = this.s.tix; if (!this.gebenOpen() || T.L.length >= SAMI.max) return false; const t = q?.L.find(t => t.id === +id); if (!t) return false; q.L = q.L.filter(x => x !== t); T.L.push(t); this.merkNeu('Aufträge verteilt'); this.emit('team', { st: 'nimmt', t }); return true; },
  samiTicket() { const T = this.s.team, t = T.L.shift(), rank = SAMI.rang[this.samiLv()], q = this.s.tix; if (!t) return; T.tt = 0; q.L.push(t); const v = Math.round(this.ticketPay(t, rank) * .7); q.L = q.L.filter(x => x !== t); this.earn(v, 'ticket'); this.trustAdd(t.d, .2); this.samiGut(); this.emit('team', { st: 'ticket', t, v, rank }); },
  teamTick(dt) {
    const s = this.s; if ((this.tmT = (this.tmT || 0) - dt) <= 0) { this.tmT = 2; this.teamTest(); } const T = s.team; if (!T || s.room !== HOTEL && s.room < HOTEL) return; const k = this.samiTempo();
    if (T.L.length && (T.tt += dt * k) >= SAMI.ticket) this.samiTicket(); if (T.bau) { if ((T.t += dt * k) >= SAMI.bau) { T.t = 0; if (!this.samiBau() && T.bau) T.t = SAMI.bau - 5; } } else if ((T.st = (T.st || 0) + dt * k) >= SAMI.auf) { T.st = 0; const c = s.cables.find(c => c.los); if (c && this.drueck(c)) this.emit('team', { st: 'stecker' }); }
  },
};

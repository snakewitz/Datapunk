// Mieter: Kunden ziehen in einzelne Racks ein und haben Wünsche. Erfüllte Wünsche bringen mehr Miete und auf Dauer höhere Stufen. Nichts davon kann man verlieren.
import { ITEMS, CLIENTS } from './data.js';
const srv = e => e.devs.filter(d => d.parts && d.on), VAL = { '': 0, C: 0, B: 1, A: 2, S: 3 };
// n: Anspruch je Schwierigkeit 0 bis 4, now: aktueller Stand
export const WISH = {
  order: { n: [70, 78, 85, 90, 94], t: n => `${n} % Ordnung im Rack`, now: (g, e) => Math.floor(g.rackOrder(e)) },
  srv: { n: [2, 3, 4, 5, 6], t: n => `${n} laufende Server`, now: (g, e) => srv(e).length },
  cool: { n: [70, 62, 56, 50, 46], t: n => `Höchstens ${n} °C`, now: (g, e) => Math.round(e.temp), less: 1 },
  art: { n: [1, 1, 1, 1, 1], t: () => 'Ein Graffiti am Rack', now: (g, e) => e.art ? 1 : 0 },
  port: { n: [1, 2, 3, 4, 6], t: n => n > 1 ? `${n} Kabel durch Bürste oder Rangierfeld` : 'Ein Kabel durch Bürste oder Rangierfeld', now: (g, e) => g.hidden(e) },
  tier: { n: [1, 2, 3, 4, 5], t: n => `Eine CPU der Stufe ${n}`, now: (g, e) => Math.max(0, ...srv(e).map(d => d.parts.cpu ? ITEMS[d.parts.cpu].tier : 0)) },
  gpu: { n: [1, 1, 2, 3, 4], t: n => n > 1 ? `${n} Server mit GPU` : 'Ein Server mit GPU', now: (g, e) => srv(e).filter(d => d.parts.gpu).length },
  deko: { n: [1, 2, 3, 4, 5], t: n => n > 1 ? `${n} verschiedene Möbel im Raum` : 'Ein schönes Möbelstück im Raum', now: g => g.styles() },
  oc: { n: [1, 1, 2, 3, 4], t: n => n > 1 ? `${n} übertaktete Server` : 'Ein übertakteter Server', now: (g, e) => srv(e).filter(d => g.ocLv(d)).length },
  rank: { n: [1, 1, 2, 2, 3], t: n => `Rack-Rang ${['', 'B', 'A', 'S'][n]}`, now: (g, e) => VAL[e.rank] || 0 },
};
const KEYS = Object.keys(WISH), HOLD = 240; // Kasse fasst vier Minuten
export const RENT = { // Methoden für die Simulation. e.ten = { c: Kunde, w: [[Wunsch, Anspruch], …], ok: […], h: Laune 0 bis 1, buf: Kasse }, s.tenLv = { Kunde: Stufe }
  rentOpen() { return this.s.level >= 4; },
  tenLv(c) { return this.s.tenLv?.[c] || 1; },
  rentRacks() { return this.s.ents.filter(e => e.ten); },
  rentFree() { return this.s.ents.filter(e => e.kind === 'rack' && !e.ten && srv(e).length).sort((a, b) => this.rackOrder(b) - this.rackOrder(a)); },
  seekers() { const L = new Set(this.rentRacks().map(e => e.ten.c)); return CLIENTS.filter(c => !L.has(c)); },
  wishes(c) { // fest je Kunde und Stufe, damit beim Aus- und Einziehen nichts neu gewürfelt wird
    const l = this.tenLv(c), i = CLIENTS.indexOf(c), n = l < 2 ? 1 : l < 4 ? 2 : l < 7 ? 3 : 4, D = Math.min(4, Math.floor((l - 1) / 2)), top = Math.max(1, ...[1, 2, 3, 4, 5, 6, 7, 8, 9].filter(t => ITEMS['cpu' + t].lvl <= this.s.level)), W = []; for (let q = 0; W.length < n; q++) { const k = KEYS[(i * 3 + l * 2 + q * 3 + (q >= 10 ? 1 : 0)) % KEYS.length]; if (!W.some(w => w[0] === k)) W.push([k, k === 'tier' ? Math.min(top, WISH[k].n[D]) : WISH[k].n[D]]); } return W; },
  wishOk(e, [k, n]) { const v = WISH[k].now(this, e); return WISH[k].less ? v <= n : v >= n; },
  rentIn(c) { const e = this.rentFree()[0]; if (!this.rentOpen() || !e || !this.seekers().includes(c)) return null; e.ten = { c, w: this.wishes(c), ok: [], h: 0, buf: 0 }; this.s.stats.tenants = (this.s.stats.tenants || 0) + 1; this.rentCheck(e); this.emit('rent', { e }); return e; },
  rentOut(e) { if (!e?.ten) return 0; const v = this.rentTake(e); delete e.ten; return v; },
  rentCheck(e) { e.ten.ok = e.ten.w.map(w => this.wishOk(e, w)); },
  rentShare(e) { return e.ten.ok.filter(Boolean).length / e.ten.w.length; },
  rentRate(e) { const r = srv(e).reduce((a, d) => a + (d.rate || 0), 0) / Math.max(1e-9, this.rate) * (this.gross || 0); return r * (.06 + .16 * this.rentShare(e)) * (1 + .05 * Math.min(20, this.tenLv(e.ten.c) - 1)) * (1 + .04 * this.loyal(e.ten.c)) * (1 + this.leg('rent')); },
  rentCap(e) { return this.rentRate(e) * HOLD; },
  rentTake(e) { const v = Math.floor(e.ten?.buf || 0); if (!v) return 0; e.ten.buf -= v; this.earn(v); this.s.stats.rents = (this.s.stats.rents || 0) + 1; return v; },
  rentAll() { return this.rentRacks().reduce((a, e) => a + this.rentTake(e), 0); },
  rentTick(dt) { for (const e of this.s.ents) { const T = e.ten; if (!T) continue; const r = this.rentRate(e); if (T.buf < r * HOLD) T.buf = Math.min(r * HOLD, T.buf + r * dt); if (T.ok.length && T.ok.every(Boolean) && r > 0) { T.h += dt / (90 + 45 * this.tenLv(T.c)); if (T.h >= 1) this.rentUp(e); } } },
  rentUp(e) { const T = e.ten, l = this.tenLv(T.c) + 1, core = l % 2 ? 1 : 0, v = Math.round(Math.max(30 * 1.5 ** (this.s.level - 1), (this.gross || 0) * 30)); this.s.tenLv[T.c] = l; T.h = 0; T.w = this.wishes(T.c); this.s.rep[T.c] = (this.s.rep[T.c] || 0) + 1; this.rentCheck(e); this.earn(v); if (core) this.addCores(1); this.emit('tenant', { e, c: T.c, l, v, core }); },
};

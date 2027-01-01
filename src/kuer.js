// Nach dem Ende: die Kür. Jeder der elf Orte lässt sich noch einmal meistern, in vier Arten: mit wenigen Servern, leise, kühl und sparsam.
// Eine Minute lang zählt es. Jeder Ort will dabei sein eigenes Handwerk sehen. Misslingen kostet nichts.
import { EIN, ROOMS } from './data.js';
const SOLL = [.1, .14, .18, .22, .26, .3, .35, .4, .45, .5, .6], T = 60, an = g => [...g.dev.values()].filter(x => x.d.parts && x.d.on), ka = r => g => an(g).filter(x => x.d.rolle === r).length, racks = g => g.s.ents.filter(e => e.kind === 'rack');
export const KT = T;
// Was der Ort verlangt: [Text, was da ist, was nötig ist, höchstens?]
export const MUSS = [['Höchstens drei Racks', g => racks(g).length, 3, 1], ['Server mit der Karte „Archiv“', g => an(g).filter(x => g.hatArch(x.d)).length, 3], ['Server mit der Karte „Spiel“', ka('spiel'), 3], ['Server mit der Karte „Bild“', ka('bild'), 2], ['Server mit zwei sauberen Wegen', g => g.zweiL().filter(d => d.on).length, 6], ['Server mit der Karte „Blitz“', ka('blitz'), 2], ['Untermieter im Haus', g => g.mieter().length, 2], ['Server mit der Karte „Wache“', ka('wache'), 2], ['Server mit der Karte „Lernen“', ka('lernen'), 2], ['Runden zu dritt, mit der Karte „Stimme“', g => g.runden().filter(r => r.ok).length, 1], ['Ketten, die Pannen beheben', g => ['teil', 'staub', 'haengt'].filter(k => g.ketteGut(k)).length, 3]];
// gut: [Gold, Silber, Bronze]. hoch: mehr ist besser
export const KUER = {
  wenig: { n: 'Klein', d: 'Wenige Server, viel Geld', e: () => 'Server', c: '#12dfff', gut: (soll, i) => [1, 1.5, 2.2].map(f => Math.ceil(soll / (1.2e7 + 1.6e6 * i) * f) + 1) },
  leise: { n: 'Leise', d: 'Das lauteste Gerät zählt', e: () => 'dB', c: '#c9a0ff', gut: () => [47, 53, 59] },
  kuehl: { n: 'Kühl', d: 'Das wärmste Rack zählt', e: () => '°C', c: '#5dffd0', gut: () => [30, 40, 55] },
  spar: { n: 'Sparsam', d: 'Geld je Kilowatt', e: () => 'Mio. je kW', c: '#ffd92e', hoch: 1, gut: () => [4.5, 3, 1.8] },
};
export const MEDAL = ['', 'Bronze', 'Silber', 'Gold'];
export const KUERREGEL = {
  kuerOpen() { return !!this.s.ende && !this.s.fremd; },
  kuerInit() { return this.s.kuer ||= { m: {}, v: {} }; },
  kuerSoll(i = this.s.room) { return EIN[10] * SOLL[i]; },
  kuerWert(k) { return k === 'wenig' ? an(this).length : k === 'leise' ? Math.round(Math.max(0, ...this.s.ents.filter(e => e.cx != null).map(e => this.laut(e)))) : k === 'kuehl' ? Math.round(Math.max(0, ...racks(this).filter(e => !e.ten).map(e => e.temp || 0))) : this.watt > 0 ? Math.round(this.income * 60 / this.watt / 1e3 * 10) / 10 : 0; },
  // 3 Gold, 2 Silber, 1 Bronze, 0 nichts
  kuerMed(k, v, i = this.s.room) { const K = KUER[k], n = K.gut(this.kuerSoll(i), i).findIndex(x => K.hoch ? v >= x : v <= x); return n < 0 ? 0 : 3 - n; },
  kuerMuss(i = this.s.room) { const [t, f, n, max] = MUSS[i], a = f(this); return { t, a, n, max, ok: max ? a <= n : a >= n }; },
  kuerN(i) { const M = this.s.kuer?.m || {}; return Object.entries(M).reduce((a, [k, v]) => a + (i === undefined || +k.split(':')[0] === i ? v : 0), 0); },
  kuerWhy(k) { const s = this.s, M = this.kuerMuss(); return !this.kuerOpen() ? 'Erst nach dem Finale' : s.klauf ? 'Läuft schon' : this.ernst || this.hacked || s.wall?.A || s.gross?.i != null ? 'Gerade läuft etwas anderes' : !M.ok ? `${M.t}: ${M.a} von ${M.n}` : this.income * 60 < this.kuerSoll() ? 'Es kommt noch zu wenig Geld herein' : !this.kuerMed(k, this.kuerWert(k)) ? 'Für Bronze fehlt noch etwas' : ''; },
  kuerStart(k) { if (!KUER[k] || this.kuerWhy(k)) return false; this.s.klauf = { k, i: this.s.room, t: 0, geld: 0, strom: 0, w: KUER[k].hoch ? 0 : this.kuerWert(k) }; this.emit('kuer', { st: 'an', k }); return true; },
  kuerTick(dt) {
    const s = this.s, L = s.klauf; if (!L) return; if (L.i !== s.room || s.fremd) { delete s.klauf; return; } L.t += dt; L.geld += this.income * dt; L.strom += this.watt * dt; if (!KUER[L.k].hoch) L.w = Math.max(L.w, this.kuerWert(L.k)); else L.w = L.strom > 0 ? Math.round(L.geld * 60 / L.strom / 1e3 * 10) / 10 : 0; if (!this.kuerMuss().ok) return this.kuerAus('Das Handwerk dieses Ortes fehlt.');
    if (L.t >= T) this.kuerAus(L.geld * 60 / L.t < this.kuerSoll() ? 'Es kam zu wenig Geld herein.' : '');
  },
  kuerAus(why) {
    const s = this.s, L = s.klauf; if (!L) return; delete s.klauf; const K = this.kuerInit(), id = L.i + ':' + L.k, alt = K.m[id] || 0, med = why ? 0 : this.kuerMed(L.k, L.w, L.i); let v = 0;
    if (med) { const h = KUER[L.k].hoch; K.v[id] = K.v[id] === undefined ? L.w : h ? Math.max(K.v[id], L.w) : Math.min(K.v[id], L.w); if (med > alt) { K.m[id] = med; v = Math.round(this.lohn(2 * (med - alt))); this.earn(v, 'extra'); this.tat('meister', .2 * (med - alt), `kuer:${id}:${med}`); if (this.kuerN() === ROOMS.length * 12) this.merk('Alle Kürmedaillen in Gold'); } }
    this.emit('kuer', { st: med ? med > alt ? 'neu' : 'gut' : 'aus', k: L.k, med, v, w: L.w, why: why || (med ? '' : 'Für Bronze hat es knapp nicht gereicht.') });
  },
  // ---------- Freie Einsätze: immer neue fremde Räume, Stufe um Stufe schwerer ----------
  freiMax() { return (this.einInit().hoch || 0) + 1; },
  freiStart(st) { const E = this.s.ende && !this.s.fremd && this.einInit(); if (!E || !(st >= 1) || st > this.freiMax() || this.einWhy()) return false; const o = this.einNeu(st); return o ? this.einFahr(o.id) : false; },
};
// Stufe st eines Einsatzes: mehr von allem und ab Stufe zwei Dinge, die dort sonst nicht passieren
export function schwerer(tun, st, r) { const T = {}; for (const k in tun) T[k] = Math.ceil(tun[k] * (1 + .2 * st)); const K = ['short', 'hack', 'los', 'kabel', 'trip', 'glow', 'teil']; for (let i = 0; i < Math.min(5, Math.floor(st / 2)); i++) { const k = K[Math.floor(r() * K.length)]; T[k] = (T[k] || 0) + 1 + Math.floor(st / 4); } return T; }

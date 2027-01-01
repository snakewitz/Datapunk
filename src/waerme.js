// Das Glashaus: Die Luft hat hier überall ihre eigene Temperatur. Racks saugen vorn an und blasen hinten heiß aus, unter dem Glas bleibt alles hängen.
// Dachfenster lassen die Wärme raus und den Regen rein. Ein Wärmetauscher im heißen Gang verkauft sie an die Marktstände. Zu heiß kostet nur Leistung, nie Geld.
import { EIN, ITEMS } from './data.js';
const DN = [[0, 1], [1, 0], [0, -1], [-1, 0]], fuss = e => e.rot % 2 ? [[e.cx, e.cz], [e.cx, e.cz + 1]] : [[e.cx, e.cz], [e.cx + 1, e.cz]], info = k => ITEMS[k.split('|')[0]];
export const GLASH = 3, LUFT = { aussen: 22, max: 78, wand: 250, fenster: 420, g: 30, c: 42, kalt: .6 }; // kalt: So viel der Rackwärme tragen Kühlmodule höchstens nach draußen. W je Grad durchs Glas und je offenem Fenster, Austausch zwischen zwei Zellen, Trägheit einer Zelle
export const TAUSCH = { ab: 34, voll: 52, w: 1800, stand: 650 }; // Grad: ab hier lohnt es sich, ab hier nimmt er alles. W je Gerät und W, die ein Marktstand braucht
export const STAENDE = ['Junos Nudelbar', 'Onkel Baos Dämpfküche', 'Austern am Steg', 'Teehaus Rotkappe', 'Grillspieß 24', 'Kräuterbeet Lin', 'Waschsalon Blubb', 'Badehaus Laterne', 'Pilzkeller', 'Orchideen Mao'];
export const FENSTER = 3; // Streifen quer über dem Raum, von West nach Ost
const key = (x, z) => x + ',' + z;
export const WAERME = { // s.glas = { f: [0|1 je Fenster], staende: beste Zahl geheizter Stände, nacht: Marktnacht gefeiert, bl: Sekunden kühl am Stück, blume }. Das Luftfeld selbst wird nicht gespeichert
  glasOpen() { return this.s.room === GLASH; },
  abwOpen() { return this.homeInit().own >= GLASH; },
  glasInit() { return this.s.glas ||= { f: [0, 0, 0], staende: 0, bl: 0 }; },
  fensterAuf(i) { const f = this.glasInit().f; if (!this.glasOpen() || i < 0 || i >= FENSTER) return false; f[i] = f[i] ? 0 : 1; this.s.stats.fenster = (this.s.stats.fenster || 0) + 1; this.emit('fenster', { i, an: f[i] }); return true; },
  fensterVon(x) { return Math.min(FENSTER - 1, Math.floor(x / this.room.w * FENSTER)); },
  unterFenster(x, z) { return z >= 3 && z < this.room.d - 3 && (x % Math.ceil(this.room.w / FENSTER)) > 0; },
  // Die Zellen vor und hinter einem Rack. Vorn ist die Seite mit den Geräten
  gang(e, seite) { const n = DN[e.rot], k = seite === 'vorn' ? 1 : -1, F = fuss(e), F2 = new Set(F.map(([x, z]) => key(x, z))), L = []; for (const [x, z] of F) for (let i = 1; i <= 2; i++) { const a = x + n[0] * k * i, b = z + n[1] * k * i; if (!F2.has(key(a, b)) && a >= 0 && b >= 0 && a < this.room.w && b < this.room.d) { const q = this.cells.get(key(a, b)); if (q && dicht(q)) break; L.push(b * this.room.w + a); } } return L; },
  luftNeu() { const n = this.room.w * this.room.d; if (this.luft?.length === n) return this.luft; this.luft = new Float32Array(n).fill(LUFT.aussen + 4); this.luftB = new Float32Array(n); return this.luft; },
  luftBei(x, z) { return this.glasOpen() && this.luft ? this.luft[Math.max(0, Math.min(this.room.d - 1, z)) * this.room.w + Math.max(0, Math.min(this.room.w - 1, x))] : LUFT.aussen; },
  // Was ein Rack ansaugt. Steht vorn alles zu, bekommt es nur seine eigene Abluft
  zuluft(e) { if (!this.glasOpen()) return LUFT.aussen; const T = this.luftNeu(), L = this.gang(e, 'vorn'); return L.length ? L.reduce((a, i) => a + T[i], 0) / L.length : Math.min(LUFT.max, T[e.cz * this.room.w + e.cx] + 16); },
  luftTick(dt) {
    this.abwV = 0; if (!this.glasOpen()) { this.luft = null; return this.abwaerme(dt, null); }
    const W = this.room.w, D = this.room.d, T = this.luftNeu(), B = this.luftB, f = this.glasInit().f, zu = new Uint8Array(W * D), q = new Float32Array(W * D), n = W * D;
    for (const [k, e] of this.cells) { const [x, z] = k.split(',').map(Number); if (dicht(e)) zu[z * W + x] = 1; }
    for (const e of this.s.ents) if (e.kind === 'rack' && e.heat > 0) { const kalt = Math.min(e.heat * LUFT.kalt, e.devs.reduce((a, d) => a + (d.ch ? info(d.item).cap : 0), 0)), L = this.gang(e, 'hinten'), P = L.length ? L : this.gang(e, 'vorn'); for (const i of P) q[i] += (e.heat - kalt) / P.length; } // was ein Kühlmodul holt, geht über den Rückkühler nach draußen
    this.abwaerme(dt, q); const lw = LUFT.wand / n, offen = f.map(v => v ? 1 : 0), fz = []; for (let i = 0; i < n; i++) { const x = i % W, z = (i - x) / W; if (this.unterFenster(x, z)) (fz[this.fensterVon(x)] ||= []).push(i); } const fw = new Float32Array(n); offen.forEach((v, i) => { if (v && fz[i]) for (const j of fz[i]) fw[j] = LUFT.fenster / fz[i].length; });
    for (let i = 0; i < n; i++) { const x = i % W, z = (i - x) / W, t = T[i]; let s = q[i] - (t - LUFT.aussen) * (lw + fw[i]); if (!zu[i]) { if (x > 0 && !zu[i - 1]) s += (T[i - 1] - t) * LUFT.g; if (x < W - 1 && !zu[i + 1]) s += (T[i + 1] - t) * LUFT.g; if (z > 0 && !zu[i - W]) s += (T[i - W] - t) * LUFT.g; if (z < D - 1 && !zu[i + W]) s += (T[i + W] - t) * LUFT.g; } B[i] = Math.max(LUFT.aussen - 2, Math.min(LUFT.max, t + s * Math.min(.25, dt) / LUFT.c)); }
    this.luft = B; this.luftB = T; this.regenRein(dt); this.bluete(dt);
  },
  luftMittel() { const T = this.luft; if (!T) return LUFT.aussen; let a = 0; for (const t of T) a += t; return a / T.length; },
  // ---------- Abwärme verkaufen ----------
  tauscher() { return this.s.ents.filter(e => e.item === 'tausch'); },
  // Jeder Tauscher zieht Wärme aus den neun Zellen um sich herum. In anderen Räumen ohne stehende Luft nimmt er sie vom Rack direkt daneben
  abwaerme(dt, q) {
    const W = this.room.w, D = this.room.d; let sum = 0; for (const e of this.tauscher()) { const Z = []; for (let x = e.cx - 1; x <= e.cx + 1; x++) for (let z = e.cz - 1; z <= e.cz + 1; z++) if (x >= 0 && z >= 0 && x < W && z < D) Z.push([x, z]);
      if (q) { const T = this.luft, m = Math.max(...Z.map(([x, z]) => T[z * W + x])), k = Math.max(0, Math.min(1, (m - TAUSCH.ab) / (TAUSCH.voll - TAUSCH.ab))), w = TAUSCH.w * k, g = Z.reduce((a, [x, z]) => a + Math.max(0, T[z * W + x] - TAUSCH.ab), 0); e.w = w; e.tm = m; if (w > 0) for (const [x, z] of Z) q[z * W + x] -= w * Math.max(0, T[z * W + x] - TAUSCH.ab) / Math.max(.01, g); sum += w; }
      else { const R = new Set(Z.map(([x, z]) => this.cells.get(key(x, z))).filter(r => r?.kind === 'rack' && r.heat > 0)), w = Math.min(TAUSCH.w, [...R].reduce((a, r) => a + r.heat * .5, 0)); e.w = w; e.tm = w ? 45 : 22; sum += w; } }
    this.abwW = sum; if (!this.abwOpen()) return; const s = this.glasInit(), n = this.standN(); this.abwV = this.abwRate(n); if (this.abwV) this.earn(this.abwV * dt, 'abw'); if (n > s.staende) { s.staende = n; this.emit('stand', { n, t: STAENDE[n - 1], erst: n === 1 }); if (n === 1) this.merkNeu('Abwärme verkaufen'); if (n === STAENDE.length && !s.nacht) { s.nacht = 1; this.merk('Die Marktnacht'); this.tat('meister', .3, 'marktnacht'); this.emit('marktnacht', {}); } }
  },
  standN() { return Math.min(STAENDE.length, Math.floor((this.abwW || 0) / TAUSCH.stand + .05)); },
  abwRate(n = this.standN()) { return n * EIN[Math.max(GLASH, this.ort)] / 60 * .028; }, // alle zehn Stände bringen gut ein Viertel eines normalen Einkommens
  // ---------- Offene Fenster bei Regen ----------
  regenRein(dt) { if (!this.rain || this.leg('schirm')) { this.tropf = 0; return; } const f = this.glasInit().f; this.tropf = (this.tropf || 0) + dt; if (this.tropf < 20) return; for (const e of this.s.ents) if (e.kind === 'rack' && this.unterFenster(e.cx, e.cz) && f[this.fensterVon(e.cx)]) { const d = e.devs.reduce((a, d) => !a || d.u > a.u ? d : a, null); if (d) { if (!d.nass) { this.s.stats.nass = (this.s.stats.nass || 0) + 1; this.emit('nass', { d, e, dach: 1 }); } d.nass = 25; } } },
  // ---------- Die Pflanze, die nie blüht ----------
  kuehl() { const R = this.s.ents.filter(e => e.kind === 'rack' && e.heat > 0); return R.length >= 3 && [...this.dev.values()].filter(x => x.d.parts && x.d.on).length >= 8 && R.every(e => e.temp < 45); },
  bluete(dt) { const s = this.glasInit(); if (s.blume) return; s.bl = this.kuehl() ? (s.bl || 0) + dt : Math.max(0, (s.bl || 0) - dt * 2); if (s.bl > 600) { s.blume = 1; this.merk('Die Blüte im Glashaus'); this.emit('blume', {}); } },
};
function dicht(e) { return e.kind === 'rack' || e.item === 'vorhang'; }

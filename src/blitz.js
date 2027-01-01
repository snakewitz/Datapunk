// Sendeturm, zweiter Teil: Gewitter, die der Turm anzieht, Strom, der das Netz stört, und die Sturmnacht.
import { ITEMS } from './data.js';
import { SENDER, MASCHEN } from './wache.js';
export const GEW = { pause: [420, 620], n: [4, 7], ab: [9, 16], vor: 2.6, voll: .4 }, RAUSCH = { lv: 22, nah: 4, frei: 40, ganz: 700, max: .25 }, STURM = { lv: 24, blitz: 7, lang: 34, hack: 3, schlag: 3 };
const info = k => ITEMS[k] || {}, zw = (r, [a, b]) => a + r * (b - a);
export const BLITZ = { // s.gew = { t bis zum nächsten, n: Einschläge übrig, v: Sekunden bis zum Einschlag, k: knistert, id: scharf gestellt }, s.sturm = { i, L, schlag, n }
  fangen() { return this.s.ents.filter(e => e.kind === 'gen' && info(e.item).storm); },
  gewOpen() { return this.s.room === SENDER && !this.s.fremd; },
  gewInit() { return this.s.gew ||= { t: 130, n: 0, v: 0, k: 0, id: 0 }; },
  gewStart(n) { const G = this.gewInit(); G.n = n || Math.round(zw(this.rnd(), GEW.n)); G.v = 5; G.k = 0; G.id = 0; this.emit('gewitter', { st: 'an', erst: !this.s.stats.gewitter }); this.s.stats.gewitter = (this.s.stats.gewitter || 0) + 1; return true; },
  // Kurz vor dem Einschlag knistert der Mast. Wer jetzt einen Blitzfänger scharf stellt, bekommt die ganze Ladung
  scharf(e) { const G = this.s.gew; if (!G?.k || !e || !info(e.item).storm || G.id) return false; G.id = e.id; this.emit('scharf', { e }); return true; },
  schlag() {
    const G = this.s.gew, F = this.fangen(); G.k = 0; G.n--; G.v = zw(this.rnd(), GEW.ab); const gut = F.find(e => e.id === G.id), e = gut || F.sort((a, b) => (a.charge || 0) - (b.charge || 0))[0]; G.id = 0; const st = this.s.stats; st.blitze = (st.blitze || 0) + 1;
    if (e) { e.charge = gut ? 1 : Math.min(1, (e.charge || 0) + GEW.voll); e.warn = 0; let v = 0; if (gut) { e.turbo = 90; v = Math.round(this.lohn(.2)); this.earn(v, 'fix'); this.tat('strom', .6, 'blitz'); st.gefangen = (st.gefangen || 0) + 1; if (st.gefangen === 1) this.merkNeu('Blitze ernten'); } this.emit('einschlag', { e, gut: !!gut, v }); return e; }
    const L = this.s.ents.filter(e => e.kind === 'gen' && e.on && !e.trip), q = L[Math.floor(this.rnd() * L.length)]; if (q) { q.trip = true; q.over = 0; q.back = 30; } if (this.s.sturm) this.s.sturm.schlag++; this.emit('einschlag', { q, schaden: 1 }); return null;
  },
  gewTick(dt) {
    if (!this.gewOpen()) return; const G = this.gewInit(); if (!(G.n > 0)) { if (!this.busy && !this.s.sturm && (G.t -= dt) <= 0) { G.t = zw(this.rnd(), GEW.pause); this.gewStart(); } return; }
    G.v -= dt; if (!G.k && G.v <= GEW.vor) { G.k = 1; this.emit('knistern', {}); } if (G.v <= 0) { this.schlag(); if (!(G.n > 0)) this.emit('gewitter', { st: 'aus' }); }
  },
  // ---------- Strom stört Netz ----------
  rauschOpen() { return this.homeInit().own >= SENDER && this.s.level >= RAUSCH.lv; },
  // Wie viele Einheiten eines Netzkabels dicht neben einem Stromkabel herlaufen. Glasfaser stört das nicht
  rauschLen(c) {
    if (c.type !== 'net' || c.glas) return 0; const P = this.rauS ||= this.s.cables.filter(q => q.type === 'power').flatMap(q => q.pts.slice(1).map((b, i) => [q.pts[i], b])); let n = 0;
    for (let i = 1; i < c.pts.length; i++) { const a = c.pts[i - 1], b = c.pts[i], o = [0, 1, 2].find(k => a[k] !== b[k]); if (o == null || o === 1) continue; const u = Math.min(a[o], b[o]), v = Math.max(a[o], b[o]), x = 2 - o; let best = 0; for (const [p, q] of P) { if (p[o] === q[o] || Math.abs(p[1] - a[1]) > 2 || Math.abs(q[1] - a[1]) > 2 || Math.abs(p[x] - a[x]) > RAUSCH.nah) continue; best += Math.max(0, Math.min(v, Math.max(p[o], q[o])) - Math.max(u, Math.min(p[o], q[o]))); } n += Math.min(v - u, best); } return n;
  },
  rauschTeil(c) { const n = this.rauschLen(c); return n <= RAUSCH.frei ? 0 : Math.min(RAUSCH.max, (n - RAUSCH.frei) / RAUSCH.ganz); },
  // Je Server: das gestörteste Kabel auf seinem Weg zum Uplink
  rauschen() { if (!this.rauschOpen()) return null; if (this.rauC) return this.rauC; this.rauS = null; const K = new Map(); for (const c of this.s.cables) { const v = this.rauschTeil(c); if (v) K.set(c.b, v); } return this.rauC = K; },
  rauschVon(d) { const K = this.rauschen(); return !K?.size ? 0 : Math.max(K.get(d.id + ':n') || 0, d.nd ? K.get(d.nd + ':in') || 0 : 0); },
  // ---------- Meisterstück: der Sturm ----------
  sturmWhy() {
    const s = this.s, W = this.wallInit(); if (s.room !== SENDER || s.fremd) return 'Das geht nur im Sendeturm'; if (s.sturm) return 'Läuft schon'; if (s.probe || s.abend?.turn || s.film?.prem || s.test || s.rnacht || s.haus?.voll || W.A || s.gew?.n > 0) return 'Gerade läuft etwas anderes';
    if (s.level < STURM.lv) return `Ab Level ${STURM.lv}`; const n = W.bek.filter(Boolean).length; if (n < 6) return `${n} von 6 Maschen sind dir bekannt`; if (this.wachKraft() < 1) return `Die Wachen prüfen erst ${Math.floor(this.wachKraft() * 100)} %`; if (this.loecher().length) return 'Im Wall ist noch ein Loch'; return this.fangen().length ? null : 'Es fehlt ein Blitzfänger';
  },
  sturmLohn() { return Math.round(this.lohn(this.s.m.sturm ? 3 : 12)); },
  sturmStart() { if (this.sturmWhy()) return false; const L = MASCHEN.map((_, i) => i); for (let i = 5; i > 0; i--) { const j = Math.floor(this.rnd() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } this.s.sturm = { i: 0, L, schlag: 0, t: 9, gut: 0 }; this.emit('sturm', { st: 'an' }); this.gewStart(STURM.blitz * 3); return true; },
  sturmTick(dt) {
    const S = this.s.sturm; if (!S) return; if (!this.gewOpen()) { delete this.s.sturm; return; } if (this.hacked >= STURM.hack) return this.sturmAus(false, `${this.hacked} Server sind infiziert`); if (S.schlag >= STURM.schlag) return this.sturmAus(false, 'Die Blitze haben zu viele Quellen getroffen');
    if (this.s.wall.A) return; if (S.i >= 6) { if (!this.hacked) return this.sturmAus(true); return; } if ((S.t -= dt) <= 0) { S.t = 5; this.angriff(S.L[S.i++], STURM.lang); }
  },
  sturmAus(ok, why) { const s = this.s; delete s.sturm; if (s.wall) s.wall.A = null; if (s.gew) { s.gew.n = 0; s.gew.k = 0; } let v = 0; const first = ok && !s.m.sturm; if (ok) { v = this.sturmLohn(); s.m.sturm = { t: Math.round(s.stats.time) }; this.earn(v, 'extra'); for (const e of this.fangen()) { e.charge = 1; e.turbo = 600; } if (first) { this.tat('meister', 1, 'm:sturm'); this.merk('Meisterstück: Der Sturm'); this.give('crate', 3, 'Der Sturm'); } } this.emit('gewitter', { st: 'aus' }); this.emit('sturm', { st: ok ? 'gut' : 'aus', v, first, why }); },
};

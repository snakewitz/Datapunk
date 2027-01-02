// Tower, Etage 88: Wie schnell geht es? Der Boden trägt nicht viel, und an der Börse zählen Mikrosekunden.
// Server mit der Karte „Blitz“ fahren Rennen gegen vier andere. Wer vorn liegt, verdient. Wer hinten liegt, verliert nichts. Alles hier rechnet nur, zu sehen ist es in tower.js.
import { ITEMS } from './data.js';
export const TOWER = 5;
export const LAST = { p: 4, max: 700, plus: 450, mal: 2 }; // Bodenplatte: Felder je Seite, Kilo, Kilo je Verstärkung, so oft
export const BLITZ = { ab: 16, max: 4, takt: 75, woche: 7, lohn: [.34, .17, .08], trust: [.09, .05, .03] };
export const ZEIT = { kupfer: .9, faser: .3, knick: .9, station: 2.6, rechnen: 30, uhr: [4, 2.2, 1, .25] }; // Mikrosekunden: je Meter, je Knick, je Gerät dazwischen
export const UHREN = [{ n: 'Uhr aus dem Gehäuse' }, { n: 'Quarzuhr', v: 6, ab: 1, d: 'Ein Quarz in einem kleinen Ofen.' }, { n: 'Funkuhr', v: 15, ab: 6, d: 'Hört auf das Signal vom Sendeturm.' }, { n: 'Atomuhr', v: 35, ab: 16, d: 'Geht in einer Million Jahren eine Sekunde falsch.' }];
export const GEGNER = [ // Grundzeit in Mikrosekunden und wie stark sie schwankt
  { k: 'hanse', n: 'Hansekontor', t: 28, v: .05, c: '#5dffd0' }, { k: 'lotus', n: 'Lotus', t: 23.5, v: .07, c: '#ff7ab0' }, { k: 'zero', n: 'Zero', t: 20, v: .12, c: '#b06bff' }, { k: 'kuro', n: 'Kurogane', t: 17, v: .03, c: '#ff3b4d' },
];
export const REGEL = { // Was gerade zählt. Immer kommt eine Zeit heraus, kleiner ist besser
  zeit: { n: 'Die schnellste Antwort', s: 'Dein schnellster Server zählt.' },
  gleich: { n: 'Die ruhige Hand', s: 'Dein langsamster Blitz-Server zählt. Du brauchst mindestens zwei.' },
  buendel: { n: 'Das Bündel', s: 'Alle deine Blitz-Server zählen zusammen. Mehr Server helfen.' },
  leise: { n: 'Der leise Handel', s: 'Strom zählt mit. Leise Teile gewinnen, wilde verlieren.' },
};
export const RNACHT = { trust: 4, um: 50, P: [5, 3, 2, 1, 0], runde: ['zeit', 'buendel', 'gleich', 'leise', 'zeit'] };
export const WENNAB = 6; // so viele Abende ohne Klage, bevor es Karten gibt
export const WENN = { abend: ['Die Abendwelle kommt', '#ff2fa8'], morgen: ['Die Abendwelle ist vorbei', '#12dfff'], film: ['Ein Film ist fertig', '#ff8a1f'], regel: ['Die Börse zählt anders', '#ffd92e'], heiss: ['Ein Rack wird heißer als 65 °C', '#ff3b4d'] };
export const DANN = { spiel: ['Sechs Server auf Spiel stecken', '#ff2fa8'], zurueck: ['Alle auf ihre alte Karte', '#12dfff'], auftrag: ['Den nächsten Film annehmen', '#ff8a1f'], kuehl: ['Bildkarten aus dem heißen Rack ziehen', '#3dff9e'] };
const teil = (d, p) => d.parts?.[p] ? ITEMS[d.parts[p]] : null, kg = { pdu: 26, switch: 14, cooler: 44 };
export const RENNEN = { // s.boerse = { t bis zum nächsten Rennen, n, reg: was zählt, als: nächste Regel, rt: Rennen bis dahin, k: wie stark die anderen sind, in: Rennen in Folge unter den ersten drei, sieg, woche, L: letzte Plätze, uhr }
  towerOpen() { return this.homeInit().own >= TOWER; },
  blitzOpen() { return this.towerOpen() && this.s.level >= BLITZ.ab; },
  faserOpen() { return this.blitzOpen(); },
  faserPreis() { return Math.round(this.lohn(.04)); }, // je Meter
  boerseInit() { return this.s.boerse ||= { t: 40, n: 0, reg: 'zeit', k: 1, in: 0, sieg: 0, L: [], uhr: 0, rt: 16 }; },
  // ---------- Was der Boden trägt ----------
  gewicht(e) {
    const it = ITEMS[e.item || e.kind] || {}; if (e.devs) return 160 + e.devs.reduce((a, d) => a + (d.parts ? 30 + 4 * ['cpu', 'ram', 'gpu', 'npu'].reduce((a, p) => a + (teil(d, p)?.tier || 0), 0) : kg[ITEMS[d.item]?.kind] || 20), 0);
    if (e.kind === 'gen') return Math.round(150 + 60 * Math.log10(Math.max(10, it.cap || 10))); if (e.kind === 'chiller') return Math.round(120 + 50 * Math.log10(Math.max(10, it.cap || 10))); return e.kind === 'tray' || e.kind === 'hub' ? 0 : 40;
  },
  felder(e) { return e.kind === 'deko' || e.kind === 'tray' || e.kind === 'gully' ? [[e.cx, e.cz]] : e.rot % 2 ? [[e.cx, e.cz], [e.cx, e.cz + 1]] : [[e.cx, e.cz], [e.cx + 1, e.cz]]; }, // dieselben Felder wie footprint. Über einer Fuge verteilt sich die Last auf beide Platten
  // Alle Platten: { i, x, z, kg, max }. Gemerkt für einen Rechenschritt
  platten2() { if (this.bodenC) return this.bodenC; const W = Math.ceil(this.room.w / LAST.p), D = Math.ceil(this.room.d / LAST.p), L = Array.from({ length: W * D }, (_, i) => ({ i, x: i % W, z: Math.floor(i / W), kg: 0, max: LAST.max + LAST.plus * (this.s.platte?.[i] || 0) })); L.W = W; for (const e of this.s.ents) { if (e.cx == null) continue; const F = this.felder(e), g = this.gewicht(e) / F.length; for (const [x, z] of F) { const q = L[Math.floor(z / LAST.p) * W + Math.floor(x / LAST.p)]; if (q) q.kg += g; } } return this.bodenC = L; },
  // So gut steht ein Rack: 1 ist fest, darunter biegt sich die Platte, alles schwingt mit und wird langsamer
  stand(e) { if (this.s.room !== TOWER) return 1; const L = this.platten2(); let m = 1; for (const [x, z] of this.felder(e)) { const q = L[Math.floor(z / LAST.p) * L.W + Math.floor(x / LAST.p)]; if (q && q.kg > q.max) m = Math.min(m, 1 - Math.min(.5, .1 + (q.kg / q.max - 1) * .7)); } return m; },
  plattePreis(i) { return Math.round(this.lohn(2.5) * (1 + (this.s.platte?.[i] || 0))); },
  platteBau(i) { const n = this.s.platte?.[i] || 0, v = this.plattePreis(i); if (this.s.room !== TOWER || n >= LAST.mal || this.s.credits < v) return false; this.s.credits -= v; (this.s.platte ||= {})[i] = n + 1; this.bodenC = null; this.tat('bau', .5, 'platte'); this.update(0); this.emit('boden', { i }); return true; },
  // ---------- Wie schnell ein Server ist ----------
  // Knick: eine Ecke, an der eine Seite kürzer als zehn Zentimeter ist. Direkt an den Buchsen zählt es nicht
  knicke(c) { if (!c.glas) return 0; const P = c.pts, l = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]), S = P.slice(1).map((p, i) => l(P[i], p)), sum = S.reduce((a, b) => a + b, 0); let n = 0, w = 0; for (let i = 0; i < S.length - 1; i++) { w += S[i]; const a = P[i], b = P[i + 1], d = P[i + 2], gerade = [0, 1, 2].every(k => Math.sign(b[k] - a[k]) === Math.sign(d[k] - b[k])); if (!gerade && w > 9 && sum - w > 9 && Math.min(S[i], S[i + 1]) < 4) n++; } return n; },
  strecke(d) { let key = d.id + ':n'; const L = []; for (let n = 0; n < 4; n++) { const c = this.used.get(key); if (!c || c.los) return null; L.push(c); const a = c.a.split(':')[0]; if (a === 'UPL') return L; key = a + ':in'; } return null; },
  // Mikrosekunden, dazu woran es liegt
  mikro(d) {
    const L = this.strecke(d), X = this.dev.get(d.id), cpu = teil(d, 'cpu'); if (!L || !cpu) return null; const T = { rechnen: 0, weg: 0, knick: 0, stationen: 0, hitze: 0, uhr: ZEIT.uhr[this.s.boerse?.uhr || 0] };
    T.rechnen = ZEIT.rechnen / (1 + .2 * cpu.tier + .05 * (teil(d, 'ram')?.tier || 0)) * (cpu.v === 'w' ? .8 : cpu.v === 'e' ? 1.1 : 1) * (1 - .03 * this.ocLv(d));
    for (const c of L) { T.weg += (c.q?.len || 1) * (c.glas ? ZEIT.faser : ZEIT.kupfer); T.knick += this.knicke(c) * ZEIT.knick; } for (const c of L.slice(0, -1)) { const s = this.dev.get(+c.a.split(':')[0])?.d; T.stationen += Math.max(.5, ZEIT.station - .2 * (ITEMS[s?.item]?.tier || 1)); }
    T.hitze = Math.max(0, (X?.e.temp || 22) - 55) * .12; const st = X ? this.stand(X.e) : 1; if (st < 1) T.boden = T.rechnen * (1 / st - 1); return { us: Object.values(T).reduce((a, b) => a + b, 0), T };
  },
  blitze() { return [...this.dev.values()].map(x => x.d).filter(d => d.rolle === 'blitz'); },
  // Deine Zeit nach der geltenden Regel. null: Du bist nicht dabei
  meine(reg = this.boerseInit().reg) {
    const L = this.blitze().filter(d => d.on).map(d => ({ d, m: this.mikro(d) })).filter(x => x.m).sort((a, b) => a.m.us - b.m.us); if (!L.length) return null; if (reg === 'zeit') return L[0].m.us; if (reg === 'gleich') return L.length < 2 ? L[0].m.us * 1.5 : L.at(-1).m.us * .95;
    if (reg === 'buendel') return 2.6 / L.reduce((a, x) => a + 1 / x.m.us, 0); const soll = d => { const c = teil(d, 'cpu'); return ITEMS['cpu' + c.tier]?.watt || c.watt; }; return Math.min(...L.map(x => x.m.us * Math.max(.72, Math.min(1.5, (teil(x.d, 'cpu').watt / soll(x.d)) ** .5)))) * 1.06;
  },
  // ---------- Ein Rennen ----------
  lauf(reg, bonus = 0, fehl = 0) {
    const b = this.boerseInit(), ich = this.meine(reg); if (ich == null) return null; const L = GEGNER.map(x => ({ k: x.k, n: x.n, c: x.c, t: x.t * b.k * (1 + .05 * fehl) * (1 + (this.rnd() * 2 - 1) * x.v) })); L.push({ k: 'ich', n: '', c: '#ffd92e', t: ich * (1 - .08 * bonus) * (1 + (this.rnd() * 2 - 1) * .03) }); L.sort((a, c) => a.t - c.t); return L;
  },
  // Die anderen lernen dazu, wenn du gewinnst, und lassen nach, wenn du hinten liegst
  lernen(platz) { const b = this.boerseInit(); b.k = Math.max(.42, Math.min(1, b.k * [.982, .996, 1, 1.006, 1.01][platz])); },
  boerseTick(dt) {
    const s = this.s; if (!this.blitzOpen() || !this.distOn('boerse')) return; const b = this.boerseInit(); if (b.ruhe > 0) b.ruhe -= dt; if (s.rnacht) return this.rnachtTick(dt); if (b.faehrt || (b.t -= dt) > 0) return; b.t = BLITZ.takt; this.rennen();
  },
  // L: ein Lauf, den du selbst gefahren bist, schon in der Reihenfolge des Ziels
  rennen(bonus = 0, L) {
    const s = this.s, b = this.boerseInit(); delete b.faehrt; b.t = BLITZ.takt; L ||= this.lauf(b.reg, bonus); if (!L) return null; const p = L.findIndex(x => x.k === 'ich'), v = Math.round(this.minute * BLITZ.takt / 60 * (BLITZ.lohn[p] || 0) * (1 + bonus * .5)); b.n++; b.L = [p, ...b.L].slice(0, 12); if (v) this.earn(v, 'boerse'); if (p < 3) { b.in++; this.trustAdd('boerse', BLITZ.trust[p]); this.tat('job', [.5, .3, .15][p] + bonus * .8, 'rennen:' + b.reg); } else b.in = 0; this.lernen(p);
    let neu = null; if (!p) { b.sieg++; if (b.sieg === 1) { neu = 'sieg'; this.merk('Börse: zum ersten Mal vorn'); } } if (b.in >= BLITZ.woche && !b.woche) { b.woche = 1; neu = 'woche'; this.merk('Börse: eine Woche auf dem Treppchen'); } if (L.findIndex(x => x.k === 'zero') > p) b.zero = (b.zero || 0) + 1;
    if (s.level >= 18 && --b.rt <= 0) { const K = Object.keys(REGEL).filter(k => k !== b.reg); b.reg = b.als || K[Math.floor(this.rnd() * K.length)]; b.als = null; b.rt = 16; this.merkNeu('Börse: ' + REGEL[b.reg].n); this.emit('regel', { r: b.reg }); this.wenn('regel'); } else if (s.level >= 18 && b.rt === 3 && !b.als) { const K = Object.keys(REGEL).filter(k => k !== b.reg); b.als = K[Math.floor(this.rnd() * K.length)]; this.emit('regel', { r: b.als, bald: 1 }); }
    const r = { L, p, v, neu, bonus }; this.emit('rennen', r); return r;
  },
  uhrPreis() { const b = this.boerseInit(), u = UHREN[b.uhr + 1]; return u ? Math.round(this.lohn(u.v)) : 0; },
  // jede bessere Uhr gibt es erst nach ein paar Siegen mehr
  uhrFehlt() { const b = this.boerseInit(), u = UHREN[b.uhr + 1]; return u ? Math.max(0, u.ab - b.sieg) : 0; },
  uhrKauf() { const b = this.boerseInit(), v = this.uhrPreis(); if (!v || this.uhrFehlt() || this.s.credits < v) return false; this.s.credits -= v; b.uhr++; this.tat('teil', 1, 'uhr'); this.merkNeu(UHREN[b.uhr].n); this.emit('uhr', { n: b.uhr }); return true; },
  // ---------- Meisterstück: die Rennnacht ----------
  rnachtWhy() { const s = this.s, b = this.boerseInit(); if (s.room !== TOWER) return 'Das geht nur im Tower'; if (s.rnacht) return 'Läuft schon'; if (s.probe || s.abend?.turn || s.film?.prem || s.test) return 'Gerade läuft etwas anderes'; if (!this.distOn('boerse')) return 'Die Börse ist noch nicht am Netz'; if (this.trust('boerse') < RNACHT.trust) return `Vertrauen ${this.trust('boerse')} von ${RNACHT.trust} an der Börse`; if (!b.sieg) return 'Erst einmal ein Rennen gewinnen'; if (!b.woche) return `Sieben Rennen am Stück unter den ersten drei, gerade ${Math.min(7, b.in)}`; return this.meine('zeit') == null ? 'Kein Server mit der Karte „Blitz“ läuft' : null; },
  rnachtLohn() { return Math.round(this.lohn(this.s.m.rennen ? 3 : 9)); },
  rnachtStart() { if (this.rnachtWhy()) return false; this.s.rnacht = { i: 0, t: RNACHT.um, P: Object.fromEntries([...GEGNER.map(g => g.k), 'ich'].map(k => [k, 0])), fehl: Math.min(5, this.boerseInit().fehl || 0), L: [] }; this.emit('rnacht', { st: 'an', r: RNACHT.runde[0] }); return true; },
  rnachtTick(dt) { const N = this.s.rnacht; if (this.s.room !== TOWER) { delete this.s.rnacht; return; } if (N.faehrt) return; if ((N.t -= dt) <= 0) this.rnachtLauf(0); },
  rnachtRegel() { return RNACHT.runde[this.s.rnacht?.i || 0]; },
  // Selbst fahren: Das nächste Rennen wartet, bis du im Ziel bist
  selbstWhy() { const s = this.s; if (!this.blitzOpen() || !this.distOn('boerse')) return 'Die Börse ist noch nicht am Netz'; return this.meine(s.rnacht ? this.rnachtRegel() : undefined) == null ? 'Kein Server mit der Karte „Blitz“ läuft' : (this.boerseInit().ruhe || 0) > 0 && !s.rnacht ? 'Die Läufer verschnaufen noch' : null; },
  selbstAn() { if (this.selbstWhy()) return false; if (this.s.rnacht) this.s.rnacht.faehrt = 1; else this.boerseInit().faehrt = 1; return true; },
  selbstWeg() { if (this.s.rnacht) this.s.rnacht.faehrt = 0; if (this.s.boerse) delete this.s.boerse.faehrt; },
  selbstZiel(bonus, L) { if (this.s.rnacht) return this.rnachtLauf(bonus, L); const r = this.rennen(bonus, L); this.boerseInit().ruhe = 150; return r; },
  rnachtLauf(bonus = 0, L0) {
    const s = this.s, N = s.rnacht, b = this.boerseInit(); if (!N) return null; N.faehrt = 0; const reg = RNACHT.runde[N.i], L = L0 || this.lauf(reg, bonus, N.fehl) || [...GEGNER.map(x => ({ k: x.k, n: x.n, c: x.c, t: x.t * b.k })), { k: 'ich', n: '', c: '#ffd92e', t: 99 }]; L.forEach((x, i) => { N.P[x.k] += RNACHT.P[i]; }); N.L.push(L.findIndex(x => x.k === 'ich')); N.i++; N.t = RNACHT.um; const r = { L, p: N.L.at(-1), bonus, i: N.i };
    if (N.i < RNACHT.runde.length) { this.emit('rnacht', { st: 'lauf', ...r, r: RNACHT.runde[N.i] }); return r; } const O = Object.entries(N.P).sort((a, c) => c[1] - a[1] || (a[0] === 'ich' ? -1 : 1)), platz = O.findIndex(x => x[0] === 'ich'), ok = platz < 2, first = ok && !s.m.rennen, zero = N.P.ich > N.P.zero; delete s.rnacht; let v = 0;
    if (ok) { v = this.rnachtLohn(); s.m.rennen = { t: Math.round(s.stats.time), p: platz }; this.earn(v, 'extra'); if (first) { this.tat('meister', 1, 'm:rennen'); this.merk('Meisterstück: Das Rennen'); this.give('crate', 3, 'Das Rennen'); } } else b.fehl = (b.fehl || 0) + 1; if (zero && ok && !s.zeroFrei) { s.zeroFrei = 1; this.merk('Zero schreibt nachts'); } this.emit('rnacht', { st: ok ? 'gut' : 'aus', platz, v, first, zero: zero && ok, O, ...r }); return r;
  },
  // ---------- Wenn-dann-Karten ----------
  wennOpen() { return this.towerOpen() && (this.s.abend?.n || 0) >= WENNAB; },
  wennMax() { return this.s.level >= 18 ? 3 : 2; },
  wennSetz(i, w, d) { if (!this.wennOpen() || i < 0 || i >= this.wennMax() || w && !WENN[w] || d && !DANN[d]) return false; const L = this.s.wenn ||= []; L[i] = { w: w || null, d: d || null }; if (w && d) { this.merkNeu('Wenn-dann-Karte'); this.tat('teil', .6, 'wenn:' + w + d); } this.emit('wenn', { st: 'setz', i }); return true; },
  wenn(w, x) { if (!this.s.wenn || !this.wennOpen()) return 0; let n = 0; for (const q of this.s.wenn.slice(0, this.wennMax())) if (q?.w === w && q.d && this.dann(q.d, x)) { n++; q.n = (q.n || 0) + 1; this.emit('wenn', { st: 'lief', w, d: q.d }); } return n; },
  dann(k, x) {
    const S = [...this.dev.values()].map(x => x.d).filter(d => d.parts?.cpu && d.on);
    if (k === 'spiel') { const L = S.filter(d => !d.rolle && !(d.boot > 0)).sort((a, b) => (this.ping(a)?.ms ?? 999) - (this.ping(b)?.ms ?? 999)).slice(0, 6); for (const d of L) { this.setRolle(d, 'spiel'); d.auto = 1; } return L.length; }
    if (k === 'zurueck') { const L = S.filter(d => d.auto); for (const d of L) { delete d.auto; this.setRolle(d, 'antwort'); } return L.length; }
    if (k === 'auftrag') { const f = this.s.film; if (!f || f.c || f.prem || !f.L?.length) return 0; const r = Math.max(1, this.bildRate()), o = [...f.L].reverse().find(o => o.need / r < o.t * .9); return o && this.filmAn(o.id) ? 1 : 0; }
    const e = x?.devs && x; if (!e) return 0; const L = e.devs.filter(d => d.rolle === 'bild'); for (const d of L) this.setRolle(d, 'antwort'); return L.length;
  },
  towerTick(dt) {
    if (!this.towerOpen()) return; this.boerseTick(dt); const ph = this.s.abend?.ph; if (ph !== this.phAlt) { if (this.phAlt && ph === 'kommt') this.wenn('abend'); if (this.phAlt && ph === 'tag') this.wenn('morgen'); this.phAlt = ph; }
    const fz = this.s.film?.fertig || 0; if (fz !== this.fzAlt) { if (this.fzAlt != null) this.wenn('film'); this.fzAlt = fz; } for (const e of this.s.ents) if (e.devs) { const h = e.temp > 65; if (h && !e.warm) this.wenn('heiss', e); e.warm = h ? 1 : 0; }
  },
};

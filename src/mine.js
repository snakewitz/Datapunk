// Datenmine: Platten aufdecken, Fallen meiden, tiefer tauchen. Reine Logik, ohne Grafik.
export const COLS = 9, ROWS = 5, DIVES = 3, DIVET = 200; // Tauchgänge auf Vorrat, Sekunden bis zum nächsten
const near = i => { const x = i % COLS, y = Math.floor(i / COLS), o = []; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if ((a || b) && x + a >= 0 && x + a < COLS && y + b >= 0 && y + b < ROWS) o.push(i + a + b * COLS); return o; };
export const NEAR = Array.from({ length: COLS * ROWS }, (_, i) => near(i));
export const traps = d => Math.min(12, 6 + Math.floor((d - 1) * .8));
export class Field {
  constructor(depth, rnd = Math.random, hurt = false) { this.d = depth; this.rnd = rnd; this.n = traps(depth); this.c = null; this.up = new Set(); this.hurt = hurt; }
  // Erst der erste Klick legt die Fallen: Er ist immer sicher und deckt gleich ein Stück auf. Gesucht wird ein Feld, das ohne Raten aufgeht.
  lay(first) {
    const free = [...Array(COLS * ROWS).keys()].filter(i => i !== first && !NEAR[first].includes(i)); for (let q = 0; q < 160; q++) { const L = [...free], t = new Set(); while (t.size < this.n) t.add(L.splice(Math.floor(this.rnd() * L.length), 1)[0]); this.t = t; this.c = Array.from({ length: COLS * ROWS }, (_, i) => t.has(i) ? -1 : NEAR[i].filter(j => t.has(j)).length); if (this.fair = this.solve(first)) break; }
    const O = new Set(); this.flood(first, O); let S = [...Array(COLS * ROWS).keys()].filter(i => !t(this, i) && !O.has(i)); if (S.length < 7) S = [...Array(COLS * ROWS).keys()].filter(i => !t(this, i) && i !== first); const far = S.filter(i => this.c[i] > 0), take = () => { const P = far.length ? far : S, i = P.splice(Math.floor(this.rnd() * P.length), 1)[0]; const k = S.indexOf(i); if (P !== S && k >= 0) S.splice(k, 1); return i; }; this.loot = new Map(); for (let i = 0; i < 4; i++) this.loot.set(take(), 'data'); if (this.d > 1 && this.rnd() < .3) this.loot.set(take(), 'core'); if (this.hurt && this.rnd() < .45) this.loot.set(take(), 'heart');
  }
  flood(i, set) { const o = [], Q = [[i, 0]]; while (Q.length) { const [j, r] = Q.shift(); if (set.has(j)) continue; set.add(j); o.push([j, r]); if (this.c[j] === 0) for (const k of NEAR[j]) if (!set.has(k)) Q.push([k, r + 1]); } return o; }
  solve(first) { // geht das Feld mit Nachdenken auf?
    const O = new Set(), M = new Set(); this.flood(first, O); for (let go = true; go;) { go = false; const R = []; for (const i of O) { const u = NEAR[i].filter(j => !O.has(j) && !M.has(j)), n = this.c[i] - NEAR[i].filter(j => M.has(j)).length; if (!u.length) continue; if (n === 0) { for (const j of u) this.flood(j, O); go = true; } else if (n === u.length) { for (const j of u) M.add(j); go = true; } else R.push([u, n]); }
      if (!go) for (const [a, n] of R) for (const [b, m] of R) if (a !== b && a.length < b.length && a.every(j => b.includes(j))) { const r = b.filter(j => !a.includes(j)); if (m === n) { for (const j of r) if (!O.has(j)) this.flood(j, O); go = true; } else if (m - n === r.length) { for (const j of r) M.add(j); go = true; } } }
    return O.size === COLS * ROWS - this.n;
  }
  open(i) { if (this.up.has(i)) return []; if (!this.c) this.lay(i); if (this.t.has(i)) { this.up.add(i); return [[i, 0]]; } return this.flood(i, this.up); }
  get left() { return this.loot ? [...this.loot].filter(([i, k]) => k === 'data' && !this.up.has(i)).length : 4; }
  get clean() { return !!this.c && this.c.every((n, i) => n < 0 || this.up.has(i)); }
  scan() { const L = this.loot ? [...this.loot].filter(([i, k]) => k === 'data' && !this.up.has(i)).map(q => q[0]) : []; return L.length ? L[Math.floor(this.rnd() * L.length)] : -1; }
}
const t = (f, i) => f.t.has(i);
export const DIVE = { // Methoden für die Simulation. s.dive = { n Vorrat, t letzte Ladung, best tiefste Schicht }
  diveOpen() { return this.deeds >= 20 && this.darf('mine') || (this.s.stats.dives || 0) > 0; },
  diveSync() { const M = this.diveMax, q = this.s.dive ||= { n: M, t: this.s.stats.time, best: 0 }, T = this.s.stats.time; if (q.n >= M) q.t = T; while (q.n < M && T - q.t >= DIVET) { q.n++; q.t += DIVET; } return q; },
  diveWait() { const q = this.diveSync(); return q.n >= this.diveMax ? 0 : Math.max(0, DIVET - (this.s.stats.time - q.t)); },
  diveStart() { const q = this.diveSync(); if (!this.diveOpen() || q.n < 1) return false; if (q.n >= this.diveMax) q.t = this.s.stats.time; q.n--; return true; },
  diveUnit(d) { return this.huntPay() * .2 * (1 + .3 * (d - 1)); }, // Wert eines Datenwürfels in Schicht d
  diveGift(d) { return { core: d % 3 === 0 ? Math.min(4, d / 3) : 0, crate: d % 5 === 0 ? 1 : 0 }; }, // Bonus für eine ganze Schicht
  // Auftauchen: alles behalten. Untergehen: die Hälfte vom Geld und vom Können, Kisten sinken.
  diveEnd({ layers = 0, coins = 0, core = 0, crate = 0, dead = false }) {
    const q = this.diveSync(), k = dead ? .5 : 1, v = Math.round(coins * k), c = Math.floor(core * k), b = dead ? 0 : crate, rec = layers > q.best; if (rec) q.best = layers; this.earn(v); if (c) this.addCores(c); if (b) this.give('crate', b, 'Aus der Datenmine'); this.s.stats.layers = (this.s.stats.layers || 0) + layers; this.s.stats.dives = (this.s.stats.dives || 0) + 1; return { v, core: c, crate: b, rec, best: q.best, dead };
  },
};

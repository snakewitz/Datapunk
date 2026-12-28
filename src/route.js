// Netzknacker: Ein Baum aus Leitungen, jedes Stück verdreht. Gelöst ist es, wenn von der Mitte aus überall Strom ankommt.
export const SIZES = [[3, 3], [4, 3], [5, 3], [5, 4]]; // bleibt bewusst klein, das Brett soll man mit einem Blick erfassen
const D = [[0, 1], [1, 0], [0, -1], [-1, 0]], CANON = [1, 5, 3, 7, 15]; // Norden, Osten, Süden, Westen als Bits 1, 2, 4, 8. Grundformen: Ende, Gerade, Ecke, Abzweig, Kreuz
const rot = (m, r) => (m << r | m >> 4 - r) & 15, bits = m => (m & 1) + (m >> 1 & 1) + (m >> 2 & 1) + (m >> 3 & 1);
export const form = m => { for (const c of CANON) for (let r = 0; r < 4; r++) if (rot(c, r) === m) return [c, r]; return [0, 0]; };
export const sizeAt = L => SIZES[Math.min(SIZES.length - 1, Math.max(0, Math.floor(L / 4)))];
export class Net {
  constructor(w, h, rnd = Math.random, locks = 0) {
    this.w = w; this.h = h; const n = this.n = w * h, sol = new Array(n).fill(0), src = this.src = Math.floor(h / 2) * w + Math.floor(w / 2), seen = [src], has = new Set(seen);
    const ends = max => seen.flatMap(i => bits(sol[i]) < max ? [0, 1, 2, 3].filter(d => { const j = this.nb(i, d); return j >= 0 && !has.has(j); }).map(d => [i, d]) : []);
    while (seen.length < n) { let L = ends(3); if (!L.length) L = ends(4); const last = L.filter(([i]) => i === seen.at(-1)), M = last.length && rnd() < .6 ? last : L, [i, d] = M[Math.floor(rnd() * M.length)], j = this.nb(i, d); sol[i] |= 1 << d; sol[j] |= 1 << (d + 2) % 4; seen.push(j); has.add(j); }
    this.c = sol.map(m => form(m)[0]); this.good = sol.map(m => form(m)[1]); this.r = this.good.map((r, i) => { const p = this.c[i] === 5 ? 2 : this.c[i] === 15 ? 1 : 4; return p === 1 ? r : (r + 1 + Math.floor(rnd() * (p - 1))) % 4; });
    this.lock = new Set(); const F = [...Array(n).keys()].filter(i => i !== src && this.c[i] !== 15); while (this.lock.size < locks && F.length) { const i = F.splice(Math.floor(rnd() * F.length), 1)[0]; this.lock.add(i); this.r[i] = this.good[i]; }
    this.order = seen; this.moves = 0; if (this.solved) this.turn(F.find(i => this.c[i] !== 15) ?? 0, 1);
  }
  nb(i, d) { const x = i % this.w + D[d][0], y = Math.floor(i / this.w) - D[d][1]; return x < 0 || y < 0 || x >= this.w || y >= this.h ? -1 : y * this.w + x; } // Zeile 0 liegt oben
  mask(i) { return rot(this.c[i], this.r[i]); }
  leaf(i) { return this.c[i] === 1; }
  turn(i, d = 1) { if (this.lock.has(i)) return false; this.r[i] = (this.r[i] + d + 4) % 4; this.moves++; return true; }
  hint() { return this.order.find(i => this.mask(i) !== rot(this.c[i], this.good[i])) ?? -1; } // das nächste falsche Stück, von der Mitte aus
  flow() { const F = new Map([[this.src, 0]]), Q = [this.src]; while (Q.length) { const i = Q.shift(), m = this.mask(i); for (let d = 0; d < 4; d++) if (m >> d & 1) { const j = this.nb(i, d); if (j >= 0 && !F.has(j) && this.mask(j) >> (d + 2) % 4 & 1) { F.set(j, F.get(i) + 1); Q.push(j); } } } return F; }
  get solved() { return this.flow().size === this.n; }
}
export const LOCKS = .35, RANKS = { S: 1, A: 1.8, B: 3.2 }; // Anteil fertiger Stücke, Zeit je Rang als Vielfaches der S-Zeit
export const parOf = n => 8 + n * 2.6;
export const rankOf = (t, par) => t <= par ? 'S' : t <= par * RANKS.A ? 'A' : t <= par * RANKS.B ? 'B' : 'C';
export const ROUTE = { // Methoden für die Simulation
  routeDone(id, rank) { const j = this.s.jobs.find(j => j.id === id && j.type === 'route'); if (!j) return 0; j.pay = Math.round(j.pay * { S: 1.4, A: 1.2, B: 1, C: .85 }[rank]); this.s.stats.routes = (this.s.stats.routes || 0) + 1; const v = this.finish(j); if (rank === 'S') this.sRank(); this.emit('jobs'); return v; },
};

// Rätsel ohne 3D, damit sie in Node prüfbar sind.
// Kurzschluss: Leiterbahnen auf einem Feld, Strom von links nach rechts
export const SHAPE = { I: [1, 0, 1, 0], L: [1, 1, 0, 0], T: [1, 1, 1, 0] };
export const DX = [0, 1, 0, -1], DY = [1, 0, -1, 0]; // Seiten: oben, rechts, unten, links
export function puzzle(cols, rows, R = Math.random, lock = 0) { // garantiert lösbar
  const r0 = Math.floor(R() * rows), g = Array.from({ length: cols * rows }, () => null), P = [[0, r0]], seen = new Set([0 + ',' + r0]); let x = 0, y = r0; while (x < cols - 1 || R() < .35 && P.length < cols * 2) { const o = [[1, 0], [0, 1], [0, -1]].filter(([a, b]) => x + a < cols && y + b >= 0 && y + b < rows && !seen.has((x + a) + ',' + (y + b))); if (!o.length) break; const [a, b] = o[Math.floor(R() * o.length)]; if (a && x === cols - 1) break; x += a; y += b; seen.add(x + ',' + y); P.push([x, y]); }
  const r1 = y, side = (a, b) => b[0] > a[0] ? 1 : b[0] < a[0] ? 3 : b[1] > a[1] ? 0 : 2; let par = 0;
  P.forEach(([a, b], i) => { const s = [i ? side([a, b], P[i - 1]) : 3, i < P.length - 1 ? side([a, b], P[i + 1]) : 1], line = (s[0] + 2) % 4 === s[1], t = line ? 'I' : 'L'; let sol = 0; for (let r = 0; r < 4; r++) if (s.every(q => SHAPE[t][(q - r + 4) % 4])) { sol = r; break; } g[b * cols + a] = { t, sol, path: 1 }; });
  g.forEach((c, i) => { if (!c) { const v = R(); g[i] = { t: v < .4 ? 'L' : v < .75 ? 'I' : 'T', rot: Math.floor(R() * 4) }; } else { const L = lock > 0 && i % cols && R() < .4; if (L) { lock--; c.lock = 1; c.rot = c.sol; } else { const m = c.t === 'I' ? 2 : 4, off = 1 + Math.floor(R() * (m - 1)); c.rot = (c.sol + 4 - off) % 4; par += off; } } }); return { cols, rows, r0, r1, g, par };
}
export function flow(p) { // welche Felder stehen unter Strom, in welcher Entfernung
  const at = (x, y) => x < 0 || y < 0 || x >= p.cols || y >= p.rows ? null : p.g[y * p.cols + x], open = (c, s) => c && SHAPE[c.t][(s - c.rot + 4) % 4], D = new Map(), q = [], leak = []; if (open(at(0, p.r0), 3)) { q.push([0, p.r0]); D.set(p.r0 * p.cols, 0); }
  let won = false; while (q.length) { const [x, y] = q.shift(), c = at(x, y), d = D.get(y * p.cols + x); for (let s = 0; s < 4; s++) if (open(c, s)) { const a = x + DX[s], b = y + DY[s], n = at(a, b); if (s === 1 && x === p.cols - 1 && y === p.r1) { won = true; continue; } if (s === 3 && !x && y === p.r0) continue; if (open(n, (s + 2) % 4)) { const k = b * p.cols + a; if (!D.has(k)) { D.set(k, d + 1); q.push([a, b]); } } else leak.push([x, y, s]); } } return { D, won, leak };
}

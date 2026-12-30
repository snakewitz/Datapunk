// Tempo des Spiels, node tests/balance.mjs h=40: spielt "vernünftig", mit Strom, Uplink, Räumen, Vierteln
import { ITEMS as I, UPLINK, LEVEL_XP as LX, ROOMS as RR } from '../src/data.js';
import { DIST as DD, SPOT } from '../src/network.js';
const A = Object.fromEntries(process.argv.filter(a => a.includes('=')).map(a => a.split('=')).map(([k, v]) => [k, +v])), V = process.argv.includes('-v');
const SLOTS = [14, 24, 30, 38, 46, 54, 62, 70, 80, 90, 105], ROOMS = RR.map((r, i) => ({ lvl: r.lvl || 0, cost: r.cost || 0, slots: SLOTS[i] }));
const D0 = Object.values(DD), T = 11;
const top = (k, l) => { let n = 0; for (let i = 1; i <= T; i++) if (I[k + i]?.lvl <= l) n = i; return n; };
const kits = l => { const out = [], c = top('cpu', l); for (let t = Math.max(1, c - 2); t <= c; t++) { const s = ['srv1','srv2','srv3','srv4','srv5','srv6','srv7'].filter(k => I[k].lvl <= l && I[k].max >= t)[0]; if (!s) continue; for (const g of [0, t - 1, t]) { if (g && !(I['gpu' + g]?.lvl <= l)) continue; const r = Math.min(t, top('ram', l)), n = I[s].ki ? Math.min(top('npu', l), Math.max(1, Math.ceil(t / 2))) : 0; const L = [s, 'cpu' + t, 'ram' + r, g && 'gpu' + g, n && 'npu' + n].filter(Boolean); if (L.some(k => !I[k])) continue;
  out.push({ n: s + ' T' + t + '/' + g, v: L.reduce((a, k) => a + I[k].price, 0), w: L.reduce((a, k) => a + I[k].watt, 0), r: (I['cpu' + t].val + (g ? I['gpu' + g].val : 0)) * (1 + I['ram' + r].val) * (I[s].boost || 1) * (1 + (n ? I['npu' + n].val : 0)) }); } } return out; };
let t = 0, cr = 250, xp = 0, lv = 1, sv = [], up = 0, room = 0, cap = 400, capv = 40, gens = ['g_hand'], D = D0.map(() => 0), X = D0.map(() => 0), P = 0, picks = 0, earned = 0, q = 0, moves = 0; const log = [], W = [];
const DM = l => 1.2 ** (l - 1), PM = l => 1 + .06 * (l - 1), TT = (i, l) => (360 + 45 * i) * 1.45 ** (l - 1);
const mult = () => (1 + .6 * Math.min(.9, .5 + t / 9000)) * (1 + .1 * P) * (1 + .05 * lv / 3) * (1 + .012 * picks);
const rate = () => Math.min(sv.reduce((a, b) => a + b.r, 0), UPLINK[up].c) * (1 + .02 * lv) * 1.25;
const inc = (R = rate(), L = D) => { let a = 0; for (const i of D0.map((_, i) => i).filter(i => L[i]).sort((a, b) => D0[b].p * PM(L[b]) - D0[a].p * PM(L[a]))) { const n = Math.min(R, D0[i].need * DM(L[i])); a += n * D0[i].p * PM(L[i]); R -= n; } return (a + R * SPOT) * mult(); };
const gain = v => { cr += v; earned += v; xp += v * .5; while (LX[lv] && xp >= LX[lv]) { lv++; log.push([t, 'Level ' + lv]); W.push(lv + ':' + Math.round(sv.reduce((a, b) => a + b.w, 0) / 100) / 10 + 'kW ' + sv.length + 'S ' + Math.round(inc()) + '/s'); } };
const pass = dt => { gain(inc() * dt); let R = rate(); D0.map((_, i) => i).filter(i => D[i]).sort((a, b) => D0[b].p * PM(D[b]) - D0[a].p * PM(D[a])).forEach(i => { const n = D0[i].need * DM(D[i]); if (R >= n * .97) { X[i] += dt / TT(i, D[i]); if (X[i] >= 1) { X[i] = 0; D[i]++; picks++; gain(inc() * 25); } } R = Math.max(0, R - n); }); t += dt; };
const GEN = Object.entries(I).filter(([, x]) => x.kind === 'gen'), GS=[3,4,4,5,5,6,6,7,7,8,9]; // so viele Stromquellen stellt man auf
const genFor = w => { let L = [...gens], c = 0; const sum = () => L.reduce((a, k) => a + I[k].cap, 0); while (sum() < w * 1.15) { const df = w * 1.15 - sum(), full = L.length >= GS[room], mn = full ? Math.min(...L.map(k => I[k].cap)) : 0, O = GEN.filter(([, x]) => x.lvl <= lv && x.cap > mn), o = O.filter(([, x]) => x.cap - mn >= df).sort((a, b) => a[1].price - b[1].price)[0] || O.sort((a, b) => b[1].cap - a[1].cap)[0]; if (!o) return null; if (L.length >= GS[room]) { L.sort((a, b) => I[a].cap - I[b].cap); if (I[L[0]].cap >= o[1].cap) return null; c -= I[L[0]].price * .6; L.shift(); } L.push(o[0]); c += o[1].price; } return { L, c }; };
const buy = () => { const now = inc(), C = [], add = (n, c, d, f, w = 70) => d > 0 && C.push({ n, c, p: c / d, f, w });
  for (const k of kits(lv)) { const L = [...sv]; let c = k.v * 1.3; if (L.length >= ROOMS[room].slots) { L.sort((a, b) => a.r - b.r); if (L[0].r >= k.r * .75) continue; c -= L[0].v * .6; L.shift(); } L.push(k); const g = genFor(L.reduce((a, b) => a + b.w, 0)); if (!g) continue; const o = sv; sv = L; const d = inc() - now; sv = o; add('Server ' + k.n, c + g.c * 1.0, d, () => { sv = L; for (const x of g.L) if (!gens.includes(x)) log.push([t, x]); gens = g.L; }); }
  const U = UPLINK[up + 1]; if (U && lv >= (U.lvl || 0) && sv.reduce((a, b) => a + b.r, 0) > UPLINK[up].c * .92) { up++; const d = inc() - now; up--; add('Uplink ' + (up + 2), U.cost, Math.max(d, now * .3), () => { up++; }, 10); }
  const n = ROOMS[room + 1]; if (n && lv >= n.lvl && sv.length >= ROOMS[room].slots - 2) add('Raum ' + (room + 1), n.cost, now * .5, () => { room++; }, 400);
  if (P < 10) add('Preis', 250 * 4.2 ** P, now * .1, () => { P++; }, 5);
  D0.forEach((q, i) => { if (!D[i] && lv >= q.lv) { const L = [...D]; L[i] = 1; add(q.n, q.c, Math.max(inc(rate(), L) - now, now * .12), () => { D[i] = 1; }, 10); } });
  return C.sort((a, b) => a.p - b.p)[0]; };
for (let i = 0; i < 60000 && t < (A.h || 80) * 3600; i++) { const b = buy(); if (b && cr >= b.c) { cr -= b.c; b.f(); if (!/^Server/.test(b.n) || !log.some(l => l[1] === b.n)) log.push([t, b.n]); pass(b.w); } else { const R = Math.max(60 * 1.5 ** (lv - 1), inc() * 25); gain(R * .85 * 1.35 * 1.1); gain(R * .5); pass(90); if (t < 1500 && q < 14) { gain(60 + q * 12); q++; } } if (lv >= 30) break; }
const f = a => `${Math.floor(a / 3600)}:${String(Math.floor(a / 60 % 60)).padStart(2, '0')}`, F = {}; for (const [a, n] of log) F[n] ??= a;
const show = re => Object.entries(F).filter(([n]) => re.test(n)).map(([n, a]) => n.replace('Level ', 'L').replace('Server ', '') + ' ' + f(a)).join(', ');
console.log('Level  ', show(/^Level/)); console.log('Räume  ', show(/^Raum/)); console.log('Uplink ', show(/^Upl/)); console.log('Strom  ', show(/^g_/)); console.log('Viertel', show(new RegExp('^(' + D0.map(d => d.n).join('|') + ')$'))); if (V) console.log('Server ', show(/^Server/));
console.log('Ende', f(t), 'Server', sv.length, 'pro s', inc().toExponential(2), 'Rate', rate().toExponential(2), 'Watt', sv.reduce((a, b) => a + b.w, 0), 'verdient', earned.toExponential(2));
console.log('Stand  ', W.join(' | '));

// Grobe Progressions-Schätzung: ein Spieler, der pro Aktion echte Handzeit braucht. node tests/balance.mjs
import { ITEMS, LEVEL_XP, PRICE, UPLINK, ROOMS } from '../src/data.js';
let t = 0, cr = 150, xp = 0, lvl = 1, br = 400, up = 0, room = 0; const sv = [{ tier: 1, gpu: 0 }], log = [], MAXS = [18, 48, 110];
const boost = [0, 1, 1, 1.1, 1.25, 1.25], chassis = ['srv1', 'srv1', 'srv1', 'srv2', 'srv3', 'srv3'].map(k => ITEMS[k].price), val = s => (ITEMS['cpu' + s.tier].val + (s.gpu ? ITEMS['gpu' + s.gpu].val : 0)) * (1 + ITEMS['ram' + s.tier].val) * boost[s.tier], watt = s => 30 + ITEMS['cpu' + s.tier].watt + (s.gpu ? ITEMS['gpu' + s.gpu].watt : 0);
const spend = (sec, c = 0) => { const comp = Math.min(UPLINK[up].c, sv.reduce((a, s) => a + val(s), 0)), inc = comp * PRICE * 1.45 * .8; t += sec; const job = Math.max(110 * 1.9 ** (lvl - 1), inc * 60) / 260 * sec; const e = inc * sec + job; cr += e - c; xp += e * .5; while (lvl < 12 && xp >= LEVEL_XP[lvl]) { lvl++; log.push(`L${lvl} ${(t / 60).toFixed(0)} min, ${sv.length} Server, ${Math.round(inc)}/s`); } };
while (lvl < 12 && t < 3600 * 40) {
  const T = [1, 2, 3, 4, 5].filter(i => ITEMS['ram' + i].lvl <= lvl).at(-1), Gp = [0, 1, 2, 3, 4, 5].filter(i => !i || (ITEMS['gpu' + i].lvl <= lvl && i <= Math.max(2, T))).at(-1), n = { tier: T, gpu: Gp }, cost = (chassis[T] + ITEMS['cpu' + T].price + ITEMS['ram' + T].price + (Gp ? ITEMS['gpu' + Gp].price : 0)) * 1.25;
  const W = sv.reduce((a, s) => a + watt(s), 0) + watt(n), C = sv.reduce((a, s) => a + val(s), 0) + val(n); let act;
  const gn = Object.values(ITEMS).filter(i => i.kind === 'gen' && i.lvl <= lvl).at(-1); if (W > br * .9) act = [gn.price * 1.1, 45, () => br += gn.cap]; else if (C > UPLINK[up].c && UPLINK[up + 1]) act = [UPLINK[up + 1].cost, 25, () => up++]; else if (sv.length >= MAXS[room] && ROOMS[room + 1] && ROOMS[room + 1].lvl <= lvl) act = [ROOMS[room + 1].cost, 25, () => room++];
  else { const w = sv.reduce((a, s) => val(s) < val(a) ? s : a, sv[0]); act = sv.length < MAXS[room] ? [cost, 75, () => sv.push(n)] : val(w) < val(n) * .9 ? [cost * .8, 50, () => Object.assign(w, n)] : [0, 60, () => {}]; }
  if (cr >= act[0]) { spend(act[1], act[0]); act[2](); } else spend(20);
}
console.log(log.join('\n'));

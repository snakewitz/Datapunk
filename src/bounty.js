// Kopfgelder und Beutekisten: drei kleine Ziele laufen immer nebenbei, jedes bringt eine Kiste mit drei Karten.
import { ITEMS } from './data.js';
const has = (g, k) => g.s.ents.some(e => e.item === k), gens = g => g.s.ents.some(e => e.kind === 'gen' && ITEMS[e.item].care);
// n: Größen des Ziels, art: Symbol, on: ab wann es drankommt
export const BOUNTY = {
  cables: { t: n => `Verleg ${n} Kabel`, n: [4, 6, 8], art: 'cables' },
  star3: { t: n => `Verleg ${n} Kabel mit drei Sternen`, n: [3, 4, 6], art: 'cables' },
  ports: { t: n => `Führ ${n} Kabel durch Bürste oder Rangierfeld`, n: [2, 3, 4], art: 'ports', on: g => g.s.stats.ports > 0 },
  hub: { t: () => 'Häng einen Wandverteiler an die Wand', n: [1], art: 'gens', on: g => g.hubOpen() && !g.s.stats.hub },
  sorted: { t: n => `Sortier ${n} Teile am Tisch`, n: [10, 20, 30], art: 'sorted' },
  repairs: { t: n => `Behebe ${n} Störungen`, n: [2, 3], art: 'repairs', on: g => g.s.stats.repairs > 0 },
  srank: { t: n => n > 1 ? `Hol ${n} Mal Rang S` : 'Hol einmal Rang S', n: [1, 2, 3], art: 'srank', on: g => g.s.stats.srank > 0 },
  jobs: { t: n => n > 1 ? `Schließ ${n} Aufträge ab` : 'Schließ einen Auftrag ab', n: [1, 2, 3], art: 'jobs' },
  layers: { t: n => `Räum ${n} Schichten in der Datenmine leer`, n: [3, 5, 7], art: 'layers', on: g => g.s.stats.dives > 0 },
  bosses: { t: () => 'Besieg einen Endgegner', n: [1], art: 'bosses', on: g => g.s.boss > 0 },
  ghosts: { t: n => n > 1 ? `Fang ${n} Datengeister` : 'Fang einen Datengeist', n: [1, 2], art: 'ghosts', on: g => g.deeds >= 5 },
  cranks: { t: n => n > 1 ? `Wirf ${n} Mal eine Stromquelle an` : 'Wirf eine Stromquelle an', n: [1, 2], art: 'cranks', on: gens },
  tickets: { t: n => n > 1 ? `Lös ${n} Tickets` : 'Lös ein Ticket', n: [1, 2], art: 'repairs', on: g => g.s.stats.tickets > 0 },
  melts: { t: () => 'Verschmilz drei gleiche Teile', n: [1], art: 'melts', on: g => has(g, 'd_melt') },
  ocs: { t: n => n > 1 ? `Übertakte ${n} Mal einen Server` : 'Übertakte einen Server', n: [1, 2], art: 'ocs', on: g => g.s.stats.ocs > 0 && [...g.dev.values()].filter(x => g.canOc(x.d)).length > 2 },
  gates: { t: n => `Schaff ${n} Engstellen am Spielautomaten`, n: [15, 30, 45], art: 'sorted', on: g => has(g, 'd_game') },
  sprays: { t: () => 'Besprüh ein Rack', n: [1], art: 'sprays', on: g => g.s.stats.sprays > 0 },
  couriers: { t: () => 'Schnapp dir das Paket einer Kurierdrohne', n: [1], art: 'moves', on: g => g.s.stats.couriers > 0 },
};
export const RARE = ['d_cat', 'd_lava', 'd_koi', 'd_bot']; // gibt es nur aus Kisten
export const RNAME = ['Gewöhnlich', 'Selten', 'Episch', 'Legendär'], RCOL = ['#8b95a8', '#29a8ff', '#a45bff', '#ffc02e'];
const PITY = 7; // spätestens die achte Kiste hat etwas Legendäres
export const HUNT = { // Methoden für die Simulation
  huntOpen() { return (this.s.stats.jobs || 0) > 0 || this.s.level >= 2; },
  huntHave(b) { return Math.max(0, Math.min(b.n, Math.floor((this.s.stats[b.k] || 0) - b.from))); },
  huntPay() { return Math.round(this.lohn(.7) * (1 + this.leg('hunt'))); },
  newBounty(not = []) { const L = Object.keys(BOUNTY).filter(k => !not.includes(k) && (!BOUNTY[k].on || BOUNTY[k].on(this))), k = L[Math.floor(this.rnd() * L.length)], N = BOUNTY[k].n; return { k, n: N[Math.floor(this.rnd() * N.length)], from: this.s.stats[k] || 0 }; },
  checkBounties() {
    const s = this.s; if (!this.huntOpen()) return []; const done = []; s.hunt.forEach((b, i) => { if (this.huntHave(b) < b.n) return; const v = this.huntPay(); this.earn(v, 'jagd'); this.tat('jagd', 1, 'jagd:' + b.k); this.give('crate', 1, `Kopfgeld „${BOUNTY[b.k].t(b.n)}“`); s.stats.bounties = (s.stats.bounties || 0) + 1; done.push({ t: BOUNTY[b.k].t(b.n), v, k: b.k }); s.hunt[i] = this.newBounty(s.hunt.map(x => x.k)); });
    while (s.hunt.length < this.huntMax) s.hunt.push(this.newBounty(s.hunt.map(x => x.k))); if (done.length) this.emit('bounty', done); return done;
  },
  canSwap() { return (this.s.swapAt || 0) <= this.s.stats.time; },
  swapBounty(i) { const s = this.s; if (!s.hunt[i] || !this.canSwap()) return false; s.hunt[i] = this.newBounty(s.hunt.map(x => x.k)); s.swapAt = s.stats.time + 120; return true; },
  // Drei Karten: luck 0 bis 3 kommt aus den Volltreffern beim Aufbrechen
  openCrate(luck = 0) {
    const s = this.s; if (!s.inv.crate) return null; this.take('crate'); if (this.br('crate') && this.rnd() < .25) { this.give('crate', 1, 'Doppelter Boden'); this.emit('refill'); } s.stats.crates = (s.stats.crates || 0) + 1; s.pity = (s.pity || 0) + 1; const cash = this.lohn(.25), pick = a => a[Math.floor(this.rnd() * a.length)], out = [], R = [];
    for (let i = 0; i < 3; i++) { const x = this.rnd(); R.push(x < .012 + .008 * luck ? 3 : x < .1 + .035 * luck ? 2 : x < .42 + .05 * luck ? 1 : 0); } if (Math.max(...R) < 1) R[Math.floor(this.rnd() * 3)] = 1; if (s.pity > PITY && !R.includes(3)) R[Math.floor(this.rnd() * 3)] = 3; if (R.includes(3)) s.pity = 0;
    const money = (r, m) => { const v = Math.round(cash * m); this.earn(v, 'jagd'); return { r, v }; }, cores = (r, n) => { this.addCores(n); return { r, core: n }; }, item = (r, k, n = 1) => { this.give(k, n); return { r, k, n }; };
    const part = up => { const T = ['cpu', 'ram', 'gpu'].filter(t => ITEMS[t + 1].lvl <= s.level), t = pick(T.length ? T : ['cpu', 'ram']); let q = 1; while (ITEMS[t + (q + 1)]?.lvl <= s.level + up) q++; return t + q; };
    for (const r of R) { const x = this.rnd(); if (r === 3) { const L = RARE.filter(k => !s.inv[k] && !s.ents.some(e => e.item === k)); out.push(L.length ? item(3, pick(L)) : cores(3, 8)); } else if (r === 2) out.push(x < .3 ? item(2, part(3)) : x < .75 ? cores(2, 2) : money(2, 6)); else if (r === 1) out.push(x < .4 ? item(1, part(0)) : x < .7 ? cores(1, 1) : money(1, 2.2)); else out.push(x < .4 ? money(0, 1) : x < .7 ? item(0, 'tray', 3) : item(0, 'gully', 2)); }
    this.emit('inv'); return out;
  },
};

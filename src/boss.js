// Endgegner: eine Leiter ohne Ende. Jeder Sieg bringt Kisten, Können und ein Andenken.
export const BOSSES = [
  { n: 'Der Eintreiber', d: 'Will Miete für Strom, den du selbst machst.', c: '#ff8a1f', b: '#7a3b1a' },
  { n: 'Madame Malware', d: 'Verschickt Viren mit Schleife drum.', c: '#ff4fd8', b: '#8a1f7a' },
  { n: 'Kettenhund 3000', d: 'Beißt zuerst und bellt danach.', c: '#ff3b4e', b: '#3a4256' },
  { n: 'Null Pointer', d: 'Zeigt ins Leere und wird dabei wütend.', c: '#8ff3ff', b: '#2f52c8' },
  { n: 'Die Brandmauer', d: 'Lässt nichts durch. Auch keine Argumente.', c: '#ffb52e', b: '#c23a22' },
  { n: 'Big Vanta', d: 'Ihm gehört die halbe Stadt. Die andere will er auch.', c: '#3dff9e', b: '#5b2fa8' },
];
export const BOSSB = .01; // dauerhaft mehr Erlös je Sieg
export const DUEL = { // Methoden für die Simulation
  rung() { return this.s.boss || 0; },
  boss() { const r = this.rung(); return { i: r % BOSSES.length, r, hp: Math.ceil(Math.min(24, 7 + Math.floor(r * 1.1)) * (this.s.wall?.bek[r % BOSSES.length] ? .6 : 1)), sp: Math.min(1.9, 1 + r * .06), lap: Math.floor(r / BOSSES.length), ...BOSSES[r % BOSSES.length] }; },
  bossOpen() { return this.darf('boss') && this.deeds >= 20 || this.rung() > 0; },
  bossWait() { return Math.max(0, (this.s.bossAt || 0) - this.s.stats.time); },
  bossTick() { if (!this.bossOpen() || this.bossWait() || this.busy) return; if (this.s.bossCall !== this.rung()) { this.s.bossCall = this.rung(); this.emit('boss', this.boss()); } },
  bossPrize(r = this.rung()) { return { v: Math.round(this.huntPay() * (3 + Math.min(5, r * .25))), crate: 1 + (r % 3 === 2 ? 1 : 0), core: 2 + Math.min(6, Math.floor(r / 2)) }; },
  bossEnd(win, rank, coins = 0) { const s = this.s, P = this.bossPrize(), v = Math.round(win ? P.v : this.huntPay() * .4) + Math.round(coins * this.huntPay() * .08); this.earn(v, 'extra'); s.bossAt = s.stats.time + (win ? 480 : 90) * (this.friend('zero') ? .5 : 1); if (!win) return { v }; this.give('crate', P.crate, 'Endgegner besiegt'); this.addCores(P.core); s.boss = this.rung() + 1; s.stats.bosses = (s.stats.bosses || 0) + 1; const sc = rank === 'S' ? this.sRank() : 0; this.update(0); return { ...P, v, core: P.core + sc, win: true, S: rank === 'S' }; },
};

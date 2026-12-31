// Klang der Orte: je Raum ein leises Bett aus echten Aufnahmen und einzelne Geräusche in unregelmäßigen Abständen. Läuft über den Regler „Regen und Stadt“.
const rnd = (a, b) => a + Math.random() * (b - a), any = L => L[Math.floor(Math.random() * L.length)];
// Bett: [Schleife, Lautstärke, Tiefpass]. Einzelnes: [Name, Pause von, bis]. hall = Größe des Raums
export const SOUND = [
  { hall: .3, bed: [['bahnhof', .34, 700]], one: [['drip', 9, 24], ['clank', 28, 70]] },
  { hall: .8, bed: [['brunnen', .30, 1500], ['luefter', .16, 400]], one: [['drip', 1.8, 7], ['horn', 60, 140], ['frog', 18, 50]] },
  { hall: .35, bed: [['cafe', .62, 3600]], one: [['clink', 4, 14], ['keys', 5, 16], ['paper', 18, 44]] },
  { hall: .45, bed: [['kueche', .56, 5200], ['luefter', .12, 500]], one: [['sizzle', 7, 19], ['chime', 16, 40], ['clink', 9, 26]] },
  { hall: .6, bed: [['trafo', .22, 1400], ['bahnhof', .22, 800]], one: [['relay', 3, 11], ['dingdong', 45, 100], ['clank', 16, 40]] },
  { hall: .7, bed: [['luefter', .36, 700]], one: [['ding', 28, 70], ['creak', 26, 70]] },
  { hall: .5, bed: [['lobby', .40, 2600]], one: [['vibes', 3, 8], ['ding', 34, 80], ['creak', 30, 70]] },
  { hall: .3, bed: [['summen', .13, 1800], ['maschine', .20, 900]], one: [['printer', 12, 30], ['arc', 11, 32], ['tune', 20, 48]] },
  { hall: .9, bed: [['nacht', .34, 2400], ['wind', .30, 700]], one: [['chime', 5, 15], ['creak', 40, 90]] },
  { hall: .55, bed: [['uboot', .52, 1900]], one: [['ping', 9, 21], ['creak', 13, 34], ['relay', 9, 26]] },
  { hall: .4, bed: [['maschine', .34, 1300], ['server', .12, 800]], one: [['radio', 16, 40], ['breath', 12, 30], ['relay', 14, 36]] },
];
const hz = n => 220 * 2 ** (n / 12), PENT = [0, 3, 5, 7, 10, 12, 15];
export class Ambience {
  constructor(bank, out) { this.b = bank; this.c = bank.c; this.g = this.c.createGain(); this.g.gain.value = .95; this.g.connect(out); this.i = -1; this.T = []; this.L = []; }
  set(i) {
    if (i === this.i) return; this.i = i; const t = this.c.currentTime, Q = SOUND[i] || SOUND[0]; this.L.forEach(b => b.stop(.5)); this.b.room(Q.hall);
    this.L = Q.bed.map(([k, v, lp]) => { const b = this.b.bed(k, this.g, { lp }); b.to(v, 1.1); return b; }); this.T = Q.one.map(([k, a, b]) => ({ k, a, b, t: t + rnd(a * .4, b * .7) }));
  }
  tick() { const t = this.c.currentTime; for (const q of this.T) if (t >= q.t) { q.t = t + rnd(q.a, q.b); this.play(q.k); } }
  play(k) {
    const t = this.c.currentTime + .02, pan = rnd(-.7, .7), H = (n, g, at = 0, o) => this.b.hit(n, { g, at: t + at, pan, out: this.g, send: .5, lp: 3800, ...o }), N = (i, n, g, at = 0, o) => this.b.tone(i, hz(n), { g, at: t + at, pan, out: this.g, send: .5, ...o });
    ({
      drip: () => { H('tropfen', .16, 0, { r: rnd(.9, 1.3) }); if (Math.random() < .4) H('tropfen', .09, rnd(.14, .4), { r: 1.25 }); },
      clank: () => H('scheppern', .16, 0, { lp: 1500, send: .8 }), horn: () => H('horn', .13, 0, { lp: 700, send: .9 }), frog: () => { for (let i = 0; i < 2; i++) H('frosch', .07, i * rnd(.5, .9), { lp: 2600 }); },
      clink: () => { H('dose', .06, 0, { r: rnd(2.1, 2.8), lp: 7000 }); if (Math.random() < .5) H('dose', .05, rnd(.1, .22), { r: rnd(2.2, 2.9), lp: 7000 }); },
      keys: () => { const n = 4 + Math.floor(Math.random() * 10); let d = 0; for (let i = 0; i < n; i++) { H('taste', rnd(.05, .11), d, { send: .25 }); if (Math.random() < .6) H('tasteauf', .04, d + .07, { send: .2 }); d += rnd(.09, .24); } },
      paper: () => H('papier', .1), sizzle: () => H('dampf', .10, 0, { lp: 6500, a: .3, send: .2 }), relay: () => { const n = any([1, 1, 2, 3]); for (let i = 0; i < n; i++) H('relais', .16, i * rnd(.12, .2)); },
      chime: () => { const n = 2 + Math.floor(Math.random() * 4); let d = 0; for (let i = 0; i < n; i++) { N('crotal', 24 + any(PENT), .035, d); d += rnd(.14, .6); } },
      dingdong: () => [7, 3, 5, -2].forEach((n, i) => N('vibra', n + 12, .13, i * .46, { lp: 1800, send: .9 })), ding: () => { N('vibra', 19, .1, 0, { send: .7 }); N('vibra', 15, .1, .3, { send: .7 }); },
      creak: () => H('knarz', .08, 0, { r: rnd(.55, .8), lp: 1500, send: .8 }), vibes: () => { const n = any(PENT); N('vibra', n, .11); if (Math.random() < .45) N('vibra', n + 7, .07, .26); if (Math.random() < .25) N('klavier', n - 12, .07, .5); },
      printer: () => H('fernschreiber', .07, 0, { lp: 2600 }), arc: () => { for (let i = 0; i < 3; i++) H('funke', .05, i * rnd(.1, .35), { d: rnd(.06, .2) }); }, tune: () => H('skala', .07, 0, { lp: 2800 }),
      ping: () => H('ping', .13, 0, { j: .01, send: 1 }), radio: () => { H('relais', .1); H('durchsage', .09, .15, { hp: 600, lp: 2200, send: .1 }); H('relais', .08, 5.1); },
      breath: () => { H('luft', .05, 0, { r: .55, lp: 900, a: .5, send: .1 }); H('luft', .04, 1.9, { r: .48, lp: 600, a: .4, send: .1 }); },
    })[k]?.();
  }
}

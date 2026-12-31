// Wetter vor dem Fenster aus echten Aufnahmen: Dauerregen, Prasseln, Tropfen am Balkon, Dachrinne, Wind, ferne Straße, Autos, Donner.
const R = Math.random, rr = (a, b) => a + R() * (b - a), clamp = v => Math.max(0, Math.min(1, v));
export class Weather {
  constructor(bank, out) {
    const c = this.c = bank.c; this.b = bank; this.r = 0; this.w = 0; this.k = 0; this.wet = 0; this.gust = 0; this.next = { gust: 0, car: 4, drip: 0 };
    // Fensterscheibe: weit weg klingt alles dumpf, direkt davor hell und nah
    this.glass = c.createBiquadFilter(); this.glass.type = 'lowpass'; this.glass.Q.value = .3; this.glass.frequency.value = 3000; this.lvl = c.createGain(); this.lvl.gain.value = .85; this.glass.connect(this.lvl); this.lvl.connect(out); this.L = {};
  }
  // Eine Schicht wird erst geladen, wenn man sie wirklich hört
  vol(n, v, tc) { const L = this.L; if (!L[n]) { if (v < .004) return; L[n] = this.b.bed(n, this.glass); } L[n].to(v, tc); }
  // r: Regen 0 bis 1,5, unter null ist Weltraum, da ist es still; w: Wind 0 bis 1
  set(r, w = 0) { this.quiet = r < 0; if (r < 0) r = w = this.wet = 0; this.r = r; this.w = w; if (r > .1) this.wet = Math.max(this.wet, Math.min(1, r)); this.mix(1.5); }
  mix(tc) {
    const r = this.r, g = this.gust, b = 1 + (g - .35) * .45 * this.w, q = this.quiet ? 0 : 1; this.vol('dach', .85 * Math.min(1, r * 1.6) * (1 - .35 * clamp(r - .6)), tc); this.vol('regen', 1.35 * Math.max(0, r - .25) ** 1.2 * b, tc); this.vol('nah', (.25 + .6 * this.k) * clamp(r * 1.3) * (.85 + g * .3), tc); this.vol('rinne', .3 * clamp(this.wet * 1.2) * clamp(r * 2 + .15), tc);
    this.vol('stadt', .42 * q, tc); this.vol('nacht', .16 * q, tc); this.vol('wind', q * (.05 + this.w * 1.1) * (.3 + g * g * 1.2), tc); this.vol('heulen', this.w * 1.2 * Math.max(0, g - .4), tc);
  }
  near(k) { const t = this.c.currentTime; this.k = k; this.glass.frequency.setTargetAtTime(2600 * 5 ** k, t, .25); this.lvl.gain.setTargetAtTime(.78 + k * .4, t, .25); }
  // Alle Viertelsekunde: Böen, Tropfen aufs Blech und Autos auf der Straße
  tick(dt = .25) {
    const t = this.c.currentTime, N = this.next, H = (n, o) => this.b.hit(n, { out: this.glass, send: .1, ...o }); if (this.r <= .1) this.wet = Math.max(0, this.wet - dt / 70);
    if ((N.gust -= dt) <= 0) { N.gust = rr(1.2, 4); this.gust = clamp(R() ** 1.4 + (this.w > .7 ? .2 : 0)); this.mix(rr(.7, 1.5)); }
    if (this.wet > .05 && (N.drip -= dt) <= 0) { N.drip = rr(.3, 2.6) / (.4 + this.wet); H('tropfen', { g: rr(.06, .2), at: t + R() * .2, r: rr(.85, 1.35), pan: rr(-.7, .3) }); }
    if (!this.quiet && (N.car -= dt) <= 0) { N.car = rr(9, 24); H('auto', { g: rr(.16, .4), r: rr(.9, 1.15), pan: rr(-.6, .6), send: 0 }); }
  }
  // Donner: nah kracht er hell auf, fern rollt er nur dumpf. Kommt nie als exakt gleiche Aufnahme zurück
  thunder(k = 1) { const near = k > .7; this.b.hit(near ? 'donner' : 'grollen', { g: near ? 1.7 + 2.4 * k ** 2 : .35 + 1.2 * k, r: rr(.82, 1.04), lp: 500 + 7000 * k ** 3, out: this.glass, send: .25, pan: rr(-.35, .35) }); if (near) this.b.hit('grollen', { g: 1.3, at: this.c.currentTime + rr(.7, 1.6), r: rr(.8, 1), lp: 500, out: this.glass, send: .1 }); }
}

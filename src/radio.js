// Radio: vier Sender, live gespielt aus Oszillatoren und Rauschen. note() plant ein Sechzehntel, damit läuft es live und im Test gleich.
export const STATIONS = [
  { n: 'Nachtstrom', d: 'Weite Flächen, kein Takt' }, { n: 'Regen FM', d: 'Lo-Fi zum Schrauben', bpm: 76, swing: .17 },
  { n: 'Neonautobahn', d: 'Synthwave für lange Nächte', bpm: 98 }, { n: 'Pixelkeller', d: 'Chiptunes aus dem Untergrund', bpm: 116 }, { n: 'Funkstille', d: 'Radio aus' },
];
const hz = n => 220 * 2 ** (n / 12), PENT = [0, 3, 5, 7, 10, 12, 15, 17, 19];
const PROG = { 1: [[-16, [-4, 0, 3, 7]], [-17, [-5, -2, 2, 5]], [-19, [-7, -4, 0, 3, 5]], [-12, [0, 3, 7, 10]]], 2: [[-24, [-12, -5, 0, 3]], [-28, [-16, -9, -4, 0]], [-21, [-9, -5, 0, 3]], [-26, [-14, -7, -2, 2]]], 3: [[-12, [0, 3, 7, 12]], [-9, [3, 7, 10, 15]], [-16, [-4, 0, 3, 8]], [-14, [-2, 2, 5, 10]]] };
// Zufall mit Startwert: Motive wiederholen sich, statt zu würfeln
const rng = s => { let a = s * 7919 + 13; return () => { a = a * 1103515245 + 12345 & 0x7fffffff; return a / 0x7fffffff; }; };
export class Radio {
  constructor(ctx, out) {
    this.ctx = ctx; this.k = 0; this.i = 0; this.at = 0; this.salt = 1; const b = this.bus = ctx.createGain(); b.gain.value = 1; b.connect(out);
    const d = ctx.createDelay(2), f = ctx.createGain(), lp = ctx.createBiquadFilter(), w = this.wet = ctx.createGain(); this.dl = d; d.delayTime.value = .4; f.gain.value = .34; lp.type = 'lowpass'; lp.frequency.value = 1800; w.gain.value = .32; w.connect(d); d.connect(lp); lp.connect(f); f.connect(d); lp.connect(b);
    const n = this.nz = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), q = n.getChannelData(0); for (let i = 0; i < q.length; i++) q[i] = Math.random() * 2 - 1;
  }
  set(k) { if (k === this.k) return; this.k = k; this.i = 0; this.at = 0; this.salt = 1 + Math.floor(Math.random() * 900); const S = STATIONS[k]; if (S?.bpm) this.dl.delayTime.value = 60 / S.bpm * .75; }
  get beat() { const S = STATIONS[this.k]; return S?.bpm ? this.ctx.currentTime * S.bpm / 60 : 0; } // für die Lautsprecher im Raum
  tick() { const S = STATIONS[this.k]; if (!S?.bpm || this.ctx.state === 'suspended') { this.at = 0; return; } const now = this.ctx.currentTime, st = 15 / S.bpm; if (this.at < now) this.at = now + .08; while (this.at < now + .45) { this.note(this.i++, this.at, st); this.at += st; } }
  // Stimmen
  env(t, a, g, len, hold = 0) { const v = this.ctx.createGain(); v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + a); if (hold) v.gain.setValueAtTime(g, t + a + hold); v.gain.exponentialRampToValueAtTime(.0004, t + a + hold + len); return v; }
  osc(type, f, t, len, to, det = 0) { const o = this.ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + .11); o.detune.value = det; o.start(t); o.stop(t + len + .05); return o; }
  lp(f0, t, f1, len) { const f = this.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(f0, t); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + len); return f; }
  noise(type, f, t, len, g, q = .8) { const s = this.ctx.createBufferSource(), b = this.ctx.createBiquadFilter(), v = this.env(t, .001, g, len); s.buffer = this.nz; b.type = type; b.frequency.value = f; b.Q.value = q; s.connect(b); b.connect(v); v.connect(this.bus); s.start(t, Math.random() * .5); s.stop(t + len + .06); }
  kick(t, g = .5) { const v = this.env(t, .002, g, .2); this.osc('sine', 125, t, .24, 44).connect(v); v.connect(this.bus); }
  snare(t, g = .16, len = .14) { this.noise('bandpass', 1700, t, len, g * 1.7, .6); const v = this.env(t, .001, g * .8, .08); this.osc('triangle', 210, t, .1, 150).connect(v); v.connect(this.bus); }
  keys(L, t, len, g) { const f = this.lp(2100, t, 620, len), v = this.env(t, .012, g, len); for (const n of L) { this.osc('sine', hz(n), t, len + .02).connect(f); const o = this.osc('triangle', hz(n) * 2, t, len + .02, 0, 5), q = this.ctx.createGain(); q.gain.value = .22; o.connect(q); q.connect(f); } f.connect(v); v.connect(this.bus); v.connect(this.wet); }
  saw(n, t, len, g, c0, c1, wet, type = 'sawtooth') { const f = this.lp(c0, t, c1, len), v = this.env(t, .006, g, len); for (const d of [-7, 7]) this.osc(type, hz(n), t, len, 0, d).connect(f); f.connect(v); v.connect(this.bus); if (wet) v.connect(this.wet); }
  tri(n, t, len, g, type = 'triangle') { const f = this.lp(type === 'square' ? 1700 : 900, t), v = this.env(t, .006, g, len * .5, len * .5); this.osc(type, hz(n), t, len + .02).connect(f); f.connect(v); v.connect(this.bus); return v; }
  note(i, t, st) { // i = Sechzehntel seit Senderstart
    const k = this.k, S = STATIONS[k], bar = Math.floor(i / 16), s = i % 16, [root, ch] = PROG[k][bar % 4], phr = Math.floor(bar / 8), R = rng(this.salt + phr * 31 + (bar % 4 < 2 ? 0 : 5) + s * 101), r = R(), r2 = R(), br = bar % 16 < 2 || bar % 16 === 15; if (s % 2 && S.swing) t += st * S.swing * 2;
    if (k === 1) {
      if (s === 0) this.keys(ch, t, st * 14, .1); if (s === 7 && bar % 2) this.keys(ch.slice(1), t, st * 6, .06); if (s === 0 || s === 10) this.tri(root, t, st * (s ? 4 : 7), .12); if (!br) { if (s === 0 || s === 7 && bar % 2 || s === 10) this.kick(t, s ? .2 : .29); if (s === 4 || s === 12) this.snare(t, .085); if (!(s % 2)) this.noise('highpass', 7500, t, .03, s % 4 ? .035 : .055); }
      if (bar % 8 > 1 && !(s % 2) && r < .36) this.keys([12 + PENT[Math.floor(r2 * 7)]], t, st * 5, .085); if (Math.random() < .2) this.noise('highpass', 3500, t + Math.random() * st, .003, .03);
    }
    if (k === 2) {
      if (!(s % 2)) this.saw(root + (s % 4 ? 12 : 0), t, st * 1.7, .075, 1100, 220); if (!br) { if (!(s % 4)) this.kick(t, .31); if (s === 4 || s === 12) this.snare(t, .13, .2); if (s % 4 === 2) this.noise('highpass', 7000, t, .045, .05); }
      if (!(s % 4)) for (const n of ch.slice(1)) this.saw(n, t + st * .5, st * 3.4, .026, 1000, 600); if (bar % 16 > 3) { const a = ch[[0, 1, 2, 3, 2, 1][s % 6]] + 12; this.saw(a, t, st * 1.4, .03, 2600, 500, true, 'square'); } if (bar % 16 > 7 && !(s % 4) && r < .6) this.saw(12 + PENT[Math.floor(r2 * 8)], t, st * 6, .052, 2100, 500, true);
    }
    if (k === 3) {
      const a = ch[s % 4] + (s % 8 > 3 ? 12 : 0); this.tri(a, t, st * .8, .05, 'square').connect(this.wet); if (s % 4 === 0 || s === 6 || s === 14) this.tri(root, t, st * 1.6, .12); if (!br) { if (s === 0 || s === 8 || s === 11) this.kick(t, .26); if (s === 4 || s === 12) this.snare(t, .08, .09); if (s % 2 === 0) this.noise('highpass', 8500, t, .018, .04); }
      if (bar % 8 > 1 && !(s % 2) && r < .5) this.tri(12 + PENT[Math.floor(r2 * 8)], t, st * 1.7, .066, 'square');
    }
  }
}

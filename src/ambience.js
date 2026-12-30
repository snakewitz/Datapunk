// Klang der Orte: ein leises Bett je Raum und einzelne Geräusche in unregelmäßigen Abständen. Alles live erzeugt, läuft über den Regler „Regen und Stadt“.
const rnd = (a, b) => a + Math.random() * (b - a), any = L => L[Math.floor(Math.random() * L.length)];
// Bett: [Art, Frequenz, Güte, Lautstärke, Schwankung, Tempo]. Einzelnes: [Name, Pause von, bis]
export const SOUND = [
  { bed: [['low', 130, .5, .30, .2, .05]], one: [['drip', 7, 19], ['clank', 24, 60]] },
  { bed: [['band', 420, .9, .34, .8, .21], ['band', 780, 1.4, .16, .9, .34], ['low', 110, .5, .22, .2, .05]], one: [['drip', 1.6, 6], ['horn', 45, 110], ['frog', 14, 40]] },
  { bed: [['talk', 480, 2.2, .30, .9, 3.1], ['talk', 720, 2.6, .2, .9, 4.3], ['talk', 340, 2, .24, .9, 2.4], ['low', 120, .5, .14, .2, .06]], one: [['clink', 3, 11], ['keys', 4, 12], ['blip', 9, 24]] },
  { bed: [['high', 3800, .7, .09, .5, 5.3], ['talk', 520, 2, .22, .9, 2.7], ['band', 260, .6, .16, .5, .09]], one: [['sizzle', 5, 15], ['chime', 12, 30], ['clink', 9, 26]] },
  { bed: [['hum', 50, 0, .10, .1, .2], ['low', 160, .5, .22, .3, .07]], one: [['relay', 2.5, 9], ['dingdong', 38, 85], ['clank', 14, 34]] },
  { bed: [['band', 310, 1.1, .3, .6, .08], ['low', 90, .5, .2, .2, .04]], one: [['ding', 22, 55], ['creak', 26, 70]] },
  { bed: [['low', 150, .5, .2, .2, .05], ['band', 900, .8, .05, .5, .1]], one: [['vibes', 2.2, 5.5], ['ding', 30, 70], ['creak', 18, 44]] },
  { bed: [['band', 1900, 1.6, .06, .8, .5], ['hum', 100, 0, .06, .2, .3], ['band', 260, .9, .3, .7, .07]], one: [['morse', 9, 24], ['arc', 8, 26], ['tune', 20, 48]] },
  { bed: [['band', 380, .8, .34, .7, .06], ['band', 1100, 1.2, .07, .8, .11]], one: [['chime', 3.5, 11], ['tune', 60, 120]] },
  { bed: [['hum', 41, 0, .12, .15, .05], ['low', 210, .6, .22, .2, .04]], one: [['ping', 7, 17], ['creak', 13, 34], ['relay', 9, 26]] },
  { bed: [['hum', 55, 0, .07, .15, .05], ['low', 240, .5, .16, .15, .03]], one: [['quindar', 11, 30], ['breath', 9, 24], ['ping', 20, 50]] },
];
const BED = [.41, .385, .52, .67, .25, .42, .58, .35, .38, .2, .32]; // gemessen: jedes Bett liegt gleich leise unter dem Regen
export class Ambience {
  constructor(ctx, out) {
    this.ctx = ctx; this.g = ctx.createGain(); this.g.gain.value = 1.6; this.g.connect(out); const n = ctx.sampleRate * 4, b = this.buf = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < n; i++) { l = l * .92 + (Math.random() * 2 - 1) * .08; d[i] = l * 2.6 + (Math.random() * 2 - 1) * .18; } for (let i = 0; i < 4000; i++) d[i] = d[i] * i / 4000 + d[n - 4000 + i] * (1 - i / 4000); // Schleife ohne Knacken
    const e = this.echo = ctx.createDelay(1), f = ctx.createGain(), w = ctx.createBiquadFilter(); e.delayTime.value = .27; f.gain.value = .42; w.type = 'lowpass'; w.frequency.value = 2200; e.connect(w); w.connect(f); f.connect(e); w.connect(this.g); this.i = -1; this.T = [];
  }
  set(i) {
    if (i === this.i) return; this.i = i; const c = this.ctx, t = c.currentTime, old = this.bed; if (old) { old.g.gain.setTargetAtTime(0, t, .5); setTimeout(() => { old.S.forEach(s => s.stop()); old.g.disconnect(); }, 3500); }
    const g = c.createGain(), S = []; g.gain.setValueAtTime(0, t); g.gain.setTargetAtTime(BED[i], t + .3, .9); g.connect(this.g); this.bed = { g, S };
    for (const [k, f, q, v, sw, sp] of SOUND[i].bed) {
      const a = c.createGain(); a.gain.value = v * (1 - sw / 2); const lfo = c.createOscillator(), m = c.createGain(); lfo.type = k === 'talk' ? 'triangle' : 'sine'; lfo.frequency.value = sp * rnd(.93, 1.07); m.gain.value = v * sw / 2; lfo.connect(m); m.connect(a.gain); lfo.start(); S.push(lfo); a.connect(g);
      if (k === 'talk') { const l2 = c.createOscillator(), m2 = c.createGain(); l2.frequency.value = sp * .37; m2.gain.value = v * .3; l2.connect(m2); m2.connect(a.gain); l2.start(); S.push(l2); }
      if (k === 'hum') { for (const [h, w] of [[1, 1], [2, .5], [3.01, .22]]) { const o = c.createOscillator(), z = c.createGain(); o.type = 'sine'; o.frequency.value = f * h; z.gain.value = w; o.connect(z); z.connect(a); o.start(); S.push(o); } continue; }
      const s = c.createBufferSource(), b = c.createBiquadFilter(); s.buffer = this.buf; s.loop = true; s.playbackRate.value = rnd(.92, 1.08); b.type = { low: 'lowpass', high: 'highpass' }[k] || 'bandpass'; b.frequency.value = f; b.Q.value = q; s.connect(b); b.connect(a); s.start(t, rnd(0, 3)); S.push(s);
    }
    this.T = SOUND[i].one.map(([k, a, b]) => ({ k, a, b, t: t + rnd(a * .4, b * .7) }));
  }
  tick() { const t = this.ctx.currentTime; for (const q of this.T) if (t >= q.t) { q.t = t + rnd(q.a, q.b); this.play(q.k); } }
  tone(f, len, v, { type = 'sine', at = 0, to = f, a = .006, echo = 0 } = {}) { const c = this.ctx, t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to !== f) o.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0002, t + len); o.connect(g); g.connect(this.g); if (echo) { const e = c.createGain(); e.gain.value = echo; g.connect(e); e.connect(this.echo); } o.start(t); o.stop(t + len + .05); }
  puff(f, len, v, { q = 1, at = 0, type = 'bandpass', to = f, a = .01, echo = 0 } = {}) { const c = this.ctx, t = c.currentTime + at, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.buf; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (to !== f) b.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0002, t + len); s.connect(b); b.connect(g); g.connect(this.g); if (echo) { const e = c.createGain(); e.gain.value = echo; g.connect(e); e.connect(this.echo); } s.start(t, rnd(0, 3)); s.stop(t + len + .05); }
  play(k) {
    const r = rnd(.9, 1.12), P = [0, 2, 4, 7, 9, 12, 14, 16], note = b => b * 2 ** (any(P) / 12);
    ({
      drip: () => { this.tone(900 * r, .09, .12, { to: 1700 * r, echo: .7 }); if (Math.random() < .4) this.tone(1100 * r, .07, .07, { to: 2000 * r, at: rnd(.12, .3), echo: .7 }); },
      clank: () => { for (const [f, v] of [[310, .06], [742, .04], [1190, .025]]) this.tone(f * r, .8, v, { echo: .6, type: 'triangle' }); this.puff(1600, .06, .1, { echo: .4 }); },
      horn: () => { for (const f of [116, 117.2, 174]) this.tone(f, 2.6, .07, { type: 'sawtooth', a: .3, echo: .5 }); },
      frog: () => { for (let i = 0; i < 3; i++) this.tone(170 * r, .12, .07, { type: 'square', to: 120 * r, at: i * .19, echo: .5 }); },
      clink: () => { for (const f of [2350, 3710, 5200]) this.tone(f * r, .35, .022, { echo: .25 }); if (Math.random() < .5) this.tone(2700 * r, .25, .02, { at: .13 }); },
      keys: () => { const n = 4 + Math.floor(Math.random() * 9); let t = 0; for (let i = 0; i < n; i++) { this.puff(2300 * rnd(.8, 1.3), .025, .11, { q: 2, at: t, a: .002 }); t += rnd(.06, .19); } },
      blip: () => { for (let i = 0; i < 4; i++) this.tone(note(660), .09, .022, { type: 'square', at: i * .08 }); },
      sizzle: () => this.puff(4200, rnd(1.2, 2.6), .11, { q: .6, a: .12, to: 6200 }),
      chime: () => { const n = 2 + Math.floor(Math.random() * 4); let t = 0; for (let i = 0; i < n; i++) { const f = note(1046); this.tone(f, 2.2, .032, { at: t, echo: .5 }); this.tone(f * 2.76, .9, .011, { at: t }); t += rnd(.12, .5); } },
      relay: () => { const n = any([1, 1, 2, 3]); for (let i = 0; i < n; i++) { this.puff(1300 * r, .03, .2, { q: 2, at: i * .14, a: .002, echo: .25 }); this.tone(210 * r, .05, .07, { at: i * .14, to: 120 }); } },
      dingdong: () => { [659, 523, 587, 392].forEach((f, i) => { this.tone(f, 1.3, .06, { at: i * .42, echo: .6 }); this.tone(f * 2, .7, .015, { at: i * .42 }); }); },
      ding: () => { this.tone(1318, 1.4, .045, { echo: .4 }); this.tone(1046, 1.6, .045, { at: .28, echo: .4 }); },
      creak: () => { this.tone(150 * r, .9, .035, { type: 'sawtooth', to: 118 * r, a: .25, echo: .5 }); this.puff(480, .7, .06, { q: 6, to: 330, a: .2, echo: .4 }); },
      vibes: () => { const f = note(392); this.tone(f, 2.4, .045, { echo: .5 }); this.tone(f * 4, .5, .008); if (Math.random() < .4) this.tone(f * 1.5, 2.2, .03, { at: .24, echo: .5 }); },
      morse: () => { let t = 0; for (const q of any(['-.. .- - .-', '... --- ...', '.--. ..- -. -.-', '.... .. .... ..'])) { if (q !== ' ') { const l = q === '-' ? .15 : .055; this.tone(720, l + .03, .025, { at: t }); t += l; } t += q === ' ' ? .16 : .055; } },
      arc: () => { for (let i = 0; i < 6; i++) this.puff(3000 * rnd(.7, 1.4), rnd(.03, .1), .13, { q: 1.4, at: i * rnd(.03, .07), a: .002, echo: .2 }); this.tone(100, .35, .05, { type: 'sawtooth' }); },
      tune: () => { this.tone(500 * r, 1.4, .014, { to: 2600 * r, a: .2 }); this.puff(1500, 1.6, .08, { q: 3, to: 3300, a: .3 }); },
      ping: () => this.tone(980 * r, 1.8, .04, { echo: .8 }),
      quindar: () => { this.tone(2525, .24, .018, { a: .01 }); this.puff(1500, 1.1, .05, { q: 2.5, at: .3, a: .05 }); for (let i = 0; i < 5; i++) this.puff(rnd(500, 1300), .13, .07, { q: 5, at: .35 + i * .19, a: .03 }); this.tone(2475, .24, .018, { at: 1.45, a: .01 }); },
      breath: () => { this.puff(700, 1.3, .06, { q: 1.2, to: 1200, a: .7 }); this.puff(900, 1.5, .05, { q: 1, to: 480, at: 1.7, a: .4 }); },
    })[k]();
  }
}

// Wetter vor dem Fenster als Klang: Regenteppich, einzelne Tropfen an der Scheibe, Blech, Dachrinne, Wind, nasse Straße, Donner.
// Alles wird berechnet. Jede Schicht hat eine eigene Länge, damit sich nichts hörbar wiederholt.
const SR = 32000, R = Math.random, rr = (a, b) => a + R() * (b - a), clamp = v => Math.max(0, Math.min(1, v));

// Rosa Rauschen, am Rand überblendet, damit die Schleife keine Naht hat
function pink(d, gain = 1) {
  const n = d.length, m = Math.floor(SR * .4), t = new Float32Array(n + m); let a = 0, b = 0, c = 0;
  for (let i = 0; i < n + m; i++) { const w = R() * 2 - 1; a = .99765 * a + w * .099046; b = .963 * b + w * .2965164; c = .57 * c + w * 1.0526913; t[i] = (a + b + c + w * .1848) * .11 * gain; }
  for (let i = 0; i < n; i++) d[i] = i < m ? t[i] * Math.sqrt(i / m) + t[n + i] * Math.sqrt(1 - i / m) : t[i];
}
// Ein Tropfen: kurzer Aufprall und ein Ton, der sofort ausklingt. Läuft über das Ende hinweg vorn weiter.
function drop(L, Rr, at, f, tau, amp, pan, click) {
  const n = L.length, len = Math.floor(tau * 6 * SR), l = amp * Math.sqrt(1 - pan), r = amp * Math.sqrt(pan), w = 2 * Math.PI * f / SR, k = 1 / (tau * SR), p = R() * 6;
  for (let i = 0; i < len; i++) { const e = Math.exp(-i * k) * Math.min(1, i / 6), v = e * (Math.sin(w * i + p) * (1 - click) + (R() * 2 - 1) * click), j = (at + i) % n; L[j] += v * l; Rr[j] += v * r; }
}

export class Weather {
  constructor(ctx, out) {
    this.c = ctx; this.r = 0; this.w = 0; this.wet = 0; this.gust = 0; this.next = { gust: 0, car: 3, drip: 0 };
    // Fensterscheibe: weit weg klingt alles dumpf, direkt davor hell und nah
    this.glass = ctx.createBiquadFilter(); this.glass.type = 'lowpass'; this.glass.Q.value = .3; this.glass.frequency.value = 4600; this.lvl = ctx.createGain(); this.lvl.gain.value = .85; this.glass.connect(this.lvl); this.lvl.connect(out);
    this.L = {}; this.ready = this.build();
  }
  // Die Klangschichten entstehen nacheinander in kleinen Häppchen, damit der Spielstart nicht hakt
  async build() {
    const ctx = this.c, rest = () => new Promise(r => setTimeout(r, 6)), stereo = sec => ctx.createBuffer(2, Math.floor(SR * sec), SR);
    const F = (type, f, q = .6) => { const x = ctx.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q; return x; };
    const layer = (name, buf, ...fx) => { const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf; s.loop = true; g.gain.value = 0; let n = s; for (const f of fx) { n.connect(f); n = f; } n.connect(g); g.connect(this.glass); s.start(0, R() * buf.duration); this.L[name] = g; };
    const rain = async (sec, rate, one) => { const b = stereo(sec), l = b.getChannelData(0), r = b.getChannelData(1), n = sec * rate; for (let i = 0; i < n; i++) { one(l, r, Math.floor(R() * l.length)); if (i % 160 === 159) await rest(); } return b; };
    const N = stereo(9.1); await rest(); pink(N.getChannelData(0)); await rest(); pink(N.getChannelData(1)); await rest(); this.noise = N; this.wf = F('bandpass', 300, 1.1); this.wh = F('bandpass', 640, 9);
    layer('far', N, F('highpass', 420), F('lowpass', 3400)); layer('hiss', N, F('highpass', 1800)); layer('city', N, F('lowpass', 170, .4)); layer('wind', N, this.wf); layer('howl', N, this.wh); this.mix(1.5);
    layer('fine', await rain(11.3, 95, (l, r, at) => drop(l, r, at, rr(1500, 5200), rr(.0015, .006), .05 + .5 * R() ** 5, R(), .45)));
    layer('fat', await rain(13.7, 26, (l, r, at) => drop(l, r, at, rr(650, 1900), rr(.004, .012), .1 + .8 * R() ** 4, R(), .3)));
    layer('tin', await rain(15.9, 6, (l, r, at) => { const f = rr(420, 900), a = .12 + .5 * R() ** 3, p = rr(.55, .9); drop(l, r, at, f, rr(.018, .04), a, p, .08); drop(l, r, at, f * 2.76, .012, a * .5, p, .2); })); this.mix(1.5);
  }
  // r: Regen 0 bis 1,5; w: Wind 0 bis 1
  set(r, w = 0) { this.quiet = r < 0; if (r < 0) r = w = this.wet = 0; this.r = r; this.w = w; /* unter null: Weltraum, da ist es still */ if (r > .1) this.wet = Math.max(this.wet, Math.min(1, r)); this.mix(1.5); }
  mix(tc) {
    const t = this.c.currentTime, r = this.r, h = Math.max(0, r - .6), g = this.gust, to = (p, v, k = tc) => p.setTargetAtTime(v, t, k), b = 1 + (g - .35) * .55 * this.w, L = this.L, vol = (n, v) => L[n] && to(L[n].gain, v);
    vol('far', .95 * r ** 1.3 * b); vol('hiss', .55 * r ** 1.5 * b); vol('fine', 1.25 * Math.min(1, r * 1.5) ** .8 * (.85 + g * .3)); vol('fat', .75 * Math.min(1, r) + .9 * h * b); vol('tin', .6 * clamp(r * 1.4)); vol('city', this.quiet ? 0 : .34);
    vol('wind', (this.quiet ? 0 : .08 + this.w * 1.5) * (.25 + g * g * 1.3)); vol('howl', this.w * 1.7 * Math.max(0, g - .45)); if (this.wf) { to(this.wf.frequency, 190 + g * 330); to(this.wh.frequency, 460 + g * 330); }
  }
  near(k) { const t = this.c.currentTime; this.glass.frequency.setTargetAtTime(3000 * 4.2 ** k, t, .25); this.lvl.gain.setTargetAtTime(.78 + k * .4, t, .25); }
  // Alle Viertelsekunde: Böen, Tropfen aus der Dachrinne und Autos auf nasser Straße
  tick(dt = .25) {
    if (!this.noise) return; const t = this.c.currentTime, N = this.next; if (this.r <= .1) this.wet = Math.max(0, this.wet - dt / 70);
    if ((N.gust -= dt) <= 0) { N.gust = rr(1.2, 4); this.gust = clamp(R() ** 1.4 + (this.w > .7 ? .2 : 0)); this.mix(rr(.7, 1.5)); }
    if (this.wet > .05 && (N.drip -= dt) <= 0) { N.drip = rr(.25, 2.4) / (.4 + this.wet); this.drip(t + R() * .2); }
    if ((N.car -= dt) <= 0) { N.car = rr(7, 19); this.car(t); }
  }
  drip(t) {
    const c = this.c, o = c.createOscillator(), g = c.createGain(), p = c.createStereoPanner(), f = rr(620, 1250), a = rr(.025, .075); p.pan.value = -.5; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * rr(1.5, 2.1), t + .05);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + .004); g.gain.exponentialRampToValueAtTime(.0005, t + .09); o.connect(g); g.connect(p); p.connect(this.glass); o.start(t); o.stop(t + .1);
  }
  car(t) {
    const c = this.c, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), p = c.createStereoPanner(), len = rr(4.5, 8), mid = t + len * .45, d = R() < .5 ? -1 : 1, base = 330 + this.wet * 900, a = rr(.12, .3) * (.6 + this.wet * .5);
    s.buffer = this.noise; s.loop = true; f.type = 'bandpass'; f.Q.value = .7; f.frequency.setValueAtTime(base * .7, t); f.frequency.linearRampToValueAtTime(base * 1.25, mid); f.frequency.linearRampToValueAtTime(base * .55, t + len);
    g.gain.setValueAtTime(.0004, t); g.gain.exponentialRampToValueAtTime(a, mid); g.gain.exponentialRampToValueAtTime(.0004, t + len); p.pan.setValueAtTime(-.8 * d, t); p.pan.linearRampToValueAtTime(.8 * d, t + len); s.connect(f); f.connect(g); g.connect(p); p.connect(this.glass); s.start(t, R() * 5); s.stop(t + len + .05);
  }
  // Donner: der Schall vieler Stücke des Blitzes kommt nacheinander an. Nah reißt er auf, fern grollt er nur.
  // Gerechnet wird in Häppchen, damit das Bild dabei nicht stockt.
  async thunder(k = 1) {
    const c = this.c, sr = k > .75 ? 22050 : 11025, rest = () => new Promise(r => setTimeout(r, 4)), len = 7 + (1 - k) * 6, n = Math.floor(sr * len), b = c.createBuffer(2, n, sr), close = clamp((k - .72) / .28), env = [new Float32Array(n), new Float32Array(n)];
    const clap = (at, up, down, amp, pan) => { const a = Math.floor(at * sr), u = up * sr, e = Math.min(n - a, Math.floor(down * 6 * sr)); for (let i = 0; i < e; i++) { const v = amp * Math.min(1, i / u) * Math.exp(-i / (down * sr)); env[0][a + i] += v * (1 - pan); env[1][a + i] += v * pan; } };
    for (let i = 0; i < close * 16; i++) clap(R() ** 1.6 * .45, .001, rr(.01, .05), rr(.25, .7) * close, rr(.25, .75)); // Riss
    clap(.02 + (1 - close) * .5, .01 + (1 - close) * .25, .45, 1, .5); for (let i = 0, t = .3; i < 15; i++) { t += rr(.12, .75); if (t < len - 1.5) clap(t, rr(.03, .2), rr(.25, .8), rr(.2, .95) * (1 - t / len) ** 1.1, rr(.2, .8)); }
    let top = 0; for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch), E = env[ch]; let x = 0, y = 0, z = 0; for (let i = 0; i < n; i++) { if (i % 9000 === 8999) await rest(); const q = i / sr, w = R() * 2 - 1, fc = 95 + (260 + 5200 * close) * Math.exp(-q * (close > .3 ? 3.2 : 1.1)), a = 1 - Math.exp(-6.283 * fc / sr); x += (w - x) * a; y += (x - y) * a; z += (w - z) * .012; d[i] = (y / Math.sqrt(a) * .8 + z * 5) * E[i] * Math.min(1, (len - q) / 1.5); top = Math.max(top, Math.abs(d[i])); } }
    for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = Math.tanh(d[i] / top * 3.2) * .95; }
    const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; g.gain.value = 2.6 + 3.4 * k ** 2; s.connect(g); g.connect(this.glass); s.start();
  }
}

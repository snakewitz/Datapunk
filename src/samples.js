// Klangbank: spielt echte Aufnahmen aus assets/snd. Nie zweimal dieselbe Variante, jedes Mal minimal andere Höhe und Lautstärke, alles im selben Raumhall.
const R = Math.random, url = f => new URL('../assets/snd/' + f, import.meta.url);
const files = {}, get = f => files[f] ||= fetch(url(f)).then(r => { if (!r.ok) throw new Error(f); return f.endsWith('.json') ? r.json() : r.arrayBuffer(); }).catch(() => { delete files[f]; return null; });
export const prefetch = () => { for (const b of ['fx', 'note']) { get(b + '.json'); get(b + '.ogg'); } }; // schon im Titelbild laden, damit der erste Klick klingt

export class Bank {
  constructor(ctx, out, far) { // out: Aktionen, far: Umgebung. Jeder Weg hat seinen eigenen Hall, damit der Hall dem richtigen Regler folgt
    this.c = ctx; this.out = out; this.S = {}; this.last = {}; this.when = {}; this.n = 0; this.beds = {};
    const hall = to => { const v = ctx.createConvolver(), g = ctx.createGain(), hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 170; g.connect(hp); hp.connect(v); v.normalize = false; v.connect(to); return [v, g]; }; [[this.h1, this.wet], [this.h2, this.wetFar]] = [hall(out), hall(far)]; this.room(.5);
  }
  // Raumhall: frühe Rückwürfe der Wände, dann ein dichter Ausklang, in dem die Höhen zuerst verschwinden
  room(s) {
    if (Math.abs(s - (this.size ?? -9)) < .02) return; this.size = s; const c = this.c, sr = c.sampleRate, T = .28 + s * 1.9, n = Math.floor(sr * T), b = c.createBuffer(2, n, sr); let e = 0;
    for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let a = 0; const pre = Math.floor(sr * (.004 + s * .016)); for (let i = pre; i < n; i++) { const q = (i - pre) / n, k = Math.exp(-q * 6.9); a += (R() * 2 - 1 - a) * (.62 * Math.exp(-q * 3.2) + .05); d[i] = a * k * Math.min(1, (i - pre) / (sr * .012)); } for (let i = 0; i < 9; i++) { const p = Math.floor(sr * (.003 + (R() * .8 + i * .14) * (.012 + s * .034))); if (p < n) d[p] += (R() < .5 ? -1 : 1) * .5 * .82 ** i; } for (let i = 0; i < n; i++) e += d[i] * d[i]; }
    const g = 1 / Math.sqrt(e / 2); for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < n; i++) d[i] *= g; } this.h1.buffer = this.h2.buffer = b;
  }
  async load(name) { if (this.S[name]) return; this.S[name] = 1; const [J, a] = await Promise.all([get(name + '.json'), get(name + '.ogg')]); if (!J || !a) { delete this.S[name]; return; } const buf = await this.c.decodeAudioData(a.slice(0)); for (const k in J) this[':' + k] = { buf, V: J[k] }; }
  has(n) { return !!this[':' + n]; }
  // o: g Lautstärke, r Tempo und Höhe, j Streuung, at Zeitpunkt, d Höchstdauer, i feste Variante, lp/hp Filter, lz/lt der Tiefpass fährt in lt Sekunden auf lz, pan, send Hall, a Einblenden, to/tt Höhe gleitet, out Ziel
  hit(n, o = {}) {
    const B = this[':' + n], c = this.c; if (!B || this.n > 72 || !(o.g ?? 1)) return 0; const t = Math.max(c.currentTime, o.at || 0), w = this.when[n]; if (w !== undefined && Math.abs(t - w) < .012 && o.i === undefined) return 0; this.when[n] = t;
    let i = o.i; if (i === undefined) { i = Math.floor(R() * B.V.length); if (i === this.last[n] && B.V.length > 1) i = (i + 1 + Math.floor(R() * (B.V.length - 1))) % B.V.length; this.last[n] = i; }
    const [at, len] = B.V[i], j = o.j ?? .045, r = (o.r || 1) * (1 + (R() * 2 - 1) * j), s = c.createBufferSource(), g = c.createGain(), v = (o.g ?? 1) * (j ? 1 + (R() * 2 - 1) * .14 : 1), D = Math.min(len / r, o.d || 99); s.buffer = B.buf; s.playbackRate.value = r; if (o.to) { s.playbackRate.setValueAtTime(r, t); s.playbackRate.linearRampToValueAtTime(r * o.to, t + (o.tt || D)); }
    if (o.a) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + o.a); } else g.gain.setValueAtTime(v, t); if (o.d && o.d < len / r) { const f = Math.min(.12, D * .4); g.gain.setValueAtTime(v, t + D - f); g.gain.linearRampToValueAtTime(0, t + D); }
    let x = s; for (const [k, ty] of [['hp', 'highpass'], ['lp', 'lowpass']]) if (o[k]) { const f = c.createBiquadFilter(); f.type = ty; f.frequency.value = o[k]; f.Q.value = .5; if (k === 'lp' && o.lz) { f.Q.value = 1.1; f.frequency.setValueAtTime(o.lp, t); f.frequency.exponentialRampToValueAtTime(o.lz, t + (o.lt || D)); } x.connect(f); x = f; } x.connect(g); x = g; if (o.pan) { const p = c.createStereoPanner(); p.pan.value = o.pan; g.connect(p); x = p; }
    x.connect(o.out || this.out); if (o.send !== 0) { const q = c.createGain(); q.gain.value = o.send ?? .14; x.connect(q); q.connect(o.wet || (o.out ? this.wetFar : this.wet)); }
    s.start(t, at, Math.min(len, D * r * (o.to > 1 ? o.to : 1) + .02)); this.n++; s.onended = () => { this.n--; x.disconnect(); }; return D;
  }
  // Gestimmtes Instrument: nimmt den nächstgelegenen aufgenommenen Ton und stimmt ihn genau
  tone(n, hz, o = {}) { const B = this[':' + n]; if (!B) return 0; let b = 0, m = 9; B.V.forEach((v, i) => { const q = Math.abs(Math.log2(hz / v[2])); if (q < m) { m = q; b = i; } }); this.when[n] = undefined; return this.hit(n, { j: .0012, ...o, i: b, r: hz / B.V[b][2] }); }
  // Endlose Schleife, zwei versetzte Kopien in leicht anderem Tempo: so hört man die Wiederholung nicht
  bed(name, out, { r = 1, lp = 0, hp = 0 } = {}) {
    const c = this.c, g = c.createGain(), S = []; g.gain.value = 0; let x = g; for (const [f, ty] of [[hp, 'highpass'], [lp, 'lowpass']]) if (f) { const b = c.createBiquadFilter(); b.type = ty; b.frequency.value = f; b.Q.value = .4; x.connect(b); x = b; } x.connect(out); const B = { g, S, end: 0, to: (v, k = 1) => g.gain.setTargetAtTime(v, c.currentTime, k), stop: (k = .5) => { B.end = 1; B.to(0, k); setTimeout(() => { S.forEach(s => s.stop()); x.disconnect(); }, k * 7000); } };
    (this.beds[name] ||= Promise.all([get('bett.json'), get(`b_${name}.ogg`)]).then(async ([J, a]) => J && a && { d: J[name], buf: await c.decodeAudioData(a.slice(0)) }).then(q => { if (!q) delete this.beds[name]; return q; })).then(q => { if (!q || B.end) return; const o = R() * q.d; for (const [k, v, w] of [[1, .8, 0], [.943, .6, .47]]) { const s = c.createBufferSource(), a = c.createGain(); s.buffer = q.buf; s.loop = true; s.loopStart = .1; s.loopEnd = .1 + q.d; s.playbackRate.value = k * r; a.gain.value = v; s.connect(a); a.connect(g); s.start(0, .1 + (o + w * q.d) % q.d); S.push(s); } });
    return B;
  }
}

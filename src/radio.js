// Radio: zwei Sender spielt das Spiel selbst mit aufgenommenen Instrumenten, zwei bringen echte Stücke (CC0, siehe assets/snd/QUELLEN.md), Hartstrom kommt live von SoundCloud (hart.js).
import { Hart } from './hart.js';
export const STATIONS = [
  { n: 'Nachtstrom', f: 89.3, d: 'Cello, Klavier, viel Raum', live: 1 }, { n: 'Regen FM', f: 93.1, d: 'Ruhige Beats zum Schrauben', L: [['m_regen1', 70], ['m_regen2', 65], ['m_regen3', 65]] },
  { n: 'Neonautobahn', f: 97.4, d: 'Elektronik für lange Nächte', L: [['m_auto1', 93.25], ['m_auto2', 80], ['m_auto3', 75]] }, { n: 'Kellerjazz', f: 101.2, d: 'Kontrabass, Vibrafon, Besen', live: 1, bpm: 88 }, { n: 'Funkstille', d: 'Radio aus' },
  { n: 'Hartstrom', f: 105.5, d: 'Hardstyle, Rawstyle, Hardcore, Uptempo und Slowtempo', sc: 1 },
];
export const BAND = [87.5, 108]; // UKW-Skala am Radio
export const naechster = f => FOLGE.filter(k => STATIONS[k].f).reduce((a, k) => Math.abs(STATIONS[k].f - f) < Math.abs(STATIONS[a].f - f) ? k : a, 0), klar = f => Math.max(0, Math.min(1, 1.25 - Math.abs(STATIONS[naechster(f)].f - f) / .55)); // Sender an dieser Stelle und wie deutlich er durchkommt, 0 bis 1
export const FOLGE = [0, 1, 2, 3, 5, 4]; // Reihenfolge in Menü und Radio, gespeichert wird die Nummer oben
const hz = n => 220 * 2 ** (n / 12), any = L => L[Math.floor(Math.random() * L.length)];
// Nachtstrom: Akkorde als [Cello tief, Cello Mitte, Cello hoch, Geige], dazu Töne, aus denen das Klavier seine Motive nimmt
const NACHT = [[[-24, -12, -5, 7], [3, 7, 10, 12, 15]], [[-28, -16, -9, 3], [0, 3, 7, 8, 12]], [[-21, -9, -5, 10], [3, 7, 10, 15, 19]], [[-26, -14, -7, 5], [2, 5, 10, 14, 17]], [[-19, -7, -4, 8], [0, 5, 8, 12, 15]], [[-24, -9, -5, 12], [3, 7, 10, 15, 19]], [[-16, -9, -4, 7], [0, 3, 7, 12, 15]], [[-17, -5, -1, 5], [2, 5, 7, 11, 14]]];
const MOTIV = [[0, 2, 1], [3, 2, 0], [1, 3, 4, 2], [4, 3, 1], [2, 0]];
// Kellerjazz: Quintfall in Moll, je Takt [Grundton, Akkordtöne]
const JAZZ = [[-19, [-4, 0, 3, 7]], [-26, [-4, 2, 7, 10]], [-21, [-5, -2, 2, 5]], [-28, [0, 3, 7, 10]], [-22, [0, 2, 5, 8]], [-29, [-1, 5, 8, 11]], [-24, [-2, 2, 3, 7]], [-24, [-3, 0, 3, 7]]];
export class Radio {
  constructor(bank, out) { this.b = bank; this.c = bank.c; this.k = 0; this.i = 0; this.at = 0; this.on = true; const g = this.bus = this.c.createGain(), l = this.live = this.c.createGain(); const f = this.fil = this.c.createBiquadFilter(), p = this.pan = this.c.createStereoPanner(), o = this.raum = this.c.createGain(), s = this.sig = this.c.createGain(); f.type = 'lowpass'; f.frequency.value = 9000; o.gain.value = 0; g.connect(s); s.connect(f); f.connect(o); o.connect(p); p.connect(out); this.m = 0; this.g = 0; this.q = 1; l.connect(g); const w = this.wet = this.c.createGain(), v = this.c.createConvolver(); w.connect(v); v.connect(l); this.v = v; this.space(); this.hart = new Hart(n => this.say?.(n)); }
  space() { const c = this.c, sr = c.sampleRate, n = Math.floor(sr * 3.4), b = c.createBuffer(2, n, sr); for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let a = 0; for (let i = 0; i < n; i++) { const q = i / n; a += (Math.random() * 2 - 1 - a) * (.4 * Math.exp(-q * 3) + .04); d[i] = a * Math.exp(-q * 6.5) * Math.min(1, i / (sr * .03)); } } this.v.buffer = b; }
  set(k) { if (k === this.k && this.go) return; this.go = 1; this.k = k; this.i = 0; this.at = 0; this.bus.gain.setTargetAtTime(1, this.c.currentTime, .1); this.live.gain.value = k ? 1.15 : .5; this.stream(); this.harder(); }
  harder() { this.hart.play(!!STATIONS[this.k]?.sc && this.on && !this.p); }
  // Woher die Musik kommt: g = laut (1 ist der Regler), pan = links oder rechts, hell = wie klar. Ohne Radio im Raum ist g 0
  ort(g, pan, hell) { const t = this.c.currentTime; this.g = g; this.raum.gain.setTargetAtTime(g, t, .12); this.pan.pan.setTargetAtTime(pan, t, .12); this.fil.frequency.setTargetAtTime(700 * 24 ** hell, t, .15); this.laut(); }
  // Beim Drehen am Knopf: q = wie deutlich der Sender durchkommt, dazwischen läuft die Aufnahme eines echten Kurzwellenempfängers
  dreh(q, an = true) {
    this.q = q; const t = this.c.currentTime, r = an ? Math.sqrt(1 - q) : 0; this.sig.gain.setTargetAtTime(q, t, .03); this.laut(); if (!this.rau) { if (r < .01) return; const G = this.rau = this.c.createGain(); G.gain.value = 0; G.connect(this.fil); fetch(new URL('../assets/snd/rauschen.ogg', import.meta.url)).then(x => x.arrayBuffer()).then(x => this.c.decodeAudioData(x)).then(b => { const s = this.c.createBufferSource(); s.buffer = b; s.loop = true; s.connect(G); s.start(0, Math.random() * b.duration); }).catch(() => { this.rau = null; }); } this.rau?.gain.setTargetAtTime(r * .8, t, .03);
  }
  vol(v) { this.m = v; this.laut(); }
  laut() { const v = this.m * Math.min(1.4, this.g) * this.q, w = Math.round(v * 50) / 50; if (w === this.w && (v > 0) === (this.w > 0)) return; this.w = w || (v > 0 ? .01 : 0); this.regel(this.w); }
  regel(v) { const on = this.m * this.g > 0; this.hart.vol(v); if (on !== this.on) { this.on = on; this.stream(); this.harder(); } }
  pause(p) { this.p = p; if (this.el) p ? this.el.pause() : this.on && STATIONS[this.k]?.L && this.el.play().catch(() => {}); this.harder(); }
  // Ganze Stücke werden beim Hören geladen, nicht vorab
  stream(next) {
    const L = STATIONS[this.k]?.L; if (!L || !this.on) { this.el?.pause(); this.tr = null; return; }
    if (!this.el) { const e = this.el = new Audio(); e.preload = 'none'; e.onended = () => this.stream(1); const g = this.c.createGain(); g.gain.value = .6; this.c.createMediaElementSource(e).connect(g); g.connect(this.bus); } const n = L.length, j = next ? (L.indexOf(this.tr) + 1) % n : Math.floor(Math.random() * n); this.tr = L[j]; this.el.src = new URL(`../assets/snd/${this.tr[0]}.ogg`, import.meta.url).href; if (!this.p) this.el.play().catch(() => {});
  }
  get beat() { const S = STATIONS[this.k]; if (S?.sc) return this.hart.beat; if (S?.L) return this.tr && this.el && !this.el.paused ? this.el.currentTime * this.tr[1] / 60 : 0; return S?.bpm && this.on ? this.c.currentTime * S.bpm / 60 : 0; } // für die Lautsprecher im Raum
  tick() {
    this.hart.tick(); const S = STATIONS[this.k], now = this.c.currentTime; if (!S?.live || !this.on || this.c.state !== 'running' || !this.b.has('cello')) { this.at = 0; return; } if (this.at < now) this.at = now + .1;
    if (this.k === 0) while (this.at < now + 1) { this.nacht(this.i++, this.at); this.at += 7.6; } else { const st = 30 / S.bpm; while (this.at < now + .5) { this.jazz(this.i++, this.at, st); this.at += st; } }
  }
  N(ins, n, t, g, o) { return this.b.tone(ins, hz(n), { at: t, g, out: this.live, wet: this.wet, send: .3, ...o }); }
  H(n, t, g, o) { return this.b.hit(n, { at: t, g, out: this.live, wet: this.wet, send: .12, j: .015, ...o }); }
  nacht(i, t) {
    const [ch, mel] = NACHT[i % 8], soft = .75 + .25 * Math.sin(i * .7); ch.slice(0, 3).forEach((n, k) => { for (const d of [0, 3.7]) this.N('cello', n, t + d + k * .16, (k ? .8 : 1.05) * soft * (d ? .85 : 1), { a: 1.3, pan: [0, -.35, .35][k], lp: 2400, send: .55 }); });
    if (i % 4 > 1) for (const d of [0, 3.7]) this.N('geige', ch[3], t + d + .5, .4 * soft, { a: 1.8, pan: .2, lp: 3200, send: .8 });
    if (i % 8 !== 7) { const M = any(MOTIV); let d = 1.1 + Math.random() * 1.6; for (const k of M) { this.N('klavier', mel[k], t + d, .8 + Math.random() * .25, { pan: -.15, send: .7, lp: 3600 }); d += any([.55, .82, 1.1]); } if (Math.random() < .5) this.N('klavier', ch[1], t + .05, .55, { send: .6, lp: 2200 }); }
    if (Math.random() < .35) this.N('vibra', 12 + any(mel), t + 5.4, .26, { send: .9, pan: .4 });
  }
  jazz(i, t, st) { // i = Achtel, die zweite kommt geschwungen später
    const bar = Math.floor(i / 8), s = i % 8, [root, ch] = JAZZ[bar % 8], next = JAZZ[(bar + 1) % 8][0], solo = Math.floor(bar / 8) % 3, r = Math.random(), h = () => (Math.random() - .5) * .014; if (s % 2) t += st * .3; t += Math.max(0, h());
    if (!(s % 2)) { const q = s / 2, n = q === 0 ? root : q === 3 ? next + (r < .5 ? 1 : -1) : any([root + 7, root + 12, ch[1] - 12, ch[2] - 12].map(n => n > -8 ? n - 12 : n)); this.N('bass', Math.max(-29, n), t, .52, { send: .08, d: st * 2.3 }); }
    if (s === 0 || s === 2 || s === 3 || s === 4 || s === 6 || s === 7) this.H('ride', t, s % 4 === 2 ? .13 : .09, { i: s % 4 === 2 ? 1 : 0, pan: .4, d: 1.4 }); if (s === 2 || s === 6) this.H('hihat', t, .12, { pan: -.3 }); if (s % 4 === 2 && r < .75 || r < .06) this.H('besen', t, .05 + r * .05, { lp: 5200, pan: -.1 }); if (s === 0 && bar % 2 === 0) this.H('pauke', t, .14, { lp: 220 });
    if (s === 0 && r < .8 || s === 3 && r < .35 || s === 5 && r < .22) ch.forEach((n, k) => this.N(solo === 1 ? 'vibra' : 'klavier', n, t + k * .008, .085, { d: s ? .5 : 1.6, pan: -.35, lp: 2600 }));
    if (bar % 16 > 1 && solo !== 2 && r > (s % 2 ? .72 : .52)) { this.m = Math.max(0, Math.min(8, (this.m ?? 4) + any([-2, -1, -1, 1, 1, 2]))); const S = [...ch, ...ch.map(n => n + 12)].sort((a, b) => a - b); this.N(solo ? 'klavier' : 'vibra', S[Math.min(7, this.m)] + 12, t, .13 + Math.random() * .08, { pan: .15, send: .45, d: 1.8 }); }
  }
}

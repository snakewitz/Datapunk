// Alle Klänge werden live erzeugt, keine Audiodateien.
let ctx, master, music, timer; const vol = { all: 1, sfx: .6, music: .3, rain: .3, hum: .25 }; let out, rainG, humG, wetG;
const SCALE = [0, 3, 5, 7, 10], hz = n => 220 * 2 ** (n / 12);
export function start() {
  if (ctx) return ctx.resume(); ctx = new (window.AudioContext || window.webkitAudioContext)();
  out = ctx.createGain(); out.gain.value = vol.all; out.connect(ctx.destination); master = ctx.createGain(); master.gain.value = vol.sfx; const comp = ctx.createDynamicsCompressor(); master.connect(comp); comp.connect(out);
  rainG = ctx.createGain(); rainG.gain.value = vol.rain * .3; rainG.connect(comp); humG = ctx.createGain(); humG.gain.value = 0; humG.connect(comp);
  music = ctx.createGain(); music.gain.value = vol.music; music.connect(comp);
  // Regen und Lüfterbrummen
  const buf = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate), d = buf.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { l = l * .96 + (Math.random() * 2 - 1) * .04; d[i] = l * 3; }
  const n = ctx.createBufferSource(), ng = ctx.createGain(); n.buffer = buf; n.loop = true; ng.gain.value = 1; n.connect(ng); ng.connect(rainG); n.start(); wetG = ng;
  for (const [f, a] of [[55, .5], [110.4, .28], [221, .07]]) { const o = ctx.createOscillator(), q = ctx.createGain(); o.type = 'triangle'; o.frequency.value = f; q.gain.value = a; o.connect(q); q.connect(humG); o.start(); } const hn = ctx.createBufferSource(), hf = ctx.createBiquadFilter(); hn.buffer = buf; hn.loop = true; hf.type = 'bandpass'; hf.frequency.value = 420; hn.connect(hf); hf.connect(humG); hn.start(.7);
  const chords = [[-24, -12, -5, 3], [-28, -16, -9, 0], [-21, -9, -2, 7], [-26, -14, -7, 3]]; let i = 0;
  const step = () => { if (ctx.state !== 'running') return; const t = ctx.currentTime; for (const c of chords[i++ % 4]) { const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'sawtooth'; o.frequency.value = hz(c); o.detune.value = Math.random() * 14 - 7; f.type = 'lowpass'; f.frequency.setValueAtTime(180, t); f.frequency.linearRampToValueAtTime(620, t + 4); f.frequency.linearRampToValueAtTime(180, t + 9); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.07, t + 3); g.gain.linearRampToValueAtTime(0, t + 10); o.connect(f); f.connect(g); g.connect(music); o.start(t); o.stop(t + 10.1); }
    for (let k = 0; k < 5; k++) if (Math.random() < .6) tone(hz(12 + SCALE[Math.floor(Math.random() * 5)]), .9, 'sine', .035, t + 1 + k * 1.5, music); };
  step(); timer = setInterval(step, 8000);
}
let humLevel = 0;
export function setVol(k, v) { vol[k] = v; if (!ctx) return; if (k === 'hum') return hum(humLevel); ({ all: out, sfx: master, music, rain: rainG })[k].gain.value = k === 'rain' ? v * .3 : v; }
export function hum(n) { humLevel = n; if (ctx) humG.gain.setTargetAtTime(Math.min(1, n) * vol.hum * .22, ctx.currentTime, .6); } // Technik im Raum: lauter, je mehr läuft
export function rain(v) { if (ctx) wetG.gain.setTargetAtTime(.12 + v * .88, ctx.currentTime, 1.5); } // Wetter vor dem Fenster
// Ferne Klänge der Stadt laufen über den Regler „Regen und Stadt“
function rumble(len, f0, f1, g, env) { const t = ctx.currentTime, b = ctx.createBuffer(1, ctx.sampleRate * len, ctx.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { l = l * .985 + (Math.random() * 2 - 1) * .015; d[i] = l * 9 * env(i / d.length); } const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), a = ctx.createGain(); s.buffer = b; f.type = 'lowpass'; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len); a.gain.value = g; s.connect(f); f.connect(a); a.connect(rainG); s.start(t); }
export function city(name, v = 1) {
  if (!ctx) return; if (name === 'rain') return rain(v); const t = ctx.currentTime;
  if (name === 'thunder') { const q = Math.random() * 6; rumble(5.5, 700 * v, 90, 5 * v, x => Math.min(1, x * 30) * (1 - x) ** 2 * (.55 + .45 * Math.sin(x * 22 + q) * Math.sin(x * 9))); }
  if (name === 'train') rumble(9, 260, 420, 1.6, x => Math.sin(x * Math.PI) ** 3 * (.8 + .2 * Math.sin(x * 260)));
  if (name === 'whale') [[196, 131, 0, 3.4], [147, 220, 3.1, 3], [165, 98, 6.6, 4.2]].forEach(([a, b, d, len]) => { for (const m of [1, 1.503, 2.004]) { const o = ctx.createOscillator(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(a * m, t + d); o.frequency.exponentialRampToValueAtTime(b * m, t + d + len); l.frequency.value = 5; lg.gain.value = 3 * m; l.connect(lg); lg.connect(o.frequency); g.gain.setValueAtTime(0, t + d); g.gain.linearRampToValueAtTime(.32 / m ** 2, t + d + len * .35); g.gain.linearRampToValueAtTime(0, t + d + len); o.connect(g); g.connect(rainG); for (const q of [o, l]) { q.start(t + d); q.stop(t + d + len + .1); } } });
}
export function mute(m) { if (ctx) m ? ctx.suspend() : ctx.resume(); }
function tone(f, len, type, g, t, out, to) { const o = ctx.createOscillator(), a = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + .005); a.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(a); a.connect(out); o.start(t); o.stop(t + len + .02); }
function noise(len, freq, g, t) { const b = ctx.createBuffer(1, ctx.sampleRate * len, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2; const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), a = ctx.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; a.gain.value = g; s.connect(f); f.connect(a); a.connect(master); s.start(t); }
const pent = n => hz(SCALE[n % 5] + 12 * Math.floor(n / 5));
export function play(name, n = 0) {
  if (!ctx) return; const t = ctx.currentTime, T = (f, l, ty, g, d = 0, to) => tone(f, l, ty, g, t + d, master, to);
  ({ zoom: () => { const u = n < 0; noise(.22, u ? 700 : 1900, .35, t); T(u ? 520 : 130, .28, 'sawtooth', .05, 0, u ? 130 : 620); T(u ? 90 : 60, .2, 'sine', .3, .1); }, grab: () => { noise(.03, 2600, .5, t); T(320, .07, 'square', .06, 0, 520); }, place2: () => { noise(.05, 500, .7, t); T(130, .08, 'sine', .25, 0, 80); }, whoosh: () => noise(.2, 1400, .4, t),
    smash: () => { noise(.16, 300 + n * 160, 1.3, t); noise(.07, 2600, .8, t); T(110, .22, 'sine', .55, 0, 38); if (n > 2) { noise(.5, 900, 1, t + .03); [0, 4, 7, 11].forEach((k, i) => T(pent(k + 4), .3, 'triangle', .12, .08 + i * .05)); } },
    chomp: () => { noise(.05, 700, 1, t); T(170, .07, 'square', .12, 0, 70); noise(.05, 1500, .7, t + .08); T(pent(Math.min(n, 14) + 4), .24, 'triangle', .2, .05); T(pent(Math.min(n, 14) + 4) * 1.5, .14, 'square', .035, .1); }, spit: () => { T(95, .3, 'sawtooth', .13, 0, 55); T(330, .22, 'square', .06, .1, 120); noise(.18, 600, .7, t + .12); },
    duck: () => { T(210, .17, 'sawtooth', .045, 0, 92); noise(.12, 900, .25, t); T(60, .09, 'sine', .22, .12); }, rise: () => { T(95, .17, 'sawtooth', .045, 0, 230); noise(.1, 1500, .2, t); }, crank: () => { noise(.05, 380 + n * 700, .7, t); T(110 + n * 330, .09, 'triangle', .14); }, hover: () => T(2100, .018, 'sine', .035), tab: () => { T(420, .06, 'square', .05, 0, 840); noise(.03, 3200, .3, t); }, step: () => [4, 7].forEach((k, i) => T(pent(k + 2), .16, 'triangle', .13, i * .06)),
    buy: () => { noise(.05, 2400, .9, t); T(90, .16, 'sine', .4, 0, 50); [6, 8, 11].forEach((k, i) => T(pent(k), .28, 'triangle', .15, .05 + i * .055)); }, accept: () => { T(120, .2, 'sawtooth', .1, 0, 480); noise(.12, 500, 1, t + .12); T(pent(9), .4, 'triangle', .15, .14); },
    jackpot: () => { for (let i = 0; i < 12; i++) T(pent(5 + i), .22, 'triangle', .11, i * .045); T(55, .5, 'sine', .4, 0, 40); }, quest: () => { T(55, .6, 'sine', .5, 0, 38); noise(.25, 700, .8, t); [[0, 5], [0, 7], [0, 9], [.16, 7], [.16, 9], [.16, 11], [.34, 10], [.34, 12], [.34, 14]].forEach(([d, k]) => T(pent(k), d > .3 ? 1.1 : .3, 'sawtooth', .05, d)); for (let i = 0; i < 6; i++) T(pent(14 + i), .25, 'sine', .06, .45 + i * .06); },
    tick: () => T(1500, .03, 'square', .04), bend: () => { noise(.04, 2600, .4, t); T(660 + n * 40, .06, 'triangle', .12); },
    plug: () => { noise(.06, 1800, .9, t); T(180, .1, 'square', .12, .02, 90); [0, 2, 4].slice(0, n).forEach((k, i) => T(pent(k + 5), .35, 'triangle', .13, .06 + i * .06)); },
    unplug: () => { noise(.08, 900, .7, t); T(240, .1, 'square', .08, 0, 110); }, place: () => { noise(.18, 240, 1.2, t); T(90, .22, 'sine', .5, 0, 45); },
    mount: () => { noise(.07, 700, .9, t); T(140, .12, 'square', .12, .05, 80); noise(.05, 2200, .6, t + .09); }, harvest: () => { const k = Math.min(n, 18); T(pent(k + 4), .28, 'triangle', .2); T(pent(k + 4) * 2, .2, 'sine', .07, .02); },
    good: () => { T(pent(Math.min(n, 14) + 4), .22, 'triangle', .2); noise(.03, 3000, .3, t); }, bad: () => T(150, .2, 'sawtooth', .1, 0, 90), cash: () => [5, 7, 9, 12].forEach((k, i) => T(pent(k), .3, 'triangle', .15, i * .07)),
    level: () => [0, 2, 4, 5, 7, 9, 10].forEach((k, i) => T(pent(k + 3), .6, 'triangle', .16, i * .08)), online: () => { T(110, .7, 'sawtooth', .07, 0, 440); [5, 7, 9].forEach((k, i) => T(pent(k), .5, 'sine', .13, .25 + i * .07)); },
    alert: () => [0, .18, .36].forEach(d => T(520, .12, 'square', .07, d, 390)), fix: () => { T(300, .25, 'triangle', .15, 0, 900); T(900, .3, 'sine', .12, .22); } })[name]?.();
}

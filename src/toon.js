// Comicmomente im Raum: Wörter und kleine Figuren sitzen genau dort, wo etwas passiert, nicht auf dem Bildschirm.
// ACTS sagt je Handgriff, welche Wörter und welche Effekte es gibt. Aus beidem wird gezogen wie aus einem Beutel: erst wenn alles dran war, kommt etwas wieder.
import * as THREE from 'three';
import { hull } from './sortgame.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2, R = (a = 1, b = 0) => b + Math.random() * (a - b), K = '#0a0713';
const Y = '#ffd92e', P = '#ff2f6d', C = '#12dfff', L = '#9d6bff', G = '#3dff9e', O = '#ff8a1f', W = '#ffffff', ICE = '#9fe8ff', DUST = '#b8a9cf';

// w: Wörter, s: Formen der Wortblase, c: Farben, fx: Effekte (je Mal einer davon), n: Töne
export const ACTS = {
  rack: { w: ['RUMMS!', 'BÄMM!', 'STEHT!', 'WUPP!', 'DOOONK!'], s: ['star', 'slab', 'jag'], c: [Y, O, P], fx: ['dust', 'quake', 'nutrain'] },
  gen: { w: ['WUMM!', 'BRUMM!', 'SAFT!', 'KA-WUMM!'], s: ['jag', 'star', 'slab'], c: [Y, O], fx: ['volts', 'dust', 'quake'] },
  chiller: { w: ['BRRR!', 'FROSTIG!', 'SCHNATTER!', 'EISKALT!'], s: ['ice', 'cloud'], c: [C, ICE], fx: ['snow', 'dust', 'quake'] },
  deko: { w: ['TADA!', 'HÜBSCH!', 'GEMÜTLICH!', 'SCHICK!', 'PASST!'], s: ['cloud', 'star', 'ticket'], c: [P, L, Y], fx: ['party', 'stars', 'hearts'] },
  tray: { w: ['KLACK!', 'HÄNGT!', 'KLONG!', 'EINGEHAKT!'], s: ['slab', 'jag'], c: [C, Y], fx: ['nutrain', 'dashes', 'bits'] },
  gully: { w: ['KLAPP!', 'FLIPP!', 'BODENSTÄNDIG!', 'PLOCK!'], s: ['slab', 'ticket'], c: [C, G, Y], fx: ['dust', 'dashes', 'nutrain'] },
  srv: { w: ['KLACK!', 'SCHWUPP!', 'SITZT!', 'RATSCH!', 'ZACK!', 'EINGERASTET!'], s: ['star', 'jag', 'slab', 'ticket'], c: [C, Y, P, G], fx: ['screws', 'dashes', 'bits', 'nutrain'] },
  pdu: { w: ['BZZT!', 'STROM!', 'SURRR!', 'KNISTER!'], s: ['jag', 'star'], c: [Y, O], fx: ['volts', 'screws'] },
  switch: { w: ['PING!', 'BLINK!', 'PIEP PIEP!', 'VERNETZT!'], s: ['ticket', 'jag', 'cloud'], c: [C, L], fx: ['bits', 'screws'] },
  cooler: { w: ['PFFFT!', 'WUUUSCH!', 'KÜHL!', 'FRISCH!'], s: ['ice', 'cloud'], c: [ICE, C], fx: ['snow', 'screws', 'dust'] },
  duct: { w: ['KLICK-KLACK!', 'SORTIERT!', 'KLIPP!'], s: ['slab', 'ticket'], c: [L, C], fx: ['screws', 'nutrain'] },
  cpu: { w: ['DENK!', 'KLICK!', 'HIRN DRIN!', 'GRÜBEL!'], s: ['cloud', 'star'], c: [Y, O], fx: ['bits', 'volts', 'stars'] },
  ram: { w: ['SCHNAPP!', 'KLICK-KLACK!', 'MERK ICH MIR!', 'TOCK TOCK!'], s: ['ticket', 'jag'], c: [G, C], fx: ['bits', 'dashes'] },
  gpu: { w: ['VROOOM!', 'PIXELPOWER!', 'WROMM!', 'KRAWUMM!'], s: ['star', 'jag'], c: [P, L], fx: ['party', 'volts', 'dashes'] },
  out: { w: ['PLOPP!', 'SCHWUPPS!', 'RAUS!', 'FLUTSCH!', 'HOPP!'], s: ['cloud', 'ticket', 'star'], c: [L, C, P], fx: ['puffs', 'nutrain', 'dashes'] },
  move: { w: ['SCHIEB!', 'HIER REIN!', 'SCHWUPP!', 'UMGEZOGEN!'], s: ['ticket', 'slab', 'star'], c: [C, G], fx: ['dashes', 'puffs', 'screws'] },
  swap: { w: ['TAUSCH!', 'FLIPP FLOPP!', 'BÄUMCHEN!', 'SEITENWECHSEL!'], s: ['ticket', 'jag'], c: [P, C], fx: ['stars', 'dashes', 'puffs'] },
  carry: { w: ['HAU RUCK!', 'HOPP!', 'UFF!', 'SCHWER!'], s: ['cloud', 'star'], c: [O, Y], fx: ['puffs', 'dust'] },
  up: { w: ['AUFGEMOTZT!', 'LEVEL UP!', 'GLOW-UP!', 'BLITZBLANK!'], s: ['star', 'jag'], c: [Y, P], fx: ['party', 'stars', 'volts'] },
  power: { w: ['BZZT!', 'SAFT!', 'FUNKT!', 'KRIBBEL!'], s: ['jag', 'star'], c: [O, Y], fx: ['volts', 'stars'] },
  net: { w: ['PING!', 'KLICK!', 'VERBUNDEN!', 'DATEN MARSCH!'], s: ['ticket', 'jag'], c: [C, L], fx: ['bits', 'stars'] },
  cool: { w: ['GLUCK!', 'BLUBB!', 'PLÄTSCHER!', 'DICHT!'], s: ['cloud', 'ice'], c: [ICE, C], fx: ['drops', 'snow'] },
  best: { w: ['PERFEKT!', 'SAUBER!', 'WIE GELECKT!', 'MAKELLOS!', 'SCHNURGERADE!'], s: ['star', 'jag', 'ticket'], c: ['#ffb800', Y], fx: ['stars', 'party', 'type'] },
  bad: { w: ['AUTSCH!', 'OJE!', 'KNOTEN!', 'NAJA!'], s: ['cloud', 'jag'], c: ['#8dff3d', L], fx: ['puffs', 'smoke'] },
  hole: { w: ['SCHLUPF!', 'DURCH DAMIT!', 'WUTSCH!', 'TAUCH AB!', 'KUCKUCK!'], s: ['cloud', 'ticket', 'star'], c: [L, P, C], fx: ['puffs', 'dashes', 'stars'] },
  pull: { w: ['PLOPP!', 'ZUPF!', 'RAUS DAMIT!', 'SCHNIPP!'], s: ['cloud', 'ticket'], c: [L, C], fx: ['type', 'puffs'] },
  clean: { w: ['WISCH!', 'BLINK!', 'WEG DAMIT!', 'PUTZMUNTER!'], s: ['cloud', 'star'], c: [G, C], fx: ['bubbles', 'stars', 'puffs'] },
  fix: { w: ['REPARIERT!', 'WIEDER HEIL!', 'GEHT DOCH!'], s: ['star', 'slab'], c: [G, Y], fx: ['nutrain', 'stars', 'volts'] },
  sell: { w: ['KASCHING!', 'VERTICKT!', 'WEG IST ER!', 'KLIMPER!'], s: ['star', 'ticket'], c: ['#ffb800', G], fx: ['coins'] },
  live: { w: ['LÄUFT!', 'ONLINE!', 'SCHNURRT!', 'ES LEBT!', 'SURR AB!'], s: ['jag', 'star', 'cloud'], c: [G, C], fx: ['volts', 'party', 'bits'] },
  neat: { w: ['ORDENTLICH!', 'SAUBER!'], s: ['star'], c: [C], fx: ['stars'] },
};
const PET = { d_cat: ['hearts', 'stars'], d_vend: ['smoke', 'drops'], d_lamp: ['stars', 'volts'], d_radio: ['notes', 'volts'], d_plant: ['leaves', 'puffs'], d_lava: ['bubbles', 'drops'], d_koi: ['drops', 'bubbles'], d_holo: ['bits', 'stars'], d_bot: ['bits', 'hearts', 'nutrain'] };
export const petFx = k => PET[k] || ['stars'];

// ---------- Figuren: kräftige Farbe in drei Stufen, dicke Tuschekante ----------
function shape(pts, d = .5, hole) { const s = new THREE.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); if (hole) { const h = new THREE.Path(); hole.forEach(([x, y], i) => i ? h.lineTo(x, y) : h.moveTo(x, y)); s.holes.push(h); } return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: .08, bevelThickness: .08, bevelSegments: 1 }).translate(0, 0, -d / 2); }
const poly = (n, r, a = 0) => Array.from({ length: n }, (_, i) => { const q = typeof r === 'function' ? r(i) : r; return [Math.cos(a + i * TAU / n) * q, Math.sin(a + i * TAU / n) * q]; });
const curve = (s, n = 8) => { const q = new THREE.Shape(); s(q); return new THREE.ExtrudeGeometry(q, { depth: .4, curveSegments: n, bevelEnabled: true, bevelSize: .08, bevelThickness: .1, bevelSegments: 1 }).translate(0, 0, -.2); };
function join(L) { const p = [], n = []; for (let g of L) { if (g.index) g = g.toNonIndexed(); p.push(...g.attributes.position.array); n.push(...g.attributes.normal.array); } const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); return o; }
const bar = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const FIG = {
  puff: () => join([new THREE.IcosahedronGeometry(.8, 2), new THREE.IcosahedronGeometry(.55, 2).translate(.62, .2, .1), new THREE.IcosahedronGeometry(.5, 2).translate(-.6, .1, .15), new THREE.IcosahedronGeometry(.5, 2).translate(.05, .62, .1)]),
  star: () => shape(poly(10, i => i % 2 ? .46 : 1, Math.PI / 2)), bolt: () => shape([[.15, 1], [-.6, -.1], [-.08, -.1], [-.3, -1], [.62, .2], [.08, .2], [.55, 1]]),
  nut: () => shape(poly(6, 1), .7, poly(12, .46)), screw: () => join([new THREE.CylinderGeometry(.75, .75, .4, 14).rotateX(Math.PI / 2).translate(0, 0, .6), new THREE.CylinderGeometry(.3, .24, 1.5, 10).rotateX(Math.PI / 2).translate(0, 0, -.3), bar(1, .2, .1, 0, 0, .84), bar(.2, 1, .1, 0, 0, .84)]),
  zero: () => shape(poly(14, 1).map(([x, y]) => [x * .66, y]), .5, poly(12, 1).map(([x, y]) => [x * .28, y * .56])), one: () => shape([[-.2, -.75], [-.5, -.75], [-.5, -1], [.55, -1], [.55, -.75], [.25, -.75], [.25, 1], [-.05, 1], [-.5, .62], [-.35, .4], [-.2, .52]]),
  flake: () => join([0, 1, 2].flatMap(i => [bar(.2, 2, .24).rotateZ(i * TAU / 6), ...[-1, 1].map(s => bar(.62, .16, .2, 0, s * .62).rotateZ(i * TAU / 6))])), drop: () => new THREE.LatheGeometry([[0, -1], [.45, -.88], [.7, -.5], [.66, -.1], [.36, .42], [.1, .9], [0, 1.1]].map(q => new THREE.Vector2(...q)), 14).toNonIndexed(),
  heart: () => curve(s => { s.moveTo(0, -1); s.bezierCurveTo(-1.5, .05, -.9, 1.1, 0, .45); s.bezierCurveTo(.9, 1.1, 1.5, .05, 0, -1); }), note: () => join([new THREE.SphereGeometry(.42, 12, 8).scale(1.15, .85, .8).translate(-.3, -.75, 0), bar(.16, 1.6, .2, .1, .05), shape([[.02, .9], [.75, .4], [.75, .05], [.02, .5]], .1)]),
  leaf: () => curve(s => { s.moveTo(0, -1); s.quadraticCurveTo(.85, -.1, 0, 1); s.quadraticCurveTo(-.85, -.1, 0, -1); }), slip: () => bar(1.5, .8, .12), dash: () => bar(.16, 2, .16), ball: () => new THREE.IcosahedronGeometry(1, 2), coin: () => join([new THREE.CylinderGeometry(1, 1, .3, 20).rotateX(Math.PI / 2), new THREE.TorusGeometry(.82, .1, 6, 20).translate(0, 0, .15), bar(.2, 1, .2, 0, 0, .14), bar(.62, .16, .2, 0, .2, .14), bar(.62, .16, .2, 0, -.18, .14)]),
};
const LIT = V(.45, .75, .5).normalize(), MAXN = 70;
function cel(g) { const N = g.attributes.normal, a = new Float32Array(N.count * 3), v = V(); for (let i = 0; i < N.count; i++) { const l = v.fromBufferAttribute(N, i).dot(LIT), q = l > .55 ? 1 : l > -.05 ? .74 : .48; a.fill(q, i * 3, i * 3 + 3); } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g; }

// ---------- Wortblasen ----------
const TW = 640, TH = 400, FONTS = ['"Chakra Petch"', '"DP Bungee"', '"DP Tag"', '"DP Dela"'];
const outline = { // Pfad um die Mitte, k: Größe
  star: (x, k, s) => { const n = 13 + s % 3; for (let i = 0; i < n * 2; i++) { const a = i / n * Math.PI + s, r = (i % 2 ? .72 : .93 + Math.sin(i * 7.3 + s) * .07) * k; x.lineTo(Math.cos(a) * 270 * r, Math.sin(a) * 165 * r); } },
  jag: (x, k, s) => { const T = [[-1, -.35], [-.62, -.62], [-.5, -.42], [-.12, -.86], [.02, -.52], [.5, -.92], [.55, -.5], [1, -.62], [.8, -.12], [1.02, .3], [.58, .4], [.5, .84], [.12, .5], [-.2, .9], [-.36, .5], [-.86, .78], [-.72, .22]], m = s % 2 ? -1 : 1; for (const [a, b] of T) x.lineTo(a * 250 * k * m, b * 165 * k); },
  cloud: (x, k, s) => { const n = 11; for (let i = 0; i < n; i++) { const a = (i + .5) / n * TAU + s, b = (i + 1.5) / n * TAU + s, p = q => [Math.cos(q) * 222 * k, Math.sin(q) * 122 * k], [x0, y0] = p(a), [x1, y1] = p(b), m = p((a + b) / 2).map(v => v * 1.42); if (!i) x.moveTo(x0, y0); x.quadraticCurveTo(m[0], m[1], x1, y1); } },
  slab: (x, k) => { for (const [a, b] of [[-.96, -.5], [.8, -.66], [.98, -.4], [.92, .52], [-.78, .66], [-1, .42]]) x.lineTo(a * 250 * k, b * 165 * k); },
  ticket: (x, k) => { const w = 246 * k, h = 100 * k, n = 6; for (let i = 0; i <= n * 2; i++) x.lineTo(-w + (i % 2 ? 0 : 20), -h + i / (n * 2) * h * 2); for (let i = n * 2; i >= 0; i--) x.lineTo(w - (i % 2 ? 0 : 20), -h + i / (n * 2) * h * 2); },
  ice: (x, k, s) => { const n = 9; for (let i = 0; i < n * 2; i++) { const a = i / n * Math.PI + s * .1, r = i % 2 ? .8 : 1; x.lineTo(Math.cos(a) * 256 * k * r, Math.sin(a) * 142 * k * (Math.sin(a) > 0 && i % 2 === 0 ? 1.25 : r)); } },
};
function paint(x, o) {
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, TW, TH); x.translate(TW / 2, TH / 2); x.rotate(o.tilt); x.lineJoin = 'round'; const f = outline[o.shape], S = o.seed;
  const body = (k, c) => { x.beginPath(); f(x, k, S); x.closePath(); x.fillStyle = c; x.fill(); }; x.save(); x.translate(9, 11); body(1.04, 'rgba(10,7,19,.55)'); x.restore(); body(1.04, K); body(.95, W); body(.905, o.c);
  x.save(); x.beginPath(); f(x, .905, S); x.closePath(); x.clip(); x.fillStyle = 'rgba(255,255,255,.5)'; for (let i = -30; i < 30; i++) for (let j = -18; j < 18; j++) { const px = i * 12 + (j % 2 ? 6 : 0), py = j * 11, r = Math.max(0, 4.6 - Math.hypot(px + 60, py + 60) / 46); if (r > .5) { x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); } }
  x.fillStyle = 'rgba(10,7,19,.2)'; if (o.lines) for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + S; x.beginPath(); x.moveTo(Math.cos(a) * 170, Math.sin(a) * 100); x.lineTo(Math.cos(a - .03) * 420, Math.sin(a - .03) * 260); x.lineTo(Math.cos(a + .03) * 420, Math.sin(a + .03) * 260); x.fill(); } else for (let i = 0; i < 6; i++) x.fillRect(-320, 52 + i * 14, 640, 3 + i); x.restore();
  let s = 104; const F = z => { x.font = `700 ${z}px ${o.font},"Chakra Petch",sans-serif`; }; F(s); const w = x.measureText(o.a).width, room = o.shape === 'cloud' || o.shape === 'star' ? 392 : o.shape === 'ticket' ? 400 : 420; s = Math.min(118, s * room / w); F(s); x.textAlign = 'center'; x.textBaseline = 'middle'; x.transform(1, 0, -.14, 1, 0, 0);
  const y = o.b ? -14 : 4; x.lineWidth = s * .25; x.strokeStyle = K; x.strokeText(o.a, 5, y + 6); x.strokeText(o.a, 0, y); x.fillStyle = W; x.fillText(o.a, 0, y);
  if (o.b) { x.font = '700 27px "Chakra Petch",sans-serif'; const q = Math.min(500, x.measureText(o.b).width) + 26, t = y + s * .5 + 16; x.fillStyle = K; x.fillRect(-q / 2, t - 18, q, 37); x.fillStyle = o.good === false ? '#ff7a9f' : Y; x.fillText(o.b, 0, t + 1, 500); }
}

export class Toon {
  constructor(scene, cam) {
    this.scene = scene; this.cam = cam; this.bag = new Map(); this.said = []; this.words = []; this.fig = {}; this.late = []; this.fly = []; this.ink = new THREE.MeshBasicMaterial({ color: '#07050d', side: THREE.BackSide }); this.fill = new THREE.MeshBasicMaterial({ vertexColors: true }); this.warm = 3;
    this.words = Array.from({ length: 5 }, () => { const c = document.createElement('canvas'); c.width = TW; c.height = TH; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = new THREE.Mesh(this.wg ||= new THREE.PlaneGeometry(1.6, 1), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, color: new THREE.Color(.9, .9, .9), fog: false })); m.renderOrder = 12; m.visible = false; m.frustumCulled = false; scene.add(m); return { m, x: c.getContext('2d'), t, on: 0 }; });
    this.waves = Array.from({ length: 2 }, () => { const m = new THREE.Mesh(this.vg ||= new THREE.RingGeometry(.86, 1, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false })); m.visible = false; scene.add(m); return { m, on: 0 }; }); this.o = new THREE.Object3D(); this.c = new THREE.Color();
    for (const k in FIG) this.make(k);
  }
  make(k) { const g = cel(FIG[k]()), mk = (ge, m) => { const i = new THREE.InstancedMesh(ge, m, MAXN); i.count = 1; i.frustumCulled = false; i.setMatrixAt(0, new THREE.Matrix4().makeScale(0, 0, 0)); this.scene.add(i); return i; }; const a = mk(g, this.fill), b = mk(hull(g, .17), this.ink); a.setColorAt(0, new THREE.Color()); this.fig[k] = { a, b, L: [] }; }
  // Beutel: gibt alle Einträge einmal aus, dann wird neu gemischt, nie zweimal dasselbe hintereinander
  pick(key, L) { let b = this.bag.get(key); if (!b?.length) { const last = this.bag.get(key + '!'); b = L.slice().sort(() => Math.random() - .5); if (b.length > 1 && b.at(-1) === last) b.unshift(b.pop()); this.bag.set(key, b); } const q = b.pop(); this.bag.set(key + '!', q); return q; }

  // Wort an einem Punkt im Raum. o: { c Farbe, shape, size, slot, n Blickrichtung der Fläche, good }
  say(p, a, b = '', o = {}) {
    const slot = o.slot || 'w', w = this.words.find(q => q.on && q.slot === slot) || this.words.find(q => !q.on) || this.words.reduce((x, y) => x.t0 < y.t0 ? x : y); w.slot = slot; w.on = 1; w.t0 = this.T || 0; w.life = o.life || (b ? 1.7 : 1.15);
    const shape = o.shape || this.pick('shape', Object.keys(outline)); paint(w.x, { a, b, shape, c: o.c || this.pick('col', [Y, P, C, G]), tilt: R(.14, -.14), seed: Math.floor(R(50)), font: a.length > 11 ? FONTS[0] : this.pick('font', FONTS), lines: Math.random() < .5, good: o.good }); w.t.needsUpdate = true;
    w.p = p.clone(); w.n = o.n || null; w.size = o.size || 1; w.in = this.pick('in', ['pop', 'slam', 'drop', 'spin', 'grow', 'side']); w.out = this.pick('out', ['rise', 'fall', 'shrink', 'whip']); w.side = Math.random() < .5 ? -1 : 1; w.m.visible = true; this.said.push((a + ' ' + b).trim()); if (this.said.length > 40) this.said.shift(); return w;
  }
  add(k, p, v, o = {}) { const F = this.fig[k]; if (F.L.length >= MAXN) F.L.shift(); F.L.push({ p: p.clone(), v, g: o.g ?? 3.4, drag: o.drag ?? 1, l: 0, L: o.life ?? R(.9, .55), s: o.s ?? .02, c: o.c || W, r: new THREE.Euler(R(TAU), R(TAU), R(TAU)), w: o.w || V(R(9, -9), R(9, -9), R(9, -9)), mode: o.mode || '', to: o.to, face: o.face, wait: o.wait || 0, path: o.path, floor: o.floor ?? 1, end: o.end }); }
  burst(k, p, n, sp, o = {}) { for (let i = 0; i < n; i++) { const c = Array.isArray(o.c) ? o.c[i % o.c.length] : o.c, v = V(R(1, -1), R(1, -.25), R(1, -1)).normalize().multiplyScalar(sp * R(1.2, .5)); if (o.n) v.addScaledVector(o.n, sp * .2 - v.dot(o.n) * .7); this.add(Array.isArray(k) ? k[i % k.length] : k, p, v, { ...o, c, s: (o.s || .02) * R(1.25, .7) }); } }
  // Effekte. p: Ort, o: { n: Richtung zum Spieler, w: Breite des Dings, box: Gerät im Rack, y: Bodenhöhe }
  fx(k, p, o = {}) {
    const n = o.n || V(), w = o.w || .3, big = w > .5 ? 1.5 : 1, floor = V(p.x, .05, p.z), ring = (q, m, f) => { for (let i = 0; i < m; i++) f(i / m * TAU, q); };
    switch (k) {
      case 'dust': return ring(0, 16, a => this.add('puff', floor.clone().add(V(Math.cos(a) * w * .7, 0, Math.sin(a) * w * .55)), V(Math.cos(a) * 1.5, R(.5, .1), Math.sin(a) * 1.5), { g: -.2, drag: 4, s: .055 * big * R(1.2, .7), c: this.pick('dust', [DUST, '#cfc3e4', '#8f82ad']), life: R(.9, .6), mode: 'puff', w: V(0, R(2, -2), 0) }));
      case 'quake': { for (const [i, q] of this.waves.entries()) Object.assign(q, { on: 1, t: -i * .11, r: w * 2.1 }) && q.m.position.set(p.x, .014 + i * .004, p.z), q.m.material.color.set(i ? K : W); return this.fx('nutrain', p, { ...o, few: 1 }); }
      case 'nutrain': return this.burst(['nut', 'screw'], p, o.few ? 6 : 10, 1.5, { n, s: .017 * big, c: ['#dfe6f2', Y, '#aeb9ca'], g: 7, life: 1.2 });
      case 'screws': if (o.box) { const { pos, size } = o.box, u = V(-n.z, 0, n.x).normalize(); [[-1, -1], [1, 1], [1, -1], [-1, 1]].forEach(([a, b], i) => { const to = pos.clone().addScaledVector(u, a * .282).add(V(0, b * size.y * .4, 0)).addScaledVector(n, .252); this.add('screw', to.clone().addScaledVector(n, .3).add(V(0, R(.12, -.02), 0)), V(), { s: .0135, c: i % 2 ? Y : '#dfe6f2', mode: 'drill', to, face: n, wait: i * .09, life: .55, g: 0 }); }); return; } return this.fx('nutrain', p, o);
      case 'volts': this.burst('bolt', p, 7, 1.1, { n, s: .034 * big, c: [Y, O, W], g: 0, drag: 3, life: .6, mode: 'jitter' }); return this.burst('ball', p, 8, 1.7, { n, s: .007, c: Y, g: 3, life: .5 });
      case 'bits': return this.burst(['zero', 'one'], p, 12, 1, { n, s: .021 * big, c: [C, G, W], g: -.7, drag: 2.2, life: 1.05, mode: 'up' });
      case 'snow': this.burst('flake', p, 11, .9, { n, s: .026 * big, c: [ICE, W, C], g: .5, drag: 2, life: 1.3 }); return this.burst('puff', p, 5, .6, { n, s: .035 * big, c: '#dff4ff', g: -.3, drag: 3, mode: 'puff', life: .8 });
      case 'party': return this.burst(['slip', 'star', 'slip'], p, 20, 1.7, { n, s: .015 * big, c: [P, C, Y, G, L], g: 2.6, drag: 1.8, life: 1.3 });
      case 'stars': return this.burst('star', p, 9, 1.2, { n, s: .026 * big, c: [Y, W, '#ffb800'], g: 1.4, drag: 1.6, life: .85 });
      case 'hearts': return this.burst('heart', p, 7, .7, { n, s: .03 * big, c: [P, '#ff8fb0', W], g: -1, drag: 2, life: 1.2, mode: 'up' });
      case 'notes': return this.burst('note', p, 6, .8, { n, s: .034, c: [C, Y, P], g: -.8, drag: 1.8, life: 1.3, mode: 'up' });
      case 'leaves': return this.burst('leaf', p, 14, .9, { n, s: .024, c: ['#ff5c93', '#ffb3cc', G], g: .7, drag: 2, life: 1.5 });
      case 'drops': return this.burst('drop', p, 13, 1.4, { n, s: .017 * big, c: [C, ICE, W], g: 6, life: .8, mode: 'aim' });
      case 'bubbles': return this.burst('ball', p, 11, .5, { n, s: .02, c: [ICE, '#ffb3cc', W], g: -.9, drag: 1.4, life: 1.1, mode: 'bubble' });
      case 'puffs': return this.burst('puff', p, 7, .9, { n, s: .034 * big, c: ['#efe8ff', DUST], g: -.3, drag: 4, life: .6, mode: 'puff' });
      case 'smoke': return this.burst('puff', p, 7, .4, { n, s: .035 * big, c: ['#6b6480', '#4c465e'], g: -1.2, drag: 2, life: 1.1, mode: 'puff' });
      case 'dashes': { const u = o.n ? V(-n.z, 0, n.x).normalize() : V(1, 0, 0); return ring(0, 12, a => { const d = u.clone().multiplyScalar(Math.cos(a)).add(V(0, Math.sin(a), 0)); this.add('dash', p.clone().addScaledVector(d, w * .55), d.clone().multiplyScalar(1.8), { s: .022 * big, c: this.pick('dash', [W, Y, C]), g: 0, drag: 5, life: .38, mode: 'along', w: V() }); }); }
      case 'coins': return this.burst('coin', p, 14, 1.5, { n, s: .021 * big, c: ['#ffc53d', Y], g: 5, life: 1.15, mode: 'home' });
      case 'type': return this.fx(this.pick('type', ['stars', 'dashes', 'nutrain']), p, o);
    }
  }
  // Handgriff im Raum: Wort und Effekt aus dem Beutel. b: Zeile darunter
  act(k, p, b = '', o = {}) { const A = ACTS[k] || ACTS.neat; const f = o.fx || this.pick('fx' + k, A.fx); this.fx(f, o.at || p, o); if (!o.mute) this.say(p, o.a || this.pick('w' + k, A.w), b, { c: this.pick('c' + k, A.c), shape: this.pick('s' + k, A.s), ...o }); return f; }
  // Kleine Boten laufen durchs neue Kabel bis zum Stecker
  run(way, type, G0, done) { if (!way || way.length < 2) return; const P = way.map(q => V(...q).multiplyScalar(G0)), D = [0]; for (let i = 1; i < P.length; i++) D.push(D[i - 1] + P[i].distanceTo(P[i - 1])); const T = Math.min(1.3, .3 + D.at(-1) * .16), kind = { power: ['bolt', 'bolt', 'ball'], net: ['zero', 'one', 'zero'], cool: ['drop', 'ball', 'drop'] }[type], c = { power: [Y, O, W], net: [C, W, G], cool: [ICE, W, C] }[type]; for (let i = 0; i < 3; i++) this.add(kind[i], P[0], V(), { s: .017, c: c[i], g: 0, mode: 'path', path: { P, D }, wait: i * .1, life: T, w: V(0, 0, 0), end: i === 2 ? done : null }); }
  // Ein echtes Bauteil springt heraus und landet beim Spieler
  toss(m, from, i = 0) { m.position.copy(from); this.scene.add(m); this.fly.push({ m, from: from.clone(), t: -i * .1, a: R(5, 2) * (Math.random() < .5 ? -1 : 1), s: m.scale.x }); }

  update(dt, T) {
    this.T = T; const cam = this.cam, eye = cam.getWorldPosition(this.eye ||= V()), q = cam.getWorldQuaternion(this.eq ||= new THREE.Quaternion());
    for (const w of this.words) if (w.on) { const t = (T - w.t0), k = t / w.life; if (k >= 1 || t < 0) { w.on = 0; w.m.visible = false; continue; } const d = eye.distanceTo(w.p), to = (this.v1 ||= V()).copy(eye).sub(w.p).normalize(), m = w.m, a = Math.min(1, t / .24), spring = 1 - Math.exp(-t * 15) * Math.cos(t * 26), z = Math.max(0, (k - .76) / .24); let s = .36 * Math.max(.75, d) ** .62 * w.size, dx = 0, dy = 0, rz = 0;
      if (w.in === 'pop') s *= spring; else if (w.in === 'slam') { s *= 1 + 1.5 * (1 - a) ** 2; rz = Math.exp(-t * 9) * Math.sin(t * 60) * .09; } else if (w.in === 'drop') { const b = Math.abs(Math.cos(Math.min(1, t / .5) * Math.PI * 1.5)) * (1 - Math.min(1, t / .5)); dy = b * .3; s *= Math.min(1, t * 14); } else if (w.in === 'spin') { rz = (1 - a) ** 2 * 5 * w.side; s *= a; } else if (w.in === 'side') { dx = (1 - spring) * .3 * w.side; s *= Math.min(1, t * 12); } else s *= a < 1 ? a * (2.2 - 1.2 * a) : 1;
      let sx = 1, sy = 1; if (z) { if (w.out === 'rise') dy += z * .14; else if (w.out === 'fall') { dy -= z * z * .3; rz += z * .7 * w.side; } else if (w.out === 'whip') { sx = 1 + z * .6; sy = 1 - z; } else s *= 1 - z; }
      m.position.copy(w.p).addScaledVector(to, Math.min(.2, d * .16)); m.position.y += dy + Math.sin(T * 5 + w.side) * .004; m.quaternion.copy(q); if (w.n) { (this.m1 ||= new THREE.Matrix4()).lookAt(w.n, this.zero ||= V(), this.upv ||= V(0, 1, 0)); m.quaternion.slerp((this.q1 ||= new THREE.Quaternion()).setFromRotationMatrix(this.m1), .55); } m.translateX(dx); m.rotateZ(rz); m.scale.set(s * sx, s * sy, 1); m.material.opacity = w.out === 'rise' || w.out === 'fall' ? 1 - z : 1; }
    for (const w of this.waves) if (w.on) { w.t += dt; const k = Math.max(0, w.t / .5); w.m.visible = w.t > 0; w.m.scale.setScalar(.2 + w.r * (1 - (1 - k) ** 2)); w.m.material.opacity = Math.max(0, .75 * (1 - k)); if (k >= 1) { w.on = 0; w.m.visible = false; } }
    const o = this.o, up = V(0, 1, 0); for (const k in this.fig) { const F = this.fig[k]; if (!F.L.length) { if (this.warm <= 0) F.a.visible = F.b.visible = false; continue; } const L = F.L = F.L.filter(p => { if (p.wait > 0) { p.wait -= dt; return true; } p.l += dt / p.L; if (p.l >= 1) p.end?.(); return p.l < 1; }); F.a.visible = F.b.visible = L.length > 0; F.a.count = F.b.count = L.length;
      L.forEach((p, i) => { let s = p.s; const l = p.l, fade = l > .72 ? 1 - (l - .72) / .28 : 1; if (p.wait > 0) s = 0; else if (p.mode === 'drill') { const e = Math.min(1, l / .7), f = 1 - (1 - e) ** 3; p.p.lerp(p.to, Math.min(1, f * .35 + dt * 9)); s *= l > .8 ? (1 - l) / .2 : 1; } else if (p.mode === 'path') { const { P: W1, D } = p.path, at = l * l * (3 - 2 * l) * D.at(-1); let j = 1; while (j < D.length - 1 && D[j] < at) j++; p.p.lerpVectors(W1[j - 1], W1[j], Math.min(1, (at - D[j - 1]) / Math.max(1e-6, D[j] - D[j - 1]))); s *= Math.min(1, l * 8, (1 - l) * 8) * (1 + .25 * Math.sin(T * 40 + i)); }
        else { p.v.y -= p.g * dt; p.v.multiplyScalar(Math.exp(-p.drag * dt)); if (p.mode === 'home' && l > .45) p.v.addScaledVector((this.v2 ||= V()).copy(eye).sub(p.p).add(V(0, -.3, 0)), dt * 34 * (l - .45)); p.p.addScaledVector(p.v, dt); if (p.floor && p.p.y < p.s * .6 && p.v.y < 0) { p.p.y = p.s * .6; p.v.y *= -.45; p.v.x *= .7; p.v.z *= .7; } if (p.mode === 'jitter') { p.p.x += R(.012, -.012); p.p.y += R(.012, -.012); } s *= p.mode === 'puff' ? Math.min(1, .35 + l * 3.2) * (l > .4 ? 1 - ((l - .4) / .6) ** 2 : 1) : p.mode === 'bubble' ? Math.min(1, l * 5) * (l > .9 ? 1 + (l - .9) * 5 : 1) : Math.min(1, l * 12) * fade; }
        o.position.copy(p.p); o.scale.setScalar(s); if (p.mode === 'drill') { o.quaternion.setFromUnitVectors((this.z1 ||= V(0, 0, 1)), p.face); o.rotateZ(-l * 26); } else if (p.mode === 'along' || p.mode === 'aim') o.quaternion.setFromUnitVectors(up, (this.v3 ||= V()).copy(p.v).multiplyScalar(p.mode === 'aim' ? -1 : 1).normalize()); else if (p.mode === 'up' || p.mode === 'path' || p.mode === 'jitter') { o.quaternion.copy(q); o.rotateY(Math.sin(T * 5 + i) * .6); o.rotateZ(Math.sin(T * 7 + i * 2) * .25); } else { p.r.x += p.w.x * dt; p.r.y += p.w.y * dt; p.r.z += p.w.z * dt; o.rotation.copy(p.r); }
        o.updateMatrix(); F.a.setMatrixAt(i, o.matrix); F.b.setMatrixAt(i, o.matrix); F.a.setColorAt(i, this.c.set(p.c).multiplyScalar(.88)); }); F.a.instanceMatrix.needsUpdate = F.b.instanceMatrix.needsUpdate = F.a.instanceColor.needsUpdate = true; }
    this.warm--;
    if (this.fly.length) { const hand = V(.3, -.42, -.5).applyMatrix4(cam.matrixWorld); this.fly = this.fly.filter(f => { f.t += dt / .55; const k = Math.max(0, Math.min(1, f.t)), e = k * k * (3 - 2 * k); f.m.position.lerpVectors(f.from, hand, e); f.m.position.y += Math.sin(k * Math.PI) * .22; f.m.rotation.x += f.a * dt; f.m.rotation.y += f.a * 1.3 * dt; f.m.scale.setScalar(f.s * (k < .2 ? 1 + k : 1.2 - e * .75)); if (k < 1) return true; f.m.removeFromParent(); this.burst('star', hand, 3, .4, { s: .009, c: [Y, W], life: .4 }); return false; }); }
  }
}

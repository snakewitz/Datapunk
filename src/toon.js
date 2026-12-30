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
  npu: { w: ['ES DENKT!', 'HALLO WELT!', 'HMMM!', 'WACH!'], s: ['cloud', 'ticket'], c: [L, C, P], fx: ['bits', 'stars', 'party'] },
  charge: { w: ['KRAWUMM!', 'BZZZAP!', 'GEFANGEN!', 'ZACK!'], s: ['jag', 'star'], c: [L, Y, C], fx: ['volts', 'quake'] },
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

// ---------- Wortwolken ----------
// Die Wolke ist gerechnet, nicht gemalt: viele Kreise verschmelzen, bekommen eine Tuschekante und einen Rasterschatten. So kann jede Puffe einzeln aufgehen, davonfliegen und zerfallen.
const TW = 768, TH = 432, NB = 14, NS = 9, FONTS = ['"DP Bungee"', '"DP Dela"'], RED = '#f5202e', INKY = { [P]: RED, [ICE]: '#1c8dff', [C]: '#0a8fff', [Y]: '#ffbf14', [G]: '#12b85f', [L]: '#8a46ff', [O]: '#ff7210', '#8dff3d': '#4fae12' };
export const PUFF = {
  in: ['puff', 'sweep', 'boom', 'boil', 'drop', 'twist', 'double'], // wie die Wolke aufgeht
  out: ['blow', 'wind', 'smoke', 'suck', 'crumble', 'ring'], // wie sie verpufft
  text: ['jump', 'slam', 'roll', 'wave', 'stretch', 'rain'], // wie die Buchstaben kommen
  lay: ['rise', 'arch', 'bounce', 'bulge', 'fall'], // wie sie stehen
};
const BODY = { cloud: { ax: 1, ay: 1 }, slab: { ax: 1.1, ay: .84 }, star: { n: 13, a: .74, ax: 1.1, ay: 1.2 }, jag: { n: 9, a: .6, ax: 1.16, ay: 1.28, wild: 1 }, ice: { n: 8, a: .8, ax: 1.08, ay: 1.14, wild: .5 }, ticket: { n: 0, ax: 1.02, ay: 1 } };
const VERT = 'varying vec2 vP; void main() { vP = (uv - .5) * vec2(3.2, 2.2); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
const FRAG = `varying vec2 vP; uniform vec4 uB[${NB}]; uniform vec4 uS[${NS}]; uniform vec4 uE; uniform vec4 uStar; uniform vec4 uTx; uniform float uSpin, uW; uniform vec3 uInk, uCloud, uShade, uBody; uniform sampler2D uMap;
float hs(float n) { return fract(sin(n * 91.7) * 4375.5); }
float ell(vec2 p, vec2 a) { a = max(a, vec2(1e-3)); float k = length(p / a); return k * (k - 1.) / max(length(p / (a * a)), 1e-4); }
float cloud(vec2 p) { float d = 9.;
  if (uE.x > .01) { d = ell(p, uE.xy); if (uE.z > 0.) d = max(d, -ell(p, uE.xy * uE.z)); }
  for (int i = 0; i < ${NB}; i++) { vec4 c = uB[i]; if (c.z < .004) continue; float e = length(p - c.xy) - c.z; if (c.w > 0.) e = max(e, c.z * (.35 + c.w * .75) - length(p - c.xy + normalize(c.xy + 1e-4) * c.z * (1.5 - c.w * 1.3))); d = min(d, e); }
  for (int i = 0; i < ${NS}; i++) { vec4 c = uS[i]; if (c.z < .004) continue; vec2 b = c.xy, a = b * c.w, q = b - a, u = normalize(q + 1e-4), v = vec2(-u.y, u.x); float h = clamp(dot(p - a, q) / max(dot(q, q), 1e-4), 0., 1.); d = min(d, length(p - a - q * h) - c.z * .95 * h); d = min(d, min(length(p - b - v * c.z * .62) - c.z * .8, length(p - b + v * c.z * .66) - c.z * .7)); d = min(d, length(p - b - u * c.z * .85) - c.z * .88); }
  return d; }
float star(vec2 p) { float s = uStar.w; if (s < .01) return 9.; float cs = cos(uSpin), sn = sin(uSpin); vec2 q = mat2(cs, -sn, sn, cs) * p / vec2(.98, .56) / s; if (uStar.x < .5) return ell(p, vec2(.98, .56) * s); float r = length(q), f = 1.;
  if (uStar.x > .5) { float a = (atan(q.y, q.x) / 6.28318 + .5) * uStar.x, k = floor(a), m = abs(fract(a) - .5) * 2.; float e0 = 1. - uStar.z * .32 * hs(k), e1 = uStar.y; f = mix(e0, e1, pow(m, .8)); }
  return (r - f) * .5 * s; }
void main() { float aa = fwidth(vP.x) * 1.1 + .001, d = cloud(vP), w = uW, a = 1. - smoothstep(-aa, aa, d - w); vec3 c = mix(uCloud, uInk, smoothstep(-aa, aa, d));
  float e = cloud(vP + vec2(.045, -.075)); vec2 g = vec2(vP.x + vP.y, vP.x - vP.y) * 13.; float dot_ = length(fract(g) - .5), tone = smoothstep(-.13, .02, e); float sh = max(smoothstep(-aa, aa, e), 1. - smoothstep(-.09, .09, dot_ - tone * .62 + .06)); c = mix(c, uShade, sh * (1. - smoothstep(-aa, aa, d)));
  float s = star(vP); if (s < w + aa) { float sa = 1. - smoothstep(-aa, aa, s - w); vec3 k = uBody; float r = length(vP / vec2(1., .6)); float hd = length(fract(g * .9) - .5); k = mix(k, vec3(1.), (1. - smoothstep(-.08, .08, hd - .52 + r * .62)) * .55); k = mix(k, uInk, smoothstep(-aa, aa, s)); c = mix(c, k, sa); a = max(a, sa); }
  if (uTx.z > .01) { vec2 q = vP - uTx.xy; q /= uTx.z; vec2 uv = q / vec2(2.36, 1.3275) + .5; if (all(greaterThan(uv, vec2(0.))) && all(lessThan(uv, vec2(1.)))) { vec4 m = texture2D(uMap, uv); c = mix(c, m.rgb, m.a); a = max(a, m.a); } }
  if (a < .01) discard; gl_FragColor = vec4(c * .9, a);
  #include <colorspace_fragment>
}`;
const ease = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x), spr = (x, f = 17, q = 9) => x <= 0 ? 0 : 1 - Math.exp(-x * q) * Math.cos(x * f), rnd = () => Math.random();

// Buchstaben einzeln: dicke Tusche, Schlagschatten, Glanzkante. t: Zeit seit dem Auftritt
function letters(x, w, t) {
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, TW, TH); x.lineJoin = 'round'; x.textAlign = 'center'; x.textBaseline = 'middle'; const o = w.o, S = w.fs, A = [...o.a], n = A.length, mid = o.b ? -30 : 4; let done = true;
  x.font = `700 ${S}px ${o.font},"Chakra Petch",sans-serif`; const W = A.map(c => x.measureText(c).width + S * .03), sum = W.reduce((a, b) => a + b, 0); let u = -sum / 2; const L = A.map((c, i) => { const cx = u + W[i] / 2, q = n > 1 ? cx / (sum / 2) : 0; u += W[i]; const y = { rise: -q * 20, fall: q * 16, arch: q * q * 34 - 16, bounce: (i % 2 ? 9 : -9), bulge: 0 }[o.lay], r = { rise: -.09, fall: .07, arch: q * .2, bounce: (i % 2 ? .07 : -.07), bulge: 0 }[o.lay], z = { rise: .9 + (q + 1) * .13, fall: 1.12 - (q + 1) * .1, arch: 1, bounce: 1.02, bulge: 1.2 - q * q * .28 }[o.lay];
    const k = t - .07 - i * Math.min(.045, .3 / n); let s = 1, dy = 0, dr = 0, sy = 1; if (o.text === 'slam') { const e = Math.max(0, 1 - (t - .06) / .16); s = t < .06 ? 0 : 1 + e * e * 1.3; } else { s = k <= 0 ? 0 : 1; if (o.text === 'jump') s = spr(k, 19, 10); else if (o.text === 'roll') { dr = -Math.exp(-k * 9) * 2.4; s = Math.min(1, k * 9); } else if (o.text === 'wave') { s = spr(k, 14, 11); dy = Math.sin(t * 13 - i * .8) * 9; } else if (o.text === 'stretch') sy = spr(k, 22, 9); else if (o.text === 'rain') dy = -Math.max(0, 1 - k / .16) * 130 + (k > .16 ? -Math.abs(Math.sin((k - .16) * 16)) * Math.exp(-(k - .16) * 11) * 30 : 0); }
    if (k < .55 || o.text === 'wave') done = false; return { c, x: cx, y: y + dy, r: r + dr, s: Math.max(0, s) * z, sy: Math.max(.02, sy) }; });
  const each = f => L.forEach(l => { if (l.s < .02) return; x.setTransform(1, 0, 0, 1, TW / 2 + l.x, TH / 2 + mid + l.y); x.rotate(l.r); x.scale(l.s, l.s * l.sy); f(l); }); x.strokeStyle = x.fillStyle = K;
  each(l => { for (let i = 7; i >= 0; i -= 1.75) { x.lineWidth = S * .17; x.strokeText(l.c, i * S * .011, i * S * .016); } }); each(l => { x.lineWidth = S * .045; x.strokeStyle = W; x.strokeText(l.c, 0, 0); x.fillStyle = o.c; x.fillText(l.c, 0, 0); });
  each(l => { x.save(); x.beginPath(); x.rect(-S, -S, S * 2, S * .82); x.clip(); x.fillStyle = 'rgba(255,255,255,.26)'; x.fillText(l.c, 0, 0); x.restore(); });
  if (o.b) { const k = spr(t - .22, 16, 10); if (t - .22 < .5) done = false; if (k > .02) { x.setTransform(k, 0, 0, k, TW / 2, TH / 2 + mid + S * .5 + 42); x.font = '700 46px "Chakra Petch",sans-serif'; const q = Math.min(TW - 60, x.measureText(o.b).width) + 30; x.fillStyle = K; x.beginPath(); x.roundRect(-q / 2, -30, q, 60, 14); x.fill(); x.fillStyle = o.good === false ? '#ff8fa8' : Y; x.fillText(o.b, 0, 2, TW - 60); } }
  return done;
}

export class Toon {
  constructor(scene, cam) {
    this.scene = scene; this.cam = cam; this.bag = new Map(); this.said = []; this.words = []; this.fig = {}; this.late = []; this.fly = []; this.ink = new THREE.MeshBasicMaterial({ color: '#07050d', side: THREE.BackSide }); this.fill = new THREE.MeshBasicMaterial({ vertexColors: true }); this.warm = 3;
    this.words = Array.from({ length: 5 }, () => { const c = document.createElement('canvas'); c.width = TW; c.height = TH; const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; const V4 = n => Array.from({ length: n }, () => new THREE.Vector4()), v = x => ({ value: x }), u = { uB: v(V4(NB)), uS: v(V4(NS)), uE: v(new THREE.Vector4()), uStar: v(new THREE.Vector4()), uTx: v(new THREE.Vector4()), uSpin: v(0), uW: v(.036), uInk: v(new THREE.Color(K)), uCloud: v(new THREE.Color(W)), uShade: v(new THREE.Color('#b9d2f2')), uBody: v(new THREE.Color(Y)), uMap: v(map) };
      const m = new THREE.Mesh(this.wg ||= new THREE.PlaneGeometry(1.6, 1.1), new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: u, transparent: true, depthWrite: false })); m.renderOrder = 12; m.scale.setScalar(0); m.frustumCulled = false; scene.add(m); return { m, u, x: c.getContext('2d'), t: map, on: 0 }; });
    this.waves = Array.from({ length: 2 }, () => { const m = new THREE.Mesh(this.vg ||= new THREE.RingGeometry(.86, 1, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false })); m.visible = false; scene.add(m); return { m, on: 0 }; }); this.o = new THREE.Object3D(); this.c = new THREE.Color();
    for (const k in FIG) this.make(k);
  }
  make(k) { const g = cel(FIG[k]()), mk = (ge, m) => { const i = new THREE.InstancedMesh(ge, m, MAXN); i.count = 1; i.frustumCulled = false; i.setMatrixAt(0, new THREE.Matrix4().makeScale(0, 0, 0)); this.scene.add(i); return i; }; const a = mk(g, this.fill), b = mk(hull(g, .17), this.ink); a.setColorAt(0, new THREE.Color()); this.fig[k] = { a, b, L: [] }; }
  // Beutel: gibt alle Einträge einmal aus, dann wird neu gemischt, nie zweimal dasselbe hintereinander
  pick(key, L) { let b = this.bag.get(key); if (!b?.length) { const last = this.bag.get(key + '!'); b = L.slice().sort(() => Math.random() - .5); if (b.length > 1 && b.at(-1) === last) b.unshift(b.pop()); this.bag.set(key, b); } const q = b.pop(); this.bag.set(key + '!', q); return q; }

  tall(d) { return .215 * Math.max(.75, d) ** .6; } // Höhe der ganzen Wolke samt Spritzern, je nach Abstand
  // Wort an einem Punkt im Raum. o: { c Farbe, shape, size, slot, n Blickrichtung der Fläche, good }
  say(p, a, b = '', o = {}) {
    const slot = o.slot || 'w', w = this.words.find(q => q.on && q.slot === slot) || this.words.find(q => !q.on) || this.words.reduce((x, y) => x.t0 < y.t0 ? x : y); w.slot = slot; w.on = 1; w.t0 = this.T || 0; w.life = o.life || (b ? 2 : 1.45);
    const kind = o.shape || this.pick('shape', Object.keys(BODY)), B = BODY[kind], raw = o.c || this.pick('col', [P, C, Y, G, O, L]), solid = B.n != null, ink = INKY[raw] || (raw === '#ffb800' ? Y : raw), ice = kind === 'ice', body = ice ? '#bfe9ff' : ink === RED ? '#ffcf1f' : ink, letter = !solid ? ink === Y || ink === INKY[Y] ? this.pick('warm', [RED, '#ff7210', INKY[Y]]) : ink : ice ? '#1670e8' : body === '#ffcf1f' || body === Y || body === INKY[Y] ? RED : this.pick('onc', [W, '#ffe14a']);
    const P1 = k => o[k] || this.pick('p' + k, PUFF[k]), x = w.x, big = [...a].length; w.o = { a, b, c: letter, good: o.good, font: this.pick('font', FONTS), text: P1('text'), lay: P1('lay') }; x.setTransform(1, 0, 0, 1, 0, 0); x.font = `700 100px ${w.o.font},"Chakra Petch",sans-serif`; const lw = x.measureText(a).width / 100; w.fs = Math.min(b ? 138 : 158, 560 / lw); w.done = false;
    const tx = Math.min(1, lw * w.fs / 560), wide = .42 + tx * .52; w.kind = kind; w.B = B; w.e = [wide * B.ax, (big > 9 ? .38 : .43) * B.ay * (b ? 1.06 : 1)]; w.in = P1('in'); w.out = P1('out'); w.side = rnd() < .5 ? -1 : 1; w.seed = R(99); w.tilt = R(.12, -.12); w.u.uBody.value.set(body); w.u.uCloud.value.set(solid ? this.pick('cl', [W, '#eef4ff', '#fff3dd']) : W); w.u.uShade.value.set(solid ? '#c3bfe0' : this.pick('sh', ['#b9d2f2', '#c9c2ee', '#f3c6da']));
    const nb = Math.round(R(NB, 10)), off = R(TAU); w.puffs = Array.from({ length: nb }, (_, i) => { const a = off + i / nb * TAU + R(.12, -.12), r = R(.27, .17) * (Math.abs(Math.cos(a)) * .25 + .85); return { x: Math.cos(a) * w.e[0] * .92, y: Math.sin(a) * w.e[1] * .9, r, a, d: rnd(), f: R(9, 5) }; });
    const ns = Math.round(R(NS, solid ? 5 : 4)), o2 = R(TAU); w.sats = Array.from({ length: ns }, (_, i) => { const a = o2 + i / ns * TAU + R(.25, -.25), k = R(1.5, 1.3); return { x: Math.min(1.36, Math.max(-1.36, Math.cos(a) * (w.e[0] + .3) * k * .92)), y: Math.min(.86, Math.max(-.86, Math.sin(a) * (w.e[1] + .2) * k)), r: R(.125, .05), d: rnd() }; });
    w.size = 1 + ((o.size || 1) - 1) * .5; w.n = o.n || null; w.p = p.clone(); const eye = this.cam.getWorldPosition(V()), h = this.tall(eye.distanceTo(p)) * .62; for (const q of this.words) if (q !== w && q.on && q.p.distanceTo(w.p) < h) w.p.y = q.p.y + h; // zwei Worte am selben Fleck stehen übereinander
    w.m.visible = true; this.said.push((a + ' ' + b).trim()); if (this.said.length > 40) this.said.shift(); return w;
  }
  // Ein Bild der Wolke: jede Puffe hat ihren eigenen Einsatz beim Aufgehen und beim Zerfallen. Gibt die Drehung zurück
  puff(w, t) {
    const u = w.u, OUT = .55, x = Math.max(0, (t - w.life + OUT) / OUT), boil = Math.floor(t * 11), { in: I, out: X, side, e } = w, B = u.uB.value, S = u.uS.value, wob = i => 1 + Math.sin(boil * 2.4 + i * 1.9 + w.seed) * .035; let rot = 0, oy = 0, sx = 1, sy = 1;
    // Einsatz je Puffe
    const nx = p => (p.x * side / e[0] + 1) / 2, late = p => I === 'sweep' ? nx(p) * .26 : I === 'boom' ? 0 : I === 'boil' ? (p.y / e[1] + 1) * .13 : I === 'twist' ? ((p.a ?? 0) % TAU + TAU) % TAU / TAU * .28 : I === 'double' ? .17 + p.d * .05 : .03 + p.d * .11;
    let core = spr(t - (I === 'double' ? .15 : 0), I === 'boom' ? 21 : 16, I === 'boom' ? 11 : 9); if (I === 'double' && t < .17) core = Math.sin(t / .17 * Math.PI) * .42; if (I === 'twist') rot = -Math.exp(-t * 8) * 2.6 * side; if (I === 'drop') { const f = Math.min(1, t / .17); oy = (1 - f * f) * .75; if (t > .17) { const s = Math.exp(-(t - .17) * 9) * Math.cos((t - .17) * 24) * .32; sx = 1 + s; sy = 1 - s; } } if (I === 'boil') { oy = -.34 * Math.exp(-t * 9); sy = .5 + .5 * spr(t, 12, 9); }
    // Zerfall: Mitte reißt auf, Puffen lösen sich, werden zu Sicheln und sind weg
    const gone = p => X === 'crumble' ? ease((x - nx(p) * .55) / .42) : X === 'suck' ? ease(x / .6) : ease((x - .08 - p.d * .22) / .68), swell = 1 + Math.sin(Math.min(1, x * 3.2) * Math.PI) * .16, go = ease(x), body = X === 'suck' ? 1 - ease(x / .62) : 1 - ease(x / .5), hole = X === 'suck' || X === 'crumble' ? 0 : Math.min(.99, ease(x / .45) * 1.05);
    if (X === 'suck') rot += ease(x / .7) * 1.7 * side;
    u.uW.value = .036 * (1 - x * .6); u.uE.value.set(e[0] * core * sx * (X === 'crumble' ? 1 - ease((x - .2) / .5) : X === 'suck' ? body : 1 + x * .1), e[1] * core * sy * (X === 'crumble' ? 1 - ease((x - .2) / .5) : X === 'suck' ? body : 1 + x * .1), hole, 0); if (hole > .97) u.uE.value.x = 0;
    for (let i = 0; i < NB; i++) { const p = w.puffs[i]; if (!p) { B[i].set(0, 0, 0, 0); continue; } const k = spr(t - late(p), 15 + p.f * .6, 9), g = gone(p), out = X === 'suck' ? body : 1 + go * (X === 'ring' ? .55 : X === 'blow' ? .38 : .14), dx = X === 'wind' ? side * go * (.35 + p.d * .4) : 0, dy = X === 'smoke' ? go * (.1 + p.d * .28) : X === 'wind' ? Math.sin(p.a * 3 + x * 5) * .06 * go : 0;
      B[i].set(p.x * Math.min(1.08, .25 + k * .75) * sx * out + dx, p.y * Math.min(1.08, .25 + k * .75) * sy * out + oy + dy, Math.max(0, p.r * k * wob(i) * (x ? swell * (1 - g * (X === 'suck' ? 1 : .4)) : 1)) * (g >= .995 ? 0 : 1), X === 'suck' ? 0 : g); }
    // kleine Wölkchen spritzen mit Schweif weg, bei "suck" puffen sie am Ende noch einmal auf
    for (let i = 0; i < NS; i++) { const p = w.sats[i]; if (!p) { S[i].set(0, 0, 0, 0); continue; } const at = t - (I === 'boom' ? .02 : I === 'double' ? .2 : .08) - p.d * .09, f = at <= 0 ? 0 : 1 - (1 - Math.min(1, at / .22)) ** 3, g = ease((x - p.d * .3) / .6), end = X === 'suck' && x > .5 ? Math.sin((x - .5) * 2 * Math.PI) * .9 : 0, r = p.r * f * wob(i + 5) * (1 - g) + end * p.r * 1.1, far = .45 + f * .55 + g * .12; if (X === 'suck' && x > .5) S[i].set(p.x * (x - .5) * .9, p.y * (x - .5) * .9, r, .7); else S[i].set(p.x * far + (X === 'wind' ? side * go * .3 : 0), p.y * far + (X === 'smoke' ? go * .12 : 0), at <= 0 ? 0 : r, .6 + f * .1 + g * .25); }
    const s0 = w.B.n == null ? 0 : (I === 'boom' ? spr(t - .02, 24, 10) : I === 'double' && t < .17 ? 0 : spr(t - .06, 17, 9)) * (1 + x * .5 * (x < .2 ? 1 : 0)) * (1 - ease((x - .05) / .34)); u.uStar.value.set(w.B.n || 0, w.B.a || 1, w.B.wild ?? .35, s0 * w.e[0] / .98 * (1 + Math.sin(boil * 3 + w.seed) * .012)); u.uSpin.value = (w.B.n ? w.seed : 0) * 0 + (I === 'twist' ? 0 : (1 - Math.min(1, t / .3)) * .5 * side) + (x > 0 ? x * .5 * side : 0);
    const tk = x > 0 ? x < .1 ? 1 + x * 1.6 : 1.16 * (1 - ease((x - .1) / .28)) : 1; u.uTx.value.set((X === 'wind' ? side * go * .5 : 0), oy + (X === 'smoke' ? go * .4 : 0), Math.max(0, tk) * (I === 'drop' ? .6 + sy * .4 : 1) * (I === 'double' && t < .16 ? 0 : 1), 0);
    if (!w.done) { w.done = letters(w.x, w, t - (I === 'double' ? .13 : 0)); w.t.needsUpdate = true; } return rot;
  }
  add(k, p, v, o = {}) { const F = this.fig[k]; if (F.L.length >= MAXN) F.L.shift(); F.L.push({ p: p.clone(), v, g: o.g ?? 3.4, drag: o.drag ?? 1, l: 0, L: o.life ?? R(.9, .55), s: (o.s ?? .02) * .72, c: o.c || W, r: new THREE.Euler(R(TAU), R(TAU), R(TAU)), w: o.w || V(R(9, -9), R(9, -9), R(9, -9)), mode: o.mode || '', to: o.to, face: o.face, wait: o.wait || 0, path: o.path, floor: o.floor ?? 1, end: o.end }); }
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
    for (const w of this.words) if (w.on) { const t = T - w.t0; if (t >= w.life || t < 0) { w.on = 0; w.m.visible = false; continue; } const d = eye.distanceTo(w.p), to = (this.v1 ||= V()).copy(eye).sub(w.p).normalize(), m = w.m, rz = w.tilt + this.puff(w, t);
      m.position.copy(w.p).addScaledVector(to, Math.min(.2, d * .16)); m.quaternion.copy(q); if (w.n) { (this.m1 ||= new THREE.Matrix4()).lookAt(w.n, this.zero ||= V(), this.upv ||= V(0, 1, 0)); m.quaternion.slerp((this.q1 ||= new THREE.Quaternion()).setFromRotationMatrix(this.m1), .5); } m.rotateZ(rz); m.scale.setScalar(this.tall(d) * w.size); }
      else if (this.warm > 0) w.m.visible = true; else if (this.warm === 0) w.m.visible = false; // einmal unsichtbar klein zeichnen, damit beim ersten Wort nichts stockt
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

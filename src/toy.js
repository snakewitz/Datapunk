// Der große Knopf: in jedem Ort hängt einer an der Wand. Jeder Druck löst etwas Eigenes aus, der dritte den großen Auftritt.
import * as THREE from 'three';
import { Kit, bev, STEEL } from './gear.js';
import { inked } from './sortgame.js';
import { backs } from './rooms.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), { PI, sin, cos, min, max, abs } = Math, TAU = PI * 2, rr = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
const K = '#14101f', Y = '#ffd92e', P = '#ff2f6d', C = '#12dfff', G = '#3dff9e', O = '#ff8a1f', L = '#b06bff';
// Ort: [Hinweis, Worte, Klang, Bilder, Bewegung, Wort beim großen Auftritt, Bild dafür]
export const TOYS = {
  garage: ['Garagentor rütteln', ['RUMPEL!', 'KLAPPER!', 'KNIRSCH!'], 'smash', ['bolt', 'gear', 'star'], 'burst', 'DIE GANZE KISTE!', 'duck'],
  kanal: ['Schleuse öffnen', ['BLUBB!', 'GLUCK!', 'PLATSCH!'], 'blub', ['bub', 'bub', 'duck'], 'rise', 'ENTENALARM!', 'duck'],
  cafe: ['Münze einwerfen', ['KLIMPER!', 'BLIP BLOP!', 'LEVEL HOCH!'], 'coin', ['coin', 'heart', 'star'], 'burst', 'HIGHSCORE!', 'coin'],
  dach: ['Regner aufdrehen', ['PLITSCH!', 'PLATSCH!', 'SPRÜH!'], 'leaf', ['drop', 'flower', 'flower'], 'rise', 'ALLES BLÜHT!', 'flower'],
  gleis: ['Signal stellen', ['TUUUT!', 'KLACK!', 'ZISCH!'], 'horn', ['puff', 'puff', 'gear'], 'rise', 'FREIE FAHRT!', 'train'],
  turm: ['Fische füttern', ['SCHNAPP!', 'HAPS!', 'BLUBB!'], 'chomp', ['fish', 'fish', 'bub'], 'swim', 'DER GROSSE FISCH!', 'whale'],
  hotel: ['Weckdienst spielen', ['RRRING!', 'NOCH FÜNF MINUTEN!', 'GÄHN!'], 'bell', ['zzz', 'clock', 'feather'], 'burst', 'KISSENSCHLACHT!', 'feather'],
  sender: ['Röhren aufdrehen', ['BZZZT!', 'KNISTER!', 'WUMM!'], 'zap', ['bolt2', 'note', 'note'], 'burst', 'VOLLE LEISTUNG!', 'bolt2'],
  wolken: ['Schäfchen rufen', ['MÄH!', 'FLAUSCH!', 'PUFF!'], 'baa', ['cloud', 'sheep', 'cloud'], 'swim', 'DIE GANZE HERDE!', 'sheep'],
  orbit: ['Schwerkraft lockern', ['SCHWEB!', 'HUIII!', 'PLOPP!'], 'servo', ['bolt', 'mug', 'star'], 'float', 'ALLES SCHWEBT!', 'mug'],
  mond: ['Rakete starten', ['DREI!', 'ZWEI!', 'EINS!'], 'tick', ['star', 'cheese', 'star'], 'burst', 'ABHEBEN!', 'rocket'],
};
// Bilder im Stil des Sortiertischs: dicke Tuschelinie, zwei Töne, ein Glanzpunkt. Feld 200 × 200, Mitte 100, 100
const art = (x, k) => {
  x.lineJoin = x.lineCap = 'round'; const sh = (f, c, w = 9) => { x.beginPath(); f(); x.lineWidth = w; x.strokeStyle = K; x.stroke(); if (c) { x.fillStyle = c; x.fill(); } }, el = (a, b, r, s, c, w) => sh(() => x.ellipse(a, b, r, s, 0, 0, TAU), c, w), pg = (p, c, w) => sh(() => { p.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); }, c, w), shine = (a, b, r) => { x.fillStyle = '#ffffffd0'; x.beginPath(); x.ellipse(a, b, r, r * .6, -.6, 0, TAU); x.fill(); }, eye = (a, b, r = 13) => { el(a, b, r, r * 1.15, '#fff', 6); x.fillStyle = K; x.beginPath(); x.arc(a + r * .25, b, r * .5, 0, TAU); x.fill(); };
  const star = (n, R, r, c, a0 = -PI / 2) => pg(Array.from({ length: n * 2 }, (_, i) => { const q = i % 2 ? r : R, a = a0 + i * PI / n; return [100 + cos(a) * q, 100 + sin(a) * q]; }), c);
  const A = {
    bolt() { x.save(); x.translate(100, 100); x.rotate(.6); x.translate(-100, -100); sh(() => x.roundRect(82, 80, 36, 88, 6), '#8a94b0'); for (const y of [102, 124, 146]) { x.lineWidth = 6; x.beginPath(); x.moveTo(84, y); x.lineTo(116, y - 9); x.stroke(); } pg([[58, 40], [142, 40], [154, 62], [142, 84], [58, 84], [46, 62]], '#c4ccdf'); shine(76, 54, 13); x.restore(); },
    gear() { sh(() => { for (let i = 0; i < 32; i++) { const a = i / 32 * TAU, r = i % 4 < 2 ? 78 : 58; x.lineTo(100 + cos(a) * r, 100 + sin(a) * r); } x.closePath(); }, O); el(100, 100, 24, 24, K); shine(70, 70, 13); },
    star() { star(5, 84, 40, Y); shine(82, 66, 12); },
    duck() { el(96, 128, 72, 42, Y); pg([[36, 112], [14, 88], [58, 100]], Y); el(124, 72, 38, 36, Y); pg([[156, 66], [192, 76], [156, 90]], O); eye(132, 64); shine(104, 52, 11); x.lineWidth = 7; x.beginPath(); x.arc(86, 124, 24, .2, 2.4); x.stroke(); },
    bub() { x.globalAlpha = .55; el(100, 100, 70, 70, '#7ae8ff', 8); x.globalAlpha = 1; x.lineWidth = 9; x.strokeStyle = K; x.beginPath(); x.arc(100, 100, 70, 0, TAU); x.stroke(); shine(72, 66, 20); shine(134, 136, 8); },
    coin() { el(100, 100, 72, 76, Y); el(100, 100, 50, 54, O, 6); x.fillStyle = K; x.font = '700 78px "Chakra Petch"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('D', 102, 106); shine(62, 52, 13); },
    heart() { sh(() => { x.moveTo(100, 172); x.bezierCurveTo(-10, 96, 40, 14, 100, 66); x.bezierCurveTo(160, 14, 210, 96, 100, 172); }, P); shine(62, 70, 16); },
    drop() { sh(() => { x.moveTo(100, 22); x.bezierCurveTo(170, 112, 160, 178, 100, 178); x.bezierCurveTo(40, 178, 30, 112, 100, 22); }, '#3fb8ff'); shine(76, 122, 14); },
    flower() { const c = pick([P, '#ff9ad5', L, O]); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; el(100 + cos(a) * 46, 100 + sin(a) * 46, 32, 32, c); } el(100, 100, 30, 30, Y); shine(90, 90, 8); },
    puff() { for (const [a, b, r] of [[60, 116, 40], [140, 118, 38], [100, 84, 48], [100, 128, 42]]) el(a, b, r, r, '#fff'); x.fillStyle = '#fff'; for (const [a, b, r] of [[60, 116, 36], [140, 118, 34], [100, 84, 44], [100, 128, 38]]) { x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill(); } x.fillStyle = '#c9c4e8'; x.beginPath(); x.ellipse(104, 142, 52, 16, 0, 0, TAU); x.fill(); },
    train() { sh(() => x.roundRect(14, 56, 172, 86, 26), P); sh(() => x.roundRect(118, 68, 54, 34, 10), '#bff4ff', 6); for (const a of [32, 74]) sh(() => x.roundRect(a, 70, 32, 30, 6), Y, 6); x.fillStyle = '#fff'; x.fillRect(20, 112, 160, 9); for (const a of [50, 100, 150]) el(a, 146, 16, 16, '#8a94b0', 7); el(180, 118, 8, 8, Y, 5); },
    fish() { const c = pick([O, C, P, G]); pg([[62, 100], [14, 56], [26, 100], [14, 144]], c); el(108, 100, 66, 46, c); x.fillStyle = '#ffffffa0'; x.beginPath(); x.ellipse(104, 124, 44, 16, 0, 0, TAU); x.fill(); eye(142, 90, 14); pg([[88, 60], [116, 28], [126, 62]], c, 7); },
    whale() { pg([[40, 96], [4, 50], [34, 62], [48, 34], [62, 84]], '#5a7aff'); el(112, 108, 80, 54, '#5a7aff'); x.fillStyle = '#dfe8ff'; x.beginPath(); x.ellipse(126, 138, 58, 20, 0, 0, TAU); x.fill(); eye(156, 98, 12); shine(96, 76, 18); x.lineWidth = 8; x.strokeStyle = C; x.beginPath(); x.moveTo(112, 54); x.quadraticCurveTo(108, 20, 84, 22); x.moveTo(112, 54); x.quadraticCurveTo(116, 20, 140, 22); x.stroke(); },
    zzz() { x.font = '700 84px "Chakra Petch"'; for (const [a, b, s] of [[40, 150, 1], [92, 104, .8], [138, 66, .6]]) { x.save(); x.translate(a, b); x.scale(s, s); x.rotate(-.15); x.lineWidth = 20; x.strokeStyle = K; x.strokeText('Z', 0, 0); x.fillStyle = C; x.fillText('Z', 0, 0); x.restore(); } },
    clock() { for (const s of [-1, 1]) { el(100 + s * 46, 46, 24, 20, O); x.lineWidth = 11; x.beginPath(); x.moveTo(100 + s * 44, 152); x.lineTo(100 + s * 58, 176); x.stroke(); } el(100, 104, 66, 66, P); el(100, 104, 48, 48, '#fff', 6); x.lineWidth = 9; x.beginPath(); x.moveTo(100, 72); x.lineTo(100, 104); x.lineTo(124, 116); x.stroke(); },
    feather() { x.save(); x.translate(100, 100); x.rotate(.7); x.translate(-100, -100); sh(() => { x.moveTo(100, 14); x.bezierCurveTo(160, 60, 150, 130, 100, 158); x.bezierCurveTo(50, 130, 40, 60, 100, 14); }, '#fff'); x.lineWidth = 7; x.beginPath(); x.moveTo(100, 46); x.lineTo(100, 188); for (const y of [80, 108]) { x.moveTo(100, y + 14); x.lineTo(124, y); x.moveTo(100, y + 14); x.lineTo(76, y); } x.stroke(); x.restore(); },
    bolt2() { pg([[116, 12], [42, 112], [92, 112], [74, 188], [160, 78], [108, 78]], Y); },
    note() { const c = pick([P, C, G]); el(64, 148, 30, 23, c); el(148, 130, 30, 23, c); x.lineWidth = 22; x.strokeStyle = K; x.beginPath(); x.moveTo(88, 144); x.lineTo(88, 48); x.lineTo(172, 30); x.lineTo(172, 126); x.stroke(); x.lineWidth = 9; x.strokeStyle = c; x.stroke(); },
    cloud() { A.puff(); }, sheep() { for (const a of [74, 122]) sh(() => x.roundRect(a, 138, 14, 36, 5), '#4a3a5a', 7); for (const [a, b, r] of [[54, 104, 32], [84, 78, 34], [122, 80, 34], [142, 110, 30], [100, 124, 44]]) el(a, b, r, r, '#fff'); x.fillStyle = '#fff'; for (const [a, b, r] of [[54, 104, 28], [84, 78, 30], [122, 80, 30], [142, 110, 26], [100, 124, 40], [100, 100, 40]]) { x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill(); } el(156, 88, 27, 31, '#4a3a5a'); eye(162, 82, 10); },
    mug() { x.lineWidth = 24; x.strokeStyle = K; x.beginPath(); x.arc(146, 104, 28, -1.4, 1.4); x.stroke(); x.lineWidth = 10; x.strokeStyle = C; x.stroke(); sh(() => x.roundRect(46, 54, 98, 104, 16), C); el(95, 56, 48, 13, '#5a2a1a', 7); x.fillStyle = '#fff'; x.fillRect(58, 104, 74, 14); },
    cheese() { pg([[20, 132], [150, 46], [182, 90], [182, 132], [182, 158], [20, 158]], Y); el(74, 134, 13, 11, O, 6); el(138, 96, 17, 15, O, 6); el(136, 142, 10, 8, O, 5); },
    rocket() { pg([[62, 120], [26, 164], [66, 156]], P); pg([[138, 120], [174, 164], [134, 156]], P); pg([[78, 156], [100, 196], [122, 156]], O); sh(() => { x.moveTo(100, 6); x.bezierCurveTo(156, 60, 146, 120, 132, 160); x.lineTo(68, 160); x.bezierCurveTo(54, 120, 44, 60, 100, 6); }, '#f3f1ff'); el(100, 82, 21, 21, C); shine(92, 74, 7); },
  }; A[k]();
};
export class Toys {
  // h: sound, word(p, a, b, cls), hit(gross) -> Betrag, big(k, p)
  constructor(world, h) { Object.assign(this, { w: world, h, L: [], T: {}, n: 0, z: 0, cool: 0 }); this.g = new THREE.Group(); world.scene.add(this.g); this.geo = new THREE.PlaneGeometry(1, 1); }
  tex(k, v = 0) { return this.T[k + v] ||= (() => { const c = document.createElement('canvas'); c.width = c.height = 200; art(c.getContext('2d'), k); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; })(); }
  build(k, W, D) { // nach jedem Umzug
    for (const o of this.L) o.m.material.dispose(); this.L = []; for (const q in this.T) this.T[q].dispose(); this.T = {}; this.g.traverse(o => { if (o !== this.g && o.geometry && o.geometry !== this.geo) o.geometry.dispose(); }); this.g.clear(); this.k = k; this.W = W; this.D = D; this.n = this.z = this.cool = 0; const east = backs(k), t = TOYS[k], dx = Math.min(W / 2 + .4, 7);
    const B = this.b = new THREE.Group(), q = new Kit(), c = { m: .1, r: .4 }; if (east) { B.position.set(W - .012, 1.32, D * .62 + Math.min(4.8, D * .44) / 2 + .4); B.rotation.y = -PI / 2; } else { const n = Math.round(W / 1.5), x = k === 'garage' ? 1.72 : W * Math.max(1, Math.round((dx - 2) / W * n)) / n; B.position.set(x, 1.32, D - (k === 'garage' ? .012 : .05)); B.rotation.y = PI; }
    q.add(bev(.3, .46, .04, 0, 0, .02, .018), Y, c); for (const y of [-.205, .205]) for (let i = 0; i < 5; i++) q.add(new THREE.BoxGeometry(.03, .032, .004).translate(-.12 + i * .06, y, .041), K, { m: 0, r: .5 }); q.add(new THREE.CylinderGeometry(.105, .115, .035, 36).rotateX(PI / 2).translate(0, -.06, .055), ...STEEL); q.add(new THREE.CylinderGeometry(.088, .088, .03, 36).rotateX(PI / 2).translate(0, -.06, .066), K, { m: 0, r: .6 }); q.add(bev(.17, .17, .01, 0, .105, .043, .02), '#fff', { m: 0, r: .5 }); for (const x of [-1, 1]) for (const y of [-1, 1]) q.screw(x * .128, y * .165, .042, .007);
    const add = (kit, p, w) => { const m = new THREE.Mesh(kit.build(), this.w.kitOn); m.castShadow = true; p.add(m); inked(m, w).visible = true; return m; }; add(q, B, .008); const H = this.head = new THREE.Group(), r = new Kit(); r.add(new THREE.CylinderGeometry(.078, .082, .06, 36).rotateX(PI / 2).translate(0, 0, 0), P, { m: .05, r: .25, e: .5 }); r.add(new THREE.SphereGeometry(.079, 32, 14, 0, TAU, 0, PI / 2).scale(1, .42, 1).rotateX(PI / 2).translate(0, 0, .029), P, { m: .05, r: .2, e: .5 }); H.position.set(0, -.06, .088); B.add(H); add(r, H, .008);
    const ic = new THREE.Mesh(this.geo, new THREE.MeshBasicMaterial({ map: this.tex(t[3][0]), transparent: true, color: '#dcd8ea' })); ic.scale.setScalar(.145); ic.position.set(0, .105, .052); B.add(ic); this.pips = [0, 1, 2].map(i => { const m = new THREE.Mesh(new THREE.SphereGeometry(.013, 14, 10), new THREE.MeshBasicMaterial({ color: K })); m.position.set(-.045 + i * .045, -.178, .044); B.add(m); return m; }); this.g.add(B); B.updateMatrixWorld(true); this.at = V(0, -.06, .1).applyMatrix4(B.matrixWorld); this.out = V(0, 0, 1).applyQuaternion(B.quaternion); this.word = 0;
  }
  target() { return { id: 'toy', p: this.at, r: .2 }; }
  hint() { return TOYS[this.k][0]; }
  press() {
    if (this.cool > 0) return; const t = TOYS[this.k]; this.z = 1; this.n++; const big = this.n % 3 === 0, v = this.h.hit(big), p = this.at.clone().addScaledVector(this.out, .3); p.y += .5; this.cool = big ? 1.6 : .28; this.h.sound(big ? 'jackpot' : t[2], this.n % 3 * 2);
    this.h.word(p, big ? t[5] : this.k === 'mond' ? t[1][(this.n - 1) % 3] : t[1][this.word++ % t[1].length], v, big ? 'gold' : pick(['', 'hot', 'good'])); if (big && this.h.big) this.h.big(this.k, p);
    for (let i = 0, n = big ? 26 : 9; i < n; i++) this.spawn(big && (i % 2 || t[6] === 'whale' && !i) && !(t[6] === 'whale' && i) ? t[6] : pick(t[3]), big ? (t[4] === 'burst' && i % 3 ? 'burst' : t[4] === 'burst' ? 'rise' : t[4]) : t[4], big && t[6] === 'whale' && !i ? 5 : big ? 1.35 : 1);
  }
  spawn(k, mode, s) {
    if (this.L.length > 60) return; const m = new THREE.Mesh(this.geo, new THREE.MeshBasicMaterial({ map: this.tex(k, k === 'fish' || k === 'flower' || k === 'note' ? Math.random() * 4 | 0 : 0), transparent: true, depthWrite: false, color: '#e8e4f4', side: 2 })), o = this.out, sd = V(o.z, 0, -o.x); m.renderOrder = 8; this.g.add(m); const q = { m, k, mode, t: -rr(0, mode === 'burst' ? .12 : .9), s: s * rr(.13, .23), r: rr(-3, 3), a: rr(0, TAU), life: { burst: 1.9, rise: 3.2, float: 7, swim: 7.5 }[mode] * rr(.8, 1.1), p: this.at.clone() };
    if (mode === 'burst') q.v = o.clone().multiplyScalar(rr(1, 3)).addScaledVector(sd, rr(-1.5, 1.5)).add(V(0, rr(1.4, 3.6), 0)); if (mode === 'rise') { q.p.addScaledVector(sd, rr(-1.5, 1.5)).addScaledVector(o, rr(.1, 1.3)); q.p.y = rr(.1, .7); q.v = V(0, rr(.45, 1.05), 0); } if (mode === 'float') q.v = o.clone().multiplyScalar(rr(.25, .9)).addScaledVector(sd, rr(-.5, .5)).add(V(0, rr(-.05, .3), 0));
    if (mode === 'swim') { q.R = rr(1.3, 2.6); q.h = rr(.9, 2.3); q.w = rr(.7, 1.15) * (Math.random() < .7 ? 1 : -1); q.c = this.at.clone().addScaledVector(o, 2.7).addScaledVector(sd, rr(-.5, .5)); if (s > 3) { q.R = 2.4; q.h = 1.9; q.w = .75; q.life = 8.5; q.s = .95; q.t = -.4; } } m.visible = false; this.L.push(q);
  }
  update(dt, t, cam) {
    if (!this.b) return; this.cool = max(0, this.cool - dt); this.z = max(0, this.z - dt * 5); this.head.position.z = .088 - .036 * sin(this.z * PI) + .003 * sin(t * 3); this.b.scale.set(1 + .06 * sin(this.z * PI), 1 - .05 * sin(this.z * PI), 1); this.pips.forEach((m, i) => m.material.color.set(this.cool > .3 || i < this.n % 3 ? G : '#3a3458'));
    const e = this._e ||= V(), R = this._r ||= V(); R.setFromMatrixColumn(cam.matrixWorld, 0);
    this.L = this.L.filter(q => { q.t += dt; if (q.t < 0) return true; const m = q.m, k = q.t / q.life; if (k >= 1) { m.removeFromParent(); m.material.dispose(); return false; } m.visible = true; let rot = 0, fx = 1; e.copy(m.position);
      if (q.mode === 'swim') { const A = q.a + q.t * q.w, w = min(1, q.t * .9); m.position.set(q.c.x + cos(A) * q.R, q.h + sin(q.t * 1.7 + q.a) * .16, q.c.z + sin(A) * q.R); m.position.lerpVectors(this.at, m.position, w * w * (3 - 2 * w)); m.position.x = min(this.W - .12, max(.2, m.position.x)); m.position.z = min(this.D - .12, max(.2, m.position.z)); fx = e.sub(m.position).dot(R) > 0 ? -1 : 1; q.fx = (q.fx ?? fx) + (fx - (q.fx ?? fx)) * min(1, dt * 7); fx = q.fx; rot = sin(q.t * 7 + q.a) * .09; }
      else { if (q.mode === 'burst') { q.v.y -= 5.4 * dt; if (q.p.y < .12 && q.v.y < 0) { q.v.y *= -.52; q.v.x *= .7; q.v.z *= .7; } rot = q.r * q.t; } if (q.mode === 'float') { q.v.multiplyScalar(1 - dt * .28); rot = q.r * q.t * .3; } if (q.mode === 'rise') rot = sin(q.t * 2.2 + q.a) * .25; q.p.addScaledVector(q.v, dt); q.p.x = min(this.W - .1, max(.15, q.p.x)); q.p.z = min(this.D - .1, max(.15, q.p.z)); m.position.copy(q.p); if (q.mode === 'rise') m.position.addScaledVector(R, sin(q.t * 1.8 + q.a) * .07); }
      m.quaternion.copy(cam.quaternion); m.rotateZ(rot); const g = min(1, q.t * 5), s = q.s * (g < 1 ? g * (1.7 - .7 * g) : 1) * (1 + .06 * sin(q.t * 9 + q.a)); m.scale.set(s * (abs(fx) < .15 ? .15 * Math.sign(fx || 1) : fx), s, 1); if (k > .86) m.scale.multiplyScalar(1 + (k - .86) * 3); m.material.opacity = min(1, (1 - k) / .14); return true; });
  }
}

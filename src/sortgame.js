// Sortiertisch als Minispiel: Fresser (die Kisten), Cyberhand, Kiste zum Aufbrechen und die Sicht von oben.
import { LOOKS } from './look.js';
import * as THREE from 'three';
import { Kit, kitMat, rod, ring, bev, STEEL, DARK, BLACK, RUB, GOLD } from './gear.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pick = a => a[Math.floor(Math.random() * a.length)], font = n => `700 ${n}px "Chakra Petch", sans-serif`;
export const HOLD_Y = 1.24, HOME = { x: .62, z: 3.6 };

// ---------- Tuschelinie: aufgeblasene Rückseite des Modells ----------
const HULL = new WeakMap(); export const INK = { black: new THREE.MeshBasicMaterial({ color: '#07050d', side: THREE.BackSide }), hot: new THREE.MeshBasicMaterial({ color: '#fff', side: THREE.BackSide }), gold: new THREE.MeshBasicMaterial({ color: '#ffd92e', side: THREE.BackSide }) };
export function hull(g, w = .0045) {
  if (HULL.has(g)) return HULL.get(g); const P = g.attributes.position, N = g.attributes.normal, S = new Map(), key = i => [0, 1, 2].map(a => Math.round(P.array[i * 3 + a] * 5000)).join(), K = [];
  for (let i = 0; i < P.count; i++) { const k = K[i] = key(i), s = S.get(k); if (s) s.add(V(N.getX(i), N.getY(i), N.getZ(i))); else S.set(k, V(N.getX(i), N.getY(i), N.getZ(i))); } for (const s of S.values()) s.normalize();
  const o = new THREE.BufferGeometry(), a = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { const s = S.get(K[i]); a[i * 3] = P.getX(i) + s.x * w; a[i * 3 + 1] = P.getY(i) + s.y * w; a[i * 3 + 2] = P.getZ(i) + s.z * w; } o.setAttribute('position', new THREE.BufferAttribute(a, 3)); o.setIndex(g.index); HULL.set(g, o); return o;
}
export const inked = (m, w) => { const h = new THREE.Mesh(hull(m.geometry, w), INK.black); h.visible = false; h.userData.ink = 1; m.add(h); return h; };

// ---------- Fresser ----------
const W = ['#ffffff', { m: .1, r: .36 }];
function botGeo() {
  const body = new Kit(), dark = new Kit(), z = .225;
  for (const s of [-1, 1]) { body.box(.3, .2, .046, -.04, .15, s * z, W); body.add(rod(.026, .3, -.04, .252, s * z, 'x', 12), ...W); body.add(new THREE.SphereGeometry(.026, 12, 8).translate(-.19, .252, s * z), ...W); body.add(new THREE.SphereGeometry(.026, 12, 8).translate(.11, .252, s * z), ...W); }
  body.box(.046, .23, .45, -.183, .145, 0, W); body.add(rod(.026, .45, -.19, .252, 0, 'z', 12), ...W); body.box(.05, .058, .496, .165, .048, 0, W);
  body.at(new THREE.Matrix4().makeRotationZ(-1.03).setPosition(.138, .153, 0), k => k.box(.215, .03, .496, 0, 0, 0, W)); // schräge Stirn mit Gesicht
  dark.box(.4, .03, .52, 0, .015, 0, BLACK); for (const s of [-1, 1]) for (const x of [-.16, .16]) dark.add(rod(.026, .03, x, .012, s * .235, 'y', 12), ...RUB);
  for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) dark.box(.03, .1, .008, -.13 + i * .06, .14, s * .25, DARK); dark.add(rod(.012, .1, -.19, .3, s * .17, 'y', 8), ...STEEL); dark.add(ring(.02, .006, 0, 0, 0, 14).rotateX(Math.PI / 2).translate(-.19, .275, s * .17), ...GOLD); }
  for (const s of [-1, 1]) for (const y of [.048]) dark.at(new THREE.Matrix4().makeRotationY(Math.PI / 2).setPosition(.1905, y, s * .215), k => k.screw(0, 0, 0, .009));
  dark.add(new THREE.PlaneGeometry(.29, .42).rotateX(-Math.PI / 2).translate(-.035, .034, 0), '#0a0812', { m: 0, r: .9 });
  const flap = new Kit(), teeth = new Kit(); flap.box(.27, .016, .185, 0, 0, .1, W); flap.box(.2, .012, .1, 0, .012, .085, W); // Klappe ab Scharnier nach innen (+z)
  for (let i = 0; i < 6; i++) teeth.add(new THREE.ConeGeometry(.021, .05, 4).rotateX(Math.PI / 2).rotateZ(Math.PI / 4).scale(1, .5, 1).translate(-.112 + i * .045, 0, .212), '#fff4d6', { m: 0, r: .35 });
  return [body, dark, flap, teeth].map(k => k.build());
}
export class Bots {
  constructor(root, bins, time, kit) {
    const [gb, gd, gf, gt] = botGeo(); this.ink = [];
    this.list = bins.map((b, i) => {
      const g = new THREE.Group(), mat = kitMat(time, 1, '#222'), put = (geo, m, p = g) => { const x = new THREE.Mesh(geo, m); x.castShadow = x.receiveShadow = true; p.add(x); this.ink.push(inked(x, .007)); return x; }; g.position.set(b.x, .9, b.z); root.add(g); put(gb, mat); put(gd, kit);
      const flaps = [-1, 1].map(s => { const f = new THREE.Group(); f.position.set(-.035, .254, s * .205); f.scale.z = -s; g.add(f); put(gf, mat, f).material = this.side ||= mat; f.children[0].material = mat; put(gt, kit, f); return f; });
      const c = document.createElement('canvas'); c.width = 512; c.height = 224; const T = new THREE.CanvasTexture(c); T.colorSpace = THREE.SRGBColorSpace; T.anisotropy = 8; const face = new THREE.Mesh(new THREE.PlaneGeometry(.45, .19), new THREE.MeshBasicMaterial({ map: T, color: new THREE.Color(.92, .92, .92) })); face.matrixAutoUpdate = false; face.matrix.makeBasis(V(0, 0, -1), V(-.515, .857, 0), V(.857, .515, 0)).setPosition(.153, .1625, 0); g.add(face);
      const maw = new THREE.Mesh(new THREE.CircleGeometry(.13, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false })); maw.position.set(-.035, .04, 0); g.add(maw); const tips = [-1, 1].map(s => { const q = new THREE.Mesh(this.tipG ||= new THREE.SphereGeometry(.021, 12, 10), new THREE.MeshBasicMaterial()); q.position.set(-.19, .365, s * .17); g.add(q); return q; });
      return { i, b, g, mat, flaps, c, T, maw, tips, name: '', col: new THREE.Color('#888'), open: .1, near: 0, mood: '', moodT: 0, sq: 0, sqv: 0, eat: [], blink: 1 + Math.random() * 4, ex: 0, ey: 0, key: '' };
    });
    // Leitbahnen auf der Matte laufen auf die Mäuler zu
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128; const x = cv.getContext('2d'); x.lineWidth = 26; x.lineJoin = 'miter'; x.strokeStyle = '#fff'; x.beginPath(); x.moveTo(20, 104); x.lineTo(128, 40); x.lineTo(236, 104); x.stroke(); this.lane = new THREE.CanvasTexture(cv); this.lane.wrapT = THREE.RepeatWrapping; this.lane.repeat.set(1, 3);
    for (const q of this.list) { const m = q.arrows = new THREE.Mesh(new THREE.PlaneGeometry(.26, .3), new THREE.MeshBasicMaterial({ map: this.lane, alphaMap: this.lane, transparent: true, opacity: .3, depthWrite: false })); m.matrixAutoUpdate = false; m.matrix.makeBasis(V(0, 0, -1), V(-1, 0, 0), V(0, 1, 0)).setPosition(.7, .9035, q.b.z); root.add(m); }
  }
  names(names, cols) { this.list.forEach((q, i) => { q.name = names[i]; q.hex = cols[i]; q.col.set(cols[i]); q.mat.color.set(cols[i]).multiplyScalar(.62); q.arrows.material.color.set(cols[i]); q.key = ''; }); }
  feed(i, ok, fn) { this.list[i].eat.push({ t: .2, ok, fn }); }
  update(dt, t, look, toon) {
    this.lane.offset.y = -t * .55 % 1; for (const i of this.ink) i.visible = toon > .4;
    for (const q of this.list) {
      for (const e of q.eat) if ((e.t -= dt) <= 0 && !e.done) { e.done = 1; q.mood = e.ok ? 'yum' : 'bad'; q.moodT = e.ok ? .75 : 1.1; q.sqv = e.ok ? -5.5 : 4; q.snap = e.ok ? .22 : 0; e.fn?.(); } q.eat = q.eat.filter(e => !e.done);
      if ((q.moodT -= dt) <= 0) q.mood = ''; if ((q.snap = (q.snap || 0) - dt) < 0) q.snap = 0; if ((q.blink -= dt) < -.13) q.blink = 1.5 + Math.random() * 4;
      const want = q.snap ? 0 : q.eat.length || q.near ? 1 : q.mood === 'yum' ? .25 + .25 * Math.sin(t * 34) : q.mood === 'bad' ? .8 : .1; q.open += (want - q.open) * Math.min(1, dt * (q.snap ? 40 : 16)); q.flaps.forEach((f, s) => { f.rotation.x = (s ? 1 : -1) * q.open * 1.75; });
      q.sqv += (-q.sq * 190 - q.sqv * 13) * dt; q.sq += q.sqv * dt; const s = 1 + clamp(q.sq, -.3, .3) + (q.near ? .05 : 0), w = 1 - clamp(q.sq, -.3, .3) * .4; q.g.scale.set(w, s, w); q.g.rotation.x = q.mood === 'bad' ? Math.sin(t * 40) * .05 * q.moodT : q.near ? Math.sin(t * 11) * .02 : 0;
      const dz = look.z - q.b.z, dx = look.x - q.b.x - .2, l = Math.hypot(dx, dz, .25); q.ex += (-dz / l - q.ex) * Math.min(1, dt * 12); q.ey += (dx / l - q.ey) * Math.min(1, dt * 12);
      const p = .7 + .3 * Math.sin(t * 3 + q.i * 1.7); q.maw.material.color.copy(q.col).multiplyScalar(.25 + q.open * (.8 + .3 * p)); for (const m of q.tips) { if (q.mood === 'bad') m.material.color.set(t % .2 < .1 ? '#ff2040' : '#400'); else m.material.color.copy(q.col).multiplyScalar(q.near || q.mood ? 1.5 : .5 + .5 * p); } q.arrows.material.opacity = q.near ? .85 : .16 + .2 * toon; this.face(q);
    }
  }
  face(q) {
    const m = q.mood || (q.near || q.eat.length ? 'want' : q.blink < 0 ? 'blink' : ''), a = Math.round(q.ex * 9), b = Math.round(q.ey * 7), key = m + a + '|' + b; if (key === q.key) return; q.key = key; const x = q.c.getContext('2d'), c = m === 'bad' ? '#ff4060' : q.hex; x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#07060f'; x.fillRect(0, 0, 512, 224); x.fillStyle = c; x.globalAlpha = .14; for (let y = 0; y < 224; y += 8) x.fillRect(0, y, 512, 3); x.globalAlpha = 1; x.strokeStyle = c; x.lineWidth = 9; x.strokeRect(8, 8, 496, 208);
    x.font = font(92); x.textAlign = 'center'; x.fillText(q.name, 256, 200, 440); x.lineCap = 'round'; x.lineJoin = 'round'; x.lineWidth = 15;
    const eye = (X, w, h, sh) => { const Y = 72; x.fillStyle = x.strokeStyle = c; if (m === 'yum') { x.beginPath(); x.moveTo(X - w, Y + 16); x.lineTo(X, Y - 20); x.lineTo(X + w, Y + 16); x.stroke(); return; } if (m === 'bad') { x.beginPath(); x.moveTo(X - 28, Y - 28); x.lineTo(X + 28, Y + 28); x.moveTo(X + 28, Y - 28); x.lineTo(X - 28, Y + 28); x.stroke(); return; } if (m === 'blink') { x.fillRect(X - w, Y - 5, w * 2, 11); return; }
      const k = m === 'want' ? 1.16 : 1; w *= k; h *= k; x.fillStyle = '#fff'; x.beginPath(); if (sh === 'q') x.roundRect(X - w, Y - h, w * 2, h * 2, 10); else x.ellipse(X, Y, w, h, 0, 0, 7); x.fill(); x.lineWidth = 9; x.stroke(); x.save(); x.clip(); x.fillStyle = c; x.beginPath(); x.arc(X + a / 9 * w * .5, Y + b / 7 * h * .5, h * .62, 0, 7); x.fill(); x.fillStyle = '#07060f'; x.beginPath(); x.arc(X + a / 9 * w * .58, Y + b / 7 * h * .58, h * .36, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(X + a / 9 * w * .5 + 8, Y + b / 7 * h * .5 - 9, 6, 0, 7); x.fill(); x.restore(); x.lineWidth = 15; };
    if (q.i === 2) eye(256, 66, 42, 'o'); else if (q.i === 3) { eye(150, 44, 42, 'o'); eye(352, 32, 30, 'q'); if (!m) { x.fillStyle = '#07060f'; x.fillRect(90, 18, 330, 26); x.fillStyle = c; x.fillRect(96, 38, 110, 11); x.fillRect(312, 42, 80, 11); } } else for (const X of [150, 362]) eye(X, 44, 40, q.i ? 'q' : 'o'); q.T.needsUpdate = true;
  }
}
// ---------- Matte ----------
export function matTex(cols) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 2048; const x = c.getContext('2d'); x.setTransform(0, -1, 1, 0, 0, 2048); const w = 2048, h = 512, g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2b1650'); g.addColorStop(1, '#0d0b1c'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  cols.forEach((k, i) => { const X = (1.05 + .84 - i * .56) / 2.1 * w; x.fillStyle = k; x.globalAlpha = .2; x.beginPath(); x.moveTo(X - 215, 0); x.lineTo(X + 215, 0); x.lineTo(X + 150, 372); x.lineTo(X - 150, 372); x.fill(); x.globalAlpha = .85; x.lineWidth = 7; x.strokeStyle = k; x.beginPath(); x.moveTo(X - 215, 0); x.lineTo(X - 150, 372); x.lineTo(X + 150, 372); x.lineTo(X + 215, 0); x.stroke(); x.globalAlpha = .5; for (let r = 0; r < 9; r++) for (let q = 0; q < 24; q++) { x.beginPath(); x.arc(X - 200 + q * 17.4 + (r % 2) * 8.7, 10 + r * 15, 6.2 - r * .66, 0, 7); x.fill(); } }); x.globalAlpha = 1;
  x.save(); x.beginPath(); x.rect(0, 432, w, 80); x.clip(); x.fillStyle = '#c99a12'; x.fillRect(0, 432, w, 80); x.fillStyle = '#0b0914'; for (let i = -2; i < 40; i++) { x.beginPath(); x.moveTo(i * 60, 512); x.lineTo(i * 60 + 30, 512); x.lineTo(i * 60 + 70, 432); x.lineTo(i * 60 + 40, 432); x.fill(); } x.fillRect(560, 424, 928, 96); x.restore(); x.fillStyle = '#ffd92e'; x.font = font(58); x.textAlign = 'center'; x.fillText('SORT-O-MAT 3000  ·  FÜTTERN ERLAUBT', 1024, 492, 890); x.fillStyle = '#ff2f6d'; x.fillRect(0, 420, w, 8);
  x.strokeStyle = '#ffffff30'; x.lineWidth = 3; for (let i = 0; i < 60; i++) { const a = Math.random() * w, b = Math.random() * 420, d = Math.random() * 6.3, l = 12 + Math.random() * 50; x.beginPath(); x.moveTo(a, b); x.lineTo(a + Math.cos(d) * l, b + Math.sin(d) * l); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t;
}
// ---------- Cyberhand: Finger zeigen nach -x, Ursprung ist der Greifpunkt ----------
export function makeHand(kit, P = {}) { // P: Farben aus der Werkstatt
  const g = new THREE.Group(), CH = P.CH || ['#c9cede', { m: .3, r: .52 }], YE = P.YE || ['#ffd92e', { m: .1, r: .4 }], PI = P.PI || ['#ff2f6d', { m: .15, r: .38 }], GL = P.G || ['#12dfff', '#ff2f6d'], put = (k, p = g) => { const m = new THREE.Mesh(k.build(), kit); m.castShadow = true; m.userData.hp = 1; p.add(m); inked(m, .005).visible = true; return m; };
  const k = new Kit(); k.box(.13, .05, .145, .165, .055, 0, CH); k.box(.085, .02, .1, .165, .087, 0, PI); k.glow(ring(.026, .006, 0, 0, 0, 24).rotateX(Math.PI / 2).translate(.165, .1, 0), GL[0], 1.5); k.glow(new THREE.CylinderGeometry(.013, .013, .006, 16).translate(.165, .1, 0), '#ffd92e', 1.3);
  k.add(rod(.036, .06, .25, .055, 0, 'x', 14), ...DARK); k.add(rod(.044, 1.1, .82, .058, 0, 'x', 16, .05), ...CH); k.add(rod(.05, .045, .295, .056, 0, 'x', 16), ...YE); for (const [x, c] of [[.35, GL[0]], [.56, GL[1]], [.8, GL[0]]]) k.glow(rod(.053, .012, x, .058, 0, 'x', 18), c, 1.1); for (let i = 0; i < 3; i++) k.box(.13, .014, .03, .455 + i * .225, .106, 0, PI); for (const s of [-1, 1]) k.add(rod(.007, .14, .3, .086, s * .036, 'x', 8), ...STEEL); put(k);
  const fing = (z, len, r) => { const a = new THREE.Group(), b = new THREE.Group(); a.position.set(.105, .06, z); b.position.set(-len, 0, 0); g.add(a); a.add(b); const q = new Kit(); q.add(new THREE.SphereGeometry(r * 1.15, 14, 10), ...YE); q.box(len * .86, r * 1.7, r * 1.75, -len * .52, 0, 0, CH); put(q, a); const e = new Kit(); e.add(new THREE.SphereGeometry(r * 1.02, 14, 10), ...DARK); e.box(len * .72, r * 1.55, r * 1.6, -len * .42, 0, 0, CH); e.add(new THREE.SphereGeometry(r * .82, 14, 10).translate(-len * .8, 0, 0), ...PI); put(e, b); return [a, b]; };
  g.userData.f = [fing(-.055, .062, .019), fing(0, .07, .02), fing(.055, .062, .019)]; const th = fing(.085, .055, .02); th[0].position.x = .19; g.userData.th = th; g.scale.setScalar(1.25); g.visible = false; return g;
}
export function dress(h, kit, P) { // neue Farben für eine Hand, die schon auf der Bühne steht
  if (!h) return; const list = o => { const L = []; o.traverse(m => { if (m.isMesh && (m.userData.hp || m.userData.ink && m.parent.userData.hp)) L.push(m); }); return L; }, a = list(h), b = list(makeHand(kit, P)); a.forEach((m, i) => { m.geometry = b[i].geometry; });
}
export const curl = (h, c, sp) => { h.userData.f.forEach(([a, b], i) => { a.rotation.set(0, (i - 1) * -.16 * (1 - c) * sp, .12 + c * .62); b.rotation.z = .15 + c * 1.05; }); const [a, b] = h.userData.th; a.rotation.set(0, .85 - c * .75, .2 + c * .45); b.rotation.z = c * .5; };

// ---------- Kiste ----------
function makeCrate(kit) {
  const g = new THREE.Group(), Bd = ['#5b3aa0', { m: .3, r: .5 }], Tr = ['#ffd92e', { m: .1, r: .45 }], w = .4, h = .26, d = .4, P = []; const pan = (nx, ny, nz) => { const k = new Kit(), L = nx ? d : w, H = ny ? d : h; k.box(L, H, .022, 0, 0, 0, Bd); for (const s of [-1, 1]) { k.box(L, .036, .032, 0, s * (H / 2 - .018), .002, Tr); k.box(.036, H, .032, s * (L / 2 - .018), 0, .002, Tr); for (const t of [-1, 1]) k.screw(s * (L / 2 - .018), t * (H / 2 - .018), .018, .009); } if (ny > 0) { k.box(.18, .1, .01, 0, 0, .012, BLACK); for (const s of [-1, 1]) k.box(.045, d - .08, .02, s * .13, 0, .006, ['#ff2f6d', { m: .1, r: .4 }]); k.glow(new THREE.BoxGeometry(.03, .06, .004).rotateZ(.5).translate(-.02, 0, .019), '#12dfff', 1.4); k.glow(new THREE.BoxGeometry(.03, .06, .004).rotateZ(-.5).translate(.02, 0, .019), '#12dfff', 1.4); } else k.box(L * .5, .012, .012, 0, 0, .012, DARK);
    const m = new THREE.Mesh(k.build(), kit); m.castShadow = m.receiveShadow = true; m.position.set(nx * w / 2, h / 2 + ny * h / 2, nz * d / 2); m.lookAt(m.position.clone().add(V(nx, ny, nz))); if (ny > 0) m.rotation.set(-Math.PI / 2, 0, Math.PI / 2); m.userData = { p: m.position.clone(), r: m.quaternion.clone(), n: V(nx, ny, nz) }; inked(m, .006).visible = true; g.add(m); P.push(m); };
  for (const n of [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0]]) pan(...n); const l = new THREE.Mesh(new THREE.BoxGeometry(w * .93, h * .96, d * .93).translate(0, h / 2, 0), new THREE.MeshBasicMaterial({ color: '#fff' })); g.add(l); g.userData = { P, l }; g.visible = false; return g;
}
const reset = c => { for (const m of c.userData.P) { m.position.copy(m.userData.p); m.quaternion.copy(m.userData.r); m.scale.setScalar(1); } c.userData.l.visible = true; c.userData.boom = 0; };

const YUM = ['HAPS!', 'MAMPF!', 'ZACK!', 'SCHLUCK!', 'LECKER!', 'KNUSPER!'], HOT = ['HEISS!', 'IRRE!', 'WAHNSINN!', 'CYBERKRASS!'], BAH = ['BÄH!', 'PFUI!', 'IGITT!'], HIT = ['KRACH!', 'WUMMS!', 'KNACK!'];
// Comicwort am Bildschirmpunkt s
export function comic(s, a, b = '', cls = '', slot = 'x') { const pw = document.getElementById('pows'); pw.querySelector(`[data-s="${slot}"]`)?.remove(); const e = document.createElement('div'); e.className = 'pow ' + cls; e.dataset.s = slot; e.style.left = clamp(s.x, 120, innerWidth - 120) + 'px'; e.style.top = clamp(s.y, 90, innerHeight - 90) + 'px'; e.style.setProperty('--r', (Math.random() * 16 - 8) + 'deg'); e.innerHTML = `<b>${a}</b>${b ? `<i>${b}</i>` : ''}`; pw.append(e); setTimeout(() => e.remove(), 950); }
export const rankCard = (rank, title, sub) => `<div class="rank r${rank}"><small>Rang</small><b>${rank}</b><strong>${title}</strong><span>${sub}</span></div>`;
export class SortGame {
  // h: sound(name, n), money(v), item(k), save(), shake(v), hot()
  constructor(world, game, ui, h) { Object.assign(this, { world, game, ui, h, on: false, k: 0, held: null, hover: null, cur: { x: 0, y: 0 }, pos: V(.8, 1.1, 3.6), vel: V(0, 0, 0), grip: 0, dip: 0, heat: 0, end: null }); this.hand = makeHand(world.kitOn, LOOKS.hand.L[game.lookNow('hand')]); this.crate = makeCrate(world.kitOn); this.crate.position.set(.74, .9, 3.6); world.scene.add(this.hand, this.crate); this.el = document.getElementById('sort'); this.pw = document.getElementById('pows'); }
  practice(game, back) { this.leave(true); this.own = this.game; this.game = this.world.sortG = game; this.box = back; game.on('sort', () => this.world.syncSort()); this.world.syncSort(); game.startSort('shards'); this.enter(); }
  enter() { if (this.on || !this.game.s.sort) return; this.on = true; this.end = null; this.held = this.hover = null; this.cur = { x: innerWidth / 2, y: innerHeight * .66 }; this.heat = 0; this.from = null; document.body.classList.add('sorting'); this.world.wayP = null; this.h.sound('zoom'); this.hud(); }
  leave(force) { if (!this.on) return; if (this.held != null) this.drop(true); this.on = false; this.end = null; this.hover = null; document.body.classList.remove('sorting'); this.pw.textContent = ''; this.el.className = ''; for (const q of this.world.bots.list) q.near = 0; this.h.sound('zoom', -1); this.h.save(); const b = this.box; if (b) { this.box = null; this.game = this.own; this.world.sortG = null; this.world.syncSort(); if (!force) b(); } }
  move(dx, dy) { this.cur.x = clamp(this.cur.x + dx, 0, innerWidth); this.cur.y = clamp(this.cur.y + dy, 0, innerHeight); }
  // Bildschirmpunkt auf eine Höhe über dem Tisch
  ray(y) { const c = this.world.cam, d = V(this.cur.x / innerWidth * 2 - 1, 1 - this.cur.y / innerHeight * 2, .5).unproject(c).sub(c.position); return c.position.clone().addScaledVector(d, (y - c.position.y) / d.y); }
  screen(p) { const q = p.clone().project(this.world.cam); return { x: (q.x + 1) / 2 * innerWidth, y: (1 - q.y) / 2 * innerHeight }; }
  item(id) { return this.game.s.sort?.items.find(i => i.id === id); }
  binAt(p) { if (p.x > .5) return -1; return this.world.bots.list.findIndex(q => Math.abs(p.z - q.b.z) < .28); }
  press() {
    if (this.k < .85) return; if (this.end) { if (this.end.t > .6) this.leave(); return; } const S = this.game.s.sort; if (!S) return; this.down = performance.now();
    if (S.box > 0) { if (this.ray(1.1).sub(V(.74, 1.1, 3.6)).length() > .38) return; this.dip = 1; const n = this.game.crack(); this.h.sound('smash', 3 - n); this.h.shake(n ? .12 : .3); this.jolt = 1; this.world.burst(V(.74, 1.15, 3.6), '#ffd92e', n ? 14 : 60, n ? .9 : 1.7); this.pow(V(.6 + Math.random() * .1, 1.2, 3.6 + (Math.random() - .5) * .5), n ? HIT[3 - n - 1] : 'KAWUMM!', '', n ? '' : 'xl'); if (!n) { this.crate.userData.boom = .001; this.crate.userData.l.visible = false; this.world.syncSort(this.crate.position); } this.hud(); return; }
    if (this.held != null) return this.release(true); if (this.hover != null) { this.held = this.world.heldSort = this.hover; this.at0 = { ...this.cur }; this.vel.set(0, 0, 0); this.h.sound('grab'); this.world.sortM.get(this.held).userData.toss = null; this.hud(); } else this.dip = .6;
  }
  release(force) { // kurz angetippt bleibt das Teil in der Hand, der nächste Klick legt es ab
    if (this.held == null) return; if (!force && performance.now() - this.down < 230 && Math.hypot(this.cur.x - this.at0.x, this.cur.y - this.at0.y) < 14) return; this.drop();
  }
  drop(back) {
    const id = this.held, it = this.item(id), p = this.pos, v = this.vel; this.held = this.world.heldSort = null; if (!it) return; let b = back ? -1 : this.binAt(p), thrown = false;
    if (b < 0 && !back && v.x < -.9) { const t = (.3 - p.x) / v.x, z = p.z + v.z * t; if (t < .5) { const q = this.world.bots.list.map(q => [Math.abs(z - q.b.z), q.i]).sort((a, c) => a[0] - c[0])[0]; if (q[0] < .32) { b = q[1]; thrown = true; } } }
    if (b >= 0) return this.feed(it, b, thrown); const k = Math.min(1, v.length() / 3) * .2; it.x = clamp(p.x + v.x * k - HOME.x, -.04, .27); it.z = clamp(p.z + v.z * k - HOME.z, -.93, .93); this.toss(id, .06, .25); this.h.sound('place2');
  }
  toss(id, h, d, from) { const m = this.world.sortM.get(id); if (m) m.userData.toss = { from: from || m.position.clone(), t: 0, d, h }; }
  feed(it, b, thrown) {
    const S = this.game.s.sort, q = this.world.bots.list[b], top = V(q.b.x, 1.2, q.b.z), m = this.world.flyTo(it.id, b), r = this.game.sortInto(it.id, b, S.time || 0); if (!r) return; if (thrown) this.h.sound('whoosh'); if (m) m.userData.fly.keep = !r.ok;
    if (!r.ok) { if (!r.frei) this.heat = 0; this.world.bots.feed(b, false, () => { this.h.sound('spit'); this.h.shake(.15); this.world.grade.uniforms.hit.value = .6; this.pow(top, r.frei ? 'HOPPLA!' : pick(BAH), r.frei ? 'Ruhige Finger: zählt nicht' : 'Falsche Kiste', 'bad', b); it.x = Math.random() * .2; it.z = clamp(q.b.z - HOME.z + (Math.random() - .5) * .5, -.85, .85); if (m) { m.userData.fly = null; this.toss(it.id, .45, .5, V(q.b.x, 1.1, q.b.z)); } this.hud(); }); return; }
    this.heat = Math.min(1, this.heat + (thrown ? .24 : .17)); const c = r.combo; this.world.bots.feed(b, true, () => { this.h.sound('chomp', c); this.world.burst(top, q.hex, 12 + c * 2, .8 + this.heat * .6); if (r.lucky) { this.h.sound('jackpot'); this.world.burst(top, '#ffd92e', 60, 1.6); } this.pow(top, r.lucky ? 'JACKPOT!' : c >= 5 && c % 2 ? HOT[Math.min(3, (c - 5) >> 1)] : thrown ? 'TREFFER!' : pick(YUM), r.item ? this.h.item(r.item) + (r.v ? ' ' + this.h.money(r.v) : '') : this.h.money(r.v), r.lucky ? 'gold' : c >= 5 ? 'hot' : '', b); this.hud(); if (r.done) this.finish(r.done); }); this.h.hot();
  }
  finish(d) { this.end = { t: 0, ...d }; this.h.sound(d.rank === 'S' ? 'jackpot' : 'cash'); this.h.shake(.2); this.h.save(); const T = { S: 'Fehlerfrei und blitzschnell', A: 'Alles richtig sortiert', B: 'Fast sauber', C: 'Tisch ist leer' }[d.rank]; this.el.innerHTML = rankCard(d.rank, T, this.box ? 'Zum Üben, dein Spielstand bleibt gleich' : d.bonus ? 'Bonus ' + this.h.money(d.bonus) : d.rank === 'B' ? 'Ohne Fehler gibt es einen Bonus' : 'Weiter so'); this.el.className = 'fin'; this.pw.textContent = ''; }
  pow(p, a, b, cls, slot) { comic(this.screen(p), a, b, cls, slot); }
  hud() {
    if (!this.on || this.end) return; const S = this.game.s.sort; if (!S) return; const n = S.n || S.items.length, par = this.game.sortPar(S), f = Math.max(0, 1 - (S.time || 0) / par), done = n - S.items.length; this.el.className = S.box > 0 ? 'box' : S.combo >= 5 ? 'hot' : '';
    this.el.innerHTML = S.box > 0 ? `<h3>Kiste aufbrechen</h3><p>Drauf hauen! Noch ${S.box} ${S.box > 1 ? 'Schläge' : 'Schlag'}.</p>` : `<div class="ser"><b>${S.combo}</b><span>Serie</span></div><div class="pips">${Array.from({ length: n }, (_, i) => `<i class="${i < done ? 'on' : ''}"></i>`).join('')}</div><div class="rk"><span>${S.miss ? `${S.miss} Fehler` : f > 0 ? 'Rang S möglich' : 'Rang A möglich'}</span><i><u style="width:${S.miss ? 0 : f * 100}%"></u></i></div>`;
  }
  hint(k) { const S = this.game.s.sort; return this.end ? k('Klick', 'Weiter') : S?.box > 0 ? k('Klick', 'Zuschlagen') + k('Rechtsklick', 'Zurück') : k('Ziehen', 'ins passende Maul') + k('Schwung', 'Werfen') + k('Rechtsklick', 'Zurück'); }
  // Nach der Spielerkamera aufrufen: mischt die Sicht von oben hinein
  update(dt, t, pl, fov0) {
    const w = this.world, S = this.game.s.sort, cam = w.cam; this.k = clamp(this.k + (this.on ? dt : -dt) / .5, 0, 1); const s = this.k * this.k * (3 - 2 * this.k); w.toon = s; w.heat = this.on ? this.heat : 0; const C = this.crate, cd = C.userData; if (S?.box > 0 && !C.visible) { reset(C); C.visible = true; C.position.y = 1.7; cd.v = 0; }
    if (C.visible) { if (cd.boom) { cd.boom += dt; for (const m of cd.P) { const n = m.userData.n; m.position.addScaledVector(n, dt * 2.6); m.position.y += dt * (1.4 - cd.boom * 5); m.rotation.x += dt * 7; m.rotation.z += dt * 5; m.scale.setScalar(Math.max(.001, 1 - cd.boom / .65)); } if (cd.boom > .65) C.visible = false; } else if (!(S?.box > 0)) C.visible = false; else { if (C.position.y > .9) { cd.v = (cd.v || 0) + dt * 9; C.position.y = Math.max(.9, C.position.y - cd.v * dt); if (C.position.y === .9) { this.jolt = .8; w.burst(V(.74, .95, 3.6), '#b9a4ff', 18, .8); this.h.sound('place'); } } this.jolt = Math.max(0, (this.jolt || 0) - dt * 3.2); const j = this.jolt, br = 3 - S.box; C.scale.set(1 + j * .14, 1 - j * .28, 1 + j * .14); C.rotation.y = Math.sin(t * 45) * j * .08 + br * .07; cd.P.forEach((m, i) => { m.position.copy(m.userData.p).addScaledVector(m.userData.n, br * .017 + (i === 4 ? br * .012 : 0)); }); cd.l.material.color.setHSL(.13 + .08 * Math.sin(t * 5), 1, .55 + .1 * br); } }
    if (this.k > 0) { const a = Math.max(1.2, cam.aspect), pit = -1.16, D = 1.64, to = V(.5 + Math.cos(-pit) * D, .98 + Math.sin(-pit) * D, 3.6), fv = 2 * Math.atan(1.24 / D / a) * 180 / Math.PI; let dy = Math.PI / 2 - cam.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); cam.position.lerp(to, s); cam.rotation.set(cam.rotation.x + (pit - cam.rotation.x) * s, cam.rotation.y + dy * s, cam.rotation.z + Math.sin(this.k * Math.PI) * .12); cam.fov = fov0 + (fv - fov0) * s; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); if (this.k < 1 && !this.on && this.k < dt) { cam.fov = fov0; cam.updateProjectionMatrix(); } }
    this.hand.visible = this.k > .3; const L = w.bots.list; if (!this.on) { for (const q of L) q.near = 0; w.hoverSort = null; w.eye = cam.position; return; } if (!S && !this.end && !L.some(q => q.eat.length)) return this.leave();
    this.heat = Math.max(0, this.heat - dt * .05); if (this.end && (this.end.t += dt) > 3.4) return this.leave(); if (S && !S.box && !this.end && this.k === 1) { S.time = (S.time || 0) + dt; if ((this.ht = (this.ht || 0) - dt) < 0) { this.ht = .2; this.hud(); } }
    // Teil unter der Hand
    this.hover = null; if (S && !S.box && this.held == null) { let best = Math.max(34, innerWidth * .035); for (const it of S.items) { const m = w.sortM.get(it.id); if (!m || m.userData.fly) continue; const q = this.screen(m.position), d = Math.hypot(q.x - this.cur.x, q.y - this.cur.y); if (d < best) { best = d; this.hover = it.id; } } } if (this.hover !== w.hoverSort && this.hover != null) this.h.sound('hover'); w.hoverSort = this.hover;
    const high = this.held != null || this.ray(HOLD_Y).x < .52, P = this.ray(high ? HOLD_Y : S?.box > 0 ? 1.24 : .97), o = this.pos.clone(); P.x = clamp(P.x, .1, 1.15); P.z = clamp(P.z, 2.35, 4.85); this.pos.lerp(P, 1 - Math.exp(-dt * 32)); if (dt > 0) this.vel.lerp(this.pos.clone().sub(o).divideScalar(dt), 1 - Math.exp(-dt * 20)); w.heldPos.copy(this.pos); w.heldPos.y -= .02; w.heldPos.x -= .05; w.eye = this.pos;
    const over = this.held != null ? this.binAt(this.pos) : -1; L.forEach((q, i) => { if (i === over && !q.near) this.h.sound('hover'); q.near = i === over; });
    this.dip = Math.max(0, this.dip - dt * 5); this.grip += ((this.held != null ? .8 : S?.box > 0 ? 1.25 : this.end ? 0 : this.hover != null ? .3 : .08) - this.grip) * Math.min(1, dt * 22); const H = this.hand; H.position.copy(this.pos); H.position.y += .015 - Math.sin(this.dip * Math.PI) * .13; H.position.x += S?.box > 0 ? -.02 : 0; H.rotation.set(clamp(this.vel.z * .09, -.35, .35), Math.atan2(this.pos.z - 3.35, 1.5) * .8, clamp(-this.vel.x * .05, -.25, .25) + (this.end ? Math.sin(t * 9) * .12 : 0)); curl(H, this.grip, 1);
    if (this.heat > .55 && Math.random() < dt * 16) w.burst(V(this.pos.x + .1, this.pos.y, this.pos.z), this.heat > .8 ? '#ff2f6d' : '#ffd92e', 1, .4);
  }
}

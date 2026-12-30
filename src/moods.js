// Statusgesichter: Jeder Server trägt ein kleines Display mit Gesicht. Es zeigt auf einen Blick, wie es ihm geht, und schaut dir nach.
import * as THREE from 'three';
export const LCD = { x: .0205, y: .2135, w: .062, h: .038 }; // Lage in der Front, die Fassung baut gear.js
const CW = 256, CH = 156, COLS = 4, ROWS = 3, MAX = 500;
const LOOKS = { aus: 0, schlaf: 1, froh: 2, blinzel: 3, stolz: 4, cool: 5, heiss: 6, virus: 7, kaputt: 8, wow: 9, liebe: 10, eifrig: 11 };
const TINT = { schlaf: '#8a9ad0', heiss: '#ff9a3a', virus: '#ff5af0', kaputt: '#ff4a5e', liebe: '#ff7ab8', cool: '#ffd92e', stolz: '#ffd92e' };

function sheet() {
  const c = document.createElement('canvas'); c.width = CW * COLS; c.height = CH * ROWS; const x = c.getContext('2d'); x.fillStyle = '#07060f'; x.fillRect(0, 0, c.width, c.height); x.lineCap = x.lineJoin = 'round';
  const line = (w, ...p) => { x.lineWidth = w; x.beginPath(); p.forEach(q => x.lineTo(...q)); x.stroke(); }, arc = (a, b, r, s, e, w = 13) => { x.lineWidth = w; x.beginPath(); x.arc(a, b, r, s, e); x.stroke(); }, pill = (a, b, w, h) => { x.beginPath(); x.roundRect(a - w / 2, b - h / 2, w, h, Math.min(w, h) / 2); x.fill(); };
  const both = f => { f(82, 66); f(174, 66); }, heart = (a, b, s) => { x.beginPath(); x.moveTo(a, b + s); x.bezierCurveTo(a - s * 1.7, b - s * .1, a - s * .9, b - s * 1.25, a, b - s * .35); x.bezierCurveTo(a + s * .9, b - s * 1.25, a + s * 1.7, b - s * .1, a, b + s); x.fill(); };
  const draw = {
    schlaf() { both((a, b) => arc(a, b - 4, 19, .35, Math.PI - .35, 11)); pill(128, 112, 20, 13); x.font = '700 30px "Chakra Petch", sans-serif'; x.fillText('z', 208, 48); x.font = '700 21px "Chakra Petch", sans-serif'; x.fillText('z', 229, 31); },
    froh() { both((a, b) => pill(a, b, 33, 48)); arc(128, 98, 20, .3, Math.PI - .3, 11); },
    blinzel() { both((a, b) => line(12, [a - 19, b + 2], [a + 19, b + 2])); arc(128, 98, 20, .3, Math.PI - .3, 11); },
    stolz() { both((a, b) => line(14, [a - 21, b + 14], [a, b - 13], [a + 21, b + 14])); x.beginPath(); x.arc(128, 96, 27, 0, Math.PI); x.fill(); },
    cool() { x.beginPath(); x.roundRect(48, 44, 72, 42, [6, 6, 20, 20]); x.roundRect(136, 44, 72, 42, [6, 6, 20, 20]); x.fill(); line(11, [36, 47], [220, 47]); x.save(); x.strokeStyle = '#07060f'; line(6, [62, 74], [84, 52]); line(6, [150, 74], [172, 52]); x.restore(); line(11, [108, 116], [136, 118], [156, 106]); },
    heiss() { both((a, b) => { line(11, [a - 18, b - 11], [a + 17, b], [a - 18, b + 11]); }); x.save(); x.translate(256, 0); x.restore(); arc(128, 114, 14, 0, Math.PI * 2, 10); for (const [a, b, s] of [[222, 42, 11], [234, 80, 8], [30, 54, 9]]) { x.beginPath(); x.moveTo(a, b - s * 1.8); x.quadraticCurveTo(a + s * 1.5, b + s * .7, a, b + s); x.quadraticCurveTo(a - s * 1.5, b + s * .7, a, b - s * 1.8); x.fill(); } },
    virus() { both((a, b) => { line(12, [a - 17, b - 17], [a + 17, b + 17]); line(12, [a + 17, b - 17], [a - 17, b + 17]); }); x.lineWidth = 10; x.beginPath(); for (let i = 0; i <= 40; i++) x.lineTo(88 + i * 2, 114 + Math.sin(i * .63) * 8); x.stroke(); },
    kaputt() { line(13, [62, 48], [98, 66], [62, 84]); line(13, [194, 48], [158, 66], [194, 84]); arc(128, 126, 20, Math.PI + .3, -.3, 11); },
    wow() { both((a, b) => arc(a, b, 23, 0, Math.PI * 2, 12)); both((a, b) => pill(a, b, 14, 14)); pill(128, 116, 24, 30); },
    liebe() { both((a, b) => heart(a, b, 23)); arc(128, 98, 22, .2, Math.PI - .2, 11); },
    eifrig() { both((a, b) => { pill(a, b + 5, 33, 40); x.save(); x.fillStyle = '#07060f'; x.fillRect(a - 30, b - 24, 60, 22); x.restore(); line(10, [a - 21, b - 5], [a + 21, b - 5]); }); line(11, [108, 112], [148, 112]); },
  };
  for (const [k, i] of Object.entries(LOOKS)) { if (!draw[k]) continue; x.save(); x.translate(i % COLS * CW, Math.floor(i / COLS) * CH); x.fillStyle = x.strokeStyle = '#fff'; draw[k](); x.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// Dasselbe Gesicht für Einzelgänger wie die Mitbewohner
let SHEET = null; const sheetOf = () => SHEET ||= sheet();
export function faceMat() { const t = sheetOf().clone(); t.repeat.set(1 / COLS, 1 / ROWS); t.needsUpdate = true; return new THREE.MeshBasicMaterial({ map: t }); }
export function setFace(m, k, gx, gy, tint) { const i = LOOKS[k], o = m.map.offset; o.set((i % COLS - gx) / COLS, (ROWS - 1 - Math.floor(i / COLS) - gy) / ROWS); if (m.userData.k !== k + tint) { m.userData.k = k + tint; m.color.set(TINT[k] || tint).multiplyScalar(1.1); } }

export class Moods {
  constructor(scene) {
    const g = new THREE.PlaneGeometry(LCD.w, LCD.h), m = new THREE.MeshBasicMaterial({ map: sheetOf() }); this.fr = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 3), 3); g.setAttribute('fr', this.fr);
    m.onBeforeCompile = s => { s.vertexShader = 'attribute vec3 fr;\n' + s.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>\nvMapUv = (vec2(mod(fr.x, ${COLS}.), ${ROWS - 1}. - floor(fr.x / ${COLS}. + .001)) + uv - fr.yz) / vec2(${COLS}., ${ROWS}.);`); };
    this.m = new THREE.InstancedMesh(g, m, MAX); this.m.count = 0; this.m.frustumCulled = false; this.m.setColorAt(0, new THREE.Color()); scene.add(this.m); this.st = new Map(); this.o = new THREE.Object3D(); this.c = new THREE.Color(); this.v = new THREE.Vector3(); this.f = new THREE.Vector3(); this.look = {};
  }
  begin(cam) { this.n = 0; cam.getWorldPosition(this.eye ||= new THREE.Vector3()); cam.getWorldDirection(this.f); }
  // Welche Laune passt gerade? Störungen zuerst, dann Hitze, dann die guten Nachrichten.
  mood(s, d, e, oc, t, near) {
    if (s.pt > t && !d.hack && !d.fault && !d.trip) return s.pk; if (!d.pow) return 'aus'; if (d.hack) return 'virus'; if (d.fault || d.trip) return 'kaputt'; if (!d.on) return 'schlaf'; if (e.temp > 72) return 'heiss'; if (s.love > t) return 'liebe'; if (s.wow > t) return 'wow';
    if (near > 1.1) return 'stolz'; if ((t * .9 + s.o) % 4.3 < .16) return 'blinzel'; const w = (t * .05 + s.o) % 1; if (oc >= 5 && w < .7) return 'cool'; if (e.rank === 'S' && w > .82) return 'stolz'; return oc && w < .3 ? 'eifrig' : 'froh';
  }
  // Ein Server: Ort der Front, Blick zum Spieler, Laune
  add(d, e, pos, dir, y, oc, tint, t) {
    if (this.n >= MAX) return; let s = this.st.get(d.id); const p = d.parts, key = [p.cpu, p.ram, p.gpu, p.npu].join(); if (!s) this.st.set(d.id, s = { o: (this.st.size * 1.618) % 1 * 4, key, love: 0, wow: 0, t0: 0, on: d.on }); if (s.key !== key) { s.key = key; s.love = t + 2.6; } if (d.on && !s.on) s.wow = t + 1.1; s.on = d.on;
    const o = this.o, x = pos.x + dir.u[0] * LCD.x + dir.n[0] * .3034, z = pos.z + dir.u[1] * LCD.x + dir.n[1] * .3034, v = this.v.set(this.eye.x - x, this.eye.y - y - LCD.y, this.eye.z - z), L = v.length() || 1, side = (v.x * dir.u[0] + v.z * dir.u[1]) / L, out = (v.x * dir.n[0] + v.z * dir.n[1]) / L; if (out < 0) return;
    const seen = L < 1.5 && -(v.x * this.f.x + v.y * this.f.y + v.z * this.f.z) / L > 1 - .0016 / L; if (!seen) s.t0 = t; const k = this.mood(s, d, e, oc, t, t - s.t0), g = k === 'aus' || k === 'schlaf' || k === 'virus' ? 0 : Math.min(1, 3 / L), w = k === 'virus' || k === 'kaputt' ? Math.sin(t * 23 + s.o) * .014 : 0;
    o.position.set(x, y + LCD.y, z); o.rotation.y = e.rot * Math.PI / 2; o.updateMatrix(); this.m.setMatrixAt(this.n, o.matrix); this.fr.setXYZ(this.n, LOOKS[k], side * .1 * g + w, Math.max(-.6, Math.min(.6, v.y / L)) * .13 * g); this.look[d.id] = k;
    this.m.setColorAt(this.n++, this.c.set(TINT[k] || tint).multiplyScalar(k === 'aus' ? .5 : 1.15));
  }
  // Angetippt: kurz verliebt, wach oder außer Puste
  pat(id, k, t) { const s = this.st.get(id); if (s) { s.pk = k; s.pt = t + 1.9; } }
  end() { this.m.count = this.n; this.m.instanceMatrix.needsUpdate = this.m.instanceColor.needsUpdate = this.fr.needsUpdate = true; }
}

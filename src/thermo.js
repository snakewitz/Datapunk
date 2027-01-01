// Wärmebild: H halten färbt jedes Rack nach seiner Temperatur ein, unten kühler, oben wärmer, mit der Gradzahl davor.
import * as THREE from 'three';
import { G } from './data.js';
import { centerOf, DIRS } from './sim.js';
const SKALA = [[22, '#1b3bff'], [34, '#12c8ff'], [46, '#2fe07a'], [58, '#ffe02e'], [72, '#ff7a1f'], [90, '#ff2340']], A = new THREE.Color(), B = new THREE.Color();
export function farbe(t, out = new THREE.Color()) { let i = 0; while (i < SKALA.length - 2 && t > SKALA[i + 1][0]) i++; const [a, c] = SKALA[i], [b, d] = SKALA[i + 1]; return out.copy(A.set(c)).lerp(B.set(d), Math.max(0, Math.min(1, (t - a) / (b - a)))); }
export class Thermo {
  constructor(world, game) { this.w = world; this.game = game; this.k = 0; this.R = new Map(); this.g = new THREE.Group(); this.g.visible = false; world.scene.add(this.g); }
  make(e) {
    const g = new THREE.Group(), geo = new THREE.BoxGeometry(1.2, 2.16, 1.2, 1, 10, 1); geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 3), 3));
    const box = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); box.position.y = 1.1; box.renderOrder = 6;
    const c = document.createElement('canvas'); c.width = 256; c.height = 128; const T = new THREE.CanvasTexture(c); T.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: T, transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false })); s.scale.set(.5, .25, 1); s.position.y = 1.55; s.renderOrder = 7; g.add(box, s); this.g.add(g); return { g, box, s, c, T };
  }
  drop(id) { const q = this.R.get(id); this.R.delete(id); q.g.removeFromParent(); q.box.geometry.dispose(); q.box.material.dispose(); q.T.dispose(); q.s.material.dispose(); }
  update(dt, on) {
    this.k += ((on ? 1 : 0) - this.k) * (1 - Math.exp(-dt * 12)); this.g.visible = this.k > .01; if (!this.g.visible) { if (this.R.size) for (const id of [...this.R.keys()]) this.drop(id); return; } const L = this.game.s.ents.filter(e => e.kind === 'rack'), ids = new Set(L.map(e => e.id)); for (const id of [...this.R.keys()]) if (!ids.has(id)) this.drop(id);
    for (const e of L) {
      let q = this.R.get(e.id); if (!q) this.R.set(e.id, q = this.make(e)); const [x, z] = centerOf(e), n = DIRS[e.rot].n; q.g.position.set(x * G, 0, z * G); q.box.scale.set(n[0] ? .53 : 1.02, 1, n[0] ? 1.02 : .53); q.s.position.set(n[0] * .36, 1.55, n[1] * .36);
      const t = Math.round(e.temp); if (t !== q.t) { q.t = t; const P = q.box.geometry.attributes.position, C = q.box.geometry.attributes.color; for (let i = 0; i < P.count; i++) { farbe(t + (P.getY(i) / 1.08) * 9, A2); C.setXYZ(i, A2.r, A2.g, A2.b); } C.needsUpdate = true; const c = q.c.getContext('2d'); c.clearRect(0, 0, 256, 128); c.font = '700 92px "Chakra Petch",sans-serif'; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = 20; c.strokeStyle = '#0b0914'; c.strokeText(t + '°', 132, 98); c.fillStyle = '#' + farbe(t).lerp(B.set('#fff'), .45).getHexString(); c.fillText(t + '°', 132, 98); q.T.needsUpdate = true; }
      q.box.material.opacity = this.k * .5; q.s.material.opacity = this.k;
    }
  }
}
const A2 = new THREE.Color();

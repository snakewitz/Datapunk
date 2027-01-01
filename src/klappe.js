// Lieferklappe in der Südwand: Hier kommen Beutekisten an. Jede rutscht sichtbar herein und trägt einen Zettel, von wem sie ist.
import * as THREE from 'three';
import { Kit, rod, bev, STEEL, DARK, RUB } from './gear.js';
import { crateGeo } from './crategame.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const KL = { x: 1.52, w: 1.02, y: .8, h: .62, t: .44 }; // Mitte, Breite, Unterkante, Höhe und Tiefe in Metern
export const klappeBox = D => [KL.x - KL.w / 2, KL.y, D - KL.t, KL.x + KL.w / 2, KL.y + KL.h + .1, D + .1];
const BLECH = ['#3c4459', { m: .55, r: .45 }], INNEN = ['#1b2030', { m: .3, r: .6 }], GELB = ['#e8b81e', { m: .2, r: .5 }];
// Ursprung unten in der Mitte an der Wand, +z zeigt in den Raum
function kasten(k) {
  const { w, h, t } = KL; k.box(w, .035, t, 0, .018, t / 2, BLECH); k.box(w, .035, t, 0, h, t / 2, BLECH); for (const s of [-1, 1]) { k.box(.035, h, t, s * (w / 2 - .018), h / 2, t / 2, BLECH); k.box(.02, h - .1, .012, s * (w / 2 - .05), h / 2, t + .002, GELB); for (const y of [.05, h - .05]) k.screw(s * (w / 2 - .018), y, t + .002, .006); }
  k.box(w, h, .01, 0, h / 2, .005, INNEN); for (let i = 0; i < 7; i++) k.add(rod(.014, w - .1, 0, .047, .06 + i * .058, 'x', 16), ...STEEL); // Rollenbahn
  k.box(w + .05, .12, .07, 0, h + .07, .06, DARK); k.glow(new THREE.BoxGeometry(w - .12, .012, .012).translate(0, h - .03, t - .03), '#ffd9a0', 1.5); for (let i = 0; i < 9; i++) k.box(.055, .02, .006, -.44 + i * .11, .018, t + .002, i % 2 ? RUB : GELB);
  k.add(rod(.012, w - .14, 0, h - .075, .03, 'x', 14), ...STEEL); for (const s of [-1, 1]) k.box(.05, .1, .16, s * .36, -.05, .1, BLECH);
}
const zettel = (t, n) => { const c = document.createElement('canvas'); c.width = 384; c.height = 200; const x = c.getContext('2d'); x.fillStyle = '#efe6cf'; x.fillRect(0, 0, 384, 200); x.fillStyle = '#e8b81e'; x.fillRect(0, 0, 384, 34); x.fillStyle = '#14131f'; x.font = '700 24px "Chakra Petch",sans-serif'; x.fillText(n > 1 ? `Lieferung, noch ${n - 1} dahinter` : 'Lieferung', 14, 25, 356); let f = 42, L; do { x.font = `700 ${f}px "Chakra Petch",sans-serif`; L = ['']; for (const w of t.split(' ')) { const a = L.at(-1) ? L.at(-1) + ' ' + w : w; if (x.measureText(a).width > 352 && L.at(-1)) L.push(w); else L[L.length - 1] = a; } } while ((L.length > 3 || L.some(l => x.measureText(l).width > 356)) && (f -= 3) > 18); L.slice(0, 3).forEach((l, i) => x.fillText(l, 16, 84 + i * (f + 6) + (3 - Math.min(3, L.length)) * 12)); const T = new THREE.CanvasTexture(c); T.colorSpace = THREE.SRGBColorSpace; T.anisotropy = 8; return T; };
export class Klappe {
  constructor(world) { this.w = world; this.neu = 0; this.auf = 0; }
  bau(D) {
    this.g?.removeFromParent(); this.schild?.dispose(); const K = this.w.kitOn, g = this.g = new THREE.Group(); g.position.set(KL.x, KL.y, D); g.rotation.y = PI; if (!this.geo) { const k = new Kit(); kasten(k); this.geo = k.build(); const q = new Kit(); for (let i = 0; i < 8; i++) q.box(.108, KL.h - .11, .008, -.395 + i * .113, -(KL.h - .11) / 2, 0, i % 2 ? RUB : ['#2b2f3b', { m: .1, r: .8 }]); this.lap = q.build(); const l = new Kit(); l.glow(new THREE.SphereGeometry(.016, 14, 10), '#3dff9e', 2.2); this.lam = l.build(); }
    const m = new THREE.Mesh(this.geo, K); m.castShadow = true; g.add(m); this.tuer = new THREE.Mesh(this.lap, K); this.tuer.position.set(0, KL.h - .07, .034); g.add(this.tuer); this.lampe = new THREE.Mesh(this.lam, K); this.lampe.position.set(.43, KL.h + .07, .1); g.add(this.lampe);
    { const c = document.createElement('canvas'); c.width = 512; c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#0c0d13'; x.fillRect(0, 0, 512, 64); x.fillStyle = '#ffd92e'; x.font = '700 44px "Chakra Petch",sans-serif'; x.textBaseline = 'middle'; x.fillText('Lieferklappe', 18, 35); const T = this.schild = new THREE.CanvasTexture(c); T.colorSpace = THREE.SRGBColorSpace; T.anisotropy = 8; const s = new THREE.Mesh(new THREE.PlaneGeometry(.74, .0925), new THREE.MeshStandardMaterial({ map: T, roughness: .6, emissive: '#fff', emissiveMap: T, emissiveIntensity: .35 })); s.position.set(-.1, KL.h + .07, .097); g.add(s); }
    this.K = [0, 1].map(i => { const o = new THREE.Group(), q = new THREE.Mesh(crateGeo(), K); q.castShadow = true; q.position.y = .14; o.add(q); o.position.set(i ? .24 : -.24, .062, .25); g.add(o); return { o, t: 1 }; }); this.zet = new THREE.Mesh(new THREE.PlaneGeometry(.26, .135), new THREE.MeshStandardMaterial({ roughness: .9, emissive: '#fff', emissiveIntensity: .22 })); this.zet.position.set(-.24, .15, .43); this.zet.rotation.set(-.1, 0, .05); g.add(this.zet); this.stell(); return g;
  }
  // Was liegt gerade darin. neu: so viele kommen frisch herein
  stell(neu = 0) {
    if (!this.g) return; const s = this.w.g.s, n = s.inv.crate || 0; this.K.forEach((q, i) => { q.o.visible = i < n; if (neu && i >= n - neu && i < n) q.t = -i * .35; }); if (neu) this.auf = 1; this.lampe.visible = n > 0; const t = n ? (s.kist?.[0] || 'Ohne Absender') + '|' + n : ''; if (t !== this.zt) { this.zt = t; const m = this.zet.material; m.map?.dispose(); m.map = m.emissiveMap = t ? zettel(t.slice(0, t.lastIndexOf('|')), n) : null; m.needsUpdate = true; } this.zet.visible = n > 0 && this.K[0].t >= 1;
  }
  update(dt, t) {
    if (!this.g) return; let da = 0; for (const q of this.K) if (q.o.visible && q.t < 1) { const a = q.t; q.t = Math.min(1, q.t + dt * 1.15); if (q.t > 0) { const k = clamp(q.t, 0, 1), e = 1 - (1 - k) ** 3; q.o.position.z = -.3 + .55 * e; q.o.rotation.z = Math.sin(k * 22) * .035 * (1 - k); da = Math.max(da, Math.sin(Math.min(1, k * 1.6) * PI)); } else q.o.position.z = -.3; if (q.t === 1 && a < 1) this.zet.visible = true; } this.auf += (da - this.auf) * Math.min(1, dt * 12); this.tuer.rotation.x = -this.auf * 1.15 + Math.sin(t * 9) * .03 * this.auf; if (this.lampe.visible) this.lampe.scale.setScalar(.75 + .35 * (Math.sin(t * 3.4) > 0 ? 1 : 0));
  }
}

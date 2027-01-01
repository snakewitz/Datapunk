// Die Viertel antworten: was sich draußen sichtbar ändert, sobald deine Server dort die Steuerung übernehmen, und wie es mit der Stufe des Viertels wächst.
// Bisher hier: die Nudelgasse (Bestellfunk läuft, also fliegen Lieferdrohnen) und Wohnturm 9 (die Aufzüge fahren wieder, später feiert das Dach). Die elf Stockwerke selbst macht city.js
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { GY, bx, cy, V, paint } from './city.js';
const TX = -91, TZ = 15.5, FRONT = TX + 7, weich = k => k * k * (3 - 2 * k), rnd = (a, b) => a + Math.random() * (b - a);
const BAR = V(-12.2, -1.6, 20.6), FERN = [V(-72, 2, 62), V(-64, -3, -44), V(-120, 14, -12), V(-58, 6, 88)]; // Dach der Nudelbar und Ziele weiter weg
// Lieferdrohne: vier Rotoren in Ringen, warm leuchtende Thermobox, Scheinwerfer nach vorn
function drohne() {
  const L = [bx(.62, .16, .8, 0, .1, 0, '#3a3048'), bx(.5, .07, .5, 0, .21, -.05, '#ff5a7a', .5), bx(.56, .46, .56, 0, -.25, 0, '#c84a2a', .25), bx(.58, .1, .58, 0, -.25, 0, '#ffc060', 2.2), bx(.3, .07, .05, 0, .1, .42, '#fff0d0', 5), bx(.3, .05, .05, 0, .1, -.42, '#ff2038', 3)];
  for (const x of [-1, 1]) for (const z of [-1, 1]) L.push(bx(.07, .05, .6, x * .42, .14, z * .36, '#4a4060'), paint(new THREE.TorusGeometry(.3, .035, 6, 20).rotateX(Math.PI / 2).translate(x * .62, .18, z * .6), '#6a5f88', .15), cy(.25, .25, .012, x * .62, .18, z * .6, '#b8b0d8', .1, 14)); return mergeGeometries(L);
}
export class Viertel {
  constructor(city, game) {
    this.c = city; this.game = game; const M = city.wh.material, mesh = g => { const m = new THREE.Mesh(g, M); m.frustumCulled = false; m.visible = false; city.g.add(m); return m; }, D = drohne();
    this.dr = Array.from({ length: 7 }, (_, i) => ({ m: mesh(D), i, k: i / 7, v: 1 / rnd(25, 34), von: BAR.clone().add(V(rnd(-1.2, 1.2), i * .5, rnd(-1.4, 1.4))), zu: null }));
    const kab = mergeGeometries([bx(.5, 2.7, 1.35, 0, 0, 0, '#ffdca8', 1.5), bx(.56, .14, 1.5, 0, 1.4, 0, '#5d6788'), bx(.56, .14, 1.5, 0, -1.4, 0, '#5d6788'), bx(.54, 2.7, .06, .02, 0, 0, '#3a4058')]);
    this.kab = [-1, 1].map((s, i) => { const m = mesh(kab); m.position.set(FRONT + .75, GY + 3 + i * 17.6, TZ + s * .85); m.scale.z = .9; return { m, y: m.position.y, zu: m.position.y, t: i * 3 }; });
    const H = GY + 48.4 + 2.2, G = [], F = ['#ff7a9a', '#ffc060', '#7ae8ff', '#ffe0a0']; for (let i = 0; i < 26; i++) { const z = TZ - 6.2 + i * .5, y = H + 1.4 - Math.sin(i / 25 * Math.PI * 3) ** 2 * .9; G.push(paint(new THREE.SphereGeometry(.17, 8, 6).translate(FRONT - .2, y, z), F[i % 4], 2.4)); } for (const i of [0, 1, 2, 3]) G.push(cy(.05, .05, 3, FRONT - .2, H + .1, TZ - 6.2 + i * 4.17, '#4a5470', 0, 6)); this.dach = mesh(mergeGeometries(G));
  }
  ziel(d) { const g = this.game(); return g.distOn('wohn') && Math.random() < .7 ? V(FRONT + 2.1, GY + Math.floor(rnd(2, 10)) * 4.4 + 5.8, TZ + (Math.random() < .5 ? -1 : 1) * rnd(3, 5)) : FERN[Math.floor(Math.random() * FERN.length)].clone().add(V(rnd(-4, 4), rnd(-3, 3), rnd(-4, 4))); }
  update(t, dt) {
    const g = this.game(), an = !this.c.space, n = an && g.distOn('nudel') ? Math.min(7, 2 + Math.ceil(g.distOn('nudel').l / 2)) : 0, w = an && this.c.u.uTurm.value >= 11, p = this.p ||= V(), q = this.q ||= V();
    for (const d of this.dr) { // hin, kurz schweben, zurück, neue Schüssel holen
      if (!(d.m.visible = d.i < n)) continue; const o = d.k; d.k = (d.k + dt * d.v) % 1; if (!d.zu || d.k < o) d.zu = this.ziel(d); const s = k => { const e = k < .42 ? weich(k / .42) : k < .5 ? 1 : k < .92 ? 1 - weich((k - .5) / .42) : 0; return e; }, at = (k, v) => { const e = s(k); v.lerpVectors(d.von, d.zu, e); v.y += Math.sin(e * Math.PI) * (6 + d.i); v.z += Math.sin(e * Math.PI) * (d.i % 2 ? 5 : -5) * (k < .5 ? 1 : .55); return v; };
      at(d.k, p); at(Math.min(.999, d.k + .004), q); d.m.position.copy(p); d.m.position.y += Math.sin(t * 2.1 + d.i) * .09; q.sub(p); const v = Math.hypot(q.x, q.z); if (v > .002) { const r = Math.atan2(q.x, q.z); let a = r - d.m.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); d.m.rotation.y += a * Math.min(1, dt * 2.5); } d.m.rotation.x = Math.min(.3, v * .5);
    }
    for (const k of this.kab) { if (!(k.m.visible = w)) continue; if (Math.abs(k.zu - k.y) < .02) { if ((k.t -= dt) < 0) { k.t = rnd(2, 7); k.zu = GY + 3 + Math.floor(rnd(0, 11)) * 4.4; } } else { const r = k.zu - k.y, v = Math.min(5.5, .5 + Math.abs(r) * 1.1); k.y += Math.sign(r) * Math.min(Math.abs(r), v * dt); } k.m.position.y = k.y; }
    this.dach.visible = w && g.distOn('wohn')?.l >= 4;
  }
}

// Das Fernglas am Fenster. Wer genau auf etwas Besonderes zielt, bringt es zum Reagieren und hat es entdeckt.
import * as THREE from 'three';
import { FINDS, findsAt } from './finds.js';
import { cityModel, SIDE } from './citymodels.js';
import { kn } from './koennen.js';
const EYE = new THREE.Vector3(-.5, 1.68, 1.5), DIST = 2.4, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export class Bino {
  // h: sound, reward(k), leave()
  constructor(world, game, h) { Object.assign(this, { w: world, game, h, on: false, L: [] }); this.g = new THREE.Group(); this.g.visible = false; world.scene.add(this.g); const el = this.el = document.createElement('div'); el.id = 'bino'; el.hidden = true; el.innerHTML = '<div class="mask"></div><svg viewBox="-60 -60 120 120" class="ret"><circle r="46"/><circle r="46" class="p" pathLength="100"/><path d="M-60 0h10M50 0h10M0-60v10M0 50v10"/><g class="dir"><path d="M54-7l12 7-12 7z"/></g></svg><div class="bs"></div><div class="bn" hidden></div>'; document.body.append(el); }
  open() {
    const p = this.w.city.place, s = this.game.s; this.on = true; this.yaw = Math.PI / 2; this.pit = .06; this.fov = 17; this.z = 17; this.hold = 0; this.t = 0; this.lock = null; this.el.hidden = false; document.body.classList.add('binoc'); this.g.visible = true; this.name = 0; this.tick = 0; this.h.sound('servo', 2);
    const rare = this.rare = s.lab?.rare || this.game.found(p + 4) || (s.rareIn = (s.rareIn ?? 2) - 1) <= 0; if (rare && !this.game.found(p + 4)) s.rareIn = 2; this.g.clear();
    this.L = findsAt(p).filter(k => !FINDS[k].rare || rare).map((k, i) => { const f = FINDS[k], m = cityModel(f.type, f.c, f.d, this.w.kitCity); m.scale.setScalar(DIST * .078); m.traverse(o => { o.frustumCulled = false; }); this.g.add(m); return { k, f, m, i, re: 0, e: 0, ph: i * 2.1 }; }); this.side();
  }
  side() { const p = this.w.city.place, L = findsAt(p); this.el.querySelector('.bs').innerHTML = `<b>${this.game.foundN(p)} von 5 entdeckt</b>` + L.map(k => { const f = FINDS[k], ok = this.game.found(k), hid = f.rare && !ok && !this.rare; return `<div class="${ok ? 'ok' : ''} ${f.rare ? 'rare' : ''}"><img src="${this.w.findPic(k, ok)}" alt=""><span>${ok ? `<strong>${f.n}</strong>` : hid ? 'Selten, heute nicht da' : f.how}</span></div>`; }).join(''); }
  leave() { if (!this.on) return; this.on = false; this.el.hidden = true; this.g.visible = false; document.body.classList.remove('binoc'); this.h.sound('servo', 0); this.h.leave?.(); }
  press() { this.z = this.z > 13 ? 10 : 24; this.h.sound('servo', 1); } release() {}
  wheel(d) { this.z = clamp(this.z * (d > 0 ? 1.18 : .85), 7, 30); }
  move(dx, dy) { const k = .00042 * this.fov / 14; this.yaw = clamp(this.yaw - dx * k * 1.6, Math.PI / 2 - .95, Math.PI / 2 + .95); this.pit = clamp(this.pit - dy * k * 1.6, -.4, .55); }
  hint(k) { return k('Maus', 'suchen') + k('Mausrad', 'Zoom') + k('Klick', 'nah oder fern') + k('Rechtsklick', 'zurück'); }
  dirOf(q, t, o) { const f = q.f, a = f.az + Math.sin(t * .23 + q.ph) * .03, e = f.el + Math.sin(t * .31 + q.ph * 2) * .012; return o.set(-Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)); }
  update(dt, t, cam) {
    if (!this.on) return; this.t += dt; if (this.cur) { const x = this.cur.x / innerWidth - .5, y = this.cur.y / innerHeight - .5; if (Math.abs(x) > .06) this.yaw = clamp(this.yaw - x * dt * .6, Math.PI / 2 - .95, Math.PI / 2 + .95); if (Math.abs(y) > .06) this.pit = clamp(this.pit - y * dt * .5, -.4, .55); if (document.pointerLockElement) this.cur = null; }
    this.fov += (this.z - this.fov) * Math.min(1, dt * 9); cam.position.copy(EYE); const sw = this.fov / 17 * .0016; cam.rotation.set(this.pit + Math.sin(t * 1.3) * sw, this.yaw + Math.sin(t * .9) * sw, Math.sin(t * .7) * .004); cam.fov = this.fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const d = cam.getWorldDirection(new THREE.Vector3()), o = new THREE.Vector3(); let best = null, near = null; for (const q of this.L) { this.dirOf(q, t, o); q.m.position.copy(EYE).addScaledVector(o, DIST); const a = o.angleTo(d); q.a = a; q.re = Math.max(0, q.re - dt); q.e += ((q.re > 0 ? 1 : 0) - q.e) * Math.min(1, dt * 6); const face = Math.atan2(EYE.x - q.m.position.x, EYE.z - q.m.position.z), side = SIDE.has(q.f.type); q.m.rotation.set(Math.sin(t * .8 + q.ph) * .05, face + (side ? .32 : 1.02 * (1 - q.e * .75)) * Math.cos(t * .23 + q.ph) + Math.sin(q.re * 5) * .3 * q.e, Math.sin(t * .6 + q.ph) * .06); q.m.tick(t + q.ph * 3, q.e); q.m.position.y += Math.abs(Math.sin(q.re * 4)) * .03 * q.e; if (a < .026 && this.fov < 21 && (!best || a < best.a)) best = q; if (!this.game.found(q.k) && (!near || a < near.a)) near = q; }
    if (best && best.re <= 0) { if (this.lock !== best) { this.lock = best; this.hold = 0; } this.hold += dt / .75; if ((this.tick -= dt) <= 0) { this.tick = .13; this.h.sound('tick', Math.floor(this.hold * 8)); } if (this.hold >= 1) { this.hold = 0; best.re = 2.6; const r = this.h.reward(best.k); this.card(best, r); if (r && !r.again) this.side(); } } else { this.lock = null; this.hold = Math.max(0, this.hold - dt * 3); }
    const R = this.el.querySelector('.ret'); R.classList.toggle('hot', !!best); R.querySelector('.p').style.strokeDashoffset = 100 - this.hold * 100; const D = R.querySelector('.dir'); if (near && near.a > .05 && near.a < .55) { const v = near.m.position.clone().project(cam); D.style.opacity = clamp((.6 - near.a) * 1.7, .15, .9); D.setAttribute('transform', `rotate(${Math.atan2(-v.y, v.x * cam.aspect) * 57.3 + (near.m.position.clone().applyMatrix4(cam.matrixWorldInverse).z > 0 ? 180 : 0)})`); } else D.style.opacity = 0;
    if (this.name > 0 && (this.name -= dt) <= 0) this.el.querySelector('.bn').hidden = true;
  }
  card(q, r) { const n = this.el.querySelector('.bn'); n.hidden = false; n.className = 'bn' + (q.f.rare ? ' rare' : ''); void n.offsetWidth; n.classList.add('in'); n.innerHTML = `<b>${q.f.n}</b><span>${r.again ? q.f.how : `Neu entdeckt! ${kn(r.core)} ◈ und ${this.h.cr(r.v)}${r.all ? ', dazu 2 Beutekisten für alle fünf' : ''}`}</span>`; this.name = r.again ? 2.6 : 4.2; }
}

// Rundgang: die Kamera gleitet durch alle elf Orte, an jedem passiert draußen etwas. Der eigene Spielstand wartet unberührt.
import { ROOMS } from './data.js';
import { SCENES } from './lab.js';
import { MATES } from './mates.js';
import { viewPic } from './placemap.js';
const LEN = 11.5, ease = k => k * k * (3 - 2 * k), mix = (a, b, k) => a + (b - a) * k;
// Je Ort: Ereignis, wie weit es schon läuft, Tageszeit
const STOP = [['feuer', 3, 'nacht'], ['laternen', 13, 'nacht'], ['parade', 2.4, 'nacht'], ['gast', 0, 'nacht'], ['jagd', 0, 'morgen'], ['drohnen', 6, 'tief'], ['gast', 0, 'nacht'], ['laternen', 13, 'abend'], ['parade', 2.4, 'abend'], ['gast', 0, 'nacht'], ['feuer', 4, 'nacht']];
export class Tour {
  // h: game, world, shows, out, mate, pl, sound(name, n), begin(), end(restore)
  constructor(h) { this.h = h; this.on = false; this.i = -1; this.t = 0; }
  async start(from = 0) {
    if (this.on) return; this.on = true; this.ready = false; const { game: g } = this.h, el = this.el = document.createElement('div'); this.keep = JSON.stringify(g.s, (k, v) => k === 'q' ? undefined : v); this.firm = g.s.firm; this.h.begin(); document.body.classList.add('tour'); el.id = 'tour';
    el.innerHTML = '<div class="tv"><img alt=""></div><div class="tb"></div><div class="tb u"></div><div class="tn"><small></small><h2></h2><p></p></div><div class="tk"><span><kbd>Klick</kbd>Nächster Ort</span><span><kbd>Esc</kbd>Beenden</span></div><div class="tp"></div>'; el.querySelector('.tp').innerHTML = ROOMS.map(r => `<i style="--c:${r.col}"><u></u></i>`).join(''); document.body.append(el); el.onclick = () => this.next();
    this.key = e => { if (e.code === 'Escape') this.stop(); else if (/^(Space|Enter|ArrowRight|KeyD)$/.test(e.code) && !e.repeat) this.next(); else if (/^(ArrowLeft|KeyA)$/.test(e.code) && !e.repeat) this.go(Math.max(0, this.i - 1)); else if (!/^F\d/.test(e.code)) { e.stopImmediatePropagation(); return; } e.preventDefault(); e.stopImmediatePropagation(); }; addEventListener('keydown', this.key, true); this.up = e => e.stopImmediatePropagation(); addEventListener('keyup', this.up, true);
    this.show(from); await new Promise(r => setTimeout(r, 60)); this.base = [SCENES.klein[2](), SCENES.mittel[2]()].map(s => JSON.stringify(s)); if (this.on) this.go(from);
  }
  show(i) { const R = ROOMS[i], q = s => this.el.querySelector(s); q('.tv img').src = viewPic(i); q('small').textContent = `${i + 1} von ${ROOMS.length}`; q('h2').textContent = R.name; q('p').textContent = `${R.see}. ${MATES[i].n} wohnt auch hier.`; this.el.style.setProperty('--c', R.col); this.el.classList.add('dark'); this.el.querySelectorAll('.tp u').forEach((u, j) => { u.style.transform = `scaleX(${j < i ? 1 : 0})`; }); }
  next() { if (!this.on || !this.ready) return; if (this.i + 1 >= ROOMS.length) this.stop(true); else this.go(this.i + 1); }
  async go(i) {
    if (!this.on || this.busy) return; const n = this.n = (this.n || 0) + 1; this.busy = true; this.ready = false; this.i = i; this.show(i); this.h.sound('whoosh'); await new Promise(r => setTimeout(r, 520)); if (!this.on || n !== this.n) return;
    const { game: g, world: w, shows, out, mate, pl } = this.h, [ev, skip, day] = STOP[i], R = ROOMS[i]; shows.stop(true); g.showOn = null;
    const s = g.s = JSON.parse(this.base[i ? 1 : 0]); Object.assign(s, { room: i, firm: this.firm, mess: [], level: 30, nextEvent: 1e9, showT: 1e9, ghostT: 1e9, courT: 1e9, stormT: 1e9, mate: { [i]: 5 } }); Object.assign(s.light, { a: R.pal[0], b: R.pal[1] }); g.rebuild(); w.buildRoom(); w.syncAll(); w.syncMess(); out.build(); w.applyLight(); w.city.day(day, 1);
    this.W = R.w * .6; this.D = R.d * .6; this.t = 0; this.cam(0); mate.build(); shows.start(ev); if (skip) shows.t = skip; await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 260)))); if (!this.on || n !== this.n) return; pl.yaw = 1.2; this.t = 0; this.ready = true; this.busy = false; this.met = false; this.el.classList.remove('dark'); this.h.sound('skill', i % 5);
  }
  // Zwei Einstellungen: langsam aufs Fenster zu, dann ein Schwenk durch den Raum
  cam(t) {
    const { pl, world } = this.h, c = world.cam, W = this.W, D = this.D, A = 6.8, mid = D * .5; let x, y, z, yaw, pitch;
    if (t < A) { const k = ease(Math.min(1, t / A)); x = mix(Math.min(W * .62, 8), 2.5, k); z = mix(mid + 1.1, mid + .35, k); y = mix(1.78, 1.62, k); yaw = 1.571 + mix(.16, -.05, k); pitch = mix(-.02, .13, k); }
    else { const k = ease(Math.min(1, (t - A) / (LEN - A))); x = mix(W * .34, W * .5, k); z = mix(D * .86, D * .74, k); y = mix(1.5, 1.95, k); yaw = mix(.62, -.34, k); pitch = mix(-.12, -.05, k); }
    pl.p.set(x, y, z); pl.yaw = yaw; pl.pitch = pitch; c.position.set(x, y, z); c.rotation.set(pitch, yaw, 0); if (Math.abs(c.fov - 74) > .1) { c.fov = 74; c.updateProjectionMatrix(); } c.updateMatrixWorld();
  }
  update(dt, T) {
    if (!this.on || this.i < 0 || !this.W) return; const { mate, pl } = this.h; if (this.ready) this.t += Math.min(dt, .06); this.cam(this.t); mate.update(dt, T, pl);
    if (this.t > 6.9 && !this.met) { this.met = true; mate.come({ p: { x: pl.p.x + .3, z: pl.p.z - 1.7 }, yaw: .1 }); mate.cheer(); mate.wave = 3; } const u = this.el.querySelectorAll('.tp u')[this.i]; if (u) u.style.transform = `scaleX(${Math.min(1, this.t / LEN)})`; if (this.t >= LEN) this.next();
  }
  stop(all = false) { if (!this.on) return; this.on = this.busy = this.ready = false; this.i = -1; this.W = 0; removeEventListener('keydown', this.key, true); const u = this.up; setTimeout(() => removeEventListener('keyup', u, true), 400); this.h.shows.stop(true); this.h.game.showOn = null; this.el.remove(); document.body.classList.remove('tour'); this.h.end(JSON.parse(this.keep), all); }
}

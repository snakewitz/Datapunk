// Der große Ausfall als Comicspiel: ein Stellpult mit zwei Ebenen, Spielzeugzüge mit Gesicht und eine dicke Weiche. Die Regeln stehen in weichen.js.
import * as THREE from 'three';
import { Kit, rod, ring, bev, STEEL } from './gear.js';
import { mesh, Face } from './fixgame.js';
import { Schild, passt } from './ticketgame.js';
import { Weichen, rangVon, OBEN, UNTEN } from './weichen.js';
const V = (x, y, z = 0) => new THREE.Vector3(x, y, z), C = (c, m = .12, r = .42) => [c, { m, r }], INK = C('#14111f', .2, .6), YEL = C('#ffd92e'), pick = a => a[Math.floor(Math.random() * a.length)], F7 = (s, b = 700) => `${b} ${s}px "Chakra Petch", sans-serif`, ease = (a, b, dt, k) => a + (b - a) * (1 - Math.exp(-dt * k));
const YO = .17, YM = -.045, YU = -.29, WX = -.34, TUN = -.86, OX = i => .1 + i * .245, UX = i => .66 - i * .2, B = .17, H = .1; // Höhen der drei Gleise, Lage der Weiche, Plätze, Zugmaß
const tmp = new THREE.Color(), dunkel = (c, k) => '#' + tmp.set(c).multiplyScalar(k).getHexString();
const ZEI = { // kleine Comiczeichen auf der Ladung, Feld 64 × 64
  klinik: 'M24 8h16v16h16v16H40v16H24V40H8V24h16z', wache: 'M32 6l22 8v16c0 14-9 23-22 28C19 53 10 44 10 30V14z', bahn: 'M16 8h32a6 6 0 016 6v28a8 8 0 01-8 8l6 8h-9l-5-7H26l-5 7h-9l6-8a8 8 0 01-8-8V14a6 6 0 016-6zM17 16v13h30V16zM19 37v6h7v-6zM38 37v6h7v-6z',
  boerse: 'M8 50V40l14-13 10 9 16-18h-9v-8h20v20h-8v-7L33 45l-10-9-8 8v6h42v6H8z', nudel: 'M6 30h52c0 12-6 20-14 24v4H20v-4C12 50 6 42 6 30zM20 6h5v20h-5zM30 4h5v22h-5zM40 8h5v18h-5z', hafen: 'M28 6h8v8h6v7h-6v28c8-1 12-6 13-13h8c-1 13-11 22-25 22S8 49 7 36h8c1 7 5 12 13 13V21h-6v-7h6z',
  spiel: 'M18 18h28c9 0 14 9 14 20 0 9-4 14-9 14-6 0-9-9-13-9H26c-4 0-7 9-13 9-5 0-9-5-9-14 0-11 5-20 14-20zM17 26v4h-4v6h4v4h6v-4h4v-6h-4v-4zM44 27v6h6v-6z', film: 'M6 12h52v40H6zM12 17v6h6v-6zM12 29v6h6v-6zM12 41v6h6v-6zM46 17v6h6v-6zM46 29v6h6v-6zM46 41v6h6v-6zM26 23v18l14-9z', katze: 'M10 8l13 9h18l13-9v28c0 12-10 20-22 20S10 48 10 36zM20 30v7h7v-7zM37 30v7h7v-7zM28 42l4 4 4-4z' };
const P2 = {}; for (const k in ZEI) P2[k] = null; const pfad = k => P2[k] ||= new Path2D(ZEI[k]);
function zug(c) { // Spielzeuglok von der Seite: dicker Kasten, Führerhaus hinten, Schornstein, Kuhfänger
  const k = new Kit(), d = dunkel(c, .55); k.add(bev(B, H, .09, 0, H / 2 + .022, 0, .018), ...C(c)); k.add(bev(.052, .05, .084, -B / 2 + .036, H + .04, 0, .012), ...C(d)); k.add(bev(.066, .014, .1, -B / 2 + .036, H + .07, 0, .006), ...INK); k.add(rod(.013, .042, B / 2 - .034, H + .04, 0, 'y', 16), ...C(d)); k.add(rod(.019, .014, B / 2 - .034, H + .062, 0, 'y', 16), ...YEL);
  k.add(new THREE.ConeGeometry(.03, .05, 4).rotateY(Math.PI / 4).rotateZ(-Math.PI / 2).translate(B / 2 + .018, .03, 0), ...STEEL); k.add(bev(B + .01, .016, .096, 0, .026, 0, .005), ...INK); k.glow(rod(.012, .012, B / 2 + .003, H * .78, .012, 'x', 16), '#fff2c8', 2.4); return k.build();
}
const rad = () => { const k = new Kit(); k.add(rod(.021, .02, 0, 0, 0, 'z', 22), ...INK); k.add(ring(.0165, .0035, 0, 0, .011, 22), ...YEL); k.box(.03, .005, .004, 0, 0, .012, STEEL); return k.build(); };
const MS = .8, MY = -.035;
export class WeichenSpiel {
  // Das Spielfeld ist breiter als der Rahmen: alles kommt etwas kleiner hinein, der Rahmen wird weiter
  in(p) { return V(p.x / MS, (p.y - MY) / MS, p.z); }
  aus(v) { return V(v.x * MS, v.y * MS + MY, v.z); }
  pow(v, ...a) { this.F.pow(this.aus(v), ...a); }
  burst(v, ...a) { this.F.dust.burst(this.aus(v), ...a); }
  constructor(F) {
    this.F = F; this.weit = [1.27, 1.06]; const g = this.g = new THREE.Group(), fl = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.06), F.pcb); fl.position.set(0, .03, -.12); fl.receiveShadow = true; g.add(fl);
    const k = new Kit(), gleis = (x0, x1, y, c) => { const l = x1 - x0, m = (x0 + x1) / 2; k.add(bev(l, .05, .15, m, y - .035, -.01, .012), ...C('#3a2a78', .2, .5)); k.glow(new THREE.BoxGeometry(l - .03, .008, .006).translate(m, y - .035, .068), c, 1.3); for (const z of [-.028, .034]) k.add(new THREE.BoxGeometry(l, .009, .009).translate(m, y - .006, z), ...STEEL); for (let x = x0 + .03; x < x1; x += .05) k.add(new THREE.BoxGeometry(.02, .008, .105).translate(x, y - .012, .004), ...C('#6a4a38', .02, .8)); };
    gleis(OX(0) - .15, .86, YO, '#3dff9e'); gleis(-.9, WX + .02, YM, '#12dfff'); gleis(-.66, .86, YU, '#ffb02e');
    // Rampen nach oben und unten als geschwungene Schienen auf Stützen
    for (const [y1, x1] of [[YO, OX(0) - .14], [YU, WX + .36]]) { const c = new THREE.CubicBezierCurve3(V(WX, YM - .006), V(WX + .16, YM - .006), V(x1 - .16, y1 - .006), V(x1, y1 - .006)); this['R' + (y1 > 0 ? 1 : 0)] = c; for (const z of [-.028, .034]) k.add(new THREE.TubeGeometry(c, 40, .0052, 8).translate(0, 0, z), ...STEEL); for (let i = 1; i < 11; i++) { const p = c.getPoint(i / 11), t = c.getTangent(i / 11), a = Math.atan2(t.y, t.x); k.add(new THREE.BoxGeometry(.02, .008, .105).rotateZ(a).translate(p.x, p.y - .007, .004), ...C('#6a4a38', .02, .8)); } for (const q of [.3, .6, .88]) { const p = c.getPoint(q); k.add(rod(.008, Math.abs(p.y + .4), p.x, (p.y - .4) / 2, -.055, 'y', 10), ...C('#4a3a8a', .3, .5)); } }
    // Tunnel, Haltestangen, Platzfelder
    { const S = new THREE.Shape(); S.moveTo(-.14, -.06); S.lineTo(-.14, .1); S.absarc(0, .1, .14, Math.PI, 0, true); S.lineTo(.14, -.06); S.closePath(); } k.add(bev(.16, .27, .2, TUN + .02, YM + .07, .0, .03), ...C('#2a1f5a', .2, .6)); k.add(bev(.03, .22, .17, TUN + .1, YM + .07, .005, .012), ...INK); k.add(bev(.19, .03, .22, TUN + .02, YM + .215, 0, .01), ...YEL);
    for (let i = 0; i < OBEN; i++) { k.add(bev(.215, .012, .012, OX(i), YO - .064, .07, .004), ...YEL); k.add(rod(.007, .24, OX(i) - .122, YO + .085, -.06, 'y', 10), ...C('#4a3a8a', .3, .5)); k.glow(new THREE.SphereGeometry(.014, 16, 12).translate(OX(i) - .122, YO + .212, -.06), '#3dff9e', 1.6); } k.add(rod(.007, .24, OX(2) + .122, YO + .085, -.06, 'y', 10), ...C('#4a3a8a', .3, .5)); for (let i = 0; i < UNTEN; i++) k.add(bev(.17, .012, .012, UX(i), YU - .064, .07, .004), ...C('#ff8a1f'));
    g.add(mesh(k.build(), F.kit, .003));
    // Hebel an der Weiche und die bewegliche Zunge
    { const q = new Kit(); q.add(bev(.15, .045, .09, 0, 0, 0, .014), ...C('#ff2f6d')); q.add(bev(.11, .02, .1, 0, .026, 0, .006), ...INK); const s = mesh(q.build(), F.kit, .0032); s.position.set(WX - .02, YM - .135, .03); g.add(s); const h = new Kit(); h.add(rod(.009, .15, 0, .075, 0, 'y', 14), ...STEEL); h.add(new THREE.SphereGeometry(.026, 22, 16).translate(0, .155, 0), ...C('#ff2f6d', .05, .3)); this.hebel = mesh(h.build(), F.kit, .003); this.hebel.position.set(WX - .02, YM - .115, .05); g.add(this.hebel); }
    { const q = new Kit(); for (const z of [-.028, .034]) q.add(new THREE.BoxGeometry(.13, .012, .012).translate(.065, 0, z), ...YEL); q.glow(new THREE.ConeGeometry(.022, .04, 3).rotateZ(-Math.PI / 2).translate(.155, 0, .05), '#ffd92e', 1.3); this.zunge = mesh(q.build(), F.kit, .0025); this.zunge.position.set(WX - .01, YM + .002, .006); g.add(this.zunge); }
    this.schO = this.tafel(.42, .05, OX(1), YO + .255, 'LÄUFT WEITER', '#3dff9e'); this.schU = this.tafel(.34, .05, -.49, YU + .145, 'KANN WARTEN', '#ffb02e');
    this.rG = rad(); this.barG = new THREE.BoxGeometry(1, .012, .006).translate(.5, 0, 0); this.barM = ['#3dff9e', '#ffd92e', '#ff3b5c', '#12dfff', '#0c0a16'].map(c => new THREE.MeshBasicMaterial({ color: c })); this.geo = {}; this.Z = []; this.light = new THREE.PointLight('#ffd9a0', .5, 1.8, 1.5); this.light.position.set(0, .2, .6); g.add(this.light);
  }
  tafel(w, h, x, y, t, c) { const s = new Schild(w, h, 512); s.m.position.set(x, y, .04); s.draw(t, (q, W, H) => { q.fillStyle = '#14111f'; q.beginPath(); q.moveTo(0, 0); q.lineTo(W, 0); q.lineTo(W - 18, H); q.lineTo(18, H); q.fill(); q.fillStyle = c; passt(q, t, W - 80, 40); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(t, W / 2, H / 2 + 2); }); this.g.add(s.m); return s; }
  start(level, leicht) { this.g.scale.setScalar(MS); this.g.position.y = MY; for (const z of this.Z) z.g.removeFromParent(); this.w = new Weichen(Math.max(15, level), leicht); this.Z = this.w.L.map(t => this.bau(t)); this.zu = 0; this.hk = 0; this.combo = 0; this.time = 0; this.hov = null; }
  bau(t) {
    const F = this.F, o = { t, g: new THREE.Group(), x: TUN, y: YM, vx: 0, hop: 0, sq: 0, h: 0, a: 0, sh: 0, weg: 0 }; o.g.add(mesh(this.geo[t.k] ||= zug(t.c), F.kit, .003)); o.r = [-.052, 0, .052].map(x => { const m = mesh(this.rG, F.kit, .0022); m.position.set(x, .021, .046); o.g.add(m); return m; });
    o.f = new Face(.07, .046); o.f.m.position.set(.036, .078, .0462); o.g.add(o.f.m); o.z = new Schild(.056, .056, 128); o.z.m.position.set(-.043, .076, .0462); o.z.draw(t.k, (x, W) => { x.fillStyle = '#fff6e0'; x.beginPath(); x.roundRect(4, 4, W - 8, W - 8, 22); x.fill(); x.lineWidth = 8; x.strokeStyle = '#14111f'; x.stroke(); x.translate(20, 20); x.scale((W - 40) / 64, (W - 40) / 64); x.fillStyle = dunkel(t.c, .62); x.fill(pfad(t.k), 'evenodd'); x.setTransform(1, 0, 0, 1, 0, 0); }); o.g.add(o.z.m);
    o.n = new Schild(.19, .032, 384); o.n.m.position.set(0, -.046, .078); o.n.draw(t.n, (x, W, H) => { x.fillStyle = '#14111fee'; x.beginPath(); x.roundRect(0, 0, W, H, 16); x.fill(); x.fillStyle = '#fff'; passt(x, t.n, W - 36, 42, 600); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t.n, W / 2, H / 2 + 3); }); o.g.add(o.n.m);
    o.b0 = new THREE.Mesh(this.barG, this.barM[4]); o.b0.scale.set(.158, 2, 1); o.b0.position.set(-.079, H + .115, .03); o.b = new THREE.Mesh(this.barG, this.barM[0]); o.b.position.set(-.073, H + .115, .036); o.g.add(o.b0, o.b); o.g.visible = false; this.g.add(o.g); return o;
  }
  treffer(p) { let best = null, d = .11; for (const o of this.Z) { if (o.t.st !== 'an' && o.t.st !== 'steht' || o.fahrt) continue; const q = Math.hypot(p.x - o.g.position.x, (p.y - o.g.position.y - .06) * 1.15); if (q < d) { d = q; best = o; } } return best; }
  press(p) { p = this.in(p); if (this.F.end || this.zu) return; const o = this.treffer(p); if (o) { this.w.tipp(o.t); this.lauf(); return; } if (p.x < .05 || Math.abs(p.y - YM) < .12) this.alt(); }
  alt() { if (this.F.end || this.zu) return; this.w.stell(); this.F.h.sound('breaker'); this.F.shake = Math.max(this.F.shake, .07); this.hk = 1; this.burst(V(WX + .06, YM, .08), '#ffd92e', 14, .7, .007, { k: 3 }); }
  ort(t) { return t.st === 'an' ? [OX(t.pl), YO] : t.st === 'steht' ? [UX(t.pl), YU] : [TUN + .06 + (WX - .05 - TUN - .06) * t.x, YM]; }
  at(o, d = .16) { return V(o.g.position.x, o.g.position.y + d, .14); }
  lauf() { // was die Regeln gemeldet haben
    const F = this.F, S = F.h.sound; for (const [e, t] of this.w.holen()) { const o = this.Z[t.i];
      if (e === 'kommt') { o.g.visible = true; S('tick'); if (t.p > 3) { this.pow(V(TUN + .16, YM + .2, .1), 'EILT!', t.n, 'bad sm', 'k'); S('alert'); } }
      else if (e === 'los') { this.fahre(o, o.war === 'steht' ? 'hop' : 'ramp'); S('bend'); } else if (e === 'warte') this.fahre(o, 'ramp'); else if (e === 'pause') { this.fahre(o, 'hop'); S('unplug'); }
      else if (e === 'voll') { o.sh = 1; S('bad'); this.pow(this.at(o), 'VOLL!', 'Erst einen Platz freimachen', 'bad sm', 'v'); }
      else if (e === 'gut') { this.combo++; o.weg = .001; S('pop', Math.min(14, this.combo)); this.pow(this.at(o), pick(['GERETTET!', 'LÄUFT!', 'DURCH!', 'SICHER!']), '', t.p > 3 ? 'gold' : 'sm', 'g' + t.i % 3); this.burst(V(o.g.position.x, YO + .08, .1), t.c, t.p > 3 ? 42 : 20, 1, .009, { k: 2.6 }); F.heat = Math.min(1, F.heat + .12); }
      else if (e === 'aus') { this.combo = 0; o.tot = .001; S('bad'); F.shake = Math.max(F.shake, t.p > 3 ? .3 : .12); this.pow(this.at(o), 'AUS!', t.p > 3 ? 'Die Automatik fängt es auf' : '', 'bad', 'a'); this.burst(V(o.g.position.x, o.g.position.y + .08, .1), '#6a6490', 26, .6, .012, { k: 2 }); }
      o.war = t.st; }
  }
  fahre(o, art) { o.fahrt = { art, k: 0, von: [o.g.position.x, o.g.position.y], auf: this.ort(o.t), c: this['R' + (o.t.st === 'an' ? 1 : 0)] }; }
  update(dt, t, p) { p = this.in(p);
    const F = this.F, w = this.w; dt = Math.min(dt, .05); F.focus = 0; const live = !F.end && !this.zu; if (live && F.t > 1.6) { w.step(dt); this.time += dt; } this.lauf();
    const hov = live ? this.treffer(p) : null; if (hov && hov !== this.hov) F.h.sound('tick'); this.hov = hov; this.hk = Math.max(0, this.hk - dt * 4);
    this.hebel.rotation.z = ease(this.hebel.rotation.z, w.hoch ? -.55 : .55, dt, 22); this.zunge.rotation.z = ease(this.zunge.rotation.z, w.hoch ? .42 : -.42, dt, 20); this.zunge.scale.setScalar(1 + this.hk * .25 + Math.max(0, Math.sin(t * 5)) * .04);
    for (const o of this.Z) { const q = o.t, G = o.g; if (!G.visible) continue; let [x, y] = this.ort(q), z = .0, a = 0, v = 0; o.h = ease(o.h, hov === o ? 1 : 0, dt, 18); o.sh = Math.max(0, o.sh - dt * 2.6); o.sq = Math.max(0, o.sq - dt * 4);
      if (o.fahrt) { const f = o.fahrt; f.k += dt / (f.art === 'hop' ? .38 : .62); const k = Math.min(1, f.k); z = Math.sin(k * Math.PI) * .09;
        if (f.art === 'hop') { x = f.von[0] + (f.auf[0] - f.von[0]) * k; y = f.von[1] + (f.auf[1] - f.von[1]) * k + Math.sin(k * Math.PI) * .11; a = Math.sin(k * Math.PI) * -.25; } else if (k < .5) { const c = f.c.getPoint(k * 2), T = f.c.getTangent(k * 2); x = c.x; y = c.y + .006; a = Math.atan2(T.y, T.x); } else { const c = f.c.v3, s = 1 - (1 - (k - .5) * 2) ** 2; x = c.x + (f.auf[0] - c.x) * s; y = c.y + .006; }
        if (f.k >= 1) { o.fahrt = null; o.sq = 1; F.h.sound('mount'); this.burst(V(x, y, .07), '#c8b8ff', 8, .5, .007, { k: 3 }); } }
      else if (o.weg) { o.weg += dt; x = OX(q.pl) + o.weg * o.weg * 2.4; y = YO; z = .07; if (x > 1.3) { G.visible = false; continue; } } else if (o.tot) { o.tot += dt; if (q.st === 'aus') { x = o.px; y = o.py - o.tot * o.tot * .9; z = .1; a = o.tot * -1.6; } if (o.tot > 1.2) { G.visible = false; continue; } }
      if (!o.tot) { o.px = x; o.py = y; } v = (x - G.position.x) / Math.max(dt, .001); const sx = 1 + o.sq * .16 + o.h * .05, sy = 1 - o.sq * .2 + o.h * .05, run = q.st === 'an' && !o.fahrt ? Math.abs(Math.sin(t * 17 + q.i)) * .005 : 0; G.position.set(x + Math.sin(o.sh * 30) * .012 * o.sh, y + run, z + o.h * .02); G.scale.set(sx, sy, 1); G.rotation.z = a; for (const r of o.r) r.rotation.z -= (q.st === 'an' ? 9 : v / .021) * dt;
      const k = q.g / q.w, an = q.st === 'an', m = q.st === 'gut' ? 'yum' : q.st === 'aus' ? 'bad' : an ? 'yum' : k < .3 ? 'angry' : k < .6 ? 'fear' : q.st === 'steht' ? 'sleep' : 'ok'; o.f.draw(m, '#ffd92e', (p.x - x) * 3, (p.y - y) * 3); const wert = an ? 1 - q.rest / q.r : Math.max(.001, k); o.b.scale.set(.146 * Math.max(.001, wert), 1.15, 1); o.b.material = this.barM[an ? 3 : k > .6 ? 0 : k > .3 ? 1 : 2]; o.b.visible = o.b0.visible = q.st === 'an' || q.st === 'steht' || q.st === 'rollt'; if (q.st === 'steht' && k < .35) { G.position.x += Math.sin(t * 46) * .004; if ((o.tk = (o.tk || 0) - dt) < 0) { o.tk = .42; F.h.sound('tick'); } } }
    if (!this.zu && w.fertig && this.Z.every(o => !o.fahrt)) { this.zu = .001; F.h.sound('good', 3); } if (this.zu && !F.end && (this.zu += dt) > 1.1) { this.bonus = w.quote; F.finish(rangVon(w.quote)); }
  }
  hud() { const w = this.w, n = w.L.filter(t => t.st === 'gut').length, a = w.L.filter(t => t.st === 'aus').length; return [`<b>${n}/${w.L.length}</b><span>laufen weiter</span>`, a ? `${a} ausgefallen` : 'Noch nichts ausgefallen', (n + a) / w.L.length]; }
  hint(k) { return k('Klick auf Zug', 'Hoch oder runter') + k('Rechtsklick', 'Weiche stellen') + k('Q', 'Abbrechen'); }
}

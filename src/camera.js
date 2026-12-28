// Sofortbildkamera: Sucher über dem Spielbild, Schnittbild zum Scharfstellen, danach ein Polaroid mit Kommentaren
import * as THREE from 'three';
import { framing, album, FOTOKEY as KEY } from './foto.js';
import { DIRS, boundsOf } from './sim.js';
import { G } from './data.js';
import { nf } from './ui.js';
const esc = t => String(t).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const SAY = { S: ['Das häng ich mir übers Bett', 'Kabel wie mit dem Lineal!', 'Ich weine. Vor Freude.', 'Kann bitte jemand meinen Keller so machen?', 'Sofort Titelblatt'], A: ['Richtig sauber, Respekt', 'Da will man reinbeißen', 'Fast zu schön zum Benutzen', 'Wer verlegt denn so ordentlich?'], B: ['Hat was. Mehr davon!', 'Unten links geht noch was', 'Solide Arbeit', 'Meine Oma hat auch so eins'], C: ['Ist das Kunst oder ein Unfall?', 'Bisschen schief, bisschen süß', 'Ich seh Nudeln', 'Übung macht den Meister'] };
const WHO = ['kabelkatze', 'neon_oma', 'ohmsweetohm', 'rackattack', 'salatpolizei', 'lötlars', 'pixelpaula', 'steckfuchs'], TITLE = { S: 'Meisterwerk', A: 'Prachtbild', B: 'Schnappschuss', C: 'Verwackelt, aber echt' };
export class Shot {
  constructor(game, world, canvas, h) {
    Object.assign(this, { game, world, canvas, h, on: false, want: null, res: null, t: 0, k: '' }); const el = this.el = document.createElement('div'); el.id = 'cam'; el.hidden = true; document.getElementById('hud').append(el);
    el.innerHTML = '<div class="vf"><i></i><i></i><i></i><i></i><div class="split"><u></u><u></u></div><ul></ul></div><aside><b></b><span></span></aside><div class="pola" hidden></div><div class="fl"></div>'; this.vf = el.querySelector('.vf'); this.split = el.querySelectorAll('.split u'); this.list = el.querySelector('ul'); this.film = el.querySelector('aside'); this.pola = el.querySelector('.pola');
  }
  toggle() { if (this.on) return this.leave(); this.on = true; this.res = null; this.pola.hidden = true; this.el.classList.remove('show'); this.el.hidden = false; this.k = ''; document.body.classList.add('snapping'); this.h.sound('servo', 2); }
  leave() { if (!this.on) return; this.on = false; this.want = this.res = null; this.el.hidden = true; document.body.classList.remove('snapping'); this.h.sound('servo', 0); }
  get wob() { return Math.sin(this.t * 2.1) * (.75 + .25 * Math.sin(this.t * .7)); } // Versatz im Schnittbild, 0 ist scharf
  rect(e) { // Rack im Sucher, 0 bis 1
    const b = boundsOf(e), R = this.vf.getBoundingClientRect(), cam = this.world.cam, r = { x0: 9, y0: 9, x1: -9, y1: -9 }, v = new THREE.Vector3(); for (const x of [b.x0, b.x1]) for (const y of [.02, 2.2]) for (const z of [b.z0, b.z1]) { v.set(x * G, y, z * G).project(cam); if (v.z > 1) return null; const X = ((v.x + 1) / 2 * innerWidth - R.left) / R.width, Y = ((1 - v.y) / 2 * innerHeight - R.top) / R.height; r.x0 = Math.min(r.x0, X); r.x1 = Math.max(r.x1, X); r.y0 = Math.min(r.y0, Y); r.y1 = Math.max(r.y1, Y); } return r;
  }
  best() { // das Rack, das am besten im Bild steht
    let B = null; const d = this.world.cam.getWorldDirection(new THREE.Vector3()); for (const e of this.game.s.ents) { if (e.kind !== 'rack') continue; const r = this.rect(e); if (!r || r.x1 < .1 || r.x0 > .9 || r.y1 < .1 || r.y0 > .9) continue; const n = DIRS[e.rot].n, l = Math.hypot(d.x, d.z) || 1, a = Math.acos(Math.max(-1, Math.min(1, -(d.x * n[0] + d.z * n[1]) / l))) * 57.3, q = framing(r, a), v = q.fill + q.mid * 2 + q.front; if (a < 80 && (!B || v > B.v)) B = { e, v, ...q }; } return B;
  }
  press() {
    if (this.res) { if (this.res.t > .7) { this.res = null; this.pola.hidden = true; this.el.classList.remove('show'); this.h.sound('tick'); } return; } if (this.want) return; const g = this.game, b = this.best(); if (!b) { this.h.sound('bad'); return this.h.toast('Kein Rack von vorn im Bild'); } if (g.fotoSync().n < 1) { this.h.sound('bad'); return this.h.toast(`Film leer, neues Bild in ${Math.ceil(g.fotoWait())} s`); }
    this.want = { e: b.e, q: { fill: b.fill, mid: b.mid, front: b.front, focus: Math.max(0, 1 - Math.max(0, Math.abs(this.wob) - .08) / .7) } };
  }
  grab() { // direkt nach dem Zeichnen, sonst ist die Leinwand schon wieder leer
    if (!this.want) return; const { e, q } = this.want, R = this.vf.getBoundingClientRect(), s = this.canvas.width / innerWidth, c = document.createElement('canvas'); c.width = 480; c.height = 600; const x = c.getContext('2d'); x.filter = q.focus < .6 ? `blur(${((.6 - q.focus) * 7).toFixed(1)}px)` : 'none'; x.drawImage(this.canvas, R.left * s, R.top * s, R.width * s, R.height * s, 0, 0, 480, 600); this.want = null;
    const r = this.game.shoot(e, q); if (!r) return; const m = document.createElement('canvas'); m.width = 200; m.height = 250; m.getContext('2d').drawImage(c, 0, 0, 200, 250); try { localStorage.setItem(KEY, JSON.stringify([{ i: m.toDataURL('image/jpeg', .78), r: r.rank, v: r.v, f: r.fans }, ...album()].slice(0, 12))); } catch { /* voller Speicher: das Bild fehlt nur im Album */ }
    const pick = (L, n) => [...L].sort(() => Math.random() - .5).slice(0, n), W = pick(WHO, 2), T = pick(SAY[r.rank], 2); this.res = { t: 0, r, n: 0 }; this.el.querySelector('.fl').animate([{ opacity: .55 }, { opacity: 0 }], 260); this.h.sound('grab'); this.h.sound('zoom', 1);
    this.pola.innerHTML = `<figure class="r${r.rank}"><img src="${c.toDataURL('image/jpeg', .9)}" alt=""><figcaption>${TITLE[r.rank]}</figcaption><b>${r.rank}</b></figure><div><p class="fan">+<em>0</em> Fans</p><p class="why">${r.rec ? '<strong>Neuer Rekord, doppelte Fans</strong>' : ''}Ordnung ${r.o} %, Ausschnitt ${Math.round((q.fill * .4 + q.mid * .3 + q.front * .3) * 100)} %, Schärfe ${Math.round(q.focus * 100)} %${r.extra ? `, Extras +${r.extra}` : ''}</p>${W.map((w, i) => `<blockquote style="--i:${i}"><b>${w}</b>${esc(T[i])}</blockquote>`).join('')}</div>`; this.pola.hidden = false; this.el.classList.add('show'); setTimeout(() => this.h.sound(r.rank === 'S' ? 'jackpot' : r.rank === 'C' ? 'pop' : 'cash'), 420); this.h.save();
  }
  update(dt) {
    if (!this.on) return; this.t += dt; if (this.res) { const q = this.res; q.t += dt; const n = Math.round(q.r.fans * Math.min(1, Math.max(0, q.t - .5) / .9)); if (n !== q.n) { q.n = n; this.pola.querySelector('em').textContent = nf(n); } return; }
    const w = this.wob; this.split[0].style.transform = `translateX(${w * 26}px)`; this.split[1].style.transform = `translateX(${-w * 26}px)`; const b = this.best(), sharp = Math.abs(w) < .16; this.vf.classList.toggle('sharp', sharp); const F = this.game.fotoSync(), wt = Math.ceil(this.game.fotoWait());
    const L = b ? [[b.over > .02 ? 'Rack passt nicht ganz drauf' : b.fill > .75 ? 'Rack füllt das Bild' : 'Geh näher ran', b.fill > .75 && b.over <= .02], [b.mid > .75 ? 'Schön in der Mitte' : 'Rack in die Mitte rücken', b.mid > .75], [b.front > .75 ? 'Gerade von vorn' : 'Stell dich gerade davor', b.front > .75]] : [['Such dir ein Rack von vorn', false]], k = L.map(q => q.join()).join('|') + F.n + wt; if (k === this.k) return; this.k = k; this.list.innerHTML = L.map(([t, ok]) => `<li class="${ok ? 'ok' : ''}">${t}</li>`).join(''); this.film.innerHTML = `<b>${F.n}</b><span>${F.n === 1 ? 'Bild' : 'Bilder'} im Film${wt ? `<br>nächstes in ${Math.floor(wt / 60)}:${String(wt % 60).padStart(2, '0')}` : ''}</span>`;
  }
  hint(k) { return this.res ? k('Klick', 'Weiter') + k('P', 'Kamera weg') : k('Klick', 'Auslösen, wenn der Ring passt') + k('Rechtsklick', 'Zoom') + k('P', 'Kamera weg'); }
}

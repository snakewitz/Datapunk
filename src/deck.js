// Leben in den Menüs: Hintergrund, kippende Karten, drehende Produkte, Entschlüsseln von Titeln, Halten zum Bestätigen
const $ = id => document.getElementById(id), calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const GLY = 'ABCDEFGHKLMNPRSTUVXYZ0123456789/<>#+=';
export function decode(el, text, ms = 420) { // Buchstaben rasten von links nach rechts ein
  el._d = (el._d || 0) + 1; const id = el._d, t0 = performance.now(); el.setAttribute('aria-label', text); if (calm()) { el.textContent = text; return; }
  const f = () => { if (el._d !== id) return; const k = Math.min(1, (performance.now() - t0) / ms), n = Math.floor(text.length * k); el.textContent = text.slice(0, n) + [...text.slice(n, n + 5)].map(c => c === ' ' ? ' ' : GLY[Math.random() * GLY.length | 0]).join(''); if (k < 1) requestAnimationFrame(f); }; f();
}
export const fills = (root = document) => { for (const r of root.querySelectorAll('input[type=range]')) r.style.setProperty('--v', (r.value - r.min) / (r.max - r.min) * 100 + '%'); };
export class Deck {
  constructor(h) { // h: sound(name), spin(k, Winkel) → ImageData, act(Knopf, Ereignis)
    this.h = h; this.m = [-999, -999]; this.pulse = []; const T = $('term'), c = this.c = $('tbg'); this.x = c.getContext('2d');
    addEventListener('pointermove', e => { this.m = [e.clientX, e.clientY]; const k = e.target.closest?.('#term .card, #term .job, #term .sbox, #term .scn button, #title button'); if (k !== this.k) { if (this.k) { this.k.style.removeProperty('--rx'); this.k.style.removeProperty('--ry'); } this.k = k; this.turn(k); } if (!k) return; const r = k.getBoundingClientRect(), a = (e.clientX - r.left) / r.width, b = (e.clientY - r.top) / r.height; k.style.setProperty('--mx', a * 100 + '%'); k.style.setProperty('--my', b * 100 + '%'); this.a = a; if (k.classList.contains('card') && !calm()) { k.style.setProperty('--ry', (a - .5) * 11 + 'deg'); k.style.setProperty('--rx', (.5 - b) * 8 + 'deg'); } });
    addEventListener('pointerdown', e => { if (e.target.closest?.('#term button:not(:disabled), #title button')) this.zap(e.clientX, e.clientY); const b = e.target.closest?.('[data-hold]'); if (b && !b.disabled) this.hold(b, e); });
    for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, () => this.drop()); addEventListener('keyup', () => this.drop());
    T.addEventListener('keydown', e => { const b = e.target.closest('[data-hold]'); if (b && (e.code === 'Enter' || e.code === 'Space')) { e.preventDefault(); if (!e.repeat) this.hold(b, e); } });
    T.addEventListener('input', e => { if (e.target.type === 'range') e.target.style.setProperty('--v', (e.target.value - e.target.min) / (e.target.max - e.target.min) * 100 + '%'); });
    const loop = t => { requestAnimationFrame(loop); if (T.hidden) return; if (t - (this.t0 || 0) > 30) { this.t0 = t; this.draw(t / 1000); this.spinning(t); } }; requestAnimationFrame(loop);
  }
  zap(x, y) { if (calm()) return; const e = document.createElement('i'); e.className = 'zap'; e.style.left = x + 'px'; e.style.top = y + 'px'; document.body.append(e); e.onanimationend = () => e.remove(); }
  hold(b, ev) { this.drop(); this.hb = b; b.classList.add('holding'); this.h.sound('crank'); this.ht = setTimeout(() => { b.classList.remove('holding'); this.hb = null; this.h.act(b, ev); }, 1200); }
  drop() { clearTimeout(this.ht); this.hb?.classList.remove('holding'); this.hb = null; }
  turn(k) { this.live?.remove(); this.live = null; const i = k?.querySelector('img[data-m]'); if (!i) return; const c = document.createElement('canvas'); c.width = 300; c.height = 220; c.className = 'spin'; this.sk = i.dataset.m; this.live = c; this.sa = 0; this.si = i; }
  spinning(t) { const c = this.live; if (!c) return; if (!this.si.isConnected) { this.live = null; return; } const g = ((this.a ?? .5) - .5) * 5.4; this.sa += (g - this.sa) * .16; const im = this.h.spin(this.sk, this.sa); if (!im) return; c.getContext('2d').putImageData(im, 0, 0); if (!c.isConnected) { this.si.after(c); this.si.style.visibility = 'hidden'; const s = this.si, o = c.remove.bind(c); c.remove = () => { s.style.visibility = ''; o(); }; } }
  burst() { for (let i = 0; i < 9; i++) this.spawn(); }
  spawn() { const D = 46, W = this.c.width, H = this.c.height; this.pulse.push({ x: (Math.random() * W / D | 0) * D, y: (Math.random() * H / D | 0) * D, d: Math.random() * 4 | 0, l: 1, tr: [] }); }
  draw(t) { // Lochplatte, die auf die Maus reagiert, darauf laufen Signale
    const c = this.c, x = this.x, r = c.getBoundingClientRect(), W = r.width | 0, H = r.height | 0, D = 46; if (!W) return; if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } const col = getComputedStyle($('term')).getPropertyValue('--t').trim() || '#12dfff', mx = this.m[0] - r.left, my = this.m[1] - r.top; x.clearRect(0, 0, W, H);
    x.fillStyle = col; for (let i = 0; i <= W / D; i++) for (let j = 0; j <= H / D; j++) { const px = i * D, py = j * D, d = Math.hypot(px - mx, py - my), k = Math.max(0, 1 - d / 260), w = .5 + .5 * Math.sin(t * .8 + i * .55 + j * .8); x.globalAlpha = .07 + .08 * w + .6 * k * k; const s = 1.5 + 3 * k * k; x.fillRect(px - s, py - s, s * 2, s * 2); }
    if (this.pulse.length < 7 && Math.random() < .12) this.spawn(); x.lineWidth = 2; x.strokeStyle = col; for (const p of this.pulse) { p.tr.push([p.x, p.y]); if (p.tr.length > 16) p.tr.shift(); const v = [[1, 0], [0, 1], [-1, 0], [0, -1]][p.d]; p.x += v[0] * 11.5; p.y += v[1] * 11.5; if (!((p.x % D) || (p.y % D)) && Math.random() < .3) p.d = (p.d + (Math.random() < .5 ? 1 : 3)) % 4; p.l -= .008; x.beginPath(); p.tr.forEach(q => x.lineTo(...q)); x.globalAlpha = .5 * Math.max(0, p.l); x.stroke(); x.globalAlpha = Math.max(0, p.l); x.fillRect(p.x - 3, p.y - 3, 6, 6); } this.pulse = this.pulse.filter(p => p.l > 0 && p.x > -60 && p.y > -60 && p.x < W + 60 && p.y < H + 60); x.globalAlpha = 1;
  }
}

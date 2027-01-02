// Comicpult: ein großes Bedienfeld vor dem echten Gerät im Raum, für Wandverteiler und Radio. Der Raum bleibt dahinter sichtbar und läuft weiter
export class Pult {
  constructor(h) { // h: { zu() beim Schließen, sound }
    this.h = h; this.v = null; const el = this.el = document.createElement('div'); el.id = 'pult'; el.hidden = true; document.body.append(el);
    el.addEventListener('mousedown', e => { if (e.target === el && e.button === 0) { this.zuKlick = 1; return; } const k = e.target.closest('[data-p]'); if (k && e.button === 0) { e.preventDefault(); this.v.zieh?.(k.dataset.p, k.dataset.k, e, k); } });
    el.addEventListener('click', e => { if (e.target === el) { if (this.zuKlick) this.h.zu(); this.zuKlick = 0; return; } const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; if (b.dataset.a === 'zu') return this.h.zu(); this.v.act(b.dataset.a, b.dataset.k, e); this.mal(1); });
    addEventListener('mousemove', e => this.v?.move?.(e)); addEventListener('mouseup', () => this.v?.los?.()); el.addEventListener('wheel', e => { if (this.v?.rad) { e.preventDefault(); this.v.rad(e.deltaY, e.target.closest('[data-p]')?.dataset.p); } }, { passive: false }); el.addEventListener('contextmenu', e => e.preventDefault()); el.addEventListener('change', e => this.v?.change?.(e)); el.addEventListener('input', e => this.v?.input?.(e));
  }
  get on() { return !!this.v; }
  open(v) { this.v = v; this.sig = null; this.el.hidden = false; this.el.className = v.klasse; this.el.classList.add('auf'); v.auf?.(this.el); this.mal(1); }
  ruf(t, c = '#ffd92e') { const b = this.el.querySelector('.blatt'); if (!b) return; b.querySelector('.ruf')?.remove(); const q = document.createElement('div'); q.className = 'ruf'; q.style.setProperty('--r', c); q.innerHTML = `<b>${t}</b>`; b.append(q); setTimeout(() => q.remove(), 900); } // Comicwort auf dem Pult
  close() { const v = this.v; if (!v) return; this.v = null; this.el.hidden = true; this.el.innerHTML = ''; v.weg?.(); }
  // Neu gezeichnet wird nur, wenn sich am Aufbau etwas ändert. Zahlen und Balken laufen über live()
  mal(hart) { const v = this.v; if (!v) return; const s = v.sig(); if (hart && s !== this.sig || s !== this.sig) { this.sig = s; const r = this.el.querySelector('.ruf'); v.zeichne(this.el); if (r) this.el.querySelector('.blatt')?.append(r); } v.live(this.el, 0); }
  update(dt) { if (!this.v) return; this.v.live(this.el, dt); if ((this.t = (this.t || 0) - dt) < 0) { this.t = .25; if (this.v.ok && !this.v.ok()) return this.h.zu(); this.mal(); } }
}

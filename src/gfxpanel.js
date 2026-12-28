// Grafiktest am rechten Rand: Regler wirken sofort, das Spiel bleibt sichtbar und begehbar.
import { GFX, GDEF, OPT, TONES, LOOKS_G, MIX, mixAt, mixOf, clean, loadG, saveG, toText, fromText } from './gfx.js';
import { WEATHER } from './lab.js';
const de = (v, n = 2) => (+v).toFixed(n).replace('.', ','), WX = Object.fromEntries(WEATHER.map(([, k, n]) => [k, n]));
export class GfxPanel {
  // h: lab() → Werte im Spielstand, apply(Werte), sound(name), leave(), info() → Zeile zum Raum, off() → Hinweis, wenn Grundoptionen aus sind
  constructor(h) { Object.assign(this, { h, on: false, tab: '', v: loadG(), undo: null, mute: null, raw: false }); }
  get(k) { return this.now()[k] ?? GDEF[k]; }
  now() { const l = this.h.lab(), r = { ...this.v }; for (const k in OPT) if (OPT[k].lab) { if (l[k] !== undefined && l[k] !== GDEF[k]) r[k] = l[k]; else delete r[k]; } return r; }
  push() { const v = this.raw ? {} : this.now(); if (this.mute?.[0] === '@') for (const [k] of GFX[this.mute.slice(1)]) delete v[k]; else if (this.mute) v[this.mute] = OPT[this.mute].off; this.h.apply({ ...GDEF, ...v }); }
  set(k, x) { if (OPT[k]?.lab) this.h.lab()[k] = +x; else { if (k === 'tone' ? x === 'aces' : +x === GDEF[k]) delete this.v[k]; else this.v[k] = k === 'tone' ? x : +x; saveG(this.v); } this.push(); }
  // Hauptregler: setzt alle Werte seiner Gruppe. Von Hand gemischte Feinheiten lassen sich danach zurückholen
  mix(g, t) { const v = this.now(); if (mixOf(g, v).own) { this.undo = { ...v }; this.msg = `Feinheiten bei ${g} ersetzt`; } for (const [k] of GFX[g]) delete v[k]; const l = this.h.lab(), m = { ...v, ...mixAt(g, t) }; this.v = {}; for (const k in OPT) if (OPT[k].lab) l[k] = m[k] ?? GDEF[k]; for (const [k, x] of Object.entries(clean(m))) if (!OPT[k]?.lab) this.v[k] = x; saveG(this.v); this.push(); }
  zero(g) { this.mix(g, 0); if (g === 'Bild') delete this.v.tone; saveG(this.v); this.push(); this.mrow(g, true); this.foot(); }
  all(v) { this.undo = { ...this.now() }; this.put(v); }
  put(v) { v = clean(v); const l = this.h.lab(); this.v = {}; for (const k in OPT) if (OPT[k].lab) l[k] = v[k] ?? GDEF[k]; for (const k in v) if (!OPT[k]?.lab) this.v[k] = v[k]; saveG(this.v); this.push(); this.draw(); }
  make() {
    const e = this.el = document.createElement('aside'); e.id = 'gfx'; e.setAttribute('aria-label', 'Grafiktest'); document.body.append(e);
    e.addEventListener('input', q => { const { g: k, m: M } = q.target.dataset; if (M) { this.mix(M, Math.abs(+q.target.value) < 3 ? 0 : +q.target.value); this.mrow(M); return this.foot(); } if (!k) return; this.msg = ''; this.undo = null; this.set(k, q.target.value); this.row(k); this.foot(); });
    e.addEventListener('click', q => { const b = q.target.closest('button'); if (!b) return; const { do: d, k } = b.dataset; if (d) { this[d]?.(k, b); this.h.sound('tick'); } });
    e.addEventListener('pointerdown', q => { const M = q.target.dataset.m; if (M && !mixOf(M, this.now()).own) { this.undo = null; this.msg = ''; } const b = q.target.closest('[data-hold]'); if (!b || q.button) return; b.setPointerCapture(q.pointerId); if (b.dataset.hold === 'raw') this.raw = true; else this.mute = b.dataset.hold; b.classList.add('held'); this.push(); });
    const up = () => { if (!this.raw && !this.mute) return; this.raw = false; this.mute = null; for (const b of e.querySelectorAll('.held')) b.classList.remove('held'); this.push(); }; for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) e.addEventListener(n, up); addEventListener('blur', up);
    e.addEventListener('keydown', q => { const b = q.target.closest('[data-hold]'); if (b && !q.repeat && (q.code === 'Space' || q.code === 'Enter')) { q.preventDefault(); if (b.dataset.hold === 'raw') this.raw = true; else this.mute = b.dataset.hold; b.classList.add('held'); this.push(); } }); e.addEventListener('keyup', up);
  }
  open() { if (!this.el) this.make(); this.on = true; this.msg = ''; this.text = null; document.body.classList.add('gfxon'); this.push(); this.draw(); }
  close() { if (!this.on) return; this.on = false; this.raw = false; this.mute = null; document.body.classList.remove('gfxon'); this.push(); }
  leave() { this.h.leave(); }
  go(k) { this.tab = k; this.msg = ''; this.draw(); this.el.querySelector('.gl').scrollTop = 0; }
  look(k) { this.all(LOOKS_G[k]); this.msg = k === 'Original' ? 'Alles auf Standard' : `„${k}“ geladen, jetzt weiterdrehen`; this.foot(); }
  back() { const u = this.undo; this.undo = null; if (u) this.put(u); this.msg = 'Zurückgeholt'; this.foot(); }
  tone(k) { this.undo = null; this.set('tone', k); this.draw(); }
  wx(k) { this.h.lab().wx = k; this.push(); this.draw(); }
  reset(k) { this.set(k, GDEF[k]); this.row(k, true); this.foot(); }
  async copy() { const c = this.now(), i = [`Wetter: ${WX[this.h.lab().wx || 'auto']}`, this.h.info()].join(', '); this.text = toText(c, i); this.msg = 'Kopiert. Füg es bei Claude in den Chat ein.'; try { await navigator.clipboard.writeText(this.text); } catch { this.msg = 'Markier den Text und kopier ihn mit Strg+C.'; } this.foot(); const t = this.el.querySelector('textarea'); t?.focus(); t?.select(); }
  paste() { this.text = ''; this.msg = 'Füg deine Werte ein und drück Übernehmen.'; this.foot(); this.el.querySelector('textarea').focus(); }
  take() { const v = fromText(this.el.querySelector('textarea').value); if (!v) { this.msg = 'Darin stehen keine Grafikwerte.'; return this.foot(this.el.querySelector('textarea').value); } this.all(v); this.text = null; this.msg = 'Werte übernommen'; this.foot(); }
  shut() { this.text = null; this.msg = ''; this.foot(); }
  mrow(g, slider) { const r = this.el.querySelector(`[data-mrow="${g}"]`); if (!r) return; const { t, own } = mixOf(g, this.now()), i = r.querySelector('input'), at = 50 + t / 2; r.classList.toggle('ch', !!t || own); r.querySelector('output').textContent = own ? 'eigene Mischung' : t ? (t > 0 ? '+' : '−') + Math.abs(t) : 'Standard'; if (slider) i.value = t; i.style.setProperty('--lo', Math.min(50, at) + '%'); i.style.setProperty('--hi', Math.max(50, at) + '%'); }
  row(k, slider) { const r = this.el.querySelector(`[data-row="${k}"]`); if (!r) return; const v = this.get(k), o = OPT[k]; r.classList.toggle('ch', v !== o.d); r.querySelector('output').textContent = de(v); const i = r.querySelector('input'); if (slider) i.value = v; i.style.setProperty('--at', (v - o.min) / (o.max - o.min) * 100 + '%'); }
  foot(keep) { const n = Object.keys(clean(this.now())).length, f = this.el.querySelector('.gf'), t = this.text; f.innerHTML = `${t !== null ? `<textarea spellcheck="false" aria-label="Grafikwerte als Text" ${t ? 'readonly' : ''}></textarea>` : ''}<p role="status">${this.msg || (n ? `${n} ${n === 1 ? 'Wert' : 'Werte'} geändert` : 'Alles auf Standard')}</p><div class="gb">${t !== null ? `${t ? '' : '<button class="big" data-do="take">Übernehmen</button>'}<button data-do="shut">Fertig</button>` : `<button class="big" data-do="copy">Werte kopieren</button><button data-hold="raw">Original zeigen</button>${this.undo ? '<button data-do="back">Rückgängig</button>' : '<button data-do="paste">Einfügen</button>'}`}</div>`; if (t !== null) f.querySelector('textarea').value = keep ?? t; }
  draw() {
    const chip = (d, k, n, on) => `<button data-do="${d}" data-k="${k}" aria-pressed="${!!on}" class="${on ? 'on' : ''}">${n}</button>`, y = this.el.querySelector('.gl')?.scrollTop || 0, note = this.h.off();
const T = this.tab, slider = ([k, n, d, a, b, , t]) => `<div class="gr" data-row="${k}"><button data-hold="${k}" title="Gedrückt halten: kurz aus">${n}</button><output></output><button class="gx" data-do="reset" data-k="${k}" aria-label="${n} auf Standard">${de(d)}</button><input type="range" min="${a}" max="${b}" step=".01" value="${this.get(k)}" data-g="${k}" aria-label="${n}" style="--d:${(d - a) / (b - a) * 100}%"><small>${t}</small></div>`;
    const main = () => Object.entries(MIX).map(([g, [lo, hi, t]]) => `<section class="gm" data-mrow="${g}"><button data-hold="@${g}" title="Gedrückt halten: Original zeigen">${g}</button><output></output><small>${t}</small><input type="range" min="-100" max="100" step="1" value="${mixOf(g, this.now()).t}" data-m="${g}" aria-label="${g}, von ${lo} bis ${hi}"><div class="ge"><span>${lo}</span><button data-do="go" data-k="${g}" aria-label="Feinheiten bei ${g}">Feinheiten</button><button data-do="zero" data-k="${g}">Standard</button><span>${hi}</span></div></section>`).join('');
    const extra = T === 'Bild' ? `<div class="gc"><span>Farbkurve</span>${Object.entries(TONES).map(([k, [n]]) => chip('tone', k, n, this.get('tone') === k)).join('')}</div>` : T === 'Stadt' ? `<div class="gc"><span>Wetter</span>${Object.entries(WX).map(([k, n]) => chip('wx', k, n === 'Wechselt von selbst' ? 'Wechselnd' : n, (this.h.lab().wx || 'auto') === k)).join('')}</div>` : '';
    this.el.innerHTML = `<header>${T ? '<button data-do="go" data-k="">Zurück</button>' : ''}<h2>${T || 'Grafiktest'}</h2><button data-do="leave" aria-label="Schließen">Esc</button></header><p class="gi">${T ? 'Halt einen Namen gedrückt, dann ist der Effekt kurz aus.' : 'Bild ziehen zum Umsehen, W A S D zum Laufen. Halt einen Namen gedrückt, dann siehst du diesen Bereich im Original.'}</p>${note ? `<p class="gn">${note}</p>` : ''}${T ? '' : `<div class="gp" role="group" aria-label="Startpunkt">${Object.keys(LOOKS_G).map(k => chip('look', k, k)).join('')}</div>`}<div class="gl">${T ? extra + GFX[T].map(slider).join('') : main()}</div><footer class="gf"></footer>`;
    if (T) for (const [k] of GFX[T]) this.row(k); else for (const g in MIX) this.mrow(g); this.foot(); this.el.querySelector('.gl').scrollTop = y;
  }
}

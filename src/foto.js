// Kabelfotos: Bewertung, Film und Fans. Fans bleiben für immer, auch beim Umzug.
import { PLATZ } from './platz.js';
export const FILM = 180, FILMS = 3; // Sekunden je Bild, Bilder im Vorrat
const NAMES = ['Unbekannt', 'Geheimtipp', 'Kabelfreund', 'Hingucker', 'Stadtgespräch', 'Trendsetter', 'Titelblatt', 'Neonstar', 'Ikone', 'Legende', 'Mythos'];
const nice = v => { const p = 10 ** (Math.floor(Math.log10(v)) - 1); return Math.round(v / p) * p; };
export const fanNeed = l => l < 1 ? 0 : nice(100 * 2.2 ** (l - 1));
export const fanName = l => NAMES[l] || `Mythos ${l - 9}`;
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
// Bildausschnitt: r = Rechteck des Racks im Sucher (0 bis 1 auf beiden Achsen), a = Winkel zur Vorderseite in Grad
export function framing(r, a) {
  const h = r.y1 - r.y0, w = r.x1 - r.x0, over = Math.max(0, -r.x0, -r.y0, r.x1 - 1, r.y1 - 1), size = Math.max(h, w), d = Math.hypot((r.x0 + r.x1) / 2 - .5, (r.y0 + r.y1) / 2 - .5);
  return { fill: cl((size - .3) / .4) * cl(1 - over / .3), mid: cl(1 - (d - .05) / .35), front: cl(1 - (a - 12) / 40), over };
}
export const fotoRank = v => v >= 90 ? 'S' : v >= 76 ? 'A' : v >= 58 ? 'B' : 'C';
export const FOTO = {
  fotoSync() { const q = this.s.foto ||= { n: FILMS, t: this.s.stats.time || 0, best: 0 }, T = this.s.stats.time || 0; if (q.n >= FILMS) q.t = T; while (q.n < FILMS && T - q.t >= FILM) { q.n++; q.t += FILM; } return q; },
  fotoWait() { const q = this.fotoSync(); return q.n >= FILMS ? 0 : Math.max(0, FILM - (this.s.stats.time - q.t)); },
  fanLv() { let l = 0; while (this.s.fans >= fanNeed(l + 1)) l++; return l; },
  fotoScore(e, q) { // Ordnung zählt am meisten, dann Ausschnitt und Schärfe, Extras sind ein Bonus
    const o = Math.round(this.rackOrder(e) || 0), srv = e.devs.filter(d => d.parts && d.on).length, extra = Math.min(10, Math.min(6, this.hidden(e)) + (e.art ? 3 : 0) + (e.ten ? 2 : 0) + (srv >= 4 ? 3 : 0)), comp = q.fill * .4 + q.mid * .3 + q.front * .3, v = Math.round(Math.min(100, o * .5 * (.45 + .55 * comp) + comp * 25 + q.focus * 15 + extra)); // wer das Rack kaum drauf hat, kann auch die Ordnung nicht zeigen
    return { v, rank: fotoRank(v), o, extra };
  },
  shoot(e, q) { // Bild machen: verbraucht Film, bringt Fans, bei neuem Rekord doppelt
    const F = this.fotoSync(); if (F.n < 1 || !e) return null; if (F.n >= FILMS) F.t = this.s.stats.time || 0; F.n--;
    const r = this.fotoScore(e, q), rec = r.v > F.best, l0 = this.fanLv(), fans = Math.max(1, Math.round((r.v / 10) ** 2 * .6 * (1 + .2 * (this.s.level - 1)) * (rec ? 2 : 1))); if (rec) F.best = r.v; this.s.fans += fans; this.s.stats.fotos = (this.s.stats.fotos || 0) + 1;
    const l = this.fanLv(), core = [...Array(l - l0)].reduce((a, _, i) => a + 1 + Math.floor((l0 + i + 1) / 2), 0); if (core) this.addCores(core); if (l > l0) this.emit('fans', { l, core }); return { ...r, fans, rec, l, up: l - l0, core };
  },
};
export const FOTOKEY = 'datapunk.fotos' + PLATZ, album = () => { try { return JSON.parse(localStorage.getItem(FOTOKEY)) || []; } catch { return []; } }; // Bilder liegen neben dem Spielstand

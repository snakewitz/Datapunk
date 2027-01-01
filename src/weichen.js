// Der große Ausfall: Ein ganzer Standort ist weg, und seine Dienste rollen als kleine Züge an. Oben laufen nur wenige zugleich weiter, unten können sie warten.
// Wer wie lange wartet, steht dran. Hier steht nur die Logik, gezeichnet wird in weichengame.js.
export const DIENST = { // p: wie wichtig, w: so lange hält er ohne Strom durch, r: so lange braucht er einen Platz
  klinik: { n: 'Notaufnahme', p: 5, w: 4.5, r: 8, c: '#ff3b5c' }, wache: { n: 'Notruf', p: 4, w: 6, r: 7, c: '#4a7aff' }, bahn: { n: 'Bahnsignale', p: 4, w: 7, r: 8, c: '#ffb02e' },
  boerse: { n: 'Börse', p: 3, w: 11, r: 6, c: '#3dff9e' }, nudel: { n: 'Bestellungen', p: 2, w: 17, r: 6, c: '#ff8a1f' }, hafen: { n: 'Kräne', p: 2, w: 19, r: 7, c: '#12b8d8' },
  spiel: { n: 'Spielhalle', p: 1, w: 24, r: 6, c: '#ff4fd8' }, film: { n: 'Filmtrailer', p: 1, w: 30, r: 7, c: '#b06bff' }, katze: { n: 'Katzenvideos', p: 1, w: 42, r: 5, c: '#ffd92e' },
};
const EILT = ['klinik', 'wache', 'bahn'], RUHIG = ['boerse', 'nudel', 'hafen', 'spiel', 'film', 'katze'];
export const OBEN = 3, UNTEN = 7, ROLLT = 3.2; // Plätze und Sekunden vom Tunnel bis zur Weiche
export const rangVon = q => q > .995 ? 'S' : q >= .85 ? 'A' : q >= .6 ? 'B' : 'C';
export class Weichen {
  constructor(level = 15, leicht = 0, rnd = Math.random) {
    const n = Math.min(12, 9 + Math.floor(Math.max(0, level - 15) / 3)), L = []; this.gap = Math.max(1.6, 1.8 - Math.max(0, level - 15) * .02) * (1 + .12 * leicht); let eil = 0, ruh = [];
    for (let i = 0; i < n; i++) { const e = i > 1 && eil < 1 && (rnd() < .5 || L.length - L.findLastIndex(t => t.p > 3) > 3); eil = e ? 1 : eil - 1; if (!ruh.length) ruh = [...RUHIG].sort(() => rnd() - .5); const k = e ? EILT[Math.floor(rnd() * 3)] : ruh.pop(), D = DIENST[k]; L.push({ i, k, n: D.n, p: D.p, c: D.c, w: D.w * (1 + .15 * leicht), g: D.w * (1 + .15 * leicht), r: D.r * 1.4, rest: D.r * 1.4, st: 'tunnel', x: 0, pl: -1 }); }
    Object.assign(this, { L, t: 0, hoch: 1, next: .4, i: 0, ev: [], sum: L.reduce((a, t) => a + t.p, 0) });
  }
  frei(st) { const n = st === 'an' ? OBEN : UNTEN, b = new Set(this.L.filter(t => t.st === st).map(t => t.pl)); for (let i = 0; i < n; i++) if (!b.has(i)) return i; return -1; }
  stell() { this.hoch = 1 - this.hoch; return this.hoch; }
  hin(t, st) { const pl = this.frei(st); if (pl < 0) return false; t.st = st; t.pl = pl; return true; }
  // Ein Klick auf einen Zug: unten heißt „jetzt du“, oben heißt „mach kurz Pause“
  tipp(t) {
    if (t.st === 'steht') { if (!this.hin(t, 'an')) { this.ev.push(['voll', t]); return false; } this.ev.push(['los', t]); return true; }
    if (t.st === 'an') { if (!this.hin(t, 'steht')) return false; t.g = Math.max(t.g, t.w * .45); this.ev.push(['pause', t]); return true; } return false;
  }
  step(dt) {
    this.t += dt; if ((this.next -= dt) <= 0 && this.i < this.L.length) { const t = this.L[this.i++]; t.st = 'rollt'; this.next = this.gap; this.ev.push(['kommt', t]); }
    for (const t of this.L) {
      if (t.st === 'rollt') { if ((t.x += dt / ROLLT) < 1) continue; t.x = 1; if (this.hoch && this.hin(t, 'an')) this.ev.push(['los', t]); else { if (this.hoch) { t.g *= .8; this.ev.push(['voll', t]); } if (this.hin(t, 'steht')) this.ev.push(['warte', t]); else this.aus(t); } }
      else if (t.st === 'an') { t.g = Math.min(t.w, t.g + dt); if ((t.rest -= dt) <= 0) { t.st = 'gut'; this.ev.push(['gut', t]); } }
      else if (t.st === 'steht' && (t.g -= dt) <= 0) this.aus(t);
    }
  }
  aus(t) { t.st = 'aus'; this.ev.push(['aus', t]); }
  holen() { const e = this.ev; this.ev = []; return e; }
  get fertig() { return this.i >= this.L.length && this.L.every(t => t.st === 'gut' || t.st === 'aus'); }
  get punkte() { return this.L.reduce((a, t) => a + (t.st === 'gut' ? t.p : 0), 0); }
  get quote() { return this.punkte / this.sum; }
}

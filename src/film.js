// Filmaufträge: Server mit der Karte „Bild“ berechnen Bilder für die Filmstudios. Drei Angebote liegen auf dem Tisch, du nimmst eins. Groß und knapp oder klein und sicher.
// Rechnen macht heiß: Ein Bildserver zieht mehr Strom und heizt entsprechend. Zu spät heißt nur halber Lohn, nie Strafe. Das Meisterstück ist die Premiere.
import { ITEMS, EIN, SOLL } from './data.js';
import { GLASH } from './waerme.js';
export const FILM = { takt: [150, 120], watt: 1.35, prem: 1.75, ab: 10 }; // Sekunden bis zu neuen Angeboten, Mehrverbrauch im Bildbetrieb und bei der Premiere, ab Level
export const PREM = { trust: 2, t: 600, heiss: 55, luft: 12 }; // Sekunden bis Mitternacht, kein Rack darüber, so viele Sekunden zu heiß sind insgesamt erlaubt
const TITEL = ['Regen auf Blech', 'Der letzte Kurier', 'Neonherz', 'Zwölf Etagen Nacht', 'Mika fällt', 'Die Stadt ohne Schlaf', 'Kirschblüten aus Stahl', 'Gleis Null', 'Alles explodiert 12', 'Ein Zimmer über dem Kanal', 'Glaswald', 'Die Frau im Funkloch'];
const ART = [{ n: 'Werbespot', g: .55, t: 1.9, v: .85, r: 0, s: 'Klein und sicher' }, { n: 'Serienfolge', g: 1, t: 1.35, v: 1.1, r: 1, s: 'Solide' }, { n: 'Actionszene', g: 1.7, t: 1.04, v: 1.4, r: 2, s: 'Groß und knapp' }];
export const FILMREGEL = { // s.film = { L: Angebote, c: laufender Auftrag { n, art, need, have, t, t0, pay, spät }, t: bis zu neuen Angeboten, fertig, pünktlich, zuletzt: Titel für die Hochhäuser, prem: { have, need, t, luft }, fehl }
  bildOpen() { return this.homeInit().own >= GLASH && this.s.level >= FILM.ab; },
  filmInit() { return this.s.film ||= { L: [], c: null, t: 0, fertig: 0, puenkt: 0, zuletzt: '' }; },
  bilder() { return [...this.dev.values()].filter(x => x.d.rolle === 'bild'); },
  // Bilder je Sekunde: Die Grafikkarte zählt fast allein
  bildKraft(d) { const p = d.parts; return p?.cpu && p.ram ? (1 + (p.gpu ? ITEMS[p.gpu].tier * 4 : 0) + ITEMS[p.cpu].tier * .5) * (1 + .06 * this.ocLv(d)) * (p.npu ? 1.25 : 1) : 0; },
  bildRate(voll) { return this.bilder().reduce((a, { d, e }) => a + (voll || d.on ? this.bildKraft(d) * (voll ? 1 : e.eff || 1) : 0), 0); },
  // Was eine Minute Rechenzeit wert ist: so viel, wie dieselben Server sonst einbringen würden. Alte Karten zählen entsprechend weniger
  filmWert() { const o = Math.max(GLASH, this.ort), soll = 1 + 4.5 * (o + 1); return Math.max(this.lohn(.15), EIN[o] * Math.min(1.3, this.bilder().reduce((a, x) => a + Math.min(1.4, this.bildKraft(x.d) / soll) ** 1.4, 0) / SOLL[o])); },
  filmNeu() { const f = this.filmInit(), r = Math.max(20, this.bildRate(1)), frei = TITEL.filter(t => t !== f.zuletzt && !f.L.some(o => o.n === t)); f.L = ART.map((A, i) => { const T = frei.splice(Math.floor(this.rnd() * frei.length), 1)[0], need = Math.round(r * 240 * A.g * (.9 + this.rnd() * .2) / 10) * 10, t = Math.round(240 * A.g * A.t / 5) * 5; return { id: this.id(), n: T, art: i, need, have: 0, t, t0: t, pay: Math.round(this.filmWert() * 5.4 * A.g * A.v) }; }); f.t = FILM.takt[0] + this.rnd() * FILM.takt[1]; this.emit('film', { st: 'neu' }); },
  filmAn(id) { const f = this.filmInit(), o = f.L.find(o => o.id === id); if (!o || f.c || f.prem || !this.bilder().length) return false; f.c = o; f.L = []; this.emit('film', { st: 'an', o }); return true; },
  filmTick(dt) {
    this.bildV = 0; if (!this.bildOpen()) return; const f = this.filmInit(), r = this.bildRate(); this.bildV = r; if (f.prem) return this.premTick(dt, r);
    if (!f.c) { if ((f.t -= dt) <= 0 || !f.L.length) this.filmNeu(); return; } const c = f.c; c.have += r * dt; c.t -= dt; if (c.t <= 0 && !c.spaet) { c.spaet = 1; this.emit('film', { st: 'spaet', o: c }); }
    if (c.have < c.need) return; const v = Math.round(c.pay * (c.spaet ? .5 : 1)); f.c = null; f.fertig++; f.zuletzt = c.n; if (!c.spaet) f.puenkt++; f.t = 6; this.earn(v, 'film'); this.tat('job', c.spaet ? .5 : 1, 'film:' + c.art); this.merkNeu('Film: ' + ART[c.art].n); if (this.trust('film') && !c.spaet) this.trustAdd('film', [.1, .2, .3][c.art]); this.emit('film', { st: 'fertig', o: c, v, n: f.fertig, p: f.puenkt });
  },
  filmArt(i) { return ART[i]; },
  // ---------- Meisterstück: die Premiere ----------
  premNeed() { return Math.round(Math.max(60, this.bildRate(1)) * PREM.t * .78 / 10) * 10; },
  premWhy() { const s = this.s, f = this.filmInit(); if (s.room !== GLASH) return 'Das geht nur im Glashaus'; if (f.prem) return 'Läuft schon'; if (f.c) return 'Erst der laufende Auftrag'; if (s.probe || s.flut?.nacht || s.abend?.turn) return 'Gerade läuft etwas anderes'; const t = this.trust('film'); if (t < PREM.trust) return t ? `Vertrauen ${t} von ${PREM.trust} bei den Filmstudios` : 'Die Filmstudios sind noch nicht am Netz'; const n = this.bilder().filter(x => x.d.on).length; if (n < 6) return `${n} von 6 Servern mit der Karte „Bild“`; const e = this.premEng(); return e ? `${e} wird dabei überlastet` : null; },
  // Bei der Premiere ziehen alle Karten mehr Strom. Welches Gerät hält das nicht aus?
  premEng() { const k = FILM.prem / FILM.watt; for (const e of this.s.ents) if (e.kind === 'gen' && e.load * k > ITEMS[e.item].cap) return ITEMS[e.item].name; for (const { d } of this.dev.values()) { const it = ITEMS[d.item.split('|')[0]]; if (it.kind === 'pdu' && d.load * k > this.leistCap(d)) return it.name; } return ''; },
  premLohn() { return Math.round(this.lohn(this.s.m.premiere ? 3 : 8)); },
  premLuft() { return PREM.luft + 10 * Math.min(4, this.s.film?.fehl || 0); },
  premHeiss() { return this.s.ents.filter(e => e.kind === 'rack' && e.heat > 0 && e.temp > PREM.heiss); },
  premStart() { if (this.premWhy()) return false; const f = this.s.film; f.prem = { have: 0, need: this.premNeed(), t: PREM.t, luft: this.premLuft() }; this.emit('premiere', { st: 'an' }); return true; },
  premTick(dt, r) {
    const f = this.s.film, P = f.prem, H = this.premHeiss(); P.have += r * dt; P.t -= dt; if (this.s.room !== GLASH) return this.premAus('Du bist ausgezogen.'); if (H.length) { if (!P.warn) { P.warn = 1; this.emit('premiere', { st: 'heiss', e: H[0] }); } P.luft -= dt; if (P.luft <= 0) return this.premAus('Ein Rack wurde zu heiß.'); } else P.warn = 0;
    if (P.have >= P.need) return this.premGut(); if (P.t <= 0) this.premAus(`Um Mitternacht fehlten noch ${Math.round((1 - P.have / P.need) * 100)} % der Bilder.`);
  },
  premAus(why) { const f = this.s.film; delete f.prem; f.fehl = (f.fehl || 0) + 1; f.t = 30; this.emit('premiere', { st: 'aus', why }); },
  premGut() { const s = this.s, f = s.film, first = !s.m.premiere, v = this.premLohn(), rest = Math.round(f.prem.t); delete f.prem; f.t = 60; f.zuletzt = 'Die Lichter von Datapunk'; s.m.premiere = { t: Math.round(s.stats.time), rest }; this.earn(v, 'extra'); if (first) { this.tat('meister', 1, 'm:premiere'); this.merk('Meisterstück: Die Premiere'); this.give('crate', 3, 'Premiere'); } this.emit('premiere', { st: 'gut', v, first, rest }); },
};

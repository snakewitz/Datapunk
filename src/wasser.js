// Der Kanal im Kellergewölbe: Nach starkem Regen steigt das Wasser. Was unten im Rack steckt, wird nass und macht Pause, bis es wieder trocken ist. Kaputt geht nie etwas.
// Das Meisterstück ist die Hochwassernacht: Das Wasser kommt höher als je zuvor, danach holst du alles aus der zweiten Kopie zurück.
import { ITEMS, RACK_U } from './data.js';
export const KELLER = 1, FLUT = { erst: 200, pause: [840, 420], warn: 45, steigt: 60, steht: 90, faellt: 60, trocken: 25 }; // Sekunden
export const HOCH = { kopien: 6, trust: 2, h: 8, steigt: 90, steht: 100, faellt: 70 }; // Hochwassernacht: so viele doppelte Sammlungen, Vertrauen des Hafens, Höhe in Einheiten
export const WASSER = { // Methoden für die Simulation. s.flut = { ph Phase, t Rest, h Höhe in Einheiten, m Höchststand, n überstandene, nacht }
  flutInit() { return this.s.flut ||= { ph: 'ruhe', t: FLUT.erst, h: 0, m: 0, n: 0 }; },
  get pegel() { return this.s.room === KELLER ? this.s.flut?.h || 0 : 0; },
  // Steht dieses Gerät gerade im Wasser?
  imWasser(d) { return this.pegel > d.slot + .15; },
  nassTick(dt) { for (const { d, e } of this.dev.values()) { if (this.imWasser(d)) { if (!d.nass) { this.s.stats.nass = (this.s.stats.nass || 0) + 1; this.emit('nass', { d, e }); } d.nass = FLUT.trocken; if (this.s.flut.nacht && this.istArch(d)) d.schlamm = 1; } else if (d.nass && (d.nass -= dt) <= 0) { delete d.nass; this.emit('trocken', { d, e }); } } },
  // Was wäre beim nächsten Hochwasser nass? Für die Anzeige am Rack
  flutMax() { const f = this.flutInit(); return f.nacht ? HOCH.h : f.n ? Math.min(6, 2 + 2 * Math.floor(f.n / 2 % 3)) : 2; },
  flutStart(nacht) { const f = this.flutInit(); if (this.s.room !== KELLER || f.ph !== 'ruhe') return false; f.nacht = nacht ? 1 : 0; f.m = this.flutMax(); f.ph = 'warn'; f.t = nacht ? 12 : FLUT.warn; this.emit('flut', { ph: 'warn', m: f.m, nacht: f.nacht }); return true; },
  flutTick(dt) {
    const s = this.s; if (s.room !== KELLER) { if (s.flut) { if (s.flut.nacht) this.hochEnde('Du bist ausgezogen.'); if (s.flut.ph !== 'ruhe') Object.assign(s.flut, { ph: 'ruhe', h: 0, t: 300, nacht: 0 }); } this.nassTick(dt); return; }
    const f = this.flutInit(), Z = f.nacht ? HOCH : FLUT; if (f.ph !== 'ruhe' || !s.probe && f.nacht !== 2) f.t -= dt; // solange noch Daten zurückzuholen sind, kommt kein neues Wasser
    if (f.ph === 'steigt') f.h = f.m * (1 - Math.max(0, f.t) / Z.steigt); else if (f.ph === 'faellt') f.h = f.m * Math.max(0, f.t) / Z.faellt;
    this.nassTick(dt); if (f.t > 0) return;
    if (f.ph === 'ruhe') this.flutStart(); else if (f.ph === 'warn') { f.ph = 'steigt'; f.t = Z.steigt; this.emit('flut', { ph: 'steigt', m: f.m, nacht: f.nacht }); } else if (f.ph === 'steigt') { f.ph = 'steht'; f.h = f.m; f.t = Z.steht; } else if (f.ph === 'steht') { f.ph = 'faellt'; f.t = Z.faellt; this.emit('flut', { ph: 'faellt', m: f.m, nacht: f.nacht }); }
    else if (f.ph === 'faellt') { f.ph = 'ruhe'; f.h = 0; f.t = FLUT.pause[0] + this.rnd() * FLUT.pause[1]; f.n++; s.stats.fluten = (s.stats.fluten || 0) + 1; this.treibgut(); this.emit('flut', { ph: 'ruhe', m: f.m, n: f.n, nacht: f.nacht }); if (f.m >= 4 && !s.m.mauer) this.mauerAuf(); if (f.nacht) this.hochPruef(); }
  },
  // Der Kanal lässt etwas da: liegt am Boden und wird eingesammelt wie Müll
  treibgut() {
    const f = this.s.flut, free = [], n = Math.min(6, 2 + Math.ceil(f.m / 2)); for (let x = 1; x < this.room.w - 1; x++) for (let z = 2; z < this.room.d - 1; z++) if (!this.cells.has(x + ',' + z) && !this.messAt.has(x + ',' + z)) free.push([x, z]);
    for (let i = 0; i < n && free.length; i++) { const [[cx, cz]] = free.splice(Math.floor(this.rnd() * free.length), 1), m = { id: 'w' + this.id(), cx, cz, t: i % 5, a: this.rnd() * 6.3, v: Math.round(this.lohn(.2)), treib: 1 }; if (!i) m.g = f.n === 1 ? 'l_helm' : this.rnd() < .3 ? 'crate' : 'scrap'; this.s.mess.push(m); } this.rebuild(); this.emit('mess');
  },

  // ---------- Meisterstück: die Hochwassernacht ----------
  hochWhy() { const s = this.s, f = this.flutInit(); if (s.room !== KELLER) return 'Das geht nur im Kellergewölbe'; if (f.nacht) return 'Läuft schon'; if (s.probe) return 'Erst die Nachtprobe beenden'; const n = this.doppelt(); if (n < HOCH.kopien) return `${n} von ${HOCH.kopien} Sammlungen doppelt gesichert`; const t = this.trust('hafen'); if (t < HOCH.trust) return t ? `Vertrauen ${t} von ${HOCH.trust} im Hafen` : 'Der Hafen hängt noch nicht an deinem Netz'; if (f.ph !== 'ruhe') return 'Das Wasser muss erst ablaufen'; return null; },
  hochStart() { if (this.hochWhy()) return false; return this.flutStart(1); },
  // Nach dem Ablaufen: Von jeder Sammlung muss mindestens eine Kopie trocken geblieben sein
  hochPruef() { const L = this.s.arch.L.filter(c => c.p), dry = (c, w) => c[w] && !this.dev.get(c[w][0])?.d.schlamm, weg = L.filter(c => !dry(c, 'p') && !dry(c, 'q')); if (weg.length) return this.hochEnde(weg.length === 1 ? `Von „${this.sammInfo(weg[0]).n}“ standen alle Kopien im Wasser.` : `Von ${weg.length} Sammlungen standen alle Kopien im Wasser.`); this.s.flut.nacht = 2; this.emit('hoch', { st: 'holen', n: this.schlamm().length }); if (!this.schlamm().length) this.hochGut(); },
  hochLohn() { return Math.round(this.lohn(this.s.m.flut ? 3 : 8)); },
  hochRisiko() { const tief = a => !a || (this.dev.get(a[0])?.d.slot ?? 0) + .15 < HOCH.h; return (this.s.arch?.L || []).filter(c => c.p && tief(c.p) && tief(c.q)).length; }, // Sammlungen, von denen nichts trocken bliebe
  mauerAuf() { this.s.m.mauer = { t: Math.round(this.s.stats.time) }; this.tat('kern', 1, 'm:mauer'); this.merk('Geheimnis: Tomas’ Piratensender'); this.emit('mauer'); }, // Geheimnis: Hinter der Südwand steht ein Sender
  schlamm() { return [...this.dev.values()].filter(x => x.d.schlamm); },
  // Am nassen Server halten: seine Daten kommen aus der zweiten Kopie zurück
  holBar(d) { return this.panneBar(d) || !!d?.schlamm && !d.nass && this.s.flut?.nacht === 2; },
  hol(d) { if (d?.panne) return this.panneHand(d); if (!this.holBar(d)) return false; delete d.schlamm; this.tat('arch', 2); this.update(0); this.emit('geholt', { d, rest: this.schlamm().length }); if (!this.schlamm().length) this.hochGut(); return true; },
  hochGut() { const s = this.s, first = !s.m.flut; s.flut.nacht = 0; s.m.flut = { t: Math.round(s.stats.time), n: this.doppelt() }; const v = Math.round(this.lohn(first ? 8 : 3)); this.earn(v, 'extra'); if (first) { this.tat('meister', 1, 'm:flut'); this.merk('Meisterstück: Hochwassernacht'); this.give('crate', 3, 'Hochwassernacht'); } this.emit('hoch', { st: 'gut', v, first }); },
  hochEnde(why) { const f = this.s.flut; f.nacht = 0; for (const { d } of this.schlamm()) delete d.schlamm; this.update(0); this.emit('hoch', { st: 'aus', why }); }, // nichts geht verloren: Der Hafen hatte für die Übung noch eine dritte Kopie
};

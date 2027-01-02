// Netzcafé: Server mit der Karte „Spiel“ bedienen Gäste. Abends kommen alle auf einmal, und dann zählen kurze Wege mehr als schöne.
// Wer tagsüber archiviert und abends auf Spiel umsteckt, verdient am meisten. Das Meisterstück ist der Turnierabend. Ein schlechter Abend kostet nie Geld.
import { EIN, ITEMS } from './data.js';
export const CAFE = 2, ABEND = { tag: [430, 90], kommt: 45, abend: 200, pause: 150 }; // Sekunden: Pause bis zur nächsten Welle, Ankommen, Andrang, frühestens so bald darf man einladen
export const TURNIER = { ruf: 4, trust: 2, g: 200, kommt: 40, t: 240, luft: 15 }; // so viele Gäste, so viele Sekunden lang, so viel Ruckeln ist insgesamt erlaubt
export const PING = { basis: 4, meter: 1.1, geraet: 5, gut: 20, ok: 32, stau: 16, um: 4 }; // Millisekunden: je Meter Kabel, je Gerät dazwischen. Bis gut: perfekt, über ok: es ruckelt
export const STAU = 100; // so lange ist eine Leitung voll. Es wird erst langsam schlimm
const teil = (d, p) => d.parts[p] ? ITEMS[d.parts[p]].tier : 0, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const STERN = ['Kennt keiner', 'Geht so', 'Ganz nett', 'Gut', 'Sehr gut', 'Legende'];
export const GAST = { // Methoden für die Simulation. s.abend = { ph Phase, t Rest, g Gäste, ruf 0 bis 5, n gute Abende, sum und ruck für die Abrechnung, stau, um Umleitung, turn Turnier, luft, wette, zero }
  spielOpen() { return this.homeInit().own >= CAFE; },
  zweiOpen() { return this.spielOpen() && this.s.level >= 9; }, // zweite Steckkarte: Der Server hält zwei Karten bereit und wechselt sofort
  abendInit() { return this.s.abend ||= { ph: 'tag', t: 240, g: 0, ruf: 1, n: 0, al: 0 }; },
  spieler() { return [...this.dev.values()].filter(x => x.d.rolle === 'spiel'); },
  plaetze(d) { return d.parts?.cpu && d.parts.ram ? 5 * (teil(d, 'cpu') + teil(d, 'ram') + teil(d, 'gpu')) + 2 * teil(d, 'npu') : 0; }, // so viele Gäste schafft ein Server
  // Der Weg vom Server bis zum Uplink: Meter Kabel und Geräte dazwischen. null: nicht verbunden
  weg(d) { let key = d.id + ':n', m = 0; for (let n = 0; n < 4; n++) { const c = this.used.get(key); if (!c) return null; m += c.q?.len || 1; const a = c.a.split(':')[0]; if (a === 'UPL') return { m, n }; key = a + (this.ent.get(+a)?.kind === 'hub' ? this.used.has(a + ':m0') ? ':m0' : ':m1' : ':in'); } return null; },
  // Antwortzeit in Millisekunden, dazu woran sie liegt
  ping(d) {
    const w = this.weg(d); if (!w) return null; const X = this.dev.get(d.id), nd = d.nd && this.dev.get(d.nd)?.d, last = nd ? nd.load / Math.max(1, this.swCap(nd)) : 0, f = this.s.abend || {}, T = { weg: w.m * PING.meter, geraete: w.n * PING.geraet, switch: last > .85 ? Math.min(20, (last - .85) * 40) : 0, hitze: Math.max(0, (X.e.temp || 22) - 60) * .5, stau: f.stau ? PING.stau * Math.min(1, (STAU - f.stau) / 55) : 0 };
    return { ms: Math.max(1, PING.basis + Object.values(T).reduce((a, b) => a + b, 0) - this.ocLv(d) * .6 - (f.um ? PING.um : 0) - this.s.uplink * .5), m: w.m, n: w.n, T };
  },
  gastMax() { const f = this.abendInit(); return f.turn ? TURNIER.g : Math.round(Math.min(TURNIER.g, 36 + 22 * f.ruf + 4 * Math.min(12, f.n))); },
  // Wie viele wollen gerade spielen
  andrang() { const f = this.abendInit(), M = this.gastMax(), tag = .12; if (f.ph === 'tag') return M * tag; if (f.ph === 'kommt') return M * (tag + .4 * (1 - f.t / (f.turn ? TURNIER.kommt : ABEND.kommt))); const k = 1 - f.t / (f.turn ? TURNIER.t : ABEND.abend); return M * (f.turn ? Math.min(1, .7 + .3 * Math.sin(k * Math.PI * 7) ** 2 + .3 * k) : Math.min(1, .52 + k * 2.4) * (k > .88 ? 1 - (k - .88) * 3 : 1)); },
  // Setzt die Gäste auf die Server, die schnellsten zuerst. Liefert, bei wie vielen es läuft und bei wie vielen nicht
  setzen(g) {
    const L = this.spieler().map(x => ({ d: x.d, p: x.d.on ? this.ping(x.d) : null })); let rest = g, gut = 0, ruck = 0, gold = 0; for (const o of L) { o.ms = o.p ? o.p.ms : 999; o.d.ms = o.p ? o.ms : null; o.d.gast = 0; } L.sort((a, b) => a.ms - b.ms);
    for (const o of L) { if (o.ms === 999) break; const n = Math.min(rest, this.plaetze(o.d)); rest -= n; o.d.gast = n; if (o.ms > PING.ok) ruck += n; else { gut += n; if (o.ms <= PING.gut) gold += n; } } return { gut, gold, ruck: ruck + rest, ohne: rest };
  },
  gastRate(q) { return (q.gut + q.gold * .25) * EIN[this.ort] / 60 / TURNIER.g * 1.7 * (this.s.abend.turn ? 1.5 : 1) * (this.s.room > CAFE ? .6 : 1); }, // ₵ je Sekunde. Nach dem Umzug spielen sie von weitem mit und zahlen weniger als am Tresen
  abendTick(dt) {
    const s = this.s; this.gastV = 0; for (const { d } of this.dev.values()) if (d.boot > 0 && (d.boot -= dt) <= 0) { delete d.boot; this.emit('boot', d); } if (!this.spielOpen()) return; const f = this.abendInit(), L = this.spieler(); if (!(f.ph === 'tag' && (s.probe || s.flut?.nacht || s.film?.prem))) f.t -= dt;
    const ziel = L.length || f.turn ? this.andrang() : 0; f.g += clamp(ziel - f.g, -dt * 6, dt * (f.turn ? 9 : 5)); const q = this.lage = this.setzen(Math.round(f.g)), r = f.g > 1 ? q.ruck / Math.max(1, Math.round(f.g)) : 0; this.gastV = this.gastRate(q); if (this.gastV) this.earn(this.gastV * dt, 'gast');
    if (f.ph === 'abend' && L.length) { f.sum = (f.sum || 0) + f.g * dt; f.ruck = (f.ruck || 0) + q.ruck * dt; if (r > .05 && !f.klage && f.g > 8) { f.klage = 1; this.emit('ruckel', { ...q, d: L.map(x => x.d).filter(d => d.gast).sort((a, b) => b.ms - a.ms)[0] }); } if (r < .01) f.klage = 0; if (f.turn && r > .02) { f.luft -= dt * Math.min(1, r * 3); if (f.luft <= 0) return this.turnEnde(); } }
    // Mitten am Abend läuft eine Leitung in der Stadt voll. Wer sie umgeht, hat für den Rest des Abends sogar Luft
    if (f.stau) { if ((f.stau -= dt) <= 0) { f.stau = 0; this.emit('stau', { st: 'weg' }); } } else if (f.ph === 'abend' && f.st > 0 && (f.st -= dt) <= 0) { f.st = 0; if (L.length && s.level >= 8 || f.turn) { f.stau = STAU; this.emit('stau', { st: 'an' }); } }
    if (f.t > 0) return;
    if (f.ph === 'tag') { f.ph = 'kommt'; f.t = ABEND.kommt; this.emit('abend', { ph: 'kommt', L: L.length, g: this.gastMax() }); if (L.length) this.merkNeu('Die Abendwelle'); }
    else if (f.ph === 'kommt') Object.assign(f, { ph: 'abend', t: f.turn ? TURNIER.t : ABEND.abend, sum: 0, ruck: 0, klage: 0, um: 0, st: f.turn ? 70 : 45 + this.rnd() * 60 }, this.emit('abend', { ph: 'abend', L: L.length, turn: f.turn }) && {});
    else this.abendEnde();
  },
  abendNacht() { const f = this.s.abend; Object.assign(f, { ph: 'tag', t: ABEND.tag[0] + this.rnd() * ABEND.tag[1], stau: 0, um: 0, st: 0, turn: 0, al: this.s.stats.time }); },
  abendEnde() {
    const f = this.s.abend, r = f.sum > 50 ? f.ruck / f.sum : 1, n = Math.round(f.sum / (f.turn ? TURNIER.t : ABEND.abend)); if (f.turn) return this.turnGut(); const da = f.sum > 50, w = f.wette; f.wette = 0; this.abendNacht(); if (!da) return this.emit('abend', { ph: 'ende', da });
    const note = r <= .04 ? 3 : r <= .13 ? 2 : r <= .35 ? 1 : 0, alt = f.ruf; f.ruf = clamp(f.ruf + [-.1, .3, .6, .9][note], 1, 5); this.s.stats.abende = (this.s.stats.abende || 0) + 1; this.tat('gast', [.4, 1, 1.6, 2.5][note], 'abend:' + note); let v = 0;
    if (note === 3) { f.n++; this.s.stats.glatt = (this.s.stats.glatt || 0) + 1; v = this.lohn(.5); if (w) { v += this.lohn(1); this.s.stats.wetten = (this.s.stats.wetten || 0) + 1; } this.earn(Math.round(v), 'gast'); if (!f.zero) { f.zero = 1; this.merk('Zero sitzt an Platz 7'); } } if (this.trust('spiel')) this.trustAdd('spiel', [0, .1, .25, .45][note]);
    const tausch = this.distOn('unter') && note > 1 ? this.hehler() : null; this.emit('abend', { ph: 'ende', da, note, r, n, v: Math.round(v), ruf: f.ruf, alt, wette: w, erst: f.n === 1 && note === 3, tausch });
  },
  // Die Unterstadt zahlt mit dem, was so herumliegt. Manches davon führt kein Laden
  hehler() { const t = clamp(this.ort + Math.floor(this.rnd() * 2), 1, 10), p = ['cpu', 'ram', 'gpu'][Math.floor(this.rnd() * 3)], v = ['e', 'w', ''][Math.floor(this.rnd() * 3)], k = [p + t + v, p + t].find(k => ITEMS[k]); this.give(k); return k; },
  // Einladen: Wer bereit ist, muss nicht warten
  ladWhy() { const f = this.abendInit(); if (f.ph !== 'tag') return 'Der Abend läuft schon'; if (!this.spieler().length) return 'Erst braucht ein Server die Karte „Spiel“'; const r = ABEND.pause - (this.s.stats.time - (f.al || -1e9)); return r > 0 ? 'Die meisten schlafen noch' : this.s.probe || this.s.flut?.nacht ? 'Gerade läuft etwas anderes' : null; },
  einladen() { if (this.ladWhy()) return false; this.abendInit().t = 0; return true; },
  wetten() { const f = this.abendInit(); if (!f.zero || f.zettel || f.wette || f.turn || f.ph === 'abend') return false; f.wette = 1; this.emit('wette'); return true; },
  // ---------- Umleitung: der Netzknacker mit einer echten Aufgabe ----------
  umleiten(rank) { const f = this.s.abend; if (!f?.stau) return 0; f.stau = 0; f.um = 1; const v = Math.round(this.lohn(.35) * { S: 1.5, A: 1.25, B: 1, C: .8 }[rank]); this.earn(v, 'gast'); this.s.stats.umleit = (this.s.stats.umleit || 0) + 1; this.tat('netz', .25, 'umleitung'); this.merkNeu('Umleitung'); this.emit('stau', { st: 'um', v }); return v; },
  // ---------- Meisterstück: der Turnierabend ----------
  kapaz() { return this.spieler().filter(x => x.d.on && (this.ping(x.d)?.ms ?? 999) <= PING.ok).reduce((a, x) => a + this.plaetze(x.d), 0); },
  turnWhy() { const s = this.s, f = this.abendInit(); if (s.room !== CAFE) return 'Das geht nur im Netzcafé'; if (f.turn) return 'Läuft schon'; if (f.ph !== 'tag') return 'Erst muss der Abend vorbei sein'; if (f.ruf < TURNIER.ruf) return `Ruf ${f.ruf.toLocaleString('de-DE', { maximumFractionDigits: 1 })} von ${TURNIER.ruf}`; const t = this.trust('spiel'); if (t < TURNIER.trust) return t ? `Vertrauen ${t} von ${TURNIER.trust} in den Spielhallen` : 'Die Spielhallen sind noch nicht am Netz'; return s.probe ? 'Erst die Nachtprobe beenden' : null; },
  turnLohn() { return Math.round(this.lohn(this.s.m.turnier ? 3 : 8)); },
  turnLuft() { return TURNIER.luft + 10 * Math.min(4, this.s.abend?.fehl || 0); }, // jeder Fehlversuch macht es etwas leichter
  turnStart() { if (this.turnWhy()) return false; Object.assign(this.s.abend, { turn: 1, luft: this.turnLuft(), ph: 'kommt', t: TURNIER.kommt }); this.emit('turnier', { st: 'an' }); return true; },
  turnEnde() { const k = this.kapaz(), f = this.s.abend, lag = this.lage, leer = lag?.ohne > 2, stau = f.stau; f.fehl = (f.fehl || 0) + 1; this.abendNacht(); this.emit('turnier', { st: 'aus', why: leer ? `${Math.round(lag.ohne)} Leute fanden keinen freien Platz.` : stau ? 'Die volle Leitung hat alles ausgebremst.' : 'Die Antworten kamen zu langsam an.', k }); },
  turnGut() { const s = this.s, first = !s.m.turnier, v = this.turnLohn(), luft = s.abend.luft; s.m.turnier = { t: Math.round(s.stats.time), luft }; this.abendNacht(); this.earn(v, 'extra'); if (first) { this.tat('meister', 1, 'm:turnier'); this.merk('Meisterstück: Turnierabend'); this.give('crate', 3, 'Turnierabend'); s.abend.zettel = 1; } s.abend.ruf = 5; this.emit('turnier', { st: 'gut', v, first, luft }); },
};

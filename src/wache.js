// Sendeturm: Wer hört mit? Jeder Angreifer hat eine Masche und hinterlässt Spuren im Protokoll. Wer sie liest, wählt das passende Gegenmittel.
// Dazu der Wall: Server mit der Karte „Wache“ prüfen, was von draußen kommt, und was nie nach draußen darf, gehört an einen eigenen Switch.
import { BOSSES } from './boss.js';
const isServer = d => !!d.parts;
export const SENDER = 7, ANGRIFF = { von: 120, bis: 200, zeile: 5, treffer: 80, selbst: 10, bekannt: 2, woche: 7 };
export const FUNK = { lv: 24, von: 76, bis: 104 };
export const GEGEN = {
  drossel: ['Drosseln', 'Jeder Absender bekommt nur noch drei Antworten je Sekunde.', '#ff8a1f'],
  pruef: ['Anhänge prüfen', 'Öffnet jeden Anhang zuerst in einem leeren Kasten.', '#ff4fd8'],
  sperr: ['Nach drei Versuchen sperren', 'Wer dreimal falsch rät, muss eine Stunde warten.', '#ff3b4e'],
  flick: ['Lücke flicken', 'Bringt alte Programme auf den neuesten Stand.', '#8ff3ff'],
  tuer: ['Türen schließen', 'Was niemand braucht, antwortet nicht mehr.', '#ffb52e'],
  geheim: ['Verschlüsseln', 'Wer mitliest, hört nur noch Rauschen.', '#3dff9e'],
};
// Je Angreifer: Gegenmittel, Name der Masche, was man daraus lernt, Spuren von unklar bis eindeutig
export const MASCHEN = [
  { g: 'drossel', n: 'Die Flut', l: 'Tausend Geräte fragen gleichzeitig nach nichts. Keine Anfrage ist böse, nur die Menge.', S: [['Startseite abgerufen, 212 Absender', 'Startseite abgerufen, 340 Absender'], ['Antwortzeit steigt: 9 ms, 31 ms, 88 ms', 'Uplink zu 71 % belegt, niemand lädt etwas'], ['Ein Toaster aus Sektor 4 fragt 900-mal nach der Startseite', '4.000 Türklingeln rufen dieselbe Seite auf'], ['61.000 Anfragen je Sekunde, alle gleich, keine wartet auf Antwort', 'Alle Leitungen voll, der Inhalt jeder Anfrage ist leer']] },
  { g: 'pruef', n: 'Die Schleife', l: 'Der Absender sieht vertraut aus, der Anhang nicht. Geöffnet wird von innen, da hilft kein Zaun.', S: [['14 neue Nachrichten zugestellt', 'Neue Nachricht von „Nudelgasse, Buchhaltung“'], ['Betreff: Ihre Rechnung, bitte heute noch öffnen', 'Absender nudelgase.nc, das zweite s fehlt'], ['Anhang: Rechnung.pdf.exe', 'Anhang: Katzenbild, 40 MB, startet sich selbst'], ['Anhang geöffnet, ein Programm lädt etwas nach', 'Die Rechnung möchte die Kamera einschalten']] },
  { g: 'sperr', n: 'Das Rütteln', l: 'Stures Raten. Ein Rechner probiert in einer Nacht eine Million Passwörter, ein Mensch keine vier.', S: [['Anmeldung abgelehnt: admin', 'Anmeldung abgelehnt: vesna'], ['Anmeldung abgelehnt: admin, admin, admin', 'Drei Uhr nachts, und jemand hat sein Passwort vergessen'], ['Versucht: sommer2076, sommer2077, sommer2078', 'Versucht: passwort1, passwort2, passwort3'], ['1.400 falsche Anmeldungen in einer Minute, immer derselbe Name', 'Das Wörterbuch ist jetzt bei „Kettensäge“']] },
  { g: 'flick', n: 'Der Zeigefinger', l: 'Eine bekannte Lücke in einem alten Programm. Der Flicken dafür war seit Wochen fertig.', S: [['Anfrage mit ungewöhnlicher Länge', 'Seite /alt/drucker aufgerufen, gibt es die noch?'], ['Programm „Spooler 4.1“ neu gestartet, zum dritten Mal', 'Absturz an Adresse 0x00000000'], ['Anfrage enthält 4.096-mal den Buchstaben A', 'Spooler 4.1 meldet: bekannt seit März, Flicken liegt bereit'], ['Spooler führt fremde Befehle aus', 'Der Drucker fragt nach Administratorrechten']] },
  { g: 'tuer', n: 'Das Klopfen', l: 'Jemand geht den Flur entlang und drückt jede Klinke. Türen, die es nicht gibt, kann keiner öffnen.', S: [['Verbindung an Tür 21, keine Antwort', 'Verbindung an Tür 22, abgelehnt'], ['Tür 23, Tür 24, Tür 25', 'Derselbe Absender, schon wieder eine andere Tür'], ['Türen 1 bis 400 in acht Sekunden angefragt', 'Tür 8080 antwortet, obwohl sie niemand benutzt'], ['Jemand schreibt eine Liste deiner offenen Türen', 'Alle 65.535 Türen einmal angeklopft']] },
  { g: 'geheim', n: 'Das große Ohr', l: 'Nichts wird angegriffen. Jemand sitzt in der Leitung und liest mit, was im Klartext vorbeikommt.', S: [['Ein Paket braucht 4 ms länger als sonst', 'Leitung nach Norden: ein Sprung mehr als gestern'], ['Zwei Gegenstellen mit derselben Adresse', 'Dieselbe Nachricht kommt zweimal an'], ['Werbung für genau die Nudeln, über die ihr eben geschrieben habt', 'Jemand zitiert deine Nachricht von gestern'], ['Alles läuft über einen Rechner, der nicht dir gehört', 'Vanta weiß, wann du schlafen gehst. Es stand in der Mail']] },
];
const LEER = ['Kamera am Nordmast: eine Taube', 'Sicherung abgeschlossen, alles da', 'Vesna hat sich angemeldet', 'Wetterdienst: Wind dreht auf West', 'Uhrzeit abgeglichen, 0,2 ms daneben', 'Lager: ein Lüfter dreht langsamer', 'Aufzug 2 steht wieder', 'Sechs Seiten ausgeliefert, sechs Danke'];
const AUSSEN = r => !r || r === 'antwort' || r === 'spiel' || r === 'blitz', INNEN = r => r === 'archiv' || r === 'bild' || r === 'lernen' || r === 'stimme';
export const WACHE = { // s.wall = { t bis zum nächsten, A: { m, L, n, zt, t, falsch }, selbst, bek: [je Masche], tage, log, woche, gut, pech }
  wallOpen() { return this.homeInit().own >= SENDER; },
  wallInit() { return this.s.wall ||= { t: 40, A: null, selbst: 0, bek: [0, 0, 0, 0, 0, 0], tage: 0, gut: 0, pech: 0, log: [] }; },
  wachOpen() { return this.wallOpen() && (this.s.wall?.gut || 0) + (this.s.wall?.pech || 0) > 0; },
  // ---------- Der Wall ----------
  wachen() { return [...this.dev.values()].filter(x => x.d.rolle === 'wache' && x.d.on); },
  // Anteil von allem, was die Wachen prüfen können: eine Wache schafft das Achtfache ihrer eigenen Leistung
  wachKraft() { let w = 0, a = 0; for (const { d } of this.dev.values()) { if (!isServer(d) || !d.on) continue; const v = this.serverRate(d); if (d.rolle === 'wache') w += v * 8; else a += v; } return a ? Math.min(1, w / a) : 0; },
  // Löcher: ein Switch, an dem etwas hängt, das nach außen darf, und etwas, das nie nach außen darf
  loecher() { const M = new Map(); for (const { d } of this.dev.values()) { if (!isServer(d) || !d.nd) continue; const q = M.get(d.nd) || { a: 0, i: 0 }; if (INNEN(d.rolle)) q.i++; else if (AUSSEN(d.rolle)) q.a++; M.set(d.nd, q); } return [...M].filter(([, q]) => q.a && q.i).map(([id, q]) => ({ id, e: this.dev.get(id)?.e, ...q })); },
  wallDicht() { return this.wachKraft() >= 1 && !this.loecher().length; },
  // ---------- Angriffe ----------
  angriff(m = this.wallNext(), eilig) {
    const W = this.wallInit(); if (W.A) return null; const M = MASCHEN[m], L = []; M.S.forEach((z, i) => { if (i < 2 || this.rnd() < .45) L.push([LEER[Math.floor(this.rnd() * LEER.length)], 0]); L.push([z[Math.floor(this.rnd() * z.length)], 1]); });
    W.A = { m, L, n: 1, zt: ANGRIFF.zeile, t: eilig || ANGRIFF.treffer, falsch: [] }; this.emit('angriff', { st: 'an', m }); return W.A;
  },
  // Neue Gesichter kommen nach und nach dazu, zuletzt gesehene seltener
  wallNext() { const W = this.wallInit(), n = Math.min(6, 2 + Math.floor((W.gut + W.pech) * .7)), P = []; for (let i = 0; i < n; i++) if (i !== W.zul) for (let k = 0; k < (W.bek[i] ? 1 : 5); k++) P.push(i); return P[Math.floor(this.rnd() * P.length)] ?? 0; },
  // Ein Gegenmittel einsetzen. Je früher man sicher ist, desto mehr bringt es
  gegen(k) {
    const W = this.s.wall, A = W?.A; if (!A || !GEGEN[k] || A.falsch.includes(k)) return null; if (MASCHEN[A.m].g !== k) { A.falsch.push(k); A.t = Math.max(2, A.t - 9); this.emit('angriff', { st: 'falsch', k, m: A.m }); return false; }
    const frueh = A.L.slice(A.n).length / A.L.length, v = Math.round(this.lohn(.45 + .7 * frueh) * (A.falsch.length ? .6 : 1)); W.selbst++; this.abgewehrt(A.m, v, frueh); return true;
  },
  abgewehrt(m, v, frueh, zero) { const W = this.s.wall; W.A = null; W.zul = m; W.gut++; W.bek[m]++; W.t = ANGRIFF.von + this.rnd() * (ANGRIFF.bis - ANGRIFF.von); this.earn(v, 'fix'); this.s.stats.abwehr = (this.s.stats.abwehr || 0) + 1; this.tat('fix', zero ? .3 : 1.2, 'masche:' + m); if (W.bek[m] === 1) this.merkNeu('Masche: ' + MASCHEN[m].n); if (W.gut === 1) this.merk('Der erste Angriff ist abgewehrt'); W.log.unshift([m, zero ? 'z' : 'ok']); W.log.length = Math.min(8, W.log.length); if (this.distOn('wache') && !zero) this.trustAdd('wache', .12); this.emit('angriff', { st: 'gut', m, v, frueh, zero, erst: W.bek[m] === 1 }); },
  // Niemand hat reagiert: Die Wache hält auf, was sie prüfen kann. Der Rest steckt einen Server an, durch ein Loch auch einen von innen
  treffer() {
    const W = this.s.wall, A = W.A; if (!A) return; const k = this.wachKraft(), L = this.loecher(); W.A = null; W.zul = A.m; W.t = ANGRIFF.von + this.rnd() * (ANGRIFF.bis - ANGRIFF.von); if (this.rnd() < k * .85) { W.gut++; if (++W.bek[A.m] === 1) this.merkNeu('Masche: ' + MASCHEN[A.m].n); /* im Protokoll steht hinterher, was es war */ W.log.unshift([A.m, 'w']); W.log.length = Math.min(8, W.log.length); this.emit('angriff', { st: 'wache', m: A.m }); return 0; }
    W.pech++; W.tage = 0; W.log.unshift([A.m, 'x']); W.log.length = Math.min(8, W.log.length); const S = [...this.dev.values()].filter(x => isServer(x.d) && x.d.on && !x.d.hack && !x.d.imm), a = S.filter(x => AUSSEN(x.d.rolle) && x.d.rolle !== 'wache'), i = S.filter(x => INNEN(x.d.rolle) && L.some(q => q.id === x.d.nd)), Z = []; if (a.length) Z.push(a[Math.floor(this.rnd() * a.length)].d); if (i.length) Z.push(i[Math.floor(this.rnd() * i.length)].d); for (const d of Z) { d.hack = 1; this.hold(d); } this.emit('angriff', { st: 'drin', m: A.m, n: Z.length, loch: i.length > 0 }); return Z.length;
  },
  // ---------- Zero ----------
  zeroDa() { return !!this.s.wall?.zero; },
  zeroTest() { const W = this.s.wall; if (!W || W.zero || W.selbst < ANGRIFF.selbst) return false; W.zero = 1; this.merk('Zero kommt ins Team'); this.emit('zero', {}); return true; },
  wallTag() { const W = this.s.wall; if (!W) return; W.tage++; if (W.tage >= ANGRIFF.woche && !W.woche) { W.woche = 1; this.merk('Eine Woche dicht'); this.emit('woche', {}); } },
  // ---------- Die tote Frequenz ----------
  funkOpen() { return this.wallOpen() && this.s.level >= FUNK.lv; },
  funkInit() { return this.s.funk ||= { hz: Math.round((FUNK.von + 3 + this.rnd() * (FUNK.bis - FUNK.von - 6)) * 10) / 10, x: FUNK.von, n: 0 }; },
  // Wie klar man bei hz etwas hört, 0 bis 1
  funkNah(hz) { return Math.max(0, 1 - Math.abs(hz - this.funkInit().hz) / 4) ** 2; },
  funkAn(hz) { if (!this.funkOpen() || !hz) return false; const F = this.funkInit(); F.x = hz; if (Math.abs(hz - F.hz) > .15 || this.s.m.walzer) return false; this.s.m.walzer = { t: Math.round(this.s.stats.time) }; this.merk('Der Walzer für Vesna'); this.give('crate', 2, 'Von irgendwo da oben'); this.emit('walzer', { hz }); return true; },
  wallTick(dt) {
    if (!this.wallOpen()) return; const W = this.wallInit(), s = this.s, ph = s.abend?.ph; if (ph !== this.wphAlt) { if (this.wphAlt && ph === 'tag') this.wallTag(); this.wphAlt = ph; }
    if (this.busy || s.fremd || s.probe) return; if (!W.A) { if (!this.ernst && !this.hacked && (W.t -= dt) <= 0) this.angriff(); return; } const A = W.A; A.t -= dt; if (A.n < A.L.length && (A.zt -= dt) <= 0) { A.zt = ANGRIFF.zeile; A.n++; this.emit('angriff', { st: 'zeile', m: A.m }); if (W.zero && !s.sturm && W.bek[A.m] >= ANGRIFF.bekannt && A.n >= 4) return this.abgewehrt(A.m, Math.round(this.lohn(.25)), 0, 1); }
    if (A.t <= 0) this.treffer();
  },
};
export const ANGREIFER = BOSSES;

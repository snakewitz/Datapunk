// Rollenkarten und Archiv: Server mit der Karte „Archiv“ rechnen nicht, sie bewahren auf. Jede Platte hat 6 × 4 Fächer, und jede Sammlung hat ihre eigene Form.
// Verloren geht nie etwas. Wer eine zweite Kopie in ein anderes Rack legt, bekommt mehr und kann in Ruhe umbauen.
import { ITEMS, EIN, SOLL } from './data.js';
export const GW = 6, GH = 4, ALT = 2400, EINGANG = 5; // Fächer je Platte, Sekunden bis zum vollen Alterswert, so viele Sammlungen warten höchstens
export const ROLLEN = { antwort: { n: 'Antworten', d: 'Rechnet für die Viertel. Das macht jeder Server von Haus aus.', c: '#12dfff' }, archiv: { n: 'Archiv', d: 'Rechnet nicht, sondern bewahrt auf. Braucht eine Platte und nur halb so viel Strom.', c: '#ffb02e' }, spiel: { n: 'Spiel', d: 'Bedient Gäste. Abends viel Geld, tagsüber wenig. Braucht einen kurzen Weg zum Uplink.', c: '#ff2fa8' }, bild: { n: 'Bild', d: 'Berechnet Bilder für Filmaufträge. Die Grafikkarte zählt am meisten, und es wird richtig heiß.', c: '#ff8a1f' }, blitz: { n: 'Blitz', d: 'Fährt Rennen an der Börse. Jede Mikrosekunde zählt. Höchstens vier Server.', c: '#ffd92e' }, lernen: { n: 'Lernen', d: 'Lernt einen künstlichen Kopf an. Zahlt erst ganz am Ende, zieht Strom aus dem Speicher und mag keine Unterbrechung.', c: '#5fe08a' }, stimme: { n: 'Stimme', d: 'Rechnet für Institute. Je drei bilden eine Runde und stimmen ab, am besten in drei verschiedenen Racks.', c: '#b89aff' }, wache: { n: 'Wache', d: 'Prüft, was von draußen kommt, und rechnet dafür nicht. Eine Wache schafft das Achtfache ihrer Leistung.', c: '#ff3a3a' } };
// Formen auf dem Raster, [x, y] je Fach
export const FORMEN = [[[0, 0], [1, 0]], [[0, 0], [1, 0], [2, 0]], [[0, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [0, 1], [1, 1]], [[0, 0], [0, 1], [1, 1], [2, 1]], [[2, 0], [0, 1], [1, 1], [2, 1]], [[1, 0], [0, 1], [1, 1], [2, 1]], [[1, 0], [2, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [2, 0], [3, 0]], [[0, 0], [1, 0], [0, 1], [1, 1], [2, 1]], [[0, 0], [2, 0], [0, 1], [1, 1], [2, 1]], [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]]];
// Arten: Farbe und Zeichen, damit man auf dem Regal sofort sieht, was wo liegt
export const ARTEN = { band: ['#b06bff', 'Bänder'], foto: ['#ff5fa8', 'Fotos'], text: ['#ffd92e', 'Texte'], klang: ['#12dfff', 'Klänge'], akte: ['#5dffd0', 'Akten'], fracht: ['#3fa0ff', 'Frachtlisten'], spiel: ['#ff8a1f', 'Spielstände'] };
// Sammlung: [Art, Form, Besitzer, Name, was darauf ist]. Jede gibt es genau einmal, danach kommen die aus NACHSCHUB
export const SAMML = {
  vesna1: ['band', 11, 'Vesna', 'Bänder 1 bis 71', 'Tomas übt die Ansage. Siebzig Mal. Auf dem einundsiebzigsten lacht jemand.'],
  vesna2: ['band', 9, 'Vesna', 'Bänder 72 bis 142', 'Walzer, Wetter, Werbung für einen Laden, den es nicht mehr gibt.'],
  vesna3: ['band', 10, 'Vesna', 'Bänder 143 bis 214', 'Das letzte ist leer. Man hört nur, wie jemand das Mikrofon ausschaltet.'],
  suppe: ['text', 3, 'Juno', 'Rezepte ihrer Großmutter', 'Mengenangaben wie „bis es richtig riecht“.'],
  dino: ['foto', 2, 'Mika', 'Alle Bilder vom Dino', '412 Stück. Auf jedem ist derselbe Dino.'],
  schrott: ['text', 4, 'Ox', 'Wem ich noch was schulde', 'Erstaunlich kurz. Die andere Liste ist länger.'],
  sato: ['foto', 1, 'Frau Sato, Stock 31', 'Blick aus dem Fenster, jeden Tag', 'Seit neunzehn Jahren. Man sieht, wie die Stadt näher kommt.'],
  wg: ['klang', 6, 'Die WG aus Stock 14', 'Die Bandprobe', 'Sie heißen „Leerlauf“. So klingen sie auch.'],
  grub: ['akte', 8, 'Hausmeister Grub', 'Wer wann die Tür offen ließ', 'Lückenlos. Mit Uhrzeit. Mit Zeichnung.'],
  bao: ['text', 5, 'Onkel Bao', 'Streit mit dem Lieferanten', 'Dreihundert Briefe. Beim letzten sind sie verheiratet.'],
  pix: ['spiel', 2, 'Pix, Bestellwagen 4', 'Der eine Spielstand', '900 Stunden. Seit Jahren traut sich niemand weiterzuspielen.'],
  ilse: ['akte', 7, 'Käpt’n Ilse', 'Das Logbuch', 'Der Kanal ist vier Kilometer lang. Es hat zwölftausend Seiten.'],
  mo: ['foto', 0, 'Mo, Kranführung', 'Sonnenaufgänge von oben', 'Zwei Stück. Meistens regnet es.'],
  ace: ['spiel', 9, 'Ace, Halle 2', 'Jedes Endspiel', 'Die verlorenen auch. Die vor allem.'],
  brief: ['text', 1, 'Jemand ohne Namen', 'Briefe, nie abgeschickt', 'Du liest sie nicht. Natürlich nicht.'],
  kantine: ['text', 0, 'Die Kantine vom Filmset', 'Wer allergisch auf was ist', 'Der Held verträgt keine Nüsse. Und keine Stunts.'],
  ada: ['akte', 11, 'Schwester Ada', 'Erste Schreie', 'Alle Kinder von Station 5. Sie spielt sie denen vor, die Angst haben.'],
  pohl: ['klang', 8, 'Schaffner Pohl', 'Jede Ansage, die je danebenging', '„Nächster Halt: äh.“'],
  zeuge: ['band', 4, 'Die Asservatenkammer', 'Beweisstück 88', 'Ein Papagei sagt aus.'],
  kevin: ['text', 6, 'Kevin', 'Gedichte', 'Er ist drei Monate alt. Sie handeln vom Meer.'],
  lenny: ['spiel', 5, 'Lenny, Flipperreihe', 'Die Bestenliste von 2049', 'Platz eins heißt AAA. Niemand weiß, wer das war.'],
  elio: ['klang', 3, 'Traumwart Elio', 'Atemzüge', 'Zum Einschlafen. Von Leuten, die gut schlafen konnten.'],
  tano: ['foto', 7, 'Liftführer Tano', 'Gesichter, wenn die Tür aufgeht', 'Oben schauen sie alle gleich.'],
  brandt: ['akte', 1, 'Wachtmeister Brandt', 'Gefundene Regenschirme', 'Abgeholt wurde noch nie einer.'],
};
export const SATZ = { vesna: ['vesna1', 'vesna2', 'vesna3'] }; // gehört zusammen: liegt alles sicher, meldet sich der Besitzer
export const NACHSCHUB = [['foto', 'Familienfotos', 'Alle schauen woandershin, nur der Hund schaut in die Kamera.'], ['text', 'Tagebücher', 'Der Januar ist immer sehr ausführlich.'], ['akte', 'Steuerkram', 'Muss man zehn Jahre aufheben. Warum, weiß niemand.'], ['klang', 'Anrufbeantworter', '„Ruf mal zurück. Ist nichts. Ruf nur mal zurück.“'], ['band', 'Hochzeitsvideos', 'Auf allen fällt jemand in die Torte.'], ['spiel', 'Alte Spielstände', 'Kurz vor dem Endgegner. Alle kurz vor dem Endgegner.']];
const WER = ['Stock 7', 'Stock 12', 'Stock 22', 'Kai 3', 'Gasse 9', 'Hausboot „Trockenfuß“', 'Kiosk 5', 'Dachgarten Ost', 'Waschsalon', 'Tunnel B'];
// Was ein Server des passenden Orts gerade verdient, in ₵ je Sekunde, und was er rechnet, in TB/s
const satz = t => EIN[Math.min(EIN.length - 1, t)] / SOLL[Math.min(SOLL.length - 1, t)] / 60, tbs = t => ITEMS['cpu' + Math.min(11, t + 1)].val * (1 + ITEMS['ram' + Math.min(11, t + 1)].val);
// Dreht die Form um r Viertel und schiebt sie wieder in die Ecke
export const formOf = (f, r = 0) => { let L = FORMEN[f].map(q => [...q]); for (let i = 0; i < (r & 3); i++) L = L.map(([x, y]) => [-y, x]); const a = Math.min(...L.map(q => q[0])), b = Math.min(...L.map(q => q[1])); return L.map(([x, y]) => [x - a, y - b]); };
const art = k => SAMML[k]?.[0];

export const ARCHIV = { // Methoden für die Simulation. d.rolle = 'archiv'; s.arch = { L: [{ id, k, f, t Alter, p, q: [Server, x, y, Drehung] }], t bis zur nächsten Sammlung, w: schon dagewesene, frage, ft }
  rolleOpen(r = 'archiv') { return r === 'antwort' || (r === 'spiel' ? this.spielOpen() : r === 'bild' ? this.bildOpen() : r === 'blitz' ? this.blitzOpen() : r === 'wache' ? this.wachOpen() : r === 'lernen' ? this.lernOpen() : r === 'stimme' ? this.stimmOpen() : this.homeInit().own >= 1 && this.s.level >= 4); },
  // Welche Karte als Nächstes kommt. Mit dem zweiten Schacht wechselt ein Server zwischen seinen beiden Karten hin und her, n: eine andere nehmen
  naechste(d, n) { const L = Object.keys(ROLLEN).filter(r => this.rolleOpen(r)), r = d.rolle || 'antwort'; if (this.zweiOpen() && d.zwei && !n) return d.zwei; let q = L[(L.indexOf(r) + 1) % L.length]; if (n && q === d.zwei) q = L[(L.indexOf(q) + 1) % L.length]; return q; },
  hatArch(d) { return d.rolle === 'archiv' || d.zwei === 'archiv'; },
  archInit() { const s = this.s; if (s.arch) return s.arch; s.arch = { L: [], t: 0, w: {}, ft: 300, n: 0 }; const h = s.net?.d?.hafen; if (h) h.tb = 1; return s.arch; }, // wer den Hafen schon vor 7.1 hatte, versorgt ihn weiter auch mit Rechenleistung
  istArch(d) { return d.rolle === 'archiv'; },
  setRolle(d, r = 'antwort') {
    if (this.aufMond() && (r === 'spiel' || r === 'blitz')) { this.emit('echo', { r }); return false; } // 2,6 Sekunden hin und zurück, hier spielt niemand mit
    if (r === 'blitz' && this.blitze().length >= 4) { this.emit('blitzvoll', {}); return false; } const alt = d?.rolle || 'antwort', wechsel = d?.zwei === r; if (!d?.parts || !this.rolleOpen(r) || alt === r) return false; if (this.zweiOpen()) d.zwei = alt; else { delete d.zwei; if (this.spielOpen()) d.boot = 12; } if (r === 'antwort') delete d.rolle; else d.rolle = r; if (d.parts.hdd && !this.hatArch(d)) { this.give(d.parts.hdd); delete d.parts.hdd; } if (r === 'archiv') { this.archInit(); if (!this.s.arch.L.length) this.archNeu(); this.stock(d); }
    this.s.stats.rollen = (this.s.stats.rollen || 0) + 1; this.tat('teil', 1, 'rolle:' + r); this.merkNeu('Karte: ' + ROLLEN[r].n); this.archPut(); this.update(0); this.emit('ent', this.dev.get(d.id).e); this.emit('rolle', { d, r, wechsel }); return true;
  },
  platten() { return [...this.dev.values()].filter(x => this.istArch(x.d) && x.d.parts.hdd); },
  // Belegung einer Platte: je Fach 0 oder { c, w: 'p' oder 'q' }
  fach(id) { const G = Array.from({ length: GW * GH }, () => 0); for (const c of this.s.arch?.L || []) for (const w of ['p', 'q']) { const o = c[w]; if (o?.[0] === id) for (const [x, y] of formOf(c.f, o[3])) G[(y + o[2]) * GW + x + o[1]] = { c, w }; } return G; },
  // Warum geht es dort nicht? null: passt. w: p erste, q zweite Kopie
  legWhy(c, w, id, x, y, r) {
    const X = this.dev.get(id); if (!X || !this.istArch(X.d) || !X.d.parts.hdd) return 'Hier steckt keine Platte'; const G = this.fach(id);
    for (const [a, b] of formOf(c.f, r)) { const i = a + x, j = b + y; if (i < 0 || j < 0 || i >= GW || j >= GH) return 'Passt nicht ganz hinein'; const o = G[j * GW + i]; if (o && !(o.c === c && o.w === w)) return 'Da liegt schon etwas'; }
    const o = c[w === 'p' ? 'q' : 'p']; if (w === 'q' && !c.p) return 'Erst die erste Kopie ablegen'; if (o && this.dev.get(o[0])?.e === X.e) return 'Die zweite Kopie gehört in ein anderes Rack'; return null;
  },
  lege(c, w, id, x, y, r = 0) {
    if (typeof c !== 'object') c = this.s.arch.L.find(q => q.id === c); if (!c || this.legWhy(c, w, id, x, y, r)) return false; const neu = !c[w], erst = neu && w === 'p' && !c.t; c[w] = [id, x, y, r & 3]; this.s.arch.n++;
    if (neu) { this.tat('arch', w === 'p' ? 1 : 1.5, erst ? 'samm:' + (art(c.k) || 'x') + w : 0); this.s.stats[w === 'p' ? 'samml' : 'kopien'] = (this.s.stats[w === 'p' ? 'samml' : 'kopien'] || 0) + 1; } if (neu && w === 'q') this.merkNeu('Die zweite Kopie'); this.update(0); this.satzCheck(c); this.emit('archiv', { c, w, neu }); return true;
  },
  // Herausnehmen. Gibt es noch eine Kopie, wird sie zur ersten. Sonst liegt die Sammlung wieder im Eingang und ist halb so alt
  nimm(c, w) { if (typeof c !== 'object') c = this.s.arch.L.find(q => q.id === c); if (!c?.[w]) return false; c[w] = null; if (!c.p && c.q) { c.p = c.q; c.q = null; } if (!c.p) c.t *= .5; this.update(0); this.emit('archiv', { c, w, raus: 1 }); return true; },
  // Passt die Sammlung irgendwo hin? Sucht den ersten freien Platz, hoch im Rack zuerst
  platzFuer(c, w = 'p') {
    if (w === 'q' && !c.p) return null; const o = c[w === 'p' ? 'q' : 'p'], R = o && this.dev.get(o[0])?.e, F = [0, 1, 2, 3].map(r => formOf(c.f, r));
    for (const X of this.platten().sort((a, b) => b.d.slot - a.d.slot)) { if (R && X.e === R) continue; const G = this.fach(X.d.id); for (let r = 0; r < 4; r++) for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) if (F[r].every(([a, b]) => { const i = a + x, j = b + y, q = i < GW && j < GH ? G[j * GW + i] : 1; return !q || q.c === c && q.w === w; })) return [X.d.id, x, y, r]; } return null;
  },
  // Fehlt ein Server oder seine Platte, sind seine Kopien weg
  archPut() { let n = 0; for (const c of this.s.arch?.L || []) for (const w of ['q', 'p']) { const o = c[w]; if (!o) continue; const X = this.dev.get(o[0]); if (X && this.hatArch(X.d) && X.d.parts.hdd) continue; c[w] = null; if (!c.p && c.q) { c.p = c.q; c.q = null; } if (!c.p) { c.t *= .5; n++; } } if (n) this.emit('archweg', n); return n; },
  archNeu() {
    const A = this.archInit(), frei = Object.keys(SAMML).filter(k => !A.w[k]), own = this.homeInit().own, hafen = this.distOn('hafen'); let q = null;
    for (const k of SATZ.vesna) if (!A.w[k]) { q = k; break; } if (!q && hafen && this.rnd() < .35) { const n = 1000 + Math.floor(this.rnd() * 9000); q = ['fracht', `Frachtliste ${n}`, 'Hafen', n % 7 ? 'Kisten, Kisten, Kisten.' : 'Eine Kiste steht doppelt drauf. Mit zwei verschiedenen Gewichten.']; }
    if (!q && frei.length && this.rnd() < .7) q = frei[Math.floor(this.rnd() * Math.min(frei.length, 4 + own * 2))]; if (!q) { const [a, n, d] = NACHSCHUB[Math.floor(this.rnd() * NACHSCHUB.length)]; q = [a, n, WER[Math.floor(this.rnd() * WER.length)], d]; }
    const c = { id: this.id(), k: typeof q === 'string' ? q : q[0], t: 0, p: null, q: null, f: typeof q === 'string' ? SAMML[q][1] : Math.floor(this.rnd() * FORMEN.length) }; if (typeof q !== 'string') { c.n = q[1]; c.w = q[2]; c.d = q[3]; } else A.w[q] = 1; A.L.push(c); this.emit('archneu', c); return c;
  },
  // Name, Besitzer, Text, Art
  sammInfo(c) { const S = SAMML[c.k]; return S ? { n: S[3], w: S[2], d: S[4], a: S[0] } : { n: c.n, w: c.w, d: c.d, a: c.k }; },
  eingang() { return (this.s.arch?.L || []).filter(c => !c.p); },
  lesbar(c, w) { const X = c[w] && this.dev.get(c[w][0]); return !!X && X.d.on && this.istArch(X.d) && !X.d.schlamm; },
  da(c) { return this.lesbar(c, 'p') || this.lesbar(c, 'q'); },
  tierOf(c, w = 'p') { const X = c[w] && this.dev.get(c[w][0]); return X?.d.parts.hdd ? ITEMS[X.d.parts.hdd].tier : 0; },
  alter(c) { return 1 + 2 * Math.min(1, c.t / ALT); }, // frisch ×1, nach einer Weile ×3
  // ₵ je Sekunde für eine Sammlung: zählt die bessere Platte
  archRate(c) { if (!this.da(c)) return 0; const t = Math.max(this.tierOf(c), this.tierOf(c, 'q')); return satz(t) * .8 * this.alter(c) * (c.q ? 1 : .6) * FORMEN[c.f].length / (GW * GH); },
  // Doppelt und lesbar gesicherte Daten in TB/s: davon lebt der Hafen
  archTB() { let v = 0; for (const c of this.s.arch?.L || []) if (c.p && c.q && this.da(c)) v += tbs(Math.min(this.tierOf(c), this.tierOf(c, 'q'))) * FORMEN[c.f].length / (GW * GH) * 2; return v; },
  archPay() { let v = 0; for (const c of this.s.arch?.L || []) if (c.p) v += this.archRate(c); return v; },
  doppelt() { return (this.s.arch?.L || []).filter(c => c.p && c.q).length; },
  // Ein Satz ist sicher, wenn jedes Stück zweimal da ist
  satzCheck() { const A = this.s.arch; for (const k in SATZ) { if (A['s_' + k]) continue; const L = SATZ[k].map(q => A.L.find(c => c.k === q)); if (L.every(c => c?.p && c.q)) { A['s_' + k] = 1; this.earn(this.lohn(4), 'archiv'); this.tat('kern', 6); this.merk('Satz: ' + k); this.emit('satz', k); } } },
  archTick(dt) {
    const A = this.s.arch; if (!A) return; const v = this.archV || 0; if (v) this.earn(v * dt, 'archiv'); for (const c of A.L) if (c.p && this.da(c)) c.t += dt;
    if (!this.platten().length) return; if (this.eingang().length < EINGANG && (A.t -= dt) <= 0) { A.t = 70 + this.rnd() * 60; this.archNeu(); }
    // Ab und zu will jemand etwas zurück. Ist die Platte gerade aus, wartet er einfach
    if (A.frage) { const c = A.L.find(q => q.id === A.frage.id); if (!c?.p) delete A.frage; else if (this.da(c)) this.rueckgabe(c, A.frage.t); else A.frage.t += dt; }
    else if ((A.ft -= dt) <= 0) { A.ft = 330 + this.rnd() * 210; const L = A.L.filter(c => c.p && c.t > 120); if (L.length) { const c = L[Math.floor(this.rnd() * L.length)]; A.frage = { id: c.id, t: 0 }; if (!this.da(c)) this.emit('frage', { c }); } }
  },
  rueckgabe(c, t) { const A = this.s.arch, v = Math.round(this.lohn(t > 1 ? .25 : .5)); delete A.frage; this.earn(v, 'archiv'); this.s.stats.zurueck = (this.s.stats.zurueck || 0) + 1; if (this.sammInfo(c).a === 'fracht') this.trustAdd('hafen', .12); this.emit('zurueckgabe', { c, v, spaet: t > 1, kopie: !this.lesbar(c, 'p') }); },
};

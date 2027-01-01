// Die Mondstation: Kein Techniker kommt, und ein Signal zur Erde braucht 2,6 Sekunden hin und zurück. Ersatzteile gießt du selbst aus Mondstaub.
// Aus Karten baust du Ketten, die deine Station allein reparieren. Der Tresor bewahrt die letzte Kopie der Stadt, und draußen geht Kuppel für Kuppel das Licht an.
import { EIN } from './data.js';
export const MOND = 10, ECHO = 2.6;
// Ein Mondtag dauert zwanzig Minuten, die letzten sechs davon ohne Sonne. kw: was Tresor und jede helle Kuppel nachts aus dem Speicher ziehen
export const MT = { lang: 1200, tag: .7, sonne: 900, tresor: 60, kuppel: 40, spar: .6 };
export const FAEHRE = { t: 300, eil: 1.2, staub: 2 }, GUSS = { preis: 2, t: 6.4, gut: .07, mittel: .16 }, PANNE = { t: 150, max: 3, schritt: 2.4, n: 4, lv: 32 }, ALLEIN = { lv: 33, t: 240, je: 14, frist: 30, quote: .85, E: 6, kup: 4 };
// Was hier oben kaputtgeht, mit dem richtigen Weg heraus. Nur was aus ist, darf man anfassen
export const PAN = { teil: ['Ein Teil ist kaputt', '#ff3b5d', ['aus', 'teil', 'an']], staub: ['Mondstaub im Stecker', '#c8c2d8', ['aus', 'buerste', 'an']], haengt: ['Ein Server hängt', '#8a62ff', ['aus', 'an']] };
export const WANN = { ...PAN, nacht: ['Die Nacht beginnt', '#3a86ff', ['sparen']], tag: ['Die Sonne geht auf', '#ffd92e', ['voll']] };
export const TUN = { aus: ['Ausschalten', '#ff8a3d'], teil: ['Teil tauschen', '#ff3b5d'], buerste: ['Abbürsten', '#c8c2d8'], an: ['Einschalten', '#3dff9e'], sparen: ['Licht dimmen', '#3a86ff'], voll: ['Licht hochfahren', '#ffd92e'] };
// Zehn Kisten für den Mondtresor, zusammen füllen sie ihn genau. f: Felder der Kiste [x, y]
export const TW = 10, TH = 4, KISTEN = [
  { k: 'wohn', n: 'Wohnturm 9', d: 'Ein Türschild, elf Stockwerke Geburtstage und ein Rezept ohne Mengen.', f: [[0, 0], [1, 0], [2, 0], [0, 1]] },
  { k: 'nudel', n: 'Nudelgasse', d: 'Die Brühe von 1987. Als Datei, aber sie riecht.', f: [[0, 0], [1, 0], [0, 1], [1, 1]] },
  { k: 'hafen', n: 'Hafen', d: 'Alle Schiffsnamen, auch die der gesunkenen.', f: [[0, 0], [1, 0], [2, 0], [3, 0]] },
  { k: 'spiel', n: 'Spielhallen', d: 'Ein Highscore, den seit dreißig Jahren niemand glaubt.', f: [[2, 0], [0, 1], [1, 1], [2, 1], [2, 2]] },
  { k: 'unter', n: 'Unterstadt', d: 'Karten von Wegen, die es offiziell nicht gibt.', f: [[0, 0], [1, 0], [0, 1], [1, 1]] },
  { k: 'film', n: 'Filmstudios', d: 'Das Ende, das im Kino niemand sehen durfte.', f: [[0, 0], [1, 0], [1, 1], [2, 1]] },
  { k: 'klinik', n: 'Klinikviertel', d: 'Jeder erste Schrei aus vierzig Jahren.', f: [[0, 0], [0, 1], [1, 1], [2, 1], [3, 1]] },
  { k: 'bahn', n: 'Magnetbahn', d: 'Der einzige pünktliche Tag, komplett.', f: [[0, 0], [1, 0], [2, 0], [1, 1]] },
  { k: 'boerse', n: 'Börse', d: 'Ein Kurs, der nur nach oben zeigte. Vier Sekunden lang.', f: [[1, 0], [0, 1], [1, 1], [2, 1]] },
  { k: 'traum', n: 'Traumsalons', d: 'Ein Traum, den zwei Leute gleichzeitig hatten.', f: [[0, 0], [1, 0]] },
];
export const drehen = (f, r) => { let L = f; for (let i = 0; i < r % 4; i++) L = L.map(([x, y]) => [-y, x]); const a = Math.min(...L.map(q => q[0])), b = Math.min(...L.map(q => q[1])); return L.map(([x, y]) => [x - a, y - b]); };
// Sechs Kuppeln, jede fragt noch einmal ab, was du an einem Ort gelernt hast. f: [Ist, Soll], min: so viele Minuten muss es gelten
const srv = g => [...g.dev.values()].filter(x => x.d.parts?.cpu), kuehl = g => g.s.ents.filter(e => e.kind === 'rack' && !e.ten && e.devs.some(d => d.parts?.cpu && d.on) && (e.temp || 20) < 45).length;
export const KUPPELN = [
  { n: 'Erste Kuppel', o: 'Wie in der Garage', d: 'Sie wollen nur Licht und Strom, der nicht flackert.', t: 'Freie Stromleistung', e: 'kW', f: g => [Math.round((g.wattCap - g.watt) / 1000), 150], min: 3 },
  { n: 'Saatgut', o: 'Wie im Keller', d: 'Hier wächst etwas, das es unten nicht mehr gibt. Es soll in den Tresor.', t: 'Belegte Fächer im Tresor', e: 'Fächer', f: g => [g.tresorVoll(), 12], min: 2 },
  { n: 'Werkstatt', o: 'Wie im Netzcafé', d: 'Zwölf Leute, ein Netz und keine Geduld.', t: 'Laufende Server', e: 'Server', f: g => [srv(g).filter(x => x.d.on).length, 26], min: 4 },
  { n: 'Gewächshaus', o: 'Wie im Glashaus', d: 'Tomaten mögen es warm, Racks nicht.', t: 'Racks unter 45 °C', e: 'Racks', f: g => [kuehl(g), 5], min: 4 },
  { n: 'Krankenstation', o: 'Wie im Stellwerk', d: 'Hier darf nichts ausfallen. Gar nichts.', t: 'Server mit zwei sauberen Wegen', e: 'Server', f: g => [g.zweiL().filter(d => d.on).length, 10], min: 4 },
  { n: 'Schule', o: 'Wie im Tower', d: 'Elf Kinder, die noch nie eine Straße gesehen haben. Sie fragen alles.', t: 'Ordnung deiner Kabel', e: '%', f: g => [Math.round(g.order), 80], min: 4 },
];
const POST = ['Juno: „Ich winke dir jeden Abend. Du siehst es drei Sekunden später, oder?“', 'Herr Sato: „Der Topf steht noch. Deiner.“', 'Sami: „Ich hab heute ein ganzes Rack allein verkabelt. Ohne zu fluchen. Fast.“', 'Zero: „Ruhig hier unten. Verdächtig ruhig.“', 'Mika: „In der Garage regnet es wieder rein. Ich hab einen Eimer hingestellt.“', 'Vesna: „Der Walzer läuft noch. Jede Nacht um drei.“', 'Oma aus Wohnturm 9: „Zieh dich warm an da oben.“'];
export const MONDREGEL = { // s.mond = { u, n Nächte, ft Fähre, ld Landungen, L Liste, R Staub, E Ersatzteile, K Ketten, lauf, pt, T Tresor { i: [x, y, r] }, ki Kisten da, kup fertige Kuppeln, kt, spar, leer }
  mondOpen() { return this.homeInit().own >= MOND; },
  aufMond() { return this.s.room === MOND && !this.s.fremd; },
  mondInit() { return this.s.mond ||= { u: .08, n: 0, ft: 25, ld: 0, L: {}, R: 6, E: 2, K: [], lauf: [], pt: 100, T: {}, ki: 0, kup: 0, kt: 0 }; },
  // ---------- Mondtag ----------
  mondHell(u = this.mondInit().u) { return u < MT.tag; },
  mondRest() { const m = this.mondInit(); return ((this.mondHell() ? MT.tag : 1) - m.u) * MT.lang; },
  mondKW() { const m = this.mondInit(); return ((this.tresorVoll() ? MT.tresor : 0) + m.kup * MT.kuppel) * (m.spar ? MT.spar : 1); },
  mondAn() { return !this.mondInit().leer; }, // ist nachts der Speicher leer, gehen Tresor und Kuppeln bis zum Morgen aus
  // ---------- Fähre: bringt alles Gekaufte, Post und die Kisten für den Tresor ----------
  liste(k, n = 1) { const m = this.mondInit(); m.L[k] = (m.L[k] || 0) + n; this.emit('faehre', { st: 'liste', k, n }); },
  eilPreis() { return Math.round(this.lohn(FAEHRE.eil) / 1000) * 1000; },
  eilen() { const m = this.mondInit(), p = this.eilPreis(); if (!this.aufMond() || m.ft < 20 || this.s.credits < p) return false; this.s.credits -= p; m.ft = 12; this.emit('faehre', { st: 'eil' }); return true; },
  landen() {
    const m = this.mondInit(), L = m.L, n = Object.values(L).reduce((a, b) => a + b, 0); m.L = {}; m.ft = FAEHRE.t; m.ld++; m.R += FAEHRE.staub + 1; for (const k in L) this.give(k, L[k]); let kiste = null; if (m.ki < KISTEN.length) kiste = KISTEN[m.ki++]; if (m.ld === 1) this.merkNeu('Die erste Mondfähre'); this.tat('bau', 1, 'faehre' + Math.min(5, m.ld));
    this.emit('faehre', { st: 'da', n, kiste, post: POST[(m.ld - 1) % POST.length], erst: m.ld === 1 }); if (m.ld > 1 && !this.s.allein) this.panne('staub'); // jede Landung wirbelt Staub auf
  },
  // ---------- Werkbank: gießen und im richtigen Moment abschrecken ----------
  // q: wie weit daneben, 0 ist genau richtig
  giessen(q) { const m = this.mondInit(); if (!this.aufMond() || m.R < GUSS.preis) return 0; m.R -= GUSS.preis; const n = q < GUSS.gut ? 3 : q < GUSS.mittel ? 2 : 1; m.E += n; m.gn = (m.gn || 0) + 1; if (m.gn === 1) this.merkNeu('Selbst gegossen'); this.tat('teil', .4 + n * .3, 'guss'); this.emit('guss', { n, E: m.E }); return n; },
  // ---------- Pannen ----------
  pannen() { return [...this.dev.values()].filter(x => x.d.panne); },
  panne(k, id) { const L = srv(this).filter(x => x.d.on && !x.d.panne); if (!this.aufMond() || !L.length || !id && !this.s.allein && this.pannen().length >= PANNE.max) return null; const x = id ? L.find(q => q.d.id === +id) : L[Math.floor(this.rnd() * L.length)]; if (!x) return null; x.d.panne = { k, t: 0 }; this.update(0); const i = this.mondInit().K.findIndex(q => q?.w === k && q.s?.length); if (i >= 0 && this.kettenOpen()) this.mondInit().lauf.push({ i, id: x.d.id, n: 0, t: PANNE.schritt }); this.emit('panne', { k, d: x.d, e: x.e, auto: i >= 0 }); return x.d; },
  panneWeg(d, hand) { if (!d?.panne) return false; const k = d.panne.k, t = d.panne.t; delete d.panne; this.update(0); const A = this.s.allein; if (A) { A.heil++; if (t <= ALLEIN.frist) A.ok++; } this.tat('fix', hand ? 1 : .3, 'panne:' + k); if (hand) this.earn(Math.round(this.lohn(.25)), 'fix'); const m = this.mondInit(); m.heil = (m.heil || 0) + 1; this.emit('panne', { st: 'weg', k, d, hand, n: m.heil }); return true; },
  holText(d) { return d?.panne ? { teil: 'Teil tauschen', staub: 'Staub abbürsten', haengt: 'Neu starten' }[d.panne.k] : 'Daten zurückholen'; },
  panneBar(d) { return !!d?.panne && this.aufMond() && !this.s.allein; },
  panneHand(d) { const m = this.mondInit(); if (!this.panneBar(d)) return false; if (d.panne.k === 'teil') { if (m.E < 1) { this.emit('panne', { st: 'leer' }); return false; } m.E--; } if (d.panne.k === 'staub') m.R++; m.lauf = m.lauf.filter(q => q.id !== d.id); return this.panneWeg(d, 1); },
  // ---------- Ketten: ein Auslöser, dahinter bis zu drei Karten ----------
  kettenOpen() { return this.mondOpen() && this.s.level >= PANNE.lv; },
  ketteSetz(i, w, L) { const m = this.mondInit(); if (!this.kettenOpen() || i < 0 || i >= PANNE.n || w && !WANN[w] || (L || []).some(s => !TUN[s])) return false; m.K[i] = { w: w || null, s: (L || []).slice(0, 3), n: m.K[i]?.w === w ? m.K[i].n || 0 : 0 }; if (w && L?.length) this.merkNeu('Eine Kette gebaut'); this.emit('kette', { st: 'setz', i }); return true; },
  ketteGut(k) { return this.mondInit().K.some(q => q?.w === k && this.kettePruef(k, q.s).ok); },
  // Geht das so auf? n: an welcher Karte es hängt
  kettePruef(k, L) { const Z = { aus: 0, heil: k === 'haengt', fertig: 0 }; if (k === 'nacht' || k === 'tag') { const i = L.indexOf(k === 'nacht' ? 'sparen' : 'voll'); return { ok: i >= 0, n: L.length, t: 'So passiert gar nichts' }; } for (let n = 0; n < L.length; n++) { const t = this.schritt(Z, L[n], k); if (t) return { ok: false, n, t }; } return { ok: !!Z.fertig, n: L.length, t: Z.heil ? 'Der Server ist noch aus' : 'Der Fehler ist noch da' }; },
  // Eine Karte ausführen. Gibt einen Text zurück, wenn sie nicht geht
  schritt(Z, s, k) { if (s === 'aus') { Z.aus = 1; return ''; } if (s === 'teil' || s === 'buerste') { if (!Z.aus) return s === 'teil' ? 'Autsch, da war noch Strom drauf' : 'Der Lüfter bläst den Staub zurück'; if (k === (s === 'teil' ? 'teil' : 'staub')) Z.heil = 1; return ''; } if (s === 'an') { if (!Z.aus) return 'Er ist doch schon an'; Z.aus = 0; if (!Z.heil) return 'Angeschaltet, aber der Fehler ist noch da'; Z.fertig = 1; return ''; } return 'Das hilft hier nicht'; },
  ketteTick(dt) {
    const m = this.mondInit(); for (const q of [...m.lauf]) { const d = this.dev.get(q.id)?.d, K = m.K[q.i]; if (!d?.panne || !K) { m.lauf = m.lauf.filter(x => x !== q); continue; } if ((q.t -= dt) > 0) continue; q.t = PANNE.schritt; const Z = q.Z ||= { aus: 0, heil: d.panne.k === 'haengt' ? 1 : 0, fertig: 0 }, s = K.s[q.n]; let t = ''; if (!s) t = 'Die Kette ist zu Ende, der Fehler nicht'; else if (s === 'teil' && Z.aus && d.panne.k === 'teil' && m.E < 1) t = 'Kein Ersatzteil mehr da'; else { t = this.schritt(Z, s, d.panne.k); if (!t && s === 'teil' && d.panne.k === 'teil') m.E--; }
      this.emit('kette', { st: t ? 'halt' : 'lief', i: q.i, n: q.n, s, t, d }); q.n++; if (t) { m.lauf = m.lauf.filter(x => x !== q); continue; } if (Z.fertig) { m.lauf = m.lauf.filter(x => x !== q); K.n = (K.n || 0) + 1; this.panneWeg(d, 0); if (K.n === 1) this.merkNeu('Die Station heilt sich selbst: ' + PAN[K.w][0]); } }
  },
  ketteNacht(w) { const m = this.mondInit(); if (!this.kettenOpen()) return; for (const [i, q] of m.K.entries()) if (q?.w === w && q.s.includes(w === 'nacht' ? 'sparen' : 'voll')) { m.spar = w === 'nacht' ? 1 : 0; q.n = (q.n || 0) + 1; this.emit('kette', { st: 'lief', i, n: q.s.length - 1 }); } },
  // ---------- Mondtresor ----------
  tresorFeld(ohne) { const F = Array(TW * TH).fill(-1), T = this.mondInit().T; for (const i in T) if (+i !== ohne) for (const [x, y] of drehen(KISTEN[i].f, T[i][2])) F[(T[i][1] + y) * TW + T[i][0] + x] = +i; return F; },
  tresorVoll() { return this.tresorFeld().filter(x => x >= 0).length; },
  passtT(i, x, y, r) { const F = this.tresorFeld(i); return drehen(KISTEN[i].f, r).every(([a, b]) => { const X = x + a, Y = y + b; return X >= 0 && Y >= 0 && X < TW && Y < TH && F[Y * TW + X] < 0; }); },
  einraeumen(i, x, y, r = 0) { const m = this.mondInit(); if (i >= m.ki || !KISTEN[i] || !this.passtT(i, x, y, r)) return false; const neu = !m.T[i]; m.T[i] = [x, y, r % 4]; if (neu && !(m.hat ||= {})[i]) { m.hat[i] = 1; this.tat('arch', 1, 'tresor' + i); if (Object.keys(m.hat).length === 1) this.merkNeu('Die erste Kiste im Mondtresor'); } const voll = this.tresorVoll() === TW * TH && !m.ganz; if (voll) { m.ganz = 1; this.earn(Math.round(this.lohn(6)), 'extra'); this.merk('Der Mondtresor ist voll'); } this.emit('tresor', { i, voll }); return true; },
  ausraeumen(i) { const m = this.mondInit(); if (!m.T[i]) return false; delete m.T[i]; this.emit('tresor', { i, raus: 1 }); return true; },
  tresorWert() { return EIN[MOND] * .26 * this.tresorVoll() / (TW * TH); }, // je Minute
  kupWert() { return EIN[MOND] * .075 * this.mondInit().kup * (this.mondInit().spar && !this.mondHell() ? .85 : 1); },
  // ---------- Die Kolonie ----------
  kolonieOpen() { return this.mondOpen() && this.tresorVoll() >= 8; },
  kuppel() { return KUPPELN[this.mondInit().kup] || null; },
  kuppelOk() { const k = this.kuppel(); if (!k) return false; const [a, b] = k.f(this); return a >= b; },
  kuppelFertig() { const m = this.mondInit(), k = this.kuppel(); if (!k) return false; m.kup++; m.kt = 0; const v = Math.round(this.lohn(3)); this.earn(v, 'extra'); this.trustAdd('mond', .5); this.tat('job', 2.5, 'kuppel' + m.kup); this.merk('Kuppel am Netz: ' + k.n); this.emit('kuppel', { k, n: m.kup, v, alle: m.kup === KUPPELN.length }); return true; },
  // ---------- Meisterstück: Allein ----------
  alleinWhy() { const s = this.s, m = this.mondInit(); return !this.aufMond() ? 'Das geht nur auf dem Mond' : s.allein ? 'Läuft schon' : s.level < ALLEIN.lv ? `Ab Level ${ALLEIN.lv}` : m.kup < ALLEIN.kup ? `Dafür müssen ${ALLEIN.kup} Kuppeln leuchten` : ['teil', 'staub', 'haengt'].find(k => !this.ketteGut(k)) ? `Dir fehlt noch eine Kette für: ${PAN[['teil', 'staub', 'haengt'].find(k => !this.ketteGut(k))][0]}` : m.E < ALLEIN.E ? `Leg dir ${ALLEIN.E} Ersatzteile hin, bisher sind es ${m.E}` : this.pannen().length || this.hacked || this.s.wall?.A ? 'Bring zuerst alles zum Laufen' : ''; },
  alleinStart() { if (this.alleinWhy()) return false; const m = this.mondInit(); m.u = MT.tag; m.pt = 1e9; this.s.allein = { t: 0, p: 6, n: 0, heil: 0, ok: 0 }; this.emit('allein', { st: 'an' }); return true; },
  alleinLohn() { return Math.round(this.lohn(this.s.m.allein ? 3 : 15)); },
  alleinTick(dt) {
    const s = this.s, A = s.allein, m = this.mondInit(); if (!A) return; if (!this.aufMond()) { delete s.allein; return; } A.t += dt; if ((A.p -= dt) <= 0 && A.t < ALLEIN.t - 20) { const K = Object.keys(PAN); A.p = ALLEIN.je; if (this.panne(K[(A.n + Math.floor(this.rnd() * 2)) % 3])) A.n++; }
    if (A.t < ALLEIN.t) return; const q = A.n ? A.ok / A.n : 0, ok = q >= ALLEIN.quote, first = ok && !s.m.allein; delete s.allein; m.pt = PANNE.t; m.lauf = []; for (const { d } of this.pannen()) delete d.panne; this.update(0); let v = 0; if (ok) { v = this.alleinLohn(); s.m.allein = { t: Math.round(s.stats.time), q: Math.round(q * 100) }; this.earn(v, 'extra'); if (first) { this.tat('meister', 1, 'm:allein'); this.merk('Meisterstück: Allein'); this.give('crate', 3, 'Allein'); } } this.emit('allein', { st: ok ? 'gut' : 'aus', v, first, q: Math.round(q * 100) });
  },
  // ---------- Takt ----------
  mondTick(dt) {
    if (!this.mondOpen()) return; const m = this.mondInit(), hell = this.mondHell(); if (this.mondAn()) { const a = this.tresorWert() * dt / 60, b = this.kupWert() * dt / 60; if (a) this.earn(a, 'tresor', 1); if (b) this.earn(b, 'kolonie', 1); } if (!this.aufMond()) return; m.u += dt / MT.lang;
    if (hell) this.akkuTu(MT.sonne * dt / 40); else { const w = this.mondKW() * dt / 40; if (w > 0) { const k = -this.akkuTu(-w); if (k < w * .5 && !m.leer) { m.leer = 1; this.emit('mondtag', { st: 'leer' }); } } }
    if (hell && !this.mondHell()) { this.ketteNacht('nacht'); this.emit('mondtag', { st: 'nacht', n: m.n }); } if (m.u >= 1) { m.u -= 1; m.n++; const war = m.leer; delete m.leer; this.ketteNacht('tag'); if (!m.K.some(q => q?.w === 'tag')) m.spar = 0; this.emit('mondtag', { st: 'tag', war, n: m.n }); }
    for (const { d } of this.pannen()) d.panne.t += dt; if (!this.s.allein && (m.ft -= dt) <= 0) this.landen(); this.ketteTick(dt); if ((m.pt -= dt) <= 0) { m.pt = PANNE.t * (.8 + this.rnd() * .5); this.panne(this.rnd() < .55 ? 'teil' : 'haengt'); }
    if (this.kolonieOpen() && this.kuppel() && this.kuppelOk() && !this.s.allein) { m.kt += dt; if (m.kt >= this.kuppel().min * 60) this.kuppelFertig(); } this.alleinTick(dt); if (m.kup >= KUPPELN.length && !m.kern) { m.kern = 1; this.merk('Der Kern meldet sich'); this.emit('kern', {}); }
  },
};

// Stadtnetz: Die Viertel der Stadt mieten Rechenleistung und zahlen laufend dafür. Daraus kommt das Geld.
// Jedes Viertel hat einen Bedarf (TB/s) und einen Preis je TB. Gut versorgt wächst sein Vertrauen, jede Stufe bringt eine Karte zur Wahl.
import { ITEMS, EIN, lvOf } from './data.js';
import { kn } from './koennen.js';
const srv = g => [...g.dev.values()].map(x => x.d).filter(d => d.parts && d.on), tier = (g, t, n) => srv(g).filter(d => d.parts[t] && ITEMS[d.parts[t]].tier >= n).length, hot = g => Math.max(0, ...g.s.ents.filter(e => e.kind === 'rack').map(e => e.temp || 0));
// n: Name, s: wofür das Viertel zahlt, d: Stimmung, lv: ab Level, c: Anschluss, need: Bedarf, p: Preis je TB, ask: Bedingungen [Text, Stand, Ziel]
// In dieser Reihenfolge öffnet sich die Stadt: jeder Ort bringt ein bis zwei neue Viertel
const V = (c, n) => lvOf(c) + n, K = (c, min) => EIN[c] * min, netz = (k, n) => [`Vertrauen ${n} in ${DIST[k].wo}`, g => g.distOn(k)?.l || 0, n];
export const DIST = {
  nudel: { n: 'Nudelgasse', wo: 'der Nudelgasse', s: 'Kassen und Bestellfunk', d: 'Vierzig Küchen, ein Funknetz. Ohne Bestellfunk bleiben die Lieferdrohnen am Boden, und die Suppe wird kalt.', lv: 1, c: 0, need: 20, p: .1, col: '#ffb02e', ask: [['Ein laufender Server', g => srv(g).length, 1]] },
  wohn: { n: 'Wohnturm 9', s: 'Haussteuerung', d: 'Strom ist da. Aber Licht, Türen und Aufzüge hörten auf einen Server von Lotus, und Lotus hat den Vertrag gekündigt. Seitdem wartet jede Lampe auf ein Ja, das niemand mehr schickt.', lv: 2, c: K(0, 3), need: 30, p: .05, col: '#ff5fa8' },
  hafen: { n: 'Hafen', s: 'Frachtlisten', d: 'Jede Kiste hat eine Nummer. Manche haben zwei.', lv: V(1, 0), c: K(1, 6), need: 90, p: .05, arch: 1, col: '#3fa0ff', ask: [['Drei Sammlungen doppelt gesichert', g => g.doppelt(), 3]] },
  spiel: { n: 'Spielhallen', s: 'Spieleserver', d: 'Wer hier ruckelt, fliegt raus.', lv: V(2, 0), c: K(2, 6), need: 700, p: .041, col: '#8d6bff', ask: [['80 % Ordnung', g => Math.round(g.order), 80], ['Acht laufende Server', g => srv(g).length, 8]] },
  unter: { n: 'Unterstadt', s: 'Verschwiegenes Hosting', d: 'Zahlt am besten und fragt nie. Dafür gibt es 20 % mehr Störungen.', lv: V(2, 1), c: K(2, 10), need: 450, p: .046, col: '#ff3b4e', risk: 1.2, ask: [['Fünf erledigte Kopfgelder', g => g.s.stats.bounties || 0, 5]] },
  film: { n: 'Filmstudios', s: 'Bilder berechnen', d: 'Der zwölfte Teil. Es explodiert wieder alles.', lv: V(3, 0), c: K(3, 8), need: 5000, p: .038, col: '#ff8a1f', ask: [['Acht Server mit GPU der Stufe 2', g => tier(g, 'gpu', 2), 8]] },
  klinik: { n: 'Klinikviertel', s: 'Patientendaten', d: 'Hier darf nichts heiß laufen.', lv: V(4, 0), c: K(4, 6), need: 9000, p: .037, col: '#5dffd0', ask: [['14 laufende Server', g => srv(g).length, 14], ['Kein Rack über 60 °C', g => hot(g) > 60 ? 0 : 1, 1]] },
  bahn: { n: 'Magnetbahn', s: 'Weichen und Fahrpläne', d: 'Neunhundert Sachen, zwei Zentimeter Luft unter dem Boden. Bitte keine Aussetzer.', lv: V(4, 1), c: K(4, 10), need: 14000, p: .039, col: '#58e6ff', ask: [['Vier Server mit zwei sauberen Wegen', g => (g.s.home?.own ?? g.s.room) > 4 ? 4 : g.zweiL().length, 4]] },
  boerse: { n: 'Börse', s: 'Blitzhandel', d: 'Geld, das schneller läuft als Licht. Fast.', lv: V(5, 0), c: K(5, 8), need: 95000, p: .038, col: '#ffd92e', ask: [['Vier CPUs der Stufe 6', g => tier(g, 'cpu', 6), 4], ['80 % Ordnung', g => Math.round(g.order), 80]] },
  traum: { n: 'Traumsalons', s: 'Gemietete Träume', d: 'Manche kommen für eine Stunde. Manche kommen nie wieder heraus.', lv: V(6, 0), c: K(6, 8), need: 440000, p: .036, col: '#ff62d8', ask: [['Fünf zufriedene Mieter', g => g.mieter().filter(e => e.ten.gut).length, 5]] },
  wache: { n: 'Stadtwache', s: 'Kameras und Akten', d: 'Wer die Wache bedient, den lässt sie in Ruhe. 15 % weniger Störungen.', lv: V(7, 0), c: K(7, 6), need: 7e5, p: .035, col: '#5b8cff', risk: .85, ask: [['Fünf Notfalleinsätze geschafft', g => g.s.stats.einsatz || 0, 5]] },
  labor: { n: 'Kurogane-Labor', s: 'Künstliche Köpfe anlernen', d: 'Sie nennen es Forschung. Es nennt sich inzwischen Kevin.', lv: V(7, 1), c: K(7, 10), need: 11e5, p: .037, col: '#c9a4ff', ask: [['Der Wall hält eine Woche', g => g.s.wall?.woche ? 7 : Math.min(7, g.s.wall?.tage || 0), 7]] },
  werk: { n: 'Androidenwerk', s: 'Neue Gesichter', d: 'Sie wollen wissen, wie man lacht. Dafür braucht es sehr viel Rechenzeit.', lv: V(8, 0), c: K(8, 8), need: 78e5, p: .036, col: '#5fe08a', ask: [['Drei künstliche Köpfe angelernt', g => g.s.wolke?.K.length || 0, 3]] },
  orbit: { n: 'Orbitalaufzug', s: 'Funk zu den Stationen', d: 'Von hier geht es nur noch nach oben.', lv: V(9, 0), c: K(9, 8), need: 42e6, p: .034, col: '#12dfff', ask: [['Uplink der Stufe 10', g => g.s.uplink + 1, 10], ['Drei ruhige Fuhren', g => g.s.orb?.gutF || 0, 3]] },
  mond: { n: 'Mondfähre', s: 'Kurse und Startfenster', d: 'Drei Tage Flug. Die Verspätung zählt in Kilometern.', lv: V(10, 0), c: K(10, 6), need: 7e7, p: .034, col: '#ffd9ec', ask: [['Uplink der Stufe 11', g => g.s.uplink + 1, 11], ['36 laufende Server', g => srv(g).length, 36]] },
  kern: { n: 'Der Kern', s: 'Die Stadt selbst', d: 'Unter allem denkt etwas mit. Es hat dich längst bemerkt.', lv: V(10, 1), c: K(10, 10), need: 11e7, p: .036, col: '#fff04a', ask: [['20 CPUs der Stufe 11', g => tier(g, 'cpu', 11), 20], ['Alle anderen Viertel am Netz', g => distCount(g), 15]] },
};
DIST.wohn.ask = [netz('nudel', 2), ['Drei laufende Server', g => srv(g).length, 3]];
for (const k in DIST) { const v = DIST[k].c, p = 10 ** Math.max(0, Math.floor(Math.log10(v || 1)) - 1); DIST[k].c = Math.round(v / p) * p; }
export const TRUST = 10, PP = 50, PN = 100; // höchstes Vertrauen, und so viel Prozent holen Karten je Viertel höchstens heraus
export const SPOT = .004, WAVE = { p: 3, n: 2 }; // Restleistung an der Rechenbörse, Andrang bei Datensturm
const pc = (r, a) => a[r] + ' %', L3 = ['', 'Seltene ', 'Legendäre '];
// Karten: r = Seltenheit 0 bis 2. at: gilt nur für das Viertel, an dem sie auftaucht
export const CARDS = {
  price: { n: 'Besserer Preis', at: 1, v: [15, 30, 60], t: (r, n) => `${n} zahlt ${[15, 30, 60][r]} % mehr`, i: '<path d="M8 34L32 8l20 6 6 20-26 24zM46 18a4 4 0 100 8 4 4 0 000-8z" fill-rule="evenodd"/>' },
  need: { n: 'Mehr Kundschaft', at: 1, v: [30, 60, 120], t: (r, n) => `${n} braucht ${[30, 60, 120][r]} % mehr Leistung`, i: '<path d="M20 10a9 9 0 110 18 9 9 0 010-18zM4 54c0-14 7-22 16-22s16 8 16 22zM44 16a8 8 0 110 16 8 8 0 010-16zM40 54c0-8-1-13-4-17 12-5 24 3 24 17z"/>' },
  all: { n: 'Guter Ruf', v: [1, 2, 4], t: r => `Alle Viertel zahlen ${pc(r, [1, 2, 4])} mehr, bis deine Andenken voll sind`, i: '<path d="M32 4l8 18 19 2-14 13 4 19-17-10-17 10 4-19L5 24l19-2z"/>' },
  fast: { n: 'Mundpropaganda', v: [10, 20, 40], t: r => `Alle Viertel wachsen ${pc(r, [10, 20, 40])} schneller`, i: '<path d="M6 26h12l26-16v44L18 38H6zM50 22q8 10 0 20z"/>' },
  takt: { n: 'Harter Takt', v: [5, 10, 20], t: r => `Übertaktete Server leisten ${pc(r, [5, 10, 20])} mehr`, i: '<path d="M36 4L12 36h16l-4 24 26-34H33z"/>' },
  watt: { n: 'Kühler Kopf', v: [3, 6, 12], t: r => `Alle Server brauchen ${pc(r, [3, 6, 12])} weniger Strom`, i: '<path d="M14 6h36v8L38 32l12 18v8H14v-8l12-18-12-18z"/>' },
  calm: { n: 'Ruhige Leitung', v: [5, 10, 20], t: r => `${pc(r, [5, 10, 20])} weniger Störungen`, i: '<path d="M32 4l24 9v17c0 15-10 24-24 30C18 54 8 45 8 30V13z"/>' },
  rest: { n: 'Rechenbörse', v: [40, 80, 160], t: r => `Übrige Leistung bringt ${pc(r, [40, 80, 160])} mehr`, i: '<path d="M8 40h10v16H8zm15-12h10v28H23zm15 6h10v22H38zM8 26L26 10l12 10L56 6v9L38 30 26 20 8 35z"/>' },
  cash: { n: 'Vorkasse', now: 1, v: [3, 6, 15], t: r => `Sofort das Einkommen von ${[3, 6, 15][r]} Minuten`, i: '<path d="M32 6a26 26 0 110 52 26 26 0 010-52zm4 10h-8v5c-9 3-8 14 1 16 9 2 6 7-7 4v7c2 1 4 1 6 1v5h8v-6c10-3 9-14-1-17-8-2-6-6 6-4v-7l-5-1z" fill-rule="evenodd"/>' },
  core: { n: 'Aha-Moment', now: 1, v: [2, 4, 8], t: r => `Sofort ${kn([2, 4, 8][r])} ◈ Können`, i: '<path d="M32 4l22 28-22 28L10 32zm0 14L21 32l11 14 11-14z" fill-rule="evenodd"/>' },
  crate: { n: 'Beutezug', now: 1, v: [1, 2, 4], t: r => r ? `Sofort ${[1, 2, 4][r]} Beutekisten` : 'Sofort eine Beutekiste', i: '<path d="M6 24L32 10l26 14v6H6zM6 34h19v8h14v-8h19v22H6z"/>' },
};
export const RARITY = [['Gewöhnlich', '#8fd3ff'], ['Selten', '#c58bff'], ['Legendär', '#ffc531']];
export const distCount = g => Object.keys(g.s.net?.d || {}).length;
export const NETWORK = { // Methoden für die Simulation. s.net = { d: { Viertel: { l: Stufe, x: Wachstum, pp, pn: Karten } }, c: { Karte: Summe }, pick: [{ d, o: [[Karte, Seltenheit]] }], first: Vorrang }
  netInit() { // alte Spielstände bekommen die Viertel, die zu ihrem Level passen, außer den drei jüngsten
    const s = this.s; if (s.net) return; s.net = { d: {}, c: {}, pick: [] }; if (!(s.stats?.harvests > 2)) return;
    const L = Object.keys(DIST).filter(k => DIST[k].lv <= s.level); for (const k of L.slice(0, Math.max(1, L.length - 2))) s.net.d[k] = { l: 1, x: 0 };
  },
  card(k) { return (this.s.net.c[k] || 0) / 100; },
  distOn(k) { return this.s.net.d[k]; },
  distAsk(k) { return DIST[k].ask.map(([t, f, n]) => { const v = f(this); return { t, v: Math.min(v, n), n, ok: v >= n }; }); },
  distOpen(k) { return this.s.level >= DIST[k].lv; },
  distCost(k) { return Math.round(DIST[k].c * this.mod('price')); },
  canPlug(k) { return !!DIST[k] && !this.distOn(k) && this.distOpen(k) && this.s.credits >= this.distCost(k) && this.distAsk(k).every(a => a.ok); },
  plug(k) { if (!this.canPlug(k)) return false; this.s.credits -= this.distCost(k); this.s.net.d[k] = { l: 1, x: 0 }; this.s.stats.dists = (this.s.stats.dists || 0) + 1; this.tat('netz', 1, 'dist:' + k); this.merk('Viertel: ' + DIST[k].n); this.update(0); this.emit('dist', { k, n: distCount(this) }); return true; },
  trust(k) { return this.distOn(k)?.l || 0; },
  distNeed(k, calm) { const q = this.distOn(k); return DIST[k].need * 1.12 ** ((q?.l || 1) - 1) * (1 + Math.min(PN, q?.pn || 0) / 100) * (!calm && this.storm > 0 && this.wave === k ? WAVE.n : 1); },
  distPrice(k, calm) { const q = this.distOn(k); return DIST[k].p * (1 + .04 * ((q?.l || 1) - 1)) * (1 + Math.min(PP, q?.pp || 0) / 100) * (!calm && this.storm > 0 && this.wave === k ? WAVE.p : 1); },
  distTime(k) { return 420 * 1.4 ** (this.distOn(k).l - 1) / (1 + Math.min(1, this.card('fast'))) / (this.ab('mund') ? 1.25 : 1) / (1 + this.hilfe) / (1 + this.leg('grow')); },
  setFirst(k) { const n = this.s.net; n.first = n.first === k ? '' : k; this.update(0); return true; },
  // Verteilt R TB/s auf die Viertel: erst der Vorrang, dann nach Preis. Was übrig bleibt, geht billig an die Rechenbörse
  deal(R, out, calm) {
    const N = this.s.net; let v = 0; const L = Object.keys(N.d).map(k => [k, this.distPrice(k, calm)]).sort((a, b) => (b[0] === N.first) - (a[0] === N.first) || b[1] - a[1]);
    for (const [k, p] of L) { const n = this.distNeed(k, calm); let q = 0; if (DIST[k].arch) { q = Math.min(n, this.archTB()); if (N.d[k].tb) { const z = Math.min(R, n - q); q += z; R -= z; } } else { q = Math.min(R, n); R -= q; } v += q * p; if (out) out[k] = { q, n, v: q * p }; } if (out) out.rest = R; return v + R * SPOT * (1 + this.card('rest'));
  },
  get netMult() { return this.mult * (this.s.food > 0 ? 1.25 : 1) * (this.s.rest > 0 ? 1.1 : 1); },
  netPay() { if (this.s.fremd) { this.flow = {}; this.web = this.ausV = this.extra = 0; this.income = this.gross = this.s.fremd.rate; return; } const m = this.netMult * (this.s.day === 'tief' && this.br('night') ? 1.15 : 1); this.flow = {}; this.web = this.deal(this.rate * this.free, this.flow) * m; this.ausV = this.s.aus ? this.ausRate() : 0; const nb = (this.archV || 0) + (this.gastV || 0) + (this.abwV || 0) + this.ausV; this.income = this.web + nb; this.gross = this.free === 1 ? this.income : this.deal(this.rate) * m + (this.archV || 0) + (this.abwV || 0); /* der Andrang am Abend zählt nicht zum Alltag */ if (this.storm > 0) this.extra = this.web - this.deal(this.rate * this.free, null, true) * m; },
  netTick(dt) {
    if (!(this.rate > 0) && !(this.web > 0)) return; if (this.web > 0) this.earn(this.web * dt, 'web'); if (this.storm > 0) this.stormV += Math.max(0, this.extra || 0) * dt;
    for (const k in this.s.net.d) { const f = this.flow?.[k], q = this.s.net.d[k]; if (!f || q.l >= TRUST || this.storm > 0 && this.wave === k) continue; q.x += dt / this.distTime(k) * this.fillGrow(f); if (q.x >= 1) this.distUp(k); }
  },
  // Voll versorgt wächst das Vertrauen am schnellsten, halb versorgt immer noch ein bisschen
  fillGrow(f) { const v = f.q / Math.max(1e-9, f.n); return v >= .97 ? 1 : v * .6; },
  // Vertrauen auf einen Schlag, zum Beispiel nach einem Ticket. n: Anteil einer Stufe
  trustAdd(k, n) { const q = this.distOn(k); if (!q || q.l >= TRUST) return 0; if (this.kopfLaune?.() === 'sanft') n *= 1.25; q.x += n; while (q.x >= 1 && q.l < TRUST) { const x = q.x - 1; this.distUp(k); q.x = x; } return n; },
  distUp(k) { const q = this.distOn(k); q.l++; q.x = 0; const v = Math.round(this.lohn(1)); this.earn(v, 'web'); this.tat('netz', .35); this.s.stats.distups = (this.s.stats.distups || 0) + 1; this.s.net.pick.push({ d: k, o: this.drawCards() }); this.update(0); this.emit('distup', { k, l: q.l, v }); },
  drawCards() {
    const N = this.s.net, P = Object.keys(CARDS), out = []; N.dry = (N.dry || 0) + 1; while (out.length < 3) { const k = P.splice(Math.floor(this.rnd() * P.length), 1)[0], x = this.rnd(); out.push([k, x < .06 ? 2 : x < .32 ? 1 : 0]); }
    if (out.some(c => c[1] === 2)) N.dry = 0; else if (N.dry > 8) { out[Math.min(2, Math.floor(this.rnd() * 3))][1] = 2; N.dry = 0; } return out; // spätestens beim neunten Mal liegt etwas Legendäres dabei
  },
  // Neu mischen: einmal je Auswahl
  redraw() { const P = this.s.net.pick[0]; if (!P || P.neu || !this.ab('neu')) return false; P.neu = 1; P.o = this.drawCards(); this.emit('inv'); return true; },
  pickCard(i) {
    const N = this.s.net, P = N.pick[0], c = P?.o[i]; if (!c) return null; N.pick.shift(); const [k, r] = c, C = CARDS[k], v = C.v[r], q = this.distOn(P.d); this.s.stats.cards = (this.s.stats.cards || 0) + 1; let got = 0;
    if (k === 'price') q.pp = (q.pp || 0) + v; else if (k === 'need') q.pn = (q.pn || 0) + v; else if (k === 'cash') { got = Math.round((this.gross || 0) * 60 * v); this.earn(got, 'web'); } else if (k === 'core') this.addCores(v); else if (k === 'crate') { this.give('crate', v, 'Karte „Beutezug“'); } else N.c[k] = (N.c[k] || 0) + v;
    this.update(0); this.emit('card', { k, r, d: P.d, got }); return { k, r, d: P.d, got };
  },
  get risk() { let f = 1; for (const k in this.s.net.d) f *= DIST[k].risk || 1; return f * Math.max(.4, 1 - this.card('calm')); },
};

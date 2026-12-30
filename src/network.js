// Stadtnetz: Die Viertel der Stadt mieten Rechenleistung und zahlen laufend dafür. Daraus kommt das Geld.
// Jedes Viertel hat einen Bedarf (TB/s) und einen Preis je TB. Voll versorgt wächst es, jede Stufe bringt eine Karte zur Wahl.
import { ITEMS } from './data.js';
const srv = g => [...g.dev.values()].map(x => x.d).filter(d => d.parts && d.on), tier = (g, t, n) => srv(g).filter(d => d.parts[t] && ITEMS[d.parts[t]].tier >= n).length, hot = g => Math.max(0, ...g.s.ents.filter(e => e.kind === 'rack').map(e => e.temp || 0));
// n: Name, s: wofür das Viertel zahlt, d: Stimmung, lv: ab Level, c: Anschluss, need: Bedarf, p: Preis je TB, ask: Bedingungen [Text, Stand, Ziel]
export const DIST = {
  nudel: { n: 'Nudelgasse', s: 'Kassen und Bestellfunk', d: 'Vierzig Küchen, ein Funknetz. Fällt es aus, gibt es kalte Suppe.', lv: 1, c: 0, need: 20, p: .1, col: '#ffb02e', ask: [['Ein laufender Server', g => srv(g).length, 1]] },
  wohn: { n: 'Wohnturm 9', s: 'Filme und Serien', d: 'Elftausend Menschen, die nachts nicht schlafen können.', lv: 2, c: 260, need: 45, p: .045, col: '#ff5fa8', ask: [['Drei laufende Server', g => srv(g).length, 3]] },
  spiel: { n: 'Spielhallen', s: 'Spieleserver', d: 'Wer hier ruckelt, fliegt raus.', lv: 3, c: 1400, need: 120, p: .034, col: '#8d6bff', ask: [['75 % Ordnung', g => Math.round(g.order), 75], ['Fünf laufende Server', g => srv(g).length, 5]] },
  hafen: { n: 'Hafen', s: 'Frachtlisten', d: 'Jede Kiste hat eine Nummer. Manche haben zwei.', lv: 4, c: 6000, need: 280, p: .027, col: '#3fa0ff', ask: [['Drei Server mit RAM der Stufe 2', g => tier(g, 'ram', 2), 3]] },
  unter: { n: 'Unterstadt', s: 'Verschwiegenes Hosting', d: 'Zahlt am besten und fragt nie. Dafür gibt es 20 % mehr Störungen.', lv: 5, c: 18000, need: 420, p: .04, col: '#ff3b4e', risk: 1.2, ask: [['Drei erledigte Kopfgelder', g => g.s.stats.bounties || 0, 3]] },
  klinik: { n: 'Klinikviertel', s: 'Patientendaten', d: 'Hier darf nichts heiß laufen.', lv: 5, c: 32000, need: 700, p: .028, col: '#5dffd0', ask: [['Zehn laufende Server', g => srv(g).length, 10], ['Kein Rack über 55 °C', g => hot(g) > 55 ? 0 : 1, 1]] },
  film: { n: 'Filmstudios', s: 'Bilder berechnen', d: 'Der zwölfte Teil. Es explodiert wieder alles.', lv: 6, c: 90000, need: 1700, p: .026, col: '#ff8a1f', ask: [['Acht Server mit GPU der Stufe 2', g => tier(g, 'gpu', 2), 8]] },
  boerse: { n: 'Börse', s: 'Blitzhandel', d: 'Geld, das schneller läuft als Licht. Fast.', lv: 7, c: 320000, need: 4200, p: .03, col: '#ffd92e', ask: [['Zehn CPUs der Stufe 3', g => tier(g, 'cpu', 3), 10], ['85 % Ordnung', g => Math.round(g.order), 85]] },
  labor: { n: 'Kurogane-Labor', s: 'Künstliche Köpfe anlernen', d: 'Sie nennen es Forschung. Es nennt sich inzwischen Kevin.', lv: 8, c: 1400000, need: 12000, p: .032, col: '#c9a4ff', ask: [['Zwölf GPUs der Stufe 3', g => tier(g, 'gpu', 3), 12]] },
  orbit: { n: 'Orbitalaufzug', s: 'Funk zu den Stationen', d: 'Von hier geht es nur noch nach oben.', lv: 10, c: 9000000, need: 50000, p: .038, col: '#12dfff', ask: [['Uplink der Stufe 4', g => g.s.uplink + 1, 4], ['30 laufende Server', g => srv(g).length, 30]] },
  bahn: { n: 'Magnetbahn', s: 'Weichen und Fahrpläne', d: 'Neunhundert Sachen, zwei Zentimeter Luft unter dem Boden. Bitte keine Aussetzer.', lv: 11, c: 30000000, need: 130000, p: .038, col: '#58e6ff', ask: [['Zwölf CPUs der Stufe 5', g => tier(g, 'cpu', 5), 12]] },
  traum: { n: 'Traumsalons', s: 'Gemietete Träume', d: 'Manche kommen für eine Stunde. Manche kommen nie wieder heraus.', lv: 12, c: 150000000, need: 420000, p: .04, col: '#ff62d8', ask: [['Acht KI-Chips der Stufe 2', g => tier(g, 'npu', 2), 8], ['90 % Ordnung', g => Math.round(g.order), 90]] },
  wache: { n: 'Stadtwache', s: 'Kameras und Akten', d: 'Wer die Wache bedient, den lässt sie in Ruhe. 15 % weniger Störungen.', lv: 13, c: 700000000, need: 1200000, p: .036, col: '#5b8cff', risk: .85, ask: [['Zehn gelöste Kopfgelder', g => g.s.stats.bounties || 0, 10], ['Zwölf GPUs der Stufe 5', g => tier(g, 'gpu', 5), 12]] },
  werk: { n: 'Androidenwerk', s: 'Neue Gesichter', d: 'Sie wollen wissen, wie man lacht. Dafür braucht es sehr viel Rechenzeit.', lv: 15, c: 6000000000, need: 4500000, p: .042, col: '#5fe08a', ask: [['Zwölf CPUs der Stufe 7', g => tier(g, 'cpu', 7), 12]] },
  mond: { n: 'Mondfähre', s: 'Kurse und Startfenster', d: 'Drei Tage Flug. Die Verspätung zählt in Kilometern.', lv: 17, c: 50000000000, need: 16000000, p: .045, col: '#ffd9ec', ask: [['Uplink der Stufe 7', g => g.s.uplink + 1, 7], ['50 laufende Server', g => srv(g).length, 50]] },
  kern: { n: 'Der Kern', s: 'Die Stadt selbst', d: 'Unter allem denkt etwas mit. Es hat dich längst bemerkt.', lv: 19, c: 350000000000, need: 45000000, p: .05, col: '#fff04a', ask: [['Zwölf CPUs der Stufe 8', g => tier(g, 'cpu', 8), 12], ['Alle anderen Viertel am Netz', g => distCount(g), 15]] },
};
export const SPOT = .004, WAVE = { p: 3, n: 2 }; // Restleistung an der Rechenbörse, Andrang bei Datensturm
const pc = (r, a) => a[r] + ' %', L3 = ['', 'Seltene ', 'Legendäre '];
// Karten: r = Seltenheit 0 bis 2. at: gilt nur für das Viertel, an dem sie auftaucht
export const CARDS = {
  price: { n: 'Besserer Preis', at: 1, v: [15, 30, 60], t: (r, n) => `${n} zahlt ${[15, 30, 60][r]} % mehr`, i: '<path d="M8 34L32 8l20 6 6 20-26 24zM46 18a4 4 0 100 8 4 4 0 000-8z" fill-rule="evenodd"/>' },
  need: { n: 'Mehr Kundschaft', at: 1, v: [30, 60, 120], t: (r, n) => `${n} braucht ${[30, 60, 120][r]} % mehr Leistung`, i: '<path d="M20 10a9 9 0 110 18 9 9 0 010-18zM4 54c0-14 7-22 16-22s16 8 16 22zM44 16a8 8 0 110 16 8 8 0 010-16zM40 54c0-8-1-13-4-17 12-5 24 3 24 17z"/>' },
  all: { n: 'Guter Ruf', v: [3, 6, 12], t: r => `Alle Viertel zahlen ${pc(r, [3, 6, 12])} mehr`, i: '<path d="M32 4l8 18 19 2-14 13 4 19-17-10-17 10 4-19L5 24l19-2z"/>' },
  fast: { n: 'Mundpropaganda', v: [10, 20, 40], t: r => `Alle Viertel wachsen ${pc(r, [10, 20, 40])} schneller`, i: '<path d="M6 26h12l26-16v44L18 38H6zM50 22q8 10 0 20z"/>' },
  takt: { n: 'Harter Takt', v: [5, 10, 20], t: r => `Übertaktete Server leisten ${pc(r, [5, 10, 20])} mehr`, i: '<path d="M36 4L12 36h16l-4 24 26-34H33z"/>' },
  watt: { n: 'Kühler Kopf', v: [3, 6, 12], t: r => `Alle Server brauchen ${pc(r, [3, 6, 12])} weniger Strom`, i: '<path d="M14 6h36v8L38 32l12 18v8H14v-8l12-18-12-18z"/>' },
  calm: { n: 'Ruhige Leitung', v: [5, 10, 20], t: r => `${pc(r, [5, 10, 20])} weniger Störungen`, i: '<path d="M32 4l24 9v17c0 15-10 24-24 30C18 54 8 45 8 30V13z"/>' },
  rest: { n: 'Rechenbörse', v: [40, 80, 160], t: r => `Übrige Leistung bringt ${pc(r, [40, 80, 160])} mehr`, i: '<path d="M8 40h10v16H8zm15-12h10v28H23zm15 6h10v22H38zM8 26L26 10l12 10L56 6v9L38 30 26 20 8 35z"/>' },
  cash: { n: 'Vorkasse', now: 1, v: [3, 6, 15], t: r => `Sofort das Einkommen von ${[3, 6, 15][r]} Minuten`, i: '<path d="M32 6a26 26 0 110 52 26 26 0 010-52zm4 10h-8v5c-9 3-8 14 1 16 9 2 6 7-7 4v7c2 1 4 1 6 1v5h8v-6c10-3 9-14-1-17-8-2-6-6 6-4v-7l-5-1z" fill-rule="evenodd"/>' },
  core: { n: 'Kernpaket', now: 1, v: [1, 2, 5], t: r => `Sofort ${[1, 2, 5][r]} ◈`, i: '<path d="M32 4l22 28-22 28L10 32zm0 14L21 32l11 14 11-14z" fill-rule="evenodd"/>' },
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
  plug(k) { if (!this.canPlug(k)) return false; this.s.credits -= this.distCost(k); this.s.net.d[k] = { l: 1, x: 0 }; this.s.stats.dists = (this.s.stats.dists || 0) + 1; this.update(0); this.emit('dist', { k, n: distCount(this) }); return true; },
  distNeed(k, calm) { const q = this.distOn(k); return DIST[k].need * 1.2 ** ((q?.l || 1) - 1) * (1 + (q?.pn || 0) / 100) * (!calm && this.storm > 0 && this.wave === k ? WAVE.n : 1); },
  distPrice(k, calm) { const q = this.distOn(k); return DIST[k].p * (1 + .06 * ((q?.l || 1) - 1)) * (1 + (q?.pp || 0) / 100) * (!calm && this.storm > 0 && this.wave === k ? WAVE.p : 1); },
  distTime(k) { return (360 + 45 * Object.keys(DIST).indexOf(k)) * 1.45 ** (this.distOn(k).l - 1) / (1 + this.card('fast')); },
  setFirst(k) { const n = this.s.net; n.first = n.first === k ? '' : k; this.update(0); return true; },
  // Verteilt R TB/s auf die Viertel: erst der Vorrang, dann nach Preis. Was übrig bleibt, geht billig an die Rechenbörse
  deal(R, out, calm) {
    const N = this.s.net; let v = 0; const L = Object.keys(N.d).map(k => [k, this.distPrice(k, calm)]).sort((a, b) => (b[0] === N.first) - (a[0] === N.first) || b[1] - a[1]);
    for (const [k, p] of L) { const n = this.distNeed(k, calm), q = Math.min(R, n); v += q * p; R -= q; if (out) out[k] = { q, n, v: q * p }; } if (out) out.rest = R; return v * (1 + this.card('all')) + R * SPOT * (1 + this.card('rest'));
  },
  get netMult() { return this.mult * this.bonus('data') * (this.s.food > 0 ? 1.25 : 1) * (this.s.rest > 0 ? 1.1 : 1); },
  netPay() { const m = this.netMult; this.flow = {}; this.income = this.deal(this.rate * this.free, this.flow) * m; this.gross = this.free === 1 ? this.income : this.deal(this.rate) * m; if (this.storm > 0) this.extra = this.income - this.deal(this.rate * this.free, null, true) * m; },
  netTick(dt) {
    if (!(this.rate > 0)) return; if (this.income > 0) this.earn(this.income * dt); if (this.storm > 0) this.stormV += Math.max(0, this.extra || 0) * dt;
    for (const k in this.s.net.d) { const f = this.flow?.[k], q = this.s.net.d[k]; if (!f || f.q < f.n * .97 || this.storm > 0 && this.wave === k) continue; q.x += dt / this.distTime(k) * (1 + this.leg('grow')); if (q.x >= 1) this.distUp(k); }
  },
  distUp(k) { const q = this.distOn(k); q.l++; q.x = 0; const v = Math.round(Math.max(25 * 1.5 ** (this.s.level - 1), (this.gross || 0) * 20)); this.earn(v); this.s.stats.distups = (this.s.stats.distups || 0) + 1; this.s.net.pick.push({ d: k, o: this.drawCards() }); this.update(0); this.emit('distup', { k, l: q.l, v }); },
  drawCards() {
    const N = this.s.net, P = Object.keys(CARDS), out = []; N.dry = (N.dry || 0) + 1; while (out.length < 3) { const k = P.splice(Math.floor(this.rnd() * P.length), 1)[0], x = this.rnd(); out.push([k, x < .06 ? 2 : x < .32 ? 1 : 0]); }
    if (out.some(c => c[1] === 2)) N.dry = 0; else if (N.dry > 8) { out[Math.min(2, Math.floor(this.rnd() * 3))][1] = 2; N.dry = 0; } return out; // spätestens beim neunten Mal liegt etwas Legendäres dabei
  },
  pickCard(i) {
    const N = this.s.net, P = N.pick[0], c = P?.o[i]; if (!c) return null; N.pick.shift(); const [k, r] = c, C = CARDS[k], v = C.v[r], q = this.distOn(P.d); this.s.stats.cards = (this.s.stats.cards || 0) + 1; let got = 0;
    if (k === 'price') q.pp = (q.pp || 0) + v; else if (k === 'need') q.pn = (q.pn || 0) + v; else if (k === 'cash') { got = Math.round((this.gross || 0) * 60 * v); this.earn(got); } else if (k === 'core') this.addCores(v); else if (k === 'crate') { this.give('crate', v); this.emit('inv'); } else N.c[k] = (N.c[k] || 0) + v;
    this.update(0); this.emit('card', { k, r, d: P.d, got }); return { k, r, d: P.d, got };
  },
  get risk() { let f = 1; for (const k in this.s.net.d) f *= DIST[k].risk || 1; return f * Math.max(.4, 1 - this.card('calm')); },
};

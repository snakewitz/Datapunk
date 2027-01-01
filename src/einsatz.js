// Notfalleinsätze: Andere rufen dich. Du fährst in ein fremdes Rechenzentrum, bringst das Chaos in Ordnung und fährst wieder heim.
// Solange du weg bist, ist game.s der fremde Raum. Der eigene Stand hängt als s.heim daran und verdient weiter.
import { ITEMS } from './data.js';
import { schwerer } from './kuer.js';
const info = k => ITEMS[k.split('|')[0]] || {}, isServer = d => !!d.parts;
export const BAU = {}; // aufbau.js trägt hier scene ein. Andersherum drehten sich die Dateien im Kreis
// Räume: look: welche Bausteine aus rooms.js, lage: wo in der Stadt, maße und Licht eigen. tun: was dort schiefgegangen ist
export const FREMD = {
  buero: { pin: [640, 250], word: 'Kira 12', name: 'Bürohaus Kira, Etage 12', w: 17, d: 13, look: 5, pal: ['#ffe2b0', '#58c8ff'], col: '#ffd92e', ruf: 'Hier sind 40 Grad und der Chef hat ein Meeting im Serverraum.', racks: 3, n: 4, gen: ['g_h2'], cool: 'cool2', chil: 'chil2', tun: { glow: 3, chil: 1, los: 2, short: 1, muell: 3 }, kit: ['srv2|cpu3|ram3', 'srv3|cpu4|ram4|gpu2'] },
  spedition: { pin: [905, 330], word: 'Nordkai', name: 'Spedition Nordkai', w: 18, d: 13, look: 4, pal: ['#ff8a3c', '#3dc8a0'], col: '#ff8a1f', ruf: 'Der Gabelstapler ist gegen die Wand gefahren. Jetzt ist alles still.', racks: 3, n: 4, gen: ['g_burn', 'g_burn'], tun: { los: 6, kabel: 3, muell: 6 }, kit: ['srv1|cpu2|ram2', 'srv2|cpu3|ram3|gpu1'] },
  klinik: { pin: [300, 420], word: 'Ost', name: 'Notaufnahme Ost', w: 20, d: 14, look: 6, pal: ['#eafcff', '#ff5a7a'], col: '#ff3b5c', ruf: 'Der Notstrom ist da, aber nichts springt an. Bitte beeil dich.', racks: 4, n: 4, gen: ['g_h2', 'g_h2'], tun: { trip: 4, short: 2, los: 2 }, kit: ['srv3|cpu4|ram4|gpu3', 'srv2|cpu3|ram3'] },
  schule: { pin: [90, 370], word: 'Raum 14', name: 'Schule 14, Informatikraum', w: 15, d: 12, look: 2, pal: ['#a8ff6a', '#ff6ac8'], col: '#3dff9e', ruf: 'Ein Schüler wollte nur kurz etwas ausprobieren.', racks: 2, n: 5, gen: ['g_geo'], tun: { hack: 5, los: 2, muell: 4 }, kit: ['srv1|cpu2|ram1', 'srv1|cpu1|ram2'] },
  museum: { pin: [560, 360], word: 'Museum', name: 'Rechenmuseum', w: 19, d: 13, look: 3, pal: ['#ffb02e', '#8a7aff'], col: '#ffb02e', ruf: 'Die Ausstellung soll laufen, so wie früher. Sie läuft auch so wie früher: gar nicht.', racks: 3, n: 4, gen: ['g_oil', 'g_burn'], tun: { short: 4, teil: 3, los: 2 }, kit: ['srv1|cpu1|ram1', 'srv1|cpu2|ram2|gpu1'] },
  ruine: { pin: [770, 300], word: 'Halle 0', name: 'Halle 0, seit Jahren zu', w: 22, d: 15, look: 1, pal: ['#4a6aff', '#ff3a3a'], col: '#8d6bff', dunkel: 1, ruf: 'Niemand weiß, wem das gehört. Aber seit heute Nacht zieht es Strom.', racks: 4, n: 4, gen: ['g_h2', 'g_rain'], tun: { trip: 2, short: 2, hack: 2, kabel: 2, los: 3, muell: 7 }, kit: ['srv2|cpu3|ram2', 'srv3|cpu4|ram3|gpu2'] },
};
export const EINSATZ = { pause: [400, 620], max: 2, lv: 23, soll: 26, je: 13 };
// Handschriften: Wer hier vorher gearbeitet hat. gut: nur schlampig, sonst steckt Absicht dahinter
export const HAND = [
  { n: 'Kevin', t: 'Jeder Stecker sitzt halb drin. Kevin hatte es immer eilig.', gut: 1 }, { n: 'Frau Ott', t: 'Alles ist beschriftet, sogar die Beschriftungen. Nur die Lüfter hat sie vergessen.', gut: 1 }, { n: 'Opa Brandt', t: 'Kupfer, handverlegt, auf den Millimeter. Seit er in Rente ist, hat niemand mehr aufgeräumt.', gut: 1 },
  { n: 'R.', t: 'Saubere Arbeit, kein einziges Kabel zu lang. Am Rand steht: „Falls ich nicht zurückkomme, der zweite Switch ist für Juno.“', gut: 1 }, { n: 'Jemand von Vanta', t: 'Ganz unten läuft ein Gerät, das auf keiner Liste steht. Es schickt alles weiter.' }, { n: 'Der Fremde', t: 'Zu ordentlich. Ganz unten blinkt etwas, das hier niemand gekauft hat.' },
];
// Bleibt beim Wegfahren zu Hause
const DA = new Set(['ents', 'cables', 'mess', 'uplink', 'light', 'net', 'nextId', 'jobs', 'offers', 'offerT', 'nextEvent', 'arch', 'film', 'glas', 'abend', 'boerse', 'rnacht', 'haus', 'team', 'tix', 'gar', 'aus', 'bahn', 'gross', 'test', 'puf', 'flut', 'wall', 'gew', 'sturm', 'ein', 'platte', 'wenn', 'sort', 'probe', 'ghostT', 'courT', 'chatAt', 'stormT', 'wave', 'heim', 'fremd', 'lager', 'wasser', 'platz']);
const misch = (L, r) => { const a = [...L]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const NOTFALL = { // s.ein = { L: [{ id, k }], t, n, was, H: gefundene Handschriften }, unterwegs: s.fremd = { k, t, n, soll, wer, rate }, s.heim
  einOpen() { return !this.s.fremd && (this.s.wall?.gut || 0) > 0; },
  einInit() { return this.s.ein ||= { L: [], t: 12, n: 0, was: [], H: {} }; },
  einNeu(st = 0) { const E = this.einInit(), K = Object.keys(FREMD).filter(k => !E.L.some(q => q.k === k)), F = K.filter(k => !E.was.includes(k)), A = F.length ? F : K, k = A[Math.floor(this.rnd() * A.length)]; if (!k) return null; const o = { id: this.id(), k }; if (st) o.st = st; /* freier Einsatz: fährt gleich los */ E.L.push(o); if (!st) this.emit('notruf', o); return o; },
  einWhy() { const s = this.s; if (s.fremd) return 'Du bist schon unterwegs'; if (this.ernst || s.haus?.n > 0 && s.room === 6 || s.gross?.i != null || s.wall?.A || s.sort) return 'Gerade wirst du hier gebraucht'; return null; },
  // Den fremden Raum bauen und danach kaputt machen
  fremdBau(k, tief = 0, st = 0) {
    const F = FREMD[k], r = this.rnd, kit = F.kit[Math.floor(r() * F.kit.length)], X = [3, 6, 9, 12, 15].slice(0, F.racks).map(x => [x, 6]), Q = F.gen.map((g, i) => [g, F.w - 3 - i * 3]), s = BAU.scene({ level: 18, room: 7, uplink: 1, kit, pdu: 'pdu3', sw: 'sw3', gen: Q, racks: X, n: F.n, net: [], credits: 1e9, fremd: { k }, cool: F.cool, chil: F.chil, chilZ: F.d - 3 }), G = new this.constructor(s), T = st ? schwerer(F.tun, st, r) : F.tun; G.rnd = r; G.update(0);
    // Ein Gerät, das hier nicht hingehört
    const W = misch(HAND.map((_, q) => q), r)[0], H = tief ? HAND[W] : null; if (H && !H.gut) { const fr = e => { for (let y = 0; y < 41; y++) if (G.slotFree(e, y, 2)) return y; return -1; }, e = s.ents.filter(e => e.kind === 'rack').find(e => fr(e) >= 0); const sw = e?.devs.find(d => info(d.item).kind === 'switch'), pd = e?.devs.find(d => info(d.item).kind === 'pdu'); if (sw && pd) { G.rebuild(); G.give('srv1|cpu1|ram1'); const d = G.mount(e, 'srv1|cpu1|ram1', fr(e)); if (d) { d.mit = 1; for (const q of [pd, sw]) { const z = G.zipNext(q); if (z) G.addCable(z.a, z.b, z.pts, 0); } } } }
    const S = misch([...G.dev.values()].filter(x => isServer(x.d) && !x.d.mit), r), P = misch([...G.dev.values()].filter(x => info(x.d.item).kind === 'pdu'), r); let n = 0, i = 0; const was = {}, ab = (a, v) => { was[a] = (was[a] || 0) + v; n += v; };
    for (let j = 0; j < (T.short || 0) && i < S.length; j++) { S[i++].d.fault = 'short'; ab('short', 1); } for (let j = 0; j < (T.hack || 0) && i < S.length; j++) { S[i++].d.hack = 1; ab('hack', 1); }
    for (const e of s.ents.filter(e => e.kind === 'rack').slice(0, T.glow || 0)) { e.glow = true; e.temp = 88; ab('glow', 1); } for (let j = 0; j < (T.trip || 0); j++) { if (P[j]) { P[j].d.trip = true; ab('trip', 1); } }
    const inv = {}; for (let j = 0; j < (T.teil || 0) && i < S.length; j++) { const d = S[i++].d, p = r() < .5 ? 'ram' : 'cpu'; inv[d.parts[p]] = (inv[d.parts[p]] || 0) + 1; delete d.parts[p]; ab('teil', 1); }
    if (T.chil) { const c = s.cables.find(c => s.ents.some(e => e.kind === 'chiller' && c.b === e.id + ':in')); if (c) { c.los = 1; ab('los', 1); } } const C = misch(s.cables.filter(c => c.b.split(':')[1] !== 'in' && !G.dev.get(+c.b.split(':')[0])?.d.mit), r); for (let j = 0; j < (T.kabel || 0); j++) { const c = C.pop(); s.cables = s.cables.filter(q => q !== c); ab('kabel', 1); } for (const c of C.slice(0, T.los || 0)) { c.los = 1; ab('los', 1); }
    for (let j = 0, v = 0; j < 90 && v < (T.muell || 0); j++) { const x = 1 + Math.floor(r() * (F.w - 2)), z = 3 + Math.floor(r() * (F.d - 4)); if (G.cells.has(x + ',' + z) || s.mess.some(m => m.cx === x && m.cz === z)) continue; s.mess.push({ id: 'f' + v, cx: x, cz: z, t: [0, 2, 4][v % 3], a: r() * 6.3, v: 0 }); v++; ab('muell', 1); }
    return { s, n, was, inv, wer: H ? W : -1 };
  },
  einFahr(id) {
    const E = this.einInit(), o = E.L.find(q => q.id === +id); if (!o || this.einWhy()) return false; const h = this.s, rate = this.income, B = this.fremdBau(o.k, h.level >= EINSATZ.lv && E.n > 1 ? 1 : 0, o.st), n = {}; for (const k in h) if (!DA.has(k)) n[k] = h[k]; for (const k of DA) if (B.s[k] !== undefined && k !== 'fremd') n[k] = B.s[k];
    Object.assign(n, { fremd: { k: o.k, st: o.st || 0, id: o.id, t: 0, n: B.n, was: B.was, soll: EINSATZ.soll + EINSATZ.je * B.n, wer: B.wer, rate, max: B.s.nextId }, heim: h, jobs: [], offers: [], offerT: 1e9, nextEvent: 1e9, tix: { L: [], t: 1e9, was: [] }, ghostT: 1e9, courT: 1e9, chatAt: 1e9, stormT: 1e9, light: { ...h.light, a: FREMD[o.k].pal[0], b: FREMD[o.k].pal[1], fx: 'still' } }); for (const k in B.inv) n.inv[k] = (n.inv[k] || 0) + B.inv[k];
    this.s = n; this.lautC = this.rauC = null; this.rebuild(); this.update(0); this.emit('einsatz', { st: 'da', k: o.k, n: B.n, wer: B.wer }); this.emit('room', { from: h.room, to: h.room, fremd: o.k }); return true;
  },
  // Alles auf einmal heil, für das Testmenü und die Testrechnung
  einHeil() {
    const s = this.s; if (!s.fremd) return false; for (const { d } of this.dev.values()) { delete d.fault; delete d.hack; d.trip = false; if (isServer(d)) { d.parts.cpu ||= 'cpu1'; d.parts.ram ||= 'ram1'; } } for (const e of s.ents) { if (e.glow) { e.glow = false; e.temp = 30; } e.trip = false; } for (const c of s.cables) delete c.los; s.mess = []; this.rebuild();
    for (const { d, e } of [...this.dev.values()]) if (isServer(d)) for (const [p, k] of [['p', 'pdu'], ['n', 'switch']]) if (!this.used.has(d.id + ':' + p)) { const q = e.devs.find(x => info(x.item).kind === k), z = q && this.zipNext(q); if (z) this.addCable(z.a, z.b, z.pts, 0); } this.rebuild(); this.update(0); this.emit('cables'); return true;
  },
  // Gehört das denen? Dann wird es nur repariert, nicht mitgenommen
  fremdes(x) { return !!(this.s.fremd && x && x.id < this.s.fremd.max); },
  // Was noch offen ist: [Text, offen, gesamt]
  einListe() {
    const s = this.s, F = s.fremd; if (!F) return []; const D = [...this.dev.values()].map(x => x.d), z = f => D.filter(f).length, S = D.filter(d => isServer(d) && !d.mit); const L = [['Racks abkühlen', s.ents.filter(e => e.glow).length, F.was.glow], ['Sicherungen einschalten', z(d => d.trip) + s.ents.filter(e => e.trip).length, F.was.trip], ['Kurzschlüsse beheben', z(d => d.fault && !d.mit), F.was.short], ['Viren entfernen', z(d => d.hack), F.was.hack], ['Stecker festdrücken', s.cables.filter(c => c.los).length, F.was.los], ['Kabel neu ziehen', S.reduce((a, d) => a + !this.used.has(d.id + ':p') + !this.used.has(d.id + ':n'), 0), F.was.kabel], ['Teile einsetzen', S.reduce((a, d) => a + !d.parts.cpu + !d.parts.ram, 0), F.was.teil], ['Schrott wegräumen', s.mess.length, F.was.muell]].filter(q => q[2] || q[1]);
    return L.map(([t, a, b]) => [t, a, Math.max(a, b || 0)]);
  },
  einRang(t = this.s.fremd.t) { const q = t / this.s.fremd.soll; return q < .85 ? 'S' : q < 1.25 ? 'A' : q < 2 ? 'B' : 'C'; },
  einLohn(rank) { return Math.round(this.lohn(2.6 + .22 * this.s.fremd.n) * { S: 1.3, A: 1.1, B: .95, C: .85 }[rank] * (1 + .1 * (this.s.fremd.st || 0))); },
  einTick(dt) {
    const s = this.s, F = s.fremd; if (F) { const v = F.rate * dt; s.credits += v; s.runEarned = (s.runEarned || 0) + v; if (F.fertig) return; F.t += dt; if ((F.p = (F.p || 0) - dt) > 0) return; F.p = .4; const M = [...this.dev.values()].find(x => x.d.mit); if (M && !F.raus && !(this.used.has(M.d.id + ':n') && this.used.has(M.d.id + ':p'))) { F.raus = 1; this.emit('einsatz', { st: 'mit' }); } if (!this.busy && this.einListe().every(q => !q[1]) && [...this.dev.values()].every(x => !isServer(x.d) || x.d.mit || x.d.on)) { F.fertig = 1; this.emit('einsatz', { st: 'fertig', rank: this.einRang(), mit: !!M && !F.raus }); } return; }
    if (!this.einOpen() || this.busy) return; const E = this.einInit(); if (E.L.length < EINSATZ.max && (E.t -= dt) <= 0) { E.t = EINSATZ.pause[0] + this.rnd() * (EINSATZ.pause[1] - EINSATZ.pause[0]); this.einNeu(); }
  },
  // Heimfahrt. Abbrechen kostet nichts, der Notruf bleibt dann stehen
  einHeim() {
    const n = this.s, F = n.fremd, h = n.heim; if (!F) return false; if (F.st && !F.fertig) h.ein.L = h.ein.L.filter(o => o.id !== F.id); const ok = !!F.fertig, rank = ok ? this.einRang() : ''; let v = 0; for (const k in n) if (!DA.has(k)) h[k] = n[k]; delete h.fremd; delete h.heim; const lohn = ok ? this.einLohn(rank) : 0; this.s = h; this.lautC = this.rauC = null; this.rebuild(); this.update(0);
    const q = { st: 'heim', ok, rank, k: F.k }; if (ok) { const E = this.einInit(); v = lohn; E.L = E.L.filter(o => o.id !== F.id); E.was = [F.k, ...E.was.filter(k => k !== F.k)].slice(0, 4); E.n++; if (F.st > (E.hoch || 0)) q.hoch = E.hoch = F.st; this.s.stats.einsatz = (this.s.stats.einsatz || 0) + 1; if (F.raus) { v = Math.round(v * 1.5); q.raus = 1; } this.earn(v, 'job'); this.tat('fix', 3, 'einsatz:' + F.k); if (rank === 'S') this.sRank(); if (E.n === 1) this.merk('Der erste Notfalleinsatz'); else this.merkNeu('Einsatz: ' + FREMD[F.k].name); if (F.wer >= 0) { const w = HAND[F.wer].n; if (!E.H[w]) { E.H[w] = 1; this.merkNeu('Handschrift: ' + w); } } if (this.distOn('wache')) this.trustAdd('wache', .5); q.v = v; }
    this.emit('einsatz', q); this.emit('room', { from: h.room, to: h.room, fremd: F.k }); return q;
  },
};

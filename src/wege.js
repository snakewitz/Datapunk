// Altes Stellwerk: Was, wenn etwas ausfällt? Die Bahn rüttelt lose Stecker heraus. Mit einem zweiten Netzteil hat ein Server zwei getrennte Wege für Strom und Netz.
// Darauf bauen Garantieverträge, die Außenstellen an deinen alten Orten, Wartung ohne Ausfall und am Ende der Steckertest. Alles hier rechnet nur, zu sehen ist es in stellwerk.js.
import { ITEMS } from './data.js';
export const STELL = 4;
export const BEBEN = { takt: [230, 150], vor: 16, max: 3, p: .5 }; // Sekunden zwischen zwei Zügen (Grundwert und Spanne), so lange vorher hört man ihn, höchstens so viele Stecker, Wahrscheinlichkeit je losem Kabel
export const STUFEN = [{ n: 'Selten', aus: 90, v: 1, s: 'Darf zusammen 90 Sekunden ausfallen' }, { n: 'Fast nie', aus: 25, v: 1.7, s: 'Darf zusammen 25 Sekunden ausfallen' }, { n: 'Nie', aus: 4, v: 2.6, s: 'Darf praktisch gar nicht ausfallen' }];
export const GAR = { t: 480, ab: 13, res: 45, max: 3, v: ['klinik', 'bahn', 'film', 'spiel', 'hafen'] }; // Laufzeit, ab Level, so lange trägt der zweite Weg eine Störung, so viele Verträge zugleich
export const AUFG = { // Was eine Außenstelle übernehmen kann. Jede Aufgabe gibt es einmal
  puffer: { n: 'Notreserve', s: 'Fällt Strom oder Netz ganz aus, hält sie deine Server mit zwei Wegen noch 40 Sekunden am Leben.' },
  rechnen: { n: 'Rechnet mit', s: 'Der Server dort verdient die Hälfte von dem, was er hier verdienen würde.' },
  werk: { n: 'Werkstatt', s: 'Alle zwölf Minuten kommt ein geprüftes Ersatzteil durch die Lieferklappe.' },
  platz: { n: 'Ausweichplatz', s: 'Übernimmt einen Server, solange du ihn wartest. Kein Kunde merkt etwas.' },
};
export const PUFFER = 40, WART = { t: 120, ab: 14 }, WERK = 720, TEST = { trust: 2, srv: 6, t: 480, luft: 5, aus: 45 }, GEIST = { t: 3600, srv: 8 };
export const GROSS = { ab: 15, takt: [1300, 900], t: 300 }; // Große Ausfälle: ab Level, Sekunden dazwischen, so lange wartet das Stellpult auf dich
const nah = 4, H = 5, hk = (x, y, z) => (Math.floor(x / H) * 1024 + Math.floor(y / H)) * 1024 + Math.floor(z / H);
export const WEGE = { // s.bahn = { t: bis zum nächsten Zug, n, rein: Sekunden mit sauberen Wegen, halt }, s.gar = { L: laufende Verträge, gut, pech, hoch }, s.aus = { Ort: { k: Server, a: Aufgabe } }
  stellOpen() { return this.homeInit().own >= STELL; },
  bahnInit() { return this.s.bahn ||= { t: 150, n: 0, rein: 0 }; },
  garInit() { return this.s.gar ||= { L: [], gut: 0, pech: 0, hoch: 0 }; },
  // ---------- Erschütterung ----------
  // Geführt liegt ein Kabel, wenn mindestens ein Drittel seines Wegs im Kanal oder auf der Trasse steckt
  haelt(c) { const q = c.q, n = Math.max(1, q.len / .025); return q.stars > 1 && (q.chan + q.tray) / n >= .33; },
  lose() { return this.s.cables.filter(c => !c.los && !this.haelt(c)); },
  raus() { return this.s.cables.filter(c => c.los); },
  ruettel() { let n = 0; const L = this.lose().sort(() => this.rnd() - .5), G = []; for (const c of L) { if (n >= BEBEN.max) break; if (this.rnd() < BEBEN.p) { c.los = 1; G.push(c); n++; } } const on = () => [...this.dev.values()].filter(x => x.d.parts && x.d.on).length, vor = on(); if (n) this.update(0); const weg = vor - on(); if (weg > 0) this.s.stats.ausfall = (this.s.stats.ausfall || 0) + weg; this.emit('beben', { st: 'da', n, G, weg }); return n; },
  // Herausgerutscht heißt: Der Stecker sitzt noch in der Buchse, hat aber keinen Kontakt. Ein Druck, und er ist wieder drin
  drueck(c) { if (!c?.los) return false; delete c.los; this.s.stats.druck = (this.s.stats.druck || 0) + 1; this.tat('fix', .15, 'stecker'); this.update(0); this.emit('stecker', c); return true; },
  bahnTick(dt) {
    if (this.s.room !== STELL) return; const b = this.bahnInit(), o = b.t; b.t -= dt; if (o > BEBEN.vor && b.t <= BEBEN.vor) this.emit('beben', { st: 'vor' }); if (b.t > 0) return; b.n++; b.t = BEBEN.takt[0] + this.rnd() * BEBEN.takt[1]; this.ruettel();
  },
  // ---------- Zwei Wege ----------
  hatZwei(d) { return !!d.parts?.zw; },
  kabelAn(key) { const c = this.used.get(key); return c && !c.los ? c : null; },
  // Gehört dieses Kabel zum zweiten Weg? Am Server sagt es die Buchse. Die Zuleitung einer zweiten Leiste oder eines zweiten Switches erkennt man an der ersten im selben Rack
  zweitweg(kA, kB) { for (const k of [kA, kB]) { const [u, p] = k.split(':'); if (p === 'q' || p === 'm') return true; if (p !== 'in') continue; const x = this.dev.get(+u), kind = x && ITEMS[x.d.item]?.kind; if (kind === 'pdu' || kind === 'switch') return x.e.devs.some(o => o !== x.d && ITEMS[o.item]?.kind === kind && this.used.has(o.id + ':in')); } return false; },
  // Laufen zwei Kabel dicht nebeneinander, reicht eine Ursache für beide. Nah an den Buchsen zählt nicht
  gemeinsam(a, b) {
    const A = this.expand(a.pts).v, B = this.expand(b.pts).v, M = new Map(); for (const p of B) { const k = hk(...p); let l = M.get(k); if (!l) M.set(k, l = []); l.push(p); } let n = 0; const e0 = A[0], e1 = A.at(-1), f = (p, q) => Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]), Math.abs(p[2] - q[2]));
    for (const p of A) { if (f(p, e0) < 12 || f(p, e1) < 12) continue; let t = false; for (let x = -1; x < 2 && !t; x++) for (let y = -1; y < 2 && !t; y++) for (let z = -1; z < 2 && !t; z++) { const l = M.get(hk(p[0] + x * H, p[1] + y * H, p[2] + z * H)); if (l) for (const q of l) if (f(p, q) <= nah) { t = true; break; } } if (t) n++; } return n;
  },
  // null: zwei saubere Wege. Sonst, was noch fehlt. Gemerkt, bis sich an den Kabeln etwas ändert
  wegWhy(d) {
    if (!this.hatZwei(d)) return 'Zweites Netzteil fehlt'; const M = this.wegC ||= new Map(); if (M.has(d.id)) return M.get(d.id); const r = this.wegPruef(d); M.set(d.id, r); return r;
  },
  wegPruef(d) {
    const u = k => this.used.get(d.id + ':' + k), von = c => c.a.split(':')[0], gen = x => { const D = this.dev.get(+x); return D ? D.d.gen : +x; }, paar = (a, b, was, kopf) => { const p = u(a), q = u(b); if (!p && !q) return `${was} fehlt`; if (!p || !q) return `Zweites ${was}kabel fehlt`; const A = von(p), B = von(q), zu = A === B && A !== 'UPL' ? `Beide ${was}kabel hängen an ${kopf}` : was === 'Strom' && gen(A) === gen(B) ? 'Beide Stromwege enden an derselben Quelle' : this.gemeinsam(p, q) > 14 ? `Beide ${was}kabel laufen durch denselben Kanal` : null; return zu; };
    return paar('p', 'q', 'Strom', 'derselben Stelle') || paar('n', 'm', 'Netz', 'demselben Switch');
  },
  sauber(d) { return !this.wegWhy(d); },
  zweiL() { return [...this.dev.values()].map(x => x.d).filter(d => d.parts && this.sauber(d)); },
  // ---------- Garantieverträge ----------
  garOpen() { return this.stellOpen() && this.s.level >= GAR.ab; },
  garFrei() { const b = new Set(this.garInit().L.flatMap(c => c.ids)); return this.zweiL().filter(d => d.on && !b.has(d.id)); },
  garViertel() { const a = new Set(this.garInit().L.map(c => c.v)); return GAR.v.filter(v => this.distOn(v) && !a.has(v)); },
  garN() { return Math.min(8, 2 + this.garInit().gut); },
  // Was eine Laufzeit wert ist: der Anteil dieser Server an deinem Einkommen, mal der Zusage
  garGeld(ids, st) { let a = 0, n = 0; for (const { d } of this.dev.values()) { const r = d.parts ? this.serverRate(d) : 0; a += r; if (ids.includes(d.id)) n += r; } return Math.round(Math.max(this.lohn(.3), this.lohn(GAR.t / 60) * .3 * (a ? n / a : 0)) * STUFEN[st].v); },
  garProbe(st) { return this.garGeld(this.garFrei().slice(0, this.garN()).map(d => d.id), st); },
  garWhy(v) { const q = this.garInit(); if (q.L.length >= GAR.max) return `Mehr als ${GAR.max} Verträge gehen nicht`; const f = this.garFrei().length; if (!f) return 'Erst ein Server mit zwei sauberen Wegen'; return this.garViertel().includes(v) ? null : 'Das Viertel ist noch nicht am Netz'; },
  garAn(v, st) { if (this.garWhy(v) || !STUFEN[st]) return false; const q = this.garInit(), ids = this.garFrei().slice(0, this.garN()).map(d => d.id), pay = this.garGeld(ids, st), c = { id: this.id(), v, st, ids, t: GAR.t, aus: 0, pay }; q.L.push(c); this.emit('garantie', { st: 'an', c }); return c; },
  garTick(dt) {
    const q = this.s.gar; if (!q?.L.length) return; for (const c of [...q.L]) { const S = STUFEN[c.st]; let weg = null; for (const id of c.ids) { const x = this.dev.get(id); if (!x || !x.d.on && !(x.d.wart > 0)) { weg = x?.d || 1; break; } }
      if (weg) { if (!c.ruft) { c.ruft = 1; this.emit('garantie', { st: 'weg', c, d: weg }); } c.aus += dt; if (c.aus > S.aus) { q.L = q.L.filter(x => x !== c); q.pech++; this.emit('garantie', { st: 'aus', c }); continue; } } else c.ruft = 0;
      if ((c.t -= dt) > 0) continue; q.gut++; if (c.st) q.hoch++; this.earn(c.pay, 'garantie'); this.tat('job', [.4, .7, 1.1][c.st], 'gar:' + c.st); this.trustAdd(c.v, [.16, .3, .5][c.st]); this.merkNeu('Garantie: ' + S.n); const v = c.pay; c.t = GAR.t; c.aus = 0; c.pay = this.garGeld(c.ids, c.st); this.emit('garantie', { st: 'gut', c, v, n: q.gut }); }
  },
  garEnde(id) { const q = this.garInit(), n = q.L.length; q.L = q.L.filter(c => c.id !== id); if (q.L.length === n) return false; this.emit('garantie', { st: 'ende' }); return true; },
  // ---------- Außenstellen ----------
  ausOpen() { return this.stellOpen() && !!this.s.stats.ausfall; },
  ausL() { return this.s.aus ||= {}; },
  ausA(a) { return Object.values(this.s.aus || {}).find(x => x.a === a) || null; },
  // Läuft die Aufgabe gerade wirklich? Bei einem großen Ausfall steht der Standort still
  ausGeht(a) { const s = this.s; for (const i in s.aus || {}) if (s.aus[i].a === a) return s.gross?.i === +i ? null : s.aus[i]; return null; },
  ausAn(i, k, a) { if (!this.ausOpen() || i >= STELL || this.ausL()[i] || !AUFG[a] || this.ausA(a) || !/\|cpu/.test(k) || !/\|ram/.test(k) || !this.take(k)) return false; this.s.aus[i] = { k, a }; if (a === 'werk') this.s.werkT = WERK; this.s.puf = PUFFER; this.tat('bau', 1, 'aussen:' + i); this.merk('Außenstelle ' + (i + 1)); this.emit('aussen', { st: 'an', i, a }); return true; },
  ausWeg(i) { const x = this.s.aus?.[i]; if (!x) return false; delete this.s.aus[i]; this.give(x.k); this.emit('aussen', { st: 'weg', i }); return true; },
  ausRate() { const x = this.ausGeht('rechnen'); if (!x) return 0; const p = {}; for (const k of x.k.split('|').slice(1)) if (ITEMS[k]?.part) p[ITEMS[k].part] = k; const r = this.serverRate({ item: x.k.split('|')[0], parts: p }), a = [...this.dev.values()].reduce((a, x) => a + (x.d.parts ? this.serverRate(x.d) : 0), 0); return this.minute / 60 * .5 * Math.min(.2, r / Math.max(r * 5, a)); }, // je Sekunde
  // Der Puffer springt nur ein, wenn wirklich beide Wege tot sind, und füllt sich langsam wieder
  pufferTick(dt) { const s = this.s; if (!this.ausGeht('puffer')) return; s.puf ??= PUFFER; if (this.pufAn) s.puf = Math.max(0, s.puf - dt); else s.puf = Math.min(PUFFER, s.puf + dt * .25); },
  werkTick(dt) { const s = this.s; if (!this.ausGeht('werk')) return; if ((s.werkT = (s.werkT ?? WERK) - dt) > 0) return; s.werkT = WERK; const t = Math.min(11, Math.max(1, this.ort + (this.rnd() < .3 ? 1 : 0))), k = ['cpu', 'ram', 'gpu'][Math.floor(this.rnd() * 3)] + t; this.give(ITEMS[k] ? k : 'cpu' + t, 1, 'Werkstatt'); this.emit('aussen', { st: 'teil', k }); },
  // ---------- Große Ausfälle ----------
  // Ein ganzer Standort ist weg. Du verteilst seine Dienste am Stellpult. Wer nicht mag, lässt es: Dann kommt er nach fünf Minuten von selbst wieder
  grossTick(dt) {
    const s = this.s, O = Object.keys(s.aus || {}); if (s.level < GROSS.ab || !O.length) return; const q = s.gross ||= { t: 420, n: 0, i: null }; if (q.i != null) { if (!s.aus[q.i] || (q.z -= dt) <= 0) { q.i = null; this.emit('gross', { st: 'auto' }); } return; }
    if ((q.t -= dt) > 0 || s.test || s.probe || s.flut?.nacht || s.abend?.turn || s.film?.prem) return; this.grossDa(+O[Math.floor(this.rnd() * O.length)]);
  },
  grossDa(i) { const q = this.s.gross ||= { n: 0 }; if (!this.s.aus?.[i]) return false; q.i = i; q.z = GROSS.t; q.t = GROSS.takt[0] + this.rnd() * GROSS.takt[1]; this.emit('gross', { st: 'da', i }); return true; },
  grossLohn(q = 1) { return Math.round(this.lohn(1.4) * (.35 + .65 * q * q)); },
  grossEnde(rank, quote) { const q = this.s.gross; if (q?.i == null) return 0; const i = q.i, v = this.grossLohn(quote); q.i = null; q.n++; if (rank === 'S') q.s = (q.s || 0) + 1; this.s.stats.gross = (this.s.stats.gross || 0) + 1; this.earn(v, 'aussen'); this.tat('fix', { S: 2, A: 1.5, B: 1, C: .6 }[rank], 'gross'); if (quote > .8) for (const k of ['klinik', 'bahn']) if (this.distOn(k)) this.trustAdd(k, .15); this.merkNeu('Großer Ausfall'); this.emit('gross', { st: 'gut', i, v, rank }); return v; },
  // ---------- Wartung ----------
  wartWhy(d) { if (!this.stellOpen() || this.s.level < WART.ab) return `Ab Level ${WART.ab}`; if (!this.ausGeht('platz')) return 'Dafür braucht es eine Außenstelle als Ausweichplatz'; if ([...this.dev.values()].some(x => x.d.wart > 0)) return 'Ein Server nach dem anderen'; return d.on ? null : 'Der Server läuft gerade nicht'; },
  wartAn(d) { if (this.wartWhy(d)) return false; d.wart = WART.t; d.wr = this.serverRate(d); this.emit('wartung', { st: 'an', d }); return true; },
  wartAus(d) { if (!(d.wart > 0)) return false; const auf = this.serverRate(d) > (d.wr || 0) * 1.02, ok = d.pow && d.net; d.wart = 0; if (ok) { this.s.stats.wart = (this.s.stats.wart || 0) + 1; this.tat('teil', auf ? 1.5 : .5, 'wartung'); } this.update(0); this.emit('wartung', { st: 'aus', d, auf, ok }); return true; },
  // ---------- Meisterstück: der Steckertest ----------
  // Fällt eine Quelle aus, müssen die anderen alles tragen. Welche Quelle wäre zu klein?
  reserve() {
    const Q = (this.gens || []).filter(e => e.load > 0), L = new Map(Q.map(e => [e.id, { e, x: 0 }])); for (const g of Q) { const add = new Map(); for (const { d } of this.dev.values()) { if (!d.parts?.cpu || !this.hatZwei(d) || d.qg !== g.id || !d.rg || d.rg === g.id) continue; add.set(d.rg, (add.get(d.rg) || 0) + this.serverWatt(d)); } for (const [id, w] of add) { const r = this.ent.get(id); if (r && r.load + w > ITEMS[r.item].cap) return `Fällt ${ITEMS[g.item].name} aus, ist ${ITEMS[r.item].name} überlastet`; } } return L.size < 2 ? 'Nur eine Stromquelle in Betrieb' : null;
  },
  testWhy() { const s = this.s; if (s.room !== STELL) return 'Das geht nur im Stellwerk'; if (s.test) return 'Läuft schon'; if (s.probe || s.flut?.nacht || s.abend?.turn || s.film?.prem) return 'Gerade läuft etwas anderes'; for (const [v, n] of [['klinik', 'im Klinikviertel'], ['bahn', 'bei der Magnetbahn']]) if (this.trust(v) < TEST.trust) return this.distOn(v) ? `Vertrauen ${this.trust(v)} von ${TEST.trust} ${n}` : v === 'klinik' ? 'Das Klinikviertel ist noch nicht am Netz' : 'Die Magnetbahn ist noch nicht am Netz'; const n = this.zweiL().filter(d => d.on).length; if (n < TEST.srv) return `${n} von ${TEST.srv} Servern mit zwei sauberen Wegen`; if (this.raus().length) return 'Ein Stecker sitzt nicht richtig'; return this.reserve(); },
  testLohn() { return Math.round(this.lohn(this.s.m.stecker ? 3 : 8)); },
  testStart() { if (this.testWhy()) return false; const A = [50, 190, 330].map(t => t + this.rnd() * 90); this.s.test = { t: 0, A, ids: this.zweiL().filter(d => d.on).map(d => d.id), luft: TEST.luft + 5 * Math.min(5, this.s.stats.testFehl || 0), zog: [] }; this.emit('test', { st: 'an' }); return true; },
  // Jemand zieht irgendwo: eine Stromquelle, eine Leiste oder einen Switch. Immer etwas anderes, immer etwas, an dem wirklich etwas hängt
  zieh(sorte) { const L = [...(this.gens || []).filter(e => e.on && e.load > 0).map(e => ({ o: e, a: 'gen', n: ITEMS[e.item].name })), ...[...this.dev.values()].filter(x => ['pdu', 'switch'].includes(ITEMS[x.d.item.split('|')[0]].kind) && x.d.on && x.d.load > 0).map(x => ({ o: x.d, a: ITEMS[x.d.item].kind, n: ITEMS[x.d.item].name }))].filter(x => !sorte || x.a === sorte), z = this.s.test?.zog || [], F = L.filter(x => !z.includes(x.a)), q = (F.length ? F : L)[Math.floor(this.rnd() * (F.length || L.length))]; if (!q) return null; q.o.aus = TEST.aus; if (this.s.test) this.s.test.zog.push(q.a); this.update(0); this.emit('gezogen', q); return q; },
  testTick(dt) {
    const T = this.s.test; if (!T) return; if (this.s.room !== STELL) return this.testAus('Du bist ausgezogen.'); T.t += dt; if (T.A.length && T.t >= T.A[0]) { T.A.shift(); this.zieh(); }
    const weg = T.ids.find(id => !this.dev.get(id)?.d.on); if (weg) { T.luft -= dt; if (T.luft <= 0) return this.testAus('Ein Server hatte keinen zweiten Weg mehr.'); } if (T.t < TEST.t) return; const s = this.s, first = !s.m.stecker, v = this.testLohn(); delete s.test; s.m.stecker = { t: Math.round(s.stats.time) }; this.earn(v, 'extra'); if (first) { this.tat('meister', 1, 'm:stecker'); this.merk('Meisterstück: Der Steckertest'); this.give('crate', 3, 'Steckertest'); } this.emit('test', { st: 'gut', v, first });
  },
  testAus(why) { delete this.s.test; this.s.stats.testFehl = (this.s.stats.testFehl || 0) + 1; this.emit('test', { st: 'aus', why }); },
  // ---------- Der Zug ohne Fahrplan ----------
  geistTick(dt) { const b = this.bahnInit(); if (b.halt || this.s.room !== STELL) return; const L = [...this.dev.values()].map(x => x.d).filter(d => d.parts && d.on); if (L.length < GEIST.srv || L.some(d => !this.sauber(d))) return; if ((b.rein += dt) < GEIST.t) return; b.halt = 1; this.emit('geisterzug', { st: 'da' }); },
  geistHol() { const b = this.bahnInit(); if (b.halt !== 1) return null; b.halt = 2; const r = this.geistGabe(); this.emit('geisterzug', { st: 'hol', r }); return r; },
  geistGabe() { this.s.nachtzug = 1; this.merk('Der Zug ohne Fahrplan'); this.give('crate', 2, 'Der Zug'); return 'nachtzug'; },
  // ---------- Zusammen ----------
  wegeTick(dt) { if (!this.stellOpen()) return; if (this.ausV) this.earn(this.ausV * dt, 'aussen'); for (const e of this.s.ents) { if (e.aus > 0) e.aus -= dt; if (e.devs) for (const d of e.devs) { if (d.aus > 0) d.aus -= dt; if (d.wart > 0 && (d.wart -= dt) <= 0) { d.wart = .001; this.wartAus(d); } } } this.bahnTick(dt); this.garTick(dt); this.pufferTick(dt); this.werkTick(dt); this.testTick(dt); this.geistTick(dt); this.grossTick(dt); },
};

// Das Hotel: Nachtruhe mit echter Lautstärke, Untermieter mit eigenen Geräten und Eigenheiten, und eine Nacht, in der alles passt.
// Niemand verliert hier etwas: Eine laute Nacht bringt kein Trinkgeld, ein unzufriedener Mieter zahlt weniger.
import { ITEMS, CLIENTS, CELL, RACK_U, RACK_H } from './data.js';
export const HOTEL = 6, KAPSELN = 6;
export const NACHT = { an: 25, t: 150, max: 30, ruh: 12, wand: 10 }; // Ankündigung und Länge in Sekunden, erlaubte Dezibel in der Kapsel, so viele laute Sekunden überhören die Gäste, Dämpfung der Wand
export const HAUBE = { db: 12, luft: .8 }, DROSSEL = { db: 8, r: .6 }; // Dämmhaube: leiser, aber weniger Luft. Nachtbetrieb: leiser, aber weniger Leistung
const QUELLE = { g_hand: 50, g_fuel: 79, g_kanal: 52, g_oil: 68, g_burn: 71, g_rain: 54, g_geo: 47, g_h2: 44, g_bolt: 58, g_mast: 61, g_tide: 52, g_fus: 57, g_anti: 53, g_star: 60, g_akku: 41, g_salz: 46, g_null: 30 };
// db: so laut ist ein Gerät von ihnen, w: Hitze und Strom gegenüber dem Üblichen, mag: Eigenheiten der Reihe nach, feind: Mit denen geht es nicht
export const MIETER = {
  'Kurogane Heavy': { db: 52, w: 1.5, mag: ['allein', 'kalt'], feind: 'Ghostline', s: 'Schwere Maschinen, schwere Schritte. Will Platz um sich.' },
  'Neon Lotus': { db: 43, w: 1, mag: ['gesellig', 'fenster'], feind: 'Vanta & Söhne', s: 'Redet gern, am liebsten mit den Nachbarn.' },
  'Helix Mutual': { db: 40, w: .8, mag: ['ordnung', 'ruhig'], feind: 'Hafenbande 9', s: 'Versichert alles, auch gegen Unordnung.' },
  Ghostline: { db: 36, w: .7, mag: ['dunkel', 'ruhig'], feind: 'Kurogane Heavy', s: 'Kommt nachts und mag es, wenn niemand hinsieht.' },
  'Vanta & Söhne': { db: 41, w: 1.1, mag: ['kalt', 'allein'], feind: 'Neon Lotus', s: 'Seit vier Generationen schlecht gelaunt.' },
  'Sankt Chrom Klinik': { db: 39, w: .9, mag: ['ruhig', 'kalt'], feind: 'Hafenbande 9', s: 'Hier schlafen Patienten. Bitte leise.' },
  'Hafenbande 9': { db: 50, w: 1.2, mag: ['fenster', 'gesellig'], feind: 'Helix Mutual', s: 'Laut, herzlich und immer am Fenster.' },
  'Orbital Nord': { db: 42, w: 1, mag: ['fenster', 'ordnung'], feind: null, s: 'Schaut die ganze Nacht nach oben.' },
};
const mitte = e => e.rot % 2 ? [e.cx + .5, e.cz + 1] : [e.cx + 1, e.cz + .5], weit = (a, b) => { const [x, z] = mitte(a), [u, v] = mitte(b); return Math.hypot(x - u, z - v) * .6; };
export const MAG = {
  kalt: { t: 'Höchstens 42 °C', ok: (g, e) => e.temp <= 42, n: (g, e) => `${Math.round(e.temp)} °C` },
  ruhig: { t: 'Höchstens 50 dB von nebenan', ok: (g, e) => g.beiRack(e) <= 50, n: (g, e) => `${Math.round(g.beiRack(e))} dB` },
  allein: { t: 'Zwei Kacheln Platz bis zum nächsten Rack', ok: (g, e) => g.nachbar(e) >= 2.3, n: (g, e) => g.nachbar(e) > 50 ? 'frei' : 'zu eng' },
  gesellig: { t: 'Ein anderer Mieter gleich nebenan', ok: (g, e) => g.mieter().some(q => q !== e && weit(q, e) <= 2.5), n: () => 'niemand da' },
  fenster: { t: 'Ein Platz am Fenster', ok: (g, e) => e.cx <= 6, n: (g, e) => `${Math.round((e.cx + 1) * .6)} m entfernt` },
  dunkel: { t: 'Weit weg vom Fenster', ok: (g, e) => e.cx >= 14, n: (g, e) => `${Math.round((e.cx + 1) * .6)} m entfernt` },
  ordnung: { t: '88 % Ordnung im Rack', ok: (g, e) => g.rackOrder(e) >= 88, n: (g, e) => `${Math.floor(g.rackOrder(e))} %` },
};
export const VOLL = { n: 6, ruh: 18, t: 170 };
const summe = L => 10 * Math.log10(L.reduce((a, v) => a + 10 ** (v / 10), 1e-3));
export const HAUS = { // s.haus = { n: Sekunden Nacht, an: Ankündigung, Z: laute Sekunden je Zimmer, was: Vorfall, still: ruhige Nächte am Stück, gut, voll }
  hausOpen() { return this.homeInit().own >= HOTEL; },
  hausInit() { return this.s.haus ||= { n: 0, an: 0, Z: [], still: 0, gut: 0, tag: 0 }; },
  // ---------- Lautstärke ----------
  // Dezibel einer Quelle in einem Meter Abstand
  laut(e) {
    const it = ITEMS[e.item || e.kind] || {}, H = e.haube ? HAUBE.db : 0; let v = 0;
    if (e.kind === 'gen') { if (!e.on) return 0; v = (QUELLE[e.item] || 55) - 7 * (1 - Math.min(1, (e.load || 0) / Math.max(1, it.cap || 1))); }
    else if (e.kind === 'chiller') { if (!e.on) return 0; v = it.still ? 34 : 52 + 4 * Math.log10(Math.max(1, (it.cap || 1) / 5000)); }
    else if (e.devs) { const L = []; for (const d of e.devs) { if (!d.on) continue; const k = ITEMS[d.item]?.kind; if (d.parts) { const w = this.serverWatt(d); L.push(32 + 9 * Math.log10(Math.max(1, w / 250)) + 1.5 * this.ocLv(d)); } else if (k === 'miet') L.push(MIETER[e.ten?.c]?.db || 42); else if (k === 'cooler') L.push(37); else if (k === 'switch' || k === 'pdu') L.push(28); } if (!L.length) return 0; v = summe(L) - (this.nachtBetrieb(e) ? DROSSEL.db : 0) - Math.min(4, e.devs.filter(d => ITEMS[d.item]?.kind === 'duct').length * 2); }
    const w = this.s.haus?.was; if (w?.id === e.id && !w.ok) v = summe([v, w.db]); return Math.max(0, v - H);
  },
  nachtBetrieb(e) { return !!(e.leise && this.s.haus?.n > 0); },
  quellen() { if (this.lautC) return this.lautC; return this.lautC = this.s.ents.filter(e => e.cx != null && (e.devs || e.kind === 'gen' || e.kind === 'chiller')).map(e => ({ e, v: this.laut(e) })).filter(q => q.v > 0); },
  // Was von allen Quellen an einem Punkt ankommt (Kacheln)
  amOrt(x, z, ohne) { const L = []; for (const q of this.quellen()) { if (q.e === ohne) continue; const [a, b] = mitte(q.e), m = Math.max(1, Math.hypot(a - x, b - z) * .6); L.push(q.v - 20 * Math.log10(m)); } return L.length ? summe(L) : 0; },
  beiRack(e) { return this.amOrt(...mitte(e), e); },
  nachbar(e) { let m = 99; for (const q of this.s.ents) if (q !== e && q.kind === 'rack') m = Math.min(m, weit(q, e)); return m; },
  // Die Gäste schlafen in den sechs Kapseln hinter der Ostwand, drei unten und drei oben
  zimmer() { const { w, d } = this.room, Q = this.quellen(); return [0, 1, 2, 3, 4, 5].map(i => { const r = Math.floor(i / 3), z = d * .62 + (i % 3 - 1) * 2.67, L = Q.map(q => { const [a, b] = mitte(q.e); return q.v - 20 * Math.log10(Math.max(1, Math.hypot((w - a) * .6, (b - z) * .6, r * 1.22))); }), db = Math.max(0, (L.length ? summe(L) : 0) - NACHT.wand); return { i, x: w, z, db, ok: db <= NACHT.max, zeit: this.s.haus?.Z?.[i] || 0 }; }); },
  // Was am lautesten bei den Kapseln ankommt: { e, v: in einem Meter, an: an der Kapsel }
  lautListe() { const x = this.room.w, z = this.room.d * .62; return this.quellen().map(q => { const [a, b] = mitte(q.e); return { e: q.e, v: q.v, an: Math.max(0, q.v - 20 * Math.log10(Math.max(1, Math.hypot(a - x, b - z) * .6)) - NACHT.wand) }; }).sort((a, b) => b.an - a.an); },
  haubePreis() { return Math.round(this.lohn(1.2)); },
  haubeWhy(e) { if (!this.hausOpen()) return 'Das gibt es erst im Hotel'; if (!e || !(e.devs || e.kind === 'gen' || e.kind === 'chiller')) return 'Passt hier nicht'; return !e.haube && this.s.credits < this.haubePreis() ? 'Zu teuer' : null; },
  haubeAn(e) { if (this.haubeWhy(e)) return false; if (e.haube) { delete e.haube; } else { this.s.credits -= this.haubePreis(); e.haube = 1; this.tat('bau', .5, 'haube'); this.merkNeu('Dämmhaube'); } this.lautC = null; this.emit('haube', { e, an: !!e.haube }); return true; },
  leiseAn(e) { if (!this.hausOpen() || !e?.devs) return false; if (e.leise) delete e.leise; else e.leise = 1; this.lautC = null; this.emit('leise', { e, an: !!e.leise }); return true; },
  // Strom und Netz für die Geräte der Mieter. Liefert, was sie verbrauchen
  mietRun(d, e) { const q = this.src(d.id + ':p'), p = q ? this.dev.get(+q)?.d : null, gn = p ? this.ent.get(p.gen) : this.quelle(d.id + ':p'), n = this.src(d.id + ':n'), sw = n && n !== 'UPL' ? this.dev.get(+n)?.d : null, hn = sw ? null : this.netAn(d.id + ':n'); d.pow = p ? p.on : !!gn?.on; d.net = sw ? !!sw.on : !!hn; d.ap = d.id + ':p'; d.pr = 0; d.on = d.pow && d.net; if (!d.pow) return 0; const w = this.mietWatt(e) * (this.nachtBetrieb(e) ? DROSSEL.r : 1); e.heat += w; d.pr = w; if (gn) gn.load += w; if (p) p.load += w; return w; },
  // ---------- Die Nacht ----------
  nachtStart() { const h = this.hausInit(); Object.assign(h, { an: 0, n: h.voll ? VOLL.t : NACHT.t, Z: [0, 0, 0, 0, 0, 0], was: null, wt: h.voll ? 22 : h.tag > 1 && this.rnd() < .6 ? 30 + this.rnd() * 50 : 999, wn: 0 }); this.lautC = null; this.emit('nacht', { st: 'an', voll: h.voll }); },
  // Drei Dinge, die nachts Krach machen. Hingehen und klicken hilft
  vorfall() { const h = this.hausInit(), M = this.mieter(), R = this.s.ents.filter(e => e.kind === 'rack' && e.devs.length), L = []; if (M.length) L.push('feier'); if (R.length) L.push('klappern'); const B = this.s.ents.filter(e => (e.kind === 'gen' || e.kind === 'chiller') && e.on); if (B.length) L.push('pfeifen'); if (!L.length) return null; const k = L[(h.wn + (h.voll ? 0 : Math.floor(this.rnd() * 3))) % L.length], A = k === 'feier' ? M : k === 'klappern' ? R : B, e = A[Math.floor(this.rnd() * A.length)]; h.wn++; h.was = { k, id: e.id, db: 42, t: 0 }; this.lautC = null; this.emit('krach', { st: 'an', k, e }); return h.was; },
  pssst(e) { const w = this.s.haus?.was; if (!w || w.ok || w.id !== e?.id) return false; w.ok = 1; this.lautC = null; const v = Math.round(this.lohn(.12)); this.earn(v, 'fix'); this.tat('fix', .6, 'psst:' + w.k); this.emit('krach', { st: 'aus', k: w.k, e, v, t: w.t }); this.s.haus.was = null; return true; },
  hausTick(dt) {
    if (!this.hausOpen()) return; const s = this.s, h = this.hausInit(); this.lautC = null; if (this.mietZeit(dt), s.room !== HOTEL) { h.n = h.an = 0; h.was = null; delete h.voll; return; }
    const ph = s.abend?.ph; if (ph !== this.hphAlt) { if (this.hphAlt === 'abend' && ph === 'tag' && !(h.n > 0)) { h.an = NACHT.an; this.emit('nacht', { st: 'bald' }); } this.hphAlt = ph; }
    if (h.an > 0 && (h.an -= dt) <= 0) this.nachtStart(); if (!(h.n > 0)) return; h.n -= dt; const Z = this.zimmer(); for (const z of Z) if (!z.ok) { h.Z[z.i] += dt; if (h.Z[z.i] - dt < NACHT.ruh && h.Z[z.i] >= NACHT.ruh) this.emit('klopf', { z: z.i, db: z.db }); }
    if (h.was) { h.was.t += dt; h.was.db = Math.min(72, 42 + 2.5 * h.was.t); } else if ((h.wt -= dt) <= 0 && h.n > 25) { h.wt = h.voll ? 32 : 999; this.vorfall(); }
    if (h.voll) { const q = this.vollStand(); h.vt = (h.vt || 0) + (q.ok ? 0 : dt); if (h.vt > VOLL.ruh) return this.vollAus(false, q.why); } if (h.n <= 0) this.morgen();
  },
  morgen() {
    const s = this.s, h = s.haus, ruhig = h.Z.filter(z => z < NACHT.ruh).length, M = this.mieter(); h.n = 0; h.was = null; h.tag++; this.lautC = null; let v = 0; const tip = Math.round(this.lohn(.5) * ruhig / 6 * (ruhig === 6 ? 1.5 : 1)); v += this.mietZahl(); this.earn(tip, 'miete');
    if (ruhig === 6) { h.still++; h.gut++; s.stats.still = (s.stats.still || 0) + 1; if (h.gut === 1) this.merk('Die erste stille Nacht'); this.tat('job', 1, 'stille'); if (this.distOn('traum')) this.trustAdd('traum', .18); } else h.still = 0; if (this.distOn('traum')) this.trustAdd('traum', .05 * M.filter(e => e.ten.gut).length);
    this.emit('nacht', { st: 'ende', ruhig, tip, v, M: M.length, erst: h.tag === 1, still: h.still }); if (h.voll) this.vollAus(true);
  },
  // ---------- Untermieter ----------
  rentOpen() { return this.hausOpen() && (this.s.haus?.gut > 0 || this.rentRacks().length > 0); },
  tenLv(c) { return this.s.tenLv?.[c] || 1; },
  rentRacks() { return this.s.ents.filter(e => e.ten); },
  mieter() { return this.s.ents.filter(e => e.ten && !e.ten.leer); },
  seekers() { const L = new Set(this.mieter().map(e => e.ten.c)); return CLIENTS.filter(c => !L.has(c)); },
  // Frei ist ein Rack mit Stromleiste und Switch am Netz, in dem keiner deiner Server steckt
  rackWhy(e) { if (!e || e.kind !== 'rack') return 'Das ist kein Rack'; if (e.ten) return 'Schon vermietet'; if (e.devs.some(d => d.parts)) return 'Hier stecken noch deine Server'; const k = x => e.devs.some(d => ITEMS[d.item]?.kind === x && d.on); if (!k('pdu')) return 'Es fehlt eine Stromleiste mit Strom'; if (!k('switch')) return 'Es fehlt ein Switch am Netz'; if (this.slotMiet(e) < 0) return 'Kein Platz für ihre Geräte'; return null; },
  rentFree() { return this.s.ents.filter(e => e.kind === 'rack' && !this.rackWhy(e)); },
  slotMiet(e) { const u = ITEMS.miet.u, H = RACK_U - u; for (let y = 0; y <= H; y++) if (this.slotFree(e, y, u)) return y; return -1; },
  mietN(c) { const l = this.tenLv(c); return l < 3 ? 1 : l < 6 ? 2 : 3; },
  rentIn(c, e = this.rentFree()[0]) {
    if (!this.rentOpen() || !this.seekers().includes(c) || this.rackWhy(e)) return null; e.ten = { c, h: 0, ok: [], gut: 0 }; this.mietBau(e); const st = this.s.stats; st.tenants = (st.tenants || 0) + 1; if (st.tenants === 1) this.merkNeu('Untermieter'); this.tat('job', 1, 'einzug:' + c); this.rebuild(); this.rentCheck(e); this.emit('rent', { e }); return e;
  },
  // Die Mieter stellen ihre Geräte selbst hinein, verkabeln darfst du
  mietBau(e) { let n = 0; while (e.devs.filter(d => d.item === 'miet').length < this.mietN(e.ten.c)) { const y = this.slotMiet(e); if (y < 0) break; e.devs.push({ id: this.id(), item: 'miet', slot: y }); n++; } return n; },
  mietWatt(e) { return Math.round(450 * (1 + .55 * Math.max(0, this.s.level - 18)) * (MIETER[e.ten?.c]?.w || 1)); },
  rentOut(e) { if (!e?.ten || e.ten.leer) return 0; const c = e.ten.c; for (const d of e.devs.filter(d => d.item === 'miet')) this.s.cables = this.s.cables.filter(q => q.b.split(':')[0] !== String(d.id) || (this.s.credits += q.cost || 0, false)); e.devs = e.devs.filter(d => d.item !== 'miet'); delete e.ten; this.rebuild(); this.emit('auszug', { e, c }); return 1; },
  mag(c) { const q = MIETER[c]; return q.mag.slice(0, this.tenLv(c) < 2 ? 1 : 2); },
  // Alles, was einem Mieter gerade wichtig ist: [Text, erfüllt, Stand]
  wuensche(e) {
    const T = e.ten, D = e.devs.filter(d => d.item === 'miet'), an = D.filter(d => d.on).length, L = [[D.length > 1 ? `Alle ${D.length} Geräte laufen` : 'Sein Gerät läuft', an === D.length && an > 0, `${an} von ${D.length}`]]; for (const k of this.mag(T.c)) { const m = MAG[k], ok = m.ok(this, e); L.push([m.t, ok, ok ? '' : m.n(this, e)]); }
    const f = MIETER[T.c].feind, q = f && this.mieter().find(x => x.ten.c === f); if (q) { const m = weit(q, e); L.push([`Fünf Meter Abstand zu ${f}`, m >= 5, `${m.toFixed(1).replace('.', ',')} m`]); } if (this.gitterOpen()) { const n = this.fremd(e); L.push(['Kein fremdes Kabel läuft durch sein Abteil', !n, n === 1 ? 'eins kreuzt' : `${n} kreuzen`]); } return L;
  },
  rentCheck(e) { if (e.ten.leer) { e.ten.gut = 1; return; } const L = this.wuensche(e); e.ten.ok = L.map(q => q[1]); e.ten.gut = e.ten.ok.every(Boolean) ? 1 : 0; },
  rentShare(e) { return e.ten.leer ? 1 : e.ten.ok.length ? e.ten.ok.filter(Boolean).length / e.ten.ok.length : 0; },
  // Miete für einen Tag, also bis zum nächsten Morgen. Läuft nichts, kommt auch nichts
  miete(e) { const T = e.ten; if (T.leer) return Math.round(this.lohn(1.3)); return T.ok[0] ? Math.round(this.lohn(.8) * (.3 + .7 * this.rentShare(e)) * (1 + .09 * Math.min(12, this.tenLv(T.c) - 1)) * (1 + .04 * this.loyal(T.c)) * (1 + this.leg('rent'))) : 0; },
  mietZahl() { let v = 0; for (const e of this.rentRacks()) v += this.miete(e); if (v) { this.earn(v, 'miete'); this.s.stats.rents = (this.s.stats.rents || 0) + 1; } return v; },
  mietZeit(dt) { if ((this.mtT = (this.mtT || 0) - dt) > 0) return; const d = 1 - Math.min(0, this.mtT); this.mtT = 1; for (const e of this.mieter()) { this.rentCheck(e); const T = e.ten; if (T.gut && (T.h += d / (260 + 150 * this.tenLv(T.c))) >= 1) this.rentUp(e); } this.kernTest(); },
  rentUp(e) { const T = e.ten, l = this.tenLv(T.c) + 1, core = l % 2 ? 1 : 0, v = Math.round(this.lohn(1)); this.s.tenLv ||= {}; this.s.tenLv[T.c] = l; T.h = 0; this.s.rep[T.c] = (this.s.rep[T.c] || 0) + 1; const neu = this.mietBau(e); if (neu) this.rebuild(); this.rentCheck(e); this.earn(v, 'miete'); if (core) this.addCores(1); this.tat('job', 1, 'mieter:' + T.c); this.emit('tenant', { e, c: T.c, l, v, core, neu }); },
  // ---------- Gitter: fremde Kabel in einem Abteil ----------
  gitterOpen() { return this.hausOpen() && this.s.level >= 19 && this.mieter().length > 0; },
  fremd(e) { const [mx, mz] = mitte(e), q = e.rot % 2, X = [(mx - (q ? .5 : 1)) * CELL + 1, (mx + (q ? .5 : 1)) * CELL - 1], Z = [(mz - (q ? 1 : .5)) * CELL + 1, (mz + (q ? 1 : .5)) * CELL - 1], H = RACK_H, D = new Set([String(e.id), ...e.devs.map(d => String(d.id))]); let n = 0; for (const c of this.s.cables) { if (D.has(c.a.split(':')[0]) || D.has(c.b.split(':')[0])) continue; const P = c.pts; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], im = (k, [u, v]) => Math.max(a[k], b[k]) > u && Math.min(a[k], b[k]) < v; if (Math.min(a[1], b[1]) > 2 && im(1, [2, H]) && im(0, X) && im(2, Z)) { n++; break; } } } return n; },
  // ---------- Überraschung: der Mieter, der nie da ist ----------
  kernTest() { const s = this.s, h = this.hausInit(); if (h.kern || s.room !== HOTEL || s.level < 21 || this.mieter().length < 3) return; const L = this.s.ents.filter(e => e.kind === 'rack' && !e.ten && !e.devs.some(d => d.parts)), e = L.find(e => !e.devs.length) || L[0]; if (!e) return; h.kern = 1; e.ten = { c: '', leer: 1, gut: 1, ok: [], h: 0 }; this.merk('Ein Mieter, der nie da ist'); this.emit('kern', { e }); },
  // ---------- Meisterstück: volles Haus ----------
  vollWhy() { const s = this.s, h = this.hausInit(), M = this.mieter(); if (s.room !== HOTEL) return 'Das geht nur im Hotel'; if (h.voll) return 'Läuft schon'; if (s.probe || s.abend?.turn || s.film?.prem || s.test || s.rnacht) return 'Gerade läuft etwas anderes'; { const n = this.rentRacks().length; if (n < VOLL.n) return `${n} von ${VOLL.n} Racks sind vermietet`; } const q = M.find(e => !e.ten.gut); if (q) return `${q.ten.c} ist nicht zufrieden`; if (!h.gut) return 'Erst einmal eine stille Nacht schaffen'; return h.n > 0 ? 'Warte bis zum Morgen' : null; },
  vollLohn() { return Math.round(this.lohn(this.s.m.voll ? 3 : 10)); },
  vollStart() { if (this.vollWhy()) return false; const h = this.s.haus; h.voll = 1; h.vt = 0; h.an = 8; this.emit('voll', { st: 'an' }); return true; },
  vollStand() { const Z = this.zimmer().filter(z => !z.ok), M = this.mieter().filter(e => !e.ten.gut); return { ok: !Z.length && !M.length, why: Z.length ? `Kapsel ${Z[0].i + 1} ist wach, ${Math.round(Z[0].db)} dB` : M.length ? `${M[0].ten.c} beschwert sich` : '' }; },
  vollAus(ok, why) { const s = this.s, h = s.haus; delete h.voll; h.n = 0; h.was = null; let v = 0; const first = ok && !s.m.voll; if (ok) { v = this.vollLohn(); s.m.voll = { t: Math.round(s.stats.time) }; this.earn(v, 'extra'); if (first) { this.tat('meister', 1, 'm:voll'); this.merk('Meisterstück: Volles Haus'); this.give('crate', 3, 'Volles Haus'); } } this.emit('voll', { st: ok ? 'gut' : 'aus', v, first, why }); },
};

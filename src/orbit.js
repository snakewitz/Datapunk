// Der Orbitalaufzug: Ohne Luft kühlt nichts. Wärme geht nur über Flügel nach draußen, jedes Kilo fährt mit dem Aufzug herauf,
// und Strahlung bringt feine neue Chips durcheinander. Darum rechnen drei Server dasselbe und stimmen ab. Die Rechenzeit wird versteigert.
import { ITEMS, EIN, SOLL } from './data.js';
export const ORBIT = 9;
// Umlauf: acht Minuten, fünf davon in der Sonne. an: so schräg steht die Sonne am Anfang, sie wandert bis auf die andere Seite
export const UM = { lang: 480, sonne: .625, an: 62 };
export const FL = { n: 4, max: 14, kw: 34, min: 2.4, kalt: 40, heiss: 110, pumpe: .3, brav: .78, orbits: 2, schatten: 1.25 };
export const FUHRE = { cap: 900, gross: 1500, t: 60, gut: .85, fuell: .5, helfer: 3, takt: 5, vorrat: 320, vlv: 30 };
export const KIPP = { ab: 7, je: .03, t: 12, lv: 29 }, AUK = { min: 5, v: 1.25, max: 3 }, RUHE = { lv: 30, mehr: 1.25 }, STURM = { lv: 30, warn: 60, t: 150, kippt: 14, auf: 12, quote: .85, drei: 3 }, RIN = { lv: 29, n: 2 };
const info = k => ITEMS[String(k).split('|')[0]] || {}, clamp = (x, a, b) => Math.min(b, Math.max(a, x));
// Wer oben Platz für seine Sachen sucht: [Was, Kilo, Lohn in Minuten]
export const FRACHT = [['Saatgut, sehr müde', 60, .5], ['Ein Klavier, zerlegt', 240, 1.3], ['Trinkwasser', 180, .8], ['Post aus drei Vierteln', 40, .45], ['Ein Teleskopspiegel', 120, .95], ['Kaffee für die Nachtschicht', 50, .5], ['Blei gegen Strahlung', 300, 1.4], ['Ein Aquarium ohne Fische', 90, .65], ['Ersatzschrauben, sortiert', 75, .55], ['Ein roter Teppich', 65, .55]];
export const INST = { stern: ['Observatorium Nord', '#8ab8ff', 'Sucht seit vierzig Jahren denselben Punkt'], wetter: ['Wetteramt der Inseln', '#5dffd0', 'Hat noch nie recht gehabt, aber immer knapp'], tief: ['Tiefseeinstitut', '#4a8aff', 'Spricht leise, zahlt pünktlich'], wort: ['Haus der Sprachen', '#ff9a5a', 'Rechnet an einem Wort für Heimweh'], saat: ['Die Saatgutbank', '#9dff6a', 'Plant in Jahrhunderten'], uhr: ['Uhrenkammer', '#ffd92e', 'Kommt auf die Sekunde genau zu spät'] };
export const ORBITAL = { // s.orb = { u Umlauf 0..1, n Umläufe, fl Flügel, w Winkel, folg, brav, warm 0..1, R Rampe { k: n }, B vier Abteile, F Frachtangebote, fahrt, gutF, fuhren, vor, vorK, P Pakete, have, auk, dreh, rin, rinR, rinN, erde }
  orbitOpen() { return this.homeInit().own >= ORBIT; },
  oben9() { return this.s.room === ORBIT && !this.s.fremd; },
  orbInit() { const o = this.s.orb ||= { u: .05, n: 0, fl: FL.n, w: 0, brav: 0, warm: .25, R: {}, B: [{}, {}, {}, {}], F: [], gutF: 0, fuhren: 0, vor: 0, P: [], have: 0 }; return o; },
  // ---------- Umlauf ----------
  imLicht(u = this.orbInit().u) { return u < UM.sonne; },
  sonnenW(u = this.orbInit().u) { return -UM.an + 2 * UM.an * clamp(u / UM.sonne, 0, 1); },
  // Steht der Flügel mit der Kante zur Sonne, heizt sie ihn nicht auf. Im Schatten ist es egal, dort strahlt er am besten
  blick() { const o = this.orbInit(); return this.imLicht() ? 1 - .65 * Math.min(1, Math.abs(Math.sin((this.sonnenW() - o.w) * Math.PI / 180)) * 1.25) : FL.schatten; },
  wasser() { return FL.kalt + (FL.heiss - FL.kalt) * this.orbInit().warm; },
  heissF(t = this.wasser()) { return ((273 + t) / 313) ** 4; }, // heiße Flügel strahlen mit der vierten Potenz besser
  flKW() { return this.orbInit().fl * FL.kw * this.heissF() * this.blick(); },
  // Die Pumpe hebt die Wärme auf die Temperatur der Flügel. Je heißer, desto besser strahlen sie und desto mehr Strom zieht sie
  pumpe(e) { return this.oben9() ? Math.round((e.use || 0) * FL.pumpe * this.orbInit().warm) : 0; },
  flF() { if (!this.oben9()) return 9; const use = this.s.ents.reduce((a, e) => a + (e.kind === 'chiller' && e.on ? e.use || 0 : 0), 0); return Math.min(9, this.flKW() * 1000 / Math.max(1, use)); },
  flPreis() { return Math.round(this.lohn(FL.min * 1.24 ** (this.orbInit().fl - FL.n)) / 1000) * 1000; },
  flKauf() { const o = this.orbInit(), p = this.flPreis(); if (!this.oben9() || o.fl >= FL.max || this.s.credits < p) return false; this.s.credits -= p; o.fl++; this.tat('teil', 2, 'fluegel' + o.fl); if (o.fl === FL.n + 1) this.merkNeu('Ein Strahlerflügel mehr'); this.emit('fluegel', { n: o.fl }); return true; },
  flSetz(k, v) { const o = this.orbInit(); if (k === 'w') { o.w = clamp(Math.round(v), -90, 90); o.folg = 0; } else if (k === 'warm') o.warm = clamp(v, 0, 1); else if (k === 'folg') { if (o.brav < FL.orbits) return false; o.folg = o.folg ? 0 : 1; } return true; },
  // ---------- Fuhren ----------
  kilo(k) { if (k === 'vorrat') return FUHRE.vorrat; if (/^fr\d/.test(k)) return this.orbInit().F.find(f => 'fr' + f.id === k)?.kg || this.orbInit().fahrt?.fr?.[k]?.kg || 50; const it = info(k), T = String(k).split('|').slice(1).reduce((a, p) => a + 3 + (info(p).tier || 0), 0); return Math.round((it.kind === 'gen' ? 150 + 60 * Math.log10(Math.max(10, it.cap || 10)) : it.kind === 'chiller' ? 120 + 50 * Math.log10(Math.max(10, it.cap || 10)) : it.kind === 'rack' || it.kind === 'furni' ? 90 : it.max ? 30 : it.part ? 3 + (it.tier || 0) : it.kind === 'hub' ? 60 : it.kind === 'zelle' ? 20 : it.kind === 'cooler' ? 45 : it.u ? 20 : 15) + T); },
  kabCap() { return this.orbInit().gutF >= FUHRE.takt ? FUHRE.gross : FUHRE.cap; },
  abteil(i) { return Object.entries(this.orbInit().B[i]).reduce((a, [k, n]) => a + n * this.kilo(k), 0); },
  kabKg() { return [0, 1, 2, 3].reduce((a, i) => a + this.abteil(i), 0); },
  // Abteile: 0 oben links, 1 oben rechts, 2 unten links, 3 unten rechts. Ruhig fährt sie, wenn links und rechts gleich viel liegt und das Schwere unten
  ruhig() { const [a, b, c, d] = [0, 1, 2, 3].map(i => this.abteil(i)), G = a + b + c + d; return G ? clamp(1 - Math.abs(a + c - b - d) / G * .9 - Math.max(0, a + b - c - d) / G * .5, 0, 1) : 0; },
  neigung() { const [a, b, c, d] = [0, 1, 2, 3].map(i => this.abteil(i)), G = a + b + c + d; return G ? (b + d - a - c) / G : 0; },
  auf9() { return this.oben9() || this.aufMond(); }, // alles Gekaufte landet unten auf der Rampe
  rampe(k, n = 1) { if (this.aufMond()) return this.liste(k, n); const o = this.orbInit(); o.R[k] = (o.R[k] || 0) + n; this.emit('fuhre', { st: 'rampe', k, n }); },
  laden(k, b) { const o = this.orbInit(); if (!(o.R[k] > 0) || !o.B[b] || this.kabKg() + this.kilo(k) > this.kabCap()) return false; if (!--o.R[k]) delete o.R[k]; o.B[b][k] = (o.B[b][k] || 0) + 1; return true; },
  entladen(k, b) { const o = this.orbInit(); if (!(o.B[b]?.[k] > 0)) return false; if (!--o.B[b][k]) delete o.B[b][k]; o.R[k] = (o.R[k] || 0) + 1; return true; },
  helferOpen() { return this.orbInit().gutF >= FUHRE.helfer; },
  // Wer es kann, lässt packen: Schweres zuerst, immer ins leichtere Abteil, unten vor oben
  packen() { const o = this.orbInit(); if (!this.helferOpen()) return false; let n = 0; const K = Object.keys(o.R).sort((a, b) => /^fr/.test(a) - /^fr/.test(b) || this.kilo(b) - this.kilo(a)); for (const k of K) while (o.R[k] > 0) { const A = [0, 1, 2, 3].map(i => this.abteil(i)), l = A[0] + A[2] <= A[1] + A[3] ? 0 : 1, b = A[2 + l] - A[l] < this.kilo(k) * 1.01 ? 2 + l : l; if (!this.laden(k, b)) break; n++; } return n > 0; },
  frachtNeu() { const o = this.orbInit(); for (const f of o.F) if (o.R['fr' + f.id]) delete o.R['fr' + f.id]; o.F = o.F.filter(f => o.B.some(b => b['fr' + f.id])); const P = [...FRACHT]; while (o.F.length < 4) { const [n, kg, v] = P.splice(Math.floor(this.rnd() * P.length), 1)[0], f = { id: this.id(), n, kg, v }; o.F.push(f); o.R['fr' + f.id] = 1; } o.ft = 200; },
  vorratKauf() { const o = this.orbInit(), p = Math.round(this.lohn(5)); if (!this.oben9() || this.s.level < FUHRE.vlv || (o.vorK || 0) >= 2 || this.s.credits < p) return false; this.s.credits -= p; o.vorK = (o.vorK || 0) + 1; this.rampe('vorrat'); return true; },
  fuhreWhy() { const o = this.orbInit(); return !this.oben9() ? 'Das geht nur oben' : o.fahrt ? 'Die Kabine ist noch unterwegs' : !this.kabKg() ? 'Die Kabine ist leer' : ''; },
  fuhreLos() { const o = this.orbInit(); if (this.fuhreWhy()) return false; const r = this.ruhig(), gut = r >= FUHRE.gut && this.kabKg() >= FUHRE.cap * FUHRE.fuell, L = {}, fr = {}; for (const b of o.B) for (const k in b) { L[k] = (L[k] || 0) + b[k]; if (/^fr/.test(k)) fr[k] = o.F.find(f => 'fr' + f.id === k); } o.F = o.F.filter(f => !fr['fr' + f.id]); o.fahrt = { t: 0, lang: FUHRE.t * (gut ? 1 : 1.4), L, fr, r, gut, kg: Object.keys(L).reduce((a, k) => a + L[k] * (fr[k]?.kg || this.kilo(k)), 0) }; o.B = [{}, {}, {}, {}]; this.emit('fuhre', { st: 'los', gut, r }); return true; },
  fuhreTick(dt) {
    const o = this.orbInit(), F = o.fahrt; if (this.oben9() && ((o.ft = (o.ft || 0) - dt) <= 0 || !o.F.length && !F)) this.frachtNeu(); if (!F || (F.t += dt) < F.lang) return; delete o.fahrt; o.fuhren++; let v = 0;
    for (const k in F.L) { if (F.fr[k]) v += F.fr[k].v * (F.gut ? 1.25 : .5 + .5 * F.r); else if (k === 'vorrat') { o.vor += F.L[k]; this.merkNeu('Vorrat für den Mond ' + o.vor); } else this.give(k, F.L[k]); } v = Math.round(this.lohn(v)); if (v) this.earn(v, 'fracht'); this.tat('bau', 1.5, 'fuhre' + Math.min(6, o.fuhren)); if (F.gut) { o.gutF++; if (o.gutF === 1) this.merkNeu('Eine ruhige Fuhre'); if (o.gutF === FUHRE.takt) this.merkNeu('Der Aufzug fährt nach deinem Takt'); this.trustAdd('orbit', .2); } this.emit('fuhre', { st: 'da', F, v, gut: F.gut, n: o.gutF });
  },
  // ---------- Strahlung und Abstimmen ----------
  hart(d) { return (info(d.parts?.cpu).tier || 0) < KIPP.ab; },
  kippRate(d) { const t = info(d.parts?.cpu).tier || 0; return t < KIPP.ab ? 0 : this.s.ssturm && this.s.ssturm.t > STURM.warn ? 60 / STURM.kippt * (this.s.m.ssturm ? 1 : .86 ** Math.min(8, this.s.orb?.sfehl || 0)) * Math.min(1.3, .7 + .1 * (t - KIPP.ab)) : KIPP.je * (t - KIPP.ab + 1) * (this.imLicht() ? 1.6 : .7); },
  stimmOpen() { return this.orbitOpen() && this.s.level >= KIPP.lv; },
  // Je drei Server mit der Karte „Stimme“ bilden eine Runde, möglichst aus drei verschiedenen Racks. Hilft Rin, reicht für die letzte Runde ein Paar
  runden() {
    const L = [...this.dev.values()].filter(x => x.d.rolle === 'stimme' && x.d.parts.cpu).sort((a, b) => a.e.id - b.e.id || a.d.slot - b.d.slot), n = Math.floor(L.length / 3), R = Array.from({ length: n }, (_, i) => ({ M: [L[i], L[i + n], L[i + 2 * n]] })), rest = L.slice(n * 3); if (rest.length === 2 && this.s.orb?.rin) R.push({ M: rest, rin: 1 });
    for (const r of R) { r.da = r.M.filter(x => x.d.on && !(x.d.kipp > 0)).length + (r.rin || 0); r.ok = r.da >= 2; r.alle = r.da === 3; r.kraft = r.M.reduce((a, x) => a + this.kopfKraft(x.d) * (x.e.eff || 1), 0) / r.M.length; } return R;
  },
  stimmWert() { const o = Math.max(ORBIT, this.ort), soll = 2 + 5.5 * (o - 1); return EIN[o] / SOLL[o] * this.runden().reduce((a, r) => a + 3 * Math.min(1.4, r.kraft / soll) ** 1.3, 0); }, // je Minute
  kippTick(dt) {
    const o = this.orbInit(); for (const { d } of this.dev.values()) { if (d.kipp > 0) { if ((d.kipp -= dt) <= 0) delete d.kipp; continue; } if (!d.parts?.cpu || !d.on) continue; if (this.rnd() < this.kippRate(d) / 60 * dt) { d.kipp = this.s.ssturm ? STURM.auf : KIPP.t; o.kippN = (o.kippN || 0) + 1; if (o.kippN === 1) this.merkNeu('Ein Wert ist umgekippt'); this.emit('kipp', { d, n: o.kippN }); } }
  },
  aufrichten(id) { const d = this.dev.get(+id)?.d; if (!d || !(d.kipp > 0)) return false; delete d.kipp; this.s.stats.auf = (this.s.stats.auf || 0) + 1; return true; },
  forschTick(dt) {
    const o = this.orbInit(); if (!this.stimmOpen() || o.P.length >= AUK.max || this.s.ssturm) return; const R = this.runden(), g = R.filter(r => r.ok); if (!g.length) return; if (!o.drei) { o.drei = 1; this.merkNeu('Drei Stimmen, eine Antwort'); this.emit('stimme', { st: 'erste' }); }
    o.have += dt / 60 * g.length / R.length * this.drehF(); o.wert = (o.wert || 0) + dt / 60 * this.stimmWert() * g.length / R.length * this.drehF(); if (o.have < AUK.min) return; o.P.push(Math.round(o.wert * AUK.v)); o.have = o.wert = 0; this.emit('stimme', { st: 'paket', n: o.P.length });
  },
  // ---------- Auktion ----------
  // Jedes Institut hat einen Beutel. Am Ende zahlt der Dickste kaum mehr, als der Zweite geboten hat. Wer dazwischen sofort mehr bietet, will nicht warten
  aukStart() { const o = this.orbInit(); if (!o.P.length || o.auk) return false; const w = o.P.shift(), K = Object.keys(INST), B = []; while (B.length < 4) { const k = K.splice(Math.floor(this.rnd() * K.length), 1)[0]; B.push({ k, max: Math.round(w * (.72 + this.rnd() * .95)) }); } o.auk = { w, v: Math.round(w * .45), B, top: 0, t: 2.2, n: 0 }; this.emit('auktion', { st: 'an' }); return true; },
  beutel(b) { const A = this.orbInit().auk; return clamp(Math.round((b.max / A.w - .5) / .24), 1, 5); }, // grob geschätzt, ein bis fünf Münzen
  aukTick(dt) {
    const o = this.orbInit(), A = o.auk; if (!A) return; if (A.so && (A.so.t -= dt) <= 0) delete A.so; if ((A.t -= dt) > 0) return; A.n++; const L = A.B.map((b, i) => i).filter(i => !A.B[i].raus), C = L.filter(i => i !== A.top);
    if (!C.length) { A.zu = (A.zu || 0) + 1; A.t = 2.4; if (A.zu >= 4 && !A.so) this.aukZu(); return; } const i = C[Math.floor(this.rnd() * C.length)], b = A.B[i], v = Math.round(A.v * (1.07 + this.rnd() * .09)); if (v > b.max) { b.raus = 1; A.t = 1.6; this.emit('auktion', { st: 'raus', k: b.k }); return; }
    A.v = v; A.top = i; b.eng = v > b.max * .86; A.t = 1.5 + this.rnd() * 1.4; this.emit('auktion', { st: 'gebot', k: b.k }); if (!A.so && (A.son || 0) < 3 && A.n > 2 && this.rnd() < .3) { const q = L[Math.floor(this.rnd() * L.length)], m = Math.round(Math.min(A.B[q].max * (.86 + this.rnd() * .12), A.v * (1.2 + this.rnd() * .5))); if (m > A.v * 1.06) { A.so = { i: q, v: m, t: 12 }; A.son = (A.son || 0) + 1; this.emit('auktion', { st: 'sofort', k: A.B[q].k }); } }
  },
  aukZu(sofort) { const o = this.orbInit(), A = o.auk; if (!A || sofort && !A.so) return false; const v = sofort ? A.so.v : A.v, k = A.B[sofort ? A.so.i : A.top].k, M = A.B.map(b => b.max).sort((a, b) => b - a), q = v / M[0]; delete o.auk; o.aukN = (o.aukN || 0) + 1; o.best = Math.max(o.best || 0, q); this.earn(v, 'auktion'); this.tat('job', 1 + q, 'auk:' + k); if (o.aukN === 1) this.merkNeu('Rechenzeit versteigert'); this.emit('auktion', { st: 'zu', k, v, q, sofort: !!sofort, n: o.aukN }); return true; },
  // ---------- Im Schatten aufdrehen ----------
  drehOpen() { return this.orbitOpen() && this.s.level >= RUHE.lv; },
  drehSetz() { const o = this.orbInit(); if (!this.drehOpen()) return false; o.dreh = o.dreh ? 0 : 1; if (o.dreh) this.merkNeu('Im Schatten aufgedreht'); return true; },
  drehF() { return this.oben9() && this.s.orb?.dreh && !this.imLicht() ? RUHE.mehr : 1; },
  // ---------- Die Erde läuft mit ----------
  leute() { const s = this.s; return [s.team && 'Sami', s.wall?.zero && 'Zero', s.wolke?.bleibt?.n].filter(Boolean); },
  erdeOpen() { return this.orbitOpen() && this.leute().length >= 3; },
  bericht() { if (!this.erdeOpen()) return; const o = this.orbInit(), E = this.einInit(), L = E.L.splice(0, o.erde ? 2 : 0), q = this.s.tix, T = o.erde && q ? q.L.splice(0, 2) : []; let v = this.lohn(.8); for (const _ of L) v += this.lohn(2.2); for (const t of T) { v += this.ticketPay(t, 'B') * .7; this.trustAdd(t.d, .15); } v = Math.round(v); this.earn(v, 'erde'); o.berN = (o.berN || 0) + 1; if (o.berN === 1) this.merkNeu('Die Erde läuft mit'); this.emit('erde', { v, ruf: L.length, tix: T.length, n: o.berN }); },
  erdeSetz() { const o = this.orbInit(); if (!this.erdeOpen()) return false; o.erde = o.erde ? 0 : 1; return true; },
  // ---------- Gegenüber brennt Licht ----------
  rinDa() { const o = this.s.orb; return !!o && this.oben9() && this.s.level >= RIN.lv && (o.aukN || 0) >= 1; },
  rinNeu() { const o = this.orbInit(); o.rinR = Array.from({ length: 3 + (o.rinN || 0) }, () => this.rnd() < .45 ? 1 : 0); if (!o.rinR.includes(1)) o.rinR[1] = 1; return o.rinR; },
  // L: eigene Zeichen, 1 heißt lang. Bei einem Fehler blinkt sie dasselbe noch einmal
  rinAntwort(L) { const o = this.orbInit(); if (!this.rinDa() || o.rin || !o.rinR || L.length !== o.rinR.length) return null; const ok = L.every((x, i) => !!x === !!o.rinR[i]); if (ok) { o.rinN = (o.rinN || 0) + 1; if (o.rinN >= RIN.n) { o.rin = 1; delete o.rinR; this.merk('Rin antwortet'); this.tat('job', 2, 'rin'); } else this.rinNeu(); } this.emit('rin', { ok, fertig: !!o.rin }); return ok; },
  // ---------- Meisterstück: der Sonnensturm ----------
  sturm9Why() { const s = this.s, o = this.orbInit(); return !this.oben9() ? 'Das geht nur oben im Orbit' : s.ssturm ? 'Läuft schon' : this.ernst || s.wall?.A ? 'Gerade läuft etwas anderes' : s.level < STURM.lv ? `Ab Level ${STURM.lv}` : o.fl < 6 ? 'Dafür braucht es sechs Strahlerflügel' : this.runden().length < STURM.drei ? `${STURM.drei} Runden zu dritt müssen stehen, mit der Karte „Stimme“` : ''; },
  sturm9Start() { if (this.sturm9Why()) return false; this.s.ssturm = { t: 0, soll: 0, ok: 0, hand: 0 }; this.emit('ssturm', { st: 'warn' }); return true; },
  sturm9Lohn() { return Math.round(this.lohn(this.s.m.ssturm ? 3 : 14)); },
  sturm9Tick(dt) { const S = this.s.ssturm; if (!S) return; if (!this.oben9()) { delete this.s.ssturm; return; } const v = S.t; S.t += dt; if (v < STURM.warn && S.t >= STURM.warn) this.emit('ssturm', { st: 'da' }); if (S.t < STURM.warn) return; const R = this.runden(); S.soll += dt * Math.max(STURM.drei, R.length); S.ok += dt * R.filter(r => r.ok).length; if (S.t >= STURM.warn + STURM.t) this.sturm9Aus(S.ok / S.soll); },
  sturm9Aus(q) { const s = this.s, S = s.ssturm; if (!S) return; delete s.ssturm; for (const { d } of this.dev.values()) delete d.kipp; if (q < STURM.quote) this.orbInit().sfehl = (s.orb.sfehl || 0) + 1; /* jeder neue Anlauf ist etwas milder */ const ok = q >= STURM.quote, first = ok && !s.m.ssturm; let v = 0; if (ok) { v = this.sturm9Lohn(); s.m.ssturm = { t: Math.round(s.stats.time), q: Math.round(q * 100) }; this.earn(v, 'extra'); if (first) { this.tat('meister', 1, 'm:ssturm'); this.merk('Meisterstück: Der Sonnensturm'); this.give('crate', 3, 'Der Sonnensturm'); } } this.emit('ssturm', { st: ok ? 'gut' : 'aus', v, first, q: Math.round(q * 100) }); },
  // ---------- Takt ----------
  orbTick(dt) {
    if (!this.orbitOpen()) return; const o = this.orbInit(); this.fuhreTick(dt); this.aukTick(dt); if (!this.oben9()) { if (o.folg !== undefined) o.sum = 0; return; } const hell = this.imLicht(); o.u += dt / UM.lang; if (o.folg) o.w = Math.round(hell ? this.sonnenW() : -UM.an);
    if (hell) { o.sum = (o.sum || 0) + dt * this.blick(); o.sek = (o.sek || 0) + dt; } if (hell && !this.imLicht(o.u)) { if (o.sek > UM.lang * .4 && o.sum / o.sek >= FL.brav && !o.folg && o.brav < FL.orbits && ++o.brav === FL.orbits) { this.merkNeu('Der Sonnenfolger'); this.emit('fluegel', { st: 'folg' }); } o.sum = o.sek = 0; this.emit('umlauf', { st: 'dunkel' }); }
    if (o.u >= 1) { o.u -= 1; o.n++; this.emit('umlauf', { st: 'hell' }); this.bericht(); } const W = this.s.wolke; if (W && hell) this.akkuTu(W.segel * 120 * 1.2 * dt * 24 / 960); else if (o.rin) this.akkuTu(500 * dt * 24 / 960);
    this.kippTick(dt); this.forschTick(dt); this.sturm9Tick(dt); if (this.rinDa() && !o.rin && !o.rinR) { this.rinNeu(); this.emit('rin', { st: 'da' }); }
  },
};

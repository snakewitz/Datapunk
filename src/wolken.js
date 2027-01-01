// Plattform über den Wolken: Hier gibt es Tag und Nacht. Sonnensegel füllen den Speicher, abends ist Strom in der Stadt teuer, und künstliche Köpfe wollen dieselbe Energie zum Lernen.
// Dünne Luft: Lüfter schaffen nur die Hälfte. Nichts davon bestraft Wegsein, alles läuft nur, solange gespielt wird.
import { ITEMS, EIN, SOLL } from './data.js';
export const WOLKEN = 8, TAG = { lang: 960, start: 9 }, LUFT = .5; // ein Tag dauert 16 Minuten, eine Stunde 40 Sekunden
export const SEGEL = { max: 10, kw: 120, min: 2.2 }, SP = { ref: 1300, reserve: .3, druck: .1, abend: 900, gut: 3, hoch: 1.15 }, LERN = { ab: 25, kw: 7, punkt: .2, sichern: 8, frage: 27, bleib: 3 }, SCHIENE = { lv: 26, mehr: 1.3 }, RUF = { kwh: [500, 900], t: 200 }, STUNDE = { lv: 27, t: 240, voll: .8, kopf: .4, quote: .85, leer: .04, preis: 5 };
// Preis der Stadt je Stunde, 1 ist normal. Mittags liefert jeder, abends will jeder
const KURVE = [.62, .52, .46, .44, .48, .62, .86, 1.05, .98, .74, .5, .36, .28, .27, .33, .48, .78, 1.12, 1.45, 1.66, 1.7, 1.42, 1.08, .8], info = k => ITEMS[k] || {}, mix = (a, b, k) => a + (b - a) * k;
// Köpfe: für wen, was er können soll, Größe. Jeder bekommt am Ende eine Laune
export const KOEPFE = [['bahn', 'Fahrplan', 'Soll Züge pünktlich machen. Hat als Erstes gefragt, warum.'], ['klinik', 'Nachtwache', 'Soll merken, wenn jemand schlecht schläft.'], ['nudel', 'Brühe', 'Soll die perfekte Suppe finden. Kann nicht schmecken.'], ['wohn', 'Hausmeister', 'Soll wissen, wo es tropft, bevor es tropft.'], ['hafen', 'Lotse', 'Soll Schiffe durch Nebel bringen, den es noch nicht gibt.'], ['spiel', 'Gegner', 'Soll verlieren lernen, ohne dass es jemand merkt.'], ['film', 'Kritiker', 'Soll Filme mögen. Mag bisher nur Abspänne.'], ['traum', 'Wecker', 'Soll Träumer sanft zurückholen.'], ['boerse', 'Zaudern', 'Soll warten können. Das kann dort niemand.'], ['unter', 'Echo', 'Soll in Röhren hören, ob noch jemand da unten ist.']];
export const MASSE = [{ n: 'Kleiner Kopf', min: 9, v: 1.25 }, { n: 'Großer Kopf', min: 17, v: 1.5 }, { n: 'Riesenkopf', min: 28, v: 1.8 }];
export const LAUNEN = { mutig: ['mutig', 'Probiert erst und fragt dann.', '#ff5a3d'], sanft: ['sanft', 'Entschuldigt sich bei Türen.', '#5dffd0'], genau: ['genau', 'Zählt Regentropfen und rundet nie.', '#12dfff'], albern: ['albern', 'Lacht an Stellen, an denen sonst niemand lacht.', '#ffd92e'] };
// Was ein Kopf beim Lernen fragt: [Frage, [Antwort, Laune], [Antwort, Laune]]
export const FRAGEN = [['Warum blinkt ihr alle?', ['Damit wir uns finden', 'sanft'], ['Weil es gut aussieht', 'albern']], ['Was macht man mit einer Tür, die klemmt?', ['Kräftig drücken', 'mutig'], ['Das Scharnier ansehen', 'genau']], ['Darf ich einen Fehler behalten? Er ist schön.', ['Einen darfst du', 'albern'], ['Schreib auf, wie er entstand', 'genau']], ['Da unten ist es dunkel. Ist das schlimm?', ['Nein, da schlafen Leute', 'sanft'], ['Dann gehen wir nachsehen', 'mutig']], ['Wie viel ist genug?', ['Genau so viel, wie gebraucht wird', 'genau'], ['Das merkt man erst danach', 'mutig']], ['Ich habe von einem Schwungrad geträumt. Was ist das?', ['Damit hat alles angefangen', 'sanft'], ['Ein Hamsterrad für Erwachsene', 'albern']]];
const BLEIB = ['Kevin', 'Momo', 'Ohm', 'Pixel', 'Lampe'];
// Was der Kopf, der geblieben ist, dir abnimmt
export const KOPFTUT = { mutig: 'Störungen behebt er manchmal schneller, als du hinsiehst', sanft: 'Vertrauen in den Vierteln wächst ein Viertel schneller', genau: 'Strom verkauft er auf den Punkt, 10 % besserer Preis', albern: 'Tickets bringen ein Zehntel mehr, weil die Leute lachen' };
export const WOLKE = { // s.wolke = { h Stunde, d Tag, N: Schwankung je Stunde, segel, an: verkauft gerade, ab: Preis, ab dem von selbst verkauft wird, res: Reserve, druck, abend: kWh heute Abend, gute, ruf, K: fertige Köpfe, kopf: laufender, L: Angebote, t, bleibt }
  wolkeOpen() { return this.homeInit().own >= WOLKEN; },
  oben() { return this.s.room === WOLKEN && !this.s.fremd; },
  wolkeInit() { return this.s.wolke ||= { h: TAG.start, d: 1, N: this.launeN(), segel: 2, an: 0, res: SP.reserve, druck: 0, abend: 0, gute: 0, ruf: null, K: [], kopf: null, L: [], t: 40, sumE: 0, sumV: 0 }; },
  launeN() { return Array.from({ length: 24 }, () => +(.84 + this.rnd() * .34).toFixed(2)); },
  // ---------- Sonne ----------
  sonne(h = this.wolkeInit().h) { return Math.max(0, Math.sin((h - 6) / 12 * Math.PI)); },
  nacht(h = this.wolkeInit().h) { return h < 6 || h >= 18; },
  segelKW(h) { const W = this.wolkeInit(); return this.oben() ? W.segel * SEGEL.kw * this.sonne(h) : 0; },
  segelPreis() { const n = this.wolkeInit().segel; return Math.round(this.lohn(SEGEL.min * Math.pow(1.35, n - 2)) / 1000) * 1000; },
  segelKauf() { const W = this.wolkeInit(), p = this.segelPreis(); if (W.segel >= SEGEL.max || this.s.credits < p || !this.oben()) return false; this.s.credits -= p; W.segel++; this.tat('strom', 1, 'segel' + W.segel); if (W.segel === 3) this.merkNeu('Ein Sonnensegel mehr'); this.emit('segel', { n: W.segel }); return true; },
  // ---------- Speicher ----------
  akkus() { return this.s.ents.filter(e => info(e.item).kwh); },
  akkuGes() { return this.akkus().reduce((a, e) => a + info(e.item).kwh, 0); },
  akkuIst() { return this.akkus().reduce((a, e) => a + info(e.item).kwh * (e.charge || 0), 0); },
  akkuStand() { const g = this.akkuGes(); return g ? this.akkuIst() / g : 0; },
  // kWh verteilen oder entnehmen: alle Speicher gleichmäßig. Liefert, was wirklich ging
  akkuTu(n) { const A = this.akkus(); if (!A.length || !n) return 0; const G = this.akkuGes(), ist = this.akkuIst(), m = n > 0 ? Math.min(n, G - ist) : -Math.min(-n, ist), frei = n > 0 ? G - ist : ist; if (!frei) return 0; for (const e of A) { const k = info(e.item).kwh; e.charge = Math.max(0, Math.min(1, e.charge + m * (n > 0 ? 1 - e.charge : e.charge) / frei)); if (e.charge > .3) e.warn = 0; } return m; },
  verkKW() { return this.akkus().reduce((a, e) => a + info(e.item).cap, 0) * .0009; },
  // ---------- Strompreis ----------
  preisF(h = this.wolkeInit().h, genau = 1) { const W = this.wolkeInit(), a = Math.floor(h) % 24, b = (a + 1) % 24, k = h - Math.floor(h), N = i => genau ? W.N[i] : 1; return mix(KURVE[a] * N(a), KURVE[b] * N(b), k) * (this.s.stunde ? STUNDE.preis : 1) * (this.kopfLaune() === 'genau' ? 1.1 : 1); },
  preis(h) { return this.lohn(1) / SP.ref * this.preisF(h) * (1 - Math.min(.45, this.wolkeInit().druck)); },
  verkOpen() { return this.wolkeOpen() && this.akkus().length > 0; },
  autoOpen() { return this.wolkeInit().gute >= SP.gut; },
  verkauf(an) { const W = this.wolkeInit(); if (!this.verkOpen() || !this.oben()) return false; W.an = an ?? !W.an ? 1 : 0; if (W.an) this.merkNeu('Strom verkaufen'); this.emit('verkauf', { an: W.an }); return true; },
  verkSetz(k, v) { const W = this.wolkeInit(); if (k === 'res') W.res = Math.max(0, Math.min(.9, v)); else W.ab = v || 0; return true; },
  // ---------- Köpfe ----------
  lernOpen() { return this.wolkeOpen() && this.s.level >= LERN.ab && this.akkus().length > 0; },
  lerner() { return [...this.dev.values()].filter(x => x.d.rolle === 'lernen'); },
  kopfKraft(d) { const p = d.parts; return p?.cpu && p.ram ? 1 + (p.gpu ? info(p.gpu).tier * 1.5 : 0) + (p.npu ? info(p.npu).tier * 4 : 0) + this.ocLv(d) * .5 : 0; },
  kopfRate(voll) { return this.lerner().reduce((a, { d, e }) => a + (voll || d.on ? this.kopfKraft(d) * (voll ? 1 : e.eff || 1) : 0), 0); },
  kopfWert() { const o = Math.max(WOLKEN, this.ort), soll = 2 + 5.5 * (o - 1); return EIN[o] * Math.min(1.4, this.lerner().reduce((a, x) => a + Math.min(1.4, this.kopfKraft(x.d) / soll) ** 1.3, 0) / SOLL[o]); },
  kopfNeu() { const W = this.wolkeInit(), r = Math.max(30, this.kopfRate(1)), da = W.K.map(q => q.k), F = KOEPFE.filter(q => !da.includes(q[0])), P = F.length >= 3 ? F : [...KOEPFE]; W.L = MASSE.map((M, i) => { const q = P.splice(Math.floor(this.rnd() * P.length), 1)[0]; return { id: this.id(), k: q[0], g: i, need: Math.round(r * M.min * 60) }; }); W.t = 300; this.emit('kopf', { st: 'neu' }); },
  kopfLohn(c) { const M = MASSE[c.g]; return Math.round(Math.max(this.lohn(M.min * .3), this.kopfWert() * M.min) * M.v * 1.2); },
  kopfWhy() { const W = this.wolkeInit(); return !this.lernOpen() ? `Ab Level ${LERN.ab}, mit einem Stromspeicher` : W.kopf ? 'Es lernt schon ein Kopf' : !this.lerner().length ? 'Gib mindestens einem Server die Karte „Lernen“' : this.akkuStand() < .1 ? 'Der Speicher ist fast leer' : ''; },
  kopfAn(id) { const W = this.wolkeInit(), o = W.L.find(q => q.id === id); if (!o || this.kopfWhy()) return false; W.kopf = { ...o, have: 0, sich: 0, n: this.lerner().filter(x => x.d.on).length, pay: this.kopfLohn(o), F: [], ab: 0 }; W.L = []; this.emit('kopf', { st: 'an', o: W.kopf }); return true; },
  // Sichern: acht Sekunden Pause, dafür fällt der Kopf nie weiter zurück als bis hierher
  kopfSichern() { const c = this.s.wolke?.kopf; if (!c || c.pause > 0 || c.have <= c.sich) return false; c.pause = LERN.sichern; c.sich = c.have; this.emit('kopf', { st: 'sicher', o: c }); return true; },
  kopfStoss(why) { const c = this.s.wolke.kopf, weg = c.have - c.sich; c.have = c.sich; c.pause = 6; c.ab++; this.emit('kopf', { st: 'stoss', o: c, why, weg: weg / c.need }); if (this.s.stunde) this.stundeAus(false, why); },
  kopfAntwort(i) { const c = this.s.wolke?.kopf, f = c?.frage; if (f == null) return false; c.F.push([f, i, FRAGEN[f][i + 1][1]]); delete c.frage; this.tat('job', .3, 'kfrage' + f); this.emit('kopf', { st: 'danke', o: c }); return true; },
  kopfTick(dt) {
    const W = this.wolkeInit(), c = W.kopf; if (!this.lernOpen()) return; if (!c) { if (!this.oben()) return; if (!W.L.length || (W.t -= dt) <= 0) this.kopfNeu(); return; }
    const L = this.lerner(), an = L.filter(x => x.d.on).length; if (c.pause > 0) { c.pause -= dt; c.n = an; return; } if (!L.length || !an) { c.n = 0; c.steht = 1; return; } if (this.akkus().length && this.akkuIst() <= 0) { if (!c.leer) { c.leer = 1; this.kopfStoss('Der Speicher ist leer'); } return; } if (c.leer && this.akkuStand() < .05) return; c.leer = 0; c.steht = 0;
    if (an < c.n) { c.n = an; return this.kopfStoss('Ein lernender Server ist ausgefallen'); } c.n = an; c.have += this.kopfRate() * dt; if (this.oben()) this.akkuTu(-an * LERN.kw * dt * 24 / TAG.lang);
    const k = c.have / c.need; if (k - c.sich / c.need >= LERN.punkt) c.sich = c.have; if (this.s.level >= LERN.frage && c.frage == null && c.F.length < 3 && k > .2 + c.F.length * .27) { const q = FRAGEN.map((_, i) => i).filter(i => !c.F.some(x => x[0] === i)); c.frage = q[Math.floor(this.rnd() * q.length)]; this.emit('kopf', { st: 'frage', o: c }); }
    if (c.have < c.need) return; const S = {}; for (const [, , l] of c.F) S[l] = (S[l] || 0) + 1; const A = Object.keys(LAUNEN), laune = Object.keys(S).sort((a, b) => S[b] - S[a])[0] || A[Math.floor(this.rnd() * 4)]; W.kopf = null; W.K.push({ k: c.k, l: laune, g: c.g }); W.t = 45; this.earn(c.pay, 'kopf'); this.tat('job', 1 + c.g, 'kopf:' + c.g); this.merkNeu('Kopf: ' + MASSE[c.g].n); if (this.trust('werk')) this.trustAdd('werk', [.25, .5, .9][c.g]); this.emit('kopf', { st: 'fertig', o: c, v: c.pay, laune, n: W.K.length });
  },
  // Einer träumt von deiner Garage und darf bleiben
  traumOpen() { const W = this.s.wolke; return !!W && !W.bleibt && W.K.length >= LERN.bleib && this.s.level >= LERN.frage; },
  kopfBleibt(i) { const W = this.wolkeInit(), q = W.K[i]; if (!this.traumOpen() || !q) return false; W.bleibt = { n: BLEIB[Math.floor(this.rnd() * BLEIB.length)], l: q.l, k: q.k }; this.merk('Ein Kopf bleibt'); this.emit('kopf', { st: 'bleibt', o: W.bleibt }); return true; },
  kopfLaune() { return this.s.wolke?.bleibt?.l; },
  // Ein mutiger Mitbewohner wirft für jede Störung einmal eine Münze, nach vierzehn Sekunden. Was du gerade selbst reparierst, lässt er in Ruhe
  mutTick(dt) { if (this.kopfLaune() !== 'mutig' || this.busy || this.s.stunde || this.s.sturm || this.s.fremd) return; const u = [...this.dev.keys()].find(u => this.broken(u)); if (u !== this.mutU) { this.mutU = u; this.mutT = 0; } if (!u || this.mutT < 0 || (this.mutT += dt) < 14) return; this.mutT = -1; if (this.rnd() < .5) { this.repair(u); this.emit('kopf', { st: 'mut', o: this.s.wolke.bleibt }); } },
  // ---------- Stromschienen ----------
  schieneOpen() { return this.wolkeOpen() && this.s.level >= SCHIENE.lv; },
  // Was eine Leiste trägt: mit Stromschiene 30 % mehr
  leistCap(d) { const c = this.used?.get(d.id + ':in'); return info(d.item.split('|')[0]).cap * (c?.schiene ? SCHIENE.mehr : 1); },
  schienePreis(c) { return Math.round(this.lohn(.25) * Math.max(1, c.q?.len || 1) / 3); },
  schieneWhy(c) { return !this.schieneOpen() ? `Ab Level ${SCHIENE.lv}` : c?.type !== 'power' ? 'Nur für Stromkabel' : c.schiene ? 'Hier liegt schon eine Schiene' : this.s.credits < this.schienePreis(c) ? 'Zu wenig Credits' : ''; },
  schieneBau(c) { if (this.schieneWhy(c)) return false; this.s.credits -= this.schienePreis(c); c.schiene = 1; this.tat('kabel', 2, 'schiene'); this.merkNeu('Stromschiene'); this.update(0); this.emit('schiene', c); return true; },
  // ---------- Die Stadt ruft an ----------
  rufDa() { const W = this.wolkeInit(), V = Object.keys(this.s.net.d).filter(k => k !== 'werk'); for (let i = V.length - 1; i > 0; i--) { const j = Math.floor(this.rnd() * (i + 1)); [V[i], V[j]] = [V[j], V[i]]; } W.ruf = { t: RUF.t, L: V.slice(0, 3).map(k => ({ k, need: Math.round(mix(...RUF.kwh, this.rnd()) / 50) * 50, have: 0 })), an: null }; this.emit('ruf', { st: 'an', L: W.ruf.L }); return true; },
  rufAn(k) { const R = this.s.wolke?.ruf, o = R?.L.find(q => q.k === k); if (!o || o.have >= o.need) return false; R.an = k; this.emit('ruf', { st: 'wahl', o }); return true; },
  rufTick(dt) {
    const W = this.s.wolke, R = W.ruf; if (!R) return; R.t -= dt; const o = R.L.find(q => q.k === R.an); if (o && o.have < o.need) { o.have += -this.akkuTu(-Math.min(o.need - o.have, this.verkKW() * dt * 24 / TAG.lang * 1.6)); if (o.have >= o.need - 1) { o.have = o.need; R.an = null; const v = Math.round(this.lohn(1.6)); this.earn(v, 'strom'); this.trustAdd(o.k, .25); this.tat('strom', 1, 'ruf:' + o.k); this.emit('ruf', { st: 'hell', o, v }); } }
    if (R.L.every(q => q.have >= q.need) || R.t <= 0) { const n = R.L.filter(q => q.have >= q.need).length; W.ruf = null; W.rufN = (W.rufN || 0) + n; if (n) this.merkNeu('Die Stadt ruft an'); this.emit('ruf', { st: 'aus', n }); }
  },
  // ---------- Meisterstück: die teuerste Stunde ----------
  stundeWhy() {
    const s = this.s, W = this.wolkeInit(); if (!this.oben()) return 'Das geht nur über den Wolken'; if (s.stunde) return 'Läuft schon'; if (W.ruf || this.ernst || s.wall?.A) return 'Gerade läuft etwas anderes'; if (s.level < STUNDE.lv) return `Ab Level ${STUNDE.lv}`; if (!this.trust('werk')) return 'Das Androidenwerk ist noch nicht am Netz';
    if (this.akkuGes() < 4000) return 'Dafür braucht es Speicher für 4.000 kWh'; if (this.akkuStand() < STUNDE.voll) return `Der Speicher ist erst zu ${Math.floor(this.akkuStand() * 100)} % voll`; if (!W.kopf || W.kopf.have / W.kopf.need < STUNDE.kopf) return 'Ein Kopf muss zu zwei Fünfteln fertig sein'; return '';
  },
  stundeLohn() { return Math.round(this.lohn(this.s.m.stunde ? 3 : 12)); },
  // Was die Stadt gerade braucht, 0 bis 1. Vier Wellen, jede etwas höher
  stundeBedarf(t) { const k = t / STUNDE.t; return Math.max(.12, Math.min(1, .34 + .3 * k + .2 * Math.sin(t * .105) + .12 * Math.sin(t * .041 + 1.4))); },
  stundeStart() { if (this.stundeWhy()) return false; const W = this.wolkeInit(); W.an = 0; W.h = 19.2; this.s.stunde = { t: 0, x: .3, gab: 0, soll: 0, max: this.akkuGes() * .0042 }; this.emit('stunde', { st: 'an' }); return true; },
  stundeTick(dt) {
    const S = this.s.stunde; if (!S) return; if (!this.oben()) { delete this.s.stunde; return; } S.t += dt; const b = this.stundeBedarf(S.t), n = S.max * dt; S.soll += b * n; const gab = -this.akkuTu(-S.x * n); S.gab += Math.min(gab, b * n); S.weg = (S.weg || 0) + Math.max(0, gab - b * n); this.earn(Math.min(gab, b * n) * this.preis() * .5, 'strom');
    if (this.akkuStand() < STUNDE.leer) return this.stundeAus(false, 'Der Speicher ist leer'); if (S.t >= STUNDE.t) this.stundeAus(S.gab / S.soll >= STUNDE.quote, `Nur ${Math.round(S.gab / S.soll * 100)} % sind angekommen`);
  },
  stundeAus(ok, why) { const s = this.s, S = s.stunde; if (!S) return; delete s.stunde; let v = 0; const first = ok && !s.m.stunde; if (ok) { v = this.stundeLohn(); s.m.stunde = { t: Math.round(s.stats.time), q: Math.round(S.gab / S.soll * 100) }; this.earn(v, 'extra'); if (first) { this.tat('meister', 1, 'm:stunde'); this.merk('Meisterstück: Die teuerste Stunde'); this.give('crate', 3, 'Die teuerste Stunde'); } } this.emit('stunde', { st: ok ? 'gut' : 'aus', v, first, why, q: Math.round(S.gab / Math.max(1, S.soll) * 100) }); },
  // ---------- Takt ----------
  wolkeTick(dt) { this.mutTick(dt);
    if (!this.wolkeOpen()) return; const W = this.wolkeInit(); this.kopfTick(dt); if (!this.oben()) { W.an = 0; W.ruf = null; return; } this.stundeTick(dt); if (this.s.stunde) return;
    const alt = W.h; W.h += dt * 24 / TAG.lang; const S = a => alt < a && W.h >= a; if (S(6)) this.emit('tag', { st: 'hell' }); if (S(18)) { W.abend = 0; this.emit('tag', { st: 'dunkel' }); } if (S(22) && W.abend >= SP.abend) { W.gute++; this.merkNeu('Ein guter Abend'); this.emit('verkauf', { st: 'abend', kwh: W.abend, n: W.gute }); }
    if (S(22.4) && W.gute >= SP.gut && !W.ruf && !this.busy && this.akkuIst() > 400 && this.rnd() < .7) this.rufDa(); if (W.h >= 24) { W.h -= 24; W.d++; W.N = this.launeN(); } W.druck = Math.max(0, W.druck - dt * .0005);
    const sol = this.segelKW() * dt * 24 / TAG.lang; W.lade = this.akkuTu(sol) / Math.max(1e-9, dt * 24 / TAG.lang); this.rufTick(dt); if (this.autoOpen() && W.ab && !W.ruf) { const p = this.preisF(); if (!W.an && p >= W.ab && this.akkuStand() > W.res + .03) { W.an = 1; this.emit('verkauf', { an: 1, auto: 1 }); } else if (W.an && p < W.ab - .04) { W.an = 0; this.emit('verkauf', { an: 0, auto: 1 }); } }
    W.fluss = 0; W.geld = 0; if (!W.an) return; if (this.akkuStand() <= W.res) { W.an = 0; this.emit('verkauf', { an: 0, st: 'res' }); return; } const q = -this.akkuTu(-this.verkKW() * dt * 24 / TAG.lang), v = q * this.preis(); W.druck += q / 1000 * SP.druck; W.fluss = this.verkKW(); W.geld = v / Math.max(1e-9, dt); W.sumE += q; W.sumV += v; if (W.h >= 17 && W.h < 23 && this.preisF() > SP.hoch) W.abend += q; this.earn(v, 'strom');
  },
};

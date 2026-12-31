// Langzeit-Fortschritt: Können (endlos), Kerne, Drohnen, Stammkunden, Schmelze, Datengeist. Alles hier überlebt einen Umzug.
import { ITEMS } from './data.js';
import { HUNT, RARE } from './bounty.js';
import { TOWN } from './sectors.js';
import { DUEL, BOSSB } from './boss.js';
import { CHAT } from './people.js';
import { DIVE } from './mine.js';
import { LOOK } from './look.js';
import { ROUTE } from './route.js';
import { RENT } from './rent.js';
import { FOTO } from './foto.js';
import { EXPL } from './explore.js';

export { BOSSB };
import { WALLART, SPRAYB } from './graffiti.js';
export { SPRAYB };
export { RARE };
export const SKILLS = {
  cable: { name: 'Kabelkunst', desc: '+1 % Rechenleistung je Stufe', how: 'Kabel mit Sternen verlegen', per: .01, base: 9 },
  sort: { name: 'Fingerfertigkeit', desc: '+4 % Erlös am Sortiertisch je Stufe', how: 'Teile richtig verfüttern', per: .04, base: 14 },
  fix: { name: 'Entstörung', desc: '+5 % Lohn für Störungen je Stufe', how: 'Störungen beheben, guter Rang zählt mehr', per: .05, base: 8 },
  data: { name: 'Taktgefühl', desc: '+1 % auf alle Einnahmen je Stufe', how: 'Server übertakten', per: .01, base: 8 },
  job: { name: 'Geschäftssinn', desc: '+3 % Lohn für Aufträge je Stufe', how: 'Aufträge abschließen', per: .03, base: 4 },
};
export const DRONES = {
  bee: { name: 'Taktbiene', lv: 6, max: 5, cost: [12, 25, 50, 90, 150], t: [240, 170, 120, 80, 50], desc: 'Übertaktet nach und nach alle Server, wenn es höchstens ein Zwanzigstel deines Geldes kostet.', stat: n => `Alle ${n} s ein Takt` },
  medic: { name: 'Schrauberdrohne', lv: 8, max: 5, cost: [18, 34, 62, 110, 180], t: [60, 45, 32, 22, 14], desc: 'Behebt Störungen, um die du dich nicht kümmerst.', stat: n => `Repariert nach ${n} s` },
  claw: { name: 'Sortierkralle', lv: 7, max: 5, cost: [15, 30, 56, 100, 170], t: [9, 7, 5, 3.5, 2.5], desc: 'Sortiert am Tisch weiter, wenn du weg bist. Ab Stufe 3 holt sie Kisten selbst aus dem Gepäck.', stat: n => `Alle ${String(n).replace('.', ',')} s ein Teil` },
  spin: { name: 'Kabelspinne', lv: 9, max: 5, cost: [22, 40, 70, 120, 200], t: [40, 28, 20, 13, 8], desc: 'Nimmt sich dein schlechtestes Kabel und verlegt es sauber neu, wenn es einen besseren Weg gibt.', stat: n => `Alle ${n} s ein Kabel` },
  boost: { name: 'Kernverstärker', lv: 6, max: Infinity, cost: n => 8 + 4 * n, desc: 'Jede Stufe gibt für immer +3 % auf alle Einnahmen. Ohne Obergrenze.', stat: n => `+${n * 3} % Erlös` },
};
export const GROW = {
  ...HUNT, ...TOWN, ...WALLART, ...DUEL, ...CHAT, ...DIVE, ...LOOK, ...ROUTE, ...RENT, ...FOTO, ...EXPL,
  grow() { const s = this.s; if (s.ties || s.stats?.ties) { delete s.ties; const T = s.stats, n = T.ties || 0; delete T.ties; T.ports = Math.max(T.ports || 0, n); if (s.stick?.ties) { s.stick.ports = Math.max(s.stick.ports || 0, s.stick.ties); delete s.stick.ties; } } // Klettbänder gibt es nicht mehr, der alte Stand zählt für die Durchführungen weiter
    if (s.hunt) s.hunt = s.hunt.filter(h => h.k !== 'ties'); if (s.seen?.tie) { s.seen.port = s.seen.tie; delete s.seen.tie; } for (const e of s.ents) for (const w of e.ten?.w || []) if (w[0] === 'tie') w[0] = 'port'; for (const q of Object.values(s.chat || {})) if (q.fav?.k === 'ties' || q.fav?.[0] === 'ties') q.fav = null;
    for (const [k, c, m] of [['buf', 200, 3.6], ['grab', 1500, 14]]) if (s.up?.[k]) { for (let i = 0; i < s.up[k]; i++) s.credits += Math.round(c * m ** i); delete s.up[k]; } if (s.net?.c) { for (const [a, b, f] of [['push', 'takt', 1], ['hold', 'watt', .25]]) if (s.net.c[a]) { s.net.c[b] = (s.net.c[b] || 0) + Math.round(s.net.c[a] * f); delete s.net.c[a]; } for (const P of s.net.pick || []) for (const c of P.o) c[0] = { push: 'takt', hold: 'watt' }[c[0]] || c[0]; } if (s.hunt) s.hunt = s.hunt.filter(h => h.k !== 'harvests'); for (const q of Object.values(s.chat || {})) if (q.fav?.k === 'harvests' || q.fav?.[0] === 'harvests') q.fav = null; s.cores ??= 0; s.skill ||= {}; s.drone ||= {}; s.rep ||= {}; s.ghostT ??= 160; s.courT ??= 280; s.hunt ||= []; s.done ||= {}; s.gal ||= {}; s.arts ||= []; s.peakC ??= s.cables.length; s.chat ||= {}; s.brain ||= {}; s.look ||= { own: {} }; s.tenLv ||= {}; s.fans ??= 0; s.seen ||= {}; s.foto ||= { n: 3, t: s.stats?.time || 0, best: 0 }; this.exMove(); },
  skill(k) { return this.s.skill[k]?.l || 0; },
  skillNeed(k, l = this.skill(k)) { return Math.round(SKILLS[k].base * 1.24 ** l); },
  bonus(k) { return 1 + SKILLS[k].per * this.skill(k); },
  train(k, n) {
    const q = this.s.skill[k] ||= { l: 0, x: 0 }; q.x += n * (this.friend('mika') ? 1.25 : 1); let up = 0; while (q.x >= this.skillNeed(k)) { q.x -= this.skillNeed(k); q.l++; up++; if (q.l % 5 === 0) this.addCores(1); }
    if (up) this.emit('skill', { k, l: q.l, name: SKILLS[k].name, core: q.l % 5 === 0 }); return up;
  },
  // Jedes dritte Mal Rang S gibt einen Kern. sNote sagt dem Spieler, wie weit es noch ist.
  sRank() { const st = this.s.stats, n = st.srank = (st.srank || 0) + 1, c = n % 3 ? 0 : 1 + this.br('gold'); if (c) this.addCores(c); return c; },
  sNote(c) { const n = 3 - (this.s.stats.srank || 0) % 3; return c ? `${c} ◈ für dreimal Rang S` : `Noch ${n === 1 ? 'einmal' : 'zweimal'} Rang S bis zum nächsten ◈`; },
  addCores(n) { this.s.cores += n; this.emit('cores', n); },
  // Drohnen
  droneLv(k) { return this.s.drone[k] || 0; },
  droneCost(k) { const D = DRONES[k], n = this.droneLv(k); return n >= D.max ? null : typeof D.cost === 'function' ? D.cost(n) : D.cost[n]; },
  // Drohnen gibt es erst im späteren Spiel. Wer schon eine hat oder umgezogen ist, behält den Zugang.
  droneOpen(k) { return this.s.level >= DRONES[k].lv || this.droneLv(k) > 0 || this.s.stats.moves > 0; },
  buyDrone(k) { const c = this.droneCost(k); if (c == null || !this.droneOpen(k) || this.s.cores < c) return false; this.s.cores -= c; this.s.drone[k] = this.droneLv(k) + 1; this.update(0); this.emit('drones', k); return true; },
  runDrones(dt) {
    const T = this.dt ||= {}, due = (k, ok) => { const n = this.droneLv(k); if (!n || !ok) { T[k] = 0; return false; } T[k] = (T[k] || 0) + dt; if (T[k] < DRONES[k].t[n - 1]) return false; T[k] = 0; return true; };
    { const d = this.droneLv('bee') && this.slowest(); if (due('bee', d)) { const v = this.ocCost(d); if (this.overclock(d, 'C', 0, true)) this.emit('drone', { k: 'bee', uid: d.id, v }); } }
    { const L = [...this.dev.values()].map(x => x.d.id).concat(this.s.ents.map(e => e.id)).filter(u => u !== this.busy && this.broken(u)); if (due('medic', L.length)) { const kind = this.brokenKind(L[0]), v = Math.round(this.fixPay('C')); this.repair(L[0]); this.earn(v); this.emit('drone', { k: 'medic', uid: L[0], v, kind }); } }
    { const S = this.s.sort, n = this.droneLv('claw'), box = !S && n >= 3 && (this.s.inv.shards ? 'shards' : this.s.inv.scrap ? 'scrap' : null); if (due('claw', this.busy !== -1 && (S || box))) { if (box) { this.startSort(box); this.emit('inv'); } else if (S.box) this.crack(); else { const it = S.items[0], r = this.sortInto(it.id, it.bin, 1e9); S.miss = Math.max(1, S.miss); this.emit('drone', { k: 'claw', bin: it.bin, v: r.v, item: r.item, id: it.id }); this.emit('sort'); } } }
    { const c = this.droneLv('spin') && this.spinNext(); if (due('spin', c) && this.respin(c)) this.emit('drone', { k: 'spin', uid: +c.b.split(':')[0], v: c.q.stars }); }
  },
  // Taktbiene: der am wenigsten übertaktete Server, den sie sich leisten darf
  slowest() { let b = null; for (const { d } of this.dev.values()) if (this.canOc(d) && d.id !== this.busy && this.ocCost(d) <= this.s.credits * .05 && (!b || this.ocLv(d) < this.ocLv(b))) b = d; return b; },
  // Kabelspinne: schlechtestes Kabel, bei dem sie noch nicht aufgegeben hat
  spinSig() { return this.s.cables.length + '|' + (this.s.cables.at(-1)?.id || 0); },
  spinNext() { const N = this.spinNo ||= new Map(), sig = this.spinSig(); let b = null; for (const c of this.s.cables) if (c.q && c.q.stars < 3 && !c.br && N.get(c.id) !== sig && (!b || c.q.stars < b.q.stars)) b = c; return b; },
  respin(c) { // neu verlegen, aber nur, wenn danach insgesamt mehr Sterne da sind
    const s = this.s, L = s.cables, i = L.indexOf(c), sum = () => s.cables.reduce((a, q) => a + (q.q?.stars || 0), 0), a0 = sum(), old = c.pts, put = () => { s.cables = L; this.indexCables(); this.update(0); };
    s.cables = L.filter(q => q !== c); this.indexCables(); const r = this.smart(c.a, c.b), q = r && this.evalPath(r.pts, c.type, c.a, c.b); if (q && q.stars > c.q.stars) c.pts = r.pts; put();
    if (c.pts !== old && sum() > a0) { this.s.stats.spins = (this.s.stats.spins || 0) + 1; this.emit('cables'); return true; }
    c.pts = old; put(); this.spinNo.set(c.id, this.spinSig()); return false;
  },
  // Stammkunden: je mehr Aufträge für jemanden, desto besser zahlt er
  loyal(c) { return Math.min(10, Math.floor(Math.sqrt(this.s.rep[c] || 0))); },
  loyalNext(c) { const n = this.loyal(c); return n >= 10 ? 0 : (n + 1) ** 2 - (this.s.rep[c] || 0); },
  // Schmelze: drei gleiche Teile werden eins der nächsten Stufe
  meltInfo(k) { const a = ITEMS[k]; if (!a?.part) return null; const nk = a.part + (a.tier + 1) + (a.v || ''), b = ITEMS[nk]; if (!b) return null; return { k, to: nk, fee: Math.round(Math.max(b.price * .08, b.price * .62 - a.price * 3)), lvl: b.lvl, ok: this.s.level >= b.lvl - 1, n: this.s.inv[k] || 0 }; },
  meltList() { return Object.keys(this.s.inv).map(k => this.meltInfo(k)).filter(m => m && m.n >= 3).sort((a, b) => ITEMS[b.to].tier - ITEMS[a.to].tier); },
  canMelt(k) { const m = this.meltInfo(k); return !!m && m.ok && m.n >= 3 && this.s.credits >= m.fee; },
  melt(k, rank = 'C') {
    if (!this.canMelt(k)) return null; const m = this.meltInfo(k); this.s.credits -= m.fee; for (let i = 0; i < 3; i++) this.take(k); const back = rank === 'S' ? Math.round(m.fee * .5) : rank === 'A' ? Math.round(m.fee * .25) : 0; this.s.credits += back;
    this.give(m.to); this.s.stats.melts = (this.s.stats.melts || 0) + 1; const core = rank === 'S' ? this.sRank() : 0; this.emit('inv'); return { to: m.to, back, core };
  },
  // Datengeist: spukt ab und zu durch den Raum, wer ihn fängt, kassiert
  // Spielautomat: Geld je Engstelle, Kerne für jeden vollen Zehner beim Rekord
  arcade(n) { const s = this.s, v = Math.round(1.5 ** (s.level - 1) * n), old = s.hi || 0, core = Math.max(0, Math.floor(n / 10) - Math.floor(old / 10)); this.earn(v); s.stats.gates = (s.stats.gates || 0) + n; if (n > old) s.hi = n; if (core) this.addCores(core); return { v, core, rec: n > old && n > 0, hi: s.hi || 0 }; },
  // Kabelserie: jedes Drei-Sterne-Kabel in Folge zahlt mehr, Meilensteine geben Kerne. Nur wirklich neue Kabel zahlen.
  neat(c, fresh) {
    const s = this.s, old = s.run || 0; if (c.q.stars < 3) { s.run = s.runF = 0; return { n: 0, lost: old >= 3 ? old : 0 }; } s.run = old + 1; s.stats.bestRun = Math.max(s.stats.bestRun || 0, s.run); if (!fresh) return { n: s.run }; s.runF = (s.runF || 0) + 1;
    const v = Math.round(Math.max(1.5 * 1.45 ** (s.level - 1), (this.gross || 0) * 1) * Math.min(12, s.run)), f = s.runF, core = f === 5 || f % 10 === 0 ? 1 : 0; this.earn(v); if (core) this.addCores(core); return { n: s.run, v, core };
  },
  // Datensturm: Ein Viertel wird überrannt, braucht eine Weile doppelt so viel und zahlt dreifach
  stormTick(dt) {
    this.bossTick(); this.chatTick();
    const s = this.s; if (s.food > 0) s.food = Math.max(0, s.food - dt); if (s.rest > 0) s.rest = Math.max(0, s.rest - dt); if (this.storm > 0) { if ((this.storm -= dt) <= 0) { this.storm = 0; this.emit('stormend', { v: this.stormV }); } return; }
    if (this.busy || this.ghostOn || this.courierOn || this.deeds < 40 || !(this.rate > 0) || !Object.keys(s.net.d).length) return; s.stormT = (s.stormT ?? 300) - dt * this.mod('luck'); if (s.stormT <= 0) this.startStorm();
  },
  startStorm(t = 45) { const L = Object.keys(this.s.net.d); if (!L.length) return false; this.wave = L[Math.floor(this.rnd() * L.length)]; this.storm = this.stormL = t; this.stormV = 0; this.s.stormT = 460 + this.rnd() * 320; this.s.stats.storms = (this.s.stats.storms || 0) + 1; this.update(0); this.emit('storm', { k: this.wave }); return true; },
  // Einrichtung zum Anfassen
  noodles() { const v = Math.round(this.huntPay() * .25), s = this.s; if (s.credits < v) return { v }; s.credits -= v; s.food = this.friend('juno') ? 360 : 180; return { v, ok: true }; },
  ready(k, sec) { const s = this.s, T = s.fun ||= {}; if ((T[k] || 0) > s.stats.time) return false; T[k] = s.stats.time + sec; return true; },
  petCat() { if (!this.ready('cat', 150)) return 0; const v = Math.round(this.huntPay() * .4); this.earn(v); return v; },
  botGift() { if (!this.ready('bot', 280)) return null; const q = this.rnd() < .5 ? ['bridge', 1] : ['tray', 2]; this.give(...q); return { k: q[0], n: q[1] }; },
  // Nachtschicht: solange das Spiel zu ist, läuft alles gedrosselt weiter, höchstens vier Stunden
  awayPay(sec) { if (!(sec > 300)) return 0; this.update(0); return Math.round((this.gross || 0) * Math.min(sec, this.br('night') ? 43200 : 14400) * (this.br('night') ? 2 : 1) * (.08 + .01 * this.droneLv('bee'))); },
  // Kurierdrohne: lässt ein Paket mit Teilen, Geld und manchmal Kernen da
  courierTick(dt) { const s = this.s; if (this.ghostOn || this.courierOn || this.busy || this.deeds < 20) return; s.courT -= dt * this.mod('luck'); if (s.courT <= 0) this.callCourier(); },
  callCourier() { this.courierOn = true; this.s.courT = 330 + this.rnd() * 260; this.emit('courier'); return true; },
  courierLoot() {
    const s = this.s, v = Math.round(Math.max(14 * 1.5 ** (s.level - 1), (this.gross || 0) * 18)), out = [{ v }]; this.earn(v); const TT = ['cpu', 'ram', 'gpu'].filter(t => ITEMS[t + 1].lvl <= s.level), T = TT[Math.floor(this.rnd() * TT.length)]; let t = 1; while (ITEMS[T + (t + 1)] && ITEMS[T + (t + 1)].lvl < s.level) t++; if (t > 1 && this.rnd() < .6) t--; const k = T + t; this.give(k); out.push({ k, n: 1 });
    const x = this.rnd(); if (x < .3) { this.give('bridge', 2); out.push({ k: 'bridge', n: 2 }); } else if (x < .5) { this.give('tray', 4); out.push({ k: 'tray', n: 4 }); } else if (x < .75) { this.addCores(1); out.push({ core: 1 }); } s.stats.couriers = (s.stats.couriers || 0) + 1; this.emit('inv'); return out;
  },
  ghostTick(dt) { this.courierTick(dt); const s = this.s; if (this.courierOn) return; if (this.ghostOn || this.busy || this.deeds < 10) return; s.ghostT -= dt * this.mod('luck'); if (s.ghostT <= 0) this.callGhost(this.rnd() < .12); },
  callGhost(gold = false) { this.ghostOn = true; this.emit('ghost', { gold }); return true; },
  endGhost(caught, gold) { this.ghostOn = false; this.s.ghostT = 190 + this.rnd() * 200; if (!caught) return 0; const v = Math.round(Math.max(18 * 1.5 ** (this.s.level - 1), (this.gross || 0) * 25) * (gold ? 3 : 1)); this.s.stats.ghosts = (this.s.stats.ghosts || 0) + 1; this.earn(v); this.addCores(gold ? 4 : 1); return v; },
};

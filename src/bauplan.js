// Bauplan: Wer 15 Server von Hand gebaut hat, einen davon makellos, kopiert ganze Server samt Teilen mit einem Klick. Vorher gibt es mit C nur das leere Gehäuse.
// s.plan = Spielsekunde, seit der er gilt; s.stats.handbau zählt, d.hand merkt sich am Server, dass er schon gezählt wurde
import { ITEMS } from './data.js';
const info = k => ITEMS[k.split('|')[0]] || {}, DIRS = [{ u: [1, 0], n: [0, 1] }, { u: [0, -1], n: [1, 0] }, { u: [-1, 0], n: [0, -1] }, { u: [0, 1], n: [-1, 0] }];
export const PLAN = { n: 15, rack: 60 };
export const BAUPLAN = {
  planDa() { return !!this.s.plan; },
  // Makellos: Prozessor, Speicher und Grafik stecken, Strom und Netz liegen beide mit drei Sternen
  makellos(d) { return !!(d.parts?.cpu && d.parts.ram && d.parts.gpu && ['p', 'n'].every(a => this.used?.get(`${d.id}:${a}`)?.q?.stars === 3)); },
  // Ein Server gilt als gebaut, sobald Prozessor und Speicher drinstecken
  handbau(d) { if (d.hand || !d.parts?.cpu || !d.parts.ram) return; d.hand = 1; const st = this.s.stats; st.handbau = (st.handbau || 0) + 1; this.planTest(); },
  planStand() { return [Math.min(PLAN.n, this.s.stats.handbau || 0), PLAN.n]; },
  planTick(dt) { if ((this.gzT = (this.gzT || 0) - dt) <= 0) { this.gzT = 2; if (!this.s.fremd) for (const { d } of this.dev.values()) if (d.on && d.parts && !d.gz) { d.gz = 1; const st = this.s.stats; if ((st.server = (st.server || 0) + 1) === PLAN.rack) { this.merkNeu('Rackplan'); this.emit('rackplan'); } } } if (this.s.plan || (this.planT = (this.planT || 0) - dt) > 0) return; this.planT = 2; this.planTest(); },
  planTest() { const s = this.s; if (s.plan || (s.stats.handbau || 0) < PLAN.n) return false; const q = [...this.dev.values()].find(x => this.makellos(x.d)); if (!q) return false; s.plan = Math.max(1, Math.round(s.stats.time)); this.merk('Bauplan'); this.emit('bauplan', { d: q.d, e: q.e }); return true; },
  // Ab 60 Servern insgesamt gilt der Plan für ein ganzes Rack samt Kabeln darin. Leitungen nach draußen legst du selbst
  rackPlanDa() { return !!this.s.plan && (this.s.stats.server || 0) >= PLAN.rack; },
  rackTeile(e) { return [e.item || 'rack', ...e.devs.filter(d => info(d.item).cat !== 'rare' && d.item !== 'miet').map(d => this.packed(d).split('|').filter(p => !/^oc\d/.test(p)).join('|'))]; },
  rackPreis(e) { const T = this.rackTeile(e).map(k => this.cloneCost(k)); return { v: T.reduce((a, q) => a + q.v, 0), lvl: Math.max(...T.map(q => q.lvl)), n: T.length - 1 }; },
  rackKopie(e, cx, cz, rot) {
    const s = this.s, q = this.rackPreis(e); if (!this.rackPlanDa() || s.credits < q.v || s.level < q.lvl || !this.ent.has(e.id) || !this.canPlace(e.item || 'rack', cx, cz, rot)) return null; s.credits -= q.v;
    const neu = { id: this.id(), kind: 'rack', item: e.item || 'rack', cx, cz, rot, devs: [], temp: 22 }, ID = new Map(), mitte = o => { const f = o.rot % 2 ? [1, 2] : [2, 1]; return [(o.cx + f[0] / 2) * 24, (o.cz + f[1] / 2) * 24]; };
    for (const d of e.devs) { if (info(d.item).cat === 'rare' || d.item === 'miet') continue; const x = { id: this.id(), item: d.item, slot: d.slot }; if (d.parts) { x.parts = { ...d.parts }; x.t = 0; x.hand = 1; if (d.rolle) x.rolle = d.rolle; delete x.parts.oc; } ID.set(String(d.id), String(x.id)); neu.devs.push(x); }
    const [ox, oz] = mitte(e), [nx, nz] = mitte(neu), D = DIRS[e.rot], N = DIRS[rot], turn = p => { const a = p[0] - ox, b = p[2] - oz, u = a * D.u[0] + b * D.u[1], n = a * D.n[0] + b * D.n[1]; return [nx + u * N.u[0] + n * N.n[0], p[1], nz + u * N.u[1] + n * N.n[1]]; }, key = k => { const [a, b] = k.split(':'), i = ID.get(a); return i && i + ':' + b; };
    s.ents.push(neu); let n = 0; for (const c of [...s.cables]) { const a = key(c.a), b = key(c.b); if (!a || !b || c.br) continue; const { q: _, ...r } = c; s.cables.push({ ...r, id: this.id(), a, b, pts: c.pts.map(turn) }); n++; }
    this.rebuild(); this.update(0); this.tat('bau', 2, 'rackkopie'); this.emit('ent', neu); this.emit('cables'); return { e: neu, n, v: q.v };
  },
  // Was C an diesem Gegenstand wirklich kopiert
  planTeil(k) { return this.s.plan || !k.includes('|') ? k : k.split('|')[0]; },
};

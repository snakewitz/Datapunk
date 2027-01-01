// Bauplan: Wer 25 Server von Hand gebaut hat, einen davon makellos, kopiert ganze Server samt Teilen mit einem Klick. Vorher gibt es mit C nur das leere Gehäuse.
// s.plan = Spielsekunde, seit der er gilt; s.stats.handbau zählt, d.hand merkt sich am Server, dass er schon gezählt wurde
export const PLAN = { n: 25 };
export const BAUPLAN = {
  planDa() { return !!this.s.plan; },
  // Makellos: Prozessor, Speicher und Grafik stecken, Strom und Netz liegen beide mit drei Sternen
  makellos(d) { return !!(d.parts?.cpu && d.parts.ram && d.parts.gpu && ['p', 'n'].every(a => this.used?.get(`${d.id}:${a}`)?.q?.stars === 3)); },
  // Ein Server gilt als gebaut, sobald Prozessor und Speicher drinstecken
  handbau(d) { if (d.hand || !d.parts?.cpu || !d.parts.ram) return; d.hand = 1; const st = this.s.stats; st.handbau = (st.handbau || 0) + 1; this.planTest(); },
  planStand() { return [Math.min(PLAN.n, this.s.stats.handbau || 0), PLAN.n]; },
  planTick(dt) { if (this.s.plan || (this.planT = (this.planT || 0) - dt) > 0) return; this.planT = 2; this.planTest(); },
  planTest() { const s = this.s; if (s.plan || (s.stats.handbau || 0) < PLAN.n) return false; const q = [...this.dev.values()].find(x => this.makellos(x.d)); if (!q) return false; s.plan = Math.max(1, Math.round(s.stats.time)); this.merk('Bauplan'); this.emit('bauplan', { d: q.d, e: q.e }); return true; },
  // Was C an diesem Gegenstand wirklich kopiert
  planTeil(k) { return this.s.plan || !k.includes('|') ? k : k.split('|')[0]; },
};

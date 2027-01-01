// Meisterstücke: an jedem Ort eine Probe, ob man ihn wirklich im Griff hat. Scheitern kostet nichts.
// Die Nachtprobe in der Garage: acht Minuten lang müssen fünf Server laufen. Bauen, umstecken und Strom nachfüllen ist erlaubt.
// Fällt etwas aus, hält die Uhr an, und man hat eine Minute, um es zu retten.
import { ITEMS } from './data.js';
export const NACHT = { srv: 5, t: 480, gnade: 60 };
export const PROBE = { // Methoden für die Simulation. s.probe = { t Sekunden geschafft, aus Sekunden seit dem Ausfall }, s.m = { probe: { t Zeitpunkt, n Server } }
  probeOn() { return [...this.dev.values()].filter(x => x.d.parts && x.d.on).length; },
  // Warum geht es gerade nicht? null: es kann losgehen
  probeWhy() {
    const s = this.s, L = [...this.dev.values()].map(x => x.d).filter(d => d.parts), on = this.probeOn(); if (s.probe) return 'Läuft schon'; if (on < NACHT.srv) return `${on} von ${NACHT.srv} Servern laufen`; if (L.some(d => this.broken(d.id)) || this.faults) return 'Erst die Störung beheben'; if (s.cables.length && this.outage) return 'Draußen ist gerade Stromausfall'; return null;
  },
  // Reicht der Strom? Rechnet vor, wie lange jede Quelle noch durchhält
  probeLast() { let m = Infinity, e = null; for (const g of this.gens || []) { const it = ITEMS[g.item]; if (!it.care || !g.load) continue; const t = g.charge * it.dur * (this.ab('schwung') ? 1.5 : 1) * (1 + this.leg('tank')) / Math.max(.25, Math.min(1, g.load / it.cap)) + (g.turbo > 0 ? g.turbo : 0) + (this.ab('nach') ? 90 : 0); if (t < m) { m = t; e = g; } } return { t: m, e }; },
  probeStart() { if (this.probeWhy()) return false; this.s.probe = { t: 0, aus: 0 }; this.emit('probe', { st: 'an', n: this.probeOn() }); return true; },
  probeStop(t, auto) { const q = this.s.probe; if (!q) return false; delete this.s.probe; this.s.stats.proben = (this.s.stats.proben || 0) + 1; this.emit('probe', { st: 'aus', t: q.t, why: t, auto }); return true; },
  // Was ist ausgefallen? In einem Satz, mit Name
  probeGrund() {
    const g = (this.gens || []).find(e => !e.on && (e.trip || ITEMS[e.item].care && !e.charge)); if (g) return g.trip ? `${ITEMS[g.item].name} ist überlastet.` : `${ITEMS[g.item].name} ist leer. ${ITEMS[g.item].care} hilft.`;
    const L = [...this.dev.values()].map(x => x.d), d = L.find(d => d.parts?.cpu && d.parts.ram && !d.on); if (L.some(d => d.trip)) return 'Eine Stromleiste ist überlastet.'; if (!d) return `Es laufen nur noch ${this.probeOn()} Server.`; return this.broken(d.id) ? 'Ein Server hat eine Störung.' : !d.pow ? 'Ein Server hat keinen Strom.' : !d.net ? 'Ein Server hat kein Netz.' : 'Ein Server ist ausgefallen.';
  },
  probeTick(dt) {
    const s = this.s, q = s.probe; if (!q) return; const on = this.probeOn();
    if (on < NACHT.srv) { const war = q.aus || 0; q.aus = war + dt; if (!war) this.emit('probe', { st: 'halt', why: this.probeGrund() }); if (q.aus > NACHT.gnade) this.probeStop(this.probeGrund(), 1); return; }
    if (q.aus) { q.aus = 0; this.emit('probe', { st: 'weiter' }); }
    q.t += dt; if (q.t < NACHT.t) return; delete s.probe; const first = !s.m.probe; s.m.probe = { t: Math.round(s.stats.time), n: on }; const v = Math.round(this.lohn(first ? 6 : 2)); this.earn(v, 'extra'); if (first) { this.tat('meister', 1, 'm:probe'); this.merk('Meisterstück: Nachtprobe'); this.give('crate', 2, 'Nachtprobe'); } this.emit('probe', { st: 'gut', v, n: on, first });
  },
};

// Wandverteiler: bündelt mehrere Stromquellen auf eine Kupferschiene und teilt sie auf Racks auf, daneben dasselbe fürs Netz.
// Er hängt an der Wand und braucht keinen Bodenplatz. Im Gehäuse stecken Akkuzellen, die Überschuss aufheben und einspringen, wenn eine Quelle fehlt.
// Ausgänge haben einen Rang: A1 ist am wichtigsten. Reicht der Strom nicht, trennt der Verteiler die hinteren zuerst. Nur wenn zu viel über die Schiene läuft, fällt der große Hebel.
import { ITEMS } from './data.js';
import { TAG } from './wolken.js';
export const WV = { y0: 60, y1: 87, t: 7, b: 23, py: 54, unten: 49, tief: .175 }; // Gehäuse von y0 bis y1, t tief, halb b breit. Buchsen auf Höhe py
export const VERT = { h_1: { gi: 2, go: 3, ni: 1, no: 3, z: 2 }, h_2: { gi: 3, go: 4, ni: 1, no: 4, z: 3 }, h_3: { gi: 4, go: 6, ni: 2, no: 6, z: 4 }, h_4: { gi: 4, go: 6, ni: 2, no: 6, z: 5 }, h_5: { gi: 4, go: 6, ni: 2, no: 6, z: 6 } };
export const HUBS = Object.keys(VERT), VU = { gi: -22, go: -12, no: 3, ni: 18 }; // erste Buchse je Feld, danach alle zwei Rasterschritte
const WART = 4, ZU = 5, LADE = 240; // Sekunden bis zum Trennen, bis zum Zuschalten, bis eine leere Zelle voll ist
const KWH = 24 / TAG.lang / 1000; // Watt mal Sekunden in Kilowattstunden der Spieluhr
// Wo an der Wand Platz ist. Die Westwand ist das Fenster, die Ostwand ist nur in der Garage eine Wand
export function wandPlatz(r, i, cx, cz, rot) {
  if (rot === 0) return cz === 0 && cx >= 9 && cx + 1 < r.w; if (rot === 3) return i === 0 && cx === r.w - 1 && cz >= 0 && cz + 1 < r.d;
  if (rot !== 2 || cz !== r.d - 1 || cx < 4 || cx + 1 >= r.w) return false; const t = Math.min(r.w * .3 + .4, 7), a = cx * .6, b = a + 1.2; return b <= t - .95 || a >= t + .95; // Lieferklappe und Tür bleiben frei
}
// Aus einem Punkt an der Wand das passende Feld: [cx, cz, rot]
export const wandFeld = (r, x, z, n) => n[2] === 1 ? [Math.round(x / .6 - 1), 0, 0] : n[2] === -1 ? [Math.round(x / .6 - 1), r.d - 1, 2] : n[0] === -1 ? [r.w - 1, Math.round(z / .6 - 1), 3] : null;
export const VERTEIL = {
  hubs() { return this.hubL || []; },
  hubOpen() { return this.s.level >= ITEMS.h_1.lvl; },
  hubCap(e) { return ITEMS[e.item].cap * (this.ab('schiene') ? 1.25 : 1); },
  hubNet(e) { return ITEMS[e.item].net * (this.ab('schiene') ? 1.25 : 1); },
  zellMax(e) { return (e.zellen || []).reduce((a, k) => a + ITEMS[k].kwh, 0) * (this.ab('zellen') ? 1.5 : 1); },
  // Passt er hier hin? Davor darf nichts Hohes stehen, dort laufen die Kabel herunter
  hubPasst(cx, cz, rot, self) {
    const r = this.room; if (this.s.fremd || !wandPlatz(r, this.s.room, cx, cz, rot)) return false; const C = rot % 2 ? [[cx, cz], [cx, cz + 1]] : [[cx, cz], [cx + 1, cz]];
    return C.every(([x, z]) => { const h = this.wand.get(x + ',' + z), e = this.cells.get(x + ',' + z); return (!h || h === self) && (!e || this.niedrig(e.item || e.kind)); });
  },
  niedrig(k) { const q = ITEMS[k.split('|')[0]]; return q?.kind === 'deko' && (q.h || 1.4) <= 1.1; },
  // Eine Zelle hineinschieben oder wieder herausnehmen
  zelleRein(e, k) {
    if (e?.kind !== 'hub' || ITEMS[k]?.kind !== 'zelle') return 'Passt hier nicht'; if ((e.zellen ||= []).length >= VERT[e.item].z) return 'Alle Fächer sind voll'; if (ITEMS[k].stufe > +e.item.slice(-1)) return 'Dafür braucht der Verteiler eine höhere Stufe'; if (!this.take(k)) return 'Keine Zelle im Gepäck';
    e.zellen.push(k); this.s.tut.zelle = 1; this.tat('teil', 1, 'zelle:' + k); this.update(0); this.emit('hub', { st: 'rein', e, i: e.zellen.length - 1 }); return null;
  },
  zelleRaus(e, i) { const k = e.zellen?.[i]; if (!k) return null; const v = this.zellMax(e); e.zellen.splice(i, 1); e.kw = v ? (e.kw || 0) * this.zellMax(e) / v : 0; this.give(k); this.update(0); this.emit('hub', { st: 'raus', e, i }); return k; },
  // Ein Ausgang an oder aus
  hubSchalt(e, i) { if (i < 0 || i >= VERT[e.item].go) return false; const Z = e.zu ||= [], j = Z.indexOf(i); if (j < 0) Z.push(i); else Z.splice(j, 1); e.weg = (e.weg || []).filter(q => q !== i); this.update(0); this.emit('hub', { st: 'schalt', e, i, an: j >= 0 }); return true; },
  hubHebel(e) { if (!e.trip) return false; e.trip = false; e.over = 0; e.weg = []; this.s.stats.repairs++; this.tat('fix', 1, 'hebel'); this.update(0); this.emit('hub', { st: 'hebel', e }); return true; },
  // Nächste Stufe: das alte Gehäuse zählt mit seinem Verkaufswert, Kabel und Zellen bleiben
  hubUp(e) { const k = HUBS[HUBS.indexOf(e.item) + 1]; return k ? { k, lvl: ITEMS[k].lvl, v: Math.max(1, ITEMS[k].price - this.sellValue(e.item)) } : null; },
  hubUpWhy(e) { const q = this.hubUp(e); return !q ? 'Höchste Stufe' : this.s.level < q.lvl ? `Ab Level ${q.lvl}` : this.s.credits < q.v ? 'Zu wenig Credits' : null; },
  hubAusbau(e) { if (this.hubUpWhy(e)) return false; const q = this.hubUp(e); this.s.credits -= q.v; e.item = q.k; e.trip = false; e.over = 0; this.merkNeu('Kauf: ' + ITEMS[q.k].name); this.tat('bau', 2, 'hub:' + q.k); this.rebuild(); this.emit('ent', e); this.emit('hub', { st: 'stufe', e }); return true; },
  // ---------- Rechnung, aufgerufen aus update() ----------
  hubAus(e, o) { const i = +o.slice(1); return !!(e.zu?.includes(i) || e.weg?.includes(i)); },
  // Wer den Strom an dieser Buchse liefert: eine Quelle, ein Verteiler oder niemand
  quelle(key) { const c = this.used.get(key); if (!c || c.los) return null; const [id, o] = c.a.split(':'), e = this.ent.get(+id); return e?.kind === 'gen' ? e : e?.kind === 'hub' && !this.hubAus(e, o) ? e : null; },
  // Hängt die Buchse am Uplink, direkt oder über Verteiler? Liefert 'UPL', den Verteiler oder null
  netAn(key) { const c = this.used.get(key); if (!c || c.los) return null; const id = c.a.split(':')[0]; if (id === 'UPL') return 'UPL'; const e = this.ent.get(+id); return e?.kind === 'hub' && e.nan ? e : null; },
  // Verteiler von der Quelle zum Verbraucher sortiert. Ein Ring hätte keinen Anfang und bekommt nichts
  hubSort() {
    const H = this.s.ents.filter(e => e.kind === 'hub'), out = [], st = new Map(), von = (e, t) => { const V = VERT[e.item], L = []; for (let i = 0; i < V[t === 'p' ? 'gi' : 'ni']; i++) { const c = this.used.get(e.id + ':' + t + i), q = c && this.ent.get(+c.a.split(':')[0]); if (q?.kind === 'hub') L.push(q); } return L; };
    const go = e => { if (st.get(e)) return; st.set(e, 1); for (const q of [...von(e, 'p'), ...von(e, 'm')]) go(q); out.push(e); }; H.forEach(go); return out;
  },
  // Würde diese Leitung einen Ring schließen?
  hubRing(a, b, t) { const seen = new Set(), go = id => { if (id === b) return true; if (seen.has(id)) return false; seen.add(id); const e = this.ent.get(id); if (e?.kind !== 'hub') return false; const V = VERT[e.item]; for (let i = 0; i < V[t === 'power' ? 'gi' : 'ni']; i++) { const c = this.used.get(id + (t === 'power' ? ':p' : ':m') + i); if (c && go(+c.a.split(':')[0])) return true; } return false; }; return go(a); },
  hubAn() {
    const H = this.hubL = this.hubSort(), M = this.hubM = new Map(); for (const e of H) { e.on = false; e.nan = 0; }
    for (const e of H) { const V = VERT[e.item]; const x = { Q: [], N: [] }; M.set(e, x); for (let i = 0; i < V.gi; i++) { const q = this.quelle(e.id + ':p' + i); if (q && !x.Q.includes(q)) x.Q.push(q); } for (let i = 0; i < V.ni; i++) { const q = this.netAn(e.id + ':m' + i); if (q) x.N.push(q); }
      e.load = 0; e.nan = x.N.length; e.on = !e.trip && (x.Q.some(q => q.on) || e.kw > 0 && e.zellen?.length > 0); }
  },
  hubRest(dt) {
    const H = this.hubL; for (let n = H.length - 1; n >= 0; n--) {
      const e = H[n], V = VERT[e.item], cap = this.hubCap(e), max = this.zellMax(e); e.kw = Math.min(e.kw || 0, max); e.out = []; e.nout = []; e.nl = 0; let L = 0;
      for (let i = 0; i < V.go; i++) { const c = this.used.get(e.id + ':o' + i), v = c ? this.zieht(c) : 0; e.out.push(c ? v : null); L += v; } for (let i = 0; i < V.no; i++) { const c = this.used.get(e.id + ':n' + i), v = c ? this.zieht(c) : 0; e.nout.push(c ? v : null); e.nl += v; }
      if (!e.on) { e.load = 0; e.flow = []; e.zell = 0; e.zieh = 0; e.frei = 0; if (!e.trip) e.weg = []; continue; } e.load = L;
      const on = this.hubM.get(e).Q.filter(q => q.on), A = on.map(q => Math.max(0, (q.kind === 'hub' ? this.hubCap(q) : ITEMS[q.item].cap) - (q.load || 0))), sp = on.map(q => !!ITEMS[q.item].kwh), sum = b => A.reduce((a, v, i) => a + (sp[i] === b ? v : 0), 0), F = A.map(() => 0);
      const nimm = (w, b) => { const S = sum(b), t = Math.min(w, S); if (t > 0) A.forEach((v, i) => { if (sp[i] === b) { const x = t * v / S; F[i] += x; A[i] -= x; } }); return t; };
      let need = Math.min(L, cap * 1.6); need -= nimm(need, false); need -= nimm(need, true); const Z = e.kw > 0 ? Math.min(need, cap) : 0; need -= Z; e.fehlt = need; e.zell = -Z;
      if (!Z && max && e.kw < max * .9999) { const w = Math.min(sum(false), Math.max(0, cap - L), max / KWH / LADE); nimm(w, false); e.zell = w; }
      on.forEach((q, i) => { q.load = (q.load || 0) + F[i]; }); e.flow = on.map((q, i) => [q.id, F[i]]); e.zieh = L + Math.max(0, e.zell); e.frei = sum(false) + sum(true) + (e.kw > max * .1 ? cap * .5 : 0);
      if (!dt) continue; if (e.zell) { const was = e.kw; e.kw = Math.max(0, Math.min(max, e.kw + e.zell * dt * KWH)); if (was && !e.kw) this.emit('hub', { st: 'leer', e }); if (was < max * .999 && e.kw >= max * .999) this.emit('hub', { st: 'voll', e }); }
      if (L > cap * 1.001) { e.over = (e.over || 0) + dt; if (e.over > WART) { e.trip = true; e.over = 0; e.back = 30; this.emit('hub', { st: 'aus', e }); this.emit('alert', { t: 'Der Hebel am Wandverteiler ist gefallen. Zu viel Last auf der Kupferschiene.', bad: 1 }); } } else e.over = 0;
      const W = e.weg ||= [], U = e.wl ||= {}; // zu wenig Strom: die unwichtigsten Ausgänge zuerst vom Netz nehmen und später von selbst wieder zuschalten
      if (e.fehlt > cap * .001 && !e.trip) { e.zt = 0; if ((e.ft = (e.ft || 0) + dt) > WART) { e.ft = 0; for (let i = V.go - 1; i >= 0; i--) if (e.out[i] > 0 && !this.hubAus(e, 'o' + i)) { U[i] = e.out[i]; W.push(i); this.emit('hub', { st: 'weg', e, i }); this.emit('alert', { t: `Zu wenig Strom: Der Wandverteiler hat Ausgang A${i + 1} getrennt.`, bad: 1 }); break; } } }
      else { e.ft = 0; if (W.length) { const i = Math.min(...W); if (e.frei > (U[i] || 0) * 1.05 && L + (U[i] || 0) <= cap) { if ((e.zt = (e.zt || 0) + dt) > ZU) { e.zt = 0; e.weg = W.filter(q => q !== i); this.emit('hub', { st: 'da', e, i }); } } else e.zt = 0; } }
    }
    for (const e of H) { if (e.trip && dt && this.ab('wieder') && (e.back = (e.back ?? 30) - dt) <= 0) { e.trip = false; e.over = -30; this.emit('zurueck', e.id); } const c = this.hubNet(e) * e.nan / VERT[e.item].ni, N = this.hubM.get(e).N, v = N.length ? N.reduce((a, q) => a + (q === 'UPL' ? 1 : q.nF ?? 1), 0) / N.length : 1; e.nF = e.nan ? (e.nl > c ? c / e.nl : 1) * v : 1; }
  },
  // Was an einer Leitung hängt, in Watt oder TB/s
  zieht(c) {
    const id = +c.b.split(':')[0], x = this.dev.get(id), e = x ? null : this.ent.get(id), net = c.type === 'net'; if (e?.kind === 'hub') return net ? e.nl || 0 : e.zieh || 0; if (e) return e.on ? ITEMS[e.item].watt + this.pumpe(e) : 0; if (!x) return 0;
    const d = x.d, k = ITEMS[d.item.split('|')[0]].kind; if (k === 'pdu' || k === 'switch') return d.load || 0; if (net) return c.b === d.an ? d.nr || 0 : 0; return c.b === d.ap ? d.pr || 0 : 0;
  },
  // Wie stark der Verteiler das Netz dieses Geräts bremst
  netF(d) { const h = d && d.nh && this.ent.get(d.nh); return h?.kind === 'hub' ? h.nF ?? 1 : 1; },
};

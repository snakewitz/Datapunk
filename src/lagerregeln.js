// Der Lagerschrank: ein Möbelstück im Raum, das Teile aufhebt, die im Gepäck nur stören. Anfangs passen 40 Stück hinein, ausgebaut viel mehr.
// Es gibt einen einzigen, sein Inhalt gehört zum Spielstand und zieht mit um. Die Schmelze rechnet ihn mit, solange er steht.
import { ITEMS } from './data.js';
export const LPLATZ = [40, 100, 250, 600, 1500], LSTUFE = [0, 5, 9, 14, 20], LMIN = [0, 3, 5, 8, 12]; // Plätze, ab Level, Preis in Minuten Lohn
export const LAGER = {
  lagerInit() { return this.s.lager ||= { i: {}, lv: 0 }; },
  lagerDa() { return this.s.ents.some(e => e.item === 'd_lager'); },
  lagerN() { return Object.values(this.s.lager?.i || {}).reduce((a, b) => a + b, 0); },
  lagerMax() { return Math.round(LPLATZ[this.lagerInit().lv] * (this.ab('nacht') ? 1.5 : 1)); },
  lagerNext() { const n = this.lagerInit().lv + 1; return n < LPLATZ.length ? { platz: LPLATZ[n] * (this.ab('nacht') ? 1.5 : 1), lvl: LSTUFE[n], v: Math.round(this.lohn(LMIN[n])) } : null; },
  lagerAus() { const q = this.lagerNext(); if (!q || this.s.level < q.lvl || this.s.credits < q.v) return false; this.s.credits -= q.v; this.s.lager.lv++; this.emit('lager', {}); return true; },
  darfRein(k) { return k !== 'crate' && k !== 'd_lager' && k !== 'shards'; },
  // Aus dem Gepäck in den Schrank, n Stück oder so viele, wie passen. Liefert, wie viele es waren
  lagern(k, n = 1) { const s = this.s, L = this.lagerInit(); n = Math.min(n, s.inv[k] || 0, this.lagerMax() - this.lagerN()); if (!this.lagerDa() || !this.darfRein(k) || n < 1) return 0; if (!(s.inv[k] -= n)) delete s.inv[k]; L.i[k] = (L.i[k] || 0) + n; this.emit('inv'); this.emit('lager', { k, n }); return n; },
  holen(k, n = 1) { const s = this.s, L = this.lagerInit(); n = Math.min(n, L.i[k] || 0); if (!this.lagerDa() || n < 1) return 0; if (!(L.i[k] -= n)) delete L.i[k]; s.inv[k] = (s.inv[k] || 0) + n; this.emit('inv'); this.emit('lager', { k, n: -n }); return n; },
  // Alle losen Teile auf einmal, die niedrigsten Stufen zuerst
  lagernAlle() { let n = 0; for (const k of Object.keys(this.s.inv).filter(k => ITEMS[k]?.part).sort((a, b) => ITEMS[a].tier - ITEMS[b].tier)) n += this.lagern(k, 1e9); return n; },
  // Für die Schmelze: was Gepäck und Schrank zusammen hergeben. Genommen wird zuerst aus dem Schrank
  imLager(k) { return this.lagerDa() && this.s.lager?.i[k] || 0; },
  vorrat(k) { return (this.s.inv[k] || 0) + this.imLager(k); },
  ausVorrat(k) { const L = this.s.lager; if (!this.imLager(k)) return this.take(k); if (!--L.i[k]) delete L.i[k]; this.emit('lager', { k, n: -1 }); return true; },
};

// Chromhirn: Chrom vom Neuanfang schaltet dauerhafte Fähigkeiten frei. Der Bonus von 1 % je Chrom bleibt beim Ausgeben erhalten.
import { brOf } from './koennen.js';
// p: Lage im Hirn in Prozent, r: eine davon muss vorher drin sein, c: Kosten in Chrom
export const NODES = {
  start: { n: 'Startkapital', d: 'Du bekommst sofort ₵ 4.000, und nach jedem Neuanfang noch einmal.', c: 1, p: [50, 90], r: [], z: 'coin' },
  hand: { n: 'Ruhige Hand', d: 'Alle Minispiele sind eine Stufe leichter.', c: 1, p: [23, 71], r: ['start'], z: 'hand' },
  grip: { n: 'Großer Griff', d: 'Jeder Takt bringt 10 statt 8 % Leistung.', c: 2, p: [11, 47], r: ['hand'], z: 'grab' },
  heart: { n: 'Zweites Herz', d: 'In der Datenmine hast du ein Herz mehr.', c: 2, p: [31, 48], r: ['hand'], z: 'heart' },
  gold: { n: 'Goldfinger', d: 'Jedes dritte Mal Rang S bringt doppelt so viel Können.', c: 4, p: [19, 25], r: ['grip', 'heart'], z: 'star' },
  kit: { n: 'Reisegepäck', d: 'Zwei fertige Server, Stromleiste und Switch liegen im Gepäck. Jetzt und nach jedem Neuanfang.', c: 1, p: [50, 68], r: ['start'], z: 'case' },
  jobs: { n: 'Vierter Auftrag', d: 'Vier Aufträge laufen gleichzeitig statt drei.', c: 2, p: [50, 45], r: ['kit'], z: 'job' },
  lung: { n: 'Tiefe Lunge', d: 'Fünf Tauchgänge auf Vorrat statt drei.', c: 3, p: [40, 23], r: ['jobs'], z: 'dive' },
  night: { n: 'Nachtarbeit', d: 'Wenn das Spiel zu ist, arbeiten deine Server bis zu 14 statt 8 Stunden weiter.', c: 3, p: [61, 23], r: ['jobs'], z: 'moon' },
  luck: { n: 'Glücksbringer', d: 'Geister, Kurierdrohnen und Datenstürme kommen 25 % öfter.', c: 1, p: [77, 71], r: ['start'], z: 'luck' },
  hunt: { n: 'Viertes Kopfgeld', d: 'Vier Kopfgelder laufen gleichzeitig statt drei.', c: 2, p: [69, 48], r: ['luck'], z: 'aim' },
  crate: { n: 'Doppelter Boden', d: 'Jede vierte Beutekiste füllt sich nach dem Öffnen wieder auf.', c: 3, p: [89, 47], r: ['luck'], z: 'crate' },
  core: { n: 'Kernschmelze', d: 'Ein Überbleibsel aus alten Zeiten. Öffnet den Weg zum Überbewusstsein.', c: 4, p: [82, 25], r: ['hunt', 'crate'], z: 'core' },
  over: { n: 'Überbewusstsein', d: 'Jede Stufe gibt 2 % mehr Erlös, bis deine Andenken voll sind.', c: 5, add: 2, max: Infinity, p: [50, 5], r: ['gold', 'lung', 'night', 'core'], z: 'eye' },
};
const KIT = { pdu1: 1, sw1: 1, srv1: 2, cpu1: 2, ram1: 2 };
export const BRAIN = { // Methoden für die Simulation. s.brain = { Knoten: Stufe }, s.spent ausgegebenes Chrom
  br(k) { return Math.max(this.s.brain?.[k] || 0, +this.ab(brOf(k))); }, // manches davon gibt es auch auf der Könnens-Tafel
  get chromeFree() { return this.s.chrome - (this.s.spent || 0); },
  nodeCost(k) { const N = NODES[k]; return N.c + (N.add || 0) * (this.s.brain[k] || 0); },
  nodeOpen(k) { const N = NODES[k]; return !N.r.length || N.r.some(r => this.s.brain[r]); },
  nodeFull(k) { return (this.s.brain[k] || 0) >= (NODES[k].max || 1); },
  canNode(k) { return !!NODES[k] && this.nodeOpen(k) && !this.nodeFull(k) && this.chromeFree >= this.nodeCost(k); },
  nodesReady() { return Object.keys(NODES).filter(k => this.canNode(k)).length; },
  buyNode(k) { if (!this.canNode(k)) return false; this.s.spent = (this.s.spent || 0) + this.nodeCost(k); this.s.brain[k] = (this.s.brain[k] || 0) + 1; if (k === 'start') this.s.credits += 4000; if (k === 'kit') this.kitUp(); if (k === 'hunt') this.checkBounties(); this.update(0); return true; },
  kitUp() { for (const k in KIT) this.give(k, KIT[k]); },
  moveIn() { if (this.br('start')) this.s.credits += 4000; if (this.br('kit')) this.kitUp(); }, // nach dem Umzug
  get diveMax() { return 3 + 2 * this.br('lung'); },
  get jobMax() { return 3 + this.br('jobs'); },
  get huntMax() { return 3 + this.br('hunt'); },
  get brainMult() { return 1 + .02 * this.br('over'); },
};

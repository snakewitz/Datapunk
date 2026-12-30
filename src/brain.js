// Chromhirn: Chrom vom Umzug schaltet dauerhafte Fähigkeiten frei. Der Bonus von 5 % je Chrom bleibt beim Ausgeben erhalten.
// p: Lage im Hirn in Prozent, r: eine davon muss vorher drin sein, c: Kosten in Chrom
export const NODES = {
  start: { n: 'Startkapital', d: 'Du bekommst sofort ₵ 3.000, und nach jedem Neuanfang noch einmal.', c: 1, p: [50, 90], r: [], z: 'coin' },
  hand: { n: 'Ruhige Hand', d: 'Alle Minispiele sind eine Stufe leichter.', c: 1, p: [23, 71], r: ['start'], z: 'hand' },
  grip: { n: 'Großer Griff', d: 'Jeder Takt bringt 10 statt 8 % Leistung.', c: 2, p: [11, 47], r: ['hand'], z: 'grab' },
  heart: { n: 'Zweites Herz', d: 'In der Datenmine hast du ein Herz mehr.', c: 2, p: [31, 48], r: ['hand'], z: 'heart' },
  gold: { n: 'Goldfinger', d: 'Jeder Rang S bringt einen Kern ◈ mehr.', c: 4, p: [19, 25], r: ['grip', 'heart'], z: 'star' },
  kit: { n: 'Reisegepäck', d: 'Zwei fertige Server, Stromleiste und Switch liegen im Gepäck. Jetzt und nach jedem Neuanfang.', c: 1, p: [50, 68], r: ['start'], z: 'case' },
  jobs: { n: 'Vierter Auftrag', d: 'Vier Aufträge laufen gleichzeitig statt drei.', c: 2, p: [50, 45], r: ['kit'], z: 'job' },
  lung: { n: 'Tiefe Lunge', d: 'Fünf Tauchgänge auf Vorrat statt drei.', c: 3, p: [40, 23], r: ['jobs'], z: 'dive' },
  night: { n: 'Nachtarbeit', d: 'Wenn das Spiel zu ist, verdienen deine Server doppelt so viel, bis zu zwölf Stunden lang.', c: 3, p: [61, 23], r: ['jobs'], z: 'moon' },
  luck: { n: 'Glücksbringer', d: 'Geister, Kurierdrohnen und Datenstürme kommen 25 % öfter.', c: 1, p: [77, 71], r: ['start'], z: 'luck' },
  hunt: { n: 'Viertes Kopfgeld', d: 'Vier Kopfgelder laufen gleichzeitig statt drei.', c: 2, p: [69, 48], r: ['luck'], z: 'aim' },
  crate: { n: 'Doppelter Boden', d: 'Jede vierte Beutekiste füllt sich nach dem Öffnen wieder auf.', c: 3, p: [89, 47], r: ['luck'], z: 'crate' },
  core: { n: 'Kernschmelze', d: 'Jede Stufe Kernverstärker gibt 5 statt 3 % Erlös.', c: 4, p: [82, 25], r: ['hunt', 'crate'], z: 'core' },
  over: { n: 'Überbewusstsein', d: 'Jede Stufe gibt 10 % mehr Erlös. Ohne Obergrenze.', c: 5, add: 2, max: Infinity, p: [50, 5], r: ['gold', 'lung', 'night', 'core'], z: 'eye' },
};
const KIT = { pdu1: 1, sw1: 1, srv1: 2, cpu1: 2, ram1: 2 };
export const BRAIN = { // Methoden für die Simulation. s.brain = { Knoten: Stufe }, s.spent ausgegebenes Chrom
  br(k) { return this.s.brain?.[k] || 0; },
  get chromeFree() { return this.s.chrome - (this.s.spent || 0); },
  nodeCost(k) { const N = NODES[k]; return N.c + (N.add || 0) * this.br(k); },
  nodeOpen(k) { const N = NODES[k]; return !N.r.length || N.r.some(r => this.br(r)); },
  nodeFull(k) { return this.br(k) >= (NODES[k].max || 1); },
  canNode(k) { return !!NODES[k] && this.nodeOpen(k) && !this.nodeFull(k) && this.chromeFree >= this.nodeCost(k); },
  nodesReady() { return Object.keys(NODES).filter(k => this.canNode(k)).length; },
  buyNode(k) { if (!this.canNode(k)) return false; this.s.spent = (this.s.spent || 0) + this.nodeCost(k); this.s.brain[k] = this.br(k) + 1; if (k === 'start') this.s.credits += 3000; if (k === 'kit') this.kitUp(); if (k === 'hunt') this.checkBounties(); this.update(0); return true; },
  kitUp() { for (const k in KIT) this.give(k, KIT[k]); },
  moveIn() { if (this.br('start')) this.s.credits += 3000; if (this.br('kit')) this.kitUp(); }, // nach dem Umzug
  get diveMax() { return 3 + 2 * this.br('lung'); },
  get jobMax() { return 3 + this.br('jobs'); },
  get huntMax() { return 3 + this.br('hunt'); },
  get brainMult() { return 1 + .1 * this.br('over'); },
  get boostPer() { return this.br('core') ? .05 : .03; },
};

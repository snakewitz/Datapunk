// Megaprojekte: Bau an der ganzen Stadt. Fünf Stufen je Projekt, jede verlangt eine andere Lieferung, jede sieht man draußen, jede ist ein Andenken.
import { EIN, ITEMS } from './data.js';
export const MEGA = {
  licht: { n: 'Stadt der Lichter', d: 'Gib jedem dunklen Fenster wieder Strom. Jede Stufe macht die Stadt heller und bunter.', c: EIN[3] * 12, lvl: 10, col: '#ffd92e', leg: 'l_jar' },
  halo: { n: 'Der Halo', d: 'Ein Ring aus Licht am Himmel, so groß wie die Innenstadt. Jede Stufe schließt ein Fünftel.', c: EIN[5] * 12, lvl: 16, col: '#12dfff', leg: 'l_halo' },
  drache: { n: 'Der Himmelsdrache', d: 'Das größte Hologramm der Welt. Er schläft nie und kommt an jedem Fenster vorbei.', c: EIN[7] * 12, lvl: 22, col: '#ff5a3c', leg: 'l_scale' },
  mond: { n: 'Der zweite Mond', d: 'Die Neonstadt bekommt einen eigenen Mond. Auf ihm steht dein Name.', c: EIN[8] * 14, lvl: 25, col: '#c9a0ff', leg: 'l_moon' },
  stern: { n: 'Der letzte Stern', d: 'Zünde über der Stadt einen echten Stern. Ganz dunkel wird es danach nie wieder.', c: EIN[10] * 10, lvl: 31, col: '#ff9a4a', leg: 'l_star' },
};
export const MGROW = 1.5, MEGAB = .012, MST = 5;
// Was die Stufen verlangen: erst Geld, dann Bauteile, dann gelöste Fälle, dann freien Strom, und fürs Einschalten noch einmal Geld
export const LIEF = ['geld', 'teile', 'faelle', 'strom', 'geld'], STROM = .2;
const NR = Object.keys(MEGA);
export const MEGAS = {
  megaSt(k) { return this.s.mega?.[k]?.st || 0; },
  megaArt(k) { return LIEF[this.megaSt(k)]; },
  megaTier(k) { return 2 + 2 * NR.indexOf(k); }, // ab welcher Stufe Bauteile zählen
  megaNeed(k) { const st = this.megaSt(k), i = NR.indexOf(k); return st >= MST ? 0 : { geld: Math.round(MEGA[k].c * MGROW ** st), teile: 12 + 4 * i, faelle: 8 + 2 * i, strom: 360 + 60 * i }[LIEF[st]]; },
  megaHave(k) { return this.s.mega?.[k]?.v || 0; },
  megaN() { let n = 0; for (const k in MEGA) n += this.megaSt(k); return n; },
  megaOffen(k) { return !!MEGA[k] && this.s.level >= MEGA[k].lvl && this.megaSt(k) < MST; },
  megaPay(k, part = 1) { if (!this.megaOffen(k) || this.megaArt(k) !== 'geld') return 0; const v = Math.floor(Math.min(this.s.credits * part, this.megaNeed(k) - this.megaHave(k))); if (v < 1) return 0; this.s.credits -= v; return this.megaPlus(k, v); },
  // Bauteile, die man liefern könnte: aus Gepäck und Lagerschrank, das Einfachste zuerst
  megaTeile(k) { const t = this.megaTier(k); return Object.keys(ITEMS).filter(x => ITEMS[x].part && ITEMS[x].tier >= t && this.vorrat(x) > 0).sort((a, b) => ITEMS[a].tier - ITEMS[b].tier || ITEMS[a].price - ITEMS[b].price); },
  megaGib(k) { if (!this.megaOffen(k) || this.megaArt(k) !== 'teile') return 0; let n = Math.ceil(this.megaNeed(k) - this.megaHave(k)), da = 0; for (const x of this.megaTeile(k)) while (n > 0 && this.ausVorrat(x)) { n--; da++; } return da ? this.megaPlus(k, da) : 0; },
  megaFall() { for (const k in MEGA) if (this.megaOffen(k) && this.megaArt(k) === 'faelle') this.megaPlus(k, 1); },
  // Stromprobe: läuft, solange genug Strom übrig ist. Wird es knapp, wartet sie einfach
  get megaWatt() { return Math.round((this.wattCap || 0) * STROM); },
  megaStrom(k) { if (!this.megaOffen(k) || this.megaArt(k) !== 'strom') return 0; const q = (this.s.mega ||= {})[k]; for (const x in this.s.mega) if (x !== k) delete this.s.mega[x].an; q.an = q.an ? 0 : 1; return 1; },
  megaTick(dt) { for (const k in this.s.mega || {}) { const q = this.s.mega[k]; if (!q.an) continue; if (this.megaArt(k) !== 'strom') { delete q.an; continue; } q.wart = this.wattCap && this.spare >= this.megaWatt ? 0 : 1; if (!q.wart) this.megaPlus(k, dt); } },
  megaPlus(k, v) { const q = (this.s.mega ||= {})[k] ||= { st: 0, v: 0 }; q.v += v; if (q.v < this.megaNeed(k) - (this.megaArt(k) === 'geld' ? 1 : 1e-6)) return 1; this.megaUp(k); return 2; },
  megaUp(k) { const q = (this.s.mega ||= {})[k] ||= { st: 0, v: 0 }; q.v = 0; delete q.an; q.st++; const core = 3 + q.st * 2; this.addCores(core); this.s.stats.megas = (this.s.stats.megas || 0) + 1; this.merk(`${MEGA[k].n}, Stufe ${q.st}`); this.emit('mega', { k, st: q.st, core }); if (q.st === MST) this.legGive(MEGA[k].leg); },
};

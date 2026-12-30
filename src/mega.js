// Megaprojekte: Geld für die ganze Stadt. Fünf Stufen je Projekt, jede sieht man draußen, jede bringt für immer mehr Erlös.
export const MEGA = {
  licht: { n: 'Stadt der Lichter', d: 'Gib jedem dunklen Fenster wieder Strom. Jede Stufe macht die Stadt heller und bunter.', c: 400000, lvl: 9, col: '#ffd92e', leg: 'l_jar' },
  halo: { n: 'Der Halo', d: 'Ein Ring aus Licht am Himmel, so groß wie die Innenstadt. Jede Stufe schließt ein Fünftel.', c: 20000000, lvl: 13, col: '#12dfff', leg: 'l_halo' },
  drache: { n: 'Der Himmelsdrache', d: 'Das größte Hologramm der Welt. Er schläft nie und kommt an jedem Fenster vorbei.', c: 900000000, lvl: 16, col: '#ff5a3c', leg: 'l_scale' },
  mond: { n: 'Der zweite Mond', d: 'Die Neonstadt bekommt einen eigenen Mond. Auf ihm steht dein Name.', c: 30000000000, lvl: 19, col: '#c9a0ff', leg: 'l_moon' },
  stern: { n: 'Der letzte Stern', d: 'Zünde über der Stadt einen echten Stern. Ganz dunkel wird es danach nie wieder.', c: 600000000000, lvl: 22, col: '#ff9a4a', leg: 'l_star' },
};
export const MGROW = 3.2, MEGAB = .06, MST = 5;
export const MEGAS = {
  megaSt(k) { return this.s.mega?.[k]?.st || 0; },
  megaNeed(k) { const st = this.megaSt(k); return st >= MST ? 0 : Math.round(MEGA[k].c * MGROW ** st); },
  megaHave(k) { return this.s.mega?.[k]?.v || 0; },
  megaN() { let n = 0; for (const k in MEGA) n += this.megaSt(k); return n; },
  megaPay(k, part = 1) {
    if (!MEGA[k] || this.s.level < MEGA[k].lvl || this.megaSt(k) >= MST) return 0; const q = (this.s.mega ||= {})[k] ||= { st: 0, v: 0 }, v = Math.floor(Math.min(this.s.credits * part, this.megaNeed(k) - q.v)); if (v < 1) return 0; this.s.credits -= v; q.v += v; let up = 0;
    if (q.v >= this.megaNeed(k) - 1) { q.v = 0; q.st++; up = 1; const core = 3 + q.st * 2; this.addCores(core); this.s.stats.megas = (this.s.stats.megas || 0) + 1; this.emit('mega', { k, st: q.st, core }); if (q.st === MST) this.legGive(MEGA[k].leg); } return up ? 2 : 1;
  },
};

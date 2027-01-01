// Die Reiter der Kommandozentrale. Alle Aufträge gibt es nur hier.
export const BOARD = [['sum', 'Überblick', '#12dfff'], ['net', 'Stadtnetz', '#ffd92e'], ['work', 'Aufträge', '#ff2f6d'], ['cafe', 'Netzcafé', '#ff2fa8'], ['glas', 'Glashaus', '#ff8a1f'], ['stell', 'Stellwerk', '#ffb02e'], ['hunt', 'Kopfgelder', '#ffb31f'], ['rent', 'Mieter', '#3dff9e'], ['mine', 'Datenmine', '#4f9dff'], ['boss', 'Endgegner', '#b48bff']];
export const CMD = { x: 1.85, jobs: 2.58 }; // Mitte der Wand und linker Rand des Auftragsfelds, in Metern
export const boardOpen = (g, k) => k === 'cafe' ? g.spielOpen() : k === 'glas' ? g.abwOpen() : k === 'stell' ? g.stellOpen() : k === 'hunt' ? g.huntOpen() : k === 'rent' ? g.rentOpen() : k === 'mine' ? g.diveOpen() : k === 'boss' ? g.bossOpen() : true;
// Wo wartet gerade etwas? Der Text steht auch auf der Wand
export function waits(g) {
  const s = g.s, w = {}; if (s.net.pick.length) w.net = s.net.pick.length > 1 ? `${s.net.pick.length} Karten zu wählen` : 'Eine Karte wartet'; const tx = s.tix?.L || []; if (tx.length) w.work = tx.length > 1 ? `${tx.length} Tickets warten` : `${tx[0].c.split(',')[0]} braucht Hilfe`; else if (s.jobs.some(j => j.type === 'route')) w.work = 'Ein Netz will geknackt werden'; else if (s.offers.length && s.jobs.length < g.jobMax) w.work = `${s.offers.length} ${s.offers.length === 1 ? 'neues Angebot' : 'neue Angebote'}`;
  if (g.spielOpen()) { const f = g.abendInit(); if (f.stau > 0) w.cafe = 'Eine Leitung ist voll'; else if (s.room === 2 && !s.m.turnier && !g.turnWhy() && g.kapaz() > 190) w.cafe = 'Bereit für den Turnierabend'; }
  if (g.abwOpen()) { const f = g.filmInit(); if (f.L.length && !f.c && !f.prem && g.bilder().length) w.glas = 'Drei Filmaufträge warten'; else if (s.room === 3 && !s.m.premiere && !g.premWhy() && !g.premHeiss().length) w.glas = 'Bereit für die Premiere'; }
  if (g.stellOpen()) { if (s.gross?.i != null) w.stell = 'Ein Standort ist ausgefallen'; else if (g.garOpen() && g.garInit().L.length < 3 && g.garFrei().length && g.garViertel().length) w.stell = 'Ein Garantievertrag ist frei'; else if (s.room === 4 && !s.m.stecker && !g.testWhy()) w.stell = 'Bereit für den Steckertest'; }
  if (g.huntOpen() && s.inv.crate) w.hunt = 'Beutekiste in der Klappe'; if (g.rentOpen()) { if (g.rentRacks().some(e => e.ten.buf > g.rentCap(e) * .5)) w.rent = 'Miete abholen'; else if (g.rentFree().length && g.seekers().length) w.rent = 'Neuer Mieter gesucht'; }
  if (g.bossOpen() && !g.bossWait()) w.boss = 'Endgegner bereit'; if (g.diveOpen() && g.diveSync().n > 0) w.mine = 'Datenmine offen'; return w;
}

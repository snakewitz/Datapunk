// Zwei Spielstände nebeneinander. Platz 1 heißt so wie immer, Platz 2 bekommt eine Endung. Einstellungen gelten für beide.
const AN = 'datapunk.platz', get = k => { try { return localStorage.getItem(k); } catch { return null; } }; // in den Tests gibt es keinen Browserspeicher
export const PNR = get(AN) === '2' ? 2 : 1, PLATZ = PNR === 2 ? '.2' : '';
const ende = n => n === 2 ? '.2' : '';
export function platzWahl(n) { localStorage.setItem(AN, +n === 2 ? '2' : '1'); }
export function platzInfo(n) { // null: dort liegt noch nichts
  try { const s = JSON.parse(get('datapunk.save' + ende(n))); return s?.v ? { lv: s.level, room: s.room, t: s.stats?.time || 0, cr: s.credits, firm: s.firm || '' } : null; } catch { return null; }
}
export function platzLeer(n) { for (const k of ['save', 'backup', 'fotos', 'vor7']) localStorage.removeItem('datapunk.' + k + ende(+n)); }

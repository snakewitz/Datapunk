// Zweite Aufgabe: Wegvorschläge beim Kabelziehen (w, s, a, L), ein vorgezogenes Ziel (hin) und Kabel ausrichten (ids)
// Sucht im Hintergrund neue Wege für umgezogene Kabel, damit das Bild dabei nie stehen bleibt. Läuft als eigener Arbeiter neben dem Spiel
import { Game } from './sim.js';
let W = 0, V = null, Q = [], A = ''; const schritt = () => { const b = Q.shift(); if (!b) return; const r = V.bestWay(A, b); postMessage({ w: W, b, pts: r ? Game.simplify(r.pts.map(p => p.slice())) : null }); if (Q.length) setTimeout(schritt); };
onmessage = ({ data: { n, s, out, was, w, a, L: ziele, hin, ids } }) => {
  if (ids) { const g = new Game(s); for (const id of ids) { const c = g.s.cables.find(c => c.id === id); if (c && g.richte(c)) postMessage({ w, id, pts: c.pts }); } return postMessage({ w, fertig: 1 }); }
  if (hin) { if (w !== W) return; const leer = !Q.length, i = Q.indexOf(hin); if (i >= 0) Q.splice(i, 1); Q.unshift(hin); if (leer) schritt(); return; }
  if (w) { W = w; A = a; V = new Game(s); const leer = !Q.length; Q = ziele; if (leer && Q.length) setTimeout(schritt); return; }
  const g = new Game(s), old = new Map(was);
  for (const c of out) { const lost = g.relink([c]).length; postMessage({ n, id: c.id, pts: lost ? null : c.pts }); }
  g.indexCables(); const L = new Map(g.s.cables.map(c => [c.id, c.pts])); if (g.dodge(old)) for (const c of g.s.cables) if (L.get(c.id) !== c.pts) postMessage({ n, id: c.id, pts: c.pts, dodge: 1 });
  postMessage({ n, done: 1 });
};

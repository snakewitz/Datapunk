// Sucht im Hintergrund neue Wege für umgezogene Kabel, damit das Bild dabei nie stehen bleibt. Läuft als eigener Arbeiter neben dem Spiel
import { Game } from './sim.js';
onmessage = ({ data: { n, s, out, was } }) => {
  const g = new Game(s), old = new Map(was);
  for (const c of out) { const lost = g.relink([c]).length; postMessage({ n, id: c.id, pts: lost ? null : c.pts }); }
  g.indexCables(); const L = new Map(g.s.cables.map(c => [c.id, c.pts])); if (g.dodge(old)) for (const c of g.s.cables) if (L.get(c.id) !== c.pts) postMessage({ n, id: c.id, pts: c.pts, dodge: 1 });
  postMessage({ n, done: 1 });
};

// Minispiele zum Ausprobieren: jedes startet mit einem Übungsstand, der eigene Spielstand bleibt unberührt.
import { Game, newState } from './sim.js';
import { ITEMS } from './data.js';
import { exArt } from './explore.js';
import { drawn } from './icons.js';
// n: Name, d: was man tut, c: Farbe, art: Zeichnung oder ex: Bild von der Entdecken-Seite
export const MINIS = {
  route: { n: 'Netzknacker', d: 'Leitungen drehen', ex: 'route' },
  ticket: { n: 'Prüfgerät', d: 'Den Fehler einkreisen', ex: 'ticket' },
  archiv: { n: 'Archivwand', d: 'Sammlungen verstauen', c: '#ffb02e', art: '<path d="M6 6h48v48H6zM11 11v17h17V11zM32 11v8h17v-8zM32 23v26h7V35h10V23zM11 33v16h16V33z" fill-rule="evenodd"/>' },
  sort: { n: 'Sortiertisch', d: 'Teile einwerfen', ex: 'sort' },
  virus: { n: 'Virus', d: 'Eindringlinge wegklicken', c: '#3dff9e', art: '<path d="M30 14a16 16 0 100 32 16 16 0 000-32zM27 4h6v9h-6zM27 47h6v9h-6zM4 27h9v6H4zM47 27h9v6h-9zM10 14l4-4 7 7-4 4zM39 43l4-4 7 7-4 4zM10 46l7-7 4 4-7 7zM39 17l7-7 4 4-7 7zM22 25v7h6v-7zM32 25v7h6v-7z" fill-rule="evenodd"/>' },
  short: { n: 'Kurzschluss', d: 'Leiterbahnen schließen', c: '#ffd92e', art: '<path d="M20 5v12h-7v14a17 17 0 0013 16v9h8v-9a17 17 0 0013-16V17h-7V5h-7v12h-6V5zM33 22l-9 12h6l-2 9 9-12h-6z" fill-rule="evenodd"/>' },
  heat: { n: 'Überhitzung', d: 'Glut kühlen', c: '#ff7a4d', art: '<path d="M31 4c3 11 17 16 17 33a18 18 0 01-36 0c0-8 5-12 7-18 4 3 5 6 5 10 5-6 8-14 7-25zM30 34c-4 5-7 8-7 12a7 7 0 0014 0c0-4-3-7-7-12z" fill-rule="evenodd"/>' },
  load: { n: 'Überlastung', d: 'Im grünen Bereich klicken', c: '#19d8e8', art: '<path d="M5 44a25 25 0 0150 0v6H5zM30 27a17 17 0 00-17 16h12l15-16-7 17h14a17 17 0 00-17-17z" fill-rule="evenodd"/>' },
  spark: { n: 'Übertakten', d: 'Funken durchlenken', ex: 'oc' },
  crank: { n: 'Anwerfen', d: 'Seil ziehen, Schalter umlegen', ex: 'crank' },
  melt: { n: 'Schmelze', d: 'Pumpen und schmieden', ex: 'melt' },
  crate: { n: 'Beutekiste', d: 'Im richtigen Moment zuschlagen', ex: 'crate' },
  spray: { n: 'Graffiti', d: 'Schablonen aussprühen', ex: 'spray' },
  arcade: { n: 'Funkenflug', d: 'Spiel vom Automaten', ex: 'arcade' },
  mine: { n: 'Datenmine', d: 'Würfel finden, tauchen', ex: 'mine' },
  rennen: { n: 'Das Rennen', d: 'Im Ring drücken', c: '#c9a0ff', art: '<path d="M8 6h6v3h40l-8 13 8 13H14v23H8zM20 15v6h7v-6zM34 15v6h7v-6zM27 21v7h7v-7z" fill-rule="evenodd"/>' },
  gleis: { n: 'Großer Ausfall', d: 'Züge aufs richtige Gleis', c: '#ffb02e', art: '<path d="M6 46h16l16-26h16v8H42L30 47v7H6zM30 46h24v8H35zM10 10h18v18H10zM15 15v8h8v-8z" fill-rule="evenodd"/>' },
  boss: { n: 'Endgegner', d: 'Bomben zurückwerfen', ex: 'boss' },
};
export const HARD = { own: 'Meine Stufe', easy: 'Leicht', mid: 'Mittel', high: 'Schwer' }, LV = { easy: 2, mid: 6, high: 12 };
export const miniArt = k => MINIS[k].ex ? exArt(MINIS[k].ex) : drawn(MINIS[k].art, MINIS[k].c);
// Übungsstand: genug von allem, was ein Spiel verbraucht. Nichts davon kommt zurück.
export function practice(own, hard = 'own', rnd = Math.random) {
  const s = newState(), o = own.s, me = !LV[hard]; Object.assign(s, { level: me ? o.level : LV[hard], credits: 1e12, hi: o.hi || 0, light: { ...o.light }, gal: { ...o.gal }, look: structuredClone(o.look), boss: me ? o.boss || 0 : { easy: 0, mid: 3, high: 9 }[hard] + Math.floor(rnd() * 3), inv: { crate: 1, shards: 1 } });
  if (me) Object.assign(s, { tafel: { ...o.tafel }, brain: structuredClone(o.brain || {}) }); for (const k in ITEMS) if (/^(cpu|ram|gpu)\d$/.test(k)) s.inv[k] = 3; // zwei Racks mit je zwei Archiven für die Archivwand, sie laufen hier ohne Strom und Kabel
  for (const r of [0, 1]) s.ents.push({ id: 9000 + r, kind: 'rack', cx: 2 + r * 4, cz: 3, rot: 0, temp: 30, devs: [8, 2].map((slot, i) => ({ id: 9010 + r * 10 + i, item: 'srv2', slot, rolle: 'archiv', parts: { cpu: 'cpu2', ram: 'ram2', hdd: 'hdd2' } })) });
  const g = new Game(s), h = g.homeInit(); h.own = Math.max(1, h.own); for (const e of g.s.ents) for (const d of e.devs || []) if (d.rolle) Object.defineProperty(d, 'on', { get: () => true, set() {} }); g.newTicket(); for (let i = 0; i < 5; i++) g.archNeu(); return g;
}

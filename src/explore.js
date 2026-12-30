// Entdecken: alles, was man hier machen kann. Das erste Mal bringt je einen Kern.
import { ITEMS } from './data.js';
import { sticker, STICKERS } from './stickers.js';
const st = k => g => g.s.stats[k] > 0, any = o => Object.keys(o || {}).length > 0;
// n: Name, how: wo und womit, lv: ab Level, ok: schon gemacht?, to: passende Tabletseite oder die Kommandozentrale (cmd), j: Reiter dort, art: Sticker oder Zeichnung
export const EXPLORE = {
  sort: { n: 'Sortiertisch', how: 'Nimm einen Sortierauftrag an und kipp die Kiste am Tisch aus.', lv: 1, ok: st('sorted'), to: 'cmd', j: 'work', art: 'sorted', c: '#ff9a3d' },
  port: { n: 'Durchführung', how: 'Klick beim Kabelziehen auf eine Bürste im Kabelkanal. R wechselt, wo das Kabel wieder herauskommt.', lv: 1, ok: st('ports'), art: 'ports', c: '#ff6fae' },
  strip: { n: 'Server aufrüsten', how: 'Ziel auf einen Server und halt U für das nächste Gehäuse. R halten holt alle Teile heraus.', lv: 4, ok: st('cases'), art: '<path d="M8 34h44v18H8zM30 4l16 16H36v10H24V20H14z"/>', c: '#ffd92e' },
  fix: { n: 'Störungen beheben', how: 'Klick einen kaputten Server an. Jede Störung hat ihr eigenes Minispiel.', lv: 1, ok: st('repairs'), art: 'repairs', c: '#9d7bff' },
  crank: { n: 'Anlasser', how: 'Klick kurz auf eine Stromquelle, zum Beispiel dein Schwungrad.', lv: 1, ok: st('cranks'), art: 'cranks', c: '#19d8e8' },
  foto: { n: 'Kabelfoto', how: 'Drück P und fotografier dein schönstes Rack.', lv: 1, ok: st('fotos'), to: 'album', art: '<path d="M8 18h10l4-7h16l4 7h10v31H8zM30 23a10 10 0 100 20 10 10 0 000-20zm0 5a5 5 0 110 10 5 5 0 010-10z" fill-rule="evenodd"/>', c: '#7ff0ff' },
  spray: { n: 'Graffiti', how: 'Klick mit leerer Hand auf die Seite oder Rückwand eines Racks.', lv: 1, ok: st('sprays'), art: 'sprays', c: '#ff5c8d' },
  oc: { n: 'Übertakten', how: 'Ziel auf einen laufenden Server und drück B.', lv: 1, ok: st('ocs'), art: '<path d="M36 5L12 35h15l-5 20 26-32H33z"/>', c: '#ffd92e' },
  card: { n: 'Viertelkarten', how: 'Versorg ein Viertel voll, bis es eine Stufe wächst. An der Monitorwand wartet dann eine Karte.', lv: 1, ok: st('cards'), to: 'cmd', j: 'net', art: '<path d="M10 14l22-6 9 34-22 6zM36 12l16 5-9 33-9 2z"/>', c: '#ffd92e' },
  cool: { n: 'Kühlung', how: 'Schraub einen Kühler ins Rack, bevor die Server ins Schwitzen kommen.', lv: 2, ok: g => [...g.dev.values()].some(x => ITEMS[x.d.item].kind === 'cooler'), to: 'shop', art: '<path d="M27 6h6v48h-6zM7 21l3-5 43 23-3 5zM10 44l-3-5 43-23 3 5z"/>', c: '#9fe8ff' },
  route: { n: 'Netzknacker', how: 'Nimm den Auftrag „Netz knacken“ an und drück Loslegen.', lv: 2, ok: st('routes'), to: 'cmd', j: 'work', art: '<path d="M8 38h15V18h18V8h11v11H40v0H34v30H8zM41 34h11v17H41z"/>', c: '#6fe9d2' },
  chat: { n: 'Nachbarschaft', how: 'Drück N und antworte deinen Nachbarn.', lv: 2, ok: st('chats'), to: 'chat', art: 'chats', c: '#ff9ad5' },
  crate: { n: 'Beutekiste', how: 'Erledige ein Kopfgeld, dann wähl die Kiste im Gepäck und klick.', lv: 2, ok: st('crates'), to: 'cmd', j: 'hunt', art: '<path d="M8 22l22-12 22 12v5H8zM8 31h17v7h10v-7h17v20H8z"/>', c: '#ffb52e' },
  ghost: { n: 'Datengeist', how: 'Er spukt alle paar Minuten durch den Raum. Dreimal anklicken.', lv: 1, ok: st('ghosts'), art: 'ghosts', c: '#8ff3ff' },
  courier: { n: 'Kurierdrohne', how: 'Klopf an, wenn sie vor dir schwebt, und schnapp dir das Paket.', lv: 1, ok: st('couriers'), art: '<path d="M6 12h16v5H6zm32 0h16v5H38zM12 17h5v6h26v-6h5v6l-5 7H17l-5-7zM19 33h22v19H19z"/>', c: '#ff8a1f' },
  look: { n: 'Werkstatt', how: 'Drück L und kauf Kabelmäntel, Racklack oder eine neue Hand.', lv: 1, ok: g => ['cable', 'rack', 'hand'].some(t => any(g.s.look.own[t])), to: 'look', art: '<path d="M8 10h34v14H8zM45 14h9v18H36v6h5v16H26V38h5V27h18v-8h-4z"/>', c: '#ffb02e' },
  drone: { n: 'Drohnen', how: 'Kauf ab Level 6 in der Crew eine Drohne mit Kernen.', lv: 6, ok: g => any(g.s.drone), to: 'crew', art: '<path d="M30 20c10 0 17 6 17 15S40 51 30 51 13 44 13 35s7-15 17-15zM21 29v7h6v-7zm12 0v7h6v-7zM5 9h20v5H5zm30 0h20v5H35z" fill-rule="evenodd"/>', c: '#c9a4ff' },
  melt: { n: 'Schmelze', how: 'Kauf die Schmelze bei Racks & Trassen und wirf drei gleiche Teile hinein.', lv: 3, ok: st('melts'), to: 'shop', art: 'melts', c: '#ff7a4d' },
  arcade: { n: 'Spielautomat', how: 'Stell den Automaten aus der Einrichtung auf und klick ihn an.', lv: 3, ok: g => g.s.hi > 0, to: 'shop', art: '<path d="M27 26a10 10 0 116 0v11h-6zM10 38h40v15H10zm30 4a3.500 3.500 0 100 7 3.500 3.500 0 000-7z" fill-rule="evenodd"/>', c: '#ff4fd8' },
  rent: { n: 'Mieter', how: 'Vermiete ein Rack an einen Kunden und erfüll seine Wünsche.', lv: 4, ok: st('tenants'), to: 'cmd', j: 'rent', art: '<path d="M8 56V24L30 6l22 18v32H36V38H24v18z"/>', c: '#5dff9b' },
  mine: { n: 'Datenmine', how: 'Tauch ab und komm mit voller Beute wieder hoch.', lv: 1, on: g => g.diveOpen(), ok: st('dives'), to: 'cmd', j: 'mine', art: 'layers', c: '#3fb8ff' },
  boss: { n: 'Endgegner', how: 'Fordere den Eintreiber heraus.', lv: 1, on: g => g.bossOpen(), ok: st('bosses'), to: 'cmd', j: 'boss', art: 'bosses', c: '#b48bff' },
  move: { n: 'Neuer Sektor', how: 'Zieh um und nimm Chrom, Kerne und Können mit.', lv: 8, ok: st('moves'), to: 'move', art: 'moves', c: '#ff8a1f' },
  brain: { n: 'Chromhirn', how: 'Setz dein Chrom nach dem ersten Umzug unter Umzug ein.', lv: 1, on: g => g.s.stats.moves > 0, ok: g => any(g.s.brain), to: 'move', art: '<path d="M28 8c-6-3-12 1-12 6-6 1-8 8-5 12-4 4-2 12 4 13 0 7 8 11 13 7zm4 0c6-3 12 1 12 6 6 1 8 8 5 12 4 4 2 12-4 13 0 7-8 11-13 7z"/>', c: '#e3b4ff' },
};
export const drawn = (a, c) => `<svg viewBox="-6 -6 72 72" aria-hidden="true"><g stroke-linejoin="round"><g fill="#fff" stroke="#fff" stroke-width="15">${a}</g><g fill="#0b0914" stroke="#0b0914" stroke-width="7">${a}</g><g fill="${c}">${a}</g></g></svg>`;
export const exArt = k => { const a = EXPLORE[k].art; return STICKERS[a] ? sticker(a, 1) : drawn(a, EXPLORE[k].c); };
export const EXPL = {
  exState(k) { const E = EXPLORE[k]; return this.s.seen[k] ? 'done' : E.ok(this) ? 'new' : this.s.level < E.lv || E.on && !E.on(this) ? 'lock' : 'open'; },
  exNew() { return Object.keys(EXPLORE).filter(k => this.exState(k) === 'new').length; },
  exClaim(k) { if (this.exState(k) !== 'new') return 0; this.s.seen[k] = 1; const all = Object.keys(EXPLORE).every(k => this.s.seen[k]), n = all ? 11 : 1; this.addCores(n); return n; },
};

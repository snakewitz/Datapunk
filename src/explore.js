// Entdecken: alles, was man hier machen kann. Das erste Mal bringt Können, danach gibt es zu vielen Dingen immer neue Marken.
import { ITEMS } from './data.js';
import { icon } from './icons.js';
const short = n => n >= 1e12 ? (n / 1e12).toLocaleString('de-DE') + ' Bio.' : n >= 1e9 ? (n / 1e9).toLocaleString('de-DE') + ' Mrd.' : n >= 1e6 ? (n / 1e6).toLocaleString('de-DE') + ' Mio.' : n.toLocaleString('de-DE');
const st = k => g => g.s.stats[k] > 0, any = o => Object.keys(o || {}).length > 0;
// n: Name, how: wo und womit, lv: ab Level, ok: schon gemacht?, to: passende Tabletseite oder die Kommandozentrale (cmd), j: Reiter dort, art: Symbol oder Zeichnung, go: Marken danach [Zähler, erste Marke, Faktor, Text]
export const EXPLORE = {
  clean: { n: 'Aufräumen', how: 'Geh zum Müll und halt die Maus gedrückt. Manchmal liegt Brauchbares darunter.', lv: 1, ok: st('cleaned'), art: 'cleaned', c: '#8dff9e', go: ['cleaned', 6, 2.2, n => `${n}-mal aufräumen`] },
  cable: { n: 'Kabel verlegen', how: 'Leere Hand, dann von Buchse zu Buchse. Sauber geführt gibt es drei Sterne.', lv: 1, ok: st('cables'), art: 'cables', c: '#ff9a3d', go: ['cables', 12, 2.5, n => `${n} Kabel verlegen`] },
  dist: { n: 'Stadtnetz', how: 'Schließ an der Monitorwand ein Viertel an.', lv: 1, ok: st('dists'), to: 'cmd', j: 'net', art: 'dists', c: '#12dfff', go: ['dists', 3, 1.7, n => `${n} Viertel anschließen`] },
  job: { n: 'Aufträge', how: 'Nimm an der Monitorwand einen Auftrag an und liefer pünktlich.', lv: 1, ok: st('jobs'), to: 'cmd', j: 'work', art: 'jobs', c: '#ff5c8d', go: ['jobs', 3, 2.6, n => `${n} Aufträge erledigen`] },
  rang: { n: 'Rang S', how: 'Spiel irgendein Minispiel fehlerfrei und schnell.', lv: 1, ok: st('srank'), art: 'srank', c: '#ffd92e', go: ['srank', 4, 2.2, n => `${n}-mal Rang S`] },
  power: { n: 'Stromquellen', how: 'Stell eine zweite Sorte Stromquelle auf. Jede hat ihre Eigenheiten.', lv: 1, ok: g => (g.s.stats.gens || 0) > 1, to: 'shop', art: 'gens', c: '#ffb02e', go: ['gens', 4, 1.5, n => `${n} Sorten aufstellen`, 13] },
  gold: { n: 'Vermögen', how: 'Verdien deine ersten 2.000 Credits.', lv: 1, ok: g => g.s.stats.earned >= 2000, art: 'earned', c: '#ffd92e', go: ['earned', 25000, 12, n => `₵ ${short(n)} verdienen`] },
  sort: { n: 'Sortiertisch', how: 'Nimm einen Sortierauftrag an und kipp die Kiste am Tisch aus.', lv: 1, ok: st('sorted'), to: 'cmd', j: 'work', art: 'sorted', c: '#ff9a3d', go: ['sorted', 40, 3, n => `${n} Teile sortieren`] },
  port: { n: 'Durchführung', how: 'Klick beim Kabelziehen auf eine Bürste im Kabelkanal. R wechselt, wo das Kabel wieder herauskommt.', lv: 1, ok: st('ports'), art: 'ports', c: '#ff6fae', go: ['ports', 4, 2.2, n => `${n} Kabel durchführen`] },
  strip: { n: 'Server aufrüsten', how: 'Ziel auf einen Server und halt U für das nächste Gehäuse. R halten holt alle Teile heraus.', lv: 4, ok: st('cases'), art: '<path d="M8 34h44v18H8zM30 4l16 16H36v10H24V20H14z"/>', c: '#ffd92e', go: ['cases', 3, 2.2, n => `${n} Gehäuse aufrüsten`] },
  fix: { n: 'Störungen beheben', how: 'Klick einen kaputten Server an. Jede Störung hat ihr eigenes Minispiel.', lv: 1, ok: st('repairs'), art: 'repairs', c: '#9d7bff', go: ['repairs', 5, 2.6, n => `${n} Störungen beheben`] },
  crank: { n: 'Anlasser', how: 'Klick kurz auf eine Stromquelle, zum Beispiel dein Schwungrad.', lv: 1, ok: st('cranks'), art: 'cranks', c: '#19d8e8', go: ['cranks', 4, 2.6, n => `${n}-mal anwerfen`] },
  foto: { n: 'Kabelfoto', how: 'Drück P und fotografier dein schönstes Rack.', lv: 1, ok: st('fotos'), to: 'album', art: '<path d="M8 18h10l4-7h16l4 7h10v31H8zM30 23a10 10 0 100 20 10 10 0 000-20zm0 5a5 5 0 110 10 5 5 0 010-10z" fill-rule="evenodd"/>', c: '#7ff0ff' },
  spray: { n: 'Graffiti', how: 'Klick mit leerer Hand auf die Seite oder Rückwand eines Racks.', lv: 1, ok: st('sprays'), art: 'sprays', c: '#ff5c8d', go: ['sprays', 2, 2.4, n => `${n} Racks besprühen`] },
  oc: { n: 'Übertakten', how: 'Ziel auf einen laufenden Server und drück B.', lv: 2, ok: st('ocs'), art: '<path d="M36 5L12 35h15l-5 20 26-32H33z"/>', c: '#ffd92e', go: ['ocs', 4, 2.2, n => `${n}-mal übertakten`] },
  card: { n: 'Viertelkarten', how: 'Versorg ein Viertel voll, bis sein Vertrauen wächst. An der Monitorwand wartet dann eine Karte.', lv: 1, ok: st('cards'), to: 'cmd', j: 'net', art: '<path d="M10 14l22-6 9 34-22 6zM36 12l16 5-9 33-9 2z"/>', c: '#ffd92e', go: ['cards', 4, 2, n => `${n} Karten ziehen`] },
  cool: { n: 'Kühlung', how: 'Schraub einen Kühler ins Rack, bevor die Server ins Schwitzen kommen.', lv: 2, ok: g => [...g.dev.values()].some(x => ITEMS[x.d.item].kind === 'cooler'), to: 'shop', art: '<path d="M27 6h6v48h-6zM7 21l3-5 43 23-3 5zM10 44l-3-5 43-23 3 5z"/>', c: '#9fe8ff' },
  ticket: { n: 'Tickets', how: 'Jemand in der Stadt hat ein Problem. Such an der Monitorwand mit dem Prüfgerät nach dem Fehler.', lv: 1, on: g => g.ticketOpen(), ok: st('tickets'), to: 'cmd', j: 'work', art: '<path d="M14 4h32v38H14zM20 10v14h20V10zM22 30h5v5h-5zM33 30h5v5h-5zM18 42h6v14h-6zM36 42h6v14h-6z" fill-rule="evenodd"/>', c: '#5dffd0', go: ['tickets', 4, 2.2, n => `${n} Tickets lösen`] },
  tafel: { n: 'Deine Tafel', how: 'Steck im Tablet unter Können deine erste Fähigkeit ein.', lv: 2, ok: g => any(g.s.tafel), to: 'up', art: '<path d="M6 8h48v44H6zM12 14v13h15V14zM33 14v13h15V14zM12 33v13h15V33zM33 33v13h15V33z" fill-rule="evenodd"/>', c: '#ffd92e' },
  probe: { n: 'Nachtprobe', how: 'Bring fünf Server zum Laufen und mach an der Monitorwand das Licht aus.', lv: 2, ok: g => !!g.s.m.probe, to: 'cmd', j: 'work', art: '<path d="M36 5a25 25 0 1020 34A23 23 0 0136 5zM47 8l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/>', c: '#8fb4ff' },
  route: { n: 'Netzknacker', how: 'Nimm den Auftrag „Netz knacken“ an und drück Loslegen.', lv: 2, ok: st('routes'), to: 'cmd', j: 'work', art: '<path d="M8 38h15V18h18V8h11v11H40v0H34v30H8zM41 34h11v17H41z"/>', c: '#6fe9d2', go: ['routes', 3, 2.2, n => `${n} Netze knacken`] },
  chat: { n: 'Nachbarschaft', how: 'Drück N und antworte deinen Nachbarn.', lv: 2, ok: st('chats'), to: 'chat', art: 'chats', c: '#ff9ad5', go: ['chats', 3, 2, n => `${n} Herzen sammeln`] },
  crate: { n: 'Beutekiste', how: 'Erledige ein Kopfgeld, dann wähl die Kiste im Gepäck und klick.', lv: 2, ok: st('crates'), to: 'cmd', j: 'hunt', art: '<path d="M8 22l22-12 22 12v5H8zM8 31h17v7h10v-7h17v20H8z"/>', c: '#ffb52e', go: ['crates', 4, 2.2, n => `${n} Kisten aufbrechen`] },
  ghost: { n: 'Datengeist', how: 'Er spukt alle paar Minuten durch den Raum. Dreimal anklicken.', lv: 1, ok: st('ghosts'), art: 'ghosts', c: '#8ff3ff', go: ['ghosts', 3, 2.4, n => `${n} Geister fangen`] },
  pat: { n: 'Gute Seele', how: 'Tipp einen Server mit leerer Hand vorne an. Jeder hat einen Namen.', lv: 1, ok: st('pats'), art: '<path d="M8 12h48v36H8zM20 22h6v10h-6zM38 22h6v10h-6zM22 38h20v4H22z" fill-rule="evenodd"/>', c: '#ff7ab8', go: ['pats', 8, 2.4, n => `${n}-mal Server antippen`] },
  rest: { n: 'Durchatmen', how: 'Stell einen Lounge-Sessel ans Fenster und setz dich eine Weile hinein.', lv: 1, ok: st('rests'), art: '<path d="M16 10h18v20h14v8H16zM10 24h6v18h36V28h6v20H46v6h-6v-6H24v6h-6v-6h-8z"/>', c: '#c77dff', go: ['rests', 5, 2, n => `${n}-mal durchatmen`] },
  courier: { n: 'Kurierdrohne', how: 'Klopf an, wenn sie vor dir schwebt, und schnapp dir das Paket.', lv: 1, ok: st('couriers'), art: '<path d="M6 12h16v5H6zm32 0h16v5H38zM12 17h5v6h26v-6h5v6l-5 7H17l-5-7zM19 33h22v19H19z"/>', c: '#ff8a1f', go: ['couriers', 3, 2.2, n => `${n} Pakete schnappen`] },
  look: { n: 'Werkstatt', how: 'Drück L und kauf Kabelmäntel, Racklack oder eine neue Hand.', lv: 1, ok: g => ['cable', 'rack', 'hand'].some(t => any(g.s.look.own[t])), to: 'look', art: '<path d="M8 10h34v14H8zM45 14h9v18H36v6h5v16H26V38h5V27h18v-8h-4z"/>', c: '#ffb02e' },
  drone: { n: 'Drohnen', how: 'Mach etwas oft genug selbst, dann nimmt dir eine Drohne die Arbeit ab. Die Crew zeigt dir, wie weit es noch ist.', lv: 7, ok: g => any(g.s.drone), to: 'crew', art: '<path d="M30 20c10 0 17 6 17 15S40 51 30 51 13 44 13 35s7-15 17-15zM21 29v7h6v-7zm12 0v7h6v-7zM5 9h20v5H5zm30 0h20v5H35z" fill-rule="evenodd"/>', c: '#c9a4ff' },
  melt: { n: 'Schmelze', how: 'Kauf die Schmelze bei Racks & Trassen und wirf drei gleiche Teile hinein.', lv: 3, ok: st('melts'), to: 'shop', art: 'melts', c: '#ff7a4d', go: ['melts', 3, 2.4, n => `${n}-mal schmelzen`] },
  arcade: { n: 'Spielautomat', how: 'Stell den Automaten aus der Einrichtung auf und klick ihn an.', lv: 3, ok: g => g.s.hi > 0, to: 'shop', art: '<path d="M27 26a10 10 0 116 0v11h-6zM10 38h40v15H10zm30 4a3.500 3.500 0 100 7 3.500 3.500 0 000-7z" fill-rule="evenodd"/>', c: '#ff4fd8' },
  rent: { n: 'Mieter', how: 'Vermiete ein Rack an einen Kunden und erfüll seine Wünsche.', lv: 4, ok: st('tenants'), to: 'cmd', j: 'rent', art: '<path d="M8 56V24L30 6l22 18v32H36V38H24v18z"/>', c: '#5dff9b', go: ['tenants', 3, 2, n => `${n} Mieter aufnehmen`] },
  mine: { n: 'Datenmine', how: 'Tauch ab und komm mit voller Beute wieder hoch.', lv: 1, on: g => g.diveOpen(), ok: st('dives'), to: 'cmd', j: 'mine', art: 'layers', c: '#3fb8ff', go: ['layers', 5, 2.4, n => `${n} Schichten schaffen`] },
  boss: { n: 'Endgegner', how: 'Fordere den Eintreiber heraus.', lv: 1, on: g => g.bossOpen(), ok: st('bosses'), to: 'cmd', j: 'boss', art: 'bosses', c: '#b48bff', go: ['bosses', 2, 2.2, n => `${n} Endgegner besiegen`] },
  move: { n: 'Neuer Sektor', how: 'Fang in einem neuen Sektor frisch an und nimm dein Chrom mit.', lv: 8, ok: st('moves'), to: 'move', art: 'moves', c: '#ff8a1f', go: ['moves', 2, 1.8, n => `${n}-mal neu anfangen`] },
  brain: { n: 'Chromhirn', how: 'Setz dein Chrom nach dem ersten Neuanfang im Tablet unter Neuanfang ein.', lv: 1, on: g => g.s.stats.moves > 0, ok: g => any(g.s.brain), to: 'move', art: '<path d="M28 8c-6-3-12 1-12 6-6 1-8 8-5 12-4 4-2 12 4 13 0 7 8 11 13 7zm4 0c6-3 12 1 12 6 6 1 8 8 5 12 4 4 2 12-4 13 0 7-8 11-13 7z"/>', c: '#e3b4ff' },
};
export const exArt = k => icon(EXPLORE[k].art, EXPLORE[k].c);
const OLD = { ocs: 'oc', cables: 'cable', sorted: 'sort', repairs: 'fix', srank: 'rang', jobs: 'job', ghosts: 'ghost', melts: 'melt', cranks: 'crank', cleaned: 'clean', sprays: 'spray', layers: 'mine', chats: 'chat', bosses: 'boss', ports: 'port', moves: 'move', earned: 'gold' };
// s.seen = { Eintrag: abgeholte Schritte }. Schritt 1 ist das erste Mal, danach zählt go
export const EXPL = {
  exLv(k) { return +this.s.seen[k] || 0; },
  exNeed(k, l = this.exLv(k)) { // Marke für den Schritt nach l; null: keine mehr
    const G = EXPLORE[k].go; if (!G || l < 1) return null; let n = 0; for (let i = 0; i < l; i++) { const v = G[1] * G[2] ** i, p = 10 ** Math.max(0, Math.floor(Math.log10(v)) - 1); if (G[4] && n >= G[4]) return null; n = Math.max(n + 1, Math.round(v / p) * p); if (G[4]) n = Math.min(n, G[4]); } return n; },
  exHave(k) { return Math.floor(this.s.stats[EXPLORE[k].go?.[0]] || 0); },
  exPay(k, l = this.exLv(k)) { return l < 1 ? 1 : Math.min(3, 1 + Math.floor(l / 3)); },
  exState(k) { const E = EXPLORE[k]; if (this.exLv(k)) { const n = this.exNeed(k); return n && this.exHave(k) >= n ? 'new' : 'done'; } return E.ok(this) ? 'new' : this.s.level < E.lv || E.on && !E.on(this) ? 'lock' : 'open'; },
  exNew() { return Object.keys(EXPLORE).filter(k => this.exState(k) === 'new').length; },
  exClaim(k) { if (this.exState(k) !== 'new') return 0; const l = this.exLv(k); let n = this.exPay(k); this.s.seen[k] = l + 1; if (!l && Object.keys(EXPLORE).every(k => this.exLv(k))) n += 10; this.addCores(n); return n; },
  exMove() { // Früher gab es ein Album mit Marken: Fortschritt übernehmen, Schrank erstatten
    const s = this.s; s.seen ||= {}; if (s.stick) { for (const k in s.stick) { const e = OLD[k], l = s.stick[k]; if (e && l && EXPLORE[e]) s.seen[e] = Math.max(this.exLv(e), l); } delete s.stick; }
    for (const e of s.ents.filter(e => e.item === 'd_lock')) { s.ents = s.ents.filter(x => x !== e); s.credits += 260; } if (s.inv.d_lock) { s.credits += 260 * s.inv.d_lock; delete s.inv.d_lock; }
    s.stats.gens ??= new Set(s.ents.filter(e => e.kind === 'gen').map(e => e.item)).size; s.genSeen ||= Object.fromEntries(s.ents.filter(e => e.kind === 'gen').map(e => [e.item, 1])); s.stats.dists = Math.max(s.stats.dists || 0, Object.keys(s.net?.d || {}).length);
  },
};

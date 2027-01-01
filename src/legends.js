// Legendäre Einzelstücke: jedes gibt es genau einmal. Steht es im Raum, wirkt sein Vorteil. Die der ersten sechs Orte und der ersten Großprojekte können etwas, das sonst nichts kann.
import { ITEMS, ROOMS } from './data.js';
// Schlüssel: [Name, Höhe, Art des Vorteils, Größe, Text, Beschreibung]
const L = {
  l_crank: ['Goldene Kurbel', 1.3, 'selbst', 1, 'Steht eine Stromquelle still, wirft sie sie an. Danach ruht sie zehn Minuten', 'Damit hat alles angefangen. Jetzt ist sie aus Gold.'],
  l_boat: ['Boot aus Blattgold', 1.2, 'tix', 1, 'Bringt ein Ticket mehr an deine Auftragswand', 'Trieb eines Nachts gegen das Kellerfenster.'],
  l_umb: ['Schirm der Unbekannten', 1.5, 'schirm', 1, 'Hält den Regen von deinen Racks ab, auch unter offenen Dachfenstern', 'Jemand hat ihn vergessen. Er leuchtet noch.'],
  l_lamp: ['Lampion der ersten Nacht', 1.4, 'weiter', 1, 'Gute Arbeit spricht sich herum: Jedes Ticket bringt auch dem Viertel Vertrauen, das dir am wenigsten traut', 'Hing am ersten Stand, den der Nachtmarkt je hatte.'],
  l_lever: ['Hebel 88', 1.3, 'hebel', 1, 'Umlegen behebt alle Störungen auf einmal. Danach klemmt er zwölf Minuten', 'Keiner wusste, welche Weiche er stellt. Jetzt schon.'],
  l_fish: ['Der letzte Goldfisch', 1.35, 'fisch', 1, 'Schon jedes zweite Mal Rang S bringt ◈, nicht erst jedes dritte', 'Der einzige echte Fisch der Stadt. Er schaut dir gern zu.'],
  l_key: ['Schlüssel zu Zimmer 000', 1.35, 'price', .06, 'Teile und Geräte kosten 6 % weniger', 'Das Zimmer steht auf keinem Plan.'],
  l_tube: ['Die letzte Röhre', 1.4, 'fix', .25, 'Reparaturen bringen 25 % mehr', 'Sendet auf einer Frequenz, die es nicht gibt.'],
  l_sun: ['Sonnenuntergang im Glas', 1.4, 'data', .12, '12 % mehr Erlös', 'Geht unter, seit du ihn hast. Ist noch nicht fertig.'],
  l_globe: ['Erde im Kasten', 1.4, 'hunt', .2, 'Kopfgelder und Beute bringen 20 % mehr', 'Mit der Lupe findest du deine Garage.'],
  l_rock: ['Singender Mondstein', 1.35, 'data', .15, '15 % mehr Erlös', 'Summt, wenn die Server laufen.'],
  l_jar: ['Glas voller Fensterlichter', 1.3, 'rein', 1, 'In Schrottkisten steckt fast nur noch Brauchbares', 'Ein Licht für jedes Fenster, das du angemacht hast.'],
  l_halo: ['Halo für die Tasche', 1.4, 'platz', 1, 'Du kannst einen Auftrag mehr gleichzeitig annehmen', 'Ein Splitter vom großen Ring.'],
  l_scale: ['Drachenschuppe', 1.35, 'data', .12, '12 % mehr Erlös', 'Warm. Hologramme sollten nicht warm sein.'],
  l_moon: ['Zweitmond', 1.45, 'learn', .2, '20 % mehr Können', 'Der Prototyp. Passt auf jeden Schreibtisch.'],
  l_star: ['Stern in der Flasche', 1.4, 'data', .2, '20 % mehr Erlös', 'Bitte nicht schütteln.'],
  l_dove: ['Neontaube', 1.25, 'grow', .15, 'Viertel wachsen 15 % schneller', 'Dankeschön der Stadt: Fünfmal hast du ihr Strom geliehen.'],
  l_disc: ['Platte ohne Namen', 1.25, 'learn', .1, '10 % mehr Können', 'Ein Lied. Jeder hört ein anderes.'],
  l_helm: ['Taucherhelm aus dem Kanal', 1.35, 'calm', .1, 'Störungen kommen 10 % seltener', 'Lag nach dem ersten Hochwasser im Schlamm. Innen ist er trocken.'],
  l_eye: ['Glas der Nachtwache', 1.35, 'hunt', .15, 'Kopfgelder und Beute bringen 15 % mehr', 'Hat jedes Geheimnis der Stadt einmal gesehen.'],
};
for (const k in L) { const [name, h, , , t, desc] = L[k]; ITEMS[k] = { cat: 'rare', name, price: 0, lvl: 1, kind: 'deko', h, leg: 1, desc: `${desc} Vorteil, solange es im Raum steht: ${t}.` }; }
export const LEGS = Object.keys(L), LEGP = LEGS.slice(0, 11), LEGFX = k => L[k][4];
export const LEGEND = {
  // Summe aller Vorteile einer Art: Einzelstücke im Raum und der Ort selbst
  leg(t) { const f = ROOMS[this.s.room].fx; let v = f[0] === t ? f[1] : 0; for (const e of this.legE || []) if (L[e][2] === t) v += L[e][3]; return v; },
  legScan() { this.legE = [...new Set(this.s.ents.filter(e => L[e.item]).map(e => e.item))]; },
  legHas(k) { return !!this.s.inv[k] || this.s.ents.some(e => e.item === k); },
  legGive(k) { if (!L[k] || this.legHas(k)) return false; this.give(k); this.emit('legend', k); return true; },
};

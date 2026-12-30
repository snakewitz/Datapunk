// Alle Spielinhalte & Balancing-Werte an einer Stelle.
export const VERSION = '4.3';    // steht im Titelbild und in der Pause, bei jedem Update erhöhen
export const G = 0.025;          // Kabelraster in Metern
export const CELL = 24;          // Rasterpunkte pro Bodenkachel (0,6 m)
export const U = 5;              // Rasterpunkte pro Höheneinheit
export const RACK_U = 16, RACK_BASE = 6, RACK_H = 88, TRAY_Y = 96;

export const ROOMS = [
  { name: 'Garage, Sektor 7', w: 12, d: 10, cost: 0, lvl: 1 },
  { name: 'Kellergewölbe', w: 20, d: 15, cost: 30000, lvl: 4 },
  { name: 'Tower-Etage 88', w: 30, d: 20, cost: 1200000, lvl: 8 },
];
export const UPLINK = [
  { c: 80, sockets: 12, cost: 0 }, { c: 400, sockets: 12, cost: 600 }, { c: 2200, sockets: 24, cost: 10000 },
  { c: 11000, sockets: 24, cost: 140000 }, { c: 120000, sockets: 36, cost: 1700000 },
];

export const ITEMS = {
  rack:  { cat: 'bau', name: 'Rack 16U', price: 110, lvl: 1, desc: '16 Höheneinheiten. Kabelkanäle links und rechts, mit Bürsten zum Durchführen nach außen, hinten, oben und auf die andere Seite.' },
  tray:  { cat: 'bau', name: 'Kabeltrasse', price: 12, lvl: 2, desc: 'Hängt auf 2,4 m. Kabel darauf gelten als sauber geführt.' },
  gully: { cat: 'bau', name: 'Bodenkanal', price: 14, lvl: 2, desc: 'Flache Platte mit Glasdeckel. Kabel laufen darunter quer durch den Raum, du läufst einfach drüber.' },
  bridge: { cat: 'bau', kind: 'bridge', name: 'Kabelbrücke', price: 18, lvl: 1, desc: 'Hebt ein Kabel über ein anderes. Wird beim Verlegen von selbst eingesetzt, solange du welche dabei hast.' },
  srv1:  { cat: 'server', name: 'Gehäuse Mk1', price: 90, lvl: 1, u: 2, max: 2, watt: 20, desc: 'Nimmt Teile bis Stufe 2.' },
  srv2:  { cat: 'server', name: 'Gehäuse Mk2', price: 1000, lvl: 4, u: 2, max: 3, watt: 30, boost: 1.1, desc: 'Teile bis Stufe 3, +10 % Leistung.' },
  srv3:  { cat: 'server', name: 'Gehäuse Mk3', price: 16000, lvl: 7, u: 2, max: 5, watt: 50, boost: 1.25, desc: 'Teile bis Stufe 5, +25 % Leistung.' },
  pdu1:  { cat: 'infra', name: 'Stromleiste 1,5 kW', price: 60, lvl: 1, u: 2, kind: 'pdu', cap: 1500, desc: '8 Ausgänge. Am besten ganz oben im Rack.' },
  pdu2:  { cat: 'infra', name: 'Stromleiste 5 kW', price: 1800, lvl: 5, u: 2, kind: 'pdu', cap: 5000, desc: '8 Ausgänge.' },
  pdu3:  { cat: 'infra', name: 'Stromleiste 16 kW', price: 48000, lvl: 9, u: 2, kind: 'pdu', cap: 16000, desc: '8 Ausgänge.' },
  sw1:   { cat: 'infra', name: 'Switch 150', price: 60, lvl: 1, u: 2, kind: 'switch', cap: 150, desc: '8 Ports, 150 TB/s.' },
  sw2:   { cat: 'infra', name: 'Switch 2000', price: 1900, lvl: 5, u: 2, kind: 'switch', cap: 2000, desc: '8 Ports, 2.000 TB/s.' },
  sw3:   { cat: 'infra', name: 'Switch 25k', price: 50000, lvl: 9, u: 2, kind: 'switch', cap: 25000, desc: '8 Ports, 25.000 TB/s.' },
  duct1: { cat: 'infra', name: 'Rangierfeld', price: 70, lvl: 2, u: 2, kind: 'duct', desc: 'Kommt ins Rack. Zwei Rinnen mit Führungsringen, in denen Kabel von links nach rechts laufen.' },
  cool1: { cat: 'kuehl', name: 'Kühlmodul 2 kW', price: 180, lvl: 2, u: 2, kind: 'cooler', cap: 2000, desc: 'Kommt ins Rack, braucht eine Leitung vom Chiller.' },
  cool2: { cat: 'kuehl', name: 'Kühlmodul 7 kW', price: 5200, lvl: 6, u: 2, kind: 'cooler', cap: 7000, desc: 'Kommt ins Rack, braucht eine Leitung vom Chiller.' },
  cool3: { cat: 'kuehl', name: 'Kühlmodul 25 kW', price: 120000, lvl: 10, u: 2, kind: 'cooler', cap: 25000, desc: 'Kommt ins Rack, braucht eine Leitung vom Chiller.' },
  chil1: { cat: 'kuehl', name: 'Chiller 5 kW', price: 260, lvl: 2, kind: 'chiller', cap: 5000, watt: 150, desc: 'Steht am Boden, versorgt 4 Kühlmodule.' },
  chil2: { cat: 'kuehl', name: 'Chiller 22 kW', price: 9000, lvl: 6, kind: 'chiller', cap: 22000, watt: 700, desc: 'Steht am Boden, versorgt 4 Kühlmodule.' },
  chil3: { cat: 'kuehl', name: 'Chiller 90 kW', price: 210000, lvl: 10, kind: 'chiller', cap: 90000, watt: 2500, desc: 'Steht am Boden, versorgt 4 Kühlmodule.' },
  d_melt:  { cat: 'bau', name: 'Schmelze', price: 650, lvl: 2, kind: 'deko', h: 1.1, desc: 'Verschmilzt drei gleiche Teile zu einem der nächsten Stufe. Klick sie an, wenn du genug beisammen hast.' },
  d_lock:  { cat: 'deko', name: 'Stickerspind', price: 260, lvl: 1, kind: 'deko', h: 1.85, desc: 'Deine gesammelten Sticker kleben von allein auf der Tür.' },
  d_cat:   { cat: 'rare', name: 'Glückskatze 9000', price: 900, lvl: 1, kind: 'deko', h: .95, desc: 'Winkt. Hört nicht auf. Nur aus Beutekisten.' },
  d_lava:  { cat: 'rare', name: 'Plasmalampe', price: 900, lvl: 1, kind: 'deko', h: 1.45, desc: 'Blubbert vor sich hin. Nur aus Beutekisten.' },
  d_koi:   { cat: 'rare', name: 'Holo-Koi', price: 900, lvl: 1, kind: 'deko', h: 1.45, desc: 'Schwimmt im Kreis, braucht kein Wasser. Nur aus Beutekisten.' },
  d_bot:   { cat: 'rare', name: 'Schrottkumpel', price: 900, lvl: 1, kind: 'deko', h: 1.2, desc: 'Außer Dienst, aber gute Gesellschaft. Nur aus Beutekisten.' },
  d_plant: { cat: 'deko', name: 'Neon-Bonsai', price: 80, lvl: 1, kind: 'deko', h: 1.1, desc: 'Kunstlaub, echte Ruhe.' },
  d_lamp:  { cat: 'deko', name: 'Lichtsäule', price: 140, lvl: 1, kind: 'deko', h: 1.9, desc: 'Anklicken wechselt die Lichtstimmung im ganzen Raum.' },
  d_radio: { cat: 'deko', name: 'Ghettoblaster', price: 420, lvl: 2, kind: 'deko', h: .95, desc: 'Anklicken wechselt den Sender: Lo-Fi, Synthwave, Chiptunes.' },
  d_vend:  { cat: 'deko', name: 'Nudelautomat', price: 600, lvl: 3, kind: 'deko', h: 1.9, desc: 'Eine Portion Nudeln bringt drei Minuten lang 25 % mehr Einnahmen.' },
  d_game:  { cat: 'deko', name: 'Spielautomat', price: 2400, lvl: 4, kind: 'deko', h: 1.75, desc: 'Spielbar! Funkenflug ohne Ende. Zahlt pro Engstelle und Kerne für Rekorde.' },
  d_holo:  { cat: 'deko', name: 'Holo-Skulptur', price: 15000, lvl: 6, kind: 'deko', h: 1.7, desc: 'Dreht sich. Bedeutet nichts. Teuer.' },
  // Stromquellen: care = muss von Hand versorgt werden, dur = Laufzeit in s bei Volllast, refill = Preis einer vollen Ladung
  g_hand: { cat: 'energie', name: 'Schwungrad', price: 40, lvl: 1, kind: 'gen', h: 1.35, cap: 400, sockets: 4, care: 'Kurbeln', dur: 240, refill: 0, desc: 'Ankurbeln, läuft minutenlang nach. Kostet nur Schweiß.' },
  g_fuel: { cat: 'energie', name: 'Benzingenerator', price: 120, lvl: 1, kind: 'gen', h: 1.2, cap: 1500, sockets: 6, care: 'Tanken', dur: 600, refill: 12, desc: 'Laut, stinkt, zuverlässig. Will ab und zu Sprit.' },
  g_rain: { cat: 'energie', name: 'Regenturbine', price: 650, lvl: 2, kind: 'gen', h: 2.1, cap: 2500, sockets: 6, desc: 'Hier regnet es immer. Läuft ganz von allein.' },
  g_burn: { cat: 'energie', name: 'Müllverbrenner', price: 2500, lvl: 4, kind: 'gen', h: 2.0, cap: 7000, sockets: 8, care: 'Nachlegen', dur: 720, refill: 120, desc: 'Die Stadt liefert den Müll, du legst nach.' },
  g_geo:  { cat: 'energie', name: 'Geothermie', price: 16000, lvl: 5, kind: 'gen', h: 1.6, cap: 14000, sockets: 10, desc: 'Ein sehr tiefes Loch. Wartungsfrei.' },
  g_h2:   { cat: 'energie', name: 'Wasserstoffzelle', price: 60000, lvl: 7, kind: 'gen', h: 1.7, cap: 32000, sockets: 12, care: 'Zellen füllen', dur: 900, refill: 2500, desc: 'Leise und stark. Nicht rauchen.' },
  g_fus:  { cat: 'energie', name: 'Fusionsreaktor', price: 500000, lvl: 9, kind: 'gen', h: 1.9, cap: 80000, sockets: 12, care: 'Plasma justieren', dur: 1200, refill: 0, desc: 'Eine kleine Sonne. Ab und zu nachstellen.' },
  g_anti: { cat: 'energie', name: 'Singularität', price: 2600000, lvl: 11, kind: 'gen', h: 1.9, cap: 200000, sockets: 12, desc: 'Niemand weiß, warum sie Strom liefert. Sie tut es.' },
  scrap: { cat: 'schrott', name: 'Schrottkiste', price: 90, lvl: 1, desc: '10 gemischte Teile vom Schwarzmarkt. Am Sortiertisch ausleeren.' },
  crate: { cat: 'job', name: 'Beutekiste', price: 0, lvl: 99, desc: 'Dreimal zuschlagen, drei Karten umdrehen.' },
  shards:{ cat: 'job', name: 'Datensplitter-Kiste', price: 0, lvl: 99, desc: 'Kundenauftrag für den Sortiertisch.' },
};
const TN = ['Rostlaube', 'Straßenware', 'Konzernware', 'Militär', 'Prototyp'];
const part = (type, label, arr) => arr.forEach(([price, lvl, val, watt], i) => {
  ITEMS[type + (i + 1)] = { cat: 'teile', part: type, tier: i + 1, name: `${label} T${i + 1}`, price, lvl, val, watt,
    desc: `${TN[i]} · ${type === 'ram' ? `+${Math.round(val * 100)} % Durchsatz` : `${val} TB/s`} · ${watt} W` };
});
part('cpu', 'CPU', [[45, 1, 4, 60], [310, 3, 10, 90], [2400, 5, 26, 140], [22000, 8, 68, 220], [190000, 10, 180, 340]]);
part('ram', 'RAM', [[30, 1, .25, 10], [220, 3, .5, 15], [1800, 5, .8, 22], [17000, 8, 1.2, 35], [140000, 10, 1.7, 55]]);
part('gpu', 'GPU', [[150, 2, 10, 120], [1000, 4, 26, 200], [7900, 6, 68, 330], [68000, 9, 175, 520], [560000, 11, 460, 800]]);

for (let i = 1; i <= 5; i++) ITEMS['oc' + i] = { cat: 'oc', part: 'oc', tier: i, name: 'Takt ' + i, price: 0, lvl: 99, val: 0, watt: 0, desc: '' }; // Übertaktung steckt als unsichtbares Teil im Server
export const TIER_COLORS = ['#8fa3ad', '#5fe08a', '#38c8ff', '#ffb02e', '#ff4d6d'];
export const LEVEL_XP = [0, 200, 1100, 5400, 19000, 60000, 190000, 600000, 1900000, 6000000, 18000000, 54000000];

export const UPGRADES = {
  price:  { name: 'Schwarzmarkt-Kontakte', desc: '+10 % auf alle Einnahmen aus der Stadt', max: 6, cost: 250, mul: 4.2 },
  paste:  { name: 'Flüssigmetall', desc: 'Übertakten kostet 8 % weniger', max: 5, cost: 200, mul: 3.6 },
  volt:   { name: 'Feine Spannung', desc: 'Übertaktete Server brauchen je Takt 1 % weniger Strom extra', max: 3, cost: 1500, mul: 8 },
  repair: { name: 'Nano-Werkzeug', desc: 'Störungs-Minispiele werden leichter, Aufräumen geht 30 % schneller', max: 4, cost: 180, mul: 3.5 },
  sort:   { name: 'Sortier-Reflexe', desc: '+25 % Erlös am Sortiertisch', max: 5, cost: 220, mul: 3.4 },
  ice:    { name: 'Black ICE', desc: 'Störungen treten 20 % seltener auf', max: 4, cost: 600, mul: 4 },
  fan:    { name: 'Turbolüfter', desc: '+25 % passive Kühlung je Rack', max: 4, cost: 350, mul: 4 },
  tank:   { name: 'Reservetank', desc: 'Stromquellen laufen 30 % länger', max: 4, cost: 200, mul: 3.8 },
  route:  { name: 'Kabel-Instinkt', desc: 'Stufe 1: Klick auf zwei Anschlüsse im Rack, das Kabel findet seinen Weg im Kanal. Stufe 2: auch bis zur Wand. Stufe 3: G verkabelt das ganze Rack', max: 3, cost: 500, mul: 7 },
  suit:   { name: 'Taucheranzug', desc: 'Ein Scan mehr je Tauchgang in der Datenmine', max: 4, cost: 400, mul: 4 },
  legs:   { name: 'Cyberbeine', desc: '+15 % Lauftempo', max: 3, cost: 300, mul: 4 },
};
export const CLIENTS = ['Kurogane Heavy', 'Neon Lotus', 'Helix Mutual', 'Ghostline', 'Vanta & Söhne', 'Sankt Chrom Klinik', 'Hafenbande 9', 'Orbital Nord'];
export const CABLE = {
  power: { name: 'Strom', r: .009, colors: ['#ff8a1f', '#ffd23f', '#ff4d4d', '#e8eef0'] },
  net:   { name: 'Netzwerk', r: .0075, colors: ['#19e3ff', '#4dff9d', '#ff4fd8', '#e8eef0'] },
  cool:  { name: 'Kühlung', r: .0115, colors: ['#4d7cff', '#8d6bff', '#2fd6c3', '#e8eef0'] },
};
export const CABLE_COST = 2; // pro Meter

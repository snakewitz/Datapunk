// Alle Spielinhalte & Balancing-Werte an einer Stelle.
export const VERSION = '6.1';    // steht im Titelbild und in der Pause, bei jedem Update erhöhen
export const G = 0.025;          // Kabelraster in Metern
export const CELL = 24;          // Rasterpunkte pro Bodenkachel (0,6 m)
export const U = 5;              // Rasterpunkte pro Höheneinheit
export const RACK_U = 16, RACK_BASE = 6, RACK_H = 88, TRAY_Y = 96;

// Elf Orte in derselben Stadt. d2 beschreibt die Aussicht, up den Vorteil, solange man dort wohnt.
// fx: Vorteil, solange man dort wohnt
export const ROOMS = [
  { name: 'Garage in Sektor 7', w: 12, d: 10, cost: 0, lvl: 1, see: 'Gasse, Nudelbar, Hochstraße', fx: ['sort', 0.25, 'Sortieren bringt 25 % mehr'], col: '#ff2f6d', pal: ['#ff2f6d', '#12dfff'] },
  { name: 'Kellergewölbe am Kanal', w: 20, d: 15, cost: 30000, lvl: 4, see: 'Riesenrad und Papierlichter, fast auf Wasserhöhe', fx: ['tank', 0.3, 'Stromquellen laufen 30 % länger'], col: '#ff7a2f', pal: ['#ff7a2f', '#1fd0c0'] },
  { name: 'Netzcafé am Kanalufer', w: 22, d: 16, cost: 120000, lvl: 6, see: 'Die große Hängebrücke, die Schwebebahn und Neon im Wasser', fx: ['job', 0.2, 'Aufträge bringen 20 % mehr'], col: '#ff2fa8', pal: ['#ff2fa8', '#2f9dff'] },
  { name: 'Glashaus über dem Nachtmarkt', w: 24, d: 17, cost: 500000, lvl: 8, see: 'Der ganze Kanal von oben, unten leuchten die Marktboote', fx: ['hunt', 0.25, 'Kopfgelder und Beute bringen 25 % mehr'], col: '#ff5a3c', pal: ['#ff5a3c', '#ffb52e'] },
  { name: 'Altes Stellwerk', w: 27, d: 18, cost: 4500000, lvl: 10, see: 'Die Schwebebahn rauscht direkt am Fenster vorbei', fx: ['price', 0.06, 'Teile und Geräte kosten 6 % weniger'], col: '#ffb02e', pal: ['#ffb02e', '#3dff9e'] },
  { name: 'Tower, Etage 88', w: 30, d: 20, cost: 36000000, lvl: 12, see: 'Hochhäuser zum Greifen nah, dazwischen der Hologrammdrache', fx: ['fix', 0.4, 'Reparaturen bringen 40 % mehr'], col: '#c9a0ff', pal: ['#c9a0ff', '#ffc27a'] },
  { name: 'Hotel in der Turmbrücke', w: 31, d: 20, cost: 280000000, lvl: 14, see: 'Eine Schlucht aus Türmen, mittendrin die Tänzerin aus Licht', fx: ['rent', 0.35, 'Mieter zahlen 35 % mehr'], col: '#ff6ac8', pal: ['#ff6ac8', '#58e8ff'] },
  { name: 'Sendeturm', w: 32, d: 21, cost: 1600000000, lvl: 16, see: 'Hochstraße, Hängebrücke und Schwebebahn bis zum Horizont', fx: ['grow', 0.35, 'Viertel wachsen 35 % schneller'], col: '#ff3a3a', pal: ['#ff3a3a', '#7a8cff'] },
  { name: 'Plattform über den Wolken', w: 33, d: 22, cost: 11000000000, lvl: 18, see: 'Die höchsten Türme der Stadt ragen aus den Abendwolken', fx: ['calm', 0.4, 'Störungen kommen 40 % seltener'], col: '#ff9a6a', pal: ['#ff9a6a', '#8ab8ff'] },
  { name: 'Orbitalaufzug', w: 34, d: 22, cost: 55000000000, lvl: 20, see: 'Die Erde bei Nacht, die Neonstadt als heller Fleck', fx: ['learn', 0.25, '25 % mehr Erfahrung'], col: '#4a8cff', pal: ['#4a8cff', '#ff9a4a'] },
  { name: 'Mondstation', w: 36, d: 24, cost: 300000000000, lvl: 22, see: 'Eine Neonstadt auf dem Mond, darüber geht die Erde auf', fx: ['data', 0.25, '25 % mehr Erlös'], col: '#ff4fa8', pal: ['#ff4fa8', '#5affe0'] },
];
export const UPLINK = [
  { c: 80, sockets: 12, cost: 0 }, { c: 400, sockets: 12, cost: 600 }, { c: 2200, sockets: 24, cost: 10000 },
  { c: 11000, sockets: 24, cost: 140000, lvl: 6 }, { c: 120000, sockets: 36, cost: 1700000, lvl: 8 },
  { c: 700000, sockets: 36, cost: 16000000, lvl: 11 }, { c: 4500000, sockets: 36, cost: 170000000, lvl: 14 }, { c: 28000000, sockets: 36, cost: 1900000000, lvl: 17 }, { c: 170000000, sockets: 36, cost: 20000000000, lvl: 19 }, { c: 1100000000, sockets: 36, cost: 320000000000, lvl: 22 }, { c: 7500000000, sockets: 36, cost: 4500000000000, lvl: 25 },
];

export const ITEMS = {
  rack:  { cat: 'bau', name: 'Rack 16U', price: 110, lvl: 1, desc: '16 Höheneinheiten. Kabelkanäle links und rechts, mit Bürsten zum Durchführen nach außen, hinten, oben und auf die andere Seite.' },
  // Weitere Racks: gleiche Maße, andere Stärken. air: Eigenkühlung mal so viel, ice: eingebaute Kühlung in Watt, safe: so viel seltener Störungen, plus: mehr Leistung
  rack_air:  { cat: 'bau', kind: 'rack', name: 'Rack Windkanal', price: 1900, lvl: 5, air: 3, desc: 'Lüfterdach und Lochblech. Kühlt sich selbst dreimal so gut.' },
  rack_safe: { cat: 'bau', kind: 'rack', name: 'Rack Tresor', price: 42000, lvl: 8, air: 2, safe: .7, desc: 'Gepanzert und abgeschirmt. Störungen machen meist einen Bogen darum.' },
  rack_ice:  { cat: 'bau', kind: 'rack', name: 'Rack Frostschrank', price: 850000, lvl: 11, air: 2, ice: 16000, desc: 'Kältemaschine im Dach. Braucht keinen Chiller und keinen Schlauch.' },
  rack_gold: { cat: 'bau', kind: 'rack', name: 'Rack Kupferherz', price: 21000000, lvl: 14, air: 4, plus: .12, desc: 'Schienen aus reinem Kupfer. Alles darin rechnet schneller.' },
  rack_mono: { cat: 'bau', kind: 'rack', name: 'Rack Monolith', price: 900000000, lvl: 18, air: 4, ice: 70000, safe: .8, plus: .25, desc: 'Schwarz, still, kalt. Alle Vorteile in einem Schrank.' },
  rack_void: { cat: 'bau', kind: 'rack', name: 'Rack Ereignishorizont', price: 1800000000000, lvl: 26, air: 8, ice: 400000, safe: .95, plus: .5, desc: 'Von innen größer als von außen. Kühlt sich selbst, wird fast nie krank, rechnet um die Hälfte schneller.' },
  tray:  { cat: 'bau', name: 'Kabeltrasse', price: 12, lvl: 2, desc: 'Hängt auf 2,4 m. Kabel darauf gelten als sauber geführt.' },
  gully: { cat: 'bau', name: 'Bodenkanal', price: 14, lvl: 2, desc: 'Flache Platte mit Glasdeckel. Kabel laufen darunter quer durch den Raum, du läufst einfach drüber.' },
  bridge: { cat: 'bau', kind: 'bridge', name: 'Kabelbrücke', price: 18, lvl: 1, desc: 'Hebt ein Kabel über ein anderes. Wird beim Verlegen von selbst eingesetzt, solange du welche dabei hast.' },
  srv1:  { cat: 'server', name: 'Gehäuse Mk1', price: 90, lvl: 1, u: 2, max: 2, watt: 20, desc: 'Nimmt Teile bis Stufe 2.' },
  srv2:  { cat: 'server', name: 'Gehäuse Mk2', price: 1000, lvl: 4, u: 2, max: 3, watt: 30, boost: 1.1, desc: 'Teile bis Stufe 3, +10 % Leistung.' },
  srv3:  { cat: 'server', name: 'Gehäuse Mk3', price: 16000, lvl: 7, u: 2, max: 5, watt: 50, boost: 1.25, ki: 1, desc: 'Teile bis Stufe 5, +25 % Leistung. Hat einen Steckplatz für KI-Chips.' },
  srv4:  { cat: 'server', name: 'Gehäuse Mk4', price: 240000, lvl: 11, u: 2, max: 6, watt: 80, boost: 1.45, ki: 1, desc: 'Teile bis Stufe 6, +45 % Leistung. Steckplatz für KI-Chips.' },
  srv5:  { cat: 'server', name: 'Gehäuse Mk5', price: 7500000, lvl: 14, u: 2, max: 8, watt: 130, boost: 1.7, ki: 1, desc: 'Teile bis Stufe 8, +70 % Leistung. Steckplatz für KI-Chips.' },
  srv6:  { cat: 'server', name: 'Gehäuse Mk6', price: 230000000, lvl: 18, u: 2, max: 9, watt: 200, boost: 2, ki: 1, desc: 'Teile bis Stufe 9, doppelte Leistung. Steckplatz für KI-Chips.' },
  srv7:  { cat: 'server', name: 'Gehäuse Mk7', price: 8500000000, lvl: 21, u: 2, max: 11, watt: 300, boost: 2.4, ki: 1, desc: 'Teile bis Stufe 11, 2,4-fache Leistung. Steckplatz für KI-Chips.' },
  pdu1:  { cat: 'infra', name: 'Stromleiste 1,5 kW', price: 60, lvl: 1, u: 2, kind: 'pdu', cap: 1500, desc: '8 Ausgänge. Am besten ganz oben im Rack.' },
  pdu2:  { cat: 'infra', name: 'Stromleiste 5 kW', price: 1800, lvl: 5, u: 2, kind: 'pdu', cap: 5000, desc: '8 Ausgänge.' },
  pdu3:  { cat: 'infra', name: 'Stromleiste 16 kW', price: 48000, lvl: 9, u: 2, kind: 'pdu', cap: 16000, desc: '8 Ausgänge.' },
  pdu4:  { cat: 'infra', name: 'Stromleiste 45 kW', price: 900000, lvl: 12, u: 2, kind: 'pdu', cap: 45000, desc: '8 Ausgänge.' },
  pdu5:  { cat: 'infra', name: 'Stromleiste 130 kW', price: 24000000, lvl: 16, u: 2, kind: 'pdu', cap: 130000, desc: '8 Ausgänge.' },
  pdu6:  { cat: 'infra', name: 'Stromleiste 400 kW', price: 3200000000, lvl: 22, u: 2, kind: 'pdu', cap: 400000, desc: '8 Ausgänge.' },
  sw1:   { cat: 'infra', name: 'Switch 150', price: 60, lvl: 1, u: 2, kind: 'switch', cap: 150, desc: '8 Ports, 150 TB/s.' },
  sw2:   { cat: 'infra', name: 'Switch 2000', price: 1900, lvl: 5, u: 2, kind: 'switch', cap: 2000, desc: '8 Ports, 2.000 TB/s.' },
  sw3:   { cat: 'infra', name: 'Switch 25k', price: 50000, lvl: 9, u: 2, kind: 'switch', cap: 25000, desc: '8 Ports, 25.000 TB/s.' },
  sw4:   { cat: 'infra', name: 'Switch 150k', price: 950000, lvl: 12, u: 2, kind: 'switch', cap: 150000, desc: '8 Ports, 150.000 TB/s.' },
  sw5:   { cat: 'infra', name: 'Switch 1 M', price: 17000000, lvl: 15, u: 2, kind: 'switch', cap: 1000000, desc: '8 Ports, 1 Mio. TB/s.' },
  sw6:   { cat: 'infra', name: 'Switch 8 M', price: 420000000, lvl: 18, u: 2, kind: 'switch', cap: 8000000, desc: '8 Ports, 8 Mio. TB/s.' },
  duct1: { cat: 'infra', name: 'Rangierfeld', price: 70, lvl: 2, u: 2, kind: 'duct', desc: 'Kommt ins Rack. Zwei Rinnen mit Führungsringen, in denen Kabel von links nach rechts laufen.' },
  sw7:   { cat: 'infra', name: 'Switch 90 M', price: 9500000000, lvl: 22, u: 2, kind: 'switch', cap: 90000000, desc: '8 Ports, 90 Mio. TB/s.' },
  cool1: { cat: 'kuehl', name: 'Kühlmodul 2 kW', price: 180, lvl: 2, u: 2, kind: 'cooler', cap: 2000, desc: 'Kommt ins Rack, braucht eine Leitung vom Chiller.' },
  cool2: { cat: 'kuehl', name: 'Kühlmodul 7 kW', price: 5200, lvl: 6, u: 2, kind: 'cooler', cap: 7000, desc: 'Kommt ins Rack, braucht eine Leitung vom Chiller.' },
  cool3: { cat: 'kuehl', name: 'Kühlmodul 25 kW', price: 120000, lvl: 10, u: 2, kind: 'cooler', cap: 25000, desc: 'Kommt ins Rack, braucht eine Leitung vom Chiller.' },
  cool4: { cat: 'kuehl', name: 'Kühlmodul 70 kW', price: 2600000, lvl: 13, u: 2, kind: 'cooler', cap: 70000, desc: 'Kommt ins Rack, braucht eine Leitung vom Chiller.' },
  cool5: { cat: 'kuehl', name: 'Kühlmodul 180 kW', price: 85000000, lvl: 17, u: 2, kind: 'cooler', cap: 180000, desc: 'Kommt ins Rack, braucht eine Leitung vom Chiller.' },
  cool6: { cat: 'kuehl', name: 'Kühlmodul 500 kW', price: 6500000000, lvl: 22, u: 2, kind: 'cooler', cap: 500000, desc: 'Kommt ins Rack, braucht eine Leitung vom Chiller.' },
  chil1: { cat: 'kuehl', name: 'Chiller 5 kW', price: 260, lvl: 2, kind: 'chiller', cap: 5000, watt: 150, desc: 'Steht am Boden, versorgt 4 Kühlmodule.' },
  chil2: { cat: 'kuehl', name: 'Chiller 22 kW', price: 9000, lvl: 6, kind: 'chiller', cap: 22000, watt: 700, desc: 'Steht am Boden, versorgt 4 Kühlmodule.' },
  chil3: { cat: 'kuehl', name: 'Chiller 90 kW', price: 210000, lvl: 10, kind: 'chiller', cap: 90000, watt: 2500, desc: 'Steht am Boden, versorgt 4 Kühlmodule.' },
  chil4: { cat: 'kuehl', name: 'Chiller 280 kW', price: 4400000, lvl: 13, kind: 'chiller', cap: 280000, watt: 6500, desc: 'Steht am Boden, versorgt 4 Kühlmodule.' },
  chil5: { cat: 'kuehl', name: 'Chiller 750 kW', price: 140000000, lvl: 17, kind: 'chiller', cap: 750000, watt: 16000, desc: 'Steht am Boden, versorgt 4 Kühlmodule.' },
  chil6: { cat: 'kuehl', name: 'Chiller 2,2 MW', price: 11000000000, lvl: 22, kind: 'chiller', cap: 2200000, watt: 42000, desc: 'Steht am Boden, versorgt 4 Kühlmodule.' },
  d_melt:  { cat: 'bau', name: 'Schmelze', price: 650, lvl: 2, kind: 'deko', h: 1.1, desc: 'Verschmilzt drei gleiche Teile zu einem der nächsten Stufe. Klick sie an, wenn du genug beisammen hast.' },
  d_cat:   { cat: 'rare', name: 'Glückskatze 9000', price: 900, lvl: 1, kind: 'deko', h: .95, desc: 'Winkt. Hört nicht auf. Nur aus Beutekisten.' },
  d_lava:  { cat: 'rare', name: 'Plasmalampe', price: 900, lvl: 1, kind: 'deko', h: 1.45, desc: 'Blubbert vor sich hin. Nur aus Beutekisten.' },
  d_koi:   { cat: 'rare', name: 'Holo-Koi', price: 900, lvl: 1, kind: 'deko', h: 1.45, desc: 'Schwimmt im Kreis, braucht kein Wasser. Nur aus Beutekisten.' },
  d_bot:   { cat: 'rare', name: 'Schrottkumpel', price: 900, lvl: 1, kind: 'deko', h: 1.2, desc: 'Außer Dienst, aber gute Gesellschaft. Nur aus Beutekisten.' },
  d_plant: { cat: 'deko', name: 'Neon-Bonsai', price: 80, lvl: 1, kind: 'deko', h: 1.1, desc: 'Kunstlaub, echte Ruhe.' },
  d_seat:  { cat: 'deko', name: 'Lounge-Sessel', price: 90, lvl: 1, kind: 'deko', h: 1.15, desc: 'Stell ihn ans Fenster und setz dich. Wer kurz durchatmet, verdient danach fünf Minuten lang 10 % mehr.' },
  d_lamp:  { cat: 'deko', name: 'Lichtsäule', price: 140, lvl: 1, kind: 'deko', h: 1.9, desc: 'Anklicken wechselt die Lichtstimmung im ganzen Raum.' },
  d_radio: { cat: 'deko', name: 'Ghettoblaster', price: 420, lvl: 2, kind: 'deko', h: .95, desc: 'Anklicken wechselt den Sender: Lo-Fi, Synthwave, Chiptunes.' },
  d_vend:  { cat: 'deko', name: 'Nudelautomat', price: 600, lvl: 3, kind: 'deko', h: 1.9, desc: 'Eine Portion Nudeln bringt drei Minuten lang 25 % mehr Einnahmen.' },
  d_game:  { cat: 'deko', name: 'Spielautomat', price: 2400, lvl: 4, kind: 'deko', h: 1.75, desc: 'Spielbar! Funkenflug ohne Ende. Zahlt pro Engstelle und Kerne für Rekorde.' },
  d_holo:  { cat: 'deko', name: 'Holo-Skulptur', price: 15000, lvl: 6, kind: 'deko', h: 1.7, desc: 'Dreht sich. Bedeutet nichts. Teuer.' },
  // Stromquellen: care = muss von Hand versorgt werden, dur = Laufzeit in s bei Volllast, refill = Preis einer vollen Ladung.
  // Bis Level 6 will alles gefüttert werden, die Regenturbine ist die erste Quelle, die allein läuft. storm: jeder Blitz lädt sie voll
  g_hand: { cat: 'energie', name: 'Schwungrad', price: 40, lvl: 1, kind: 'gen', h: 1.35, cap: 400, sockets: 4, care: 'Kurbeln', dur: 240, refill: 0, desc: 'Ankurbeln, läuft minutenlang nach. Kostet nur Schweiß.' },
  g_fuel: { cat: 'energie', name: 'Dieselgenerator', price: 160, lvl: 1, kind: 'gen', h: 1.2, cap: 1500, sockets: 6, care: 'Tanken', dur: 600, refill: 12, desc: 'Laut, stinkt, zuverlässig. Will ab und zu Sprit.' },
  g_oil:  { cat: 'energie', name: 'Frittenölkessel', price: 750, lvl: 3, kind: 'gen', h: 1.55, cap: 2600, sockets: 6, care: 'Altöl nachkippen', dur: 660, refill: 30, desc: 'Verbrennt das alte Öl der Nudelgasse. Alles riecht nach Tempura.' },
  g_burn: { cat: 'energie', name: 'Müllverbrenner', price: 6500, lvl: 5, kind: 'gen', h: 2.0, cap: 7000, sockets: 8, care: 'Nachlegen', dur: 720, refill: 180, desc: 'Die Stadt liefert den Müll, du legst nach.' },
  g_rain: { cat: 'energie', name: 'Regenturbine', price: 11000, lvl: 6, kind: 'gen', h: 2.1, cap: 5000, sockets: 8, desc: 'Hier regnet es immer. Die erste Quelle, die ganz von allein läuft.' },
  g_geo:  { cat: 'energie', name: 'Geothermie', price: 90000, lvl: 8, kind: 'gen', h: 1.6, cap: 14000, sockets: 10, desc: 'Ein sehr tiefes Loch. Wartungsfrei.' },
  g_h2:   { cat: 'energie', name: 'Wasserstoffzelle', price: 260000, lvl: 9, kind: 'gen', h: 1.7, cap: 32000, sockets: 12, care: 'Zellen füllen', dur: 900, refill: 6000, desc: 'Leise und stark. Nicht rauchen.' },
  g_bolt: { cat: 'energie', name: 'Blitzfänger', price: 1500000, lvl: 11, kind: 'gen', h: 2.2, cap: 45000, sockets: 12, care: 'Spule spannen', dur: 1000, refill: 0, storm: 1, desc: 'Jeder Blitz über der Stadt lädt ihn voll. Bei klarem Himmel spannst du die Spule selbst.' },
  g_tide: { cat: 'energie', name: 'Gezeitenpumpe', price: 6000000, lvl: 12, kind: 'gen', h: 1.75, cap: 60000, sockets: 12, desc: 'Hängt an den Kanälen unter der Stadt. Läuft, solange es einen Mond gibt.' },
  g_fus:  { cat: 'energie', name: 'Fusionsreaktor', price: 14000000, lvl: 13, kind: 'gen', h: 1.9, cap: 80000, sockets: 12, care: 'Plasma justieren', dur: 1200, refill: 0, desc: 'Eine kleine Sonne. Ab und zu nachstellen.' },
  g_anti: { cat: 'energie', name: 'Singularität', price: 160000000, lvl: 15, kind: 'gen', h: 1.9, cap: 200000, sockets: 12, desc: 'Niemand weiß, warum sie Strom liefert. Sie tut es.' },
  g_star: { cat: 'energie', name: 'Sternensplitter', price: 900000000, lvl: 17, kind: 'gen', h: 2.0, cap: 340000, sockets: 12, care: 'Splitter beruhigen', dur: 1500, refill: 0, desc: 'Ein Stück echte Sonne im Käfig. Wird nervös, wenn man es allein lässt.' },
  g_null: { cat: 'energie', name: 'Nullpunktfeld', price: 9000000000, lvl: 19, kind: 'gen', h: 2.1, cap: 600000, sockets: 12, desc: 'Holt Strom aus dem Nichts. Das Nichts hat sich noch nicht beschwert.' },
  g_moon: { cat: 'energie', name: 'Mondkern', price: 260000000000, lvl: 23, kind: 'gen', h: 2.1, cap: 2400000, sockets: 12, desc: 'Schwebt, summt und zieht die Kaffeetasse an. Versorgt eine Kleinstadt, zum Beispiel deine.' },
  g_nova: { cat: 'energie', name: 'Zahme Supernova', price: 9000000000000, lvl: 28, kind: 'gen', h: 2.2, cap: 9000000, sockets: 12, care: 'Supernova streicheln', dur: 2400, refill: 0, desc: 'Explodiert seit drei Jahren, ganz langsam. Mag es, wenn man sie lobt.' },
  scrap: { cat: 'schrott', name: 'Schrottkiste', price: 90, lvl: 1, desc: '10 gemischte Teile vom Schwarzmarkt. Am Sortiertisch ausleeren.' },
  crate: { cat: 'job', name: 'Beutekiste', price: 0, lvl: 99, desc: 'Dreimal zuschlagen, drei Karten umdrehen.' },
  shards:{ cat: 'job', name: 'Datensplitter-Kiste', price: 0, lvl: 99, desc: 'Kundenauftrag für den Sortiertisch.' },
};
// Teile: elf Stufen. Prozessoren und Grafikkarten gibt es ab Stufe 2 auch als leise (weniger Strom) und als wilde Ausgabe (mehr Leistung, viel mehr Strom)
export const TN = ['Rostlaube', 'Straßenware', 'Konzernware', 'Militär', 'Prototyp', 'Schwarzlabor', 'Quantenware', 'Orbitalware', 'Unmöglich', 'Göttlich', 'Jenseits'];
export const VAR = { e: ['leise', .88, .5, 1.15], w: ['wild', 1.22, 1.7, 1.3] }; // Name, Leistung, Strom, Preis
export const SLOTS = ['cpu', 'ram', 'gpu', 'npu'], TIERS = 11; // Steckplätze im Server
const round = v => { const p = 10 ** Math.max(0, Math.floor(Math.log10(v)) - 1); return Math.round(v / p) * p; };
const mult = t => t === 'ram' || t === 'npu';
const part = (type, label, arr) => arr.forEach(([price, lvl, val, watt], i) => {
  const put = (k, name, P, V, W, ex) => { ITEMS[k] = { cat: 'teile', part: type, tier: i + 1, name, price: P, lvl, val: V, watt: W, ...ex, desc: `${TN[i]}, ${mult(type) ? `+${Math.round(V * 100)} % ${type === 'npu' ? 'Leistung' : 'Durchsatz'}` : `${V} TB/s`}, ${W} W` }; };
  put(type + (i + 1), `${label} T${i + 1}`, price, val, watt); if (!mult(type) && i) for (const v in VAR) { const [n, a, w, p] = VAR[v]; put(type + (i + 1) + v, `${label} T${i + 1} ${n}`, round(price * p), Math.round(val * a * 10) / 10, Math.round(watt * w / 5) * 5, { v }); }
});
part('cpu', 'CPU', [[45, 1, 4, 60], [310, 3, 10, 90], [2400, 5, 26, 140], [22000, 8, 68, 220], [190000, 10, 180, 340], [1300000, 12, 470, 520], [7500000, 14, 1220, 800], [45000000, 16, 3200, 1250], [290000000, 19, 8300, 1950], [2100000000, 21, 21500, 3000], [15000000000, 24, 56000, 4600]]);
part('ram', 'RAM', [[30, 1, .25, 10], [220, 3, .5, 15], [1800, 5, .8, 22], [17000, 8, 1.2, 35], [140000, 10, 1.7, 55], [950000, 12, 2.3, 85], [5500000, 14, 3, 130], [33000000, 16, 3.9, 200], [210000000, 19, 5, 310], [1500000000, 21, 6.4, 480], [11000000000, 24, 8.2, 740]]);
part('gpu', 'GPU', [[150, 2, 10, 120], [1000, 4, 26, 200], [7900, 6, 68, 330], [68000, 9, 175, 520], [560000, 11, 460, 800], [3800000, 13, 1200, 1250], [22000000, 15, 3100, 1950], [135000000, 17, 8100, 3000], [850000000, 20, 21000, 4700], [6300000000, 22, 54000, 7300], [45000000000, 25, 140000, 11200]]);
part('npu', 'KI-Chip', [[36000, 7, .15, 120], [240000, 9, .25, 260], [2100000, 12, .4, 520], [23000000, 15, .6, 1000], [340000000, 18, .9, 1900], [5200000000, 23, 1.35, 3300], [900000000000, 30, 2, 5800]]);

for (let i = 1; i <= 5; i++) ITEMS['oc' + i] = { cat: 'oc', part: 'oc', tier: i, name: 'Takt ' + i, price: 0, lvl: 99, val: 0, watt: 0, desc: '' }; // Übertaktung steckt als unsichtbares Teil im Server
export const TIER_COLORS = ['#8fa3ad', '#5fe08a', '#38c8ff', '#ffb02e', '#ff4d6d', '#a45bff', '#ff62d8', '#dff4ff', '#fff04a', '#6dffc9', '#ffb3ee'];
export const LEVEL_XP = [0, 200, 1100, 5400, 19000, 60000, 190000, 600000, 1900000, 6000000, 18000000, 54000000, 165000000, 500000000, 1550000000, 4900000000, 15500000000, 50000000000, 160000000000, 500000000000, 850e9, 14e11, 22e11, 35e11, 55e11, 85e11, 13e12, 2e13, 3e13, 45e12, 68e12];

export const UPGRADES = {
  price:  { name: 'Schwarzmarkt-Kontakte', desc: '+10 % auf alle Einnahmen aus der Stadt', max: 10, cost: 250, mul: 4.2 },
  paste:  { name: 'Flüssigmetall', desc: 'Übertakten kostet 8 % weniger', max: 5, cost: 200, mul: 3.6 },
  volt:   { name: 'Feine Spannung', desc: 'Übertaktete Server brauchen je Takt 1 % weniger Strom extra', max: 4, cost: 1500, mul: 8 },
  repair: { name: 'Nano-Werkzeug', desc: 'Störungs-Minispiele werden leichter, Aufräumen geht 30 % schneller', max: 4, cost: 180, mul: 3.5 },
  sort:   { name: 'Sortier-Reflexe', desc: '+25 % Erlös am Sortiertisch', max: 8, cost: 220, mul: 3.4 },
  ice:    { name: 'Black ICE', desc: 'Störungen treten 20 % seltener auf', max: 7, cost: 600, mul: 4 },
  fan:    { name: 'Turbolüfter', desc: '+25 % passive Kühlung je Rack', max: 8, cost: 350, mul: 4 },
  tank:   { name: 'Reservetank', desc: 'Stromquellen laufen 30 % länger', max: 7, cost: 200, mul: 3.8 },
  route:  { name: 'Kabel-Instinkt', desc: 'Stufe 1: Klick auf zwei Anschlüsse im Rack, das Kabel findet seinen Weg im Kanal. Stufe 2: auch bis zur Wand. Stufe 3: G verkabelt das ganze Rack', max: 3, cost: 500, mul: 7 },
  suit:   { name: 'Taucheranzug', desc: 'Ein Scan mehr je Tauchgang in der Datenmine', max: 4, cost: 400, mul: 4 },
  learn:  { name: 'Lernchip', desc: '+6 % Erfahrung aus allem, was du tust', max: 8, cost: 700, mul: 4.4 },
  deal:   { name: 'Alte Freunde', desc: 'Teile und Geräte kosten 3 % weniger', max: 6, cost: 2500, mul: 6 },
  legs:   { name: 'Cyberbeine', desc: '+15 % Lauftempo', max: 3, cost: 300, mul: 4 },
};
export const CLIENTS = ['Kurogane Heavy', 'Neon Lotus', 'Helix Mutual', 'Ghostline', 'Vanta & Söhne', 'Sankt Chrom Klinik', 'Hafenbande 9', 'Orbital Nord'];
export const CABLE = {
  power: { name: 'Strom', r: .009, colors: ['#ff8a1f', '#ffd23f', '#ff4d4d', '#e8eef0'] },
  net:   { name: 'Netzwerk', r: .0075, colors: ['#19e3ff', '#4dff9d', '#ff4fd8', '#e8eef0'] },
  cool:  { name: 'Kühlung', r: .0115, colors: ['#4d7cff', '#8d6bff', '#2fd6c3', '#e8eef0'] },
};
export const CABLE_COST = 2; // pro Meter

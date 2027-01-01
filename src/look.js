// Werkstatt: Aussehen für Kabel, Racks und die Hand. Ein Anstrich kostet ein paar Minuten Einkommen, umziehen geht ohne Verlust. Nur Daten und Regeln, gezeichnet wird in skin.js.
const S = (c, m, r) => [c, { m, r }];
export const LOOKS = {
  cable: { n: 'Kabelmäntel', w: 'Gilt für alle Kabel. Die Farbe wählst du weiter beim Verlegen mit C.', L: {
    std: { n: 'Ab Werk', d: 'Gewebe, Gummi, fertig.', c: 0 },
    cord: { n: 'Paracord', d: 'Geflochten wie ein Armband.', c: 2 },
    candy: { n: 'Zuckerstange', d: 'Süß, aber bitte nicht dran lecken.', c: 3 },
    wasp: { n: 'Wespe', d: 'Schwarze Streifen. Bleib auf Abstand.', c: 4 },
    vein: { n: 'Lichtader', d: 'Dunkler Mantel, feine leuchtende Linien.', c: 6 },
    scale: { n: 'Schlangenhaut', d: 'Schimmert, wenn du dran vorbeigehst.', c: 8 },
    chrome: { n: 'Flüssigchrom', d: 'Der ganze Raum spiegelt sich drin.', c: 12 },
    holo: { n: 'Regenbogen', d: 'Alle Farben auf einmal.', c: 18 } } },
  rack: { n: 'Racklack', w: 'Gilt für alle Racks. Deine Graffiti bleiben drauf.', L: {
    std: { n: 'Stahlblau', d: 'So kommt es aus der Fabrik.', c: 0 },
    night: { n: 'Nachtschicht', d: 'Mattschwarz mit pinken Kanten.', c: 2, F: S('#1d1b2b', .35, .62), N: S('#141320', .3, .7), S: S('#ff2f6d', .3, .4), T: '#ff2f6d' },
    pink: { n: 'Rosa Wut', d: 'Frisch lackiert, glänzt noch.', c: 4, F: S('#e0307c', .35, .24), N: S('#a81f63', .35, .32), S: S('#ff86bd', .3, .3), T: '#ffffff' },
    taxi: { n: 'Taxi', d: 'Gelb wie die Nacht um halb vier.', c: 4, F: S('#f2b90f', .25, .28), N: S('#1c1b22', .3, .5), S: S('#f2b90f', .25, .3), T: '#f2b90f' },
    ice: { n: 'Polareis', d: 'Weißer Lack, eisblaue Rippen.', c: 6, F: S('#dfe8f5', .2, .26), N: S('#a9bad2', .3, .34), S: S('#39c8ff', .4, .28), T: '#39c8ff' },
    deep: { n: 'Tiefsee', d: 'Petrol mit Metallflocken.', c: 6, F: S('#12a5a8', .5, .28), N: S('#0d6675', .5, .34), S: S('#3df0c8', .5, .3), T: '#3df0c8' },
    copper: { n: 'Kupferkessel', d: 'Warm, schwer, ein bisschen altmodisch.', c: 9, F: S('#e8864a', .55, .27), N: S('#b4582f', .5, .34), S: S('#ffb88a', .55, .24), T: '#f0b184' },
    gold: { n: 'Goldbarren', d: 'Unnötig. Genau deshalb.', c: 16, F: S('#ffc94a', .55, .2), N: S('#d79a24', .5, .27), S: S('#ffe6a6', .55, .18), T: '#0b0914' },
    nachtzug: { n: 'Nachtzug', d: 'Grüner Lack und Messing aus einem Wagen, den es nicht gibt.', c: 0, nur: 'nachtzug', wie: 'Liegt im Geisterzug', F: S('#16423a', .35, .28), N: S('#0e211f', .35, .5), S: S('#d8a848', .9, .28), T: '#ffb860' },
    bluete: { n: 'Blütenlicht', d: 'Die Farbe der Pflanze aus dem Glashaus.', c: 0, nur: 'blume', wie: 'Wartet im Glashaus', F: S('#2f2a52', .4, .34), N: S('#1a1730', .35, .5), S: S('#c79bff', .3, .3), T: '#ffb0e6' },
    mix: { n: 'Bunter Haufen', d: 'Jedes Rack bekommt einen anderen Lack.', c: 10 } } },
  hand: { n: 'Deine Hand', w: 'Zu sehen in jedem Minispiel.', L: {
    std: { n: 'Serienmodell', d: 'Zuverlässig, etwas laut.', c: 0 },
    miner: { n: 'Grubenhand', d: 'Orange, verkratzt, unkaputtbar.', c: 2, CH: S('#ff8a1f', .2, .45), YE: S('#2a2d3c', .5, .4), PI: S('#ffd92e', .1, .4), G: ['#ffd92e', '#ff8a1f'] },
    ghost: { n: 'Geisterhand', d: 'Hell, kühl, fast nicht da.', c: 4, CH: S('#e9f6ff', .1, .3), YE: S('#8fe3ff', .2, .25), PI: S('#5a7dff', .2, .3), G: ['#12dfff', '#8fe3ff'] },
    toxic: { n: 'Giftzwerg', d: 'Leuchtet im Dunkeln. Ist sicher harmlos.', c: 5, CH: S('#2b3a2c', .3, .5), YE: S('#8cff3d', .1, .35), PI: S('#c8ff5a', .1, .4), G: ['#8cff3d', '#c8ff5a'] },
    claw: { n: 'Drachenklaue', d: 'Rot und schwarz, frisch poliert.', c: 7, CH: S('#c81d32', .45, .24), YE: S('#15131c', .5, .35), PI: S('#ffb02e', .3, .3), G: ['#ff5a3d', '#ffb02e'] },
    gold: { n: 'Goldjunge', d: 'Klingt teuer, wenn sie zugreift.', c: 14, CH: S('#ffcf4f', .45, .22), YE: S('#ffffff', .2, .25), PI: S('#0b0914', .4, .35), G: ['#ffe09a', '#ffffff'] } } },
};
const MIX = ['night', 'pink', 'taxi', 'ice', 'deep', 'copper', 'std'];
export const mixOf = i => MIX[(i * 5 + 1) % MIX.length];
export const LOOK = { // Methoden für die Simulation. s.look = { own: { 'cable_candy': 1 }, cable, rack, hand }
  lookNow(t) { return this.s.look?.[t] || 'std'; },
  lookHas(t, k) { const n = LOOKS[t]?.L[k]?.nur; if (n) return !!(this.s.glas?.[n] || this.s[n]); return k === 'std' || !!this.s.look?.own[t + '_' + k]; },
  lookN() { return Object.keys(this.s.look?.own || {}).length; },
  lookCost(t, k) { const v = this.lohn(LOOKS[t].L[k].c), p = 10 ** Math.max(0, Math.floor(Math.log10(v || 1)) - 1); return Math.round(v / p) * p; },
  buyLook(t, k) { const L = LOOKS[t]?.L[k]; if (!L || L.nur || this.lookHas(t, k) || this.s.credits < this.lookCost(t, k)) return false; this.s.credits -= this.lookCost(t, k); this.s.look.own[t + '_' + k] = 1; return this.wear(t, k); },
  wear(t, k) { if (!LOOKS[t]?.L[k] || !this.lookHas(t, k)) return false; this.s.look[t] = k; return true; },
};

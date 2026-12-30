// Was man durchs Fernglas entdeckt: je Ort fünf kleine Gestalten, die fünfte ist selten. Zielt man genau auf sie, reagieren sie.
// [Name, Hinweis, Wort, Winkel zur Seite, Winkel nach oben, Abstand, Gestalt]
// Gestalt: a Art, c Fellfarbe, d Bauch, h Hut, p Requisit, b Untersatz
const F = {
  garage: [
    ['Nudelkater', 'Er isst die Nudeln, die andere bestellen.', 'MEINS!', .42, .05, 26, { a: 'cat', c: '#ff9a3a', d: '#ffe2b8', p: 'ramen', b: 'win' }],
    ['Regentänzer', 'Je nasser, desto besser.', 'PLATSCH!', -.38, -.18, 24, { a: 'man', c: '#12dfff', d: '#f2b48a', p: 'umb', b: 'hover' }],
    ['Taubenboss', 'Dem gehört die ganze Straße. Sagt er.', 'GURR!', .1, .22, 30, { a: 'bird', c: '#8f88c8', d: '#c9c2f0', h: 'crown', b: 'neon' }],
    ['Kistenbot 404', 'Sucht seit Jahren eine Adresse, die es nicht gibt.', 'PIEP?', -.12, .02, 34, { a: 'bot', c: '#ffd92e', d: '#5a4a10', p: 'box', b: 'hover' }],
    ['Die goldene Ratte', 'Wer sie sieht, hat eine Woche Glück.', 'FIEP!', .62, -.1, 28, { a: 'rat', c: '#ffc83a', d: '#fff0b0', h: 'crown', p: 'coin', b: 'win' }]],
  kanal: [
    ['Kanalotter', 'Sein Radio läuft immer, sein Boot fast nie.', 'JUHU!', .35, -.04, 16, { a: 'otter', c: '#a8683a', d: '#e8c49a', p: 'boom', b: 'boat' }],
    ['Froschangler', 'Angelt nach verlorenen Datenträgern.', 'BISS!', -.4, -.05, 18, { a: 'frog', c: '#4ad86a', d: '#d8f8b0', h: 'cap', p: 'rod', b: 'boat' }],
    ['Tentakel Tina', 'Putzt die Brückenpfeiler, acht auf einmal.', 'WISCH!', .08, .1, 24, { a: 'octo', c: '#ff5aa0', d: '#ffb0d0', p: 'brush', b: 'none' }],
    ['Schleusenwart', 'Hat vergessen, wo die Schleuse ist.', 'NANU?', -.14, .2, 22, { a: 'man', c: '#ff8a2a', d: '#c88a60', h: 'hard', p: 'lantern', b: 'win' }],
    ['Der Quietscher', 'Eine Badeente, so groß wie ein Auto.', 'QUIETSCH!', .6, -.02, 26, { a: 'duck', c: '#ffd92e', d: '#fff0a0', h: 'cap', b: 'none' }]],
  cafe: [
    ['Kreuzungs-DJ', 'Legt nur auf, wenn die Ampel rot ist.', 'WUMMS!', .3, .16, 24, { a: 'man', c: '#b06bff', d: '#e8b090', h: 'phones', p: 'deck', b: 'hover' }],
    ['Selfie-Fuchs', 'Hat noch kein Bild ohne sich selbst.', 'KLICK!', -.32, -.02, 20, { a: 'fox', c: '#ff7a2a', d: '#fff0e0', p: 'phone', b: 'win' }],
    ['Automaten-Alf', 'Füttert Getränkeautomaten mit Münzen, aus Mitleid.', 'BITTE!', -.08, -.08, 26, { a: 'bot', c: '#5affc0', d: '#0a4a38', p: 'coin', b: 'neon' }],
    ['Zebrapinguin', 'Geht nur über Zebrastreifen, zur Tarnung.', 'PSST!', .12, .05, 28, { a: 'peng', c: '#1c1a3a', d: '#ffffff', h: 'cap', p: 'book', b: 'hover' }],
    ['Die Avatarin', 'Ist aus ihrem eigenen Stream gefallen.', 'HUCH!', .52, .26, 30, { a: 'ghost', c: '#ff8ae0', d: '#ffffff', h: 'phones', p: 'heart', b: 'none' }]],
  dach: [
    ['Dampfkoch Waschbär', 'Seine Teigtaschen sind geklaut, aber gut.', 'HEISS!', .34, -.1, 18, { a: 'coon', c: '#8a86a8', d: '#d8d4e8', h: 'chef', p: 'ramen', b: 'win' }],
    ['Lampionkatze', 'Zündet jeden Abend alle Lampions an. Allein.', 'LICHT!', -.36, .04, 20, { a: 'cat', c: '#3a3458', d: '#8a80c0', p: 'lantern', b: 'neon' }],
    ['Kräuterbot', 'Gießt sein Basilikum mit Kühlwasser.', 'WACHS!', .02, .14, 26, { a: 'bot', c: '#8adf5a', d: '#1a4a1a', h: 'plant', p: 'can', b: 'hover' }],
    ['Drachenflieger', 'Der Drachen fliegt, er hält nur fest.', 'HUIII!', -.14, .3, 30, { a: 'man', c: '#ff2f6d', d: '#d8a080', p: 'kite', b: 'none' }],
    ['Nachtigall No. 5', 'Singt nur Lieder, die noch keiner kennt.', 'TRÄLLER!', .58, .2, 28, { a: 'bird', c: '#5affe0', d: '#e0fff8', h: 'phones', p: 'mic', b: 'neon' }]],
  gleis: [
    ['Schwarzfahr-Bär', 'Passt in keinen Sitz, fährt trotzdem mit.', 'BRUMM!', .32, .04, 22, { a: 'bear', c: '#8a5a3a', d: '#e0b890', p: 'case', b: 'hover' }],
    ['Signal-Eule', 'Gibt grünes Licht, wann sie will.', 'HUHU!', -.35, .18, 24, { a: 'owl', c: '#7a6ab8', d: '#e8dcff', h: 'hard', p: 'lamp', b: 'neon' }],
    ['Gleisputzer Otto', 'Die Schienen glänzen. Er auch.', 'BLITZ!', .06, -.12, 26, { a: 'bot', c: '#ff9a4a', d: '#5a2a10', p: 'broom', b: 'hover' }],
    ['Der Verspätete', 'Wartet seit 1998 auf die Linie 9.', 'ENDLICH!', -.12, .02, 28, { a: 'man', c: '#6a7ab0', d: '#d0a088', h: 'hat', p: 'case', b: 'win' }],
    ['Geisterschaffner', 'Kontrolliert Fahrkarten, die es nie gab.', 'FAHRKARTE!', .6, .1, 30, { a: 'ghost', c: '#a8f0ff', d: '#ffffff', h: 'hard', p: 'lamp', b: 'none' }]],
  turm: [
    ['Fensterputz-Krake', 'Acht Fenster gleichzeitig, null Termine frei.', 'QUIETSCH!', .36, .08, 20, { a: 'octo', c: '#4ac8ff', d: '#c0f0ff', h: 'hard', p: 'brush', b: 'hover' }],
    ['Büro-Panda', 'Seine Krawatte arbeitet mehr als er.', 'PAUSE!', -.34, .02, 22, { a: 'bear', c: '#f0eef8', d: '#1c1a28', p: 'cup', b: 'win' }],
    ['Aktenkaninchen', 'Trägt geheime Akten durch geheime Löcher.', 'GEHEIM!', .1, -.14, 24, { a: 'bun', c: '#e8e0f0', d: '#ffffff', p: 'book', b: 'hover' }],
    ['Der Börsenhai', 'Kauft teuer, verkauft billig, lächelt immer.', 'KAUFEN!', -.1, .2, 30, { a: 'shark', c: '#5a7ac0', d: '#e0e8ff', h: 'hat', p: 'phone', b: 'neon' }],
    ['Die Praktikantin', 'Leitet heimlich den ganzen Konzern.', 'ERWISCHT!', .56, .24, 28, { a: 'man', c: '#ffd92e', d: '#8a5a40', h: 'crown', p: 'cup', b: 'win' }]],
  hotel: [
    ['Pagen-Ente', 'Hat 400 Koffer getragen und keinen gefunden.', 'NAK!', .33, .05, 18, { a: 'duck', c: '#ff5a6a', d: '#ffd0d8', h: 'cap', p: 'case', b: 'win' }],
    ['Der Schlafwandler', 'Träumt, dass er wach ist.', 'CHRRR!', -.36, .12, 22, { a: 'man', c: '#8ab0ff', d: '#e0a888', h: 'sleep', b: 'hover' }],
    ['Poolkatze', 'Hasst Wasser, liebt den Pool.', 'MIAUUU!', .04, -.12, 24, { a: 'cat', c: '#ff8ad8', d: '#ffe0f4', h: 'gog', p: 'cup', b: 'hover' }],
    ['Zimmerservice 3000', 'Klopft an Fenster. Im 74. Stock.', 'SERVICE!', -.1, .02, 26, { a: 'bot', c: '#ff62b8', d: '#5a1040', p: 'ramen', b: 'hover' }],
    ['Der Gast aus 000', 'Checkt jede Nacht ein und nie aus.', '...!', .58, .2, 30, { a: 'ghost', c: '#c0a0ff', d: '#ffffff', h: 'hat', p: 'key', b: 'none' }]],
  sender: [
    ['Antennenspecht', 'Klopft den Takt für alle Sender.', 'TOCK TOCK!', .34, .14, 20, { a: 'bird', c: '#ff4a4a', d: '#ffe0c0', b: 'pole' }],
    ['Kletter-Kim', 'Wechselt Glühbirnen auf 600 Metern.', 'HUI!', -.33, .08, 22, { a: 'man', c: '#ffb52e', d: '#c08860', h: 'hard', p: 'lamp', b: 'pole' }],
    ['Funkfrosch', 'Quakt auf 88,8 und hat drei Hörer.', 'QUAAAK!', .04, .02, 24, { a: 'frog', c: '#3dffb0', d: '#e0ffe8', h: 'phones', p: 'mic', b: 'neon' }],
    ['Wetterschaf', 'Wird bei Gewitter flauschiger.', 'BZZÄÄH!', -.12, -.12, 28, { a: 'sheep', c: '#f4f0ff', d: '#4a4068', p: 'umb', b: 'cloud' }],
    ['Der Piratensender', 'Ein Papagei, ein Mikro, keine Lizenz.', 'AHOI!', .55, .26, 30, { a: 'bird', c: '#3dff6a', d: '#ffe05a', h: 'pirate', p: 'mic', b: 'pole' }]],
  wolken: [
    ['Wolkenschäfer', 'Zählt seine Schafe und schläft jedes Mal ein.', 'BÄÄÄ!', .3, -.04, 24, { a: 'sheep', c: '#ffffff', d: '#6a5a90', b: 'cloud' }],
    ['Zeppelin-Zoe', 'Fährt im Kreis, weil die Aussicht so gut ist.', 'AHOI!', -.34, .1, 26, { a: 'man', c: '#ff6a5a', d: '#a87050', h: 'gog', p: 'flag', b: 'bal' }],
    ['Segelpinguin', 'Kann jetzt fliegen. Nimm das, Natur.', 'JAAA!', .08, .18, 28, { a: 'peng', c: '#2a3a7a', d: '#ffffff', h: 'gog', b: 'bal' }],
    ['Teetrinker im Himmel', 'Drei Zucker, kein Boden.', 'PROST!', -.1, .02, 24, { a: 'fox', c: '#ff8a4a', d: '#fff4e4', h: 'hat', p: 'cup', b: 'cloud' }],
    ['Baby-Himmelswal', 'Kleiner Bruder vom großen Hologramm.', 'WUUUH!', .56, .2, 34, { a: 'whale', c: '#5ac8ff', d: '#e0f8ff', b: 'none' }]],
  orbit: [
    ['Kater Kosmo', 'Hat den Knopf gedrückt. Welchen, weiß keiner.', 'MIAU?', .3, .06, 20, { a: 'cat', c: '#ffb04a', d: '#ffe8c0', h: 'helm', b: 'none' }],
    ['Schrottangler', 'Sammelt Satelliten. Mit einer Angel.', 'BISS!', -.32, -.04, 24, { a: 'coon', c: '#8a90b0', d: '#e0e4f4', h: 'helm', p: 'rod', b: 'hover' }],
    ['Weltraumhuhn', 'Beweis: Das Huhn war zuerst hier.', 'GACK!', .06, .2, 26, { a: 'duck', c: '#ffffff', d: '#ffd0a0', h: 'helm', b: 'none' }],
    ['Taxi 7', 'Der Taxameter läuft seit dem Start.', 'EINSTEIGEN!', -.1, .08, 28, { a: 'bot', c: '#ffd92e', d: '#3a3010', p: 'flag', b: 'hover' }],
    ['Das kleine Grüne', 'Kommt in Frieden und wegen der Nudeln.', 'BLIP!', .55, .22, 30, { a: 'alien', c: '#8dff3d', d: '#e0ffb0', p: 'ramen', b: 'ufo' }]],
  mond: [
    ['Mondhase', 'Es gibt ihn wirklich. Bitte weitersagen.', 'HOPP!', .3, .02, 20, { a: 'bun', c: '#f0ecff', d: '#ffffff', h: 'helm', p: 'broom', b: 'rock' }],
    ['Kraterkoch', 'Grillt Käse direkt vom Boden.', 'LECKER!', -.33, 0, 22, { a: 'bear', c: '#7a6aa0', d: '#e8dcff', h: 'chef', p: 'ramen', b: 'rock' }],
    ['Fahnenträger', 'Hat die Fahne an den falschen Mond gestellt.', 'UPS!', .05, .1, 26, { a: 'man', c: '#e8e4f4', d: '#c89070', h: 'helm', p: 'flag', b: 'rock' }],
    ['Bohrbot Bodo', 'Sucht nach WLAN unter dem Staub.', 'KRRRT!', -.12, -.05, 24, { a: 'bot', c: '#ff8a4a', d: '#5a2a1a', h: 'hard', p: 'broom', b: 'rock' }],
    ['Die Mondprinzessin', 'Wohnt hinten links. Die Miete ist astronomisch.', 'OH LÀ LÀ!', .56, .18, 30, { a: 'man', c: '#c9a0ff', d: '#ffe0d0', h: 'crown', p: 'fan', b: 'bal' }]],
};
export const FINDS = {}; for (const p in F) F[p].forEach(([n, how, w, az, el, r, art], i) => { FINDS[p + i] = { p, n, how, w, az, el, r, art, rare: i === 4 }; });
export const PLK = Object.keys(F); // Orte in der Reihenfolge der Räume
export const findsAt = p => Object.keys(FINDS).filter(k => FINDS[k].p === p), FINDN = Object.keys(FINDS).length;
// Zählwerk im Spielstand
export const FINDER = {
  found(k) { return !!this.s.finds?.[k]; },
  foundN(p) { let n = 0; for (const k in this.s.finds || {}) if (FINDS[k] && (!p || FINDS[k].p === p)) n++; return n; },
  spot(k) { // gibt zurück, was es dafür gab
    const f = FINDS[k]; if (!f) return null; const q = this.s.finds ||= {}; if (q[k]) { q[k]++; return { again: 1 }; } q[k] = 1; const core = f.rare ? 6 : 2, v = Math.round(this.huntPay() * (f.rare ? 4 : 1.2)); this.addCores(core); this.earn(v); this.s.stats.finds = this.foundN(); const all = this.foundN(f.p) === 5; if (all) { this.addCores(5); this.give('crate', 2); } if (Object.keys(FINDS).filter(x => FINDS[x].rare && q[x]).length >= 5) this.legGive('l_disc'); if (this.foundN() >= FINDN) this.legGive('l_eye'); return { core: core + (all ? 5 : 0), v, all, rare: f.rare };
  },
};

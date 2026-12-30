// Jeder Server hat einen Namen. Er verrät ihn, sobald man ihn das erste Mal antippt.
const NAMES = ['Toni', 'Pixel', 'Bolt', 'Mochi', 'Kiwi', 'Nori', 'Zappa', 'Flocke', 'Knopf', 'Socke', 'Krümel', 'Brumm', 'Fiete', 'Miso', 'Wanda', 'Turbo', 'Keks', 'Funki', 'Muffin', 'Rudi', 'Sushi', 'Quarz', 'Lotte', 'Bento', 'Gizmo', 'Nudel', 'Pebble', 'Ohm', 'Fussel', 'Yuzu', 'Klops', 'Volta', 'Ping', 'Pong', 'Waffel', 'Tilda', 'Hertz', 'Kapsel', 'Ramona', 'Matcha', 'Schnurri', 'Bitsy', 'Popcorn', 'Chip', 'Mango', 'Otto', 'Glitch', 'Zimt', 'Raketa', 'Purzel', 'Lumi', 'Pudding', 'Tofu', 'Kiko'];
export const nameOf = id => { const i = Math.abs(+id || 0) * 23, r = Math.floor(i / 23 / NAMES.length); return NAMES[i % NAMES.length] + (r ? ' ' + (r + 1) : ''); };
const SAY = {
  froh: ['Das kitzelt!', 'Hihi, nochmal!', 'Ich rechne, so schnell ich kann.', 'Deine Hand ist schön kühl.', 'Bestes Rack der Stadt.', 'Heute läuft es richtig rund.', 'Hab an dich gedacht. 4.000-mal pro Sekunde.'],
  oc: ['Schneller! Noch schneller!', 'Ich spüre meine Platinen!', 'Wer braucht schon Schlaf?'],
  schlaf: ['Noch fünf Minuten.', 'Schließt du mich bitte an?', 'Ich träume von Strom.'],
  aus: ['Dunkel hier.', 'Ohne Strom keine Party.'],
  heiss: ['Mach mal ein Fenster auf!', 'Ich schwitze durch die Lüfter.', 'Kühler. Bitte. Schnell.'],
  spitze: ['Alles in mir ist vom Feinsten.', 'Schau mal, wie ich glänze!'],
};
// Tippt man einen Server an: Er stellt sich vor, danach plaudert er passend zu seiner Lage.
export function pat(g, d, e, rnd = Math.random) {
  const s = g.s, neu = !d.pet; d.pet = 1; if (neu || g.ready('pat' + d.id, 120)) s.stats.pats = (s.stats.pats || 0) + 1; const m = !d.pow ? 'aus' : !d.on ? 'schlaf' : e?.temp > 72 ? 'heiss' : g.ocLv(d) && rnd() < .5 ? 'oc' : +d.item.slice(-1) >= 5 && rnd() < .4 ? 'spitze' : 'froh', L = SAY[m];
  return { name: nameOf(d.id), neu, mood: m, line: neu ? `Ich heiße ${nameOf(d.id)}.` : L[Math.floor(rnd() * L.length)] };
}

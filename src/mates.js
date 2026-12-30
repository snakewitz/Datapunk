// Mitbewohner: An jedem Ort lebt ein kleines Robotertier. Wer es oft besucht, sammelt Herzen. Hier stehen nur Regeln und Texte.
import { ROOMS } from './data.js';
export const HEARTS = 5, MATEB = .01; // je bester Freundin oder bestem Freund dauerhaft mehr Erlös
export const MATES = [
  { n: 'Ratsche', k: 'wasch', c: '#8fa0c4', hi: 'Ich wohne hinter dem Regal.', say: ['Ich hab eine Schraube gefunden. Sie ist jetzt meine.', 'Der Müll hier ist erste Klasse.', 'Rollst du mir ein Kabel zum Schlafen aus?', 'Nachts zähle ich deine Server.', 'Das Garagentor quietscht in As-Dur.'] },
  { n: 'Plitsch', k: 'frosch', c: '#4fd884', hi: 'Vorsicht, die Stufe ist nass.', say: ['Der Kanal schmeckt heute nach Lavendel.', 'Ich hab einem Boot gewunken. Es hat gehupt.', 'Bei Regen bin ich am schönsten.', 'Trockene Füße sind überbewertet.', 'Die Papierlichter sind Briefe, wusstest du das?'] },
  { n: 'Kapu', k: 'katze', c: '#ffb27a', hi: 'Setz dich, der Kaffee kommt gleich.', say: ['Tisch vier zockt seit drei Tagen.', 'Einmal extra Schaum, wie immer?', 'Ich balanciere die Tasse seit 2071.', 'Wer den Rekord bricht, spült ab.', 'Dein Rack schnurrt schöner als ich.'] },
  { n: 'Piepa', k: 'vogel', c: '#ff6a5a', hi: 'Pass auf, wo du hintrittst!', say: ['Unten riecht es nach gebratenen Nudeln.', 'Ich kenne jede Laterne beim Namen.', 'Das Glasdach ist mein Himmel mit Rahmen.', 'Heute Nacht tanzt der ganze Markt.', 'Krümel sind auch eine Währung.'] },
  { n: 'Weiche', k: 'maulwurf', c: '#a98ad6', hi: 'Bitte Abstand vom Gleis halten.', say: ['Die Bahn ist pünktlich. Ich hab nachgeholfen.', 'Gleis zwei ist für Träumer.', 'Diese Hebel? Alle echt. Bis auf den roten.', 'Ich höre jeden Zug drei Stationen vorher.', 'Zurückbleiben, bitte. Ach so, du wohnst hier.'] },
  { n: 'Frack', k: 'pinguin', c: '#46507a', hi: 'Willkommen auf Etage 88.', say: ['Der Aufzug hat heute schlechte Laune.', 'Unter uns: Die Aktien sind nur Deko.', 'Ich trage Fliege, weil ich nicht fliegen kann.', 'Von hier oben sieht jedes Problem klein aus.', 'Der Teppich im Foyer war teurer als ich.'] },
  { n: 'Page', k: 'fuchs', c: '#ff8f3f', hi: 'Darf ich dein Gepäck nehmen?', say: ['Kapsel sieben schnarcht im Takt.', 'Der Gast aus Zimmer 12 ist ein Server.', 'Frühstück gibt es bis Mitternacht.', 'Ich hab dir das Bett aus Kabeln gemacht.', 'Trinkgeld nehme ich in Schrauben.'] },
  { n: 'Echo', k: 'maus', c: '#9a6af0', hi: 'Echo … cho … cho.', say: ['Auf 101,3 läuft gerade dein Lied.', 'Pssst. Ich höre die Sterne.', 'Der Wind singt heute tief.', 'Jemand hat deinen Namen gefunkt.', 'Rauschen ist auch Musik.'] },
  { n: 'Flausch', k: 'schaf', c: '#ffb8c8', hi: 'Määäh. Ich meine: guten Abend.', say: ['Ich war mal eine echte Wolke.', 'Zähl mich ruhig, ich bin genau eins.', 'Wolken sind Zuckerwatte ohne Zucker.', 'Die Sonne geht hier nie ganz unter.', 'Wenn du springst, fange ich dich weich.'] },
  { n: 'Quirl', k: 'krake', c: '#ff5f94', hi: 'Oben ist hier Ansichtssache.', say: ['Acht Arme und keiner findet die Fernbedienung.', 'Die Erde sieht heute frisch geputzt aus.', 'Ich habe allen Satelliten Spitznamen gegeben.', 'Schwerkraft wird überschätzt.', 'Dein Zuhause ist der helle Punkt da unten.'] },
  { n: 'Tsuki', k: 'hase', c: '#f3eaff', hi: 'Du bist weit gereist. Schön, dass du da bist.', say: ['Ich stampfe Mochi, seit es den Mond gibt.', 'Die Erde geht hier nie unter. Schau.', 'Ganz schön still, oder? Ich mag das.', 'Deine Fußspuren bleiben eine Million Jahre.', 'Weißt du noch, die Garage?'] },
];
// Was es mit deiner Einrichtung anstellt: Wort, Satz, Laune, Dauer
export const PLAY = {
  d_cat: ['MAUNZ!', 'Wir zwei sind jetzt eine Bande.', 'liebe', 6], d_vend: ['SCHNUPPER!', 'Eine Portion ohne Koriander, bitte.', 'wow', 5], d_lamp: ['AHHH!', 'Hier ist das beste Licht im Raum.', 'stolz', 6], d_radio: ['TANZ!', 'Lauter! Das ist mein Lied!', 'cool', 9], d_plant: ['HATSCHI!', 'Die ist ja echt!', 'wow', 5],
  d_seat: ['HOPPLA!', 'Weich! Darf ich auch mal?', 'liebe', 7], d_lava: ['OOOH!', 'Blubb. Blubb. Blubb.', 'liebe', 7], d_koi: ['PSST!', 'Nicht stören, sie schlafen im Schwimmen.', 'wow', 7], d_holo: ['WUSCH!', 'Meine Pfote geht einfach durch!', 'wow', 6], d_bot: ['KUMPEL!', 'Er sagt, er heiße auch 01101.', 'stolz', 6], d_game: ['HIGHSCORE!', 'Nur noch eine Runde.', 'eifrig', 9],
};
const WALK = { bad: ['Da stimmt was nicht!', 'Schnell, komm!', 'Hier qualmt was!'], show: ['Schau mal raus!', 'Das musst du sehen!', 'Komm ans Fenster!'] };
export const callOf = (k, rnd = Math.random) => WALK[k][Math.floor(rnd() * WALK[k].length)];
export const MATE = {
  mateHearts(i = this.s.room) { return this.s.mate?.[i] || 0; },
  mateFull() { const m = this.s.mate; if (!m) return 0; let n = 0; for (const k in m) if (m[k] >= HEARTS) n++; return n; },
  // Antippen: beim ersten Mal stellt es sich vor, danach alle vier Minuten ein Herz, und beste Freunde finden ab und zu etwas
  mateTap(rnd = Math.random) {
    const s = this.s, i = s.room, M = MATES[i], m = s.mate ||= {}, old = m[i] || 0, L = M.say; let heart = false, full = false, pay = 0;
    if (old < HEARTS) { if (!old || this.ready('mate', 240)) { m[i] = old + 1; heart = true; full = m[i] === HEARTS; if (!old) { this.ready('mate', 240); s.stats.mates = (s.stats.mates || 0) + 1; } this.addCores(full ? 3 : 1); } }
    else if (this.ready('mate', 420)) { pay = Math.round(this.huntPay() * .5); this.earn(pay); }
    return { name: M.n, neu: !old, heart, full, n: m[i], pay, line: !old ? M.hi : L[Math.floor(rnd() * L.length)], place: ROOMS[i].name };
  },
};

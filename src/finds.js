// Was man durchs Fernglas entdeckt: je Ort fünf besondere Dinge, das fünfte ist selten. Zielt man genau darauf, reagieren sie.
// [Name, Hinweis, Modell, Lack, Licht, Winkel zur Seite, Winkel nach oben]
const F = {
  garage: [
    ['Nudelkurier Rot', 'Kennt jede Abkürzung und jeden Hinterhof.', 'drone', '#e02a4a', '#ffd24a', .42, .05],
    ['Regentaxi 12', 'Fährt nur, wenn es schüttet. Also immer.', 'taxi', '#0f8fb8', '#19d8ff', -.38, -.18],
    ['Dachantenne Süd', 'Empfängt Sender, die es nicht mehr gibt.', 'dish', '#8a4bd8', '#5affe0', .1, .22],
    ['Kistenbot 404', 'Sucht seit Jahren eine Adresse, die es nicht gibt.', 'bot', '#e8b020', '#ffd24a', -.12, .02],
    ['Die goldene Laterne', 'Wer sie sieht, hat eine Woche Glück.', 'lamp', '#ffb52e', '#d8242f', .62, -.1]],
  kanal: [
    ['Papierlicht Nr. 9', 'Treibt gegen den Wind. Keiner weiß, warum.', 'lamp', '#ff8a4a', '#8a2a5a', .35, -.04],
    ['Schmugglerkahn', 'Hat angeblich nur Reis geladen.', 'boat', '#1f5a5a', '#ff8a3a', -.4, -0.085],
    ['Pfeilerputzer', 'Schrubbt die Brücke, seit sie steht.', 'cleaner', '#19a8c8', '#ffb52e', .08, .1],
    ['Pegelwächter', 'Meldet jeden Zentimeter Wasser. Auch nachts.', 'eye', '#2a4a8a', '#3dffb0', -.14, .2],
    ['Der Neonkoi', 'Nur eine Legende. Angeblich.', 'koi', '#ff3a5a', '#19d8ff', .6, -.02]],
  cafe: [
    ['Brückenauge', 'Zählt jedes Seil. Jede Nacht.', 'eye', '#6a2a9a', '#ff3a5a', .3, .16],
    ['Nachtschichttaxi', 'Der Fahrer hat vor Stunden Feierabend.', 'taxi', '#5a2a9a', '#ff5ac8', -.32, -.02],
    ['Wanderautomat', 'Kalte Getränke, warme Worte.', 'automat', '#c8243f', '#19d8ff', -.08, -.08],
    ['Uferboxen', 'Spielen nur, wenn gerade keine Bahn kommt.', 'speaker', '#b06bff', '#ff5ac8', .12, .05],
    ['Der Funkkranich', 'Bringt Nachrichten, die nie abgeschickt wurden.', 'bird', '#d9dcec', '#ff5ac8', .52, .26]],
  dach: [
    ['Fliegende Garküche', 'Die Schlange steht unten, die Suppe kommt von oben.', 'bowl', '#c8243f', '#ffd24a', .34, -.1],
    ['Marktlampion', 'Leuchtet jeden Abend als Erster.', 'lamp', '#ff4a4a', '#ffd24a', -.36, .04],
    ['Kräuterbot', 'Gießt sein Basilikum mit Kühlwasser.', 'bot', '#3a9a4a', '#8dff6a', .02, .14],
    ['Marktauge', 'Zählt Nudeln. Kommt nie auf dieselbe Zahl.', 'eye', '#b84a2a', '#ffd24a', -.14, .3],
    ['Die Blechnachtigall', 'Singt nur Lieder, die noch keiner kennt.', 'bird', '#c9a25a', '#5affe0', .58, .2]],
  gleis: [
    ['Signaldrohne 3', 'Gibt grünes Licht, wann sie will.', 'drone', '#2a8a5a', '#3dff9e', .32, .04],
    ['Gleisputzer Otto', 'Die Schienen glänzen. Er auch.', 'bot', '#d8602a', '#ffb060', -.35, .18],
    ['Streckenautomat', 'Schluckt Münzen, seit 1998.', 'automat', '#1f4a8a', '#ffb52e', .06, -.12],
    ['Weichenspäher', 'Kennt jeden Zug beim Vornamen.', 'eye', '#4a4668', '#3dff9e', -.12, .02],
    ['Wagen 13', 'Gehört zu keiner Linie. Fährt trotzdem.', 'wagon', '#8a2a9a', '#c9a4ff', .6, .1]],
  turm: [
    ['Fensterputzer 88', 'Acht Fenster gleichzeitig, null Termine frei.', 'cleaner', '#e8b020', '#19a8c8', .36, .08],
    ['Aktenkurier', 'Trägt geheime Akten durch die Nacht.', 'drone', '#d9dcec', '#19d8ff', -.34, .02],
    ['Vorstandstaxi', 'Der Taxameter hat zwei Nullen mehr.', 'taxi', '#1c1a28', '#ffb52e', .1, -.14],
    ['Börsenzeppelin', 'Steigt immer, wenn alles andere fällt.', 'blimp', '#3dff9e', '#19d8ff', -.1, .2],
    ['Die Konzernkrähe', 'Sieht alles. Verrät nichts.', 'bird', '#1f1c2e', '#ff3a4a', .56, .24]],
  hotel: [
    ['Zimmerservice 3000', 'Klopft an Fenster. Im 74. Stock.', 'bot', '#c83a8a', '#ff9ad5', .33, .05],
    ['Poolputzer', 'Fischt jeden Morgen drei Sonnenbrillen heraus.', 'cleaner', '#5affe0', '#ff5ac8', -.36, .12],
    ['Minibar auf Abwegen', 'Ist aus Zimmer 12 geflohen.', 'automat', '#7a3ac8', '#ff9ad5', .04, -.12],
    ['Dachshuttle', 'Bringt Gäste ganz nach oben. Zurück geht keiner.', 'taxi', '#d83a8a', '#ffd24a', -.1, .02],
    ['Suite ohne Nummer', 'Schläft jede Nacht woanders.', 'capsule', '#ff5ac8', '#c9a4ff', .58, .2]],
  sender: [
    ['Richtfunk Nord', 'Redet den ganzen Tag mit Richtfunk Süd.', 'dish', '#d8402a', '#ff5a4a', .34, .14],
    ['Lampenwechsler', 'Wechselt Glühbirnen auf 600 Metern.', 'drone', '#e87a1f', '#fff0c8', -.33, .08],
    ['Piratenbox', 'Sendet auf 88,8 und hat drei Hörer.', 'speaker', '#3dffb0', '#3dff9e', .04, .02],
    ['Wetterballon Frieda', 'Sagt immer Regen an und hat immer recht.', 'balloon', '#e8e4f4', '#d8402a', -.12, -.12],
    ['Satellit im Tiefflug', 'Wollte nur kurz Hallo sagen.', 'sat', '#19a8c8', '#19d8ff', .55, .26]],
  wolken: [
    ['Zeppelin Zoe', 'Fährt im Kreis, weil die Aussicht so gut ist.', 'blimp', '#ff6a5a', '#ffd24a', .3, -.04],
    ['Rennballon Rot', 'Letztes Jahr Zweiter. Von zwei.', 'balloon', '#d8242f', '#ffd9a0', -.34, .1],
    ['Kranich aus Stahl', 'Braucht keinen Wind. Nur Öl.', 'bird', '#8d98a8', '#ffb060', .08, .18],
    ['Teelicht im Wind', 'Geht nie aus. Hat noch keiner erklärt.', 'lamp', '#ffd9a0', '#ff6a5a', -.1, .02],
    ['Der Wolkenkoi', 'Schwimmt dorthin, wo die Sonne untergeht.', 'koi', '#ff8a3a', '#ff5ac8', .56, .2]],
  orbit: [
    ['Schrottsammler', 'Hat schon drei Satelliten und einen Handschuh.', 'bot', '#4a6ab8', '#19d8ff', .3, .06],
    ['Altsatellit K7', 'Sendet noch. Keiner weiß, an wen.', 'sat', '#8a90b0', '#ffb060', -.32, -.04],
    ['Taxi 7', 'Der Taxameter läuft seit dem Start.', 'taxi', '#e8b020', '#ffffff', .06, .2],
    ['Rettungskapsel', 'Leer. Die Sitzheizung ist noch an.', 'capsule', '#e87a1f', '#19d8ff', -.1, .08],
    ['Nudeln im All', 'Irgendwer hat hier oben bestellt.', 'bowl', '#2a3a9a', '#5affe0', .55, .22]],
  mond: [
    ['Rover Rosti', 'Rostet nicht. Behauptet er.', 'rover', '#d8602a', '#ffb060', .3, .02],
    ['Bohrbot Bodo', 'Sucht nach WLAN unter dem Staub.', 'bot', '#d8dcea', '#c9a4ff', -.33, 0],
    ['Fähre Eins', 'Hat den ersten Server hier hochgebracht.', 'capsule', '#c9a25a', '#ffd24a', .05, .1],
    ['Horchposten Stille', 'Hört seit zehn Jahren nichts. Schreibt alles auf.', 'dish', '#5a4a8a', '#c9a4ff', -.12, -.05],
    ['Die letzte Bahn', 'Endstation Mond. Bitte alle aussteigen.', 'wagon', '#2a3a9a', '#5affe0', .56, .18]],
};
export const FINDS = {}; for (const p in F) F[p].forEach(([n, how, type, c, d, az, el], i) => { FINDS[p + i] = { p, n, how, type, c, d, az, el, rare: i === 4 }; });
export const PLK = Object.keys(F); // Orte in der Reihenfolge der Räume
export const findsAt = p => Object.keys(FINDS).filter(k => FINDS[k].p === p), FINDN = Object.keys(FINDS).length;
// Zählwerk im Spielstand
export const FINDER = {
  found(k) { return !!this.s.finds?.[k]; },
  foundN(p) { let n = 0; for (const k in this.s.finds || {}) if (FINDS[k] && (!p || FINDS[k].p === p)) n++; return n; },
  spot(k) { // gibt zurück, was es dafür gab
    const f = FINDS[k]; if (!f) return null; const q = this.s.finds ||= {}; if (q[k]) { q[k]++; return { again: 1 }; } q[k] = 1; const core = f.rare ? 6 : 2, v = Math.round(this.huntPay() * (f.rare ? 4 : 1.2)); this.addCores(core); this.earn(v); this.s.stats.finds = this.foundN(); const all = this.foundN(f.p) === 5; if (all) { this.addCores(5); this.give('crate', 2, 'Alles entdeckt an diesem Ort'); } if (Object.keys(FINDS).filter(x => FINDS[x].rare && q[x]).length >= 5) this.legGive('l_disc'); if (this.foundN() >= FINDN) this.legGive('l_eye'); return { core: core + (all ? 5 : 0), v, all, rare: f.rare };
  },
};

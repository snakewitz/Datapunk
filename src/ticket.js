// Tickets: Jemand aus der Stadt hat ein Problem, und du suchst mit dem Prüfgerät den Fehler. Reine Logik, gezeichnet wird in ticketgame.js.
// Vier Arten zu suchen: kette (in der Mitte messen, dann wieder in der Mitte), gruppe (die Hälfte ausstecken), spur (ab wo bleibt es schlecht?), werte (gemessen gegen erlaubt).
// Nichts läuft ab, nichts geht verloren. Wer weniger misst und gleich richtig liegt, bekommt den besseren Rang.
import { DIST } from './network.js';

// Teil: [Form, Name, was daran war]
const P = (a, n, w) => ({ a, n, w });
export const FAELLE = {
  kasse: { m: 'kette', t: 'Die Kasse spinnt', sym: ['Meine Kasse zeigt nur noch „Guten Appetit“. Auch den Leuten, die zahlen wollen.'], von: 'Dein Server', z: P('till', 'Junos Kasse'), teile: [
    P('cable', 'Netzkabel', 'Ein Knick, genau unter dem Tischbein.'), P('switch', 'Switch-Port', 'Der Anschluss war voller Nudelbrühe.'), P('till', 'Kasse', 'Jemand hatte sie in den Flugmodus gestellt. Eine Kasse.')],
    echt: 'So suchen Profis wirklich: erst schauen, bis wohin es noch geht. Der Fehler liegt gleich dahinter.' },
  strom: { m: 'kette', t: 'Alles dunkel', sym: ['Bei mir geht nichts mehr an. Nebenan schon.', 'Es hat leise Pling gemacht, und jetzt ist es dunkel.', 'Ich koche bei Kerzenlicht. Romantisch ist anders.'], von: 'Stromnetz', z: P('lamp', 'Licht'), teile: [
    P('outlet', 'Steckdose', 'Ein Draht war locker.'), P('cable', 'Verlängerung', 'Angeknabbert. Von etwas Kleinem mit viel Mut.'), P('strip', 'Steckerleiste', 'Der Schalter stand auf aus. Nur der Schalter.'), P('psu', 'Netzteil', 'Durchgebrannt. Es riecht noch.'), P('board', 'Platine', 'Ein Kondensator ist geplatzt.'), P('fuse', 'Feinsicherung', 'Hat getan, was sie soll, und ist durch.'), P('knob', 'Hauptschalter', 'Die Feder war gebrochen.'), P('sign', 'Leuchtröhre', 'Nach vierzig Jahren einfach fertig.')],
    echt: 'Halbieren spart Zeit: Misst du in der Mitte, fällt jedes Mal die Hälfte der Verdächtigen weg.' },
  netz: { m: 'kette', t: 'Kein Netz', sym: ['Mein Bildschirm lädt seit heute früh. Er lädt sehr ausdauernd.', 'Die Kinder reden plötzlich mit mir. Das Netz muss weg sein.', 'Ich seh nur noch das kleine Dinoskelett.'], von: 'Dein Server', z: P('screen', 'Bildschirm'), teile: [
    P('cable', 'Netzkabel', 'Der Stecker saß nur halb drin.'), P('switch', 'Switch', 'Ein Port war tot, der daneben geht.'), P('uplink', 'Uplink', 'Die Gegenstelle hatte sich aufgehängt.'), P('mast', 'Funkmast', 'Eine Möwe hat darin gewohnt.'), P('cabinet', 'Verteilerkasten', 'Der Regen stand kniehoch drin.'), P('house', 'Hausanschluss', 'Beim Streichen übermalt.'), P('router', 'Router', 'Stand hinter dem Aquarium. Im Wasser.'), P('board', 'Netzkarte', 'Der Treiber war von 2071.')],
    echt: 'Ping von Gerät zu Gerät: Solange eine Antwort kommt, ist bis dahin alles gut.' },
  bild: { m: 'kette', t: 'Kein Bild', sym: ['Ton läuft, Bild ist weg. Jetzt ist es ein Hörspiel.', 'Vierhundert Leute schauen auf eine schwarze Wand.'], von: 'Server', z: P('screen', 'Leinwand'), teile: [
    P('chip', 'Grafikkarte', 'Saß schief im Steckplatz.'), P('cable', 'Bildkabel', 'Fünf Stifte waren verbogen.'), P('box', 'Verteiler', 'Der dritte Ausgang war tot.'), P('box', 'Wandler', 'Wollte ein Format, das es nicht mehr gibt.'), P('proj', 'Projektor', 'Die Lampe ist durch.'), P('lens', 'Objektiv', 'Der Deckel war noch drauf.')],
    echt: 'Bei Bildfehlern hilft Tauschen: Geht es mit einem anderen Kabel, war es das Kabel.' },
  wasser: { m: 'kette', t: 'Die Kühlung pfeift', sym: ['Hier pfeift etwas, und es wird immer wärmer.', 'Mein Kühlkreis ist warm. Das ist das Gegenteil von dem, was er soll.'], von: 'Wassertank', z: P('fan', 'Kühlblock'), teile: [
    P('pump', 'Pumpe', 'Hat sich festgefressen.'), P('hose', 'Schlauch', 'Geknickt, hinter dem Schrank.'), P('valve', 'Ventil', 'War zugedreht, und niemand will es gewesen sein.'), P('filter', 'Filter', 'Voller Katzenhaare. Es gibt hier keine Katze.'), P('hose', 'Rücklauf', 'Eine Luftblase, groß wie eine Faust.'), P('fan', 'Lüfterrad', 'Ein Kabelbinder steckte drin.')],
    echt: 'Auch Wasser prüft man Stück für Stück: Wo noch Druck ist, liegt der Fehler weiter hinten.' },
  ton: { m: 'kette', t: 'Kein Ton', sym: ['Der Sänger bewegt den Mund. Mehr kommt nicht.', 'Die Durchsage geht nicht. Alle stehen am falschen Gleis.'], von: 'Stimme', z: P('speaker', 'Lautsprecher'), teile: [
    P('mic', 'Mikrofon', 'War stumm geschaltet. Natürlich war es stumm geschaltet.'), P('cable', 'Mikrokabel', 'Jemand hat daran ein Fahrrad festgebunden.'), P('mixer', 'Mischpult', 'Der Regler stand auf null.'), P('box', 'Verstärker', 'Hat sich wegen Hitze selbst abgeschaltet.'), P('speaker', 'Membran', 'Hat ein Loch in der Form eines Schuhs.')],
    echt: 'Erst die einfachen Sachen: Stummschalter, Stecker, Regler. Erst dann das Werkzeug.' },
  fi: { m: 'gruppe', t: 'Die Sicherung fliegt', sym: ['Schalt ich die Sicherung ein, macht es Klack, und alles ist wieder dunkel.', 'Irgendein Gerät wirft mir den ganzen Laden aus.'], teile: [
    P('pot', 'Reiskocher', 'Wasser im Stecker.'), P('sign', 'Neonschild', 'Die Isolierung war durchgescheuert.'), P('fridge', 'Kühltruhe', 'Der Kompressor hat einen Schluss.'), P('toaster', 'Toaster', 'Da steckte noch eine Gabel drin.'), P('speaker', 'Karaoke-Anlage', 'Jemand hat Bier hineingegossen.'), P('heater', 'Heizlüfter', 'Uralt und vorne schwarz.'), P('chair', 'Massagesessel', 'Hat sein eigenes Kabel massiert.'), P('tank', 'Aquarium', 'Die Pumpe ist undicht.')],
    echt: 'So findet man einen Kurzschluss: alles ausstecken, die Hälfte wieder rein, Sicherung an.' },
  ram: { m: 'gruppe', t: 'Der Rechner stürzt ab', sym: ['Er startet, piept dreimal und gibt auf.', 'Mal läuft er eine Stunde, mal eine Minute. Immer stirbt er bei der schönsten Stelle.'], teile: [
    ...[1, 2, 3, 4, 5, 6, 7, 8].map(i => P('ram', `Riegel ${i}`, 'Eine einzige Speicherzelle war kaputt. Eine von Milliarden.'))],
    echt: 'Defekten Arbeitsspeicher findet man genau so: Riegel raus, testen, wieder rein.' },
  flut: { m: 'gruppe', t: 'Das Netz ist verstopft', sym: ['Irgendetwas in meiner Wohnung redet ohne Pause mit dem Netz.', 'Alles kriecht. Dabei nutze ich gar nichts!'], teile: [
    P('cam', 'Kamera', 'Hat seit Dienstag dieselbe Wand übertragen.'), P('printer', 'Drucker', 'Wollte dringend Tinte bestellen. Neuntausendmal.'), P('fridge', 'Kühlschrank', 'War Teil eines Botnetzes. Der Milch geht es gut.'), P('bell', 'Türklingel', 'Hat bei sich selbst geklingelt.'), P('screen', 'Fernseher', 'Hat heimlich Werbung gesammelt.'), P('robot', 'Staubsauger', 'Hat den Grundriss der Wohnung verkauft.'), P('console', 'Spielkonsole', 'Lädt ein Update. Seit vier Jahren.'), P('scale', 'Waage', 'Schickt das Gewicht an alle Kontakte.')],
    echt: 'Ein einzelnes Gerät kann ein ganzes Netz lahmlegen. Ausstecken ist da das beste Messgerät.' },
  ruckel: { m: 'spur', t: 'Filme ruckeln', sym: ['Der Held springt von Dach zu Dach. Auch dort, wo gar keine Dächer sind.', 'Alle drei Sekunden bleibt das Bild stehen. Immer bei Gesichtern.'], teile: [
    P('router', 'Hausrouter', 'Überhitzt, weil eine Katze darauf schläft.'), P('cabinet', 'Straßenkasten', 'Ein Stecker hatte Rost angesetzt.'), P('switch', 'Viertelknoten', 'Zu viele Leute an einem Gerät.'), P('bridge', 'Hochstraße', 'Ein Laster hat die Leitung gestreift.'), P('ring', 'Ringleitung', 'Ein Abschnitt lief nur noch auf halber Kraft.'), P('mast', 'Richtfunk', 'Die Schüssel zeigte auf den Mond.'), P('uplink', 'Rechenzentrum', 'Der Zugang war falsch eingestellt.'), P('server', 'Filmserver', 'Die Platte hat Aussetzer.')],
    echt: 'Das ist ein Traceroute. Antwortet eine Station mittendrin schlecht, die danach aber gut, ist sie nur unhöflich und nicht kaputt.' },
  lag: { m: 'spur', t: 'Ping neunhundert', sym: ['Ich war tot, bevor ich den Gegner gesehen hab. Viermal.', 'Mein Auto im Rennen fährt rückwärts. Ich nicht.'], teile: [
    P('console', 'Konsole', 'Lud im Hintergrund drei Spiele.'), P('router', 'Hausrouter', 'Hatte noch das Passwort „Passwort“.'), P('cabinet', 'Straßenkasten', 'Der Lüfter darin stand still.'), P('switch', 'Viertelknoten', 'Zwei Leitungen waren vertauscht.'), P('ring', 'Ringleitung', 'Der Weg ging einmal um die ganze Stadt.'), P('uplink', 'Uplink', 'War am Anschlag.'), P('server', 'Spieleserver', 'Lief auf einem Toaster. Kein Witz.')],
    echt: 'Verzögerung addiert sich. Der Sprung nach oben verrät, ab welcher Station sie dazukommt.' },
  heiss: { m: 'werte', w: 1, t: 'Erst schnell, dann lahm', sym: ['Zehn Minuten ist er schnell, dann schläft er ein.', 'Je länger er läuft, desto langsamer wird er. Wie ich.'], teile: [
    P('chip', 'Prozessor', 'Die Wärmeleitpaste war zu Staub zerfallen.'), P('chip', 'Grafikkarte', 'Ein Lüfter stand still.'), P('disk', 'Festplatte', 'Lag direkt auf der Heizung.'), P('psu', 'Netzteil', 'Der Luftschlitz war zugeklebt. Mit einem Katzenbild.'), P('board', 'Platine', 'Ein Wandler glüht vor sich hin.'), P('ram', 'Speicher', 'Kein Luftzug kam mehr dort an.')],
    echt: 'Zu heiße Chips bremsen sich selbst, damit sie nicht kaputtgehen. Jedes Teil hat dafür seine eigene Grenze.' },
  saft: { m: 'werte', w: 0, t: 'Geht einfach aus', sym: ['Mitten im Satz ist er weg. Ohne Abschied.', 'Sobald ich etwas Anstrengendes mache, geht er aus.'], teile: [
    P('psu', 'Netzteil', 'Liefert nur noch, wenn es Lust hat.'), P('board', 'Platine', 'Eine Leiterbahn war angefressen.'), P('chip', 'Grafikkarte', 'Ihr Stromstecker saß locker.'), P('disk', 'Festplatte', 'Zog doppelt so viel, wie sie darf.'), P('battery', 'Pufferbatterie', 'Leer. Seit Jahren.'), P('fan', 'Lüfter', 'Blockiert und zieht allen den Strom weg.')],
    echt: 'Unter Last bricht eine schwache Spannung ein. Darum misst man, während der Rechner arbeitet.' },
  zaeh: { m: 'werte', w: 2, t: 'Laden dauert ewig', sym: ['Ich hab das Foto angeklickt und bin dann in Rente gegangen.', 'Öffnen dauert so lange, dass ich vergesse, was ich wollte.'], teile: [
    P('disk', 'Festplatte', 'Las jede Stelle fünfmal, bevor sie ihr glaubte.'), P('cable', 'Netzkabel', 'Ein altes Kabel, das nur ein Zehntel schafft.'), P('ram', 'Speicher', 'Ein Riegel steckte im falschen Steckplatz.'), P('switch', 'Switch', 'Der Port stand auf Sparbetrieb.'), P('chip', 'Prozessor', 'Hat nebenbei Münzen geschürft. Für jemand anderen.'), P('router', 'Router', 'Schickte alles doppelt.')],
    echt: 'Das langsamste Glied bestimmt das Tempo. Alle anderen warten nur.' },
};
// Wer anruft: je Viertel ein paar Leute, damit man sie wiedererkennt
export const LEUTE = {
  nudel: ['Juno, Nudelbar', 'Onkel Bao, Dämpfküche', 'Pix, Bestellwagen 4'], wohn: ['Frau Sato, Stock 31', 'Die WG aus Stock 14', 'Hausmeister Grub'], hafen: ['Mo, Kranführung', 'Zollbox 9', 'Käpt’n Ilse, Kai 3'], spiel: ['Ace, Halle 2', 'Die Kasse vom Münzpalast', 'Lenny, Flipperreihe'], unter: ['Jemand ohne Namen', 'Die Tür mit dem roten Licht'], film: ['Regie, Studio 7', 'Die Kantine vom Filmset', 'Kim, Schnitt'],
  klinik: ['Schwester Ada, Station 5', 'Das Labor im Keller'], bahn: ['Stellwerk Nord', 'Schaffner Pohl'], boerse: ['Ein sehr nervöser Händler', 'Handelsraum 3'], traum: ['Traumwart Elio', 'Kabine 12'], wache: ['Wachtmeister Brandt', 'Die Asservatenkammer'], labor: ['Dr. Mori', 'Kevin'], werk: ['Montageband 6', 'Ein halb fertiger Androide'], orbit: ['Liftführer Tano', 'Station Hoch-Drei'], mond: ['Fähre Eins', 'Startfenster 4'], kern: ['Der Kern', 'Etwas tief unten'],
};
export const GERAET = [{ n: 'Spannung', u: 'V', c: '#ffd92e' }, { n: 'Wärme', u: '°C', c: '#ff5a3c' }, { n: 'Tempo', u: '%', c: '#12dfff' }]; // die drei Messarten bei „werte“
// Erlaubt: [Spannung mindestens, Wärme höchstens, Tempo mindestens] je Form
const NORM = { chip: [11.5, 88, 80], disk: [4.8, 50, 75], psu: [11.8, 65, 90], board: [3.2, 70, 85], ram: [1.3, 60, 85], battery: [2.9, 45, 60], fan: [11, 45, 70], cable: [4.8, 40, 90], switch: [11.5, 60, 90], router: [11.5, 65, 85] };
const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// Ein Fall zum Lösen. q: { k Fall, seed, n Anzahl der Verdächtigen }, hilf: { ohr, doppel } aus der Könnens-Tafel
export class Fall {
  constructor(q, hilf = {}) {
    const F = FAELLE[q.k], r = this.rnd = rng(q.seed); this.q = q; this.f = F; this.m = F.m; this.hilf = hilf; let L = [...F.teile]; const n = Math.min(L.length, q.n || L.length);
    while (L.length > n) L.splice(Math.floor(r() * L.length), 1); if (this.m === 'gruppe' || this.m === 'werte') for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; }
    this.teile = L; this.n = L.length; this.bad = q.k === 'kasse' ? [0, 1, 2][q.seed % 3] : Math.floor(r() * this.n); this.read = {}; this.raus = new Set(); this.zug = 0; this.falsch = 0; this.ende = false; this.sym = F.sym[Math.floor(r() * F.sym.length)];
    if (q.zwei && this.m === 'kette' && this.n > 3) { this.bad = Math.floor(r() * (this.n - 2)); this.zweite = this.bad + 1 + Math.floor(r() * (this.n - this.bad - 1)); this.par2 = Math.ceil(Math.log2(Math.max(2, this.n - 1 - this.bad))); } // zwei Ursachen hintereinander: Die zweite zeigt sich erst, wenn die erste behoben ist
    if (this.m === 'spur') { if (this.bad < 1) this.bad = 1 + Math.floor(r() * (this.n - 1)); this.basis = 12 + Math.floor(r() * 30); this.luege = new Set(); for (let i = 0; i < this.bad - 1; i++) if (r() < .34) this.luege.add(i); } // unhöfliche Stationen: selbst schlecht, danach wieder gut
    if (this.m === 'gruppe') { this.an = new Set(L.map((_, i) => i)); this.proben = []; }
    if (this.m === 'werte') this.val = L.map((p, i) => NORM[p.a].map((g, w) => { const bad = i === this.bad && w === F.w, hoch = w === 1, f = r(); return hoch ? Math.round(bad ? g + 9 + f * 16 : g * (.62 + f * .3)) : +(bad ? g * (w === 2 ? .2 + f * .3 : .72 + f * .12) : g * (1.01 + f * (w === 2 ? .12 : .035))).toFixed(w === 2 ? 0 : 1); }));
    if (this.m === 'kette' && this.n > 4 && r() < .5) { const k = this.bad > this.n / 2 ? Math.floor(r() * Math.max(1, Math.floor(this.n / 2) - 1)) : this.n - 2; this.read[k] = this.at(k); this.frei = k; } // manchmal weiß der Kunde schon etwas
    if (hilf.ohr && this.n > 2) { const I = [...L.keys()].filter(i => i !== this.bad && !(this.m === 'kette' && this.read[i]?.ok)), i = I[Math.floor(r() * I.length)]; if (i !== undefined) this.raus.add(i); }
  }
  // Wie viele Messungen ein Könner braucht
  get par() { const l = Math.ceil(Math.log2(Math.max(2, this.n))); return (this.m === 'werte' ? this.n : this.m === 'spur' ? l + 1 : l) + (this.par2 || 0); }
  at(i, w) { // Messwert an Stelle i, ohne zu zählen
    if (this.m === 'kette') return { ok: i < this.bad }; if (this.m === 'werte') { const v = this.val[i][w], g = NORM[this.teile[i].a][w]; return { v, g, w, ok: w === 1 ? v <= g : v >= g }; }
    if (this.m === 'spur') { const ok = i < this.bad && !this.luege.has(i), v = ok ? Math.floor((i * 7 + this.q.seed) % 3) : i < this.bad ? 30 + (i * 37 + this.q.seed) % 50 : this.basis + (i * 5 + this.q.seed) % 4; return { v, ok }; } return null;
  }
  punkte() { return this.m === 'kette' ? this.n - 1 : this.m === 'gruppe' ? 0 : this.n; } // so viele Messstellen gibt es
  key(i, w) { return this.m === 'werte' ? i + ':' + w : i; }
  messen(i, w = this.f.w ?? 0) {
    if (this.ende || i < 0 || i >= this.punkte()) return null; const k = this.key(i, w); if (this.read[k]) return { ...this.read[k], alt: true }; this.zug++; const r = this.read[k] = this.at(i, w), j = i + 1, k2 = this.key(j, w); if (this.hilf.doppel && j < this.punkte() && !this.read[k2]) this.read[k2] = this.at(j, w); return r;
  }
  stecken(i) { if (this.m !== 'gruppe' || this.ende) return null; if (this.an.has(i)) this.an.delete(i); else this.an.add(i); return this.an.has(i); }
  probe() { if (this.m !== 'gruppe' || this.ende || !this.an.size) return null; this.zug++; const ok = !this.an.has(this.bad); this.proben.push({ an: [...this.an].sort((a, b) => a - b), ok }); return { ok }; }
  // Was die bisherigen Messungen noch übrig lassen
  offen() {
    let L = [...this.teile.keys()].filter(i => !this.raus.has(i)); if (this.m === 'kette') for (const k in this.read) L = L.filter(i => this.read[k].ok ? i > +k : i <= +k); if (this.m === 'gruppe') for (const p of this.proben) L = L.filter(i => p.ok ? !p.an.includes(i) : p.an.includes(i));
    if (this.m === 'spur') { const R = Object.keys(this.read).map(Number); for (const k of R) if (this.read[k].ok) L = L.filter(i => i > k); } if (this.m === 'werte') for (const k in this.read) { const [i, w] = k.split(':').map(Number); if (w === this.f.w) L = L.filter(j => this.read[k].ok ? j !== i : j === i); } return L;
  }
  sagen(i) { if (this.ende || this.raus.has(i)) return null; if (i === this.bad && this.zweite !== undefined) { const teil = this.teile[i]; this.bad = this.zweite; this.zweite = undefined; this.raus.clear(); this.raus.add(i); for (const k in this.read) if (!this.read[k].ok) delete this.read[k]; this.read[i] = this.at(i); return { ok: false, weiter: true, teil }; }
    if (i === this.bad) { this.ende = true; return { ok: true, rank: this.rank, teil: this.teile[i] }; } this.falsch++; this.raus.add(i); return { ok: false }; }
  get rank() { const { zug: m, falsch: w, par } = this; return !w && m <= par ? 'S' : !w && m <= par + 2 ? 'A' : w < 2 ? 'B' : 'C'; }
}
export const artDran = l => Object.keys(FAELLE).filter(k => k !== 'kasse' && (FAELLE[k].m === 'kette' || FAELLE[k].m === 'gruppe' && l >= 3 || FAELLE[k].m === 'werte' && l >= 4 || FAELLE[k].m === 'spur' && l >= 6)); // welche Fälle ab welchem Level kommen
export const TIX = { first: 20, min: 400, span: 240, max: 3, zwei: 12, pay: { S: 1.35, A: 1.15, B: 1, C: .8 } };
export const TICKETS = { // Methoden für die Simulation. s.tix = { L: [{ id, k, seed, n, d Viertel, c wer }], t bis zum nächsten, was: zuletzt }
  ticketOpen() { return !!this.s.tix; },
  ticketTick(dt) { const q = this.s.tix; if (!q || this.busy || this.s.probe || q.L.length >= TIX.max + this.leg('tix')) return; if ((q.t -= dt) <= 0) this.newTicket(); },
  // Das allererste: Junos Kasse
  firstTicket() { const s = this.s; if (s.tix) return null; s.tix = { L: [], t: TIX.min, was: [] }; return this.newTicket('kasse'); },
  newTicket(k) {
    const s = this.s, q = s.tix ||= { L: [], t: 0, was: [] }, r = this.rnd; if (q.L.length >= TIX.max + 1 + this.leg('tix')) return null; if (!k) { const A = artDran(s.level), M = A.filter(x => !q.was.includes(x) && !q.L.some(t => t.k === x)), P = M.length ? M : A; k = P[Math.floor(r() * P.length)]; }
    const D = Object.keys(s.net.d), d = k === 'kasse' || !D.length ? 'nudel' : D[Math.floor(r() * D.length)], N = LEUTE[d], m = FAELLE[k].m, l = s.level, n = k === 'kasse' ? 3 : m === 'kette' ? 4 + Math.floor(l / 4) : m === 'werte' ? 4 + Math.floor(l / 9) : 4 + Math.floor(l / 5), t = { id: this.id(), k, seed: 1 + Math.floor(r() * 1e9), n: Math.min(FAELLE[k].teile.length, n), zwei: m === 'kette' && k !== 'kasse' && l >= TIX.zwei && r() < .5 ? 1 : 0, d, c: k === 'kasse' ? N[0] : N[Math.floor(r() * N.length)] };
    q.L.push(t); q.was = [...q.was, k].slice(-5); q.t = TIX.min + r() * TIX.span; this.emit('ticket', t); return t;
  },
  ticketPay(t, rank = 'B') { return Math.round(this.lohn(3.2) * TIX.pay[rank] * (t.zwei ? 1.45 : 1) * (this.kopfLaune?.() === 'albern' ? 1.1 : 1) * (1 + this.leg('fix'))); },
  openFall(id) { const t = this.s.tix?.L.find(t => t.id === id); return t ? new Fall(t, { ohr: this.ab('ohr'), doppel: this.ab('doppel') }) : null; },
  ticketDone(id, rank) {
    const s = this.s, q = s.tix, t = q?.L.find(t => t.id === id); if (!t) return null; q.L = q.L.filter(x => x !== t); const v = this.ticketPay(t, rank), st = s.stats; st.tickets = (st.tickets || 0) + 1; this.megaFall(); this.earn(v, 'ticket'); this.tat('ticket', { S: 1.3, A: 1.1, B: 1, C: .8 }[rank], 'ticket:' + t.k); const core = rank === 'S' ? this.sRank() : 0, tr = this.trustAdd(t.d, .3 * { S: 1.3, A: 1.1, B: 1, C: .8 }[rank] * (this.ab('stamm') ? 2 : 1)); if (this.leg('weiter')) { const a = Object.keys(s.net.d).filter(k => k !== t.d).sort((a, b) => s.net.d[a].l + s.net.d[a].x - s.net.d[b].l - s.net.d[b].x)[0]; if (a) this.trustAdd(a, tr * .5); } this.emit('ticketdone', { t, v, rank, trust: tr, viertel: DIST[t.d].n, core }); const neu = !(s.lern ||= {})[t.k]; s.lern[t.k] = 1; return { v, core, trust: tr, d: t.d, echt: neu ? FAELLE[t.k].echt : 0 }; // die Lehre gibt es je Fehlerart einmal
  },
};

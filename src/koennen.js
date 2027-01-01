// Können: kommt nur aus dem, was man tut, nie aus dem Kontostand. Jedes Level gibt einen Punkt für die Tafel.
// Das erste Mal zählt am meisten, und was man länger nicht gemacht hat, zählt doppelt. Weniger als einfach gibt es nie.
import { ITEMS, LEVEL_XP, MAXLV, EIN, SOLL, ortOf } from './data.js';

// Tätigkeiten: Name und Punkte je Mal
export const TAT = {
  kabel: { n: 'Kabel verlegen', p: 2 }, bau: { n: 'Server bauen', p: 30 }, teil: { n: 'Teile einbauen', p: 3 }, sort: { n: 'Sortieren', p: 1 }, fix: { n: 'Störungen beheben', p: 3 }, takt: { n: 'Übertakten', p: 2.5 }, ticket: { n: 'Tickets lösen', p: 26 }, arch: { n: 'Daten einlagern', p: 7 }, gast: { n: 'Gäste versorgen', p: 24 },
  job: { n: 'Aufträge', p: 12 }, jagd: { n: 'Kopfgelder', p: 10 }, putz: { n: 'Aufräumen', p: 4 }, strom: { n: 'Strom machen', p: 2 }, netz: { n: 'Viertel anschließen', p: 60 }, kern: { n: 'Besonderes', p: 10 }, meister: { n: 'Meisterstücke', p: 250 },
};
export const kn = n => n * 10; // ◈ steht für Können: so viel bringt eine Belohnung „n“ mindestens
export const FRISCH = 600, ERST = 20; // nach so vielen Sekunden Pause zählt eine Tätigkeit doppelt, so viel gibt es für jedes erste Mal extra

// Die Tafel. r: Reihe (ab welchem Level, siehe REIHE), b: braucht vorher, up/br: schaltet die passende Stelle im Spiel
export const REIHE = [2, 6, 12, 20];
export const ZWEIGE = { bau: ['Bauen', '#ffd92e'], leit: ['Leitungen', '#12dfff'], kraft: ['Energie und Kälte', '#ff8a1f'], leute: ['Menschen', '#ff5fa8'] };
const F = (z, r, n, d, o = {}) => ({ z, r, n, d, ...o });
export const TAFEL = {
  beine: F('bau', 0, 'Schnelle Beine', 'Du läufst 30 % schneller.', { up: ['legs', 2] }),
  besen: F('bau', 0, 'Großer Besen', 'Aufräumen geht dreimal so schnell.'),
  arm: F('bau', 0, 'Langer Arm', 'Du greifst einen Meter weiter.'),
  werk: F('bau', 1, 'Gutes Werkzeug', 'Alle Minispiele sind eine Stufe leichter.', { up: ['repair', 1] }),
  vorbau: F('bau', 1, 'Vormontiert', 'Stellst du ein Gehäuse ins Rack, stecken die besten Teile aus deinem Gepäck gleich mit drin.'),
  eisen: F('bau', 1, 'Altes Eisen', 'Verkaufen bringt 75 statt 60 %.'),
  takt6: F('bau', 2, 'Sechster Takt', 'Übertakten geht immer eine Stufe höher, als dein Level erlaubt.'),
  finger: F('bau', 2, 'Ruhige Finger', 'Am Sortiertisch zählt der erste Fehlgriff je Kiste nicht.'),
  kiste: F('bau', 2, 'Tiefer Griff', 'In jeder Schrottkiste stecken zwei brauchbare Teile mehr.'),
  hand: F('bau', 3, 'Meisterhand', 'Rang S beim Übertakten gibt gleich zwei Takte auf einmal.'),
  reserve: F('bau', 3, 'Stille Reserve', 'Fällt ein Server aus, arbeitet er noch zwei Minuten lang weiter. Zeit genug, um in Ruhe hinzugehen.'),
  passt: F('bau', 3, 'Passt schon', 'In jedes Gehäuse gehen Teile, die eine Stufe höher sind als erlaubt.'),

  instinkt: F('leit', 0, 'Kabelkamm', 'G richtet alle Kabel eines Racks aus. Eins nach dem anderen gleitet auf seinen saubersten Weg.'),
  faden: F('leit', 0, 'Ruhiger Faden', 'Ein schiefes Kabel beendet deine Serie nicht mehr.'),
  rest: F('leit', 0, 'Restrolle', 'Kabel kosten nichts mehr.'),
  weit: F('leit', 1, 'Weitblick', 'Mit einem Kabel in der Hand reichst du mehr als doppelt so weit.', { b: 'instinkt' }),
  ohr: F('leit', 1, 'Gutes Gehör', 'Bei jedem Ticket hörst du sofort, was es nicht ist. Eine falsche Ursache fällt gleich weg.'),
  schott: F('leit', 1, 'Schott', 'Viren springen nicht mehr auf andere Server über.'),
  griff: F('leit', 2, 'Ein Griff, ein Rack', 'G verkabelt ein ganzes Rack, Server für Server.', { b: 'weit' }),
  breit: F('leit', 2, 'Breite Leitung', 'Jeder Switch schafft die Hälfte mehr.'),
  puffer: F('leit', 2, 'Puffer', 'Dein Uplink schafft ein Viertel mehr.'),
  doppel: F('leit', 3, 'Zwei Messspitzen', 'Das Prüfgerät misst die Nachbarstelle gleich mit.'),
  atem: F('leit', 3, 'Langer Atem', 'In der Datenmine hast du fünf Tauchgänge auf Vorrat und einen Scan mehr.', { up: ['suit', 1], br: 'lung' }),
  herz: F('leit', 3, 'Zweites Herz', 'In der Datenmine hast du ein Herz mehr.', { br: 'heart' }),

  schwung: F('kraft', 0, 'Volle Schwungmasse', 'Stromquellen laufen die Hälfte länger.'),
  nach: F('kraft', 0, 'Letzte Reserve', 'Eine leere Quelle läuft noch 90 Sekunden nach.'),
  luft: F('kraft', 0, 'Freier Atem', 'Racks vertragen 40 % mehr Wärme, ganz ohne Kühlmodul.'),
  imtakt: F('kraft', 1, 'Im Takt', 'Wirfst du eine Stromquelle an, laden alle anderen um ein Viertel mit.'),
  sanft: F('kraft', 1, 'Sanfter Takt', 'Übertaktete Server brauchen nur halb so viel Extrastrom.'),
  bild: F('kraft', 1, 'Wärmebild', 'Halt H gedrückt, und du siehst, wie warm jedes Rack ist.'),
  regen: F('kraft', 2, 'Regenrinne', 'Solange es regnet, leeren sich deine Stromquellen nur halb so schnell.'),
  wieder: F('kraft', 2, 'Springt von allein an', 'Überlastete Stromquellen und Stromleisten schalten sich nach 30 Sekunden selbst wieder ein.'),
  ruhe: F('kraft', 2, 'Ruhiger Strom', 'Störungen kommen ein Viertel seltener.', { up: ['ice', 1] }),
  vorrat: F('kraft', 3, 'Kalter Vorrat', 'Kühlst du ein Rack ab, kühlen alle anderen im Raum gleich mit.'),
  spar: F('kraft', 3, 'Sparflamme', 'Alle Server brauchen 10 % weniger Strom.'),
  tank: F('kraft', 3, 'Halber Preis an der Zapfsäule', 'Nachfüllen kostet nur noch die Hälfte.'),

  feil: F('leute', 0, 'Nachverhandeln', 'Bei jedem Angebot kannst du 30 % mehr Lohn fordern. Dafür ist die Expresszeit ein Drittel kürzer.'),
  geduld: F('leute', 0, 'Einen Moment noch', 'Einmal je Auftrag setzt du die Expresszeit wieder auf Anfang.'),
  riecher: F('leute', 0, 'Guter Riecher', 'Datengeister, Kurierdrohnen und Datenstürme kommen 25 % öfter.', { br: 'luck' }),
  vier: F('leute', 1, 'Vierter Auftrag', 'Vier Aufträge laufen gleichzeitig statt drei.', { br: 'jobs' }),
  mund: F('leute', 1, 'Weitersagen', 'Das Vertrauen der Viertel wächst ein Viertel schneller.'),
  neu: F('leute', 1, 'Neu mischen', 'Gefallen dir die drei Karten nicht, ziehst du einmal neu.'),
  jagd: F('leute', 2, 'Viertes Kopfgeld', 'Vier Kopfgelder laufen gleichzeitig statt drei.', { br: 'hunt' }),
  stamm: F('leute', 2, 'Gern geschehen', 'Gelöste Tickets bringen doppelt so viel Vertrauen.'),
  rabatt: F('leute', 2, 'Alte Freunde', 'Teile und Geräte kosten 5 % weniger.'),
  nacht: F('leute', 3, 'Platz beim Nachbarn', 'Die Gasse leiht dir Regale. In deinen Lagerschrank passt die Hälfte mehr.'),
  boden: F('leute', 3, 'Doppelter Boden', 'Jede vierte Beutekiste füllt sich nach dem Öffnen wieder auf.', { br: 'crate' }),
  andrang: F('leute', 3, 'Andrang halten', 'Datenstürme dauern doppelt so lange.'),
};
const UPS = {}, BRS = {}; for (const k in TAFEL) { const q = TAFEL[k]; if (q.up) (UPS[q.up[0]] ||= []).push([k, q.up[1]]); if (q.br) BRS[q.br] = k; }
export const brOf = k => BRS[k];

// Alles, was nicht Ordnung ist, hebt den Erlös zusammen um höchstens ein Viertel. Mit voller Ordnung (+60 %) ergibt das genau das Doppelte
export const ANDENKEN = .25;

export const KOENNEN = { // Methoden für die Simulation. s.tafel = { Fähigkeit: 1 }, s.tat = { Tätigkeit: [Anzahl, zuletzt] }, s.erst = { Schlüssel: 1 }
  ab(k) { return !!this.s.tafel?.[k]; },
  // Die alten Implantate heißen im Code weiter so, geschaltet werden sie über die Tafel
  up(k) { if (k === 'route') return this.ab('instinkt') + this.ab('weit') + this.ab('griff'); let n = 0; for (const [q, v] of UPS[k] || []) if (this.ab(q)) n += v; return n; },
  get punkte() { return Math.min(MAXLV, this.s.level); },
  get frei() { return this.punkte - Object.keys(this.s.tafel || {}).length; },
  tafelOffen() { return this.s.level >= REIHE[0]; },
  // Warum geht diese Fähigkeit gerade nicht? null: sie geht
  tafelWarum(k) { const q = TAFEL[k]; if (!q) return 'Gibt es nicht'; if (this.ab(k)) return null; if (this.s.level < REIHE[q.r]) return `Ab Level ${REIHE[q.r]}`; if (q.b && !this.ab(q.b)) return `Braucht „${TAFEL[q.b].n}“`; if (this.frei < 1) return 'Kein Punkt frei. Nimm woanders einen weg'; return null; },
  // Einstecken oder wieder herausnehmen, jederzeit und ohne Kosten
  stecke(k) {
    const s = this.s; if (!TAFEL[k] || this.tafelWarum(k)) return false; if (this.ab(k)) { delete s.tafel[k]; for (const q in TAFEL) if (TAFEL[q].b && this.ab(q) && !this.ab(TAFEL[q].b)) delete s.tafel[q]; } else s.tafel[k] = 1;
    if (k === 'jagd') { s.hunt.length = Math.min(s.hunt.length, this.huntMax); this.checkBounties(); } for (const e of s.ents) for (const d of e.devs || []) if (!this.ab('takt6') && d.parts?.oc === 'oc6') d.parts.oc = 'oc5'; // der sechste Takt gehört zur Fähigkeit
    this.update(0); this.emit('tafel', { k, an: this.ab(k) }); return true;
  },
  // Etwas getan: n mal die Punkte der Tätigkeit. erst: Schlüssel für das erste Mal
  tat(k, n = 1, erst) {
    const s = this.s, T = TAT[k], q = (s.tat ||= {})[k] ||= [0, -1e9], t = s.stats.time, neu = erst && !(s.erst ||= {})[erst], ruh = k !== 'kern' && t - q[1] >= FRISCH; if (neu) s.erst[erst] = 1;
    let v = T.p * n * (ruh || neu ? 2 : 1) * (1 + this.leg('learn')) * (this.friend('mika') ? 1.1 : 1) + (neu ? ERST : 0); q[0]++; if (!(k === 'sort' && s.sort)) q[1] = t; this.zeitTat(k); this.gainXp(v); return v;
  },
  gainXp(v) {
    const s = this.s; s.xp += v; this.emit('xp', v);
    while (s.level < MAXLV && s.xp >= LEVEL_XP[s.level]) { s.level++; this.merk('Level ' + s.level); this.emit('level', { level: s.level, items: Object.values(ITEMS).filter(i => i.lvl === s.level && !i.v).map(i => i.name), reihe: REIHE.indexOf(s.level) }); this.rollOffers(); }
  },
  // Kerne gibt es nicht mehr als Währung: ◈ steht jetzt für Können.
  addCores(n) { this.tat('kern', n); this.emit('cores', n); },

  // ---------- Lohn ----------
  get ort() { return Math.max(this.s.room, Math.min(ortOf(this.s.level), this.s.home?.own ?? this.s.room)); }, // welches Kapitel gerade zählt
  // Was eine Minute gerade wert ist: das laufende Einkommen, mindestens aber das von drei ordentlichen Servern an diesem Ort. So lohnt sich Handarbeit immer
  get minute() { const c = this.ort, u = c ? EIN[c - 1] * 1.15 : EIN[0] * 3 / SOLL[0]; return Math.max(u, (this.gross || 0) * 60); },
  lohn(min) { return this.minute * min; },
  // Alle kleinen Boni zusammen, gedeckelt
  get andenkenRoh() { return this.andenkenTeile().reduce((a, q) => a + q[1], 0); },
  get andenken() { return Math.min(ANDENKEN, this.andenkenRoh); },

  // ---------- Mitschrift der Spielzeiten: nur lokal im Spielstand, zu sehen im Testmenü ----------
  // tun: womit man gerade beschäftigt ist, das setzt die Oberfläche. Ohne Eingabe zählt die Zeit als Zuschauen
  merk(n) { const z = this.s.zeit ||= {}; (z.neu ||= []).push([Math.round(this.s.stats.time), n, this.s.room]); if (z.neu.length > 400) z.neu.splice(0, 100); },
  merkNeu(n) { if (!(this.s.zeit?.neu || []).some(q => q[1] === n)) { this.merk(n); return true; } return false; },
  zeitTick(dt) { const z = this.s.zeit ||= {}, k = this.tun || 'lauf', o = (z.ort ||= {})[this.s.room] ||= {}; o[k] = (o[k] || 0) + dt; },
  zeitTat(k) { const z = this.s.zeit ||= {}, o = (z.tat ||= {})[this.s.room] ||= {}; o[k] = (o[k] || 0) + 1; },
  zeitGeld(k, v) { const z = this.s.zeit ||= {}, o = (z.geld ||= {})[this.s.room] ||= {}; o[k] = (o[k] || 0) + v; },

  // Der allererste Server: das Spiel merkt ihn sich für ganz am Ende
  erster(d) { const s = this.s; if (s.first) return; s.first = { t: Math.round(s.stats.time), item: d.item }; d.first = 1; },

  // Was später im Spiel dazukommt: an welchem Ort. Wer vor 7.0 angefangen hat, behält alles
  darf(k) { return !!this.s.alt || this.homeInit().own >= { mine: 1, rent: 6, boss: 7 }[k]; },
};

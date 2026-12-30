// Schlagzeilen für das Laufband unter der eigenen Werbewand: echte Taten zuerst, dazwischen kleine Geschichten aus der Stadt.
import { DIST, distCount } from './network.js';
import { MEGA } from './mega.js';
import { ITEMS, ROOMS } from './data.js';
const num = n => n >= 1e9 ? `${Math.floor(n / 1e9).toLocaleString('de-DE')} Milliarden` : n >= 1e6 ? `${Math.floor(n / 1e6).toLocaleString('de-DE')} Millionen` : Math.floor(n).toLocaleString('de-DE');
// Ereignis -> Zeile. null: keine Meldung wert
const TALE = {
  level: (g, q, F) => q.level % 2 ? null : `${F} erreicht Level ${q.level}, die Konkurrenz prüft ihre Kündigungsschutzverträge`,
  distup: (g, q, F) => DIST[q.k] && `${DIST[q.k].n} wächst: Anwohner danken ${F} für schnelleres Netz`,
  dist: (g, q, F) => DIST[q.k] && `${DIST[q.k].n} ist jetzt bei ${F}. Der Pizzadienst findet wieder alle Adressen`,
  boss: (g, q, F) => `Der Eintreiber wurde vor der Tür von ${F} gesehen. Es heißt, er war nervös`,
  room: (g, q, F) => q.first ? `${F} zieht um: ${ROOMS[q.to].name}. Möbelpacker spricht von „sehr vielen Kabeln“` : null,
  mega: (g, q, F) => MEGA[q.k] && q.st ? `${MEGA[q.k].n}: nächste Bauetappe fertig, bezahlt von ${F}` : null,
  legend: (g, q, F) => ITEMS[q] && `Sammler fassungslos: ${ITEMS[q].name} steht jetzt bei ${F}`,
  home: (g, q, F) => q.all ? `${F} ist angekommen. Die Nachbarn haben Kuchen gebracht` : null,
  tenant: (g, q, F) => `${q.c} schwört auf Mietracks von ${F}`,
  rank: (g, q, F) => q.rank === 'S' ? `Kabelwunder bei ${F}: Kunstkritiker weint vor einem Rack` : null,
  stormend: (g, q, F) => `Datensturm vorbei, ${F} hat einfach weitergerechnet`,
  fans: (g, q, F) => `Fanclub von ${F} wächst, erste Tattoos gesichtet`,
};
const EVE = ['Silvester: Die ganze Stadt schaut heute Nacht nach oben', 'Drohnenschwarm übt den Countdown, bei vier hakt es noch', 'Nudelbar hat bis zum ersten Sonnenaufgang geöffnet'];
const CITY = [
  'Regen bis Donnerstag, danach Regen', 'Verlorene Katze gefunden, Katze war nicht verloren', 'Nudelbar meldet Rekord: 9.000 Schüsseln in einer Nacht', 'Linie 7 pünktlich, Fahrgäste verwirrt', 'Hologramm verliebt sich in Hologramm, Hochzeit im Frühjahr', 'Studie: Neonlicht macht nicht wach, nur schön', 'Getränkeautomat in Sektor 7 gibt jetzt Lebensratschläge', 'Riesiger Koi über der Innenstadt, Behörden nennen es „Werbung“', 'Taube fährt seit drei Wochen kostenlos Bahn', 'Lotus-Hotel tauscht Schlüssel gegen Lieder', 'Dach der Woche: der Nachtmarkt, zum neunten Mal', 'Fundbüro sucht Besitzer von 412 linken Handschuhen', 'Riesenrad steht still, alle fanden es romantisch', 'Drohne liefert Suppe an falsche Adresse, neue Freundschaft', 'Umfrage: 7 von 10 Androiden träumen von Schafen', 'Mond heute besonders groß, sagt der Mond', 'Kaffee wird teurer, Schlaf bleibt gratis', 'Wäscheleine in Block 9 zum Kulturerbe erklärt',
];
export class Headlines {
  constructor(game) { this.g = game; this.L = []; this.i = Math.floor(Math.random() * CITY.length); this.n = 0; for (const k in TALE) game.on(k, q => { const t = TALE[k](game, q ?? {}, this.firm); if (t) this.push(t); }); }
  get firm() { return (this.g.s.firm || 'DATAPUNK').slice(0, 14); }
  push(t) { if (this.L.includes(t)) return; this.L.unshift(t); this.L.length = Math.min(4, this.L.length); this.n++; }
  stand() { // Zeilen zum aktuellen Stand, wenn gerade nichts passiert ist
    const g = this.g, s = g.s, F = this.firm, d = distCount(g), on = [...g.dev.values()].filter(x => x.d.parts && x.d.on).length, L = [];
    if (s.stats.earned > 5e4) L.push(`Schon ${num(s.stats.earned)} Credits umgesetzt: ${F} bleibt bescheiden, die Stromrechnung nicht`); if (d > 1) L.push(`${F} versorgt ${d} Viertel mit Daten`); if (on > 9) L.push(`${on} Server surren bei ${F}, Nachbarn schlafen dadurch besser`); if (s.stats.cables > 60) L.push(`${num(s.stats.cables)} Kabel verlegt und keines verknotet: ${F} im Porträt`); if (s.stats.toys > 20) L.push(`Unbekannte Person drückt bei ${F} ständig auf den großen Knopf`); if (s.boss > 0) L.push(`${s.boss}-mal hat ${F} den Eintreiber nach Hause geschickt`); if (g.order > 92) L.push(`Ordnung ${Math.round(g.order)} bei ${F}: Hausmeister der Stadt pilgern an`); return L;
  }
  line() { // abwechselnd Eigenes und Stadtklatsch, Neues zuerst
    this.t = !this.t; if (this.L.length && (this.t || this.L.length > 2)) return this.L.shift(); const S = this.stand(), d = this.g.clock?.(); if (!this.t && d?.getMonth() === 11 && d.getDate() > 29 && this.n++ % 2) return EVE[this.i++ % EVE.length]; return this.t && S.length ? S[this.n++ % S.length] : CITY[this.i++ % CITY.length];
  }
}

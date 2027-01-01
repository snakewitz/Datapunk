// Das Finale: Die Stadt wird dunkel, und du fährst sie vom Mond aus wieder hoch, Ort für Ort. An jedem steht jemand, den du kennst, und du führst ihre Hände.
// Jeder Griff ist ein kurzes Rätsel aus dem, was man dort gelernt hat. Falsch kostet nichts. Alles wird nach jedem Ort gespeichert.
import { MASCHEN } from './wache.js';
import { ECHO } from './mond.js';
export const MEISTER = ['probe', 'flut', 'turnier', 'premiere', 'stecker', 'rennen', 'voll', 'sturm', 'stunde', 'ssturm', 'allein'];
// o: Ort, wer: Stimme, a: Rätselart, s: was sie sagen, d: danach
export const GRIFFE = [
  { o: 'Garage', wer: 'Mika', a: 'takt', n: 3, per: 5.4, c: '#ffd92e', t: 'Aggregat anwerfen', s: 'Der Schlüssel lag unter der Matte. Hier steht noch dein altes Aggregat. Sag mir, wann ich ziehen soll. Aber denk dran, ich höre dich erst nach 2,6 Sekunden.', h: 'Gib das Zeichen früh genug: Wenn es bei Mika ankommt, muss der Zeiger im grünen Feld sein. Dreimal.', d: 'Es läuft! Und weißt du, welcher Server zuerst wieder an war? Dein allererster.' },
  { o: 'Keller', wer: 'Vesna', a: 'kopie', c: '#12dfff', t: 'Die richtige Kopie', s: 'Das Wasser war hoch, das Original hat Löcher. Im Regal stehen sechs Kopien, und fünf davon taugen nichts.', h: 'Nur eine Kopie stimmt überall dort, wo das Original noch lesbar ist.', d: 'Genau die. Tomas hätte jetzt gepfiffen.' },
  { o: 'Netzcafé', wer: 'Juno', a: 'weg', c: '#ff2fa8', t: 'Kurze Umleitung', s: 'Die halbe Gegend ist gesperrt, aber zwölf Leute stehen vor der Tür und wollen schreiben, dass es ihnen gut geht.', h: 'Leg eine Leitung von links nach rechts. Sie darf keinen Umweg machen.', d: 'Sie schreiben. Alle gleichzeitig. Es ist ganz still hier drin.' },
  { o: 'Glashaus', wer: 'Herr Sato', a: 'rohr', c: '#ff8a1f', t: 'Warme Luft', s: 'In den Studios wird es kalt, und der Topf auch. Dreh die Rohre, ich halte die Lampe.', h: 'Klick auf ein Rohrstück dreht es. Die Wärme muss von links oben nach rechts unten kommen.', d: 'Die Scheiben beschlagen wieder. So riecht Zuhause.' },
  { o: 'Stellwerk', wer: 'Frau Ott', a: 'zwei', c: '#ffb02e', t: 'Zwei Wege', s: 'Das Klinikviertel hängt an mir. Ein Weg reicht mir nicht, das wissen Sie ja.', h: 'Jedes Gerät braucht genau zwei Verteiler. Kein Verteiler schafft mehr als drei. Graue Buchsen sind hinüber.', d: 'Beide Wege stehen. Der OP hat Licht, es hat niemand etwas gemerkt.' },
  { o: 'Tower', wer: 'Zero', a: 'takt', n: 4, per: 3.9, c: '#c9a0ff', t: 'Der Takt', s: 'Die Funkuhren laufen auseinander. Wenn die Börse im falschen Takt aufwacht, verkauft sie sich selbst. Schlag mit.', h: 'Dein Schlag kommt erst nach 2,6 Sekunden an. Viermal ins grüne Feld.', d: 'Alles im Takt. Ich geb es nicht gern zu, aber das war schön.' },
  { o: 'Hotel', wer: 'Sami', a: 'leise', c: '#ff6ac8', t: 'Leise hochfahren', s: 'In den Kapseln schlafen alle noch. Die haben gar nicht gemerkt, dass die Stadt aus war. Lassen wir sie?', h: 'Bring genug Leistung zusammen, ohne dass es lauter als 30 dB wird. Viele leise Maschinen sind leiser als eine laute.', d: 'Keiner ist aufgewacht. Einer hat geschnarcht, aber das zählt nicht.' },
  { o: 'Sendeturm', wer: 'Opa Brandt', a: 'masche', c: '#ff4a4a', t: 'Wer klopft da?', s: 'Kaum ist der Turm an, will schon einer rein. Ich kenn das. Aber du kennst es besser.', h: 'Lies das Protokoll. Welche Masche ist das?', d: 'Weg ist er. Jetzt hört mich wieder die ganze Stadt. Guten Morgen, Leute!' },
  { o: 'Plattform', wer: 'Dein Kopf', a: 'genau', c: '#ffc94d', t: 'Genau aufgeteilt', s: 'Ich habe Strom für ein paar Viertel, aber nicht für alle. Und es darf nichts übrig bleiben, sonst kippt das Netz.', h: 'Wähl Viertel aus, bis der Strom genau aufgeht.', d: 'Kein Kilowatt zu viel. Du hast mir das beigebracht, weißt du noch?' },
  { o: 'Orbit', wer: 'Rin', a: 'stimme', c: '#8ab8ff', t: 'Drei Stimmen', s: 'Ich habe den Startcode dreimal empfangen, und dreimal war ein bisschen etwas falsch. Entscheide du.', h: 'In jeder Spalte haben zwei von drei recht. Stell unten den richtigen Code ein.', d: 'Das war der Letzte. Schau aus dem Fenster. Schau!' },
];
export const ENDEN = {
  zurueck: { n: 'Zurückbringen', c: '#12dfff', s: 'Der Kern zieht wieder in die Stadt. Alles wird, wie es war, nur dass sie jetzt weiß, wer sie weckt.', d: 'Die Stadt ist wieder ganz. Und jede Nacht, kurz vor drei, geht ein Licht zu dir hinauf.' },
  teilen: { n: 'Verteilen', c: '#3dff9e', s: 'Jedes Viertel bekommt ein eigenes kleines Stück. Nie wieder kann einer allein das Licht ausmachen.', d: 'Sechzehn kleine Rechenzentren, sechzehn Farben. Keins davon gehört jemandem. Alle gehören allen.' },
  kopf: { n: 'Dein Kopf übernimmt', c: '#ffc94d', s: 'Der Kopf, den du angelernt hast, passt ab jetzt auf die Stadt auf. Er hat es ja von dir.', d: 'Er hat als Erstes die Ampeln grün gemacht. Alle. Er übt noch.' },
};
const mix = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }, zahl = (r, a, b) => a + Math.floor(r() * (b - a + 1));
// ---------- Rätsel: bauen und prüfen ----------
export const RW = 5, RH = 3, WW = 7, WH = 5; // Rohre, Umleitung
const N4 = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // oben, rechts, unten, links
export const offen = (t, r) => (t ? [0, 1] : [0, 2]).map(x => (x + r) % 4); // t: 0 gerade, 1 Bogen
export function rohrFluss(P, D) { const S = new Set(); let x = 0, y = 0, von = 3; for (let i = 0; i < 30; i++) { const n = y * RW + x, o = offen(P.T[n], D[n]); if (!o.includes(von) || S.has(n)) return { S, ok: false }; S.add(n); const zu = o.find(q => q !== von); if (x === RW - 1 && y === RH - 1 && zu === 1) return { S, ok: true }; x += N4[zu][0]; y += N4[zu][1]; if (x < 0 || y < 0 || x >= RW || y >= RH) return { S, ok: false }; von = (zu + 2) % 4; } return { S, ok: false }; }
const kurz = zu => { const q = []; let L = []; for (let y = 0; y < WH; y++) if (!zu.has(y * WW)) { q[y * WW] = 1; L.push(y * WW); } while (L.length) { const M = []; for (const n of L) { if (n % WW === WW - 1) return q[n]; for (const [a, b] of N4) { const x = n % WW + a, y = Math.floor(n / WW) + b, m = y * WW + x; if (x >= 0 && y >= 0 && x < WW && y < WH && !zu.has(m) && !q[m]) { q[m] = q[n] + 1; M.push(m); } } } L = M; } return 0; };
export const laut = (P, V) => { const s = V.reduce((a, v, i) => a + (v ? 10 ** ((P.M[i].db + v * P.M[i].st) / 10) : 0), 0); return s ? 10 * Math.log10(s) : 0; }, kraft = (P, V) => V.reduce((a, v, i) => a + v * P.M[i].p, 0);
export function raetsel(i, r) {
  const G = GRIFFE[i]; if (G.a === 'takt') return { a: 'takt', n: G.n, per: G.per, gut: .3 };
  if (G.a === 'kopie') { const B = Array.from({ length: 30 }, () => +(r() < .5)), loch = mix([...B.keys()], r).slice(0, 12), sicht = [...B.keys()].filter(n => !loch.includes(n)), K = [B.map((b, n) => loch.includes(n) ? +(r() < .5) : b)]; mix(sicht, r).slice(0, 5).forEach((n, j) => K.push(K[0].map((b, m) => m === n || j > 2 && loch.includes(m) && r() < .4 ? 1 - b : b))); const o = mix(K.map((_, n) => n), r); return { a: 'kopie', B, loch, K: o.map(n => K[n]), x: o.indexOf(0) }; }
  if (G.a === 'weg') for (;;) { const zu = new Set(mix(Array.from({ length: WW * WH }, (_, n) => n), r).slice(0, 12)), k = kurz(zu); if (k >= WW + 2) return { a: 'weg', zu: [...zu], k }; }
  if (G.a === 'rohr') { let x = 0, y = 0, von = 3; const T = Array.from({ length: RW * RH }, () => +(r() < .6)), L = []; for (;;) { const ende = x === RW - 1 && y === RH - 1; let zu = ende ? 1 : x === RW - 1 ? 2 : y === RH - 1 ? 1 : r() < .5 ? 1 : 2; T[y * RW + x] = +((zu + 2) % 4 !== von); L[y * RW + x] = [von, zu]; if (ende) break; x += N4[zu][0]; y += N4[zu][1]; von = (zu + 2) % 4; } const loes = T.map((t, n) => L[n] ? [0, 1, 2, 3].find(q => { const o = offen(t, q); return o.includes(L[n][0]) && o.includes(L[n][1]); }) : 0); let D; do D = T.map(() => zahl(r, 0, 3)); while (rohrFluss({ T }, D).ok); return { a: 'rohr', T, D, loes }; }
  if (G.a === 'zwei') { let L; do { const c = [0, 0, 0, 0]; L = Array.from({ length: 5 }, () => { const o = mix([0, 1, 2, 3], r).sort((a, b) => c[a] - c[b]).slice(0, 2); o.forEach(q => c[q]++); return o; }); } while ([0, 1, 2, 3].some(c => L.filter(q => q.includes(c)).length > 3)); const aus = mix(L.flatMap((o, i) => [0, 1, 2, 3].filter(c => !o.includes(c)).map(c => i * 4 + c)), r).slice(0, 6); return { a: 'zwei', aus, loes: L.flatMap((o, i) => o.map(c => i * 4 + c)) }; }
  if (G.a === 'leise') { const M = mix([{ n: 'Alte Turbine', p: 9, db: 17, st: 3.4 }, { n: 'Kleiner Lüfter', p: 3, db: 9, st: 2.2 }, { n: 'Pumpe im Keller', p: 5, db: 14, st: 2.6 }, { n: 'Notstrom', p: 7, db: 21, st: 2.2 }], r).map(m => ({ ...m, db: m.db + Math.floor(r() * 3) })); let b = 0, loes; for (let n = 0; n < 625; n++) { const V = [n % 5, Math.floor(n / 5) % 5, Math.floor(n / 25) % 5, Math.floor(n / 125)], P = { M }; if (laut(P, V) <= 30 && kraft(P, V) > b) { b = kraft(P, V); loes = V; } } return { a: 'leise', M, soll: Math.floor(b * .93), loes }; }
  if (G.a === 'masche') { const x = Math.floor(r() * MASCHEN.length), M = MASCHEN[x]; return { a: 'masche', L: M.S.map(z => z[Math.floor(r() * z.length)]), W: mix(MASCHEN.map(m => m.g), r), x: M.g }; }
  if (G.a === 'genau') { const N = mix(['Nudelgasse', 'Hafen', 'Spielhallen', 'Unterstadt', 'Filmstudios', 'Klinikviertel', 'Magnetbahn', 'Börse'], r).slice(0, 7); let V; do V = N.map(() => zahl(r, 11, 49)); while (new Set(V).size < 7); const loes = mix([0, 1, 2, 3, 4, 5, 6], r).slice(0, zahl(r, 3, 4)); return { a: 'genau', N, V, soll: loes.reduce((a, q) => a + V[q], 0), loes }; }
  const B = Array.from({ length: 9 }, () => +(r() < .5)), R = [0, 1, 2].map(() => [...B]); B.forEach((_, c) => { if (r() < .75) { const q = Math.floor(r() * 3); R[q][c] = 1 - R[q][c]; } }); return { a: 'stimme', R, x: B };
}
// Stimmt die Antwort? Zurück kommt leer oder ein Satz, woran es liegt
export function pruefe(P, A) {
  if (P.a === 'kopie') return A === P.x ? '' : 'Die passt an einer lesbaren Stelle nicht'; if (P.a === 'masche') return A === P.x ? '' : 'Das war es nicht, es klopft weiter';
  if (P.a === 'weg') { const S = new Set(A); if (A.some(n => P.zu.includes(n))) return 'Da ist gesperrt'; const q = new Set([...S].filter(n => n % WW === 0)), L = [...q]; while (L.length) { const n = L.pop(); for (const [a, b] of N4) { const x = n % WW + a, y = Math.floor(n / WW) + b, m = y * WW + x; if (x >= 0 && y >= 0 && x < WW && y < WH && S.has(m) && !q.has(m)) { q.add(m); L.push(m); } } } return ![...q].some(n => n % WW === WW - 1) ? 'Die Leitung kommt nicht an' : S.size > P.k ? 'Zu lang, da geht es kürzer' : ''; }
  if (P.a === 'rohr') return rohrFluss(P, A).ok ? '' : 'Hier kommt noch nichts an';
  if (P.a === 'zwei') return A.some(n => P.aus.includes(n)) ? 'Die Buchse ist hinüber' : [0, 1, 2, 3, 4].some(i => A.filter(n => Math.floor(n / 4) === i).length !== 2) ? 'Ein Gerät hat nicht genau zwei Wege' : [0, 1, 2, 3].some(c => A.filter(n => n % 4 === c).length > 3) ? 'Ein Verteiler ist überlastet' : '';
  if (P.a === 'leise') return laut(P, A) > 30.0001 ? 'Da hat sich jemand umgedreht, zu laut' : kraft(P, A) < P.soll ? 'Das reicht noch nicht' : ''; if (P.a === 'genau') { const s = A.reduce((a, n) => a + P.V[n], 0); return s === P.soll ? '' : s < P.soll ? 'Da bleibt Strom übrig' : 'So viel Strom gibt es nicht'; }
  return A.every((b, c) => b === P.x[c]) ? '' : 'Eine Spalte stimmt noch nicht';
}
export const loese = P => ({ kopie: P.x, masche: P.x, rohr: P.loes, zwei: P.loes, leise: P.loes, genau: P.loes, stimme: P.x }[P.a]);
// Zeiger: -1 bis 1, in der Mitte ist das grüne Feld
export const zeiger = (P, t) => Math.sin(t / P.per * Math.PI * 2);
// ---------- Ablauf ----------
export const FINALE = { // s.fin = { st: dunkel, brief, ort, danach, vanta, wahl, fertig, i, t, n Treffer, nein }
  finWhy() { const s = this.s, n = MEISTER.filter(k => !s.m[k]).length; return !this.aufMond() ? 'Das beginnt auf dem Mond' : n ? `Noch ${n} ${n === 1 ? 'Meisterstück' : 'Meisterstücke'} offen` : !this.mondInit().kern ? 'Erst sollen alle Kuppeln leuchten' : s.allein ? 'Gerade läuft etwas anderes' : ''; },
  finDa() { return !!this.s.fin && this.s.fin.st !== 'fertig'; },
  // Die Stadt ist von hier aus dunkel, bis die Orte wieder laufen. 0 bis 1
  stadtHell() { const f = this.s.fin; return !f || f.st === 'wahl' || f.st === 'fertig' ? 1 : f.st === 'dunkel' || f.st === 'brief' ? 0 : (f.i + (f.st === 'danach' ? 1 : 0)) / GRIFFE.length; },
  finStart() { if (this.finDa() || this.finWhy()) return false; this.s.fin = { st: 'dunkel', i: 0, t: 0 }; this.emit('finale', { st: 'dunkel' }); return true; },
  finRaetsel(neu) { const f = this.s.fin; if (!f || f.st !== 'ort') return null; if (neu || !f.P) { f.P = raetsel(f.i, () => this.rnd()); f.n = 0; } return f.P; },
  finWeiter() {
    const f = this.s.fin; if (!f) return false; if (f.st === 'brief') { f.st = 'ort'; this.finRaetsel(1); } else if (f.st === 'danach') { f.i++; delete f.P; if (f.i >= GRIFFE.length) f.st = 'wahl'; else if (f.i === 6 && !f.nein) f.st = 'vanta'; else { f.st = 'ort'; this.finRaetsel(1); } } else return false; this.emit('finale', { st: f.st, i: f.i }); return true;
  },
  finGeschafft() { const f = this.s.fin; f.st = 'danach'; this.tat('job', 1.5, 'fin' + f.i); this.emit('finale', { st: 'hell', i: f.i, g: GRIFFE[f.i] }); },
  // Antwort ist angekommen. Gibt '' zurück, wenn sie stimmt
  finAntwort(A) { const P = this.finRaetsel(); if (!P || P.a === 'takt') return 'Gerade nicht'; const w = pruefe(P, A); if (!w) this.finGeschafft(); else if (P.a === 'masche') this.finRaetsel(1); this.emit('finale', { st: w ? 'falsch' : 'richtig', w }); return w; },
  finTakt(x) { const f = this.s.fin, P = this.finRaetsel(); if (P?.a !== 'takt') return false; const ok = Math.abs(x) < P.gut; if (ok && ++f.n >= P.n) this.finGeschafft(); else this.emit('finale', { st: ok ? 'treffer' : 'daneben', n: f.n }); return ok; },
  finVanta(ja) { const f = this.s.fin; if (f?.st !== 'vanta') return false; if (ja) { const v = Math.round(this.lohn(1)); this.s.fin = { st: 'fertig', pause: 1, i: f.i }; delete this.s.fin; this.emit('finale', { st: 'vantaja', v }); return true; } f.nein = 1; f.st = 'ort'; this.finRaetsel(1); this.emit('finale', { st: 'nein' }); return true; },
  finWahl(k) { const s = this.s, f = s.fin; if (!ENDEN[k] || f?.st !== 'wahl') return false; const erst = !s.ende; s.fin = { st: 'fertig', i: GRIFFE.length }; s.ende = k; if (erst) { s.endeT = Math.round(s.stats.time); this.earn(Math.round(this.lohn(30)), 'extra'); this.merk('Das Ende: ' + ENDEN[k].n); this.give('crate', 5, 'Die Stadt'); } this.emit('finale', { st: 'ende', k, erst }); return true; },
  finTick(dt) { const f = this.s.fin; if (f?.st === 'ort' && this.aufMond()) { this.s.nextEvent = Math.max(60, this.s.nextEvent); if (this.s.mond) this.s.mond.pt = Math.max(40, this.s.mond.pt || 0); } // während der Griffe geht oben nichts kaputt
    if (f?.st === 'dunkel' && this.aufMond() && (f.t += dt) > 14) { f.st = 'brief'; this.emit('finale', { st: 'brief' }); } },
};
export { ECHO };

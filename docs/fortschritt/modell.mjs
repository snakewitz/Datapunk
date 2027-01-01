// Papiermodell des neuen Ablaufs. Spielt Kapitel für Kapitel mit verschiedenen Spielertypen. Alle Zeiten sind Annahmen, keine Messung.
import { KAP, VERDIENST as V } from './daten.mjs';
const G = 5.5;                 // so viel mehr bringt ein Server der nächsten Technikstufe
export const PREIS = +process.env.P || 50;              // ein Server kostet so viele Minuten seines eigenen Lohns
const ORT = +process.env.O || 60;                // ein neuer Ort kostet so viele Minuten des aktuellen Einkommens
const W = c => (KAP[c].S / 5) ** (+process.env.X || 1); // spätere Orte haben mehr Server, darum kostet jedes Stück auch mehr
export const TYP = {
  ziel:    { n: 'Zielstrebig', tempo: 1, um: 1.2, frei: 0, sauber: .8, pech: 0, aktiv: 1 },
  gruend:  { n: 'Gründlich', tempo: 1.3, um: 1.35, frei: 1, sauber: 1, pech: 0, aktiv: 1 },
  ungesch: { n: 'Ungeschickt', tempo: 1.6, um: 1.4, frei: .3, sauber: .45, pech: 1, aktiv: 1 },
  halb:    { n: 'Lässt oft laufen', tempo: 1.1, um: 1.3, frei: 0, sauber: .7, pech: .3, aktiv: 1, pause: 1.5 },
  laufen:  { n: 'Lässt nur laufen', tempo: 1, um: 1.2, frei: 0, sauber: .6, pech: .5, aktiv: 0 },
};
const Z = +process.env.Z || 1; let rnd = 42; const BAU = 1.7, KOPIE = .2, TEILE = .6, TICKET = 3, KABEL = .35; // Minuten: Server von Hand, per Plan, aufrüsten, Ticket, Kabel
export function spiel(T, mix = null, max = 400 * 60) {
  let t = 0, geld = 0, srv = [], log = [], zeit = { bauen: 0, kabel: 0, lernen: 0, tickets: 0, handlohn: 0, warten: 0, umziehen: 0, betrieb: 0 }, griff = { bau: 0, kopie: 0, aufr: 0, kabel: 0, ticket: 0 }, ein = {}, orte = [], stand = {}, gebaut = 0;
  const open = new Set(), besitz = new Set();
  const lohn = c => { // verteilt Server auf die offenen Verdienstarten, Lieblinge zuerst
    const U = G ** c, n = srv.reduce((a, s) => a + G ** s / U, 0), S = Math.max(1, srv.length); let frei = n, v = 0, auf = 0; const teil = {};
    const L = [...open].filter(k => V[k].p).map(k => [k, V[k].p * (1 - T.pech * V[k].pech) * (mix ? (k === mix ? 3 : 1) : 1)]).sort((a, b) => b[1] - a[1]);
    for (const [k] of L) { const q = Math.min(frei, V[k].cap * (k === mix ? 1.25 : 1) * S); if (q <= 0) continue; const w = q * V[k].p * (1 - T.pech * V[k].pech); v += w; teil[k] = w; frei -= q; auf += V[k].auf * Math.min(1, q / (V[k].cap * S)); }
    v += frei * .2; for (const k of open) if (V[k].zusatz) { const w = n * V[k].zusatz * (k === mix ? 1.5 : 1); v += w; teil[k] = w; auf += V[k].auf; }
    const ord = 1 + .6 * T.sauber; for (const k in teil) teil[k] *= ord * U; return { v: v * ord * U, auf: Math.min(18, auf), teil };
  };
  const vor = (min, art, c, hand) => { if (!(min > 0)) return; const L = lohn(c), echt = min * (T.aktiv ? 1 + L.auf / 60 : 1); t += echt; if (T.pause && art !== 'warten') { const p = echt * T.pause; t += p; zeit.warten += p; geld += L.v * p * .35; } zeit[art] += min; zeit.betrieb += echt - min; geld += L.v * echt; for (const k in L.teil) ein[k] = (ein[k] || 0) + L.teil[k] * echt / G ** c; if (hand) { const v = V[hand].hand * (hand === mix ? 1.5 : 1) * Math.max(3, srv.length) * G ** c * min * (1 - .25 * T.pech); geld += v; ein[hand] = (ein[hand] || 0) + v / G ** c; } };
  const frei = (name, art, c) => log.push([t, art, name, c]);
  for (let c = 0; c < KAP.length; c++) {
    const K = KAP[c], U = G ** c, start = t, h0 = zeit.handlohn + zeit.tickets, ab = () => t > max; if (c) { vor(6 * T.um, 'umziehen', c - 1); frei(K.ort, 'ort', c); }
    const plan = K.u.filter(u => !u[6] || T.frei > .5), kann = k => besitz.has(k); let i = 0, tk = 0, los = 0; const ziel = Math.round(K.S), n0 = srv.length, schritt = Math.max(1, (plan.length - 1) / Math.max(1, ziel - n0 + 1));
    const kauf = (neu) => { // einen Server bauen oder einen alten aufrüsten
      const preis = PREIS * U * W(c) * (neu ? 1.45 : 1); while (geld < preis && !ab()) { const fehlt = (preis - geld) / Math.max(1e-9, lohn(c).v); if (!T.aktiv) { if (!(lohn(c).v > 0)) return; vor(Math.max(1, Math.min(60, fehlt)), 'warten', c); continue; } arbeit(c); }
      if (ab()) return; geld -= preis; const plan = kann('Bauplan') && gebaut >= 2; if (neu) { const von = plan && los >= 2; vor((von ? KOPIE : BAU) * T.tempo * T.um, 'bauen', c); if (von) griff.kopie++; else { griff.bau++; gebaut++; } vor((von ? .1 : 2.4 * KABEL) * T.tempo, 'kabel', c); griff.kabel += von ? 0 : 3; los++; srv.push(c); }
      else { srv.sort((a, b) => a - b); srv[0] = c; const team = kann('Die erste Hilfe im Team') && los >= 2; los++; vor((team ? .15 : TEILE) * T.tempo * T.um, 'bauen', c); if (team) griff.kopie++; else griff.aufr++; }
    };
    const arbeit = c => { // aktiv Geld verdienen, abwechselnd Ticket, Handlohn, Einsatz
      tk++; const k = open.has('notfall') && tk % 3 === 0 ? 'notfall' : tk % 2 ? 'tickets' : 'schrott'; if (!open.has(k)) { vor(1, 'lernen', c); geld += U * 2; return; } const m = (k === 'notfall' ? 7 : k === 'tickets' ? TICKET : 2) * T.tempo; vor(m, k === 'tickets' ? 'tickets' : 'handlohn', c, k); if (k === 'tickets') griff.ticket++; };
    for (const u of plan) {
      const [name, art, , , min, kost] = u; if (ab()) break;
      if (!T.aktiv && art === 'spiel' && i > 2 && /Meisterstück/.test(name)) { stand.fest ??= [c, t]; while (!ab()) vor(60, 'warten', c); break; } // wer nur laufen lässt, schafft das Meisterstück nicht
      const preis = kost * U * W(c); while (geld < preis && !ab()) { if (T.aktiv) arbeit(c); else vor(5, 'warten', c); } geld -= preis;
      frei(name, art, c); vor(min * Z * T.tempo * (T.aktiv ? 1 : .4), 'lernen', c); besitz.add(name);
      if (art === 'geld') for (const k in V) if (!open.has(k) && V[k].k === c + 1 && !['web', 'schrott', 'tickets'].includes(k)) { const w = { archiv: 'Archiv', spiel: 'Spieleserver', film: 'Filmauf', waerme: 'Abwärme', garantie: 'Garantie', blitz: 'Schnell', miete: 'Untermieter', notfall: 'Notfall', strom: 'Strom verk', lernen: 'Künstliche', auktion: 'Forschung', tresor: 'Mondtresor', kolonie: 'Die Kolonie' }[k]; if (name.startsWith(w)) open.add(k); }
      if (/Grundversorgung/.test(name)) open.add('web'); if (/Sortiertisch/.test(name)) open.add('schrott'); if (/Erstes Ticket/.test(name)) open.add('tickets');
      if (/Erster Server/.test(name)) { srv.push(0); griff.bau++; gebaut++; griff.kabel += 2; }
      if (/Bauplan/.test(name)) gebaut = Math.max(gebaut, 2);
      i++; const soll = n0 + Math.round((ziel - n0) * Math.min(1, i / (plan.length - 1))); if (T.aktiv || open.size) { while (open.has('web') && srv.length < soll && !ab()) kauf(true);
        const alt = srv.filter(s => s < c).length, max2 = Math.round(n0 * .75 * i / (plan.length - 1)) - srv.filter(s => s === c).length + (srv.length - n0); for (let q = 0; q < Math.min(alt, max2) && !ab(); q++) kauf(false); }
      if (T.aktiv && open.has('tickets') && !/Meister|Finale/.test(name)) { const m = TICKET * T.tempo; vor(m, 'tickets', c, 'tickets'); griff.ticket++; if (T.frei > .5) { vor(4, 'kabel', c); griff.kabel += 8; if ((rnd = (rnd * 16807) % 2147483647) / 2147483647 < .5) { vor(m, 'tickets', c, 'tickets'); griff.ticket++; } } }
    }
    if (ab()) break;
    if (c < KAP.length - 1) { const p = ORT * lohn(c).v; while (geld < p && !ab()) { if (T.aktiv) arbeit(c); else vor(5, 'warten', c); } geld -= p; }
    orte.push([K.ort, start, t, geld / Math.max(1e-9, lohn(c).v), (zeit.handlohn + zeit.tickets - h0) / (t - start), lohn(c).v / G ** c]);
  }
  return { t, log, zeit, griff, ein, orte, stand, srv: srv.length, fertig: orte.length === KAP.length };
}
export const hm = m => `${Math.floor(m / 60)}:${String(Math.round(m % 60) % 60).padStart(2, '0')}`;
export function strecken(r, nur) { const L = r.log.filter(x => nur(x[1])), ende = r.orte.at(-1)?.[2] || r.t, out = [0, 0, 0]; for (let i = 1; i < L.length; i++) { const d = L[i][0] - L[i - 1][0], s = Math.min(2, Math.floor(L[i][0] / ende * 3)); out[s] = Math.max(out[s], d); } return out; }
if (process.argv[1]?.endsWith('modell.mjs')) {
  for (const k in TYP) { const r = spiel(TYP[k]), g = Object.values(r.zeit).reduce((a, b) => a + b, 0); console.log(`\n== ${TYP[k].n}: ${r.fertig ? 'Finale nach ' + hm(r.t) : 'bleibt stehen in Kapitel ' + ((r.stand.fest?.[0] ?? 0) + 1) + ' nach ' + hm(r.stand.fest?.[1] || 0)}, Server ${r.srv}`);
    console.log('Orte   ', r.orte.map(o => `${hm(o[1])} (${hm(o[2] - o[1])})`).join(' | ')); console.log('Übrig (min Einkommen)', r.orte.map(o => Math.round(o[3])).join(' '), '| bezahlte Handarbeit %', r.orte.map(o => Math.round(o[4] * 100)).join(' ')); console.log('Längste Strecke ohne Neues (Anfang, Mitte, Ende) min', strecken(r, () => 1).map(Math.round), ' ohne neue Spielweise', strecken(r, a => a === 'spiel' || a === 'geld').map(Math.round));
    console.log('Zeit % ', Object.entries(r.zeit).map(([a, b]) => `${a} ${Math.round(b / g * 100)}`).join(', ')); console.log('Griffe ', JSON.stringify(r.griff)); const s = Object.values(r.ein).reduce((a, b) => a + b, 0); console.log('Geld % ', Object.entries(r.ein).map(([a, b]) => `${a} ${Math.round(b / s * 100)}`).join(', ')); }
  if (process.env.N) process.exit(); console.log('\n== Lieblingsverdienst, zielstrebig:'); for (const m of [null, ...Object.keys(V)]) console.log((m ? V[m].n : 'gemischt').padEnd(20), hm(spiel(TYP.ziel, m).t));
}

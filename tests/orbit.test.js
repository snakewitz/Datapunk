import test from 'node:test'; import assert from 'node:assert/strict';
import { Game, newState, isServer } from '../src/sim.js'; import { SCENES } from '../src/lab.js'; import { ITEMS } from '../src/data.js'; import { UM, FL, FUHRE, AUK, STURM } from '../src/orbit.js';
const neu = () => { const g = new Game(SCENES.orbit[2]()); g.s.nextEvent = 1e9; g.s.wall.t = 1e9; g.einInit().t = 1e9; g.update(0); g.update(0); return g; }, lauf = (g, s, dt = .5) => { for (let t = 0; t < s; t += dt) { g.s.nextEvent = g.s.wall.t = g.einInit().t = 1e9; g.tick(dt); } };
test('Orbit: ohne Flügel wird es heiß, mit genug Flügeln nicht', () => {
  const g = neu(), o = g.orbInit(); o.fl = 12; o.folg = 1; lauf(g, 90); const k = Math.max(...g.s.ents.filter(e => e.devs).map(e => e.temp)); assert.ok(k < 72, k); o.fl = 1; lauf(g, 90); assert.ok(Math.max(...g.s.ents.filter(e => e.devs).map(e => e.temp)) > 80);
});
test('Orbit: Kante zur Sonne kühlt besser, im Schatten am besten, heißes Wasser strahlt stärker', () => {
  const g = neu(), o = g.orbInit(); o.u = .3; o.w = Math.round(g.sonnenW()); const a = g.blick(); o.w = o.w > 0 ? -80 : 80; assert.ok(g.blick() < a * .6); o.u = .8; assert.equal(g.blick(), FL.schatten); o.warm = 0; const k = g.flKW(); o.warm = 1; assert.ok(g.flKW() > k * 1.5); const C = g.s.ents.find(e => e.kind === 'chiller'); assert.ok(g.pumpe(C) > 5000); o.warm = 0; assert.equal(g.pumpe(C), 0);
});
test('Orbit: zwei gute Umläufe von Hand schalten den Sonnenfolger frei', () => {
  const g = neu(), o = g.orbInit(); o.brav = 0; o.u = 0; assert.equal(g.flSetz('folg'), false); for (let t = 0; t < UM.lang * 2.1; t += 1) { if (g.imLicht()) o.w = Math.round(g.sonnenW()); g.orbTick(1); } assert.equal(o.brav, 2); assert.ok(g.flSetz('folg')); g.orbTick(1); assert.ok(Math.abs(o.w - g.sonnenW()) < 2);
});
test('Orbit: Gekauftes steht auf der Rampe, kommt mit der Fuhre an und nicht vorher', () => {
  const g = neu(), o = g.orbInit(), n = g.s.inv.cpu10 || 0; assert.ok(g.buy('cpu10', 2)); assert.equal(g.s.inv.cpu10 || 0, n); assert.equal(o.R.cpu10, 2); g.laden('cpu10', 2); g.laden('cpu10', 3); assert.equal(g.ruhig(), 1); assert.ok(g.fuhreLos()); assert.ok(g.fuhreWhy()); lauf(g, 90); assert.equal(g.s.inv.cpu10, n + 2); assert.equal(o.fuhren, 4);
});
test('Orbit: schief geladen fährt sie langsam, ausgewogen zählt sie, Fracht wird bezahlt', () => {
  const g = neu(), o = g.orbInit(); o.F = [{ id: 1, n: 'a', kg: 240, v: 1 }, { id: 2, n: 'b', kg: 240, v: 1 }]; o.R = { fr1: 1, fr2: 1 }; g.laden('fr1', 0); assert.ok(g.ruhig() < .1); assert.ok(Math.abs(g.neigung()) === 1); g.laden('fr2', 3); assert.ok(Math.abs(g.ruhig() - 1) < .01); const G = o.gutF, c = g.s.zeit?.geld; assert.ok(g.fuhreLos()); assert.ok(o.fahrt.gut); lauf(g, FUHRE.t + 2); assert.equal(o.gutF, G + 1); assert.ok(!o.R.fr1 && !o.F.some(f => f.id === 1)); assert.ok(o.F.length >= 4);
  o.gutF = 3; assert.ok(g.packen()); assert.ok(g.ruhig() > .6, 'Helfer packt ordentlich: ' + g.ruhig()); assert.ok(g.kabKg() <= g.kabCap());
});
test('Orbit: zwei von drei reichen, alte Chips kippen nie', () => {
  const g = neu(), R = g.runden(); assert.equal(R.length, 3); assert.ok(R.every(r => r.ok && new Set(r.M.map(x => x.e.id)).size >= 2)); R[0].M[0].d.kipp = 9; assert.ok(g.runden()[0].ok); R[0].M[1].d.kipp = 9; assert.ok(!g.runden()[0].ok); assert.ok(g.aufrichten(R[0].M[1].d.id)); assert.ok(g.runden()[0].ok); const alt = [...g.dev.values()].find(x => x.d.parts?.cpu === 'cpu6').d; assert.equal(g.kippRate(alt), 0); assert.ok(g.kippRate([...g.dev.values()].find(x => x.d.parts?.cpu === 'cpu10').d) > 0);
});
test('Orbit: Runden sammeln Rechenzeit, die Auktion endet immer und zahlt zwischen dem Halben und dem Doppelten', () => {
  const g = neu(), o = g.orbInit(); o.P = []; lauf(g, AUK.min * 60 * 1.2, 1); assert.equal(o.P.length, 1); const w = o.P[0]; assert.ok(w > g.lohn(.5) && w < g.lohn(20), w / g.lohn(1)); const Q = []; for (let i = 0; i < 300; i++) { o.P = [w]; const c = g.s.credits; assert.ok(g.aukStart()); let n = 0; while (o.auk && n++ < 2000) g.aukTick(.5); assert.ok(!o.auk, 'endet'); Q.push((g.s.credits - c) / w); } assert.ok(Math.min(...Q) > .44 && Math.max(...Q) < 1.7, Q.map(q => q.toFixed(2)).join()); const m = Q.reduce((a, b) => a + b) / 300; assert.ok(m > .85 && m < 1.38, m);
});
test('Orbit: Sonnensturm braucht Runden und Flügel, mit Hand geht er auf', () => {
  const g = neu(); g.orbInit().folg = 1; g.orbInit().fl = 10; assert.equal(g.sturm9Why(), ''); assert.ok(g.sturm9Start()); let n = 0; for (let t = 0; t < STURM.warn + STURM.t + 2; t += .25) { g.s.nextEvent = g.s.wall.t = 1e9; if (n && !g.s.ssturm) break; g.tick(.25); if (t % 1.5 < .25) { const k = g.runden().find(r => !r.ok)?.M.find(x => x.d.kipp > 0) || g.runden().flatMap(r => r.M).find(x => x.d.kipp > 0); if (k) { g.aufrichten(k.d.id); n++; } } } assert.ok(!g.s.ssturm); assert.ok(g.s.m.ssturm, 'geschafft'); assert.ok(n > 5); assert.ok(![...g.dev.values()].some(x => x.d.kipp));
});
test('Orbit: Rin antwortet auf ihr eigenes Zeichen, zweimal', () => {
  const g = neu(), o = g.orbInit(); o.aukN = 1; g.orbTick(.1); assert.equal(o.rinR.length, 3); assert.equal(g.rinAntwort(o.rinR.map(x => 1 - x)), false); assert.ok(g.rinAntwort([...o.rinR])); assert.equal(o.rinR.length, 4); assert.ok(g.rinAntwort([...o.rinR])); assert.equal(o.rin, 1);
  const S = [...g.dev.values()].filter(x => x.d.rolle === 'stimme'); delete S[0].d.rolle; assert.equal(g.runden().length, 3); assert.ok(g.runden()[2].rin);
});
test('Orbit: im Schatten aufdrehen bringt mehr und macht wärmer, Bericht von unten', () => {
  const g = neu(), o = g.orbInit(); o.u = .8; g.update(0); const r = g.rate, w = g.watt; assert.ok(g.drehSetz()); g.update(0); assert.ok(g.rate > r * 1.05 && g.watt > w * 1.15); o.u = .1; g.update(0); assert.ok(Math.abs(g.watt / w - 1) < .02); assert.ok(g.erdeOpen()); g.erdeSetz(); g.einNeu(); const c = g.s.credits; g.bericht(); assert.ok(g.s.credits > c); assert.equal(g.einInit().L.length, 0);
});

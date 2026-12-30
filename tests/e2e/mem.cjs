// Speicher: umbauen, umziehen und zurück darf auf Dauer nichts liegen lassen
const { chromium } = require('playwright'), assert = require('assert');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 256, height: 144 } }), errs = [];
  p.on('pageerror', e => errs.push(e.stack)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 700)); }); const st = (f, a) => p.evaluate(f, a), wait = (f, a) => p.waitForFunction(f, a, { timeout: 90000 });
  await p.addInitScript(() => { localStorage['datapunk.opts'] = JSON.stringify({ full: 0, quality: 0, fx: 0, refl: 0, all: 0 }); }); await p.goto('http://localhost:8099/'); await wait('window.datapunk'); await p.click('#mode', { force: true }); await st(() => document.querySelector('[data-k=mittel]').click()); await wait(() => document.getElementById('term').hidden);
  const leer = async () => { await wait(() => !datapunk.world.old); await p.waitForTimeout(1500); return st(() => { const m = datapunk.world.r.info.memory; return [m.geometries, m.textures]; }); };
  await st(() => { const g = datapunk.game; g.s.nextEvent = g.s.showT = g.s.ghostT = g.s.courT = 1e9; datapunk.world.syncAll(); }); const a = await leer(); for (let i = 0; i < 4; i++) { await st(() => datapunk.world.syncAll()); await leer(); } const c = await leer();
  assert.ok(c[0] - a[0] < 25 && c[1] - a[1] < 14, 'Umbau: ' + a + ' zu ' + c);
  // ein Teil hundertmal ein- und ausbauen baut jedes Mal das Rack neu
  await st(() => { const g = datapunk.game, r = g.s.ents.find(e => e.kind === 'rack'); for (let i = 0; i < 100; i++) datapunk.world.syncEnt(r); }); const d = await leer(); assert.ok(d[0] - c[0] < 15, 'Rack: ' + c + ' zu ' + d);
  // Lichtstreif läuft, während das Rack neu gebaut wird
  await st(() => { const g = datapunk.game, w = datapunk.world, r = g.s.ents.find(e => e.kind === 'rack'); w.sweep(r.id, '#fff'); w.oldT = 9; w.syncEnt(r); }); await leer(); await wait(() => !datapunk.world.sweeps.length);
  await wait(() => { const r = datapunk.world.ents.get(datapunk.game.s.ents.find(e => e.kind === 'rack').id); return r.g.parent && r.g.children.length; });
  assert.deepEqual(errs, []); console.log('Speicher ok', a, c, d); await b.close();
})().catch(e => { console.error(e); process.exit(1); });

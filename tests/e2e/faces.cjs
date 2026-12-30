// Statusgesichter, Antippen und Mitbewohner
const { chromium } = require('playwright'), assert = require('assert'), S = process.env.OUT || '/tmp';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  p.on('pageerror', e => errs.push(e.stack)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 700)); }); const st = (f, a) => p.evaluate(f, a), wait = (f, a) => p.waitForFunction(f, a, { timeout: 60000 }), click = async () => { await p.mouse.down(); await p.mouse.up(); };
  await p.addInitScript(() => { localStorage['datapunk.opts'] = JSON.stringify({ full: 0, quality: 0, all: 0 }); }); await p.goto('http://localhost:8099/'); await wait('window.datapunk'); assert.equal(await p.locator('#news').count(), 0, 'neue Spieler sehen keine Neuigkeiten');
  await p.evaluate(() => document.getElementById('go').click()); await p.setViewportSize({ width: 480, height: 270 });
  // Statusgesichter: Laune folgt dem Zustand, neue Teile machen verliebt
  await st(async () => { const { SCENES } = await import('./src/lab.js'), g = datapunk.game; g.s = SCENES.klein[2](); g.s.nextEvent = 1e9; g.rebuild(); datapunk.world.buildRoom(); datapunk.world.syncAll(); const r = g.s.ents.find(e => e.kind === 'rack' && e.devs.some(d => d.parts)), D = r.devs.filter(d => d.parts), a = { x: [0, 1, 0, -1][r.rot], z: [1, 0, -1, 0][r.rot] }, w = datapunk.world.ents.get(r.id).g.position; window.FX = { r, D }; datapunk.pl.p.x = w.x + a.x * 2.2; datapunk.pl.p.z = w.z + a.z * 2.2; });
  await wait(() => datapunk.world.moods.n === FX.D.length && FX.D.every(d => /froh|blinzel|cool|stolz|eifrig|wow/.test(datapunk.world.moods.look[d.id])));
  await st(() => { FX.D[0].hack = 1; FX.D[1].fault = 'short'; }); await wait(() => datapunk.world.moods.look[FX.D[0].id] === 'virus' && datapunk.world.moods.look[FX.D[1].id] === 'kaputt');
  await st(() => { delete FX.D[0].hack; delete FX.D[1].fault; }); await wait(() => /froh|blinzel|cool|stolz|eifrig|wow/.test(datapunk.world.moods.look[FX.D[0].id]));
  // Antippen: Name, Wort, verliebtes Gesicht, Name steht danach auf der Infokarte
  await st(() => { const w = datapunk.world, q = w.ents.get(FX.r.id).g.position, [x, z] = [[0, 1], [1, 0], [0, -1], [-1, 0]][FX.r.rot]; datapunk.pl.p.set(q.x + x * 1.1, 1.66, q.z + z * 1.1); datapunk.pl.yaw = Math.atan2(x, z); const y = (6 + FX.D[0].slot * 5 + 8.6) * .025; datapunk.pl.pitch = Math.atan2(y - 1.66, .8); });
  await wait(() => FX.D.some(d => document.getElementById('info')?.textContent.includes('Mk') || document.body.textContent.includes('Antippen'))); const before = await st(() => datapunk.game.s.stats.pats || 0); await st(() => { document.getElementById('c').dispatchEvent(new MouseEvent('mousedown', { button: 0, bubbles: true })); dispatchEvent(new MouseEvent('mouseup', { button: 0 })); });
  await wait(b => (datapunk.game.s.stats.pats || 0) > b && Object.values(datapunk.world.moods.look).includes('liebe'), before);
  // Mitbewohner: an jedem Ort ein anderer, steht frei, reagiert aufs Anklicken und sammelt Herzen
  await st(() => { datapunk.game.s.ents = []; datapunk.game.s.cables = []; datapunk.game.s.mess = []; datapunk.game.rebuild(); datapunk.world.syncAll(); });
  for (let i = 0; i < 11; i++) { await st(i => { const D = datapunk; D.game.s.room = i; D.game.rebuild(); D.world.buildRoom(); D.out.build(); D.pl.p.set(4, 1.66, 4.4); D.pl.yaw = 2.6; D.pl.pitch = -.7; }, i); await wait(i => datapunk.mate.i === i && datapunk.mate.g.visible && datapunk.mate.in.children.length > 4, i); }
  await st(() => { const D = datapunk; D.game.s.mate = {}; D.mate.come(D.pl); D.mate.wait = 1e9; D.mate.greet = 1e9; const q = D.mate.g.position, a = D.pl.p, x = q.x - a.x, z = q.z - a.z; D.pl.yaw = Math.atan2(-x, -z); D.pl.pitch = Math.atan2(.24 - 1.66, Math.hypot(x, z)); });
  await wait(() => /Hallo sagen/.test(document.getElementById('keys').textContent)); await st(() => document.getElementById('c').dispatchEvent(new MouseEvent('mousedown', { button: 0, bubbles: true }))); await wait(() => datapunk.game.mateHearts() === 1 && datapunk.mate.love > 0); await wait(() => /knuddeln/.test(document.getElementById('keys').textContent));
  // Er läuft zu einer Störung
  await st(async () => { const { SCENES } = await import('./src/lab.js'), D = datapunk, g = D.game; g.s = SCENES.klein[2](); g.s.nextEvent = 1e9; g.s.mate = { 0: 2 }; g.rebuild(); D.world.buildRoom(); D.world.syncAll(); D.out.build(); const d = g.s.ents.find(e => e.kind === 'rack').devs.find(d => d.parts); d.fault = 'short'; });
  await wait(() => datapunk.mate.mode === 'bad' && !datapunk.mate.path?.length);
  assert.deepEqual(errs, []); console.log('Gesichter ok'); await b.close();
})().catch(e => { console.error(e); process.exit(1); });

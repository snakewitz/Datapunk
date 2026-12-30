// Ducken mit Strg: antippen bleibt unten, halten nur solange. Alle Tasten gehen dabei weiter, und Strg+W schließt das Spiel nicht einfach.
const { chromium } = require('playwright'), assert = require('assert');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 480, height: 270 } }), errs = [];
  p.on('pageerror', e => errs.push(e.message)); const st = (f, a) => p.evaluate(f, a), eye = () => st(() => datapunk.world.cam.position.y), low = () => p.waitForFunction(() => datapunk.world.cam.position.y < .72), high = () => p.waitForFunction(() => datapunk.world.cam.position.y > 1.6);
  await p.addInitScript(() => { localStorage['datapunk.opts'] = JSON.stringify({ full: 0, quality: 0, all: 0, fx: 0, refl: 0 }); }); await p.goto('http://localhost:8099/'); await p.waitForFunction('window.datapunk');
  await p.click('#mode'); await p.evaluate(() => document.querySelector('[data-k=klein]').click()); await p.waitForFunction(() => document.getElementById('term').hidden); await high();
  const leave = () => st(() => { const e = new Event('beforeunload', { cancelable: true }); dispatchEvent(e); return e.defaultPrevented; });
  // Antippen: beides sofort hintereinander, damit eine langsame Maschine es nicht als Halten zählt
  const tap = () => st(() => { for (const t of ['keydown', 'keyup']) document.body.dispatchEvent(new KeyboardEvent(t, { code: 'ControlLeft', key: 'Control', ctrlKey: t === 'keydown', bubbles: true })); });
  await tap(); await low(); await p.waitForTimeout(500); assert.ok(await eye() < .72, 'bleibt unten'); assert.match(await p.textContent('#keys'), /Aufstehen/); assert.equal(await leave(), false);
  await tap(); await high();
  // Halten, dabei laufen und Tasten nutzen
  await p.keyboard.down('Control'); await low(); assert.equal(await leave(), true, 'Rückfrage bei Strg+W');
  await st(() => { datapunk.pl.p.set(3.5, 1.66, 5); datapunk.pl.yaw = 0; }); const z = await st(() => datapunk.pl.p.z); await st(() => dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW', ctrlKey: true, cancelable: true }))); await p.waitForFunction(z => datapunk.pl.p.z < z - .1, z); await st(() => dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyW' })));
  assert.deepEqual(await st(() => ['KeyS', 'KeyD', 'KeyR', 'F5'].map(code => { const e = new KeyboardEvent('keydown', { code, ctrlKey: true, cancelable: true }); dispatchEvent(e); dispatchEvent(new KeyboardEvent('keyup', { code })); return e.defaultPrevented; })), [true, true, true, false], 'Browserkürzel');
  await p.keyboard.up('Control'); await high(); assert.equal(await leave(), false);
  // Tablet und Fensterwechsel lassen niemanden festhängen
  await p.keyboard.down('Control'); await low(); await st(() => dispatchEvent(new Event('blur'))); await high(); await p.keyboard.up('Control'); await p.waitForTimeout(300); assert.ok(await eye() > 1.6);
  // Hinweis erscheint, wenn man auf ein tiefes Gerät schaut
  const aimLow = () => st(async () => { const { pointOn } = await import('./src/sim.js'), g = datapunk.game, l = datapunk.pl, c = datapunk.world.cam, e = g.s.ents.find(e => e.kind === 'rack'), t = pointOn(e, 0, 16, 12).map(v => v * .025), o = pointOn(e, 0, 16, 44).map(v => v * .025); l.p.set(o[0], 1.66, o[2]); const y = l.low ? .68 : 1.66, dx = t[0] - o[0], dz = t[2] - o[2]; l.yaw = Math.atan2(-dx, -dz); l.pitch = Math.atan2(t[1] - y, Math.hypot(dx, dz)); });
  await aimLow(); await p.waitForFunction(() => /Ducken/.test(document.getElementById('keys').textContent), null, { timeout: 8000 });
  const steep = await st(() => datapunk.pl.pitch); await tap(); await low(); await aimLow(); const flat = await st(() => datapunk.pl.pitch); assert.ok(steep < -.8 && flat > -.35, `flacher Blick ${steep} ${flat}`);
  assert.deepEqual(errs, []); console.log('Ducken ok'); await b.close();
})().catch(e => { console.error(e); process.exit(1); });

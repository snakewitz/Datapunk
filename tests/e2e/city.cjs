// Aussicht: jedes Wetter, Wal und Bahn laufen ohne Shaderfehler, und das Neon legt keinen Schleier über dunkle Flächen.
const { chromium } = require('playwright'), assert = require('assert');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 480, height: 270 } }), errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 600)); });
  await p.addInitScript(() => { localStorage['datapunk.opts'] = JSON.stringify({ full: 0, quality: 1, all: 0 }); }); await p.goto('http://localhost:8099/'); await p.waitForFunction('window.datapunk'); const st = (f, a) => p.evaluate(f, a);
  await p.click('#mode'); await p.evaluate(() => document.querySelector('[data-k=klein]').click()); await p.waitForFunction(() => document.getElementById('term').hidden);
  // Knöpfe im Testmenü wirken
  for (const [k, w] of [['wx3', 'nebel'], ['wal', 'nebel'], ['bahn', 'nebel'], ['wx2', 'gewitter']]) { await p.keyboard.press('t'); await p.evaluate(k => document.querySelector(`#tmain [data-k=${k}]`).click(), k); assert.equal(await st(() => datapunk.world.city.wx), w, k); await p.keyboard.press('t'); await p.waitForFunction(() => document.getElementById('term').hidden); }
  assert.deepEqual(await st(() => [datapunk.world.city.life.wOn, datapunk.world.city.life.tOn]), [1, 1], 'Wal und Bahn unterwegs');
  // Zeitraffer durch alle Wetterlagen
  await p.keyboard.press('t'); await p.evaluate(() => document.querySelector('[data-k=wx0]').click()); assert.equal(await st(() => datapunk.world.city.fest), false); await p.keyboard.press('Escape');
  const seen = await st(() => { const c = datapunk.world.city, L = new Set(), t0 = c.lt; let flash = 0, bad = 0; for (let i = 1; i < 9000; i++) { c.update(t0 + i * .1); L.add(c.wx); flash = Math.max(flash, c.flash); for (const k of ['uRain', 'uFog', 'uClear', 'uFlash']) if (!Number.isFinite(c.u[k].value)) bad++; } return [[...L].sort(), flash > .3 && flash <= 1, bad]; });
  assert.deepEqual(seen, [['gewitter', 'klar', 'nebel', 'nieseln', 'regen', 'schnee'], true, 0]); await st(() => { const c = datapunk.world.city; c.lt = undefined; c.show('regen'); });
  // Donner, Bahn und Wal klingen, ohne Fehler zu werfen
  await st(async () => { const a = await import('./src/audio.js'); a.start(); for (const n of ['thunder', 'train', 'whale']) a.city(n, 1); a.city('rain', .5); });
  // Blendtest: Blick auf die leere Fläche der Auftragstafel, schräg vor der Kommandozentrale
  await st(() => { const l = datapunk.pl; l.p.x = 2.35; l.p.z = 1.35; l.yaw = -.42; l.pitch = .12; }); await p.addStyleTag({ content: '#hud,#toasts,#labtag{visibility:hidden}' }); await p.waitForTimeout(2500); if (process.env.ALT) await st(() => { const b = datapunk.world.bloom; b.radius = .62; b.strength = .36; b.compositeMaterial.uniforms.bloomFactors.value = [1, .8, .6, .4, .2]; }), await p.waitForTimeout(800); const shot = (await p.screenshot()).toString('base64');
  const [dark, neon] = await st(async s => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data, L = []; for (let j = 0; j < d.length; j += 4) L.push(d[j] * .3 + d[j + 1] * .59 + d[j + 2] * .11); L.sort((a, b) => a - b); return [L[Math.floor(L.length * .2)], L[Math.floor(L.length * .97)]]; }, shot);
  assert.ok(dark < 24, 'Schleier: dunkle Flächen bei ' + dark); assert.ok(neon > 130, 'Neon zu matt: ' + neon);
  assert.equal([...new Set(errs)].join('\n'), ''); console.log('Aussicht ok, dunkel', Math.round(dark), 'Neon', Math.round(neon)); await b.close();
})().catch(e => { console.error(e); process.exit(1); });

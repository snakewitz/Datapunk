// Prüft Esc in Terminal und Pause. Server auf Port 8099 nötig.
const { chromium } = require('playwright'); const assert = require('assert');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 480, height: 270 } }), errs = []; p.on('pageerror', e => errs.push(e.stack));
  await p.addInitScript(() => { localStorage['datapunk.opts'] = JSON.stringify({ full: 0, quality: 0, sfx: 0, music: 0 }); });
  await p.goto('http://localhost:8099/'); await p.waitForFunction('window.datapunk'); await p.click('#go'); await p.waitForFunction(() => document.pointerLockElement);
  const is = async (want, msg) => { await p.waitForTimeout(400); assert.equal(await p.evaluate(() => !document.getElementById('term').hidden ? 'shop' : !document.getElementById('title').hidden ? 'pause' : 'spiel'), want, msg); };
  for (let i = 0; i < 3; i++) { await p.keyboard.press('Tab'); await is('shop'); await p.keyboard.press('Escape'); await is('spiel', 'Esc schließt den Shop ins Spiel'); }
  await p.evaluate(() => document.exitPointerLock()); await is('pause', 'Browser-Esc öffnet Pause'); // so meldet der Browser Esc bei gefangener Maus
  await p.keyboard.press('Escape'); await is('spiel', 'Esc schließt Pause');
  await p.keyboard.press('w'); await p.waitForTimeout(300); assert.ok(await p.evaluate(() => !!document.pointerLockElement), 'Maus wieder gefangen');
  // Browser verweigert das Fangen direkt nach Esc: Spiel muss trotzdem offen bleiben, Esc pausiert weiterhin
  await p.evaluate(() => { document.exitPointerLock(); HTMLCanvasElement.prototype.requestPointerLock = () => Promise.reject(new Error('gesperrt')); }); await is('pause');
  await p.keyboard.press('Escape'); await is('spiel'); await p.keyboard.press('Escape'); await is('pause'); await p.keyboard.press('Escape'); await is('spiel');
  // Loslassen der Taste, die die Pause geöffnet hat, darf sie nicht sofort schließen
  await p.keyboard.press('Escape'); await is('pause'); await p.evaluate(() => dispatchEvent(new KeyboardEvent('keyup', { code: 'Escape' }))); await is('pause');
  assert.deepEqual(errs, []); console.log('Esc ok'); await b.close();
})().catch(e => { console.error(e); process.exit(1); });

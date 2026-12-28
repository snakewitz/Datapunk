// Prüft das Testmenü: Öffnen, Szenen, Aktionen, Sichern und Zurückholen des eigenen Stands. Server auf Port 8099 nötig.
const { chromium } = require('playwright'); const assert = require('assert');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: process.env.OUT ? { width: 1280, height: 720 } : { width: 760, height: 430 } }), errs = []; p.on('pageerror', e => errs.push(e.stack)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.addInitScript(() => { localStorage['datapunk.opts'] ||= JSON.stringify({ quality: 0, fx: 0, all: 0 }); });
  const ready = () => p.waitForFunction('window.datapunk'), st = f => p.evaluate(f), shot = n => process.env.OUT && p.screenshot({ path: `${process.env.OUT}/${n}.png` }), lab = k => p.click(`#tmain [data-k="${k}"][data-a^=lab-]`);
  await p.goto('http://localhost:8099/'); await ready(); await p.click('#go'); await p.waitForTimeout(300); await st(() => { datapunk.game.s.credits = 777; }); await p.reload(); await ready();
  const open = () => st(() => !document.getElementById('term').hidden && !!document.querySelector('.scn')); await p.click('#mode'); assert.ok(await open(), 'Knopf im Titel'); await p.keyboard.press('t'); await p.waitForTimeout(400); assert.ok(!await open()); assert.equal(Math.floor(await st(() => datapunk.game.s.credits)), 777);
  await p.keyboard.press('Tab'); await p.click('#tnav [data-k=shop]'); await p.keyboard.press('t'); assert.ok(await open(), 'T wechselt aus dem Shop'); await p.keyboard.press('Escape'); await p.waitForTimeout(400);
  await p.keyboard.press('t'); await p.waitForSelector('.scn'); await lab('klein'); await p.waitForFunction(() => document.getElementById('term').hidden && datapunk.game.dev.size === 6); await p.waitForTimeout(500);
  await p.keyboard.press('t'); await lab('cr6'); await lab('lp'); await lab('fault'); assert.ok(await st(() => datapunk.game.s.credits > 1e6 && datapunk.game.s.level === 4 && [...datapunk.game.dev.values()].some(x => x.d.fault))); await lab('fps'); await lab('10'); await lab('fix');
  await p.selectOption('#labq', '19'); assert.equal(await st(() => datapunk.game.s.quest), 19); await shot('t_lab'); await p.keyboard.press('Escape'); await p.waitForTimeout(700); assert.ok((await p.textContent('#labtag')).includes('FPS'));
  await p.keyboard.press('t'); await lab('mittel'); await p.waitForFunction(() => datapunk.game.s.room === 1 && document.getElementById('term').hidden); await st(() => { Object.assign(datapunk.pl, { yaw: .25, pitch: -.08 }); datapunk.pl.p.set(7.2, 1.66, 7); }); await p.waitForTimeout(3000); await shot('t_mittel');
  await p.reload(); await ready(); assert.equal(await st(() => datapunk.game.s.room), 1, 'Szene bleibt nach Neuladen'); await p.keyboard.press('t'); await p.click('.mine'); await p.waitForFunction(() => document.getElementById('term').hidden); const s = await st(() => [Math.floor(datapunk.game.s.credits), datapunk.game.s.room]); assert.deepEqual(s, [777, 0], 'eigener Stand zurück');
  await p.keyboard.press('t'); assert.equal(await p.locator('.mine').count(), 0, 'Rückweg nur in Szenen');
  assert.equal([...new Set(errs)].join('\n'), ''); console.log('Testmenü ok'); await b.close();
})().catch(e => { console.error(e); process.exit(1); });

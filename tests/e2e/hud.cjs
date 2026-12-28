// Prüft die Meldungen: immer nur eine gleichzeitig, neue Quest wird genau einmal eingeblendet. Server auf Port 8099 nötig.
const { chromium } = require('playwright'); const assert = require('assert');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 480, height: 270 } }), errs = []; p.on('pageerror', e => errs.push(e.stack));
  await p.addInitScript(() => { localStorage['datapunk.opts'] = JSON.stringify({ quality: 0, fx: 0, all: 0 }); });
  await p.goto('http://localhost:8099/'); await p.waitForFunction('window.datapunk');
  await p.evaluate(() => { window.L = { dock: 0, max: 0, both: 0, seen: [] }; document.addEventListener('animationstart', e => { if (e.animationName === 'dock') L.dock++; }); const f = () => { const t = [...document.querySelectorAll('#toasts .toast:not(.out)')]; L.max = Math.max(L.max, t.length); if (t.length && document.querySelector('#quest.new')) L.both++; for (const x of t) if (L.seen.at(-1) !== x.textContent) L.seen.push(x.textContent); requestAnimationFrame(f); }; f(); });
  const idle = () => p.waitForFunction(() => !document.querySelector('#quest.new,#quest.done,#toasts .toast'), null, { timeout: 25000 }), menu = async () => { await p.keyboard.press('Tab'); await p.waitForTimeout(250); await p.keyboard.press('Escape'); await p.waitForTimeout(400); };
  await p.click('#go'); await p.waitForFunction(() => L.dock === 1); await idle(); for (let i = 0; i < 3; i++) await menu(); assert.equal(await p.evaluate(() => L.dock), 1, 'Menü spielt die Quest-Animation nicht erneut ab');
  await p.evaluate(() => { const g = datapunk.game; g.emit('jobdone', { v: 132, j: { client: 'Orbital Nord' }, fast: 1 }); g.emit('level', { level: 2, items: [] }); g.s.stats.cleaned = 6; });
  await p.waitForFunction(() => L.dock === 2, null, { timeout: 30000 }); await idle(); await menu(); const L = await p.evaluate(() => L); assert.equal(L.dock, 2); assert.equal(L.max, 1, 'nur eine Meldung'); assert.equal(L.both, 0, 'Quest und Meldung nie gleichzeitig'); assert.equal(L.seen.length, 5, L.seen.join(' / ')); assert.equal(L.seen.filter(t => /viel zu entdecken/.test(t)).length, 1); assert.match(L.seen.at(-1), /Putzteufel/);
  assert.ok((await p.textContent('#quest h3')).includes('Strom')); assert.deepEqual(errs, []); console.log('Meldungen ok'); await b.close();
})().catch(e => { console.error(e); process.exit(1); });

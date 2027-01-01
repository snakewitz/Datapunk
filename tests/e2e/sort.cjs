// Sortiertisch: Fehler, Werfen, Antippen, Verlassen, alte Spielstände und ausgeblendete Questmarke.
const { chromium } = require('playwright'), assert = require('assert');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 480, height: 270 } }), errs = [];
  p.on('pageerror', e => errs.push(e.stack)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 500)); }); const st = (f, a) => p.evaluate(f, a), wait = (f, a) => p.waitForFunction(f, a, { timeout: 15000 });
  await p.addInitScript(() => { localStorage['datapunk.opts'] = JSON.stringify({ full: 0, quality: 0, all: 0 }); }); await p.goto('http://localhost:8099/'); await p.waitForFunction('window.datapunk');
  await p.click('#mode'); await p.evaluate(() => document.querySelector('[data-k=klein]').click()); await p.waitForFunction(() => document.getElementById('term').hidden);
  const out = () => wait(() => !datapunk.sg.on && datapunk.sg.k === 0), into = () => wait(() => datapunk.sg.on && datapunk.sg.k === 1);
  // Questmarke: weit weg sichtbar, direkt davor nicht
  await st(() => { const d = datapunk; d.game.give('shards'); d.game.s.quest = 5; const q = d.game.quest; Object.defineProperty(d.game, 'quest', { value: { ...q, m: 'table' }, configurable: true }); d.pl.p.set(4.2, 1.66, 5.2); d.pl.yaw = 1.2; }); await wait(() => datapunk.world.wayP?.x === .7 && datapunk.world.way.visible);
  await st(() => { datapunk.pl.p.set(1.5, 1.66, 3.6); datapunk.pl.yaw = Math.PI / 2; datapunk.pl.pitch = -.7; }); await wait(() => !datapunk.world.way.visible && document.getElementById('way').hidden);
  // Ausleeren und aufbrechen
  await st(() => { datapunk.game.startSort('shards'); }); await wait(() => /Sortieren/.test(document.getElementById('keys').textContent)); await p.mouse.down(); await p.mouse.up(); await into(); assert.equal(await st(() => getComputedStyle(document.getElementById('quest')).display), 'none'); await wait(() => datapunk.world.heldPos.y > 0);
  await st(() => { for (let i = 0; i < 3; i++) { datapunk.sg.cur = datapunk.sg.screen(datapunk.world.heldPos.clone().set(.74, 1.1, 3.6)); datapunk.sg.press(); } }); await wait(() => datapunk.world.sortM.size === 12);
  const take = i => st(i => { const s = datapunk.sg, it = datapunk.game.s.sort.items[i]; s.held = datapunk.world.heldSort = it.id; s.down = 0; s.at0 = { x: 0, y: 0 }; return it; }, i), put = (x, z, vx, vz) => st(([x, z, a, b]) => { const s = datapunk.sg; s.pos.set(x, 1.24, z); s.vel.set(a, 0, b); s.release(true); }, [x, z, vx, vz]), left = () => st(() => datapunk.game.s.sort.items.length), Z = i => 3.6 - .84 + i * .56;
  // Comicwort bleibt lange genug lesbar
  const vis = await st(() => { const s = datapunk.sg; s.pow(datapunk.world.heldPos.clone().set(.27, 1.2, 3.6), 'HAPS!', '', '', 9); const e = document.querySelector('.pow[data-s="9"]'), a = e.getAnimations()[0]; a.pause(); return [.25, .5, .7].map(k => { a.currentTime = 950 * k; return +getComputedStyle(e).opacity; }); }); assert.ok(vis.every(v => v > .95), 'Comicwort sichtbar ' + vis);
  // Falsches Maul spuckt das Teil zurück auf den Tisch
  let it = await take(0); await put(.27, Z((it.bin + 1) % 4), 0, 0); assert.equal(await left(), 12); assert.equal(await st(() => datapunk.game.s.sort.miss), 1); await wait(id => { const m = datapunk.world.sortM.get(id); return m && m.visible && !m.userData.fly && !m.userData.toss; }, it.id);
  // Werfen trifft, zu schwach bleibt liegen, daneben geht nichts verloren
  it = await take(0); await put(.8, Z(it.bin), -3, 0); assert.equal(await left(), 11, 'Wurf'); it = await take(0); await put(.8, 3.6, -.2, 0); assert.equal(await left(), 11); it = await take(0); await put(1.1, 4.8, 2, 3); assert.ok(await st(id => { const i = datapunk.game.s.sort.items.find(i => i.id === id); return i.x <= .27 && i.z <= .93; }, it.id), 'bleibt auf dem Tisch');
  // Verlassen mit Rechtsklick, S und Esc; der Stand bleibt
  await take(0); await p.mouse.down({ button: 'right' }); await p.mouse.up({ button: 'right' }); await out(); assert.equal(await left(), 11); assert.equal(await st(() => datapunk.world.heldSort), null); assert.ok(Math.abs(await st(() => datapunk.world.cam.position.y) - 1.66) < .03, 'Kamera zurück');
  for (const k of ['s', 'Escape']) { await st(() => { datapunk.pl.p.set(1.5, 1.66, 3.6); datapunk.pl.yaw = Math.PI / 2; datapunk.pl.pitch = -.7; }); await wait(() => datapunk.aim.kind === 'table'); await p.mouse.down(); await p.mouse.up(); await into(); await p.keyboard.press(k); await out(); assert.equal(await st(() => document.getElementById('title').hidden), true, k + ' führt in den Raum'); }
  // Tablet am Tisch, dann alter Spielstand ohne Kiste
  await st(() => { const S = datapunk.game.s.sort; delete S.box; delete S.n; delete S.time; for (const i of S.items) delete i.lucky; datapunk.sg.enter(); }); await into(); await p.keyboard.press('Tab'); assert.equal(await st(() => [datapunk.sg.on, document.getElementById('term').hidden].join()), 'false,false'); await p.keyboard.press('Tab'); await st(() => datapunk.sg.enter()); await into();
  while (await st(() => !!datapunk.game.s.sort)) { it = await take(0); await put(.27, Z(it.bin), 0, 0); } await wait(() => datapunk.sg.end); assert.match(await p.textContent('#sort'), /^\s*[SABC]/); await p.waitForTimeout(900); await p.mouse.down(); await p.mouse.up(); await out(); assert.equal(await st(() => datapunk.world.sortM.size), 0);
  assert.deepEqual(errs, []); console.log('Sortiertisch ok'); await b.close();
})().catch(e => { console.error(e); process.exit(1); });

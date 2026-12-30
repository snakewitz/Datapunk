// Neuigkeiten-Karte auf dem Startbild, großer Knopf in jedem Ort, Schnee, Raumhöhen
const { chromium } = require('playwright'), assert = require('assert'), S = process.env.OUT || '/tmp';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
  p.on('pageerror', e => errs.push(e.stack)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 700)); }); const st = (f, a) => p.evaluate(f, a), wait = (f, a) => p.waitForFunction(f, a, { timeout: 60000 }), click = async () => { await p.mouse.down(); await p.mouse.up(); };
  await p.addInitScript(() => { localStorage['datapunk.opts'] = JSON.stringify({ full: 0, quality: 0, all: 0 }); }); await p.goto('http://localhost:8099/'); await wait('window.datapunk'); assert.equal(await p.locator('#news').count(), 0, 'neue Spieler sehen keine Neuigkeiten');
  // Alter Spielstand: Karte erscheint einmal, Vorschau wechselt, Knopf führt zu den Orten
  await st(() => { const g = datapunk.game; g.s.stats.time = 5000; localStorage['datapunk.save'] = JSON.stringify(g.s); datapunk.game.s.stats.time = 5000; }); await p.reload(); await wait('window.datapunk'); await p.waitForSelector('#news'); await p.waitForTimeout(900);
  assert.ok(await st(() => { const r = document.getElementById('news').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight && r.right <= innerWidth; }), 'Karte passt ins Bild'); await p.screenshot({ path: S + '/news.png' });
  await p.click('#news .nt button[data-i="10"]'); assert.match(await p.textContent('#news .nn b'), /Mond/); await p.click('#news .nor'); await wait(() => !document.getElementById('term').hidden); assert.equal(await p.locator('#news').count(), 0); assert.ok(await p.locator('.labp[data-lt=orte] [data-k=ort10]').isVisible());
  await p.setViewportSize({ width: 480, height: 270 }); await p.click('[data-a=labt][data-k=scene]'); await st(() => document.querySelector('[data-k=klein]').click()); await wait(() => document.getElementById('term').hidden); await p.mouse.move(240, 135);
  await st(() => { const g = datapunk.game; g.s.nextEvent = g.s.showT = g.s.ghostT = g.s.courT = g.s.stormT = g.s.chatAt = 1e9; g.s.credits = 1e9; g.s.level = 30; datapunk.out.nextV = 1e9; window.at = () => { const T = datapunk.out.toy, P = datapunk.pl, q = T.at; P.p.set(q.x + T.out.x * 1.3, 1.66, q.z + T.out.z * 1.3); P.yaw = Math.atan2(-(q.x - P.p.x), -(q.z - P.p.z)); P.pitch = Math.atan2(q.y - 1.66, 1.3); }; });
  // Knopf mit der Maus drücken: Wort, Bilder, beim dritten Mal Geld
  await st(() => at()); await wait(() => /Garagentor/.test(document.getElementById('keys').textContent)); for (let i = 1; i < 4; i++) { await wait(() => datapunk.out.toy.cool <= 0); await click(); await wait(i => datapunk.game.s.stats.toys === i, i); } assert.ok(await st(() => datapunk.out.toy.L.length > 10)); assert.ok(await st(() => datapunk.game.s.fun.toy > 0));
  // Schnee fällt und bleibt auf dem Sims liegen
  await st(() => { const c = datapunk.world.city; c.show('schnee'); c.wxS = .1; }); await wait(() => datapunk.world.city.snow.visible); await st(() => { datapunk.world.city.white = .6; }); await wait(() => datapunk.world.cap.visible && datapunk.world.cap.scale.y > .05);
  // Alle elf Orte: Raumhöhe stimmt, Knopf ist da und lässt sich drücken
  for (let i = 1; i < 11; i++) { await st(i => { datapunk.game.s.room = i; datapunk.game.reindex?.(); datapunk.world.buildRoom(); datapunk.out.build(); }, i); const r = await st(() => { const w = datapunk.world, T = datapunk.out.toy; T.press(); return [w.city.place, T.k, w.city.u.uRoom.value.y, T.at.x > 0 && T.at.z > 0, T.L.length]; }); assert.equal(r[0], r[1]); assert.ok(r[2] >= 3 && r[3] && r[4] > 5, r.join()); }
  // Raumschmuck: jedes Ortsziel bringt Banner, Emblem und Schriftzug, ohne Ziele bleibt die Wand leer
  await st(() => { datapunk.game.s.room = 0; datapunk.game.rebuild(); datapunk.world.buildRoom(); datapunk.out.build(); datapunk.game.homeInit().ok = {}; datapunk.world.trophy.build(); }); assert.equal(await st(() => datapunk.world.trophy.g.children.length), 0);
  for (let n = 1; n < 4; n++) assert.deepEqual(await st(() => { const g = datapunk.game, h = g.homeInit(), o = h.ok[0] ||= [0, 0, 0], i = o.indexOf(0), T = datapunk.world.trophy; o[i] = 1; g.emit('home', { i: 0, n: i, t: 'Test', core: 1, all: i === 2 }); return [T.fresh, T.B.length, !!T.E, !!T.S]; }), [n, 2, n > 1, n > 2]);
  await wait(() => datapunk.world.trophy.t > 1.5);
  assert.deepEqual(errs, []); console.log('Knopf und Schnee ok'); await b.close();
})().catch(e => { console.error(e); process.exit(1); });

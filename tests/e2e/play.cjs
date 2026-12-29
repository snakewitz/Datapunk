// Spielt die ersten Minuten mit echten Eingaben. Start: python3 -m http.server 8099, dann node tests/e2e/play.cjs
const { chromium } = require('playwright'); const assert = require('assert');
const wall = require('../lib/wall.cjs');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 480, height: 270 } }), errs = [];
  p.on('pageerror', e => errs.push(e.stack)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.addInitScript(() => { if (!localStorage['datapunk.opts']) localStorage['datapunk.opts'] = JSON.stringify({ full: 0, quality: 0, sfx: 0, music: 0, mini: 0 }); });
  await p.goto(process.env.URL || 'http://localhost:8099/'); await p.waitForFunction('window.datapunk'); await p.waitForTimeout(500); await p.click('#go');
  const frames = n => p.evaluate(n => new Promise(r => { const f = () => n-- ? requestAnimationFrame(f) : r(); f(); }), n);
  const at = async (x, y, z, from) => { await p.evaluate(([t, f]) => { const { pl } = datapunk; if (f) { pl.p.x = f[0]; pl.p.z = f[1]; } const dx = t[0] - pl.p.x, dy = t[1] - pl.p.y, dz = t[2] - pl.p.z; pl.yaw = Math.atan2(-dx, -dz); pl.pitch = Math.atan2(dy, Math.hypot(dx, dz)); }, [[x, y, z], from]); await frames(3); };
  const click = async (...a) => { if (a.length) await at(...a); await p.mouse.down(); await p.mouse.up(); await frames(2); }, G = .025;
  const pick = async k => { for (let i = 0; i < 12; i++) { const s = await p.evaluate(() => document.querySelector('#hot .on').textContent); if (s.includes(k)) return; await p.mouse.wheel(0, 100); await frames(2); } throw Error('nicht im Gepäck: ' + k); };
  const st = f => p.evaluate(f), port = k => p.evaluate(k => datapunk.game.port.get(k).g.map(v => v * .025), k);
  for (let i = 0; i < 6; i++) { const m = await st(() => { const m = datapunk.game.s.mess[0]; return [(m.cx + .5) * .6, (m.cz + .5) * .6, m.id]; }); await at(m[0], .15, m[1], [m[0] > 4 ? m[0] - 1 : m[0] + 1, m[1] - .3]); await p.mouse.down(); await p.waitForFunction(id => !datapunk.game.s.mess.some(m => m.id === id), m[2], { timeout: 9000 }); await p.mouse.up(); }
  await p.waitForFunction(() => datapunk.game.quest.id === 'gen', null, { timeout: 15000 });
  await pick('Schwungrad'); await click(6.6, 0, .5, [6.6, 2.6]); const gid = await st(() => datapunk.game.s.ents[0]?.id); assert.ok(gid, 'Schwungrad steht'); await p.keyboard.press('q'); await at(6.6, 1.1, .5, [6.6, 1.9]); await p.mouse.down(); await p.waitForFunction(() => datapunk.game.s.ents[0].charge === 1, null, { timeout: 15000 }); await p.mouse.up();
  await p.waitForFunction(() => datapunk.game.quest.id === 'rack', null, { timeout: 15000 });
  assert.ok(await st(() => datapunk.game.s.inv.rack), 'Rack im Gepäck'); await pick('Rack'); await click(3.6, 0, 3.0, [3.6, 5]); assert.equal(await st(() => datapunk.game.s.ents.length), 2, 'Rack steht');
  const e = await st(() => datapunk.game.s.ents[1]); const cx = (e.cx + 1) * .6, fz = (e.cz + 1) * .6; const F = [cx, fz + 1.1];
  await pick('Gehäuse'); await click(cx, 1.52, fz, F); await pick('CPU'); await click(cx, 1.52, fz, F); await pick('RAM'); await click(cx, 1.52, fz, F);
  const d = await st(() => { const d = datapunk.game.s.ents[1].devs[0]; return d; }); assert.ok(d?.parts.cpu && d.parts.ram, 'Server bestückt');
  await p.keyboard.press('q');
  for (const [pt, wall, side] of [['p', gid + ':o0', -1], ['n', 'UPL:o11', 1]]) {
    const a = await port(d.id + ':' + pt); await click(...a, F); assert.ok(await st(() => !!datapunk.cab), 'Kabel gestartet');
    await click(cx + side * .45, 1.95, fz, F); await click(cx + side * .45, 2.2, fz - .3, [cx + side * 1.0, fz + 0.5]).catch(() => {});
    const w = await port(wall); await at(...w, [w[0] + side * .3, 1.4]); await p.screenshot({ path: (process.env.OUT || '/tmp') + `/kabel-${pt}.png` }); await click();
    assert.ok(await st(() => !datapunk.cab), 'Kabel fertig ' + pt);
  }
  assert.ok(await st(() => datapunk.game.s.ents[1].devs[0].on), 'Server läuft'); console.log('Kabel', await st(() => datapunk.game.s.cables.map(c => [c.type, c.q.score, c.cost])));
  await st(() => { for (let i = 0; i < 60; i++) datapunk.game.tick(.25); }); const c0 = await st(() => datapunk.game.s.credits);
  await at(cx, 1.52, fz, F); await p.mouse.down(); await frames(4); await p.mouse.up(); assert.ok(await st(() => datapunk.game.s.credits) > c0 + 5, 'Ernte');
  // Auftrag annehmen und sortieren
  assert.equal(await p.locator('#tnav [data-k=jobs]').count(), 0, 'Aufträge gibt es nur an der Wand'); await wall(p, '', 1); assert.equal(await p.locator('.jump .on').getAttribute('data-k'), 'work', 'Rechts geklickt öffnet die Aufträge'); await p.click('[data-a=accept]'); await p.keyboard.press('Tab'); await frames(3);
  await pick('Daten'); await click(.76, .9, 3.6, [1.5, 3.6]); assert.ok(await st(() => datapunk.game.s.sort), 'Tisch voll');
  await p.waitForFunction(() => datapunk.sg.k === 1, null, { timeout: 15000 }); let mx = 240, my = 135; await p.mouse.move(mx, my);
  const go = async f => { const [dx, dy] = await p.evaluate(f); for (let k = 1; k <= 2; k++) await p.mouse.move(mx + dx * k / 2, my + dy * k / 2); mx += dx; my += dy; await frames(3); }, V3 = 'const s = datapunk.sg, P = (x, y, z) => { const q = s.screen(datapunk.world.heldPos.clone().set(x, y, z)); return [q.x - s.cur.x, q.y - s.cur.y]; };';
  await go(V3 + 'P(.74, 1.1, 3.6)'); for (let i = 0; i < 3; i++) { await p.mouse.down(); await p.mouse.up(); await frames(2); } assert.equal(await st(() => datapunk.game.s.sort.box), 0, 'Kiste offen'); await p.waitForFunction(() => datapunk.world.sortM.size === 12 && [...datapunk.world.sortM.values()].every(m => !m.userData.toss), null, { timeout: 15000 });
  for (let i = 0; i < 4; i++) { const it = await st(() => datapunk.game.s.sort.items[0]); await go(V3 + `const p = datapunk.world.sortM.get(${it.id}).position; P(p.x, p.y, p.z)`); await p.mouse.down(); await frames(2); const got = await st(() => { const h = datapunk.sg.held, i = datapunk.game.s.sort.items.find(i => i.id === h); return i && i.bin; }); assert.ok(got != null, 'gegriffen'); await go(V3 + `P(.27, 1.24, ${3.6 - .84 + got * .56})`); await frames(4); await p.mouse.up(); await frames(3); }
  assert.equal(await st(() => datapunk.game.s.sort.items.length + datapunk.game.s.sort.miss), 8, 'vier Teile gezogen'); while (await st(() => { const s = datapunk.sg, S = datapunk.game.s.sort; if (!S) return false; const it = S.items[0]; s.held = datapunk.world.heldSort = it.id; s.pos.set(.27, 1.24, 3.6 - .84 + it.bin * .56); s.vel.set(0, 0, 0); s.drop(); return true; })) await frames(1);
  await p.waitForFunction(() => datapunk.sg.end?.t > .7, null, { timeout: 9000 }); await p.mouse.down(); await p.mouse.up(); await p.waitForFunction(() => !datapunk.sg.on && datapunk.sg.k === 0, null, { timeout: 20000 });
  assert.equal(await st(() => datapunk.game.s.sort), null, 'Tisch leer'); assert.equal(await st(() => datapunk.game.s.tut.jobs), 1, 'Auftrag bezahlt');
  // Kaufen legt das Teil direkt in die Hand
  await p.keyboard.press('Tab'); await p.click('#tnav [data-k=shop]'); await p.click('[data-a=cat][data-k=server]'); await p.click('[data-a=place][data-k=srv1]'); await frames(3); assert.ok(await st(() => document.getElementById('term').hidden && document.querySelector('#hot .on').textContent.includes('Gehäuse')), 'gekauft und in der Hand');
  const v0 = await st(() => [datapunk.game.s.credits, datapunk.game.s.inv.srv1, datapunk.game.sellValue('srv1')]); await p.keyboard.down('v'); await p.waitForFunction(n => (datapunk.game.s.inv.srv1 || 0) < n, v0[1], { timeout: 15000 }); await p.keyboard.up('v'); assert.ok(await st(() => datapunk.game.s.credits) >= v0[0] + v0[2] - 1, 'aus der Hand verkauft'); await p.keyboard.press('q');
  await at(6.6, 1.1, .5, [6.6, 1.9]); await st(() => { datapunk.game.give('d_plant'); const e = datapunk.game.place('d_plant', 8, 5, 0); window.plant = e.id; }); await at(5.1, .3, 3.3, [5.1, 4.6]);
  // X antippen hebt Möbel an, Klick stellt sie wieder hin; danach V halten zum Verkaufen
  await p.keyboard.press('x'); await p.waitForTimeout(150); assert.deepEqual(await st(() => [datapunk.game.ent.has(window.plant), datapunk.game.s.inv.d_plant, document.querySelector('#hot .on').textContent.includes('1')]), [true, undefined, true], 'Möbel angehoben, nicht im Gepäck'); await p.waitForFunction(() => /Hinstellen/.test(document.getElementById('keys').textContent)); await p.mouse.down(); await p.mouse.up(); await p.waitForFunction(() => !/Hinstellen/.test(document.getElementById('keys').textContent)); await p.keyboard.press('q'); await at(5.1, .3, 3.3, [5.1, 4.6]); assert.equal(await st(() => datapunk.aim.e?.id === window.plant), true, 'steht wieder'); await p.keyboard.down('v'); await p.waitForFunction(() => !datapunk.game.ent.has(window.plant), null, { timeout: 15000 }); await p.waitForTimeout(600); await p.keyboard.up('v'); assert.equal(await st(() => datapunk.game.s.inv.d_plant), undefined, 'aufgebautes Teil verkauft'); assert.equal(await st(() => datapunk.game.s.ents.length), 2, 'nichts anderes verkauft');
  // Störung beheben, Kabel entfernen, Speichern, Laden
  await st(() => { datapunk.game.s.ents[1].devs[0].fault = true; datapunk.game.update(0); }); await at(cx, 1.52, fz, F); await p.mouse.down(); await p.waitForFunction(() => !datapunk.game.s.ents[1].devs[0].fault, null, { timeout: 15000 }); await p.mouse.up();
  await p.keyboard.press('Tab'); for (const t of ['shop', 'infra', 'up', 'lager', 'move', 'set']) { await p.click(`#tnav [data-k=${t}]`); assert.ok((await p.textContent('#tmain')).length > 60, t); } await p.keyboard.press('Tab');
  const before = await st(() => [Math.round(datapunk.game.s.credits), datapunk.game.s.cables.length]); await p.reload(); await p.waitForFunction('window.datapunk'); assert.deepEqual(await st(() => [Math.round(datapunk.game.s.credits), datapunk.game.s.cables.length]), before, 'Spielstand');
  assert.match(await p.textContent('#ver'), /^Version \d+\.\d+/); await p.click('#go'); await at(cx, 1.52, fz, F); await p.keyboard.down('x'); await p.waitForFunction(() => !datapunk.game.s.ents[1].devs.length, null, { timeout: 15000 }); await p.keyboard.up('x'); assert.equal(await st(() => datapunk.game.s.cables.length), 0, 'Abbau nimmt Kabel mit');
  assert.equal([...new Set(errs)].join('\n'), ''); console.log('Quest', await st(() => datapunk.game.quest.id)); console.log('Alles gespielt, keine Fehler.'); await b.close();
})().catch(e => { console.error(e); process.exit(1); });

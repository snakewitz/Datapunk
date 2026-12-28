// Menüs: Zifferntasten, Halten zum Bestätigen, drehendes Produkt, festgehaltenes Wetter. Dazu: kein Pixel der Szene ist unendlich hell.
const { chromium } = require('playwright'), assert = require('assert');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1280, height: 720 } }), errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 600)); }); const st = (f, a) => p.evaluate(f, a);
  await p.addInitScript(() => { localStorage['datapunk.opts'] = JSON.stringify({ quality: 0, all: 0, fx: 0, refl: 0 }); }); await p.goto('http://localhost:8099/'); await p.waitForFunction('window.datapunk');
  // Startbild: alle Knöpfe bleiben in jeder Fenstergröße im Bild
  for (const [width, height] of [[480, 270], [1024, 600], [1280, 780], [1920, 1080], [1280, 720]]) { await p.setViewportSize({ width, height }); assert.deepEqual(await st(() => ['go', 'opt', 'mode', 'help'].filter(i => { const e = document.getElementById(i), r = e.getBoundingClientRect(); return r.height && (r.top < 0 || r.bottom > innerHeight); }).concat(document.querySelector('#title h1').getBoundingClientRect().top < -4 ? ['h1'] : [])), [], width + '×' + height); }
  await p.click('#mode'); await p.click('[data-k=klein]'); await p.waitForFunction(() => document.getElementById('term').hidden);
  await p.keyboard.press('Tab');
  for (const [i, n] of ['Schwarzmarkt', 'Aufträge', 'Ausbau', 'Implantate', 'Crew', 'Sticker', 'Lager', 'Umzug', 'Einstellungen', 'Testmenü'].entries()) { await p.keyboard.press(String((i + 1) % 10)); await p.waitForFunction(n => document.querySelector('#thead h2').textContent === n, n); assert.ok(await st(() => document.querySelector('#tmain').textContent.length > 20), n); assert.equal(await st(() => { const m = document.getElementById('tmain'); return m.scrollWidth <= m.clientWidth + 1; }), true, n + ' läuft seitlich über'); }
  // Wetter bleibt stehen, Regler wirken
  await p.click('[data-k=wx3]'); await p.locator('[data-lk=mist]').fill('0.5'); await st(() => { const w = datapunk.world; w.look(datapunk.game.s.lab); for (let i = 0; i < 4000; i++) w.city.update((w.city.lt || 0) + .1); });
  assert.deepEqual(await st(() => { const w = datapunk.world, L = datapunk.game.s.lab; const r = [w.city.wx, L.wx, L.mist, w.mist.visible]; w.city.lt = undefined; return r; }), ['nebel', 'nebel', .5, true]);
  // Löschen geht nur mit Halten: ein Klick bewirkt nichts
  await p.keyboard.press('9'); await st(() => { window.stay = 1; }); await p.click('[data-a=wipe]'); await p.waitForTimeout(300); assert.equal(await st(() => window.stay), 1, 'Klick allein löscht nicht');
  // Produkt unter der Maus dreht sich
  await p.keyboard.press('1'); await p.waitForTimeout(500); await p.hover('#tmain .card .pic'); await p.waitForFunction(() => { const c = document.querySelector('.card .spin'); if (!c) return false; const d = c.getContext('2d').getImageData(0, 0, 300, 220).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 200) n++; return n > 4000; });
  // Rundblick im größten Raum: keine unendlichen oder ungültigen Helligkeiten
  await p.keyboard.press('0'); await p.click('[data-k=gross]'); await p.waitForFunction(() => document.getElementById('term').hidden);
  assert.equal(await st(() => { const w = datapunk.world, R = w.r, rt = w.comp.renderTarget1.clone(), cam = w.cam.clone(), N = 160, a = new Uint16Array(N * N * 4); rt.samples = 0; rt.setSize(N, N); cam.fov = 95; cam.aspect = 1; cam.updateProjectionMatrix(); let n = 0; for (const [x, z] of [[3.4, 3.6], [7.4, 4.8]]) for (const r of [[0, 0], [0, 1.57], [0, 3.14], [0, 4.71], [-1.57, 0]]) { cam.position.set(x, 1.5, z); cam.rotation.set(r[0], r[1], 0, 'YXZ'); cam.updateMatrixWorld(true); R.setRenderTarget(rt); R.clear(); R.render(w.scene, cam); R.readRenderTargetPixels(rt, 0, 0, N, N, a); for (let i = 0; i < a.length; i++) if ((i & 3) < 3 && (a[i] & 0x7c00) === 0x7c00) n++; } R.setRenderTarget(null); return n; }), 0, 'unendlich helle Pixel');
  // Sticker: Meldung und Album
  await st(() => { const g = datapunk.game; g.s.stats.repairs = 5; delete g.s.stick.repairs; }); await p.waitForFunction(() => /Schraubenfee|neue Sticker/.test(document.querySelector('.toast.stick')?.textContent), null, { timeout: 40000 }); await p.keyboard.press('Tab'); await p.keyboard.press('6'); await p.click('.stk[data-k=repairs]'); assert.ok(await st(() => document.querySelector('.stk[data-k=repairs]').classList.contains('peel') && !document.querySelector('.stk[data-k=repairs]').classList.contains('none'))); await p.keyboard.press('Tab');
  // Umzug durch Halten
  await st(() => { const s = datapunk.game.s; s.level = 12; s.stats.earned = 1e9; s.run && (s.run.earned = 1e9); datapunk.game.canMove = () => true; }); const c0 = await st(() => datapunk.game.s.stats.moves);
  await p.keyboard.press('Tab'); await p.keyboard.press('8'); await p.waitForSelector('[data-a=move]'); await p.waitForTimeout(400); const r = await p.locator('[data-a=move]').boundingBox(); await p.mouse.move(r.x + 30, r.y + 15); await p.mouse.down(); await p.waitForFunction(c => datapunk.game.s.stats.moves === c + 1, c0, { timeout: 15000 }); await p.mouse.up();
  assert.deepEqual(errs, []); console.log('menu ok'); await b.close();
})().catch(e => { console.error(e); process.exit(1); });

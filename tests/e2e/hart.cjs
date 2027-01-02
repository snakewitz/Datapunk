// Hartstrom: der Sender steuert den SoundCloud-Player. Hier antwortet ein nachgebauter Player, damit der Test ohne Internet läuft.
const { chromium } = require('playwright'), assert = require('assert');
const FAKE = `<!doctype html><script>
const say = (method, value) => parent.postMessage(JSON.stringify({ method, value }), '*'), u = new URL(location).searchParams.get('url'); let i = 0, t, pos = 0; const s = (id, title, duration, policy) => ({ id, title, duration, policy, user: { username: 'Kette <b>' }, permalink_url: 'https://soundcloud.com/kette/lied' + id });
const L = [s(1, 'Schnipsel', 30000, 'SNIP'), s(2, 'Hammer', 200000, 'ALLOW'), s(3, 'Stundenset', 4000000, 'ALLOW'), s(4, 'Amboss', 180000, 'MONETIZE')], log = window.log = [];
addEventListener('message', e => { const d = JSON.parse(e.data); log.push(d.method + (d.value == null ? '' : ' ' + d.value)); parent.postMessage({ log: log.slice(), u }, '*');
  if (d.method === 'getSounds') say('getSounds', L); if (d.method === 'skip') i = d.value; if (d.method === 'getCurrentSound') say('getCurrentSound', L[i]);
  if (d.method === 'play') { say('play'); clearInterval(t); t = setInterval(() => say('playProgress', { currentPosition: pos += 50 }), 50); } if (d.method === 'pause') { clearInterval(t); say('pause'); } if (d.method === 'ende') { clearInterval(t); say('finish'); } });
onload = () => say('ready');</script>`;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1280, height: 720 } }), errs = []; let calls = 0, tot = 0;
  p.on('pageerror', e => errs.push(e.message)); await p.route('https://w.soundcloud.com/**', r => { calls++; return tot ? r.abort() : r.fulfill({ contentType: 'text/html', body: FAKE }); });
  await p.addInitScript(() => { if (self !== top) return; localStorage['datapunk.opts'] ||= JSON.stringify({ full: 0, quality: 0, fx: 0, refl: 0, all: 1, music: .3 }); addEventListener('message', e => { if (e.data?.log) window.fake = e.data; }); });
  await p.goto('http://localhost:8099/'); await p.waitForFunction('window.datapunk'); await p.click('#go'); await p.waitForTimeout(500); assert.equal(calls, 0, 'ohne Hartstrom keine Verbindung zu SoundCloud');
  const auf = async () => { await p.waitForFunction(() => datapunk.game.radioDa()); await p.evaluate(() => { const e = datapunk.game.radioDa(), n = [[0, 1], [1, 0], [0, -1], [-1, 0]][e.rot], q = datapunk.pl; q.p.set(e.cx * .6 + .3 + n[0] * 1.2, 1.66, e.cz * .6 + .3 + n[1] * 1.2); q.yaw = Math.atan2(n[0], n[1]); q.pitch = -.66; q.v.x = q.v.z = 0; }); await p.waitForTimeout(400); await p.mouse.down(); await p.mouse.up(); await p.waitForFunction(() => document.getElementById('pult').className.includes('rp')); };
  await auf(); await p.click('#pult [data-a=sender][data-k="5"]'); await p.waitForFunction(() => /auf SoundCloud/.test(document.getElementById('hnow')?.innerText));
  const song = () => p.evaluate(() => document.querySelector('#hnow b').textContent), A = await song(); assert(['Hammer', 'Amboss'].includes(A), 'nur ganze Lieder, war: ' + A);
  assert.equal(await p.evaluate(() => document.querySelector('#hnow a b')), null, 'fremde Namen werden nicht als HTML gelesen'); assert(await p.evaluate(() => fake.log.some(x => /^setVolume ([5-9]|1\d|2\d)$/.test(x))), 'Lautstärke folgt dem Musikregler');
  await p.waitForFunction(() => { const a = document.getElementById('sc').getBoundingClientRect(), c = document.getElementById('scslot').getBoundingClientRect(); return Math.abs(a.left - c.left) + Math.abs(a.top - c.top) + Math.abs(a.width - c.width) < 1; }, null, { timeout: 5000 }); // der Player liegt genau im Kasten
  await p.click('[data-a=hstil][data-k=up]'); await p.waitForFunction(() => document.querySelector('#hnow small')?.textContent === 'Uptempo');
  await p.fill('#hl', 'https://example.com/lied'); await p.click('[data-a=hlink]'); assert(await p.evaluate(() => /kein Link zu SoundCloud/.test(document.getElementById('note').textContent)));
  await p.fill('#hl', 'm.soundcloud.com/kette/sets/alles?si=1'); await p.click('[data-a=hlink]'); await p.waitForFunction(() => document.querySelector('#hnow small')?.textContent === 'Eigene Auswahl' && window.fake?.u === 'https://soundcloud.com/kette/sets/alles');
  await p.evaluate(() => document.activeElement.blur()); await p.keyboard.press('Escape'); await p.waitForFunction(() => document.getElementById('pult').hidden); await p.waitForTimeout(200); assert.equal(await p.evaluate(() => document.getElementById('sc').className), '', 'im Spiel ist der Player unsichtbar');
  // Regler auf null hält an, hoch läuft weiter. Ein anderer Sender hält auch an.
  const last = w => p.waitForFunction(w => fake.log.filter(x => x === 'play' || x === 'pause').pop() === w, w, { timeout: 5000 }).catch(() => assert.fail('erwartet war ' + w)); await p.evaluate(() => datapunk.ui.h.setting('music', 0)); await last('pause'); await p.evaluate(() => datapunk.ui.h.setting('music', .4)); await last('play'); await p.evaluate(() => datapunk.ui.h.setting('station', 1)); await last('pause');
  // Kein Netz: der Sender gibt Bescheid und bleibt ruhig
  tot = 1; await p.evaluate(() => { datapunk.ui.h.opts.hlink = ''; datapunk.ui.h.setting('hstil', 'core'); datapunk.ui.h.setting('station', 5); const h = datapunk.ui.h.hart(); for (let i = 0; i < 6; i++) h.miss(); }); await auf(); await p.waitForFunction(() => /nicht erreichbar/.test(document.getElementById('hnow')?.innerText));
  assert.deepEqual(errs, []); console.log('Hartstrom: Lieder, Stile, eigener Link, Pause und Netzausfall stimmen'); await b.close();
})().catch(e => { console.error(e); process.exit(1); });

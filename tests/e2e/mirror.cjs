// Bodenspiegelung: absichtlich ungültige und extrem helle Punkte dürfen weder im Spiegel noch im fertigen Bild aufblitzen
const { chromium } = require('playwright'), assert = require('assert');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 480, height: 300 } }), errs = []; p.on('pageerror', e => errs.push(e.stack)); p.on('console', m => { if (/ERROR|INVALID/.test(m.text())) errs.push(m.text().slice(0, 700)); });
  await p.addInitScript(() => { localStorage['datapunk.opts'] = JSON.stringify({ full: 0, all: 0 }); }); await p.goto('http://localhost:8099/'); await p.waitForFunction('window.datapunk'); await p.waitForTimeout(1500);
  const r = await p.evaluate(async () => {
    const T = await import('three'), w = datapunk.world, R = w.r, M = w.mirror, c = w.cam, draw = w.comp.render.bind(w.comp); w.comp.render = () => {}; const hide = [w.floor, w.hand, w.way, w.wayR, w.rings, w.hl, w.dust], { w: rw, d } = w.g.room, W = M.rt.width, H = M.rt.height, buf = new Uint16Array(W * H * 4);
    const worst = () => { R.readRenderTargetPixels(M.rt, 0, 0, W, H, buf); let m = 0; for (const h of buf) { if ((h & 0x7c00) === 0x7c00) return Infinity; if (!(h >> 15)) m = Math.max(m, h); } return T.DataUtils.fromHalfFloat(m); };
    c.position.set(rw * .75, 1.66, d * .8); c.rotation.set(-.55, .5, 0, 'YXZ'); c.updateMatrixWorld(); const cv = document.createElement('canvas'); cv.width = 240; cv.height = 150; const x = cv.getContext('2d', { willReadFrequently: true });
    const pic = () => { M.render(R, w.scene, c, hide); draw(0); x.drawImage(R.domElement, 0, 0, 240, 150); return x.getImageData(0, 0, 240, 150).data; }; w.mirror.u.uMirK.value = 1; const A = pic(), clean = worst();
    // kleiner Punkt unter der Decke, im Raum selbst außerhalb des Bildes, aber im Spiegel sichtbar
    const bad = new T.Mesh(new T.PlaneGeometry(.03, .03), new T.ShaderMaterial({ side: 2, uniforms: { v: { value: 0 } }, vertexShader: 'void main(){ gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform float v; void main(){ gl_FragColor=vec4(vec3(v<.5?sqrt(-1.-v):v<1.5?1e30*1e30*v:6e4),1.); }' })); const f = c.getWorldDirection(new T.Vector3()); f.y *= -1; bad.position.set(c.position.x, -c.position.y, c.position.z).addScaledVector(f, 4.2); bad.lookAt(c.position.x, -c.position.y, c.position.z); w.scene.add(bad);
    const out = []; for (const v of [0, 1, 2]) { bad.material.uniforms.v.value = v; const B = pic(); let n = 0; for (let i = 0; i < B.length; i += 4) if (B[i] + B[i + 1] + B[i + 2] - A[i] - A[i + 1] - A[i + 2] > 240) n++; out.push([worst(), n]); } return { y: bad.position.y, clean, out };
  });
  console.log(JSON.stringify(r)); assert.ok(r.y > .3 && r.clean <= 10); for (const [m, n] of r.out) { assert.ok(m <= 10, 'Spiegel: ' + m); assert.ok(n < 150, 'aufblitzende Bildpunkte: ' + n); } 
  // Kanal: am Wasser ist das Spiegelbild hell und gültig, mit dem Rücken zum Fenster wird nicht gerechnet. Der Tunnel gegenüber leuchtet
  const s = await p.evaluate(async () => { const T = await import('three'), D = datapunk, w = D.world, M = w.wmir, R = w.r, c = w.cam; D.game.s.room = 1; D.game.rebuild(); w.buildRoom(); let n = 0; const v = M.view.bind(M); M.view = (...a) => { n++; v(...a); }; const look = y => { c.position.set(2, 1.66, 4); c.rotation.set(0, y, 0, 'YXZ'); c.updateMatrixWorld(); w.seaView(); return n; };
    const a = look(1.57), W = M.rt.width, H = M.rt.height, b = new Uint16Array(W * H * 4); R.readRenderTargetPixels(M.rt, 0, 0, W, H, b); let m = 0, bad = 0; for (const h of b) { if ((h & 0x7c00) === 0x7c00) bad++; else if (!(h >> 15)) m = Math.max(m, T.DataUtils.fromHalfFloat(h)); } return { a, back: look(-1.57), m, bad, tun: !!w.roomG.getObjectByName('tunnel') }; });
  console.log(JSON.stringify(s)); assert.ok(s.a === 1 && s.back === 1 && s.m > .5 && !s.bad && s.tun);
  assert.deepEqual(errs, []); console.log('Spiegelboden ok'); await b.close();
})().catch(e => { console.error(e); process.exit(1); });

import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { G, CELL, U, RACK_U, RACK_BASE, ITEMS, TIER_COLORS, CABLE, BREAKER, UPLINK } from './data.js';
import { info, isServer, baseId, centerOf, DIRS, PANEL } from './sim.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), PX = 32;
export const SHARD = ['#ff4d6d', '#ffd23f', '#3dff9e', '#38c8ff'], PARTC = ['#ffd23f', '#3dff9e', '#38c8ff', '#8a8f94'];
export const TABLE = { x0: 0, x1: 1.05, z0: 2.45, z1: 4.75, y: .9, zc: 3.6 };
export const BINS = [0, 1, 2, 3].map(i => ({ x: .27, z: TABLE.zc - .84 + i * .56 }));
export const sortPos = it => V(.62 + it.x, TABLE.y + .04, TABLE.zc + it.z);
export const boxPos = i => V(5.62 + (i % 3) * .38, .17 + Math.floor(i / 6) * .34, .32 + (Math.floor(i / 3) % 2) * .4);
const std = o => new THREE.MeshStandardMaterial(o);
const box = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
function canvasTex(w, h, draw, repeat) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; } return t; }
const font = (s, b = 700) => `${b} ${s}px "Chakra Petch", sans-serif`;

export class World {
  constructor(canvas, game) {
    this.g = game; const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.15; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.shadowMap.autoUpdate = false;
    this.scene = new THREE.Scene(); this.scene.background = new THREE.Color('#0a1218'); this.cam = new THREE.PerspectiveCamera(72, 1, .03, 260); this.cam.rotation.order = 'YXZ'; this.scene.add(this.cam);
    const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }); this.comp = new EffectComposer(r, rt); this.comp.addPass(new RenderPass(this.scene, this.cam));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), .38, .5, .9); this.comp.addPass(this.bloom); this.comp.addPass(new OutputPass()); this.quality = 1;
    this.time = { value: 0 }; this.ents = new Map(); this.cableM = new Map(); this.mats = new Map(); this.faces = new Map(); this.boxes = new Map(); this.sortM = new Map();
    this.makeEnv(); this.makeShared(); this.roomG = new THREE.Group(); this.scene.add(this.roomG); this.makeCity(); this.makeFixtures(); this.makeHelpers();
    this.syncAll();
  }
  resize() { const w = innerWidth, h = innerHeight, p = Math.min(devicePixelRatio, this.quality ? 1.5 : 1); this.r.setPixelRatio(p); this.r.setSize(w, h, false); this.comp.setPixelRatio(p); this.comp.setSize(w, h); this.bloom.enabled = !!this.quality; this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
  shadows() { this.r.shadowMap.needsUpdate = true; }

  makeEnv() {
    const s = new THREE.Scene(); s.background = new THREE.Color('#0b1a20'); const add = (c, i, w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
    add('#d8f3ff', 5, 6, .5, 0, 5, 1.5); add('#d8f3ff', 5, 6, .5, 0, 5, -1.5); add('#ff3b6b', .9, 3, 3, -7, 1, 0); add('#19e3ff', 1.2, 2, 3, -6, 1, 4); add('#ffc53d', 2, 2, 1, 3, 1, -6);
    const p = new THREE.PMREMGenerator(this.r); this.scene.environment = p.fromScene(s, .03).texture; this.scene.environmentIntensity = .75;
  }
  makeShared() {
    const H = 2.2, c = [];
    for (const x of [-.585, -.31, .31, .585]) for (const z of [-.28, .275]) c.push(box(x < -.5 || x > .5 ? .03 : .02, H, .04, x, H / 2, z));
    c.push(box(1.2, .12, .6, 0, .06, 0), box(1.2, .045, .6, 0, H - .0225, 0), box(1.14, H - .16, .02, 0, H / 2, -.285), box(.015, H, .56, -.592, H / 2, 0), box(.015, H, .56, .592, H / 2, 0));
    this.rackGeo = mergeGeometries(c); this.rackMat = std({ color: '#2a343a', metalness: .7, roughness: .42 });
    const lane = canvasTex(88, 704, (x, w, h) => { x.fillStyle = '#141b1f'; x.fillRect(0, 0, w, h); for (let i = 0; i < 11; i++) { x.fillStyle = i % 2 ? '#1b2429' : '#172025'; x.fillRect(i * 8, 0, 7, h); } x.fillStyle = '#35444b'; for (let y = 0; y < h; y += 40) x.fillRect(0, y, w, 2); });
    this.laneMat = std({ map: lane, roughness: .8, metalness: .2 }); this.laneGeo = mergeGeometries([box(.26, 2.02, .01, -.445, 1.15, .29), box(.26, 2.02, .01, .445, 1.15, .29)]);
    this.stripGeo = mergeGeometries([box(.012, 2.05, .012, -.592, 1.13, .3), box(.012, 2.05, .012, .592, 1.13, .3)]);
    this.devMat = std({ color: '#1b2226', metalness: .6, roughness: .5 });
    this.trayGeo = mergeGeometries([box(.6, .06, .012, 0, 2.41, -.294), box(.6, .06, .012, 0, 2.41, .294), box(.012, .06, .6, -.294, 2.41, 0), box(.012, .06, .6, .294, 2.41, 0), ...[-.2, -.1, 0, .1, .2].flatMap(k => [box(.6, .008, .008, 0, 2.39, k), box(.008, .008, .6, k, 2.39, 0)]), box(.01, .6, .01, 0, 2.7, 0)]);
    this.trayMat = std({ color: '#8b979c', metalness: .85, roughness: .35 }); this.cardMat = std({ color: '#a8835a', roughness: .85 });
  }
  cableMat(type, color, on, over) {
    const k = [type, color, on, over || ''].join(); let m = this.mats.get(k); if (m) return m; const c = new THREE.Color(over || CABLE[type].colors[color]);
    m = std({ color: c.clone().multiplyScalar(.8), roughness: .45, metalness: .05, emissive: c, emissiveIntensity: over ? .9 : .12 }); if (over) { m.transparent = true; m.opacity = .85; }
    if (on) m.onBeforeCompile = s => { s.uniforms.uT = this.time; s.vertexShader = 'attribute float aLen; varying float vLen;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvLen=aLen;'); s.fragmentShader = 'uniform float uT; varying float vLen;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', `float q=fract(vLen*1.6-uT*${type === 'net' ? '1.5' : '.7'}); totalEmissiveRadiance+=emissive*smoothstep(.75,.97,q)*(1.-smoothstep(.97,1.,q))*1.9;`); };
    m.customProgramCacheKey = () => (on ? type : 'off'); this.mats.set(k, m); return m;
  }
  cableGeo(pts, r, nA, nB) {
    const w = pts.map(p => V(...p).multiplyScalar(G)), P = [], L = [];
    if (nA) w.unshift(w[0].clone().addScaledVector(V(...nA), -.025)); if (nB) w.push(w.at(-1).clone().addScaledVector(V(...nB), -.025));
    w.forEach((p, i) => { if (!i || i === w.length - 1) return P.push(p); const a = w[i - 1], b = w[i + 1], da = a.clone().sub(p), db = b.clone().sub(p), R = Math.min(.03, da.length() * .49, db.length() * .49), s = p.clone().addScaledVector(da.normalize(), R), e = p.clone().addScaledVector(db.normalize(), R);
      for (let k = 0; k <= 4; k++) { const t = k / 4; P.push(s.clone().multiplyScalar((1 - t) ** 2).addScaledVector(p, 2 * t * (1 - t)).addScaledVector(e, t * t)); } });
    const S = 7, pos = [], nor = [], len = [], idx = []; let l = 0, n = null, tP = null;
    P.forEach((p, i) => { const t = (P[i + 1] || p).clone().sub(P[i - 1] || p).normalize(); if (i) l += p.distanceTo(P[i - 1]);
      if (!n) n = Math.abs(t.y) < .9 ? V(0, 1, 0) : V(1, 0, 0); else if (tP) n.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(tP, t)); n.addScaledVector(t, -n.dot(t)).normalize(); tP = t; const b = t.clone().cross(n);
      const q = (nA && i === 0) || (nB && i === P.length - 1) ? r * 1.7 : r;
      for (let k = 0; k < S; k++) { const a = k / S * 6.2832, d = n.clone().multiplyScalar(Math.cos(a)).addScaledVector(b, Math.sin(a)); pos.push(p.x + d.x * q, p.y + d.y * q, p.z + d.z * q); nor.push(d.x, d.y, d.z); len.push(l); if (i) { const A = (i - 1) * S + k, B = (i - 1) * S + (k + 1) % S; idx.push(A, B, A + S, B, B + S, A + S); } } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('aLen', new THREE.Float32BufferAttribute(len, 1)); g.setIndex(idx); return g;
  }

  // ---------- Raum ----------
  buildRoom() {
    this.roomG.traverse(o => { o.geometry?.dispose(); o.userData.own?.dispose(); }); this.roomG.clear(); const { w, d } = this.g.room, W = w * .6, D = d * .6, H = 3, add = (g, m, sh = true) => { const x = new THREE.Mesh(g, m); x.receiveShadow = sh; this.roomG.add(x); return x; };
    this.floorT ||= canvasTex(512, 512, (x, s) => { x.fillStyle = '#39454b'; x.fillRect(0, 0, s, s); for (let i = 0; i < 5000; i++) { x.fillStyle = Math.random() < .5 ? 'rgba(0,0,0,.09)' : 'rgba(190,220,230,.05)'; const q = Math.random() * 5; x.fillRect(Math.random() * s, Math.random() * s, q * 3, q); } x.strokeStyle = '#141b1f'; x.lineWidth = 8; x.strokeRect(0, 0, s, s); x.strokeStyle = 'rgba(150,190,200,.22)'; x.lineWidth = 2; x.strokeRect(8, 8, s - 16, s - 16); x.fillStyle = '#1b2428'; for (const [a, b] of [[34, 34], [s - 34, 34], [34, s - 34], [s - 34, s - 34]]) { x.beginPath(); x.arc(a, b, 7, 0, 7); x.fill(); } }, true);
    const plane = (pw, ph, tex, sc) => { const g = new THREE.PlaneGeometry(pw, ph), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * pw / sc, uv.getY(i) * ph / sc); return g; };
    this.floorM ||= std({ map: this.floorT, roughness: .32, metalness: .35 });
    this.wallT ||= canvasTex(512, 512, (x, s) => { x.fillStyle = '#2f4148'; x.fillRect(0, 0, s, s); const gr = x.createLinearGradient(0, 0, 0, s); gr.addColorStop(0, 'rgba(0,0,0,.25)'); gr.addColorStop(.5, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.45)'); x.fillStyle = gr; x.fillRect(0, 0, s, s); x.strokeStyle = '#172226'; x.lineWidth = 5; x.strokeRect(0, 0, s, s); x.beginPath(); x.moveTo(0, s * .7); x.lineTo(s, s * .7); x.stroke(); for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(12,18,20,${Math.random() * .14})`; const h = Math.random() * 180; x.fillRect(Math.random() * s, Math.random() * s, 2 + Math.random() * 8, h); } }, true);
    this.wallM ||= std({ map: this.wallT, roughness: .75, metalness: .15 });
    add(plane(W, D, 0, .6).rotateX(-Math.PI / 2).translate(W / 2, 0, D / 2), this.floorM); this.ceilM ||= std({ color: '#141b1e', roughness: .9 });
    add(new THREE.PlaneGeometry(W, D).rotateX(Math.PI / 2).translate(W / 2, H, D / 2), this.ceilM, false);
    add(plane(W, H, 0, 1.5).translate(W / 2, H / 2, 0), this.wallM); add(plane(W, H, 0, 1.5).rotateY(Math.PI).translate(W / 2, H / 2, D), this.wallM); add(plane(D, H, 0, 1.5).rotateY(-Math.PI / 2).translate(W, H / 2, D / 2), this.wallM);
    const west = (z0, z1, y0, y1) => add(plane(z1 - z0, y1 - y0, 0, 1.5).rotateY(Math.PI / 2).translate(0, (y0 + y1) / 2, (z0 + z1) / 2), this.wallM), wz0 = 1.75, wz1 = 5.45, wy0 = 1.3, wy1 = 2.7;
    west(0, wz0, 0, H); west(wz1, D, 0, H); west(wz0, wz1, 0, wy0); west(wz0, wz1, wy1, H);
    const fr = std({ color: '#11181b', metalness: .6, roughness: .5 }); add(mergeGeometries([box(.16, .07, wz1 - wz0 + .1, -.05, wy0, 3.6), box(.16, .07, wz1 - wz0 + .1, -.05, wy1, 3.6), ...[wz0, 2.98, 4.22, wz1].map(z => box(.12, wy1 - wy0, .05, -.05, 2, z))]), fr);
    // Lichtbänder und Rohre
    const lm = new THREE.MeshBasicMaterial({ color: new THREE.Color('#d6f4ff').multiplyScalar(1.7) }), strips = []; for (let x = 1.8; x < W; x += 2.4) strips.push(box(.09, .03, D - 1.2, x, H - .02, D / 2)); add(mergeGeometries(strips), lm, false);
    const pipes = [.9, 3.3].filter(x => x < W).map(x => new THREE.CylinderGeometry(.06, .06, D, 10).rotateX(Math.PI / 2).translate(x, H - .12, D / 2)); add(mergeGeometries(pipes), this.trayMat, false);
    add(mergeGeometries([box(W, .1, .02, W / 2, .05, .01), box(W, .1, .02, W / 2, .05, D - .01), box(.02, .1, D, W - .01, .05, D / 2)]), fr);
    const sign = canvasTex(1024, 256, (x) => { x.clearRect(0, 0, 1024, 256); x.font = font(170); x.textAlign = 'center'; x.fillStyle = '#ffe14d'; x.fillText('DATAPUNK', 512, 185); }), sm = new THREE.Mesh(new THREE.PlaneGeometry(2.6, .65), new THREE.MeshBasicMaterial({ map: sign, transparent: true, color: new THREE.Color(1.5, 1.5, 1.5) })); sm.rotation.y = Math.PI; sm.position.set(Math.min(W / 2, 6), 2.35, D - .02); this.roomG.add(sm);
    for (const l of this.lights || []) this.scene.remove(l, l.target); const L = this.lights = [], hemi = new THREE.HemisphereLight('#bfe6f2', '#2a2320', 1.15), sun = new THREE.DirectionalLight('#dff6ff', 1.7);
    sun.position.set(W / 2 + 1.2, 9, D / 2 + 1.8); sun.target.position.set(W / 2, 0, D / 2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; const R = Math.max(W, D) / 2 + 1; Object.assign(sun.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 5.9, far: 14 });
    const p = (c, i, x, y, z, d) => { const l = new THREE.PointLight(c, i, d, 1.8); l.position.set(x, y, z); L.push(l); return l; }; L.push(hemi, sun); this.winL = p('#ff3f6e', 7, .5, 2.1, 3.6, 7); p('#19e3ff', 4, W - .8, 2.4, D - 1, 8); p('#ffcf5a', 2.2, 1.1, 1.6, 1, 3); for (const l of L) this.scene.add(l, ...(l.target ? [l.target] : [])); this.shadows();
  }
  makeCity() {
    // Dunst hinter der Skyline
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(420, 170), new THREE.MeshBasicMaterial({ map: canvasTex(8, 256, (x, w, h) => { const q = x.createLinearGradient(0, 0, 0, h); [[0, '#0a1a26'], [.35, '#1d4456'], [.55, '#8a3d58'], [.68, '#d0694f'], [1, '#3a1f35']].forEach(([a, c]) => q.addColorStop(a, c)); x.fillStyle = q; x.fillRect(0, 0, w, h); }) })); sky.position.set(-125, 18, 3.6); sky.rotation.y = Math.PI / 2; this.scene.add(sky);
    const tex = canvasTex(512, 1024, (x, w, h) => { x.fillStyle = '#1a2b36'; x.fillRect(0, 0, w, h); for (let j = 0; j < 64; j++) { const lit = Math.random() < .25 ? .75 : .22; for (let i = 0; i < 26; i++) { x.fillStyle = '#0f1c25'; x.fillRect(i * 20 + 3, j * 16 + 4, 13, 8); if (Math.random() < lit) { x.fillStyle = ['#ffd58a', '#7fe6ff', '#ff9d6b', '#c9f2ff'][Math.floor(Math.random() ** 1.8 * 4)]; x.globalAlpha = .25 + Math.random() * .6; x.fillRect(i * 20 + 3, j * 16 + 4, 13, 8); x.globalAlpha = 1; } } } });
    const N = 130, m = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ map: tex }), N), o = new THREE.Object3D(), haze = new THREE.Color('#e08a80'); for (let i = 0; i < N; i++) { const dist = 30 + (i / N) * 80, h = 18 + Math.random() * 40; o.position.set(-dist, h / 2 - 24, 3.6 + (Math.random() - .5) * dist * 2.6); o.scale.set(7 + Math.random() * 6, h, 6 + Math.random() * 7); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, new THREE.Color('#9fc4d6').lerp(haze, (i / N) * .8).multiplyScalar(.8 + (i / N) * 1.3)); } this.scene.add(m);
    [['KUROGANE', '#ff3f6e', -24, 7, -6], ['LOTUS 24H', '#3dffd0', -22, 3.2, 5], ['CHROM', '#ffd23f', -25, 9, 9], ['ORBITAL', '#38c8ff', -25, 1, 16], ['RAMEN', '#ff8a1f', -21, .4, -3]].forEach(([t, c, x, y, z]) => { const T = canvasTex(1024, 220, g => { g.font = font(170); g.textAlign = 'center'; g.fillStyle = c; g.fillText(t, 512, 170); }), s = new THREE.Mesh(new THREE.PlaneGeometry(7, 1.5), new THREE.MeshBasicMaterial({ map: T, transparent: true, color: new THREE.Color(1.8, 1.8, 1.8) })); s.position.set(x, y, z); s.rotation.y = Math.PI / 2; this.scene.add(s); });
    this.cars = new THREE.InstancedMesh(new THREE.BoxGeometry(.14, .1, .7), new THREE.MeshBasicMaterial({ color: '#fff' }), 26); for (let i = 0; i < 26; i++) this.cars.setColorAt(i, new THREE.Color(i % 2 ? '#ff5a4d' : '#d8f6ff').multiplyScalar(1.8)); this.cars.frustumCulled = false; this.scene.add(this.cars);
    const p = []; for (let i = 0; i < 700; i++) { const x = -.4 - Math.random() * 8, y = Math.random() * 8 - 2, z = Math.random() * 16 - 4; p.push(x, y, z, x, y + .22, z + .02); } const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); this.rain = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: '#9fdcf0', transparent: true, opacity: .3 })); this.rain.frustumCulled = false; this.scene.add(this.rain);
  }

  // ---------- Feste Einrichtung ----------
  makeFixtures() {
    const f = this.fix = new THREE.Group(); this.scene.add(f); const add = (g, m) => { const x = new THREE.Mesh(g, m); x.castShadow = x.receiveShadow = true; f.add(x); return x; }, metal = std({ color: '#38454b', metalness: .7, roughness: .4 }), wood = std({ color: '#5d6a6f', roughness: .55, metalness: .3 });
    add(mergeGeometries([box(1.6, .05, .75, 1.1, .78, .4), box(.05, .78, .7, .33, .39, .4), box(.05, .78, .7, 1.87, .39, .4), box(.5, .55, .6, 1.55, .3, .4)]), wood); add(mergeGeometries([box(1.06, .64, .05, 1.1, 1.24, .2), box(.08, .2, .08, 1.1, .88, .2), box(.6, .02, .2, 1.1, .815, .55)]), metal);
    this.scrC = document.createElement('canvas'); this.scrC.width = 640; this.scrC.height = 384; this.scrT = new THREE.CanvasTexture(this.scrC); this.scrT.colorSpace = THREE.SRGBColorSpace; const scr = new THREE.Mesh(new THREE.PlaneGeometry(1, .58), new THREE.MeshBasicMaterial({ map: this.scrT, color: new THREE.Color(1.15, 1.15, 1.15) })); scr.position.set(1.1, 1.24, .228); f.add(scr);
    add(mergeGeometries([box(1.05, .05, 2.3, .525, .875, 3.6), box(.06, .86, .06, .97, .43, 2.52), box(.06, .86, .06, .97, .43, 4.68), box(.06, .86, .06, .08, .43, 2.52), box(.06, .86, .06, .08, .43, 4.68), box(.9, .03, 2.1, .5, .3, 3.6)]), wood);
    const mat = canvasTex(256, 512, (x, w, h) => { x.fillStyle = '#1e3036'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(120,200,210,.25)'; for (let i = 0; i < w; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); } for (let i = 0; i < h; i += 32) { x.beginPath(); x.moveTo(0, i); x.lineTo(w, i); x.stroke(); } }); const mm = add(new THREE.PlaneGeometry(.45, 2.1).rotateX(-Math.PI / 2).translate(.76, .902, 3.6), std({ map: mat, roughness: .8 })); mm.castShadow = false;
    this.binM = BINS.map((b, i) => { const m = add(mergeGeometries([box(.4, .02, .5, b.x, .91, b.z), box(.4, .16, .015, b.x, .98, b.z - .25), box(.4, .16, .015, b.x, .98, b.z + .25), box(.015, .16, .5, b.x + .2, .98, b.z), box(.015, .24, .5, b.x - .2, 1.02, b.z)]), std({ color: '#222', roughness: .5 })); const l = new THREE.Mesh(new THREE.PlaneGeometry(.44, .13), new THREE.MeshBasicMaterial({ transparent: true })); l.position.set(b.x + .211, .985, b.z); l.rotation.y = Math.PI / 2; f.add(l); m.userData.label = l; return m; });
    const pad = canvasTex(512, 512, (x, s) => { x.fillStyle = '#20282b'; x.fillRect(0, 0, s, s); x.save(); x.beginPath(); x.rect(0, 0, s, s); x.rect(34, 34, s - 68, s - 68); x.clip('evenodd'); x.fillStyle = '#ffd23f'; for (let i = -s; i < s * 2; i += 64) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 32, 0); x.lineTo(i + 32 - s, s); x.lineTo(i - s, s); x.fill(); } x.restore(); x.fillStyle = '#ffd23f'; x.font = font(70); x.textAlign = 'center'; x.fillText('LIEFERUNG', s / 2, s - 60); }); const pm = add(new THREE.PlaneGeometry(1.2, 1.2).rotateX(-Math.PI / 2).translate(6, .006, .6), std({ map: pad, roughness: .6 })); pm.castShadow = false;
    this.panels = {};
  }
  syncPanels() {
    for (const [uid, t, L, c, label] of [['BRK', 'power', BREAKER, '#ff8a1f', 'STROM'], ['UPL', 'net', UPLINK, '#19e3ff', 'UPLINK']]) {
      const lv = this.g.s[uid === 'BRK' ? 'breaker' : 'uplink'], w = 28 * PX, h = 34 * PX, tex = em => canvasTex(w, h, x => { x.fillStyle = em ? '#000' : '#2c373c'; x.fillRect(0, 0, w, h); x.strokeStyle = c; x.lineWidth = 6; x.strokeRect(10, 10, w - 20, h - 20); x.fillStyle = c; x.font = font(76); x.textAlign = 'center'; x.fillText(label, w / 2, 100); x.font = font(48); x.fillText(uid === 'BRK' ? (L[lv].w / 1000).toLocaleString('de-DE') + ' kW' : L[lv].c.toLocaleString('de-DE') + ' TB/s', w / 2, h - 50);
        for (let i = 0; i < L[lv].sockets; i++) { const px = (14 - 11 + (i % 12) * 2) * PX, py = (74 - [66, 54, 60][Math.floor(i / 12)]) * PX; this.socket(x, px, py, t, em); } });
      this.panels[uid]?.removeFromParent(); const m = new THREE.Mesh(box(.7, .85, .012, PANEL[uid] * G, 57 * G, .006), [0, 1, 2, 3].map(() => this.devMat).concat([std({ map: tex(false), emissiveMap: tex(true), emissive: '#fff', emissiveIntensity: .9, roughness: .5, metalness: .4 }), this.devMat])); this.panels[uid] = m; this.fix.add(m);
    }
  }
  socket(x, px, py, type, em) { const c = CABLE[type].colors[0]; if (!em) { x.fillStyle = '#05080a'; type === 'net' ? x.fillRect(px - 19, py - 19, 38, 38) : (x.beginPath(), x.arc(px, py, 21, 0, 7), x.fill()); } x.strokeStyle = c; x.globalAlpha = em ? .55 : 1; x.lineWidth = 5; type === 'net' ? x.strokeRect(px - 19, py - 19, 38, 38) : (x.beginPath(), x.arc(px, py, 21, 0, 7), x.stroke()); x.globalAlpha = 1; }

  // ---------- Geräte ----------
  face(d) {
    const srv = isServer(d), p = srv ? d.parts : {}, key = d.item + '|' + (p.cpu || '') + (p.ram || '') + (p.gpu || ''); let f = this.faces.get(key); if (f) return f; const it = info(d.item), k = it.kind, W = 24 * PX, H = 10 * PX, X = u => (u + 12) * PX, Y = y => (10 - y) * PX;
    const acc = k === 'pdu' ? '#ff8a1f' : k === 'switch' ? '#19e3ff' : k === 'cooler' ? '#4d7cff' : ['#8fa3ad', '#38c8ff', '#ffe14d'][+d.item.slice(3) - 1];
    const tex = em => canvasTex(W, H, x => {
      if (em) { x.fillStyle = '#000'; x.fillRect(0, 0, W, H); } else { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#46545b'); g.addColorStop(.12, '#303b41'); g.addColorStop(1, '#222b30'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.strokeStyle = '#0c1113'; x.lineWidth = 8; x.strokeRect(0, 0, W, H); }
      x.fillStyle = acc; x.fillRect(X(-9.2), Y(9.4), srv ? 90 : 0, 8);
      if (srv) {
        x.font = font(34); x.fillText(it.name.split(' ')[1].toUpperCase(), X(-9.2), Y(7.5)); if (!em) { x.fillStyle = '#10171a'; for (let i = 0; i < 16; i++) x.fillRect(X(-4) + i * 22, Y(9), 12, 34); x.fillStyle = '#0a0f11'; x.fillRect(X(-9.2), Y(1.3), 18.4 * PX, 20); }
        ['cpu', 'ram', 'gpu'].forEach((t, i) => { const bx = X(-9.2 + i * 6.25), by = Y(6.9), bw = 5.9 * PX, bh = 5.1 * PX, q = p[t]; if (!em) { x.fillStyle = '#0b1012'; x.fillRect(bx, by, bw, bh); }
          if (!q) { x.setLineDash([12, 9]); x.strokeStyle = em ? '#2c3a40' : '#62757d'; x.lineWidth = 4; x.strokeRect(bx + 8, by + 8, bw - 16, bh - 16); x.setLineDash([]); if (!em) { x.fillStyle = '#7f949c'; x.font = font(40); x.textAlign = 'center'; x.fillText(t.toUpperCase(), bx + bw / 2, by + bh / 2 + 14); x.textAlign = 'left'; } return; }
          const c = TIER_COLORS[ITEMS[q].tier - 1]; x.save(); x.translate(bx, by); this.chip(x, t, c, bw, bh, em, ITEMS[q].tier); x.restore(); });
        this.socket(x, X(-11), Y(5), 'power', em); this.socket(x, X(11), Y(5), 'net', em);
      } else if (k === 'cooler') { this.socket(x, X(-11), Y(5), 'cool', em); for (let i = 0; i < 4; i++) { const cx = X(-6 + i * 4.6), cy = Y(5); if (!em) { x.fillStyle = '#0b1012'; x.beginPath(); x.arc(cx, cy, 66, 0, 7); x.fill(); } x.strokeStyle = acc; x.globalAlpha = em ? .6 : 1; x.lineWidth = 6; x.beginPath(); x.arc(cx, cy, 66, 0, 7); x.stroke(); for (let a = 0; a < 7; a++) { x.beginPath(); x.arc(cx + Math.cos(a * .9) * 32, cy + Math.sin(a * .9) * 32, 30, a * .9, a * .9 + 2); x.stroke(); } x.globalAlpha = 1; } }
      else { const s = k === 'pdu' ? 1 : -1, t = k === 'pdu' ? 'power' : 'net'; this.socket(x, X(-11 * s), Y(9), t, em); for (let i = 0; i < 8; i++) { this.socket(x, X((-9 + i * 2) * s), Y(8), t, em); if (!em) { x.fillStyle = '#8fa3ad'; x.font = font(22); x.textAlign = 'center'; x.fillText(i + 1, X((-9 + i * 2) * s), Y(6.6)); } } x.textAlign = 'center'; x.fillStyle = acc; x.font = font(56); x.fillText(it.name.toUpperCase(), W / 2, Y(2.4)); if (!em) { x.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 6; i++) x.fillRect(X(-9), Y(6) + i * 30, 18 * PX, 2); } }
    });
    const o = { map: tex(false), emissiveMap: tex(true), emissive: '#ffffff', roughness: .45, metalness: .45 }; f = [std({ ...o, emissiveIntensity: .12 }), std({ ...o, emissiveIntensity: 1.1 })]; this.faces.set(key, f); return f;
  }
  chip(x, t, c, w, h, em, tier) {
    const a = em ? .75 : 1; if (t === 'cpu') { const s = h * .74, ox = (w - s) / 2, oy = (h - s) / 2; if (!em) { x.fillStyle = '#c9a54a'; for (let i = 0; i < 9; i++) { x.fillRect(ox - 9, oy + 6 + i * s / 9, 9, 5); x.fillRect(ox + s, oy + 6 + i * s / 9, 9, 5); } x.fillStyle = '#c3cdd1'; x.fillRect(ox, oy, s, s); x.fillStyle = '#dfe7ea'; x.fillRect(ox + 10, oy + 10, s - 20, s - 20); } x.globalAlpha = a; x.fillStyle = c; x.fillRect(ox + 22, oy + 22, s - 44, s - 44); x.globalAlpha = 1; if (!em) { x.fillStyle = '#0b1012'; x.font = font(40); x.textAlign = 'center'; x.fillText('T' + tier, w / 2, h / 2 + 14); x.textAlign = 'left'; } }
    if (t === 'ram') for (let i = 0; i < 4; i++) { const px = 14 + i * (w - 24) / 4, pw = (w - 24) / 4 - 9; if (!em) { x.fillStyle = '#1f3d33'; x.fillRect(px, 14, pw, h - 28); x.fillStyle = '#0c1210'; for (let j = 0; j < 4; j++) x.fillRect(px + 5, 40 + j * 27, pw - 10, 19); } x.globalAlpha = a; x.fillStyle = c; x.fillRect(px, 14, pw, 16); x.globalAlpha = 1; }
    if (t === 'gpu') { if (!em) { x.fillStyle = '#39464c'; x.fillRect(8, 20, w - 16, h - 40); } x.strokeStyle = c; x.lineWidth = 6; x.globalAlpha = a; for (const q of [.29, .71]) { x.beginPath(); x.arc(w * q, h / 2, h * .25, 0, 7); x.stroke(); for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(w * q, h / 2); x.lineTo(w * q + Math.cos(i * 1.05) * h * .22, h / 2 + Math.sin(i * 1.05) * h * .22); x.lineWidth = 4; x.stroke(); } x.lineWidth = 6; } x.fillStyle = c; x.fillRect(8, h - 26, w - 16, 7); x.globalAlpha = 1; }
  }
  syncEnt(e) {
    this.ents.get(e.id)?.g.removeFromParent(); const g = new THREE.Group(), [x, z] = e.kind === 'tray' ? [e.cx * CELL + 12, e.cz * CELL + 12] : centerOf(e); g.position.set(x * G, 0, z * G); g.rotation.y = (e.kind === 'tray' ? 0 : e.rot) * Math.PI / 2; const rec = { g, e, devs: new Map() }, add = (ge, m, sh = true) => { const o = new THREE.Mesh(ge, m); o.castShadow = sh; o.receiveShadow = true; g.add(o); return o; };
    if (e.kind === 'tray') add(this.trayGeo, this.trayMat);
    else if (e.kind === 'rack') { add(this.rackGeo, this.rackMat); add(this.laneGeo, this.laneMat, false); rec.strip = add(this.stripGeo, new THREE.MeshBasicMaterial({ color: '#1c3a40' }), false);
      this.devGeo ||= box(.6, U * 2 * G - .008, .5, 0, U * G, .048); for (const d of e.devs) { const f = this.face(d), m = add(this.devGeo, [this.devMat, this.devMat, this.devMat, this.devMat, f[0], this.devMat], false); m.position.y = (RACK_BASE + d.slot * U) * G; rec.devs.set(d.id, { m, f, d, on: false }); } }
    else { const f = ['#4d7cff', '#38c8ff', '#8d6bff'][+e.item.slice(-1) - 1]; add(box(1.18, 1.36, .58, 0, .7, 0), std({ color: '#3b4a51', metalness: .6, roughness: .4 })); const tx = em => canvasTex(48 * 24, 56 * 24, x => { const s = 24, X = u => (u + 24) * s, Y = y => (56 - y) * s; x.fillStyle = em ? '#000' : '#2d393f'; x.fillRect(0, 0, 1152, 1344); x.fillStyle = f; x.font = font(80); x.textAlign = 'center'; x.fillText(info(e.item).name.toUpperCase(), 576, 150); for (const q of [-11, 11]) { if (!em) { x.fillStyle = '#0c1214'; x.beginPath(); x.arc(X(q), Y(18), 230, 0, 7); x.fill(); } x.strokeStyle = f; x.lineWidth = 10; x.globalAlpha = em ? .5 : 1; for (const r of [230, 160, 90]) { x.beginPath(); x.arc(X(q), Y(18), r, 0, 7); x.stroke(); } x.globalAlpha = 1; } x.save(); this.socket(x, X(-14), Y(40), 'power', em); for (let i = 0; i < 4; i++) this.socket(x, X(2 + i * 4), Y(40), 'cool', em); x.restore(); });
      const m = [std({ map: tx(false), emissiveMap: tx(true), emissive: '#fff', emissiveIntensity: .1, roughness: .5, metalness: .4 })]; m.push(m[0].clone()); m[1].emissiveIntensity = 1.2; rec.chil = { m: add(new THREE.PlaneGeometry(1.2, 1.4).translate(0, .7, .299), m[0], false), f: m, on: false }; }
    this.scene.add(g); this.ents.set(e.id, rec); this.shadows();
  }
  dropEnt(e) { this.ents.get(e.id)?.g.removeFromParent(); this.ents.delete(e.id); this.shadows(); }
  liveOf(c) { const u = c.b.split(':')[0], d = this.g.dev.get(+u)?.d; return !!(d ? d.on : this.g.ent.get(+u)?.on); }
  syncCables() {
    const live = new Set(); for (const c of this.g.s.cables) { live.add(c.id); if (this.cableM.has(c.id)) continue; const m = new THREE.Mesh(this.cableGeo(c.pts, CABLE[c.type].r, this.g.port.get(c.a)?.n, this.g.port.get(c.b)?.n), this.cableMat(c.type, c.color, false)); this.scene.add(m); this.cableM.set(c.id, m); m.userData.c = c; }
    for (const [id, m] of this.cableM) if (!live.has(id)) { m.removeFromParent(); m.geometry.dispose(); this.cableM.delete(id); } this.slow = 1;
  }
  labelBox(k, n) { return canvasTex(256, 256, x => { x.fillStyle = '#a27c52'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#c9a677'; x.fillRect(108, 0, 40, 256); x.fillStyle = '#f2f0e6'; x.fillRect(16, 84, 224, 104); x.fillStyle = '#14191b'; x.font = font(34); x.textAlign = 'center'; const w = info(k).name.split(' '); x.fillText(w[0].slice(0, 12), 128, 122); x.fillText((w.slice(1).join(' ') + (n > 1 ? ' ×' + n : '')).slice(0, 13), 128, 166); }); }
  syncBoxes() { for (const m of this.boxes.values()) { m.removeFromParent(); m.material.map.dispose(); } const old = new Set(this.boxes.keys()); this.boxes.clear(); this.boxGeo ||= new THREE.BoxGeometry(.32, .32, .32); this.g.s.boxes.forEach((b, i) => { const m = new THREE.Mesh(this.boxGeo, std({ map: this.labelBox(b.item, b.n), roughness: .85 })), p = boxPos(i); m.position.copy(p); m.userData.y = p.y; if (!old.has(b.id)) m.position.y = 2.8; m.castShadow = true; this.scene.add(m); this.boxes.set(b.id, m); }); this.shadows(); }
  itemMesh(k, bin) {
    const g = new THREE.Group(), add = (ge, c, em = 0) => { const m = new THREE.Mesh(ge, std({ color: c, roughness: .4, metalness: .5, emissive: c, emissiveIntensity: em })); m.castShadow = true; g.add(m); return m; }; if (!k) { if (bin >= 0) add(new THREE.OctahedronGeometry(.055).scale(1, .6, 1.2), SHARD[bin], .7); return g; }
    const it = info(k); if (it.part) { const c = TIER_COLORS[it.tier - 1]; if (it.part === 'cpu') { add(box(.12, .015, .12), '#2b6b4a'); add(box(.085, .02, .085, 0, .012, 0), '#d5dde0'); add(box(.05, .004, .05, 0, .024, 0), c, .9); } if (it.part === 'ram') { add(box(.05, .014, .21), '#2b6b4a'); add(box(.052, .02, .035, 0, .003, -.085), c, .8); for (let i = 0; i < 4; i++) add(box(.03, .01, .028, 0, .01, -.045 + i * .038), '#111'); } if (it.part === 'gpu') { add(box(.13, .035, .26), '#49575e'); for (const z of [-.065, .065]) { add(new THREE.CylinderGeometry(.048, .048, .01, 20).translate(0, .02, z), '#0c1012'); add(new THREE.TorusGeometry(.045, .005, 6, 24).rotateX(Math.PI / 2).translate(0, .026, z), c, .9); } } }
    else if (it.u) { const m = new THREE.Mesh(new THREE.BoxGeometry(.6, .24, .4), [0, 1, 2, 3].map(() => this.devMat).concat([this.face(isServer({ item: k }) ? { item: baseId(k), parts: Object.fromEntries(k.split('|').slice(1).map(p => [ITEMS[p].part, p])) } : { item: k })[1], this.devMat])); g.add(m); }
    else { const m = new THREE.Mesh(new THREE.BoxGeometry(.3, .3, .3), std({ map: this.labelBox(k, 1), roughness: .85 })); g.add(m); } return g;
  }
  syncSort() {
    const S = this.g.s.sort, live = new Set(); for (const it of S?.items || []) { live.add(it.id); if (this.sortM.has(it.id)) continue; let m; if (it.item) m = this.itemMesh(it.item); else if (S.kind === 'shards') m = this.itemMesh(null, it.bin); else { m = new THREE.Group(); const j = new THREE.Mesh(new THREE.DodecahedronGeometry(.05).scale(1.2, .5, 1), std({ color: '#6b5a4a', roughness: .9, metalness: .4 })); j.castShadow = true; m.add(j); } m.position.copy(sortPos(it)); m.position.y += .5 + Math.random() * .3; m.rotation.y = it.a; m.userData.it = it; this.scene.add(m); this.sortM.set(it.id, m); }
    for (const [id, m] of this.sortM) if (!live.has(id) && !m.userData.fly) { m.removeFromParent(); this.sortM.delete(id); }
    const names = S?.kind === 'shards' ? ['ROT', 'GELB', 'GRÜN', 'BLAU'] : ['CPU', 'RAM', 'GPU', 'SCHROTT'], col = S?.kind === 'shards' ? SHARD : PARTC; if (this.binKey !== names[0]) { this.binKey = names[0]; this.binM.forEach((m, i) => { m.material.color.set(col[i]).multiplyScalar(.45); const l = m.userData.label; l.material.map?.dispose(); l.material.map = canvasTex(352, 104, x => { x.fillStyle = '#0d1315'; x.fillRect(0, 0, 352, 104); x.fillStyle = col[i]; x.fillRect(0, 0, 352, 10); x.font = font(62); x.textAlign = 'center'; x.fillText(names[i], 176, 80); }); l.material.needsUpdate = true; }); }
  }
  flyTo(id, bin) { const m = this.sortM.get(id); if (m) m.userData.fly = { b: BINS[bin], t: 0, from: m.position.clone() }; }

  // ---------- Hilfsobjekte ----------
  makeHelpers() {
    const S = this.scene, inst = (g, m, n) => { const i = new THREE.InstancedMesh(g, m, n); i.count = 0; i.frustumCulled = false; i.setColorAt(0, new THREE.Color()); S.add(i); return i; }, B = o => new THREE.MeshBasicMaterial(o);
    this.led = inst(new THREE.BoxGeometry(.018, .018, .006), B({}), 700); this.bar = inst(box(1, .013, .004, .5), B({}), 700); this.rings = inst(new THREE.RingGeometry(.011, .017, 20), B({ transparent: true, opacity: .95, depthTest: false }), 1600);
    this.ghost = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), B({ transparent: true, opacity: .28, depthWrite: false })); this.ghostE = new THREE.LineSegments(new THREE.EdgesGeometry(this.ghost.geometry), new THREE.LineBasicMaterial({})); this.arrow = new THREE.Mesh(new THREE.ConeGeometry(.12, .3, 3).rotateX(Math.PI / 2), B({ color: '#ffe14d' })); this.ghost.visible = this.ghostE.visible = this.arrow.visible = false; S.add(this.ghost, this.ghostE, this.arrow);
    this.hl = new THREE.LineSegments(this.ghostE.geometry, new THREE.LineBasicMaterial({ color: '#ffe14d' })); this.hl.visible = false; S.add(this.hl); this.dot = new THREE.Mesh(new THREE.SphereGeometry(.009, 12, 8), B({ color: '#fff', depthTest: false })); this.dot.visible = false; S.add(this.dot);
    const n = this.pn = 400; this.pp = Array.from({ length: n }, () => ({ l: 0, p: V(0, -9, 0), v: V(0, 0, 0) })); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3).fill(-9), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); this.pts = new THREE.Points(g, new THREE.PointsMaterial({ size: .022, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); this.pts.frustumCulled = false; S.add(this.pts); this.pi = 0;
    this.hand = new THREE.Group(); this.hand.position.set(.34, -.27, -.62); this.hand.rotation.set(.35, -.5, 0); this.cam.add(this.hand);
  }
  burst(p, color, n = 14, sp = .9) { const c = new THREE.Color(color); for (let i = 0; i < n; i++) { const q = this.pp[this.pi], k = this.pi; this.pi = (this.pi + 1) % this.pn; q.l = q.L = .5 + Math.random() * .5; q.p.copy(p); q.v.set(Math.random() - .5, Math.random() - .1, Math.random() - .5).multiplyScalar(sp * 2); q.c = c; } }
  setHand(k) { if (this.handK === k) return; this.handK = k; this.hand.clear(); if (k && k !== 'hand') { const m = this.itemMesh(k); m.scale.setScalar(info(k).part ? 1 : .42); this.hand.add(m); } }
  setGhost(o) { const v = !!o; this.ghost.visible = this.ghostE.visible = v; this.arrow.visible = v && !!o.dir; if (!v) return; for (const m of [this.ghost, this.ghostE]) { m.position.copy(o.pos); m.scale.copy(o.size); m.material.color.set(o.ok ? '#3dff9e' : '#ff4d4d'); } if (o.dir) { this.arrow.position.copy(o.pos).add(V(o.dir[0] * .55, .12 - o.pos.y, o.dir[1] * .55)); this.arrow.rotation.y = Math.atan2(o.dir[0], o.dir[1]); } }
  setHL(o, c = '#ffe14d') { this.hl.visible = !!o; if (o) { this.hl.position.copy(o.pos); this.hl.scale.copy(o.size); this.hl.material.color.set(c); } }
  setPreview(pts, type, color) { const k = pts ? JSON.stringify(pts) + color : ''; if (k === this.pk) return; this.pk = k; if (this.prev) { this.prev.removeFromParent(); this.prev.geometry.dispose(); this.prev = null; } if (pts && pts.length > 1) { this.prev = new THREE.Mesh(this.cableGeo(pts, CABLE[type].r * 1.05), this.cableMat(type, 0, false, color)); this.scene.add(this.prev); } }
  setRings(list, hover) { const o = new THREE.Object3D(), c = new THREE.Color(); this.rings.count = Math.min(1600, list.length); list.slice(0, 1600).forEach((p, i) => { o.position.set(...p.g).multiplyScalar(G); o.lookAt(o.position.x + p.n[0], o.position.y, o.position.z + p.n[2]); o.scale.setScalar(p === hover ? 1.5 : 1); o.updateMatrix(); this.rings.setMatrixAt(i, o.matrix); this.rings.setColorAt(i, c.set(p === hover ? '#ffffff' : CABLE[p.type].colors[0]).multiplyScalar(1.4)); }); this.rings.instanceMatrix.needsUpdate = true; this.rings.instanceColor.needsUpdate = true; }

  syncAll() { for (const r of this.ents.values()) r.g.removeFromParent(); this.ents.clear(); for (const m of this.cableM.values()) m.removeFromParent(); this.cableM.clear(); this.buildRoom(); this.syncPanels(); this.g.s.ents.forEach(e => this.syncEnt(e)); this.syncCables(); this.syncBoxes(); this.syncSort(); }
  update(dt, t) {
    this.time.value = t; this.slow = (this.slow || 0) + dt; const o = new THREE.Object3D(), c = new THREE.Color();
    if (this.slow > .12) { this.slow = 0; let n = 0, b = 0;
      for (const r of this.ents.values()) { const e = r.e; if (r.chil && r.chil.on !== !!e.on) { r.chil.on = !!e.on; r.chil.m.material = r.chil.f[+r.chil.on]; } if (e.kind !== 'rack') continue; const dir = DIRS[e.rot], any = e.devs.some(d => isServer(d) && d.on), bad = e.devs.some(d => this.g.broken(d.id)); r.strip.material.color.set(bad ? (t % .8 < .4 ? '#ff3b4e' : '#3a0d14') : e.temp > 72 ? '#ff7a1f' : any ? '#19d3c5' : '#1c3a40');
        for (const q of r.devs.values()) { const d = q.d, on = !!d.on; if (q.on !== on) { q.on = on; q.m.material[4] = q.f[+on]; }
          const y = (RACK_BASE + d.slot * U) * G, put = (u, yy, out) => { o.position.set(r.g.position.x + dir.u[0] * u + dir.n[0] * out, y + yy, r.g.position.z + dir.u[1] * u + dir.n[1] * out); o.rotation.y = e.rot * Math.PI / 2; };
          if (n < 700) { const blink = t % .5 < .25; put(.215, .215, .3); o.scale.set(1, 1, 1); o.updateMatrix(); this.led.setMatrixAt(n, o.matrix); this.led.setColorAt(n++, c.set(d.fault || d.trip ? (blink ? '#ff2a3d' : '#300') : d.hack ? (blink ? '#ff3df0' : '#302') : on ? '#3dff9e' : d.pow ? '#ffb02e' : '#2a3135').multiplyScalar(1.6)); }
          if (isServer(d) && b < 700) { const cap = this.g.bufCap(d), f = cap ? Math.min(1, d.buf / cap) : 0; put(-.23, .026, .3015); o.scale.set(Math.max(.001, f * .46), 1, 1); o.updateMatrix(); this.bar.setMatrixAt(b, o.matrix); this.bar.setColorAt(b++, c.set(f > .98 ? '#ffe14d' : '#19e3ff').multiplyScalar(f > .98 ? 1.3 + .5 * Math.sin(t * 6) : 1.1)); } } }
      this.led.count = n; this.bar.count = b; for (const i of [this.led, this.bar]) { i.instanceMatrix.needsUpdate = true; i.instanceColor.needsUpdate = true; }
      for (const m of this.cableM.values()) m.material = this.cableMat(m.userData.c.type, m.userData.c.color, this.liveOf(m.userData.c));
    }
    for (const m of this.boxes.values()) if (m.position.y > m.userData.y) { m.userData.v = (m.userData.v || 0) + dt * 9; m.position.y -= m.userData.v * dt; if (m.position.y <= m.userData.y) { m.position.y = m.userData.y; this.shadows(); this.onLand?.(m.position); } }
    for (const [id, m] of this.sortM) { const f = m.userData.fly; if (f) { f.t += dt * 4.5; const k = Math.min(1, f.t); m.position.lerpVectors(f.from, V(f.b.x, .95, f.b.z), k); m.position.y += Math.sin(k * 3.14) * .18; m.rotation.y += dt * 12; if (k === 1) { m.removeFromParent(); this.sortM.delete(id); } } else if (id === this.heldSort) { const p = V(0, -.07, -.5).applyMatrix4(this.cam.matrixWorld); m.position.lerp(p, Math.min(1, dt * 22)); m.rotation.y += dt * 2; } else { const p = sortPos(m.userData.it); m.position.lerp(p, Math.min(1, dt * 12)); } }
    if (this.sortM.size) this.shadows();
    const pa = this.pts.geometry.attributes; this.pp.forEach((q, i) => { if (q.l <= 0) return; q.l -= dt; q.v.y -= dt * 2.2; q.p.addScaledVector(q.v, dt); if (q.l <= 0) q.p.y = -9; const f = Math.max(0, q.l / q.L); pa.position.setXYZ(i, q.p.x, q.p.y, q.p.z); pa.color.setXYZ(i, q.c.r * f * 2, q.c.g * f * 2, q.c.b * f * 2); }); pa.position.needsUpdate = pa.color.needsUpdate = true;
    for (let i = 0; i < 26; i++) { const lane = i % 5, s = lane % 2 ? 1 : -1, sp = 5 + lane * 1.7; o.position.set(-12 - lane * 5, 1 + lane * 1.8, ((i * 13.7 + t * sp) % 90 - 45) * s); o.rotation.set(0, 0, 0); o.scale.setScalar(1 + lane * .3); o.updateMatrix(); this.cars.setMatrixAt(i, o.matrix); } this.cars.instanceMatrix.needsUpdate = true; this.rain.position.y = -(t * 7 % 2.4); this.winL.intensity = 6 + Math.sin(t * .7) * 1.6 + (Math.sin(t * 9) > .985 ? -4 : 0);
    if ((this.scrTm = (this.scrTm || 0) - dt) <= 0) { this.scrTm = .5; const x = this.scrC.getContext('2d'), g = this.g; x.fillStyle = '#07171b'; x.fillRect(0, 0, 640, 384); x.fillStyle = '#ffe14d'; x.font = font(44); x.textAlign = 'left'; x.fillText('TERMINAL', 28, 62); x.fillStyle = '#c9f6ff'; x.font = font(84); x.fillText('₵ ' + Math.floor(g.s.credits).toLocaleString('de-DE'), 28, 170); x.font = font(36, 500); x.fillStyle = '#5fd8e8'; x.fillText(`Ordnung ${Math.round(g.order)} %`, 28, 232); x.fillText(`Offene Aufträge ${g.s.offers.length}`, 28, 282); x.fillStyle = '#ffe14d'; x.fillText('Klick oder TAB', 28, 346); this.scrT.needsUpdate = true; }
    this.comp.render(dt);
  }
}

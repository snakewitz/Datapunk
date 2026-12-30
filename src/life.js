// Was vor dem Fenster vorbeizieht: Schwebebahn, Hologramm-Wal und die Blitze beim Gewitter.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { HAZE, FEIN, GY, WY, R, paint, bx, cy } from './city.js';

const RX = -39.5, RY = -8.6, rr = (a, b) => a + (b - a) * Math.random();
const PV = `attribute vec3 color; attribute float aE; varying vec3 vC,vW,vN; varying float vE; void main(){ vC=color; vE=aE; vN=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
const PF = `uniform float uK; varying vec3 vC,vW,vN; varying float vE; ${HAZE}${FEIN} void main(){ vec3 n=normalize(vN),v=normalize(cameraPosition-vW); vec3 l=vec3(.05,.04,.11)+vec3(.9,.12,.55)*max(0.,dot(n,normalize(vec3(.6,-.3,-.6))))*.35+vec3(.1,.5,.9)*max(0.,dot(n,normalize(vec3(.5,.6,.6))))*.3+vec3(.6,.4,1.)*pow(1.-abs(dot(n,v)),4.)*.3; l=vE>0.?vC*vE:vC*l;
#ifdef FEST
  l*=fein(vW,n,vE);
#endif
  gl_FragColor=vec4(haze(l,vW)*uK,1.); }`;
// Wal: u läuft vom Maul (0) zur Schwanzflosse (1), aF ist der Ausschlag der Seitenflossen
const WAL_V = `attribute vec3 aU; uniform float uT; varying vec3 vN,vW,vU; void main(){ vec3 p=position; float u=aU.x; p.y+=sin(uT*1.05-u*3.6)*(.25+u*u*4.2)+aU.z*aU.z*.022*sin(uT*.9-1.); p.z+=0.; vU=aU; vN=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(p,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
const WAL_F = `uniform float uT,uK; varying vec3 vN,vW,vU; void main(){ vec3 v=normalize(cameraPosition-vW); float f=1.-abs(dot(normalize(vN),v)),rim=pow(f,2.2); vec2 g=vec2(vU.x*64.,vU.y*26.),w=fwidth(g); vec2 l=smoothstep(w*1.3,vec2(0.),abs(fract(g)-.5)); vec2 d=fract(g*2.)-.5; float dot2=smoothstep(.22,.08,length(d))*smoothstep(1.2,.5,max(w.x,w.y)*2.);
  float sc=exp(-pow((fract(vU.x-uT*.16)-.5)*9.,2.)),belly=smoothstep(.62,.74,vU.y)*smoothstep(.98,.86,vU.y); vec3 c=mix(mix(vec3(.10,.75,1.),vec3(.42,.30,1.),smoothstep(.0,.6,vU.x)),vec3(1.,.22,.75),smoothstep(.55,1.05,vU.x+.12*sin(uT*.5)));
  float ey=length((vec2(vU.x,vU.y)-vec2(.155,.60))*vec2(42.,11.)); float a=.09+rim*1.35+max(l.x,l.y)*.20+dot2*.28+sc*(.16+dot2*.9)+1.8*smoothstep(.42,.28,ey)*step(abs(vU.z),.01)+belly*.05*step(.5,fract(vU.y*90.)); a*=1.+.9*step(.01,abs(vU.z))+.5*step(.999,vU.x); a*=.86+.14*sin(vW.y*9.-uT*6.); a*=step(.02,fract(sin(floor(vW.y*3.)*7.1+floor(uT*9.))*43758.5)); gl_FragColor=vec4(c*a*uK*1.15,1.); }`;

export class Life {
  constructor(city) { this.c = city; this.near = 0; this.g = city.g; this.kT = { value: 1 }; this.kW = { value: 0 }; this.makeTrain(); this.makeWhale(); this.makeBolt(); this.nextT = 14; this.nextW = 45; }
  mesh(g, m, o = 0) { const q = new THREE.Mesh(g, m); q.frustumCulled = false; q.renderOrder = o; return q; }
  sm(v, f, k, o = {}) { return new THREE.ShaderMaterial({ uniforms: { ...this.c.u, uK: k }, vertexShader: v, fragmentShader: f, ...o }); }
  // Auslöser aus dem Testmenü
  whale() { this.wz = -62; this.wOn = 1; this.c.sound?.('whale'); } train() { this.tz = -150; this.td = 1; this.tOn = 1; this.c.sound?.('train'); }

  makeTrain() {
    const P = [bx(1.3, .8, 620, RX, RY, 5, '#4a4668'), bx(.1, .1, 620, RX + .68, RY - .3, 5, '#8a4bff', 1.5)]; for (let z = -290; z < 300; z += 26) P.push(cy(.6, .8, RY - WY, RX, (RY + WY) / 2 - .4, z, '#4a4668', 0, 10), bx(2.2, .5, 1.6, RX, RY - .6, z, '#5a5478'));
    // Rippen, Kabelwanne, Stromschiene und Wartungslampen am Träger, dazu Schellen und Schaltkästen an den Stützen
    for (let z = -110; z < 120; z += 3.25) P.push(bx(1.5, .86, .16, RX, RY, z, '#6a6490'), bx(.5, .06, .1, RX, RY - .62, z, '#5a5478')); for (let z = -110; z < 120; z += 13) P.push(bx(.34, .5, .9, RX + .82, RY + .02, z + 1.6, '#7a7494'), bx(.03, .1, .1, RX + 1, RY + .12, z + 1.4, '#3dff9e', 2.6), bx(.03, .1, .1, RX + 1, RY + .12, z + 1.75, '#ffb52e', 2.6), bx(.16, .12, .5, RX + .74, RY - .56, z + 6, '#3a3450'), bx(.12, .03, .42, RX + .74, RY - .63, z + 6, '#ffe0c0', 3)); P.push(...[.5, .62, .73].map((x, i) => cy(.05, .05, 240, 0, 0, 0, ['#6a3a5a', '#3a5a7a', '#5a5478'][i], 0, 6).rotateX(Math.PI / 2).translate(RX + x - .1, RY - .68, 5)), bx(.08, .12, 240, RX + .7, RY + .32, 5, '#a8a2c4'), bx(.08, .12, 240, RX - .7, RY + .32, 5, '#a8a2c4')); for (let z = -290; z < 300; z += 26) if (Math.abs(z) < 125) P.push(cy(.72, .74, .3, RX, RY - 2.4, z, '#7a7494', 0, 12), cy(.8, .82, .3, RX, RY - 7, z, '#7a7494', 0, 12), bx(.5, 1.1, .7, RX + .82, RY - 4.6, z, '#7a7494'), bx(.03, .5, .4, RX + 1.08, RY - 4.5, z, '#19d8ff', 1.3), cy(.05, .05, RY - WY - 2, RX + .74, (RY + WY) / 2, z + .4, '#6a3a5a', 0, 6), bx(.9, .06, .06, RX + .2, RY - 1, z - .7, '#ffd24a', 1.6));
    { const m = this.sm(PV, PF, this.kT, { side: THREE.DoubleSide, defines: { FEST: 1 } }); m.userData.cut = 1; this.g.add(this.mesh(mergeGeometries(P), m)); }
    const T = []; for (let c = 0; c < 6; c++) { const z = c * 17.6 - 44; T.push(bx(2.9, .9, 17, 0, 1.05, z, '#8a86b0'), bx(2.9, .55, 17, 0, 3.25, z, '#6a6690'), bx(2.4, .25, 16.4, 0, 3.62, z, '#4a4668'), bx(2.5, 1.4, 1.2, 0, 2.2, z + 8.8, '#2a2844'), bx(2.96, .09, 17, 0, .72, z, '#ff2f8d', 2.2), bx(2.5, 1.5, 16.6, 0, 2.25, z, '#ff9a52', .7));
      for (let i = 0; i < 11; i++) T.push(bx(2.94, 1.7, .22, 0, 2.2, z - 8.2 + i * 1.64, '#3a3658')); for (let i = 0; i < 7; i++) if (R() < .62) { const pz = z - 7.4 + i * 2.3 + R(), h = R() < .5 ? .35 : 0; T.push(bx(.06, .95 - h, .52, 1.3, 1.95 - h / 2, pz, '#1c1026'), paint(new THREE.SphereGeometry(.17, 10, 8).translate(1.3, 2.6 - h, pz), '#1c1026')); } T.push(bx(.04, .3, 3, 1.47, 3.25, z, '#19d8ff', 1.6)); }
    for (const s of [-1, 1]) T.push(paint(new THREE.SphereGeometry(1.45, 18, 12).scale(1, .95, 1.9).translate(0, 2.1, s * 52.6), '#6a6690'), bx(1.9, .12, .2, 0, 1.35, s * 55.1, s > 0 ? '#f0f4ff' : '#ff2030', 4));
    const g = mergeGeometries(T); this.tr = this.mesh(g, this.sm(PV, PF, this.kT, { side: THREE.DoubleSide })); this.tr.visible = false; this.g.add(this.tr);
  }
  makeWhale() {
    const TAB = [[0, .3], [.03, 1.9], [.09, 3.1], [.2, 4.1], [.32, 4.3], [.45, 3.6], [.58, 2.4], [.7, 1.45], [.82, .85], [.93, .5], [1, .35]], prof = u => { let i = 1; while (i < TAB.length - 1 && TAB[i][0] < u) i++; const [a, A] = TAB[i - 1], [b, B] = TAB[i], t = (u - a) / (b - a), s = t * t * (3 - 2 * t); return A + (B - A) * s; }, LEN = 42, NU = 90, NA = 48, p = [], q = [], id = [];
    // Rumpf: oben flacher Kopf, unten die volle Kehle
    for (let i = 0; i <= NU; i++) for (let j = 0; j <= NA; j++) { const u = i / NU, a = j / NA * Math.PI * 2, r = prof(u), top = Math.cos(a), y = r * top * (top > 0 ? .78 : 1) + Math.exp(-(((u - .72) * 16) ** 2)) * Math.max(0, top) ** 24 * 1.5 + (u < .3 ? (.3 - u) * 2.4 : 0) + u * .8; p.push(r * Math.sin(a) * (.92 - u * .35), y, (.5 - u) * LEN); q.push(u, (1 - top) / 2, 0); }
    for (let i = 0; i < NU; i++) for (let j = 0; j < NA; j++) { const a = i * (NA + 1) + j, b = a + NA + 1; id.push(a, b, a + 1, b, b + 1, a + 1); }
    // Flossen: Fläche zwischen Vorder- und Hinterkante, s läuft zur Spitze
    const fin = (n, f) => { const o = p.length / 3; for (let i = 0; i <= n; i++) for (let j = 0; j <= 8; j++) { const [x, y, z, u, fl] = f(i / n, j / 8); p.push(x, y, z); q.push(u, i / n * .6, fl); } for (let i = 0; i < n; i++) for (let j = 0; j < 8; j++) { const a = o + i * 9 + j, b = a + 9; id.push(a, b, a + 1, b, b + 1, a + 1); } };
    for (const s of [-1, 1]) { fin(20, (t, k) => { const w = 2.5 * Math.sqrt(1 - t ** 2.4) * (.75 + .25 * Math.sin(t * 9)) + .05; return [s * (3 + t * 7.5), -1.8 - t * 7 - Math.sin(k * Math.PI) * .2, 9.5 - t * t * 7.5 - (k - .3) * w, .27 + t * .1, s * t * 10]; }); fin(18, (t, k) => { const w = 3.4 * (1 - t) ** .75 * (1 - .35 * Math.exp(-t * 9)) + .08; return [s * t * 8.4, 1.1 + t * 3.4, -20 - t * 1.2 - t * t * 3.4 - (k - .35) * w, 1, 0]; }); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aU', new THREE.Float32BufferAttribute(q, 3)); g.setIndex(id); g.computeVertexNormals(); const A = { blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, side: THREE.DoubleSide };
    // Funkenschweif
    const n = 900, sp = [], ss = []; for (let i = 0; i < n; i++) { const z = 26 - Math.random() ** .8 * 78, r = 2 + Math.random() * 5.5, a = Math.random() * 6.283; sp.push(Math.cos(a) * r, Math.sin(a) * r * .8, z); ss.push(Math.random()); } const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); sg.setAttribute('aE', new THREE.Float32BufferAttribute(ss, 1));
    const SV = 'attribute float aE; uniform float uT; varying float vA; void main(){ vec3 p=position; p.x+=sin(uT*.4+aE*40.)*.8; p.y+=cos(uT*.33+aE*70.)*.8; vA=pow(.5+.5*sin(uT*(1.+aE*2.)+aE*90.),3.); vec4 q=viewMatrix*modelMatrix*vec4(p,1.); gl_Position=projectionMatrix*q; gl_PointSize=clamp((90.+aE*160.)/-q.z,1.5,7.); }', SF = 'uniform float uK; varying float vA; void main(){ float d=1.-length(gl_PointCoord-.5)*2.; if(d<0.) discard; gl_FragColor=vec4(mix(vec3(.2,.8,1.),vec3(1.,.4,.9),vA)*d*vA*uK*1.4,1.); }';
    const make = k => { const G = new THREE.Group(), s = new THREE.Points(sg, this.sm(SV, SF, k, A)); s.frustumCulled = false; G.add(this.mesh(g, this.sm(WAL_V, WAL_F, k, A), 3), s); G.visible = false; this.g.add(G); return G; }; this.w = make(this.kW); this.w.scale.setScalar(1.3);
  }
  makeBolt() { this.bolt = this.mesh(new THREE.BufferGeometry(), new THREE.ShaderMaterial({ uniforms: this.c.u, vertexShader: 'attribute float aE; varying float vA; void main(){ vA=aE; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }', fragmentShader: 'uniform float uFlash; varying float vA; void main(){ gl_FragColor=vec4(vec3(.75,.72,1.)*uFlash*5.*vA,1.); }', blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, side: THREE.DoubleSide }), 1); this.bolt.visible = false; this.g.add(this.bolt); this.c.bolt = () => this.strike(); }
  strike() {
    const p = [], e = [], go = (y, z, dz, w, a, n) => { for (let i = 0; i < n && y > GY; i++) { const y2 = y - rr(5, 11), z2 = z + dz + rr(-6, 6); p.push(-330, y, z - w, -330, y, z + w, -330, y2, z2 - w, -330, y, z + w, -330, y2, z2 + w, -330, y2, z2 - w); e.push(a, a, a, a, a, a); if (w > .5 && Math.random() < .22) go(y2, z2, rr(-7, 7), w * .5, a * .45, 9); y = y2; z = z2; } };
    go(rr(170, 220), rr(-130, 150), rr(-1.5, 1.5), 1, 1, 60); const g = this.bolt.geometry; g.dispose(); const q = this.bolt.geometry = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.setAttribute('aE', new THREE.Float32BufferAttribute(e, 1));
  }
  update(t, dt) {
    this.bolt.visible = this.c.u.uFlash.value > .005;
    if (!this.tOn && (this.nextT -= dt) <= 0) { this.nextT = rr(35, 70); this.td = Math.random() < .5 ? 1 : -1; this.tz = -330 * this.td; this.tOn = 1; this.quiet = 1; }
    if (this.tOn) { this.tz += this.td * 30 * dt; if (this.quiet && this.tz * this.td > -140) { this.quiet = 0; this.c.sound?.('train'); } if (this.tz * this.td > 330) this.tOn = 0; this.tr.position.set(RX, RY - .15, this.tz); this.tr.rotation.y = this.td > 0 ? 0 : Math.PI; this.tr.scale.x = this.td < 0 ? -1 : 1; } this.tr.visible = !!this.tOn;
    if (!this.wOn && (this.nextW -= dt) <= 0) { this.nextW = rr(150, 260); this.wz = -120; this.wOn = 1; this.wq = 1; }
    if (this.wOn) { this.wz += 4.4 * dt; if (this.wq && this.wz > -70) { this.wq = 0; this.c.sound?.('whale'); } if (this.wz > 125) this.wOn = 0; const z = this.wz, k = Math.min(1, Math.max(0, (z + 120) / 25)) * Math.min(1, Math.max(0, (125 - z) / 25)); this.kW.value = k; this.near = k * Math.exp(-(((z - 5) / 45) ** 2)); const y = 11 + Math.sin(t * .22) * 2.2, e = Math.exp(-(((z - 8) / 42) ** 2)), x = -84 + 34 * e, yaw = Math.atan(-34 * e * 2 * (z - 8) / 42 ** 2); this.w.position.set(x, y, z); this.w.rotation.set(-Math.cos(t * .22) * .07, yaw, -.34 + Math.sin(t * .3) * .1); } else this.near = 0; this.w.visible = !!this.wOn;
  }
}

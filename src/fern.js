// Leben in der Ferne: Verkehr zwischen den Hochhäusern, Kräne, Windräder, Antennen, Brücken, Aufzüge, Dampf, Luftschiffe und das Feuerwerk.
// Alles rechnet die Grafikkarte: eine Punktwolke für alle Lichter, ein InstancedMesh je Bauteil. Beim Umzug sucht ein Strahl die Lücken, durch die man wirklich hindurchsieht.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { GY, HAZE, paint, bx, cy, rod, V } from './city.js';
import { frei } from './detail.js';
import { patchCity } from './gfx.js';

let sd = 1; const R = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }, rr = (a, b) => a + (b - a) * R(), pick = a => a[Math.floor(R() * a.length)], { PI, abs, min, max, hypot, sin, cos } = Math;
const ADD = { blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }, G1 = '#8a84a4', G2 = '#5a5474', TINT = -1; // aE < 0: leuchtet in der Farbe des Einzelstücks
const WARM = '#ffd9a0', ROT = '#ff3a26', KALT = '#9fe6ff';

// ---------- Bauteile, Maße in Metern ----------
const ball = (r, x, y, z, c, e = 0) => paint(new THREE.SphereGeometry(r, 10, 7).translate(x, y, z), c, e);
const gitter = (h, w, c) => { const L = []; for (const a of [-w, w]) for (const b of [-w, w]) L.push(rod(V(a, 0, b), V(a, h, b), .13, c)); for (let y = 0, i = 0; y < h - 2; y += 3, i++) { const s = i % 2 ? 1 : -1; L.push(rod(V(-w * s, y, w), V(w * s, y + 3, w), .08, c), rod(V(w, y, -w * s), V(w, y + 3, w * s), .08, c)); } return L; };
const KIT = {
  mast: () => [cy(.12, .3, 18, 0, 9, 0, G1, 0, 6), ...[7, 10.5, 13.5].flatMap((y, i) => [bx(4.4 - i, .14, .14, 0, y, 0, G1), bx(.14, .14, 4.4 - i, 0, y + .6, 0, G1), bx(.5, 2, .3, (4.4 - i) / 2, y, 0, '#c8c0d8')]), cy(1, .2, .5, 0, 5, .8, '#c8c0d8', 0, 12)],
  kran: () => [...gitter(30, .8, '#d8a03a'), bx(2.6, 2.2, 2.2, 0, 31, 0, '#e8b84a'), bx(1.8, .9, .1, 0, 31.1, 1.15, '#ffe0a8', 1.3)],
  arm: () => { const L = [], c = '#e0a840'; for (const z of [-.5, .5]) L.push(rod(V(-9, 0, z), V(27, 0, z), .13, c)); L.push(rod(V(-9, 1.5, 0), V(25, 1.5, 0), .13, c)); for (let x = -9; x < 25; x += 2.4) L.push(rod(V(x, 0, .5), V(x + 1.2, 1.5, 0), .07, c), rod(V(x + 1.2, 1.5, 0), V(x + 2.4, 0, -.5), .07, c)); L.push(rod(V(0, 6, 0), V(20, 1.5, 0), .06, G1), rod(V(0, 6, 0), V(-8.6, 1.5, 0), .06, G1), rod(V(0, 0, 0), V(0, 6, 0), .2, c), bx(3, 2.4, 1.6, -8, -1.2, 0, G2), rod(V(18, 0, 0), V(18, -11, 0), .05, '#c8c0d8'), bx(2.4, .5, 1.2, 18, -11.2, 0, '#c86a4a'), bx(30, .1, .1, 8, -.18, 0, '#fff', TINT * 1.5)); return L; },
  turm: () => [cy(.3, .75, 24, 0, 12, 0, '#c8c0d8', 0, 10), bx(1.1, 1.2, 3, 0, 24.2, -.3, '#e0dcec'), bx(1.14, .14, 2, 0, 24.7, -.3, '#fff', TINT * 1.6)],
  rotor: () => [...[0, 1, 2].map(i => paint(new THREE.BoxGeometry(.8, 10.5, .14, 1, 4).translate(0, 5.6, 0).applyMatrix4(new THREE.Matrix4().makeRotationZ(i * PI * 2 / 3)), '#e8e4f4')), ...[0, 1, 2].map(i => paint(new THREE.BoxGeometry(.5, 1.1, .2).translate(0, 10.4, 0).applyMatrix4(new THREE.Matrix4().makeRotationZ(i * PI * 2 / 3)), '#fff', TINT * 1.5)), ball(.6, 0, 0, .1, '#e0dcec')],
  bruecke: () => [bx(1, 3, 4.4, 0, 0, 0, '#3a3450'), bx(1, 1.3, 4.5, 0, .1, 0, '#fff', TINT * .62), bx(1, .16, 4.7, 0, 1.6, 0, '#fff', TINT * 1.7), bx(1, .16, 4.7, 0, -1.6, 0, '#fff', TINT * 1.2), ...Array.from({ length: 11 }, (_, i) => bx(.012, 1.4, 4.6, -.46 + i * .092, .1, 0, '#1a1828'))],
  kuppel: () => [paint(new THREE.SphereGeometry(5, 18, 8, 0, 6.3, 0, PI / 2), '#fff', TINT * .36), ...[0, 1, 2, 3].map(i => paint(new THREE.TorusGeometry(5.05, .1, 4, 20, PI).rotateY(i * PI / 4), G1)), cy(5.3, 5.3, .5, 0, .2, 0, G2, 0, 20)],
  schiff: () => { const L = [paint(new THREE.SphereGeometry(1, 22, 14).scale(13, 3.4, 3.4), '#7a74a4')]; for (const s of [-1, 1]) L.push(bx(17, .3, .12, 0, .3, s * 3.36, '#fff', TINT * 1.9), bx(3.6, 3, .2, 11, 0, s * 1.6, G2)); L.push(bx(3.4, 5.6, .24, 11.4, 1.6, 0, G2), bx(7, 1.4, 1.9, -1, -3.7, 0, G2), bx(6.6, .5, 1.96, -1, -3.6, 0, '#ffd9a0', 1.6), ball(.3, -13, 0, 0, '#ff3a26', 3)); return L; },
};
// SPIN: aK.a ist die Drehgeschwindigkeit, y für Kranarme (hin und her), z für Rotoren
const BV = `attribute vec3 color; attribute float aE; attribute vec4 aK; uniform float uT; varying vec3 vC,vW,vN; varying float vE;
void main(){ vC=aE<0.?aK.rgb:color; vE=abs(aE); vec3 p=position,n=normal;
#ifdef SPIN
  float a=uT*aK.a; if(SPIN==1) a=sin(a)*1.9; float c=cos(a),s=sin(a); mat3 r=SPIN==1?mat3(c,0.,-s,0.,1.,0.,s,0.,c):mat3(c,s,0.,-s,c,0.,0.,0.,1.); p=r*p; n=r*n;
#endif
  vN=normalize(mat3(instanceMatrix)*n); vec4 w=instanceMatrix*vec4(p,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
const BF = `varying vec3 vC,vW,vN; varying float vE; ${HAZE}
void main(){ vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n; float low=exp(-max(0.,vW.y+20.)*.03); vec3 v=normalize(cameraPosition-vW);
  vec3 l=vec3(.07,.06,.15)+(uHz+uHh)*1.3+vec3(1.,.14,.5)*pow(max(0.,dot(n,normalize(vec3(-.6,-.2,-.7)))),1.3)*.34+vec3(.1,.6,.95)*max(0.,dot(n,normalize(vec3(.5,.2,.8))))*.34+vec3(1.,.5,.3)*max(0.,-n.y)*low*.6+vec3(.8,.85,1.5)*uFlash*.5+vec3(.4,.45,.9)*pow(1.-abs(dot(n,v)),4.)*.3;
  gl_FragColor=vec4(haze(vE>0.?vC*vE:vC*l,vW),1.); }`;
// Lichter. aB: Ziel, aS: Tempo, Versatz, Größe, Art (0 fährt, 1 Aufzug, 2 blinkt langsam, 3 Zimmer, 4 Schweißfunken)
const FERN = 'float klar(vec3 w){ float d=distance(w.xz,cameraPosition.xz); return exp(-pow(d*.0034*(1.+uFog*.8),1.7)); }';
const LV = `attribute vec3 aB,aC; attribute vec4 aS; uniform float uT,uPx,uFog; varying vec3 vC; ${FERN}
void main(){ vec3 p=position; float a=1.,k,s=aS.z;
  if(aS.w<.5){ k=fract(uT*aS.x+aS.y); p=mix(position,aB,k); p.y+=sin(k*19.+aS.y*7.)*.6; a=smoothstep(0.,.05,k)*smoothstep(1.,.95,k); }
  else if(aS.w<1.5){ k=abs(fract(uT*aS.x+aS.y)*2.-1.); p=mix(position,aB,smoothstep(.12,.88,k)); }
  else if(aS.w<2.5){ k=fract(uT*aS.x+aS.y); a=.10+smoothstep(0.,.12,k)*smoothstep(.5,.2,k); }
  else if(aS.w<3.5){ k=sin(uT*aS.x+aS.y*6.28)+.5*sin(uT*aS.x*2.7+aS.y*50.); a=smoothstep(-.1,.0,k); }
  else { k=sin(uT*.9+aS.y*40.); a=step(.35,k)*step(.4,fract(sin(floor(uT*24.)*12.9+aS.y*78.)*43758.5)); p.y-=fract(uT*2.3+aS.y*9.)*1.6*step(.5,fract(aS.y*7.)); }
  vec4 q=viewMatrix*vec4(p,1.); vC=aC*a*klar(p); gl_Position=projectionMatrix*q; gl_PointSize=a>.01?clamp(s*uPx/-q.z,1.8,11.):0.; }`;
const LF = 'varying vec3 vC; void main(){ float d=1.-length(gl_PointCoord-.5)*2.; if(d<0.) discard; gl_FragColor=vec4(vC*(d*d*1.1+smoothstep(.5,.9,d)*.9),1.); }';
const DV = `attribute vec4 aS; uniform float uT,uPx,uFog; varying float vA,vH; varying vec3 vW; ${FERN}
void main(){ float k=fract(uT*aS.x+aS.y); vec3 p=position+vec3(sin(aS.y*60.)*k*3.+k*k*4.,k*aS.w*15.,cos(aS.y*90.)*k*3.+k*k*7.); vec4 q=viewMatrix*vec4(p,1.); vW=p; vH=k; vA=smoothstep(0.,.12,k)*(1.-k)*(1.-k)*klar(p); gl_Position=projectionMatrix*q; gl_PointSize=clamp(aS.z*(.7+k*2.6)*uPx/-q.z,2.,120.); }`;
const DF = `varying float vA,vH; varying vec3 vW; ${HAZE}
void main(){ vec2 c=gl_PointCoord-.5; float d=1.-length(c)*2.; if(d<0.) discard; float n=vn(gl_PointCoord*3.5+vec2(vH*5.,uT*.2)); vec3 w=hazeCol(vW)*1.5+vec3(.16,.10,.20)+vec3(.30,.13,.10)*(1.-vH)*gl_PointCoord.y; gl_FragColor=vec4(w,smoothstep(0.,.8,d)*(.35+.8*n)*vA*.5); }`;
// Feuerwerk: steigt zwischen den Häusern auf, platzt weit weg und rieselt langsam. aS: Beginn, Art (< 0 Aufstieg, sonst Deckkraft), Dauer, Zufall
const RISE = 1.7, FV = `attribute vec3 aV,aC; attribute vec4 aS; uniform float uT,uPx,uFog; varying vec3 vC; ${FERN}
void main(){ float t=uT-aS.x,a=0.,s=1.; vec3 p=position; if(aS.y<0.){ float k=t/${RISE}; a=step(0.,k)*step(k,1.)*(.25+.75*k)*.6; p.y-=(1.-k)*(1.-k)*46.; p.z+=sin(k*9.+aS.w)*.25; s=.55; } else if(t>0.){ float k=t/aS.z; p+=aV*(1.-exp(-1.7*t))/1.7; p.y-=.95*t*t; a=min(1.,aS.y)*max(0.,1.-k); a*=a*(k>.6?.5+.5*sin(uT*26.+aS.w*50.):1.)*1.2; s=.6+.7*(1.-k); if(aS.y>1.5){ a=.22*exp(-t*3.2); s=30.; } }
  vec4 q=viewMatrix*vec4(p,1.); vC=aC*a*(.35+.65*klar(p)); gl_Position=projectionMatrix*q; gl_PointSize=a>.01?(s>9.?min(260.,s*uPx/-q.z):clamp(s*uPx*1.1/-q.z,1.6,9.)):0.; }`;
export const FARBEN = ['#ff5a86', '#ffd06a', '#5ad8ff', '#b98aff', '#6affc0', '#ff9a4a'];

export class Fern {
  constructor(city, k, M, W, H, D, rund, space) {
    sd = 7 + k.length * 1231 + k.charCodeAt(0) * 57; this.c = city; this.k = k; this.g = new THREE.Group(); this.fein = new THREE.Group(); this.g.add(this.fein); city.g.add(this.g); this.I = M.clone().invert(); this.M = M.clone(); this.D = D; this.rund = rund; this.space = space; this.L = []; this.S = []; this.X = {}; this.F = []; this.miniT = 25 + Math.random() * 50; this.y0 = k === 'wolken' ? 40 : GY + 2;
    this.fm = this.mat(FV, LF, ADD); if (space) { this.gap = Array.from({ length: 12 }, (_, i) => V(-rr(150, 190), rr(8, 34), D / 2 + (i - 5.5) * 13).applyMatrix4(M)); return; }
    const e = this.e = city.eye; this.B = [...city.sets[0].m.userData.L, ...city.sets[1].m.userData.L.map(q => (q.cyl = 1, q))]; this.luecken(); this.daecher(); this.bruecken(); this.verkehr(); this.fenster(); this.bauen(); this.B = null; this.e = e;
  }
  mat(v, f, o) { const m = this.c.sm(v, f, o); m.uniforms = { ...m.uniforms }; return m; }
  // Blickrichtung a und Steigung s, vom Fenster aus gesehen, wird zu einem Punkt der Stadt
  ray(a, s, d) { return V(-.3 - cos(a) * d, 1.7 + s * d, this.D / 2 + sin(a) * d).applyMatrix4(this.M); }
  sieht(p, self) { return (this.rund || p.clone().applyMatrix4(this.I).x < -1) && frei(this.B, this.e, p, self); }
  // Lücken: Punkte zwischen den Hochhäusern, die man vom Fenster aus sieht und neben denen ein Haus höher steht
  luecken() {
    const w = this.rund ? 1.1 : .72, T = this.B.map(q => { const p = V(q[0], q[1] + q[4] / 2, q[2]).applyMatrix4(this.I), d = hypot(p.x, p.z - this.D / 2); return p.x < 0 && d > 60 ? [Math.atan2(p.z - this.D / 2, -p.x), (p.y - 1.7) / d, d] : null; }).filter(Boolean), L = [];
    for (let i = 0; i < 420; i++) { const a = rr(-w, w), d = rr(125, 260), s = rr(.03, .3), p = this.ray(a, s, d); if (p.y < max(this.y0, GY + 30) || !this.sieht(p)) continue; const sky = this.sieht(this.ray(a, s, 480)); let l = 0, r = 0; for (const [b, h, q] of T) if (h > s - .015 && q < d + 90) { const x = b - a; if (x > .02 && x < .24) r = 1; if (x < -.02 && x > -.24) l = 1; } L.push([(l + r) * .7 + (sky ? 1.3 : 0) + .4 * R() - max(0, s - .24) * 6, p, a]); }
    L.sort((x, y) => y[0] - x[0]); const G = this.gap = []; for (const [, p, a] of L) { if (G.length >= 14) break; if (G.every(q => abs(q.a - a) > .055 || abs(q.y - p.y) > 24)) { p.a = a; G.push(p); } } if (G.length < 4) for (let i = 0; i < 6; i++) G.push(this.ray(rr(-.5, .5), rr(.18, .3), rr(170, 230)));
  }
  put(t, p, ry, s, c, w = 0, sx = 1) { (this.X[t] ||= []).push([p.x, p.y, p.z, ry, s, c, w, sx]); }
  licht(a, b, c, k, v, o, s, art) { const q = new THREE.Color(c).multiplyScalar(k); this.L.push([a, b, q, v, o, s, art]); }
  daecher() {
    const L = this.B.map(q => [hypot(q[0] - this.e.x, q[2] - this.e.z), q]).filter(([d, q]) => d > 95 && d < 420 && min(q[3], q[5]) > 7).sort((a, b) => a[0] - b[0]); let n = 0, kr = 0, wi = 0, da = 0, ku = 0; const top = [];
    for (const [d, q] of L) { const [x, y, z, w, h] = q, t = y + h / 2; if (t < this.y0 + 4 || n > 150 || L.some(([, b]) => b !== q && abs(b[1] - b[4] / 2 - t) < 1.5 && abs(b[0] - x) < 4 && abs(b[2] - z) < 4)) continue; const p = V(x, t, z); if (!this.sieht(V(x, t + 7, z), q)) continue; n++; top.push([d, q, p]); const a = R(), ry = R() * 6.3;
      if (a < .13 && kr < 8 && d > 120) { kr++; this.put('kran', p, 0, 1, WARM); this.put('arm', V(x, t + 32.5, z), ry, 1, pick([WARM, '#ffb056']), rr(.03, .07)); this.licht(V(x, t + 39, z), null, ROT, 2.6, .42, 0, 1.3, 2); if (R() < .7) for (let i = 0; i < 6; i++) this.licht(V(x + rr(-1, 1), t + rr(8, 12), z), null, '#fff0d0', 3, 0, i * .13 + kr, .8, 4); }
      else if (a < .27 && wi < 9) { wi++; const f = Math.atan2(this.e.x - x, this.e.z - z) + rr(-.5, .5), s = rr(.8, 1.25); this.put('turm', p, f, s, KALT); this.put('rotor', V(x + sin(f) * 1.6 * s, t + 24.2 * s, z + cos(f) * 1.6 * s), f, s, pick([ROT, KALT]), rr(.7, 1.3)); }
      else if (a < .37 && ku < 8 && min(w, q[5]) > 10) { ku++; this.put('kuppel', p, 0, min(w, q[5]) / 11, pick(['#3dff9e', '#ffb870', '#19d8ff'])); }
      else { this.put('mast', p, ry, rr(.55, 1.3), G1); this.licht(V(x, t + 17 * .9, z), null, ROT, 2.4, .36, 0, 1.2, 2); if (h > 60) for (const s of [-1, 1]) this.licht(V(x + s * w * .45, t + .6, z + s * q[5] * .45), null, ROT, 1.8, .36, .06, 1, 2); }
      if (da < 26 && R() < .3) { da++; const u = V(x + rr(-.3, .3) * w, t + 1, z + rr(-.3, .3) * q[5]), v = rr(.07, .12), H = rr(.8, 1.7), z0 = rr(1.8, 3.2); for (let i = 0; i < 8; i++) this.S.push([u, v, i / 8 + R() * .05, z0, H]); }
    }
    // Aufzüge fahren außen an den höchsten Häusern
    for (const [, q] of top.filter(([d, q]) => q[4] > 38 && d < 330).slice(0, 34)) { const [x, y, z, w, h, dp] = q, s = this.e.x > x ? 1 : -1, r = this.e.z > z ? 1 : -1, u = rr(-.35, .35), A = abs(this.e.x - x) > abs(this.e.z - z), a = A ? V(x + s * (w / 2 + .4), y + h * .47, z + u * dp) : V(x + u * w, y + h * .47, z + r * (dp / 2 + .4)), b = a.clone(); b.y = max(this.y0, y - h * .42); this.licht(a, b, pick([WARM, WARM, KALT]), 2.6, rr(.016, .034), R(), 1.5, 1); }
  }
  // Verglaste Brücken zwischen hohen Nachbarn
  bruecken() {
    const L = this.B.filter(q => { const d = hypot(q[0] - this.e.x, q[2] - this.e.z); return d > 100 && d < 330 && q[4] > 26 && min(q[3], q[5]) > 7; }), U = new Set(); let n = 0; for (let i = 0; i < L.length && n < 18; i++) for (let j = i + 1; j < L.length && n < 18; j++) { const a = L[i], b = L[j], dx = b[0] - a[0], dz = b[2] - a[2], X = abs(dx) > abs(dz), g = X ? abs(dx) - (a[3] + b[3]) / 2 : abs(dz) - (a[5] + b[5]) / 2; if (U.has(i) || U.has(j) || g < 6 || g > 24 || abs(X ? dz : dx) > 3.5) continue;
      const lo = max(a[1] - a[4] / 2, b[1] - b[4] / 2), hi = min(a[1] + a[4] / 2, b[1] + b[4] / 2), y = lo + (hi - lo) * rr(.55, .85); if (hi - lo < 20 || y < this.y0) continue; const s = X ? Math.sign(dx) : Math.sign(dz), m = X ? V(a[0] + s * (a[3] + g) / 2, y, (a[2] + b[2]) / 2) : V((a[0] + b[0]) / 2, y, a[2] + s * (a[5] + g) / 2); if (!this.sieht(m) || this.B.some(q => q !== a && q !== b && abs(q[0] - m.x) < q[3] / 2 + 2 && abs(q[2] - m.z) < q[5] / 2 + 2 && abs(q[1] - y) < q[4] / 2 + 2)) continue; n++; U.add(i); U.add(j); this.put('bruecke', m, X ? 0 : PI / 2, 1, pick(['#ffb870', '#ffd9a0', '#19d8ff', '#ff5aa0']), 0, g + 1); }
  }
  // Fliegender Verkehr: Ströme quer hinter den ersten Häusern und welche, die durch die Lücken in die Tiefe führen. Weiß kommt, rot geht
  verkehr() {
    const w = this.rund ? 1.2 : .85, bahn = (a, b, n, v, c, k) => { let o = R(); for (let i = 0; i < n; i++) { o += (R() < .24 ? rr(2, 5) : rr(.3, .8)) / n; this.licht(a, b, c, k * rr(.55, 1.15), v, o, rr(.7, 1.2), 0); } }; // kleine Pulks mit Lücken, wie echter Verkehr
    for (let i = 0; i < 8; i++) { const d = 130 + i * 28, s = rr(.0, .085), a = this.ray(-w, s, d / cos(w)), b = this.ray(w, s + rr(-.05, .05), d / cos(w)), l = a.distanceTo(b), n = Math.round(l / rr(9, 15)); a.y = max(a.y, this.y0 + 6); b.y = max(b.y, this.y0 + 6); bahn(a, b, n, rr(8, 14) / l, WARM, 1.7); a.y -= 3; b.y -= 3; bahn(b, a, n, rr(8, 14) / l, ROT, 1.6); }
    for (const p of this.gap.slice(0, 7)) { const f = p.clone().sub(this.e); f.y = 0; f.normalize(); const q = V(-f.z, 0, f.x), y = max(this.y0 + 5, p.y - rr(8, 20)), a = p.clone().addScaledVector(f, -25).setY(y), b = p.clone().addScaledVector(f, 230).addScaledVector(q, rr(-40, 40)).setY(y + rr(0, 14)), l = a.distanceTo(b); bahn(b, a, 24, rr(9, 14) / l, WARM, 2.1); bahn(a.clone().addScaledVector(q, 4), b.clone().addScaledVector(q, 4), 24, rr(9, 14) / l, ROT, 1.9); }
  }
  // Zimmer, in denen jemand nach Hause kommt oder schlafen geht
  fenster() { const L = this.B.filter(q => !q.cyl && q[4] > 18).map(q => [hypot(q[0] - this.e.x, q[2] - this.e.z), q]).filter(q => q[0] > 100 && q[0] < 330).map(q => q[1]); if (!L.length) return; for (let i = 0, n = 0; i < 700 && n < 240; i++) { const q = pick(L), [x, y, z, w, h, d] = q, X = abs(this.e.x - x) * d > abs(this.e.z - z) * w, sx = this.e.x > x ? 1 : -1, sz = this.e.z > z ? 1 : -1, p = X ? V(x + sx * (w / 2 + .3), y + rr(-.45, .47) * h, z + rr(-.44, .44) * d) : V(x + rr(-.44, .44) * w, y + rr(-.45, .47) * h, z + sz * (d / 2 + .3)); if (p.y < this.y0 || !this.sieht(p, q)) continue; n++; this.licht(p, null, pick([WARM, WARM, '#ffb056', KALT]), rr(.9, 1.7), rr(.04, .13), R(), rr(1, 1.5), 3); } }
  pts(m, at, n, o) { const g = new THREE.BufferGeometry(); for (const k in at) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(at[k]), at[k].length / n)); const p = new THREE.Points(g, m), u = this.c.u; p.frustumCulled = false; p.renderOrder = o; p.onBeforeRender = r => { const t = r.getRenderTarget(); u.uPx.value = t ? t.height : r.domElement.height; }; this.g.add(p); return p; }
  bauen() {
    const P = [], B = [], C = [], S = []; for (const [a, b, c, v, o, s, art] of this.L) { P.push(a.x, a.y, a.z); b ? B.push(b.x, b.y, b.z) : B.push(a.x, a.y, a.z); C.push(c.r, c.g, c.b); S.push(v, o, s, art); } this.zahl = { lichter: this.L.length, dampf: this.S.length, luecken: this.gap.length }; if (P.length) this.pts(this.mat(LV, LF, ADD), { position: P, aB: B, aC: C, aS: S }, this.L.length, 2);
    if (this.S.length) this.pts(this.mat(DV, DF, { transparent: true, depthWrite: false }), { position: this.S.flatMap(q => q[0].toArray()), aS: this.S.flatMap(q => q.slice(1)) }, this.S.length, 1.9);
    const ms = [0, 1, 2].map(s => this.mat(BV, BF, { side: THREE.DoubleSide, defines: s ? { SPIN: s } : {} })), set = (t, L) => { const m = this.c.inst(mergeGeometries(KIT[t]()), ms[t === 'arm' ? 1 : t === 'rotor' ? 2 : 0], L, (o, q) => { o.position.set(q[0], q[1], q[2]); o.rotation.y = q[3]; o.scale.set(q[4] * q[7], q[4], q[4]); }, { aK: q => [...new THREE.Color(q[5]).toArray(), q[6]] }); this.fein.add(m); this.zahl[t] = L.length; return m; };
    for (const t in this.X) set(t, this.X[t]); this.schiffe = [0, 1, 2].map(i => ({ d: 150 + i * 55, s: .13 + i * .035, v: (i % 2 ? -1 : 1) * rr(.0045, .007), o: rr(-.8, .8) })); this.sm = set('schiff', this.schiffe.map((q, i) => [0, -999, 0, 0, 1, ['#ff5aa0', '#19d8ff', '#ffd24a'][i], 0, 1])); this.X = this.L = this.S = null;
  }
  // Raketen: L = [Beginn ab jetzt, Lücke, Größe]. Liefert, wann und wo es platzt
  feuer(L) {
    const t0 = this.c.u.uT.value, P = [], W = [], S = [], C = [], c = new THREE.Color(), out = [], rnd = (a, b) => a + (b - a) * Math.random(), any = a => a[Math.floor(Math.random() * a.length)], N = 72, d = V(0, 0, 0), ax = V(0, 0, 0), T = 3.4; let end = 0;
    for (const [at, i, s] of L) { const g = this.gap[i % this.gap.length], o = [g.x + rnd(-7, 7), g.y + rnd(-5, 8), g.z + rnd(-7, 7)], art = any([0, 0, 1, 2, 3]), a = art === 2 ? '#ffc070' : any(FARBEN), b = any(FARBEN), v0 = rnd(21, 32) * s, t = t0 + at; out.push([at + RISE, a, Math.hypot(g.x - this.c.eye?.x || 170, g.z - this.c.eye?.z || 0)]); end = Math.max(end, t + RISE + T * 1.5); ax.set(rnd(-1, 1), rnd(.2, 1), rnd(-1, 1)).normalize();
      for (let j = 0; j < N; j++) { do d.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)); while (d.lengthSq() > 1 || d.lengthSq() < .01); if (art === 3) d.addScaledVector(ax, -d.dot(ax)); d.normalize(); const v = v0 * (art === 1 && j % 3 === 0 ? .45 : art === 2 ? rnd(.5, .85) : rnd(.88, 1)); c.set(art === 1 && j % 3 === 0 ? b : a).multiplyScalar(1.7); for (let q = 0; q < 4; q++) { P.push(...o); W.push(d.x * v, d.y * v, d.z * v); S.push(t + RISE + q * .055, 1 - q * .2, T * (art === 2 ? 1.4 : rnd(.8, 1.05)), Math.random()); C.push(c.r, c.g, c.b); } }
      c.set(a); P.push(...o); W.push(0, 0, 0); S.push(t + RISE, 2, T, 0); C.push(c.r, c.g, c.b);
      c.set('#ffcf90'); for (let j = 0; j < 7; j++) { P.push(...o); W.push(0, 0, 0); S.push(t + j * .035, -1, .8, at); C.push(c.r, c.g, c.b); } }
    const p = this.pts(this.fm, { position: P, aV: W, aS: S, aC: C }, P.length / 3, 2.1); this.F.push([end, p]); patchCity(this.c, this.g, false); return out;
  }
  ruhe() { for (const [, p] of this.F) { p.removeFromParent(); p.geometry.dispose(); } this.F = []; }
  update(t, dt) {
    if (this.F.length) this.F = this.F.filter(([e, p]) => t < e || (p.removeFromParent(), p.geometry.dispose(), false)); if (this.space) return;
    // Ab und zu feiert weit hinten jemand, ganz ohne Ton
    if ((this.miniT -= dt) < 0) { this.miniT = 50 + Math.random() * 80; const i = Math.floor(Math.random() * 14); if (!this.F.length) this.feuer([[0, i, .5], [1.6 + Math.random(), i, .42]]); }
    const o = this.tmp ||= new THREE.Object3D(); this.schiffe.forEach((q, i) => { const w = this.rund ? 1.4 : 1, a = ((q.o + q.v * t + w) % (2 * w) + 2 * w) % (2 * w) - w, p = this.ray(a, q.s, q.d); o.position.copy(p).setY(p.y + sin(t * .3 + i) * 1.2); const r = this.ray(a - Math.sign(q.v) * .01, q.s, q.d).sub(p); o.rotation.y = Math.atan2(-r.z, r.x); o.scale.setScalar(max(.01, min(1, (w - abs(a)) * 9))); o.updateMatrix(); this.sm.setMatrixAt(i, o.matrix); }); this.sm.instanceMatrix.needsUpdate = true;
  }
  dispose() { this.ruhe(); this.g.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); o.dispose?.(); }); this.fm.dispose(); this.g.removeFromParent(); }
}

// Die nahe Umgebung jedes Ortes: nur ein ruhiger Vordergrund. Die Hauptrolle spielt überall die Stadt selbst, deshalb steht jeder Ort mitten darin.
// Raumkoordinaten: das Fenster steht bei x = 0 und schaut nach -x. Kanalmarkt und Stellwerk rechnen in Stadtkoordinaten.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Near, swag, at, ball, PK, CY, AM, VI, TQ } from './street.js';
import { GY, WY, HAZE, paint, bx, cy, rod, V, palm } from './city.js';

const pickOf = (a, i) => a[((i % a.length) + a.length) % a.length], sum = L => mergeGeometries(L);
const tor = (r, w, c, e, f = g => g, a = 6.3) => paint(f(new THREE.TorusGeometry(r, w, 6, 40, a)), c, e), flat = g => g.rotateX(Math.PI / 2);
// Kabel zwischen zwei Punkten, auf Wunsch mit Lampions
function line(N, a, b, h, n = 18, bulbs = 0, cols = ['#ff5a7a', '#ffb870', '#ff7ab0'], r = .11) { const p = swag(a, b, h, n); for (let i = 1; i < p.length; i++) { N.push(rod(p[i - 1], p[i], .014, '#2a2440')); if (bulbs && i % bulbs === 0) N.push(ball(r, p[i].x, p[i].y - r * 1.4, p[i].z, pickOf(cols, i / bulbs | 0), 1.8, 1.3), cy(r * .45, r * .45, r * .3, p[i].x, p[i].y - r * .1, p[i].z, '#3a2030')); } }
// Kahn mit Plane, Laterne und Lichtleiste
export function boat(c, l = 5) {
  const h = new THREE.BoxGeometry(1.7, .75, l, 4, 1, 14), p = h.attributes.position; for (let i = 0; i < p.count; i++) { const u = Math.abs(p.getZ(i)) / l * 2, k = Math.sqrt(Math.max(.02, 1 - u ** 3)) * (p.getY(i) < 0 ? .7 : 1); p.setX(i, p.getX(i) * k); p.setY(i, p.getY(i) + u ** 3 * .45); } h.computeVertexNormals();
  const G = [paint(h, '#4a2f4a'), bx(1.3, .04, l * .72, 0, .3, 0, '#8a6048'), bx(.04, .05, l * .7, .8, .33, 0, c, 2), bx(.04, .05, l * .7, -.8, .33, 0, c, 2), paint(new THREE.CylinderGeometry(.82, .82, l * .36, 16, 1, true, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI / 2).translate(0, .42, -.2), '#7a3a5a'), rod(V(0, .35, l * .42), V(0, 1.7, l * .46), .03, '#8a7a9a'), ball(.16, 0, 1.55, l * .46 - .12, '#ffb870', 2.4, 1.25), bx(.5, .3, .4, .2, .48, l * .24, '#8a5a3a')]; return G;
}

// Sims unter dem Fenster mit Lichtkante und Geländer
function ledge(N, D, c, o = {}) {
  const w = o.w || 1.5, y = o.y ?? -.55, m = D / 2, L = D + (o.over ?? 6), M = o.metal || '#6a6484'; N.push(bx(w, .22, L, -.1 - w / 2, y, m, o.c || '#4a4460'), bx(w + .1, .05, L, -.1 - w / 2, y + .13, m, o.top || '#6a5a78'), bx(.05, .05, L, -.14 - w, y - .02, m, c, 2)); if (o.rail === 0) return;
  for (let z = m - L / 2 + .3; z < m + L / 2; z += 1.5) N.push(cy(.022, .022, .62, -w, y + .44, z, M, 0, 8)); N.push(rod(V(-w, y + .76, m - L / 2), V(-w, y + .76, m + L / 2), .03, '#b8b0d0'), rod(V(-w, y + .46, m - L / 2), V(-w, y + .46, m + L / 2), .013, M));
}
// Schlanke Uferlaterne
const lamp = (x, y, z, h, c) => [cy(.022, .034, h, x, y + h / 2, z, '#4a4668', 0, 10), cy(.07, .1, .16, x, y + .08, z, '#3a3654', 0, 12), rod(V(x, y + h, z), V(x - .55, y + h + .12, z), .03, '#4a4668'), bx(.5, .05, .16, x - .5, y + h + .1, z, '#3a3654'), bx(.42, .02, .12, x - .5, y + h + .065, z, c, 3)];
// Papierlicht, das auf dem Wasser treibt
const paper = () => sum([cy(.13, .16, .22, 0, .16, 0, '#ffa050', 1.5, 8), cy(.22, .2, .04, 0, .03, 0, '#7a3a4a', 0, 8)]);

// ---------- 1: Kellergewölbe am Kanal, das Wasser steht dicht unter dem Fenster ----------
function kanal(n, D, M) {
  const N = n.N, w = WY - M.elements[13], m = D / 2; N.push(bx(.5, -w, D + 30, -.34, w / 2 - .4, m, '#5a4c5c')); ledge(N, D, PK, { over: 24, rail: 0, c: '#4a3c4c', top: '#43384c' }); for (let z = -9; z < D + 10; z += 6.1) N.push(...lamp(-1.35, -.45, z, 3.1, '#ffd9a0'));
  for (let z = -9; z < D + 4; z += 6.1) line(N, V(-1.9, 2.72, z), V(-1.9, 2.72, z + 6.1), .55, 24, 2, ['#ffb870', '#ffd9a0', '#ff9ac8'], .055);
  n.fleet(Array.from({ length: 36 }, () => { const x = -4 - Math.random() ** 1.4 * 34; return [x, w, 64, x + 3, w, -74, .35 + Math.random() * .4, .8 + Math.random() * .7]; }), paper());
  n.steam([[-10, w, 2, 5, '#4a6aff', .035, .05], [-22, w, D + 12, 7, '#ff4aa0', .03, .04], [-20, w, -12, 7, '#19c8ff', .03, .045]]);
}
// ---------- 2: Netzcafé am Ufer, vor uns Schwebebahn, Hängebrücke und Hochhäuser ----------
function ufer(n, D) {
  const N = n.N, m = D / 2; N.push(bx(5.4, .3, D + 9, -2.8, -4.4, m, '#4a4060'), bx(.06, .06, D + 9, -5.52, -4.2, m, CY, 2)); for (let z = -4; z < D + 5; z += 1.5) N.push(cy(.022, .022, .9, -5.4, -3.8, z, '#6a6484', 0, 8)); N.push(rod(V(-5.4, -3.35, -4.4), V(-5.4, -3.35, D + 4.4), .03, '#b8b0d0'));
  for (const [z, h, s] of [[-1.9, 5.6, 1], [D + 2.4, 6.3, 1.1]]) N.push(cy(.6, .46, .7, -4.4, -3.9, z, '#5a5074', 0, 18), tor(.6, .03, AM, 1.8, g => flat(g).translate(-4.4, -3.56, z)), ...palm(-4.4, -4, z, h, s)); ledge(N, D, PK);
  line(N, V(-1.2, 3.5, -3.4), V(-5.2, 2.7, D + 3.2), 1, 40, 2, ['#ffb870', '#ffd9a0', '#ff9ac8'], .08);
}
// ---------- 3: Glashaus auf dem Dach, unten liegen die Boote vom Nachtmarkt (Stadtkoordinaten) ----------
function markt(n, D, M) {
  const N = n.N, K = []; ledge(K, D, AM, { w: 1.9 }); for (const z of [-2.6, D + 2.6]) K.push(...palm(-1.5, -.5, z, 3.4, .72)); for (const g of K) N.push(g.applyMatrix4(M));
  const C = [PK, AM, CY, '#ff7a4a', TQ, '#ffd24a'], W = WY + .22; let i = 0; for (const [x, z0] of [[-47.5, -76], [-54.5, -72], [-61.5, -68]]) for (let z = z0; z < -4; z += 7.4, i++) { const c = pickOf(C, i * 5 + 1), G = boat(c, 5.6);
    // Garküche an Bord: gestreiftes Dach, von unten warm beleuchtet, Töpfe und Kisten
    for (const a of [-.95, .95]) for (const b of [-1.7, 1.1]) G.push(cy(.035, .035, 2, a, 1.3, b, '#6a5a78', 0, 6)); for (let k = 0; k < 8; k++) for (const s of [-1, 1]) G.push(paint(new THREE.PlaneGeometry(1.25, .4).rotateX(-Math.PI / 2).rotateZ(s * -.34).translate(s * .58, 2.42, -1.75 + k * .4), k % 2 ? c : '#fff0e4', .42)); G.push(bx(2.1, .03, 3, 0, 2.12, -.3, '#ffcf90', 1.2), bx(1.3, .5, 1.7, 0, .56, -.9, '#6a3a4a'), bx(1.32, .04, 1.72, 0, .83, -.9, '#ffc890', .9)); for (let k = 0; k < 4; k++) G.push(ball(.16, k % 2 ? 1.05 : -1.05, 2, k < 2 ? -1.8 : 1.2, pickOf(['#ff5a5a', '#ffb060'], k), 2.2, 1.25));
    const q = n.part(at(G, 0, 0, 0, 0), x, W, z), f = i * 1.7, h = .06 * Math.sin(i * 9); q.rotation.y = h; n.tick(t => { const y = Math.sin(t * .8 + f) * .045; q.position.y = W + y; q.rotation.z = Math.sin(t * .6 + f) * .03; }); }
  // Von deiner Abwärme geheizt: glühende Heizstäbe unter dem Dach und ein Mast voller Papierlaternen. Die vordersten Boote kommen zuerst dran
  const O = []; for (const [x, z0] of [[-47.5, -76], [-54.5, -72], [-61.5, -68]]) for (let z = z0; z < -4; z += 7.4) O.push([x, z]); O.sort((a, b) => Math.hypot(a[0] + 42, a[1] + 92) - Math.hypot(b[0] + 42, b[1] + 92)); n.heiz = O.slice(0, 10).map(([x, z], k) => { const G = [cy(.05, .06, 3.1, .95, 3.2, 1.9, '#6a5a78', 0, 6), bx(1.2, .05, .05, .5, 4.7, 1.9, '#6a5a78')]; for (let i = 0; i < 3; i++) G.push(cy(.035, .035, 1.5, -.5 + i * .5, 2.02, -.4, '#ff6a2a', 4.5, 6)); for (let i = 0; i < 4; i++) G.push(ball(.2, .1, 4.42 - i * .44, 1.9, i % 2 ? '#ffb040' : '#ff7a3a', 2.6, 1.15), ball(.2, .8, 4.42 - i * .44, 1.9, i % 2 ? '#ff7a3a' : '#ffb040', 2.6, 1.15)); const m = n.part(at(G, 0, 0, 0, 0), x, W, z), f = k * 2.1; n.tick(t => { m.rotation.z = Math.sin(t * .7 + f) * .025; m.position.y = W + Math.sin(t * .8 + f) * .04; }); return m; });
  // Freiluftkino an der Hauswand gegenüber: Hier läuft jeder fertige Film, sonst Werbung
  { const X = -17.4, Y = 10.6, Z = -12.1, w = 10.4, h = 5.2, L = [], m = V(X, Y, Z).applyMatrix4(M); L.push(bx(w + .7, h + .7, .5, X, Y, Z - .32, '#1c1830'), bx(w + .9, .16, .2, X, Y + h / 2 + .42, Z, '#3a3458'), bx(w + .9, .16, .2, X, Y - h / 2 - .42, Z, '#3a3458'), bx(w, .05, .06, X, Y - h / 2 - .55, Z + .06, '#ffb060', 1.5)); for (const s of [-1, 1]) L.push(bx(.16, h + 1, .2, X + s * (w / 2 + .42), Y, Z, '#3a3458'), rod(V(X + s * 4, Y + h / 2 + .4, Z), V(X + s * 4, Y + h / 2 + 1.7, Z - .9), .06, '#4a4468')); for (let i = 0; i < 5; i++) L.push(rod(V(X - 4.6 + i * 2.3, Y + h / 2 + .5, Z), V(X - 4.6 + i * 2.3, Y + h / 2 + .9, Z + 1), .03, '#4a4468'), bx(.34, .1, .2, X - 4.6 + i * 2.3, Y + h / 2 + .88, Z + 1.05, '#ffe0b0', 1.6)); for (const g of L) N.push(g.applyMatrix4(M)); n.g.add(n.c.screens([[m.x, m.y, m.z, w, h, [0, .25, .25, .125], -.37, 0, 1.15, Math.atan2(M.elements[8], M.elements[10])]])); }
  // Lichterketten zwischen den Pfählen
  for (let z = -79, k = 0; z < -2; z += 9.6, k++) { for (const x of [-44, -51, -58, -65]) N.push(cy(.08, .1, 8.4, x, WY + 2.6, z, '#5a4a60', 0, 8), ball(.12, x, WY + 6.9, z, '#ffd9a0', 2.4)); for (const [a, b] of [[-44, -51], [-51, -58], [-58, -65]]) line(N, V(a, WY + 6.7, z), V(b, WY + 6.7, z), .8, 14, 2, undefined, .17); if (k % 2) line(N, V(-51, WY + 6.7, z), V(-58, WY + 6.7, z + 9.6), 1, 18, 2, ['#8ad8ff', '#ff9ac8', '#ffc070'], .15); }
  n.fleet(Array.from({ length: 90 }, () => { const x = -41 - Math.random() * 36; return [x, WY, 60, x, WY, -130, .3 + Math.random() * .4, 1 + Math.random() * .8]; }), paper()); n.steam(Array.from({ length: 12 }, (_, i) => [-47.5 - i % 3 * 7, WY + 3, -74 + i * 5.6, 1.3, pickOf(['#ffb890', '#ff9ac0', '#ffd8b0'], i), .16, .2 + i % 3 * .05]));
}
// ---------- 4: Altes Stellwerk direkt an der Schwebebahn (Stadtkoordinaten) ----------
function gleis(n) {
  const N = n.N; // Signalbrücken und Fahrdraht, die Lampen melden den nächsten Zug
  for (const z of [-24, 24]) { N.push(cy(.13, .17, 21, -36.4, -10.8, z, '#7a749a', 0, 8), bx(9.6, .22, .22, -41, -.4, z, '#7a749a'), bx(9.6, .22, .22, -41, .4, z, '#7a749a')); for (let i = 0; i < 8; i++) N.push(rod(V(-36.6 - i * 1.2, -.4, z), V(-37.2 - i * 1.2, .4, z), .035, '#7a749a')); N.push(bx(.5, 1.5, .3, -39.5, -1.3, z, '#15111f'), bx(.5, 1.5, .3, -41.4, -1.3, z, '#15111f'), rod(V(-39.5, -.4, z), V(-39.5, -3.3, z), .04, '#8a7a5a'), cy(.09, .09, .3, -39.5, -3.1, z, '#d8c8b0', 0, 8)); } for (let z = -96; z < 100; z += 16) line(N, V(-39.5, -3.3, z), V(-39.5, -3.3, z + 16), .12, 6);
  const lampAt = (dy, c) => [-24, 24].flatMap(z => [-39.5, -41.4].flatMap(X => [-1, 1].map(s => ball(.15, X, -1.3 + dy, z + s * .17, c, 4)))), red = n.part(lampAt(.42, '#ff2030')), green = n.part(lampAt(-.42, '#3dff9e')); n.tick(() => { const L = n.c.life, on = L?.tOn || L?.nextT < 5; green.visible = !!on; red.visible = !on; });
}
// ---------- 5 bis 7: Tower, Hotel in der Turmbrücke, Sendeturm ----------
function turm(n, D) { ledge(n.N, D, AM, { w: 1.2 }); n.steam([[-9, -5, D / 2, 5, '#7a6aff', .05, .05], [-16, -14, D + 6, 9, '#ff6ab0', .045, .04], [-24, -18, -10, 12, '#3a9aff', .04, .035]]); }
function hotel(n, D) { ledge(n.N, D, CY, { w: 1.1, over: 1.4 }); n.steam([[-16, -14, 2, 9, '#ff5ab0', .05, .04], [-20, -16, D, 9, '#3aa8ff', .05, .035]]); }
function sender(n, D) {
  const N = n.N, F = '#6a6484'; ledge(N, D, '#ff2a4a', { w: 2, over: 8 }); for (const [z, h] of [[-3, 7], [D + 3, 8.4]]) { N.push(cy(.05, .1, h, -1.7, h / 2 - .5, z, F, 0, 8)); for (let i = 0; i < 5; i++) N.push(bx(.05, .05, 1.5 - i * .2, -1.7, h * (.45 + i * .1), z, F)); }
  const blink = n.part([ball(.13, -1.7, 6.6, -3, '#ff1a30', 5), ball(.13, -1.7, 8, D + 3, '#ff1a30', 5)]); n.tick(t => { blink.visible = t * .7 % 1 < .5; }); n.steam(Array.from({ length: 7 }, (_, i) => [-14 - i * 4, -16 - i * 2, -14 + i * 6, 8 + i, i % 2 ? '#6a7aff' : '#ff6ab8', .05, .035]));
}
// ---------- 8: Schwebeplattform, die höchsten Türme stechen durch die Wolkendecke ----------
const CLOUD_V = 'varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }';
const cloudF = haze => `varying vec3 vW; uniform vec4 uSun; uniform vec3 uSunC; uniform float uA0; ${haze}
void main(){ vec2 p=vW.xz*.011+vec2(uT*.0035,uT*.002); float n=0.,a=.5; vec2 q=p; for(int i=0;i<5;i++){ n+=a*vn(q); q=q*2.07+vec2(3.7,1.9)+n*.35; a*=.5; } float d=distance(vW.xz,cameraPosition.xz),c=smoothstep(.30+uA0,.62+uA0,n);
  vec2 e=vec2(.35,0.); float s=vn(p*4.+uSun.xz*.35)-vn(p*4.-uSun.xz*.35); vec3 up=mix(vec3(1.,.16,.55),vec3(.10,.62,1.),smoothstep(.35,.65,vn(vW.xz*.006+4.))); vec3 k=vec3(.035,.030,.075)+vec3(.10,.09,.19)*n*n+uSunC*(.10+.55*max(0.,s+.25))*uSun.w*(.35+n)+up*pow(1.-c,1.6)*.32*(.6+.4*vn(vW.xz*.03+uT*.1)); k+=vec3(.55,.6,1.)*uFlash*n*1.6; k=mix(k,hazeCol(vec3(vW.x,${GY.toFixed(1)}+30.,vW.z))*1.3+uSunC*uSun.w*.10,smoothstep(90.,500.,d));
  gl_FragColor=vec4(k,c*.97*smoothstep(4.,30.,distance(vW,cameraPosition))); }`;
function wolken(n, D) {
  const N = n.N, m = D / 2, u = { ...n.u, uSun: n.c.u.uSun, uSunC: n.c.u.uSunC }; for (const [y, a, o] of [[-27, .0, 1], [-22, .14, 2]]) { const q = new THREE.Mesh(new THREE.PlaneGeometry(1100, 1100, 1, 1).rotateX(-Math.PI / 2).translate(-60, y, m), new THREE.ShaderMaterial({ uniforms: { ...u, uA0: { value: a } }, vertexShader: CLOUD_V, fragmentShader: cloudF(HAZE), transparent: true, depthWrite: false, side: THREE.DoubleSide })); q.renderOrder = o; q.frustumCulled = false; n.g.add(q); }
  ledge(N, D, CY, { w: 2.6, over: 9, c: '#8a86a4', top: '#a8a2c0', metal: '#d8d4f0' });
}

// Lampen je Ort: x, y, z, Reichweite, Farbe, Stärke
const LAMP = {
  kanal: D => [...[-9, -2.9, 3.2, 9.3, 15.4].map(z => [-1.9, 2.4, z, 5, '#ffc890', 1.8]), [-3, -1, D / 2, 8, VI, 1.4]],
  ufer: D => [[-4.4, -3, -1.9, 7, AM, 2.4], [-4.4, -3, D + 2.4, 7, PK, 2.2], [-4, 1.6, D / 2, 9, '#ffc890', 1.6], [-5, -4, D / 2, 8, CY, 1.6]],
  markt: () => [[-47.5, -18, -72, 11, AM, 2.6], [-54.5, -18, -62, 12, '#ff7a5a', 2.6], [-61.5, -18, -52, 13, PK, 2.4], [-47.5, -18, -50, 12, '#ffb870', 2.6], [-54.5, -18, -36, 13, AM, 2.6], [-61.5, -18, -26, 13, '#ff7a5a', 2.4], [-49, -18, -20, 14, PK, 2.4], [-44, 1, -90, 8, AM, 1.8]],
  gleis: () => [[-37, -3, -24, 8, '#ff3a4a', 1.6], [-37, -3, 24, 8, '#ff3a4a', 1.6], [-37, -6, 0, 12, VI, 1.6]],
  turm: D => [[-2.4, 1, 0, 6, AM, 1.6], [-2.4, 1, D, 6, PK, 1.6]], hotel: D => [[-2.4, 1, 0, 6, CY, 1.6], [-2.4, 1, D, 6, PK, 1.6]],
  sender: D => [[-2, 5.6, -3, 7, '#ff2a4a', 2], [-2, 6.8, D + 3, 7, '#ff2a4a', 2], [-3, 1, D / 2, 8, '#8a9aff', 1.4]],
  wolken: D => [[-3, 2, D / 2, 11, '#ffb08a', 1.6], [-3, 2, -3, 8, '#ff8ab0', 1.6], [-3, 2, D + 3, 8, '#cfe0ff', 1.2]],
};
const SET = { kanal, ufer, markt, gleis, turm, hotel, sender, wolken }, CITY = { markt: 1, gleis: 1 };
export function makeNear(kind, city, D, M) {
  const n = new Near(city, LAMP[kind](D), CITY[kind] ? null : M); SET[kind](n, D, M); if (!n.N.length) n.N.push(ball(.01, 0, -999, 0, '#000')); n.build(); return n;
}

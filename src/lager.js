// Der Lagerschrank im Raum. Die Regeln dazu stehen in lagerregeln.js
import * as THREE from 'three';
import { Kit, rod, bev, PART, STEEL, DARK, BRASS } from './gear.js';
// Das Möbel: Werkstattschrank aus Stahl mit Glastüren, dahinter Sichtkästen. Je voller, desto mehr Kästen sind gefüllt
const GRAU = ['#2c3148', { m: .6, r: .42 }], KANTE = ['#3d4463', { m: .7, r: .34 }], INNEN = ['#171a2a', { m: .3, r: .7 }], GELB = ['#ffd92e', { m: .1, r: .42 }], KISTE = [['#ffb02e', { m: .05, r: .45 }], ['#ff2f6d', { m: .05, r: .45 }], ['#12b4d8', { m: .05, r: .45 }]];
const BODEN = [.64, .94, 1.24, 1.54], teil = (k, a, t, x, y, z, s, r) => k.at(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(-.5, r, .2)), new THREE.Vector3(s, s, s)), q => PART[a](q, t));
let G = null; function bau() {
  if (G) return G; const k = new Kit(), W = .56, D = .42, H = 1.9; for (const x of [-.24, .24]) for (const z of [-.16, .16]) k.add(rod(.022, .05, x, .025, z, 'y', 14), ...DARK);
  k.box(W, .05, D, 0, .075, 0, KANTE); k.box(W, .05, D, 0, H - .025, 0, KANTE); k.box(W - .01, H - .1, .02, 0, H / 2 + .03, -D / 2 + .01, INNEN); for (const s of [-1, 1]) k.box(.025, H - .12, D - .01, s * (W / 2 - .0125), H / 2 + .03, 0, GRAU);
  for (let i = 0; i < 2; i++) { const y = .215 + i * .2; k.box(W - .06, .185, .02, 0, y, D / 2 - .012, GRAU); k.box(.2, .014, .022, 0, y + .045, D / 2 + .008, STEEL); k.box(.09, .035, .004, -.17, y + .045, D / 2, ['#e9e3d2', { m: 0, r: .8 }]); } // Schubladen
  k.box(W - .05, .03, D - .03, 0, .53, 0, KANTE); for (const y of BODEN) k.box(W - .055, .014, D - .06, 0, y - .01, -.01, STEEL);
  for (const s of [-1, 1]) { const x = s * .132; k.box(.262, .028, .018, x, .565, D / 2 - .008, KANTE); k.box(.262, .028, .018, x, H - .065, D / 2 - .008, KANTE); for (const q of [-.119, .119]) k.box(.022, H - .6, .018, x + q, 1.2, D / 2 - .008, KANTE); k.add(rod(.008, .2, s * .03, 1.16, D / 2 + .018, 'y', 12), ...BRASS); for (const y of [.72, 1.68]) k.box(.016, .07, .024, s * .262, y, D / 2 - .002, STEEL); }
  for (let i = 0; i < 9; i++) k.add(bev(.03, .03, .003, 0, 0, 0).applyMatrix4(new THREE.Matrix4().makeShear(0, 0, -.5, 0, 0, 0)).translate(-.24 + i * .06, .075, D / 2 + .001), i % 2 ? '#14131f' : GELB[0], GELB[1]);
  k.glow(new THREE.BoxGeometry(W - .1, .008, .012).translate(0, H - .058, D / 2 - .05), '#9fe9ff', 2.2); k.glow(new THREE.BoxGeometry(.05, .006, .004).translate(0, .5, D / 2 + .004), '#3dff9e', 1.8);
  const voll = BODEN.map((y, r) => { const q = new Kit(); for (let c = 0; c < 3; c++) { const x = -.168 + c * .168, F = KISTE[(c + r) % 3]; for (let i = 0; i < 3; i++) teil(q, ['ram', 'cpu', 'gpu'][(c + r) % 3], 1 + (r + c + i) % 3, x + (i - 1) * .035, y + .085 + i * .006, .02 - i * .05, .55, i * .7 + c); void F; } return q.build(); });
  const leer = new Kit(); BODEN.forEach((y, r) => { for (let c = 0; c < 3; c++) { const x = -.168 + c * .168, F = KISTE[(c + r) % 3]; leer.box(.155, .008, .28, x, y + .004, -.01, F); leer.box(.155, .07, .008, x, y + .035, .128, F); leer.box(.155, .13, .008, x, y + .065, -.15, F); for (const s of [-1, 1]) leer.box(.008, .1, .28, x + s * .0735, y + .05, -.01, F); leer.box(.07, .03, .003, x, y + .037, .1335, ['#f2efe4', { m: 0, r: .8 }]); } });
  return G = { k: k.build(), leer: leer.build(), voll };
}
// Liefert eine Funktion stand(Anteil 0 bis 1)
export function schrank(add, mat) {
  const q = bau(); add(q.k, mat); add(q.leer, mat, false); const F = q.voll.map(g => add(g, mat, false)), glas = add(new THREE.PlaneGeometry(.5, 1.28).translate(0, 1.2, .2), new THREE.MeshPhysicalMaterial({ color: '#cfeaff', transparent: true, opacity: .1, roughness: .06, metalness: 0, depthWrite: false }), false); glas.renderOrder = 2;
  const f = v => F.forEach((m, i) => { m.visible = v > (i ? i / 4 : 0); }); f(0); return f;
}

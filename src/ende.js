// Was vom Ende bleibt: Die Stadt trägt deine Entscheidung auf Dauer am Himmel. Ein Lichtstrahl, sechzehn Farben oder ein goldener Gedanke, der über die Dächer läuft.
import * as THREE from 'three';
import { DIST } from './network.js';
import { GY } from './city.js';
const N = 16, D = new THREE.Object3D(), C = new THREE.Color();
export class Ende {
  constructor(city, game) {
    this.c = city; this.game = game; const g = new THREE.CylinderGeometry(.5, .5, 1, 14, 1, true).translate(0, .5, 0);
    this.m = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ vertexShader: 'varying vec2 vU; varying vec3 vC; varying float vF; void main(){ vU=uv; vC=instanceColor; vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.); vec3 n=normalize(normalMatrix*mat3(instanceMatrix)*normal); vF=abs(dot(n,normalize(-p.xyz))); gl_Position=projectionMatrix*p; }', fragmentShader: 'varying vec2 vU; varying vec3 vC; varying float vF; void main(){ gl_FragColor=vec4(vC*pow(vF,2.2)*pow(1.-vU.y,1.6),1.); }', blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }), N);
    this.m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3); this.m.frustumCulled = false; this.m.visible = false; city.g.add(this.m);
    const F = Object.values(DIST).map(d => d.col); this.P = Array.from({ length: N }, (_, i) => { const a = -1.12 + i * .15 + Math.sin(i * 7) * .03, r = 215 + (i * 37 % 7) * 8; return { x: -Math.cos(a) * r, z: Math.sin(a) * r, h: 150 + (i * 23 % 6) * 22, c: F[i % F.length] }; }); // im Bogen über den Horizont, so steht in jeder Himmelslücke etwas
  }
  update(t) {
    const e = this.game().s.ende, an = !!e && !this.c.space; this.m.visible = an; if (!an) return;
    this.P.forEach((p, i) => { let h = p.h, w = 7, k = 0, c = p.c; if (e === 'teilen') k = .5 + .22 * Math.sin(t * .7 + i * 1.9); else if (e === 'zurueck') { h *= 1.25; w = i % 3 ? 4 : 13; c = '#58d8ff'; const s = (t * .32) % 1; k = (i % 3 ? .2 : .42) + .5 * Math.exp(-s * 5) + .3 * Math.exp(-Math.abs(s - .22) * 26); } /* alle zusammen wie ein Herzschlag */ else { const q = (t * 1.3 + i) % N; k = .1 + Math.max(0, 1 - Math.abs(q - 4) / 4) * .9; w = 10; c = '#ffc94d'; } // ein Gedanke läuft von Dach zu Dach
      D.position.set(p.x, GY, p.z); D.scale.set(w, h, w); D.updateMatrix(); this.m.setMatrixAt(i, D.matrix); this.m.setColorAt(i, C.set(c).multiplyScalar(k)); }); this.m.instanceMatrix.needsUpdate = this.m.instanceColor.needsUpdate = true;
  }
}

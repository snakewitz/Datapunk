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
    const F = Object.values(DIST).map(d => d.col); this.P = Array.from({ length: N }, (_, i) => ({ x: -96 - (i * 37 % 7) * 19, z: -128 + i * 17.5 + (i * 29 % 5) * 2, h: 34 + (i * 23 % 6) * 7, c: F[i % F.length] }));
  }
  update(t) {
    const e = this.game().s.ende, an = !!e && !this.c.space; this.m.visible = an; if (!an) return;
    this.P.forEach((p, i) => { let h = 0, w = 1, k = 0, c = p.c, x = p.x, z = p.z; if (e === 'teilen') { h = p.h; w = 1.5; k = .55 + .2 * Math.sin(t * .7 + i * 1.9); } else if (e === 'zurueck') { if (!i) { x = -138; z = 15; h = 190; w = 5; k = .5 + .14 * Math.sin(t * .5); c = '#58d8ff'; } } else { const q = (t * .9 - i * .55) % N, a = q < 0 ? q + N : q; k = Math.max(0, 1 - Math.abs(a - 3) / 3) * .8; h = 20 + p.h * .8 * k; w = 2.2; c = '#ffc94d'; }
      D.position.set(x, GY, z); D.scale.set(w, Math.max(.001, h * 1.5), w); D.updateMatrix(); this.m.setMatrixAt(i, D.matrix); this.m.setColorAt(i, C.set(c).multiplyScalar(k)); }); this.m.instanceMatrix.needsUpdate = this.m.instanceColor.needsUpdate = true;
  }
}

// Licht im Raum: Lampenkegel statt gleichmäßiger Helligkeit, nasser Spiegelboden, Umgebungslicht aus der echten Szene.
import * as THREE from 'three';
import { WY } from './city.js';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

// Das Deckenlicht ist eine Richtungslichtquelle (ein Schatten für alles). Dieser Zusatz bündelt es zu Kegeln unter den Lampen.
const L = 'getDirectionalLightInfo( directionalLight, directLight );';
export function patchLamps() {
  const C = THREE.ShaderChunk; if (C.lights_fragment_begin.includes('lampPool')) return; if (!C.lights_fragment_begin.includes(L)) throw new Error('three.js: Lichtblock nicht gefunden');
  C.lights_pars_begin += `
float lampPool( vec3 vp, vec3 dir ) { if ( dot( dir, ( viewMatrix * vec4( 0., 1., 0., 0. ) ).xyz ) < .9 ) return 1.; vec3 w = transpose( mat3( viewMatrix ) ) * vp + cameraPosition; if ( w.y > 2.95 ) return .1;
  vec2 q = ( abs( fract( ( w.xz - vec2( 1.8, 1.5 ) ) / vec2( 3.6, 3. ) + .5 ) - .5 ) ) * vec2( 3.6, 3. ); q.x = max( q.x - .45, 0. ); float r = .32 + ( 2.85 - w.y ) * .6; return .2 + 1.45 * smoothstep( r * 1.2, r * .15, length( q ) ); }`;
  C.opaque_fragment = 'if ( any( isnan( outgoingLight ) ) ) outgoingLight = vec3( 0. ); outgoingLight = clamp( outgoingLight, 0., 40. );\n' + C.opaque_fragment; // ein einziger ungültiger Pixel würde sonst über Spiegelung und Lichthof das ganze Bild überstrahlen
  C.lights_fragment_begin = C.lights_fragment_begin.replace(L, L + ' directLight.color *= lampPool( geometryPosition, directLight.direction );');
}

// Ungültige oder viel zu helle Bildpunkte abfangen. Ein einziger davon würde beim Weichzeichnen zu einem großen weißen Klotz. isnan() lassen manche Grafiktreiber weg, die Bits nicht.
export const GUT = 'vec3 gut(vec3 c,float m){ return any(equal(floatBitsToUint(c)&uvec3(0x7f800000u),uvec3(0x7f800000u)))?vec3(0.):clamp(c,0.,m); }\n';

// Spiegelung in der Bodenebene y = 0, je nach Rauheit der Platten weich gezeichnet
export class FloorMirror {
  constructor() {
    this.rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); this.raw = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType });
    this.wash = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: { q: { value: this.raw.texture } }, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: 'void main(){ gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: GUT + 'uniform sampler2D q; void main(){ gl_FragColor=vec4(gut(texelFetch(q,ivec2(gl_FragCoord.xy),0).rgb,10.),1.); }' })); this.cam = new THREE.PerspectiveCamera(); this.u = { uMir: { value: this.rt.texture }, uMirM: { value: new THREE.Matrix4() }, uMirK: { value: 0 }, uMirS: { value: new THREE.Vector2(.16, 0) } };
  }
  size(w, h) { for (const t of [this.rt, this.raw]) t.setSize(Math.max(4, w | 0), Math.max(4, h | 0)); }
  attach(m) {
    m.onBeforeCompile = s => { Object.assign(s.uniforms, this.u);
      s.vertexShader = 'uniform mat4 uMirM; varying vec4 vMir;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvMir=uMirM*modelMatrix*vec4(transformed,1.);');
      s.fragmentShader = 'uniform sampler2D uMir; uniform float uMirK; uniform vec2 uMirS; varying vec4 vMir;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `if(uMirK>0.){ vec3 wn=inverseTransformDirection(normal,viewMatrix); vec2 u=vMir.xy/vMir.w+wn.xz*vec2(.05,.09); float ro=clamp(roughnessFactor,0.,1.),l=max(0.,1.1+ro*5.6+uMirS.y),st=.012+ro*.05;
        vec3 r=vec3(0.); float sw=0.; for(int i=-4;i<=4;i++){ float x=float(i)*.36,w=exp(-x*x*.9); r+=textureLod(uMir,u+vec2(0.,x*st),l+.3*abs(x)).rgb*w; sw+=w; } r/=sw; // neun dichte Proben: ein weicher Streifen statt mehrerer Kopien
        float f=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.6); outgoingLight+=min(r,vec3(6.))*mix(uMirS.x,.95,f)*smoothstep(1.05,.18,ro)*uMirK; }\n#include <opaque_fragment>`); };
    m.customProgramCacheKey = () => 'floor-mirror'; m.needsUpdate = true;
  }
  // Blick der Kamera, an der Ebene y = h gespiegelt
  aim(cam, M, h = 0) {
    const v = this.cam, p = new THREE.Vector3().setFromMatrixPosition(cam.matrixWorld), rot = new THREE.Matrix4().extractRotation(cam.matrixWorld), look = new THREE.Vector3(0, 0, -1).applyMatrix4(rot).add(p); look.y = 2 * h - look.y; const up = new THREE.Vector3(0, 1, 0).applyMatrix4(rot); up.y *= -1;
    v.position.set(p.x, 2 * h - p.y, p.z); v.up.copy(up); v.lookAt(look); v.near = cam.near; v.far = cam.far; v.updateMatrixWorld(); v.projectionMatrix.copy(cam.projectionMatrix);
    M.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(v.projectionMatrix).multiply(v.matrixWorldInverse);
    // schräge Nahebene: nichts von unterhalb des Bodens
    const pl = new THREE.Plane(new THREE.Vector3(0, 1, 0), -.002 - h).applyMatrix4(v.matrixWorldInverse), c = new THREE.Vector4(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant), e = v.projectionMatrix.elements, q = new THREE.Vector4((Math.sign(c.x) + e[8]) / e[0], (Math.sign(c.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); c.multiplyScalar(2 / c.dot(q)); e[2] = c.x; e[6] = c.y; e[10] = c.z + 1; e[14] = c.w; v.projectionMatrixInverse.copy(v.projectionMatrix).invert();
  }
  render(r, scene, cam, hide, h = 0) {
    this.aim(cam, this.u.uMirM.value, h);
    this.shot(r, scene, hide);
  }
  shot(r, scene, hide) {
    const v = this.cam, vis = hide.map(o => o.visible), old = r.getRenderTarget(); hide.forEach(o => { o.visible = false; }); r.setRenderTarget(this.raw); r.clear(); r.render(scene, v); r.setRenderTarget(this.rt); this.wash.render(r); r.setRenderTarget(old); hide.forEach((o, i) => { o.visible = vis[i]; });
  }
}

// Spiegelung im Kanal: nur die Stadt, von der Wasserlinie aus nach oben
export class WaterMirror extends FloorMirror {
  constructor() { super(); this.u = { uWr: { value: this.rt.texture }, uWm: { value: new THREE.Matrix4() }, uWk: { value: 0 }, uWz: { value: new THREE.Vector2(1, 1) } }; this.S = new THREE.Scene(); }
  view(r, city, cam) {
    const h = WY + city.u.uPl.value.elements[13], e = cam.projectionMatrix.elements; this.aim(cam, this.u.uWm.value, h); this.u.uWz.value.set(e[0] * .5, e[5] * .5); this.S.children = [city.g]; this.shot(r, this.S, [city.sea, city.rain, city.snow, ...city.det ? [city.det.fein] : [], ...city.fern ? [city.fern.fein] : []]);
  }
}

// Bodennebel: zehn dünne, ziehende Schichten knapp über den Platten, gefärbt vom Raumlicht
export function groundMist(time) {
  const g = new THREE.Group(), P = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(.5, 0, .5), m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: time, k: { value: 0 }, S: { value: new THREE.Vector2(1, 1) }, a: { value: new THREE.Color() }, b: { value: new THREE.Color() } },
    vertexShader: 'uniform vec2 S; varying vec3 w; varying float n; void main(){ vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; vec4 v=viewMatrix*p; n=-v.z; gl_Position=projectionMatrix*v; }',
    fragmentShader: `uniform float t,k; uniform vec2 S; uniform vec3 a,b; varying vec3 w; varying float n; float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);} float N(vec2 p){vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){ vec2 p=w.xz*.9+vec2(t*.09,t*.05)+w.y*3.; float c=N(p)*.55+N(p*2.1-t*.07)*.3+N(p*4.3+t*.05)*.15; float y=w.y/.5, d=smoothstep(.28+y*.35,.85,c)*(1.-y*.8)*smoothstep(.1,.7,n); vec3 q=mix(a,b,smoothstep(0.,S.y,w.z))*.22+vec3(.075,.07,.11); gl_FragColor=vec4(q,d*k*.34); }` });
  for (let i = 0; i < 10; i++) { const q = new THREE.Mesh(P, m); q.position.y = .03 + i * .045; q.renderOrder = 5 + i; g.add(q); } return g;
}

// Grafiktest: alle Regler mit Standardwert und Grenzen, dazu die Eingriffe in die Shader. Das Aussehen mit Standardwerten ist das normale Spiel.
import * as THREE from 'three';
import { VERSION } from './data.js';
import { LOOKS } from './lab.js';

// [Kürzel, Name, Standard, von, bis, Wert für „aus“, Erklärung]. lab: liegt wie im Testmenü im Spielstand
export const GFX = {
  Blendung: [
    ['bloom', 'Lichthof', .14, 0, 2, 0, 'Der Schein rund um helle Stellen'],
    ['bloomR', 'Lichthof, Weite', 0, 0, 1, 0, 'Wie weit der Schein ausläuft'],
    ['bloomT', 'Lichthof, ab Helligkeit', .96, 0, 4, 4, 'Höher heißt: nur noch das Hellste strahlt'],
    ['glow', 'Leuchtkraft', 1, 0, 2, 0, 'Neon, Anzeigen, Lämpchen und Kabel'],
    ['sign', 'Schriftzug an der Wand', 1.01, 0, 2, 0, 'Dein gelber Firmenname'],
    ['cap', 'Obergrenze für Helles', 12, .6, 12, .6, 'Kleiner heißt: nichts wird heller als dieser Wert'],
    ['high', 'Helle Stellen dämpfen', 0, 0, 1, 0, 'Nimmt nur dem Hellen die Spitze'],
    ['flash', 'Blitze bei Gewitter', .72, 0, 1.5, 0, 'Wie hell ein Blitz den Raum trifft'],
  ],
  Spiegelung: [
    ['mir', 'Bodenspiegelung', .99, 0, 2, 0, 'Das Spiegelbild auf den nassen Platten'],
    ['mirTop', 'Spiegelung von oben', .15, 0, .6, 0, 'Wenn du steil nach unten schaust'],
    ['mirBlur', 'Spiegelung, Unschärfe', -.51, -1, 3, 3, 'Höher heißt: weicher und verschwommener'],
    ['floorG', 'Neonschein am Boden', .29, 0, 4, 0, 'Farbige Flecken vor den Wänden'],
    ['env', 'Spiegelung in Metall', .67, 0, 2, 0, 'Raum und Stadt im Lack und im Metall'],
    ['spec', 'Glanzlichter', .43, 0, 2, 0, 'Helle Punkte, wo Lampen sich spiegeln'],
    ['rough', 'Oberflächen matter', .02, -.3, .6, .6, 'Höher heißt: stumpfer, tiefer heißt: polierter'],
    ['bump', 'Oberflächenstruktur', 1.19, 0, 2, 0, 'Kratzer, Riffeln und feine Unebenheiten'],
  ],
  Raumlicht: [
    ['sun', 'Deckenlampen', 1, 0, 2.5, 0, 'Das warme Licht von oben'],
    ['hemi', 'Grundlicht', 1.5, 0, 3, 0, 'Gleichmäßige Aufhellung überall'],
    ['envI', 'Umgebungslicht', 1.14, 0, 3, 0, 'Farbiges Licht, das Wände und Stadt zurückwerfen'],
    ['neonL', 'Neonlicht im Raum', 0, 0, 3, 0, 'Farbiges Licht auf Wänden und Racks'],
    ['winL', 'Neonlicht am Fenster', .23, 0, 3, 0, 'Der farbige Schein beim Fenster'],
    ['cityL', 'Stadtlicht durchs Fenster', .9, 0, 3, 0, 'Wandert mit den Werbewänden'],
    ['rackL', 'Racklicht', 1, 0, 2.5, 0, 'Die LED-Leisten in deinen Racks'],
    ['cone', 'Sichtbare Lampenkegel', .85, 0, 3, 0, 'Die hellen Kegel unter den Lampen'],
    ['beam', 'Lichtstrahlen am Fenster', .9, 0, 4, 0, 'Schräge Strahlen im Raum'],
    ['shD', 'Schattentiefe', 1, 0, 1, 0, 'Wie dunkel Schatten werden'],
    ['shS', 'Schatten weicher', 0, 0, 5, 0, 'Höher heißt: weichere Kanten'],
  ],
  Bild: [
    ['exp', 'Belichtung', 1.31, .3, 2.5, 1.31, 'Gesamte Helligkeit wie an einer Kamera'],
    ['con', 'Kontrast', 1.31, .6, 1.6, 1, 'Abstand zwischen Hell und Dunkel'],
    ['lift', 'Dunkles aufhellen', 0, 0, .3, 0, 'Zeigt mehr in den Schatten'],
    ['sat', 'Farbkraft', 1.72, 0, 2, 0, 'Null ist schwarzweiß'],
    ['warm', 'Farbstimmung', 0, -1, 1, 0, 'Links kühl, rechts warm'],
    ['vig', 'Dunkler Rand', .76, 0, 2.5, 0, 'Abdunklung zu den Ecken hin'],
    ['ca', 'Farbsaum', .59, 0, 5, 0, 'Bunte Kanten am Bildrand'],
    ['grain', 'Filmkorn', .82, 0, 5, 0, 'Feines Rauschen über dem Bild'],
    ['sharp', 'Schärfe', .07, 0, 1, 0, 'Betont feine Kanten'],
    ['res', 'Auflösung', 1.16, .5, 2, 1, 'Höher ist feiner, kostet aber Leistung'],
  ],
  Stadt: [
    ['city', 'Stadt, Helligkeit', .99, .1, 2, .1, 'Alles vor dem Fenster'],
    ['cityS', 'Stadt, Farbkraft', 1.3, 0, 2, 0, 'Null ist schwarzweiß'],
    ['glass', 'Tropfen am Fenster', 1, 0, 1, 0, 'Regentropfen und Schlieren am Glas'],
    ['fog', 'Nebel in der Stadt', 1, 0, 2, 0, 'Dunst zwischen den Häusern', 'lab'],
    ['rain', 'Regenmenge', 1, 0, 2, 0, 'Fallender Regen draußen', 'lab'],
    ['mist', 'Bodennebel im Raum', 0, 0, 1, 0, 'Zieht über die Platten', 'lab'],
    ['haze', 'Dunst unter den Lampen', 1, 0, 2.5, 0, 'Trübe Luft in den Lampenkegeln', 'lab'],
    ['dust', 'Staub in der Luft', 1, 0, 3, 0, 'Schwebende Teilchen', 'lab'],
  ],
};
export const TONES = { aces: ['Film', THREE.ACESFilmicToneMapping], agx: ['Sanft', THREE.AgXToneMapping], neutral: ['Neutral', THREE.NeutralToneMapping], rein: ['Flach', THREE.ReinhardToneMapping] };
for (const o of Object.values(GFX).flat()) if (o[7] === 'lab') o[2] = LOOKS.find(l => l[0] === o[0])[2]; // Standard steht im Testmenü
export const ALL = Object.values(GFX).flat(), OPT = Object.fromEntries(ALL.map(o => [o[0], { n: o[1], d: o[2], min: o[3], max: o[4], off: o[5], lab: o[7] === 'lab' }]));
export const GDEF = { ...Object.fromEntries(ALL.map(o => [o[0], o[2]])), tone: 'aces' };
export const LOOKS_G = { // Startpunkte zum Weiterdrehen, Früher ist der Standard bis Version 2.9
  Original: {}, Matt: { mir: .35, mirTop: .05, mirBlur: 1, spec: .2, env: .4, rough: .15, floorG: .1 }, Sanft: { bloom: .05, glow: .75, sign: .65, cap: 4, high: .5, cone: .5, beam: .4, flash: .4 },
  Klar: { bloom: .05, ca: 0, grain: 0, vig: .3, sharp: .4, haze: .3, dust: .4 }, Kino: { con: 1.45, vig: 1.3, grain: 1.7, sat: 1.5, warm: .15, exp: 1.25, haze: 1.5 },
  Früher: { rackL: 0, mirTop: .16, mirBlur: 0, floorG: 1, grain: 1, bloom: .5, bloomT: 1, sign: 1, flash: 1, mir: 1, env: 1, spec: 1, rough: 0, bump: 1, hemi: 1, envI: 1, neonL: 1, winL: 1, cityL: 1, cone: 1, beam: 1, shS: 1, exp: 1.2, con: 1, sat: 1.18, vig: .85, ca: 1, sharp: 0, res: 1, city: 1, cityS: 1, fog: 1, rain: 1, haze: 1, dust: 1 },
};
// Hauptregler: einer je Gruppe, von -100 bis 100, 0 ist Standard. Jeder Wert läuft von seinem Standard zum linken oder rechten Ziel.
export const MIX = {
  Blendung: ['kaum', 'stark', 'Wie sehr Neon, Anzeigen und Lampen strahlen', { bloom: [0, 1], bloomR: [0, .3], glow: [.7, 1.5], sign: [.45, 1.6], cap: [1, 12], high: [.6, 0], flash: [.2, 1.5] }],
  Spiegelung: ['matt', 'spiegelnd', 'Boden, Metall und Glanzlichter', { mir: [0, 1.8], mirTop: [0, .45], mirBlur: [1.5, -1], floorG: [0, 1.2], env: [.2, 1.5], spec: [.05, 1.4], rough: [.35, -.2] }],
  Raumlicht: ['dunkler', 'heller', 'Lampen, Neonlicht und Licht von draußen', { sun: [.45, 1.8], hemi: [.65, 2.8], envI: [.55, 2.2], rackL: [.6, 1.7], neonL: [0, 1], winL: [0, 1.2], cityL: [.35, 2], cone: [.2, 1.6], beam: [0, 2] }],
  Bild: ['schlicht', 'filmisch', 'Kontrast, Farben, dunkler Rand und Filmkorn', { con: [1, 1.55], sat: [1.1, 2], vig: [0, 1.6], ca: [0, 2.5], grain: [0, 3] }],
  Stadt: ['ruhig', 'lebendig', 'Die Stadt vor dem Fenster, Regen und Luft', { city: [.35, 1.6], cityS: [.6, 1.8], glass: [.15, 1], fog: [.4, 1.6], rain: [.1, 1.8], mist: [0, .5], haze: [.3, 1.8], dust: [.2, 2] }],
};
const GKEY = 'datapunk.gfx', num = v => +(+v).toFixed(3);
export const clean = o => { const r = {}; for (const k in o || {}) if (k === 'tone' ? TONES[o[k]] && o[k] !== 'aces' : OPT[k] && Number.isFinite(+o[k])) { const v = k === 'tone' ? o[k] : num(Math.max(OPT[k].min, Math.min(OPT[k].max, +o[k]))); if (v !== GDEF[k]) r[k] = v; } return r; }; // nur gültige, geänderte Werte
export const mixAt = (g, t) => { const r = {}, a = Math.min(1, Math.abs(t) / 100); for (const [k, e] of Object.entries(MIX[g][3])) { const d = GDEF[k], z = e[t < 0 ? 0 : 1]; r[k] = num(k === 'cap' ? d * (z / d) ** a : d + (z - d) * a); } return r; }; // cap wirkt erst bei kleinen Werten, deshalb gleichmäßig in Stufen
// Stellung des Hauptreglers aus den Werten ablesen. own: jemand hat danach einzelne Werte verstellt, t ist dann die ähnlichste Stellung
export function mixOf(g, v) {
  let b = 0, bd = Infinity; for (let i = 0; i <= 200; i++) { const t = i % 2 ? (i + 1) / 2 : -i / 2, m = mixAt(g, t); let d = 0; for (const k in m) d += Math.abs((v[k] ?? GDEF[k]) - m[k]) / (OPT[k].max - OPT[k].min); if (d < bd - 1e-9) { bd = d; b = t; } }
  return { t: b || 0, own: bd > 1e-6 || GFX[g].some(([k, , d]) => !(k in MIX[g][3]) && (v[k] ?? d) !== d) };
}
export const loadG = () => { try { return clean(JSON.parse(localStorage.getItem(GKEY))); } catch { return {}; } };
export const saveG = v => localStorage.setItem(GKEY, JSON.stringify(Object.fromEntries(Object.entries(clean(v)).filter(([k]) => !OPT[k]?.lab))));
const de = v => String(v).replace('.', ',');
export const toText = (v, info = '') => { const c = clean(v), L = Object.entries(c).map(([k, x]) => k === 'tone' ? `tone = ${x}   (Farbkurve ${TONES[x][0]}, Standard Film)` : `${k} = ${x}   (${OPT[k].n}, Standard ${de(OPT[k].d)})`); return [`DATAPUNK Grafikwerte, Version ${VERSION}`, ...Object.keys(c).length ? [Object.keys(MIX).map(g => { const m = mixOf(g, c); return `${g} ${m.t > 0 ? '+' : ''}${m.t}${m.own ? ' mit eigenen Feinheiten' : ''}`; }).join(', '), ...L] : ['Alles auf Standard'], info].filter(Boolean).join('\n'); };
export const fromText = t => { const r = {}; let n = 0; for (const m of String(t).matchAll(/^\s*(\w+)\s*=\s*(-?[\d.,]+|[a-z]+)/gm)) if (OPT[m[1]] || m[1] === 'tone') { r[m[1]] = m[1] === 'tone' ? m[2] : m[2].replace(',', '.'); n++; } return n || /Alles auf Standard/.test(t) ? clean(r) : null; };

// Gemeinsame Werte für alle Materialien. three.js kopiert Vektoren je Material, einfache Objekte bleiben geteilt.
export const U1 = { x: 1, y: 1, z: 1 }, U2 = { x: 0, y: 1, z: 40 };
// Racklicht: je Rack x, z, Drehung (0 bis 3) und Stärke. Als flaches Feld bleibt es für alle Materialien dasselbe
export const RACKS = 24, uRk = new Float32Array(RACKS * 4), uRkC = { x: 0, y: 0, z: 0 };
const RACK_F = `uniform vec4 uRk[${RACKS}]; uniform vec3 uRkN;
vec3 rackLight( vec3 vp, vec3 vn ) { vec3 E = vec3( 0. ); int n = int( uRkN.x ); if ( n == 0 ) return E; vec3 w = transpose( mat3( viewMatrix ) ) * vp + cameraPosition, N = inverseTransformDirection( vn, viewMatrix );
  for ( int i = 0; i < ${RACKS}; i ++ ) { if ( i >= n ) break; vec4 k = uRk[ i ]; vec2 d = w.xz - k.xy; if ( dot( d, d ) > 2.6 ) continue; float a = k.z * 1.5707963, c = cos( a ), s = sin( a ); vec3 p = vec3( d.x * c - d.y * s, w.y, d.x * s + d.y * c ), m = vec3( N.x * c - N.z * s, N.y, N.x * s + N.z * c );
    float g = smoothstep( .95, .6, abs( p.x ) ) * smoothstep( -.31, -.27, p.z ) * smoothstep( 1.25, .45, p.z ) * smoothstep( 2.5, 2.1, p.y ) * k.w; if ( g <= 0. ) continue;
    for ( float q = -1.; q < 2.; q += 2. ) { vec3 v = vec3( q * .36 - p.x, ( 2. - p.y ) * .3, .56 - p.z ); float r = dot( v, v ); E += max( 0., dot( m, v ) / sqrt( r ) + .12 ) * g / ( .4 + r ); } }
  return E * vec3( .86, .93, 1. ); }
`;
export function patchGfx() {
  const S = THREE.ShaderLib; if (S.physical.uniforms.uGf1) return; const rep = (l, a, b) => { if (!S[l].fragmentShader.includes(a)) throw new Error('three.js: Stelle nicht gefunden: ' + a); S[l].fragmentShader = S[l].fragmentShader.replace(a, b); };
  const cap = '{ float gm=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b)); if(gm>uGf2.z) outgoingLight*=uGf2.z/gm; }\n#include <opaque_fragment>';
  for (const l of ['physical', 'basic']) { S[l].uniforms.uGf1 = { value: U1 }; S[l].uniforms.uGf2 = { value: U2 }; S[l].fragmentShader = 'uniform vec3 uGf1,uGf2;\n' + S[l].fragmentShader; rep(l, '#include <opaque_fragment>', cap); }
  rep('physical', 'vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;', 'vec3 totalSpecular = reflectedLight.directSpecular*uGf1.y + reflectedLight.indirectSpecular*uGf1.z;');
  rep('physical', 'vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;', 'vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance*uGf1.x;');
  S.physical.uniforms.uRk = { value: uRk }; S.physical.uniforms.uRkN = { value: uRkC }; rep('physical', 'void main() {', RACK_F + 'void main() {');
  rep('physical', 'vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;', 'vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + diffuseColor.rgb*rackLight(-vViewPosition,normal);'); // auch blankes Metall bekommt den weichen Schein
  rep('physical', '#include <metalnessmap_fragment>', 'roughnessFactor=clamp(roughnessFactor+uGf2.x,.04,1.);\n#include <metalnessmap_fragment>');
  rep('physical', '#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif(uGf2.y!=1.) normal=normalize(mix(nonPerturbedNormal,normal,uGf2.y));');
  rep('basic', 'vec3 outgoingLight = reflectedLight.indirectDiffuse;', 'vec3 outgoingLight = reflectedLight.indirectDiffuse; { float gb=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b)); outgoingLight*=mix(1.,uGf1.x,smoothstep(.5,1.2,gb)); }');
}
export const uCity = { value: new THREE.Vector2(1, 1) }, uGlass = { value: 1 };
export function patchCity(city, g = city.g, all = true) { // Helligkeit und Farbkraft für alles vor dem Fenster
  const pl = m => { // Jeder Ort steht woanders in der Stadt: uPl rechnet von Stadt- in Raumkoordinaten um
    const f = s => s.replace(/modelViewMatrix/g, '(viewMatrix*uPl*modelMatrix)').replace(/\bnormalMatrix\b/g, 'mat3(viewMatrix*uPl*modelMatrix)').replace(/\bviewMatrix\b(?!\*uPl)/g, '(viewMatrix*uPl)').replace(/\bcameraPosition\b/g, '(uPli*vec4(cameraPosition,1.)).xyz'), d = 'uniform mat4 uPl,uPli;\n'; m.uniforms.uPl = city.u.uPl; m.uniforms.uPli = city.u.uPli; m.vertexShader = d + f(m.vertexShader); m.fragmentShader = d + f(m.fragmentShader);
  };
  const wrap = (m, decl, end) => { if (m.userData.gfx) return; m.userData.gfx = 1; m.fragmentShader = m.fragmentShader.replace(/void\s+main\s*\(\s*(void)?\s*\)/, 'void gfxMain()') + `\n${decl} void main(){ gfxMain(); ${end} }`; };
  g.traverse(o => { for (const m of [o.material].flat()) if (m?.isShaderMaterial && m !== city.glassM && !m.userData.gfx) { const cut = m.userData.cut; m.uniforms.uCity = uCity; if (m !== city.rain.material && m !== city.snow.material) pl(m); wrap(m, 'uniform vec2 uCity;' + (cut ? ' uniform vec3 uCut;' : ''), (cut ? 'if(uCut.x>0.){ vec3 q=(uPl*vec4(vW,1.)).xyz; if(q.x>-.02&&q.x<uCut.x&&q.y>-.5&&q.y<uCut.y&&q.z>-.3&&q.z<uCut.z) discard; } ' : '') + 'vec3 gc=gl_FragColor.rgb; gl_FragColor.rgb=clamp(mix(vec3(dot(gc,vec3(.3,.6,.1))),gc,uCity.y),0.,40.)*uCity.x;'); } });
  if (!all) return; city.glassM.uniforms = { ...city.glassM.uniforms, uGlass }; wrap(city.glassM, 'uniform float uGlass;', 'gl_FragColor.a*=uGlass;');
}

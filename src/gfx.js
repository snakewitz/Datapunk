// Grafiktest: alle Regler mit Standardwert und Grenzen, dazu die Eingriffe in die Shader. Das Aussehen mit Standardwerten ist das normale Spiel.
import * as THREE from 'three';
import { VERSION } from './data.js';

// [Kürzel, Name, Standard, von, bis, Wert für „aus“, Erklärung]. lab: liegt wie im Testmenü im Spielstand
export const GFX = {
  Blendung: [
    ['bloom', 'Lichthof', .5, 0, 2, 0, 'Der Schein rund um helle Stellen'],
    ['bloomR', 'Lichthof, Weite', 0, 0, 1, 0, 'Wie weit der Schein ausläuft'],
    ['bloomT', 'Lichthof, ab Helligkeit', 1, 0, 4, 4, 'Höher heißt: nur noch das Hellste strahlt'],
    ['glow', 'Leuchtkraft', 1, 0, 2, 0, 'Neon, Anzeigen, Lämpchen und Kabel'],
    ['sign', 'Schriftzug an der Wand', 1, 0, 2, 0, 'Dein gelber Firmenname'],
    ['cap', 'Obergrenze für Helles', 12, .6, 12, .6, 'Kleiner heißt: nichts wird heller als dieser Wert'],
    ['high', 'Helle Stellen dämpfen', 0, 0, 1, 0, 'Nimmt nur dem Hellen die Spitze'],
    ['flash', 'Blitze bei Gewitter', 1, 0, 1.5, 0, 'Wie hell ein Blitz den Raum trifft'],
  ],
  Spiegelung: [
    ['mir', 'Bodenspiegelung', 1, 0, 2, 0, 'Das Spiegelbild auf den nassen Platten'],
    ['mirTop', 'Spiegelung von oben', .16, 0, .6, 0, 'Wenn du steil nach unten schaust'],
    ['mirBlur', 'Spiegelung, Unschärfe', 0, -1, 3, 3, 'Höher heißt: weicher und verschwommener'],
    ['floorG', 'Neonschein am Boden', 1, 0, 4, 0, 'Farbige Flecken vor den Wänden'],
    ['env', 'Spiegelung in Metall', 1, 0, 2, 0, 'Raum und Stadt im Lack und im Metall'],
    ['spec', 'Glanzlichter', 1, 0, 2, 0, 'Helle Punkte, wo Lampen sich spiegeln'],
    ['rough', 'Oberflächen matter', 0, -.3, .6, .6, 'Höher heißt: stumpfer, tiefer heißt: polierter'],
    ['bump', 'Oberflächenstruktur', 1, 0, 2, 0, 'Kratzer, Riffeln und feine Unebenheiten'],
  ],
  Raumlicht: [
    ['sun', 'Deckenlampen', 1, 0, 2.5, 0, 'Das warme Licht von oben'],
    ['hemi', 'Grundlicht', 1, 0, 3, 0, 'Gleichmäßige Aufhellung überall'],
    ['envI', 'Umgebungslicht', 1, 0, 3, 0, 'Farbiges Licht, das Wände und Stadt zurückwerfen'],
    ['neonL', 'Neonlicht im Raum', 1, 0, 3, 0, 'Farbiges Licht auf Wänden und Racks'],
    ['winL', 'Neonlicht am Fenster', 1, 0, 3, 0, 'Der farbige Schein beim Fenster'],
    ['cityL', 'Stadtlicht durchs Fenster', 1, 0, 3, 0, 'Wandert mit den Werbewänden'],
    ['cone', 'Sichtbare Lampenkegel', 1, 0, 3, 0, 'Die hellen Kegel unter den Lampen'],
    ['beam', 'Lichtstrahlen am Fenster', 1, 0, 4, 0, 'Schräge Strahlen im Raum'],
    ['shD', 'Schattentiefe', 1, 0, 1, 0, 'Wie dunkel Schatten werden'],
    ['shS', 'Schatten weicher', 1, 0, 5, 0, 'Höher heißt: weichere Kanten'],
  ],
  Bild: [
    ['exp', 'Belichtung', 1.2, .3, 2.5, 1.2, 'Gesamte Helligkeit wie an einer Kamera'],
    ['con', 'Kontrast', 1, .6, 1.6, 1, 'Abstand zwischen Hell und Dunkel'],
    ['lift', 'Dunkles aufhellen', 0, 0, .3, 0, 'Zeigt mehr in den Schatten'],
    ['sat', 'Farbkraft', 1.18, 0, 2, 0, 'Null ist schwarzweiß'],
    ['warm', 'Farbstimmung', 0, -1, 1, 0, 'Links kühl, rechts warm'],
    ['vig', 'Dunkler Rand', .85, 0, 2.5, 0, 'Abdunklung zu den Ecken hin'],
    ['ca', 'Farbsaum', 1, 0, 5, 0, 'Bunte Kanten am Bildrand'],
    ['grain', 'Filmkorn', 1, 0, 5, 0, 'Feines Rauschen über dem Bild'],
    ['sharp', 'Schärfe', 0, 0, 1, 0, 'Betont feine Kanten'],
    ['res', 'Auflösung', 1, .5, 2, 1, 'Höher ist feiner, kostet aber Leistung'],
  ],
  Stadt: [
    ['city', 'Stadt, Helligkeit', 1, .1, 2, .1, 'Alles vor dem Fenster'],
    ['cityS', 'Stadt, Farbkraft', 1, 0, 2, 0, 'Null ist schwarzweiß'],
    ['glass', 'Tropfen am Fenster', 1, 0, 1, 0, 'Regentropfen und Schlieren am Glas'],
    ['fog', 'Nebel in der Stadt', 1, 0, 2, 0, 'Dunst zwischen den Häusern', 'lab'],
    ['rain', 'Regenmenge', 1, 0, 2, 0, 'Fallender Regen draußen', 'lab'],
    ['mist', 'Bodennebel im Raum', 0, 0, 1, 0, 'Zieht über die Platten', 'lab'],
    ['haze', 'Dunst unter den Lampen', 1, 0, 2.5, 0, 'Trübe Luft in den Lampenkegeln', 'lab'],
    ['dust', 'Staub in der Luft', 1, 0, 3, 0, 'Schwebende Teilchen', 'lab'],
  ],
};
export const TONES = { aces: ['Film', THREE.ACESFilmicToneMapping], agx: ['Sanft', THREE.AgXToneMapping], neutral: ['Neutral', THREE.NeutralToneMapping], rein: ['Flach', THREE.ReinhardToneMapping] };
export const ALL = Object.values(GFX).flat(), OPT = Object.fromEntries(ALL.map(o => [o[0], { n: o[1], d: o[2], min: o[3], max: o[4], off: o[5], lab: o[7] === 'lab' }]));
export const GDEF = { ...Object.fromEntries(ALL.map(o => [o[0], o[2]])), tone: 'aces' };
export const LOOKS_G = { // Startpunkte zum Weiterdrehen
  Original: {}, Matt: { mir: .35, mirTop: .05, mirBlur: 1, spec: .45, env: .6, rough: .15, floorG: .4 }, Sanft: { bloom: .2, glow: .75, sign: .65, cap: 4, high: .5, cone: .5, beam: .4, flash: .4 },
  Klar: { bloom: .15, ca: 0, grain: 0, vig: .3, sharp: .4, haze: .3, dust: .4 }, Kino: { con: 1.12, vig: 1.3, grain: 1.7, sat: 1.05, warm: .15, exp: 1.12, haze: 1.5 },
};
const GKEY = 'datapunk.gfx', num = v => +(+v).toFixed(3);
export const clean = o => { const r = {}; for (const k in o || {}) if (k === 'tone' ? TONES[o[k]] && o[k] !== 'aces' : OPT[k] && Number.isFinite(+o[k])) { const v = k === 'tone' ? o[k] : num(Math.max(OPT[k].min, Math.min(OPT[k].max, +o[k]))); if (v !== GDEF[k]) r[k] = v; } return r; }; // nur gültige, geänderte Werte
export const loadG = () => { try { return clean(JSON.parse(localStorage.getItem(GKEY))); } catch { return {}; } };
export const saveG = v => localStorage.setItem(GKEY, JSON.stringify(Object.fromEntries(Object.entries(clean(v)).filter(([k]) => !OPT[k]?.lab))));
const de = v => String(v).replace('.', ',');
export const toText = (v, info = '') => { const c = clean(v), L = Object.entries(c).map(([k, x]) => k === 'tone' ? `tone = ${x}   (Farbkurve ${TONES[x][0]}, Standard Film)` : `${k} = ${x}   (${OPT[k].n}, Standard ${de(OPT[k].d)})`); return [`DATAPUNK Grafikwerte, Version ${VERSION}`, ...L.length ? L : ['Alles auf Standard'], info].filter(Boolean).join('\n'); };
export const fromText = t => { const r = {}; let n = 0; for (const m of String(t).matchAll(/^\s*(\w+)\s*=\s*(-?[\d.,]+|[a-z]+)/gm)) if (OPT[m[1]] || m[1] === 'tone') { r[m[1]] = m[1] === 'tone' ? m[2] : m[2].replace(',', '.'); n++; } return n || /Alles auf Standard/.test(t) ? clean(r) : null; };

// Gemeinsame Werte für alle Materialien. three.js kopiert Vektoren je Material, einfache Objekte bleiben geteilt.
export const U1 = { x: 1, y: 1, z: 1 }, U2 = { x: 0, y: 1, z: 40 };
export function patchGfx() {
  const S = THREE.ShaderLib; if (S.physical.uniforms.uGf1) return; const rep = (l, a, b) => { if (!S[l].fragmentShader.includes(a)) throw new Error('three.js: Stelle nicht gefunden: ' + a); S[l].fragmentShader = S[l].fragmentShader.replace(a, b); };
  const cap = '{ float gm=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b)); if(gm>uGf2.z) outgoingLight*=uGf2.z/gm; }\n#include <opaque_fragment>';
  for (const l of ['physical', 'basic']) { S[l].uniforms.uGf1 = { value: U1 }; S[l].uniforms.uGf2 = { value: U2 }; S[l].fragmentShader = 'uniform vec3 uGf1,uGf2;\n' + S[l].fragmentShader; rep(l, '#include <opaque_fragment>', cap); }
  rep('physical', 'vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;', 'vec3 totalSpecular = reflectedLight.directSpecular*uGf1.y + reflectedLight.indirectSpecular*uGf1.z;');
  rep('physical', 'vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;', 'vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance*uGf1.x;');
  rep('physical', '#include <metalnessmap_fragment>', 'roughnessFactor=clamp(roughnessFactor+uGf2.x,.04,1.);\n#include <metalnessmap_fragment>');
  rep('physical', '#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif(uGf2.y!=1.) normal=normalize(mix(nonPerturbedNormal,normal,uGf2.y));');
  rep('basic', 'vec3 outgoingLight = reflectedLight.indirectDiffuse;', 'vec3 outgoingLight = reflectedLight.indirectDiffuse; { float gb=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b)); outgoingLight*=mix(1.,uGf1.x,smoothstep(.5,1.2,gb)); }');
}
export const uCity = { value: new THREE.Vector2(1, 1) }, uGlass = { value: 1 };
export function patchCity(city) { // Helligkeit und Farbkraft für alles vor dem Fenster
  const wrap = (m, decl, end) => { if (m.userData.gfx) return; m.userData.gfx = 1; m.fragmentShader = m.fragmentShader.replace(/void\s+main\s*\(\s*(void)?\s*\)/, 'void gfxMain()') + `\n${decl} void main(){ gfxMain(); ${end} }`; };
  city.g.traverse(o => { for (const m of [o.material].flat()) if (m?.isShaderMaterial && m !== city.glassM) { m.uniforms.uCity = uCity; wrap(m, 'uniform vec2 uCity;', 'vec3 gc=gl_FragColor.rgb; gl_FragColor.rgb=max(vec3(0.),mix(vec3(dot(gc,vec3(.3,.6,.1))),gc,uCity.y))*uCity.x;'); } });
  city.glassM.uniforms = { ...city.glassM.uniforms, uGlass }; wrap(city.glassM, 'uniform float uGlass;', 'gl_FragColor.a*=uGlass;');
}

// Standardwerte aller Einstellungen. Gespeichert wird nur im Browser, für beide Spielstände gemeinsam
export const STD = { full: 1, sens: 1, fov: 72, all: 1, sfx: .6, music: .3, rain: .3, hum: .25, quality: 1, refl: 1, flash: 1, fx: 1, hud: 1, inv: 0, bob: 1, mini: 1, station: 0 };
export const istStd = (k, v) => Math.abs((v || 0) - STD[k]) < 1e-6;
export const allesStd = o => Object.keys(STD).every(k => istStd(k, o[k]));

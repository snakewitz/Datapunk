// Stickeralbum: Meilensteine ohne Ende. Jede Stufe bringt Kerne ◈, gezeichnet als ausgestanzte Comic-Sticker.
export const STICKERS = {
  ocs: { name: 'Taktgeber', what: n => `${n}-mal übertaktet`, base: 3, mul: 2.2 },
  cables: { name: 'Strippenzieher', what: n => `${n} Kabel verlegt`, base: 12, mul: 2.5 },
  sorted: { name: 'Flinke Finger', what: n => `${n} Teile sortiert`, base: 40, mul: 3 },
  repairs: { name: 'Schraubenfee', what: n => `${n} Störungen behoben`, base: 5, mul: 2.6 },
  srank: { name: 'Perfektionist', what: n => `${n} Mal Rang S`, base: 3, mul: 2.4 },
  jobs: { name: 'Ehrensache', what: n => `${n} ${n === 1 ? 'Auftrag' : 'Aufträge'} erledigt`, base: 3, mul: 2.6 },
  ghosts: { name: 'Geisterjagd', what: n => `${n} ${n === 1 ? 'Datengeist' : 'Datengeister'} gefangen`, base: 1, mul: 2.6 },
  melts: { name: 'Heißer Ofen', what: n => `${n} ${n === 1 ? 'Teil' : 'Teile'} geschmolzen`, base: 1, mul: 2.8 },
  cranks: { name: 'Kurbelwahn', what: n => `${n} Mal angeworfen`, base: 2, mul: 2.8 },
  cleaned: { name: 'Putzteufel', what: n => `${n} Mal aufgeräumt`, base: 4, mul: 2.5 },
  sprays: { name: 'Straßenkunst', what: n => `${n} ${n === 1 ? 'Rack' : 'Racks'} besprüht`, base: 1, mul: 2.4 },
  bestRun: { name: 'Serientäter', what: n => `${n} Kabel perfekt`, base: 5, mul: 1.6 },
  earned: { name: 'Goldrausch', what: n => `₵ ${n.toLocaleString('de-DE')} verdient`, base: 2000, mul: 12 },
  layers: { name: 'Tieftaucher', what: n => `${n} Schichten geschafft`, base: 5, mul: 2.4 },
  chats: { name: 'Nachbarschaft', what: n => `${n} Herzen gesammelt`, base: 2, mul: 2 },
  bosses: { name: 'Bossbezwinger', what: n => `${n} Endgegner besiegt`, base: 1, mul: 2.2 },
  ports: { name: 'Tunnelbauer', what: n => `${n} Kabel durchgeführt`, base: 4, mul: 2.2 },
  moves: { name: 'Nomade', what: n => `${n} Mal umgezogen`, base: 1, mul: 2 },
};
export const stickNeed = (k, l) => { const v = STICKERS[k].base * STICKERS[k].mul ** l, p = 10 ** Math.max(0, Math.floor(Math.log10(v)) - 1); return Math.max(l + 1, Math.round(v / p) * p); };
export const stickCores = l => Math.min(3, Math.floor(l / 2));
// Zeichnungen: erst alles dick in Weiß (Stanzrand), dann in Tinte, dann die Farbe
const Y = '#ffd92e', P = '#ff2f6d', C = '#12dfff', L = '#8d5bff', G = '#3dff9e', O = '#ff8a1f', W = '#fff', K = '#0b0914', D = '#2a1f5c';
const p = (d, f) => `<path d="${d}" fill="${f}"/>`, c = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`, eyes = (x, y, s = 1, g = 15) => [0, 1].map(i => `<ellipse cx="${x + i * g * s}" cy="${y}" rx="${6 * s}" ry="${7.5 * s}" fill="#fff" stroke="${K}" stroke-width="2.4"/><circle cx="${x + i * g * s + 1.6 * s}" cy="${y + 1.4 * s}" r="${2.9 * s}" fill="${K}"/>`).join(''), grin = (x, y, w) => `<path d="M${x} ${y}q${w / 2} ${w * .75} ${w} 0z" fill="#fff" stroke="${K}" stroke-width="2.6" stroke-linejoin="round"/>`;
// [Form mit Rand, Gesicht und Glanz ohne Rand]
const ART = {
  ocs: [p('M14 88V58h18v30z', C) + p('M36 88V38h20v50z', G) + p('M60 88V52h18v36z', Y) + p('M20 34L48 8l28 26H61v10H36V34z', P), eyes(39, 57, .85, 16) + grin(40, 69, 13)],
  cables: [p('M30 12h9v18h-9zM57 12h9v18h-9z', '#cfd6e4') + p('M22 28h52v24c0 14-10 20-18 22v6c0 8 14 4 22 2l3 10c-16 5-36 5-36-12v-6c-12-2-23-9-23-22z', O), eyes(39, 43, .95, 18) + grin(42, 56, 12)],
  sorted: [p('M30 92V74L14 56c-4-6 3-12 8-8l8 8V18c0-8 11-8 11 0v22-30c0-8 11-8 11 0v30-24c0-8 11-8 11 0v28-16c0-7 10-7 10 0v36c0 12-6 16-8 28z', C), eyes(41, 58, .85, 17) + grin(43, 70, 12) + `<path d="M34 86h29" stroke="${P}" stroke-width="6"/>`],
  repairs: [p('M70 8a22 22 0 00-24 29L14 69a12 12 0 1017 17l32-32a22 22 0 0029-24L78 44 62 38 56 22z', L) + p('M12 14l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z', Y), eyes(51, 44, .8, 16) + `<circle cx="23" cy="78" r="4.500" fill="${K}"/>`],
  srank: [p('M50 2l11 14 17-6 1 18 17 5-9 15 11 14-17 6 1 18-18-3-9 16-13-13-15 10-4-17-18 0 7-17-14-12 16-9-3-18 18 2z', Y), `<path d="M66 34c-4-8-30-10-31 5 0 16 28 8 28 21 0 9-22 9-28-1" fill="none" stroke="${K}" stroke-width="17" stroke-linecap="round"/><path d="M66 34c-4-8-30-10-31 5 0 16 28 8 28 21 0 9-22 9-28-1" fill="none" stroke="${P}" stroke-width="10" stroke-linecap="round"/>`],
  jobs: [p('M36 26V14h30v12h-8v-5H44v5z', D) + p('M10 26h82v56l-8 8H10z', P) + p('M43 50h16v12H43z', Y), `<path d="M10 52h32M60 52h32" stroke="${K}" stroke-width="3"/>` + eyes(39, 39, .95, 22) + grin(42, 70, 17)],
  ghosts: [p('M50 8c22 0 32 16 32 36v44l-11-9-10 11-11-10-10 10-11-11-11 9V44C18 24 28 8 50 8z', '#d9f7ff') + p('M74 14l12-8-2 12 10 4-12 6z', Y), `<path d="M33 34l12 12m0-12L33 46M57 34l12 12m0-12L57 46" stroke="${K}" stroke-width="5" stroke-linecap="round"/><path d="M42 60q9-9 18 0" fill="none" stroke="${K}" stroke-width="4" stroke-linecap="round"/><ellipse cx="29" cy="55" rx="5" ry="3" fill="${P}"/><ellipse cx="73" cy="55" rx="5" ry="3" fill="${P}"/>`],
  melts: [p('M50 2c4 12 20 14 14 30H37C30 22 46 16 50 2z', O) + p('M24 32h54c10 18 12 38 4 58H20c-8-20-6-40 4-58z', L), eyes(41, 47, .95, 20) + `<path d="M28 62h46v20H28z" fill="${O}" stroke="${K}" stroke-width="3"/><path d="M29 62l6 8 6-8 6 8 6-8 6 8 6-8 6 8 3-8" fill="#fff" stroke="${K}" stroke-width="2"/>`],
  cranks: [c(44, 54, 38, C) + p('M38 48l32-36 12 9-32 38z', Y) + c(80, 14, 11, P), c(44, 54, 25, D) + `<path d="M25 66a22 22 0 0138-24" fill="none" stroke="${G}" stroke-width="6"/>` + eyes(36, 57, .85, 18) + grin(37, 69, 14)],
  cleaned: [p('M20 14l12 10h22l12-10v24l8 14v32l-6 8H18l-6-8V52l8-14z', P) + c(84, 26, 8, C) + c(92, 48, 5, C) + c(80, 8, 5, C), eyes(35, 48, .95, 17) + grin(33, 64, 21) + `<path d="M20 84h46" stroke="${Y}" stroke-width="6"/>`],
  sprays: [p('M34 34q0-12 14-14h10q14 2 14 14v58H34z', L) + p('M46 6h14v14H46z', Y) + p('M6 6l32 8-32 10z', P) + c(12, 40, 6, C) + c(20, 56, 4, G), `<path d="M35 42h36M35 84h36" stroke="${Y}" stroke-width="6"/>` + eyes(45, 57, .9, 17) + grin(46, 70, 14)],
  bestRun: [p('M50 4c6 16 30 26 30 54a30 32 0 01-60 0c0-12 6-20 12-26 0 8 4 12 8 14C38 32 40 16 50 4z', O) + p('M50 46c4 8 16 14 16 26a16 17 0 01-32 0c0-12 12-18 16-26z', Y), eyes(41, 66, .85, 18) + grin(43, 78, 14)],
  earned: [p('M36 8h30l-6 16H42z', O) + p('M40 24h22c20 14 32 34 28 52-3 12-10 14-18 14H30c-10 0-16-4-18-14-4-18 8-38 28-52z', Y), `<path d="M62 48a16 16 0 100 24M50 40v40" fill="none" stroke="${K}" stroke-width="7" stroke-linecap="round"/><path d="M38 24h26" stroke="${P}" stroke-width="5"/>`],
  layers: [c(50, 46, 36, Y) + p('M26 78h48v16H26z', Y) + p('M4 40h14v18H4zM82 40h14v18H82z', P), c(50, 46, 25, D) + eyes(41, 43, .95, 18) + grin(42, 57, 16) + `<path d="M34 86h32" stroke="${P}" stroke-width="6"/><path d="M33 32q6-9 15-9" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`],
  chats: [p('M10 12h80v52H52L30 86l3-22H10z', C) + p('M50 24c8-14 30-6 24 10-4 9-14 15-24 24-10-9-20-15-24-24-6-16 16-24 24-10z', P), eyes(42, 36, .75, 16) + grin(44, 46, 12)],
  bosses: [p('M31 2h38v20h13v9H18v-9h13z', D) + p('M12 34h76l-4 44H16z', O) + p('M42 78h16l5 9-13 13-13-13z', P), `<path d="M33 18h34" stroke="${Y}" stroke-width="6"/><path d="M21 42h58l-3 28H24z" fill="${K}"/><path d="M31 48l10 10m0-10L31 58M59 48l10 10m0-10L59 58" stroke="${W}" stroke-width="4.500" stroke-linecap="round"/><path d="M40 66q5-5 10 0t10 0" fill="none" stroke="${W}" stroke-width="3.500" stroke-linecap="round"/>`],
  ports: [p('M6 26c16 0 18 0 26 8v14c-8-6-14-6-26-6z', P) + p('M94 74c-16 0-18 0-26-8V52c8 6 14 6 26 6z', C) + p('M28 12h44v76H28z', '#5b4b96') + p('M36 24h28v52H36z', D) + p('M37 25h5v20h-5zM45 25h5v18h-5zM53 25h5v20h-5zM37 75h5V57h-5zM45 75h5V59h-5zM53 75h5V57h-5z', Y), eyes(42, 46, .85, 17) + grin(42, 57, 14)],
  moves: [p('M6 28h52v48H6z', G) + p('M58 40h20l16 18v18H58z', Y) + c(26, 78, 12, D) + c(74, 78, 12, D), eyes(24, 46, .95, 18) + grin(25, 60, 15) + `<path d="M66 46h10l9 11H66z" fill="${C}" stroke="${K}" stroke-width="2.6"/>` + c(26, 78, 4.5, W) + c(74, 78, 4.5, W)],
};
let uid = 0; export function sticker(k, l) { const [a, f] = ART[k], id = 'sk' + uid++; if (!l) return `<svg class="sk off" viewBox="-8 -8 116 116"><g stroke="#55507a" stroke-width="3" stroke-dasharray="7 6" stroke-linejoin="round">${a.replace(/fill="[^"]*"/g, 'fill="#1a1633"')}</g></svg>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" class="sk${l >= 4 ? ' holo' : ''}" viewBox="-8 -8 116 116"><defs><pattern id="${id}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="3" cy="3" r="1.500" fill="#0b0914" opacity=".3"/></pattern><linearGradient id="${id}h" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".0"/><stop offset=".4" stop-color="#9ffcff" stop-opacity=".55"/><stop offset=".55" stop-color="#ffb3f2" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><clipPath id="${id}c"><path d="M-8 52h116v56H-8z"/></clipPath></defs><g stroke="${l >= 6 ? '#ffd92e' : '#fff'}" stroke-width="15" stroke-linejoin="round">${a}</g><g stroke="#0b0914" stroke-width="6.500" stroke-linejoin="round">${a}</g><g>${a}</g><g clip-path="url(#${id}c)">${a.replace(/fill="[^"]*"/g, `fill="url(#${id})"`)}</g>${l >= 4 ? `<g class="hl">${a.replace(/fill="[^"]*"/g, `fill="url(#${id}h)"`)}</g>` : ''}${f}</svg>`; }
export const ALBUM = { // Methoden für die Simulation
  stickLv(k) { return this.s.stick?.[k] || 0; },
  checkStickers() { const s = this.s; s.stick ||= {}; const got = []; for (const k in STICKERS) { const v = s.stats[k] || 0; while (v >= stickNeed(k, this.stickLv(k))) { const l = s.stick[k] = this.stickLv(k) + 1; this.addCores(stickCores(l)); got.push({ k, l, name: STICKERS[k].name, core: stickCores(l) }); } } if (got.length) this.emit('sticker', got); return got; },
};

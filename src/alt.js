// Spielstände von vor 7.0 übernehmen: nichts Gebautes geht verloren. Level, Geld, Implantate und Kerne werden auf die neue Rechnung umgestellt.
import { ITEMS, LEVEL_XP, MAXLV, EIN, LPO, ortOf } from './data.js';
import { TAFEL, REIHE } from './koennen.js';
// Früher: ab welchem Level es CPU und RAM der Stufe gab und was beide zusammen kosteten
const TEILE = [[1, 75], [3, 530], [5, 4200], [8, 39000], [10, 33e4], [12, 225e4], [14, 13e6], [16, 78e6], [19, 5e8], [21, 36e8], [24, 26e9]];
const IMPL = { price: [250, 4.2], paste: [200, 3.6], volt: [1500, 8], repair: [180, 3.5], sort: [220, 3.4], ice: [600, 4], fan: [350, 4], tank: [200, 3.8], route: [500, 7], suit: [400, 4], learn: [700, 4.4], deal: [2500, 6], legs: [300, 4], buf: [200, 3.6], grab: [1500, 14] };
// Welche Fähigkeit am ehesten dem alten Implantat entspricht
const WIRD = { route: ['instinkt', 'weit', 'griff'], legs: ['beine'], tank: ['schwung'], fan: ['luft'], ice: ['ruhe'], repair: ['werk'], volt: ['sanft'], deal: ['rabatt'], suit: ['atem'], sort: ['finger'] };
export function uebernahme(s) {
  if (s.v >= 7) return null; s.v = 7; const alt = s.level || 1, t = TEILE.filter(q => q[0] <= alt).length, f = (ITEMS['cpu' + t].price + ITEMS['ram' + t].price) / TEILE[t - 1][1], own = Math.max(s.room || 0, s.home?.own || 0);
  const lv = Math.min(MAXLV, Math.max(alt, LPO * own + 1, ITEMS['cpu' + t].lvl, ...(s.ents || []).flatMap(e => e.devs || []).flatMap(d => Object.values(d.parts || {})).map(k => ITEMS[k]).filter(q => q && ['cpu', 'ram'].includes(q.part) && !q.v).map(q => Math.min(q.lvl, alt + 6)))), c = ortOf(lv), kern = EIN[Math.max(0, c - 1)] * .5;
  let imp = 0; for (const k in s.up || {}) if (IMPL[k]) for (let i = 0; i < s.up[k]; i++) imp += IMPL[k][0] * IMPL[k][1] ** i; const geld = s.credits || 0, cores = s.cores || 0;
  s.credits = Math.round((geld + imp) * f + cores * kern); s.tafel = {}; s.tat = {}; s.erst = {}; s.m = {}; s.zeit = {}; if (alt >= 4 || s.stats?.moves > 0) s.alt = 1; s.level = lv; s.xp = LEVEL_XP[lv - 1];
  let n = lv; for (const k in WIRD) for (let i = 0; i < Math.min(s.up?.[k] || 0, WIRD[k].length); i++) { const q = WIRD[k][i]; if (n > 0 && lv >= REIHE[TAFEL[q].r] && (!TAFEL[q].b || s.tafel[TAFEL[q].b])) { s.tafel[q] = 1; n--; } } // was man schon konnte, steckt gleich auf der Tafel
  for (const j of s.jobs || []) { j.pay = Math.round(j.pay * f); j.t0 = 300; } s.offers = []; for (const m of s.mess || []) m.v = Math.round((m.v || 12) * Math.min(f, 50));
  for (const k in s.net?.d || {}) { const q = s.net.d[k]; q.l = Math.min(10, q.l); } if (s.alt && !s.inv?.d_melt && !(s.ents || []).some(e => e.item === 'd_melt')) (s.inv ||= {}).d_melt = 1; // die Schmelze gab es schon früh, wer weiterspielt, behält sie
  s.peakS = (s.ents || []).flatMap(e => e.devs || []).filter(d => /^srv/.test(d.item)).length; if (s.alt) s.tix = { L: [], t: 30, was: [] }; if (!own && !['clean', 'gen', 'rack', 'parts', 'cable', 'dist', 'oc', 'job1', 'infra', 'two', undefined, ''].includes(s.qid)) s.qid = s.alt ? 'wohn' : 'ticket'; delete s.up; delete s.cores; delete s.skill; delete s.cry;
  return { alt, lv, geld: s.credits, cores, imp: imp > 0, punkte: lv, steckt: Object.keys(s.tafel).length, own };
}

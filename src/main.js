import * as THREE from 'three';
import { Game, newState, info, isServer, baseId, boundsOf, centerOf, footprint, DIRS } from './sim.js';
import { World, TABLE, BINS } from './world.js';
import { SortGame, comic } from './sortgame.js';
import { Drones, Ghost } from './buddies.js';
import { Courier } from './courier.js';
import { sticker } from './stickers.js';
import { SKILLS } from './grow.js';
import { FixGame, FIX } from './fixgame.js';
import { UI, $, nf, cr, itemName } from './ui.js';
import * as snd from './audio.js';
import { SCENES, ACTIONS, WEATHER, labTick } from './lab.js';
import { VERSION, G, CELL, U, RACK_U, RACK_BASE, RACK_H, ITEMS, CABLE, CABLE_COST } from './data.js';

const KEY = 'datapunk.save', BACK = 'datapunk.backup', OKEY = 'datapunk.opts', V = (x, y, z) => new THREE.Vector3(x, y, z);
const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const opts = { sens: 1, fov: 72, all: 1, sfx: .6, music: .3, rain: .3, hum: .25, quality: 1, refl: 1, flash: 1, fx: 1, hud: 1, inv: 0, bob: 1, mini: 1, ...read(OKEY) };
let saved = read(KEY), game; try { game = new Game(saved?.v ? saved : undefined); } catch (e) { console.error('Spielstand defekt, Kopie liegt unter datapunk.broken', e); localStorage.setItem('datapunk.broken', localStorage.getItem(KEY)); saved = null; game = new Game(); }
await Promise.all([500, 700].map(w => document.fonts.load(`${w} 20px "Chakra Petch"`))).catch(() => {});
const world = new World($('c'), game), cam = world.cam;
const pl = { p: V(3.6, 1.66, 4.6), yaw: 0, pitch: -.06, bob: 0, low: false, duck: 0, v: { x: 0, z: 0 }, lean: 0, run: 0 }, TAU = Math.PI * 2, keys = {}; let playing = false, noSave = false, marked = null;
const save = () => { if (!noSave) localStorage.setItem(KEY, JSON.stringify(game.s, (k, v) => k === 'q' ? undefined : v)); };
const applyOpts = () => { cam.fov = opts.fov; world.quality = opts.quality; world.refl = opts.refl; world.city.flashK = opts.flash ? 1 : .12; world.resize(); for (const k of ['all', 'sfx', 'music', 'rain', 'hum']) snd.setVol(k, opts[k]); document.documentElement.style.setProperty('--hs', opts.hud); world.grade.enabled = !!opts.fx; };

const labReset = () => { cancel(); if (courier.on) courier.stop(); pl.low = false; sg.leave(); fx.leave(); pl.p.set(3.6, 1.66, 4.6); pl.yaw = 0; world.syncAll(); sel = 'hand'; drawHot(); ui.fresh(); save(); };
const ui = new UI(game, { opts, canBack: () => !!game.s.lab?.scene && !!read(BACK), lab(a, k, v) { game.s.lab ||= {};
    if (a === 'scene') { const lab = game.s.lab; if (!lab.scene) { save(); localStorage.setItem(BACK, localStorage.getItem(KEY)); } game.s = SCENES[k][2](); game.s.lab = { ...lab, scene: 1 }; // eigener Stand wird vor der ersten Szene gesichert
      game.rebuild(); if (!game.s.offers.length) game.rollOffers(); labReset(); closeTerm(); ui.say(`<b>${SCENES[k][0]}</b>${SCENES[k][1]}`, 'lvl', 2200); return true; }
    if (a === 'back') { const r = read(BACK); if (!r) return 'Es gibt keinen gesicherten Stand.'; game.s = new Game(r).s; game.rebuild(); labReset(); closeTerm(); ui.say('<b>Willkommen zurück</b>Dein eigener Stand ist wieder da', 'lvl', 2200); return true; }
    if (a === 'speed') { game.s.lab.speed = +k; return true; } if (a === 'wx') { game.s.lab.wx = WEATHER.find(w => w[0] === k)[1]; world.look(game.s.lab); return true; } if (a === 'look') { game.s.lab[k] = v; world.look(game.s.lab); return true; } if (a === 'sw') { const o = game.s.lab; o[k] = o[k] ? 0 : 1; labTick(game); return true; } if (a === 'quest') { game.s.quest = +k; game.questT = -3; return true; }
    for (const G of Object.values(ACTIONS)) if (G[k]) { const r = G[k][1](game); save(); return r; } }, sound: snd.play, img: k => world.thumb(baseId(k)), spin: (k, a) => world.photo(baseId(k), a), close: () => closeTerm(), light: () => world.applyLight(), firm: () => { world.drawSign(); world.scrTm = 0; }, find(id) { marked = id; closeTerm(); ui.toast('Der gelbe Marker führt dich hin', 'good', 2200); }, place(k) { closeTerm(); select(k); }, setting(k, v, el) { opts[k] = v; localStorage.setItem(OKEY, JSON.stringify(opts)); applyOpts(); },
  reset() { cancel(); if (courier.on) courier.stop(); world.syncAll(); sel = 'hand'; closeTerm(); save(); ui.say('<b>Neuer Sektor</b>Leere Garage, frischer Plan', 'lvl', 2600); }, wipe() { noSave = true; localStorage.removeItem(KEY); location.reload(); },
  export: () => btoa(unescape(encodeURIComponent(JSON.stringify(game.s, (k, v) => k === 'q' ? undefined : v)))), import(t) { try { const s = JSON.parse(decodeURIComponent(escape(atob(t.trim())))); if (!s.v || !Array.isArray(s.ents)) return false; new Game(structuredClone(s)); noSave = true; localStorage.setItem(KEY, JSON.stringify(s)); location.reload(); return true; } catch { return false; } } });

// ---------- Ereignisse aus der Simulation ----------
const S = snd.play;
game.on('ent', e => { world.syncEnt(e); }); game.on('entgone', e => world.dropEnt(e)); game.on('cables', () => { world.syncCables(); ringsDirty = true; });
game.on('sort', () => world.syncSort()); game.on('panel', () => { world.syncPanels(); ringsDirty = true; }); game.on('room', () => { world.buildRoom(); world.syncMess(); ui.say(`<b>Mehr Platz</b>${game.room.name}`, 'lvl', 2600); });
game.on('alert', a => { ui.say(a.t, 'bad', 4000); S('alert'); }); game.on('level', l => { ui.say(`<b>Level ${l.level}</b>${l.items.length ? 'Neu: ' + l.items.slice(0, 4).join(', ') : 'Mehr Lohn für Aufträge'}`, 'lvl', 3000); S('level'); world.grade.uniforms.hit.value = 1; });
game.on('quest', q => { S('quest'); world.grade.uniforms.hit.value = 1; ui.say(`<b>Geschafft: ${q.t}</b>${q.c ? '+' + cr(q.c) : ''}${q.items ? ' und Teile im Gepäck' : ''}`, 'good', 2400); ui.coins(innerWidth / 2, innerHeight * .4, 24, 90, 45); ui.hud(); if (ui.isOpen) ui.render(true); save(); });
game.on('mess', () => world.syncMess());
// Drohnen, Datengeist, Können, Kerne
const buddies = new Drones(world, game, (e, from, at) => { S('drone'); if (e.k === 'medic' && at) bang(at, 'REPARIERT!', '+' + cr(e.v), 'sm', 'd'); ui.hud(); });
const ghost = new Ghost(world, { sound: (n, k) => S(n, k), word: (p, a, b, c) => bang(p, a, b, c, 'g'), say: t => ui.say(t, 'gold', 3200), done(caught, gold, p) { const c = game.s.cores, v = game.endGhost(caught, gold); if (v) { bang(p, gold ? 'JACKPOT!' : 'GESCHNAPPT!', `+${cr(v)} und ${game.s.cores - c} ◈`, 'gold', 'g'); ui.coins(innerWidth / 2, innerHeight * .45, 20, 100, 50); world.grade.uniforms.hit.value = 1; save(); } } });
const courier = new Courier(world, { sound: (n, k) => S(n, k), word: (p, a, b, c) => bang(p, a, b, c, 'g'), say: t => ui.say(t, 'gold', 3200), done() { game.courierOn = false; save(); }, open: () => game.courierLoot().map(q => q.v ? { t: '+' + cr(q.v), gold: 1 } : q.core ? { t: '+1 ◈', s: 'Kern', col: '#c9a4ff', gold: 1 } : { t: (q.n > 1 ? q.n + '× ' : '') + itemName(q.k) + '!', s: 'liegt im Gepäck', col: '#12dfff' }) });
// Freier Platz fürs Paket, möglichst nah am Absturzpunkt und nie auf Möbeln
const landing = (x, z) => { const cx = Math.floor(x / .6), cz = Math.floor(z / .6); let b = null; for (let i = 1; i < game.room.w - 1; i++) for (let j = 1; j < game.room.d - 1; j++) { if (game.cells.has(i + ',' + j) || game.messAt.has(i + ',' + j)) continue; const X = (i + .5) * .6, Z = (j + .5) * .6, me = Math.hypot(X - pl.p.x, Z - pl.p.z), v = Math.hypot(i - cx, j - cz) + (me < .9 ? 9 : 0) + Math.max(0, me - 2.6) * 2; if (!b || v < b.v) b = { v, p: [X, Z] }; } return b?.p || [pl.p.x, pl.p.z]; };
game.on('courier', () => courier.spawn(game.room, pl, landing)); game.on('ghost', q => ghost.spawn(q.gold, game.room, { x: pl.p.x, z: pl.p.z, yaw: pl.yaw }));
game.on('skill', q => { S('skill'); ui.say(`<b>${q.name} Stufe ${q.l}</b>${SKILLS[q.k].desc.replace(' je Stufe', '')}${q.core ? ' und 2 ◈' : ''}`, 'good', 2200); if (playing && !mini()) bang(null || aim.p, 'STUFE ' + q.l + '!', q.name, 'sm', 'k'); });
game.on('sticker', L => { world.paintLocker(); S('ghostcatch'); if (L.length > 3) return ui.say(`${sticker(L[0].k, L[0].l)}<div><b>${L.length} neue Sticker</b>Schau ins Album auf dem Tablet</div>`, 'stick', 3600); for (const q of L) ui.say(`${sticker(q.k, q.l)}<div><b>${q.name}${q.l > 1 ? ' Stufe ' + q.l : ''}</b>Neuer Sticker, ◈ ${q.core}</div>`, 'stick', 3000); }); game.on('cores', n => { S('core'); ui.cores?.(n); }); game.on('loyal', q => ui.say(`<b>${q.c} vertraut dir</b>Ab jetzt ${q.n * 4} % mehr Lohn von diesem Kunden`, 'good', 2600));
game.on('rank', q => { const [x, z] = centerOf(q.e), p = V(x * G, 2.1, z * G); ui.say(`<b>Rack-Rang ${q.rank}</b>+${cr(q.v)} und dauerhaft +${{ S: 15, A: 8, B: 3 }[q.rank]} % Leistung`, q.rank === 'S' ? 'lvl' : 'good', 3000); S(q.rank === 'S' ? 'jackpot' : 'level'); world.sweep?.(q.e.id, { S: '#ffc53d', A: '#ff3d7f', B: '#23dcf5' }[q.rank]); bang(p, { S: 'MAKELLOS!', A: 'SAUBER!', B: 'ORDENTLICH!' }[q.rank], 'Rang ' + q.rank, q.rank === 'S' ? 'gold' : 'sm'); ui.coins(innerWidth / 2, innerHeight * .4, 16, 90, 45); });
game.on('jobdone', d => { ui.say(`<b>+${cr(d.v)}</b>${d.j.client} ist zufrieden${d.fast ? '. Express-Bonus!' : ''}`, 'good', 2400); S('jackpot'); ui.coins(innerWidth / 2, innerHeight * .4, 18, 90, 45); });

// ---------- Hotbar ----------
let sel = 'hand', rot = 0; const ORDER = ['energie', 'bau', 'deko', 'server', 'infra', 'kuehl', 'teile', 'job', 'schrott'];
const bar = () => ['hand', ...Object.keys(game.s.inv).sort((a, b) => ORDER.indexOf(info(a).cat) - ORDER.indexOf(info(b).cat) || (a < b ? -1 : 1))];
const select = k => { if (sel !== k) { cancel(); sel = k; S('tick'); } drawHot(); };
function drawHot() { const b = bar(); if (!b.includes(sel)) sel = 'hand'; const i = b.indexOf(sel), from = Math.max(0, Math.min(i - 4, b.length - 9)); $('hot').innerHTML = b.slice(from, from + 9).map((k, j) => `<div class="${k === sel ? 'on' : ''}">${from + j + 1}${k === 'hand' ? '<svg viewBox="0 0 60 60"><path d="M14 30V14h6v12h2V6h7v20h2V8h7v18h2V14h6v24c0 10-6 16-15 16-8 0-12-4-17-14l-6-10 5-3z"/></svg><span>Hand</span>' : `<b>×${game.s.inv[k]}</b><img src="${world.thumb(baseId(k))}" alt=""><span>${info(k).name}${k.includes('|') ? ' +' : ''}</span>`}</div>`).join(''); world.setHand(sel); }
game.on('inv', drawHot); game.on('city', k => { world.city.show(k); ui.toast('Schau aus dem Fenster', 'good', 1800); }); world.city.sound = snd.city;

// ---------- Zielen ----------
const REACH = 3.2; let aim = {}, cab = null, hold = 0, holdOn = null, down = false, dragPort = false, ringsDirty = true, moving = null, xT = 0, vT = 0, vId = null, combo = 0, comboT = 0, shake = 0;
function rayBox(o, d, b) { let t0 = -1e9, t1 = 1e9, ax = 0; const O = [o.x, o.y, o.z], D = [d.x, d.y, d.z]; for (let i = 0; i < 3; i++) { if (Math.abs(D[i]) < 1e-8) { if (O[i] < b[i] || O[i] > b[i + 3]) return null; continue; } let a = (b[i] - O[i]) / D[i], c = (b[i + 3] - O[i]) / D[i]; if (a > c) [a, c] = [c, a]; if (a > t0) { t0 = a; ax = i; } t1 = Math.min(t1, c); } if (t0 > t1 || t0 < 0) return null; const n = [0, 0, 0]; n[ax] = -Math.sign(D[ax]); return { t: t0, n }; }
const entBox = e => { const b = boundsOf(e); return [b.x0 * G, 0, b.z0 * G, b.x1 * G, b.y1 * G, b.z1 * G]; };
const STATIC = [{ k: 'cmd', b: [.36, 0, 0, 3.34, 2.02, .29] }, { k: 'table', b: [TABLE.x0, 0, TABLE.z0, TABLE.x1, TABLE.y, TABLE.z1] }];
function look() {
  const o = cam.getWorldPosition(V()), d = cam.getWorldDirection(V()), a = { o, d, t: 99 }, W = game.room.w * .6, D = game.room.d * .6;
  // Raumhülle
  for (const [i, lo, hi] of [['x', 0, W], ['y', 0, 3], ['z', 0, D]]) { if (Math.abs(d[i]) < 1e-6) continue; const s = d[i] > 0 ? hi : lo, t = (s - o[i]) / d[i]; if (t > 0 && t < a.t) { a.t = t; a.n = [0, 0, 0]; a.n['xyz'.indexOf(i)] = d[i] > 0 ? -1 : 1; a.kind = i === 'y' ? (d.y < 0 ? 'floor' : 'ceil') : 'wall'; a.surf = s; } }
  for (const s of STATIC) { const h = rayBox(o, d, s.b); if (h && h.t < a.t) Object.assign(a, h, { kind: s.k, surf: null }); }
  for (const e of game.s.ents) { const h = rayBox(o, d, e.kind === 'tray' ? [e.cx * .6, 2.38, e.cz * .6, e.cx * .6 + .6, 2.45, e.cz * .6 + .6] : entBox(e)); if (h && h.t < a.t) Object.assign(a, h, { kind: e.kind, e, surf: 1 }); }
  a.p = o.clone().addScaledVector(d, a.t);
  if (a.kind === 'rack') { const [cx, cz] = centerOf(a.e), q = DIRS[a.e.rot], u = (a.p.x / G - cx) * q.u[0] + (a.p.z / G - cz) * q.u[1]; a.front = a.n[0] === q.n[0] && a.n[2] === q.n[1]; a.slot = Math.floor((a.p.y / G - RACK_BASE) / U); if (a.front && Math.abs(u) <= 12.5) { a.inner = true; a.dev = a.e.devs.find(x => a.slot >= x.slot && a.slot < x.slot + info(x.item).u); } }
  const near = (p, r) => { const v = p.clone().sub(o), t = v.dot(d); return t > 0 && t < Math.min(REACH, a.t + .12) ? v.addScaledVector(d, -t).length() / r : 9; };
  if (a.t < REACH + .3 && a.surf != null) { let best = 1; for (const p of game.ports) { if (Math.abs(p.g[0] * G - a.p.x) > .1 || Math.abs(p.g[1] * G - a.p.y) > .1 || Math.abs(p.g[2] * G - a.p.z) > .1) continue; if (cab && !(game.compatible(cab.port, p))) continue; const q = near(V(...p.g).multiplyScalar(G), cab ? .036 : .024); if (q < best) { best = q; a.port = p; } } }
  if (!cab && !a.port && sel === 'hand' && a.t < REACH + 3) { let best = .016; const s1 = o.clone(), s2 = o.clone().addScaledVector(d, Math.min(REACH, a.t + .05)), ray = new THREE.Ray(o, d), q = V(); for (const c of game.s.cables) for (let i = 1; i < c.pts.length; i++) { const x = V(...c.pts[i - 1]).multiplyScalar(G), y = V(...c.pts[i]).multiplyScalar(G), dist = Math.sqrt(ray.distanceSqToSegment(x, y, q)); if (dist < best && q.distanceTo(o) < s2.distanceTo(s1)) { best = dist; a.cable = c; } } }
  for (const b of BINS) { const h = rayBox(o, d, [b.x - .21, .9, b.z - .27, b.x + .21, 1.17, b.z + .27]); if (h && h.t < a.t) Object.assign(a, h, { kind: 'table', surf: null, p: o.clone().addScaledVector(d, h.t) }); } // Fresser gehören zum Tisch
  for (const m of game.s.mess) { const x = (m.cx + .5) * .6, z = (m.cz + .5) * .6, h = rayBox(o, d, [x - .27, 0, z - .27, x + .27, .4, z + .27]); if (h && h.t < a.t && h.t < REACH) { a.t = h.t; a.kind = 'mess'; a.mess = m; a.surf = null; a.p = o.clone().addScaledVector(d, h.t); } }
  a.reach = a.t < REACH; return a;
}
function snap(a) { // Blickpunkt auf das Kabelraster legen
  if (a.surf == null || a.kind === 'ceil' || a.t > REACH + .8) return null; const g = [a.p.x, a.p.y, a.p.z].map(v => Math.round(v / G)), ax = a.n.findIndex(v => v), W = game.room.w * CELL, D = game.room.d * CELL;
  if (a.kind === 'tray') g[1] = 97; else g[ax] += a.n[ax]; g[0] = Math.max(1, Math.min(W - 1, g[0])); g[1] = Math.max(1, Math.min(118, g[1])); g[2] = Math.max(1, Math.min(D - 1, g[2])); return { g, ax: a.kind === 'tray' ? 1 : ax };
}

// ---------- Kabel ----------
function startCable(p) { cab = { port: p, pts: [p.g], cur: p.g, prev: null, alt: 0, color: opts['col_' + p.type] || 0, stack: [] }; ringsDirty = true; S('bend'); }
function cancel() { cab = null; moving = null; world.setPreview(null); world.dot.visible = false; ringsDirty = true; }
// Kabel-Instinkt: ab Stufe 1 im selben Rack, ab Stufe 2 überall
function instinct(p, q) { const L = game.up('route'), a = game.dev.get(+p.uid)?.e, b = game.dev.get(+q.uid)?.e; return L > 1 || L > 0 && a && a === b; }
// Reißverschluss (G): verkabelt Server für Server, jedes Kabel ein Klick
let zip = null;
function zipTargets() { if (!aim.reach || aim.kind !== 'rack' || game.up('route') < 3) return []; const k = d => info(d.item).kind, own = aim.dev && /^(pdu|switch)$/.test(k(aim.dev)) ? [aim.dev] : aim.e.devs.filter(d => /^(pdu|switch)$/.test(k(d))); return own; }
function startZip() { const L = zipTargets(); if (!L.length) return game.up('route') < 3 && aim.kind === 'rack' && ui.toast('Dafür brauchst du Kabel-Instinkt Stufe 3', '', 2000); cancel(); select('hand'); zip = { L: L.slice(), t: 0, n: 0, on: onCount(), e: aim.e }; }
function zipStep(dt) {
  if (!zip || (zip.t -= dt) > 0) return; zip.t = Math.max(.07, .2 - zip.n * .008); while (zip.L.length) { const r = game.zipNext(zip.L[0]); if (!r) { zip.L.shift(); continue; } const c = game.addCable(r.a, r.b, r.pts, opts['col_' + game.port.get(r.a).type] || 0); if (c.err) { ui.toast(c.err, 'bad'); zip.L = []; break; } zip.n++; S('plug', c.c.q.stars); S('bend', zip.n); const at = V(...game.port.get(r.b).g).multiplyScalar(G); world.burst(at, CABLE[c.c.type].colors[c.c.color], 8, .5); return; }
  if (zip.n) { bang(devPos(zip.e.devs[0] || {}) || aim.p, zip.n > 3 ? 'RRRATSCH!' : 'ZACK!', zip.n + (zip.n > 1 ? ' Kabel sitzen' : ' Kabel sitzt'), 'gold'); S('jackpot'); world.grade.uniforms.hit.value = .8; } else ui.toast('Hier ist schon alles verkabelt', '', 1800); if (onCount() > zip.on) S('online'); zip = null; save();
}
// Comicwort an einem Punkt im Raum
function bang(p, a, b = '', cls = 'sm', slot = 'w') { if (!p || !playing || mini()) return; const q = p.clone().project(world.cam); if (q.z > 1 || Math.abs(q.x) > 1.1 || Math.abs(q.y) > 1.1) q.set(0, .1, 0); comic({ x: (q.x + 1) / 2 * innerWidth, y: (1 - q.y) / 2 * innerHeight - 46 }, a, b, cls, slot); }
function planCable() {
  const end = aim.port, s = end ? { g: end.g } : snap(aim), k = s ? s.g + '|' + (end?.key || '') + '|' + cab.alt + '|' + cab.cur + '|' + keys.ShiftLeft : ''; if (k === cab.k) return; cab.k = k; cab.plan = null; if (!s) { world.setPreview(cab.pts.length > 1 ? cab.pts : null, cab.port.type, '#9fb4bb'); return; }
  let g = s.g; const kA = cab.port.key, kB = end?.key;
  if (!end && !keys.ShiftLeft) { let best = 1e9; const c = [0, 1, 2].filter(i => i !== s.ax); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const q = s.g.slice(); q[c[0]] += i; q[c[1]] += j; if (q.some(v => v < 1)) continue; const r = game.routes(cab.prev, cab.cur, q, cab.port.type, kA, kB)[0], v = (r?.cost || 0) + (Math.abs(i) + Math.abs(j)) * .7; if (v < best) { best = v; g = q; } } }
  const R = game.routes(cab.prev, cab.cur, g, cab.port.type, kA, kB); if (end && !cab.stack.length && instinct(cab.port, end)) { const sm = game.smart(kA, kB); if (sm) R.unshift({ pts: sm.pts, auto: true }); } if (!R.length) return; const r = R[cab.alt % R.length], pts = Game.simplify([...cab.pts, ...r.pts.slice(1)]); if (pts.length < 2) return; const q = game.judge(game.evalPath(pts, cab.port.type, kA, kB)); cab.plan = { g, pts, raw: r.pts, q, end, auto: r.auto }; world.setPreview(pts, cab.port.type, q.stars === 3 ? '#3dff9e' : q.stars === 2 ? '#ffd23f' : '#ff5367');
  world.dot.visible = true; world.dot.position.set(...g).multiplyScalar(G);
}
function clickCable() {
  planCable(); const p = cab.plan; if (!p) return S('bad'); if (p.end) { const wasOn = onCount(), r = game.addCable(cab.port.key, p.end.key, p.pts, cab.color); if (r.err) { ui.toast(r.err, 'bad'); return S('bad'); }
    const st = r.c.q.stars; S('plug', st); const e = V(...p.end.g).multiplyScalar(G), mates = game.matesOf(r.c).size; if (mates && r.c.q.join > 11) bang(e, 'ZACK!', `Strang aus ${mates + 1} Kabeln ${starTxt(st)}`, st === 3 ? 'gold sm' : 'sm'); else if (r.c.br) bang(e, 'HOPP!', `Brücke gesetzt ${starTxt(st)}`, st === 3 ? 'gold sm' : 'sm'); else bang(e, ['AUTSCH!', 'NAJA!', 'KLICK!', 'PERFEKT!'][st], starTxt(st), ['bad sm', 'bad sm', 'sm', 'gold sm'][st]); if (st === 3) world.grade.uniforms.hit.value = .6; world.burst(e, CABLE[r.c.type].colors[r.c.color], st === 3 ? 26 : 12, .6); cancel(); live(wasOn, e); save(); return; }
  if (p.g.every((v, i) => v === cab.cur[i])) return; cab.stack.push({ pts: cab.pts, cur: cab.cur, prev: cab.prev }); cab.pts = p.pts; cab.prev = p.raw.at(-2); cab.cur = p.g; cab.alt = 0; cab.k = ''; S('bend', cab.pts.length);
}
const onCount = () => [...game.dev.values()].filter(x => isServer(x.d) && x.d.on).length;

// ---------- Aktionen ----------
function plan() { // Was würde ein Klick mit dem gewählten Gegenstand tun?
  if (sel === 'hand' || aim.mess || info(sel).kind === 'bridge') return null; const it = info(sel), k = baseId(sel);
  if (k === 'rack' || k === 'tray' || it.kind === 'chiller' || it.kind === 'gen' || it.kind === 'deko') { const one = it.kind === 'deko', t = k === 'tray' && aim.d.y > .05 ? (2.4 - aim.o.y) / aim.d.y : aim.d.y < -.05 ? Math.min(-aim.o.y / aim.d.y, aim.kind === 'floor' ? 99 : aim.t) : aim.t, p = aim.o.clone().addScaledVector(aim.d, Math.min(t, 5)); let cx, cz; if (k === 'tray' || one) { cx = Math.floor(p.x / .6); cz = Math.floor(p.z / .6); } else { cx = Math.round(p.x / .6 - (rot % 2 ? .5 : 1)); cz = Math.round(p.z / .6 - (rot % 2 ? 1 : .5)); }
    const ok = game.canPlace(sel, cx, cz, rot), f = k === 'tray' ? [[cx, cz]] : footprint(cx, cz, rot, one), h = k === 'rack' ? 2.2 : k === 'tray' ? .07 : it.h || 1.4, xs = f.map(c => c[0]), zs = f.map(c => c[1]), w = Math.max(...xs) - Math.min(...xs) + 1, d = Math.max(...zs) - Math.min(...zs) + 1; return { type: 'place', ok, cx, cz, ghost: { ok, dir: k === 'tray' ? null : DIRS[rot].n, pos: V((Math.min(...xs) + w / 2) * .6, k === 'tray' ? 2.41 : h / 2, (Math.min(...zs) + d / 2) * .6), size: V(w * .6, h, d * .6) } }; }
  if (it.u && aim.kind === 'rack' && aim.front && aim.reach) { const free = [aim.slot, aim.slot + 2, aim.slot - 2].map(s => Math.max(0, Math.min(RACK_U - it.u, s))).map(s => s - s % 2), s = free.find(s => game.slotFree(aim.e, s, it.u)), sl = s ?? free[0]; return { type: 'mount', ok: s !== undefined, slot: s, ghost: { ...devBox(aim.e, sl, it.u), ok: s !== undefined } }; }
  if (it.part && aim.dev && aim.reach) { const d = aim.dev; return { type: 'part', dev: d, ok: isServer(d) && it.tier <= info(d.item).max && d.parts[it.part] !== sel, ghost: null }; }
  if ((k === 'scrap' || k === 'shards') && aim.kind === 'table' && aim.reach) return { type: 'sort', ok: !game.s.sort }; return null;
}
const devBox = (e, slot, u) => { const [x, z] = centerOf(e), n = DIRS[e.rot].n, w = .6, d = .5; return { pos: V(x * G + n[0] * .06, (RACK_BASE + (slot + u / 2) * U) * G, z * G + n[1] * .06), size: e.rot % 2 ? V(d, u * U * G, w) : V(w, u * U * G, d) }; };
const devPos = d => { const { e } = game.dev.get(d.id), n = DIRS[e.rot].n; return devBox(e, d.slot, 2).pos.add(V(n[0] * .28, 0, n[1] * .28)); };
function harvest(d) {
  const { e } = game.dev.get(d.id), L = game.up('grab'), list = L === 2 ? e.devs : L === 1 ? e.devs.filter(x => Math.abs(x.slot - d.slot) <= 2) : [d]; let v = 0;
  for (const x of list) if (game.canHarvest(x)) { v += game.harvest(x, combo); world.burst(devPos(x), '#ffe14d', 9, .7); } if (v) { S('harvest', combo); combo++; comboT = 1.6; ui.float('+' + cr(Math.max(1, v)) + (combo > 2 ? '  ×' + combo : ''), combo > 5); }
}
const sick = () => aim.reach && !aim.mess ? aim.dev && game.broken(aim.dev.id) ? aim.dev.id : aim.e && game.broken(aim.e.id) ? aim.e.id : null : null; // gestörtes Gerät im Blick
function press() {
  if (mini()) return mini().press(); tapT = performance.now(); if (ghost.on && ghost.hit(world.cam, pl)) return; if (courier.on && !cab && !moving && courier.hit(world.cam, pl)) return; down = true; aim = look(); if (opts.mini && !cab && !moving && sick()) { down = false; return startFix(sick()); } if (game.s.sort && aim.kind === 'table' && aim.reach && !cab && !moving) { down = false; return sg.enter(); } if (aim.e?.item === 'd_melt' && aim.reach && !cab && !moving && (sel === 'hand' || info(sel).part)) return startMelt(aim.e.id); if (aim.e?.item === 'd_game' && aim.reach && !cab && !moving && sel === 'hand') { down = false; stand(); return fx.open(aim.e.id, 'arcade'); } if (cab) return clickCable(); if (moving) { down = false; return drop(); } const P = plan();
  if (P) { if (!P.ok) { S('bad'); if (P.type === 'part' && isServer(P.dev)) ui.toast(game.install(P.dev, sel).err || '', 'bad'); return; }
    if (P.type === 'place') { game.place(sel, P.cx, P.cz, rot); S('place'); const e = game.s.ents.at(-1), kd = e.kind, at = P.ghost.pos.clone().setY(kd === 'tray' ? 2.3 : 1); if (kd !== 'tray') world.pop(e.id); bang(at, { rack: 'RUMMS!', gen: 'WUMM!', chiller: 'BRRR!', deko: 'TADA!', tray: 'KLACK!' }[kd] || 'RUMMS!', '', 'sm'); } if (P.type === 'mount') { const d = game.mount(aim.e, sel, P.slot) || aim.e.devs.at(-1), nx = d && devPos(d); S('mount'); if (d) { world.pop(aim.e.id, d.id); bang(nx, 'KLACK!', '', 'sm'); world.burst(nx, '#9fdcf0', 12, .5); } }
    if (P.type === 'part') { const on = onCount(); game.install(P.dev, sel); S('mount'); world.burst(devPos(P.dev), '#3dff9e', 10, .5); bang(devPos(P.dev), 'KLICK!', '', 'sm'); live(on, devPos(P.dev)); } if (P.type === 'sort') { game.startSort(sel); sel = 'hand'; down = false; sg.enter(); } drawHot(); save(); return; }
  if (aim.kind === 'cmd' && aim.reach) { down = false; return openTerm('cmd'); } if (sel !== 'hand') return;
  if (aim.port && aim.reach) { const c = game.used.get(aim.port.key); if (!c) { startCable(aim.port); dragPort = true; return; } if (!game.broken(aim.dev?.id)) { const other = game.port.get(c.a === aim.port.key ? c.b : c.a); game.removeCables([c]); S('unplug'); startCable(other); return; } }
}
function startMelt(uid) { if (!game.meltList().some(m => m.ok)) { S('bad'); return ui.toast(game.meltList().length ? 'Für diese Teile fehlt dir noch ein Level' : 'Der Ofen braucht drei gleiche Teile aus deinem Gepäck, zum Beispiel drei CPUs der Stufe 1', '', 3600); } down = false; stand(); fx.open(uid, 'melt'); }
// B: Server übertakten
const ocHint = k => aim.dev && isServer(aim.dev) && game.canOc(aim.dev) ? k('B', `Übertakten, ${cr(game.ocCost(aim.dev))}`) : '';
function overclock() { const d = aim.dev; if (!d || !aim.reach || cab || moving || !isServer(d)) return; if (game.ocLv(d) >= 5) { S('bad'); return ui.toast('Mehr Takt geht nicht, Stufe 5 ist das Ende', '', 2200); } if (!game.canOc(d)) { S('bad'); return ui.toast('Der Server muss dafür laufen', 'bad'); } const c = game.ocCost(d); if (game.s.credits < c) { S('bad'); return ui.toast(`Dir fehlen ${cr(c - game.s.credits)}`, 'bad'); } if (!opts.mini) { const r = game.overclock(d, 'B'); S('level'); world.pop(aim.e.id, d.id); bang(devPos(d), 'HOCHGETAKTET!', `Stufe ${r.l}`, 'gold sm'); return save(); } down = false; stand(); fx.open(d.id, 'spark'); }
function startFix(uid) { stand(); fx.open(uid, game.brokenKind(uid)); }
let tapT = 0; const cranky = () => opts.mini && aim.kind === 'gen' && aim.reach && aim.e && !cab && !moving && sel === 'hand' && game.canCrank(aim.e);
function release() { if (mini()) return mini().release(); if (down && performance.now() - tapT < 230 && cranky()) { down = false; stand(); fx.open(aim.e.id, 'crank'); return; } down = false; if (cab && dragPort) { aim = look(); if (aim.port && game.compatible(cab.port, aim.port)) clickCable(); } dragPort = false; }
function dismantle(full) {
  if (aim.cable || (aim.port && game.used.get(aim.port.key))) { game.removeCables([aim.cable || game.used.get(aim.port.key)]); S('unplug'); return true; } if (!full || !aim.reach) return false;
  if (aim.dev) game.unmount(aim.dev); else if (aim.e) game.removeEnt(aim.e); else return false; S('unplug'); S('mount'); save(); return true;
}

// X antippen: Möbel in die Hand nehmen und woanders hinstellen. X halten legt sie ins Gepäck.
const canPick = () => aim.reach && aim.e?.kind === 'deko' && !cab && !moving;
function pickup() { const e = aim.e, r = e.rot; game.removeEnt(e); select(e.item); rot = r; S('unplug'); drawHot(); save(); }

// F: Gerät im Rack greifen, F oder Klick setzt es ab. Besetzter Platz heißt tauschen.
function moveTarget() { if (!moving || !aim.reach || aim.kind !== 'rack' || !aim.front) return null; const d = moving, e = aim.e, u = info(d.item).u, o = aim.dev, s = o ? o.slot : Math.max(0, Math.min(RACK_U - u, aim.slot - aim.slot % 2)); return { e, slot: s, o: o === d ? null : o, self: o === d, ok: o === d || (o ? info(o.item).u === u : game.slotFree(e, s, u)), ghost: { ...devBox(e, s, u), ok: true } }; }
function grab() {
  if (moving) return drop(); if (cab || !aim.reach || !aim.dev) return; if (sel !== 'hand') select('hand'); moving = aim.dev; S('unplug');
}
function drop() {
  const t = moveTarget(), d = moving; if (!t) return S('bad'); if (t.self) { moving = null; return S('tick'); } const on = onCount(), r = t.ok && game.moveDev(d, t.e, t.slot); if (!r) return S('bad');
  moving = null; S('mount'); world.burst(devPos(d), '#12dfff', 18, .7); if (r.swapped) { world.burst(devPos(r.swapped), '#ff2f6d', 18, .7); ui.float('Getauscht'); } if (onCount() > on) S('online'); save();
}

// C: noch einmal dasselbe kaufen, Server samt Teilen. Ist es schon im Gepäck, kommt es gratis in die Hand.
function cloneTarget() { if (cab || moving || aim.port || aim.cable) return null; const k = sel !== 'hand' ? sel.replace(/\|oc\d/, '') : aim.reach && !aim.mess ? aim.dev ? game.packed(aim.dev).replace(/\|oc\d/, '') : aim.e && !aim.e.devs?.length ? aim.e.item || aim.e.kind : aim.e?.kind === 'rack' ? 'rack' : null : null; if (!k || info(k).cat === 'job') return null; return { k, own: sel === 'hand' && !!game.s.inv[k], ...game.cloneCost(k) }; }
function cloneIt() { const q = cloneTarget(); if (!q) return; if (q.own) { select(q.k); return S('tick'); } if (!game.clone(q.k)) { S('bad'); return ui.toast(game.s.level < q.lvl ? `Gibt es erst ab Level ${q.lvl}` : `Dir fehlen ${cr(q.v - game.s.credits)}`, 'bad'); } S('buy'); ui.float('−' + cr(q.v)); if (sel === 'hand') { if (aim.e) rot = aim.e.rot; select(q.k); } drawHot(); save(); }
const cloneHint = k => { const q = cloneTarget(); return !q ? '' : q.own ? k('C', 'Nehmen') : game.s.level >= q.lvl ? k('C', `Noch eins, ${cr(q.v)}`) : ''; };
const live = (on0, p) => { if (onCount() > on0) setTimeout(() => { S('online'); bang(p, 'LÄUFT!', 'Server online', 'gold sm', 'w'); world.burst(p, '#3dff9e', 24, .8); }, 620); };

// V halten: verkauft das Teil in der Hand oder das anvisierte (Kabel werden erstattet)
function sellTarget() {
  if (cab || moving) return null; if (sel !== 'hand') { const v = game.sellValue(sel); return v ? { id: sel, k: sel, v, t: .4, pos: null } : null; }
  if (!aim.reach || aim.port || aim.cable) return null; const d = aim.dev, e = aim.e; if (!d && !e) return null; if (!d && e.devs?.length) return { id: e.id, no: 'Erst das Rack leer räumen.' };
  const k = d ? game.packed(d) : e.item || e.kind; return { id: (d || e).id, k, v: game.sellValue(k), t: .8, d, e: d ? null : e };
}
function sellNow(q) {
  if (q.d) game.unmount(q.d); else if (q.e) game.removeEnt(q.e); const v = game.sell(q.k); if (!v) return; S('cash'); ui.float('+' + cr(v), v >= 1000); ui.coins(innerWidth / 2, innerHeight / 2, 12, 90, 40); world.burst(aim.p, '#ffd92e', 16, .8); drawHot(); save();
}

// ---------- Anzeige ----------
const starTxt = n => '★'.repeat(n) + '☆'.repeat(3 - n), starRow = n => `<b class="stars">${'★'.repeat(n)}<i>${'★'.repeat(3 - n)}</i></b>`;
function rules(q) { // Die drei Kabelregeln im Klartext, mit Tipp bei jedem verlorenen Stern
  const R = [['Kreuzt nichts', q.over ? 'Liegt auf einem anderen Kabel. Leg es daneben.' : `Kreuzt ${q.cross > 1 ? q.cross + ' Kabel' : 'ein Kabel'}. Geh außen herum, drück R oder nimm eine Kabelbrücke mit.`],
    ['Liegt überall an', q.inside > 2 ? 'Geht durch ein Gerät. Führ es außen herum.' : q.air > 8 ? 'Hängt in der Luft. Führ es an Wand, Gerät oder Trasse entlang.' : 'Stolperfalle am Boden. Nimm die Wand oder eine Trasse.'],
    ['Verdeckt nichts', q.block ? 'Liegt über Anschlüssen. Zieh es zuerst nach oben oder unten weg.' : 'Liegt vor einem Gerät. Nutz den Rand links oder rechts vom Rack.']];
  return starRow(q.stars) + (q.bridge ? `<span class="ok">${q.bridge > 1 ? q.bridge + ' Kabelbrücken' : 'Kabelbrücke'} ${q.bridge > 1 ? 'werden' : 'wird'} eingesetzt</span>\n` : '') + (q.mates && q.join > 11 ? `<span class="ok">Strang mit ${q.mates} ${q.mates > 1 ? 'Kabeln' : 'Kabel'}</span>\n` : '') + R.map(([a, b], i) => q.ok[i] ? `<span class="rule ok">✓ ${a}</span>` : `<span class="rule bad">✗ ${b}</span>`).join('');
}
function tip() {
  if (moving) { const t = moveTarget(); return `<b>${info(moving.item).name}</b>` + (!t ? '<em>Auf einen Platz im Rack zeigen</em>' : t.self ? '<em>Hier war es schon</em>' : t.o ? `<span class="ok">Tauschen mit ${info(t.o.item).name}</span>` : '<span class="ok">Hierher verschieben</span>'); }
  if (cab) { const p = cab.plan; if (!p) return `<b>${CABLE[cab.port.type].name}</b><em>Auf Rack, Wand, Boden oder Trasse zeigen</em>`; return rules(p.q) + `<em>${p.q.len.toFixed(1).replace('.', ',')} m, ${cr(Math.max(1, Math.ceil(p.q.len * CABLE_COST)))}</em>`; }
  if (aim.item || aim.bin != null) return ''; if (aim.mess) return `<b>${['Müllsäcke', 'Alte Kartons', 'Kabelsalat', 'Kaputter Rechner', 'Nudelreste'][aim.mess.t]}</b><em>Maus gedrückt halten</em>`; if (!aim.reach && !aim.port) return '';
  if (aim.port) { const p = aim.port, c = game.used.get(p.key); return `<b>${CABLE[p.type].name}-${p.io === 'out' ? 'Ausgang' : 'Eingang'}</b>` + (c ? `<em>Belegt, ${starTxt(c.q.stars)}\nKlick zum Umstecken</em>` : `<em>Klick, um ein Kabel zu ziehen</em>`); }
  if (aim.cable) return rules(aim.cable.q);
  if (aim.dev) { const d = aim.dev, it = info(d.item); if (d.fault || d.hack || d.trip) return `<b>${it.name}</b><span class="bad">${d.fault ? d.fault === 'heat' ? 'Überhitzt, glüht' : 'Kurzschluss' : d.hack ? 'Infiziert' : 'Überlastet, abgeschaltet'}</span>\n<em>${opts.mini ? 'Klick' : 'Maus gedrückt halten'} zum ${d.hack ? 'Säubern' : 'Beheben'}</em>`;
    if (isServer(d)) { const miss = [!d.parts.cpu && 'CPU', !d.parts.ram && 'RAM', !d.pow && 'Strom', !d.net && 'Netzwerk'].filter(Boolean); return `<b>${it.name}</b>` + (miss.length ? `<span class="bad">Fehlt: ${miss.join(', ')}</span>` : `<span class="ok">${nf(d.rate)} TB/s</span>\nPuffer ${Math.round(d.buf / game.bufCap(d) * 100)} %`) + `${game.ocLv(d) ? `\nTakt ${game.ocLv(d)}, +${game.ocLv(d) * 8} %` : ''}\n<em>${game.serverWatt(d)} W</em>`; }
    return `<b>${it.name}</b>` + (it.kind === 'cooler' ? (d.on ? '<span class="ok">Kühlt</span>' : '<span class="bad">Keine Leitung zum Chiller</span>') : `${d.on ? '' : '<span class="bad">Nicht angeschlossen</span>\n'}<em>${nf(d.load)} / ${nf(it.cap)} ${it.kind === 'pdu' ? 'W' : 'TB/s'}</em>`); }
  if (aim.kind === 'rack') { const e = aim.e, o = game.rackOrder(e); return `<b>Rack${e.rank ? ', Rang ' + e.rank : ''}</b>${Math.round(e.temp)} °C${e.temp > 72 ? ' <span class="bad">zu heiß, gedrosselt</span>' : ''}\n<em>Wärme ${nf(e.heat)} / ${nf(e.cap)} W${o ? `\nOrdnung ${Math.round(o)} %${e.rb ? `, +${Math.round(e.rb * 100)} % Leistung` : ''}${rankNext(e, o)}` : ''}${e.row ? `\nReihenbonus +${Math.round(e.row * 100)} %` : ''}${game.aisle(e) ? '\nFreier Gang: +25 % Lüftung' : ''}</em>`; }
  if (aim.kind === 'chiller') return `<b>${info(aim.e.item).name}</b>` + (aim.e.on ? `<span class="ok">Läuft</span>\n<em>${nf(aim.e.use)} / ${nf(info(aim.e.item).cap)} W</em>` : '<span class="bad">Braucht Strom direkt von einer Stromquelle</span>');
  if (aim.kind === 'gen') { const e = aim.e, it = info(e.item); return `<b>${it.name}</b>` + (e.trip ? '<span class="bad">Überlastet, abgeschaltet</span>\n<em>' + (opts.mini ? 'Klick' : 'Maus halten') + ' zum Einschalten</em>' : `${e.on ? '' : '<span class="bad">Steht still</span>\n'}${nf(e.load || 0)} / ${nf(it.cap)} W` + (it.care ? `\nLadung ${Math.round(e.charge * 100)} %${e.turbo > 0 ? `, Turbo ${Math.ceil(e.turbo)} s` : ''}${e.charge < 1 ? `\n<em>Maus halten: ${it.care}${it.refill ? `, voll ${cr(Math.ceil(it.refill * (1 - e.charge)))}` : ''}</em>` : ''}` : '\n<em>Läuft von allein</em>')); }
  if (aim.kind === 'cmd') return ''; if (aim.e?.item === 'd_melt') { const L = game.meltList().filter(m => m.ok); return `<b>Schmelze</b>` + (L.length ? `<span class="ok">${L.length > 1 ? L.length + ' Rezepte bereit' : itemName(L[0].k) + ' ×3 bereit'}</span>` : '<em>Drei gleiche Teile werden eins der nächsten Stufe</em>'); } if (aim.kind === 'deko' && aim.e) return `<b>${info(aim.e.item).name}</b>${aim.e.item === 'd_game' ? `<span class="ok">Rekord ${game.s.hi || 0}</span>\n` : ''}<em>Lohn +${3 * game.styles()} %</em>`; if (aim.kind === 'table') return game.s.sort ? `<b>Sortiertisch</b><em>${game.s.sort.box > 0 ? 'Kiste wartet aufs Aufbrechen' : `Noch ${game.s.sort.items.length} Teile`}</em>` : '<b>Sortiertisch</b><em>Kiste in die Hand nehmen und hier ausleeren</em>'; return '';
}
const rankNext = (e, o) => { const n = e.devs.filter(d => isServer(d) && d.on).length, L = [['B', 2, 75], ['A', 4, 90], ['S', 5, 100]], x = L[{ '': 0, C: 0, B: 1, A: 2, S: 3 }[e.rank || '']]; return x ? `\nFür Rang ${x[0]}: ${n < x[1] ? `${x[1]} Server` : ''}${n < x[1] && o < x[2] - .5 ? ' und ' : ''}${o < x[2] - .5 ? `${x[2]} % Ordnung` : ''}` : ''; };
const sellHint = k => { const q = sellTarget(); return q?.v ? k('V halten', 'Verkaufen +' + cr(q.v)) : ''; };
function keysHint() { const k = (a, b) => `<span><kbd>${a}</kbd>${b}</span>`; if (mini()) return mini().hint(k); if (ghost.aimed(world.cam)) return k('Klick', 'Datengeist fangen'); if (!cab && !moving && courier.aimed(world.cam)) return k('Klick', courier.ph === 'fly' ? 'Paket lösen' : 'Anklopfen'); if (opts.mini && !cab && !moving && sick()) return k('Klick', FIX[game.brokenKind(sick())].t + ' beheben'); if (moving) return k('Klick', moveTarget()?.o ? 'Tauschen' : 'Absetzen') + k('Rechtsklick', 'Abbrechen'); if (cab) return k('Klick', 'Punkt setzen') + k('R', 'Weg wechseln') + k('C', 'Farbe') + k('Shift', 'ohne Magnet') + k('Rechtsklick', 'zurück'); if (game.s.sort && aim.kind === 'table') return k('Klick', 'Sortieren'); if (sel !== 'hand') { const t = info(sel); if (t.kind === 'bridge') return k('Q', 'Hand') + '<span>Wird beim Kabelziehen von selbst eingesetzt</span>' + sellHint(k); return (sel === 'rack' || t.kind === 'chiller' || t.kind === 'gen' || t.kind === 'deko' ? k('R', 'Drehen') : '') + k('Klick', t.part ? 'in Server einbauen' : t.u ? 'ins Rack schieben' : t.cat === 'job' || sel === 'scrap' ? 'am Sortiertisch ausleeren' : 'Aufstellen') + cloneHint(k) + sellHint(k) + k('Q', 'Hand'); }
  if (aim.cable) return k('X', 'Kabel entfernen') + k('C', 'Umfärben'); if (aim.dev && aim.reach) return (isServer(aim.dev) ? k('Maus halten', 'Daten ernten') : '') + ocHint(k) + k('F', 'Verschieben') + (zipTargets().some(d => /pdu|switch/.test(info(d.item).kind)) ? k('G', 'Automatisch verkabeln') : '') + cloneHint(k) + k('X halten', 'Ausbauen') + sellHint(k); if (aim.e && aim.reach) return (aim.e.item === 'd_melt' ? k('Klick', 'Schmelzen') : aim.e.item === 'd_game' ? k('Klick', 'Spielen') : '') + (aim.kind === 'gen' && info(aim.e.item).care ? k('Maus halten', info(aim.e.item).care) + (cranky() ? k('Klick', 'Anlasser') : '') : '') + (canPick() ? k('X', 'Umstellen') + k('X halten', 'Einpacken') : k('X halten', 'Komplett abbauen')) + cloneHint(k) + sellHint(k); if (aim.kind === 'cmd' && aim.reach) return k('Klick', 'Kommandozentrale steuern') + k('Tab', 'Tablet'); return k('Tab', 'Tablet') + k('Mausrad', 'Gepäck') + k('Rechtsklick', 'Zoom'); }
function waypoint() { // Wo spielt die aktuelle Quest?
  const s = game.s, q = game.quest, m = q.m, r = s.ents.filter(e => e.kind === 'rack'), mid = (e, y) => { const [x, z] = centerOf(e); return V(x * G, y, z * G); }, near = L => L.sort((a, b) => a.distanceTo(pl.p) - b.distanceTo(pl.p))[0] || null, gen = () => near(game.gens.map(e => mid(e, info(e.item).h + .3))), upl = V(4.2, 2.1, .15);
  if (marked) { const x = game.dev.get(marked)?.e || game.ent.get(marked); if (!x || aim.reach && aim.e === x) marked = null; else return mid(x, x.kind === 'rack' ? 2.55 : info(x.item).h + .3); } // aus der Kommandozentrale gesucht
  if (cab) return cab.port.io === 'out' || cab.port.type === 'cool' || cab.port.role === 'dist' || q.id === 'two' ? null : cab.port.type === 'power' ? gen() : upl;
  if (sel !== 'hand' && info(sel).cat !== 'job' && sel !== 'scrap') return r.length && sel !== 'hand' && info(sel).u ? mid(r[0], 2.55) : null;
  const dry = game.gens.find(e => !e.on || e.warn); if (dry && q.id !== 'clean') return mid(dry, info(dry.item).h + .3); // Strom zuerst
  if (m === 'mess') return near(s.mess.map(m => V((m.cx + .5) * .6, .75, (m.cz + .5) * .6))); if (m === 'table') return s.sort || s.inv.shards || s.inv.scrap ? V(.7, 1.5, 3.6) : null;
  if (m === 'cmd') return V(1.85, 2.12, .3); if (m === 'term') return null; // Tablet hat man immer dabei
  return m && r.length ? mid(r[0], 2.55) : null;
}

// ---------- Eingabe ----------
const sg = new SortGame(world, game, ui, { sound: (n, k) => S(n, k), money: v => '+' + cr(Math.max(1, v)), item: k => itemName(k), save: () => save(), shake: v => { shake = Math.max(shake, v); }, hot: () => drawHot() });
const fx = new FixGame(world, game, { sound: (n, k) => S(n, k), save: () => save(), at: uid => { const d = game.dev.get(uid), e = game.ent.get(uid); if (d) return devPos(d.d); if (!e) return null; const [x, z] = centerOf(e); return V(x * G, 1, z * G); },
  done(uid, kind, rank, bonus) { if (kind === 'arcade') { const r = game.arcade(fx.g.pass); game.busy = 0; return [r.rec ? `Neuer Rekord: ${r.hi} Engstellen` : `${fx.g.pass} Engstellen, Rekord ${r.hi}`, '+' + cr(r.v) + (r.core ? ` und ${r.core} ◈` : '')]; } if (kind === 'spark') { const x = game.dev.get(uid), r = x && game.overclock(x.d, rank, bonus); game.busy = 0; if (r) world.pop(x.e.id, uid); return r ? [`Taktstufe ${r.l}, zusammen +${r.l * 8} % Leistung`, (r.back ? `${cr(r.back)} gespart` : '') + (r.core ? ' und 1 ◈' : '')] : ['Der Server läuft nicht mehr']; } if (kind === 'crank') { const r = game.crank(game.ent.get(uid), rank); game.busy = 0; return ['Voll geladen' + (r.cost ? ` für ${cr(r.cost)}` : ''), (r.t ? `${r.t} s Turbo ohne Verbrauch` : '') + (r.core ? ' und 1 ◈' : '')]; } if (kind === 'melt') { const m = fx.g.m, r = game.melt(m.k, rank); game.busy = 0; drawHot(); return r ? [`${itemName(r.to)} liegt im Gepäck`, r.back ? `${cr(r.back)} gespart` + (rank === 'S' ? ' und 1 ◈' : '') : ''] : ['']; } const r = game.repairAs(uid, rank, bonus); game.busy = 0; world.grade.uniforms.hit.value = 1; return ['+' + cr(r.v), bonus ? `${bonus} Datenpaket${bonus > 1 ? 'e' : ''} extra` : rank === 'S' ? 'Schneller geht es nicht' : '']; } });
const mini = () => sg.on ? sg : fx.on ? fx : null; { let n = 0; const w = () => { if (n++ < 8) { if (!mini()) fx.warm(); setTimeout(w, 500); } else fx.precompile(); }; setTimeout(w, 4000); }
let everLocked = false, paused = false, pausedAt = 0, escArmed = false;
let lockAsked = -1e9; // nie zwei Anfragen gleichzeitig
const lock = () => { if (document.pointerLockElement || performance.now() - lockAsked < 800) return; lockAsked = performance.now(); try { const p = $('c').requestPointerLock(); p?.catch?.(() => { lockAsked = -1e9; }); } catch { lockAsked = -1e9; } };
document.addEventListener('pointerlockerror', () => { lockAsked = -1e9; });
function resume() { snd.start(); $('title').hidden = true; $('hud').hidden = false; playing = true; paused = false; lock(); }
function pause() { if (!playing) return; stand(); sg.leave(); fx.leave(); playing = false; down = false; for (const k in keys) keys[k] = false; if (ui.isOpen) return; paused = true; pausedAt = performance.now(); document.exitPointerLock?.(); $('title').hidden = false; $('hud').hidden = true; $('go').textContent = 'Weiterspielen'; $('ttxt').textContent = 'Pause. Dein Spielstand ist gesichert.'; save(); }
function openTerm(t) { cancel(); stand(); sg.leave(); fx.leave(); playing = false; down = false; for (const k in keys) keys[k] = false; ui.open(t); $('hud').hidden = true; document.exitPointerLock?.(); S('tick'); }
const openLab = () => { $('title').hidden = true; paused = false; openTerm('lab'); }; $('mode').onclick = openLab; labTick(game);
$('opt').onclick = () => { $('title').hidden = true; paused = false; openTerm('set'); };
function closeTerm() { ui.close(); resume(); }
$('go').onclick = resume; document.addEventListener('pointerlockchange', () => { if (document.pointerLockElement) { everLocked = true; lockAsked = -1e9; if (!playing) document.exitPointerLock(); } else if (playing) { if (mini() && document.hasFocus()) { mini().leave(); lockAsked = -1e9; } else pause(); } }); // Esc am Tisch führt zurück in den Raum
addEventListener('mousemove', e => { if (!playing) return; if (mini()) { if (document.pointerLockElement) { if (Math.abs(e.movementX) < 400 && Math.abs(e.movementY) < 400) mini().move(e.movementX * opts.sens, e.movementY * opts.sens); } else mini().cur = { x: e.clientX, y: e.clientY }; return; } const k = .0021 * opts.sens * cam.fov / opts.fov; if (Math.abs(e.movementX) > 400 || Math.abs(e.movementY) > 400) return; pl.yaw -= e.movementX * k; pl.pitch = Math.max(-1.5, Math.min(1.5, pl.pitch - e.movementY * k * (opts.inv ? -1 : 1))); });
$('c').addEventListener('mousedown', e => { if (!playing) return; if (!document.pointerLockElement) { lock(); if (everLocked && !mini()) return; } if (e.button === 0) press(); if (e.button === 2) { if (mini()) mini().leave(); else if (moving) { moving = null; S('tick'); } else if (cab) { const s = cab.stack.pop(); if (s) { Object.assign(cab, s, { k: '', alt: 0 }); S('tick'); } else { cancel(); S('unplug'); } } else keys.zoom = true; } });
addEventListener('mouseup', e => { if (e.button === 0) release(); if (e.button === 2) keys.zoom = false; }); addEventListener('contextmenu', e => { if (e.target.id !== 'sv') e.preventDefault(); });
addEventListener('wheel', e => { if (!playing || mini()) return; const b = bar(), i = b.indexOf(sel); select(b[(i + Math.sign(e.deltaY) + b.length) % b.length]); if (e.ctrlKey) e.preventDefault(); }, { passive: false });
// ---------- Ducken ----------
// Strg antippen: unten bleiben, bis man wieder tippt. Strg halten: nur solange unten.
let duckT = 0, reload = false; const isCtrl = e => e.code === 'ControlLeft' || e.code === 'ControlRight', stand = () => { if (duckT) pl.low = false; duckT = 0; };
function duck(on) { if (on) { duckT = pl.low ? 0 : performance.now(); pl.low = !pl.low; S(pl.low ? 'duck' : 'rise'); } else if (duckT) { if (performance.now() - duckT > 280) { pl.low = false; S('rise'); } duckT = 0; } }
const duckHint = () => pl.low ? '<span><kbd>Strg</kbd>Aufstehen</span>' : aim.p && aim.p.y < .85 && (aim.kind === 'rack' || aim.dev) ? '<span><kbd>Strg</kbd>Ducken</span>' : '';
addEventListener('keydown', e => {
  if (e.code === 'F5') reload = true; if (isCtrl(e)) { if (playing && !mini() && !e.repeat && !e.altKey) duck(true); return; }
  if (e.code === 'Tab') { e.preventDefault(); if (ui.isOpen) closeTerm(); else if (playing) openTerm(); return; } 
  // Esc wirkt erst beim Loslassen: sonst löst derselbe Tastendruck die gerade gefangene Maus wieder und öffnet die Pause.
  if (e.code === 'KeyT' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.target.matches?.('textarea,input[type=text]')) { if (ui.isOpen && !ui.cmd && ui.tab === 'lab') closeTerm(); else openLab(); return; }
  if (e.code === 'Escape') { if (!e.repeat) escArmed = playing || ui.isOpen || (paused && performance.now() - pausedAt > 150); return; }
  if (ui.isOpen && /^Digit[0-9]$/.test(e.code) && !e.repeat && !e.target.matches?.('textarea,input[type=text],select')) { ui.key((+e.code[5] + 9) % 10); return; }
  if (!playing || e.metaKey) return; if (e.ctrlKey) { if (!/^(Key|Digit|Space|Arrow)/.test(e.code) || e.shiftKey && /^Key[IJ]$/.test(e.code)) return; e.preventDefault(); } if (!document.pointerLockElement && !e.repeat) lock(); if (!e.repeat) keys[e.code] = true; else return; if (/^(Space|Arrow)/.test(e.code)) e.preventDefault(); if (mini()) { if (/^Key[QES]$/.test(e.code)) mini().leave(); if (e.code !== 'KeyS') keys[e.code] = false; return; }
  if (/^Digit[1-9]$/.test(e.code)) { const b = bar(), from = Math.max(0, Math.min(b.indexOf(sel) - 4, b.length - 9)), k = b[from + +e.code[5] - 1]; if (k) select(k); } if (e.code === 'KeyQ') select('hand'); if (e.code === 'KeyR') { if (cab) { cab.alt++; cab.k = ''; } else rot = (rot + 1) % 4; S('tick'); } if (e.code === 'KeyE') { press(); down = false; }
  if (e.code === 'KeyC') { const n = 4; if (cab) { cab.color = (cab.color + 1) % n; opts['col_' + cab.port.type] = cab.color; localStorage.setItem(OKEY, JSON.stringify(opts)); ui.toast(`<span style="color:${CABLE[cab.port.type].colors[cab.color]}">Kabelfarbe ${cab.color + 1}</span>`, '', 1200); } else if (aim.cable) { aim.cable.color = (aim.cable.color + 1) % n; world.slow = 1; } else return cloneIt(); S('tick'); }
  if (e.code === 'KeyB') overclock();
  if (e.code === 'KeyF') { aim = look(); grab(); }
  if (e.code === 'KeyG' && !cab && !moving && !zip) { aim = look(); startZip(); }
  if (e.code === 'KeyX') { moving = null; xT = 0; keys.xDone = dismantle(false); }
});
addEventListener('keyup', e => { if (e.code === 'KeyX' && playing && keys.KeyX && !keys.xDone && canPick()) pickup(); keys[e.code] = false; if (isCtrl(e)) duck(false); if (e.code === 'Escape' && escArmed) { escArmed = false; if (ui.isOpen) closeTerm(); else if (paused) resume(); else if (mini()) mini().leave(); else if (playing) pause(); } }); addEventListener('blur', () => { stand(); for (const k in keys) keys[k] = false; down = false; }); addEventListener('resize', () => world.resize()); addEventListener('beforeunload', e => { save(); if (duckT && playing && !reload) e.preventDefault(); }); // Strg+W beim Laufen: Browser fragt nach, statt das Spiel zu schließen
 document.addEventListener('visibilitychange', () => { if (document.hidden) save(); snd.mute(document.hidden); });

// ---------- Hauptschleife ----------
function blocked(x, z) { const r = .22, W = game.room.w * .6, D = game.room.d * .6; if (x < r || z < r || x > W - r || z > D - r) return true; const hit = b => x > b[0] - r && x < b[3] + r && z > b[2] - r && z < b[5] + r; return STATIC.some(s => hit(s.b)) || game.s.ents.some(e => e.kind !== 'tray' && hit(entBox(e))); }
function move(dt) {
  if (mini()) for (const k of ['KeyW', 'KeyS', 'KeyA', 'KeyD']) keys[k] = false; const f = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0), s = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0), l = Math.hypot(f, s); const run = keys.ShiftLeft && !cab && !pl.low, v = l ? 2.9 * (1 + .15 * game.up('legs')) * (pl.low ? .5 : run ? 1.55 : 1) / l : 0, sn = Math.sin(pl.yaw), cs = Math.cos(pl.yaw), q = 1 - Math.exp(-dt * (l ? 13 : 16)), u = pl.v; // anlaufen und ausrollen statt ruckartig
  u.x += ((-sn * f + cs * s) * v - u.x) * q; u.z += ((-cs * f - sn * s) * v - u.z) * q; const sp = Math.hypot(u.x, u.z); if (sp > .02) { const dx = u.x * dt, dz = u.z * dt, stuck = blocked(pl.p.x, pl.p.z); if (stuck || !blocked(pl.p.x + dx, pl.p.z)) pl.p.x += dx; else u.x = 0; if (stuck || !blocked(pl.p.x, pl.p.z + dz)) pl.p.z += dz; else u.z = 0; pl.p.x = Math.max(.22, Math.min(game.room.w * .6 - .22, pl.p.x)); pl.p.z = Math.max(.22, Math.min(game.room.d * .6 - .22, pl.p.z)); const b0 = Math.floor(pl.bob / TAU + .5); pl.bob += Math.hypot(u.x, u.z) * dt * 4.2; if (l && Math.floor(pl.bob / TAU + .5) > b0) S('step', pl.low ? 0 : run ? 2 : 1); } else u.x = u.z = 0; const side = u.x * cs - u.z * sn; pl.lean += (-side * .0035 * opts.bob - pl.lean) * (1 - Math.exp(-dt * 9)); pl.run += ((run && sp > 3 ? 1 : 0) - pl.run) * (1 - Math.exp(-dt * 7));
  shake = Math.max(0, shake - dt); pl.duck += ((pl.low ? 1 : 0) - pl.duck) * (1 - Math.exp(-dt * 13)); cam.position.set(pl.p.x, pl.p.y - pl.duck * .98 + Math.cos(pl.bob) * .012 * opts.bob, pl.p.z); cam.rotation.set(pl.pitch, pl.yaw, pl.lean + Math.sin(shake * 60) * shake * .06); const fov = keys.zoom ? opts.fov * .5 : opts.fov + pl.run * 5 * opts.bob; if (Math.abs(cam.fov - fov) > .1) { cam.fov += (fov - cam.fov) * Math.min(1, dt * 14); cam.updateProjectionMatrix(); } cam.updateMatrixWorld();
}
function wayMark() { // Marker: über dem Ziel, oder als Pfeil am Bildrand
  const el = $('way'), w = world.wayP; el.hidden = !w || sg.k > 0 || fx.on || world.wayNear < .5; if (el.hidden) return; const q = w.clone().applyMatrix4(cam.matrixWorldInverse), back = q.z > 0, n = w.clone().project(cam); let x = n.x, y = n.y; if (back) { x = -x; y = -y; }
  const out = back || Math.abs(x) > .93 || Math.abs(y) > .85; el.className = out ? '' : 'in'; if (out) { const k = 1 / Math.max(Math.abs(x) / .62, Math.abs(y) / .6, 1e-3); x *= k; y = Math.max(-.4, y * k); el.firstChild.style.transform = `rotate(${Math.atan2(x * innerWidth, y * innerHeight)}rad)`; }
  el.style.transform = `translate(${(x + 1) / 2 * innerWidth}px,${(1 - y) / 2 * innerHeight}px)`; el.lastChild.textContent = Math.max(1, Math.round(Math.hypot(w.x - pl.p.x, w.z - pl.p.z))) + ' m';
}
let last = performance.now(), T = 0, simT = 0, hudT = 0, saveT = 0;
function frame(now) {
  { const L = game.s.lab || {}; frame.c = (frame.c || 0) + 1; if (now - (frame.f0 ||= now) > 500) { $('labtag').textContent = (L.scene ? 'Testszene' : 'Testmenü') + ', Taste T' + (L.fps ? ` · ${Math.round(frame.c * 1000 / (now - frame.f0))} FPS` : '') + (L.speed > 1 ? ` · Tempo ×${L.speed}` : ''); frame.f0 = now; frame.c = 0; } }
  requestAnimationFrame(frame); const dt = Math.max(0, Math.min(.1, (now - last) / 1000)); last = now; T += dt; const active = playing || ui.isOpen;
  if (active) { simT += dt; while (simT >= .25) { simT -= .25; for (let i = game.s.lab?.speed || 1; i--;) { game.tick(.25); labTick(game); } } if ((saveT += dt) > 10) { saveT = 0; save(); } }
  if (playing) {
    move(dt); sg.update(dt, T, pl, keys.zoom ? opts.fov * .5 : opts.fov); fx.update(dt, T, cam, opts.fov); ui.hold = fx.on; game.busy = fx.on ? fx.uid : sg.on ? -1 : 0; buddies.update(dt, T, world.cam); if (!mini()) { ghost.update(dt, T, world.cam, pl); courier.update(dt, T, world.cam, pl); } aim = mini() ? {} : look(); zipStep(dt); if (cab) planCable(); if (moving && !game.dev.has(moving.id)) moving = null; const P = cab || moving || mini() ? null : plan(), mt = moveTarget(); world.setGhost(mt && !mt.self ? { ...mt.ghost, ok: mt.ok } : P?.ghost); const hot = moving ? moving : P?.type === 'part' ? P.dev : sel === 'hand' && !cab && aim.reach && !aim.port && !aim.cable && aim.dev; world.setHL(hot ? devBox(game.dev.get(hot.id).e, hot.slot, info(hot.item).u) : null, moving ? '#12dfff' : P?.type === 'part' && !P.ok ? '#ff5367' : '#ffe14d');
    const ring = cab ? game.ports.filter(p => game.compatible(cab.port, p)) : aim.port ? [aim.port] : [], rk = (cab ? 'c' : 'h') + (aim.port?.key || '') + ring.length; if (ringsDirty || rk !== world.rk) { world.rk = rk; ringsDirty = false; world.setRings(ring, aim.port); }
    wayMark();
    // Halten: reparieren oder ernten
    const br = !cab && aim.reach ? (aim.dev && game.broken(aim.dev.id) ? aim.dev.id  : aim.e && game.broken(aim.e.id) ? aim.e.id : aim.mess ? aim.mess.id : null) : null; if (down && br) { if (holdOn !== br) { holdOn = br; hold = 0; } hold += dt / ((aim.mess ? .55 : 1.5) * .7 ** game.up('repair')); if (Math.random() < .3) world.burst(aim.p, '#ffb02e', 2, .8); if (hold >= 1 && aim.mess) { const r = game.clean(br); hold = 0; holdOn = null; S('good', combo++); comboT = 4; world.burst(aim.p, '#ffd92e', 30, 1.2); ui.float('+' + cr(r.v)); if (r.item) ui.toast(`<b>Fund!</b>${itemName(r.item)}`, 'good'); } else if (hold >= 1) { game.repair(br); hold = 0; holdOn = null; S('fix'); world.burst(aim.p, '#3dff9e', 24, 1); } } else { holdOn = null; hold = 0; if (down && !cab && sel === 'hand' && aim.reach && aim.dev && isServer(aim.dev)) harvest(aim.dev); else if (down && !cab && sel === 'hand' && aim.reach && aim.kind === 'gen') { const e = aim.e; if (game.refill(e, dt)) { hold = e.charge; if ((frame.cr = (frame.cr || 0) - dt) <= 0) { frame.cr = .13; S('crank', e.charge); world.burst(aim.p, '#ffd92e', 3, .7); } if (e.charge === 1) { S('fix'); ui.float('Voll!', 1); world.burst(aim.p, '#3dff9e', 26, 1); save(); } } } }
    if (comboT > 0 && (comboT -= dt) <= 0) combo = 0; if (keys.KeyX && !keys.xDone) { const need = aim.dev ? .35 : 1; if (aim.reach && (aim.dev || aim.e) && !cab) xT += dt / need; if (xT >= 1) { dismantle(true); xT = 0; keys.xDone = true; } } else xT = 0;
    const sq = keys.KeyV ? sellTarget() : null; if (sq?.no) { ui.toast(sq.no, 'bad'); S('bad'); keys.KeyV = false; } else if (sq && !keys.vDone && (vId === null || vId === sq.id)) { vId = sq.id; if ((vT += dt / sq.t) >= 1) { sellNow(sq); vT = 0; if (sel === 'hand') keys.vDone = true; } } else { vT = 0; if (!keys.KeyV) { vId = null; keys.vDone = false; } }
    document.querySelector('#cross circle').style.strokeDashoffset = 113 * (1 - Math.min(1, hold || xT || vT));
    if ((hudT -= dt) <= 0) { hudT = .1; $('tip').innerHTML = tip(); const k = keysHint() + duckHint(); if (k !== frame.k) $('keys').innerHTML = frame.k = k; if ((frame.n = (frame.n || 0) + 1) % 3 === 0) { ui.hud(); world.wayP = sg.on ? null : waypoint(); snd.hum(game.gens.filter(e => e.on && e.load).length * .18 + onCount() * .05); } }
  } else { if (ui.isOpen && (hudT -= dt) <= 0) { hudT = .5; ui.live(); } if (!ui.isOpen && !saved && !frame.played) { cam.position.set(4.3 + Math.sin(T * .12) * .3, 1.6, 3.7); cam.rotation.set(.02, 1.5 + Math.sin(T * .1) * .1, 0); } }
  ui.roll(dt); if (playing) frame.played = true; if (!ui.isOpen || ui.cmd) world.update(dt, T); // das Tablet deckt alles ab, hinter der Zentrale sieht man das Licht
}
$('help').innerHTML = [['W A S D', 'Laufen, Shift rennt'], ['Strg', 'Ducken: antippen oder halten'], ['Maus', 'Umsehen, Klick benutzt, Rechtsklick zoomt'], ['Halten', 'Über Server streichen und Daten ernten'], ['Mausrad', 'Gepäck durchschalten, Q leert die Hand'], ['Tab', 'Tablet: kaufen, Aufträge, Ausbau'], ['R / X', 'Drehen, Abbauen (X antippen stellt Möbel um)'], ['C', 'Noch eins davon kaufen, beim Kabel die Farbe wechseln'], ['F', 'Gerät im Rack verschieben oder tauschen'], ['B', 'Laufenden Server übertakten'], ['V halten', 'Teil verkaufen für 60 %'], ['T', 'Testmenü'], ['Esc', 'Pause öffnen und schließen, Tablet schließen']].map(([a, b]) => `<dt><kbd>${a}</kbd></dt><dd>${b}</dd>`).join('');
$('ver').textContent = 'Version ' + VERSION; move(0); applyOpts(); drawHot(); ui.hud(); ui.roll(.01); if (game.migrated) ui.say('<b>Neu: eigener Strom</b>Der Wandkasten ist weg. Stromquellen und Lieferungen liegen im Gepäck.', 'lvl', 9000); $('go').textContent = saved ? 'Weiterspielen' : 'Spiel starten'; window.datapunk = { courier,  game, world, pl, get aim() { return aim; }, get cab() { return cab; }, sg, fx, ghost, buddies }; requestAnimationFrame(frame);

import * as THREE from 'three';
import { Game, newState, info, isServer, baseId, boundsOf, centerOf, footprint, DIRS } from './sim.js';
import { World, TABLE, BINS, sortPos, boxPos } from './world.js';
import { UI, $, nf, cr, itemName, grade } from './ui.js';
import * as snd from './audio.js';
import { G, CELL, U, RACK_U, RACK_BASE, RACK_H, ITEMS, CABLE, CABLE_COST } from './data.js';

const KEY = 'datapunk.save', OKEY = 'datapunk.opts', V = (x, y, z) => new THREE.Vector3(x, y, z);
const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const opts = { sens: 1, fov: 72, sfx: .6, music: .35, quality: 1, ...read(OKEY) };
let saved = read(KEY), game; try { game = new Game(saved?.v ? saved : undefined); } catch (e) { console.error('Spielstand defekt, Kopie liegt unter datapunk.broken', e); localStorage.setItem('datapunk.broken', localStorage.getItem(KEY)); saved = null; game = new Game(); }
await Promise.all([500, 700].map(w => document.fonts.load(`${w} 20px "Chakra Petch"`))).catch(() => {});
const world = new World($('c'), game), cam = world.cam;
const pl = { p: V(3.6, 1.66, 4.6), yaw: 0, pitch: -.06, bob: 0 }, keys = {}; let playing = false, noSave = false;
const save = () => { if (!noSave) localStorage.setItem(KEY, JSON.stringify(game.s, (k, v) => k === 'q' ? undefined : v)); };
const applyOpts = () => { cam.fov = opts.fov; world.quality = opts.quality; world.resize(); snd.setVol('sfx', opts.sfx); snd.setVol('music', opts.music); };

const ui = new UI(game, { opts, sound: snd.play, close: () => closeTerm(), setting(k, v, el) { opts[k] = v; el.nextElementSibling.textContent = v; localStorage.setItem(OKEY, JSON.stringify(opts)); applyOpts(); },
  reset() { cancel(); world.syncAll(); sel = 'hand'; closeTerm(); save(); ui.toast('<b>Neuer Sektor</b>Leere Garage, frischer Plan.', 'good', 6000); }, wipe() { noSave = true; localStorage.removeItem(KEY); location.reload(); },
  export: () => btoa(unescape(encodeURIComponent(JSON.stringify(game.s, (k, v) => k === 'q' ? undefined : v)))), import(t) { try { const s = JSON.parse(decodeURIComponent(escape(atob(t.trim())))); if (!s.v || !Array.isArray(s.ents)) return false; new Game(structuredClone(s)); noSave = true; localStorage.setItem(KEY, JSON.stringify(s)); location.reload(); return true; } catch { return false; } } });

// ---------- Ereignisse aus der Simulation ----------
const S = snd.play;
game.on('ent', e => { world.syncEnt(e); }); game.on('entgone', e => world.dropEnt(e)); game.on('cables', () => { world.syncCables(); ringsDirty = true; });
game.on('boxes', () => world.syncBoxes()); game.on('sort', () => world.syncSort()); game.on('panel', () => { world.syncPanels(); ringsDirty = true; }); game.on('room', () => world.buildRoom());
game.on('alert', a => { ui.toast(a.t, 'bad', 6000); S('alert'); }); game.on('level', l => { ui.toast(`<b>Level ${l.level}</b>${l.items.length ? 'Neu im Schwarzmarkt: ' + l.items.join(', ') : 'Mehr Lohn für Aufträge'}`, 'good', 8000); S('level'); });
game.on('jobdone', d => { ui.toast(`<b>+${cr(d.v)}</b>Auftrag für ${d.j.client} erledigt${d.fast ? ', mit Express-Bonus' : ''}`, 'good', 5000); S('cash'); }); world.onLand = p => { S('place'); world.burst(p, '#c9a677', 8, .5); };

// ---------- Hotbar ----------
let sel = 'hand', rot = 0; const ORDER = ['bau', 'server', 'infra', 'kuehl', 'teile', 'job', 'schrott'];
const bar = () => ['hand', ...Object.keys(game.s.inv).sort((a, b) => ORDER.indexOf(info(a).cat) - ORDER.indexOf(info(b).cat) || (a < b ? -1 : 1))];
const select = k => { if (sel !== k) { cancel(); sel = k; S('tick'); } drawHot(); };
function drawHot() { const b = bar(); if (!b.includes(sel)) sel = 'hand'; const i = b.indexOf(sel), from = Math.max(0, Math.min(i - 4, b.length - 9)); $('hot').innerHTML = b.slice(from, from + 9).map((k, j) => `<div class="${k === sel ? 'on' : ''}"><small>${from + j + 1}<b>${k === 'hand' ? '' : '×' + game.s.inv[k]}</b></small>${k === 'hand' ? 'Hand' : info(k).name + (k.includes('|') ? ' +' : '')}</div>`).join(''); world.setHand(sel); }
game.on('inv', drawHot);

// ---------- Zielen ----------
const REACH = 3.2; let aim = {}, cab = null, hold = 0, holdOn = null, down = false, dragPort = false, heldSort = null, ringsDirty = true, xT = 0, combo = 0, comboT = 0, shake = 0;
function rayBox(o, d, b) { let t0 = -1e9, t1 = 1e9, ax = 0; const O = [o.x, o.y, o.z], D = [d.x, d.y, d.z]; for (let i = 0; i < 3; i++) { if (Math.abs(D[i]) < 1e-8) { if (O[i] < b[i] || O[i] > b[i + 3]) return null; continue; } let a = (b[i] - O[i]) / D[i], c = (b[i + 3] - O[i]) / D[i]; if (a > c) [a, c] = [c, a]; if (a > t0) { t0 = a; ax = i; } t1 = Math.min(t1, c); } if (t0 > t1 || t0 < 0) return null; const n = [0, 0, 0]; n[ax] = -Math.sign(D[ax]); return { t: t0, n }; }
const entBox = e => { const b = boundsOf(e); return [b.x0 * G, 0, b.z0 * G, b.x1 * G, b.y1 * G, b.z1 * G]; };
const STATIC = [{ k: 'term', b: [.3, 0, 0, 1.9, 1.56, .78] }, { k: 'table', b: [TABLE.x0, 0, TABLE.z0, TABLE.x1, TABLE.y, TABLE.z1] }];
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
  game.s.boxes.forEach((b, i) => { const p = boxPos(i), h = rayBox(o, d, [p.x - .17, p.y - .17, p.z - .17, p.x + .17, p.y + .17, p.z + .17]); if (h && h.t < a.t && h.t < REACH) { a.t = h.t; a.kind = 'box'; a.box = b; a.boxP = p; a.surf = null; } });
  if (game.s.sort) { let best = 1; for (const it of game.s.sort.items) { if (it.id === heldSort) continue; const v = sortPos(it).sub(o), t = v.dot(d), q = v.addScaledVector(d, -t).length() / .085; if (t < REACH && q < best) { best = q; a.item = it; } } BINS.forEach((b, i) => { const h = rayBox(o, d, [b.x - .21, .9, b.z - .27, b.x + .21, 1.14, b.z + .27]); if (h && h.t < REACH) a.bin = i; }); }
  a.reach = a.t < REACH; return a;
}
function snap(a) { // Blickpunkt auf das Kabelraster legen
  if (a.surf == null || a.kind === 'ceil' || a.t > REACH + .8) return null; const g = [a.p.x, a.p.y, a.p.z].map(v => Math.round(v / G)), ax = a.n.findIndex(v => v), W = game.room.w * CELL, D = game.room.d * CELL;
  if (a.kind === 'tray') g[1] = 97; else g[ax] += a.n[ax]; g[0] = Math.max(1, Math.min(W - 1, g[0])); g[1] = Math.max(1, Math.min(118, g[1])); g[2] = Math.max(1, Math.min(D - 1, g[2])); return { g, ax: a.kind === 'tray' ? 1 : ax };
}

// ---------- Kabel ----------
function startCable(p) { cab = { port: p, pts: [p.g], cur: p.g, prev: null, alt: 0, color: opts['col_' + p.type] || 0, stack: [] }; ringsDirty = true; S('bend'); }
function cancel() { cab = null; world.setPreview(null); world.dot.visible = false; ringsDirty = true; }
function planCable() {
  const end = aim.port, s = end ? { g: end.g } : snap(aim), k = s ? s.g + '|' + (end?.key || '') + '|' + cab.alt + '|' + cab.cur + '|' + keys.ShiftLeft : ''; if (k === cab.k) return; cab.k = k; cab.plan = null; if (!s) { world.setPreview(cab.pts.length > 1 ? cab.pts : null, cab.port.type, '#9fb4bb'); return; }
  let g = s.g; const kA = cab.port.key, kB = end?.key;
  if (!end && !keys.ShiftLeft) { let best = 1e9; const c = [0, 1, 2].filter(i => i !== s.ax); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const q = s.g.slice(); q[c[0]] += i; q[c[1]] += j; if (q.some(v => v < 1)) continue; const r = game.routes(cab.prev, cab.cur, q, cab.port.type, kA, kB)[0], v = (r?.cost || 0) + (Math.abs(i) + Math.abs(j)) * .7; if (v < best) { best = v; g = q; } } }
  const R = game.routes(cab.prev, cab.cur, g, cab.port.type, kA, kB); if (!R.length) return; const r = R[cab.alt % R.length], pts = Game.simplify([...cab.pts, ...r.pts.slice(1)]); if (pts.length < 2) return; const q = game.evalPath(pts, cab.port.type, kA, kB); cab.plan = { g, pts, raw: r.pts, q, end }; world.setPreview(pts, cab.port.type, q.score >= 80 ? '#3dff9e' : q.score >= 55 ? '#ffd23f' : '#ff5367');
  world.dot.visible = true; world.dot.position.set(...g).multiplyScalar(G);
}
function clickCable() {
  planCable(); const p = cab.plan; if (!p) return S('bad'); if (p.end) { const wasOn = onCount(), r = game.addCable(cab.port.key, p.end.key, p.pts, cab.color); if (r.err) { ui.toast(r.err, 'bad'); return S('bad'); }
    const gr = grade(r.c.q.score); S('plug', { S: 3, A: 2, B: 1 }[gr] || 0); ui.float(gr === 'S' ? 'S  Perfekt!' : gr); const e = V(...p.end.g).multiplyScalar(G); world.burst(e, CABLE[r.c.type].colors[r.c.color], gr === 'S' ? 26 : 12, .6); cancel(); if (onCount() > wasOn) { setTimeout(() => S('online'), 150); } save(); return; }
  if (p.g.every((v, i) => v === cab.cur[i])) return; cab.stack.push({ pts: cab.pts, cur: cab.cur, prev: cab.prev }); cab.pts = p.pts; cab.prev = p.raw.at(-2); cab.cur = p.g; cab.alt = 0; cab.k = ''; S('bend', cab.pts.length);
}
const onCount = () => [...game.dev.values()].filter(x => isServer(x.d) && x.d.on).length;

// ---------- Aktionen ----------
function plan() { // Was würde ein Klick mit dem gewählten Gegenstand tun?
  if (sel === 'hand' || aim.box) return null; const it = info(sel), k = baseId(sel);
  if (k === 'rack' || k === 'tray' || it.kind === 'chiller') { const t = k === 'tray' && aim.d.y > .05 ? (2.4 - aim.o.y) / aim.d.y : aim.d.y < -.05 ? Math.min(-aim.o.y / aim.d.y, aim.kind === 'floor' ? 99 : aim.t) : aim.t, p = aim.o.clone().addScaledVector(aim.d, Math.min(t, 5)); let cx, cz; if (k === 'tray') { cx = Math.floor(p.x / .6); cz = Math.floor(p.z / .6); } else { cx = Math.round(p.x / .6 - (rot % 2 ? .5 : 1)); cz = Math.round(p.z / .6 - (rot % 2 ? 1 : .5)); }
    const ok = game.canPlace(sel, cx, cz, rot), f = k === 'tray' ? [[cx, cz]] : footprint(cx, cz, rot), h = k === 'rack' ? 2.2 : k === 'tray' ? .07 : 1.4, xs = f.map(c => c[0]), zs = f.map(c => c[1]), w = Math.max(...xs) - Math.min(...xs) + 1, d = Math.max(...zs) - Math.min(...zs) + 1; return { type: 'place', ok, cx, cz, ghost: { ok, dir: k === 'tray' ? null : DIRS[rot].n, pos: V((Math.min(...xs) + w / 2) * .6, k === 'tray' ? 2.41 : h / 2, (Math.min(...zs) + d / 2) * .6), size: V(w * .6, h, d * .6) } }; }
  if (it.u && aim.kind === 'rack' && aim.front && aim.reach) { const free = [aim.slot, aim.slot + 2, aim.slot - 2].map(s => Math.max(0, Math.min(RACK_U - it.u, s))).map(s => s - s % 2), s = free.find(s => game.slotFree(aim.e, s, it.u)), sl = s ?? free[0]; return { type: 'mount', ok: s !== undefined, slot: s, ghost: { ...devBox(aim.e, sl, it.u), ok: s !== undefined } }; }
  if (it.part && aim.dev && aim.reach) { const d = aim.dev; return { type: 'part', dev: d, ok: isServer(d) && it.tier <= info(d.item).max && d.parts[it.part] !== sel, ghost: null }; }
  if ((k === 'scrap' || k === 'shards') && aim.kind === 'table' && aim.reach) return { type: 'sort', ok: !game.s.sort }; return null;
}
const devBox = (e, slot, u) => { const [x, z] = centerOf(e), n = DIRS[e.rot].n, w = .6, d = .5; return { pos: V(x * G + n[0] * .06, (RACK_BASE + (slot + u / 2) * U) * G, z * G + n[1] * .06), size: e.rot % 2 ? V(d, u * U * G, w) : V(w, u * U * G, d) }; };
const devPos = d => { const { e } = game.dev.get(d.id), n = DIRS[e.rot].n; return devBox(e, d.slot, 2).pos.add(V(n[0] * .28, 0, n[1] * .28)); };
function harvest(d) {
  const { e } = game.dev.get(d.id), L = game.up('grab'), list = L === 2 ? e.devs : L === 1 ? e.devs.filter(x => Math.abs(x.slot - d.slot) <= 2) : [d]; let v = 0;
  for (const x of list) if (game.canHarvest(x)) { v += game.harvest(x, combo); world.burst(devPos(x), '#ffe14d', 9, .7); } if (v) { S('harvest', combo); combo++; comboT = 1.6; ui.float('+' + cr(Math.max(1, v)) + (combo > 2 ? '  ×' + combo : '')); }
}
function press() {
  down = true; aim = look(); if (cab) return clickCable(); const P = plan();
  if (P) { if (!P.ok) { S('bad'); if (P.type === 'part' && isServer(P.dev)) ui.toast(game.install(P.dev, sel).err || '', 'bad'); if (P.type === 'sort') ui.toast('Erst den Tisch leer sortieren.', 'bad'); return; }
    if (P.type === 'place') { game.place(sel, P.cx, P.cz, rot); S('place'); world.burst(P.ghost.pos.clone().setY(.1), '#9fdcf0', 20, .8); } if (P.type === 'mount') { game.mount(aim.e, sel, P.slot); S('mount'); }
    if (P.type === 'part') { const on = onCount(); game.install(P.dev, sel); S('mount'); world.burst(devPos(P.dev), '#3dff9e', 10, .5); if (onCount() > on) S('online'); } if (P.type === 'sort') { game.startSort(sel); S('place'); sel = 'hand'; } drawHot(); save(); return; }
  if (heldSort != null) { if (aim.bin != null) return dropSort(aim.bin); if (aim.item) { heldSort = world.heldSort = aim.item.id; return S('tick'); } return; }
  if (aim.item && aim.reach !== false) { heldSort = world.heldSort = aim.item.id; return S('tick'); }
  if (aim.box) { const b = game.pickup(aim.box.id); S('mount'); ui.toast(`${b.n} × ${itemName(b.item)} eingepackt`); if (sel === 'hand' && !game.s.boxes.length) sel = bar()[1]; drawHot(); return save(); }
  if (aim.kind === 'term' && aim.reach) return openTerm(); if (sel !== 'hand') return;
  if (aim.port && aim.reach) { const c = game.used.get(aim.port.key); if (!c) { startCable(aim.port); dragPort = true; return; } if (!game.broken(aim.dev?.id)) { const other = game.port.get(c.a === aim.port.key ? c.b : c.a); game.removeCables([c]); S('unplug'); startCable(other); return; } }
}
function dropSort(bin) { const id = heldSort, r = game.sortInto(id, bin); heldSort = world.heldSort = null; if (!r) return; if (!r.ok) { S('bad'); shake = .15; ui.float('Falsche Kiste'); return; } world.flyTo(id, bin); S('good', r.combo); world.burst(V(BINS[bin].x, 1.05, BINS[bin].z), '#ffe14d', 8, .5); if (r.combo > 1 || r.v) ui.float((r.v ? '+' + cr(Math.max(1, r.v)) : '') + (r.combo > 1 ? '  ×' + r.combo : '')); if (r.done) { S('cash'); ui.toast(r.done.perfect ? `<b>Fehlerfrei!</b>Bonus ${cr(r.done.bonus)}` : 'Tisch leer sortiert', 'good'); save(); } }
function release() { down = false; if (heldSort != null) { aim = look(); if (aim.bin != null) dropSort(aim.bin); } if (cab && dragPort) { aim = look(); if (aim.port && game.compatible(cab.port, aim.port)) clickCable(); } dragPort = false; }
function dismantle(full) {
  if (aim.cable || (aim.port && game.used.get(aim.port.key))) { game.removeCables([aim.cable || game.used.get(aim.port.key)]); S('unplug'); return true; } if (!full || !aim.reach) return false;
  if (aim.dev) game.unmount(aim.dev); else if (aim.e) game.removeEnt(aim.e); else return false; S('unplug'); S('mount'); save(); return true;
}

// ---------- Anzeige ----------
function tip() {
  if (cab) { const p = cab.plan; if (!p) return `<b>${CABLE[cab.port.type].name}</b><em>Auf Rack, Wand, Boden oder Trasse zeigen</em>`; const q = p.q, w = [q.cross && `${q.cross}× gekreuzt`, q.block && 'verdeckt Anschlüsse', q.over && 'liegt auf anderem Kabel', q.cover && 'verdeckt Geräte', q.air > 3 && 'hängt in der Luft', q.floor > 3 && 'Stolperfalle am Boden', q.inside && 'geht durch ein Rack'].filter(Boolean); return `<b class="big">${grade(q.score)} <em>${q.score}</em></b>${w.length ? `<span class="bad">${w.join('\n')}</span>` : '<span class="ok">Sauber geführt</span>'}\n<em>${q.len.toFixed(1).replace('.', ',')} m, ${cr(Math.max(1, Math.ceil(q.len * CABLE_COST)))}</em>`; }
  if (aim.item || aim.bin != null) return ''; if (aim.box) return `<b>${aim.box.n} × ${itemName(aim.box.item)}</b><em>Klick zum Einpacken</em>`; if (!aim.reach && !aim.port) return '';
  if (aim.port) { const p = aim.port, c = game.used.get(p.key); return `<b>${CABLE[p.type].name}-${p.io === 'out' ? 'Ausgang' : 'Eingang'}</b>` + (c ? `<em>Belegt, Note ${grade(c.q.score)} (${c.q.score})\nKlick zum Umstecken</em>` : `<em>Klick, um ein Kabel zu ziehen</em>`); }
  if (aim.cable) { const q = aim.cable.q; return `<b class="big">${grade(q.score)} <em>${q.score}</em></b><em>${CABLE[aim.cable.type].name}kabel${q.cross ? `, ${q.cross}× gekreuzt` : ''}</em>`; }
  if (aim.dev) { const d = aim.dev, it = info(d.item); if (d.fault || d.hack || d.trip) return `<b>${it.name}</b><span class="bad">${d.fault ? 'Kurzschluss' : d.hack ? 'Infiziert' : 'Überlastet, abgeschaltet'}</span>\n<em>Maus gedrückt halten zum ${d.hack ? 'Säubern' : 'Beheben'}</em>`;
    if (isServer(d)) { const miss = [!d.parts.cpu && 'CPU', !d.parts.ram && 'RAM', !d.pow && 'Strom', !d.net && 'Netzwerk'].filter(Boolean); return `<b>${it.name}</b>` + (miss.length ? `<span class="bad">Fehlt: ${miss.join(', ')}</span>` : `<span class="ok">${nf(d.rate)} TB/s</span>\nPuffer ${Math.round(d.buf / game.bufCap(d) * 100)} %`) + `\n<em>${game.serverWatt(d)} W</em>`; }
    return `<b>${it.name}</b>` + (it.kind === 'cooler' ? (d.on ? '<span class="ok">Kühlt</span>' : '<span class="bad">Keine Leitung zum Chiller</span>') : `${d.on ? '' : '<span class="bad">Nicht angeschlossen</span>\n'}<em>${nf(d.load)} / ${nf(it.cap)} ${it.kind === 'pdu' ? 'W' : 'TB/s'}</em>`); }
  if (aim.kind === 'rack') { const e = aim.e, o = game.rackOrder(e); return `<b>Rack</b>${Math.round(e.temp)} °C${e.temp > 72 ? ' <span class="bad">zu heiß, gedrosselt</span>' : ''}\n<em>Wärme ${nf(e.heat)} / ${nf(e.cap)} W${o ? `\nOrdnung ${Math.round(o)} %` : ''}${e.row ? `\nReihenbonus +${Math.round(e.row * 100)} %` : ''}${game.aisle(e) ? '\nFreier Gang: +25 % Lüftung' : ''}</em>`; }
  if (aim.kind === 'chiller') return `<b>${info(aim.e.item).name}</b>` + (aim.e.on ? `<span class="ok">Läuft</span>\n<em>${nf(aim.e.use)} / ${nf(info(aim.e.item).cap)} W</em>` : '<span class="bad">Braucht Strom direkt vom Sicherungskasten</span>');
  if (aim.kind === 'term') return '<b>Terminal</b><em>Klick zum Öffnen</em>'; if (aim.kind === 'table') return game.s.sort ? '' : '<b>Sortiertisch</b><em>Kiste in die Hand nehmen und hier ausleeren</em>'; if (nearBRK() && game.s.mainTrip) return '<b>Sicherungskasten</b><span class="bad">Sicherung raus</span>\n<em>Maus gedrückt halten</em>'; return '';
}
const nearBRK = () => aim.reach && aim.kind === 'wall' && aim.n[2] === 1 && Math.abs(aim.p.x - 2.7) < .4 && Math.abs(aim.p.y - 1.45) < .5;
function keysHint() { const k = (a, b) => `<span><kbd>${a}</kbd>${b}</span>`; if (cab) return k('Klick', 'Punkt setzen') + k('R', 'Weg wechseln') + k('C', 'Farbe') + k('Shift', 'ohne Magnet') + k('Rechtsklick', 'zurück'); if (heldSort != null || game.s.sort && aim.kind === 'table') return k('Klick', heldSort != null ? 'in die passende Kiste' : 'Teil greifen'); if (sel !== 'hand') { const t = info(sel); return (sel === 'rack' || t.kind === 'chiller' ? k('R', 'Drehen') : '') + k('Klick', t.part ? 'in Server einbauen' : t.u ? 'ins Rack schieben' : t.cat === 'job' || sel === 'scrap' ? 'am Sortiertisch ausleeren' : 'Aufstellen') + k('Q', 'Hand'); }
  if (aim.cable) return k('X', 'Kabel entfernen') + k('C', 'Umfärben'); if (aim.dev && aim.reach) return (isServer(aim.dev) ? k('Maus halten', 'Daten ernten') : '') + k('X halten', 'Ausbauen'); if (aim.e && aim.reach) return k('X halten', 'Komplett abbauen'); return k('Tab', 'Terminal') + k('Mausrad', 'Gepäck') + k('Rechtsklick', 'Zoom'); }
function nextStep() {
  const s = game.s, racks = s.ents.filter(e => e.kind === 'rack'), sv = [...game.dev.values()].filter(x => isServer(x.d)).map(x => x.d), has = c => Object.keys(s.inv).some(k => baseId(k).startsWith(c)); if (s.tut.jobs > 0 && s.tut.harvested > 0 && s.level > 1) { return game.faults ? ['Störung beheben', 'Such das rot blinkende Rack und halte die Maus auf das Gerät.'] : null; }
  if (!racks.length) return s.boxes.some(b => b.item === 'rack') ? ['Lieferung einpacken', 'Klick die vier Kisten auf dem gelben Pad an.'] : ['Rack aufstellen', 'Wähl das Rack im Gepäck. R dreht, der gelbe Pfeil zeigt nach vorn.'];
  if (!sv.length) return ['Gehäuse einschieben', 'Wähl das Gehäuse Mk1 und klick auf die Vorderseite im Rack.']; const d = sv.find(d => d.on) || sv[0]; if (!d.parts.cpu || !d.parts.ram) return ['CPU und RAM einbauen', has('cpu') || has('ram') ? 'Wähl das Teil und klick auf den Server.' : 'Kauf die Teile im Terminal (Tab).'];
  if (!d.pow) return ['Stromkabel ziehen', 'Mit leerer Hand auf den orangen Anschluss links am Server klicken. Dann Ecken setzen, bis zum STROM-Kasten an der Wand.']; if (!d.net) return ['Netzwerkkabel ziehen', 'Vom blauen Anschluss rechts bis zum UPLINK-Kasten.']; if (!s.tut.harvested) return ['Daten ernten', 'Warte ein paar Sekunden, dann Maus gedrückt halten und über den Server streichen.'];
  if (!s.tut.jobs) return s.jobs.length ? ['Auftrag erledigen', 'Pack die Kiste vom Pad ein, leer sie am Tisch unterm Fenster aus und sortier die Splitter.'] : ['Ersten Auftrag annehmen', 'Tab drücken, dann Aufträge. Die Sortierkiste bringt schnelles Geld.']; return ['Zweiten Server bauen', 'Mit Stromleiste und Switch ganz oben im Rack bleiben die Kabel kurz und ordentlich.'];
}

// ---------- Eingabe ----------
const lock = () => { try { const p = $('c').requestPointerLock(); p?.catch?.(() => {}); } catch {} };
function resume() { snd.start(); $('title').hidden = true; $('hud').hidden = false; playing = true; lock(); }
function pause() { if (!playing) return; playing = false; down = false; for (const k in keys) keys[k] = false; if (ui.isOpen) return; $('title').hidden = false; $('hud').hidden = true; $('go').textContent = 'Weiterspielen'; $('ttxt').textContent = 'Pause. Dein Spielstand ist gesichert.'; save(); }
function openTerm(t) { cancel(); playing = false; down = false; for (const k in keys) keys[k] = false; ui.open(t); $('hud').hidden = true; document.exitPointerLock?.(); S('tick'); }
function closeTerm() { ui.close(); resume(); }
$('go').onclick = resume; document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement && playing) pause(); });
addEventListener('mousemove', e => { if (!playing) return; const k = .0021 * opts.sens * cam.fov / opts.fov; if (Math.abs(e.movementX) > 400 || Math.abs(e.movementY) > 400) return; pl.yaw -= e.movementX * k; pl.pitch = Math.max(-1.5, Math.min(1.5, pl.pitch - e.movementY * k)); });
$('c').addEventListener('mousedown', e => { if (!playing) return; if (!document.pointerLockElement) lock(); if (e.button === 0) press(); if (e.button === 2) { if (cab) { const s = cab.stack.pop(); if (s) { Object.assign(cab, s, { k: '', alt: 0 }); S('tick'); } else { cancel(); S('unplug'); } } else keys.zoom = true; } });
addEventListener('mouseup', e => { if (e.button === 0) release(); if (e.button === 2) keys.zoom = false; }); addEventListener('contextmenu', e => { if (e.target.id !== 'sv') e.preventDefault(); });
addEventListener('wheel', e => { if (!playing) return; const b = bar(), i = b.indexOf(sel); select(b[(i + Math.sign(e.deltaY) + b.length) % b.length]); }, { passive: true });
addEventListener('keydown', e => {
  if (e.code === 'Tab') { e.preventDefault(); if (ui.isOpen) closeTerm(); else if (playing) openTerm(); return; } if (e.code === 'Escape' && ui.isOpen) return closeTerm(); if (!playing || e.ctrlKey || e.metaKey) return; if (!e.repeat) keys[e.code] = true; else return; if (/^(Space|Arrow)/.test(e.code)) e.preventDefault();
  if (/^Digit[1-9]$/.test(e.code)) { const b = bar(), from = Math.max(0, Math.min(b.indexOf(sel) - 4, b.length - 9)), k = b[from + +e.code[5] - 1]; if (k) select(k); } if (e.code === 'KeyQ') select('hand'); if (e.code === 'KeyR') { if (cab) { cab.alt++; cab.k = ''; } else rot = (rot + 1) % 4; S('tick'); } if (e.code === 'KeyE') { press(); down = false; }
  if (e.code === 'KeyC') { const n = 4; if (cab) { cab.color = (cab.color + 1) % n; opts['col_' + cab.port.type] = cab.color; localStorage.setItem(OKEY, JSON.stringify(opts)); ui.toast(`<span style="color:${CABLE[cab.port.type].colors[cab.color]}">Kabelfarbe ${cab.color + 1}</span>`, '', 1200); } else if (aim.cable) { aim.cable.color = (aim.cable.color + 1) % n; world.slow = 1; } S('tick'); }
  if (e.code === 'KeyX') { xT = 0; keys.xDone = dismantle(false); }
});
addEventListener('keyup', e => { keys[e.code] = false; }); addEventListener('blur', () => { for (const k in keys) keys[k] = false; down = false; }); addEventListener('resize', () => world.resize()); addEventListener('beforeunload', save); document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });

// ---------- Hauptschleife ----------
function blocked(x, z) { const r = .22, W = game.room.w * .6, D = game.room.d * .6; if (x < r || z < r || x > W - r || z > D - r) return true; const hit = b => x > b[0] - r && x < b[3] + r && z > b[2] - r && z < b[5] + r; return STATIC.some(s => hit(s.b)) || game.s.ents.some(e => e.kind !== 'tray' && hit(entBox(e))); }
function move(dt) {
  const f = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0), s = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0), l = Math.hypot(f, s); if (l) { const v = 2.9 * (1 + .15 * game.up('legs')) * (keys.ShiftLeft && !cab ? 1.55 : 1) * dt / l, sn = Math.sin(pl.yaw), cs = Math.cos(pl.yaw), dx = (-sn * f + cs * s) * v, dz = (-cs * f - sn * s) * v, stuck = blocked(pl.p.x, pl.p.z); if (stuck || !blocked(pl.p.x + dx, pl.p.z)) pl.p.x += dx; if (stuck || !blocked(pl.p.x, pl.p.z + dz)) pl.p.z += dz; pl.p.x = Math.max(.22, Math.min(game.room.w * .6 - .22, pl.p.x)); pl.p.z = Math.max(.22, Math.min(game.room.d * .6 - .22, pl.p.z)); pl.bob += v * 5; }
  shake = Math.max(0, shake - dt); cam.position.set(pl.p.x, pl.p.y + Math.sin(pl.bob) * .012, pl.p.z); cam.rotation.set(pl.pitch, pl.yaw, Math.sin(shake * 60) * shake * .06); const fov = keys.zoom ? opts.fov * .5 : opts.fov; if (Math.abs(cam.fov - fov) > .1) { cam.fov += (fov - cam.fov) * Math.min(1, dt * 14); cam.updateProjectionMatrix(); } cam.updateMatrixWorld();
}
let last = performance.now(), T = 0, simT = 0, hudT = 0, saveT = 0;
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.1, (now - last) / 1000); last = now; T += dt; const active = playing || ui.isOpen;
  if (active) { simT += dt; while (simT >= .25) { simT -= .25; game.tick(.25); } if ((saveT += dt) > 10) { saveT = 0; save(); } }
  if (playing) {
    move(dt); aim = look(); if (cab) planCable(); const P = cab ? null : plan(); world.setGhost(P?.ghost); const hot = P?.type === 'part' ? P.dev : sel === 'hand' && !cab && aim.reach && !aim.port && !aim.cable && aim.dev; world.setHL(hot ? devBox(game.dev.get(hot.id).e, hot.slot, info(hot.item).u) : aim.box ? { pos: aim.boxP, size: V(.34, .34, .34) } : aim.bin != null && heldSort != null ? { pos: V(BINS[aim.bin].x, 1, BINS[aim.bin].z), size: V(.42, .22, .52) } : aim.item ? { pos: sortPos(aim.item), size: V(.15, .08, .15) } : null, P?.type === 'part' && !P.ok ? '#ff5367' : '#ffe14d');
    const ring = cab ? game.ports.filter(p => game.compatible(cab.port, p)) : aim.port ? [aim.port] : [], rk = (cab ? 'c' : 'h') + (aim.port?.key || '') + ring.length; if (ringsDirty || rk !== world.rk) { world.rk = rk; ringsDirty = false; world.setRings(ring, aim.port); }
    // Halten: reparieren oder ernten
    const br = !cab && aim.reach ? (aim.dev && game.broken(aim.dev.id) ? aim.dev.id : nearBRK() && game.s.mainTrip ? 'BRK' : null) : null; if (down && br) { if (holdOn !== br) { holdOn = br; hold = 0; } hold += dt / (1.5 * .7 ** game.up('repair')); if (Math.random() < .3) world.burst(aim.p, '#ffb02e', 2, .8); if (hold >= 1) { game.repair(br); hold = 0; holdOn = null; S('fix'); world.burst(aim.p, '#3dff9e', 24, 1); } } else { holdOn = null; hold = 0; if (down && !cab && sel === 'hand' && heldSort == null && aim.reach && aim.dev && isServer(aim.dev)) harvest(aim.dev); }
    if (comboT > 0 && (comboT -= dt) <= 0) combo = 0; if (keys.KeyX && !keys.xDone) { const need = aim.dev ? .35 : 1; if (aim.reach && (aim.dev || aim.e) && !cab) xT += dt / need; if (xT >= 1) { dismantle(true); xT = 0; keys.xDone = true; } } else xT = 0;
    document.querySelector('#cross circle').style.strokeDashoffset = 113 * (1 - Math.min(1, hold || xT));
    if ((hudT -= dt) <= 0) { hudT = .1; $('tip').innerHTML = tip(); const k = keysHint(); if (k !== frame.k) $('keys').innerHTML = frame.k = k; if ((frame.n = (frame.n || 0) + 1) % 3 === 0) ui.hud(nextStep()); }
  } else { if (ui.isOpen && (hudT -= dt) <= 0) { hudT = .5; ui.live(); } if (!ui.isOpen && !saved && !frame.played) { cam.position.set(4.9 + Math.sin(T * .12) * .5, 1.75, 5.2); cam.rotation.set(-.05, .75 + Math.sin(T * .1) * .1, 0); } }
  if (playing) frame.played = true; world.update(dt, T);
}
$('help').innerHTML = [['W A S D', 'Laufen, Shift rennt'], ['Maus', 'Umsehen, Klick benutzt, Rechtsklick zoomt'], ['Halten', 'Über Server streichen und Daten ernten'], ['Mausrad', 'Gepäck durchschalten, Q leert die Hand'], ['Tab', 'Terminal: kaufen, Aufträge, Ausbau'], ['R / C / X', 'Drehen, Kabelfarbe, Abbauen'], ['Esc', 'Pause']].map(([a, b]) => `<dt><kbd>${a}</kbd></dt><dd>${b}</dd>`).join('');
move(0); applyOpts(); drawHot(); ui.hud(nextStep()); $('go').textContent = saved ? 'Weiterspielen' : 'Spiel starten'; window.datapunk = { game, world, pl, get aim() { return aim; }, get cab() { return cab; } }; requestAnimationFrame(frame);

// Seiten fürs Fenster: Werbetafel im Ausbau, Fernglasfunde unter Entdecken
import { FINDS, FINDN, findsAt, PLK } from './finds.js';
import { findPic } from './findart.js';
import { BOARD } from './citylife.js';
import { ROOMS } from './data.js';
import { ART, MOTIFS } from './graffiti.js';
const pics = {}, pic = (k, open) => pics[k + open] ||= findPic(k, open);
export const LINES = ['Dein Rechenzentrum nebenan', 'Wir schlafen nie', 'So schnell wie dein Puls', 'Mit noch mehr Neon'];
export function findsPage(g) {
  const here = PLK[g.s.room], n = g.foundN(), own = Math.max(g.s.home?.own || 0, g.s.room), L = PLK.map((_, i) => i).sort((a, b) => (b === g.s.room) - (a === g.s.room) || a - b);
  return `<div class="fdh"><b>${n}</b><div><strong>von ${FINDN} Gestalten der Stadt gefunden</strong><div class="bar2"><u style="width:${n / FINDN * 100}%"></u></div></div><p>Klick am Fenster auf das Fernglas und halte genau auf eine Gestalt. An jedem Ort leben fünf, die fünfte zeigt sich selten.</p></div><div class="fds">` + L.map(i => { const p = PLK[i], F = findsAt(p), c = g.foundN(p), o = i <= own; return `<section class="${p === here ? 'here' : ''} ${o ? '' : 'far'}" style="--c:${ROOMS[i].col}"><h3>${o ? ROOMS[i].name : 'Noch nicht bezogen'}<em>${c} von 5</em></h3><div>${F.map(k => { const ok = g.found(k), f = FINDS[k]; return `<figure class="${ok ? 'ok' : ''} ${f.rare ? 'rare' : ''}">${o ? `<img src="${pic(k, ok)}" alt="">` : '<i>?</i>'}<figcaption>${ok ? f.n : o ? f.rare ? 'Selten' : 'Noch versteckt' : ''}</figcaption></figure>`; }).join('')}</div></section>`; }).join('') + '</div>';
}
export function boardPage(g, cr) {
  const s = g.s, b = s.board; if (s.level < 4) return ''; const c = g.boardCost();
  if (!b) return `<h2 class="mh">Werbetafel gegenüber</h2><section class="bbuy"><svg viewBox="0 0 120 80" aria-hidden="true"><path d="M30 60v20M90 60v20" stroke="#5a4f8a" stroke-width="6"/><rect x="6" y="6" width="108" height="56" rx="4" fill="#3a0f5a" stroke="#12dfff" stroke-width="4"/><text x="60" y="43" text-anchor="middle" font-size="24" font-weight="700" fill="#ff5a9a">DU</text></svg><div><p>Miete die große Tafel vor deinem Fenster. Darauf steht dein Firmenname, und du bestimmst, wie sie aussieht. Sie zieht mit dir um und bringt für immer 5 % mehr Erlös.</p><button class="btn" data-a="bbuy" ${s.credits < c ? 'disabled' : ''}>Tafel mieten für ${cr(c)}</button></div></section>`;
  const col = ['#ff2f6d', '#d99a00', '#8a6a00', '#0e86c4', '#8d3bd1'], own = Object.keys(s.gal || {}).filter(k => ART[k]), arts = own.length ? own : [MOTIFS[0]];
  return `<h2 class="mh">Deine Werbetafel</h2><section class="bset"><div class="bm">${BOARD.map((n, i) => `<button class="${b.m === i ? 'on' : ''}" style="--c:${col[i]}" data-a="bset" data-k="m${i}">${n}</button>`).join('')}</div>${b.m < 3 ? `<h3>Spruch</h3><div class="bl">${LINES.map((t, i) => `<button class="${(b.l || 0) === i ? 'on' : ''}" data-a="bset" data-k="l${i}">${t}</button>`).join('')}</div>` : ''}${b.m === 4 ? `<h3>Motiv</h3><div class="bl">${arts.map(k => `<button class="${(b.a || arts[0]) === k ? 'on' : ''}" data-a="bset" data-k="a${k}">${ART[k].n}</button>`).join('')}</div>` : ''}${b.m === 3 ? '<p class="i">Zeigt deine drei neuesten Rackfotos. Neue machst du mit P.</p>' : ''}<p class="i">Sie hängt draußen vor dem Fenster und bringt 5 % mehr Erlös. Den Firmennamen änderst du in den Einstellungen.</p></section>`;
}

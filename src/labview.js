// Testmenü: oben Bereiche und Suche, darunter Gruppen mit klar beschrifteten Knöpfen. Der Inhalt steht in lab.js
import { LAB, SCENES, WEATHER, LOOKS, SWITCHES, questList } from './lab.js';
import { MINIS, HARD, miniArt } from './minis.js';
import { EXPLORE } from './explore.js';
import { zeitPage } from './zeitview.js';
const btn = (a, k, t, hint, on) => `<button class="lb ${on ? 'on' : ''}" data-a="lab-${a}" data-k="${k}" ${on !== undefined ? `aria-pressed="${!!on}"` : ''}><b>${t}</b>${hint ? `<span>${hint}</span>` : ''}</button>`;
export const labTabs = LAB.map(L => L.id);
export function labPage(g, { tab, q = '', back, cr, nf }) {
  const s = g.s, L = s.lab || {}, wx = L.wx || 'auto', now = { Geld: cr(s.credits), Level: `Level ${s.level}`, Ausbau: `Uplink ${s.uplink + 1}, ${g.room.name}`, Tempo: `×${L.speed || 1}`, Wetter: WEATHER.find(w => w[1] === wx)[2], Stadtnetz: `${Object.keys(s.net.d).length} am Netz`, Können: `${nf(Math.round(s.xp))} ◈`, Tickets: `${s.tix?.L.length || 0} offen` };
  const box = (t, x, c = '') => `<section class="lgr ${c}" data-t="${t}"><h3>${t}${now[t] ? `<em>${now[t]}</em>` : ''}</h3>${x}</section>`;
  const own = {
    '#speed': () => `<div class="lbs">${[1, 3, 10, 30].map(n => btn('speed', n, '×' + n, '', (L.speed || 1) === n)).join('')}</div>`,
    '#sw': () => `<div class="lbs">${Object.entries(SWITCHES).map(([k, t]) => btn('sw', k, t, '', !!L[k])).join('')}</div>`,
    '#quest': () => `<div class="lbs">${btn('do', 'qd', 'Aktuelle abschließen')}${btn('do', 'qb', 'Eine zurück')}</div><select id="labq" aria-label="Zu Quest springen">${questList.map(([i, n]) => `<option value="${i}" ${i === s.quest ? 'selected' : ''}>${i + 1}. ${n}</option>`).join('')}</select>`,
    '#scenes': () => `<p class="i">Dein eigener Stand wird vorher gesichert. Zurück kommst du mit dem gelben Knopf.</p><div class="scn">${back ? '<button class="mine" data-a="lab-back"><b>Zurück zu meinem Spiel</b><span>Stand von vor der ersten Szene</span></button>' : ''}${Object.entries(SCENES).map(([k, [t, d]]) => `<button data-a="lab-scene" data-k="${k}"><b>${t}</b><span>${d}</span></button>`).join('')}</div>`,
    '#minis': () => `<p class="i">Startet sofort und kostet nichts. Danach landest du wieder hier.</p><div class="lbs hard" role="group" aria-label="Schwierigkeit">${Object.entries(HARD).map(([k, n]) => btn('mlv', k, n, '', k === (L.mlv || 'own'))).join('')}</div><div class="minis">${Object.entries(MINIS).map(([k, m], i) => `<button data-a="lab-mini" data-k="m_${k}" style="--f:${m.c || EXPLORE[m.ex].c};--r:${i % 2 ? 1.5 : -1.5}deg"><span class="ic">${miniArt(k)}</span><b>${m.n}</b><small>${m.d}</small></button>`).join('')}</div>`,
    '#wx': () => `<div class="lbs">${WEATHER.map(([k, w, n]) => btn('wx', k, n, '', wx === w)).join('')}</div>`,
    '#zeit': () => zeitPage(g, { nf, cr, btn }),
    '#gfx': () => '<button class="gfxb" data-a="lab-gfx"><b>Grafiktest öffnen</b><span>Licht, Spiegelungen, Lichthof und Farben live verstellen</span><kbd>O</kbd></button>',
    '#looks': () => `<div class="lks">${LOOKS.map(([k, n, d, m]) => `<label class="set"><span>${n}</span><input type="range" min="0" max="${m}" step=".05" value="${L[k] ?? d}" data-lk="${k}"><output>${Math.round((L[k] ?? d) * 100)} %</output></label>`).join('')}</div>`,
  };
  const wide = v => /^#(scenes|minis|gfx|looks|zeit)$/.test(v) ? 'full' : '';
  return `<div class="labn"><nav aria-label="Bereiche des Testmenüs">${LAB.map(A => `<button data-a="labt" data-k="${A.id}" class="${A.id === tab ? 'on' : ''}" ${A.id === tab ? 'aria-current="page"' : ''} style="--c1:${A.c}"><b>${A.n}</b><span>${A.s}</span></button>`).join('')}</nav><label class="labs"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 4a6 6 0 100 12 6 6 0 000-12zM15 15l6 6"/></svg><input id="labs" type="search" placeholder="Alles durchsuchen, zum Beispiel Wal" aria-label="Testmenü durchsuchen" value="${q.replace(/"/g, '&quot;')}" autocomplete="off"></label></div>
    ${LAB.map(A => `<div class="labp" data-lt="${A.id}" style="--t:${A.c}"><h3 class="labh">${A.n}</h3><div class="labg">${Object.entries(A.G).map(([t, v]) => typeof v === 'string' ? box(t, own[v](), wide(v)) : box(t, `<div class="lbs">${Object.entries(v).map(([k, [n, , hint]]) => btn('do', k, n, hint)).join('')}</div>`)).join('')}</div></div>`).join('')}<p class="i labz" hidden>Dazu gibt es hier nichts. Versuch ein anderes Wort.</p>`;
}
// Zeigt nur den gewählten Bereich oder, bei einer Suche, jeden passenden Knopf aus allen Bereichen
export function labFilter(root, tab, q) {
  q = (q || '').trim().toLowerCase(); const hit = e => e.textContent.toLowerCase().includes(q); let any = 0; root.classList.toggle('find', !!q);
  for (const P of root.querySelectorAll('.labp')) { let n = 0; for (const S of P.querySelectorAll('.lgr')) { const all = !q || S.dataset.t.toLowerCase().includes(q); let m = 0; for (const b of S.querySelectorAll('button,label.set,select')) { const ok = all || hit(b); b.hidden = !ok; m += ok; } S.hidden = !m; n += m; } P.hidden = q ? !n : P.dataset.lt !== tab; any += P.hidden ? 0 : 1; }
  const z = root.querySelector('.labz'); if (z) z.hidden = !!any;
}

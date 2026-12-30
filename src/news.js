// Karte auf dem Startbild: zeigt nach einem großen Update einmal, was dazugekommen ist. Nur für alte Spielstände.
import { ROOMS } from './data.js';
import { viewPic } from './placemap.js';
const KEY = 'datapunk.news', NOW = '5';
const LINES = [
  ['Schau öfter aus dem Fenster', 'Am Fensterbrett liegt ein Fernglas. Draußen gibt es Feuerwerk, Paraden, eine Nudeldrohne und einen sehr großen Gast.'],
  ['Überall wohnt schon jemand', 'An jedem Ort lebt ein kleiner Robotergeselle. Sag hallo, dann zeigt er dir sein Herz.'],
  ['Es geht weiter bis Level 30', 'Neue Racks, Chips und Generatoren, legendäre Einzelstücke und Megaprojekte, die am Himmel wachsen.'],
];
export function news(title, g, h) {
  if (localStorage[KEY] === NOW || g.s.stats.time < 240) return null;
  const el = document.createElement('aside'); el.id = 'news'; let at = 1, tm = 0;
  el.innerHTML = `<div class="nv">${ROOMS.map((r, i) => `<img src="${viewPic(i)}" alt="" class="${i === at ? 'on' : ''}">`).join('')}<div class="nn"><b></b><span></span></div></div>
    <div class="nt" role="group" aria-label="Orte ansehen">${ROOMS.map((r, i) => `<button data-i="${i}" style="--c:${r.col}" aria-label="${r.name}"><img src="${viewPic(i)}" alt=""></button>`).join('')}</div>
    <h2>Du kannst jetzt umziehen</h2><p>Elf Orte, jeder mit eigenem Raum, eigener Aussicht und eigenem Vorteil. Deine Sachen kommen mit.</p>
    <dl>${LINES.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl><div class="nb"><button class="ngo">Rundgang starten</button><button class="nor">Selbst ausprobieren</button><button class="nok">Schließen</button></div>`;
  const show = i => { at = i; el.style.setProperty('--c', ROOMS[i].col); el.querySelectorAll('.nv img').forEach((m, j) => m.classList.toggle('on', j === i)); el.querySelectorAll('.nt button').forEach((m, j) => m.classList.toggle('on', j === i)); el.querySelector('.nn b').textContent = ROOMS[i].name; el.querySelector('.nn span').textContent = ROOMS[i].see; };
  const end = () => { clearInterval(tm); localStorage[KEY] = NOW; el.remove(); };
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; h.tick(); if (b.dataset.i) { clearInterval(tm); show(+b.dataset.i); } else { end(); if (b.className === 'ngo') h.tour(); if (b.className === 'nor') h.try(); } };
  show(at); tm = setInterval(() => show((at + 1) % ROOMS.length), 3800); title.append(el); return { end };
}

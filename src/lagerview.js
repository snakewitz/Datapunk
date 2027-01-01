// Der offene Lagerschrank im Tablet: links das Gepäck, rechts die Fächer. Ein Klick schiebt ein Stück hinüber, mit Shift den ganzen Stapel
import { ITEMS } from './data.js';
const rang = k => { const x = ITEMS[k.split('|')[0]]; return x?.part ? ['cpu', 'ram', 'gpu', 'npu', 'hdd'].indexOf(x.part) * 100 + x.tier : 1000; };
export function schrankSeite(g, { cr, img, itemName, col }) {
  const L = g.lagerInit(), n = g.lagerN(), max = g.lagerMax(), q = g.lagerNext(), nah = o => Object.entries(o).filter(([k]) => g.darfRein(k)).sort((a, b) => rang(a[0]) - rang(b[0]) || a[0].localeCompare(b[0]));
  const kachel = (a, [k, v]) => `<button class="kc" data-a="${a}" data-k="${k}" style="--f:${col(k)}" title="${itemName(k)}">${img(k)}<i>${v}</i><span>${itemName(k)}</span></button>`, leer = m => '<u class="kc leer"></u>'.repeat(Math.max(0, m)), A = nah(g.s.inv), B = nah(L.i);
  return `<section class="schr"><header><div class="fuell"><b>${n}</b><span>von ${max} Plätzen belegt</span><div class="bar2"><u style="width:${Math.min(100, n / max * 100)}%"></u></div></div>
    <button class="btn" data-a="alrein">Alle losen Teile einlagern</button>${q ? `<button class="btn alt" data-a="lausbau" data-k="x" ${g.s.level < q.lvl ? 'disabled' : `data-cost="${q.v}" ${g.s.credits < q.v ? 'disabled' : ''}`}>${g.s.level < q.lvl ? `${q.platz} Plätze ab Level ${q.lvl}` : `Ausbauen auf ${q.platz} Plätze, ${cr(q.v)}`}</button>` : '<span class="ok">Voll ausgebaut</span>'}</header>
    <div class="zwei"><div><h3>Gepäck</h3><div class="kcs">${A.map(e => kachel('rein', e)).join('')}${leer(10 - A.length)}</div></div><div class="inn"><h3>Im Schrank</h3><div class="kcs">${B.map(e => kachel('raus', e)).join('')}${leer(Math.max(5, 15 - B.length))}</div></div></div>
    <p class="i">Ein Klick verschiebt ein Stück, mit Shift den ganzen Stapel. Die Schmelze nimmt sich ihre Teile direkt aus dem Schrank.</p></section>`;
}

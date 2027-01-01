// Karte auf dem Startbild: Wer schon vor dem großen Umbau gespielt hat, sieht einmal, was aus seinem Stand geworden ist.
import { ZWEIGE, TAFEL } from './koennen.js';
import { TAFELART } from './tafelview.js';
import { PLATZ } from './platz.js';
const KEY = 'datapunk.neu7' + PLATZ, geld = v => '₵ ' + (v >= 1e12 ? (v / 1e12).toLocaleString('de-DE', { maximumFractionDigits: 1 }) + ' Bio.' : v >= 1e9 ? (v / 1e9).toLocaleString('de-DE', { maximumFractionDigits: 1 }) + ' Mrd.' : v >= 1e6 ? (v / 1e6).toLocaleString('de-DE', { maximumFractionDigits: 1 }) + ' Mio.' : Math.round(v).toLocaleString('de-DE'));
export function news(title, g, h) {
  if (g.neu7 && g.s.stats.time > 240) localStorage[KEY] = JSON.stringify(g.neu7); let q; try { q = JSON.parse(localStorage[KEY]); } catch { /* nichts zu erzählen */ } if (!q) return null;
  const el = document.createElement('aside'); el.id = 'news'; const K = Object.keys(TAFEL).filter((_, i) => i % 3 !== 1).slice(0, 24);
  const L = [q.cores || q.imp ? ['Kerne und Implantate sind ausbezahlt', `${q.cores ? `${Math.round(q.cores)} Kerne stecken jetzt in deinem Kontostand. ` : ''}Was deine Implantate konnten, steckt schon auf der Tafel.`] : null, ['Können kommt vom Tun', 'Kabel, Reparaturen, Aufträge: Alles bringt Können. Was du länger nicht gemacht hast, zählt doppelt.'], ['Die Stadt ruft an', 'Mit dem Prüfgerät suchst du, warum die Kasse spinnt oder der Turm dunkel ist. Tickets warten an der Monitorwand.']].filter(Boolean);
  el.innerHTML = `<div class="nk" aria-hidden="true">${K.map((k, i) => `<i class="${g.ab(k) || i % 5 === 0 ? 'an' : ''}" style="--f:${ZWEIGE[TAFEL[k].z][1]};--i:${i}"><svg viewBox="0 0 60 60"><path d="${TAFELART[k]}" fill-rule="evenodd"/></svg></i>`).join('')}</div><h2>Alles neu geordnet, nichts verloren</h2><p>Deine Räume, Racks, Kabel, Möbel und Einzelstücke stehen noch genau da, wo du sie gelassen hast.</p>
    <ul class="nz"><li><b>${q.lv}</b><span>${q.lv > q.alt ? `dein Level, früher ${q.alt}` : 'dein Level'}</span></li><li><b>${geld(q.geld)}</b><span>nach den neuen Preisen</span></li><li><b>${q.punkte}</b><span>Punkte für die Tafel${q.steckt ? `, ${q.steckt} stecken schon` : ''}</span></li></ul>
    <dl>${L.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl><div class="nb"><button class="ngo">Tafel ansehen</button><button class="nok">Schließen</button></div>`;
  const end = () => { localStorage.removeItem(KEY); el.remove(); };
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; h.tick(); end(); if (b.className === 'ngo') h.tafel(); };
  title.append(el); return { end };
}

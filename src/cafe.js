// Alles, was das Netzcafé sagt und zeigt: Gäste, Antwortzeit, Abendwelle, Turnierabend, Zero. Die Regeln stehen in abend.js, der Saal in gaeste.js.
import { ITEMS } from './data.js';
import { CAFE, TURNIER, PING, STERN, STAU } from './abend.js';
const mm = v => `${Math.floor(v / 60)}:${String(Math.floor(v % 60)).padStart(2, '0')}`, zahl = v => v.toLocaleString('de-DE', { maximumFractionDigits: 1 });
const WORAN = { weg: p => `${zahl(p.m)} m Kabel`, geraete: p => `${p.n} ${p.n === 1 ? 'Gerät' : 'Geräte'} dazwischen`, switch: () => 'Switch ist voll', hitze: () => 'Rack ist zu heiß', stau: () => 'volle Leitung in der Stadt' };
// Woran es gerade am meisten liegt: [Text, Millisekunden]
export const bremse = p => { const L = Object.entries(p.T).filter(q => q[1] > .5).sort((a, b) => b[1] - a[1])[0]; return L ? [WORAN[L[0]](p), L[1]] : null; };
const KL = ms => ms === null || ms > PING.ok ? 'bad' : ms <= PING.gut ? 'ok' : 'good';
// ---------- Seite an der Monitorwand ----------
export const cafeKey = g => { const f = g.abendInit(), s = g.s; return [f.ph, f.turn, f.stau > 0, f.um, f.wette, f.zero, f.n, g.ladWhy(), g.turnWhy(), !!s.m.turnier, g.spieler().length].join('|'); };
const lagen = g => g.spieler().filter(x => x.d.on).map(x => ({ x, p: g.ping(x.d) })).filter(q => q.p);
export function cafeTeile(g) { // alles, was sich laufend ändert
  const f = g.abendInit(), q = g.lage || { gut: 0, ruck: 0, gold: 0 }, n = Math.round(f.g), L = lagen(g), pl = g.spieler().reduce((a, x) => a + (x.d.on ? g.plaetze(x.d) : 0), 0), ms = L.length ? L.reduce((a, o) => a + o.p.ms, 0) / L.length : null;
  return { cf_n: String(n), cf_z: f.ph === 'tag' ? `Nächste Welle in ${mm(Math.max(0, f.t))}` : f.ph === 'kommt' ? 'Sie kommen gerade herein' : `Noch ${mm(Math.max(0, f.t))}`, cf_p: ms === null ? '–' : `${Math.round(ms)} ms`, cf_s: `${pl} Plätze auf deinen Servern`, cf_r: q.ruck ? `<span class="bad">Bei ${q.ruck} ruckelt es</span>` : n ? '<span class="ok">Läuft bei allen</span>' : '<span>Noch ist niemand da</span>', cf_st: f.stau > 0 ? `noch ${Math.ceil(f.stau)} s voll` : '', cf_l: f.turn ? `${Math.max(0, Math.round(f.luft / g.turnLuft() * 100))} %` : '' };
}
export function cafePage(g, icon, cr) {
  const f = g.abendInit(), s = g.s, T = cafeTeile(g), w = g.ladWhy(), tw = g.turnWhy(), L = lagen(g), lang = L.sort((a, b) => b.p.ms - a.p.ms)[0], br = lang && bremse(lang.p), da = s.room === CAFE, e = k => `<em id="${k}">${T[k]}</em>`;
  const stern = Array.from({ length: 5 }, (_, i) => `<i style="--v:${Math.max(0, Math.min(1, f.ruf - i)) * 100}%"></i>`).join('');
  return `<h3>Heute im Netzcafé</h3><section class="abend ${f.ph !== 'tag' ? 'an' : ''}"><div class="wer"><strong id="cf_n">${T.cf_n}</strong><span>spielen gerade</span>${e('cf_z')}</div><dl><div><dt>Antwortzeit</dt><dd id="cf_p">${T.cf_p}</dd></div><div><dt>Ruf</dt><dd class="ruf">${stern}<small>${STERN[Math.round(f.ruf)]}</small></dd></div></dl><div class="wie"><p id="cf_r">${T.cf_r}</p><p id="cf_s">${T.cf_s}</p>${br && lang.p.ms > PING.gut ? `<p>Größte Bremse: ${br[0]}</p>` : ''}</div></section>`
    + (f.stau > 0 ? `<article class="job stau" style="--f:#ff8a1f"><div>${icon('<path d="M5 48V37h9c1-16 8-24 25-25V3l17 15-17 15v-9c-9 1-13 5-14 13v11zM36 40h8v8h-8zM48 40h8v8h-8z" fill-rule="evenodd"/>', '#fff')}</div><div class="bd"><b>Eine Leitung ist voll</b><p>Mitten in der Stadt staut sich alles, bei jedem Gast dauert es länger. Leg einen Weg außen herum.</p><small id="cf_st">${T.cf_st}</small></div><div class="pay"><strong>${cr(g.lohn(.35))}</strong><button class="btn" data-a="umweg">Umleitung legen</button></div></article>` : '')
    + `<div class="cfz">${f.turn ? '' : `<button class="btn" data-a="laden" ${w ? 'disabled' : ''}>${w || 'Heute früher aufmachen'}</button>`}${f.zero && !f.zettel && !f.turn ? `<button class="btn alt" data-a="wette" ${f.wette || f.ph === 'abend' ? 'disabled' : ''}>${f.wette ? 'Die Wette mit Zero gilt' : `Mit Zero wetten: kein Ruckler, ${cr(g.lohn(1))}`}</button>` : ''}</div>`
    + `<h3>Meisterstück</h3><section class="boss probe" style="--c:#a3186a;--d:#3a1f9e"><div class="por">${icon('<path d="M17 8h26v5h9v9c0 7-5 11-11 12-2 4-5 6-8 7v6h8v6H19v-6h8v-6c-3-1-6-3-8-7-6-1-11-5-11-12v-9h9zm0 11h-4v3c0 3 2 5 4 6zm26 0v9c2-1 4-3 4-6v-3z" fill-rule="evenodd"/>', '#ffd92e')}</div><div><small>${s.m.turnier ? 'Schon bestanden' : 'Die Probe für das Netzcafé'}</small><b>Turnierabend</b><p>${f.turn ? 'Alle sind da. Jede Sekunde, in der es ruckelt, kostet Geduld.' : `${TURNIER.g} Leute auf einmal, ${TURNIER.t / 60} Minuten lang. Alle brauchen einen Platz und eine kurze Antwortzeit. Geht es schief, kostet das nichts.`}</p><span>${cr(g.turnLohn())}${s.m.turnier ? '' : ', 250 ◈ und drei Beutekisten'}</span></div><footer><strong id="cf_l">${f.turn ? T.cf_l : Math.min(TURNIER.g, g.kapaz())}</strong><small>${f.turn ? 'Geduld' : `von ${TURNIER.g} Plätzen schnell genug`}</small><button class="btn" data-a="turnier" ${tw ? 'disabled' : ''}>${da || !tw ? tw || 'Türen auf' : 'Nur im Netzcafé'}</button></footer></section>`;
}
export class Cafe {
  constructor(h) { Object.assign(this, h); this.hoeren(); this.sv = 0; }
  // Text am Fadenkreuz für Server mit der Karte „Spiel“. null: nichts Besonderes
  text(d, name) {
    const g = this.game; if (d.rolle !== 'spiel') return null; const kopf = `<b>${name}</b>`, miss = [!d.parts.cpu && 'CPU', !d.parts.ram && 'RAM', !d.pow && 'Strom', !d.net && 'Netzwerk'].filter(Boolean); if (d.boot > 0) return kopf + `<em>Startet neu, noch ${Math.ceil(d.boot)} s</em>`; if (miss.length) return kopf + `<span class="bad">Fehlt: ${miss.join(', ')}</span>`; const p = g.ping(d); if (!p) return null; const b = bremse(p);
    return kopf + `<span class="${KL(p.ms)}">${Math.round(p.ms)} ms${p.ms > PING.ok ? ', es ruckelt' : p.ms <= PING.gut ? ', perfekt' : ''}</span>\n${d.gast || 0} von ${g.plaetze(d)} Plätzen besetzt${b && p.ms > PING.gut ? `\n<em>Am meisten bremst: ${b[0]}</em>` : ''}`;
  }
  notiz() { const g = this.game, f = g.s.abend; this.S('leaf'); if (f.zettel === 1) { f.zettel = 2; const k = g.hehler(); this.S('skill'); this.ui.say(`<b>„Kein einziger Ruckler. Das hat hier noch keiner geschafft.“</b>„Die Wette hast du gewonnen. In der Tasche von Platz 7 liegt was für dich: ${this.name(k)}. Wir hören voneinander, wenn du weiter oben wohnst. Z.“`, 'gold', 8000); this.save(); } else this.ui.say('<b>Die Notiz von Platz 7</b>„Wir hören voneinander, wenn du weiter oben wohnst. Z.“', '', 4200); }
  update(dt) { // Stimmen im Saal: je voller, desto lauter. Zum Glas hin lauter
    if ((this.t = (this.t || 0) - dt) > 0) return; this.t = .5; const g = this.game, f = g.s.abend, da = g.s.room === CAFE && f, v = da ? Math.min(1, f.g / 120) * (.35 + .65 * this.nah()) : 0; this.saal(v);
  }
  hoeren() {
    const { game, ui, S, cr, save, world } = this, neu = () => { if (ui.isOpen) ui.render(true); }, im = (...a) => game.on(...a), hier = () => game.s.room === CAFE, f = () => game.s.abend, coins = n => ui.coins(innerWidth / 2, innerHeight * .4, n, 100, 50), tut = (k, t, c, ms) => { if (game.s.tut[k]) return false; game.s.tut[k] = 1; ui.say(t, c, ms); return true; };
    im('abend', q => {
      if (q.ph === 'kommt') { if (!q.L) { if (hier()) tut('spiel', '<b>Draußen stehen Leute und wollen spielen</b>Steck mit K die Karte „Spiel“ auf einen Server, dann setzen sie sich.', 'gold', 6400); return; } S('tuer'); ui.say(`<b>${f().turn ? 'Die Türen sind auf' : 'Die Abendwelle kommt'}</b>${hier() ? `Gleich wollen bis zu ${q.g} Leute spielen.` : `Im Netzcafé wollen gleich bis zu ${q.g} Leute spielen.`}`, 'gold', 4200); }
      else if (q.ph === 'ende' && q.da) {
        const T = ['Das war ein zäher Abend', 'Ein mittlerer Abend', 'Ein guter Abend', 'Kein einziger hat geflucht'][q.note], r = q.ruf > q.alt + .01 ? 'Dein Ruf steigt.' : q.ruf < q.alt - .01 ? 'Dein Ruf sinkt ein wenig.' : ''; if (q.note === 3) { S('jubel', 1); if (hier()) world.halle?.jubel(5); coins(18); } else S(q.note ? 'good' : 'pop');
        ui.say(`<b>${T}</b>${[r, q.v ? `+${cr(q.v)}${q.wette ? ', Zero zahlt die Wette' : ''}` : q.wette ? 'Die Wette geht an Zero, zahlen musst du nichts.' : '', q.tausch ? `Die Unterstadt zahlt mit ${this.name(q.tausch)}.` : ''].filter(Boolean).join(' ')}`, q.note === 3 ? 'gold' : q.note === 2 ? 'good' : '', 5200);
        if (q.erst) ui.say('<b>An Platz 7 sitzt auf einmal jemand</b>Weißes Haar, kein Wort. Auf dem Bildschirm steht nur ein Name: Zero. Die beste Zeit im ganzen Viertel.', 'gold', 6800); save();
      } neu();
    });
    im('ruckel', q => { S('raunen'); const p = q.d && game.ping(q.d), b = p && bremse(p), ohne = q.ohne > 0; if (tut('ping', `<b>„Ey, es ruckelt!“</b>Jeder Meter Kabel und jedes Gerät bis zum Uplink kostet Zeit. Ab ${PING.ok} Millisekunden merken es die Gäste.${ohne ? '' : b ? ` Gerade bremst am meisten: ${b[0]}.` : ''}`, 'bad', 7000)) return; ui.toast(ohne ? `${q.ohne} Leute finden keinen freien Platz` : `Bei ${q.ruck} Gästen ruckelt es${b ? `: ${b[0]}` : ''}`, 'bad', 3200); });
    im('stau', q => {
      if (q.st === 'an') { S('alert'); ui.say(`<b>Eine Leitung in der Stadt läuft voll</b>${game.s.tut.stau ? 'Leg an der Monitorwand eine Umleitung.' : 'Alle Antworten werden langsamer. An der Monitorwand kannst du den Verkehr außen herum lenken.'}`, 'bad', game.s.tut.stau ? 3600 : 6000); game.s.tut.stau = 1; }
      else if (q.st === 'um') { S('surge'); world.city.wave('#ff2fa8'); ui.toast(`Umleitung steht, für heute ist die Leitung sogar schneller: +${cr(q.v)}`, 'good', 3600); } else ui.toast('Die Leitung ist wieder frei', 'good', 2200); neu();
    });
    im('wette', () => { S('coin', 2); ui.toast('Zero nickt. Die Wette gilt für den nächsten Abend', 'gold', 3200); neu(); });
    im('boot', d => { S('online'); world.pop(game.dev.get(d.id).e.id, d.id, 1); });
    im('turnier', q => {
      if (q.st === 'an') { S('tuer'); this.gong(); world.city.wave('#ff2fa8'); ui.say(`<b>Turnierabend</b>${TURNIER.g} Leute sind unterwegs zu dir. Halt die Leitung kurz.`, 'lvl', 4600); }
      else if (q.st === 'weg') { world.halle?.zero(); return; } else if (q.st === 'aus') { S('raunen'); ui.say(`<b>Heute hat es noch nicht gereicht</b>${q.why} Alle gehen trotzdem gut gelaunt nach Hause und sind beim nächsten Mal etwas geduldiger.`, '', 7000); }
      else { S('jubel', 2); S('jackpot'); world.halle?.jubel(5.9); world.city.wave('#ffd92e'); game.party = Math.max(game.party || 0, 14); ui.say(`<b>${q.first ? 'Meisterstück: der Turnierabend' : 'Wieder ein Abend ohne Ruckler'}</b>Zweihundert Leute, und das ganze Café steht. +${cr(q.v)}${q.first ? ' und 3 Beutekisten' : ''}`, 'gold', 6600); coins(36); if (q.first) { ui.say('<b>Platz 7 ist leer</b>Am Glas klebt eine Notiz.', 'gold', 4600); world.halle?.zero(); } } save(); neu();
    });
  }
}

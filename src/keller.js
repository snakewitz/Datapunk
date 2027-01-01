// Alles, was das Kellergewölbe sagt und zeigt: Rollenkarten, Archiv, Hochwasser. Die Regeln stehen in archiv.js und wasser.js.
import { ITEMS } from './data.js';
import { ROLLEN, ARTEN, ALT } from './archiv.js';
import { KELLER } from './wasser.js';
const min = v => (v * 60).toLocaleString('de-DE', { maximumFractionDigits: v * 60 < 100 ? 2 : 0 }) + ' ₵/min';
// h: alles, was main.js dafür hergibt
export class Keller {
  constructor(h) { Object.assign(this, h); this.nassN = 0; this.nassT = 0; this.trT = 0; this.frT = 0; this.sicher = null; this.hoeren(); }
  karteHint(k) { const d = this.ziel(); const g = this.game; return d ? k('K', `Karte „${ROLLEN[g.naechste(d)].n}“`) + (g.zweiOpen() && d.zwei ? k('Umschalt K', `„${ROLLEN[g.naechste(d, 1)].n}“`) : '') : ''; }
  ziel() { const a = this.aim(); return a.dev && a.reach && this.game.rolleOpen() && a.dev.parts && !this.game.broken(a.dev.id) ? a.dev : null; }
  // K: Karte wechseln. Liegt noch etwas im Archiv, fragt es einmal nach
  karte(andere) {
    const d = this.ziel(), g = this.game; if (!d) { const a = this.aim(); if (a.dev?.parts && a.reach && !g.rolleOpen()) { this.S('bad'); this.ui.toast('Rollenkarten gibt es ab dem Kellergewölbe', '', 2600); } return; }
    const r = g.naechste(d, andere), leer = g.istArch(d) && !(g.zweiOpen() && !andere); // mit zweitem Schacht bleibt das Archiv stecken und alles liegt, wo es lag
    if (g.istArch(d)) { const n = !leer ? 0 : new Set(g.fach(d.id).filter(Boolean).map(q => q.c)).size; if (n && !(this.sicher?.id === d.id && performance.now() - this.sicher.t < 4000)) { this.sicher = { id: d.id, t: performance.now() }; this.S('bad'); return this.ui.toast(`${n === 1 ? 'Hier liegt noch eine Sammlung' : `Hier liegen noch ${n} Sammlungen`}. Noch einmal K räumt sie aus`, 'bad', 3600); } g.setRolle(d, r); }
    else { g.setRolle(d, r); if (r === 'archiv' && !d.parts.hdd) this.ui.toast('Jetzt fehlt noch eine Platte. Die gibt es im Shop bei den Teilen', 'good', 4200); } this.save();
  }
  // Südwand anklicken: erst klingt es nur hohl, später steht dort Tomas' Sender
  klopfen() {
    const m = this.game.s.m.mauer; if (!m) { this.S('hohl'); return this.ui.toast('Dahinter klingt es hohl', '', 2200); } this.S('bend'); const n = m.n = (m.n || 0) + 1;
    this.ui.say(n === 1 ? '<b>Tomas’ Piratensender</b>Vesnas Mann hat hier unten gesendet, jahrelang, und niemand hat ihn gefunden. An der Wand hängen die beiden auf einem Foto.' : n === 2 ? '<b>Eine Fassung ist leer</b>Alles ist trocken, alles ist da, nur eine Senderöhre fehlt. Solche baut nur noch der alte Sendeturm.' : '<b>Er rauscht ganz leise</b>Mit einer Röhre vom Sendeturm würde er wieder senden.', 'gold', 5600); this.save();
  }
  archDev() { const d = this.ziel(); return d && this.game.istArch(d) && d.parts.hdd && !d.schlamm ? d : null; }
  // Text am Fadenkreuz, falls das Gerät gerade nass ist oder Daten aufbewahrt. null: nichts Besonderes
  text(d, name) {
    const g = this.game, arch = g.istArch(d), kopf = `<b>${name}</b>`; if (g.imWasser(d)) return kopf + '<span class="bad">Steht im Wasser</span>\n<em>Läuft wieder, wenn es trocken ist</em>'; if (g.holBar(d)) return kopf + '<span class="bad">Voller Schlamm</span>\n<em>Maus halten: Daten aus der zweiten Kopie zurückholen</em>'; if (d.nass) return kopf + `<span class="bad">Trocknet</span>\n<em>noch ${Math.ceil(d.nass)} s</em>`; if (!arch) return null;
    const miss = [!d.parts.hdd && 'Platte', !d.parts.cpu && 'CPU', !d.parts.ram && 'RAM', !d.pow && 'Strom', !d.net && 'Netzwerk'].filter(Boolean), L = new Set(g.fach(d.id).filter(Boolean).map(q => q.c)); let v = 0; for (const c of L) if (c.p?.[0] === d.id) v += g.archRate(c);
    return kopf + (miss.length ? `<span class="bad">Fehlt: ${miss.join(', ')}</span>` : `<span class="ok">${L.size ? `${L.size} ${L.size > 1 ? 'Sammlungen' : 'Sammlung'}` : 'Noch leer'}${v ? ', ' + min(v) : ''}</span>`) + `\n<em>${Math.round(g.serverWatt(d))} W${g.eingang().length ? `, ${g.eingang().length} warten im Eingang` : ''}</em>`;
  }
  update(dt) { // gesammelte Meldungen, damit nicht jedes Gerät einzeln ruft
    if (this.nassN && (this.nassT -= dt) <= 0) { const n = this.nassN; this.nassN = 0; this.ui.toast(`${n === 1 ? 'Ein Gerät steht' : n + ' Geräte stehen'} im Wasser und ${n === 1 ? 'macht' : 'machen'} Pause`, 'bad', 3000); } if (this.trN && (this.trT -= dt) <= 0) { const n = this.trN; this.trN = 0; this.S('breaker', 2); this.ui.toast(n === 1 ? 'Wieder trocken' : `${n} Geräte sind wieder trocken`, 'good', 2200); }
  }
  hoeren() {
    const { game, ui, S, bang, devPos, cr, save, world } = this, neu = () => { if (ui.isOpen) ui.render(true); }, im = (...a) => game.on(...a);
    im('rolle', ({ d, r }) => { S('mount'); S('hit', 1); world.pop(game.dev.get(d.id).e.id, d.id, 2); bang(devPos(d), 'KARTE STECKT!', ROLLEN[r].n, 'sm'); if (r === 'spiel' && !game.s.tut.gast) { game.s.tut.gast = 1; ui.say('<b>Dieser Server bedient jetzt Gäste</b>Abends bringt das viel, tagsüber wenig. Je kürzer der Weg bis zum Uplink, desto besser läuft es.', 'gold', 6000); } if (r === 'archiv' && !game.s.tut.arch) { game.s.tut.arch = 1; ui.say('<b>Das ist jetzt ein Archiv</b>Es rechnet nicht, es bewahrt auf. Klick den Server an und leg die erste Sammlung hinein.', 'gold', 5600); } neu(); });
    im('archiv', () => save()); im('archweg', n => ui.toast(n === 1 ? 'Eine Sammlung liegt wieder im Eingang' : `${n} Sammlungen liegen wieder im Eingang`, '', 3000));
    im('archneu', c => { if (!game.platten().length || this.mini()) return; const I = game.sammInfo(c); S('pop', 2); ui.toast(`Neu im Eingang: „${I.n}“ von ${I.w}`, 'good', 3000); });
    im('frage', ({ c }) => { const I = game.sammInfo(c); S('msg'); ui.say(`<b>${I.w}</b>will „${I.n}“ zurück, aber die Platte läuft gerade nicht. Sobald sie wieder da ist, geht alles von allein raus.`, '', 4600); });
    im('zurueckgabe', ({ c, v, spaet, kopie }) => { const I = game.sammInfo(c); S('coin', 3); ui.toast(`„${I.n}“ zurückgegeben${kopie ? ', aus der zweiten Kopie' : spaet ? ', etwas spät' : ''}: +${cr(v)}`, 'good', 3000); });
    im('satz', () => { S('jackpot'); ui.say('<b>Alle 214 Bänder sind sicher</b>Vesna hat lange nichts gesagt. Dann: „Dreht das leise, wenn es regnet. Das mochte Tomas.“', 'gold', 7000); ui.coins(innerWidth / 2, innerHeight * .4, 26, 100, 50); save(); });
    im('nass', () => { this.nassN++; this.nassT = 1.2; S('platsch'); }); im('trocken', () => { this.trN = (this.trN || 0) + 1; this.trT = .8; });
    im('flut', q => {
      if (q.ph === 'warn') { S('sirene'); const erst = !game.s.flut.n && !q.nacht; ui.say(q.nacht ? `<b>Die Hochwassernacht beginnt</b>Der Kanal kommt bis Platz ${q.m} im Rack. Mach es dir oben bequem.` : `<b>Das Wasser steigt gleich</b>Bis Platz ${q.m} im Rack wird es nass.${erst ? ' Nasse Geräte machen Pause, kaputt geht nichts.' : ''}`, q.nacht ? 'lvl' : 'bad', erst ? 6400 : 4600); }
      else if (q.ph === 'steigt') S('schwall'); else if (q.ph === 'faellt') { S('gurgel'); ui.toast('Das Wasser geht zurück', 'good', 2600); } else if (!q.nacht) { S('good'); ui.say('<b>Der Keller ist wieder begehbar</b>Der Kanal hat etwas dagelassen.', 'good', 3600); } neu();
    });
    im('hoch', q => {
      if (q.st === 'holen') { S('msg'); ui.say(`<b>Alles steht voller Schlamm</b>${q.n} ${q.n === 1 ? 'Archiv war' : 'Archive waren'} unter Wasser. Halt die Maus darauf, dann kommen die Daten aus der zweiten Kopie zurück.`, 'gold', 6000); }
      else if (q.st === 'gut') { S('jackpot'); world.city.wave('#3fa0ff'); ui.say(`<b>${q.first ? 'Meisterstück: die Hochwassernacht' : 'Wieder trocken durchgekommen'}</b>Kein einziges Bild, kein Band, kein Brief ging verloren. +${cr(q.v)}${q.first ? ' und 3 Beutekisten' : ''}`, 'gold', 6400); ui.coins(innerWidth / 2, innerHeight * .4, 34, 100, 50); }
      else { S('bad'); ui.say(`<b>Diesmal hat es nicht gereicht</b>${q.why} Zum Glück war es nur die Generalprobe: Der Hafen hatte noch alles. Häng eine Kopie höher und versuch es wieder.`, '', 7000); } save(); neu();
    });
    im('mauer', q => { S('mauer'); if (q?.zu) { world.buildRoom(); return save(); } setTimeout(() => { if (game.s.room !== KELLER) return; world.buildRoom(); ui.say('<b>Hinter dem Keller ist noch ein Raum</b>Der Kanal hat an der Südwand die Mauer aufgedrückt. Dahinter brennt Licht.', 'gold', 6400); save(); }, 350); });
    im('geholt', ({ d, rest }) => { S('surge'); S('fix'); world.pop(game.dev.get(d.id).e.id, d.id, 3); bang(devPos(d), 'WIEDER DA!', rest ? `Noch ${rest}` : 'Alles zurück', 'gold sm'); save(); });
  }
}
